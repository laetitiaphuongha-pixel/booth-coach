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
export function listen({ lang, onText, onDone, onError }) {
  let base = "", cur = "", active = true, finished = false, rec, fails = 0;
  const full = () => (base + " " + cur).replace(/\s+/g, " ").trim();
  const finish = (send) => { if (finished) return; finished = true; active = false; onDone(send ? full() : ""); };
  const fail = (m) => { if (finished) return; onError(m); finish(false); };
  const begin = () => {
    rec = new SR();
    rec.lang = lang; rec.interimResults = true;
    rec.continuous = !android; // Android lặp chữ khi bật continuous
    rec.onresult = (e) => { fails = 0; cur = [...e.results].map((r) => r[0].transcript).join(" "); if (!finished) onText(full()); };
    rec.onerror = (e) => { if (MSG[e.error]) fail(MSG[e.error]); };
    rec.onend = () => {
      if (finished) return;
      base = full(); cur = "";
      if (!active) return finish(true);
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
let keep, token = 0; // keep: giữ tham chiếu, tránh Chrome dọn mất utterance giữa chừng
export const canSpeak = !!synth;
export const hush = () => { token++; synth?.cancel(); };
// iOS/Android chỉ cho phát tiếng sau khi đã phát một lần ngay trong cú chạm
export function unlock() { if (!synth || synth.speaking) return; const u = new SpeechSynthesisUtterance("."); u.volume = 0; synth.speak(u); }
export const hasVoice = (lang) => !synth || !synth.getVoices().length || synth.getVoices().some((v) => v.lang.replace("_", "-").startsWith(lang.slice(0, 2)));
// iPhone: chuyển loa giữa chế độ thu và phát, nếu không tiếng sẽ rất nhỏ hoặc mất
const audio = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} };

// Đọc thành tiếng; nếu máy không phát thì thử lại một lần, rồi báo onFail
export function say(text, lang, rate = 1, { onStart, onEnd, onFail } = {}) {
  if (!synth) return onFail?.();
  if (!text) return;
  const my = ++token;
  let attempt = 0;
  const speak = () => {
    if (my !== token) return;
    const n = ++attempt;
    let started = false;
    const live = () => my === token && n === attempt;
    const begin = () => { if (live() && !started) { started = true; onStart?.(); } };
    const again = () => {
      if (!live()) return;
      if (n >= 2) { token++; synth.cancel(); return onFail?.(); }
      attempt = -1; synth.cancel(); attempt = n; setTimeout(speak, 250);
    };
    const u = (keep = new SpeechSynthesisUtterance(text));
    u.lang = lang; u.rate = rate;
    if (n === 1) { // lần thử lại để máy tự chọn giọng
      const vs = synth.getVoices().map((v) => [v, v.lang.replace("_", "-")]);
      const v = vs.find(([, l]) => l === lang) || vs.find(([, l]) => l.startsWith(lang.slice(0, 2)));
      if (v) u.voice = v[0];
    }
    u.onstart = begin;
    u.onend = () => { if (live()) started ? onEnd?.() : again(); };
    u.onerror = () => again();
    audio("playback"); synth.resume(); synth.speak(u);
    setTimeout(() => { if (live() && !started) synth.speaking ? begin() : again(); }, 3000);
  };
  // Chrome và Safari nuốt câu mới nếu speak() ngay sau cancel()
  if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(speak, 200); } else speak();
}
synth?.getVoices();
