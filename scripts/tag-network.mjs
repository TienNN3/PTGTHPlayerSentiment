// Gắn nhãn "network_issue" (phàn nàn lag / delay / rớt mạng khi dùng 4G, 5G, wifi...) cho phản hồi ĐÃ CÓ.
// Chỉ thêm trường network_issue, không đổi nội dung hay nhãn khác. Mục đã có nhãn được giữ nguyên trừ khi dùng --force.
// Usage: node scripts/tag-network.mjs <labels.json> [--force] [--dry-run]
//   labels.json: { "<id>": { network, symptom, carrier, context_vn, note_vn, note_en }, ... }
// Sau đó chạy: node scripts/build-network-index.mjs
import { fileURLToPath } from "node:url";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [labelsPath] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const force = process.argv.includes("--force"), dryRun = process.argv.includes("--dry-run");
if (!labelsPath) throw new Error("Usage: node scripts/tag-network.mjs <labels.json> [--force] [--dry-run]");
export const NETWORKS = ["4G", "5G", "mobile", "wifi", "unspecified"];
export const SYMPTOMS = ["lag", "delay", "disconnect", "slow_load", "data_usage"];
export const CARRIERS = ["AIS", "True", "dtac", "NT"];
const dailyDir = join(fileURLToPath(new URL("../", import.meta.url)), "public/data/daily");
const labels = JSON.parse(await readFile(labelsPath, "utf8"));
const errors = [];
for (const [id, l] of Object.entries(labels)) {
  if (!NETWORKS.includes(l.network)) errors.push(`${id}: network ${l.network}`);
  if (!SYMPTOMS.includes(l.symptom)) errors.push(`${id}: symptom ${l.symptom}`);
  if (l.carrier != null && !CARRIERS.includes(l.carrier)) errors.push(`${id}: carrier ${l.carrier}`);
  if (!l.note_vn || !l.note_en) errors.push(`${id}: missing note_vn/note_en`);
}
if (errors.length) { console.error(`Invalid labels, nothing written:\n${errors.join("\n")}`); process.exit(1); }
const seen = new Set(); let tagged = 0, kept = 0;
for (const file of (await readdir(dailyDir)).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n))) {
  const path = join(dailyDir, file), payload = JSON.parse(await readFile(path, "utf8"));
  let changed = false;
  for (const item of payload.items || []) {
    const l = labels[item.id]; if (!l) continue; seen.add(item.id);
    if (item.network_issue && !force) { kept++; continue; }
    item.network_issue = { network: l.network, symptom: l.symptom, carrier: l.carrier ?? null, context_vn: l.context_vn || null, note_vn: l.note_vn, note_en: l.note_en, label_method: l.label_method || "ai_review" };
    changed = true; tagged++;
  }
  if (changed && !dryRun) await writeFile(path, `${JSON.stringify(payload, null, 2)}\n`);
}
const missing = Object.keys(labels).filter((id) => !seen.has(id));
console.log(`${dryRun ? "[dry-run] " : ""}Tagged ${tagged}, kept ${kept} existing label(s), ${missing.length} id(s) not found${missing.length ? `: ${missing.slice(0, 5).join(", ")}` : ""}`);
if (missing.length) process.exitCode = 1;
