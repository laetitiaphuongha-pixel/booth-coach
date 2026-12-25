// Giọng AI của Gemini: có cảm xúc, ngắt nghỉ, mỗi buyer một giọng. Lỗi hoặc hết lượt thì speech.js tự quay về giọng của máy.
const URL_ = "https://generativelanguage.googleapis.com/v1beta/interactions", MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"], RATE = 24000;
const FIRST = 6500; // chờ tiếng đầu tiên tối đa (ms)

// Giọng theo giới tính và tính cách
const CAST = {
  f: { chatty: ["Laomedeia", "Autonoe", "Zephyr"], hurried: ["Kore", "Pulcherrima"], skeptic: ["Gacrux", "Erinome"], warm: ["Sulafat", "Vindemiatrix", "Callirrhoe", "Achernar"], analytic: ["Despina", "Erinome", "Kore"], curious: ["Leda", "Aoede", "Zephyr"] },
  m: { chatty: ["Puck", "Sadachbia", "Achird"], hurried: ["Fenrir", "Orus"], skeptic: ["Algenib", "Alnilam", "Schedar"], warm: ["Achird", "Umbriel", "Algieba"], analytic: ["Charon", "Iapetus", "Rasalgethi", "Sadaltager"], curious: ["Zubenelgenubi", "Puck", "Sadachbia"] },
};
const MANNER = {
  chatty: "chatty and lively, lots of melody, small amused smiles", hurried: "brisk and clipped, a little impatient, glancing at the time", skeptic: "dry and guarded, unhurried, doubtful pauses before key words",
  warm: "warm and smiling, relaxed pace, gentle", analytic: "calm and precise, measured pace, neutral but polite", curious: "bright and curious, rising intonation, leaning in",
};
export const voiceFor = (p) => { const a = CAST[p.f ? "f" : "m"][p.temper] || CAST[p.f ? "f" : "m"].warm; return a[(p.voice || 0) % a.length]; };
export const styleFor = (p, { tone, noise, rate = 1, latam, lang } = {}) => ["natural face-to-face conversation at a trade fair stand", MANNER[p.temper], tone,
  noise && noise !== "off" && "raising the voice slightly over a noisy crowd", rate < 0.9 ? "speaking slowly and clearly" : rate > 1.1 && "speaking fast", lang?.startsWith("es") && (latam ? "Latin American Spanish accent" : "Castilian Spanish accent from Spain")].filter(Boolean).join(", ");
// Thẻ cảm xúc được phép nằm trong câu của buyer
const TAG = /<(short pause|long pause|sighs?|chuckles?|laugh|breath|throat-clearing)>/gi;
export const untag = (s) => s.replace(/<\/?[a-z][a-z -]{0,20}>/gi, " ").replace(/[ \t]{2,}/g, " ").replace(/ +([,.])/g, "$1").trim();
const onlyKnown = (s) => s.replace(/<\/?[a-z][a-z -]{0,20}>/gi, (t) => (t.match(TAG) ? t.toLowerCase() : " "));

let ctx, meter, wave, pausedUntil = 0, slowRow = 0, badKey = "";
const cache = new Map(); // nghe lại không tốn thêm lượt
export function prime() { // phải gọi trong một cú chạm thì iPhone mới cho phát
  try {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); meter = ctx.createAnalyser(); meter.fftSize = 512; wave = new Uint8Array(512); meter.connect(ctx.destination); }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  } catch { ctx = null; }
}
export const loudness = () => { if (!meter) return 0; meter.getByteTimeDomainData(wave); let s = 0; for (const v of wave) s += ((v - 128) / 128) ** 2; return Math.sqrt(s / wave.length); };
export const ready = (key) => !!key && key !== badKey && Date.now() > pausedUntil;
export const reset = () => { pausedUntil = 0; slowRow = 0; badKey = ""; };

const bytesOf = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
class VoiceError extends Error { constructor(kind, detail = "") { super(detail || kind); this.kind = kind; } }

async function request(model, { key, text, style, voice }, signal, onPcm) {
  const r = await fetch(URL_, { method: "POST", signal, headers: { "x-goog-api-key": key, "content-type": "application/json" }, body: JSON.stringify({
    model, stream: true, store: false, input: [{ type: "user_input", content: [{ type: "text", text, annotations: [{ type: "speech_metadata", style }] }] }],
    response_format: { type: "audio" }, generation_config: { speech_config: [{ voice }] } }) });
  if (!r.ok) {
    let e = await r.json().catch(() => ({})); e = (Array.isArray(e) ? e[0] : e)?.error || {};
    const why = e.details?.find?.((d) => d.reason)?.reason;
    throw new VoiceError(why === "API_KEY_INVALID" || r.status === 401 || r.status === 403 ? "key" : r.status === 429 ? "quota" : r.status >= 500 || r.status === 404 ? "down" : "bad", `${r.status} ${e.message || ""}`.trim());
  }
  let left = new Uint8Array(0);
  const push = (a) => {
    if (a?.type !== "audio" || !a.data) return;
    let b = bytesOf(a.data);
    if (b[0] === 82 && b[1] === 73 && b[2] === 70 && b[3] === 70) b = b.slice(44); // bỏ đầu tệp WAV
    const all = new Uint8Array(left.length + b.length); all.set(left); all.set(b, left.length);
    const n = all.length >> 1, view = new DataView(all.buffer), pcm = new Float32Array(n);
    for (let i = 0; i < n; i++) pcm[i] = view.getInt16(i * 2, true) / 32768;
    left = all.slice(n * 2); if (n) onPcm(pcm, a.sample_rate || RATE);
  };
  if (!/event-stream/.test(r.headers.get("content-type") || "")) { for (const s of (await r.json()).steps || []) if (s.type === "model_output") (s.content || []).forEach(push); return; }
  const reader = r.body.getReader(), dec = new TextDecoder(); let buf = "";
  const line = (l) => {
    if (!l.startsWith("data:")) return;
    let j; try { j = JSON.parse(l.slice(5)); } catch { return; } // "[DONE]"
    if (j.event_type === "error" || j.error) throw new VoiceError(/quota|exhaust|rate/i.test(j.error?.code + j.error?.message) ? "quota" : "down", j.error?.message);
    if (j.event_type === "step.delta") push(j.delta);
  };
  for (;;) { const { done, value } = await reader.read(); buf += done ? "\n" : dec.decode(value, { stream: true }); const rows = buf.split(/\r?\n/); buf = rows.pop(); rows.forEach(line); if (done) return; }
}

// Trả về hàm dừng. onFail(kind, chi tiết) chỉ được gọi khi chưa phát ra tiếng nào
export function speak(o, { onStart, onEnd, onFail }) {
  const ctl = new AbortController(), nodes = [], id = [o.voice, o.style, o.text].join("|"), parts = [], text = onlyKnown(o.text);
  let stopped = false, started = false, next = 0, complete = false, timer;
  const stop = () => { stopped = true; clearTimeout(timer); ctl.abort(); nodes.forEach((n) => { try { n.stop(); } catch {} }); };
  const fail = (kind, detail) => { if (stopped) return; stop(); onFail(kind, detail); };
  const play = (pcm, rate) => {
    if (stopped) return;
    if (ctx.state !== "running") { ctx.resume().catch(() => {}); }
    const b = ctx.createBuffer(1, pcm.length, rate), s = ctx.createBufferSource(); b.copyToChannel(pcm, 0); s.buffer = b; s.connect(meter);
    next = Math.max(next, ctx.currentTime + (started ? 0.02 : 0.1)); s.start(next); next += b.duration; nodes.push(s);
    if (!started) { started = true; clearTimeout(timer); watch(); onStart(); }
  };
  let seen = -1, still = 0;
  const watch = () => { timer = setTimeout(() => {
    if (stopped) return;
    if (complete && ctx.currentTime >= next) { stopped = true; return onEnd(); }
    still = ctx.currentTime === seen ? still + 1 : 0; seen = ctx.currentTime;
    if (still > 25) { stop(); return onEnd(); } // máy tự ngắt âm thanh (có cuộc gọi, khoá màn hình)
    watch();
  }, 80); };
  (async () => {
    prime(); if (!ctx) return fail("audio");
    for (let i = 0; i < 12 && ctx.state !== "running"; i++) await new Promise((r) => setTimeout(r, 60));
    if (stopped) return; if (ctx.state !== "running") return fail("audio");
    if (cache.has(id)) { complete = true; const c = cache.get(id); return play(c.pcm, c.rate); }
    timer = setTimeout(() => { if (++slowRow >= 2) { pausedUntil = Date.now() + 18e4; slowRow = 0; } fail("slow"); }, FIRST);
    let err, hz = RATE;
    for (const model of MODELS) {
      try {
        await request(model, { ...o, text }, ctl.signal, (pcm, rate) => { hz = rate; parts.push(pcm); play(pcm, rate); });
        if (stopped) return;
        if (!started) throw new VoiceError("down", "không có âm thanh");
        slowRow = 0; complete = true;
        const all = new Float32Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
        cache.set(id, { pcm: all, rate: hz }); if (cache.size > 12) cache.delete(cache.keys().next().value);
        return;
      } catch (e) {
        if (stopped) return;
        if (started) { complete = true; return; } // đứt giữa chừng: phát nốt phần đã nhận
        err = e; if (e.kind === "key" || !e.kind) break;
      }
    }
    if (err.kind === "key") badKey = o.key;
    else if (err.kind) pausedUntil = Date.now() + (err.kind === "down" ? 6e4 : 6e5); // khỏi phải chờ lại ở mỗi câu
    fail(err.kind || "net", err.message);
  })();
  return stop;
}
export const EXPLAIN = { key: "Gemini key không dùng được cho giọng AI.", quota: "Giọng AI đã hết lượt miễn phí lúc này.", down: "Giọng AI của Google đang trục trặc.", bad: "Google không nhận yêu cầu giọng AI.", slow: "Giọng AI phản hồi quá chậm.", net: "Không kết nối được giọng AI.", audio: "Trình duyệt chưa cho phát giọng AI." };
