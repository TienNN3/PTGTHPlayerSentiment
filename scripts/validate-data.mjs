import { fileURLToPath } from "node:url";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const dataDir = fileURLToPath(new URL("../public/data/", import.meta.url));
const errors = [];
const parse = async (path) => {
  try { return JSON.parse(await readFile(path, "utf8")); }
  catch (error) { errors.push(`${path}: ${error.message}`); return null; }
};

const index = await parse(join(dataDir, "index.json"));
const themes = await parse(join(dataDir, "themes.json"));
if (!Array.isArray(index?.dates)) errors.push("index.json: dates must be an array");
if (!Array.isArray(themes?.themes)) errors.push("themes.json: themes must be an array");
const themeLabels = new Set((themes?.themes || []).map((theme) => theme.label));
const ids = new Set(), networkIds = new Set();
const pii = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?:\+?66|0)[ -]?\d(?:[ -]?\d){7,}|\b(?:uid|user id|order id|transaction id)\s*[:#]?\s*[A-Z0-9-]{4,}/iu;
const files = await readdir(join(dataDir, "daily"));
for (const file of files.filter((name) => name.endsWith(".json"))) {
  const day = await parse(join(dataDir, "daily", file));
  if (!day) continue;
  if (day.date !== file.slice(0, -5)) errors.push(`${file}: date does not match filename`);
  if (!day.metrics || !day.report || !Array.isArray(day.items) || !Array.isArray(day.alerts)) errors.push(`${file}: missing required top-level fields`);
  if (day.metrics?.volume !== day.items?.length) errors.push(`${file}: metrics.volume does not match items.length`);
  for (const rating of day.ratings || []) {
    for (const key of ["platform", "app_name", "app_id", "total_avg_rating", "total_rating_count", "source"]) if (rating[key] === undefined || rating[key] === "") errors.push(`${file}: rating snapshot missing ${key}`);
    if (!["Google Play", "App Store"].includes(rating.platform)) errors.push(`${file}: invalid rating platform ${rating.platform}`);
    if (!Number.isFinite(rating.total_avg_rating) || rating.total_avg_rating < 1 || rating.total_avg_rating > 5) errors.push(`${file}: invalid total_avg_rating`);
    if (!Number.isFinite(rating.total_rating_count) || rating.total_rating_count < 0) errors.push(`${file}: invalid total_rating_count`);
  }
  for (const item of day.items || []) {
    for (const key of ["id", "source", "link", "author_masked", "text_th", "text_vn", "sentiment", "topic", "theme", "segment"]) {
      if (item[key] === undefined || item[key] === "") errors.push(`${file}/${item.id || "unknown"}: missing ${key}`);
    }
    if (!/^.$|^.{1}\*\*\*$/u.test(item.author_masked)) errors.push(`${file}/${item.id}: author is not masked`);
    if (!themeLabels.has(item.theme)) errors.push(`${file}/${item.id}: unknown theme ${item.theme}`);
    if (item.confidence < 0.6 && item.needs_review !== true) errors.push(`${file}/${item.id}: low confidence must need review`);
    if (item.network_issue) {
      const n = item.network_issue;
      if (!["4G", "5G", "mobile", "wifi", "unspecified"].includes(n.network) || !["lag", "delay", "disconnect", "slow_load", "data_usage"].includes(n.symptom) || (n.carrier != null && !["AIS", "True", "dtac", "NT"].includes(n.carrier)) || !n.note_vn || !n.note_en) errors.push(`${file}/${item.id}: invalid network_issue`);
      networkIds.add(item.id);
    }
    if (ids.has(item.id)) errors.push(`${file}/${item.id}: duplicate id`);
    ids.add(item.id);
    if (pii.test(`${item.text_th}\n${item.text_vn}`.replace(/https?:\/\/\S+/g, " "))) errors.push(`${file}/${item.id}: possible PII in feedback text`);
    if (item.source?.startsWith("Facebook")) {
      const canonical = /^https:\/\/(?:www\.)?facebook\.com\/.*\/posts\//.test(item.link);
      const capturedComment = item.content_kind === "comment" && item.link_quality === "captured_comment_reference" && /[?&]comment_id=/.test(item.link);
      if (!canonical && !capturedComment) errors.push(`${file}/${item.id}: Facebook link is not a valid captured post/comment reference`);
      if (!new Set(["post", "comment"]).has(item.content_kind)) errors.push(`${file}/${item.id}: missing/invalid Facebook content_kind`);
      if (!item.community) errors.push(`${file}/${item.id}: missing Facebook community identifier`);
      if (!item.activity_type) errors.push(`${file}/${item.id}: missing Facebook activity_type`);
      if (/cần dịch|cần review thủ công/iu.test(item.text_vn)) errors.push(`${file}/${item.id}: Facebook feedback still lacks Vietnamese content`);
      if (item.source === "Facebook Fanpage" && (item.content_kind !== "comment" || !/^https:\/\/(?:www\.)?facebook\.com\/playtogetherthailandofficial\//i.test(item.link))) errors.push(`${file}/${item.id}: fanpage data must be a comment from the Thailand official fanpage`);
      if (!new Set(["published_at", "observed_at"]).has(item.date_basis)) errors.push(`${file}/${item.id}: missing/invalid Facebook date_basis`);
      if (!item.engagement || !Array.isArray(item.engagement.reactions)) errors.push(`${file}/${item.id}: missing Facebook engagement metadata`);
    }
  }
}
// Tab "Mạng & độ trễ" đọc network-issues.json: phải khớp các mục có network_issue (chạy scripts/build-network-index.mjs).
const network = await parse(join(dataDir, "network-issues.json"));
if (network) {
  const listed = new Set((network.items || []).map((item) => item.id));
  if (listed.size !== networkIds.size || [...networkIds].some((id) => !listed.has(id))) errors.push("network-issues.json is out of date: run node scripts/build-network-index.mjs");
}
for (const date of index?.dates || []) if (!files.includes(`${date}.json`)) errors.push(`index.json: missing daily/${date}.json`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Validated ${files.length} daily files and ${(themes?.themes || []).length} themes.`);
