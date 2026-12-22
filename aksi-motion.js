/* AKSI Studio Motion v7: GSAP 3.15 ScrollTrigger Choreography, Rolling Odometer, Magnetic Buttons & Giant AKSI Wave */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  const hasST = hasGsap && typeof window.ScrollTrigger !== "undefined";
  if (hasST) window.gsap.registerPlugin(window.ScrollTrigger);

  // 1. Adaptive Navbar Contrast + Kinetic Scroll Progress Hairline
  const nav = document.getElementById("site-nav");
  const hero = document.getElementById("hero-stage");
  const footer = document.getElementById("contact");
  const progressBar = document.getElementById("scroll-progress");

  function updateScrollChrome() {
    const docH = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const ratio = Math.max(0, Math.min(1, window.scrollY / docH));
    if (progressBar) progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;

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
  window.addEventListener("scroll", updateScrollChrome, { passive: true });
  window.addEventListener("resize", updateScrollChrome, { passive: true });

  // 2. Language Switcher (EN default, ?lang=ru for Bishkek + dynamic WhatsApp hrefs)
  const langBtns = document.querySelectorAll("[data-lang-btn]");
  const i18nEls = document.querySelectorAll("[data-ru]");
  const i18nHrefs = document.querySelectorAll("[data-href-ru]");
  i18nEls.forEach((el) => { el.dataset.en = el.textContent; });
  i18nHrefs.forEach((el) => { el.dataset.hrefEn = el.getAttribute("href") || ""; });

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
    i18nHrefs.forEach((el) => {
      if (isRu) {
        el.setAttribute("href", el.dataset.hrefRu);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      } else {
        el.setAttribute("href", el.dataset.hrefEn);
        el.removeAttribute("target");
        el.removeAttribute("rel");
      }
    });
    renderManifestoWords();
    updateCalc(false);

    const url = new URL(window.location.href);
    if (isRu) url.searchParams.set("lang", "ru");
    else url.searchParams.delete("lang");
    window.history.replaceState({}, "", url.toString());
    if (hasST) window.ScrollTrigger.refresh();
  }

  langBtns.forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.langBtn)));

  // 3. Apple Keynote Scroll-Scrubbed Word Illumination + Lift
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
    const start = vh * 0.86;
    const end = vh * 0.14;
    const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end + rect.height * 0.32)));
    const lit = Math.ceil(progress * manifestoWords.length);
    for (let i = 0; i < manifestoWords.length; i++) {
      manifestoWords[i].classList.toggle("is-lit", i < lit);
    }
  }
  window.addEventListener("scroll", updateManifestoLit, { passive: true });

  // 4. Live Automotive Detailing Matrix Calculator with Smooth Rolling Odometer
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
  let displayedSom = 5500;
  let rollRaf = 0;

  const classBtns = document.querySelectorAll("[data-car-class]");
  const svcBtns = document.querySelectorAll("[data-car-svc]");
  const priceOut = document.getElementById("calc-price");
  const timeOut = document.getElementById("calc-time");

  function formatSom(val) {
    const isRu = document.documentElement.lang === "ru";
    const num = Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
    return `${num} ${isRu ? "сом" : "KGS"}`;
  }

  function updateCalc(animate = true) {
    const target = PRICES[selectedClass][selectedSvc];
    const isRu = document.documentElement.lang === "ru";
    if (timeOut) {
      timeOut.textContent = isRu ? TIMES[selectedSvc].ru : TIMES[selectedSvc].en;
      if (animate && hasGsap && !reduced) {
        window.gsap.fromTo(timeOut, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
      }
    }
    if (!priceOut) return;

    if (!animate || reduced || displayedSom === target) {
      displayedSom = target;
      priceOut.textContent = formatSom(target);
      return;
    }

    cancelAnimationFrame(rollRaf);
    const from = displayedSom;
    const startTs = performance.now();
    const dur = 380;

    if (hasGsap) {
      window.gsap.fromTo(priceOut, { scale: 1.045 }, { scale: 1, duration: 0.36, ease: "power3.out", clearProps: "transform" });
    }

    function step(now) {
      const p = Math.min(1, (now - startTs) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      displayedSom = from + (target - from) * eased;
      priceOut.textContent = formatSom(displayedSom);
      if (p < 1) rollRaf = requestAnimationFrame(step);
      else displayedSom = target;
    }
    rollRaf = requestAnimationFrame(step);
  }

  classBtns.forEach((b) => {
    b.addEventListener("click", () => {
      selectedClass = b.dataset.carClass;
      classBtns.forEach((btn) => btn.setAttribute("aria-pressed", String(btn === b)));
      updateCalc(true);
    });
  });

  svcBtns.forEach((b) => {
    b.addEventListener("click", () => {
      selectedSvc = b.dataset.carSvc;
      svcBtns.forEach((btn) => btn.setAttribute("aria-pressed", String(btn === b)));
      updateCalc(true);
    });
  });

  // 5. RustForge Proof Tabs with Staggered Row Entrance
  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const tabs = group.querySelectorAll('[role="tab"]');
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => {
          const active = t === tab;
          t.setAttribute("aria-selected", String(active));
          t.tabIndex = active ? 0 : -1;
          const panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) {
            panel.hidden = !active;
            if (active && hasGsap && !reduced) {
              const rows = panel.querySelectorAll("tr");
              window.gsap.fromTo(
                rows,
                { y: 12, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.38, stagger: 0.05, ease: "power3.out", clearProps: "transform,opacity" }
              );
            }
          }
        });
      });
    });
  });

  // 6. Monochrome Titanium Sheen on Detailing Card + Magnetic Buttons (Desktop pointer)
  if (!reduced) {
    const autoCard = document.querySelector(".work-auto");
    if (autoCard) {
      autoCard.addEventListener("pointermove", (e) => {
        const r = autoCard.getBoundingClientRect();
        autoCard.style.setProperty("--mx", `${e.clientX - r.left}px`);
        autoCard.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    }

    if (hasGsap && window.matchMedia("(pointer: fine)").matches) {
      document.querySelectorAll(".btn").forEach((btn) => {
        btn.addEventListener("pointermove", (e) => {
          const r = btn.getBoundingClientRect();
          const dx = ((e.clientX - r.left) / r.width - 0.5) * 14;
          const dy = ((e.clientY - r.top) / r.height - 0.5) * 10;
          window.gsap.to(btn, { x: dx, y: dy, duration: 0.25, ease: "power2.out" });
        });
        btn.addEventListener("pointerleave", () => {
          window.gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, 0.45)", clearProps: "transform" });
        });
      });
    }
  }

  // 7. GSAP Cinema Intro + ScrollTrigger Choreography + Monumental AKSI Wave
  function setupGsapChoreography() {
    if (!hasGsap || reduced) return;

    // Opening hero cinema timeline
    const tl = window.gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.from("#site-nav .site-nav__inner > *", {
      y: -18,
      opacity: 0,
      duration: 0.72,
      stagger: 0.08,
      clearProps: "transform,opacity",
    }, 0.08)
      .from("#hero-title", {
        y: 44,
        opacity: 0,
        duration: 0.95,
        clearProps: "transform,opacity",
      }, 0.16)
      .from(".chrome-hero__lead, .chrome-hero__actions > *, .hero.desk .lead, .hero__actions > *", {
        y: 22,
        opacity: 0,
        duration: 0.62,
        stagger: 0.08,
        clearProps: "transform,opacity",
      }, 0.24);

    if (!hasST) return;

    // Section headers smooth rise
    document.querySelectorAll(".section-head").forEach((el) => {
      window.gsap.from(el.children, {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Interactive works + subpage workflow cards smooth architectural scale + elevation entrance
    document.querySelectorAll(".work-auto, .work-card, .workflow-list li, .rails-sheet").forEach((card, idx) => {
      window.gsap.from(card, {
        y: 48,
        scale: 0.965,
        opacity: 0,
        duration: 0.86,
        delay: (idx % 3) * 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: card, start: "top 91%", once: true },
      });
    });

    // Subpage pricing table rows cascade
    const subRows = document.querySelectorAll(".pricing-table tbody tr");
    if (subRows.length) {
      window.gsap.from(subRows, {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: ".pricing-table", start: "top 90%", once: true },
      });
    }

    // Pricing rows staggered crisp cascade
    const priceRows = document.querySelectorAll(".price-row");
    if (priceRows.length) {
      window.gsap.from(priceRows, {
        y: 32,
        opacity: 0,
        duration: 0.78,
        stagger: 0.14,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: ".price-list", start: "top 88%", once: true },
      });
    }

    // Settlement bar + footer top
    document.querySelectorAll(".settlement-bar, .footer-top > *").forEach((el) => {
      window.gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });

    // Monumental edge-to-edge AKSI letters staggered scroll-scrub wave!
    const giantChars = document.querySelectorAll(".giant-char");
    if (giantChars.length) {
      window.gsap.from(giantChars, {
        yPercent: 105,
        duration: 1.0,
        stagger: 0.08,
        ease: "power4.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".footer-giant",
          start: "top 96%",
          end: "bottom 96%",
          scrub: 0.7,
        },
      });
    }
  }

  if (new URLSearchParams(window.location.search).get("lang") === "ru") {
    applyLang("ru");
  } else {
    renderManifestoWords();
    updateCalc(false);
  }
  updateScrollChrome();
  setupGsapChoreography();
})();
