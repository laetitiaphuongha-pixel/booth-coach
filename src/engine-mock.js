// DEMO MOCK ENGINE – kịch bản soạn sẵn, không gọi AI, không cần mạng.
// {a|b}: a = cách nói Tây Ban Nha (vosotros), b = LATAM (ustedes)
// L(es, vi, [[gợi ý ES, nghĩa VI], ...])
const L = (es, vi, h = []) => ({ es, vi, h });

const T = {
  hola_es: L("¡Hola! Encantado de saludar. Qué stand más bonito {tenéis|tienen}.", "Chào bạn! Rất vui được gặp. Gian hàng bên bạn đẹp quá.", [
    ["¡Gracias! ¿Conoce ya Vietnam o sería la primera vez?", "Cảm ơn! Anh/chị biết Việt Nam chưa hay đây là lần đầu?"],
    ["Somos un DMC local: Vietnam, Laos y Camboya.", "Bên em là DMC bản địa: Việt Nam, Lào và Campuchia."]]),
  hola_latam: L("¡Hola, mucho gusto! Vengo recorriendo Asia y me llamó la atención su stand.", "Chào bạn, rất vui được gặp! Mình đang đi vòng khu châu Á và thấy gian hàng bên bạn thú vị quá.", [
    ["¡Mucho gusto! ¿De qué país nos visita?", "Rất vui được gặp! Anh/chị đến từ nước nào?"],
    ["Bienvenido. Trabajamos Vietnam, Laos y Camboya para el mercado hispano.", "Mời anh/chị. Bên em làm Việt Nam, Lào, Campuchia cho thị trường nói tiếng Tây Ban Nha."]]),
  arrive: L("¿Y {habéis|han} venido desde Vietnam o {vivís|viven} aquí en España?", "Bên bạn bay từ Việt Nam sang hay sống ở Tây Ban Nha luôn vậy?", [
    ["Hemos venido desde Hanói especialmente para FITUR.", "Bọn em bay từ Hà Nội sang riêng cho FITUR."],
    ["Estamos en Madrid hasta el [domingo]. ¿Y usted?", "Bọn em ở Madrid đến [Chủ nhật]. Còn anh/chị?"]]),
  madrid: L("Menudo frío hace en Madrid estos días, ¿no? ¿Ya {habéis|han} probado algo rico?", "Madrid mấy hôm nay lạnh ghê ha? Bên bạn đã ăn được món gì ngon chưa?", [
    ["Mucho frío para nosotros, pero el cocido lo compensa.", "Lạnh với bọn em lắm, nhưng món cocido bù lại."],
    ["Si viene a Hanói, le invito yo a un buen phở.", "Anh/chị qua Hà Nội, em mời tô phở ngon."]]),
  famtrip: L("Oye, veo ahí el cartel del famtrip. ¿Eso cómo funciona?", "Ơ, mình thấy standee famtrip kia. Cái đó thế nào vậy?", [
    ["Es un viaje para agentes: conoce el producto y a nuestro equipo.", "Là chuyến đi cho đại lý: trải nghiệm sản phẩm và gặp đội ngũ bên em."],
    ["Las próximas fechas son [mes]. ¿Le reservo una plaza provisional?", "Đợt tới là [tháng]. Em giữ chỗ tạm cho anh/chị nhé?"]]),
  brochure: L("¿Puedo echar un ojo al folleto? Pone SIC y garantizadas, ¿verdad?", "Mình xem brochure chút được không? Ở đây ghi SIC với garanti đúng không?", [
    ["Claro. SIC es en servicio regular; las garantizadas salen desde [2] pax.", "Dạ được. SIC là ghép đoàn; garanti khởi hành từ [2] khách."],
    ["Le marco las salidas con guía en español.", "Em đánh dấu các ngày có HDV tiếng Tây Ban Nha nhé."]]),
  menu: L("Uy, ese menú tiene una pinta buenísima. ¿Es comida del norte?", "Ui, cái menu nhìn hấp dẫn quá. Món miền Bắc hả bạn?", [
    ["Sí, y la gastronomía es un hilo conductor en nuestros circuitos.", "Dạ, và ẩm thực là mạch xuyên suốt trong các tour bên em."]]),
  ctx_new: L("Te cuento: nosotros vendemos mucho Tailandia y Japón, pero Indochina, nunca. Y los clientes empiezan a preguntar.", "Kể bạn nghe: bên mình bán nhiều Thái với Nhật, còn Đông Dương thì chưa bao giờ. Mà khách bắt đầu hỏi rồi.", [
    ["Perfecto, Vietnam es el paso natural después de Tailandia.", "Tuyệt, Việt Nam là bước tiếp theo tự nhiên sau Thái Lan."],
    ["¿Qué perfil de cliente es el que más pregunta?", "Nhóm khách nào hỏi nhiều nhất ạ?"]]),
  ctx_backup: L("A ver, nosotros ya vendemos Vietnam. Tenemos un DMC allí, pero últimamente tarda muchísimo en contestar.", "Thật ra bên mình bán Việt Nam rồi. Có DMC bên đó, nhưng dạo này họ trả lời lâu lắm.", [
    ["Le entiendo. ¿Cuánto tardan ahora en cotizar?", "Em hiểu. Hiện họ báo giá mất bao lâu ạ?"],
    ["Podemos empezar como segunda opción, con un grupo de prueba.", "Bên em có thể bắt đầu là phương án hai, với một đoàn thử."]]),
  ctx_loyal: L("Te soy sincero: llevamos diez años con el mismo DMC y estamos contentos. Solo estoy mirando.", "Nói thật với bạn: bên mình làm với một DMC mười năm rồi và khá hài lòng. Mình chỉ xem thôi.", [
    ["Diez años dicen mucho de ustedes. No vengo a sustituir a nadie.", "Mười năm nói lên nhiều điều. Em không định thay thế ai cả."],
    ["¿Hay algún producto que hoy no le estén cubriendo?", "Có sản phẩm nào họ chưa đáp ứng được không ạ?"]]),
  season: L("¿Cuál es la mejor época para ir? Porque aquí la gente viaja en agosto, claro.", "Mùa nào đi đẹp nhất? Vì bên này khách toàn đi tháng Tám.", [
    ["En agosto funciona muy bien el centro: Hoi An y sus playas.", "Tháng Tám miền Trung rất hợp: Hội An và biển."],
    ["Para recorrer todo el país, mejor de noviembre a abril.", "Đi trọn đất nước thì đẹp nhất từ tháng 11 đến tháng 4."]]),
  flights: L("¿Y los vuelos? {Desde Madrid o Barcelona|Desde Latinoamérica}, ¿qué conexión {recomendáis|recomiendan}?", "Còn đường bay? Từ bên mình thì nên nối chuyến kiểu nào?", [
    ["Lo habitual es una escala, vía Oriente Medio o Europa.", "Thông thường là một điểm dừng, qua Trung Đông hoặc châu Âu."],
    ["Entrar por Hanói y salir por Saigón evita retrocesos.", "Vào Hà Nội, ra Sài Gòn thì khỏi đi ngược đường."]]),
  duration: L("¿Cuántos días hacen falta como mínimo?", "Tối thiểu cần bao nhiêu ngày?", [
    ["Para Vietnam de norte a sur, unos [10-12] días.", "Việt Nam từ Bắc vào Nam, khoảng [10–12] ngày."],
    ["Con Camboya, sume [3] noches en Siem Reap.", "Thêm Campuchia thì cộng [3] đêm ở Siem Reap."]]),
  combo: L("Eso de combinar Vietnam, Camboya y Laos me gusta, pero me da miedo que sea mucho lío de logística.", "Kết hợp Việt Nam, Campuchia và Lào thì mình thích, nhưng sợ hậu cần rối quá.", [
    ["Un solo interlocutor y una sola factura para los tres países.", "Một đầu mối và một hoá đơn cho cả ba nước."],
    ["El combinado más vendido es Vietnam con Angkor.", "Combo bán chạy nhất là Việt Nam với Angkor."]]),
  price: L("Y más o menos, ¿de qué precios hablamos por persona?", "Đại khái thì giá mỗi khách tầm bao nhiêu?", [
    ["Depende de la categoría: en 4 estrellas, desde [X] euros por persona.", "Tuỳ hạng: 4 sao thì từ [X] euro một khách."],
    ["Si me da fechas y pax, mañana tiene la cotización.", "Cho em ngày và số khách, mai anh/chị có báo giá."]]),
  sla: L("¿En cuánto tiempo {contestáis|contestan} una cotización? Pero de verdad, ¿eh?", "Bên bạn báo giá trong bao lâu? Nói thật nhé?", [
    ["Menos de [24] horas para FIT y [48] para grupos.", "Dưới [24] giờ cho FIT và [48] giờ cho đoàn."],
    ["Tendrá una persona asignada que habla español.", "Anh/chị sẽ có một người phụ trách nói tiếng Tây Ban Nha."]]),
  diff: L("Llevo toda la mañana oyendo «servicio de calidad». ¿Qué {hacéis|hacen} distinto?", "Cả sáng nay mình nghe câu “dịch vụ chất lượng” hoài. Bên bạn khác ở chỗ nào?", [
    ["Tres cosas: respuesta en [24] h, guías en español y salidas garantizadas.", "Ba điều: phản hồi trong [24] giờ, HDV tiếng Tây Ban Nha và khởi hành đảm bảo."],
    ["Le pongo un ejemplo concreto del mes pasado…", "Em kể một ví dụ cụ thể tháng trước…"]]),
  payment: L("¿Y los pagos? Porque las transferencias internacionales son un rollo.", "Còn thanh toán? Chuyển khoản quốc tế phiền lắm.", [
    ["Puede pagar por enlace de pago o transferencia, como prefiera.", "Anh/chị trả qua payment link hoặc chuyển khoản, tuỳ ý."],
    ["Trabajamos con [30 %] de depósito y el resto [15] días antes.", "Bên em nhận cọc [30%], phần còn lại trước [15] ngày."]]),
  sic: L("Para dos personas sueltas, ¿{tenéis|tienen} algo en regular con guía en español?", "Với hai khách lẻ, bên bạn có tour ghép HDV tiếng Tây Ban Nha không?", [
    ["Sí, salidas garantizadas desde [2] pax, todos los [lunes].", "Có, khởi hành đảm bảo từ [2] khách, [thứ Hai] hằng tuần."],
    ["Le paso el calendario con precios netos.", "Em gửi lịch kèm giá net."]]),
  groups: L("Nosotros movemos grupos de treinta. ¿Cómo {lleváis|manejan} los cupos en temporada alta?", "Bên mình đi đoàn ba mươi khách. Mùa cao điểm bên bạn giữ phòng thế nào?", [
    ["Bloqueamos cupo con [X] meses y liberamos a [30] días.", "Bên em giữ chỗ trước [X] tháng, trả phòng trước [30] ngày."],
    ["Un guía en español acompaña al grupo de principio a fin.", "Một HDV tiếng Tây Ban Nha đi cùng đoàn từ đầu đến cuối."]]),
  events: L("Tengo un incentivo de ochenta personas. ¿{Habéis|Han} hecho cenas de gala fuera de hotel?", "Mình có một đoàn incentive tám mươi người. Bên bạn từng làm gala dinner ngoài khách sạn chưa?", [
    ["Sí, por ejemplo una gala en [lugar] para [X] personas.", "Có, ví dụ gala tại [địa điểm] cho [X] khách."],
    ["Le asignamos un jefe de proyecto y un plan B por lluvia.", "Bên em cử một trưởng dự án và có phương án B khi mưa."]]),
  lux: L("Mis clientes ya lo han visto todo. ¿Qué les {enseñáis|muestran} que no salga en Instagram?", "Khách của mình đi khắp nơi rồi. Bên bạn cho họ xem gì mà trên Instagram không có?", [
    ["Experiencias privadas: una cena en casa de [un artesano].", "Trải nghiệm riêng: bữa tối tại nhà [một nghệ nhân]."],
    ["Diseñamos cada viaje desde cero, sin catálogo.", "Bên em thiết kế từng chuyến từ đầu, không theo catalogue."]]),
  push: L("Uf. El de al lado me ha dado un quince por ciento menos. ¿Qué {podéis|pueden} hacer?", "Ui. Gian bên cạnh vừa báo mình rẻ hơn mười lăm phần trăm. Bên bạn làm gì được không?", [
    ["Comparemos lo que incluye: hotel, guía y entradas.", "Mình so phần bao gồm nhé: khách sạn, HDV và vé tham quan."],
    ["Con volumen de [X] pax puedo mejorar la tarifa.", "Với sản lượng [X] khách em có thể cải thiện giá."]]),
  cancel: L("¿Y si el cliente cancela diez días antes? Ahí es donde siempre hay problemas.", "Lỡ khách huỷ trước mười ngày thì sao? Chỗ đó lúc nào cũng rắc rối.", [
    ["A [10] días se aplica el [X %]; la política va por escrito.", "Trước [10] ngày phạt [X%]; chính sách có văn bản."],
    ["Intentamos siempre cambio de fecha antes que penalización.", "Bên em luôn ưu tiên đổi ngày trước khi tính phạt."]]),
  emergency: L("Un cliente se pone malo un domingo a las tres de la mañana. ¿Quién coge el teléfono?", "Khách đổ bệnh lúc ba giờ sáng Chủ nhật. Ai nghe máy?", [
    ["Hay un teléfono de emergencias 24/7, con persona real en español.", "Có số khẩn cấp 24/7, người thật nghe máy bằng tiếng Tây Ban Nha."],
    ["El guía acompaña al hospital y le informamos en [1] hora.", "HDV đưa đi viện và bên em báo anh/chị trong [1] giờ."]]),
  close: L("Pues mira, mándame un ejemplo de programa y lo veo con mi equipo.", "Vậy bạn gửi mình một chương trình mẫu, mình xem với team.", [
    ["Se lo envío el [lunes]. ¿Qué fechas y cuántos pax pongo?", "Em gửi [thứ Hai]. Em để ngày nào và bao nhiêu khách ạ?"],
    ["¿Me deja su tarjeta? Le escribo después de la feria.", "Anh/chị cho em xin card nhé? Em viết sau hội chợ."]]),
  bye: L("Bueno, te dejo, que tengo otra reunión. Toma mi tarjeta y me escribes después de la feria. ¡Un placer!", "Thôi mình đi nhé, có cuộc hẹn khác rồi. Card của mình đây, sau hội chợ bạn viết cho mình. Rất vui được gặp!", [
    ["¡Un placer! Le escribo esta misma semana.", "Rất vui được gặp! Em viết cho anh/chị ngay tuần này."]]),
};

// Phản ứng theo từ khoá trong câu người dùng vừa nói
const ACK = [
  [/payment link|enlace de pago|link de pago|link thanh toán/, L("Ah, con enlace de pago es muy cómodo.", "À, có payment link thì tiện.")],
  [/thanh toán|đặt cọc|depósito|deposito|transferencia|pago/, L("Vale, el tema de pagos lo veo claro.", "Ừ, phần thanh toán vậy là rõ.")],
  [/24 ?h|24\/7|24 giờ|48|horas|phản hồi|respond/, L("Si eso se cumple, ya {vais|van} por delante de muchos.", "Làm được đúng vậy là hơn nhiều bên rồi.")],
  [/famtrip|fam trip/, L("Un famtrip… me interesa, sí.", "Famtrip à… mình quan tâm đấy.")],
  [/sic\b|garanti|garantizad|ghép/, L("Las garantizadas nos vienen muy bien.", "Có garanti thì hợp với bên mình lắm.")],
  [/campuchia|camboya|angkor|lào|laos|luang prabang/, L("Angkor siempre vende, la verdad.", "Angkor thì lúc nào cũng dễ bán thật.")],
  [/hướng dẫn viên|hdv|guía|guia/, L("Lo del guía en español es clave para nosotros.", "HDV tiếng Tây Ban Nha là điểm then chốt với bên mình.")],
  [/giá|precio|tarifa|euro|usd/, L("Mmm, vale. El precio lo tengo que comparar.", "Ừm, được. Giá thì mình phải so lại.")],
  [/hội an|hoi an|hạ long|ha long|sapa|sa pa|hanói|hà nội|mekong|mê kông/, L("Qué bonito, eso lo he visto en fotos.", "Đẹp nhỉ, chỗ đó mình thấy trong ảnh rồi.")],
  [/ví dụ|por ejemplo/, L("Bien, los ejemplos concretos me ayudan.", "Hay, có ví dụ cụ thể thì mình dễ hình dung.")],
];
const SMALL = [L("Mmm, entiendo.", "Ừm, hiểu rồi."), L("Ah, qué interesante.", "À, hay đấy."), L("Vale, vale.", "Ừ, được."), L("Ya veo.", "Ra vậy.")];
const DOUBT = L("Mmm. Eso me lo dicen todos, ¿eh?", "Ừm. Câu đó bên nào cũng nói với mình đấy.");
const ANSWERS = [
  [/(bao nhiêu khách|cuántos (pax|clientes|pasajeros)|volumen|sản lượng)/, L("Movemos unos trescientos pasajeros al año a Asia.", "Bên mình gửi khoảng ba trăm khách một năm sang châu Á.")],
  [/(công ty|empresa|agencia)/, L("Somos una empresa mediana, unas quince personas.", "Bên mình cỡ vừa, khoảng mười lăm người.")],
  [/(thị trường nào|điểm đến nào|qué destinos|que destinos)/, L("Sobre todo Tailandia, Japón e Indonesia.", "Chủ yếu là Thái Lan, Nhật và Indonesia.")],
];
const BYE = /(tạm biệt|hẹn gặp lại|adiós|adios|hasta luego|hasta pronto|buena feria)/;

export function plan(cfg) {
  const t = cfg.table.join(" ").toLowerCase();
  const item = t.includes("famtrip") ? "famtrip" : t.includes("brochure") ? "brochure" : t.includes("menu") ? "menu" : "madrid";
  const mid = { new: ["season", "flights", "duration", "combo"], backup: ["sla", "diff", "combo"], loyal: ["diff", "sla"] }[cfg.exp];
  const seg = { fit: "sic", git: "groups", mice: "events", lux: "lux" }[cfg.seg];
  const hard = { easy: [], real: ["price"], hard: ["price", "push", "cancel", "emergency"] }[cfg.diff];
  const p = ["hola_" + cfg.src, "arrive", item, "ctx_" + cfg.exp, ...mid.slice(0, 2), "ack", seg, ...mid.slice(2), ...hard, "payment"];
  if (cfg.pace === "slow") p.splice(4, 0, "ack");
  if (cfg.pace !== "fast" && p.length < 13) p.push("ack");
  return [...p, "close"];
}

// Hết kịch bản chính thì đi tiếp qua các chủ đề chưa bàn, xen nhịp ghi nhận, không tự kết thúc
const MORE = ["season", "flights", "duration", "combo", "price", "sla", "diff", "payment", "sic", "groups", "cancel", "emergency", "events", "lux"];
export function topicAt(cfg, turn) {
  const p = plan(cfg);
  if (turn <= p.length) return p[turn - 1];
  const rest = MORE.filter((x) => !p.includes(x)), i = turn - p.length - 1;
  return i % 3 === 0 ? "ack" : rest[(i - Math.floor(i / 3) - 1) % rest.length];
}

const local = (s, src) => s.replace(/\{([^|}]*)\|([^}]*)\}/g, src === "es" ? "$1" : "$2");
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export async function reply({ session, userText, signal }) {
  await new Promise((ok, no) => {
    const id = setTimeout(ok, 700 + Math.random() * 700);
    signal?.addEventListener("abort", () => { clearTimeout(id); no(new DOMException("Aborted", "AbortError")); });
  });
  const { cfg, turns } = session, low = userText.normalize("NFC").toLowerCase();
  const id = turns > 1 && BYE.test(low) ? "bye" : topicAt(cfg, turns);
  const parts = [];
  if (turns > 1 && id !== "bye") {
    const ans = low.includes("?") || /bao nhiêu|cuánt|cuant/.test(low) ? ANSWERS.find(([r]) => r.test(low)) : null;
    const ack = ACK.find(([r]) => r.test(low));
    const vague = cfg.diff !== "easy" && /(chất lượng|tốt nhất|uy tín|calidad|mejor servicio)/.test(low) && !/\d/.test(low);
    if (ans) parts.push(ans[1]);
    else if (vague) parts.push(DOUBT);
    else if (ack && (id === "ack" || turns % 3 !== 0)) parts.push(ack[1]);
    else if (id === "ack" || turns % 3 === 1) parts.push(SMALL[hash(low) % SMALL.length]);
  }
  if (id !== "ack") parts.push(T[id]);
  const es = local(parts.map((x) => x.es).join(" "), cfg.src), vi = parts.map((x) => x.vi).join(" ");
  const raw = (cfg.lang === "vi" ? vi : cfg.lang === "es" ? es : `${es}\n[[VI]]${vi}`) + (id === "bye" ? " [[FIN]]" : "");
  const src = id === "ack" ? [["¿Le cuento cómo lo hacemos con otras agencias de su perfil?", "Em kể cách bên em làm với các đại lý tương tự nhé?"], ["¿Qué es lo más importante para usted en un DMC?", "Với anh/chị, điều gì quan trọng nhất ở một DMC?"]] : T[id].h;
  return { raw, topic: id, hints: src.map(([e, v]) => ({ es: e, vi: v })), msgs: session.msgs };
}

export const OPENERS = [
  { es: "¡Buenos días! ¿Le puedo ayudar con Vietnam, Laos o Camboya?", vi: "Chào anh/chị! Em hỗ trợ gì về Việt Nam, Lào hay Campuchia được ạ?" },
  { es: "¡Hola! ¿Qué tal la feria? ¿Ya trabaja con el Sudeste Asiático?", vi: "Chào anh/chị! Hội chợ thế nào ạ? Anh/chị đã làm Đông Nam Á chưa?" },
  { es: "Pase, pase. ¿Le apetece un café vietnamita?", vi: "Mời anh/chị vào. Dùng thử cà phê Việt Nam nhé?" },
];

// ---- Chấm điểm demo: đếm từ khoá và độ dài câu, KHÔNG hiểu nội dung ----
const KEYS = {
  rapport: [/hola|buenos días|buenas|xin chào|chào/, /encantad|mucho gusto|un placer|rất vui/, /madrid|hội chợ|feria/, /gracias|cảm ơn/, /café|cà phê|phở|ẩm thực|comida/, /tarjeta|card|danh thiếp|email|correo/, /\?/],
  product: [/vietnam|việt nam/, /camboya|campuchia|angkor/, /laos|lào|luang prabang/, /sic\b|garanti|garantizad/, /famtrip/, /guía|hướng dẫn viên|hdv/, /hạ long|hội an|hà nội|sapa|mekong|hanói|sài gòn|saigón/, /mùa|temporada|tháng|noviembre|abril|agosto/, /a medida|thiết kế riêng|gala|sự kiện|evento/],
  operations: [/\d+ ?(h\b|horas|giờ|tiếng)/, /payment link|enlace de pago|link/, /cọc|depósito|deposito/, /transfer|chuyển khoản/, /hủy|huỷ|cancel/, /24\/7|khẩn cấp|emergencia/, /hóa đơn|hoá đơn|factura/, /pax|số khách/, /báo giá|cotiza/],
  objections: [/entiendo|hiểu/, /ví dụ|por ejemplo/, /bởi vì|tại vì|porque/, /cam kết|đảm bảo|garantiz|compromet/, /so sánh|khác|compar|diferen/, /thử|prueba|piloto/, /thay vì|phương án|alternativa|en lugar/, /\d+ ?(%|euro|usd|pax|khách|đoàn)/],
};
const PRAISE = { rapport: "Giữ được không khí thân thiện, có lời chào và quan tâm tới người đối diện.", product: "Nêu được sản phẩm và điểm đến cụ thể thay vì nói chung chung.", operations: "Đã chạm tới quy trình làm việc, điều buyer B2B luôn cần nghe.", objections: "Có đưa lý lẽ hoặc ví dụ khi buyer nghi ngại." };
const LACK = { rapport: "Ít small talk. Hỏi thêm một câu về buyer trước khi nói sản phẩm.", product: "Chưa nêu rõ sản phẩm VN–Cam–Lào. Hãy gọi tên tuyến, SIC hoặc garanti.", operations: "Chưa nói rõ thời gian phản hồi, cọc, thanh toán hoặc huỷ.", objections: "Khi buyer nghi ngại, hãy ghi nhận trước rồi đưa ví dụ hoặc con số." };

export async function debrief({ session }) {
  await new Promise((r) => setTimeout(r, 900));
  const mine = session.log.filter((m) => m.who === "me").map((m) => m.text);
  const all = mine.join(" \n ").normalize("NFC").toLowerCase();
  const words = (s) => s.trim().split(/\s+/).length;
  const avg = mine.reduce((a, s) => a + words(s), 0) / mine.length;
  const cap = mine.length < 4 ? 50 : mine.length < 8 ? 72 : 92;
  const scores = {};
  for (const k in KEYS) {
    const hit = KEYS[k].filter((r) => r.test(all)).length;
    const raw = hit ? 38 + hit * 10 - (avg > 55 ? 8 : 0) : 25;
    scores[k] = { score: Math.min(cap, raw), note: hit ? `Nhận ra ${hit}/${KEYS[k].length} nhóm ý của tiêu chí này.` : "Chưa chạm tới trong phiên này." };
  }
  const order = Object.keys(scores).sort((a, b) => scores[b].score - scores[a].score);
  const quote = (k) => { const s = mine.find((m) => KEYS[k].some((r) => r.test(m.normalize("NFC").toLowerCase()))) || ""; return s.length > 140 ? s.slice(0, 137) + "…" : s; };
  const long = [...mine].sort((a, b) => words(b) - words(a))[0];
  const weaknesses = order.slice(-2).reverse().map((k) => ({ point: LACK[k], quote: "" }));
  if (words(long) > 45) weaknesses.unshift({ point: `Có câu dài ${words(long)} từ. Ở gian hàng nên dừng sau 2–3 câu.`, quote: long.slice(0, 137) + "…" });
  const good = order.filter((k) => scores[k].score >= 48).slice(0, 2);
  const rewrites = [];
  session.log.forEach((m, i) => {
    const h = session.log[i - 1]?.hints?.[0];
    if (m.who === "me" && h && !/^(hola|arrive|madrid|bye)/.test(session.log[i - 1].topic || "")) rewrites.push({ context: session.log[i - 1].text, original: m.text, vi: h.vi, es: h.es });
  });
  rewrites.sort((a, b) => words(b.original) - words(a.original));
  if (!rewrites.length) rewrites.push({ original: mine[0], ...OPENERS[0] });
  return {
    scores, weaknesses, rewrites: rewrites.slice(0, 3),
    strengths: good.length ? good.map((k) => ({ point: PRAISE[k], quote: quote(k) })) : [{ point: "Bạn đã chủ động mở lời trước, đúng thói quen cần có ở gian hàng.", quote: mine[0].slice(0, 140) }],
    next_focus: LACK[order.at(-1)],
  };
}
