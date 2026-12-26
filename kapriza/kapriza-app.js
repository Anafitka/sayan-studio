/**
 * Kapriza Interactive Experience Engine
 * Combines:
 * - MotionSites measured clip-path hero switcher & magnetic hover
 * - GSAP 3.15.1 + ScrollTrigger manifesto word fill & parallax prints
 * - UX Motion Principles (Arc-fly to box, Solid Drawing 3D tilt, Origin-aware drawer, Peak-End toast)
 * - Real-time Custom Cake / Bento Atelier Builder with live SVG inscription + WhatsApp prefill
 */
(function initKaprizaApp() {
  document.documentElement.classList.add("js");
  const WA_PHONE = "996501323553";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------------------------------------------------
     1. HERO SAMPLE-STRIP SHOWCASE (Measured MotionSites Clip-Path Wipe)
     --------------------------------------------------------- */
  const HERO_TINTS = [
    [0.64, 0.36, 0.30], // 01: Темный ганаш и вишня
    [0.82, 0.64, 0.44], // 02: Миндаль и карамель
    [0.84, 0.56, 0.60], // 03: Пастель макаронс
    [0.74, 0.60, 0.47], // 04: Сливочный бисквит
  ];

  const slides = [...document.querySelectorAll(".mat-slide")];
  const strips = [...document.querySelectorAll(".strip-tab")];
  const editionEl = document.getElementById("hero-edition");
  const capNameEl = document.getElementById("hero-cap-name");
  const capNoteEl = document.getElementById("hero-cap-note");

  let activeSlide = 0;
  let animatingSlide = false;
  let lastUserInteract = 0;

  function switchHeroSlide(nextIdx) {
    if (nextIdx === activeSlide || animatingSlide || !slides[nextIdx]) return;
    const prev = slides[activeSlide];
    const next = slides[nextIdx];
    const dir = nextIdx > activeSlide ? 1 : -1;

    strips.forEach((b, i) => b.setAttribute("aria-selected", String(i === nextIdx)));
    if (editionEl) editionEl.textContent = `№ 0${nextIdx + 1} / 0${slides.length}`;
    if (capNameEl) capNameEl.textContent = next.dataset.title || "";
    if (capNoteEl) capNoteEl.textContent = next.dataset.note || "";
    if (typeof window.kaprizaSetAirTint === "function") {
      window.kaprizaSetAirTint(HERO_TINTS[nextIdx] || HERO_TINTS[0]);
    }

    if (reduced) {
      prev.classList.remove("is-active");
      next.classList.add("is-active");
      activeSlide = nextIdx;
      return;
    }

    animatingSlide = true;
    prev.classList.remove("is-active");
    prev.classList.add("is-leaving");
    next.classList.add("is-active", "is-entering");

    const startClip = dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
    next.style.clipPath = startClip;
    next.style.transition = "clip-path 820ms cubic-bezier(0.22, 1, 0.36, 1)";

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        next.style.clipPath = "inset(0 0 0 0)";
        next.classList.remove("is-entering");
      });
    });

    setTimeout(() => {
      prev.classList.remove("is-leaving");
      next.style.clipPath = "";
      next.style.transition = "";
      activeSlide = nextIdx;
      animatingSlide = false;
    }, 840);
  }

  strips.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      lastUserInteract = Date.now();
      switchHeroSlide(idx);
    });
  });

  // Gentle auto-advance every 5.2s when untouched
  setInterval(() => {
    if (reduced || document.hidden || Date.now() - lastUserInteract < 9000) return;
    switchHeroSlide((activeSlide + 1) % slides.length);
  }, 5200);

  /* ---------------------------------------------------------
     2. MAGNETIC HOVER (MotionSites Technique #2 on Primary CTA)
     --------------------------------------------------------- */
  if (finePointer && !reduced) {
    document.querySelectorAll(".magnet-wrap").forEach((wrap) => {
      const inner = wrap.firstElementChild;
      if (!inner) return;
      let active = false;
      window.addEventListener(
        "mousemove",
        (e) => {
          const r = wrap.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const inside = Math.abs(dx) < r.width / 2 + 56 && Math.abs(dy) < r.height / 2 + 56;
          if (inside) {
            active = true;
            inner.style.transform = `translate3d(${(dx / 5.5).toFixed(1)}px, ${(dy / 5.5).toFixed(1)}px, 0)`;
          } else if (active) {
            active = false;
            inner.style.transform = "translate3d(0, 0, 0)";
          }
        },
        { passive: true }
      );
    });
  }

  /* ---------------------------------------------------------
     3. GSAP 3.15.1 + SCROLLTRIGGER (Manifesto Word Fill & Parallax)
     --------------------------------------------------------- */
  const manifestoEl = document.getElementById("manifesto-text");
  if (manifestoEl && window.gsap && window.ScrollTrigger && !reduced) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    // Split manifesto into word spans for scroll-linked illumination
    const words = manifestoEl.textContent.trim().split(/\s+/);
    manifestoEl.textContent = "";
    const spans = words.map((w) => {
      const sp = document.createElement("span");
      sp.className = "manifesto-word";
      sp.textContent = w;
      manifestoEl.appendChild(sp);
      return sp;
    });

    window.gsap.fromTo(
      spans,
      { opacity: 0.22 },
      {
        opacity: 1,
        stagger: 0.05,
        ease: "none",
        scrollTrigger: {
          trigger: manifestoEl,
          start: "top 82%",
          end: "bottom 48%",
          scrub: 0.6,
        },
      }
    );

    // Subtle parallax on matted editorial images
    document.querySelectorAll("[data-parallax]").forEach((img) => {
      window.gsap.fromTo(
        img,
        { yPercent: -6, scale: 1.12 },
        {
          yPercent: 6,
          scale: 1.12,
          ease: "none",
          scrollTrigger: {
            trigger: img.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    });
  }

  /* ---------------------------------------------------------
     4. CATALOGUE FILTERING + SOLID DRAWING TILT + ARC-FLY CART
     --------------------------------------------------------- */
  const filterBtns = [...document.querySelectorAll(".filter-pill")];
  const cards = [...document.querySelectorAll(".dessert-card")];

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      cards.forEach((card) => {
        const show = cat === "all" || card.dataset.category === cat;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Solid Drawing subtle 3D perspective tilt on desktop hover
  if (finePointer && !reduced) {
    cards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 3.6).toFixed(2)}deg) rotateY(${(px * 3.6).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Interactive Box (Cart) State (immutable array updates)
  let boxItems = [];
  const boxCountEl = document.getElementById("box-count");
  const drawer = document.getElementById("box-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const drawerList = document.getElementById("drawer-list");
  const drawerTotal = document.getElementById("drawer-total-price");
  const drawerWaBtn = document.getElementById("drawer-wa-btn");
  const openBoxBtn = document.getElementById("open-box-btn");
  const closeBoxBtn = document.getElementById("close-box-btn");
  const toastEl = document.getElementById("kapriza-toast");
  let toastTimer = 0;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2600);
  }

  function formatSom(num) {
    return `${num.toLocaleString("ru-RU")} сом`;
  }

  // Arc-Fly secondary motion from clicked button to header Box badge
  function animateArcToBox(originEl) {
    if (reduced || !originEl || !openBoxBtn) return;
    const start = originEl.getBoundingClientRect();
    const end = openBoxBtn.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "fly-dot";
    const sx = start.left + start.width / 2 - 7;
    const sy = start.top + start.height / 2 - 7;
    const ex = end.left + end.width - 24;
    const ey = end.top + end.height / 2 - 7;
    const cx = (sx + ex) / 2;
    const cy = Math.min(sy, ey) - 90;

    dot.style.left = "0px";
    dot.style.top = "0px";
    document.body.appendChild(dot);

    const t0 = performance.now();
    const dur = 520;
    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      const inv = 1 - ease;
      const x = inv * inv * sx + 2 * inv * ease * cx + ease * ease * ex;
      const y = inv * inv * sy + 2 * inv * ease * cy + ease * ease * ey;
      dot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(1 - ease * 0.45).toFixed(2)})`;
      dot.style.opacity = String(1 - ease * 0.3);
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        dot.remove();
        if (boxCountEl) {
          boxCountEl.classList.add("is-bump");
          setTimeout(() => boxCountEl.classList.remove("is-bump"), 220);
        }
      }
    }
    requestAnimationFrame(step);
  }

  function renderBox() {
    const count = boxItems.reduce((sum, item) => sum + item.qty, 0);
    const total = boxItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    if (boxCountEl) boxCountEl.textContent = String(count);
    if (drawerTotal) drawerTotal.textContent = formatSom(total);

    if (!drawerList) return;
    if (boxItems.length === 0) {
      drawerList.innerHTML = `<p class="drawer-empty">Коробка пока пуста. Выберите десерт с витрины или соберите торт на заказ.</p>`;
    } else {
      drawerList.innerHTML = boxItems
        .map(
          (item) => `
          <div class="cart-item">
            <img src="${item.img}" alt="${item.name}">
            <div>
              <div class="cart-item-name">${item.name}</div>
              <div class="cart-item-price">${formatSom(item.price)}</div>
            </div>
            <div class="qty-controls">
              <button type="button" data-qty-id="${item.id}" data-delta="-1" aria-label="Уменьшить">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-id="${item.id}" data-delta="1" aria-label="Увеличить">+</button>
            </div>
          </div>`
        )
        .join("");
    }

    if (drawerWaBtn) {
      if (boxItems.length === 0) {
        drawerWaBtn.href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent("Здравствуйте! Хочу сделать заказ в кондитерской Сладкий Каприз.")}`;
      } else {
        const lines = boxItems.map((i) => `- ${i.name} x${i.qty} (${formatSom(i.price * i.qty)})`).join("\n");
        const text = `Здравствуйте! Хочу оформить заказ в кондитерской Сладкий Каприз:\n${lines}\nОриентир по сумме: ${formatSom(total)}. Подскажите по наличию и времени готовности?`;
        drawerWaBtn.href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(text)}`;
      }
    }
  }

  function addItemToBox(item, triggerEl) {
    const existing = boxItems.find((x) => x.id === item.id);
    boxItems = existing
      ? boxItems.map((x) => (x.id === item.id ? { ...x, qty: x.qty + 1 } : x))
      : [...boxItems, { ...item, qty: 1 }];
    renderBox();
    animateArcToBox(triggerEl);
    showToast(`Добавлено в коробку: ${item.name}`);
  }

  document.querySelectorAll(".add-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      addItemToBox(
        {
          id: btn.dataset.id,
          name: btn.dataset.name,
          price: Number(btn.dataset.price) || 0,
          img: btn.dataset.img || "assets/hero-chocolate-dome.jpg",
        },
        btn
      );
    });
  });

  if (drawerList) {
    drawerList.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-qty-id]");
      if (!btn) return;
      const id = btn.dataset.qtyId;
      const delta = Number(btn.dataset.delta);
      boxItems = boxItems
        .map((x) => (x.id === id ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0);
      renderBox();
    });
  }

  function setDrawerOpen(open) {
    if (!drawer || !backdrop) return;
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
  }

  openBoxBtn?.addEventListener("click", () => setDrawerOpen(true));
  closeBoxBtn?.addEventListener("click", () => setDrawerOpen(false));
  backdrop?.addEventListener("click", () => setDrawerOpen(false));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawerOpen(false);
  });

  renderBox();

  /* ---------------------------------------------------------
     5. LIVE CUSTOM CAKE ATELIER BUILDER (Real-time SVG Preview)
     --------------------------------------------------------- */
  const builderState = {
    size: "Бенто-торт (450 г)",
    basePrice: 1200,
    leadTime: "За 4-6 часов",
    filling: "Фирменный «Графский» (орех и шантильи)",
    glaze: "#F6EFE5",
    rim: "#7A5238",
    decor: "Минимализм и надпись",
    decorPrice: 0,
    decorMode: "minimal",
    inscription: "Сладкий день",
    branch: "пр. Чуй, 703",
  };

  const cakeStage = document.getElementById("cake-stage");
  const cakeOuter = document.getElementById("svg-cake-outer");
  const cakeTop = document.getElementById("svg-cake-top");
  const cakeRing = document.getElementById("svg-cake-ring");
  const cakeBerries = document.getElementById("svg-cake-berries");
  const cakeTextEl = document.getElementById("svg-cake-text");
  const cakeLine1El = document.getElementById("svg-cake-line1");
  const cakeLine2El = document.getElementById("svg-cake-line2");
  const sumSize = document.getElementById("sum-size");
  const sumFilling = document.getElementById("sum-filling");
  const sumDecor = document.getElementById("sum-decor");
  const sumBranch = document.getElementById("sum-branch");
  const sumPrice = document.getElementById("sum-price");
  const sumWaLink = document.getElementById("cake-wa-order");
  const inscriptionInput = document.getElementById("cake-inscription");

  function updateCakeBuilder(pulse) {
    const total = builderState.basePrice + builderState.decorPrice;
    if (cakeOuter) cakeOuter.setAttribute("fill", builderState.rim);
    if (cakeTop) cakeTop.setAttribute("fill", builderState.glaze);
    if (cakeRing) cakeRing.setAttribute("stroke", builderState.rim);
    if (cakeBerries) {
      cakeBerries.style.opacity = builderState.decorMode === "berries" ? "1" : "0";
    }
    if (cakeTextEl && cakeLine1El && cakeLine2El) {
      const txt = (builderState.inscription || "Каприза").trim().slice(0, 24) || "Каприза";
      cakeTextEl.setAttribute("fill", builderState.glaze === "#2D1E19" ? "#F7EFE4" : "#2D1E19");
      if (txt.length > 12 && txt.includes(" ")) {
        const words = txt.split(/\s+/);
        let l1 = "";
        let l2 = "";
        for (const w of words) {
          if ((l1 + " " + w).trim().length <= Math.ceil(txt.length / 2) + 2 && !l2) {
            l1 = (l1 + " " + w).trim();
          } else {
            l2 = (l2 + " " + w).trim();
          }
        }
        cakeTextEl.setAttribute("y", "134");
        cakeTextEl.setAttribute("font-size", Math.max(l1.length, l2.length) > 12 ? "15" : "18");
        cakeLine1El.textContent = l1;
        cakeLine2El.textContent = l2;
        cakeLine2El.setAttribute("dy", "22");
      } else {
        cakeTextEl.setAttribute("y", "146");
        cakeTextEl.setAttribute("font-size", txt.length > 13 ? "14.5" : txt.length > 10 ? "17" : "20");
        cakeLine1El.textContent = txt;
        cakeLine2El.textContent = "";
        cakeLine2El.setAttribute("dy", "0");
      }
    }

    if (sumSize) sumSize.textContent = `${builderState.size}, ${builderState.leadTime}`;
    if (sumFilling) sumFilling.textContent = builderState.filling;
    if (sumDecor) sumDecor.textContent = builderState.decor;
    if (sumBranch) sumBranch.textContent = builderState.branch;
    if (sumPrice) sumPrice.textContent = `от ${formatSom(total)}`;

    if (sumWaLink) {
      const msg = [
        "Здравствуйте! Хочу заказать торт в кондитерской Сладкий Каприз:",
        `Формат: ${builderState.size}`,
        `Начинка: ${builderState.filling}`,
        `Декор: ${builderState.decor}`,
        `Надпись: "${builderState.inscription || "без надписи"}"`,
        `Получение: ${builderState.branch}`,
        `Ориентир по прайсу: от ${formatSom(total)}. Подскажите свободное время?`,
      ].join("\n");
      sumWaLink.href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`;
    }

    if (pulse && cakeStage && !reduced) {
      cakeStage.classList.add("is-updated");
      setTimeout(() => cakeStage.classList.remove("is-updated"), 240);
    }
  }

  document.querySelectorAll("[data-cake-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-cake-size]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      builderState.size = btn.dataset.cakeSize;
      builderState.basePrice = Number(btn.dataset.price) || 1200;
      builderState.leadTime = btn.dataset.time || "За 24 часа";
      updateCakeBuilder(true);
    });
  });

  document.querySelectorAll("[data-cake-filling]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-cake-filling]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      builderState.filling = btn.dataset.cakeFilling;
      builderState.glaze = btn.dataset.glaze || "#F6EFE5";
      builderState.rim = btn.dataset.rim || "#7A5238";
      updateCakeBuilder(true);
    });
  });

  document.querySelectorAll("[data-cake-decor]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-cake-decor]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      builderState.decor = btn.dataset.cakeDecor;
      builderState.decorPrice = Number(btn.dataset.price) || 0;
      builderState.decorMode = btn.dataset.mode || "minimal";
      updateCakeBuilder(true);
    });
  });

  document.querySelectorAll("[data-cake-branch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-cake-branch]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      builderState.branch = btn.dataset.cakeBranch;
      updateCakeBuilder(false);
    });
  });

  inscriptionInput?.addEventListener("input", (e) => {
    builderState.inscription = e.target.value;
    updateCakeBuilder(false);
  });

  sumWaLink?.addEventListener("click", () => {
    showToast("Открываем WhatsApp с готовым текстом заказа");
  });

  updateCakeBuilder(false);

  /* ---------------------------------------------------------
     6. MOBILE NAVIGATION TOGGLE
     --------------------------------------------------------- */
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  menuBtn?.addEventListener("click", () => {
    const open = !mobileNav.classList.contains("is-open");
    mobileNav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  mobileNav?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      mobileNav.classList.remove("is-open");
      menuBtn?.setAttribute("aria-expanded", "false");
    });
  });
})();
