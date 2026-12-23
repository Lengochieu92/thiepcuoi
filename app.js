const DESIGN_WIDTH = 390;
const DESIGN_HEIGHT = 7323;
const WEDDING_TARGET = new Date("2027-01-18T09:00:00+07:00");

const GALLERY_PHOTOS = Array.from({ length: 10 }, (_, i) => {
  const num = String(i + 1).padStart(2, "0");
  return `./assets/gallery/gal-${num}.webp`;
});

const PRESET_WISHES = [
  "Chúc hai bạn trăm năm hạnh phúc!",
  "Mãi yêu thương và đồng hành bên nhau nhé!",
  "Chúc mừng ngày trọng đại của Minh Quân & Thu Hà!",
  "Sớm có tin vui cho cả nhà nhé!",
  "Gia đình nhỏ luôn ngập tràn tiếng cười!",
];

const INITIAL_BUBBLE_WISHES = [
  { name: "Minh Anh", text: "Chúc Minh Quân & Thu Hà trăm năm hạnh phúc!" },
  { name: "Hoàng Nam", text: "Mãi bên nhau và thật hạnh phúc nhé hai bạn!" },
  { name: "Lan Phương", text: "Đẹp đôi quá! Chúc ngày cưới thật trọn vẹn!" },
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
  const targetW = Math.min(window.innerWidth, 450);
  const scale = targetW / DESIGN_WIDTH;
  viewport.style.width = `${(DESIGN_WIDTH * scale).toFixed(2)}px`;
  viewport.style.height = `${(DESIGN_HEIGHT * scale).toFixed(2)}px`;
  root.style.transform = `scale(${scale.toFixed(4)})`;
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
    splash.classList.add("is-closing");
    setTimeout(() => splash.classList.add("hidden"), 650);
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get("open") === "1") {
    splash.classList.add("hidden");
  } else {
    document.getElementById("wax-seal-btn").addEventListener("click", () => closeSplash(true));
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

// 5. Live Countdown (updates SVG <text> nodes)
function initCountdown() {
  const dEl = document.getElementById("cd-days");
  const hEl = document.getElementById("cd-hours");
  const mEl = document.getElementById("cd-mins");
  const sEl = document.getElementById("cd-secs");
  const pad = (n) => String(n).padStart(2, "0");

  function tick() {
    const diff = Math.max(0, WEDDING_TARGET.getTime() - Date.now());
    dEl.textContent = pad(Math.floor(diff / 86400000));
    hEl.textContent = pad(Math.floor((diff % 86400000) / 3600000));
    mEl.textContent = pad(Math.floor((diff % 3600000) / 60000));
    sEl.textContent = pad(Math.floor((diff % 60000) / 1000));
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
  let attend = "yes";
  const toggleBtns = document.querySelectorAll(".rsvp-toggle-btn");
  toggleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleBtns.forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      attend = btn.dataset.attend;
    });
  });

  document.getElementById("inline-rsvp-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("inline-rsvp-name").value.trim();
    if (!name) {
      showToast("Vui lòng nhập họ và tên của bạn");
      return;
    }
    localStorage.setItem("invella_rsvp", JSON.stringify({ name, attend, at: new Date().toISOString() }));
    document.getElementById("inline-rsvp-name").value = "";
    showToast("Cảm ơn bạn đã xác nhận tham dự!");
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
    });
    chipsWrap.appendChild(chip);
  });

  document.getElementById("open-wishes-modal-btn").addEventListener("click", () => dialog.showModal());

  document.getElementById("wishes-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("wish-author-input").value.trim();
    const text = wishInput.value.trim();
    if (!name || !text) return;
    const saved = JSON.parse(localStorage.getItem("invella_wishes") || "[]");
    saved.unshift({ name, text });
    localStorage.setItem("invella_wishes", JSON.stringify(saved));
    dialog.close();
    e.target.reset();
    bubbleIdx = 0;
    cycleBubble();
    showToast("Đã gửi lời chúc của bạn!");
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
    navigator.clipboard?.writeText("1026888888").catch(() => {});
    showToast("Đã sao chép STK: 1026888888");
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

  const shareDlg = document.getElementById("share-dialog");
  document.getElementById("share-open-btn").addEventListener("click", () => {
    const url = encodeURIComponent(window.location.href);
    document.getElementById("share-qr-img").src =
      `https://api.qrserver.com/v1/create-qr-code/?size=280x280&ecc=H&data=${url}`;
    shareDlg.showModal();
  });

  document.getElementById("copy-url-btn").addEventListener("click", () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    showToast("Đã sao chép liên kết thiệp!");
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
  initMotionObserver();
  initPetals();
  initAudioAndSplash();
  initAutoScroll();
  initCountdown();
  initGallery();
  initRsvp();
  initWishes();
  initGiftAndShare();
});
