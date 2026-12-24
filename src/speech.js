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
  begin();
  return {
    stop() { active = false; try { rec.stop(); } catch {} setTimeout(() => finish(true), 1500); },
    cancel() { finish(false); try { rec.abort(); } catch {} },
  };
}

const synth = window.speechSynthesis;
let keep; // giữ tham chiếu, tránh Chrome dọn mất utterance giữa chừng
export const canSpeak = !!synth;
export const hush = () => synth?.cancel();
export function unlock() { if (synth) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } } // iOS cần một lần chạm
export const hasVoice = (lang) => !synth || !synth.getVoices().length || synth.getVoices().some((v) => v.lang.replace("_", "-").startsWith(lang.slice(0, 2)));
export function say(text, lang, rate = 1) {
  if (!synth || !text) return;
  synth.cancel();
  const vs = synth.getVoices().map((v) => [v, v.lang.replace("_", "-")]);
  const v = vs.find(([, l]) => l === lang) || vs.find(([, l]) => l.startsWith(lang.slice(0, 2)));
  keep = new SpeechSynthesisUtterance(text);
  keep.lang = lang; keep.rate = rate; if (v) keep.voice = v[0];
  synth.speak(keep);
}
synth?.getVoices();
