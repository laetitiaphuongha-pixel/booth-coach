import { FAIRS, fairOf, ttsOf, migrate, GROUPS, TABLE, PACES, CRITERIA, TEMPERS, newPersona, randomCfg, isStopCommand } from "./config.js";
import { changeNote, CUT_NOTE, READY } from "./prompt.js";
import * as gemini from "./engine-gemini.js";
import * as mock from "./engine-mock.js";
import * as sp from "./speech.js";
import * as vai from "./voice-ai.js";
import * as voc from "./vocab.js";
import * as face from "./avatar.js";
import * as firm from "./company.js";
import * as pg from "./progress.js";
import { noise } from "./noise.js";
import { scene, bay, shore, drum, mark } from "./art.js";

// ---------- Lưu trữ ----------
const load = (k, d) => { try { return JSON.parse(localStorage.getItem("fbc." + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem("fbc." + k, JSON.stringify(v)); return true; } catch { toast("Bộ nhớ trình duyệt đã đầy hoặc bị chặn, không lưu được."); return false; } };

const settings = { engine: "mock", remember: true, rate: 1, autoSend: true, mute: false, voiceOnly: true, aiVoice: true, ...load("settings", {}) };
// Bản cũ dùng Claude API: xoá key cũ, chuyển về Demo
if (settings.engine === "claude") settings.engine = "mock";
localStorage.removeItem("fbc.key"); sessionStorage.removeItem("fbc.key");
let apiKey = load("gkey", "") || sessionStorage.getItem("fbc.gkey") || "";
let cfg = migrate({ seg: "fit", exp: "backup", src: "es", diff: "real", lang: "bi", pace: "natural", table: [TABLE[0], TABLE[1]], tableNote: "", ...load("cfg", {}) });
let persona = load("persona", null);
if (!persona?.temper || !load("cfg", {}).fair) persona = newPersona(cfg);
let session = load("session", null);
if (session && !session.cfg.fair) session = null; // phiên dở của bản cũ
if (session) { session.cfg = migrate(session.cfg); mock.repair(session); }
let history = load("history", []);
let bank = load("vocab", null);
let drill = null, drillRec = null; // bài tập đang làm
let vfrom = load("vfrom", "fr"), vto = load("vto", null) || fairOf(cfg).lt.slice(0, 2);
if (vto === vfrom) vfrom = "vi";
face.setPace(load("pace", {}));
if (!bank) { // lần đầu: gom từ các phiên cũ
  bank = []; for (const h of history) bank = voc.merge(bank, voc.harvest(h.log, (h.report.lines || []).map((l) => l.better || ""), fairOf(h.cfg).i, new Set(bank.map((w) => w.id))), h.cfg.fair)[0];
  save("vocab", bank);
}
let co = firm.tidy(load("company", null));
const useCompany = () => { mock.setCompany(co); gemini.setCompany(firm.brief(co)); };
useCompany();
let redo = null;                       // đang luyện lại câu yếu
let chart = false, chartOn = null, chartEngine = null; // màn hình tiến bộ
let tab = "setup", openId = null;
let slow = false;     // chờ lâu hơn bình thường
let busy = null;      // AbortController của lượt đang chờ
let debriefing = false, debriefError = "", replyError = "";
let voice = "idle"; // idle | loading | speaking | blocked
let rec = null, latched = false, downAt = 0, draft = "";
let micLang = cfg.lang === "vi" ? "vi" : "local";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const opt = (g, c = cfg) => (g === "lang" && c.lang === "local" ? fairOf(c).lang : GROUPS[g].opts[c[g]] ?? "Luxury / Tailor-made");
const micName = () => (micLang === "vi" ? "Tiếng Việt" : fairOf(session?.cfg || cfg).short);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const saveSession = () => save("session", session);
let toastTimer;
function toast(m) { const t = $("#toast"); t.textContent = m; if (t.matches(":popover-open")) t.hidePopover(); t.showPopover(); t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 4200); }

const I = {
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  booth: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  cards: '<path d="M8 4h11v13H8zM5 8v12h11M11 9h5M11 12.5h3"/>',
  chart: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  send: '<path d="M5 12h13M12 5l7 7-7 7"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4"/>',
  dice: '<path d="M4 8h3c5 0 5 8 10 8h3M4 16h3c1.500 0 2.500-.7 3.300-1.700M13.700 9.700C14.500 8.700 15.500 8 17 8h3M18 5l3 3-3 3M18 13l3 3-3 3"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

// ---------- Khung ----------
const TABS = [["setup", "Thiết lập", "booth"], ["live", "Gian hàng", "chat"], ["debrief", "Nhận xét", "chart"], ["vocab", "Từ vựng", "cards"]];
function render() {
  $("#nav").innerHTML = TABS.map(([id, l, i]) => `<button data-act="tab" data-v="${id}" ${tab === id ? 'aria-current="page"' : ""}>${icon(i)}<span>${l}</span></button>`).join("");
  const v = $("#view"); v.className = tab;
  v.innerHTML = { setup: viewSetup, live: viewLive, debrief: viewDebrief, vocab: viewVocab }[tab]();
  syncNoise();
  if (tab === "setup") face.rest();
  if (tab === "live") drawFace();
  if (tab === "debrief" && redo && $("#face")) { $("#face").innerHTML = face.portrait(redo.persona); face.rest(); }
  if (tab === "live") { drawLog(); tick(); }
}
function go(t) { if (rec) stopMic(false); drillRec?.cancel(); if (redo) quiet(); tab = t; render(); $("#view").scrollTop = 0; }

const chips = (g) => `<fieldset><legend>${GROUPS[g].label}</legend><div class="opts ${g}">${Object.entries(g === "src" ? fairOf(cfg).src : g === "lang" ? { ...GROUPS.lang.opts, local: fairOf(cfg).lang } : GROUPS[g].opts).map(([k, l]) =>
  `<button data-act="opt" data-g="${g}" data-v="${k}" aria-pressed="${cfg[g] === k}"><b>${l}</b>${GROUPS[g].sub ? `<small>${GROUPS[g].sub[k]}</small>` : ""}</button>`).join("")}</div></fieldset>`;
const tableFields = () => `<div class="wrap">${TABLE.map((t) => `<button class="chip" data-act="table" data-v="${esc(t)}" aria-pressed="${cfg.table.includes(t)}">${esc(t)}</button>`).join("")}</div>
  <input id="tableNote" maxlength="120" placeholder="Thêm vật phẩm khác…" aria-label="Vật phẩm khác trên bàn" value="${esc(cfg.tableNote)}">`;
const useAI = () => settings.engine === "gemini" && !!apiKey;

const buyerCard = () => `<section class="buyer"><div><small>Khách sắp ghé gian hàng</small><h2>${esc(persona.name)}</h2><p>${esc(persona.role)}<br>${esc(persona.firm)}, ${esc(persona.city)}</p><p class="temper">${TEMPERS[persona.temper].label}</p><button class="ghost" data-act="random">${icon("dice")}Đổi buyer</button></div><div class="arch">${face.portrait(persona)}</div></section>`;
function viewSetup() {
  const running = session && !session.endedAt;
  return `<header class="hero">${bay}<div class="bar">${mark}<h1>Booth Coach</h1><span class="engine">${useAI() ? "AI Gemini" : "Demo"}</span>
      <button class="round" data-act="settings" aria-label="Cài đặt">${icon("gear")}</button></div>
    ${buyerCard()}</header>
  <div class="counter" aria-hidden="true"></div>
  <div class="pad">
    ${running ? `<button class="resume" data-act="tab" data-v="live">Phiên với ${esc(session.persona.name)} đang mở. <b>Quay lại</b></button>` : ""}
    <fieldset class="first"><legend>Bạn sắp tới salon nào?</legend><div class="fairs">${Object.entries(FAIRS).map(([k, f]) => `<button data-act="fair" data-v="${k}" aria-pressed="${cfg.fair === k}"><b>${f.name}</b><span>${f.city}</span><small>${f.short}</small></button>`).join("")}</div></fieldset>
    <section class="firm"><div><b>${co ? esc(co.name || "Hồ sơ công ty") : "Công ty của bạn"}</b><p>${co ? "Câu gợi ý sẽ dùng đúng thông tin công ty bạn." : "Nhập một lần để câu gợi ý dùng đúng thông tin của bạn."}</p></div><button class="ghost" data-act="company">${co ? "Sửa" : "Nhập hồ sơ"}</button></section>
    <h2 class="part">Buyer</h2>${["seg", "exp", "src", "diff"].map(chips).join("")}
    <h2 class="part">Cách luyện</h2>${["lang", "noise"].map(chips).join("")}
    <fieldset><legend>Trên bàn gian hàng có gì?</legend>${tableFields()}</fieldset>
  </div>
  <div class="gobar"><button class="go" data-act="go"><b>GO</b> Vào gian hàng</button></div>`;
}

// ---------- Live Booth ----------
const voiceMode = () => settings.voiceOnly;
// Giọng AI khi có key; m: { say: câu kèm thẻ cảm xúc, tone, mood }
const aiFor = (text, tts, persona, c, m = {}) => settings.aiVoice && vai.ready(apiKey) ? { key: apiKey, text: m.say || text, voice: vai.voiceFor(persona), style: vai.styleFor(persona, { tone: m.tone, noise: c.noise, rate: settings.rate, latam: c.src === "latam", lang: tts }) } : null;
let aiTold = "";
const aiFailed = (kind) => { if (aiTold === kind) return; aiTold = kind; toast(vai.EXPLAIN[kind] + " Tạm dùng giọng của máy."); };
const buyerSay = (text, m) => {
  const set = (v) => { voice = v; drawStage(); }, tts = ttsOf(session.cfg, session.cfg.lang);
  const speed = settings.rate * TEMPERS[session.persona.temper].rate * ({ mid: 1.06, high: 1.15 }[session.cfg.noise] || 1);
  face.finish();
  const ai = aiFor(text, tts, session.persona, session.cfg, m); if (ai) set("loading");
  sp.say(text, tts, speed, { who: session.persona, ai, mood: m?.mood, onAiFail: aiFailed, onStart: (level) => { set("speaking"); face.begin(text, tts, level ? 1 : speed, level); }, onWord: face.word, onGap: face.hold, onEnd: () => { face.finish(true); save("pace", face.getPace()); set("idle"); }, onFail: () => { face.finish(); set("blocked"); } });
};
const quiet = () => { sp.hush(); face.finish(); voice = "idle"; };
function drawFace() { const el = $("#face"); if (el && session) { el.innerHTML = face.portrait(session.persona); face.rest(); } }
const toDemo = () => (session.engine === "gemini" ? '<button class="go" data-act="usedemo">Nói tiếp bằng Demo</button>' : "");
function drawStage() {
  const el = $("#stage"); if (!el || !session) return;
  const last = session.log.at(-1), name = esc(session.persona.name.split(" ")[0]);
  const stuck = !busy && last?.who === "me";
  const [state, title, sub] = rec ? ["you", "Đang nghe bạn nói", latched ? "Chạm nút micro lần nữa để gửi." : "Thả tay để gửi."]
    : (busy || voice === "loading") && voice !== "speaking" ? ["think", `${name} đang nghĩ…`, slow ? "Mạng hoặc Gemini đang chậm, app đang thử cách khác. Đợi thêm chút nhé." : ""]
    : stuck ? ["", "Bị gián đoạn", esc(replyError || "Buyer chưa kịp trả lời câu này.")]
    : voice === "blocked" ? ["", "Máy chưa phát ra tiếng", sp.canSpeak ? `Bấm “Nghe lại”. Nếu vẫn im: tăng âm lượng, tắt chế độ im lặng, và cài giọng đọc ${(session.cfg.lang === "vi" ? "Tiếng Việt" : fairOf(session.cfg).lang).toLowerCase()} trong cài đặt điện thoại.` : "Trình duyệt này không có giọng đọc. Hãy mở link bằng Chrome hoặc Safari."]
    : voice === "speaking" ? ["speak", `${name} đang nói`, "Chạm micro nếu muốn ngắt lời."]
    : !last ? ["", "Đang chờ bạn chào trước…", "Bấm “Thử loa” để chắc chắn bạn nghe được, rồi chạm micro và chào."]
    : session.farewell ? ["", `${name} đã chào tạm biệt`, "Xem nhận xét, hoặc chạm micro nếu muốn nói tiếp."]
    : ["", "Tới lượt bạn", "Chạm micro để trả lời."];
  el.className = state;
  $("#stage-body").innerHTML = `<h2 role="status">${title}</h2><p>${sub}</p><div class="stage-acts">${
    stuck ? `<button class="ghost" data-act="retry">Thử lại</button>${toDemo()}`
    : session.farewell && !busy ? `<button class="ghost" data-act="relisten">${icon("sound")}Nghe lại</button><button class="go" data-act="end">Xem nhận xét</button>`
    : busy || rec ? "" : last ? `<button class="ghost" data-act="relisten">${icon("sound")}Nghe lại</button>`
    : `<button class="ghost" data-act="testsound">${icon("sound")}Thử loa</button>`}</div>`;
}
function viewLive() {
  if (!session || session.endedAt) return `<div class="empty">${scene}<h2>Gian hàng đang trống</h2><p>Chọn hồ sơ buyer rồi bấm GO để bắt đầu một phiên.</p><button class="go" data-act="tab" data-v="setup">Chọn buyer</button></div>`;
  const c = session.cfg, p = session.persona;
  return `<header class="live-top">
    <div class="who"><div><h2>${esc(p.name)}</h2><p>${esc(p.role)}, ${esc(p.city)}</p></div>
      <button class="texttoggle" data-act="textmode">${voiceMode() ? "Hiện chữ" : "Chỉ nghe"}</button>
      ${voiceMode() ? "" : `<button class="round" data-act="mute" aria-pressed="${settings.mute}" aria-label="${settings.mute ? "Bật" : "Tắt"} giọng buyer">${icon(settings.mute ? "mute" : "sound")}</button>`}</div>
    <div class="badges"><span>${fairOf(c).name} ${fairOf(c).city}</span><span>${opt("seg", c)}</span><span>${opt("exp", c)}</span><span>${opt("diff", c)}</span><span>${opt("lang", c)}</span>${c.noise && c.noise !== "off" ? `<span>${opt("noise", c)}</span>` : ""}</div>
    <div class="meter"><span id="turns"></span><span id="clock"></span></div>
    <div class="acts"><button data-act="change">Đổi nhịp / Chi tiết bàn</button><button class="end" data-act="end">Kết thúc &amp; Nhận xét</button></div>
  </header>
  ${voiceMode() ? '<div id="stage"><div id="face"></div><div id="stage-body"></div></div>' : '<div id="log" aria-live="polite"></div>'}
  <div class="composer">
    <div id="hints"></div>
    <div id="heard" hidden></div>
    ${voiceMode() ? '<button type="button" class="hint wide" data-act="hint">Gợi ý nhanh</button>' : `<form id="form"><button type="button" class="hint" data-act="hint">Gợi ý</button>
      <textarea id="text" rows="1" maxlength="1500" placeholder="Gõ lời của bạn…" aria-label="Lời của bạn">${esc(draft)}</textarea>
      <button class="round send" aria-label="Gửi">${icon("send")}</button></form>`}
    <div class="talk"><button type="button" class="lang" data-act="miclang" aria-label="Đổi ngôn ngữ micro"><small>Bạn nói</small><b>${micName()}</b></button>
      <button type="button" id="mic" aria-label="Giữ để nói">${icon("mic")}</button>
      <button type="button" class="cancel" data-act="cancelmic" id="micHelp"></button></div>
  </div>`;
}
function bubble(m, i) {
  if (m.who === "me") return `<div class="b me">${esc(m.text)}</div>`;
  return `<div class="b buyer"><p>${esc(m.text)}</p>${m.vi ? `<p class="vi">${esc(m.vi)}</p>` : ""}${sp.canSpeak ? `<button class="replay" data-act="replay" data-v="${i}" aria-label="Nghe lại">${icon("sound")}</button>` : ""}</div>`;
}
function drawLog() {
  if (!session) return;
  const el = $("#log"); if (!el) { const h = $("#hints"); if (h) h.innerHTML = ""; return micUi(); }
  const waiting = !session.log.length;
  el.innerHTML = (waiting ? `<div class="waiting"><p class="ready">${READY}</p><p><b>Đang chờ bạn chào trước…</b></p><p>${esc(session.persona.name)} đang bước ngang gian hàng. Giữ nút micro hoặc gõ câu chào.</p></div>` : "")
    + session.log.map(bubble).join("")
    + (busy ? `<div class="b buyer" id="typing"><span class="dots"><i></i><i></i><i></i></span></div>` : "")
    + (!busy && session.log.at(-1)?.who === "me" ? `<div class="retry"><p>${esc(replyError || "Buyer chưa kịp trả lời câu này.")}</p><button class="ghost" data-act="retry">Thử lại</button>${toDemo()}</div>` : "")
    + (session.farewell && !busy ? `<div class="retry"><p>Buyer đã chào tạm biệt. Bạn vẫn có thể nói tiếp.</p><button class="go" data-act="end">Xem nhận xét</button></div>` : "");
  el.scrollTop = el.scrollHeight;
  $("#hints").innerHTML = "";
  micUi();
}
function tick() {
  if (tab !== "live" || !session || session.endedAt || !$("#clock")) return;
  $("#clock").textContent = mmss(session.startedAt ? (Date.now() - session.startedAt) / 1000 : 0);
  $("#turns").textContent = `Lượt ${session.turns}`;
}
setInterval(tick, 1000);

function start() {
  if (settings.engine === "gemini" && !apiKey) { openSettings(); return toast("Dán Gemini key miễn phí, hoặc chọn Demo."); }
  if (session && !session.endedAt && session.turns && !confirm("Phiên đang mở sẽ bị bỏ, không chấm điểm. Bắt đầu phiên mới?")) return;
  busy?.abort(); busy = null; quiet(); sp.unlock(); replyError = "";
  save("cfg", cfg); save("persona", persona);
  session = { id: Date.now(), cfg: structuredClone(cfg), persona, engine: useAI() ? "gemini" : "mock", log: [], msgs: [], turns: 0, note: "", startedAt: 0 };
  if (useAI()) session.msgs = gemini.initMessages(session);
  else { session.script = mock.makeScript(cfg, persona, load("recent", [])); save("recent", [`hola-${persona.temper}:${session.script.hola}`, ...session.script.keys, ...load("recent", [])].slice(0, 24)); }
  micLang = cfg.lang === "vi" ? "vi" : "local"; draft = "";
  saveSession(); go("live");
}

// Tách lời thoại, bản dịch và dấu hiệu chào tạm biệt; khi đang stream thì giấu marker dở dang
function parse(raw) {
  const fin = raw.includes("[[FIN]]");
  const tone = raw.match(/\[\[TONE\]\]\s*:?\s*([^\n[\]]{1,90})/)?.[1].trim() || "";
  const [text, vi = ""] = raw.replace(/\[\[TONE\]\][^\n[]*/g, "").replace("[[FIN]]", "").split("[[VI]]");
  const cut = (s) => s.replace(/\[\[?[A-Z]*\]?$/, "").trim();
  return { text: vai.untag(cut(text)), say: cut(text), vi: vai.untag(cut(vi)), fin, tone };
}

function send(text) {
  text = text.trim(); if (!text || !session || session.endedAt || busy) return;
  if (isStopCommand(text)) return end();
  session.startedAt ||= Date.now();
  // Nếu lượt trước lỗi, câu mới được gộp chung vào cùng một lượt
  if (session.log.at(-1)?.who !== "me") session.turns++;
  session.log.push({ who: "me", text });
  session.farewell = false; saveSession(); respond();
}
const trailing = (s) => { const out = []; for (let i = s.log.length - 1; i >= 0 && s.log[i].who === "me"; i--) out.unshift(s.log[i].text); return out.join("\n"); };

async function respond() {
  const s = session, ctl = (busy = new AbortController()), note = s.note;
  if (s.cut && !s.log.some((m) => m.who === "buyer")) s.cut = false;
  voice = "idle"; slow = false;
  const lag = setTimeout(() => { if (busy === ctl) { slow = true; drawStage(); } }, 6000);
  let spoken = false, lastText = "";
  const speakOnce = (t, m) => { if (spoken || (settings.mute && !voiceMode()) || rec) return; spoken = true; try { buyerSay(t, m); } catch { voice = "blocked"; } };
  replyError = ""; drawLog(); tick();
  try {
    const eng = s.engine === "gemini" ? gemini : mock;
    const out = await eng.reply({ key: apiKey, session: s, userText: trailing(s), note: [note, s.cut && CUT_NOTE].filter(Boolean).join(" "), signal: ctl.signal, onText(raw) {
      if (busy !== ctl) return;
      const r = parse(raw), el = $("#typing");
      if (el && r.text) { el.innerHTML = `<p>${esc(r.text)}</p>${r.vi ? `<p class="vi">${esc(r.vi)}</p>` : ""}`; $("#log").scrollTop = 1e9; }
      if (raw.includes("[[VI]]")) speakOnce(r.text, r); // đọc phần ES ngay, không đợi dịch xong
      lastText = r.text;
    } });
    if (busy !== ctl) return;
    const r = parse(out.raw);
    if (!r.text) throw new Error("Buyer không nói gì. Hãy thử lại.");
    s.msgs = out.msgs; if (s.note === note) s.note = ""; s.cut = false;
    const how = { say: r.say, tone: out.tone || r.tone, mood: out.mood };
    s.log.push({ who: "buyer", text: r.text, vi: r.vi, how, hints: out.hints, topic: out.topic });
    s.farewell = r.fin; busy = null; saveSession();
    if (tab === "live") speakOnce(r.text, how);
  } catch (e) {
    if (ctl.signal.aborted || (busy && busy !== ctl)) return;
    busy = null; if (lastText) quiet(); replyError = gemini.explain(e);
  } finally { clearTimeout(lag); }
  if (tab === "live") { drawLog(); tick(); }
}

async function showHints() {
  const box = $("#hints"); if (box.innerHTML) { box.innerHTML = ""; return; }
  const s = session, last = s.log.at(-1);
  if (busy || last?.who === "me") return toast("Đợi buyer nói xong đã.");
  let h = last ? last.hints : mock.openers(s.cfg);
  if (!h) {
    box.innerHTML = `<p class="load">Đang nghĩ gợi ý…</p>`;
    try { h = last.hints = await gemini.hints({ key: apiKey, session: s }); saveSession(); }
    catch (e) { box.innerHTML = ""; return toast(gemini.explain(e)); }
    if (session !== s || s.log.at(-1) !== last || !box.isConnected || !box.innerHTML) return;
  }
  box.innerHTML = h.map((x) => `<button data-act="${voiceMode() ? "hearhint" : "usehint"}" data-v="${esc(x.text)}"><b lang="${fairOf(s.cfg).lt}">${esc(x.text)}</b><small>${esc(x.vi)}</small></button>`).join("");
  if ($("#log")) $("#log").scrollTop = 1e9;
}

// ---------- Micro: giữ để nói, hoặc chạm một lần để rảnh tay ----------
function syncNoise() { noise(tab === "live" && session && !session.endedAt && !rec && !document.hidden ? session.cfg.noise : "off"); }
let cutTimer;
// Chỗ ồn: nói quá lâu thì buyer ngắt lời (nhiều nhất hai lần một phiên)
function armCut() {
  clearTimeout(cutTimer); const s = session, wait = { mid: 20000, high: 13000 }[s.cfg.noise], mine = rec;
  if (!wait || s.turns < 1 || (s.cuts || 0) >= 2 || !(voiceMode() || settings.autoSend)) return;
  cutTimer = setTimeout(() => { if (!rec || rec !== mine || session !== s || heardNow.split(/\s+/).length < 12) return; s.cuts = (s.cuts || 0) + 1; s.cut = true; stopMic(); }, wait);
}
let heardNow = "";
function micUi() {
  syncNoise();
  const m = $("#mic"); if (!m) return;
  m.classList.toggle("on", !!rec); m.disabled = !!busy; m.classList.toggle("off", !sp.canListen);
  m.setAttribute("aria-label", rec ? "Gửi lời vừa nói" : "Giữ để nói");
  const h = $("#micHelp"); h.disabled = !rec;
  h.innerHTML = rec ? "<b>Huỷ</b>" : `<small>${busy ? "Buyer đang trả lời" : "Giữ để nói, hoặc chạm để rảnh tay"}</small>`;
  drawStage();
  const d = $("#heard"); d.hidden = !rec || voiceMode(); if (!rec) d.textContent = "";
}
function startMic() {
  if (rec || busy) return;
  if (!sp.canListen) return toast(sp.listenProblem);
  quiet(); latched = false; downAt = Date.now();
  rec = sp.listen({
    lang: ttsOf(session.cfg, micLang),
    onText: (t) => { heardNow = t; const d = $("#heard"); if (d) { d.textContent = t; d.scrollTop = 1e9; } },
    onError: toast,
    onDone: (t) => {
      rec = null; micUi();
      if (!t) return;
      if (voiceMode() || settings.autoSend || isStopCommand(t)) return send(t);
      const el = $("#text"); if (el) { el.value = draft = [draft, t].filter(Boolean).join(" "); grow(el); }
    },
  });
  heardNow = ""; armCut();
  micUi(); $("#heard") && ($("#heard").textContent = "Đang nghe…");
}
function stopMic(sendIt = true) { if (!rec) return; sendIt ? rec.stop() : rec.cancel(); }
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#mic") || e.button) return;
  if (rec) { downAt = 0; return stopMic(); }
  vai.prime(); startMic(); try { e.target.closest("#mic").setPointerCapture(e.pointerId); } catch {}
});
const release = (e) => { if (!rec || !downAt || !e.target.closest?.("#mic")) return; if (Date.now() - downAt < 400 || e.type === "pointercancel") { latched = true; drawStage(); } else if (!latched) stopMic(); downAt = 0; };
document.addEventListener("pointerup", release);
document.addEventListener("pointercancel", release);
document.addEventListener("contextmenu", (e) => { if (e.target.closest("#mic")) e.preventDefault(); });

// ---------- Debrief ----------
async function end() {
  if (!session || debriefing) return;
  stopMic(false); busy?.abort(); busy = null; quiet();
  if (!session.turns) { session = null; save("session", null); toast("Chưa có lượt nào nên không chấm điểm."); return go("setup"); }
  session.endedAt ||= Date.now(); // khoá nhập vai
  debriefing = true; debriefError = ""; openId = null; go("debrief");
  const s = session;
  try {
    const r = clean(await (s.engine === "gemini" ? gemini : mock).debrief({ key: apiKey, session: s, trailing: trailing(s) }));
    const terms = s.engine === "gemini" ? r.vocab.map((w) => voc.LANGS.map((l) => w?.[l.k])) : voc.harvest(s.log, r.lines.map((l) => l.better), fairOf(s.cfg).i, new Set(bank.map((w) => w.id)));
    const [grown, fresh] = voc.merge(bank, terms, s.cfg.fair); bank = grown; save("vocab", bank);
    delete r.vocab; r.words = fresh.map((w) => w.id);
    const total = Math.round(Object.values(r.scores).reduce((a, x) => a + x.score, 0) / 4);
    const item = { id: s.id, cfg: s.cfg, persona: s.persona, engine: s.engine, turns: s.turns, secs: Math.round((s.endedAt - s.startedAt) / 1000), total, report: r, log: s.log.map(({ who, text, vi, topic }) => ({ who, text, vi, ...(topic && { topic }) })) };
    history = [item, ...history.filter((h) => h.id !== s.id)].slice(0, 50); save("history", history);
    openId = s.id;
    if (session === s) { session = null; save("session", null); }
    persona = newPersona(cfg, s.persona); save("persona", persona); // phiên sau gặp người khác
  } catch (e) { debriefError = gemini.explain(e); }
  debriefing = false; if (tab === "debrief") render();
}
function clean(r) {
  const scores = {};
  for (const k in CRITERIA) { const n = Number(r?.scores?.[k]?.score); if (!Number.isFinite(n)) throw new Error("Báo cáo thiếu điểm. Hãy thử lại."); scores[k] = { score: Math.max(0, Math.min(100, Math.round(n))), note: r.scores[k].note || "" }; }
  const a = (x) => (Array.isArray(x) ? x.slice(0, 3) : []);
  return { scores, strengths: a(r.strengths), weaknesses: a(r.weaknesses), lines: (Array.isArray(r.lines) ? r.lines : []).map((l) => ({ i: Number(l.i), better: l.better || "", better_vi: l.better_vi || "", tip: l.tip || "", errors: (Array.isArray(l.errors) ? l.errors : []).filter((e) => e?.wrong && e.right && e.wrong !== e.right) })), vocab: Array.isArray(r.vocab) ? r.vocab : [], grammarOff: !!r.grammarOff, next_focus: r.next_focus || "" };
}
const when = (t) => new Date(t).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

const switcher = () => `<div class="switch" role="group" aria-label="Xem"><button data-act="chart" data-v="" aria-pressed="${!chart}">Nhận xét</button><button data-act="chart" data-v="1" aria-pressed="${chart}">Tiến bộ</button></div>`;
function viewDebrief() {
  if (redo) return viewRedo();
  if (chart && !debriefing && history.length) return viewChart();
  if (debriefing) return `<div class="empty"><span class="dots"><i></i><i></i><i></i></span><h2>Đang viết nhận xét</h2><p>Buyer đã rời gian hàng. Coach đang đọc lại cuộc trò chuyện.</p></div>`;
  const pending = session?.endedAt ? `<div class="retry"><p>${esc(debriefError || "Phiên vừa rồi chưa có nhận xét.")}</p><button class="go" data-act="end">Thử chấm lại</button><button class="ghost" data-act="reopen">Quay lại cuộc trò chuyện</button></div>` : "";
  const h = !pending && (history.find((x) => x.id === openId) || history[0]);
  if (!h && !history.length) return pending ? `<div class="pad">${pending}</div>` : `<div class="empty">${scene}<h2>Chưa có phiên nào</h2><p>Luyện xong một phiên, điểm và nhận xét sẽ nằm ở đây.</p><button class="go" data-act="tab" data-v="setup">Chọn buyer</button></div>`;
  return `<div class="pad">${history.length ? switcher() : ""}${pending}${h ? report(h) : ""}
    <section class="hist"><h2>Lịch sử luyện tập</h2>${history.map((x) => `<div class="row"><button data-act="open" data-v="${x.id}" ${h && x.id === h.id ? 'aria-current="true"' : ""}><b>${x.total}</b><span>${esc(x.persona.name)}, ${fairOf(x.cfg).name}, ${opt("diff", x.cfg)}<small>${when(x.id)}${x.engine === "mock" ? ", demo" : ""}</small></span></button><button class="del" data-act="del" data-v="${x.id}" aria-label="Xoá phiên ${when(x.id)}">Xoá</button></div>`).join("")}</section></div>`;
}
function report(h) {
  const r = h.report, prev = history.find((x) => x.id < h.id && x.engine === h.engine), d = prev ? h.total - prev.total : null;
  const list = (a) => `<ul>${a.map((x) => `<li>${esc(x.point)}${x.quote ? `<q>${esc(x.quote)}</q>` : ""}</li>`).join("")}</ul>`;
  return `<header class="score"><div class="medal"><b>${h.total}</b><span>/100</span>${drum}</div><p>${esc(h.persona.name)}, ${opt("seg", h.cfg)}<br>${h.turns} lượt, ${mmss(h.secs)}${d === null ? "" : `<br><strong>${d > 0 ? "+" : ""}${d} so với phiên trước</strong>`}</p></header>
  ${h.engine === "mock" ? `<p class="note">Demo nhận ý bằng từ khoá nên điểm và gợi ý chỉ để tham khảo. Bật AI Gemini miễn phí trong Cài đặt để được chấm theo nội dung thật.</p>` : ""}
  <section class="bars">${Object.entries(CRITERIA).map(([k, l]) => `<div><p><span>${l}</span><b>${r.scores[k].score}</b></p><i><u style="width:${r.scores[k].score}%"></u></i><small>${esc(r.scores[k].note)}</small></div>`).join("")}</section>
  <section><h2>Điểm làm tốt</h2>${list(r.strengths)}</section>
  <section><h2>Chỗ chưa thuyết phục, dài dòng</h2>${list(r.weaknesses)}</section>
  ${redoButton(h)}
  ${r.lines ? review(h) : ""}
  ${r.words?.length ? `<section><h2>Từ mới của phiên này</h2>${wordRows(bank.filter((w) => r.words.includes(w.id)), fairOf(h.cfg).i)}<button class="ghost wide" data-act="drillnew" data-v="${h.id}">Luyện ${r.words.length} từ này</button></section>` : ""}
  ${r.next_focus ? `<section class="next"><h2>Phiên sau luyện gì</h2><p>${esc(r.next_focus)}</p></section>` : ""}
  <button class="go" data-act="again" data-v="${h.id}">Luyện lại với buyer này</button>
  ${r.lines ? "" : `<details open><summary>Toàn bộ hội thoại</summary><div class="transcript">${h.log.map((m) => `<div class="b ${m.who}"><p>${esc(m.text)}</p>${m.vi ? `<p class="vi">${esc(m.vi)}</p>` : ""}</div>`).join("")}</div></details>`}`;
}

// Từng câu: gạch chân chỗ sai (bấm để xem cách sửa), gợi ý câu hay hơn ngay bên dưới
function underline(text, errors, i) {
  const spots = [];
  errors.forEach((e, j) => {
    let at = text.indexOf(e.wrong); if (at < 0) at = text.toLowerCase().indexOf(e.wrong.toLowerCase());
    while (at >= 0 && spots.some((s) => at < s.end && at + e.wrong.length > s.at)) at = text.indexOf(e.wrong, at + 1);
    if (at >= 0) spots.push({ at, end: at + e.wrong.length, j });
  });
  let out = "", p = 0;
  for (const s of spots.sort((a, b) => a.at - b.at)) { out += esc(text.slice(p, s.at)) + `<span class="err" role="button" tabindex="0" aria-expanded="false" data-act="err" data-v="${i}-${s.j}">${esc(text.slice(s.at, s.end))}</span>`; p = s.end; }
  return out + esc(text.slice(p));
}
function review(h) {
  const f = fairOf(h.cfg), tts = ttsOf(h.cfg, "local"), total = h.report.lines.reduce((a, l) => a + l.errors.length, 0);
  let n = -1;
  return `<section data-id="${h.id}"><h2>Cách nói tự nhiên và chuyên nghiệp hơn</h2>
    <p class="fine">${h.report.grammarOff ? "Lần này chưa soát được ngữ pháp vì không kết nối được dịch vụ." : total ? "Bấm vào chỗ gạch chân để xem cách sửa." : h.engine === "mock" ? "Công cụ soát miễn phí không thấy lỗi, nhưng có thể bỏ sót" + (h.cfg.fair === "ttg" ? ", nhất là với tiếng Ý" : "") + ". AI Gemini soát kỹ hơn." : "Không phát hiện lỗi ngữ pháp."}</p>
    <div class="transcript">${h.log.map((m) => {
      if (m.who !== "me") return `<div class="b buyer"><p>${esc(m.text)}</p>${m.vi ? `<p class="vi">${esc(m.vi)}</p>` : ""}</div>`;
      n++; const l = h.report.lines.find((x) => x.i === n) || { errors: [] };
      return `<div class="mine"><div class="b me">${underline(m.text, l.errors, n)}</div><div class="fix" id="fix-${n}" aria-live="polite"></div>${l.better ? `<div class="better"><small>Nên nói</small><p lang="${f.lt}">${esc(l.better)}</p><p class="vi">${esc(l.better_vi)}</p>${l.tip ? `<p class="tip">${esc(l.tip)}</p>` : ""}${sp.canSpeak ? `<button class="ghost" data-act="sayes" data-tts="${tts}" data-v="${esc(l.better)}">${icon("sound")}Nghe câu này</button>` : ""}</div>` : ""}</div>`;
    }).join("")}</div></section>`;
}

// ---------- Luyện lại câu yếu ----------
function weak(h) {
  let n = -1; const out = [];
  h.log.forEach((m, at) => {
    if (m.who !== "me") return; n++;
    const l = (h.report.lines || []).find((x) => x.i === n), prev = h.log[at - 1];
    if (!l || !(l.better || l.errors.length)) return;
    const better = l.better || l.errors.reduce((t, e) => t.replace(e.wrong, () => e.right), m.text);
    out.push({ n, first: !prev, buyer: prev?.who === "buyer" ? prev.text : "", topic: prev?.topic, old: m.text, better, better_vi: l.better_vi, score: (l.better ? 3 : 0) + l.errors.length });
  });
  return out.sort((a, b) => b.score - a.score).slice(0, 3).sort((a, b) => a.n - b.n);
}
function redoButton(h) {
  const k = weak(h).length; if (!k) return "";
  const d = h.report.redo;
  return `<section class="redo-call"><h2>Nói lại ${k} câu yếu nhất</h2><p>${d ? `Lần gần nhất: đạt ${d.ok}/${d.total} câu.` : "Buyer hỏi lại đúng câu đó, bạn trả lời lại ngay cho nhớ."}</p><button class="go" data-act="redo" data-v="${h.id}">${d ? "Luyện lại lần nữa" : "Luyện lại ngay"}</button></section>`;
}
function startRedo(id) {
  const h = history.find((x) => x.id === +id); if (!h) return;
  redo = { h, cfg: migrate(h.cfg), persona: h.persona, items: weak(h), k: 0, ok: 0, state: "ask", tries: 0, res: null, text: "", shown: false };
  render(); $("#view").scrollTop = 0; redoSay();
}
function redoSay() {
  const d = redo, x = d?.items[d.k]; if (!x) return;
  if (!x.buyer) return face.rest();
  const tts = ttsOf(d.cfg, d.cfg.lang), speed = settings.rate * (TEMPERS[d.persona.temper]?.rate || 1), mark = (on) => $(".drill")?.classList.toggle("speak", on);
  sp.say(x.buyer, tts, speed, { who: d.persona, ai: aiFor(x.buyer, tts, d.persona, d.cfg, { tone: "asking the question again, patient" }), onAiFail: aiFailed, onStart: (level) => { mark(true); face.begin(x.buyer, tts, level ? 1 : speed, level); }, onWord: face.word, onGap: face.hold, onEnd: () => { face.finish(true); mark(false); }, onFail: () => { face.finish(); mark(false); toast("Máy chưa phát ra tiếng. Bấm loa để nghe lại."); } });
}
function viewRedo() {
  const d = redo, x = d.items[d.k], f = fairOf(d.cfg);
  if (!x) return `<div class="empty"><p class="big">${d.ok}/${d.items.length}</p><h2>${d.ok === d.items.length ? "Đã sửa được hết" : "Xong lượt này"}</h2><p>${d.ok === d.items.length ? "Các câu yếu của phiên này bạn đều đã nói lại tốt." : "Câu nào chưa đạt, bạn luyện thêm một lượt nữa sẽ quen miệng."}</p><button class="go" data-act="redo" data-v="${d.h.id}">Luyện thêm lượt nữa</button><button class="ghost" data-act="quitredo">Về nhận xét</button></div>`;
  const r = d.res, tip = r?.better ? r : x, show = r || d.shown, title = { ask: x.first ? "Chạm micro và chào trước" : "Chạm micro và trả lời lại", listen: "Đang nghe, chạm lần nữa khi nói xong", think: "Đang chấm…", done: r?.ok ? "Tốt hơn rồi" : "Gần được rồi, nói lại nhé" }[d.state];
  return `<div class="drill redo ${d.state === "done" ? (r.ok ? "right" : "wrong") : d.state}"><header><button class="ghost" data-act="quitredo">Thoát</button><i class="track"><u style="width:${(d.k / d.items.length) * 100}%"></u></i><span>Câu ${d.k + 1}/${d.items.length}</span></header>
    <div id="face"></div>
    <div class="ask">${x.buyer ? `<p lang="${f.lt}">${esc(x.buyer)}</p><button class="hear" data-act="redosay" aria-label="Nghe lại buyer">${icon("sound")}</button>` : "<p>Buyer vừa bước tới gian hàng của bạn.</p>"}</div>
    <p class="old"><small>Lần trước bạn nói</small>${esc(x.old)}</p>
    <b class="verdict" role="status">${title}</b>
    ${r ? `<div class="mine"><div class="b me">${underline(d.text, r.errors, 0)}</div>${r.errors.map((e) => `<p class="fixline"><s>${esc(e.wrong)}</s> <b>${esc(e.right)}</b></p>`).join("")}<p class="tip">${esc(r.tip)}</p></div>` : ""}
    ${sp.canListen ? `<button id="dmic" data-act="redomic" aria-label="${d.state === "listen" ? "Nói xong" : "Nói lại câu này"}" ${d.state === "think" ? "disabled" : ""}>${icon("mic")}</button>` : `<p class="fine">${esc(sp.listenProblem)}</p>`}
    <form id="rform"><input id="rtext" autocomplete="off" maxlength="600" placeholder="Hoặc gõ câu trả lời" aria-label="Gõ câu trả lời"><button class="round send" aria-label="Chấm câu này">${icon("send")}</button></form>
    <div class="dacts">${show ? "" : '<button class="ghost" data-act="redoshow">Xem gợi ý</button>'}<button class="${r?.ok ? "go" : "ghost"}" data-act="redonext">${d.k + 1 < d.items.length ? "Câu tiếp theo" : "Xem kết quả"}</button></div>
    ${show && tip.better ? `<div class="better"><small>Nên nói</small><p lang="${f.lt}">${esc(tip.better)}</p>${tip.better_vi ? `<p class="vi">${esc(tip.better_vi)}</p>` : ""}${sp.canSpeak ? `<button class="ghost" data-act="sayes" data-tts="${ttsOf(d.cfg, "local")}" data-v="${esc(tip.better)}">${icon("sound")}Nghe câu này</button>` : ""}</div>` : ""}</div>`;
}
function redoMic() {
  if (drillRec) return drillRec.stop();
  if (redo.state === "think") return;
  quiet(); const d = redo, before = d.state;
  drillRec = sp.listen({ lang: ttsOf(d.cfg, "local"), onText() {}, onError: toast, onDone(t) { drillRec = null; if (redo !== d) return; if (!t) { d.state = before; return keepScroll(render); } redoCheck(t); } });
  d.state = "listen"; keepScroll(render);
}
async function redoCheck(text) {
  const d = redo, x = d.items[d.k]; if (d.state === "think") return;
  Object.assign(d, { state: "think", text, res: null }); keepScroll(render);
  let r;
  try { if (useAI()) r = await gemini.assess({ key: apiKey, text, item: x, lang: fairOf(d.cfg).lang }); } catch (e) { toast(gemini.explain(e) + " Tạm chấm bằng Demo."); }
  r ||= await mock.assess({ text, item: x, cfg: d.cfg });
  if (redo !== d || d.items[d.k] !== x) return;
  d.res = { ok: r.ok === true, tip: String(r.tip || ""), better: r.better || "", better_vi: r.better_vi || "", errors: (Array.isArray(r.errors) ? r.errors : []).filter((e) => e?.wrong && e.right && e.wrong !== e.right) };
  d.state = "done"; d.tries++; if (d.res.ok) x.passed = true;
  render(); $(".verdict")?.scrollIntoView({ block: "center" });
}
function redoNext() {
  const d = redo; drillRec?.cancel(); quiet();
  d.ok = d.items.filter((x) => x.passed).length;
  Object.assign(d, { k: d.k + 1, state: "ask", tries: 0, res: null, text: "", shown: false });
  if (d.k >= d.items.length) { d.h.report.redo = { ok: d.ok, total: d.items.length }; save("history", history); }
  render(); $("#view").scrollTop = 0; redoSay();
}

// ---------- Tiến bộ ----------
const day = (t) => new Date(t).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
function viewChart() {
  const kinds = [...new Set(history.map((h) => h.engine === "gemini" ? "gemini" : "mock"))], eng = kinds.includes(chartEngine) ? chartEngine : kinds[0], list = history.filter((h) => (h.engine === "gemini" ? "gemini" : "mock") === eng);
  const on = list.find((h) => h.id === chartOn) || list[0], mins = Math.round(history.reduce((a, h) => a + h.secs, 0) / 60), known = bank.filter((w) => w.level >= voc.MAX).length;
  const bad = pg.habits(list.slice(0, 20)), top = bad[0]?.n || 1;
  return `<div class="pad progress">${switcher()}
    <dl class="stats"><div><dt>Phiên đã luyện</dt><dd>${history.length}</dd></div><div><dt>Phút nói chuyện</dt><dd>${mins}</dd></div><div><dt>Từ đã thuộc</dt><dd>${known}<small>/${bank.length}</small></dd></div></dl>
    ${kinds.length > 1 ? `<div class="opts engines">${kinds.map((k) => `<button data-act="charteng" data-v="${k}" aria-pressed="${k === eng}"><b>${k === "gemini" ? "AI Gemini" : "Demo"}</b></button>`).join("")}</div><p class="fine">Hai chế độ chấm khác nhau nên không gộp chung một biểu đồ.</p>` : ""}
    <section><h2>Điểm từng phiên</h2>${pg.line(list, on.id, (h) => day(h.id))}
      <div class="picked"><p><b>${on.total} điểm</b><span>${esc(on.persona.name)}, ${fairOf(on.cfg).name}, ${opt("diff", on.cfg)}. ${when(on.id)}</span></p><button class="ghost" data-act="open" data-v="${on.id}">Mở</button></div>
      ${list.length < 2 ? '<p class="fine">Luyện thêm một phiên nữa để thấy đường tiến bộ.</p>' : ""}</section>
    <section><h2>Bốn kỹ năng</h2><p class="fine">Trung bình 3 phiên gần nhất${list.length > 3 ? ", so với các phiên ngay trước đó" : ""}.</p><div class="bars">${pg.trend(list).map((t) => `<div><p><span>${CRITERIA[t.k]}</span><b>${t.v}${t.d === null ? "" : ` <em>${t.d > 0 ? "tăng " + t.d : t.d < 0 ? "giảm " + -t.d : "giữ nguyên"}</em>`}</b></p><i><u style="width:${t.v}%"></u></i></div>`).join("")}</div></section>
    <section><h2>Lỗi hay lặp lại</h2>${bad.length ? `<div class="bars">${bad.map((b) => `<div><p><span>${pg.KINDS[b.k]}</span><b>${b.n} lần</b></p><i><u style="width:${(b.n / top) * 100}%"></u></i><small>${b.ex.map(esc).join("; ")}</small></div>`).join("")}</div>` : '<p class="fine">Chưa ghi nhận lỗi ngữ pháp nào.</p>'}</section></div>`;
}

// ---------- Kho từ vựng & bài tập ----------
const li = (k) => voc.LANGS.findIndex((l) => l.k === k);
const term = (id) => bank.find((w) => w.id === id);
const wordRows = (list, i, manage) => `<ul class="words">${list.map((w) => `<li><button class="hear" data-act="sayes" data-tts="${voc.LANGS[i].tts}" data-v="${esc(w.t[i])}" aria-label="Nghe ${esc(w.t[i])}">${icon("sound")}</button><p><b lang="${voc.LANGS[i].k}">${esc(w.t[i])}</b><span>${esc(w.t[i === 5 ? li(vfrom === "vi" ? "fr" : vfrom) : 5])}</span></p>${manage ? `<i class="lv" title="Mức nhớ ${w.level}/${voc.MAX}" aria-label="Mức nhớ ${w.level} trên ${voc.MAX}">${[1, 2, 3, 4].map((n) => `<u class="${w.level >= n ? "on" : ""}"></u>`).join("")}</i><button class="del" data-act="delword" data-v="${esc(w.id)}" aria-label="Xoá ${esc(w.t[i])}">Xoá</button>` : ""}</li>`).join("")}</ul>`;
const langSelect = (id, v, label) => `<label>${label}<select id="${id}">${voc.LANGS.map((l) => `<option value="${l.k}" ${l.k === v ? "selected" : ""}>${l.name[0].toUpperCase() + l.name.slice(1)}</option>`).join("")}</select></label>`;

function viewVocab() {
  if (drill) return viewDrill();
  const known = bank.filter((w) => w.level >= voc.MAX).length;
  if (!bank.length) return `<div class="empty">${scene}<h2>Kho từ còn trống</h2><p>Sau mỗi phiên nói, từ đáng học sẽ tự được lưu vào đây và cộng dồn.</p><button class="go" data-act="starter">Nạp từ cơ bản để học ngay</button></div>`;
  return `<div class="pad"><header class="vhead"><h1>Kho từ vựng</h1><p>${bank.length} từ, đã thuộc ${known}</p></header>
    <div class="pair">${langSelect("vfrom", vfrom, "Nhìn từ")}${langSelect("vto", vto, "Nói lại bằng")}</div>
    <button class="go" data-act="drill">Luyện 10 từ</button>
    ${bank.length < 20 ? '<button class="ghost wide more" data-act="starter">Thêm từ cơ bản</button>' : ""}
    <section>${wordRows(bank, li(vto), true)}</section></div>`;
}
function startDrill(ids) {
  if (!ids.length) return toast("Chưa có từ nào khác nhau giữa hai ngôn ngữ này.");
  sp.hush(); drill = { queue: [...ids], total: ids.length, done: 0, first: 0, tries: 0, state: "ask", heard: "" };
  if (tab !== "vocab") go("vocab"); else { render(); $("#view").scrollTop = 0; }
}
function viewDrill() {
  const d = drill, w = term(d.queue[0]);
  if (!w) return `<div class="empty"><p class="big">${d.first}/${d.total}</p><h2>${d.first === d.total ? "Đúng hết ngay lần đầu" : "Xong lượt này"}</h2><p>${d.first} từ nói đúng ngay lần đầu. Từ nào sai sẽ được hỏi lại sớm hơn ở lượt sau.</p><button class="go" data-act="drill">Luyện tiếp 10 từ</button><button class="ghost" data-act="quitdrill">Về kho từ</button></div>`;
  const from = voc.langOf(vfrom), to = voc.langOf(vto), target = w.t[li(vto)], msg = { ask: "Chạm micro và nói", listen: "Đang nghe…", right: "Đúng rồi", wrong: d.heard ? "Chưa đúng, nói lại nhé" : "Chưa nghe rõ, nói lại nhé" }[d.state];
  return `<div class="drill ${d.state}"><header><button class="ghost" data-act="quitdrill">Thoát</button><i class="track"><u style="width:${(d.done / d.total) * 100}%"></u></i><span>${d.done}/${d.total}</span></header>
    <div class="card">${shore}<small>Tiếng ${from.name}</small><p class="word" lang="${from.k}">${esc(w.t[li(vfrom)])}</p>
      <small>Nói bằng tiếng ${to.name}</small><p class="answer" lang="${to.k}">${d.state === "right" || d.shown ? esc(target) : "?"}</p></div>
    <div role="status"><b class="verdict">${msg}</b>${d.state === "wrong" && d.heard ? `<p>Máy nghe được: “${esc(d.heard)}”</p>` : ""}</div>
    ${sp.canListen ? `<button id="dmic" data-act="dmic" aria-label="${d.state === "listen" ? "Dừng nghe" : "Nói đáp án"}" ${d.state === "right" ? "disabled" : ""}>${icon("mic")}</button>` : `<p class="fine">${esc(sp.listenProblem)}</p>`}
    <form id="dform"><input id="dtext" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Hoặc gõ đáp án" aria-label="Gõ đáp án"><button class="round send" aria-label="Kiểm tra">${icon("send")}</button></form>
    <div class="dacts">${sp.canSpeak ? `<button class="ghost" data-act="dmodel">${icon("sound")}Nghe mẫu</button>` : ""}<button class="ghost" data-act="dskip">Bỏ qua</button></div></div>`;
}
function drillMic() {
  if (drillRec) return drillRec.stop();
  if (drill.state === "right") return;
  sp.hush(); const d = drill;
  drillRec = sp.listen({ lang: voc.langOf(vto).tts, once: true, onText() {}, onError: toast, onDone(t, alts) { drillRec = null; if (drill !== d) return; if (!t) { d.state = "ask"; return render(); } answer([t, ...alts]); } });
  d.state = "listen"; render();
}
function answer(heard) {
  const d = drill, w = term(d.queue[0]); if (!w || d.state === "right") return;
  w.last = Date.now();
  if (voc.judge(heard, w.t[li(vto)])) {
    // Đã xem đáp án hoặc nói sai trước đó thì chưa tính là nhớ
    if (!d.tries && !d.shown && !d.again?.includes(w.id)) { w.level = Math.min(voc.MAX, w.level + 1); d.first++; }
    w.right++; d.state = "right"; save("vocab", bank); render();
    const helped = d.shown || d.tries;
    setTimeout(() => {
      if (drill !== d || d.state !== "right") return;
      d.queue.shift();
      if (helped && !d.again?.includes(w.id)) { (d.again ||= []).push(w.id); d.queue.push(w.id); } else d.done++; // hỏi lại một lần ở cuối
      Object.assign(d, { state: "ask", tries: 0, shown: false, heard: "" }); render();
    }, 1100);
  } else {
    if (!d.tries) { w.wrong++; w.level = Math.max(0, w.level - 1); }
    Object.assign(d, { state: "wrong", heard: heard[0], tries: d.tries + 1 }); if (d.tries >= 3) d.shown = true;
    save("vocab", bank); render();
  }
}

// ---------- Bảng trượt ----------
const sheet = $("#sheet");
const closeSheet = () => sheet.close();
function openSheet(kind, title, body) { sheet.dataset.kind = kind; sheet.innerHTML = `<div class="grab"><h2>${title}</h2><button class="ghost" data-act="close">Đóng</button></div>${body}`; if (!sheet.open) sheet.showModal(); }
function openChange() {
  openSheet("change", "Đổi nhịp, chi tiết bàn", `<fieldset><legend>Nhịp của buyer</legend><div class="opts three">${Object.entries(PACES).map(([k, l]) => `<button data-act="pace" data-v="${k}" aria-pressed="${cfg.pace === k}"><b>${l}</b></button>`).join("")}</div></fieldset>
    <fieldset><legend>${GROUPS.noise.label}</legend><div class="opts three">${Object.entries(GROUPS.noise.opts).map(([k, l]) => `<button data-act="noise" data-v="${k}" aria-pressed="${cfg.noise === k}"><b>${l}</b></button>`).join("")}</div></fieldset>
    <fieldset><legend>Trên bàn đang có</legend>${tableFields()}</fieldset><button class="go" data-act="applychange">Áp dụng từ lượt sau</button>`);
}
function openSettings() {
  openSheet("settings", "Cài đặt", `<fieldset><legend>AI đóng vai buyer</legend><div class="opts two"><button data-act="engine" data-v="mock" aria-pressed="${settings.engine === "mock"}"><b>Demo</b><small>Kịch bản mẫu, không cần key</small></button><button data-act="engine" data-v="gemini" aria-pressed="${settings.engine === "gemini"}"><b>AI Gemini</b><small>Miễn phí, hiểu lời bạn nói</small></button></div></fieldset>
  ${settings.engine === "gemini" ? `<ol class="steps"><li>Mở <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> và đăng nhập Gmail.</li><li>Bấm Create API key rồi sao chép.</li><li>Dán vào ô dưới đây.</li></ol>
  <label>Gemini API key<input id="key" type="password" autocomplete="off" spellcheck="false" placeholder="Dán key ở đây" value="${esc(apiKey)}"></label>
  <label class="check"><input type="checkbox" id="remember" ${settings.remember ? "checked" : ""}> Nhớ key trên máy này</label>
  <button class="ghost wide" data-act="testkey">Kiểm tra key</button><p class="fine" id="keymsg" role="status"></p>
  <p class="fine">Key chỉ nằm trong trình duyệt này và chỉ gửi tới Google. Ở gói miễn phí, Google có thể dùng nội dung để cải thiện sản phẩm, nên đừng nói giá net, tên khách hay thông tin mật. Số lượt miễn phí mỗi ngày có giới hạn.</p>` : ""}
  <fieldset><legend>Giọng của buyer</legend><div class="opts two"><button data-act="aivoice" data-v="1" aria-pressed="${settings.aiVoice}"><b>Giọng AI</b><small>Có cảm xúc, mỗi người một giọng</small></button><button data-act="aivoice" data-v="" aria-pressed="${!settings.aiVoice}"><b>Giọng của máy</b><small>Nhanh, không cần mạng</small></button></div>
  ${settings.aiVoice ? `<button class="ghost wide more" data-act="tryvoice">${icon("sound")}Nghe thử giọng AI</button><p class="fine" id="voicemsg" role="status">${apiKey ? "Lời của buyer được gửi tới Google để tạo giọng. Hết lượt miễn phí thì app tự dùng giọng của máy." : "Cần Gemini key. Chọn AI Gemini ở trên để dán key."}</p>` : ""}</fieldset>
  <label>Tốc độ giọng buyer<select id="rate">${[[0.8, "Chậm"], [1, "Bình thường"], [1.15, "Nhanh"]].map(([v, l]) => `<option value="${v}" ${settings.rate === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
  <label class="check"><input type="checkbox" id="voiceOnly" ${settings.voiceOnly ? "checked" : ""}> Chỉ nghe, ẩn chữ trong lúc luyện</label>
  <label class="check"><input type="checkbox" id="autoSend" ${settings.autoSend ? "checked" : ""}> Tự gửi ngay khi nói xong</label>
  <p class="fine">${esc(sp.listenProblem || "Nhận giọng nói do trình duyệt xử lý và có thể gửi âm thanh tới Google hoặc Apple.")}${[ttsOf(cfg, "local"), "vi"].filter((l) => !sp.hasVoice(l)).map((l) => ` Máy này chưa cài giọng đọc ${l === "vi" ? "tiếng Việt" : fairOf(cfg).lang.toLowerCase()}.`).join("")} Ở chế độ Demo, câu của bạn được gửi tới LanguageTool để soát ngữ pháp khi xem nhận xét.</p>`);
}
function openCompany() {
  const c = co || {}, n = (id, label, v, ph) => `<label>${label}<input id="co-${id}" inputmode="numeric" placeholder="${ph}" value="${v || ""}"></label>`;
  openSheet("company", "Hồ sơ công ty", `<p class="fine">Chỉ lưu trên máy này. Chỉ nhập điều bạn nói công khai được: nếu dùng AI Gemini, hồ sơ được gửi tới Google khi viết gợi ý và nhận xét. Đừng ghi giá net hay tên khách.</p>
  <label>Tên công ty<input id="co-name" maxlength="80" value="${esc(c.name)}"></label>
  <div class="pair">${n("since", "Hoạt động từ năm", c.since, "2010")}${n("offices", "Số văn phòng", c.offices, "3")}${n("quoteH", "Báo giá trong (giờ)", c.quoteH, "48")}${n("simpleH", "Câu đơn giản (giờ)", c.simpleH, "24")}${n("sicMin", "SIC: từ mấy khách", c.sicMin, "Chưa nhập")}<label>Chứng nhận<input id="co-cert" maxlength="40" value="${esc(c.cert)}"></label></div>
  <fieldset><legend>SIC có HDV tiếng gì?</legend><div class="wrap">${Object.entries(firm.LANG).map(([k, l]) => `<button class="chip" data-act="colang" data-v="${k}" aria-pressed="${!!c.sicLangs?.includes(k)}">${l}</button>`).join("")}</div></fieldset>
  <label>Điểm mạnh, sản phẩm, văn phòng<textarea id="co-facts" rows="7" maxlength="1200">${esc(c.facts)}</textarea></label>
  <button class="go" data-act="saveco">Lưu hồ sơ</button>
  <details><summary>Chuyển hồ sơ giữa các máy</summary>${co ? '<button class="ghost wide" data-act="copyco">Sao chép mã hồ sơ</button>' : ""}<label>Dán mã hoặc link hồ sơ<input id="co-code" autocomplete="off" placeholder="BC1…"></label>${co ? '<button class="del" data-act="delco">Xoá hồ sơ khỏi máy này</button>' : ""}</details>`);
}
function setCompany(c, msg) { co = c; save("company", co); useCompany(); toast(msg); if (sheet.open) closeSheet(); if (tab === "setup") keepScroll(render); }
function fromLink() {
  if (!location.hash.includes("BC1.")) return;
  const c = firm.decode(location.hash); window.history.replaceState(null, "", location.pathname + location.search);
  if (!c) return toast("Link hồ sơ bị thiếu hoặc hỏng. Hãy sao chép lại cả link.");
  if (co && firm.encode(co) !== firm.encode(c) && !confirm("Thay hồ sơ công ty đang lưu bằng hồ sơ trong link?")) return;
  setCompany(c, "Đã nạp hồ sơ công ty.");
}
function storeKey(k) { apiKey = k.trim(); vai.reset(); aiTold = ""; save("gkey", settings.remember ? apiKey : ""); sessionStorage.setItem("fbc.gkey", settings.remember ? "" : apiKey); }
sheet.addEventListener("close", () => { if (tab === "setup") render(); });
sheet.addEventListener("click", (e) => { if (e.target === sheet) closeSheet(); });

// ---------- Sự kiện ----------
const keepScroll = (fn) => { const y = $("#view").scrollTop; fn(); $("#view").scrollTop = y; };
const press = (el) => el.parentElement.querySelectorAll("[aria-pressed]").forEach((b) => b.setAttribute("aria-pressed", b === el));
const ACT = {
  company: openCompany,
  colang: (v, el) => el.setAttribute("aria-pressed", el.getAttribute("aria-pressed") !== "true"),
  saveco: () => { const g = (id) => $("#co-" + id).value, c = firm.tidy({ ...Object.fromEntries(["name", "since", "offices", "quoteH", "simpleH", "sicMin", "cert", "facts"].map((k) => [k, g(k)])), sicLangs: [...sheet.querySelectorAll('[data-act="colang"][aria-pressed="true"]')].map((b) => b.dataset.v) }); c ? setCompany(c, "Đã lưu hồ sơ công ty.") : toast("Nhập ít nhất tên công ty nhé."); },
  copyco: async () => { try { await navigator.clipboard.writeText(firm.encode(co)); toast("Đã sao chép. Dán vào mục này trên máy kia."); } catch { toast("Trình duyệt không cho sao chép tự động."); } },
  delco: () => { if (confirm("Xoá hồ sơ công ty khỏi máy này?")) setCompany(null, "Đã xoá hồ sơ công ty."); },
  redo: startRedo, redosay: redoSay, redomic: redoMic, redonext: redoNext,
  redoshow: () => { redo.shown = true; keepScroll(render); },
  quitredo: () => { drillRec?.cancel(); redo = null; quiet(); render(); $("#view").scrollTop = 0; },
  chart: (v) => { chart = !!v; render(); $("#view").scrollTop = 0; },
  charteng: (v) => { chartEngine = v; chartOn = null; keepScroll(render); },
  point: (v) => { chartOn = +v; keepScroll(render); },
  noise: (v, el) => { cfg.noise = v; press(el); },
  tab: (v) => go(v),
  opt: (v, el) => { const g = el.dataset.g; cfg[g] = v; if (["src", "seg", "exp"].includes(g)) persona = newPersona(cfg, persona); save("cfg", cfg); save("persona", persona); press(el);
    if (["src", "seg", "exp"].includes(g)) { $(".buyer").outerHTML = buyerCard(); face.rest(); } },
  table: (v, el) => { const on = !cfg.table.includes(v); cfg.table = on ? [...cfg.table, v] : cfg.table.filter((x) => x !== v); el.setAttribute("aria-pressed", on); save("cfg", cfg); },
  random: () => { cfg = randomCfg(cfg); persona = newPersona(cfg, persona); save("cfg", cfg); save("persona", persona); keepScroll(render); },
  go: start, end, retry: () => { if (!busy) respond(); },
  usedemo: () => { if (busy) return; session.engine = "mock"; session.script = mock.makeScript(session.cfg, session.persona, []); saveSession(); respond(); }, settings: openSettings, change: openChange, close: closeSheet, hint: showHints,
  pace: (v, el) => { cfg.pace = v; press(el); },
  applychange: () => { Object.assign(session.cfg, { pace: cfg.pace, noise: cfg.noise, table: [...cfg.table], tableNote: cfg.tableNote }); session.note = changeNote(session.cfg); syncNoise(); if (session.script) mock.changeTable(session); save("cfg", cfg); saveSession(); closeSheet(); toast("Buyer sẽ đổi nhịp từ lượt sau."); },
  mute: () => { settings.mute = !settings.mute; save("settings", settings); if (settings.mute) sp.hush(); const b = $('[data-act="mute"]'); b.innerHTML = icon(settings.mute ? "mute" : "sound"); b.setAttribute("aria-pressed", settings.mute); b.setAttribute("aria-label", `${settings.mute ? "Bật" : "Tắt"} giọng buyer`); },
  miclang: (_, el) => { if (rec) return; micLang = micLang === "vi" ? "local" : "vi"; el.querySelector("b").textContent = micName(); },
  textmode: () => { if (rec) stopMic(false); settings.voiceOnly = !settings.voiceOnly; save("settings", settings); render(); },
  relisten: () => { const m = session.log.findLast((x) => x.who === "buyer"); if (m) buyerSay(m.text, m.how); },
  testsound: () => buyerSay(session.cfg.lang === "vi" ? "Xin chào, bạn nghe rõ không?" : ["Hola, ¿me oye bien?", "Bonjour, vous m'entendez bien ?", "Buongiorno, mi sente bene?", "Guten Tag, hören Sie mich gut?", "Hello, can you hear me all right?"][fairOf(session.cfg).i]),
  hearhint: (v) => { if (!busy && !rec) { quiet(); drawStage(); sp.say(v, ttsOf(session.cfg, "local"), settings.rate); } },
  cancelmic: () => stopMic(false),
  replay: (v) => buyerSay(session.log[v].text, session.log[v].how),
  sayes: (v, el) => sp.say(v, el.dataset.tts, settings.rate),
  err: (v, el) => { if (!el.closest("[data-id]")) return;
    const [i, j] = v.split("-"), x = history.find((h) => h.id === +el.closest("[data-id]").dataset.id).report.lines.find((l) => l.i === +i).errors[j];
    const box = $("#fix-" + i), open = el.getAttribute("aria-expanded") === "true";
    el.closest(".mine").querySelectorAll(".err").forEach((b) => b.setAttribute("aria-expanded", "false"));
    el.setAttribute("aria-expanded", String(!open));
    box.innerHTML = open ? "" : `<p><s>${esc(x.wrong)}</s> <b>${esc(x.right)}</b></p><p>${esc(x.why)}</p>`;
  },
  starter: () => { const [b, fresh] = voc.merge(bank, voc.starter(), cfg.fair); bank = b; save("vocab", bank); render(); toast(fresh.length ? `Đã thêm ${fresh.length} từ.` : "Các từ cơ bản đã có trong kho."); },
  drill: () => startDrill(voc.pickSet(bank, vfrom, vto)),
  drillnew: (v) => { const h = history.find((x) => x.id === +v); vto = fairOf(h.cfg).lt.slice(0, 2); if (vto === vfrom) vfrom = "vi"; save("vto", vto); save("vfrom", vfrom); const ok = new Set(voc.pickSet(bank, vfrom, vto, 999)); startDrill(h.report.words.filter((id) => ok.has(id))); },
  quitdrill: () => { drillRec?.cancel(); drill = null; render(); },
  dmic: drillMic,
  dmodel: () => { drillRec?.cancel(); drill.shown = true; drill.state = drill.state === "right" ? "right" : "ask"; render(); sp.say(term(drill.queue[0]).t[li(vto)], voc.langOf(vto).tts, 0.9 * settings.rate); },
  dskip: () => { const d = drill; drillRec?.cancel(); if (d.state === "right") return; const w = term(d.queue.shift()); w.level = Math.max(0, w.level - 1); d.done++; save("vocab", bank); Object.assign(d, { state: "ask", tries: 0, shown: false, heard: "" }); render(); },
  delword: (v) => { bank = bank.filter((w) => w.id !== v); save("vocab", bank); keepScroll(render); },
  fair: (v) => { cfg = migrate({ ...cfg, fair: v }); vto = fairOf(cfg).lt.slice(0, 2); if (vto === vfrom) vfrom = vto === "fr" ? "vi" : "fr"; save("vto", vto); save("vfrom", vfrom); persona = newPersona(cfg, persona); save("cfg", cfg); save("persona", persona); keepScroll(render); },
  usehint: (v) => { const t = $("#text"); t.value = draft = v; grow(t); $("#hints").innerHTML = ""; },
  open: (v) => { chart = false; openId = +v; render(); $("#view").scrollTop = 0; },
  del: (v) => { if (!confirm("Xoá phiên này khỏi lịch sử?")) return; history = history.filter((h) => h.id !== +v); save("history", history); keepScroll(render); },
  reopen: () => { delete session.endedAt; saveSession(); go("live"); },
  again: (v) => { const h = history.find((x) => x.id === +v); cfg = migrate(structuredClone(h.cfg)); persona = h.persona.temper && h.cfg.fair ? h.persona : newPersona(cfg); start(); },
  engine: (v) => { settings.engine = v; save("settings", settings); openSettings(); },
  aivoice: (v) => { settings.aiVoice = !!v; save("settings", settings); vai.reset(); aiTold = ""; const y = sheet.scrollTop; openSettings(); sheet.scrollTop = y; },
  tryvoice: () => {
    const msg = (t) => { const m = $("#voicemsg"); if (m) m.textContent = t; }; if (!apiKey) return msg("Chưa có Gemini key.");
    vai.reset(); aiTold = ""; const c = migrate({ ...cfg }), tts = ttsOf(c, "local"), text = ["Mmm… no sé. Ya tenemos un socio allí. ¿Por qué debería cambiar?", "Mmh… je ne sais pas. Nous avons déjà un partenaire. Pourquoi changer ?", "Mmh… non saprei. Abbiamo già un partner. Perché cambiare?", "Hm… ich weiß nicht. Wir haben schon einen Partner. Warum wechseln?", "Hmm… I'm not sure. We already have a partner. Why should I change?"][fairOf(c).i];
    msg("Đang tạo giọng…"); const t0 = Date.now(), who = vai.voiceFor(persona);
    sp.say(text, tts, settings.rate, { who: persona, ai: aiFor(text, tts, persona, c, { tone: "doubtful, slower" }), onStart: (level) => level && msg(`Giọng AI chạy tốt (giọng ${who}, chờ ${((Date.now() - t0) / 1000).toFixed(1)} giây).`), onAiFail: (k, detail) => msg(`${vai.EXPLAIN[k]} Đang phát giọng của máy để bạn so sánh.${detail ? ` Chi tiết: ${detail.slice(0, 160)}` : ""}`) });
  },
  testkey: async () => { const m = $("#keymsg"); m.textContent = "Đang kiểm tra…"; try { await gemini.testKey(apiKey); m.textContent = "Key dùng được."; } catch (e) { m.textContent = gemini.explain(e); } },
};
document.addEventListener("click", (e) => {
  if (e.target.closest("#mic") && e.detail === 0) { if (rec) stopMic(); else { startMic(); latched = true; downAt = 0; } return; } // bàn phím
  const el = e.target.closest("[data-act]"); if (el && !el.disabled) ACT[el.dataset.act](el.dataset.v, el);
});
const grow = (t) => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 2, 120) + "px"; };
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "text") { draft = t.value; grow(t); }
  if (t.id === "tableNote") { cfg.tableNote = t.value; save("cfg", cfg); }
  if (t.id === "vfrom" || t.id === "vto") { const old = [vfrom, vto]; if (t.id === "vfrom") vfrom = t.value; else vto = t.value; if (vfrom === vto) [vfrom, vto] = [old[1], old[0]]; save("vfrom", vfrom); save("vto", vto); return render(); }
  if (t.id === "co-code" && t.value.length > 20) { const c = firm.decode(t.value); if (c) setCompany(c, "Đã nạp hồ sơ công ty."); else if (/BC1\./.test(t.value)) toast("Mã bị thiếu. Hãy sao chép lại cả mã."); }
  if (t.id === "key") storeKey(t.value);
  if (t.id === "remember") { settings.remember = t.checked; storeKey(apiKey); }
  if (t.id === "rate") settings.rate = +t.value;
  if (t.id === "voiceOnly") settings.voiceOnly = t.checked;
  if (t.id === "autoSend") settings.autoSend = t.checked;
  if (sheet.contains(t)) save("settings", settings);
});
const submit = () => { const t = $("#text"); if (busy) return; const v = t.value; t.value = draft = ""; grow(t); send(v); };
document.addEventListener("submit", (e) => {
  if (e.target.id === "dform") { e.preventDefault(); const v = $("#dtext").value.trim(); if (v && drill) { drillRec?.cancel(); answer([v]); } return; }
  if (e.target.id === "rform") { e.preventDefault(); const v = $("#rtext").value.trim(); if (v && redo) { drillRec?.cancel(); quiet(); redoCheck(v); } return; }
  if (e.target.id === "form") { e.preventDefault(); submit(); } });
document.addEventListener("keydown", (e) => { if (e.target.matches?.(".err,.hit") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); return e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  if (e.target.id === "text" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); } });

if (session?.endedAt) tab = "debrief"; else if (session?.turns) tab = "live";
render();
fromLink(); addEventListener("hashchange", fromLink);
document.addEventListener("visibilitychange", syncNoise);
document.addEventListener("pointerup", syncNoise); // sau khi tải lại trang, cần một cú chạm mới được phát tiếng
