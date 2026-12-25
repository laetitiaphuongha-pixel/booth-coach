import { fairOf } from "./config.js";
// Soát ngữ pháp miễn phí cho chế độ Demo (LanguageTool, không cần key). Câu tiếng Việt được bỏ qua.
const LABEL = { TYPOS: "Có thể sai chính tả.", CONFUSED_WORDS: "Dễ nhầm với từ khác.", REDUNDANCY: "Thừa từ.", STYLE: "Nên nói gọn hơn." };
const SKIP = /PUNCT|CASING|TYPOGRAPHY|MISC|STYLE|REDUND|TONALITY|REPETITION|REGIONAL/;
export const isViet = (t) => /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t.normalize("NFC"));

const letters = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
function distance(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = next; }
  return row[b.length];
}
// Chọn cách sửa gần câu gốc nhất, ưu tiên giữ từ đầu ("des agence" → "des agences", không phải "une agence")
const closest = (wrong, list) => list.map((x) => [x, distance(wrong, x) + (x.split(" ")[0] === wrong.split(" ")[0] || !wrong.includes(" ") ? 0 : 5)]).sort((a, b) => a[1] - b[1])[0][0];

export async function check(lines, cfg) {
  const out = lines.map(() => []), at = [];
  let text = "";
  lines.forEach((l, i) => { if (!isViet(l)) { at.push([text.length, i]); text += l + (/[.!?…]\s*$/.test(l) ? "" : ".") + "\n\n"; } });
  if (!text) return out;
  const r = await fetch("https://api.languagetool.org/v2/check", { method: "POST", body: new URLSearchParams({ language: fairOf(cfg).lt, text: text.slice(0, 18000) }), signal: AbortSignal.timeout?.(15000) });
  if (!r.ok) throw new Error("LanguageTool " + r.status);
  for (const m of (await r.json()).matches) {
    if (SKIP.test(m.rule.category.id) || !m.replacements.length) continue;
    const [start, i] = at.findLast(([o]) => o <= m.offset), from = m.offset - start, wrong = lines[i].slice(from, from + m.length);
    const right = closest(wrong, m.replacements.slice(0, 12).map((x) => x.value));
    if (!wrong.trim() || letters(wrong) === letters(right) && !/['’]/.test(right)) continue; // chỉ khác viết hoa, dấu câu
    if (m.rule.category.id === "TYPOS" && /^\p{Lu}/u.test(wrong)) continue; // tên riêng
    out[i].push({ wrong, right, why: `${LABEL[m.rule.category.id] || "Sai ngữ pháp."} ${m.message}` });
  }
  return out;
}
