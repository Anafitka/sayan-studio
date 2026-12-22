/* AKSI Real-Time WebGL Liquid Obsidian & Optical Glass Shader (60fps, zero dependencies) */
(() => {
  const canvas = document.getElementById("aksi-webgl");
  if (!canvas) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) {
    canvas.style.background =
      "radial-gradient(ellipse 80% 60% at 50% 25%, rgba(0,130,251,0.28), #040509 70%)";
    return;
  }

  const vsSource = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fsSource = `
    precision highp float;
    varying vec2 v_uv;
    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_mouse;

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
      float a = 0.52;
      mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
      for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = rot * p * 2.02 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
      vec2 uv = (v_uv - 0.5) * aspect;
      vec2 m = (u_mouse - 0.5) * aspect;

      float t = u_time * 0.22;

      // Liquid glass domain warping (Meta / Apple optical fluid ribbons)
      vec2 q = vec2(
        fbm(uv * 1.45 + vec2(t * 0.7, -t * 0.4)),
        fbm(uv * 1.45 + vec2(-t * 0.5, t * 0.8) + vec2(4.2, 1.3))
      );

      float mousePull = exp(-length(uv - m) * 2.1) * 0.35;
      vec2 r = vec2(
        fbm(uv * 1.9 + 2.2 * q + vec2(t * 0.4, 1.8) + (uv - m) * mousePull),
        fbm(uv * 1.9 + 2.2 * q + vec2(-t * 0.35, 3.1) - (uv - m) * mousePull)
      );

      float f = fbm(uv * 1.6 + 2.0 * r);

      // Compute sharp specular caustics from gradient
      float fDx = fbm((uv + vec2(0.015, 0.0)) * 1.6 + 2.0 * r);
      float fDy = fbm((uv + vec2(0.0, 0.015)) * 1.6 + 2.0 * r);
      vec3 normal = normalize(vec3((f - fDx) * 14.0, (f - fDy) * 14.0, 1.0));
      vec3 lightDir = normalize(vec3(m.x * 1.3 + 0.35, -m.y * 1.3 + 0.55, 0.9));
      float spec = pow(max(dot(normal, lightDir), 0.0), 18.0);
      float rim = pow(1.0 - max(normal.z, 0.0), 2.4);

      // Pure obsidian + Meta optical cobalt + cold titanium silver (ZERO purple slop)
      vec3 obsidian = vec3(0.016, 0.020, 0.032);
      vec3 deepSapphire = vec3(0.015, 0.14, 0.38);
      vec3 metaBlue = vec3(0.0, 0.51, 0.98);
      vec3 iceSilver = vec3(0.76, 0.88, 1.0);

      vec3 col = mix(obsidian, deepSapphire, smoothstep(0.24, 0.76, f));
      col = mix(col, metaBlue, smoothstep(0.45, 0.90, length(r)) * 0.65);
      col += iceSilver * spec * 0.55;
      col += metaBlue * rim * 0.42;

      // Interactive pointer light halo
      float halo = exp(-length(uv - m) * 3.0);
      col += vec3(0.05, 0.38, 0.85) * halo * 0.32;

      // Vignette to blend cleanly into page obsidian #040508
      float vig = smoothstep(1.25, 0.25, length(uv * vec2(0.85, 1.05)));
      col *= (0.35 + 0.65 * vig);
      col = mix(col, vec3(0.016, 0.020, 0.031), smoothstep(0.68, 1.0, 1.0 - v_uv.y));

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const posLoc = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "u_res");
  const uTime = gl.getUniformLocation(prog, "u_time");
  const uMouse = gl.getUniformLocation(prog, "u_mouse");

  let mx = 0.62, my = 0.42, tx = 0.62, ty = 0.42;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function updatePointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    tx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    ty = Math.max(0, Math.min(1, 1.0 - (clientY - rect.top) / rect.height));
  }

  window.addEventListener("pointermove", (e) => updatePointer(e.clientX, e.clientY), { passive: true });
  window.addEventListener("pointerdown", (e) => updatePointer(e.clientX, e.clientY), { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  resize();
  window.addEventListener("resize", resize);

  const start = performance.now();
  function frame(now) {
    resize();
    mx += (tx - mx) * 0.055;
    my += (ty - my) * 0.055;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, reduced ? 4.2 : (now - start) * 0.001);
    gl.uniform2f(uMouse, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (!reduced) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
