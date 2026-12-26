/**
 * Kulikov (Кондитерский дом «Куликовский») — Real-Time Royal Velvet Plum & Molten Gold Silk Shader
 * Renders a domain-warped FBM liquid silk canvas into #kulikov-webgl inside .hero.
 * Exposes window.kulikovSetHeroTint([r, g, b]) for smooth per-cake ambient highlight crossfades.
 */
(function initKulikovWebGLModule() {
  "use strict";

  const DEFAULT_TINT = Object.freeze([0.62, 0.22, 0.72]);
  const SERENE_STATIC_TIME = 14.5;
  const MIN_DPR_SCALE = 0.55;
  const MAX_DPR_SCALE = 1.0;
  const DPR_FACTOR = 0.6;

  const VERTEX_SHADER_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAGMENT_SHADER_SRC = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif

    varying vec2 v_uv;

    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_mouse;
    uniform vec2 u_vel;
    uniform float u_velMag;
    uniform vec3 u_tint;

    const mat2 FBM_ROT = mat2(0.80, 0.60, -0.60, 0.80);

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float valueNoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);

      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));

      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbm(vec2 p) {
      float value = 0.0;
      float amp = 0.52;
      for (int i = 0; i < 4; i++) {
        value += amp * valueNoise(p);
        p = FBM_ROT * p * 2.03 + vec2(17.1, 31.7);
        amp *= 0.50;
      }
      return value;
    }

    void main() {
      vec2 minDim = vec2(max(min(u_res.x, u_res.y), 1.0));
      vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / minDim * 1.75;
      vec2 mouseP = ((u_mouse * u_res) - 0.5 * u_res) / minDim * 1.75;

      float t = u_time * 0.14;

      // Gentle glossy cursor ripple displaced by smoothed pointer velocity
      vec2 toMouse = p - mouseP;
      float distSq = dot(toMouse, toMouse);
      float mouseGlow = exp(-distSq * 3.4);
      float rippleWave = sin(sqrt(distSq + 0.0001) * 11.0 - u_time * 3.2) * exp(-distSq * 4.2);
      vec2 pointerWarp = (u_vel * 0.55 + normalize(toMouse + vec2(0.0001)) * rippleWave * 0.11 * u_velMag) * mouseGlow;

      // Double domain-warped FBM liquid silk coordinates
      vec2 q = vec2(
        fbm(p + vec2(0.0, 0.0) + vec2(t * 0.65, -t * 0.38)),
        fbm(p + vec2(5.2, 1.3) + vec2(-t * 0.42, t * 0.52))
      );

      vec2 r = vec2(
        fbm(p + 2.65 * q + vec2(1.7, 9.2) + vec2(t * 0.58, t * 0.34) + pointerWarp),
        fbm(p + 2.65 * q + vec2(8.3, 2.8) + vec2(-t * 0.48, t * 0.41) - pointerWarp * 0.65)
      );

      float f = fbm(p + 2.35 * r);

      // Anisotropic velvet fold luster
      float fold = clamp((f * 0.68 + length(q) * 0.24 + r.y * 0.18), 0.0, 1.0);
      float silkCrest = pow(max(1.0 - abs(f * 2.0 - 1.0), 0.0001), 2.4);

      // Official Kulikov royal plum & molten honey-gold silk palette
      vec3 deepPlum     = vec3(0.106, 0.024, 0.184); // #1B062F
      vec3 royalPlum    = vec3(0.227, 0.043, 0.400); // #3A0B66
      vec3 velvetViolet = vec3(0.420, 0.145, 0.541); // #6B258A
      vec3 honeyGold    = vec3(0.949, 0.757, 0.306); // #F2C14E

      vec3 col = mix(deepPlum, royalPlum, smoothstep(0.18, 0.78, fold));
      col = mix(col, velvetViolet, smoothstep(0.42, 0.92, f) * (0.48 + 0.38 * silkCrest));

      // Ambient per-cake signature tint aura (stronger behind right-side cake stage)
      float stageBias = smoothstep(0.12, 0.95, v_uv.x) * (0.45 + 0.55 * smoothstep(0.05, 0.85, v_uv.y));
      float tintMask = smoothstep(0.28, 0.88, r.x) * (0.14 + 0.24 * stageBias);
      col = mix(col, mix(velvetViolet, u_tint, 0.72), tintMask);

      // Delicate shimmering honey-gold filigree veins woven through the silk folds
      float veinPrimary = pow(max(1.0 - abs(f - 0.55) * 7.8, 0.0001), 3.6);
      float veinSecondary = pow(max(1.0 - abs(r.x - 0.57) * 7.0, 0.0001), 4.2);
      float shimmer = 0.64 + 0.36 * sin(u_time * 0.85 + (q.x * 4.5 - r.y * 3.8));
      float goldVeins = (veinPrimary * 0.42 + veinSecondary * 0.24) * shimmer * smoothstep(0.22, 0.86, fold);

      // Glossy cursor velocity highlight ripple
      float cursorSheen = mouseGlow * (0.07 + 0.28 * u_velMag) * (0.45 + 0.55 * silkCrest);
      vec3 rippleTint = mix(honeyGold, u_tint, 0.35);

      col += honeyGold * goldVeins * 0.72;
      col += rippleTint * cursorSheen;

      // Soft typographic contrast vignette (keeps left copy deeply legible)
      float leftReadability = smoothstep(0.0, 0.52, v_uv.x);
      float edgeVignette = 1.0 - 0.34 * dot(v_uv - 0.5, v_uv - 0.5) * 2.2;
      col *= mix(0.76, 1.0, leftReadability) * clamp(edgeVignette, 0.62, 1.05);

      // Micro-dither to prevent 8-bit banding in deep plum shadows
      float dither = (hash21(gl_FragCoord.xy + fract(u_time)) - 0.5) / 255.0;
      col = clamp(col + dither, 0.0, 1.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  /**
   * Parses and normalizes an RGB tint input ([r, g, b] in 0..1 or 0..255, or CSV string).
   * Always returns a fresh 3-element float tuple or null if invalid.
   */
  function normalizeTint(input) {
    let raw = null;
    if (Array.isArray(input) && input.length >= 3) {
      raw = [Number(input[0]), Number(input[1]), Number(input[2])];
    } else if (typeof input === "string") {
      const parts = input.split(",").map((part) => Number(part.trim()));
      if (parts.length >= 3) {
        raw = [parts[0], parts[1], parts[2]];
      }
    }

    if (!raw || raw.some((v) => !Number.isFinite(v))) {
      return null;
    }

    const usesByteScale = raw.some((v) => v > 1.0);
    return raw.map((v) => {
      const scaled = usesByteScale ? v / 255.0 : v;
      return Math.min(1.0, Math.max(0.0, scaled));
    });
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) {
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(gl, vertSrc, fragSrc) {
    const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      return null;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      return null;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    gl.deleteShader(vert);
    gl.deleteShader(frag);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    return program;
  }

  function setupGeometry(gl, program) {
    const quadVertices = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1
    ]);

    const buffer = gl.createBuffer();
    if (!buffer) {
      return null;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, "a_pos");
    if (posLoc < 0) {
      gl.deleteBuffer(buffer);
      return null;
    }
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    return buffer;
  }

  function getUniformLocations(gl, program) {
    return {
      res: gl.getUniformLocation(program, "u_res"),
      time: gl.getUniformLocation(program, "u_time"),
      mouse: gl.getUniformLocation(program, "u_mouse"),
      vel: gl.getUniformLocation(program, "u_vel"),
      velMag: gl.getUniformLocation(program, "u_velMag"),
      tint: gl.getUniformLocation(program, "u_tint")
    };
  }

  function createInitialState(reducedMotion) {
    return {
      time: reducedMotion ? SERENE_STATIC_TIME : 0,
      lastTimestamp: 0,
      rafId: 0,
      isHeroVisible: true,
      isPageVisible: !document.hidden,
      isContextLost: false,
      reducedMotion,
      width: 0,
      height: 0,
      mouse: [0.72, 0.50],
      targetMouse: [0.72, 0.50],
      prevTargetMouse: [0.72, 0.50],
      vel: [0.0, 0.0],
      velMag: 0.0,
      tint: [...DEFAULT_TINT],
      targetTint: [...DEFAULT_TINT]
    };
  }

  function computeScaledSize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const cssWidth = Math.max(1, Math.round(rect.width || window.innerWidth || 1280));
    const cssHeight = Math.max(1, Math.round(rect.height || window.innerHeight || 720));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = Math.min(MAX_DPR_SCALE, Math.max(MIN_DPR_SCALE, dpr * DPR_FACTOR));
    return {
      width: Math.max(1, Math.round(cssWidth * scale)),
      height: Math.max(1, Math.round(cssHeight * scale))
    };
  }

  function initKulikovWebGL() {
    // Always expose a safe global tint hook even if canvas or WebGL is unavailable
    let tintUpdater = function noopSetHeroTint() {};
    window.kulikovSetHeroTint = function kulikovSetHeroTint(rgb) {
      tintUpdater(rgb);
    };

    const canvas = document.getElementById("kulikov-webgl");
    if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
      return;
    }

    const heroEl = canvas.closest(".hero") || canvas.parentElement || document.body;
    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)") ?? null;

    const contextAttrs = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: "low-power"
    };

    const gl = canvas.getContext("webgl", contextAttrs) || canvas.getContext("experimental-webgl", contextAttrs);
    if (!gl) {
      canvas.style.display = "none";
      return;
    }

    let program = null;
    let uniforms = null;
    const state = createInitialState(Boolean(motionQuery?.matches));

    function initPipeline() {
      program = createProgram(gl, VERTEX_SHADER_SRC, FRAGMENT_SHADER_SRC);
      if (!program) {
        return false;
      }
      gl.useProgram(program);
      if (!setupGeometry(gl, program)) {
        return false;
      }
      uniforms = getUniformLocations(gl, program);
      return true;
    }

    if (!initPipeline()) {
      canvas.style.display = "none";
      return;
    }

    function resizeCanvas() {
      if (state.isContextLost) {
        return;
      }
      const next = computeScaledSize(canvas);
      if (next.width !== state.width || next.height !== state.height) {
        state.width = next.width;
        state.height = next.height;
        canvas.width = next.width;
        canvas.height = next.height;
        gl.viewport(0, 0, next.width, next.height);
      }
      if (state.reducedMotion) {
        drawFrame(0);
      }
    }

    function drawFrame(dtSeconds) {
      if (state.isContextLost || !program || !uniforms) {
        return;
      }

      const clampedDt = Math.min(Math.max(dtSeconds, 0), 0.05);
      if (!state.reducedMotion) {
        state.time += clampedDt;
      }

      const lerpAlpha = state.reducedMotion ? 1.0 : 1.0 - Math.exp(-clampedDt * 3.2);
      const mouseAlpha = state.reducedMotion ? 1.0 : 1.0 - Math.exp(-clampedDt * 5.5);
      const velDecay = state.reducedMotion ? 0.0 : Math.exp(-clampedDt * 4.5);

      state.tint = [
        state.tint[0] + (state.targetTint[0] - state.tint[0]) * lerpAlpha,
        state.tint[1] + (state.targetTint[1] - state.tint[1]) * lerpAlpha,
        state.tint[2] + (state.targetTint[2] - state.tint[2]) * lerpAlpha
      ];

      state.mouse = [
        state.mouse[0] + (state.targetMouse[0] - state.mouse[0]) * mouseAlpha,
        state.mouse[1] + (state.targetMouse[1] - state.mouse[1]) * mouseAlpha
      ];

      state.vel = [state.vel[0] * velDecay, state.vel[1] * velDecay];
      state.velMag *= velDecay;

      gl.useProgram(program);
      gl.uniform2f(uniforms.res, state.width, state.height);
      gl.uniform1f(uniforms.time, state.time);
      gl.uniform2f(uniforms.mouse, state.mouse[0], state.mouse[1]);
      gl.uniform2f(uniforms.vel, state.vel[0], state.vel[1]);
      gl.uniform1f(uniforms.velMag, Math.min(1.0, state.velMag));
      gl.uniform3f(uniforms.tint, state.tint[0], state.tint[1], state.tint[2]);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function stopLoop() {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      state.lastTimestamp = 0;
    }

    function tick(timestamp) {
      state.rafId = 0;
      if (state.reducedMotion || !state.isHeroVisible || !state.isPageVisible || state.isContextLost) {
        return;
      }
      const dt = state.lastTimestamp ? (timestamp - state.lastTimestamp) / 1000 : 1 / 60;
      state.lastTimestamp = timestamp;
      drawFrame(dt);
      state.rafId = requestAnimationFrame(tick);
    }

    function syncLoopState() {
      if (state.reducedMotion) {
        stopLoop();
        state.time = SERENE_STATIC_TIME;
        drawFrame(0);
        return;
      }
      if (state.isHeroVisible && state.isPageVisible && !state.isContextLost) {
        if (!state.rafId) {
          state.lastTimestamp = 0;
          state.rafId = requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
      }
    }

    // Expose live tint crossfade setter for hero signature cake switcher
    tintUpdater = function setHeroTint(rgb) {
      const normalized = normalizeTint(rgb);
      if (!normalized) {
        return;
      }
      state.targetTint = normalized;
      if (state.reducedMotion) {
        state.tint = [...normalized];
        drawFrame(0);
      }
    };

    // Smooth pointer velocity ripples inside .hero
    heroEl.addEventListener("pointermove", function onPointerMove(event) {
      if (state.reducedMotion || event.pointerType === "touch") {
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, 1 - (event.clientY - rect.top) / rect.height));

      const dx = nx - state.prevTargetMouse[0];
      const dy = ny - state.prevTargetMouse[1];
      state.prevTargetMouse = [nx, ny];
      state.targetMouse = [nx, ny];

      const speed = Math.min(1.0, Math.hypot(dx, dy) * 18.0);
      state.vel = [
        Math.max(-1, Math.min(1, state.vel[0] * 0.65 + dx * 12.0)),
        Math.max(-1, Math.min(1, state.vel[1] * 0.65 + dy * 12.0))
      ];
      state.velMag = Math.min(1.0, Math.max(state.velMag * 0.8, speed));
    }, { passive: true });

    heroEl.addEventListener("pointerleave", function onPointerLeave() {
      state.targetMouse = [0.72, 0.50];
    }, { passive: true });

    // Resize tracking
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(() => resizeCanvas());
      ro.observe(heroEl);
    } else {
      window.addEventListener("resize", resizeCanvas, { passive: true });
    }

    // Pause GPU loop cleanly whenever .hero scrolls off-screen
    if (typeof IntersectionObserver === "function") {
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) {
            return;
          }
          state.isHeroVisible = entry.isIntersecting;
          syncLoopState();
        },
        { threshold: 0.01 }
      );
      io.observe(heroEl);
    }

    document.addEventListener("visibilitychange", function onVisibilityChange() {
      state.isPageVisible = !document.hidden;
      syncLoopState();
    });

    if (motionQuery?.addEventListener) {
      motionQuery.addEventListener("change", function onMotionChange(event) {
        state.reducedMotion = Boolean(event.matches);
        syncLoopState();
      });
    }

    // Handle GPU context loss/restoration gracefully
    canvas.addEventListener("webglcontextlost", function onContextLost(event) {
      event.preventDefault();
      state.isContextLost = true;
      stopLoop();
    });

    canvas.addEventListener("webglcontextrestored", function onContextRestored() {
      state.isContextLost = false;
      if (initPipeline()) {
        state.width = 0;
        state.height = 0;
        resizeCanvas();
        syncLoopState();
      }
    });

    resizeCanvas();
    syncLoopState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initKulikovWebGL, { once: true });
  } else {
    initKulikovWebGL();
  }
})();
