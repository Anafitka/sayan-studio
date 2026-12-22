/* AKSI Vantage Interactions: Language Switcher, Live 3D Layer Switches, Case Tabs, Scope Explorer */
(() => {
  // 1. Language Switcher (EN default, ?lang=ru for Bishkek/CIS)
  const langBtns = document.querySelectorAll("[data-lang-btn]");
  const i18nEls = document.querySelectorAll("[data-ru]");
  i18nEls.forEach((el) => {
    el.dataset.en = el.textContent;
  });

  function applyLang(lang) {
    const isRu = lang === "ru";
    document.documentElement.lang = isRu ? "ru" : "en";
    langBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.langBtn === (isRu ? "ru" : "en"))));
    i18nEls.forEach((el) => {
      el.textContent = isRu ? el.dataset.ru : el.dataset.en;
    });

    // Keep scope explorer aligned with market currency
    const activeScope = document.querySelector('[data-scope-btn][aria-selected="true"]');
    if (isRu && activeScope && (activeScope.dataset.scopeBtn === "fix" || activeScope.dataset.scopeBtn === "rebuild")) {
      activateScope("clinic");
    } else if (!isRu && activeScope && (activeScope.dataset.scopeBtn === "clinic" || activeScope.dataset.scopeBtn === "auto")) {
      activateScope("fix");
    }

    const url = new URL(window.location.href);
    if (isRu) url.searchParams.set("lang", "ru");
    else url.searchParams.delete("lang");
    window.history.replaceState({}, "", url.toString());
  }

  langBtns.forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.langBtn)));

  // 2. Live 3D Point Cloud Layer Switches
  const layerSwitches = document.querySelectorAll("[data-layer-switch]");
  layerSwitches.forEach((sw) => {
    sw.addEventListener("click", () => {
      const next = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", String(next));
      if (window.aksiCloudLayers) {
        window.aksiCloudLayers.set(sw.dataset.layerSwitch, next);
      }
    });
  });

  // 3. RustForge Proof Tabs (After / Before)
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

  // 4. Interactive Scope & Niche Spec Explorer
  const scopeBtns = document.querySelectorAll("[data-scope-btn]");
  const scopePanels = document.querySelectorAll("[data-scope-panel]");

  function activateScope(id) {
    scopeBtns.forEach((b) => {
      const active = b.dataset.scopeBtn === id;
      b.setAttribute("aria-selected", String(active));
      b.tabIndex = active ? 0 : -1;
    });
    scopePanels.forEach((p) => {
      p.hidden = p.dataset.scopePanel !== id;
    });
  }

  scopeBtns.forEach((b) => {
    b.addEventListener("click", () => activateScope(b.dataset.scopeBtn));
  });

  if (new URLSearchParams(window.location.search).get("lang") === "ru") {
    applyLang("ru");
  }
})();
