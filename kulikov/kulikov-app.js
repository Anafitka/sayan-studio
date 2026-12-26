/**
 * Kulikov Unslopped Interactive Engine
 * Restraint-first motion (single ease curve, zero loops, zero parallax, zero hover scale).
 */
(function initKulikovClean() {
  "use strict";

  document.documentElement.classList.add("js");
  const WA_PHONE = "996556583858";

  const GEO_DATA = {
    kg: {
      title: "Кыргызстан, родина бренда с 1991 года",
      desc: "Головная фабрика в экологически чистом регионе, фирменные магазины, кофейни и доставка по Бишкеку. Сертификация ISO 22000 и Халал.",
      stores: "Фабрика, магазины и кофейни",
      cities: "Бишкек, Ош и регионы КР",
    },
    kz: {
      title: "Казахстан, Алматы и сеть фирменных точек",
      desc: "Фирменные магазины и кофейни Kulikov в Казахстане. Продукция сертифицирована по стандартам ISO 22000 и Халал КЗ.",
      stores: "Фирменные точки, кофейни и Халал КЗ",
      cities: "Алматы и города Казахстана",
    },
    ru: {
      title: "Россия, Новосибирск и дистрибуция в Сибири",
      desc: "Шоковая заморозка сохраняет вкус и нежность десертов до 90 дней без консервантов для поставок в Новосибирск и соседние регионы.",
      stores: "Фирменная розница и дистрибуция",
      cities: "Новосибирск и города Сибири",
    },
  };

  function formatSom(num) {
    return `${String(Math.max(0, Math.round(num))).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} сом`;
  }

  /* 1. Hero Cake Switcher (Clean crossfade, user-controlled, no jarring autoplay) */
  const slides = [...document.querySelectorAll(".hero-slide")];
  const tabs = [...document.querySelectorAll(".flavor-tab")];
  const stageTitle = document.getElementById("stage-title");
  const stageNote = document.getElementById("stage-note");
  const stageIndex = document.getElementById("stage-index");
  let activeSlide = 0;

  function showSlide(idx) {
    if (idx < 0 || idx >= slides.length) return;
    activeSlide = idx;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
    tabs.forEach((t, i) => t.setAttribute("aria-selected", String(i === idx)));
    const cur = slides[idx];
    if (stageTitle) stageTitle.textContent = cur.dataset.title || "";
    if (stageNote) stageNote.textContent = cur.dataset.note || "";
    if (stageIndex) stageIndex.textContent = `0${idx + 1} / 0${slides.length}`;
  }

  tabs.forEach((tab, idx) => tab.addEventListener("click", () => showSlide(idx)));

  const heroStage = document.querySelector(".hero-stage");
  heroStage?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") showSlide((activeSlide + 1) % slides.length);
    if (e.key === "ArrowLeft") showSlide((activeSlide - 1 + slides.length) % slides.length);
  });

  /* 2. Catalogue Category Filter */
  const filterBtns = [...document.querySelectorAll(".filter-btn")];
  const cards = [...document.querySelectorAll(".product-card")];

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      cards.forEach((card) => {
        const visible = cat === "all" || card.dataset.category === cat;
        card.classList.toggle("is-hidden", !visible);
      });
    });
  });

  /* 3. Shopping Bag Drawer (Immutable state updates) */
  let bag = [];
  const bagCountEl = document.getElementById("bag-count");
  const bagListEl = document.getElementById("bag-list");
  const bagTotalEl = document.getElementById("bag-total");
  const bagWaBtn = document.getElementById("bag-wa-btn");
  const drawer = document.getElementById("bag-drawer");
  const backdrop = document.getElementById("bag-backdrop");
  const openBagBtn = document.getElementById("open-bag-btn");
  const closeBagBtn = document.getElementById("close-bag-btn");
  const toastEl = document.getElementById("k-toast");
  let toastTimer = 0;

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderBag() {
    const count = bag.reduce((s, item) => s + item.qty, 0);
    const total = bag.reduce((s, item) => s + item.price * item.qty, 0);
    if (bagCountEl) {
      bagCountEl.textContent = String(count);
      bagCountEl.classList.toggle("has-items", count > 0);
    }
    if (bagTotalEl) bagTotalEl.textContent = formatSom(total);

    if (bagListEl) {
      if (bag.length === 0) {
        bagListEl.innerHTML = `<p class="bag-empty">Корзина пуста. Выберите торт из витрины.</p>`;
      } else {
        bagListEl.innerHTML = bag
          .map(
            (item) => `
          <div class="bag-item">
            <img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.name)}">
            <div>
              <div class="bag-item-name">${escapeHtml(item.name)}</div>
              <div class="bag-item-price">${formatSom(item.price)}</div>
            </div>
            <div class="bag-qty">
              <button type="button" data-qty-id="${escapeHtml(item.id)}" data-delta="-1" aria-label="Уменьшить">-</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-id="${escapeHtml(item.id)}" data-delta="1" aria-label="Увеличить">+</button>
            </div>
          </div>`
          )
          .join("");
      }
    }

    if (bagWaBtn) {
      const msg =
        bag.length === 0
          ? "Здравствуйте, хочу оформить заказ в Kulikov."
          : `Здравствуйте, хочу оформить заказ в Kulikov:\n${bag.map((i) => `- ${i.name} x${i.qty} (${formatSom(i.price * i.qty)})`).join("\n")}\nИтого ориентир: ${formatSom(total)}`;
      bagWaBtn.href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`;
    }
  }

  document.querySelectorAll(".add-bag-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = {
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: Number(btn.dataset.price) || 0,
        img: btn.dataset.img || "assets/real/cake-napoleon-cut.png",
      };
      const exists = bag.find((x) => x.id === item.id);
      bag = exists
        ? bag.map((x) => (x.id === item.id ? { ...x, qty: x.qty + 1 } : x))
        : [...bag, { ...item, qty: 1 }];
      renderBag();
      showToast(`Добавлено: ${item.name}`);
    });
  });

  bagListEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-qty-id]");
    if (!btn) return;
    const id = btn.dataset.qtyId;
    const delta = Number(btn.dataset.delta);
    bag = bag
      .map((x) => (x.id === id ? { ...x, qty: x.qty + delta } : x))
      .filter((x) => x.qty > 0);
    renderBag();
  });

  function setDrawer(open) {
    drawer?.classList.toggle("is-open", open);
    backdrop?.classList.toggle("is-open", open);
    drawer?.setAttribute("aria-hidden", String(!open));
  }

  openBagBtn?.addEventListener("click", () => setDrawer(true));
  closeBagBtn?.addEventListener("click", () => setDrawer(false));
  backdrop?.addEventListener("click", () => setDrawer(false));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawer(false);
  });

  renderBag();

  /* 4. Custom Cake Studio (Real Studio Photo Swapper + Live Ribbon Text) */
  let cakeState = {
    weight: "1.5 кг (8-10 гостей)",
    basePrice: 1999,
    filling: "Наполеон со сгущенкой",
    img: "assets/real/cake-napoleon-cut.png",
    occasion: "Классическое оформление",
    extra: 0,
    inscription: "С днем рождения",
    city: "Бишкек",
  };

  const previewImg = document.getElementById("k-preview-img");
  const ribbonText = document.getElementById("k-ribbon-text");
  const sumWeight = document.getElementById("k-sum-weight");
  const sumFilling = document.getElementById("k-sum-filling");
  const sumOccasion = document.getElementById("k-sum-occasion");
  const sumCity = document.getElementById("k-sum-city");
  const sumPrice = document.getElementById("k-sum-price");
  const cakeWaBtn = document.getElementById("k-wa-btn");
  const inscriptionInput = document.getElementById("k-inscription");

  function renderCakeStudio() {
    const total = cakeState.basePrice + cakeState.extra;
    if (previewImg && previewImg.getAttribute("src") !== cakeState.img) {
      previewImg.style.opacity = "0";
      setTimeout(() => {
        previewImg.src = cakeState.img;
        previewImg.alt = `Основа заказного торта: ${cakeState.filling}`;
        previewImg.style.opacity = "1";
      }, 120);
    }
    if (ribbonText) ribbonText.textContent = cakeState.inscription.trim() || "Без надписи";
    if (sumWeight) sumWeight.textContent = cakeState.weight;
    if (sumFilling) sumFilling.textContent = cakeState.filling;
    if (sumOccasion) sumOccasion.textContent = cakeState.occasion;
    if (sumCity) sumCity.textContent = cakeState.city;
    if (sumPrice) sumPrice.textContent = `от ${formatSom(total)}`;

    if (cakeWaBtn) {
      const msg = [
        "Здравствуйте, хочу заказать торт в Kulikov:",
        `Вес: ${cakeState.weight}`,
        `Начинка: ${cakeState.filling}`,
        `Оформление: ${cakeState.occasion}`,
        `Надпись: ${cakeState.inscription.trim() || "без надписи"}`,
        `Город: ${cakeState.city}`,
        `Ориентир: от ${formatSom(total)}`,
      ].join("\n");
      cakeWaBtn.href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`;
    }
  }

  function bindChips(selector, onPick) {
    const nodes = [...document.querySelectorAll(selector)];
    nodes.forEach((btn) => {
      btn.addEventListener("click", () => {
        nodes.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        onPick(btn);
        renderCakeStudio();
      });
    });
  }

  bindChips("[data-k-weight]", (b) => {
    cakeState = {
      ...cakeState,
      weight: b.dataset.kWeight,
      basePrice: Number(b.dataset.price) || 1999,
    };
  });
  bindChips("[data-k-filling]", (b) => {
    cakeState = {
      ...cakeState,
      filling: b.dataset.kFilling,
      img: b.dataset.img || "assets/real/cake-napoleon-cut.png",
    };
  });
  bindChips("[data-k-occasion]", (b) => {
    cakeState = {
      ...cakeState,
      occasion: b.dataset.kOccasion,
      extra: Number(b.dataset.extra) || 0,
    };
  });
  bindChips("[data-k-city]", (b) => {
    cakeState = {
      ...cakeState,
      city: b.dataset.kCity,
    };
  });

  inscriptionInput?.addEventListener("input", (e) => {
    cakeState = { ...cakeState, inscription: e.target.value };
    renderCakeStudio();
  });

  renderCakeStudio();

  /* 5. Geography Switcher */
  const geoTabs = [...document.querySelectorAll(".geo-tab")];
  const geoTitle = document.getElementById("geo-title");
  const geoDesc = document.getElementById("geo-desc");
  const geoStores = document.getElementById("geo-stores");
  const geoCities = document.getElementById("geo-cities");

  geoTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.geo;
      const data = GEO_DATA[key];
      if (!data) return;
      geoTabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
      if (geoTitle) geoTitle.textContent = data.title;
      if (geoDesc) geoDesc.textContent = data.desc;
      if (geoStores) geoStores.textContent = data.stores;
      if (geoCities) geoCities.textContent = data.cities;
    });
  });

  /* 6. Mobile Menu */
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
