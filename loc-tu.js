// Lọc từ thô tục, đả kích, trù ẻo trong lời chúc và tên khách. So theo TỪ và CÓ DẤU, vì tiếng Việt chỉ khác dấu là khác nghĩa
// (các, lớn, đủ, buổi, đeo là từ bình thường). Thêm từ mới: ghi vào WORDS (một từ) hoặc PHRASES (cụm từ).
(function (root) {
  const WORDS = "địt đụ đéo lồn cặc buồi đĩ cứt chịch nứng dâm đcm đcmm đkm đmm đm vcl vkl vcc vl cmm clgt cđmm loz lìn cẹc djt đjt dkm dcm dcmm dmm clmm fuck fucking fucker shit bitch dick pussy asshole motherfucker stupid idiot ngu đần dốt hãm cút xàm khốn đểu xấu lùn hói vẩu".split(" ");
  const PHRASES = ["đù má", "đù mẹ", "đậu má", "mẹ mày", "má mày", "bố mày", "con mẹ nó", "mẹ kiếp", "đồ chó", "thằng chó", "chó má", "chó đẻ", "óc chó", "súc vật", "đồ ngu", "ngu vãi", "ngu như", "thằng ngu", "con ngu", "khốn nạn", "khốn kiếp", "mất dạy", "vô học", "đồ điên", "chết mẹ", "chết đi", "cút đi", "con điếm", "đồ điếm", "bú cu", "dit me", "dit con me", "du ma may", "du me may", "con me may", "vai lon", "oc cho",
    // đả kích, xúc phạm
    "ngu ngoc", "do ngu", "não phẳng", "óc lợn", "đồ lợn", "con lợn", "mặt lợn", "chó chết", "đồ khỉ", "thằng điên", "con điên", "đồ khùng", "đồ hâm", "dở hơi", "đồ tâm thần", "bệnh hoạn", "biến thái", "bê đê", "pê đê", "rác rưởi", "đồ rác", "thối tha", "bẩn thỉu", "ghê tởm", "kinh tởm", "vô liêm sỉ", "trơ trẽn", "đê tiện", "hèn hạ", "đồ hèn", "bần tiện", "lừa đảo", "đào mỏ", "ăn bám", "lăng loàn", "lẳng lơ", "trắc nết", "mất nết", "thất đức", "vô ơn", "bất hiếu", "con phò", "gái gọi", "nhảm nhí", "biến đi", "không ra gì", "chẳng ra gì", "không xứng", "chẳng xứng", "không hợp nhau", "không bền", "chẳng bền",
    // chê ngoại hình
    "xau xi", "xau qua", "xau vay", "xau the", "xau nhu", "xau vai", "qua xau", "béo như", "béo quá", "béo ú", "béo phì", "béo ị", "mập như", "mập quá", "mập ú", "gầy như", "gầy quá", "gầy đét", "gầy nhom", "ốm nhách", "đen như", "đen thui", "đen nhẻm", "đen xì", "già khú", "già chát", "già như", "già quá", "già khọm", "mặt ngựa", "mặt khỉ", "mặt mụn", "mặt rỗ", "mặt mốc", "răng hô", "răng vổ", "như khỉ", "như ma", "như quỷ", "như heo", "như lợn", "khỉ đột", "cóc ghẻ", "đũa lệch", "hoa nhài cắm", "thị nở", "chí phèo", "bà chằn", "ma chê", "quỷ hờn", "kém sắc", "nhìn gớm", "trông gớm", "nhìn ghê", "trông ghê", "gớm ghiếc",
    // trù ẻo
    "chết tiệt", "chết sớm", "chết yểu", "trời đánh", "quả báo", "nguyền rủa", "tuyệt tự", "sớm toang", "sắp toang"];
  // Chuyện không vui: chặn cả khi có "không", "đừng" đứng trước (chủ thiệp chốt 23/12)
  const NEGATIVE = ["chia tay", "ly hôn", "li hôn", "ly dị", "li dị", "ly hon", "li hon", "ly di", "bỏ nhau", "bỏ vợ", "bỏ chồng", "cãi nhau", "đánh nhau", "đánh vợ", "đánh chồng", "ngoại tình", "cắm sừng", "phản bội", "lừa dối", "giả tạo", "giả dối", "đau khổ", "khổ sở", "bất hạnh", "tan vỡ", "đổ vỡ", "thất bại", "xui xẻo", "đen đủi", "hối hận", "vô sinh", "nghèo đói", "nghèo khổ", "xấu xí", "xấu quá", "xấu như", "ghét hai"];

  const words = (s) => String(s || "").normalize("NFC").toLowerCase()
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/0/g, "o").replace(/1/g, "i").replace(/[@4]/g, "a").replace(/\$/g, "s")
    // "đ.ị.t", "đ ị t": nối các chữ cái đứng lẻ liền nhau thành một từ
    .replace(/(^|[^\p{L}])(\p{L}(?:[\s._\-*,]+\p{L}(?![\p{L}]))+)/gu, (m, truoc, chu) => truoc + chu.replace(/[^\p{L}]/gu, "")) // không dùng lookbehind: iOS dưới 16.4 báo lỗi, cả bộ lọc ngừng chạy
    .split(/[^\p{L}]+/u).filter(Boolean)
    .map((w) => w.replace(/(\p{L})\1+/gu, "$1")); // "địttt" -> "địt"

  const squeeze = (s) => s.split(" ").map((w) => w.replace(/(\p{L})\1+/gu, "$1")).join(" ");
  const badWords = new Set(WORDS.map((w) => squeeze(w.normalize("NFC"))));
  const badPhrases = [...PHRASES, ...NEGATIVE].map((p) => ` ${squeeze(p.normalize("NFC"))} `);

  function hasBadWords(text) {
    const list = words(text);
    const line = ` ${list.join(" ")} `.replace(/ chết đi (được|sống lại) /g, " "); // "yêu chết đi được"
    return list.some((w) => badWords.has(w)) || badPhrases.some((p) => line.includes(p));
  }

  root.hasBadWords = hasBadWords;
  if (typeof module !== "undefined") module.exports = { hasBadWords };
})(typeof window !== "undefined" ? window : globalThis);
