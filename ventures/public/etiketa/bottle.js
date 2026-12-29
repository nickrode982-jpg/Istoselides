// The vessel in 3D, wearing the label: a turned shape lit by two studio lamps, in plain WebGL. Drag, swipe or use the arrow keys to turn it.
globalThis.BOTTLE = canvas => {
  const g = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!g) return null;
  const VS = `#version 300 es
in vec3 p; in vec3 n; in vec2 t; in float m; uniform mat4 V; uniform mat3 R; out vec3 N, W; out vec2 T; flat out float M;
void main(){ W = R*p; N = R*n; T = t; M = m; gl_Position = V*vec4(W,1.); }`;
  const FS = `#version 300 es
precision highp float; in vec3 N, W; in vec2 T; flat in float M; uniform sampler2D L; uniform vec3 eye, liquid, cap; uniform float tall; out vec4 o;
// a dark studio with a tall window on the left, a narrow one on the right and light from above
vec3 room(vec3 d){ float a = atan(d.x, d.z), h = d.y; float l = smoothstep(.17,.1,abs(a+.95))*smoothstep(.93,.8,abs(h)); float r = smoothstep(.07,.03,abs(a-1.15))*smoothstep(.9,.75,abs(h)); float u = smoothstep(.75,1.,h);
  return vec3(1.)*l*1.05 + vec3(1.,.97,.92)*r*.8 + vec3(.9)*u*.45 + vec3(.05); }
void main(){ vec3 n = normalize(N), v = normalize(eye-W), r = reflect(-v,n); float f = pow(1.-max(dot(n,v),0.),3.); float d = max(dot(n,normalize(vec3(-.55,.45,.75))),0.); vec3 c;
  if (M > 1.5) { c = cap*(.32+.75*d) + room(r)*(.12+.6*f); }
  else if (M > .5) { vec3 a = texture(L, T).rgb; c = a*(.56+.52*d) + room(r)*(.035+.16*f); }
  // light goes through the middle of the oil and dies at the thick edges
  else { float e = max(dot(n,v),0.); c = mix(liquid*.22, liquid*1.25, pow(e,1.4)*(.65+.35*smoothstep(-1.,1.,n.x*-1.))) + room(r)*(.16+.9*f); c += liquid*.35*smoothstep(.35,0.,abs(W.y/tall+.36))*e; }
  o = vec4(pow(clamp(c,0.,1.), vec3(.95)),1.); }`;
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
  const prog = g.createProgram(); g.attachShader(prog, sh(g.VERTEX_SHADER, VS)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FS)); ['p', 'n', 't', 'm'].forEach((a, i) => g.bindAttribLocation(prog, i, a)); g.linkProgram(prog); g.useProgram(prog);
  const U = k => g.getUniformLocation(prog, k), buf = g.createBuffer(), idx = g.createBuffer(), tex = g.createTexture(), S = 128; let count = 0, tall = 250, wide = 70, turn = -.35, speed = 0, still = matchMedia('(prefers-reduced-motion: reduce)').matches, held = null, seen = false, raf = 0, was = 0;
  // a smooth outline through the given rings
  const smooth = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const b = pts[i], c = pts[i + 1], len = Math.hypot(c[0] - b[0], c[1] - b[1]), near = (p, q) => { const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, k = Math.min(1, len / l); return [q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k]; }, a = near(pts[Math.max(0, i - 1)], b), d = near(pts[Math.min(pts.length - 1, i + 2)], c), k = len > 20 ? 1 : 6; for (let j = 0; j < k; j++) { const t = j / k, h = q => (k === 1 ? b[q] : .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)); out.push([Math.max(0, len > 20 ? b[0] : h(0)), h(1)]); } } out.push(pts.at(-1)); return out; };
  const shape = F => {
    const v = [], ix = []; tall = F.cap[0][1]; wide = F.r * 2; const mid = tall / 2;
    const spin = (pts, m, a0 = 0, a1 = 2 * Math.PI, flip = 1) => { const base = v.length / 9, N = pts.length; pts.forEach(([r, y], j) => { const p = pts[Math.max(0, j - 1)], q = pts[Math.min(N - 1, j + 1)], dr = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dr, dy) || 1; for (let i = 0; i <= S; i++) { const a = a0 + (a1 - a0) * i / S; v.push(r * Math.sin(a), y - mid, r * Math.cos(a), flip * dy / l * Math.sin(a), -flip * dr / l, flip * dy / l * Math.cos(a), i / S, 1 - j / (N - 1), m); } }); for (let j = 0; j < N - 1; j++) for (let i = 0; i < S; i++) { const a = base + j * (S + 1) + i, b = a + S + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } };
    spin(smooth(F.body), 0); spin(F.cap.flatMap((p, i, l) => (i && i < l.length - 1 ? [p] : [p])).reverse(), 2); const half = F.w / F.r / 2; spin([[F.r + .25, F.at], [F.r + .25, F.at + F.h]], 1, -half, half);
    g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 1, 32]].forEach(([i, n, o]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 36, o); }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, idx); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), g.STATIC_DRAW); count = ix.length;
  };
  const wear = pic => { g.bindTexture(g.TEXTURE_2D, tex); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, pic); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); const e = g.getExtension('EXT_texture_filter_anisotropic'); if (e) g.texParameterf(g.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  const dye = (liquid, cap) => { g.uniform3fv(U('liquid'), rgb(liquid)); g.uniform3fv(U('cap'), rgb(cap)); };
  const frame = now => {
    raf = 0; if (!seen || !count) return; const dt = Math.min(.05, (now - was) / 1000 || 0); was = now; if (held === null) { const idle = still ? 0 : .28; speed += (idle - speed) * Math.min(1, dt * 1.4); turn += speed * dt; }
    const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.DEPTH_TEST);
    const fov = .34, asp = w / h, D = Math.max(tall * 1.1, wide * 1.3 / asp, 165) / 2 / Math.tan(fov / 2) + 40, tilt = .1, f = 1 / Math.tan(fov / 2), eye = [0, Math.sin(tilt) * D, Math.cos(tilt) * D], C = Math.cos(tilt), Z = Math.sin(tilt), nr = 100, fr = D + 400;
    const view = [1, 0, 0, 0, 0, C, Z, 0, 0, -Z, C, 0, 0, Math.min(0, tall / 2 - (D - 40) * Math.tan(fov / 2) * .9), -D, 1], A = f / asp, q = (nr + fr) / (nr - fr), e = 2 * nr * fr / (nr - fr), M = new Float32Array(16); for (let c = 0; c < 4; c++) { M[c * 4] = view[c * 4] * A; M[c * 4 + 1] = view[c * 4 + 1] * f; M[c * 4 + 2] = view[c * 4 + 2] * q + view[c * 4 + 3] * e; M[c * 4 + 3] = -view[c * 4 + 2]; }
    const a = Math.cos(turn), b = Math.sin(turn); g.uniformMatrix4fv(U('V'), false, M); g.uniformMatrix3fv(U('R'), false, [a, 0, -b, 0, 1, 0, b, 0, a]); g.uniform3fv(U('eye'), eye); g.uniform1f(U('tall'), tall); g.drawElements(g.TRIANGLES, count, g.UNSIGNED_INT, 0);
    if (!still || held !== null || Math.abs(speed) > .01) go();
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  canvas.addEventListener('pointerdown', e => { held = e.clientX; canvas.setPointerCapture(e.pointerId); go(); });
  canvas.addEventListener('pointermove', e => { if (held !== null) { const d = (e.clientX - held) / canvas.clientWidth * 5; turn += d; speed = d * 30; held = e.clientX; go(); } });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { held = null; go(); });
  canvas.addEventListener('keydown', e => { const d = { ArrowLeft: -.3, ArrowRight: .3 }[e.key]; if (d) { e.preventDefault(); turn += d; speed = 0; go(); } });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); count = 0; }); new IntersectionObserver(l => { seen = l[0].isIntersecting; if (seen) go(); }).observe(canvas); new ResizeObserver(go).observe(canvas);
  return { shape: F => { shape(F); go(); }, wear: p => { wear(p); go(); }, dye: (a, b) => { dye(a, b); go(); }, face: a => { turn = a; speed = 0; go(); }, spin: v => { speed = v; go(); } };
};
