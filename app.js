const DESIGN_WIDTH = 390;
const DESIGN_HEIGHT = 7323;
// Google Sheet nhận xác nhận: địa chỉ ứng dụng web (Apps Script) và link mở Sheet
const SHEET_API = "https://script.google.com/macros/s/AKfycbzhOU_v6zogbcD0WSsmqJSUzcRXLpS-6kWtPQcSq4m7Dv5xLHWQK8uVgv9cqEO_buMh/exec";
const SHEET_VIEW = "https://docs.google.com/spreadsheets/d/1q_mNoYIIm8ta4jabQIwSoQPGmqONY6d4CGfwrB6eZ2E/edit";

const cleanName = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 60);
const GUEST = cleanName(new URLSearchParams(window.location.search).get("khach"));

// Chủ thiệp vào bằng link gốc riêng đặt trong vercel.json; mọi đường dẫn khác trang chủ đều là link đó
const OWNER = !/^\/(index\.html)?$/.test(window.location.pathname);

async function sendSheet(data) {
  if (!SHEET_API) return false;
  try {
    const res = await fetch(SHEET_API, { method: "POST", body: JSON.stringify(data) });
    return (await res.json()).ok === true;
  } catch {
    return false;
  }
}

const WEDDING_TARGET = new Date("2027-01-17T10:30:00+07:00");

const GALLERY_PHOTOS = Array.from({ length: 10 }, (_, i) => {
  const num = String(i + 1).padStart(2, "0");
  return `./assets/gallery/gal-${num}.webp`;
});

const PRESET_WISHES = [
  "Chúc hai bạn trăm năm hạnh phúc!",
  "Mãi yêu thương và đồng hành bên nhau nhé!",
  "Chúc mừng ngày trọng đại của Quỳnh Anh & Anh Tuấn!",
  "Sớm có tin vui cho cả nhà nhé!",
  "Gia đình nhỏ luôn ngập tràn tiếng cười!",
];

const INITIAL_BUBBLE_WISHES = [
  { name: "Quỳnh Anh & Anh Tuấn", text: "Cảm ơn bạn đã ghé thăm thiệp của chúng mình!" },
  { name: "Quỳnh Anh & Anh Tuấn", text: "Hẹn gặp bạn ngày 17.01.2027 tại Hải Phòng nhé!" },
];

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2400);
}

// 0. Exact Invella Proportional Canvas Scaling (390px -> up to 450px on desktop, 100vw on mobile)
function updateCanvasScale() {
  const viewport = document.getElementById("canvas-viewport");
  const root = document.getElementById("canvas-root");
  const targetW = Math.min(document.documentElement.clientWidth, 450);
  const scale = targetW / DESIGN_WIDTH;
  viewport.style.width = `${(DESIGN_WIDTH * scale).toFixed(2)}px`;
  viewport.style.height = `${(DESIGN_HEIGHT * scale).toFixed(2)}px`;
  root.style.transform = `scale(${scale.toFixed(4)})`;
}

// Tên khách mời trên link: ?khach=Anh+Minh
function initGuestName() {
  const el = document.getElementById("guest-name");
  if (GUEST) el.textContent = GUEST;
  const fit = () => {
    let size = 20;
    el.style.fontSize = "";
    while (el.offsetWidth > 236 && size > 11) el.style.fontSize = `${(size -= 0.5)}px`;
  };
  fit();
  document.fonts?.ready.then(fit);
}

// 1. Scroll-Reveal Motion (.html-motion data-wait="1" -> data-on="1")
function initMotionObserver() {
  const items = document.querySelectorAll(".html-motion");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute("data-wait", "0");
          entry.target.setAttribute("data-on", "1");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
  );
  items.forEach((el) => io.observe(el));
}

// 2. Falling Petals
let petalsEnabled = true;

function initPetals() {
  const layer = document.getElementById("petal-layer");
  for (let i = 0; i < 18; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    const size = 8 + Math.random() * 7;
    p.style.width = `${size}px`;
    p.style.height = `${size * 1.25}px`;
    p.style.left = `${Math.random() * 100}%`;
    p.style.setProperty("--dur", `${10 + Math.random() * 7}s`);
    p.style.setProperty("--delay", `${-Math.random() * 14}s`);
    p.style.setProperty("--sway", `${(Math.random() * 50 - 25).toFixed(1)}px`);
    layer.appendChild(p);
  }

  const toggleBtn = document.getElementById("petals-toggle-btn");
  toggleBtn.addEventListener("click", () => {
    petalsEnabled = !petalsEnabled;
    layer.classList.toggle("hidden", !petalsEnabled);
    toggleBtn.classList.toggle("is-active", petalsEnabled);
  });
}

// 3. Music & Splash
function initAudioAndSplash() {
  const audio = document.getElementById("bg-audio");
  const musicBtn = document.getElementById("music-btn");
  const iconPlay = document.getElementById("music-icon-play");
  const iconPause = document.getElementById("music-icon-pause");
  const splash = document.getElementById("envelope-splash");

  function syncMusicIcon() {
    const playing = !audio.paused;
    iconPlay.classList.toggle("hidden", playing);
    iconPause.classList.toggle("hidden", !playing);
  }

  function tryPlay() {
    audio.play().then(syncMusicIcon).catch(() => syncMusicIcon());
  }

  musicBtn.addEventListener("click", () => {
    if (audio.paused) {
      tryPlay();
    } else {
      audio.pause();
      syncMusicIcon();
    }
  });

  function closeSplash(playMusic) {
    if (playMusic) tryPlay();
    if (splash.classList.contains("is-closing")) return;
    splash.classList.add("is-closing");
    initMotionObserver(); // chạy sau khi phong bì tan, không thì hiệu ứng ở bìa diễn xong lúc còn bị che
    setTimeout(() => splash.classList.add("hidden"), 500);
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get("open") === "1") {
    splash.classList.add("hidden");
    initMotionObserver();
  } else {
    document.getElementById("wax-seal-btn").addEventListener("click", () => {
      if (splash.classList.contains("is-open")) return;
      splash.classList.add("is-open");
      tryPlay();
      // Chờ ảnh trồi ra hết (2s) và để khách kịp xem rồi mới vào thiệp.
      setTimeout(() => closeSplash(false), 3450);
    });
    document.getElementById("skip-splash-btn").addEventListener("click", () => closeSplash(false));
  }
}

// 4. Auto-Scroll Toggle
function initAutoScroll() {
  const btn = document.getElementById("autoscroll-btn");
  let scrolling = false;
  let rafId = null;

  function step() {
    if (!scrolling) return;
    window.scrollBy(0, 0.8);
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      scrolling = false;
      btn.classList.remove("is-active");
      return;
    }
    rafId = requestAnimationFrame(step);
  }

  btn.addEventListener("click", () => {
    scrolling = !scrolling;
    btn.classList.toggle("is-active", scrolling);
    if (scrolling) {
      rafId = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(rafId);
    }
  });
}

// 5. Live Countdown (SVG trong thiệp + các ô [data-cd] ở intro)
function initCountdown() {
  const dEl = document.getElementById("cd-days");
  const hEl = document.getElementById("cd-hours");
  const mEl = document.getElementById("cd-mins");
  const sEl = document.getElementById("cd-secs");
  const introEls = document.querySelectorAll("[data-cd]");
  const pad = (n) => String(n).padStart(2, "0");

  function tick() {
    const diff = Math.max(0, WEDDING_TARGET.getTime() - Date.now());
    dEl.textContent = pad(Math.floor(diff / 86400000));
    hEl.textContent = pad(Math.floor((diff % 86400000) / 3600000));
    mEl.textContent = pad(Math.floor((diff % 3600000) / 60000));
    sEl.textContent = pad(Math.floor((diff % 60000) / 1000));
    const now = { d: dEl, h: hEl, m: mEl, s: sEl };
    introEls.forEach((el) => { el.textContent = now[el.dataset.cd].textContent; });
  }
  tick();
  setInterval(tick, 1000);
}

// 6. Gallery & Lightbox
let galleryIdx = 0;

function initGallery() {
  const mainImg = document.getElementById("s9-main-img");
  const thumbsWrap = document.getElementById("s9-thumbs");
  const lbDialog = document.getElementById("lightbox-dialog");
  const lbImg = document.getElementById("lb-img");
  const lbCounter = document.getElementById("lb-counter");

  GALLERY_PHOTOS.forEach((src, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "s9-thumb" + (i === 0 ? " active" : "");
    btn.innerHTML = `<img src="${src}" alt="Ảnh ${i + 1}" />`;
    btn.addEventListener("click", () => setSlide(i));
    thumbsWrap.appendChild(btn);
  });

  function setSlide(idx) {
    galleryIdx = (idx + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    mainImg.src = GALLERY_PHOTOS[galleryIdx];
    mainImg.alt = `Ảnh cưới ${galleryIdx + 1}`;
    thumbsWrap.querySelectorAll(".s9-thumb").forEach((t, i) => {
      t.classList.toggle("active", i === galleryIdx);
    });
    lbImg.src = GALLERY_PHOTOS[galleryIdx];
    lbCounter.textContent = `${galleryIdx + 1} / ${GALLERY_PHOTOS.length}`;
  }

  document.getElementById("gal-prev").addEventListener("click", () => setSlide(galleryIdx - 1));
  document.getElementById("gal-next").addEventListener("click", () => setSlide(galleryIdx + 1));
  document.getElementById("gal-expand").addEventListener("click", () => {
    setSlide(galleryIdx);
    lbDialog.showModal();
  });
  document.getElementById("lb-close").addEventListener("click", () => lbDialog.close());
  document.getElementById("lb-prev").addEventListener("click", () => setSlide(galleryIdx - 1));
  document.getElementById("lb-next").addEventListener("click", () => setSlide(galleryIdx + 1));
}

// 7. Inline RSVP
function initRsvp() {
  let attend = "";
  const SEND_LABEL = "➤ GỬI XÁC NHẬN";
  const submitBtn = document.querySelector(".rsvp-submit-btn");
  const toggleBtns = document.querySelectorAll(".rsvp-toggle-btn");
  toggleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleBtns.forEach((b) => {
        b.classList.toggle("is-selected", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      attend = btn.dataset.attend;
      submitBtn.textContent = SEND_LABEL; // đổi ý sau khi gửi thì phải bấm gửi lại
    });
  });

  const nameInput = document.getElementById("inline-rsvp-name");
  if (GUEST) nameInput.value = GUEST;

  document.getElementById("inline-rsvp-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = cleanName(nameInput.value);
    if (!name) {
      showToast("Vui lòng nhập họ và tên của bạn");
      return;
    }
    if (window.hasBadWords?.(name)) {
      showToast("Tên có từ chưa phù hợp, bạn sửa lại giúp nhé");
      return;
    }
    if (!attend) {
      showToast("Bạn chọn giúp có đến được không nhé");
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = "Đang gửi...";
    const ok = await sendSheet({ type: "rsvp", guest: GUEST, name, attend });
    submitBtn.disabled = false;
    submitBtn.textContent = ok ? "✓ ĐÃ GỬI XÁC NHẬN" : SEND_LABEL;
    showToast(ok
      ? (attend === "yes" ? "Cảm ơn bạn, hẹn gặp bạn ngày 17.01!" : "Cảm ơn bạn đã báo cho chúng mình!")
      : "Chưa gửi được, bạn nhắn trực tiếp giúp chúng mình nhé!");
  });
}

// 8. Wishes Bubble & Modal
function initWishes() {
  const bubble = document.getElementById("wish-bubble");
  const dialog = document.getElementById("wishes-dialog");
  const chipsWrap = document.getElementById("wish-chips");
  const wishInput = document.getElementById("wish-text-input");

  function getWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem("invella_wishes") || "[]");
      return [...saved, ...INITIAL_BUBBLE_WISHES];
    } catch {
      return INITIAL_BUBBLE_WISHES;
    }
  }

  let bubbleIdx = 0;
  function cycleBubble() {
    const list = getWishes();
    const item = list[bubbleIdx % list.length];
    bubble.classList.add("is-fading");
    setTimeout(() => {
      bubble.textContent = `${item.name}: ${item.text}`;
      bubble.classList.remove("is-fading");
    }, 300);
    bubbleIdx++;
  }
  cycleBubble();
  setInterval(cycleBubble, 4200);

  PRESET_WISHES.forEach((text) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "wish-chip";
    chip.textContent = text;
    chip.addEventListener("click", () => {
      wishInput.value = text;
      wishError.textContent = "";
    });
    chipsWrap.appendChild(chip);
  });

  document.getElementById("open-wishes-modal-btn").addEventListener("click", () => dialog.showModal());

  const wishError = document.getElementById("wish-error");
  document.getElementById("wishes-form").addEventListener("input", () => { wishError.textContent = ""; });
  document.getElementById("wishes-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("wish-author-input").value.trim();
    const text = wishInput.value.trim();
    if (!name || !text) return;
    if (window.hasBadWords?.(`${name}\n${text}`)) {
      wishError.textContent = "Lời chúc có từ chưa vui hoặc chưa phù hợp, bạn viết lại giúp chúng mình nhé.";
      wishInput.focus();
      return;
    }
    const saved = JSON.parse(localStorage.getItem("invella_wishes") || "[]");
    saved.unshift({ name, text });
    localStorage.setItem("invella_wishes", JSON.stringify(saved));
    dialog.close();
    e.target.reset();
    bubbleIdx = 0;
    cycleBubble();
    sendSheet({ type: "wish", name, text }).then((ok) =>
      showToast(ok ? "Đã gửi lời chúc của bạn!" : "Lời chúc chưa gửi được tới cô dâu chú rể"));
  });

  const heartCountEl = document.getElementById("heart-count");
  let count = Number(localStorage.getItem("invella_hearts") || 128);
  heartCountEl.textContent = count;
  document.getElementById("heart-react-btn").addEventListener("click", () => {
    count++;
    heartCountEl.textContent = count;
    localStorage.setItem("invella_hearts", String(count));
    showToast("Cảm ơn bạn đã thả tim ❤️");
  });
}

// 9. Gift QR & Share Modals
function initGiftAndShare() {
  const giftDlg = document.getElementById("gift-dialog");
  document.getElementById("gift-envelope-btn").addEventListener("click", () => giftDlg.showModal());
  document.getElementById("bar-gift-btn").addEventListener("click", () => giftDlg.showModal());

  document.getElementById("copy-stk-btn").addEventListener("click", () => {
    navigator.clipboard?.writeText("").catch(() => {});
    showToast("Đã sao chép STK: ");
  });

  document.getElementById("download-qr-btn").addEventListener("click", async () => {
    const src = document.getElementById("vietqr-img").src;
    try {
      const res = await fetch(src);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "VietQR-MungCuoi.png";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      window.open(src, "_blank", "noopener,noreferrer");
    }
  });

  // Mở trên máy thì link vẫn trỏ về trang thật; không mang theo tên khách đang xem
  const shareBase = window.location.protocol === "https:"
    ? `${window.location.origin}/`
    : "https://thiepcuoi-drab.vercel.app/";
  const shareDlg = document.getElementById("share-dialog");
  const guestInput = document.getElementById("share-guest");
  // Khách chỉ chia sẻ link chung; ô nhập tên và danh sách khách chỉ hiện với chủ thiệp
  document.querySelectorAll(".owner-only").forEach((el) => el.classList.toggle("hidden", !OWNER));
  const viewLink = document.getElementById("owner-sheet");
  if (SHEET_VIEW) viewLink.href = SHEET_VIEW;
  else viewLink.classList.add("hidden");
  const guest = () => (OWNER ? cleanName(guestInput.value) : "");
  const shareUrl = () => (guest() ? `${shareBase}?${new URLSearchParams({ khach: guest() })}` : shareBase);

  function renderShare() {
    const qrImg = document.getElementById("share-qr-img");
    document.getElementById("share-desc").textContent = guest()
      ? `Thiệp sẽ ghi: Trân trọng kính mời ${guest()}`
      : OWNER
        ? "Nhập tên để thiệp ghi đúng tên khách, hoặc bỏ trống để gửi chung."
        : "Quét mã QR hoặc sao chép liên kết để chia sẻ thiệp";
    // Tạo mã QR ngay trên máy khách, không gửi tên khách cho dịch vụ ngoài
    qrImg.classList.toggle("hidden", !window.qrcode);
    if (!window.qrcode) return;
    const qr = window.qrcode(0, "M");
    qr.addData(shareUrl());
    qr.make();
    qrImg.src = qr.createDataURL(6, 12);
  }

  document.getElementById("share-open-btn").addEventListener("click", () => {
    guestInput.value = "";
    renderShare();
    shareDlg.showModal();
    if (!window.qrcode) {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
      s.onload = renderShare;
      document.head.appendChild(s);
    }
  });
  guestInput.addEventListener("input", renderShare);

  document.getElementById("copy-url-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      if (guest()) sendSheet({ type: "invite", guest: guest() });
      shareDlg.close();
      showToast(guest() ? `Đã sao chép link mời ${guest()}` : "Đã sao chép liên kết thiệp!");
    } catch {
      window.prompt("Trình duyệt chặn sao chép. Bạn chép ở đây:", shareUrl());
    }
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => document.getElementById(btn.dataset.close).close());
  });
  document.querySelectorAll("dialog").forEach((dlg) => {
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateCanvasScale();
  window.addEventListener("resize", updateCanvasScale);
  initGuestName();
  initPetals();
  initAudioAndSplash();
  initAutoScroll();
  initCountdown();
  initGallery();
  initRsvp();
  initWishes();
  initGiftAndShare();
});
