(() => {
  'use strict';

  const reducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
   * 1. Hairline-authentic isometric 4-layer architectural stack on <canvas>
   *    Rules kept: static rest-pose hit areas (01), distance stagger (02),
   *    clamped reach (03), single stroke highlight (04), composed rest (05),
   *    opaque back-to-front construction (06), sleeps offscreen/settled (07),
   *    700ms ease-out tweens + k100/c18 spring (08), rounded two-ring prism
   *    hulls with one crease (09), zero text inside drawing (10).
   * ----------------------------------------------------------------------- */
  function initHairlineStage() {
    const canvas = document.getElementById('hairline-stage');
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const readoutEl = document.getElementById('stage-readout');
    const layerBtns = [...document.querySelectorAll('[data-layer-select]')];

    const W = 148;
    const D = 98;
    const R = 10;
    const H = 6.2;
    const INSET = 2.2;
    const BASE_Z = [0, 30, 60, 90];
    const REST_SHIFT = [
      [-8, 5],
      [-3, 2],
      [2, -1],
      [7, -4],
    ];

    const LAYERS_EN = [
      '04 Semantic HTML and tokens',
      '03 GEO, llms.txt and JSON-LD',
      '02 Typography and spacing grid',
      '01 First fold and primary action',
    ];
    const LAYERS_RU = [
      '04 Семантика HTML и токены',
      '03 GEO, llms.txt и JSON-LD',
      '02 Типографика и сетка ритма',
      '01 Первый экран и целевое действие',
    ];

    let currentLang = 'en';
    let pinnedLayer = null;
    let hoveredLayer = null;
    let activeLayer = 3; // Designed rest focal layer: top plate (01 First fold)

    // Cubic bezier (0.32, 0.72, 0, 1) — Hairline EASE_LIFT
    function solveBezier(t) {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      const x1 = 0.32, y1 = 0.72, x2 = 0.0, y2 = 1.0;
      let u = t;
      for (let i = 0; i < 6; i++) {
        const inv = 1 - u;
        const x = 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
        const dx = 3 * inv * inv * x1 + 6 * inv * u * (x2 - x1) + 3 * u * u * (1 - x2);
        if (Math.abs(dx) < 1e-5) break;
        u = Math.min(1, Math.max(0, u - (x - t) / dx));
      }
      const inv = 1 - u;
      return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
    }

    function makeTween(v, dur = 700) {
      return { from: v, to: v, v, start: 0, dur, delay: 0 };
    }

    function setTween(tw, to, now, delay = 0) {
      if (Math.abs(tw.to - to) < 0.001) return;
      tw.from = evalTween(tw, now);
      tw.to = to;
      tw.start = now;
      tw.delay = delay;
      if (reducedMotion()) {
        tw.from = to;
        tw.v = to;
        tw.delay = 0;
      }
    }

    function evalTween(tw, now) {
      if (reducedMotion()) {
        tw.v = tw.to;
        return tw.to;
      }
      const elapsed = now - tw.start - tw.delay;
      if (elapsed <= 0) {
        tw.v = tw.from;
        return tw.from;
      }
      if (elapsed >= tw.dur) {
        tw.v = tw.to;
        return tw.to;
      }
      tw.v = tw.from + (tw.to - tw.from) * solveBezier(elapsed / tw.dur);
      return tw.v;
    }

    function tweenDone(tw, now) {
      if (reducedMotion()) return true;
      return Math.abs(tw.to - tw.from) < 0.001 || now - tw.start - tw.delay >= tw.dur;
    }

    function makeSpring(x) {
      return { x, v: 0, t: x, k: 100, c: 18 };
    }

    function stepSpring(sp, dt) {
      if (reducedMotion()) {
        sp.x = sp.t;
        sp.v = 0;
        return false;
      }
      const f = -sp.k * (sp.x - sp.t) - sp.c * sp.v;
      sp.v += f * dt;
      sp.x += sp.v * dt;
      if (Math.abs(sp.x - sp.t) < 0.002 && Math.abs(sp.v) < 0.002) {
        sp.x = sp.t;
        sp.v = 0;
        return false;
      }
      return true;
    }

    // Build rounded rectangle ring samples in local plate coords [-W/2..W/2, -D/2..D/2]
    function rrect(x0, y0, x1, y1, rad, steps = 5) {
      const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
      const pts = [];
      const corners = [
        [x1 - r, y0 + r, -Math.PI / 2, 0],
        [x1 - r, y1 - r, 0, Math.PI / 2],
        [x0 + r, y1 - r, Math.PI / 2, Math.PI],
        [x0 + r, y0 + r, Math.PI, Math.PI * 1.5],
      ];
      for (const [cx, cy, a0, a1] of corners) {
        for (let s = 0; s <= steps; s++) {
          const a = a0 + ((a1 - a0) * s) / steps;
          pts.push({
            u: cx + Math.cos(a) * r,
            v: cy + Math.sin(a) * r,
            nu: Math.cos(a),
            nv: Math.sin(a),
          });
        }
      }
      return pts;
    }

    // 2D monotone chain convex hull for smooth rounded prism silhouette
    function convexHull(points) {
      const pts = points.slice().sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]));
      if (pts.length <= 2) return pts;
      const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lower = [];
      for (const p of pts) {
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
          lower.pop();
        }
        lower.push(p);
      }
      const upper = [];
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
          upper.pop();
        }
        upper.push(p);
      }
      upper.pop();
      lower.pop();
      return lower.concat(upper);
    }

    function pointInPoly(px, py, poly) {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], yi = poly[i][1];
        const xj = poly[j][0], yj = poly[j][1];
        const hit = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
        if (hit) inside = !inside;
      }
      return inside;
    }

    const outerRing = rrect(-W / 2, -D / 2, W / 2, D / 2, R, 6);
    const innerRing = rrect(-W / 2 + INSET, -D / 2 + INSET, W / 2 - INSET, D / 2 - INSET, R - INSET, 6);

    // State per plate (0 bottom .. 3 top)
    const plates = [0, 1, 2, 3].map((i) => ({
      i,
      z: makeTween(BASE_Z[i] + (i === 3 ? 6 : 0)),
      ox: makeTween(REST_SHIFT[i][0]),
      oy: makeTween(REST_SHIFT[i][1]),
    }));

    const azSpring = makeSpring(45);
    const elSpring = makeSpring(0.5);

    let cssW = 560;
    let cssH = 440;
    let dpr = 1;
    let visible = true;
    let rafId = 0;
    let lastTime = 0;
    let restPolys = [];
    let palette = {};

    function readPalette() {
      const root = getComputedStyle(document.documentElement);
      palette = {
        fill: root.getPropertyValue('--color-cotton').trim() || '#fbfaf7',
        paper2: root.getPropertyValue('--color-paper-2').trim() || '#eeece7',
        ink: root.getPropertyValue('--color-print').trim() || '#24211f',
        muted: root.getPropertyValue('--color-muted').trim() || '#6c665f',
        rule: root.getPropertyValue('--color-rule').trim() || '#d8d4cd',
        rule2: root.getPropertyValue('--color-rule-2').trim() || '#c4bfb6',
        accent: root.getPropertyValue('--color-accent-2').trim() || '#ba4c32',
      };
    }

    function makeProjector(azDeg, k, scale, cx, cy) {
      const rad = (azDeg * Math.PI) / 180;
      const ca = Math.cos(rad);
      const sa = Math.sin(rad);
      return {
        P(x, y, z) {
          return [
            cx + (x * ca - y * sa) * scale,
            cy + ((x * sa + y * ca) * k - z) * scale,
          ];
        },
        front(sample) {
          return sample.nu * sa + sample.nv * ca > 0.04;
        },
      };
    }

    function computeLayout(azDeg, k) {
      const scale = Math.min(cssW / 302, cssH / 264);
      const cx = cssW * 0.5;
      const cy = cssH * 0.70;
      return { scale, cx, cy, proj: makeProjector(azDeg, k, scale, cx, cy) };
    }

    function computeRestPolys() {
      const { proj } = computeLayout(45, 0.5);
      restPolys = [0, 1, 2, 3].map((i) => {
        const zTop = BASE_Z[i] + H + (i === 3 ? 6 : 0);
        const [rx, ry] = REST_SHIFT[i];
        return outerRing.map((q) => proj.P(q.u + rx, q.v + ry, zTop));
      });
    }

    function updateReadout() {
      const labels = currentLang === 'ru' ? LAYERS_RU : LAYERS_EN;
      if (readoutEl) {
        readoutEl.textContent = labels[activeLayer];
      }
      layerBtns.forEach((btn) => {
        const idx = Number(btn.dataset.layerSelect);
        btn.setAttribute('aria-pressed', String(idx === activeLayer));
      });
    }

    function retargetPlates(focusIdx, isInteractive) {
      const now = performance.now();
      activeLayer = focusIdx;
      updateReadout();

      for (let i = 0; i < 4; i++) {
        const dist = Math.abs(i - focusIdx);
        const delay = dist * 46;
        let tz = BASE_Z[i];
        let tx = REST_SHIFT[i][0];
        let ty = REST_SHIFT[i][1];

        if (!isInteractive) {
          tz = BASE_Z[i] + (i === 3 ? 6 : 0);
        } else if (i === focusIdx) {
          tz = BASE_Z[i] + 15;
          tx = REST_SHIFT[i][0] + 12;
          ty = REST_SHIFT[i][1] - 7;
        } else if (i > focusIdx) {
          tz = BASE_Z[i] + 24;
        } else {
          tz = BASE_Z[i] - 4;
        }

        setTween(plates[i].z, tz, now, delay);
        setTween(plates[i].ox, tx, now, delay);
        setTween(plates[i].oy, ty, now, delay);
      }
      wake();
    }

    function tracePath(pts, close) {
      if (!pts.length) return;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      if (close) ctx.closePath();
    }

    function drawPolyOnPlate(P, ox, oy, z, rectPts, strokeStyle, lineWidth, fillStyle) {
      const screen = rectPts.map((q) => P(q.u + ox, q.v + oy, z));
      tracePath(screen, true);
      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      if (strokeStyle) {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    }

    function drawLineOnPlate(P, ox, oy, z, x0, y0, x1, y1, strokeStyle, lineWidth) {
      const a = P(x0 + ox, y0 + oy, z);
      const b = P(x1 + ox, y1 + oy, z);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }

    function drawDotOnPlate(P, ox, oy, z, x, y, radius, fillStyle) {
      const pt = P(x + ox, y + oy, z);
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], radius, 0, Math.PI * 2);
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }

    // Schematic top-surface geometry unique to each engineering layer (zero text, Rule 10)
    function drawPlateDetails(i, P, ox, oy, zTop, isActive) {
      const primary = isActive ? palette.accent : palette.muted;
      const secondary = palette.rule2;

      if (i === 0) {
        // Layer 04: Semantic HTML & tokens (structured outer frame + corner alignment ticks)
        const insetFrame = rrect(-W / 2 + 12, -D / 2 + 10, W / 2 - 12, D / 2 - 10, 4, 4);
        drawPolyOnPlate(P, ox, oy, zTop, insetFrame, secondary, 0.9, null);
        const cols = [-42, -14, 14, 42];
        for (const cx of cols) {
          drawLineOnPlate(P, ox, oy, zTop, cx, -32, cx, 32, secondary, 0.75);
        }
        drawLineOnPlate(P, ox, oy, zTop, -54, 0, 54, 0, primary, 1.0);
        drawDotOnPlate(P, ox, oy, zTop, -54, -32, 1.8, primary);
        drawDotOnPlate(P, ox, oy, zTop, 54, 32, 1.8, primary);
      } else if (i === 1) {
        // Layer 03: GEO, llms.txt & JSON-LD (three connected structured entity nodes)
        const n1 = rrect(-52, -24, -18, 12, 4, 4);
        const n2 = rrect(-8, -30, 32, -2, 4, 4);
        const n3 = rrect(6, 8, 52, 30, 4, 4);
        drawLineOnPlate(P, ox, oy, zTop, -18, -12, -8, -12, primary, 1.15);
        drawLineOnPlate(P, ox, oy, zTop, 12, -2, 12, 8, primary, 1.15);
        drawLineOnPlate(P, ox, oy, zTop, -34, 12, -34, 20, secondary, 0.9);
        drawLineOnPlate(P, ox, oy, zTop, -34, 20, 6, 20, secondary, 0.9);
        drawPolyOnPlate(P, ox, oy, zTop, n1, primary, 1.0, null);
        drawPolyOnPlate(P, ox, oy, zTop, n2, secondary, 0.95, null);
        drawPolyOnPlate(P, ox, oy, zTop, n3, primary, 1.0, null);
        drawDotOnPlate(P, ox, oy, zTop, -44, -16, 2.0, primary);
        drawDotOnPlate(P, ox, oy, zTop, 0, -22, 1.7, secondary);
        drawDotOnPlate(P, ox, oy, zTop, 14, 16, 2.0, primary);
      } else if (i === 2) {
        // Layer 02: Typography & spacing rhythm (5/7 split measure bars)
        drawLineOnPlate(P, ox, oy, zTop, -10, -34, -10, 34, secondary, 0.85);
        const leftBars = [
          [-56, -24, -22],
          [-56, -14, -18],
          [-56, -4, -30],
          [-56, 12, -24],
          [-56, 22, -36],
        ];
        for (const [x0, y, x1] of leftBars) {
          drawLineOnPlate(P, ox, oy, zTop, x0, y, x1, y, y < 0 ? primary : secondary, y < 0 ? 1.35 : 0.95);
        }
        const rightBox = rrect(2, -28, 56, 28, 4, 4);
        drawPolyOnPlate(P, ox, oy, zTop, rightBox, secondary, 0.95, null);
        drawLineOnPlate(P, ox, oy, zTop, 10, -14, 48, -14, primary, 1.1);
        drawLineOnPlate(P, ox, oy, zTop, 10, -4, 40, -4, secondary, 0.9);
        drawLineOnPlate(P, ox, oy, zTop, 10, 6, 44, 6, secondary, 0.9);
      } else {
        // Layer 01: First fold & primary action (hero split wireframe)
        // Left headline bars + CTA capsule + right focal frame
        drawLineOnPlate(P, ox, oy, zTop, -56, -24, -14, -24, primary, 1.7);
        drawLineOnPlate(P, ox, oy, zTop, -56, -14, -20, -14, primary, 1.7);
        drawLineOnPlate(P, ox, oy, zTop, -56, -2, -24, -2, secondary, 0.95);
        const cta = rrect(-56, 10, -24, 24, 3, 4);
        drawPolyOnPlate(P, ox, oy, zTop, cta, primary, 1.25, null);
        const frame = rrect(-2, -28, 56, 28, 5, 5);
        drawPolyOnPlate(P, ox, oy, zTop, frame, isActive ? primary : secondary, 1.1, null);
        drawDotOnPlate(P, ox, oy, zTop, 27, 0, 2.4, primary);
        drawLineOnPlate(P, ox, oy, zTop, 12, 0, 42, 0, secondary, 0.8);
        drawLineOnPlate(P, ox, oy, zTop, 27, -14, 27, 14, secondary, 0.8);
      }
    }

    function drawFrame(now) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const { proj } = computeLayout(azSpring.x, elSpring.x);
      const { P, front } = proj;

      // Subtle isometric ground footprint shadow outline at z = -12
      const basePts = outerRing.map((q) => P(q.u + REST_SHIFT[0][0], q.v + REST_SHIFT[0][1], -12));
      ctx.save();
      tracePath(basePts, true);
      ctx.fillStyle = palette.paper2;
      ctx.fill();
      ctx.strokeStyle = palette.rule;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([3, 4]);
      ctx.stroke();
      ctx.restore();

      const coords = plates.map((pl) => ({
        i: pl.i,
        z: evalTween(pl.z, now),
        ox: evalTween(pl.ox, now),
        oy: evalTween(pl.oy, now),
      }));

      // Paint back-to-front (plate 0 bottom -> plate 3 top)
      for (let i = 0; i < 4; i++) {
        const c = coords[i];
        const isActive = i === activeLayer;

        // Vertical dashed construction plumb drops behind this plate (from previous plate or ground)
        if (i > 0) {
          const prev = coords[i - 1];
          ctx.save();
          ctx.strokeStyle = isActive ? palette.accent : palette.rule2;
          ctx.lineWidth = isActive ? 0.95 : 0.75;
          ctx.setLineDash([2.5, 3.5]);
          const anchors = [
            [-W / 2 + R, -D / 2 + R],
            [W / 2 - R, -D / 2 + R],
            [-W / 2 + R, D / 2 - R],
          ];
          for (const [ax, ay] of anchors) {
            const p0 = P(ax + prev.ox, ay + prev.oy, prev.z + H);
            const p1 = P(ax + c.ox, ay + c.oy, c.z);
            ctx.beginPath();
            ctx.moveTo(p0[0], p0[1]);
            ctx.lineTo(p1[0], p1[1]);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Two-ring rounded prism hull (Rule 09: rounded silhouette, zero vertical box corners)
        const bot = outerRing.map((q) => P(q.u + c.ox, q.v + c.oy, c.z));
        const top = outerRing.map((q) => P(q.u + c.ox, q.v + c.oy, c.z + H));
        const sil = convexHull(bot.concat(top));

        // Opaque cotton fill occludes everything behind this plate (Rule 06)
        tracePath(sil, true);
        ctx.fillStyle = palette.fill;
        ctx.fill();
        ctx.strokeStyle = isActive ? palette.accent : palette.ink;
        ctx.lineWidth = isActive ? 1.65 : 1.15;
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Single dim inner top crease along front-facing samples (Rule 09)
        const frontCrease = innerRing
          .filter((q) => front(q))
          .map((q) => P(q.u + c.ox, q.v + c.oy, c.z + H));
        if (frontCrease.length > 1) {
          tracePath(frontCrease, false);
          ctx.strokeStyle = palette.rule2;
          ctx.lineWidth = 0.9;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Layer-specific schematic geometry on the top face
        drawPlateDetails(i, P, c.ox, c.oy, c.z + H, isActive);

        // Minimal registration dot at nearest corner rim (Rule 04: coral only on active plate)
        const cornerDot = P(W / 2 - 9 + c.ox, D / 2 - 9 + c.oy, c.z + H);
        ctx.beginPath();
        ctx.arc(cornerDot[0], cornerDot[1], isActive ? 2.4 : 1.6, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? palette.accent : palette.rule2;
        ctx.fill();
      }

      ctx.restore();
    }

    function tick(now) {
      rafId = 0;
      if (!visible) return;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const s1 = stepSpring(azSpring, dt);
      const s2 = stepSpring(elSpring, dt);
      let moving = s1 || s2;
      for (const pl of plates) {
        if (!tweenDone(pl.z, now) || !tweenDone(pl.ox, now) || !tweenDone(pl.oy, now)) {
          moving = true;
        }
      }

      drawFrame(now);
      if (moving && !reducedMotion()) {
        rafId = requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    }

    function wake() {
      if (!visible) return;
      if (reducedMotion()) {
        drawFrame(performance.now());
        return;
      }
      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      cssW = rect.width;
      cssH = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      readPalette();
      computeRestPolys();
      drawFrame(performance.now());
    }

    function handlePointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      // Clamped camera spring response (Rule 03 & 08)
      const nx = Math.max(-1, Math.min(1, (px / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (py / rect.height - 0.5) * 2));
      azSpring.t = 45 - nx * 3.2;
      elSpring.t = 0.5 + ny * 0.032;

      // Static rest-pose hit test top-to-bottom (Rule 01: never test moving geometry)
      let hit = null;
      for (let i = 3; i >= 0; i--) {
        if (restPolys[i] && pointInPoly(px, py, restPolys[i])) {
          hit = i;
          break;
        }
      }

      if (hit !== null && hit !== hoveredLayer) {
        hoveredLayer = hit;
        pinnedLayer = null;
        retargetPlates(hit, true);
      } else if (hit === null && hoveredLayer !== null && pinnedLayer === null) {
        hoveredLayer = null;
        retargetPlates(3, false);
      } else {
        wake();
      }
    }

    function handlePointerLeave() {
      azSpring.t = 45;
      elSpring.t = 0.5;
      hoveredLayer = null;
      if (pinnedLayer === null) {
        retargetPlates(3, false);
      } else {
        wake();
      }
    }

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    layerBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.layerSelect);
        pinnedLayer = idx;
        hoveredLayer = null;
        retargetPlates(idx, true);
      });
    });

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => resize()).observe(canvas);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          if (visible) wake();
        },
        { threshold: 0.05 }
      ).observe(canvas);
    }

    resize();
    updateReadout();

    return {
      setLang(lang) {
        currentLang = lang;
        updateReadout();
      },
    };
  }

  /* --------------------------------------------------------------------------
   * 2. Interactive Tabs (RustForge Before/After, Checker llms.txt/JSON-LD)
   * ----------------------------------------------------------------------- */
  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach((group) => {
      const tabs = [...group.querySelectorAll('[role="tab"]')];
      const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));

      function activate(idx, moveFocus) {
        tabs.forEach((tab, i) => {
          const on = i === idx;
          tab.setAttribute('aria-selected', String(on));
          tab.tabIndex = on ? 0 : -1;
          if (panels[i]) panels[i].hidden = !on;
        });
        if (moveFocus) tabs[idx].focus();
      }

      tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => activate(i, false));
        tab.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            activate((i + 1) % tabs.length, true);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            activate((i - 1 + tabs.length) % tabs.length, true);
          }
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 3. EN / RU Two-Market Language Switcher
   * ----------------------------------------------------------------------- */
  function initLangSwitch(stageApi) {
    const btns = [...document.querySelectorAll('[data-lang-btn]')];
    const translatables = [...document.querySelectorAll('[data-ru]')];
    translatables.forEach((el) => {
      if (!el.dataset.en) el.dataset.en = el.textContent;
    });

    function setLang(lang) {
      document.documentElement.lang = lang;
      btns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.langBtn === lang));
      });
      translatables.forEach((el) => {
        const next = lang === 'ru' ? el.dataset.ru : el.dataset.en;
        if (typeof next === 'string') el.textContent = next;
      });
      if (stageApi) stageApi.setLang(lang);
    }

    btns.forEach((btn) => {
      btn.addEventListener('click', () => setLang(btn.dataset.langBtn));
    });

    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'ru') setLang('ru');
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
   * 4. Local GSAP subtle entrance (visible by default without JS, skipped on
   *    prefers-reduced-motion: reduce)
   * ----------------------------------------------------------------------- */
  function initGsapEntrance() {
    if (reducedMotion() || typeof window.gsap === 'undefined') return;
    const targets = document.querySelectorAll('.hero__copy > *, .stage-card');
    if (!targets.length) return;
    window.gsap.from(targets, {
      y: 8,
      duration: 0.52,
      stagger: 0.055,
      ease: 'power3.out',
      clearProps: 'transform',
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const stageApi = initHairlineStage();
    initTabs();
    initLangSwitch(stageApi);
    initGsapEntrance();
  });
})();
