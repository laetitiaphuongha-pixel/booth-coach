// KHO TỪ VỰNG: mỗi từ có đủ 6 thứ tiếng nên luyện được mọi cặp ngôn ngữ
export const LANGS = [
  { k: "es", name: "Tây Ban Nha", tts: "es-ES" }, { k: "fr", name: "Pháp", tts: "fr-FR" }, { k: "it", name: "Ý", tts: "it-IT" },
  { k: "de", name: "Đức", tts: "de-DE" }, { k: "en", name: "Anh", tts: "en-GB" }, { k: "vi", name: "Việt", tts: "vi-VN" }];
export const langOf = (k) => LANGS.find((l) => l.k === k);

// chủ đề: các từ, mỗi từ theo thứ tự es | fr | it | de | en | vi
const LEX = {
  role: ["marca blanca|marque blanche|white label|White Label|white label|nhãn trắng", "socio local|partenaire local|partner locale|lokaler Partner|local partner|đối tác tại chỗ", "clientela|clientèle|clientela|Kundschaft|clientele|tệp khách hàng", "operar|opérer|gestire|durchführen|operate|vận hành", "stand|stand|stand|Stand|stand|gian hàng", "mayorista|tour-opérateur|tour operator|Reiseveranstalter|tour operator|hãng lữ hành"],
  dest: ["destino|destination|destinazione|Reiseziel|destination|điểm đến", "país vecino|pays voisin|paese vicino|Nachbarland|neighbouring country|nước láng giềng", "interlocutor único|interlocuteur unique|referente unico|einziger Ansprechpartner|single point of contact|đầu mối duy nhất", "Camboya|Cambodge|Cambogia|Kambodscha|Cambodia|Campuchia", "sudeste asiático|Asie du Sud-Est|sud-est asiatico|Südostasien|Southeast Asia|Đông Nam Á"],
  quality: ["calidad|qualité|qualità|Qualität|quality|chất lượng", "guía|guide|guida|Reiseleiter|guide|hướng dẫn viên", "formación|formation|formazione|Schulung|training|đào tạo", "ingresos estables|revenus stables|entrate stabili|stabiles Einkommen|stable income|thu nhập ổn định", "autocar|autocar|pullman|Reisebus|coach|xe khách du lịch", "equipo de operaciones|équipe d'opération|team operativo|Operations-Team|operations team|đội vận hành", "confianza|confiance|fiducia|Vertrauen|trust|sự tin cậy"],
  speed: ["cotización|devis|preventivo|Angebot|quote|báo giá", "plazo|délai|scadenza|Frist|deadline|thời hạn", "respuesta|réponse|risposta|Antwort|reply|phản hồi", "rápido|rapide|veloce|schnell|quick|nhanh", "solicitud|demande|richiesta|Anfrage|request|yêu cầu"],
  brand: ["marca|marque|marchio|Marke|brand|thương hiệu", "venta directa|vente directe|vendita diretta|Direktverkauf|direct sales|bán trực tiếp", "respetar|respecter|rispettare|respektieren|respect|tôn trọng", "cliente final|client final|cliente finale|Endkunde|end client|khách cuối"],
  segment: ["grupo|groupe|gruppo|Gruppe|group|đoàn khách", "viajero individual|voyageur individuel|viaggiatore individuale|Einzelreisender|individual traveller|khách lẻ", "cartera|portefeuille|portafoglio|Portfolio|portfolio|danh mục khách", "a medida|sur mesure|su misura|maßgeschneidert|tailor-made|thiết kế riêng", "posicionamiento|positionnement|posizionamento|Positionierung|positioning|định vị", "flexibilidad|souplesse|flessibilità|Flexibilität|flexibility|sự linh hoạt"],
  sic: ["salida garantizada|départ garanti|partenza garantita|garantierte Abfahrt|guaranteed departure|khởi hành đảm bảo", "servicio regular|service regroupé|servizio regolare|Zubucherreise|seat-in-coach|tour ghép khách", "mínimo de participantes|nombre minimum de participants|numero minimo di partecipanti|Mindestteilnehmerzahl|minimum number of participants|số khách tối thiểu", "calendario de salidas|calendrier des départs|calendario delle partenze|Abfahrtskalender|departure calendar|lịch khởi hành", "plaza disponible|place disponible|posto disponibile|freier Platz|available seat|chỗ còn trống"],
  change: ["prueba|essai|prova|Test|trial|lần thử", "segunda opción|deuxième option|seconda opzione|zweite Option|second option|phương án hai", "sustituir|remplacer|sostituire|ersetzen|replace|thay thế", "mejorar|améliorer|migliorare|verbessern|improve|cải thiện", "a largo plazo|à long terme|a lungo termine|langfristig|long-term|lâu dài"],
  start: ["paso a paso|étape par étape|passo dopo passo|Schritt für Schritt|step by step|từng bước", "acompañar|accompagner|affiancare|begleiten|support|đồng hành", "empezar|commencer|iniziare|anfangen|start|bắt đầu", "fácil|facile|facile|einfach|easy|dễ"],
  price: ["precio|prix|prezzo|Preis|price|giá", "tarifa neta|tarif net|tariffa netta|Nettopreis|net rate|giá net", "volumen|volume|volume|Volumen|volume|sản lượng", "servicios incluidos|prestations incluses|servizi inclusi|inklusive Leistungen|included services|dịch vụ bao gồm", "comparar|comparer|confrontare|vergleichen|compare|so sánh", "descuento|remise|sconto|Rabatt|discount|giảm giá", "temporada alta|haute saison|alta stagione|Hochsaison|high season|mùa cao điểm"],
  pay: ["depósito|acompte|acconto|Anzahlung|deposit|đặt cọc", "transferencia|virement|bonifico|Überweisung|bank transfer|chuyển khoản", "factura|facture|fattura|Rechnung|invoice|hoá đơn", "saldo|solde|saldo|Restzahlung|balance|phần còn lại", "condiciones de pago|conditions de paiement|condizioni di pagamento|Zahlungsbedingungen|payment terms|điều kiện thanh toán", "por escrito|par écrit|per iscritto|schriftlich|in writing|bằng văn bản"],
  safe: ["emergencia|urgence|emergenza|Notfall|emergency|khẩn cấp", "seguro|assurance|assicurazione|Versicherung|insurance|bảo hiểm", "cancelación|annulation|cancellazione|Stornierung|cancellation|huỷ tour", "resolver|résoudre|risolvere|lösen|solve|giải quyết"],
  new: ["novedad|nouveauté|novità|Neuheit|novelty|điểm mới", "auténtico|authentique|autentico|authentisch|authentic|đích thực", "curiosidad|curiosité|curiosità|Neugier|curiosity|sự tò mò", "producto|produit|prodotto|Produkt|product|sản phẩm"],
  famtrip: ["viaje de familiarización|éductour|educational|Inforeise|fam trip|chuyến famtrip", "folleto|brochure|brochure|Broschüre|brochure|tờ giới thiệu"],
  next: ["tarjeta de visita|carte de visite|biglietto da visita|Visitenkarte|business card|danh thiếp", "correo electrónico|courrier électronique|posta elettronica|E-Mail|email|thư điện tử", "reunión|réunion|riunione|Besprechung|meeting|cuộc họp", "resumen|résumé|riassunto|Zusammenfassung|summary|bản tóm tắt", "contacto directo|contact direct|contatto diretto|direkter Kontakt|direct contact|liên hệ trực tiếp", "próximo paso|prochaine étape|prossimo passo|nächster Schritt|next step|bước tiếp theo"],
};
const WORDS = Object.entries(LEX).flatMap(([topic, a]) => a.map((s) => ({ topic, t: s.split("|") })));

export const plain = (s) => String(s).toLowerCase().replace(/ß/g, "ss").replace(/đ/g, "d").normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const idOf = (t) => plain(t[0]) + "/" + plain(t[4]);
const make = (t, fair) => ({ id: idOf(t), t, fair, level: 0, right: 0, wrong: 0, added: Date.now() });
// Từ có thể biến đuôi (số nhiều, giống) trong câu
const finder = (term) => new RegExp("(^| )" + plain(term).split(" ").map((w) => w + "(s|es|n|en|e|i|x)?").join(" ") + "( |$)");

// Demo: lấy từ xuất hiện trong hội thoại trước, rồi bổ sung theo chủ đề đã bàn
export function harvest(log, better, fairIndex, have = new Set()) {
  const said = plain(log.map((m) => m.text).join(" . ")), tips = plain(better.join(" . ")), topics = new Set(log.map((m) => m.topic).filter(Boolean));
  const score = (w) => { const f = finder(w.t[fairIndex]); return (f.test(tips) ? 4 : 0) + (f.test(said) ? 3 : 0) + (topics.has(w.topic) ? 2 : 0); };
  return WORDS.filter((w) => !have.has(idOf(w.t))).map((w) => [w, score(w)]).filter(([, s]) => s).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([w]) => w.t);
}
export const starter = () => ["role", "quality", "speed", "brand", "sic", "price", "change", "next"].flatMap((k) => LEX[k].slice(0, k === "role" ? 3 : 1).map((s) => s.split("|")));

// Cộng dồn, bỏ từ trùng. Trả về [kho mới, các từ thật sự mới]
export function merge(bank, terms, fair) {
  const seen = new Set(bank.map((w) => w.id)), fresh = [];
  for (const t of terms) {
    if (!Array.isArray(t) || t.length !== 6 || t.some((x) => typeof x !== "string" || !x.trim() || x.length > 60)) continue;
    const w = make(t.map((x) => x.trim()), fair);
    if (!seen.has(w.id)) { seen.add(w.id); fresh.push(w); }
  }
  return [[...fresh, ...bank], fresh];
}

// ---- Bài tập ----
export const MAX = 4; // đúng 4 lần liên tiếp là thuộc
export function pickSet(bank, from, to, n = 10) {
  const a = LANGS.findIndex((l) => l.k === from), b = LANGS.findIndex((l) => l.k === to);
  return bank.filter((w) => plain(w.t[a]) !== plain(w.t[b])) // hai tiếng viết giống nhau thì không cần luyện
    .map((w) => [w, w.level * 10 - Math.min(w.wrong, 5) + Math.random() * 6 + (Date.now() - (w.last || 0) < 6e5 ? 8 : 0)])
    .sort((x, y) => x[1] - y[1]).slice(0, n).map(([w]) => w.id);
}
const ARTICLE = /^(el|la|los|las|un|una|le|les|l|une|des|du|il|lo|gli|i|uno|der|die|das|den|ein|eine|einen|the|a|an|to) /;
const bare = (s) => plain(s).replace(ARTICLE, "").replace(/ /g, "");
function lev(a, b) { let r = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, r[j] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n; } return r[b.length]; }
// So với mọi phương án máy nghe được; bỏ qua mạo từ, dấu và sai lệch rất nhỏ của máy
export function judge(heard, target) {
  const want = bare(target);
  return heard.some((h) => {
    const got = bare(h); if (!got) return false;
    if (got === want || (" " + plain(h) + " ").includes(" " + plain(target) + " ")) return true;
    return want.length >= 6 && lev(got, want) <= Math.floor(want.length / 7);
  });
}
