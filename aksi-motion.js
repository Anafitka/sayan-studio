/* AKSI Interactive Physics: 3D Device Tilt, Apple Scroll Scrub, Live Calculator & Before/After */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Language Switcher (EN default, ?lang=ru for Bishkek/CIS)
  const langBtns = document.querySelectorAll("[data-lang-btn]");
  const i18nEls = document.querySelectorAll("[data-ru]");
  i18nEls.forEach((el) => { el.dataset.en = el.textContent; });

  function renderStatementWords() {
    const stmt = document.getElementById("statement-text");
    if (!stmt) return;
    const text = stmt.textContent.trim();
    stmt.innerHTML = text
      .split(/\s+/)
      .map((w) => `<span class="statement-word">${w}</span>`)
      .join(" ");
    setupStatementScrub();
  }

  function applyLang(lang) {
    document.documentElement.lang = lang === "ru" ? "ru" : "en";
    langBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.langBtn === lang)));
    i18nEls.forEach((el) => {
      el.textContent = lang === "ru" ? el.dataset.ru : el.dataset.en;
    });
    renderStatementWords();
    const url = new URL(window.location.href);
    if (lang === "ru") url.searchParams.set("lang", "ru");
    else url.searchParams.delete("lang");
    window.history.replaceState({}, "", url.toString());
  }

  langBtns.forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.langBtn)));

  // 2. Apple Keynote Scroll-Scrubbed Word Illumination
  let stmtTrigger = null;
  function setupStatementScrub() {
    const words = [...document.querySelectorAll(".statement-word")];
    if (!words.length) return;
    if (reduced || !window.gsap || !window.ScrollTrigger) {
      words.forEach((w) => w.classList.add("is-lit"));
      return;
    }
    if (stmtTrigger) stmtTrigger.kill();
    stmtTrigger = window.ScrollTrigger.create({
      trigger: "#statement-band",
      start: "top 75%",
      end: "bottom 42%",
      scrub: true,
      onUpdate: (self) => {
        const litCount = Math.ceil(self.progress * words.length);
        words.forEach((w, idx) => w.classList.toggle("is-lit", idx < litCount));
      },
    });
  }

  // 3. Playable 3D Perspective-Tilting Device Showcase
  const device = document.getElementById("device-frame");
  const glare = document.getElementById("device-glare");
  const demoTabs = document.querySelectorAll("[data-demo-btn]");
  const demoPanes = document.querySelectorAll("[data-demo-pane]");
  const demoUrlLabel = document.getElementById("demo-url-label");
  const demoUrls = {
    saas: "aksi.design/preview/cloud-saas",
    clinic: "aksi.design/preview/bishkek-clinic",
    auto: "aksi.design/preview/pro-detailing-kg",
  };

  demoTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.demoBtn;
      demoTabs.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      demoPanes.forEach((p) => { p.hidden = p.dataset.demoPane !== id; });
      if (demoUrlLabel && demoUrls[id]) demoUrlLabel.textContent = demoUrls[id];
      if (device && !reduced) {
        device.style.transform = "rotateX(4.5deg) rotateY(-5.5deg) scale(0.992)";
        window.setTimeout(() => {
          device.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
        }, 210);
      }
    });
  });

  if (device && !reduced) {
    device.addEventListener("pointermove", (e) => {
      const rect = device.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 9;
      const ry = (px - 0.5) * 11;
      device.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      if (glare) {
        glare.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        glare.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      }
    });
    device.addEventListener("pointerleave", () => {
      device.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }

  // Live Auto Detailing Interactive Calculator inside Showcase #3
  const calcPills = document.querySelectorAll("[data-calc-price]");
  const calcTotal = document.getElementById("calc-total");
  calcPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      calcPills.forEach((p) => p.setAttribute("aria-pressed", String(p === pill)));
      if (calcTotal) calcTotal.textContent = pill.dataset.calcPrice;
    });
  });

  // 4. Tabs (RustForge Case)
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

  // 5. Bento Optical Spotlight
  if (!reduced) {
    document.querySelectorAll(".bento-tile").forEach((tile) => {
      tile.addEventListener("pointermove", (e) => {
        const rect = tile.getBoundingClientRect();
        tile.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        tile.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  // 6. Interactive Draggable Before -> After Curtain
  const compareStage = document.getElementById("compare-stage");
  const compareRange = document.getElementById("compare-range");
  const compareHandle = document.getElementById("compare-handle");

  function setSplit(pct) {
    const clamped = Math.max(8, Math.min(92, pct));
    if (compareStage) compareStage.style.setProperty("--split", `${clamped}%`);
    if (compareRange) compareRange.value = String(Math.round(clamped));
  }

  if (compareStage && compareHandle) {
    let dragging = false;
    const updateFromClientX = (clientX) => {
      const rect = compareStage.getBoundingClientRect();
      setSplit(((clientX - rect.left) / rect.width) * 100);
    };
    compareStage.addEventListener("pointerdown", (e) => {
      dragging = true;
      compareStage.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    compareStage.addEventListener("pointermove", (e) => { if (dragging) updateFromClientX(e.clientX); });
    window.addEventListener("pointerup", () => { dragging = false; });
    window.addEventListener("pointercancel", () => { dragging = false; });
    if (compareRange) compareRange.addEventListener("input", (e) => setSplit(Number(e.target.value)));
    setSplit(46);
  }

  // 7. GSAP + ScrollTrigger Entrance Choreography
  if (window.gsap && window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

  if (new URLSearchParams(window.location.search).get("lang") === "ru") applyLang("ru");
  else renderStatementWords();

  if (!reduced && window.gsap) {
    window.gsap.from(".hero-cine__inner > *", {
      y: 28,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });

    if (window.ScrollTrigger) {
      document.querySelectorAll(".device-frame, .compare-shell, .bento-tile, .pricing-table, .rails-sheet").forEach((el) => {
        window.gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.72,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });
    }
  }
})();
