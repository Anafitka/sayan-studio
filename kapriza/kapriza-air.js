/**
 * Kapriza Living Air — Real-Time WebGL Luminous Cream & Caramel Veil Shader.
 * Inspired by Hallmark Atelier's living air field:
 * - Domain-warped FBM noise drifting upward like warm vanilla steam and cocoa silk
 * - Pointer gently parts the luminous haze
 * - Smoothly crossfades ambient tint when switching signature desserts
 * - Pauses automatically when hero is offscreen or reduced-motion is enabled
 */
(function initKaprizaAir() {
  const canvas = document.getElementById("kapriza-air");
  if (!canvas) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, preserveDrawingBuffer: false });
  if (!gl) return;

  const vertSrc = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fragSrc = `
    precision mediump float;
    varying vec2 v_uv;
    uniform float u_time;
    uniform vec2 u_res;
    uniform vec2 u_mouse;
    uniform float u_mouseEnergy;
    uniform vec3 u_tint;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.03 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 st = gl_FragCoord.xy / u_res.xy;
      float aspect = u_res.x / max(1.0, u_res.y);
      vec2 p = vec2((st.x - 0.5) * aspect, st.y - 0.5) * 1.85;

      // Gentle upward vanilla-steam drift
      float t = u_time * 0.085;
      vec2 q = vec2(
        fbm(p + vec2(0.0, -t * 1.1)),
        fbm(p + vec2(5.2, 1.3 - t * 0.7))
      );

      // Pointer gently parts the warm cream veil
      vec2 m = vec2((u_mouse.x - 0.5) * aspect, (1.0 - u_mouse.y - 0.5)) * 1.85;
      float dist = length(p - m);
      float part = exp(-dist * dist * 3.8) * u_mouseEnergy;
      vec2 push = normalize(p - m + 0.0001) * part * 0.24;

      float f = fbm(p + 1.65 * q + push + vec2(t * 0.25, -t * 0.45));

      vec3 parchment = vec3(0.965, 0.941, 0.910); // #F6F0E8
      vec3 warmCream = vec3(0.933, 0.886, 0.824); // #EEE2D2
      vec3 caramelVeil = mix(vec3(0.865, 0.775, 0.680), u_tint, 0.55);

      vec3 col = mix(parchment, warmCream, smoothstep(0.22, 0.72, f));
      col = mix(col, caramelVeil, smoothstep(0.55, 0.94, f) * 0.42);

      // Soft luminous glow from top-left patisserie window
      float windowGlow = smoothstep(1.25, 0.0, length(st - vec2(0.18, 0.88)));
      col += vec3(0.032, 0.026, 0.018) * windowGlow;

      // Subtle parting brightness near cursor
      col += vec3(0.025, 0.020, 0.015) * part;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  }

  const vs = compile(gl.VERTEX_SHADER, vertSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, "u_time");
  const uRes = gl.getUniformLocation(prog, "u_res");
  const uMouse = gl.getUniformLocation(prog, "u_mouse");
  const uEnergy = gl.getUniformLocation(prog, "u_mouseEnergy");
  const uTint = gl.getUniformLocation(prog, "u_tint");

  let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, energy = 0;
  let curTint = [0.76, 0.59, 0.45];
  let targetTint = [0.76, 0.59, 0.45];
  let visible = true;
  let rafId = 0;
  const startTime = performance.now();

  window.kaprizaSetAirTint = function setAirTint(rgb) {
    if (Array.isArray(rgb) && rgb.length === 3) {
      targetTint = rgb;
      if (reduced) drawFrame(0);
    }
  };

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.55;
    const w = Math.max(320, Math.floor(window.innerWidth * scale));
    const h = Math.max(240, Math.floor(window.innerHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function drawFrame(now) {
    const elapsed = reduced ? 3.2 : (now - startTime) * 0.001;
    mx += (tx - mx) * 0.07;
    my += (ty - my) * 0.07;
    energy *= 0.95;

    for (let i = 0; i < 3; i++) {
      curTint[i] += (targetTint[i] - curTint[i]) * (reduced ? 1 : 0.05);
    }

    gl.uniform1f(uTime, elapsed);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uEnergy, energy);
    gl.uniform3f(uTint, curTint[0], curTint[1], curTint[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!reduced && visible) {
      rafId = requestAnimationFrame(drawFrame);
    } else {
      rafId = 0;
    }
  }

  window.addEventListener("pointermove", (e) => {
    if (reduced) return;
    tx = e.clientX / Math.max(1, window.innerWidth);
    ty = e.clientY / Math.max(1, window.innerHeight);
    energy = Math.min(1, energy + 0.16);
  }, { passive: true });

  window.addEventListener("resize", () => {
    resize();
    if (reduced) drawFrame(0);
  }, { passive: true });

  // Pause shader when hero + manifesto are off screen to save battery
  const observer = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible && !reduced && !rafId) {
      rafId = requestAnimationFrame(drawFrame);
    }
  }, { threshold: 0.01 });

  const heroZone = document.querySelector(".hero");
  if (heroZone) observer.observe(heroZone);

  resize();
  drawFrame(performance.now());
})();
