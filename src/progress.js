import { CRITERIA } from "./config.js";
export const KINDS = { verb: "Chia động từ", agree: "Giống, số, hoà hợp", prep: "Giới từ, mạo từ", word: "Dùng sai từ", spell: "Chính tả", other: "Lỗi khác" };
const PREP = /^(a|al|de|del|en|con|por|para|à|au|aux|des|du|dans|avec|pour|sur|chez|di|da|in|per|su|nel|al|zu|mit|für|von|bei|nach|to|for|with|of|at|on|the|an|el|la|los|las|le|les|il|lo|i|gli|der|die|das|den|dem|un|une|una|ein|eine)$/i;
// Gemini tự ghi loại lỗi; lỗi từ LanguageTool và từ các phiên cũ thì suy ra từ lời giải thích
export function kindOf(e) {
  if (KINDS[e.kind]) return e.kind;
  const w = String(e.why || "").toLowerCase();
  if (/chính tả|orthogr|spelling|ortograf|rechtschreib|tippfehler/.test(w)) return "spell";
  if (/động từ|\bverb|conjug|sujet|sujeto|soggetto|subjekt|chia|thì /.test(w)) return "verb";
  if (/accord|concord|genre|género|genere|genus|numerus|plur|singul|agree|số ít|số nhiều|giống|hoà hợp|hòa hợp/.test(w)) return "agree";
  const a = e.wrong.toLowerCase().split(/\s+/), b = e.right.toLowerCase().split(/\s+/), d = [...a.filter((x) => !b.includes(x)), ...b.filter((x) => !a.includes(x))];
  if (/giới từ|mạo từ|prépos|prepos|präpos|artic|artikel/.test(w) || (d.length && d.every((x) => PREP.test(x)))) return "prep";
  return /nhầm|dùng từ|từ vựng|confus/.test(w) ? "word" : "other";
}
export function habits(list) {
  const m = {};
  for (const h of list) for (const l of h.report.lines || []) for (const e of l.errors) { const k = kindOf(e); (m[k] ||= { k, n: 0, ex: [] }).n++; const s = `${e.wrong} → ${e.right}`; if (m[k].ex.length < 2 && !m[k].ex.includes(s)) m[k].ex.push(s); }
  return Object.values(m).sort((a, b) => b.n - a.n);
}
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
export function trend(list) { // mới nhất đứng đầu
  const near = list.slice(0, 3), past = list.slice(3, 6);
  return Object.keys(CRITERIA).map((k) => { const v = Math.round(avg(near.map((h) => h.report.scores[k].score))); return { k, v, d: past.length ? v - Math.round(avg(past.map((h) => h.report.scores[k].score))) : null }; });
}
// Một đường duy nhất, trục 0–100. Chạm vào điểm để xem phiên đó
export function line(list, on, label) {
  const p = list.slice(0, 20).reverse(), W = 340, H = 168, L = 30, R = 30, T = 14, B = 26, x = (i) => L + (p.length === 1 ? 0.5 : i / (p.length - 1)) * (W - L - R), y = (v) => T + (1 - v / 100) * (H - T - B), step = (W - L - R) / Math.max(1, p.length - 1);
  const pts = p.map((h, i) => [x(i), y(h.total)]), sel = p.findIndex((h) => h.id === on), last = p.length - 1;
  return `<svg class="line" viewBox="0 0 ${W} ${H}" role="group" aria-label="Điểm ${p.length} phiên gần nhất, từ ${p[0].total} tới ${p[last].total}">
    ${[0, 50, 100].map((v) => `<path class="grid" d="M${L} ${y(v)}H${W - R}"/><text x="${L - 7}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("")}
    ${sel >= 0 ? `<path class="hair" d="M${pts[sel][0]} ${T}V${H - B}"/>` : ""}
    <path class="path" d="M${pts.map((a) => a.map((n) => n.toFixed(1)).join(" ")).join("L")}"/>
    ${pts.map(([a, b], i) => `<circle class="dot${i === sel ? " on" : ""}" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${i === sel ? 6 : 4.5}"/>`).join("")}
    <text class="val" x="${pts[last][0] + 9}" y="${pts[last][1] + 4}">${p[last].total}</text>
    <text x="${pts[0][0]}" y="${H - 6}" text-anchor="${last ? "start" : "middle"}">${label(p[0])}</text>${last ? `<text x="${pts[last][0]}" y="${H - 6}" text-anchor="end">${label(p[last])}</text>` : ""}
    ${p.map((h, i) => { const w = Math.min(60, step); return `<rect class="hit" x="${pts[i][0] - w / 2}" y="0" width="${w}" height="${H - B}" data-act="point" data-v="${h.id}" role="button" tabindex="0" aria-label="${label(h)}: ${h.total} điểm"/>`; }).join("")}</svg>`;
}
