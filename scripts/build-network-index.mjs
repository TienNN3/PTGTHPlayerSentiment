// Tạo public/data/network-issues.json: toàn bộ phản hồi (mọi thời điểm) có nhãn network_issue,
// để tab "Mạng & độ trễ" hiển thị all time mà không phải tải hết file ngày.
// Usage: node scripts/build-network-index.mjs [--check]   (--check: báo lỗi nếu file đang lệch dữ liệu)
import { fileURLToPath } from "node:url";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url)), dailyDir = join(root, "public/data/daily"), outPath = join(root, "public/data/network-issues.json");
export async function buildNetworkIndex() {
  const items = []; let scanned = 0, first = null, last = null;
  for (const file of (await readdir(dailyDir)).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort()) {
    const payload = JSON.parse(await readFile(join(dailyDir, file), "utf8"));
    if (payload.items?.length) { first ??= payload.date; last = payload.date; }
    for (const i of payload.items || []) {
      scanned++;
      if (!i.network_issue) continue;
      const keep = ["id", "source", "community", "link", "author_masked", "content_kind", "date_basis", "text_th", "text_vn", "text_en", "summary_vn", "summary_en", "sentiment", "intent", "rating", "app_name", "keywords", "network_issue"];
      items.push({ date: payload.date, ...Object.fromEntries(keep.filter((k) => i[k] !== undefined).map((k) => [k, i[k]])) });
    }
  }
  items.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  return { coverage: { first_date: first, last_date: last, scanned_items: scanned }, count: items.length, items };
}
const index = await buildNetworkIndex();
if (process.argv.includes("--check")) {
  const current = JSON.parse(await readFile(outPath, "utf8").catch(() => "{}"));
  const same = JSON.stringify(current.items || []) === JSON.stringify(index.items) && current.coverage?.scanned_items === index.coverage.scanned_items;
  if (!same) { console.error("public/data/network-issues.json is out of date: run node scripts/build-network-index.mjs"); process.exit(1); }
  console.log(`network-issues.json up to date (${index.count} items)`);
} else {
  await writeFile(outPath, `${JSON.stringify({ generated_at: new Date().toISOString(), ...index }, null, 2)}\n`);
  console.log(`Wrote ${index.count} network issue item(s) from ${index.coverage.scanned_items} scanned (${index.coverage.first_date} → ${index.coverage.last_date})`);
}
