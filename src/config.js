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

const PEOPLE = {
  es: [["Lucía Ferrer", "Madrid"], ["Javier Montalbán", "Madrid"], ["Marta Puig", "Barcelona"], ["Andreu Soler", "Barcelona"], ["Carmen Ibáñez", "Madrid"]],
  latam: [["Valentina Restrepo", "Bogotá"], ["Diego Arriaga", "Ciudad de México"], ["Sofía Benavides", "Lima"], ["Martín Echeverri", "Buenos Aires"], ["Camila Rojas", "Santiago de Chile"]],
};
const ROLES = { fit: "Product Manager Asia", git: "Responsable de Grupos", mice: "Directora/Director de Eventos", lux: "Travel Designer" };
const FIRMS = { fit: "Viajes Albamar", git: "Rutas Miralba", mice: "Nexo Eventos & Incentivos", lux: "Atelier Lejano" };
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function newPersona(cfg, avoid) {
  const [name, city] = pick(PEOPLE[cfg.src].filter((p) => p[0] !== avoid));
  return { name, city, role: ROLES[cfg.seg], firm: FIRMS[cfg.seg] };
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
