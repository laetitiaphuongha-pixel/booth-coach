export const GROUPS = {
  seg: { label: "Segment", opts: { fit: "FIT", git: "GIT", mice: "MICE", lux: "Luxury / Tailor-made" } },
  exp: { label: "Kinh nghiệm thị trường", opts: {
    new: "Chưa từng bán Đông Dương", backup: "Đã bán VN, muốn backup", loyal: "Có DMC lâu năm (khó tính)" } },
  src: { label: "Nguồn khách", opts: { es: "Tây Ban Nha", latam: "LATAM" } },
  diff: { label: "Độ khó", opts: { easy: "Dễ", real: "Thực tế", hard: "Khó tính" },
    sub: { easy: "Cởi mở", real: "Cân nhắc B2B", hard: "Ép giá, soi SLA, hỏi rủi ro" } },
  lang: { label: "Ngôn ngữ hội thoại", opts: { vi: "Tiếng Việt", es: "Tiếng TBN", bi: "Song ngữ" },
    sub: { vi: "Nói & nghe tiếng Việt", es: "Español 100%", bi: "Buyer nói ES, dịch VI" } },
};
export const TABLE = ["Standee Famtrip Vietnam", "Brochure SIC / Garanti", "Payment link (QR)", "Menu ẩm thực Việt", "Bản đồ combo VN–Cam–Lào", "Cà phê & quà lưu niệm"];
export const PACES = { slow: "Chậm rãi", natural: "Tự nhiên", fast: "Nhanh, bận rộn" };

// [tên, thành phố, nữ?]
const PEOPLE = {
  es: [["Lucía Ferrer", "Madrid", 1], ["Javier Montalbán", "Madrid"], ["Marta Puig", "Barcelona", 1], ["Andreu Soler", "Barcelona"], ["Carmen Ibáñez", "Madrid", 1], ["Iñaki Zubieta", "Madrid"], ["Nuria Casals", "Barcelona", 1], ["Rafael Cordero", "Madrid"], ["Elena Valcárcel", "Madrid", 1], ["Pol Garriga", "Barcelona"], ["Pilar Santamaría", "Madrid", 1], ["Tomás Baeza", "Madrid"]],
  latam: [["Valentina Restrepo", "Bogotá", 1], ["Diego Arriaga", "Ciudad de México"], ["Sofía Benavides", "Lima", 1], ["Martín Echeverri", "Buenos Aires"], ["Camila Rojas", "Santiago de Chile", 1], ["Rodrigo Santillán", "Guadalajara"], ["Paula Iturralde", "Quito", 1], ["Facundo Larrea", "Montevideo"], ["Ximena Cárdenas", "Ciudad de México", 1], ["Andrés Villamizar", "Medellín"]],
};
const ROLES = {
  fit: ["Product Manager Asia", "Agente de viajes sénior", "Responsable de producto online"],
  git: ["Responsable de Grupos", "Jefatura de Circuitos", "Compras y Contratación"],
  mice: ["Dirección de Eventos", "Account Manager MICE", "Producción de Incentivos"],
  lux: ["Travel Designer", "Asesoría de Viajes Privados", "Dirección de Producto Premium"] };
const FIRMS = {
  fit: ["Viajes Albamar", "Mochila & Mapa", "Clic Destinos"], git: ["Rutas Miralba", "Caravana Sur", "Grupo Peregrina"],
  mice: ["Nexo Eventos & Incentivos", "Plató Corporativo", "Impulsa Reuniones"], lux: ["Atelier Lejano", "Casa Ámbar Viajes", "Brújula Privada"] };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// Tính cách quyết định cách mở đầu, độ dài câu, tốc độ nói và độ kiên nhẫn
export const TEMPERS = {
  chatty: { label: "Hay chuyện", stay: [14, 22], rate: 1.05, how: "Nói nhiều, thích kể chuyện riêng, hay lạc đề sang gia đình, đồ ăn, chuyến đi cũ rồi mới quay lại công việc." },
  hurried: { label: "Vội, nói ngắn", stay: [6, 9], rate: 1.15, how: "Đang trễ hẹn. Câu cụt, vào thẳng việc, bỏ qua small talk, sốt ruột khi nghe trả lời dài." },
  skeptic: { label: "Hoài nghi", stay: [8, 13], rate: 0.95, how: "Từng bị một DMC làm hỏng việc. Hỏi vặn, đòi bằng chứng, ít khen; chỉ mềm đi khi nghe ví dụ thật." },
  warm: { label: "Ấm áp, mê ẩm thực", stay: [12, 18], rate: 0.95, how: "Thân mật, quan tâm con người trước công việc, thích ẩm thực và văn hoá, quyết định theo cảm giác tin tưởng." },
  analytic: { label: "Thích số liệu", stay: [10, 16], rate: 1, how: "Bình tĩnh, có cấu trúc, ghi chép, hỏi con số, tỉ lệ, điều kiện cụ thể; không hứng thú với tính từ." },
  curious: { label: "Tò mò, hỏi lung tung", stay: [10, 18], rate: 1.08, how: "Hào hứng, nhảy từ chuyện này sang chuyện khác, hỏi những điều bất ngờ mà người khác không hỏi." },
};
const STORIES = {
  new: ["Vừa có ba khách liên tiếp hỏi Việt Nam trong một tuần mà không biết trả lời.", "Sếp giao mở điểm đến châu Á mới trước mùa hè.", "Con gái vừa đi du lịch bụi Việt Nam về và kể mãi không hết.", "Bán Thái Lan đang chững lại, cần thứ gì mới.", "Đối thủ cùng thành phố vừa ra catalogue Đông Dương."],
  backup: ["DMC hiện tại mất bốn ngày mới trả một báo giá.", "Mùa hè rồi DMC cũ giao nhầm khách sạn cho một đoàn.", "Người phụ trách quen ở DMC cũ vừa nghỉ việc.", "DMC cũ tăng giá mà không báo trước.", "Chương trình của DMC cũ năm năm nay không đổi."],
  loyal: ["Mười năm làm với một DMC, là bạn thân của giám đốc bên đó.", "Hài lòng, nhưng công ty yêu cầu phải có ba báo giá.", "Chỉ ghé vì thích cà phê ở gian hàng.", "DMC hiện tại không làm được Lào.", "Đang tìm một sản phẩm rất riêng mà DMC cũ từ chối."],
};
const OPENINGS = ["phản ứng thẳng vào lời chào của người dùng rồi im", "đáp cụt một câu, mắt vẫn nhìn điện thoại", "hỏi ngay một câu công việc, bỏ qua xã giao", "than nhẹ về hội chợ (mỏi chân, ồn, cà phê dở)", "nhắc một vật phẩm trên bàn", "nhầm gian hàng với một nước khác rồi cười xoà", "kể vừa ghé gian hàng khác xong", "đùa một câu nhẹ nhàng", "tự giới thiệu tên và công ty trước"];
const FOCUS = ["mùa đi và thời tiết", "đường bay và nối chuyến", "thời lượng tối thiểu", "combo ba nước", "giá theo hạng khách sạn", "SLA báo giá", "khác biệt so với DMC khác", "cọc và cách thanh toán", "SIC và garanti", "allotment mùa cao điểm", "HDV tiếng Tây Ban Nha", "chính sách huỷ", "xử lý khẩn cấp", "gia đình có trẻ nhỏ", "khách ăn chay hoặc dị ứng", "visa", "du lịch bền vững", "tài liệu bán hàng và ảnh", "đào tạo cho nhân viên bán", "Lào như điểm đến riêng", "tuần trăng mật", "độc quyền thị trường"];

export function newPersona(cfg, last) {
  const [name, city, f] = pick(PEOPLE[cfg.src].filter((p) => p[0] !== last?.name));
  const temper = pick(Object.keys(TEMPERS).filter((t) => t !== last?.temper));
  return {
    name, city, f: !!f, role: pick(ROLES[cfg.seg]), firm: pick(FIRMS[cfg.seg]), temper,
    story: pick(STORIES[cfg.exp].filter((x) => x !== last?.story)), opening: pick(OPENINGS.filter((x) => x !== last?.opening)),
    focus: [...FOCUS].sort(() => Math.random() - 0.5).slice(0, 5), stay: between(...TEMPERS[temper].stay),
    pitch: (f ? 1.02 : 0.8) + Math.random() * 0.18, voice: between(0, 99),
  };
}
export function randomCfg(cfg) {
  const r = (g) => pick(Object.keys(GROUPS[g].opts));
  // Ngôn ngữ và đồ trên bàn là lựa chọn luyện tập của người dùng, không random
  return { ...cfg, seg: r("seg"), exp: r("exp"), src: r("src"), diff: r("diff") };
}
export const CRITERIA = {
  rapport: "Rapport & Small talk", product: "Sản phẩm & USP (VN–Cam–Lào)",
  operations: "Vận hành & Thanh toán", objections: "Xử lý phản đối" };

// "Dừng" / "Nhận xét đi" – giữ nguyên dấu để không nhầm với "Đúng"
export const isStopCommand = (t) =>
  /^(ok[,. ]*)?(dừng|dừng lại|dừng ở đây|nhận xét|nhận xét đi|dừng[,. ]+nhận xét đi|kết thúc)$/.test(
    t.normalize("NFC").toLowerCase().replace(/[.!…]+$/g, "").trim());
