// Địa chỉ nhận xác nhận, dùng chung với thiệp Báo Hỷ; "party" để Sheet ghi vào tab riêng
const SHEET_API = "https://script.google.com/macros/s/AKfycbzhOU_v6zogbcD0WSsmqJSUzcRXLpS-6kWtPQcSq4m7Dv5xLHWQK8uVgv9cqEO_buMh/exec";
const PARTY = "thanh-hon";
const NGAY_CUOI = new Date("2027-01-09T11:30:00+07:00");
const TREN_MAY = location.protocol !== "https:"; // xem thử trên máy: không ghi vào Sheet thật
const CHU_THIEP = location.pathname.startsWith("/12082002"); // link riêng đặt trong vercel.json
const $ = (id) => document.getElementById(id);
const tham = new URLSearchParams(location.search);
const gon = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 60);
const KHACH = gon(tham.get("khach"));

function toast(t) {
  const el = $("toast");
  el.textContent = t;
  el.classList.add("len");
  clearTimeout(el.hen);
  el.hen = setTimeout(() => el.classList.remove("len"), 2800);
}

async function guiSheet(data) {
  if (TREN_MAY) return true;
  try {
    const res = await fetch(SHEET_API, { method: "POST", body: JSON.stringify({ ...data, party: PARTY }) });
    return (await res.json()).ok === true;
  } catch {
    return false;
  }
}

// Nhạc
const nhac = $("nhac");
const doiNhac = () => $("nut-nhac").setAttribute("aria-pressed", String(!nhac.paused));
nhac.addEventListener("play", doiNhac);
nhac.addEventListener("pause", doiNhac);
$("nut-nhac").addEventListener("click", () => (nhac.paused ? nhac.play().catch(() => {}) : nhac.pause()));

// Hiện dần khi cuộn tới, chỉ bắt đầu sau khi phong bì tan
function hienDan() {
  const io = new IntersectionObserver((ds) => ds.forEach((d) => {
    if (d.isIntersecting) { d.target.classList.add("roi"); io.unobserve(d.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".hien").forEach((el) => io.observe(el));
  roiHoa();
  document.body.classList.add("vao");
  tuVao = matchMedia("(prefers-reduced-motion: reduce)").matches ? performance.now() - 9999 : performance.now();
  henVe();
  setTimeout(chayBong, 9000);
}

// Đoạn nào ra khỏi màn thì cho bướm, dải lụa, ảnh chuyển nghỉ, đỡ nóng máy
{
  const io = new IntersectionObserver((ds) => ds.forEach((d) => d.target.classList.toggle("nghi", !d.isIntersecting)), { rootMargin: "10% 0px" });
  document.querySelectorAll("#thiep > section").forEach((s) => io.observe(s));
}
// iOS dưới 15.4 chưa có <dialog>: mở, đóng bằng thuộc tính open
document.querySelectorAll("dialog").forEach((h) => {
  if (h.showModal) return;
  h.classList.add("gia");
  h.showModal = () => h.setAttribute("open", "");
  h.close = () => h.removeAttribute("open");
});

// Sợi tơ hồng: mỗi nét thành bóng, sợi, ánh lụa; vẽ dần theo vị trí cuộn
const TO = [...document.querySelectorAll(".to")].map((svg) => {
  [...svg.querySelectorAll("path")].forEach((p) => {
    p.setAttribute("pathLength", "1");
    const bong = p.cloneNode(), anh = p.cloneNode();
    bong.setAttribute("class", "bong-to");
    anh.setAttribute("class", "anh-to");
    p.before(bong);
    p.after(anh);
  });
  const net = [...svg.querySelectorAll("path")];
  net.forEach((p) => { p.style.strokeDasharray = "1 1.02"; });
  return { svg, net, bia: svg.classList.contains("to-bia"), da: -1 };
});
let choVe = false, tuVao = 0;
function ve() {
  choVe = false;
  const cao = innerHeight;
  TO.forEach((t) => {
    const k = t.svg.getBoundingClientRect();
    if (k.bottom < -cao || k.top > cao * 2) return;
    // tơ ở bìa tự chạy sau khi viết xong tên, các đoạn sau đi theo tay cuộn
    const d = t.bia ? (tuVao ? Math.min(1, Math.max(0, (performance.now() - tuVao - 2300) / 3800)) : 0) : Math.min(1, Math.max(0, (cao * .82 - k.top) / Math.max(k.height, cao * .2)));
    if (d <= t.da) return;
    t.da = d;
    // data-ve="đầu cuối": nét sau chỉ chạy khi nét trước tới nơi, để tơ liền một sợi từ trên xuống
    t.net.forEach((p) => {
      const [dau, cuoi] = (p.dataset.ve || "0 1").split(" ").map(Number), v = Math.min(1, Math.max(0, (d - dau) / (cuoi - dau)));
      p.style.strokeDashoffset = String(1 - v);
      p.style.visibility = v ? "" : "hidden";
    });
  });
  if (tuVao && performance.now() - tuVao < 6500) henVe();
}
function henVe() { if (!choVe) { choVe = true; requestAnimationFrame(ve); } }
addEventListener("scroll", henVe, { passive: true });
addEventListener("resize", henVe);
ve();

// Cánh hoa rơi: năm cánh, cỡ và nhịp ngẫu nhiên
function roiHoa() {
  const r = (a, b) => a + Math.random() * (b - a);
  $("hoa-roi").innerHTML = Array.from({ length: 5 }, (_, i) => {
    const t = r(11, 19);
    return `<span style="left:${(i * 20 + r(0, 16)).toFixed(1)}%;animation-duration:${t.toFixed(1)}s;animation-delay:-${r(0, t).toFixed(1)}s;opacity:${r(.6, .95).toFixed(2)}">`
      + `<b style="animation-duration:${r(2.6, 4.8).toFixed(1)}s"><i style="width:${r(.6, 1.15).toFixed(2)}rem;animation-duration:${r(4, 8).toFixed(1)}s"></i></b></span>`;
  }).join("");
}

const phongBi = $("phong-bi");
function vaoThiep() {
  if (phongBi.classList.contains("is-closing")) return;
  phongBi.classList.add("is-closing");
  document.body.classList.remove("khoa");
  hienDan();
  setTimeout(() => phongBi.remove(), 500);
}
if (tham.has("open")) {
  phongBi.remove();
  hienDan();
} else {
  document.body.classList.add("khoa");
  $("mo").addEventListener("click", () => {
    if (phongBi.classList.contains("is-open")) return;
    phongBi.classList.add("is-open");
    nhac.play().catch(() => {});
    setTimeout(vaoThiep, 3450); // chờ ảnh trồi ra hết và khách kịp xem, như thiệp Báo Hỷ
  });
  $("bo-qua").addEventListener("click", vaoThiep);
}

if (KHACH) {
  $("khach").textContent = KHACH;
  $("khach").classList.toggle("dai", KHACH.length > 26);
  $("ten").value = KHACH;
}

// Lịch cả tháng 1/2027; mùng 1 rơi vào thứ sáu nên chừa bốn ô đầu
$("lich").innerHTML = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((t) => `<small>${t}</small>`).join("")
  + "<span></span>".repeat(4)
  + Array.from({ length: 31 }, (_, i) => i + 1).map((n) => n === 9
    ? '<b><svg viewBox="0 0 60 54"><path d="M30 50C12 36 4 26 5 15 7 3 23 2 30 14 37 2 53 3 55 15c1 11-7 21-25 35" /></svg>9</b>'
    : `<span>${n}</span>`).join("");

// Album
const ANH = Array.from({ length: 10 }, (_, i) => `/assets/gallery/gal-${String(i + 1).padStart(2, "0")}.webp`);
let so = 0;
ANH.forEach((src, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-label", `Xem ảnh ${i + 1}`);
  b.innerHTML = `<img src="${src}" alt="" loading="lazy" />`;
  b.addEventListener("click", () => xem(i));
  $("album-nho").append(b);
});
function xem(i) {
  so = (i + ANH.length) % ANH.length;
  $("album-anh").src = ANH[so];
  $("album-anh").alt = `Ảnh cưới ${so + 1} trên ${ANH.length}`;
  const hang = $("album-nho");
  [...hang.children].forEach((b, k) => b.setAttribute("aria-current", String(k === so)));
  const b = hang.children[so];
  hang.scrollTo({ left: b.offsetLeft - hang.offsetLeft - (hang.clientWidth - b.clientWidth) / 2, behavior: "smooth" });
}
xem(0);
$("album-truoc").addEventListener("click", () => xem(so - 1));
$("album-sau").addEventListener("click", () => xem(so + 1));
const to = document.querySelector(".album-to");
let x0 = null;
to.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
to.addEventListener("touchend", (e) => {
  const d = e.changedTouches[0].clientX - x0;
  if (Math.abs(d) > 40) xem(so + (d < 0 ? 1 : -1));
});

// Đếm ngược
function dem() {
  const s = Math.max(0, Math.floor((NGAY_CUOI - Date.now()) / 1000));
  const v = [s / 86400, (s % 86400) / 3600, (s % 3600) / 60, s % 60];
  document.querySelectorAll(".dem-so b").forEach((b, i) => { b.textContent = String(Math.floor(v[i % 4])).padStart(2, "0"); });
}
dem();
setInterval(dem, 1000);

// Hồi âm
let den = "";
const nutDen = document.querySelectorAll("[data-den]");
const bao = $("bao");
nutDen.forEach((b) => b.addEventListener("click", () => {
  den = b.dataset.den;
  nutDen.forEach((k) => k.setAttribute("aria-pressed", String(k === b)));
  $("them").hidden = den === "no";
  bao.textContent = "";
  $("gui").textContent = "Gửi xác nhận";
}));
$("hoi-am").addEventListener("input", () => { bao.textContent = ""; $("gui").textContent = "Gửi xác nhận"; });
$("hoi-am").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = gon($("ten").value);
  const note = $("nhan").value.trim();
  if (!name) { bao.textContent = "Bạn cho chúng mình xin tên nhé."; $("ten").focus(); return; }
  if (!den) { bao.textContent = "Bạn chọn giúp có đến được không nhé."; return; }
  if (window.hasBadWords?.(`${name}\n${note}`)) {
    bao.textContent = "Có từ chưa vui hoặc chưa phù hợp, bạn viết lại giúp chúng mình nhé.";
    return;
  }
  const gui = $("gui");
  gui.disabled = true;
  gui.textContent = "Đang gửi...";
  const ok = await guiSheet({
    type: "rsvp", guest: KHACH, name, attend: den, note,
    count: den === "yes" ? Number($("so-nguoi").value) : 0, side: $("ben").value,
  });
  gui.disabled = false;
  gui.textContent = ok ? "✓ Đã gửi xác nhận" : "Gửi xác nhận";
  if (!ok) bao.textContent = "Chưa gửi được, bạn nhắn trực tiếp giúp chúng mình nhé!";
  else toast(TREN_MAY ? "Bản xem thử: chưa ghi vào Sheet" : den === "yes" ? "Cảm ơn bạn, hẹn gặp bạn ngày 09.01!" : "Cảm ơn bạn đã báo cho chúng mình!");
});

// Lời chúc: lời nhắn của cô dâu chú rể, cộng lời chúc khách vừa gửi trên máy này
const LOI = [
  ["Anh Tuấn & Quỳnh Anh", "Cảm ơn bạn đã ghé thăm thiệp của chúng mình!"],
  ["Anh Tuấn & Quỳnh Anh", "Hẹn gặp bạn 11:30 thứ Bảy, 09.01.2027 tại Hà Nội nhé!"],
];
const KHO = "le-thanh-hon-loi-chuc";
try { LOI.unshift(...JSON.parse(localStorage.getItem(KHO) || "[]")); } catch { /* trình duyệt chặn lưu thì bỏ qua */ }
const bongChuc = $("bong-chuc");
let luot = 0;
function thaBong() {
  const [ten, loi] = LOI[luot++ % LOI.length];
  const p = document.createElement("p"), b = document.createElement("b");
  b.textContent = `${ten}: `;
  p.append(b, loi);
  p.addEventListener("animationend", () => p.remove());
  bongChuc.append(p);
}
let henBong;
// Mỗi lời hiện một lượt rồi thôi, để không che ảnh suốt lúc xem
function chayBong() { clearInterval(henBong); bongChuc.textContent = ""; luot = 0; thaBong(); henBong = setInterval(() => { if (luot >= LOI.length) clearInterval(henBong); else thaBong(); }, 6500); }
// Đang điền form thì không để bong bóng che
new IntersectionObserver(([d]) => bongChuc.classList.toggle("an-di", d.isIntersecting)).observe($("hoi-am"));

const hopChuc = $("hop-chuc");
["Chúc hai bạn trăm năm hạnh phúc!", "Mãi yêu thương và đồng hành bên nhau nhé!", "Gia đình nhỏ luôn ngập tràn tiếng cười!"].forEach((t) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = t;
  b.addEventListener("click", () => { $("chuc-loi").value = t; $("chuc-bao").textContent = ""; });
  $("chuc-goi-y").append(b);
});
if (KHACH) $("chuc-ten").value = KHACH;
$("mo-chuc").addEventListener("click", () => hopChuc.showModal());
$("chuc-dong").addEventListener("click", () => hopChuc.close());
$("form-chuc").addEventListener("input", () => { $("chuc-bao").textContent = ""; });
$("form-chuc").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = gon($("chuc-ten").value), text = $("chuc-loi").value.trim();
  if (!name || !text) { $("chuc-bao").textContent = name ? "Bạn viết giúp chúng mình một lời chúc nhé." : "Bạn cho chúng mình xin tên nhé."; return; }
  if (window.hasBadWords?.(`${name}\n${text}`)) { $("chuc-bao").textContent = "Có từ chưa vui hoặc chưa phù hợp, bạn viết lại giúp chúng mình nhé."; return; }
  $("chuc-gui").disabled = true;
  const ok = await guiSheet({ type: "wish", name, text });
  $("chuc-gui").disabled = false;
  if (!ok) { $("chuc-bao").textContent = "Chưa gửi được, bạn thử lại sau ít phút nhé."; return; }
  LOI.unshift([name, text]);
  try { localStorage.setItem(KHO, JSON.stringify(LOI.slice(0, -2).slice(0, 5))); } catch { /* như trên */ }
  $("chuc-loi").value = "";
  hopChuc.close();
  chayBong();
  toast(TREN_MAY ? "Bản xem thử: chưa ghi vào Sheet" : "Đã gửi lời chúc của bạn!");
});

// Chia sẻ thiệp: khách nào cũng gửi được link chung; chỉ chủ thiệp nhập tên để thiệp ghi đúng khách
{
  const hop = $("hop-link");
  const goc = `${TREN_MAY ? "https://thiepcuoi-drab.vercel.app" : location.origin}/le-thanh-hon`;
  const ten = () => (CHU_THIEP ? gon($("ten-khach").value) : "");
  const link = () => (ten() ? `${goc}?${new URLSearchParams({ khach: ten() })}` : goc);
  document.querySelector(".chu-thiep").hidden = !CHU_THIEP;
  const ve = () => {
    $("link-xem").textContent = ten() ? `Thiệp sẽ ghi: Trân trọng kính mời ${ten()}`
      : CHU_THIEP ? "Nhập tên để thiệp ghi đúng tên khách, hoặc bỏ trống để gửi chung."
        : "Quét mã QR hoặc sao chép liên kết để chia sẻ thiệp.";
    // Mã QR tạo ngay trên máy, không gửi tên khách cho dịch vụ ngoài
    $("qr").hidden = !window.qrcode;
    if (!window.qrcode) return;
    const qr = window.qrcode(0, "M");
    qr.addData(link());
    qr.make();
    $("qr").src = qr.createDataURL(6, 12);
  };
  $("chia-se").addEventListener("click", () => {
    $("ten-khach").value = "";
    ve();
    hop.showModal();
    if (window.qrcode || $("ma-qr")) return;
    const s = document.createElement("script");
    s.id = "ma-qr";
    s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
    s.onload = ve;
    s.onerror = () => s.remove();
    document.head.append(s);
  });
  $("ten-khach").addEventListener("input", ve);
  $("dong").addEventListener("click", () => hop.close());
  $("chep").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(link());
    } catch {
      window.prompt("Trình duyệt chặn sao chép. Bạn chép ở đây:", link());
      return;
    }
    if (ten()) guiSheet({ type: "invite", guest: ten() });
    hop.close();
    toast(ten() ? `Đã sao chép link mời ${ten()}` : "Đã sao chép liên kết thiệp!");
  });
}
