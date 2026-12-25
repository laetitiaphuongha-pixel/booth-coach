// Tiếng ồn hội chợ: tự tổng hợp nhiều giọng nói lẫn vào nhau, không cần tải file âm thanh
const RATE = 22050, LEVEL = { mid: 0.3, high: 0.75 };
export function crowd(seconds = 9, talkers = 14) {
  const n = seconds * RATE, tail = RATE >> 1, out = new Float32Array(n + tail), rnd = (a, b) => a + Math.random() * (b - a);
  for (let t = 0; t < talkers; t++) {
    const f0 = rnd(95, 230), far = rnd(0.25, 1); let i = Math.floor(rnd(0, RATE / 2)), phase = 0;
    let a1 = 0, a2 = 0, b1 = 0, b2 = 0;
    while (i < out.length) {
      if (Math.random() < 0.13) { i += Math.floor(rnd(0.25, 1.1) * RATE); continue; } // nghỉ lấy hơi
      const len = Math.floor(rnd(0.09, 0.24) * RATE), F1 = rnd(300, 800), F2 = rnd(950, 2300), p0 = f0 * rnd(0.88, 1.16), r = 0.975;
      const c1 = 2 * r * Math.cos((2 * Math.PI * F1) / RATE), c2 = 2 * r * Math.cos((2 * Math.PI * F2) / RATE), hiss = Math.random() < 0.25 ? 0.5 : 0.06;
      for (let k = 0; k < len && i < out.length; k++, i++) {
        phase += p0 / RATE; if (phase > 1) phase -= 1;
        const x = (phase * 2 - 1) * 0.5 + rnd(-hiss, hiss), env = Math.sin((Math.PI * k) / len);
        const y1 = x + c1 * a1 - r * r * a2, y2 = x + c2 * b1 - r * r * b2; a2 = a1; a1 = y1; b2 = b1; b1 = y2;
        out[i] += (y1 + y2 * 0.6) * env * far;
      }
    }
  }
  let low = 0; for (let i = 0; i < out.length; i++) { low += 0.02 * (rnd(-1, 1) - low); out[i] += low * 40; } // ù nền
  for (const [d, g] of [[1511, 0.45], [3203, 0.35], [5113, 0.25]]) for (let i = d; i < out.length; i++) out[i] += out[i - d] * g * 0.6; // vang của nhà triển lãm
  const loop = out.slice(0, n); for (let i = 0; i < tail; i++) { const w = i / tail; loop[i] = out[i] * Math.sqrt(w) + out[n + i] * Math.sqrt(1 - w); } // nối vòng không bị khựng
  let sum = 0; for (const x of loop) sum += x * x; const k = 0.16 / Math.sqrt(sum / n);
  for (let i = 0; i < n; i++) loop[i] = Math.tanh(loop[i] * k);
  return loop;
}
let ctx, gain, now = 0, timer;
export function noise(kind) {
  const level = LEVEL[kind] || 0;
  if (level === now && (!level || ctx?.state === "running")) return;
  now = level;
  try {
    if (level && !ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const data = crowd(), buf = ctx.createBuffer(1, data.length, RATE), src = ctx.createBufferSource();
      buf.copyToChannel(data, 0); src.buffer = buf; src.loop = true; gain = ctx.createGain(); gain.gain.value = 0; src.connect(gain).connect(ctx.destination); src.start();
    }
    if (!ctx) return;
    clearTimeout(timer);
    if (level) ctx.resume?.().catch?.(() => {}); else timer = setTimeout(() => { if (!now) ctx.suspend?.().catch?.(() => {}); }, 250); // nhường micro
    gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setTargetAtTime(level, ctx.currentTime, level ? 0.35 : 0.05);
  } catch { /* máy không hỗ trợ thì luyện không có tiếng ồn */ }
}
