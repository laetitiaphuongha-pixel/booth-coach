import { SYSTEM, HINT_SCHEMA, REPORT_SCHEMA, HINT_REQUEST, stopRequest, goMessage, READY, leaveNote, COACH, COACH_SCHEMA } from "./prompt.js";

// Google Gemini, gói miễn phí. Hết hạn mức ở model này thì tự chuyển sang model kế tiếp.
export const MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
const URL_ = "https://generativelanguage.googleapis.com/v1beta/models/";

class ApiError extends Error { constructor(status, reason, message) { super(message); this.status = status; this.reason = reason; } }

// Google không trả lời trong thời hạn thì dừng, không để người dùng chờ mãi
class SlowError extends Error {}
async function call(path, key, body, signal, ms = 10000) {
  const ctl = new AbortController(), stop = () => ctl.abort();
  let late = false;
  const timer = setTimeout(() => { late = true; stop(); }, ms);
  if (signal?.aborted) stop(); else signal?.addEventListener("abort", stop);
  try { return await send(path, key, body, ctl.signal); }
  catch (e) { throw late ? new SlowError("Gemini không phản hồi. Thử lại, hoặc nói tiếp bằng Demo.") : e; }
  finally { clearTimeout(timer); signal?.removeEventListener("abort", stop); }
}
async function send(path, key, body, signal) {
  const r = await fetch(URL_ + path, { method: body ? "POST" : "GET", signal, headers: { "x-goog-api-key": key, ...(body && { "content-type": "application/json" }) }, body: body && JSON.stringify(body) });
  const j = await r.json().catch((e) => { if (signal.aborted) throw e; return {}; });
  if (!r.ok) throw new ApiError(r.status, j.error?.details?.find((d) => d.reason)?.reason, j.error?.message || r.statusText);
  return j;
}
const textOf = (c) => (c?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
// Chữ ký suy luận chỉ có nghĩa với model đã tạo ra nó
const unsigned = (contents) => contents.map((c) => ({ role: c.role, parts: c.parts.filter((p) => !p.thought).map(({ thoughtSignature, ...p }) => p) }));

async function generate(s, key, contents, { schema, level = "LOW", max = 4096, signal, ms, system = SYSTEM }) {
  const start = Math.max(0, MODELS.indexOf(s.gmodel)), order = [...MODELS.slice(start), ...MODELS.slice(0, start)];
  let last;
  for (const model of order) {
    try {
      const j = await call(`${model}:generateContent`, key, {
        systemInstruction: { parts: [{ text: system }] },
        contents: s.gmodel && model !== s.gmodel ? unsigned(contents) : contents,
        generationConfig: { maxOutputTokens: max, thinkingConfig: { thinkingLevel: level }, ...(schema && { responseMimeType: "application/json", responseJsonSchema: schema }) },
      }, signal, ms);
      const c = j.candidates?.[0];
      if (c?.finishReason !== "STOP" || !textOf(c.content)) throw new Error(`Gemini chưa trả lời được lượt này (${c?.finishReason || j.promptFeedback?.blockReason || "trống"}). Thử lại hoặc nói cách khác.`);
      s.gmodel = model;
      return c.content;
    } catch (e) {
      if (!(e instanceof SlowError || (e instanceof ApiError && [404, 429, 500, 503].includes(e.status)))) throw e;
      if (!last || e.status === 429) last = e;
    }
  }
  throw last;
}
const say = (role, ...texts) => ({ role, parts: texts.filter(Boolean).map((text) => ({ text })) });

let company = "";
export const setCompany = (t) => { company = t; };
export const initMessages = (s) => [say("user", goMessage(s.cfg, s.persona)), say("model", READY)];

export async function reply({ key, session: s, userText, note, signal }) {
  const app = [note, leaveNote(s)].filter(Boolean).join(" ");
  const msgs = [...s.msgs, say("user", userText, app && `[APP] ${app}`)];
  const c = await generate(s, key, msgs, { signal });
  return { raw: textOf(c), msgs: [...msgs, { role: "model", parts: c.parts }] };
}
export const hints = async ({ key, session: s }) =>
  JSON.parse(textOf(await generate(s, key, [...s.msgs, say("user", HINT_REQUEST + company)], { schema: HINT_SCHEMA }))).hints.slice(0, 3);
export const debrief = async ({ key, session: s, trailing }) =>
  JSON.parse(textOf(await generate(s, key, [...s.msgs, say("user", trailing, stopRequest(s.log) + company)], { schema: REPORT_SCHEMA, level: "MEDIUM", max: 32768, ms: 90000 })));

// Chấm một câu nói lại
export const assess = async ({ key, text, item, lang, signal }) =>
  JSON.parse(textOf(await generate({}, key, [say("user", `Ngôn ngữ của salon: ${lang}\nBuyer nói: ${item.buyer || "(buyer vừa bước tới, người dùng chào trước)"}\nLần trước người dùng nói: ${item.old}\nCâu mẫu: ${item.better || "(không có)"}\nNgười dùng nói lại: ${text}` + company)], { schema: COACH_SCHEMA, system: COACH, signal })));

export const testKey = (key) => call(MODELS[0], key); // chỉ đọc thông tin model, không tốn lượt

export function explain(e) {
  if (e instanceof ApiError) {
    if (e.reason === "API_KEY_INVALID" || e.status === 401) return "Gemini key chưa đúng. Mở Cài đặt để kiểm tra (key mới tạo có thể cần khoảng 1 phút).";
    if (e.status === 403) return "Key này chưa được phép dùng Gemini API. Hãy tạo key mới trong Google AI Studio.";
    if (e.status === 429) return "Hết lượt miễn phí lúc này. Đợi 1 phút rồi thử lại. Nếu vẫn lỗi, hạn mức hôm nay đã hết: chuyển sang Demo hoặc quay lại ngày mai.";
    if (e.status >= 500) return "Gemini đang quá tải. Đợi một chút rồi thử lại.";
    return `Lỗi Gemini ${e.status}: ${e.message}`;
  }
  if (e instanceof TypeError && /fetch|load|network/i.test(e.message)) return "Không kết nối được. Kiểm tra mạng.";
  if (e instanceof SyntaxError) return "Dữ liệu trả về không đọc được. Hãy thử lại.";
  return e.message || "Có lỗi không xác định.";
}
