// DEMO MOCK ENGINE – kịch bản soạn sẵn, không gọi AI, không cần mạng.
// {a|b}: a = cách nói Tây Ban Nha (vosotros), b = LATAM (ustedes)
// L(es, vi, [[gợi ý ES, nghĩa VI], ...])
const L = (es, vi, h = []) => ({ es, vi, h });

const T = {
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
  ctx_loyal: L("Te digo la verdad: llevamos diez años con el mismo DMC y nos va bien. Solo estoy mirando.", "Nói thật với bạn: bên mình làm với một DMC mười năm rồi và khá hài lòng. Mình chỉ xem thôi.", [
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
  kids: L("¿Y con niños pequeños? Tengo muchas familias y siempre me piden ritmo tranquilo.", "Còn đi với trẻ nhỏ? Mình có nhiều gia đình và họ luôn muốn nhịp thong thả.", [
    ["Diseñamos rutas con trayectos de menos de [3] horas.", "Bên em thiết kế tuyến với chặng dưới [3] giờ."],
    ["Habitaciones familiares y actividades: cocina, farolillos, bici.", "Phòng gia đình và hoạt động: nấu ăn, làm đèn lồng, đạp xe."]]),
  diet: L("Una clienta mía es celíaca y otra vegana. ¿Allí eso es un drama?", "Mình có một khách không ăn được gluten, một khách thuần chay. Bên đó có khó không?", [
    ["Avisamos a cada restaurante por escrito y el guía lo confirma.", "Bên em báo từng nhà hàng bằng văn bản, HDV xác nhận lại."],
    ["La cocina vietnamita usa mucho arroz; para veganos es fácil.", "Món Việt dùng nhiều gạo; khách chay khá dễ."]]),
  visa: L("¿Y el visado? Es lo primero que me pregunta la gente.", "Còn visa? Đó là câu đầu tiên khách hỏi mình.", [
    ["Depende de la nacionalidad; le mando la norma actualizada hoy mismo.", "Tuỳ quốc tịch; em gửi quy định mới nhất ngay hôm nay."],
    ["Para los países que lo necesitan, ayudamos con el e-visado.", "Với nước cần visa, bên em hỗ trợ e-visa."]]),
  green: L("Mis clientes preguntan mucho por turismo responsable. ¿Eso es real o es solo un folleto?", "Khách mình hỏi nhiều về du lịch có trách nhiệm. Bên bạn làm thật hay chỉ in brochure?", [
    ["Trabajamos con [una comunidad local] y puedo enseñarle el proyecto.", "Bên em làm với [một cộng đồng địa phương], em cho xem dự án được."],
    ["No vendemos actividades con animales en cautividad.", "Bên em không bán hoạt động với động vật nuôi nhốt."]]),
  media: L("¿{Tenéis|Tienen} fotos y vídeos que yo pueda usar en mi web? Porque los de siempre ya aburren.", "Bên bạn có ảnh và video cho mình dùng trên web không? Mấy cái cũ nhàm quá rồi.", [
    ["Le doy acceso a una carpeta con fotos y vídeos libres de derechos.", "Em cấp quyền vào thư mục ảnh, video được phép dùng."],
    ["También preparamos programas en español con su logo.", "Bên em làm cả chương trình tiếng Tây Ban Nha có logo của anh/chị."]]),
  training: L("Mi equipo no ha pisado Vietnam en su vida. ¿Cómo van a venderlo?", "Team mình chưa ai đặt chân tới Việt Nam. Làm sao họ bán được?", [
    ["Hacemos un webinar de [40] minutos para su equipo.", "Bên em làm webinar [40] phút cho team anh/chị."],
    ["Y les acompañamos en las primeras cotizaciones.", "Và hỗ trợ trong những báo giá đầu tiên."]]),
  honey: L("Las lunas de miel, ¿funcionan? ¿O la gente prefiere Maldivas y ya está?", "Tuần trăng mật có bán được không? Hay khách cứ chọn Maldives cho xong?", [
    ["Funciona muy bien: cultura primero y playa al final.", "Bán rất tốt: văn hoá trước, biển ở cuối."],
    ["Añadimos detalles: cena privada, masaje, mejora de habitación.", "Bên em thêm chi tiết: tối riêng, massage, nâng hạng phòng."]]),
  laos: L("Y Laos solo, ¿tiene sentido? Nadie me habla nunca de Laos.", "Còn đi riêng Lào thì có hợp lý không? Chẳng ai kể mình nghe về Lào cả.", [
    ["Luang Prabang y el Mekong: perfecto para quien busca calma.", "Luang Prabang và sông Mê Kông: hợp với ai tìm sự yên tĩnh."],
    ["Con [5] noches ya es un viaje muy completo.", "[5] đêm là đã trọn vẹn rồi."]]),
  over: L("El año pasado un hotel me dejó a dos clientes en la calle por overbooking. ¿Con {vosotros|ustedes} qué pasaría?", "Năm ngoái một khách sạn overbooking làm hai khách của mình bơ vơ. Với bên bạn thì sẽ thế nào?", [
    ["Les movemos a un hotel igual o superior, a nuestro cargo.", "Bên em chuyển sang khách sạn tương đương hoặc tốt hơn, bên em chịu phí."],
    ["Reconfirmamos todos los hoteles [7] días antes.", "Bên em xác nhận lại mọi khách sạn trước [7] ngày."]]),
  exclusive: L("Si empiezo contigo, no quiero verte vendiendo lo mismo a la agencia de enfrente.", "Nếu mình làm với bạn, mình không muốn thấy bạn bán y hệt cho công ty đối diện.", [
    ["Podemos crear programas exclusivos con su marca.", "Bên em có thể làm chương trình độc quyền mang thương hiệu của anh/chị."],
    ["Hablemos de volumen y zona, y lo dejamos por escrito.", "Mình bàn về sản lượng và khu vực, rồi ghi rõ bằng văn bản."]]),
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
const DOUBT = L("Mmm. Eso me lo dicen todos, ¿eh?", "Ừm. Câu đó bên nào cũng nói với mình đấy.");
const ANSWERS = [
  [/(bao nhiêu khách|cuántos (pax|clientes|pasajeros)|volumen|sản lượng)/, [
    ["Movemos unos trescientos pasajeros al año a Asia.", "Bên mình gửi khoảng ba trăm khách một năm sang châu Á."],
    ["Poca cosa todavía: unos ochenta al año. Pero quiero crecer.", "Còn ít thôi: khoảng tám mươi khách một năm. Nhưng mình muốn tăng."],
    ["Mil y pico en total, y Asia será un quince por ciento.", "Tổng hơn một nghìn, châu Á chừng mười lăm phần trăm."],
    ["Depende del año. El último, unos doscientos.", "Tuỳ năm. Năm rồi khoảng hai trăm."]]],
  [/(công ty|empresa|agencia)/, [
    ["Somos una empresa mediana, unas quince personas.", "Bên mình cỡ vừa, khoảng mười lăm người."],
    ["Somos cuatro gatos, pero muy apañados.", "Bên mình có vài người thôi, nhưng tháo vát lắm."],
    ["Tenemos tres oficinas y vendemos también por internet.", "Bên mình có ba văn phòng và bán cả online."],
    ["Empresa familiar, segunda generación.", "Công ty gia đình, đời thứ hai rồi."]]],
  [/(thị trường nào|điểm đến nào|qué destinos|que destinos)/, [
    ["Sobre todo Tailandia, Japón e Indonesia.", "Chủ yếu là Thái Lan, Nhật và Indonesia."],
    ["Mucho Caribe y algo de Egipto. Asia es lo que me falta.", "Nhiều Caribe, một ít Ai Cập. Mình còn thiếu châu Á."],
    ["Japón, Japón y más Japón.", "Nhật, Nhật và Nhật."]]],
];
const BYE = /(tạm biệt|hẹn gặp lại|adiós|adios|hasta luego|hasta pronto|buena feria)/;

// Cách nói khác cho cùng chủ đề
const ALT = {
  arrive: [["¿Cuántas horas de avión {os habéis|se han} metido para llegar aquí?", "Bên bạn phải bay bao nhiêu tiếng để tới đây vậy?"], ["Hablas muy bien español. ¿Dónde lo aprendiste?", "Bạn nói tiếng Tây Ban Nha tốt ghê. Học ở đâu vậy?"], ["¿Es {vuestra|su} primera vez en FITUR?", "Đây là lần đầu bên bạn dự FITUR à?"]],
  madrid: [["¿Ya {habéis|han} podido salir a ver Madrid o solo pabellón y hotel?", "Bên bạn đã đi chơi Madrid được chưa, hay chỉ có hội chợ với khách sạn?"], ["El café de este pabellón es un crimen. ¿{Vosotros|Ustedes} qué {bebéis|toman} allí?", "Cà phê ở nhà triển lãm này dở kinh khủng. Bên đó mọi người uống gì?"]],
  famtrip: [["¿Ese famtrip es para cualquiera o solo para quien ya vende?", "Famtrip kia dành cho mọi người hay chỉ ai đang bán rồi?"], ["Famtrip… ¿y eso cuánto me cuesta a mí?", "Famtrip à… thế mình tốn bao nhiêu?"]],
  brochure: [["¿Este folleto me lo puedo llevar? ¿Los precios son netos?", "Brochure này mình cầm về được không? Giá trong này là giá net hả?"], ["Aquí pone SIC. ¿Con cuánta gente viajan mis clientes?", "Ở đây ghi SIC. Khách mình sẽ đi chung với bao nhiêu người?"]],
  menu: [["Me ha entrado hambre con ese menú. ¿Qué plato {recomendáis|recomiendan} a un cliente miedoso?", "Nhìn menu mà đói luôn. Khách nhát ăn thì nên giới thiệu món nào?"]],
  ctx_new: [["Mi jefe quiere un destino nuevo en Asia antes del verano, y aquí estoy, buscando.", "Sếp mình muốn có điểm đến châu Á mới trước mùa hè, nên mình đang đi tìm đây."], ["Esta semana tres clientes me han preguntado por Vietnam y no supe qué decirles.", "Tuần này ba khách hỏi mình về Việt Nam mà mình không biết trả lời sao."], ["Tailandia se me está parando. Necesito algo distinto que contar.", "Thái Lan bên mình đang chững lại. Mình cần thứ gì khác để kể."]],
  ctx_backup: [["El verano pasado nuestro DMC metió a un grupo en el hotel equivocado. Imagínate.", "Hè năm ngoái DMC của mình đưa cả đoàn vào nhầm khách sạn. Bạn tưởng tượng đi."], ["La persona que nos llevaba Vietnam se ha ido y ahora nadie me contesta.", "Người phụ trách Việt Nam cho bên mình nghỉ rồi, giờ chẳng ai trả lời."], ["Llevamos cinco años vendiendo el mismo circuito. Hanói, Halong, Hoi An… y ya cansa.", "Năm năm nay bên mình bán đúng một tour. Hà Nội, Hạ Long, Hội An… chán rồi."]],
  ctx_loyal: [["Ya tengo DMC, y además es amigo mío. Pero mi empresa me pide comparar tres.", "Mình có DMC rồi, lại còn là bạn. Nhưng công ty bắt so ba bên."], ["Mi DMC es muy bueno, pero cuando le pido Laos me dice que no.", "DMC của mình tốt lắm, nhưng cứ hỏi Lào là họ từ chối."], ["No busco proveedor nuevo, ¿eh? Pero a ver, sorpréndeme.", "Mình không tìm nhà cung cấp mới đâu nhé. Nhưng thử làm mình bất ngờ xem."]],
  season: [["En agosto, ¿llueve todo el día o eso es un mito?", "Tháng Tám mưa cả ngày thật hay chỉ là đồn?"], ["Si te mando gente en Navidad, ¿qué tiempo se encuentra?", "Nếu mình gửi khách dịp Giáng sinh thì thời tiết thế nào?"]],
  flights: [["El vuelo me preocupa. Son muchas horas, ¿cómo lo {vendéis|venden}?", "Mình lo chuyện bay. Dài quá, bên bạn thuyết phục khách sao?"], ["¿Los vuelos internos los {lleváis|manejan} {vosotros|ustedes} o me los como yo?", "Vé bay nội địa bên bạn lo hay mình phải tự lo?"]],
  duration: [["Mis clientes tienen nueve días, ni uno más. ¿Da para algo decente?", "Khách mình chỉ có chín ngày, không hơn. Có làm được gì tử tế không?"]],
  combo: [["¿Los tres países en quince días es una locura?", "Ba nước trong mười lăm ngày có điên quá không?"], ["Si solo puedo sumar uno a Vietnam, ¿Camboya o Laos?", "Nếu chỉ ghép thêm một nước với Việt Nam thì Campuchia hay Lào?"]],
  price: [["Dame un número redondo. Doce días, cuatro estrellas, dos personas.", "Cho mình một con số tròn đi. Mười hai ngày, bốn sao, hai khách."], ["¿{Sois|Son} caros o baratos? Sin rodeos.", "Bên bạn đắt hay rẻ? Nói thẳng nhé."]],
  sla: [["Te escribo un viernes a las seis. ¿Cuándo tengo respuesta?", "Mình viết cho bạn sáu giờ chiều thứ Sáu. Khi nào có trả lời?"], ["Con la diferencia horaria, ¿quién me atiende cuando aquí son las cinco?", "Lệch giờ như vậy, lúc bên này năm giờ chiều thì ai trả lời mình?"]],
  diff: [["Hay cuatro stands de Vietnam en este pasillo. ¿Por qué me quedo en este?", "Dãy này có bốn gian Việt Nam. Sao mình nên dừng ở đây?"], ["Cuéntame una cosa que {hagáis|hagan} mejor que nadie. Solo una.", "Kể mình nghe một điều bên bạn làm tốt hơn tất cả. Một thôi."]],
  payment: [["Mi financiero es muy pesado. ¿Qué condiciones de pago le cuento?", "Bên tài chính của mình khó lắm. Mình nói lại điều kiện thanh toán thế nào đây?"], ["¿En euros o en dólares? Porque el cambio me mata.", "Tính bằng euro hay đô? Tỷ giá làm mình đau đầu lắm."]],
  sic: [["¿Las garantizadas salen sí o sí, aunque haya solo dos?", "Garanti là chắc chắn chạy, kể cả chỉ có hai khách hả?"], ["Una pareja quiere guía pero no quiere pagar privado. ¿Qué le doy?", "Một cặp muốn có HDV nhưng không muốn trả giá tour riêng. Mình bán gì cho họ?"]],
  groups: [["Un grupo de cuarenta jubilados. Ritmo lento, buena cama. ¿Cómo lo {haríais|harían}?", "Một đoàn bốn mươi bác hưu trí. Đi chậm, ngủ ngon. Bên bạn sẽ làm thế nào?"], ["¿A partir de cuántos pax me {dais|dan} gratuidad?", "Từ bao nhiêu khách thì bên bạn cho một suất miễn phí?"]],
  events: [["Mi cliente es una farmacéutica: quiere algo que no haya visto nunca. Doscientas personas.", "Khách của mình là hãng dược: họ muốn thứ chưa từng thấy. Hai trăm người."], ["¿Un team building que no sea la típica gincana?", "Có team building nào không phải trò chơi lớn quen thuộc không?"]],
  lux: [["Tengo una familia que pide villa, chef y que nadie les moleste. ¿Se puede?", "Mình có một gia đình muốn villa, đầu bếp riêng và không ai làm phiền. Được không?"], ["Para mí el lujo son los detalles. ¿Qué detalle recuerda {vuestro|su} último cliente?", "Với mình, sang trọng nằm ở chi tiết. Khách gần nhất của bên bạn nhớ chi tiết nào?"]],
  push: [["Me gusta, pero con ese precio mi jefa me echa. ¿Hay margen?", "Mình thích, nhưng giá đó sếp đuổi việc mình mất. Có bớt được không?"], ["Si te doy diez reservas este año, ¿qué me das tú?", "Nếu năm nay mình cho bạn mười booking, bạn cho mình gì?"]],
  cancel: [["¿{Vuestra|Su} política de cancelación es de las que dan miedo?", "Chính sách huỷ bên bạn có thuộc loại đáng sợ không?"], ["Si hay un tifón y no se puede volar, ¿quién paga?", "Lỡ có bão không bay được thì ai trả tiền?"]],
  emergency: [["A una clienta le roban el pasaporte en Saigón. ¿Qué {hacéis|hacen}?", "Khách mình bị trộm hộ chiếu ở Sài Gòn. Bên bạn làm gì?"]],
  close: [["Me has convencido un poco. Mándame algo corto, una página.", "Bạn thuyết phục được mình một chút rồi. Gửi mình cái gì ngắn thôi, một trang."], ["Hagamos una prueba: te paso una petición real y vemos.", "Thử nhé: mình gửi một yêu cầu thật rồi xem sao."], ["¿Tienes tarjeta? Las mías se han acabado, te hago una foto.", "Bạn có card không? Mình hết card rồi, để mình chụp lại."]],
};
// Lời mở đầu, câu đệm và cách rời đi theo tính cách
const HOLA = {
  chatty: [["¡Buenas! Uf, por fin un stand con gente sonriendo. Vengo del de enfrente y casi me duermo.", "Chào chào! Cuối cùng cũng có gian hàng có người cười. Mình vừa ở gian đối diện, suýt ngủ gật."], ["¡Hombre, Vietnam! Mi cuñado estuvo el año pasado y todavía nos enseña las fotos en cada cena.", "Ôi, Việt Nam! Anh rể mình đi năm ngoái, giờ bữa tối nào cũng lôi ảnh ra khoe."]],
  hurried: [["Hola. Tengo cinco minutos. ¿Vietnam, verdad?", "Chào. Mình có năm phút thôi. Việt Nam đúng không?"], ["Sí, hola, dime. Voy justo de tiempo.", "Ừ, chào, nói đi. Mình đang gấp."], ["Buenas. Rápido: ¿{sois|son} DMC o turoperador?", "Chào. Nhanh nhé: bên bạn là DMC hay tour operator?"]],
  skeptic: [["Hola. Solo miraba, no te preocupes.", "Chào. Mình chỉ xem thôi, khỏi bận tâm."], ["Mmm, otro DMC de Vietnam. Hoy ya he visto tres.", "Ừm, lại một DMC Việt Nam. Hôm nay mình gặp ba bên rồi."], ["Buenas. A ver qué me {contáis|cuentan} {vosotros|ustedes}.", "Chào. Để xem bên bạn kể mình nghe gì nào."]],
  warm: [["¡Hola! Qué bien huele aquí. ¿Es café?", "Chào bạn! Ở đây thơm quá. Cà phê hả?"], ["Hola, buenos días. ¿Cómo {lleváis|llevan} la feria? Se {os|les} ve cansados, pobres.", "Chào bạn. Hội chợ sao rồi? Trông bên bạn mệt quá, thương ghê."], ["¡Ay, Vietnam! Es el viaje que siempre le prometo a mi madre.", "Ôi, Việt Nam! Chuyến đi mình cứ hứa mãi với mẹ."]],
  analytic: [["Buenos días. Estoy comparando receptivos de Indochina y tomo notas, si no te importa.", "Chào bạn. Mình đang so sánh các DMC Đông Dương và xin ghi chép chút nhé."], ["Hola. Tengo cuatro preguntas concretas. ¿Empezamos?", "Chào bạn. Mình có bốn câu hỏi cụ thể. Bắt đầu nhé?"], ["Buenas. Antes de nada: ¿cuántos años {lleváis|llevan} operando?", "Chào. Trước hết: bên bạn hoạt động bao nhiêu năm rồi?"]],
  curious: [["¡Hola! ¿Eso de la foto es una cueva? ¿Se puede entrar?", "Chào! Trong ảnh kia là hang động hả? Vào được không?"], ["Hola, una duda tonta: ¿es verdad que cruzar la calle en Hanói es deporte de riesgo?", "Chào, hỏi câu hơi ngốc: qua đường ở Hà Nội là môn thể thao mạo hiểm thật hả?"], ["¡Uy, perdón! Pensaba que esto era Tailandia. Bueno, ya que estoy… cuéntame.", "Ui, xin lỗi! Mình tưởng đây là Thái Lan. Thôi lỡ ghé rồi… kể mình nghe đi."]],
};
const HOLA_HINTS = [["Un placer. Somos un DMC local en Vietnam, Laos y Camboya.", "Rất vui được gặp. Bên em là DMC bản địa ở Việt Nam, Lào, Campuchia."], ["Cuénteme, ¿qué tipo de viajes vende usted?", "Anh/chị kể em nghe, bên mình bán loại tour nào ạ?"]];
const FILL = {
  chatty: [["Ay, eso me recuerda a un viaje que hice a Bali, un desastre maravilloso.", "Ôi, làm mình nhớ chuyến đi Bali, một thảm hoạ tuyệt vời."], ["¡Qué me dices! Me encanta.", "Thật hả! Mình thích đấy."], ["Ja, ja, vale, vale. Sigue, sigue.", "Ha ha, được rồi. Kể tiếp đi."]],
  hurried: [["Vale. Siguiente.", "Ừ. Tiếp đi."], ["Bien, entendido.", "Được, hiểu rồi."], ["Ajá. Más corto, por favor.", "Ừ. Ngắn hơn chút nhé."]],
  skeptic: [["Ya. Eso habrá que verlo.", "Ừ. Cái đó phải xem đã."], ["Mmm. No sé yo.", "Ừm. Mình chưa chắc."], ["Suena bien. Sobre el papel, claro.", "Nghe hay đấy. Trên giấy thôi nhé."]],
  warm: [["Qué bonito cómo lo cuentas.", "Bạn kể nghe hay quá."], ["Mmm, qué rico todo eso.", "Ừm, nghe thôi đã thấy ngon."], ["Claro, claro. Lo importante es la gente.", "Đúng rồi. Quan trọng nhất là con người."]],
  analytic: [["Vale, lo apunto.", "Được, mình ghi lại."], ["Un segundo… ya. Continúa.", "Chờ chút… rồi. Tiếp đi."], ["Correcto. Me falta el dato, pero sigo la idea.", "Đúng. Còn thiếu số liệu, nhưng mình hiểu ý."]],
  curious: [["¡Anda! No tenía ni idea.", "Ồ! Mình không hề biết luôn."], ["¿En serio? Qué curioso.", "Thật á? Lạ ghê."], ["Espera, que me lo imagino… vale, sí.", "Khoan, để mình hình dung… rồi, ừ."]],
};
const BYES = {
  chatty: [["¡Uy, qué hora es! Me lío a hablar y me pierden. Toma mi tarjeta y me escribes, ¿eh?", "Ui, mấy giờ rồi! Mình cứ nói là quên hết. Card mình đây, nhớ viết cho mình nhé!"], ["Bueno, me voy, que mi compañera me está haciendo señas desde Perú. ¡Un beso, hablamos!", "Thôi mình đi, đồng nghiệp đang vẫy từ gian Peru kìa. Nói chuyện sau nhé!"]],
  hurried: [["Tengo que irme. Mándame un correo con lo básico. Gracias.", "Mình phải đi rồi. Gửi mình email ý chính thôi. Cảm ơn."], ["Me llaman. Tarjeta aquí. Adiós.", "Có người gọi mình. Card đây. Chào nhé."]],
  skeptic: [["Vale, he oído bastante. Mándame referencias de otros clientes y ya veré.", "Được, mình nghe đủ rồi. Gửi mình thông tin tham chiếu từ khách khác rồi mình xem."], ["Bueno, sigo mirando. Si me escribes, que sea con números.", "Thôi mình đi xem tiếp. Có viết cho mình thì kèm con số nhé."]],
  warm: [["Me tengo que ir, qué pena. Ha sido un gusto de verdad. Escríbeme después de la feria.", "Mình phải đi rồi, tiếc quá. Gặp bạn vui thật đấy. Sau hội chợ viết cho mình nhé."], ["Voy a comer algo, que tanta comida me ha dado hambre. ¡Un abrazo y seguimos por correo!", "Mình đi ăn đây, nghe toàn món ngon đói quá. Chào bạn, mình trao đổi tiếp qua email nhé!"]],
  analytic: [["Tengo lo que necesitaba. Te mando mi plantilla de tarifas esta semana y la rellenas.", "Mình có đủ thông tin rồi. Tuần này mình gửi mẫu bảng giá, bạn điền nhé."], ["Son y media, tengo otra cita. Resúmeme esto por correo, por favor.", "Đến giờ hẹn khác rồi. Bạn tóm tắt lại qua email giúp mình."]],
  curious: [["¡Oye, están bailando en el stand de al lado! Voy a ver. Luego te escribo, ¿vale?", "Ơ, bên cạnh đang múa kìa! Mình qua xem. Lát mình viết cho bạn nhé?"], ["Me has dado mil ideas. Me voy corriendo a contárselo a mi socio. ¡Gracias!", "Bạn cho mình cả nghìn ý tưởng. Mình chạy đi kể cho đối tác đây. Cảm ơn nhé!"]],
};
const BORED = [["Bueno… veo que no es buen momento. Ya pasaré luego.", "Thôi… chắc giờ không tiện. Lát mình ghé lại."], ["Vale, gracias. Voy a seguir dando una vuelta.", "Được, cảm ơn bạn. Mình đi xem tiếp đây."], ["Mmm. No me queda muy claro. Cojo un folleto y me voy.", "Ừm. Mình chưa rõ lắm. Mình lấy tờ brochure rồi đi nhé."]];
const REPLYBYE = [["¡Igualmente! Hablamos por correo.", "Chào bạn nhé! Mình trao đổi qua email."], ["¡Que vaya bien la feria! Hasta pronto.", "Chúc hội chợ suôn sẻ! Hẹn gặp lại."], ["Perfecto, espero tu correo. ¡Hasta luego!", "Tuyệt, mình chờ email của bạn. Chào nhé!"]];

const linesOf = (id, temper) => id === "hola" ? HOLA[temper] : id === "fill" ? FILL[temper] : id === "bye" ? BYES[temper] : id === "bored" ? BORED : id === "replybye" ? REPLYBYE : [[T[id].es, T[id].vi], ...(ALT[id] || [])];
const rnd = (n) => Math.floor(Math.random() * n);
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Chọn cách nói ít gặp nhất trong các phiên gần đây
function step(id, temper, used) {
  const n = linesOf(id, temper).length, k = (v) => `${id === "hola" || id === "fill" || id === "bye" ? temper + ":" : ""}${id}:${v}`;
  const age = (v) => { const i = used.indexOf(k(v)); return i < 0 ? 1e9 : i; };
  const v = mix([...Array(n).keys()]).sort((a, b) => age(b) - age(a))[0];
  used.unshift(k(v));
  return { id, v, key: k(v) };
}
const itemOf = (name) => { const t = name.toLowerCase(); return t.includes("famtrip") ? "famtrip" : t.includes("brochure") ? "brochure" : t.includes("menu") ? "menu" : t.includes("payment") ? "payment" : t.includes("combo") ? "combo" : null; };
const SMALLTALK = ["arrive", "madrid"];
const EXTRA = ["season", "flights", "duration", "combo", "price", "sla", "diff", "payment", "kids", "diet", "visa", "green", "media", "training", "honey", "laos"];
const HARD = ["push", "cancel", "emergency", "over", "exclusive"];

// Mỗi phiên một kịch bản riêng: tính cách quyết định cấu trúc, phần còn lại được trộn
export function makeScript(cfg, persona, recent = []) {
  const { temper, stay } = persona, used = [...recent];
  const small = mix(SMALLTALK).slice(0, { chatty: 2, warm: 2, curious: 1, skeptic: rnd(2), analytic: rnd(2), hurried: 0 }[temper]);
  const items = mix(cfg.table.map(itemOf).filter(Boolean)).slice(0, temper === "hurried" ? rnd(2) : 1);
  const core = { new: ["season", "flights", "duration", "combo", "visa", "training"], backup: ["sla", "diff", "payment", "media", "over"], loyal: ["diff", "laos", "exclusive", "sla"] }[cfg.exp];
  const seg = { fit: ["sic", "honey", "kids"], git: ["groups"], mice: ["events"], lux: ["lux"] }[cfg.seg];
  const hard = mix(HARD).slice(0, { easy: 0, real: 1, hard: 3 }[cfg.diff]);
  const taste = { chatty: ["kids", "honey"], warm: ["diet", "green"], analytic: ["price", "payment", "sla"], skeptic: ["diff", "cancel"], hurried: ["price"], curious: ["laos", "green", "diet"] }[temper];
  let room = Math.max(3, stay - small.length - items.length - 4);
  const must = [seg[0], ...mix(core).slice(0, 2), ...hard];
  const body = [...new Set([...must, ...mix(taste).slice(0, 1), ...mix([...core, ...seg, ...EXTRA])])].filter((x) => !items.includes(x)).slice(0, Math.max(must.length, Math.round(room * 0.75)));
  const talk = mix(body);
  // Câu chuyện của buyer lộ ra sớm hoặc muộn tuỳ người
  talk.splice(temper === "skeptic" || temper === "curious" ? 1 + rnd(3) : 0, 0, "ctx_" + cfg.exp);
  items.forEach((x) => talk.splice(rnd(Math.min(4, talk.length)), 0, x));
  if (temper === "chatty" || temper === "warm") talk.unshift(...small); else small.forEach((x) => talk.splice(1 + rnd(3), 0, x));
  const pauses = Math.max(0, stay - talk.length - 3);
  for (let i = 0; i < Math.min(pauses, 5); i++) { const at = 1 + rnd(talk.length - 1); if (talk[at] !== "fill" && talk[at - 1] !== "fill") talk.splice(at, 0, "fill"); }
  const end = temper === "hurried" && rnd(2) ? ["bye"] : ["close", "bye"];
  return ["hola", ...talk, ...end].map((id) => step(id, temper, used));
}
// Đổi vật phẩm trên bàn giữa phiên: buyer để ý tới món mới ở lượt sau
export function changeTable(s) {
  const seen = s.script.map((x) => x.id), id = s.cfg.table.map(itemOf).find((x) => x && !seen.includes(x));
  if (id) s.script.splice(s.turns, 0, step(id, s.persona.temper, s.script.map((x) => x.key)));
}

const local = (s, src) => s.replace(/\{([^|}]*)\|([^}]*)\}/g, src === "es" ? "$1" : "$2");

export async function reply({ session, userText, signal }) {
  await new Promise((ok, no) => {
    const id = setTimeout(ok, 500 + Math.random() * 1100);
    signal?.addEventListener("abort", () => { clearTimeout(id); no(new DOMException("Aborted", "AbortError")); });
  });
  const { cfg, turns, script, persona: { temper } } = session, low = userText.normalize("NFC").toLowerCase();
  const used = script.map((x) => x.key).reverse();
  // Người dùng giữ buyer lại sau khi hết kịch bản: đi tiếp qua chủ đề chưa bàn
  while (script.length < turns) {
    const seen = script.map((x) => x.id), fresh = mix(EXTRA).filter((x) => !seen.includes(x));
    script.push(step(script.length % 3 === 0 ? "fill" : fresh[0] || mix(EXTRA).find((x) => !seen.slice(-6).includes(x)), temper, used));
  }
  const mine = session.log.filter((m) => m.who === "me").slice(-3);
  const dull = temper !== "chatty" && turns >= 5 && !session.bored && mine.length === 3 && mine.every((m) => m.text.trim().split(/\s+/).length <= 3);
  let st = script[turns - 1];
  if (turns > 1 && BYE.test(low)) st = step("replybye", temper, used);
  else if (dull) { st = step("bored", temper, used); session.bored = true; }
  const { id, v } = st, leaving = ["bye", "bored", "replybye"].includes(id), parts = [];
  if (turns > 1 && !leaving) {
    const ans = low.includes("?") || /bao nhiêu|cuánt|cuant/.test(low) ? ANSWERS.find(([r], i) => r.test(low) && !(session.answered || []).includes(i)) : null;
    const acks = ACK.filter(([r], i) => r.test(low) && !(session.acked || []).includes(i));
    const vague = cfg.diff !== "easy" && /(chất lượng|tốt nhất|uy tín|calidad|mejor servicio)/.test(low) && !/\d/.test(low);
    const quiet = { hurried: 0.15, analytic: 0.4, skeptic: 0.4 }[temper] ?? 0.6;
    if (ans) { (session.answered ||= []).push(ANSWERS.indexOf(ans)); parts.push(ans[1][(session.persona.voice || 0) % ans[1].length]); }
    else if (vague) parts.push([DOUBT.es, DOUBT.vi]);
    else if (acks.length && cfg.pace !== "fast") { const a = acks[rnd(acks.length)]; (session.acked ||= []).push(ACK.indexOf(a)); parts.push([a[1].es, a[1].vi]); }
    else if (id !== "fill" && (cfg.pace === "slow" || Math.random() < quiet)) { const f = FILL[temper], k = session.lastFill === undefined ? rnd(f.length) : (session.lastFill + 1 + rnd(f.length - 1)) % f.length; session.lastFill = k; parts.push(f[k]); }
  }
  if (id !== "fill" || !parts.length) parts.push(linesOf(id, temper)[v]);
  const es = local(parts.map((x) => x[0]).join(" "), cfg.src), vi = parts.map((x) => x[1]).join(" ");
  const raw = (cfg.lang === "vi" ? vi : cfg.lang === "es" ? es : `${es}\n[[VI]]${vi}`) + (leaving ? " [[FIN]]" : "");
  const h = id === "hola" ? HOLA_HINTS : leaving ? T.bye.h : T[id]?.h || [["¿Le cuento cómo lo hacemos con otras agencias de su perfil?", "Em kể cách bên em làm với các đại lý tương tự nhé?"], ["¿Qué es lo más importante para usted en un DMC?", "Với anh/chị, điều gì quan trọng nhất ở một DMC?"]];
  return { raw, topic: id, hints: h.map(([e, x]) => ({ es: e, vi: x })), msgs: session.msgs };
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
    if (m.who === "me" && h && !/^(hola|arrive|madrid|fill|bye|bored|replybye)/.test(session.log[i - 1].topic || "")) rewrites.push({ context: session.log[i - 1].text, original: m.text, vi: h.vi, es: h.es });
  });
  rewrites.sort((a, b) => words(b.original) - words(a.original));
  if (!rewrites.length) rewrites.push({ original: mine[0], ...OPENERS[0] });
  return {
    scores, weaknesses, rewrites: rewrites.slice(0, 3),
    strengths: good.length ? good.map((k) => ({ point: PRAISE[k], quote: quote(k) })) : [{ point: "Bạn đã chủ động mở lời trước, đúng thói quen cần có ở gian hàng.", quote: mine[0].slice(0, 140) }],
    next_focus: LACK[order.at(-1)],
  };
}
