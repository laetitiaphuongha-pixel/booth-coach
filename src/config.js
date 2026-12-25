// Mỗi salon có ngôn ngữ riêng. tts = giọng đọc & nhận giọng nói, lt = mã LanguageTool (soát ngữ pháp)
export const FAIRS = {
  fitur: { name: "FITUR", city: "Madrid", lang: "Tiếng Tây Ban Nha", short: "Español", i: 0, tts: "es-ES", lt: "es", src: { es: "Tây Ban Nha", latam: "LATAM" } },
  iftm: { name: "IFTM", city: "Paris", lang: "Tiếng Pháp", short: "Français", i: 1, tts: "fr-FR", lt: "fr", src: { fr: "Pháp", bech: "Bỉ, Thuỵ Sĩ" } },
  ttg: { name: "TTG", city: "Rimini", lang: "Tiếng Ý", short: "Italiano", i: 2, tts: "it-IT", lt: "it", src: { itn: "Bắc Ý", its: "Trung & Nam Ý" } },
  itb: { name: "ITB", city: "Berlin", lang: "Tiếng Đức", short: "Deutsch", i: 3, tts: "de-DE", lt: "de-DE", src: { de: "Đức", atch: "Áo, Thuỵ Sĩ" } },
  wtm: { name: "WTM", city: "London", lang: "Tiếng Anh", short: "English", i: 4, tts: "en-GB", lt: "en-GB", src: { uk: "Anh", ie: "Ireland" } },
};
export const fairOf = (c) => FAIRS[c.fair] || FAIRS.fitur;
export const ttsOf = (c, l) => (l === "vi" ? "vi-VN" : c.src === "latam" ? "es-MX" : fairOf(c).tts);

export const GROUPS = {
  seg: { label: "Segment", opts: { fit: "FIT", git: "GIT", mice: "MICE", sic: "SIC (garanti)" } },
  exp: { label: "Kinh nghiệm thị trường", opts: {
    new: "Chưa từng bán Đông Dương", backup: "Đã bán VN, muốn backup", loyal: "Có đối tác lâu năm (khó tính)" } },
  src: { label: "Nguồn khách", opts: Object.assign({}, ...Object.values(FAIRS).map((f) => f.src)) },
  diff: { label: "Độ khó", opts: { easy: "Dễ", real: "Thực tế", hard: "Khó tính" },
    sub: { easy: "Cởi mở", real: "Cân nhắc B2B", hard: "Ép giá, soi SLA, hỏi rủi ro" } },
  lang: { label: "Ngôn ngữ hội thoại", opts: { local: "Tiếng của salon", bi: "Song ngữ", vi: "Tiếng Việt" },
    sub: { local: "Như ở hội chợ thật", bi: "Kèm bản dịch Việt", vi: "Tập ý trước" } },
  noise: { label: "Không khí hội chợ", opts: { off: "Yên tĩnh", mid: "Ồn vừa", high: "Rất ồn" },
    sub: { off: "Tập trung vào câu", mid: "Có tiếng đám đông", high: "Buyer vội, hay ngắt lời" } },
};
export function migrate(c) {
  const f = FAIRS[c.fair] ? c.fair : "fitur";
  const { rep, ...rest } = c;
  return { ...rest, noise: GROUPS.noise.opts[c.noise] ? c.noise : "off", fair: f, seg: c.seg === "lux" ? "sic" : c.seg, table: (c.table || []).filter((t) => TABLE.includes(t)), lang: c.lang === "es" ? "local" : c.lang, src: FAIRS[f].src[c.src] ? c.src : Object.keys(FAIRS[f].src)[0] };
}
export const TABLE = ["Standee Famtrip Vietnam", "Brochure SIC / Garanti", "Bản đồ combo VN–Cam–Lào", "Cà phê & quà lưu niệm"];
export const PACES = { slow: "Chậm rãi", natural: "Tự nhiên", fast: "Nhanh, bận rộn" };

// [tên, thành phố, nữ?]
const PEOPLE = {
  es: [["Lucía Ferrer", "Madrid", 1], ["Javier Montalbán", "Madrid"], ["Marta Puig", "Barcelona", 1], ["Andreu Soler", "Barcelona"], ["Carmen Ibáñez", "Sevilla", 1], ["Iñaki Zubieta", "Bilbao"], ["Nuria Casals", "Barcelona", 1], ["Rafael Cordero", "Valencia"]],
  latam: [["Valentina Restrepo", "Bogotá", 1], ["Diego Arriaga", "Ciudad de México"], ["Sofía Benavides", "Lima", 1], ["Martín Echeverri", "Buenos Aires"], ["Camila Rojas", "Santiago de Chile", 1], ["Andrés Villamizar", "Medellín"]],
  fr: [["Camille Vasseur", "Paris", 1], ["Julien Marchetti", "Lyon"], ["Hélène Courtois", "Nantes", 1], ["Bastien Delorme", "Bordeaux"], ["Sandrine Aubry", "Lille", 1], ["Olivier Tessier", "Paris"], ["Manon Guérin", "Toulouse", 1]],
  bech: [["Élise Vandamme", "Bruxelles", 1], ["Benoît Lambrecht", "Liège"], ["Aurélie Favre", "Genève", 1], ["Lucas Rochat", "Lausanne"], ["Nathalie Collard", "Namur", 1]],
  itn: [["Giulia Ferraris", "Milano", 1], ["Matteo Bianconi", "Torino"], ["Chiara Zanetti", "Verona", 1], ["Davide Colombari", "Bologna"], ["Silvia Moretto", "Padova", 1], ["Lorenzo Gallina", "Genova"]],
  its: [["Francesca De Angelis", "Roma", 1], ["Antonio Esposti", "Napoli"], ["Martina Caruselli", "Palermo", 1], ["Riccardo Santoro", "Bari"], ["Elisa Marchetti", "Firenze", 1]],
  de: [["Katrin Lindner", "Berlin", 1], ["Stefan Hoffmeier", "München"], ["Anja Reinhardt", "Hamburg", 1], ["Tobias Krämer", "Köln"], ["Sabine Vogt", "Frankfurt", 1], ["Jens Petersen", "Bremen"]],
  atch: [["Verena Gruber", "Wien", 1], ["Markus Steindl", "Salzburg"], ["Nicole Ammann", "Zürich", 1], ["Lukas Brunner", "Bern"], ["Eva Hofer", "Graz", 1]],
  uk: [["Emma Hartley", "London", 1], ["James Whitcombe", "Manchester"], ["Sophie Langford", "Bristol", 1], ["Oliver Prescott", "Leeds"], ["Hannah Mercer", "Edinburgh", 1], ["Daniel Ashworth", "London"]],
  ie: [["Aoife Brennan", "Dublin", 1], ["Cian Gallagher", "Cork"], ["Niamh Kavanagh", "Galway", 1], ["Declan Moran", "Dublin"]],
};
const ROLES = {
  fit: ["Product Manager Asia", "Senior Travel Consultant", "Online Product Manager"], git: ["Groups Manager", "Tour Series Manager", "Contracting Manager"],
  mice: ["Event Director", "MICE Account Manager", "Incentive Project Manager"], sic: ["Regular Tours Manager", "SIC & Series Manager", "Product Manager Asia"] };
const FIRMS = {
  fitur: ["Viajes Albamar", "Rutas Miralba", "Nexo Destinos", "Brújula Clara"], iftm: ["Voyages Clairval", "Horizons Lointains & Cie", "Atelier du Départ", "Cap Mirande"],
  ttg: ["Viaggi Altamarea", "Rotta Chiara", "Officina del Viaggio", "Orizzonti Belvento"], itb: ["Fernlicht Reisen", "Weitblick Touren", "Kompass & Morgen", "Silberpfad Reisen"],
  wtm: ["Larkfield Travel", "Northbound & Co", "Harbour Lane Journeys", "Wildmere Tours"] };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// Tính cách quyết định cách mở đầu, độ dài câu, tốc độ nói và độ kiên nhẫn
export const TEMPERS = {
  chatty: { label: "Hay chuyện", stay: [14, 22], rate: 1.05, how: "Nói nhiều, thích kể chuyện riêng, hay liên hệ điều vừa nghe với trải nghiệm của mình rồi quay lại công việc." },
  hurried: { label: "Vội, nói ngắn", stay: [6, 9], rate: 1.15, how: "Đang trễ hẹn. Câu cụt, vào thẳng việc, bỏ qua small talk, sốt ruột khi nghe trả lời dài." },
  skeptic: { label: "Hoài nghi", stay: [8, 13], rate: 0.95, how: "Từng bị một đối tác làm hỏng việc. Hỏi vặn, đòi bằng chứng, ít khen; chỉ mềm đi khi nghe ví dụ thật." },
  warm: { label: "Ấm áp, mê ẩm thực", stay: [12, 18], rate: 0.95, how: "Thân mật, quan tâm con người trước công việc, thích ẩm thực và văn hoá, quyết định theo cảm giác tin tưởng." },
  analytic: { label: "Thích số liệu", stay: [10, 16], rate: 1, how: "Bình tĩnh, có cấu trúc, ghi chép, hỏi quy trình và mốc thời gian rõ ràng; không hứng thú với tính từ." },
  curious: { label: "Tò mò, hay hỏi", stay: [10, 18], rate: 1.08, how: "Hào hứng, hay hỏi góc bất ngờ, nhưng luôn bắt nguồn từ điều người đối diện vừa nói." },
};
const STORIES = {
  new: ["Vừa có vài khách liên tiếp hỏi Việt Nam mà không biết trả lời.", "Sếp giao mở điểm đến châu Á mới.", "Điểm đến châu Á đang bán bị chững lại, cần thứ gì mới.", "Đối thủ cùng thành phố vừa ra catalogue Đông Dương."],
  backup: ["Đối tác hiện tại trả báo giá quá chậm.", "Mùa rồi có một đoàn bị xử lý sự cố kém.", "Người phụ trách quen ở đối tác cũ vừa nghỉ việc.", "Đối tác cũ tăng giá mà không báo trước.", "Chương trình của đối tác cũ nhiều năm không đổi."],
  loyal: ["Làm với một đối tác nhiều năm và khá thân.", "Hài lòng, nhưng công ty yêu cầu phải so sánh ba bên.", "Chỉ ghé qua vì gian hàng dễ chịu.", "Đối tác hiện tại không làm được Lào."],
};
const OPENINGS = ["phản ứng thẳng vào lời chào của người dùng rồi im", "đáp cụt một câu, mắt vẫn nhìn điện thoại", "hỏi ngay một câu công việc, bỏ qua xã giao", "than nhẹ về hội chợ (mỏi chân, ồn, cà phê dở)", "nhắc một vật phẩm trên bàn", "nhầm gian hàng với một nước khác rồi cười xoà", "kể vừa ghé gian hàng khác xong", "đùa một câu nhẹ nhàng", "tự giới thiệu tên và công ty trước"];
// Ở hội chợ buyer chỉ hỏi chung, không đi sâu vào chương trình
const FOCUS = ["bên bạn làm gì, vai trò gì trong chuỗi", "phủ những nước nào", "điều gì đảm bảo chất lượng ổn định", "tốc độ phản hồi báo giá", "ai đứng tên trước khách, có bán trực tiếp không", "mạnh về đoàn hay khách lẻ", "lý do nên đổi hoặc thêm đối tác", "bắt đầu hợp tác thế nào", "cách thanh toán nói chung", "mặt bằng giá so với thị trường", "có sự cố thì gọi ai", "năm nay có gì mới", "kinh nghiệm với thị trường nước mình", "bước tiếp theo sau hội chợ"];

export function newPersona(cfg, last) {
  const [name, city, f] = pick(PEOPLE[cfg.src].filter((p) => p[0] !== last?.name));
  const temper = pick(Object.keys(TEMPERS).filter((t) => t !== last?.temper));
  return {
    name, city, f: !!f, role: pick(ROLES[cfg.seg]), firm: pick(FIRMS[cfg.fair]), temper,
    story: pick(STORIES[cfg.exp].filter((x) => x !== last?.story)), opening: pick(OPENINGS.filter((x) => x !== last?.opening)),
    focus: [...FOCUS].sort(() => Math.random() - 0.5).slice(0, 4), stay: between(...TEMPERS[temper].stay),
    pitch: (f ? 1.02 : 0.8) + Math.random() * 0.18, voice: between(0, 99),
  };
}
export function randomCfg(cfg) {
  const r = (g) => pick(Object.keys(GROUPS[g].opts));
  // Salon, vai trò, ngôn ngữ và đồ trên bàn là lựa chọn luyện tập của người dùng, không random
  return { ...cfg, seg: r("seg"), exp: r("exp"), src: pick(Object.keys(fairOf(cfg).src)), diff: r("diff") };
}
export const CRITERIA = {
  rapport: "Rapport & Hỏi trước, nói sau", product: "Định vị & USP (VN–Cam–Lào)",
  operations: "Vận hành & Cam kết", objections: "Xử lý phản đối" };

// "Dừng" / "Nhận xét đi" – giữ nguyên dấu để không nhầm với "Đúng"
export const isStopCommand = (t) =>
  /^(ok[,. ]*)?(dừng|dừng lại|dừng ở đây|nhận xét|nhận xét đi|dừng[,. ]+nhận xét đi|kết thúc)$/.test(
    t.normalize("NFC").toLowerCase().replace(/[.!…]+$/g, "").trim());
