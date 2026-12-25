import * as voiceAi from "./voice-ai.js";
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const android = /Android/i.test(navigator.userAgent);
export const canListen = !!SR && window.isSecureContext;
export const listenProblem = !window.isSecureContext
  ? "Micro chỉ chạy trên HTTPS hoặc localhost. Bạn vẫn gõ chữ được."
  : !SR ? "Trình duyệt này không hỗ trợ nhận giọng nói. Dùng Chrome hoặc Safari, hoặc gõ chữ." : "";

const MSG = {
  "not-allowed": "Micro đang bị chặn. Cho phép micro trong cài đặt trình duyệt rồi thử lại.",
  "service-not-allowed": "Trình duyệt không cho dùng nhận giọng nói. Hãy gõ chữ.",
  "audio-capture": "Không tìm thấy micro.",
  "network": "Nhận giọng nói cần kết nối mạng.",
  "language-not-supported": "Máy này không nhận giọng nói ở ngôn ngữ đã chọn.",
};

// Ghi âm liên tục đến khi stop(). Tự khởi động lại nếu trình duyệt ngắt khi người dùng còn đang nói.
// once: chỉ nghe một câu ngắn rồi tự dừng (bài tập từ vựng), trả thêm các phương án máy nghe được
export function listen({ lang, onText, onDone, onError, once }) {
  let alts = [], base = "", cur = "", active = true, finished = false, rec, fails = 0;
  const full = () => (base + " " + cur).replace(/\s+/g, " ").trim();
  const finish = (send) => { if (finished) return; finished = true; active = false; onDone(send ? full() : "", alts); };
  const fail = (m) => { if (finished) return; onError(m); finish(false); };
  const begin = () => {
    rec = new SR();
    rec.lang = lang; rec.interimResults = true;
    rec.continuous = !android && !once; rec.maxAlternatives = once ? 5 : 1; // Android lặp chữ khi bật continuous
    rec.onresult = (e) => { fails = 0; alts = [...e.results].flatMap((r) => [...r].map((a) => a.transcript)); cur = [...e.results].map((r) => r[0].transcript).join(" "); if (!finished) onText(full()); };
    rec.onerror = (e) => { if (MSG[e.error]) fail(MSG[e.error]); };
    rec.onend = () => {
      if (finished) return;
      base = full(); cur = "";
      if (!active || once) return finish(true);
      if (++fails > 8) return fail("Không nghe thấy gì. Thử lại gần micro hơn.");
      setTimeout(() => { if (active) begin(); else finish(true); }, 120);
    };
    try { rec.start(); } catch { fail("Không bật được micro. Thử lại."); }
  };
  audio("auto");
  begin();
  return {
    stop() { active = false; try { rec.stop(); } catch {} setTimeout(() => { if (!finished) { finish(true); try { rec.abort(); } catch {} } }, 1500); },
    cancel() { finish(false); try { rec.abort(); } catch {} },
  };
}

const synth = window.speechSynthesis;
let stopAi = null, keep, token = 0; // keep: giữ tham chiếu, tránh Chrome dọn mất utterance giữa chừng
export const canSpeak = !!synth;
export const hush = () => { token++; stopAi?.(); stopAi = null; synth?.cancel(); };
// iOS/Android chỉ cho phát tiếng sau khi đã phát một lần ngay trong cú chạm
export function unlock() { voiceAi.prime(); if (!synth || synth.speaking) return; const u = new SpeechSynthesisUtterance("."); u.volume = 0; synth.speak(u); }
export const hasVoice = (lang) => !synth || !synth.getVoices().length || synth.getVoices().some((v) => v.lang.replace("_", "-").startsWith(lang.slice(0, 2)));
// iPhone: chuyển loa giữa chế độ thu và phát, nếu không tiếng sẽ rất nhỏ hoặc mất
const audio = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} };

// Ngắt câu dài thành từng nhịp như người nói: nghỉ giữa câu, lên giọng khi hỏi, chậm lại khi ngập ngừng
export function phrases(text) {
  const out = [];
  for (const m of text.matchAll(/\S[\s\S]*?(?:[.!?…]+["»”)]*(?=\s+[^\s?!:;»])|$)/g)) { const t = m[0].trim(); if (out.length && t.length < 4) out.at(-1).text += " " + t; else if (t) out.push({ text: t, at: m.index }); }
  return out;
}
const MOOD = { pleased: [1.04, 1.05], unsure: [0.94, 1.03], cold: [0.93, 0.95], hurry: [1.08, 1], bye: [0.97, 1.02] };
const POOR = /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|compact|espeak/i, FINE = /premium|enhanced|neural|natural|online|google|siri|améliorée|mejorada|migliorata/i;
const MEN = /\bmale|hombre|jorge|juan|diego|carlos|pablo|raul|raúl|alvaro|álvaro|nam ?minh|thomas|nicolas|henri|paul|luca|cosimo|markus|conrad|stefan|yannick|daniel|oliver|george|ryan|arthur/i;
const WOMEN = /female|mujer|mónica|monica|paulina|marisol|elvira|helena|laura|sabina|dalia|linh|hoai|amélie|amelie|audrey|marie|denise|hortense|alice|elsa|isabella|anna|petra|katja|hedda|kate|serena|martha|sonia|hazel|susan|libby/i;
function deviceVoice(lang, who) {
  const vs = synth.getVoices().map((v) => [v, v.lang.replace("_", "-")]), latam = /^es-(MX|US|419|AR|CO|CL|PE)/;
  const near = vs.filter(([, l]) => (lang === "es-MX" ? latam.test(l) : l === lang)), some = (set, f) => { const x = set.filter(f); return x.length ? x : set; };
  let set = near.length ? near : vs.filter(([, l]) => l.startsWith(lang.slice(0, 2)));
  set = some(set, ([v]) => !POOR.test(v.name)); // giọng quá máy móc thì tránh
  if (who) set = some(set, ([v]) => (who.f ? WOMEN : MEN).test(v.name));
  set = some(set, ([v]) => FINE.test(v.name));
  return set.length ? set[(who?.voice || 0) % set.length][0] : null;
}

// Đọc thành tiếng. Có ai → thử giọng AI trước; không được thì dùng giọng của máy; vẫn không được thì onFail
export function say(text, lang, rate = 1, opts = {}) {
  if (!text) return;
  const my = ++token; stopAi?.(); stopAi = null;
  const { ai, onStart, onEnd, onAiFail } = opts;
  if (!ai) return deviceSay(my, text, lang, rate, opts);
  synth?.cancel(); audio("playback");
  stopAi = voiceAi.speak(ai, { onStart: () => my === token && onStart?.(voiceAi.loudness), onEnd: () => { if (my === token) { stopAi = null; onEnd?.(); } },
    onFail: (kind, detail) => { if (my !== token) return; stopAi = null; onAiFail?.(kind, detail); deviceSay(my, text, lang, rate, opts); } });
}
function deviceSay(my, text, lang, rate, { onStart, onEnd, onFail, onWord, onGap, who, mood }) {
  if (!synth) return onFail?.();
  const list = who ? phrases(text) : [{ text, at: 0 }], [mr, mp] = MOOD[mood] || [1, 1], own = who ? 1 + (((who.voice || 0) % 9) - 4) * 0.01 : 1;
  let i = 0, attempt = 0, began = false;
  const speak = () => {
    if (my !== token) return;
    const p = list[i], n = ++attempt, mine = i;
    let started = false;
    const live = () => my === token && n === attempt && mine === i;
    const begin = () => { if (!live() || started) return; started = true; if (!began) { began = true; onStart?.(); } else onWord?.(p.at); };
    const again = () => {
      if (!live()) return;
      if (n >= 2) { token++; synth.cancel(); return onFail?.(); }
      attempt = -1; synth.cancel(); attempt = n; setTimeout(speak, 250);
    };
    const done = () => {
      if (++i >= list.length) return onEnd?.();
      attempt = 0; onGap?.();
      const slow = { hurried: 0.45, skeptic: 1.5, warm: 1.2, analytic: 1.2 }[who?.temper] || 1;
      setTimeout(speak, (/…|\.\.\.$/.test(p.text) ? 520 : /[?]$/.test(p.text) ? 330 : 240) * slow);
    };
    const u = (keep = new SpeechSynthesisUtterance(p.text)), ask = /\?["»”)]*$/.test(p.text), wow = /!["»”)]*$/.test(p.text);
    u.lang = lang; u.rate = Math.min(1.6, rate * (who ? mr * own * (p.text.length < 18 ? 0.95 : 1) * (wow ? 1.04 : 1) : 1));
    if (who?.pitch) u.pitch = Math.max(0.6, Math.min(1.5, who.pitch * mp * (ask ? 1.07 : wow ? 1.05 : i ? 0.98 : 1)));
    if (n === 1) { const v = deviceVoice(lang, who); if (v) u.voice = v; } // lần thử lại để máy tự chọn giọng
    u.onstart = begin;
    u.onboundary = (e) => { if (live() && e.name !== "sentence") { begin(); onWord?.(p.at + e.charIndex); } };
    u.onend = () => { if (live()) started ? done() : again(); };
    u.onerror = () => again();
    audio("playback"); synth.resume(); synth.speak(u);
    setTimeout(() => { if (live() && !started) synth.speaking ? begin() : again(); }, 3000);
  };
  // Chrome và Safari nuốt câu mới nếu speak() ngay sau cancel()
  if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(speak, 200); } else speak();
}
synth?.getVoices();
