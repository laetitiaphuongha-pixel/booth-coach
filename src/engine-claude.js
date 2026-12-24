import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM, HINT_SCHEMA, REPORT_SCHEMA, HINT_REQUEST, STOP_REQUEST, goMessage, READY, paceNote } from "./prompt.js";

export const MODELS = {
  "claude-opus-5-6": "Claude Opus 5.6 (mặc định)",
  "claude-sonnet-5-6": "Claude Sonnet 5.6 (rẻ hơn)",
  "claude-haiku-5-5": "Claude Haiku 5.5 (rẻ nhất)",
};

// App chạy hoàn toàn trong trình duyệt với key của chính người dùng, không có server trung gian.
const client = (key) => new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });

function request(model, messages, effort, max_tokens, schema) {
  // Fallback phía server khi bộ lọc an toàn từ chối nhầm; Haiku không hỗ trợ.
  const fb = model.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };
  return {
    model, max_tokens, system: SYSTEM, messages, cache_control: { type: "ephemeral" },
    output_config: { effort, ...(schema && { format: { type: "json_schema", schema } }) }, ...fb,
  };
}
const textOf = (m) => m.content.filter((b) => b.type === "text").map((b) => b.text).join("");

async function json(key, model, messages, effort, schema, signal) {
  const m = await client(key).beta.messages.stream(request(model, messages, effort, 16000, schema), { signal }).finalMessage();
  if (m.stop_reason !== "end_turn") throw new Error(`Claude dừng giữa chừng (${m.stop_reason}). Hãy thử lại.`);
  return JSON.parse(textOf(m));
}

export const initMessages = (s) => [
  { role: "user", content: goMessage(s.cfg, s.persona) },
  { role: "assistant", content: READY },
];

// Lịch sử chỉ được nối thêm (append-only): khối thinking gắn với đúng cuộc trò chuyện này.
// Trả về messages mới; app chỉ lưu lại khi lượt thành công.
export async function reply({ key, session, userText, note, onText, signal }) {
  const notes = [note, paceNote(session.turns)].filter(Boolean).join("\n");
  const messages = [...session.msgs, { role: "user", content: userText }];
  if (notes) messages.push({ role: "system", content: notes });
  const stream = client(key).beta.messages.stream(request(session.model, messages, "low", 8000), { signal });
  let acc = "";
  stream.on("text", (d) => onText((acc += d)));
  const m = await stream.finalMessage();
  if (m.stop_reason !== "end_turn") throw new Error(m.stop_reason === "refusal"
    ? "Claude từ chối lượt này. Hãy nói lại theo cách khác." : `Câu trả lời bị ngắt (${m.stop_reason}).`);
  return { raw: textOf(m), msgs: [...messages, { role: "assistant", content: m.content }] };
}

export const hints = async ({ key, session, signal }) =>
  (await json(key, session.model, [...session.msgs, { role: "user", content: HINT_REQUEST }], "low", HINT_SCHEMA, signal)).hints.slice(0, 3);

export const debrief = ({ key, session, trailing, signal }) =>
  json(key, session.model, [...session.msgs, { role: "user", content: [trailing, STOP_REQUEST].filter(Boolean).join("\n\n") }], "medium", REPORT_SCHEMA, signal);

// Kiểm tra key bằng Models API – không tốn token
export const testKey = (key, model) => client(key).models.retrieve(model);

export function explain(e) {
  if (e instanceof Anthropic.AuthenticationError) return "API key không hợp lệ. Mở Cài đặt để kiểm tra lại.";
  if (e instanceof Anthropic.PermissionDeniedError) return "Key này không có quyền dùng model đã chọn.";
  if (e instanceof Anthropic.NotFoundError) return "Tài khoản chưa dùng được model đã chọn.";
  if (e instanceof Anthropic.RateLimitError) return "Đang vượt giới hạn tốc độ. Đợi một chút rồi thử lại.";
  if (e instanceof Anthropic.APIConnectionError) return "Không kết nối được tới Claude. Kiểm tra mạng.";
  if (e instanceof Anthropic.APIError) return `Lỗi Claude API ${e.status ?? ""}: ${e.error?.error?.message ?? e.message}`;
  if (e instanceof SyntaxError) return "Claude trả về dữ liệu không đọc được. Hãy thử lại.";
  return e.message || "Có lỗi không xác định.";
}
