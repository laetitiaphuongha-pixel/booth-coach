// Nhân vật buyer: vẽ bằng SVG, miệng chuyển động theo từng âm của câu đang đọc
const SKIN = [["#f3cfb3", "#e3b192"], ["#e9b994", "#d39f78"], ["#d79f77", "#bd845d"], ["#f7dcc6", "#e8c0a4"]];
const HAIR = ["#2f2320", "#5a3a28", "#8a5a34", "#b98a52", "#6d6560", "#3d2b3a"];
const SUIT = ["#17695e", "#2f4358", "#7a3b2e", "#4c4a63", "#8a6a3a"];
const at = (a, n) => a[n % a.length];

export function portrait(p) {
  const s = p.voice || 0, [skin, shade] = at(SKIN, s), hair = at(HAIR, s * 3 + p.name.length), suit = at(SUIT, s + p.name.length), f = p.f, style = (s + p.name.length) % 3;
  const back = !f ? "" : style === 0 ? `<path d="M62 118C52 40 188 40 178 118l8 84q-66 26-132 0z" fill="${hair}"/>` : style === 1 ? `<path d="M64 112C56 42 184 42 176 112l2 46q-58 22-116 0z" fill="${hair}"/>` : `<circle cx="120" cy="38" r="22" fill="${hair}"/>`;
  const front = f
    ? [`<path d="M70 116c-4-62 46-70 58-66 34 0 46 30 42 66-6-26-22-42-44-46-14 22-36 34-56 46z" fill="${hair}"/>`, `<path d="M69 114c-6-52 24-68 51-68s57 16 51 68c-4-18-8-28-14-34-24 6-54 6-74 0-6 6-10 16-14 34z" fill="${hair}"/>`, `<path d="M70 108c-4-44 24-60 50-60s54 16 50 60c-8-24-26-38-50-38s-42 14-50 38z" fill="${hair}"/>`][style]
    : [`<path d="M69 108c-8-50 22-66 52-64 34 0 56 18 49 64-4-16-8-24-14-30-26 2-50-2-66-10-10 8-17 22-21 40z" fill="${hair}"/>`, `<path d="M70 104c-6-40 20-58 50-58s56 18 50 58c-4-14-10-22-18-26-22-6-46-6-64 0-8 4-14 12-18 26z" fill="${hair}"/>`, `<path d="M69 110c-6-54 26-70 56-66 30 2 50 22 45 66-4-20-12-32-24-38-18 10-40 12-60 8-8 8-14 18-17 30z" fill="${hair}"/>`][style];
  const beard = !f && s % 3 === 0 ? `<path d="M72 128c2 50 26 66 48 66s46-16 48-66c-6 18-16 24-26 24-14-6-30-6-44 0-10 0-20-6-26-24z" fill="${hair}" opacity=".82"/>` : "";
  const glasses = s % 4 === 1 ? `<g fill="#ffffff22" stroke="#4a3a33" stroke-width="2.6"><rect x="80" y="102" width="32" height="24" rx="10"/><rect x="128" y="102" width="32" height="24" rx="10"/><path d="M112 112q8-5 16 0" fill="none"/></g>` : "";
  const eye = (x) => `<g><ellipse cx="${x}" cy="114" rx="9.5" ry="7" fill="#fff"/><g class="pupil"><circle cx="${x}" cy="114" r="5" fill="#4a3022"/><circle cx="${x + 1.6}" cy="112.2" r="1.5" fill="#fff"/></g><path class="lid" d="M${x - 11} 105h22v10q-11 5-22 0z" fill="${skin}"/><path d="M${x - 10} 111q10-8 20 0" fill="none" stroke="${f ? "#2a1c18" : shade}" stroke-width="${f ? 2.6 : 2}" stroke-linecap="round"/></g>`;
  return `<svg class="avatar" viewBox="0 0 240 250" role="img" aria-label="Buyer ${f ? "nữ" : "nam"}">
    <defs><clipPath id="frame"><rect width="240" height="250" rx="34"/></clipPath><clipPath id="lips"><path id="lipclip"/></clipPath></defs>
    <g clip-path="url(#frame)"><rect width="240" height="250" fill="#f3e5cd"/>
      <g opacity=".9"><path d="M0 0h240v22H0z" fill="#b14a2b"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<path d="M${i * 24} 20h24v8a12 12 0 0 1-24 0z" fill="${i % 2 ? "#f6dfb8" : "#8f3820"}"/>`).join("")}</g>
      <g class="body"><g class="head-back">${back}</g>
        <path d="M22 262c2-48 34-62 72-68h52c38 6 70 20 72 68z" fill="${suit}"/><path d="M98 192l22 34 22-34z" fill="#fffaf2"/><path d="M94 192l26 40-14 24-26-56zM146 192l-26 40 14 24 26-56z" fill="${suit}" stroke="#0002" stroke-width="1.5"/>
        <path d="M102 168h36v28q-18 20-36 0z" fill="${shade}"/>
        <path d="M92 198l22 44M148 198l-22 44" stroke="#b14a2b" stroke-width="4" fill="none"/>
        <g class="head"><ellipse cx="69" cy="122" rx="8" ry="13" fill="${shade}"/><ellipse cx="171" cy="122" rx="8" ry="13" fill="${shade}"/>
          <path d="M70 104c0-36 22-52 50-52s50 16 50 52c0 48-20 82-50 82s-50-34-50-82z" fill="${skin}"/>
          ${beard}<ellipse cx="86" cy="138" rx="10" ry="6" fill="#e0785a" opacity=".18"/><ellipse cx="154" cy="138" rx="10" ry="6" fill="#e0785a" opacity=".18"/>
          ${eye(96)}${eye(144)}
          <g class="brows" fill="none" stroke="${hair}" stroke-width="${f ? 3 : 4.5}" stroke-linecap="round"><path d="M84 100q11-7 23-2"/><path d="M156 100q-11-7-23-2"/></g>
          <path d="M120 116q-6 16-5 20 5 4 11 1" fill="none" stroke="${shade}" stroke-width="2.6" stroke-linecap="round"/>
          <g transform="translate(120 158)"><path id="mouth" fill="#5d1f1f"/><g clip-path="url(#lips)"><rect id="teeth" x="-16" width="32" height="6" rx="2" fill="#fff"/><ellipse id="tongue" rx="11" ry="6" fill="#d4695f"/></g><path id="lipline" fill="none" stroke="${f ? "#b8453f" : "#a85a48"}" stroke-width="${f ? 4.2 : 3}" stroke-linejoin="round" stroke-linecap="round"/></g>
          ${front}${glasses}</g></g></g></svg>`;
}

// Khẩu hình: [nửa bề rộng, độ mở, độ lộ răng]
const REST = [15, 0, 0], V = { a: [15, 17, 1], e: [18, 10, 1], i: [19, 6, 1], o: [10, 14, 0], u: [7, 8, 0], m: [14, 0, 0], f: [14, 3, 1], l: [14, 7, 1], s: [16, 4, 1], w: [8, 6, 0] };
const shape = (c) => "a".includes(c) ? V.a : "e".includes(c) ? V.e : "iy".includes(c) ? V.i : c === "o" ? V.o : c === "u" ? V.u : "mbp".includes(c) ? V.m : "fv".includes(c) ? V.f : "ldntr".includes(c) ? V.l : "w".includes(c) ? V.w : /[a-z0-9]/.test(c) ? V.s : null;
const letter = (c) => c.toLowerCase().replace("đ", "d").replace("ß", "s").normalize("NFD")[0];
const weight = (c) => /[.!?…]/.test(c) ? 5 : /[,;:]/.test(c) ? 3 : /\s/.test(c) ? 0.6 : /[aeiou]/.test(letter(c)) ? 1.3 : 0.85;

let talk = null, cur = [...REST], raf = 0, pace = {};
export const setPace = (p) => { pace = { ...p }; };
export const getPace = () => pace;

function draw() {
  const m = document.getElementById("mouth"); if (!m) return false;
  const [w, h, t] = cur, up = -h * 0.55, low = h * 1.35, smile = h < 2 ? 5 - h : 2.5;
  const d = `M${-w} ${-smile / 2}Q0 ${up + smile} ${w} ${-smile / 2}Q0 ${low + smile * 1.15} ${-w} ${-smile / 2}Z`;
  m.setAttribute("d", d); document.getElementById("lipclip").setAttribute("d", d); document.getElementById("lipline").setAttribute("d", d);
  document.getElementById("teeth").setAttribute("y", up * 0.55 - 3.5 + smile / 2); document.getElementById("teeth").setAttribute("opacity", t > 0.4 && h > 2.5 ? 1 : 0);
  document.getElementById("tongue").setAttribute("cy", low * 0.62 + 3); document.getElementById("tongue").setAttribute("opacity", h > 7 ? 1 : 0);
  return true;
}
function frame(now) {
  let goal = REST;
  if (talk) {
    const loud = talk.level ? talk.level() : 1, open = loud > 0.012 && !talk.hold;
    if (talk.level) { if (open) talk.from += ((now - talk.t0) / 1000) * talk.speed; talk.t0 = now; if (open) talk.voiced += Math.min(0.1, (now - talk.seen) / 1000); talk.seen = now; } // giọng AI: miệng chỉ chạy khi thật sự có tiếng
    const pos = talk.from + ((now - talk.t0) / 1000) * talk.speed; // vị trí hiện tại tính theo "trọng số" chữ
    while (talk.i < talk.sum.length - 1 && talk.sum[talk.i] <= pos) talk.i++;
    const c = pos > talk.sum.at(-1) ? " " : letter(talk.text[talk.i] || " ");
    goal = (open && shape(c)) || REST;
    if (talk.level && open) { const k = Math.min(1.25, 0.45 + loud * 6); goal = [goal[0], (goal[1] || (loud > 0.08 ? 3 : 0)) * k, goal[2]]; }
  }
  for (let k = 0; k < 3; k++) cur[k] += (goal[k] - cur[k]) * 0.42;
  const alive = draw();
  if (alive && (talk || cur[1] > 0.1)) raf = requestAnimationFrame(frame); else raf = 0;
}
const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
export function rest() { draw(); }
export function begin(text, lang, rate, level) { // level: hàm đo độ lớn âm thanh thật (chỉ có với giọng AI)
  if (level) lang = "ai-" + lang;
  let n = 0; const sum = [...text].map((c) => (n += level && !/[\p{L}\p{N}]/u.test(c) ? 0.1 : weight(c)));
  talk = { text: [...text], sum, i: 0, from: 0, t0: performance.now(), start: performance.now(), lang, rate, level, voiced: 0, seen: performance.now(), held: 0, hold: 0, speed: (pace[lang] || 14) * rate, synced: false };
  run();
}
// Trình duyệt báo đang đọc tới từ nào: chỉnh miệng lại cho khớp
export function word(index) {
  if (!talk) return;
  if (talk.hold) { talk.held += performance.now() - talk.hold; talk.hold = 0; }
  const now = performance.now(), here = index ? talk.sum[index - 1] || 0 : 0, dt = (now - talk.start - talk.held) / 1000;
  if (dt > 0.6 && here > 5) talk.speed = talk.speed * 0.6 + (here / dt) * 0.4;
  talk.from = here; talk.t0 = now; talk.i = Math.min(index, talk.text.length - 1); talk.synced = true;
}
// Nghỉ giữa hai câu: khép miệng
export function hold() { if (talk) talk.hold = performance.now(); }
// Đọc xong: nhớ tốc độ thật của giọng này để lần sau khớp hơn
export function finish(complete) {
  if (talk && complete) { const dt = talk.level ? talk.voiced : (performance.now() - talk.start - talk.held) / 1000, real = talk.sum.at(-1) / dt / talk.rate; if (dt > 1 && real > 5 && real < 40) pace[talk.lang] = pace[talk.lang] ? pace[talk.lang] * 0.5 + real * 0.5 : real; }
  talk = null; run();
}
