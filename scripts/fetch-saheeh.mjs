// Fetch Saheeh International (english_saheeh) from QuranEnc, measure exact size.
// License terms: https://quranenc.com/mos/home/about  (Terms of re-publishing)
// Keep text unmodified; credit publisher + QuranEnc.com + version; update to latest version.
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const KEY = "english_saheeh"; // Noor International Center, v1.1.2 per QuranEnc listing - verify version before shipping
const rows = [];
for (let sura = 1; sura <= 114; sura++) {
  const r = await fetch(`https://quranenc.com/api/v1/translation/sura/${KEY}/${sura}`);
  if (!r.ok) throw new Error(`sura ${sura}: HTTP ${r.status}`);
  const { result } = await r.json(); // [{id,sura,aya,arabic_text,translation,footnotes}] all strings
  rows.push(...result);
  console.log(sura, result.length, "total", rows.length);
}
if (rows.length !== 6236) console.warn("WARN ayah count", rows.length, "expected 6236");
const out = { source: "QuranEnc.com", key: KEY, publisher: "Noor International Center (Saheeh International)", version: "VERIFY-ON-QURANENC", rows };
const json = JSON.stringify(out);
writeFileSync("english_saheeh.json", json);
console.log("rows", rows.length, "json bytes", Buffer.byteLength(json), "gzip bytes", gzipSync(json).length);
