/* AKSI Spatial 3D Isometric Prism + Interactive Before/After Curtain + GSAP Motion */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Language Switcher (EN default, ?lang=ru for Bishkek/CIS)
  const langBtns = document.querySelectorAll("[data-lang-btn]");
  const i18nEls = document.querySelectorAll("[data-ru]");
  i18nEls.forEach((el) => {
    el.dataset.en = el.textContent;
  });

  function applyLang(lang) {
    document.documentElement.lang = lang === "ru" ? "ru" : "en";
    langBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.langBtn === lang)));
    i18nEls.forEach((el) => {
      el.textContent = lang === "ru" ? el.dataset.ru : el.dataset.en;
    });
    const url = new URL(window.location.href);
    if (lang === "ru") url.searchParams.set("lang", "ru");
    else url.searchParams.delete("lang");
    window.history.replaceState({}, "", url.toString());
  }

  langBtns.forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.langBtn)));
  if (new URLSearchParams(window.location.search).get("lang") === "ru") applyLang("ru");

  // 2. Tabs (RustForge Before/After + Template Preview)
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

  // 3. Bento Optical Spotlight (tracks cursor like Meta/Apple hardware surfaces)
  if (!reduced) {
    document.querySelectorAll(".bento-tile").forEach((tile) => {
      tile.addEventListener("pointermove", (e) => {
        const rect = tile.getBoundingClientRect();
        tile.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        tile.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  // 4. Interactive Draggable Before -> After Curtain (Mouse + Touch + Slider)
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
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setSplit(pct);
    };
    compareHandle.addEventListener("pointerdown", (e) => {
      dragging = true;
      compareHandle.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    compareStage.addEventListener("pointermove", (e) => {
      if (dragging) updateFromClientX(e.clientX);
    });
    window.addEventListener("pointerup", () => { dragging = false; });
    if (compareRange) {
      compareRange.addEventListener("input", (e) => setSplit(Number(e.target.value)));
    }
    setSplit(46);
  }

  // 5. Spatial 3D Multi-Layer Optical Stack Canvas (Pointer-reactive Meta/Hairline Prism)
  const canvas = document.getElementById("hairline-stage");
  const readout = document.getElementById("stage-readout");
  const layerBtns = document.querySelectorAll("[data-layer-select]");
  const layerLabels = [
    "04 Semantic HTML + SSR Speed",
    "03 JSON-LD + /llms.txt AI Graph",
    "02 Token Typography + Optical Glass",
    "01 First-Fold Spatial Hierarchy",
  ];

  let activeLayer = 3;
  layerBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLayer = Number(btn.dataset.layerSelect);
      layerBtns.forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.layerSelect) === activeLayer)));
      if (readout) readout.textContent = layerLabels[activeLayer] || layerLabels[3];
    });
  });

  if (canvas) {
    const ctx = canvas.getContext("2d");
    let tx = 0, ty = 0, cx = 0, cy = 0, t = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });
    canvas.addEventListener("pointerleave", () => { tx = 0; ty = 0; });

    function drawIsoPlate(ox, oy, w, h, z, isFocused, index) {
      const lift = isFocused ? 14 : 0;
      const yBase = oy - z * 34 - lift;
      const dx = cx * (10 + z * 5);
      const dy = cy * (6 + z * 3);

      const x0 = ox + dx;
      const y0 = yBase + dy;

      const pts = [
        [x0, y0 - h * 0.5],
        [x0 + w * 0.5, y0],
        [x0, y0 + h * 0.5],
        [x0 - w * 0.5, y0],
      ];

      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();

      ctx.fillStyle = isFocused
        ? "rgba(0, 130, 251, 0.22)"
        : "rgba(255, 255, 255, 0.035)";
      ctx.fill();

      ctx.lineWidth = isFocused ? 1.6 : 1;
      ctx.strokeStyle = isFocused
        ? "rgba(51, 157, 255, 0.95)"
        : "rgba(255, 255, 255, 0.18)";
      ctx.stroke();

      // Internal precision grid lines on each layer
      ctx.save();
      ctx.strokeStyle = isFocused ? "rgba(51, 157, 255, 0.35)" : "rgba(255, 255, 255, 0.06)";
      ctx.lineWidth = 0.8;
      for (let step = 1; step <= 3; step++) {
        const f = step / 4;
        ctx.beginPath();
        ctx.moveTo(pts[0][0] + (pts[1][0] - pts[0][0]) * f, pts[0][1] + (pts[1][1] - pts[0][1]) * f);
        ctx.lineTo(pts[3][0] + (pts[2][0] - pts[3][0]) * f, pts[3][1] + (pts[2][1] - pts[3][1]) * f);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pts[0][0] + (pts[3][0] - pts[0][0]) * f, pts[0][1] + (pts[3][1] - pts[0][1]) * f);
        ctx.lineTo(pts[1][0] + (pts[2][0] - pts[1][0]) * f, pts[1][1] + (pts[2][1] - pts[1][1]) * f);
        ctx.stroke();
      }
      ctx.restore();

      // Layer label dot + code
      ctx.fillStyle = isFocused ? "#339dff" : "rgba(255, 255, 255, 0.45)";
      ctx.font = '500 11px "Geist Mono", monospace';
      ctx.fillText(`0${4 - index}`, pts[1][0] + 10, pts[1][1] + 4);
    }

    function render() {
      const rect = canvas.getBoundingClientRect();
      const cw = rect.width;
      const ch = rect.height;
      ctx.clearRect(0, 0, cw, ch);

      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      t += reduced ? 0 : 0.014;

      const ox = cw * 0.48;
      const oy = ch * 0.68;
      const w = Math.min(cw * 0.56, 260);
      const h = w * 0.52;

      // Vertical precision optical spine
      ctx.strokeStyle = "rgba(0, 130, 251, 0.25)";
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(ox + cx * 10, oy + 20);
      ctx.lineTo(ox + cx * 28, oy - 145);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < 4; i++) {
        const breathe = reduced ? 0 : Math.sin(t + i * 0.65) * 2.5;
        drawIsoPlate(ox, oy + breathe, w, h, i, i === activeLayer, i);
      }

      if (!reduced) requestAnimationFrame(render);
    }
    render();
  }

  // 6. GSAP + ScrollTrigger Entrance Choreography
  if (!reduced && window.gsap) {
    if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

    window.gsap.from(".hero__copy > *", {
      y: 22,
      opacity: 0,
      duration: 0.72,
      stagger: 0.09,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });

    window.gsap.from(".stage-card", {
      y: 26,
      opacity: 0,
      duration: 0.85,
      delay: 0.15,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });

    if (window.ScrollTrigger) {
      document.querySelectorAll(".bento-tile, .compare-shell, .pricing-table, .rails-sheet").forEach((el) => {
        window.gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });
    }
  }
})();
