// Lọc từ thô tục trong lời chúc và tên khách. So theo TỪ và CÓ DẤU, vì tiếng Việt chỉ khác dấu là khác nghĩa
// (các, lớn, đủ, buổi, đeo là từ bình thường). Thêm từ mới: ghi vào WORDS (một từ) hoặc PHRASES (cụm từ).
(function (root) {
  const WORDS = "địt đụ đéo lồn cặc buồi đĩ cứt chịch nứng dâm đcm đcmm đkm đmm đm vcl vkl vcc vl cmm clgt cđmm loz lìn cẹc djt đjt dkm dcm dcmm dmm clmm fuck fucking fucker shit bitch dick pussy asshole motherfucker".split(" ");
  const PHRASES = ["đù má", "đù mẹ", "đậu má", "mẹ mày", "má mày", "bố mày", "con mẹ nó", "mẹ kiếp", "đồ chó", "thằng chó", "chó má", "chó đẻ", "óc chó", "súc vật", "đồ ngu", "ngu vãi", "ngu như", "thằng ngu", "con ngu", "khốn nạn", "khốn kiếp", "mất dạy", "vô học", "đồ điên", "chết mẹ", "chết đi", "cút đi", "con điếm", "đồ điếm", "bú cu", "dit me", "dit con me", "du ma may", "du me may", "con me may", "vai lon", "oc cho"];

  const words = (s) => String(s || "").normalize("NFC").toLowerCase()
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/0/g, "o").replace(/1/g, "i").replace(/[@4]/g, "a").replace(/\$/g, "s")
    // "đ.ị.t", "đ ị t": nối các chữ cái đứng lẻ liền nhau thành một từ
    .replace(/(?<![\p{L}])\p{L}(?:[\s._\-*,]+\p{L}(?![\p{L}]))+/gu, (m) => m.replace(/[^\p{L}]/gu, ""))
    .split(/[^\p{L}]+/u).filter(Boolean)
    .map((w) => w.replace(/(\p{L})\1+/gu, "$1")); // "địttt" -> "địt"

  const squeeze = (s) => s.split(" ").map((w) => w.replace(/(\p{L})\1+/gu, "$1")).join(" ");
  const badWords = new Set(WORDS.map((w) => squeeze(w.normalize("NFC"))));
  const badPhrases = PHRASES.map((p) => ` ${squeeze(p.normalize("NFC"))} `);

  function hasBadWords(text) {
    const list = words(text);
    const line = ` ${list.join(" ")} `;
    return list.some((w) => badWords.has(w)) || badPhrases.some((p) => line.includes(p));
  }

  root.hasBadWords = hasBadWords;
  if (typeof module !== "undefined") module.exports = { hasBadWords };
})(typeof window !== "undefined" ? window : globalThis);
