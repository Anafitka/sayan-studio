/* AKSI Vantage 3D Architectural Point Cloud Engine (pure measured points, luminous scan sweep, interactive layer controls) */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Shared layer state controllable live from Section 2 switches
  const layerState = {
    structure: true,
    geo: true,
    mobile: true,
    found: true,
  };

  function generateArchitecturalCloud(seed = 1) {
    let s = seed >>> 0;
    const rand = () => {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };

    const pts = [];

    // Layer 0: Base terrain & spatial topography plane (quiet measured density)
    for (let i = 0; i < 6800; i++) {
      const gx = (rand() - 0.5) * 2.5;
      const gz = (rand() - 0.5) * 2.1;
      const wave =
        Math.sin(gx * 2.2) * Math.cos(gz * 1.9) * 0.065 +
        Math.sin(gx * 5.1 + gz * 3.2) * 0.018;
      // Stepped architectural terrace terrace contour
      const terrace = Math.round(wave * 18) / 18;
      const y = -0.34 + wave * 0.65 + terrace * 0.35 + (rand() - 0.5) * 0.009;
      pts.push({ x: gx, y, z: gz, layer: "structure", elev: 0.15 + (y + 0.45) * 0.7 });
    }

    // Helper: sample crisp 3D point-cloud prism/wireframe volume (points ONLY, zero lines!)
    function addBoxVolume(cx, cy, cz, sx, sy, sz, count, layer, elevBase) {
      for (let i = 0; i < count; i++) {
        const edgeBias = rand();
        let x, y, z;
        if (edgeBias < 0.68) {
          // Concentrate along 12 edges so structure reads like a real LiDAR scan
          const e = Math.floor(rand() * 12);
          const t = rand() - 0.5;
          const jx = (rand() - 0.5) * 0.012;
          const jy = (rand() - 0.5) * 0.012;
          const jz = (rand() - 0.5) * 0.012;
          if (e < 4) {
            x = cx + t * sx + jx;
            y = cy + ((e & 1) ? 0.5 : -0.5) * sy + jy;
            z = cz + ((e & 2) ? 0.5 : -0.5) * sz + jz;
          } else if (e < 8) {
            x = cx + ((e & 1) ? 0.5 : -0.5) * sx + jx;
            y = cy + t * sy + jy;
            z = cz + ((e & 2) ? 0.5 : -0.5) * sz + jz;
          } else {
            x = cx + ((e & 1) ? 0.5 : -0.5) * sx + jx;
            y = cy + ((e & 2) ? 0.5 : -0.5) * sy + jy;
            z = cz + t * sz + jz;
          }
        } else {
          // Sample surface faces thinly
          const f = Math.floor(rand() * 6);
          const u = (rand() - 0.5);
          const v = (rand() - 0.5);
          if (f === 0 || f === 1) {
            x = cx + (f === 0 ? 0.5 : -0.5) * sx;
            y = cy + u * sy;
            z = cz + v * sz;
          } else if (f === 2 || f === 3) {
            x = cx + u * sx;
            y = cy + (f === 2 ? 0.5 : -0.5) * sy;
            z = cz + v * sz;
          } else {
            x = cx + u * sx;
            y = cy + v * sy;
            z = cz + (f === 4 ? 0.5 : -0.5) * sz;
          }
        }
        pts.push({ x, y, z, layer, elev: elevBase + ((y - (cy - sy * 0.5)) / Math.max(sy, 0.01)) * 0.4 });
      }
    }

    // Layer 1 (structure): Main architectural studio block & tiered plinth
    addBoxVolume(-0.22, -0.14, -0.05, 0.72, 0.36, 0.56, 1550, "structure", 0.42);
    addBoxVolume(-0.22, 0.08, -0.05, 0.46, 0.16, 0.38, 720, "structure", 0.62);

    // Layer 2 (geo): Tall vertical beacon tower & structured schema gantry (resembles crane/mast in Vantage)
    addBoxVolume(0.18, 0.18, -0.28, 0.11, 0.96, 0.11, 980, "geo", 0.72);
    addBoxVolume(0.32, 0.58, -0.28, 0.86, 0.08, 0.09, 760, "geo", 0.88);
    addBoxVolume(-0.18, 0.58, -0.28, 0.24, 0.07, 0.08, 280, "geo", 0.84);

    // Layer 3 (mobile): Outer perimeter calibration frame & secondary modular node
    addBoxVolume(-0.52, -0.24, 0.46, 0.36, 0.18, 0.24, 620, "mobile", 0.52);
    addBoxVolume(0.46, -0.25, 0.34, 0.42, 0.14, 0.28, 560, "mobile", 0.48);
    for (let i = 0; i < 650; i++) {
      const angle = (i / 650) * Math.PI * 2;
      const rad = 0.94 + (rand() - 0.5) * 0.025;
      pts.push({
        x: Math.cos(angle) * rad,
        y: -0.33 + (rand() - 0.5) * 0.01,
        z: Math.sin(angle) * rad * 0.82,
        layer: "mobile",
        elev: 0.45,
      });
    }

    // Layer 4 (found — chromatic lime signal): Detected gaps / verified fix mound on right flank
    for (let i = 0; i < 1100; i++) {
      const r = Math.sqrt(rand()) * 0.32;
      const a = rand() * Math.PI * 2;
      const x = 0.68 + Math.cos(a) * r;
      const z = -0.02 + Math.sin(a) * r * 0.85;
      const dome = Math.max(0, 1 - (r / 0.32) * (r / 0.32));
      const y = -0.31 + dome * 0.22 + (rand() - 0.5) * 0.012;
      pts.push({ x, y, z, layer: "found", elev: 0.95 });
    }

    return pts;
  }

  const sharedPoints = generateArchitecturalCloud(202612);

  function mountCloud(canvas, opts) {
    if (!canvas) return null;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return null;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let visible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((clientX - rect.left) / rect.width) - 0.5;
      const ny = ((clientY - rect.top) / rect.height) - 0.5;
      targetTiltY = nx * 0.24;
      targetTiltX = ny * 0.14;
    };

    canvas.addEventListener("pointermove", (e) => onPointer(e.clientX, e.clientY), { passive: true });
    canvas.addEventListener("pointerleave", () => { targetTiltX = 0; targetTiltY = 0; });
    canvas.addEventListener("touchmove", (e) => {
      if (e.touches && e.touches[0]) onPointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      }, { threshold: 0.05 });
      io.observe(canvas);
    }

    resize();
    window.addEventListener("resize", resize);

    const start = performance.now();

    function draw(now) {
      if (visible || reduced) {
        const elapsed = reduced ? 3.4 : (now - start) * 0.001;
        tiltX += (targetTiltX - tiltX) * 0.07;
        tiltY += (targetTiltY - tiltY) * 0.07;

        // Slow measured rotation (1 revolution per 120 seconds per Vantage spec)
        const yaw = opts.baseYaw + (reduced ? 0 : elapsed * ((Math.PI * 2) / 120)) + tiltY;
        const pitch = opts.basePitch + tiltX;
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);
        const cosP = Math.cos(pitch);
        const sinP = Math.sin(pitch);

        // Luminous diagonal scan sweep every 7 seconds
        const sweepCycle = (elapsed % 7.0) / 7.0;
        const easeSweep = sweepCycle < 0.5
          ? 2 * sweepCycle * sweepCycle
          : 1 - Math.pow(-2 * sweepCycle + 2, 2) / 2;
        const sweepPos = -1.6 + easeSweep * 3.2;

        ctx.clearRect(0, 0, width, height);

        const cx = width * opts.centerX;
        const cy = height * opts.centerY;
        const focal = Math.min(width, height) * opts.scale;
        const camDist = 3.15;

        for (let i = 0; i < sharedPoints.length; i++) {
          const p = sharedPoints[i];
          if (opts.respectLayers && !layerState[p.layer]) continue;

          // Rotate Y then X
          const rx = p.x * cosY - p.z * sinY;
          const rz0 = p.x * sinY + p.z * cosY;
          const ry = p.y * cosP - rz0 * sinP;
          const rz = p.y * sinP + rz0 * cosP;

          const depth = camDist + rz;
          if (depth < 0.8) continue;

          const inv = focal / depth;
          const sx = cx + rx * inv;
          const sy = cy - ry * inv;

          if (sx < 0 || sx > width || sy < 0 || sy > height) continue;

          // Edge fade cleanly into paper ground
          const ex = Math.min(sx / (width * 0.14), (width - sx) / (width * 0.14), 1);
          const ey = Math.min(sy / (height * 0.14), (height - sy) / (height * 0.14), 1);
          const edgeFade = Math.max(0, Math.min(ex, ey));

          // Depth attenuation
          const depthAlpha = Math.max(0.18, Math.min(1, 1.38 - depth * 0.27));

          // Sweep plane proximity (diagonal slice across x + z*0.55)
          const dSweep = Math.abs((p.x + p.z * 0.55) - sweepPos);
          const sweepBoost = dSweep < 0.18 ? (1 - dSweep / 0.18) : 0;

          const size = Math.max(0.85, Math.min(2.1, (2.7 / depth) + sweepBoost * 0.45));
          const alpha = Math.min(1, (0.28 + p.elev * 0.55 + sweepBoost * 0.45) * depthAlpha * edgeFade);

          if (p.layer === "found") {
            // Vantage chromatic lime signal (found / measured)
            const r = Math.round(188 + sweepBoost * 36);
            const g = Math.round(236 + sweepBoost * 16);
            const b = Math.round(62 + sweepBoost * 50);
            ctx.fillStyle = `rgba(${r},${g},${b},${Math.min(1, alpha * 1.15).toFixed(3)})`;
          } else {
            // Pale steel ramp (--point-lo -> --point-mid -> --point-hi)
            const l = Math.min(1, p.elev * 0.72 + sweepBoost * 0.62);
            const r = Math.round(92 + l * 144);
            const g = Math.round(112 + l * 132);
            const b = Math.round(138 + l * 112);
            ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
          }

          ctx.fillRect(sx, sy, size, size);
        }
      }

      if (!reduced) requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
    return { redraw: () => draw(performance.now()) };
  }

  const heroCloud = mountCloud(document.getElementById("aksi-cloud"), {
    baseYaw: -0.58,
    basePitch: 0.42,
    centerX: 0.52,
    centerY: 0.56,
    scale: 1.18,
    respectLayers: false,
  });

  const layersCloud = mountCloud(document.getElementById("aksi-layers-cloud"), {
    baseYaw: -0.78,
    basePitch: 0.48,
    centerX: 0.5,
    centerY: 0.54,
    scale: 1.14,
    respectLayers: true,
  });

  window.aksiCloudLayers = {
    set(layer, on) {
      if (layer in layerState) {
        layerState[layer] = Boolean(on);
        if (reduced && layersCloud) layersCloud.redraw();
      }
    },
    get() {
      return { ...layerState };
    },
  };
})();
