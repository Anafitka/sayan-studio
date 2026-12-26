/**
 * Kulikov (Кондитерский дом «Куликовский», Бишкек) — Interactive Frontend Engine
 * Drives: sticky header, 4-cake hero stage with clip-path wipe & WebGL tint sync,
 * magnetic CTA, GSAP 3.15.1 ScrollTrigger motion, catalog filters, 3D card tilt,
 * immutable shopping bag with quadratic Bezier arc-fly cherry animation,
 * live SVG custom cake studio, 3-country geography tabs, and mobile menu.
 */
(function initKulikovApp() {
  "use strict";

  document.documentElement.classList.add("js");

  const WA_PHONE = "996556583858";
  const BAG_STORAGE_KEY = "kulikov_bag_v1";
  const HERO_WIPE_MS = 800;
  const HERO_AUTO_MS = 5500;
  const HERO_PAUSE_MS = 10000;
  const DEFAULT_INSCRIPTION = "С праздником!";

  const GEO_DATA = Object.freeze({
    kg: Object.freeze({
      title: "Кыргызстан: родина бренда с 1991 года",
      desc: "Головная фабрика в экологически чистом регионе, фирменные кондитерские, кофейни и доставка по Бишкеку. Сертификация ISO 22000 и Халал.",
      stores: "Фабрика, магазины и кофейни",
      cities: "Бишкек, Ош, регионы КР"
    }),
    kz: Object.freeze({
      title: "Казахстан: Алматы и сеть фирменных точек",
      desc: "Фирменные магазины и уютные кофейни Kulikov в Казахстане. Продукция сертифицирована по международному стандарту ISO 22000 и Халал КЗ.",
      stores: "Фирменные точки, кофейни и Халал КЗ",
      cities: "Алматы и города Казахстана"
    }),
    ru: Object.freeze({
      title: "Россия: Новосибирск и сибирская дистрибуция",
      desc: "Шоковая заморозка сохраняет вкус и нежность десертов до 90 дней без искусственных консервантов для поставок в Новосибирск и регионы Сибири.",
      stores: "Фирменная розница и дистрибуция",
      cities: "Новосибирск и города Сибири"
    })
  });

  /* --- Pure Utilities --- */

  const prefersReducedMotion = () =>
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);

  const hasFinePointer = () =>
    Boolean(window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches);

  function formatSom(amount) {
    const safe = Number.isFinite(Number(amount)) ? Math.max(0, Math.round(Number(amount))) : 0;
    return `${String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} сом`;
  }

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(message)}`;
  }

  function parseTintCsv(csv) {
    if (typeof csv !== "string" || !csv.trim()) return null;
    const nums = csv.split(",").map((part) => Number(part.trim()));
    return nums.length >= 3 && nums.every(Number.isFinite) ? [nums[0], nums[1], nums[2]] : null;
  }

  function isLightHexColor(hex) {
    const clean = typeof hex === "string" ? hex.trim().replace(/^#/, "") : "";
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.56;
  }

  function makeEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setChipGroupState(chips, activeChip, useSelectedAttr) {
    chips.forEach((chip) => {
      const active = chip === activeChip;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
      if (useSelectedAttr) chip.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  /* --- Immutable Bag State & Storage --- */

  function addItemImmutable(items, product) {
    if (items.some((entry) => entry.id === product.id)) {
      return items.map((entry) =>
        entry.id === product.id ? { ...entry, qty: entry.qty + 1 } : entry
      );
    }
    return [...items, { id: product.id, name: product.name, price: product.price, img: product.img, qty: 1 }];
  }

  function updateQtyImmutable(items, id, delta) {
    return items
      .map((entry) => (entry.id === id ? { ...entry, qty: entry.qty + delta } : entry))
      .filter((entry) => entry.qty > 0);
  }

  function removeItemImmutable(items, id) {
    return items.filter((entry) => entry.id !== id);
  }

  function computeBagSummary(items) {
    return items.reduce(
      (acc, entry) => ({ count: acc.count + entry.qty, total: acc.total + entry.price * entry.qty }),
      { count: 0, total: 0 }
    );
  }

  function loadStoredBag() {
    try {
      const parsed = JSON.parse(window.localStorage?.getItem(BAG_STORAGE_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((it) => it && typeof it.id === "string" && typeof it.name === "string" && Number(it.qty) > 0)
        .map((it) => ({
          id: it.id,
          name: it.name,
          price: Math.max(0, Math.round(Number(it.price) || 0)),
          img: typeof it.img === "string" ? it.img : "",
          qty: Math.min(99, Math.max(1, Math.round(Number(it.qty))))
        }));
    } catch {
      return [];
    }
  }

  function persistBag(items) {
    try {
      window.localStorage?.setItem(BAG_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  /* --- 1. Sticky Header Scroll State --- */

  function initHeaderScroll() {
    const header = document.getElementById("site-header");
    if (!header) return;

    let rafPending = false;
    let lastScrolled = null;

    function syncHeader() {
      rafPending = false;
      const scrolled = window.scrollY > 40;
      if (scrolled !== lastScrolled) {
        lastScrolled = scrolled;
        header.classList.toggle("is-scrolled", scrolled);
      }
    }

    syncHeader();
    window.addEventListener("scroll", () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(syncHeader);
      }
    }, { passive: true });
  }

  /* --- 2. Mobile Menu --- */

  function initMobileMenu() {
    const btn = document.getElementById("mobile-menu-btn");
    const nav = document.getElementById("mobile-nav");
    const header = document.getElementById("site-header");
    if (!btn || !nav) return;

    let isOpen = false;

    function setOpen(nextOpen, restoreFocus) {
      isOpen = Boolean(nextOpen);
      nav.classList.toggle("is-open", isOpen);
      btn.classList.toggle("is-open", isOpen);
      header?.classList.toggle("is-menu-open", isOpen);
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      nav.setAttribute("aria-hidden", isOpen ? "false" : "true");
      if (!isOpen && restoreFocus) btn.focus();
    }

    btn.addEventListener("click", () => setOpen(!isOpen, false));
    nav.addEventListener("click", (e) => {
      if (e.target instanceof Element && e.target.closest("a[href]")) setOpen(false, false);
    });
    document.addEventListener("click", (e) => {
      if (isOpen && e.target instanceof Node && !nav.contains(e.target) && !btn.contains(e.target)) {
        setOpen(false, false);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) setOpen(false, true);
    });
    window.addEventListener("resize", () => {
      if (isOpen && window.innerWidth > 1024) setOpen(false, false);
    }, { passive: true });

    setOpen(false, false);
  }

  /* --- 3. Subtle 3D Tilt & Magnetic CTA (Desktop Fine-Pointer Only) --- */

  function attachSubtleTilt(element, maxDeg, liftPx) {
    if (!element || !hasFinePointer() || prefersReducedMotion()) return;

    let rafId = 0;
    let rx = 0;
    let ry = 0;
    let hovered = false;

    function renderTilt() {
      rafId = 0;
      if (!hovered) {
        element.style.transition = "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)";
        element.style.transform = "";
        return;
      }
      element.style.transition = "transform 160ms cubic-bezier(0.22, 1, 0.36, 1)";
      const lift = liftPx ? ` translateY(${liftPx}px)` : "";
      element.style.transform = `perspective(960px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)${lift}`;
    }

    element.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      hovered = true;
      ry = ((e.clientX - rect.left) / rect.width - 0.5) * maxDeg * 2;
      rx = -((e.clientY - rect.top) / rect.height - 0.5) * maxDeg * 2;
      if (!rafId) rafId = requestAnimationFrame(renderTilt);
    }, { passive: true });

    element.addEventListener("pointerleave", () => {
      hovered = false;
      rx = 0;
      ry = 0;
      if (!rafId) rafId = requestAnimationFrame(renderTilt);
    }, { passive: true });
  }

  function initMagneticButtons() {
    if (!hasFinePointer() || prefersReducedMotion()) return;

    document.querySelectorAll(".magnet-wrap").forEach((wrap) => {
      const target = wrap.querySelector("a, button") || wrap.firstElementChild;
      if (!(target instanceof HTMLElement)) return;

      wrap.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
        const rect = wrap.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const dx = Math.max(-10, Math.min(10, (e.clientX - (rect.left + rect.width / 2)) * 0.24));
        const dy = Math.max(-7, Math.min(7, (e.clientY - (rect.top + rect.height / 2)) * 0.24));
        target.style.transition = "transform 160ms cubic-bezier(0.22, 1, 0.36, 1)";
        target.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }, { passive: true });

      wrap.addEventListener("pointerleave", () => {
        target.style.transition = "transform 460ms cubic-bezier(0.22, 1, 0.36, 1)";
        target.style.transform = "translate3d(0, 0, 0)";
      }, { passive: true });
    });
  }

  /* --- 4. Hero 4-Cake Stage Switcher --- */

  function clearSlideInlineStyles(slide) {
    slide.classList.remove("is-leaving");
    slide.style.transition = "";
    slide.style.clipPath = "";
    slide.style.zIndex = "";
    slide.style.opacity = "";
    slide.style.visibility = "";
  }

  function bindStageSwipe(stageFrame, onPrev, onNext) {
    if (!stageFrame) return;
    let startX = 0;
    let startY = 0;

    stageFrame.addEventListener("touchstart", (e) => {
      const t = e.touches?.[0];
      if (!t) return;
      startX = t.clientX;
      startY = t.clientY;
    }, { passive: true });

    stageFrame.addEventListener("touchend", (e) => {
      const t = e.changedTouches?.[0];
      if (!t) return;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) onNext();
        else onPrev();
      }
    }, { passive: true });
  }

  function initHeroStage() {
    const stageRoot = document.querySelector(".hero-stage");
    const slides = Array.from(document.querySelectorAll(".hero-slide"));
    if (!stageRoot || slides.length === 0) return;

    const stageFrame = stageRoot.querySelector(".stage-frame");
    const tabs = Array.from(stageRoot.querySelectorAll(".flavor-tab"));
    const titleEl = document.getElementById("stage-title");
    const noteEl = document.getElementById("stage-note");
    const indexEl = document.getElementById("stage-index");
    const prevBtn = document.getElementById("stage-prev");
    const nextBtn = document.getElementById("stage-next");
    const heroSection = stageRoot.closest(".hero") || stageRoot;

    let state = {
      activeIndex: Math.max(0, slides.findIndex((s) => s.classList.contains("is-active"))),
      pausedUntil: 0,
      isVisible: true
    };
    let cleanupTimer = 0;
    let autoTimer = 0;

    function syncStageMeta(idx) {
      const slide = slides[idx];
      if (!slide) return;
      if (titleEl && slide.dataset.title) titleEl.textContent = slide.dataset.title;
      if (noteEl && slide.dataset.note) noteEl.textContent = slide.dataset.note;
      if (indexEl) {
        indexEl.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
      }
      tabs.forEach((tab, i) => {
        const active = i === idx;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.setAttribute("tabindex", active ? "0" : "-1");
      });
      const tint = parseTintCsv(slide.dataset.tint);
      if (tint && typeof window.kulikovSetHeroTint === "function") {
        window.kulikovSetHeroTint(tint);
      }
    }

    function scheduleAutoCycle() {
      if (autoTimer) window.clearTimeout(autoTimer);
      autoTimer = 0;
      if (prefersReducedMotion() || !state.isVisible || document.hidden) return;

      const delay = Math.max(HERO_AUTO_MS, Math.max(0, state.pausedUntil - Date.now()));
      autoTimer = window.setTimeout(() => {
        autoTimer = 0;
        if (state.isVisible && !document.hidden && !prefersReducedMotion()) {
          goToSlide(state.activeIndex + 1, 1, false);
          scheduleAutoCycle();
        }
      }, delay);
    }

    function goToSlide(rawIndex, direction, isManual) {
      const nextIndex = ((rawIndex % slides.length) + slides.length) % slides.length;
      if (isManual) {
        state = { ...state, pausedUntil: Date.now() + HERO_PAUSE_MS };
        scheduleAutoCycle();
      }
      if (nextIndex === state.activeIndex) return;

      const prevSlide = slides[state.activeIndex];
      const nextSlide = slides[nextIndex];
      const dir = direction ?? (nextIndex > state.activeIndex ? 1 : -1);

      if (cleanupTimer) {
        window.clearTimeout(cleanupTimer);
        cleanupTimer = 0;
      }
      slides.forEach((s) => {
        if (s !== prevSlide && s !== nextSlide) {
          s.classList.remove("is-active");
          clearSlideInlineStyles(s);
        }
      });

      state = { ...state, activeIndex: nextIndex };

      if (prefersReducedMotion()) {
        if (prevSlide) {
          prevSlide.classList.remove("is-active");
          clearSlideInlineStyles(prevSlide);
        }
        nextSlide.classList.add("is-active");
        clearSlideInlineStyles(nextSlide);
        syncStageMeta(nextIndex);
        return;
      }

      if (prevSlide) {
        prevSlide.classList.remove("is-active");
        prevSlide.classList.add("is-leaving");
        Object.assign(prevSlide.style, {
          transition: "none",
          zIndex: "3",
          opacity: "1",
          visibility: "visible",
          clipPath: "inset(0 0 0 0)"
        });
      }

      nextSlide.classList.remove("is-leaving");
      nextSlide.classList.add("is-active");
      Object.assign(nextSlide.style, {
        transition: "none",
        zIndex: "4",
        opacity: "1",
        visibility: "visible",
        clipPath: dir >= 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)"
      });

      void nextSlide.offsetWidth;
      nextSlide.style.transition = `clip-path ${HERO_WIPE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;
      nextSlide.style.clipPath = "inset(0 0 0 0)";

      syncStageMeta(nextIndex);

      cleanupTimer = window.setTimeout(() => {
        cleanupTimer = 0;
        if (prevSlide) clearSlideInlineStyles(prevSlide);
        clearSlideInlineStyles(nextSlide);
      }, HERO_WIPE_MS + 40);
    }

    prevBtn?.addEventListener("click", () => goToSlide(state.activeIndex - 1, -1, true));
    nextBtn?.addEventListener("click", () => goToSlide(state.activeIndex + 1, 1, true));
    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => goToSlide(idx, idx >= state.activeIndex ? 1 : -1, true));
    });

    stageRoot.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); goToSlide(state.activeIndex - 1, -1, true); }
      else if (e.key === "ArrowRight") { e.preventDefault(); goToSlide(state.activeIndex + 1, 1, true); }
      else if (e.key === "Home") { e.preventDefault(); goToSlide(0, -1, true); }
      else if (e.key === "End") { e.preventDefault(); goToSlide(slides.length - 1, 1, true); }
    });

    bindStageSwipe(
      stageFrame,
      () => goToSlide(state.activeIndex - 1, -1, true),
      () => goToSlide(state.activeIndex + 1, 1, true)
    );
    attachSubtleTilt(stageFrame, 3.5, 0);

    if (typeof IntersectionObserver === "function") {
      new IntersectionObserver((entries) => {
        if (!entries[0]) return;
        state = { ...state, isVisible: entries[0].isIntersecting };
        scheduleAutoCycle();
      }, { threshold: 0.1 }).observe(heroSection);
    }
    document.addEventListener("visibilitychange", scheduleAutoCycle);

    slides.forEach((slide, idx) => slide.classList.toggle("is-active", idx === state.activeIndex));
    syncStageMeta(state.activeIndex);
    scheduleAutoCycle();
  }

  /* --- 5. GSAP 3.15.1 + ScrollTrigger Motion --- */

  function splitTextNodesIntoWords(rootEl) {
    const words = [];
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeValue?.trim()) textNodes.push(n);
    }

    textNodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach((token) => {
        if (!token) return;
        if (/^\s+$/.test(token)) {
          frag.appendChild(document.createTextNode(token));
        } else {
          const span = makeEl("span", "manifesto-word", token);
          frag.appendChild(span);
          words.push(span);
        }
      });
      node.parentNode?.replaceChild(frag, node);
    });
    return words;
  }

  function initGsapMotion() {
    if (!window.gsap || !window.ScrollTrigger || prefersReducedMotion()) return;
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    // Manifesto scroll-scrubbed word illumination
    const manifestoEl = document.getElementById("manifesto-text");
    if (manifestoEl) {
      const wordSpans = splitTextNodesIntoWords(manifestoEl);
      if (wordSpans.length > 0) {
        gsap.set(wordSpans, { opacity: 0.24 });
        gsap.to(wordSpans, {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: manifestoEl, start: "top 84%", end: "bottom 42%", scrub: 0.6 }
        });
      }
    }

    // Heritage count-up stats (preserves real numbers in HTML until scrolled into view)
    const statEls = Array.from(document.querySelectorAll("[data-count-to]"));
    if (statEls.length > 0) {
      const specs = statEls.map((el) => {
        const target = Number(el.dataset.countTo);
        const prefix = el.dataset.prefix ?? "";
        const suffix = el.dataset.suffix ?? "";
        const finalText = el.textContent?.trim() || `${prefix}${target}${suffix}`;
        const startVal = target >= 1900 && target <= 2099 ? 1900 : 0;
        return { el, target, startVal, prefix, suffix, finalText };
      });

      ScrollTrigger.create({
        trigger: document.getElementById("heritage") || statEls[0],
        start: "top 82%",
        once: true,
        onEnter: () => {
          specs.forEach((spec, idx) => {
            if (!Number.isFinite(spec.target)) return;
            const proxy = { val: spec.startVal };
            gsap.to(proxy, {
              val: spec.target,
              duration: 1.35,
              delay: idx * 0.07,
              ease: "power2.out",
              onUpdate: () => {
                spec.el.textContent = `${spec.prefix}${Math.round(proxy.val)}${spec.suffix}`;
              },
              onComplete: () => {
                spec.el.textContent = spec.finalText;
              }
            });
          });
        }
      });
    }

    // Subtle GPU parallax on [data-parallax] images
    document.querySelectorAll("[data-parallax]").forEach((el) => {
      const raw = el.getAttribute("data-parallax")?.trim();
      const parsed = raw ? Number(raw) : NaN;
      const shift = Number.isFinite(parsed)
        ? Math.max(8, Math.min(48, Math.abs(parsed) <= 1 ? Math.abs(parsed) * 140 : Math.abs(parsed)))
        : 24;

      gsap.fromTo(
        el,
        { y: -shift, scale: 1.08 },
        {
          y: shift,
          scale: 1.08,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true }
        }
      );
    });
  }

  /* --- 6. Toast & Quadratic Bezier Arc-Fly Cherry Animation --- */

  function createToastController() {
    const toastEl = document.getElementById("k-toast");
    let hideTimer = 0;

    return function showToast(message) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add("is-visible", "is-show");
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        hideTimer = 0;
        toastEl.classList.remove("is-visible", "is-show");
      }, 2600);
    };
  }

  function launchFlyCherry(sourceEl, targetEl, onArrive) {
    if (!sourceEl || !targetEl || prefersReducedMotion()) {
      onArrive();
      return;
    }

    const sRect = sourceEl.getBoundingClientRect();
    const eRect = targetEl.getBoundingClientRect();
    if (eRect.width === 0 && eRect.height === 0) {
      onArrive();
      return;
    }

    const p0x = sRect.left + sRect.width / 2;
    const p0y = sRect.top + sRect.height / 2;
    const p2x = eRect.left + eRect.width / 2;
    const p2y = eRect.top + eRect.height / 2;
    const p1x = (p0x + p2x) / 2;
    const p1y = Math.min(p0y, p2y) - Math.min(220, Math.max(85, Math.hypot(p2x - p0x, p2y - p0y) * 0.34));

    const dot = makeEl("span", "fly-cherry");
    dot.setAttribute("aria-hidden", "true");
    Object.assign(dot.style, { left: "0", top: "0", willChange: "transform, opacity" });
    document.body.appendChild(dot);

    const durationMs = 580;
    const startTime = performance.now();

    function step(now) {
      const rawT = Math.min(1, (now - startTime) / durationMs);
      const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      const inv = 1 - t;
      const x = inv * inv * p0x + 2 * inv * t * p1x + t * t * p2x;
      const y = inv * inv * p0y + 2 * inv * t * p1y + t * t * p2y;
      const scale = 1.05 - 0.48 * t;
      const opacity = rawT > 0.85 ? Math.max(0, (1 - rawT) / 0.15) : 1;

      dot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(2)})`;
      dot.style.opacity = opacity.toFixed(2);

      if (rawT < 1) {
        requestAnimationFrame(step);
      } else {
        dot.remove();
        onArrive();
      }
    }

    requestAnimationFrame(step);
  }

  /* --- 7. Catalogue Filter, Card Tilt & Immutable Shopping Bag --- */

  function createBagRowElement(item) {
    const row = makeEl("div", "bag-item");

    const img = makeEl("img", "bag-thumb");
    img.src = item.img || "assets/hero-chocolate-dome.jpg";
    img.alt = item.name;
    img.width = 72;
    img.height = 72;
    img.loading = "lazy";

    const info = makeEl("div", "bag-item-info");
    const removeBtn = makeEl("button", "bag-remove", "Удалить");
    removeBtn.type = "button";
    removeBtn.dataset.bagRemove = item.id;
    removeBtn.style.alignSelf = "flex-start";
    removeBtn.style.paddingLeft = "0";
    removeBtn.setAttribute("aria-label", `Удалить ${item.name} из корзины`);
    info.append(
      makeEl("div", "bag-item-name", item.name),
      makeEl("div", "bag-item-price", formatSom(item.price * item.qty)),
      removeBtn
    );

    const qtyWrap = makeEl("div", "bag-qty");
    const decBtn = makeEl("button", "qty-btn", "−");
    decBtn.type = "button";
    decBtn.dataset.bagDec = item.id;
    decBtn.setAttribute("aria-label", `Уменьшить количество: ${item.name}`);

    const incBtn = makeEl("button", "qty-btn", "+");
    incBtn.type = "button";
    incBtn.dataset.bagInc = item.id;
    incBtn.setAttribute("aria-label", `Увеличить количество: ${item.name}`);

    qtyWrap.append(decBtn, makeEl("span", "qty-val", String(item.qty)), incBtn);
    row.append(img, info, qtyWrap);
    return row;
  }

  function buildBagWhatsAppMessage(items, total) {
    if (items.length === 0) return "Здравствуйте, Kulikov! Хочу оформить заказ десертов с сайта.";
    const lines = items.map((it, idx) => `${idx + 1}. ${it.name} × ${it.qty} — ${formatSom(it.price * it.qty)}`);
    return ["Здравствуйте, Kulikov! Хочу оформить заказ:", ...lines, `Итого ориентир: ${formatSom(total)}`].join("\n");
  }

  function initCatalogAndBag(showToast) {
    const filterBtns = Array.from(document.querySelectorAll(".filter-btn[data-filter]"));
    const cards = Array.from(document.querySelectorAll(".product-card[data-category]"));

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter || "all";
        setChipGroupState(filterBtns, btn, false);
        cards.forEach((card) => {
          const cats = (card.dataset.category || "").split(/[\s,]+/).filter(Boolean);
          card.classList.toggle("is-hidden", filter !== "all" && !cats.includes(filter));
        });
        window.ScrollTrigger?.refresh?.();
      });
    });

    cards.forEach((card) => attachSubtleTilt(card, 3.2, -3));

    const openBagBtn = document.getElementById("open-bag-btn");
    const closeBagBtn = document.getElementById("close-bag-btn");
    const bagDrawer = document.getElementById("bag-drawer");
    const bagBackdrop = document.getElementById("bag-backdrop");
    const bagListEl = document.getElementById("bag-list");
    const bagCountEl = document.getElementById("bag-count");
    const bagTotalEl = document.getElementById("bag-total");
    const bagWaBtn = document.getElementById("bag-wa-btn");

    let bagItems = loadStoredBag();
    let isOpen = false;
    let bumpTimer = 0;

    function bumpBadge() {
      if (!bagCountEl) return;
      bagCountEl.classList.remove("is-bump");
      void bagCountEl.offsetWidth;
      bagCountEl.classList.add("is-bump");
      if (bumpTimer) window.clearTimeout(bumpTimer);
      bumpTimer = window.setTimeout(() => {
        bumpTimer = 0;
        bagCountEl.classList.remove("is-bump");
      }, 420);
    }

    function renderBag() {
      const { count, total } = computeBagSummary(bagItems);
      const isEmpty = bagItems.length === 0;

      if (bagCountEl) {
        bagCountEl.textContent = String(count);
        bagCountEl.classList.toggle("has-items", count > 0);
      }
      if (bagTotalEl) bagTotalEl.textContent = formatSom(total);
      if (bagWaBtn) {
        bagWaBtn.setAttribute("href", buildWhatsAppUrl(buildBagWhatsAppMessage(bagItems, total)));
        bagWaBtn.classList.toggle("is-disabled", isEmpty);
        if (isEmpty) bagWaBtn.setAttribute("aria-disabled", "true");
        else bagWaBtn.removeAttribute("aria-disabled");
      }
      if (!bagListEl) return;

      bagListEl.textContent = "";
      if (isEmpty) {
        bagListEl.appendChild(
          makeEl("p", "bag-empty", "Корзина пока пуста. Добавьте легендарные торты или десерты Kulikov из каталога.")
        );
        return;
      }
      const frag = document.createDocumentFragment();
      bagItems.forEach((item) => frag.appendChild(createBagRowElement(item)));
      bagListEl.appendChild(frag);
    }

    function setDrawerOpen(nextOpen) {
      isOpen = Boolean(nextOpen);
      bagDrawer?.classList.toggle("is-open", isOpen);
      bagBackdrop?.classList.toggle("is-open", isOpen);
      bagDrawer?.setAttribute("aria-hidden", isOpen ? "false" : "true");
      bagBackdrop?.setAttribute("aria-hidden", isOpen ? "false" : "true");
      document.body.classList.toggle("bag-open", isOpen);
      if (isOpen) closeBagBtn?.focus();
      else openBagBtn?.focus();
    }

    openBagBtn?.addEventListener("click", () => setDrawerOpen(true));
    closeBagBtn?.addEventListener("click", () => setDrawerOpen(false));
    bagBackdrop?.addEventListener("click", () => setDrawerOpen(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) setDrawerOpen(false);
    });

    bagListEl?.addEventListener("click", (e) => {
      const btn = e.target instanceof Element ? e.target.closest("button") : null;
      if (!btn) return;
      if (btn.dataset.bagInc) bagItems = updateQtyImmutable(bagItems, btn.dataset.bagInc, 1);
      else if (btn.dataset.bagDec) bagItems = updateQtyImmutable(bagItems, btn.dataset.bagDec, -1);
      else if (btn.dataset.bagRemove) bagItems = removeItemImmutable(bagItems, btn.dataset.bagRemove);
      else return;
      persistBag(bagItems);
      renderBag();
    });

    document.querySelectorAll(".add-bag-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id?.trim();
        const name = btn.dataset.name?.trim();
        const price = Math.max(0, Math.round(Number(btn.dataset.price) || 0));
        const img = btn.dataset.img?.trim() || "";
        if (!id || !name) return;

        bagItems = addItemImmutable(bagItems, { id, name, price, img });
        persistBag(bagItems);
        renderBag();
        showToast(`«${name}» — в корзине`);
        launchFlyCherry(btn, openBagBtn, bumpBadge);
      });
    });

    renderBag();
  }

  /* --- 8. Live Custom Cake Studio (#custom-cake) --- */

  function wrapCakeInscription(rawInput) {
    const text = (rawInput || "").replace(/\s+/g, " ").trim().slice(0, 24) || DEFAULT_INSCRIPTION;
    if (text.length <= 12) return [text, ""];

    const words = text.split(" ");
    if (words.length === 1) {
      const mid = Math.ceil(text.length / 2);
      return [text.slice(0, mid), text.slice(mid)];
    }
    if (text.length <= 13 && words[0].length <= 2) return [text, ""];

    let bestPair = [words[0], words.slice(1).join(" ")];
    let bestScore = Infinity;

    for (let i = 1; i < words.length; i++) {
      const left = words.slice(0, i).join(" ");
      const right = words.slice(i).join(" ");
      const orphanPenalty = left.length <= 2 || right.length <= 2 ? 2.5 : 0;
      const score = Math.max(left.length, right.length) + Math.abs(left.length - right.length) * 0.15 + orphanPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestPair = [left, right];
      }
    }
    return bestPair;
  }

  function fallbackPriceForWeight(weightLabel) {
    const match = String(weightLabel || "").match(/(\d+(?:[.,]\d+)?)/);
    const kg = match ? Number(match[1].replace(",", ".")) : 1.5;
    if (kg <= 1.6) return 1999;
    if (kg <= 2.2) return 2890;
    if (kg <= 2.8) return 3490;
    if (kg <= 3.5) return 4690;
    return 5990;
  }

  function fitSvgInscription(svgText, svgLine1, svgLine2, svgRing, rawInscription) {
    if (!svgText || !svgLine1 || !svgLine2) return;

    const [line1, line2] = wrapCakeInscription(rawInscription);
    const twoLines = line2.length > 0;
    const longest = Math.max(line1.length, line2.length);
    let fontSize = longest > 16 ? 11.5 : longest > 13 ? 13.5 : longest > 10 ? 15.5 : longest > 8 ? 17.5 : 19;

    svgLine1.textContent = line1;
    svgLine2.textContent = line2;
    svgText.setAttribute("font-size", String(fontSize));

    const safeWidth = (Number(svgRing?.getAttribute("r")) || 78) * (twoLines ? 1.54 : 1.62);
    try {
      const w1 = typeof svgLine1.getComputedTextLength === "function" ? svgLine1.getComputedTextLength() : 0;
      const w2 = twoLines && typeof svgLine2.getComputedTextLength === "function" ? svgLine2.getComputedTextLength() : 0;
      const measured = Math.max(w1, w2);
      if (measured > safeWidth && measured > 0) {
        fontSize = Math.max(8.5, Math.floor(fontSize * (safeWidth / measured) * 10) / 10);
        svgText.setAttribute("font-size", String(fontSize));
      }
    } catch {
      // Ignore measurement errors if SVG is detached
    }

    svgText.setAttribute("y", twoLines ? "142" : "152");
    svgLine1.setAttribute("dy", "0");
    svgLine2.setAttribute("dy", twoLines ? String(Math.round(fontSize * 1.28)) : "0");
  }

  function initCustomCakeStudio() {
    const root = document.getElementById("custom-cake");
    if (!root) return;

    const weightChips = Array.from(root.querySelectorAll("[data-k-weight]"));
    const fillingChips = Array.from(root.querySelectorAll("[data-k-filling]"));
    const occasionChips = Array.from(root.querySelectorAll("[data-k-occasion]"));
    const cityChips = Array.from(root.querySelectorAll("[data-k-city]"));
    const inputEl = document.getElementById("k-inscription");

    const svgOuter = document.getElementById("k-svg-outer");
    const svgTop = document.getElementById("k-svg-top");
    const svgRing = document.getElementById("k-svg-ring");
    const svgText = document.getElementById("k-svg-text");
    const svgLine1 = document.getElementById("k-svg-line1");
    const svgLine2 = document.getElementById("k-svg-line2");

    const sumWeight = document.getElementById("k-sum-weight");
    const sumFilling = document.getElementById("k-sum-filling");
    const sumOccasion = document.getElementById("k-sum-occasion");
    const sumCity = document.getElementById("k-sum-city");
    const sumPrice = document.getElementById("k-sum-price");
    const waBtn = document.getElementById("k-wa-btn");

    const pickActive = (list) => list.find((c) => c.getAttribute("aria-pressed") === "true") || list[0] || null;
    const initW = pickActive(weightChips);
    const initF = pickActive(fillingChips);
    const initO = pickActive(occasionChips);
    const initC = pickActive(cityChips);

    let state = {
      weight: initW?.dataset.kWeight || "1.5 кг (8-10 гостей)",
      basePrice: Number(initW?.dataset.price) || fallbackPriceForWeight(initW?.dataset.kWeight),
      filling: initF?.dataset.kFilling || "Птичье молоко (суфле и шоколад)",
      glaze: initF?.dataset.glaze || "#23141C",
      rim: initF?.dataset.rim || "#5A287D",
      occasion: initO?.dataset.kOccasion || "День рождения",
      extraPrice: Number(initO?.dataset.extra) || 0,
      city: initC?.dataset.kCity || "Бишкек, доставка или самовывоз",
      inscription: inputEl?.value ?? DEFAULT_INSCRIPTION
    };

    function renderStudio() {
      const total = Math.max(0, state.basePrice + state.extraPrice);
      const lightGlaze = isLightHexColor(state.glaze);

      svgOuter?.setAttribute("fill", state.rim);
      svgTop?.setAttribute("fill", state.glaze);
      svgRing?.setAttribute("stroke", lightGlaze ? state.rim : "#F2C14E");
      svgText?.setAttribute("fill", lightGlaze ? "#2A0C3F" : "#FFF6D0");
      fitSvgInscription(svgText, svgLine1, svgLine2, svgRing, state.inscription);

      if (sumWeight) sumWeight.textContent = state.weight;
      if (sumFilling) sumFilling.textContent = state.filling;
      if (sumOccasion) sumOccasion.textContent = state.occasion;
      if (sumCity) sumCity.textContent = state.city;
      if (sumPrice) sumPrice.textContent = `от ${formatSom(total)}`;

      if (waBtn) {
        const msg = [
          "Здравствуйте, Kulikov! Хочу заказать торт на заказ:",
          `• Вес: ${state.weight}`,
          `• Начинка: ${state.filling}`,
          `• Оформление: ${state.occasion}`,
          `• Надпись: «${state.inscription.trim() || DEFAULT_INSCRIPTION}»`,
          `• Город: ${state.city}`,
          `• Ориентир: от ${formatSom(total)}`
        ].join("\n");
        waBtn.setAttribute("href", buildWhatsAppUrl(msg));
      }
    }

    function bindGroup(chips, updater) {
      chips.forEach((chip) => {
        chip.addEventListener("click", () => {
          setChipGroupState(chips, chip, false);
          state = { ...state, ...updater(chip) };
          renderStudio();
        });
      });
    }

    bindGroup(weightChips, (chip) => {
      const weight = chip.dataset.kWeight || state.weight;
      const priceAttr = Number(chip.dataset.price);
      return { weight, basePrice: Number.isFinite(priceAttr) && priceAttr > 0 ? priceAttr : fallbackPriceForWeight(weight) };
    });
    bindGroup(fillingChips, (chip) => ({
      filling: chip.dataset.kFilling || state.filling,
      glaze: chip.dataset.glaze || state.glaze,
      rim: chip.dataset.rim || state.rim
    }));
    bindGroup(occasionChips, (chip) => {
      const extra = Number(chip.dataset.extra);
      return { occasion: chip.dataset.kOccasion || state.occasion, extraPrice: Number.isFinite(extra) && extra >= 0 ? extra : 0 };
    });
    bindGroup(cityChips, (chip) => ({ city: chip.dataset.kCity || state.city }));

    inputEl?.addEventListener("input", () => {
      state = { ...state, inscription: inputEl.value.slice(0, 24) };
      renderStudio();
    });

    renderStudio();
    document.fonts?.ready?.then(() => fitSvgInscription(svgText, svgLine1, svgLine2, svgRing, state.inscription)).catch(() => {});
  }

  /* --- 9. 3-Country Geography Switcher (#geography) --- */

  function initGeographyTabs() {
    const geoTabs = Array.from(document.querySelectorAll(".geo-tab[data-geo]"));
    if (geoTabs.length === 0) return;

    const titleEl = document.getElementById("geo-title");
    const descEl = document.getElementById("geo-desc");
    const storesEl = document.getElementById("geo-stores");
    const citiesEl = document.getElementById("geo-cities");

    function applyGeo(key, activeBtn) {
      const info = GEO_DATA[key];
      if (!info) return;
      setChipGroupState(geoTabs, activeBtn, true);
      if (titleEl) titleEl.textContent = info.title;
      if (descEl) descEl.textContent = info.desc;
      if (storesEl) storesEl.textContent = info.stores;
      if (citiesEl) citiesEl.textContent = info.cities;
    }

    geoTabs.forEach((tab) => tab.addEventListener("click", () => applyGeo(tab.dataset.geo || "kg", tab)));

    const initialTab = geoTabs.find((t) => t.getAttribute("aria-pressed") === "true") || geoTabs[0];
    if (initialTab) applyGeo(initialTab.dataset.geo || "kg", initialTab);
  }

  /* --- Bootstrap --- */

  function bootstrap() {
    const showToast = createToastController();
    initHeaderScroll();
    initMobileMenu();
    initHeroStage();
    initMagneticButtons();
    initGsapMotion();
    initCatalogAndBag(showToast);
    initCustomCakeStudio();
    initGeographyTabs();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
