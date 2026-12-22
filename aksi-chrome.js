/* AKSI Real-Time 3D Raymarched Liquid-Chrome Sculpture (60fps WebGL SDF, Scroll-Linked Twist + Intro Settle) */
(() => {
  const canvas = document.getElementById("aksi-chrome");
  if (!canvas) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) return;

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
    uniform float u_press;
    uniform float u_scroll;
    uniform float u_intro;
    uniform float u_shiftX;

    mat2 rot(float a) {
      float s = sin(a), c = cos(a);
      return mat2(c, -s, s, c);
    }

    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    float sdTorus(vec3 p, vec2 t) {
      vec2 q = vec2(length(p.xz) - t.x, p.y);
      return length(q) - t.y;
    }

    float map(vec3 p) {
      float t = u_time * 0.58;
      float scrollSpin = u_scroll * 2.15;
      float introSpin = (1.0 - u_intro) * 1.35;

      // Sculptural twisted liquid-mercury torus core with scroll-linked twist
      vec3 q = p;
      q.xz *= rot(t * 0.48 + scrollSpin + introSpin);
      q.xy *= rot(t * 0.34 + 0.5 + u_scroll * 0.85);
      float twist = sin(q.y * 2.5 + t * 1.15) * (0.15 + u_scroll * 0.16);
      q.xz *= rot(twist);

      float scale = mix(0.68, 1.0, u_intro) + u_scroll * 0.12;
      float d = sdTorus(q / scale, vec2(0.82, 0.25)) * scale;

      // Orbiting liquid-metal droplets that fuse seamlessly via smooth-min
      float spread = 1.0 + u_scroll * 0.45;
      vec3 c1 = vec3(sin(t * 0.92) * 0.72, cos(t * 0.78) * 0.52, cos(t * 0.85) * 0.55) * spread;
      vec3 c2 = vec3(cos(t * 0.72 + 2.1) * 0.78, sin(t * 0.98 + 1.0) * 0.48, sin(t * 0.68) * 0.55) * spread;
      vec3 c3 = vec3(sin(t * 0.58 + 4.2) * 0.56, cos(t * 0.62 + 2.3) * 0.68, cos(t * 0.92 + 1.2) * 0.42) * spread;

      // Pointer-attracted droplet for tactile touch/mouse pull
      vec3 ptr = vec3((u_mouse.x - 0.5) * 1.55, (u_mouse.y - 0.5) * 1.22, 0.34);

      d = smin(d, length(p - c1) - 0.34 * scale, 0.42);
      d = smin(d, length(p - c2) - 0.28 * scale, 0.40);
      d = smin(d, length(p - c3) - 0.24 * scale, 0.38);
      d = smin(d, length(p - ptr) - (0.21 + u_press * 0.09) * scale, 0.50);

      return d;
    }

    vec3 calcNormal(vec3 p) {
      vec2 e = vec2(0.0025, 0.0);
      return normalize(vec3(
        map(p + e.xyy) - map(p - e.xyy),
        map(p + e.yxy) - map(p - e.yxy),
        map(p + e.yyx) - map(p - e.yyx)
      ));
    }

    vec3 studioEnv(vec3 r) {
      vec3 col = vec3(0.025, 0.026, 0.030);

      // Slowly breathing overhead softbox light + side strip
      float lightShift = sin(u_time * 0.4) * 0.14;
      float topBox = smoothstep(0.40, 0.76, r.y) * smoothstep(0.66, 0.05, abs(r.x - lightShift));
      col += vec3(1.18, 1.19, 1.23) * topBox;

      float sideStrip = smoothstep(0.54, 0.92, r.x) * smoothstep(0.55, 0.10, abs(r.y - 0.12));
      col += vec3(0.96, 0.98, 1.03) * sideStrip;

      float warmKey = smoothstep(0.34, 0.88, -r.x) * smoothstep(0.65, 0.10, abs(r.y + 0.18));
      col += vec3(0.65, 0.58, 0.52) * warmKey;

      float horizon = exp(-abs(r.y + 0.06) * 9.2) * 0.36;
      col += vec3(0.76, 0.79, 0.85) * horizon;

      col *= smoothstep(-0.85, -0.05, r.y) * 0.85 + 0.15;
      return col;
    }

    void main() {
      vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
      vec2 uv = (v_uv - 0.5) * aspect;

      float isPortrait = step(u_res.x, u_res.y);
      float desktopShift = mix(u_shiftX, 0.0, isPortrait);
      vec2 framedUv = uv - vec2(desktopShift, isPortrait * 0.13 - u_scroll * 0.22);

      // Camera pulls gently closer as you scroll down (Apple Pro hardware feel)
      float camDist = mix(3.45, 5.15, isPortrait) - u_scroll * 0.65 + (1.0 - u_intro) * 0.7;
      vec3 ro = vec3(0.0, 0.0, camDist);
      vec3 rd = normalize(vec3(framedUv, -1.65));

      float yaw = (u_mouse.x - 0.5) * 0.62 + u_scroll * 0.45;
      float pitch = (u_mouse.y - 0.5) * 0.38 - u_scroll * 0.25;
      ro.xz *= rot(yaw);
      rd.xz *= rot(yaw);
      ro.yz *= rot(pitch);
      rd.yz *= rot(pitch);

      vec3 bg = vec3(0.027, 0.027, 0.032);
      float bgGlow = exp(-dot(framedUv, framedUv) * 2.2) * 0.05;
      vec3 col = bg + vec3(bgGlow, bgGlow * 1.02, bgGlow * 1.06);

      float b = dot(ro, rd);
      float c = dot(ro, ro) - 2.95;
      float disc = b * b - c;

      if (disc > 0.0) {
        float t = max(0.0, -b - sqrt(disc));
        float tMax = -b + sqrt(disc);
        bool hit = false;
        vec3 p = ro;

        for (int i = 0; i < 46; i++) {
          p = ro + rd * t;
          float d = map(p);
          if (d < 0.0022) {
            hit = true;
            break;
          }
          t += d * 0.92;
          if (t > tMax) break;
        }

        if (hit) {
          vec3 n = calcNormal(p);
          vec3 v = -rd;
          vec3 r = reflect(rd, n);

          float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.4);
          vec3 envR = studioEnv(normalize(r + n * 0.030));
          vec3 envG = studioEnv(r);
          vec3 envB = studioEnv(normalize(r - n * 0.030));
          vec3 refl = vec3(envR.r, envG.g, envB.b);

          vec3 baseMetal = vec3(0.045, 0.047, 0.054);
          vec3 keyLight = normalize(vec3(0.65, 0.85, 0.6));
          float spec = pow(max(dot(r, keyLight), 0.0), 40.0);

          col = mix(baseMetal, refl, 0.78 + 0.22 * fresnel);
          col += vec3(1.0, 0.99, 0.97) * spec * 0.68;
          col += vec3(0.90, 0.92, 0.97) * fresnel * 0.36;
        }
      }

      col = col / (col + vec3(0.82));
      col = pow(col, vec3(0.94));
      float vig = smoothstep(1.35, 0.32, length(uv));
      col *= (0.72 + 0.28 * vig) * mix(0.2, 1.0, u_intro);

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
  const uPress = gl.getUniformLocation(prog, "u_press");
  const uScroll = gl.getUniformLocation(prog, "u_scroll");
  const uIntro = gl.getUniformLocation(prog, "u_intro");
  const uShiftX = gl.getUniformLocation(prog, "u_shiftX");
  const shiftX = canvas.dataset.chromeAlign === "right" ? 0.36 : 0.0;

  let mx = 0.56, my = 0.54, tx = 0.56, ty = 0.54;
  let press = 0, targetPress = 0;
  let scrollVal = 0, targetScroll = 0;
  let visible = true;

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

  function updatePtr(x, y) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    tx = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
    ty = Math.max(0, Math.min(1, 1.0 - (y - rect.top) / rect.height));
  }

  function updateScroll() {
    const h = Math.max(window.innerHeight, 1);
    targetScroll = Math.max(0, Math.min(1.2, window.scrollY / h));
  }

  window.addEventListener("pointermove", (e) => updatePtr(e.clientX, e.clientY), { passive: true });
  window.addEventListener("pointerdown", (e) => { targetPress = 1; updatePtr(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener("pointerup", () => { targetPress = 0; }, { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches[0]) {
      targetPress = 1;
      updatePtr(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });
  window.addEventListener("touchend", () => { targetPress = 0; }, { passive: true });
  window.addEventListener("scroll", updateScroll, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.02 }).observe(canvas);
  }

  resize();
  updateScroll();
  window.addEventListener("resize", resize);

  const start = performance.now();
  function frame(now) {
    if (visible || reduced) {
      resize();
      const elapsed = (now - start) * 0.001;
      // Smooth cubic-out intro ramp over 1.25s
      const rawIntro = reduced ? 1.0 : Math.min(1.0, elapsed / 1.25);
      const intro = 1.0 - Math.pow(1.0 - rawIntro, 3.0);

      mx += (tx - mx) * 0.065;
      my += (ty - my) * 0.065;
      press += (targetPress - press) * 0.085;
      scrollVal += (targetScroll - scrollVal) * 0.09;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduced ? 2.4 : elapsed);
      gl.uniform2f(uMouse, mx, my);
      gl.uniform1f(uPress, press);
      gl.uniform1f(uScroll, reduced ? 0.0 : scrollVal);
      gl.uniform1f(uIntro, intro);
      gl.uniform1f(uShiftX, shiftX);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    if (!reduced) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
