/* AKSI Bishkek Motion v12: Pure Russian / KGS + WhatsApp + GSAP Choreography */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  const hasST = hasGsap && typeof window.ScrollTrigger !== "undefined";
  if (hasST) window.gsap.registerPlugin(window.ScrollTrigger);

  const WA_BASE = "https://wa.me/996502787928";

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

  // 2. Bishkek 6-Niche Interactive Explorer (100% KGS & WhatsApp)
  const NICHES = {
    dental: {
      kicker: "Стоматологии и клиники Бишкека",
      heading: "Спокойный сайт клиники с записью в WhatsApp за 1 клик",
      desc: "Пациенты из 2GIS и Google за 10 секунд видят понятный прайс в сомах, врачей, маршрут и сразу записываются на осмотр без звонков.",
      items: [
        "Понятный прайс в сомах: осмотр, чистка AirFlow, лечение, имплантация",
        "Кнопка WhatsApp с готовым текстом записи на бесплатную консультацию",
        "Разметка Dentist JSON-LD и интеграция с точкой в 2GIS",
      ],
      price: "5 000 - 15 000 сом",
      meta: "Готовность за 24 часа. Сначала показываем эскиз клиники, потом оплата на O!Bank или MBank.",
      cta: "Эскиз для клиники в WhatsApp",
      msg: "Здравствуйте, хочу бесплатный эскиз сайта для клиники или стоматологии",
    },
    salon: {
      kicker: "Салоны красоты и барбершопы",
      heading: "Стильное меню услуг вместо неудобных скринов в Instagram",
      desc: "Красивый мобильный сайт вместо шаблонного Taplink: клиент сразу видит цены на маникюр, брови, стрижки и записывается к мастеру.",
      items: [
        "Аккуратный прайс-лист по категориям услуг с быстрой загрузкой",
        "Мгновенный переход в WhatsApp на запись к выбранному мастеру",
        "Стильная подача работ и адрес с кнопкой маршрута в 2GIS",
      ],
      price: "5 000 - 15 000 сом",
      meta: "Готовность за 24 часа. Оплата в сомах на O!Bank, О!Деньги или MBank.",
      cta: "Эскиз для салона в WhatsApp",
      msg: "Здравствуйте, хочу бесплатный эскиз сайта для салона красоты",
    },
    auto: {
      kicker: "Детейлинг-центры, СТО и автомойки",
      heading: "Сайт с живым калькулятором цены по классу автомобиля",
      desc: "Владельцы авто сами выбирают седан, кроссовер или внедорожник, нажимают на химчистку, полировку или пленку и сразу пишут на запись.",
      items: [
        "Интерактивный калькулятор цены как в блоке выше прямо на вашем сайте",
        "Готовые пакеты на химчистку, полировку, керамику и бронепленку",
        "Разметка AutoRepair для Google, график работы бокса и карта 2GIS",
      ],
      price: "6 000 - 15 000 сом",
      meta: "Готовность 24 часа (с калькулятором и 3D-эффектами до 72 часов).",
      cta: "Эскиз для детейлинга в WhatsApp",
      msg: "Здравствуйте, хочу сайт для детейлинга или автосервиса с калькулятором",
    },
    cafe: {
      kicker: "Кафе, кофейни и доставка еды",
      heading: "Быстрое QR-меню и сайт доставки без комиссий агрегаторов",
      desc: "Гости открывают меню по QR-коду за секунду без скачивания приложений, а заказы на доставку падают сразу к вам в WhatsApp без процентов.",
      items: [
        "Молниеносное мобильное меню по категориям с ценами в сомах",
        "Заказ столика или доставки напрямую в WhatsApp без посредников",
        "Никакой ежемесячной абонентской платы конструкторам",
      ],
      price: "5 000 - 15 000 сом",
      meta: "Готовность за 24 часа. Полностью ваш код без ежемесячных подписок.",
      cta: "Заказать QR-меню в WhatsApp",
      msg: "Здравствуйте, хочу сайт и онлайн QR-меню для кафе или доставки",
    },
    courses: {
      kicker: "Языковые курсы, ОРТ и IT-школы",
      heading: "Четкая страница набора групп и записи на пробный урок",
      desc: "Родители и ученики за минуту понимают программу, расписание, стоимость обучения в сомах и записываются на бесплатный пробный урок.",
      items: [
        "Программа курса по модулям, расписание и цены по тарифам",
        "Кнопка записи на пробный урок сразу в ваш WhatsApp",
        "SEO-оптимизация под запросы обучения и подготовки в Бишкеке",
      ],
      price: "5 000 - 15 000 сом",
      meta: "Готовность за 24 часа. Оплата на O!Bank, О!Деньги или MBank после превью.",
      cta: "Эскиз для курсов в WhatsApp",
      msg: "Здравствуйте, хочу сайт для курсов или учебной школы",
    },
    saas: {
      kicker: "IT-компании и премиальные бренды",
      heading: "Флагманский 3D-сайт уровня Apple с полной разметкой под Google",
      desc: "Собираем индивидуальный сайт с живой WebGL-графикой, плавными GSAP-анимациями и техническим SEO для серьезных компаний в Бишкеке и СНГ.",
      items: [
        "Индивидуальная 3D-графика и анимации без шаблонов и Тильды",
        "Интерактивный калькулятор, таблицы и четкая подача услуг",
        "Полная техническая оптимизация под Google, ChatGPT и мобильный интернет",
      ],
      price: "20 000 - 45 000 сом",
      meta: "Срок 72 часа. Оплата частями на O!Bank или MBank после эскиза.",
      cta: "Обсудить флагманский сайт",
      msg: "Здравствуйте, хочу обсудить флагманский 3D-сайт в AKSI",
    },
  };

  const nicheBtns = document.querySelectorAll("[data-niche-btn]");
  const nicheStage = document.getElementById("niche-stage");

  function renderNiche(id, animate = true) {
    const data = NICHES[id];
    if (!data || !nicheStage) return;

    nicheBtns.forEach((b) => {
      const active = b.dataset.nicheBtn === id;
      b.setAttribute("aria-selected", String(active));
      b.tabIndex = active ? 0 : -1;
    });

    const kicker = document.getElementById("niche-kicker");
    const heading = document.getElementById("niche-heading");
    const desc = document.getElementById("niche-desc");
    const list = document.getElementById("niche-list");
    const price = document.getElementById("niche-price");
    const meta = document.getElementById("niche-meta");
    const cta = document.getElementById("niche-cta");

    if (kicker) kicker.textContent = data.kicker;
    if (heading) heading.textContent = data.heading;
    if (desc) desc.textContent = data.desc;
    if (list) list.innerHTML = data.items.map((item) => `<li>${item}</li>`).join("");
    if (price) price.textContent = data.price;
    if (meta) meta.textContent = data.meta;
    if (cta) {
      cta.textContent = data.cta;
      cta.setAttribute("href", `${WA_BASE}?text=${encodeURIComponent(data.msg)}`);
    }

    if (animate && hasGsap && !reduced) {
      window.gsap.fromTo(
        nicheStage.children,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, ease: "power3.out", clearProps: "transform,opacity" }
      );
    }
  }

  nicheBtns.forEach((b) => b.addEventListener("click", () => renderNiche(b.dataset.nicheBtn, true)));

  // 3. Apple Keynote Scroll-Scrubbed Word Illumination + Lift
  let manifestoWords = [];
  function initManifesto() {
    const el = document.getElementById("manifesto-text");
    if (!el) return;
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="m-word">${w}</span>`).join(" ");
    manifestoWords = [...el.querySelectorAll(".m-word")];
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

  // 4. Live Detailing Calculator in Soms + Rolling Odometer + Dynamic WhatsApp CTA
  const PRICES = {
    sedan: { wash: 5500, polish: 9000, ppf: 22000 },
    suv: { wash: 7000, polish: 11500, ppf: 26000 },
    jeep: { wash: 8500, polish: 14000, ppf: 32000 },
  };
  const CLASS_LABELS = { sedan: "Седан", suv: "Кроссовер", jeep: "Внедорожник" };
  const SVC_LABELS = { wash: "Химчистка", polish: "Полировка", ppf: "Бронепленка" };
  const TIMES = { wash: "Готово за 5 часов", polish: "Готово за 1 день", ppf: "Готово за 2 дня" };

  let selectedClass = "sedan";
  let selectedSvc = "wash";
  let displayedVal = 5500;
  let rollRaf = 0;

  const classBtns = document.querySelectorAll("[data-car-class]");
  const svcBtns = document.querySelectorAll("[data-car-svc]");
  const priceOut = document.getElementById("calc-price");
  const timeOut = document.getElementById("calc-time");
  const calcWaBtn = document.getElementById("calc-wa-btn");

  function formatSom(val) {
    return `${Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0")}\u00A0сом`;
  }

  function updateCalc(animate = true) {
    const target = PRICES[selectedClass][selectedSvc];
    if (calcWaBtn) {
      const msg = `Здравствуйте, хочу такой же сайт с живым калькулятором (пример: ${CLASS_LABELS[selectedClass]}, ${SVC_LABELS[selectedSvc]} - ${target} сом)`;
      calcWaBtn.setAttribute("href", `${WA_BASE}?text=${encodeURIComponent(msg)}`);
    }
    if (timeOut) {
      timeOut.textContent = TIMES[selectedSvc];
      if (animate && hasGsap && !reduced) {
        window.gsap.fromTo(timeOut, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
      }
    }
    if (!priceOut) return;

    if (!animate || reduced || displayedVal === target) {
      displayedVal = target;
      priceOut.textContent = formatSom(target);
      return;
    }

    cancelAnimationFrame(rollRaf);
    const from = displayedVal;
    const startTs = performance.now();
    const dur = 380;

    if (hasGsap) {
      window.gsap.fromTo(priceOut, { scale: 1.045 }, { scale: 1, duration: 0.36, ease: "power3.out", clearProps: "transform" });
    }

    function step(now) {
      const p = Math.min(1, (now - startTs) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      displayedVal = from + (target - from) * eased;
      priceOut.textContent = formatSom(displayedVal);
      if (p < 1) rollRaf = requestAnimationFrame(step);
      else displayedVal = target;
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
              window.gsap.fromTo(
                panel.querySelectorAll("tr"),
                { y: 12, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.38, stagger: 0.05, ease: "power3.out", clearProps: "transform,opacity" }
              );
            }
          }
        });
      });
    });
  });

  // 6. Titanium Sheen + Magnetic Buttons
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
          window.gsap.to(btn, { x: ((e.clientX - r.left) / r.width - 0.5) * 14, y: ((e.clientY - r.top) / r.height - 0.5) * 10, duration: 0.25, ease: "power2.out" });
        });
        btn.addEventListener("pointerleave", () => {
          window.gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, 0.45)", clearProps: "transform" });
        });
      });
    }
  }

  // 7. GSAP Cinema Intro + ScrollTrigger Choreography + Giant AKSI Wave
  function setupGsapChoreography() {
    if (!hasGsap || reduced) return;

    const tl = window.gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.from("#site-nav .site-nav__inner > *", { y: -18, opacity: 0, duration: 0.72, stagger: 0.08, clearProps: "transform,opacity" }, 0.08)
      .from("#hero-title", { y: 44, opacity: 0, duration: 0.95, clearProps: "transform,opacity" }, 0.16)
      .from(".chrome-hero__lead, .chrome-hero__actions > *, .hero.desk .lead, .hero__actions > *", { y: 22, opacity: 0, duration: 0.62, stagger: 0.08, clearProps: "transform,opacity" }, 0.24);

    if (!hasST) return;

    document.querySelectorAll(".section-head").forEach((el) => {
      window.gsap.from(el.children, {
        y: 36, opacity: 0, duration: 0.85, stagger: 0.12, ease: "power3.out", clearProps: "transform,opacity",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    document.querySelectorAll(".work-auto, .work-card, .niche-stage, .workflow-list li, .rails-sheet").forEach((card, idx) => {
      window.gsap.from(card, {
        y: 48, scale: 0.965, opacity: 0, duration: 0.86, delay: (idx % 3) * 0.08, ease: "power3.out", clearProps: "transform,opacity",
        scrollTrigger: { trigger: card, start: "top 91%", once: true },
      });
    });

    const priceRows = document.querySelectorAll(".price-row, .pricing-table tbody tr");
    if (priceRows.length) {
      window.gsap.from(priceRows, {
        y: 28, opacity: 0, duration: 0.75, stagger: 0.12, ease: "power3.out", clearProps: "transform,opacity",
        scrollTrigger: { trigger: priceRows[0].parentElement, start: "top 88%", once: true },
      });
    }

    document.querySelectorAll(".settlement-bar, .footer-top > *").forEach((el) => {
      window.gsap.from(el, {
        y: 28, opacity: 0, duration: 0.8, ease: "power3.out", clearProps: "transform,opacity",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });

    const giantChars = document.querySelectorAll(".giant-char");
    if (giantChars.length) {
      window.gsap.from(giantChars, {
        yPercent: 105, duration: 1.0, stagger: 0.08, ease: "power4.out", clearProps: "transform",
        scrollTrigger: { trigger: ".footer-giant", start: "top 96%", end: "bottom 96%", scrub: 0.7 },
      });
    }
  }

  initManifesto();
  updateCalc(false);
  renderNiche("dental", false);
  updateScrollChrome();
  setupGsapChoreography();
})();
