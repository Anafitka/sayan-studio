/* AKSI Studio Interactions: Dynamic Nav Contrast, Apple Scroll-Scrub Manifesto, Live Auto Calculator, RustForge Tabs, EN/RU */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Adaptive Navbar Contrast (transparent on 3D chrome hero, crisp light over gallery white, dark over footer)
  const nav = document.getElementById("site-nav");
  const hero = document.getElementById("hero-stage");
  const footer = document.getElementById("contact");

  function updateNavTheme() {
    if (!nav || !hero) return;
    const heroRect = hero.getBoundingClientRect();
    const footerRect = footer ? footer.getBoundingClientRect() : null;
    if (footerRect && footerRect.top <= 64) {
      nav.classList.remove("is-light");
      nav.classList.add("is-dark-solid");
    } else if (heroRect.bottom <= 64) {
      nav.classList.remove("is-dark-solid");
      nav.classList.add("is-light");
    } else if (window.scrollY > 24) {
      nav.classList.remove("is-light");
      nav.classList.add("is-dark-solid");
    } else {
      nav.classList.remove("is-light", "is-dark-solid");
    }
  }
  window.addEventListener("scroll", updateNavTheme, { passive: true });
  window.addEventListener("resize", updateNavTheme, { passive: true });

  // 2. Language Switcher (EN default, ?lang=ru for Bishkek)
  const langBtns = document.querySelectorAll("[data-lang-btn]");
  const i18nEls = document.querySelectorAll("[data-ru]");
  i18nEls.forEach((el) => { el.dataset.en = el.textContent; });

  function renderManifestoWords() {
    const el = document.getElementById("manifesto-text");
    if (!el) return;
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="m-word">${w}</span>`).join(" ");
    setupManifestoScroll();
  }

  function applyLang(lang) {
    const isRu = lang === "ru";
    document.documentElement.lang = isRu ? "ru" : "en";
    langBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.langBtn === (isRu ? "ru" : "en"))));
    i18nEls.forEach((el) => {
      el.textContent = isRu ? el.dataset.ru : el.dataset.en;
    });
    renderManifestoWords();
    updateCalc();

    const url = new URL(window.location.href);
    if (isRu) url.searchParams.set("lang", "ru");
    else url.searchParams.delete("lang");
    window.history.replaceState({}, "", url.toString());
  }

  langBtns.forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.langBtn)));

  // 3. Apple Keynote Scroll-Scrubbed Word Illumination (Zero dependencies, buttery 60fps)
  let manifestoWords = [];
  function setupManifestoScroll() {
    manifestoWords = [...document.querySelectorAll(".m-word")];
    if (reduced) {
      manifestoWords.forEach((w) => w.classList.add("is-lit"));
      return;
    }
    updateManifestoLit();
  }

  function updateManifestoLit() {
    const band = document.getElementById("manifesto-band");
    if (!band || !manifestoWords.length || reduced) return;
    const rect = band.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const start = vh * 0.82;
    const end = vh * 0.16;
    const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end + rect.height * 0.35)));
    const lit = Math.ceil(progress * manifestoWords.length);
    for (let i = 0; i < manifestoWords.length; i++) {
      manifestoWords[i].classList.toggle("is-lit", i < lit);
    }
  }
  window.addEventListener("scroll", updateManifestoLit, { passive: true });

  // 4. Live Automotive Detailing Matrix Calculator (Car Class x Service)
  const PRICES = {
    sedan: { wash: 5500, polish: 9000, ppf: 22000 },
    suv: { wash: 7000, polish: 11500, ppf: 26000 },
    jeep: { wash: 8500, polish: 14000, ppf: 32000 },
  };
  const TIMES = {
    wash: { ru: "Готово за 5 часов", en: "Ready in 5 hours" },
    polish: { ru: "Готово за 1 день", en: "Ready in 1 day" },
    ppf: { ru: "Готово за 2 дня", en: "Ready in 2 days" },
  };
  let selectedClass = "sedan";
  let selectedSvc = "wash";

  const classBtns = document.querySelectorAll("[data-car-class]");
  const svcBtns = document.querySelectorAll("[data-car-svc]");
  const priceOut = document.getElementById("calc-price");
  const timeOut = document.getElementById("calc-time");

  function updateCalc() {
    const som = PRICES[selectedClass][selectedSvc];
    const formatted = String(som).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
    const isRu = document.documentElement.lang === "ru";
    if (priceOut) priceOut.textContent = `${formatted} ${isRu ? "сом" : "KGS"}`;
    if (timeOut) timeOut.textContent = isRu ? TIMES[selectedSvc].ru : TIMES[selectedSvc].en;
  }

  classBtns.forEach((b) => {
    b.addEventListener("click", () => {
      selectedClass = b.dataset.carClass;
      classBtns.forEach((btn) => btn.setAttribute("aria-pressed", String(btn === b)));
      updateCalc();
    });
  });

  svcBtns.forEach((b) => {
    b.addEventListener("click", () => {
      selectedSvc = b.dataset.carSvc;
      svcBtns.forEach((btn) => btn.setAttribute("aria-pressed", String(btn === b)));
      updateCalc();
    });
  });

  // 5. RustForge Proof Tabs
  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const tabs = group.querySelectorAll('[role="tab"]');
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => {
          const active = t === tab;
          t.setAttribute("aria-selected", String(active));
          t.tabIndex = active ? 0 : -1;
          const panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !active;
        });
      });
    });
  });

  if (new URLSearchParams(window.location.search).get("lang") === "ru") {
    applyLang("ru");
  } else {
    renderManifestoWords();
    updateCalc();
  }
  updateNavTheme();
})();
