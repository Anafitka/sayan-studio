/* AKSI Studio Motion v10: Unified Single-Page 6-Niche Explorer, Dynamic WhatsApp CTAs, Rolling Counter & GSAP Choreography */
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

  // 2. Unified 6-Niche Data & Switcher (All inside the one flagship page!)
  const NICHES = {
    saas: {
      ru: {
        kicker: "Стартапы и IT-проекты",
        heading: "Флагманский лендинг и разметка для Google и ChatGPT",
        desc: "Собираем быстрый сайт с 3D-графикой, четким оффером и полным набором технических файлов для выдачи в поиске и ИИ-ассистентах.",
        items: [
          "Индивидуальный дизайн с 3D-анимацией без конструкторов",
          "Готовый файл /llms.txt, JSON-LD схемы и серверный H1",
          "Чистый легкий код, который открывается моментально с телефона",
        ],
        price: "20 000 - 45 000 сом",
        meta: "Срок 24-72 часа. Оплата на O!Bank, О!Деньги или MBank после превью.",
        cta: "Обсудить проект в WhatsApp",
        href: `${WA_BASE}?text=${encodeURIComponent("Здравствуйте, нужен сайт для IT-проекта или стартапа (AKSI)")}`,
        external: true,
      },
      en: {
        kicker: "US & Global SaaS",
        heading: "Flagship SaaS landing page and AI search GEO",
        desc: "Built for Show HN and Product Hunt launches. Real-time 3D craft, crisp copy hierarchy, and full citation files for ChatGPT and Perplexity.",
        items: [
          "First-fold clarity tested across desktop and 390px mobile",
          "Custom /llms.txt, validated JSON-LD, and SSR H1 verification",
          "Self-contained code shipped without needing CMS or repo access",
        ],
        price: "$49 / $350 to $900",
        meta: "24 hours for Fix Pack, 72 hours for full flagship rebuild. USDC, USDT TRC-20, or SWIFT USD.",
        cta: "Request free audit",
        href: "mailto:oljobaevsayan@gmail.com?subject=AKSI%20SaaS%20Inquiry",
        external: false,
      },
    },
    dental: {
      ru: {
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
        href: `${WA_BASE}?text=${encodeURIComponent("Здравствуйте, хочу бесплатный эскиз сайта для клиники или стоматологии")}`,
        external: true,
      },
      en: {
        kicker: "AI Products & Developer Tools",
        heading: "Technical landing pages that engineers actually trust",
        desc: "Zero marketing fluff or stock blobs. Clean code specimens, clear benchmarks, and server-rendered markup built for Show HN traffic.",
        items: [
          "Developer-first hierarchy with real architecture proof above the fold",
          "Verified SSR H1, Open Graph share cards, and /llms.txt documentation",
          "Fast static delivery that loads cleanly under high Hacker News spikes",
        ],
        price: "$350 to $900",
        meta: "72-hour flagship sprint. Direct SWIFT USD wire transfer or USDC.",
        cta: "Request free preview",
        href: "mailto:oljobaevsayan@gmail.com?subject=AKSI%20AI%20DevTools%20Redesign",
        external: false,
      },
    },
    salon: {
      ru: {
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
        href: `${WA_BASE}?text=${encodeURIComponent("Здравствуйте, хочу бесплатный эскиз сайта для салона красоты")}`,
        external: true,
      },
      en: {
        kicker: "B2B Cloud & Infrastructure",
        heading: "Enterprise-grade visual weight without six-week agency timelines",
        desc: "Sharp sculptural WebGL hero, clear pricing table, and interactive scope logic so technical buyers book a demo or start immediately.",
        items: [
          "Bespoke high-contrast design system with zero generic SaaS templates",
          "Interactive product calculators and clean proof tables",
          "Complete structured SoftwareApplication and FAQPage JSON-LD",
        ],
        price: "$500 to $900",
        meta: "72-hour turnaround. Direct SWIFT USD wire transfer.",
        cta: "Request free preview",
        href: "mailto:oljobaevsayan@gmail.com?subject=AKSI%20B2B%20Cloud%20Redesign",
        external: false,
      },
    },
    auto: {
      ru: {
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
        href: `${WA_BASE}?text=${encodeURIComponent("Здравствуйте, хочу сайт для детейлинга или автосервиса с калькулятором")}`,
        external: true,
      },
      en: {
        kicker: "Web3, Protocols & Fintech",
        heading: "Real-time 3D WebGL launch pages with instant crypto settlement",
        desc: "Custom raymarched 3D visuals, crisp dark-to-light contrast, and ultra-fast static builds ready for token or protocol announcements.",
        items: [
          "Custom real-time 60fps WebGL hero sculpture tuned to your brand",
          "Zero heavy third-party bundles, sub-second mobile paint speed",
          "Instant settlement via USDC (Base or Solana) or USDT TRC-20",
        ],
        price: "$450 to $900",
        meta: "72-hour sprint. Settle directly in USDC or USDT TRC-20.",
        cta: "Request free preview",
        href: "mailto:oljobaevsayan@gmail.com?subject=AKSI%20Web3%20Launch%20Site",
        external: false,
      },
    },
    cafe: {
      ru: {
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
        href: `${WA_BASE}?text=${encodeURIComponent("Здравствуйте, хочу сайт и онлайн QR-меню для кафе или доставки")}`,
        external: true,
      },
      en: {
        kicker: "Consumer & iOS / Android Apps",
        heading: "Apple-grade product showcase pages built for App Store conversion",
        desc: "Kinetic scroll-scrubbed headlines, smooth GSAP choreography, and clean mobile framing that makes your app look flagship before download.",
        items: [
          "Apple-inspired black-to-white narrative rhythm with GSAP motion",
          "Zero-lag 390px mobile layout tuned for social and TikTok clicks",
          "Full MobileApplication schema and clean Open Graph share cards",
        ],
        price: "$350 to $750",
        meta: "48 to 72 hours. USDC, USDT TRC-20, or SWIFT USD.",
        cta: "Request free preview",
        href: "mailto:oljobaevsayan@gmail.com?subject=AKSI%20Mobile%20App%20Landing",
        external: false,
      },
    },
    courses: {
      ru: {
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
        href: `${WA_BASE}?text=${encodeURIComponent("Здравствуйте, хочу сайт для курсов или учебной школы")}`,
        external: true,
      },
      en: {
        kicker: "24-Hour GEO & CRO Fix Pack",
        heading: "Drop-in AI search and conversion fixes without changing your stack",
        desc: "Already have a site? We audit your initial HTML and ship ready-to-paste /llms.txt, JSON-LD, meta tags, and rewritten first-fold copy in 24 hours.",
        items: [
          "Full HTML & GEO scorecard with exact code diffs (like RustForge)",
          "Custom /llms.txt, validated JSON-LD, and social og:image setup",
          "Zero repo or CMS credentials required, 15-minute install guide",
        ],
        price: "$49",
        meta: "24-hour delivery. Settle in USDC (Base or Solana) or USDT TRC-20.",
        cta: "Order $49 Fix Pack",
        href: "mailto:oljobaevsayan@gmail.com?subject=AKSI%2049%20GEO%20Fix%20Pack",
        external: false,
      },
    },
  };

  let currentNiche = "saas";
  const nicheBtns = document.querySelectorAll("[data-niche-btn]");
  const nicheStage = document.getElementById("niche-stage");

  function renderNiche(id, animate = true) {
    if (!NICHES[id] || !nicheStage) return;
    currentNiche = id;
    const lang = document.documentElement.lang === "ru" ? "ru" : "en";
    const data = NICHES[id][lang];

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
      cta.setAttribute("href", data.href);
      if (data.external) {
        cta.setAttribute("target", "_blank");
        cta.setAttribute("rel", "noopener noreferrer");
      } else {
        cta.removeAttribute("target");
        cta.removeAttribute("rel");
      }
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

  // 3. Language Switcher (EN default, ?lang=ru for Bishkek + dynamic WhatsApp hrefs)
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
    const secContact = document.getElementById("footer-secondary-contact");
    if (secContact) secContact.hidden = !isRu;

    renderManifestoWords();
    updateCalc(false);
    renderNiche(isRu && currentNiche === "saas" ? "dental" : (!isRu ? "saas" : currentNiche), false);

    const url = new URL(window.location.href);
    if (isRu) url.searchParams.set("lang", "ru");
    else url.searchParams.delete("lang");
    window.history.replaceState({}, "", url.toString());
    if (hasST) window.ScrollTrigger.refresh();
  }

  langBtns.forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.langBtn)));

  // 4. Apple Keynote Scroll-Scrubbed Word Illumination + Lift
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

  // 5. Dual-Market Live Estimator (US USD Sprint Estimator in EN, Bishkek Detailing Som Calculator in RU)
  const PRICES_RU = {
    sedan: { wash: 5500, polish: 9000, ppf: 22000 },
    suv: { wash: 7000, polish: 11500, ppf: 26000 },
    jeep: { wash: 8500, polish: 14000, ppf: 32000 },
  };
  const PRICES_EN = {
    sedan: { wash: 49, polish: 99, ppf: 149 },
    suv: { wash: 350, polish: 500, ppf: 650 },
    jeep: { wash: 600, polish: 750, ppf: 900 },
  };
  const CLASS_LABELS_RU = { sedan: "Седан", suv: "Кроссовер", jeep: "Внедорожник" };
  const SVC_LABELS_RU = { wash: "Химчистка", polish: "Полировка", ppf: "Бронепленка" };
  const CLASS_LABELS_EN = { sedan: "GEO Fix Pack", suv: "Landing Rebuild", jeep: "3D Flagship" };
  const SVC_LABELS_EN = { wash: "Core Markup", polish: "Interactive UI", ppf: "WebGL + Motion" };
  const TIMES_RU = { wash: "Готово за 5 часов", polish: "Готово за 1 день", ppf: "Готово за 2 дня" };
  const TIMES_EN = { sedan: "Delivered in 24 hours", suv: "Delivered in 48 hours", jeep: "Delivered in 72 hours" };

  let selectedClass = "sedan";
  let selectedSvc = "wash";
  let displayedVal = 49;
  let rollRaf = 0;

  const classBtns = document.querySelectorAll("[data-car-class]");
  const svcBtns = document.querySelectorAll("[data-car-svc]");
  const priceOut = document.getElementById("calc-price");
  const timeOut = document.getElementById("calc-time");
  const calcWaBtn = document.getElementById("calc-wa-btn");

  function formatMoney(val) {
    const isRu = document.documentElement.lang === "ru";
    const num = Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, isRu ? "\u00A0" : ",");
    return isRu ? `${num}\u00A0сом` : `$${num}`;
  }

  function updateCalc(animate = true) {
    const isRu = document.documentElement.lang === "ru";
    const target = isRu ? PRICES_RU[selectedClass][selectedSvc] : PRICES_EN[selectedClass][selectedSvc];

    if (calcWaBtn) {
      if (isRu) {
        const msg = `Здравствуйте, хочу такой же сайт с живым калькулятором для своего бизнеса (пример: ${CLASS_LABELS_RU[selectedClass]}, ${SVC_LABELS_RU[selectedSvc]} - ${target} сом)`;
        calcWaBtn.setAttribute("href", `${WA_BASE}?text=${encodeURIComponent(msg)}`);
        calcWaBtn.setAttribute("target", "_blank");
        calcWaBtn.setAttribute("rel", "noopener noreferrer");
      } else {
        const subj = `AKSI Estimate: ${CLASS_LABELS_EN[selectedClass]} + ${SVC_LABELS_EN[selectedSvc]} ($${target})`;
        const body = `My Website URL: \nSelected scope: ${CLASS_LABELS_EN[selectedClass]} / ${SVC_LABELS_EN[selectedSvc]} ($${target})`;
        calcWaBtn.setAttribute("href", `mailto:oljobaevsayan@gmail.com?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`);
        calcWaBtn.removeAttribute("target");
        calcWaBtn.removeAttribute("rel");
      }
    }

    if (timeOut) {
      timeOut.textContent = isRu ? TIMES_RU[selectedSvc] : TIMES_EN[selectedClass];
      if (animate && hasGsap && !reduced) {
        window.gsap.fromTo(timeOut, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
      }
    }
    if (!priceOut) return;

    if (!animate || reduced || displayedVal === target) {
      displayedVal = target;
      priceOut.textContent = formatMoney(target);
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
      priceOut.textContent = formatMoney(displayedVal);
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

  // 6. RustForge Proof Tabs with Staggered Row Entrance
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

  // 7. Monochrome Titanium Sheen on Detailing Card + Magnetic Buttons (Desktop)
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

  // 8. GSAP Cinema Intro + ScrollTrigger Choreography + Monumental AKSI Wave
  function setupGsapChoreography() {
    if (!hasGsap || reduced) return;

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

    document.querySelectorAll(".work-auto, .work-card, .niche-stage, .workflow-list li, .rails-sheet").forEach((card, idx) => {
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

    const priceRows = document.querySelectorAll(".price-row, .pricing-table tbody tr");
    if (priceRows.length) {
      window.gsap.from(priceRows, {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: priceRows[0].parentElement, start: "top 88%", once: true },
      });
    }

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
    renderNiche("saas", false);
  }
  updateScrollChrome();
  setupGsapChoreography();
})();
