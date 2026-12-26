const htmlEl = document.documentElement;
const themeBtn = document.getElementById("theme-toggle");

function setTheme(theme) {
  htmlEl.setAttribute("data-theme", theme);
  themeBtn.textContent = theme === "dark" ? "Motyw: Ciemny" : "Motyw: Jasny";
  localStorage.setItem("burgerMamaTheme", theme);
}

const savedTheme = localStorage.getItem("burgerMamaTheme");
if (savedTheme === "light" || savedTheme === "dark") {
  setTheme(savedTheme);
}

themeBtn.addEventListener("click", () => {
  const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
  setTheme(next);
});

function probeImage(src, onOk, onFail) {
  const tester = new Image();
  tester.onload = () => onOk(src);
  tester.onerror = () => onFail(src);
  tester.src = `${src}?v=${Date.now()}`;
}

function probeFirstAvailable(candidates, onOk, onNone) {
  let i = 0;
  function next() {
    if (i >= candidates.length) {
      onNone();
      return;
    }
    const candidate = candidates[i++];
    probeImage(candidate, onOk, next);
  }
  next();
}

const availability = new Map();

// Auto-wykrywanie logo
const logoBox = document.getElementById("logo-box");
const logoImg = document.getElementById("logo-img");
const logoPlaceholder = document.getElementById("logo-placeholder");
const logoSrc = logoBox?.dataset.logoSrc || "assets/logo1.png";

probeImage(
  logoSrc,
  (validSrc) => {
    logoImg.src = validSrc;
    logoImg.classList.remove("is-hidden");
    logoPlaceholder.classList.add("is-hidden");
  },
  () => {
    logoImg.classList.add("is-hidden");
    logoPlaceholder.classList.remove("is-hidden");
  },
);

// Auto-wykrywanie baneru (fallback zostaje gdy brak pliku)
const promoBanner = document.getElementById("promo-banner");
const bannerImg = document.getElementById("banner-img");
const bannerFallback = document.getElementById("banner-fallback");

probeFirstAvailable(
  ["assets/banner.png", "assets/banner.jpg", "assets/banner.webp"],
  (validSrc) => {
    bannerImg.src = validSrc;
    bannerImg.classList.remove("is-hidden");
    bannerFallback.classList.add("is-hidden");
    promoBanner.classList.add("has-banner");
  },
  () => {
    bannerImg.classList.add("is-hidden");
    bannerFallback.classList.remove("is-hidden");
    promoBanner.classList.remove("has-banner");
  },
);

// Karuzela plansz menu
const slides = [
  { src: "assets/menu3.jpg", badge: "Menu 3", title: "Menu 3 — Burgery" },
  { src: "assets/menu1.jpg", badge: "Menu 1", title: "Menu 1 — Kapsalony" },
  { src: "assets/menu2.jpg", badge: "Menu 2", title: "Menu 2 — Napoje" },
  { src: "assets/menu4.jpg", badge: "Menu 4", title: "Menu 4 — Specjały" },
];

let index = 0;
const badgeEl = document.getElementById("slide-badge");
const statusEl = document.getElementById("slide-status");
const imgEl = document.getElementById("slide-img");
const fallbackEl = document.getElementById("slide-fallback");
const titleEl = document.getElementById("slide-title");
const descEl = document.getElementById("slide-desc");
const dotsEl = document.getElementById("slide-dots");

function buildDots() {
  dotsEl.innerHTML = "";
  slides.forEach((slide, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot" + (i === index ? " is-active" : "");
    dot.setAttribute("aria-label", `Plansza ${i + 1}`);
    dot.addEventListener("click", () => {
      index = i;
      renderSlide();
    });
    dotsEl.appendChild(dot);
  });
}

function renderSlide() {
  const slide = slides[index];
  badgeEl.textContent = slide.badge;
  titleEl.textContent = slide.title;
  descEl.textContent = "Podgląd planszy";
  statusEl.textContent = `${index + 1} / ${slides.length}`;
  buildDots();

  if (availability.get(slide.src) === true) {
    imgEl.src = slide.src;
    imgEl.alt = slide.title;
    imgEl.classList.remove("is-hidden");
    fallbackEl.classList.add("is-hidden");
    return;
  }

  imgEl.classList.add("is-hidden");
  fallbackEl.classList.remove("is-hidden");

  probeImage(
    slide.src,
    (validSrc) => {
      availability.set(slide.src, true);
      if (slides[index].src !== slide.src) return;
      imgEl.src = validSrc;
      imgEl.alt = slide.title;
      imgEl.classList.remove("is-hidden");
      fallbackEl.classList.add("is-hidden");
    },
    () => {
      availability.set(slide.src, false);
    },
  );
}

document.getElementById("prev-slide").addEventListener("click", () => {
  index = (index - 1 + slides.length) % slides.length;
  renderSlide();
});

document.getElementById("next-slide").addEventListener("click", () => {
  index = (index + 1) % slides.length;
  renderSlide();
});

renderSlide();

// Zakładki oferty
const tabButtons = document.querySelectorAll(".tab");
const panels = {
  burgery: document.getElementById("tab-burgery"),
  zestawy: document.getElementById("tab-zestawy"),
  inne: document.getElementById("tab-inne"),
};

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;
    tabButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    Object.entries(panels).forEach(([key, panel]) => {
      panel.classList.toggle("is-hidden", key !== target);
    });
  });
});

// Kategorie zdjęć — po 5 miejsc obok siebie
const categories = {
  burgery: "Burgery",
  kapsalony: "Kapsalony",
  pity: "Pity",
  napoje: "Napoje",
  dodatki: "Dodatki",
};

const galleryRow = document.getElementById("gallery-row");
const catButtons = document.querySelectorAll(".cat-btn");

function renderCategory(catKey) {
  const label = categories[catKey] || "Burgery";
  const folder = `assets/gallery/${catKey}`;

  catButtons.forEach((btn) => {
    const active = btn.dataset.cat === catKey;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  galleryRow.innerHTML = "";

  for (let i = 1; i <= 5; i += 1) {
    const src = `${folder}/${i}.jpg`;
    const slot = document.createElement("div");
    slot.className = "photo-slot";
    slot.innerHTML = `<strong>${label} ${i}</strong><span>Miejsce na zdjęcie</span>`;
    galleryRow.appendChild(slot);

    if (availability.get(src) === true) {
      slot.classList.add("has-img");
      slot.innerHTML = `<img src="${src}" alt="${label} ${i}" />`;
      continue;
    }

    probeImage(
      src,
      (validSrc) => {
        availability.set(src, true);
        slot.classList.add("has-img");
        slot.innerHTML = `<img src="${validSrc}" alt="${label} ${i}" />`;
      },
      () => {
        availability.set(src, false);
      },
    );
  }
}

catButtons.forEach((btn) => {
  btn.addEventListener("click", () => renderCategory(btn.dataset.cat));
});

renderCategory("burgery");
