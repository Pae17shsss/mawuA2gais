/* ========== hacimi3d.js — Hacimi 3D (WebGL murni, tanpa pustaka) ==========
   Desain TIDAK diubah: semua bentuk dibangun dari koordinat & warna maskot asli (src/app/010-maskot-…), dan mata,
   hidung, mulut, kumis, kerah, kancing, serta tapak dilukis dari SVG mascot() itu sendiri. Kalau gambar aslinya
   diganti di 010, model ini ikut berubah.  Satuan ruang = satuan viewBox SVG (0–160), sumbu z ke arah penonton.

   HC3D.mount(canvas, { mascot, expr, yaw }) → { set(expr), talk(ms, seq), hush(), gest(nama), look(x,y), spin(rad), front(), dispose(), ok }
   gest: 'nod' | 'shake' | 'jump' | 'wave' | 'point' | 'spin'                                                      */
(function () {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);

  /* ---------- matriks 4×4 (kolom-mayor) ---------- */
  const I4 = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  function mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
  const T = (x, y, z) => { const m = I4(); m[12] = x; m[13] = y; m[14] = z; return m; };
  const Sc = (x, y, z) => { const m = I4(); m[0] = x; m[5] = y; m[10] = z; return m; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  const chain = (...m) => m.reduce(mul);
  const about = (x, y, z, m) => chain(T(x, y, z), m, T(-x, -y, -z));
  function persp(f, asp, n, r) { const k = 1 / Math.tan(f / 2); return [k / asp, 0, 0, 0, 0, k, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; }

  /* koordinat SVG → ruang: x-80, 80-y */
  const X = x => x - 80, Y = y => 80 - y;

  /* ---------- kepala: elips asli (80,78) 58×52, wajah (80,86) 43×37, cincin (80,84) 47×42 ---------- */
  const HR = 45, FB = 5.5;                                  // tebal kepala ke depan, tonjolan wajah
  const hoodZ = (x, y) => { const q = 1 - ((x - 80) / 58) ** 2 - ((y - 78) / 52) ** 2; return q > 0 ? HR * Math.sqrt(q) : 0; };
  const faceZ = (x, y) => { const r2 = ((x - 80) / 43) ** 2 + ((y - 86) / 37) ** 2; return r2 < 1 ? hoodZ(x, y) + 0.5 + FB * Math.pow(1 - r2, 0.55) : hoodZ(x, y); };

  /* ---------- pembangun geometri: { p, n, u, i } ---------- */
  const geo = () => ({ p: [], n: [], u: [], i: [] });
  function normals(g) {                                     // normal halus dihitung dari segitiga
    const n = new Array(g.p.length).fill(0);
    for (let k = 0; k < g.i.length; k += 3) {
      const [a, b, c] = [g.i[k] * 3, g.i[k + 1] * 3, g.i[k + 2] * 3], P = g.p;
      const u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
      const q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      [a, b, c].forEach(o => { n[o] += q[0]; n[o + 1] += q[1]; n[o + 2] += q[2]; });
    }
    for (let k = 0; k < n.length; k += 3) { const l = Math.hypot(n[k], n[k + 1], n[k + 2]) || 1; n[k] /= l; n[k + 1] /= l; n[k + 2] /= l; }
    g.n = n; return g;
  }
  function ellipsoid(cx, cy, cz, rx, ry, rz, su = 40, sv = 26) {
    const g = geo();
    for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) {
      const a = i / su * TAU, b = j / sv * Math.PI, s = Math.sin(b), n = [s * Math.sin(a), Math.cos(b), s * Math.cos(a)];
      g.p.push(cx + n[0] * rx, cy + n[1] * ry, cz + n[2] * rz);
      const m = [n[0] / rx, n[1] / ry, n[2] / rz], l = Math.hypot(...m); g.n.push(m[0] / l, m[1] / l, m[2] / l); g.u.push(i / su, j / sv);
    }
    for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) { const a = j * (su + 1) + i, b = a + su + 1; g.i.push(a, b, a + 1, a + 1, b, b + 1); }
    return g;
  }
  /* tambalan elips yang menempel di permukaan z(x,y) — tampak depan tepat elips aslinya */
  function patch(cx, cy, rx, ry, zf, rings = 14, seg = 56) {
    const g = geo();
    for (let r = 0; r <= rings; r++) for (let s = 0; s <= seg; s++) {
      const t = r / rings, a = s / seg * TAU, x = cx + Math.cos(a) * rx * t, y = cy + Math.sin(a) * ry * t;
      g.p.push(X(x), Y(y), zf(x, y)); g.u.push(0, 0);
    }
    for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) { const a = r * (seg + 1) + s, b = a + seg + 1; g.i.push(a, a + 1, b, a + 1, b + 1, b); }
    return normals(g);
  }
  /* kisi bertekstur (stiker SVG) yang menempel di permukaan */
  function decal(x0, y0, x1, y1, zf, nx = 40, ny = 30) {
    const g = geo();
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = mix(x0, x1, i / nx), y = mix(y0, y1, j / ny); g.p.push(X(x), Y(y), zf(x, y)); g.u.push(i / nx, j / ny); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; g.i.push(a, b, a + 1, a + 1, b, b + 1); }
    return normals(g);
  }
  /* bentuk cembung dengan garis tepi membulat (setara stroke-linejoin round) lalu "ditiup" jadi bantal */
  function pillow(pts, round, h, zc, seg = 96, rings = 10, both = true) {
    const out = [];
    for (let s = 0; s < seg; s++) { const a = s / seg * TAU, dx = Math.cos(a), dy = Math.sin(a); let b = pts[0], bv = -1e9; pts.forEach(p => { const v = p[0] * dx + p[1] * dy; if (v > bv) { bv = v; b = p; } }); out.push([b[0] + dx * round, b[1] + dy * round]); }
    const c = out.reduce((a, p) => [a[0] + p[0] / seg, a[1] + p[1] / seg], [0, 0]); const g = geo();
    (both ? [1, -1] : [1]).forEach(sg => {
      const base = g.p.length / 3;
      for (let r = 0; r <= rings; r++) for (let s = 0; s <= seg; s++) { const t = Math.sin(r / rings * Math.PI / 2), p = out[s % seg]; g.p.push(X(mix(c[0], p[0], t)), Y(mix(c[1], p[1], t)), zc + sg * h * Math.pow(Math.max(0, 1 - t ** 2.4), 0.5)); g.u.push(0, 0); }
      for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) { const a = base + r * (seg + 1) + s, b = a + seg + 1; sg > 0 ? g.i.push(a, a + 1, b, a + 1, b + 1, b) : g.i.push(a, b, a + 1, a + 1, b, b + 1); }
    });
    return normals(g);
  }
  /* badan: siluet asli M46 160 Q44 128 80 122 Q116 128 114 160, diputar dengan penampang elips */
  function bodyW(y) { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const t = (lo + hi) / 2, v = (1 - t) ** 2 * 122 + 2 * t * (1 - t) * 128 + t * t * 160; v < y ? lo = t : hi = t; } const t = lo; return (1 - t) ** 2 * 80 + 2 * t * (1 - t) * 116 + t * t * 114 - 80; }
  const BD = 0.82, bodyZ = (x, y) => { const w = bodyW(clamp(y, 122.05, 160)); const q = 1 - ((x - 80) / w) ** 2; return q > 0 ? w * BD * Math.sqrt(q) : 0; };
  function body() {
    const g = geo(), su = 48, sv = 20;
    for (let j = 0; j <= sv; j++) { const y = 122 + 38 * Math.pow(j / sv, 1.6), w = Math.max(0.01, bodyW(y)); for (let i = 0; i <= su; i++) { const a = i / su * TAU; g.p.push(Math.sin(a) * w, Y(y), Math.cos(a) * w * BD); g.u.push(0, 0); } }
    for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) { const a = j * (su + 1) + i, b = a + su + 1; g.i.push(a, b, a + 1, a + 1, b, b + 1); }
    normals(g); const c = g.p.length / 3; g.p.push(0, Y(160), 0); g.n.push(0, -1, 0); g.u.push(0, 0);
    for (let i = 0; i < su; i++) g.i.push(c, sv * (su + 1) + i + 1, sv * (su + 1) + i);
    return g;
  }
  /* tabung mengikuti titik-titik [x,y,z] (ruang), ujung membulat */
  function tube(pts, rad, seg = 12) {
    const g = geo(), N = pts.length, cap = 4; const rows = [];
    const dir = k => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(N - 1, k + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; return d.map(v => v / l); };
    for (let c = cap; c > 0; c--) { const a = c / cap * Math.PI / 2, d = dir(0); rows.push([pts[0].map((v, i) => v - d[i] * Math.sin(a) * rad), d, Math.cos(a) * rad]); }
    pts.forEach((p, k) => rows.push([p, dir(k), rad]));
    for (let c = 1; c <= cap; c++) { const a = c / cap * Math.PI / 2, d = dir(N - 1); rows.push([pts[N - 1].map((v, i) => v + d[i] * Math.sin(a) * rad), d, Math.cos(a) * rad]); }
    rows.forEach(([p, d, r]) => {
      let u = Math.abs(d[2]) < 0.9 ? [d[1], -d[0], 0] : [0, d[2], -d[1]]; const l = Math.hypot(...u) || 1; u = u.map(v => v / l);
      const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      for (let s = 0; s <= seg; s++) { const a = s / seg * TAU, c = Math.cos(a), e = Math.sin(a), n = [u[0] * c + v[0] * e, u[1] * c + v[1] * e, u[2] * c + v[2] * e]; g.p.push(p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r); g.n.push(...n); g.u.push(0, 0); }
    });
    for (let j = 0; j < rows.length - 1; j++) for (let s = 0; s < seg; s++) { const a = j * (seg + 1) + s, b = a + seg + 1; g.i.push(a, a + 1, b, a + 1, b + 1, b); }
    return g;
  }
  const quad = (p0, p1, p2, n = 14) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return p0.map((_, i) => (1 - t) ** 2 * p0[i] + 2 * t * (1 - t) * p1[i] + t * t * p2[i]); });

  /* ---------- shader: warna depan = warna asli; volume dari setengah-Lambert lembut + kilau tipis di tepi ---------- */
  /* GPU HP memakai angka 16-bit untuk mediump (maksimum 65504). Kamera berjarak ±1500, jadi kuadratnya meluap dan warna jadi gosong.
     Karena itu arah pandang dihitung di vertex shader, lalu dinormalkan sebelum masuk fragment shader. */
  const VS = 'attribute vec3 p;attribute vec3 n;attribute vec2 u;uniform mat4 M,V;uniform vec3 K;varying vec3 N,E;varying vec2 q;void main(){vec4 w=M*vec4(p,1.);N=normalize(mat3(M[0].xyz,M[1].xyz,M[2].xyz)*n);E=normalize(K-w.xyz);q=u;gl_Position=V*w;}';
  const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  varying vec3 N,E;varying vec2 q;uniform vec3 C,S,L;uniform sampler2D t;uniform float tex,flat_,al;
  void main(){vec4 c=vec4(C,1.);if(tex>.5){c=texture2D(t,q);if(c.a<.02)discard;c.rgb/=max(c.a,.001);}
    vec3 n=normalize(N),v=normalize(E);if(!gl_FrontFacing)n=-n;
    float d=dot(n,normalize(L))*.5+.5,s=smoothstep(.16,.62,d);vec3 o=mix(c.rgb*S,c.rgb,s);
    float r=1.-clamp(dot(n,v),0.,1.);r=r*r*r;o+=(1.-o)*r*.22*smoothstep(.35,.9,d);
    float h=pow(clamp(dot(n,normalize(normalize(L)+v)),.001,1.),42.);o+=(1.-o)*h*.16*(1.-tex);
    o=clamp(mix(o,c.rgb,flat_),0.,1.);gl_FragColor=vec4(o*c.a*al,c.a*al);}`;

  function mount(cv, opt = {}) {
    const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!opt.keep }) || cv.getContext('experimental-webgl');
    const mascot = opt.mascot || window.mascot;
    if (!gl || typeof mascot !== 'function') return { ok: false, set() {}, talk() {}, hush() {}, gest() {}, look() {}, spin() {}, front() {}, dispose() {} };
    const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS));
    ['p', 'n', 'u'].forEach((a, k) => gl.bindAttribLocation(P, k, a)); gl.linkProgram(P); gl.useProgram(P);
    const U = {}; ['M', 'V', 'C', 'S', 'L', 'K', 't', 'tex', 'flat_', 'al'].forEach(k => { U[k] = gl.getUniformLocation(P, k); });
    [0, 1, 2].forEach(k => gl.enableVertexAttribArray(k));
    const buf = (ty, d, b) => { b = b || gl.createBuffer(); gl.bindBuffer(ty, b); gl.bufferData(ty, d, gl.DYNAMIC_DRAW); return b; };
    const mesh = (g, m) => { const o = m || {}; o.p = buf(gl.ARRAY_BUFFER, new Float32Array(g.p), o.p); o.n = buf(gl.ARRAY_BUFFER, new Float32Array(g.n), o.n); o.u = buf(gl.ARRAY_BUFFER, new Float32Array(g.u), o.u); o.i = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.i), o.i); o.c = g.i.length; return o; };

    /* ---------- warna & potongan gambar, dibaca dari SVG asli ---------- */
    const parse = e => new DOMParser().parseFromString(mascot(e, 160).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), 'image/svg+xml').documentElement;
    const isFace = n => n.tagName === 'ellipse' && n.getAttribute('rx') === '43';
    const base = [...parse('happy').children], fi = base.findIndex(isFace);
    const fill = (n, d) => { const v = n && n.getAttribute('fill'); return /^#[0-9a-f]{6}$/i.test(v || '') ? v : d; };
    const ells = base.filter(n => n.tagName === 'ellipse');
    const hood = fill(ells.find(n => n.getAttribute('rx') === '58'), '#F4A9BC'), ringC = fill(ells.find(n => n.getAttribute('rx') === '47'), '#E58AA2');
    const COL = { hood: hex(hood), ring: hex(hood).map((v, k) => (v + hex(ringC)[k]) / 2), ear: hex('#FCD5DF'), face: hex(fill(base[fi], '#FFFDFC')), top: hex(fill(base[1], '#FFF6EE')), trim: hex(fill(base[2], '#D9577A')), blush: hex('#FBB9C9'), white: [1, 1, 1], edge: hex('#F0D9E0'), dark: hex('#6b3a52') };
    const inner = els => els.map(n => new XMLSerializer().serializeToString(n)).join('');
    const NS = 'xmlns="http://www.w3.org/2000/svg"';
    function parts(e) {                                     // stiker wajah: semua yang digambar SETELAH elips wajah sampai kumis
      const c = [...parse(e).children], a = c.findIndex(isFace), w = c.findIndex((n, k) => k > a && n.tagName === 'g' && !n.classList.contains('m-eyes') && n.querySelectorAll('path').length === 2 && !n.querySelector('ellipse'));
      const seg = c.slice(a + 1, w + 1), ey = seg.find(n => n.classList && n.classList.contains('m-eyes')), nose = seg.findIndex(n => n.tagName === 'path' && /^M80 99/.test(n.getAttribute('d') || ''));
      const ex = c.slice(w + 1).filter(n => n.tagName === 'path' && /^#(AEDCFF|F2B935)$/i.test(n.getAttribute('fill') || '') || n.tagName === 'text');
      return { eyes: inner([ey]), mouth: inner(seg.slice(nose + 1, seg.length - 1)), rest: inner(seg.filter((n, k) => n !== ey && !(k > nose && k < seg.length - 1))), extra: inner(ex) };
    }
    const PT = {}; ['happy', 'joy', 'wow', 'think', 'oops', 'sleepy', 'wave'].forEach(e => { PT[e] = parts(e); });
    const DX = [28, 48, 132, 118];                          // bingkai stiker wajah di viewBox
    const TX = new Map(); let alive = true;
    function texture(key, box, svg, w) {
      if (TX.has(key)) return TX.get(key);
      const o = { t: null }; TX.set(key, o); const h = w / 2 >= 256 ? w / 2 : w;                // pangkat dua: syarat mipmap di WebGL 1
      const im = new Image(); im.onload = () => {
        if (!alive) return; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
        const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); o.t = x; dirty = 3;
      };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg ${NS} viewBox="${box[0]} ${box[1]} ${box[2] - box[0]} ${box[3] - box[1]}" width="${w}" height="${h}" preserveAspectRatio="none">${svg}</svg>`);
      return o;
    }
    const faceTex = (e, m) => texture('f:' + e + ':' + m, DX, PT[e].rest + PT[e].eyes + PT[m].mouth, 1024);
    ['happy', 'joy', 'wow', 'think', 'oops', 'sleepy', 'wave'].forEach(e => faceTex(e, e)); ['joy', 'wow', 'sleepy', 'happy'].forEach(m => faceTex('happy', m)); ['happy', 'sleepy', 'wow'].forEach(m => { faceTex('joy', m); faceTex('wow', m); });
    const BX = [44, 121, 116, 161]; const bodyTex = texture('body', BX, inner(base.slice(2, 7)), 512);
    const extraTex = e => (PT[e].extra ? texture('x:' + e, [0, 0, 160, 160], PT[e].extra, 512) : null);

    /* ---------- bagian model ---------- */
    const ES = [[30, 60], [22, 16], [22.2, 13.6], [23.6, 11.8], [26, 10.9], [29, 10.9], [33, 12], [64, 34]], EI = [[34, 50], [30, 22], [54, 38]];
    const mir = a => a.map(([x, y]) => [160 - x, y]);
    const paw = cx => { const cy = 150; return { b: mesh(ellipsoid(0, 0, 0, 9, 8, 7.4, 28, 18)), o: mesh(ellipsoid(0, 0, 0, 9.7, 8.7, 7.6, 28, 18)), pads: [[-3.4, -2.6, 1.6, 1.6], [0, -3.8, 1.6, 1.6], [3.4, -2.6, 1.6, 1.6], [0, 1.6, 3, 2.4]].map(([x, y, rx, ry]) => mesh(ellipsoid(x, -y, 7.4 * Math.sqrt(Math.max(0, 1 - (x / 9) ** 2 - (y / 8) ** 2)) - 0.35, rx, ry, 0.95, 16, 10))), cx, cy }; };
    const G = {
      hood: mesh(ellipsoid(0, Y(78), 0, 58, 52, HR, 56, 36)),
      ring: mesh(patch(80, 84, 47, 42, (x, y) => hoodZ(x, y) + 0.35)),
      face: mesh(patch(80, 86, 43, 37, (x, y) => faceZ(x, y) + 0.3)),
      feat: mesh(decal(DX[0], DX[1], DX[2], DX[3], (x, y) => faceZ(x, y) + 0.9)),
      earL: mesh(pillow(ES, 4, 8, -2)), earR: mesh(pillow(mir(ES), 4, 8, -2)), inL: mesh(pillow(EI, 2, 1.6, 4.7, 72, 8, false)), inR: mesh(pillow(mir(EI), 2, 1.6, 4.7, 72, 8, false)),
      body: mesh(body()), dress: mesh(decal(BX[0], BX[1], BX[2], BX[3], (x, y) => bodyZ(clamp(x, 80 - bodyW(clamp(y, 122.05, 160)) * 0.995, 80 + bodyW(clamp(y, 122.05, 160)) * 0.995), y) + 0.45, 36, 24)),
      tail: mesh(tube(quad([X(118), Y(152), -8], [X(140), Y(150), -10], [X(138), Y(132), -10], 10).concat(quad([X(138), Y(132), -10], [X(137), Y(124), -10], [X(130), Y(126), -10], 8).slice(1)), 4, 14)),
      strL: mesh(tube(quad([X(58), Y(116), 28], [X(56), Y(126), 29], [X(52), Y(130), 27], 8), 1, 8)), strR: mesh(tube(quad([X(102), Y(116), 28], [X(104), Y(126), 29], [X(108), Y(130), 27], 8), 1, 8)),
      pom: mesh(ellipsoid(0, 0, 0, 3.7, 3.7, 3.7, 20, 14)), pomO: mesh(ellipsoid(0, 0, 0, 5.1, 5.1, 5.1, 20, 14)),
      pawL: paw(52), pawR: paw(108), arm: null, fx: mesh(decal(0, 0, 160, 160, () => 0, 1, 1)),
      floor: mesh((() => { const g = geo(); g.p.push(0, 0, 0); g.n.push(0, 1, 0); g.u.push(.5, .5); for (let s = 0; s <= 40; s++) { const a = s / 40 * TAU; g.p.push(Math.cos(a) * 46, 0, Math.sin(a) * 34); g.n.push(0, 1, 0); g.u.push(.5 + Math.cos(a) / 2, .5 + Math.sin(a) / 2); } for (let s = 1; s <= 40; s++) g.i.push(0, s + 1, s); return g; })())
    };
    const floorTex = texture('floor', [0, 0, 100, 100], '<defs><radialGradient id="g"><stop offset="0" stop-color="#7a2f4c" stop-opacity=".30"/><stop offset=".55" stop-color="#7a2f4c" stop-opacity=".13"/><stop offset="1" stop-color="#7a2f4c" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#g)"/>', 128);

    /* ---------- keadaan ---------- */
    const still = !!opt.still, calm = still || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const s = { expr: opt.expr || 'happy', yaw: opt.yaw || 0, vy: 0, drag: null, lx: 0, ly: 0, hx: 0, hy: 0, wave: 0, waveT: 0, blink: 2 + Math.random() * 2, talk: 0, seq: null, t0: 0, g: null, gt: 0, back: 0 };
    let raf = 0, last = 0, dirty = 3, V = null; const eye = [0, 0, 1500];
    const draw = (m, M, C, o = {}) => {
      if (!m) return; [[m.p, 3], [m.n, 3], [m.u, 2]].forEach(([b, z], k) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(k, z, gl.FLOAT, false, 0, 0); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.uniformMatrix4fv(U.M, false, M); gl.uniform3fv(U.C, C || [1, 1, 1]); gl.uniform3fv(U.S, o.S || [0.86, 0.74, 0.80]);
      gl.uniform1f(U.tex, o.tex ? 1 : 0); gl.uniform1f(U.flat_, o.flat || 0); gl.uniform1f(U.al, o.al === undefined ? 1 : o.al);
      if (o.tex) { if (!o.tex.t) return; gl.bindTexture(gl.TEXTURE_2D, o.tex.t); }
      if (o.rim) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); }
      gl.drawElements(gl.TRIANGLES, m.c, gl.UNSIGNED_SHORT, 0); if (o.rim) gl.disable(gl.CULL_FACE);
    };
    function resize() { const r = Math.min(2, window.devicePixelRatio || 1), w = Math.max(2, Math.round((cv.clientWidth || cv.width) * r)), h = Math.max(2, Math.round((cv.clientHeight || cv.height) * r)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; dirty = 3; } }
    const VIS = { a: 'joy', o: 'wow', u: 'wow', e: 'joy', i: 'sleepy', ü: 'wow', '-': 'happy' };
    function frame(now) {
      if (!alive) return; raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (document.hidden || !cv.isConnected) return;
      const t = now / 1000; resize();
      if (still && !dirty) return; dirty = Math.max(0, dirty - 1);
      /* putar dengan jari; setelah dilepas, Hacimi kembali menghadap murid */
      if (!s.drag) { s.yaw += s.vy * dt; s.vy *= Math.pow(0.05, dt); if (Math.abs(s.vy) < 0.4 && !opt.keepYaw) { const y = Math.atan2(Math.sin(s.yaw), Math.cos(s.yaw)); s.yaw = mix(y, opt.yaw || 0, 1 - Math.pow(0.02, dt * s.back)); s.back = Math.min(1, s.back + dt * 0.8); } }
      let jump = 0, squash = 1, nod = 0, shake = 0, spin = 0, point = 0;
      if (s.g) { s.gt += dt; const D = { nod: 0.9, shake: 0.8, jump: 0.95, wave: 1.7, point: 2.4, spin: 1 }[s.g] || 1, q = s.gt / D; if (q >= 1) s.g = null; else if (s.g === 'nod') nod = Math.sin(q * TAU * 2) * 0.16 * (1 - q); else if (s.g === 'shake') shake = Math.sin(q * TAU * 2.5) * 0.22 * (1 - q); else if (s.g === 'jump') { jump = Math.abs(Math.sin(q * TAU)) * 13 * (1 - q * 0.6); squash = 1 - Math.max(0, Math.cos(q * TAU * 2)) * 0.05; } else if (s.g === 'spin') spin = TAU * (1 - Math.pow(1 - q, 3)); else if (s.g === 'point') point = Math.sin(Math.min(1, q * 4) * Math.PI / 2) * (q > 0.85 ? (1 - q) / 0.15 : 1); }
      const wv = s.g === 'wave' || s.expr === 'wave' ? 1 : 0; s.wave = calm ? wv : mix(s.wave, wv, 1 - Math.pow(0.001, dt)); s.waveT += dt;
      s.hx = mix(s.hx, s.lx, 1 - Math.pow(0.02, dt)); s.hy = mix(s.hy, s.ly, 1 - Math.pow(0.02, dt));
      const br = calm ? 0 : Math.sin(t * 2.1), sway = calm ? 0 : Math.sin(t * 0.9);
      /* kedip & mulut (visem diambil dari mulut asli tiap ekspresi) */
      let eyes = s.expr, mouth = s.expr; s.blink -= dt; if (s.blink < 0) s.blink = 2.4 + Math.random() * 3; if (!calm && s.blink < 0.12 && ['happy', 'wow', 'think'].includes(s.expr)) eyes = 'sleepy';
      if (s.talk > 0) { s.talk -= dt; const el = (now - s.t0) / 1000; let c; if (s.seq && s.seq.length) { const u = el / s.dur * s.seq.length, k = Math.floor(u); c = u - k > 0.72 ? '-' : s.seq[Math.min(k, s.seq.length - 1)]; } else c = 'a-o-e-'[Math.floor(el * 9) % 6]; mouth = VIS[c] || 'joy'; if (['happy', 'wave', 'think', 'oops'].includes(eyes)) eyes = eyes === 'happy' ? 'happy' : eyes === 'wave' ? 'joy' : eyes; }
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE);
      const asp = cv.width / cv.height, fv = 2 * Math.atan((opt.fit || 86) / eye[2]) / Math.min(1, asp * (opt.wide || 1)); V = mul(persp(fv, asp, 1300, 1700), T(0, -(opt.lift || 0), -eye[2]));
      gl.uniformMatrix4fv(U.V, false, V); gl.uniform3fv(U.K, eye); gl.uniform3fv(U.L, [-0.38, 0.62, 0.95]); gl.uniform1i(U.t, 0);
      const root = chain(T(0, jump, 0), Ry(s.yaw + spin)), bodyM = mul(root, about(0, Y(160), 0, Sc(1 + (1 - squash) * 0.6, squash * (1 + br * 0.008), 1)));
      const headM = chain(bodyM, about(0, Y(122), 0, chain(Ry(s.hx * 0.42 + shake + sway * 0.03), Rx(-s.hy * 0.26 + nod + br * 0.008), Rz(sway * 0.022 + (s.expr === 'think' ? 0.07 : 0)))));
      gl.depthMask(false); draw(G.floor, T(0, Y(160.4), 0), null, { tex: floorTex, flat: 1, al: 1 - jump / 26 }); gl.depthMask(true);
      const pink = { S: [0.90, 0.74, 0.82] }, cream = { S: [0.93, 0.84, 0.84] };
      draw(G.tail, chain(bodyM, about(X(118), Y(152), -8, chain(Rz((calm ? 0 : Math.sin(t * 1.7) * 0.10)), Ry(calm ? 0 : Math.sin(t * 1.3) * 0.18)))), COL.hood, pink);
      draw(G.body, bodyM, COL.top, cream); draw(G.dress, bodyM, null, { tex: bodyTex, S: [0.92, 0.82, 0.86] });
      const tw = calm ? 0 : Math.max(0, Math.sin(t * 0.7 + 1) - 0.94) * 2.2 * Math.sin(t * 26);
      [['earL', 'inL', 47, 1], ['earR', 'inR', 113, -1]].forEach(([a, b, x, k]) => { const m = mul(headM, about(X(x), Y(44), 0, Rz(tw * 0.35 * k + (s.expr === 'oops' ? 0.10 * k : 0)))); draw(G[a], m, COL.hood, pink); draw(G[b], m, COL.ear, pink); });
      draw(G.hood, headM, COL.hood, pink); draw(G.ring, headM, COL.ring, pink); draw(G.face, headM, COL.face, { S: [0.95, 0.88, 0.91] });
      [['strL', 52], ['strR', 108]].forEach(([k, x], j) => { const m = mul(bodyM, about(X(x) + (j ? -5 : 5), Y(116), 28, Rz(calm ? 0 : Math.sin(t * 1.5 + j) * 0.05 - s.hx * 0.05))); draw(G[k], m, COL.trim, pink); const c = mul(m, T(X(x === 52 ? 51 : 109), Y(132), 27)); draw(G.pomO, c, COL.trim, { flat: 1, rim: 1 }); draw(G.pom, c, COL.white, { S: [0.95, 0.86, 0.90] }); });
      /* tangan: diam = tapak di (52,150)/(108,150); melambai = lengan asli (110,136)→(128,104) dengan tapak di (129,100) */
      const pz = 20.5, w = Math.max(s.wave, point), wag = s.wave > 0.05 ? Math.sin(s.waveT * 9) * 5 * s.wave : 0;
      const pr = [mix(X(108), X(129), w) + wag, mix(Y(150), Y(100) - point * 6, w) + (calm ? 0 : br * 0.4), mix(pz, 34, w)], pl = [X(52), Y(150) + (calm ? 0 : br * 0.4), pz];
      if (w > 0.02) { const pts = quad([X(108), Y(138), 17], [mix(X(110), X(126), w), mix(Y(146), Y(124), w), 28], [pr[0] - 1, pr[1] - 3, pr[2] - 3], 10); G.arm = mesh(tube(pts, 6.3, 14), G.arm); draw(G.arm, bodyM, COL.top, cream); }
      [[G.pawL, pl], [G.pawR, pr]].forEach(([p, c]) => { const m = mul(bodyM, T(c[0], c[1], c[2])); draw(p.o, m, COL.edge, { flat: 1, rim: 1 }); draw(p.b, m, COL.white, { S: [0.95, 0.87, 0.91] }); p.pads.forEach(q => draw(q, m, COL.blush, pink)); });
      const ft = faceTex(eyes, mouth); draw(G.feat, headM, null, { tex: ft.t ? ft : faceTex(s.expr, s.expr), S: [0.93, 0.84, 0.88] });
      const xt = extraTex(s.expr); if (xt) draw(G.fx, chain(headM, T(0, calm ? 0 : Math.sin(t * 2.4) * 1.6, 27)), null, { tex: xt, flat: 1 });
      if (chk && now - chk0 > 250 && !s.drag && !s.g && Math.abs(s.yaw) < 0.1) { chk--; if (!colorOk(headM)) { api.dispose(); if (opt.onBad) opt.onBad(); } }
    }
    /* periksa warna sekali di awal: tudung yang jauh lebih gelap dari warna aslinya berarti GPU ini salah hitung → pakai gambar SVG asli */
    let chk = opt.onBad ? 2 : 0; const chk0 = performance.now();
    function colorOk(H) {
      const px = new Uint8Array(4), A = mul(V, H);
      return [[80, 43], [34, 78], [126, 78], [47, 48]].filter(([x, y]) => {
        const p = [X(x), Y(y), hoodZ(x, y), 1], c = [0, 1, 3].map(k => A[k] * p[0] + A[k + 4] * p[1] + A[k + 8] * p[2] + A[k + 12]);
        gl.readPixels(Math.round((c[0] / c[2] * 0.5 + 0.5) * cv.width), Math.round((c[1] / c[2] * 0.5 + 0.5) * cv.height), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        return px[3] >= 250 && COL.hood.some((v, k) => px[k] < v * 255 * 0.55);
      }).length < 2;                                         // satu titik boleh tertutup hiasan
    }

    /* ---------- masukan ---------- */
    const on = (el, ev, f, o) => { el.addEventListener(ev, f, o); offs.push(() => el.removeEventListener(ev, f, o)); }; const offs = [];
    if (!still && !opt.fixed) {
      on(cv, 'pointerdown', e => { s.drag = { x: e.clientX, y: e.clientY, yaw: s.yaw, t: performance.now(), m: 0 }; s.vy = 0; s.back = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
      on(cv, 'pointermove', e => { const r = cv.getBoundingClientRect(); s.lx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); s.ly = clamp(1 - (e.clientY - r.top) / r.height * 2, -1, 1); if (!s.drag) return; const d = e.clientX - s.drag.x; s.drag.m = Math.max(s.drag.m, Math.abs(d)); const y = s.drag.yaw + d * 0.012; s.vy = clamp((y - s.yaw) * 30, -9, 9); s.yaw = y; });
      const up = () => { if (!s.drag) return; const tap = s.drag.m < 6 && performance.now() - s.drag.t < 350; s.drag = null; if (tap && opt.onTap) opt.onTap(); s.lx *= 0.3; s.ly *= 0.3; };
      on(cv, 'pointerup', up); on(cv, 'pointercancel', () => { s.drag = null; });
    }
    on(cv, 'webglcontextlost', e => { e.preventDefault(); api.dispose(); if (opt.onLost) opt.onLost(); });
    const api = {
      ok: true, get expr() { return s.expr; }, get yaw() { return s.yaw; },
      set(e) { if (PT[e]) { s.expr = e; dirty = 3; } }, look(x, y) { s.lx = clamp(x, -1, 1); s.ly = clamp(y, -1, 1); },
      talk(ms, seq) { s.dur = Math.max(0.2, ms / 1000); s.talk = s.dur; s.seq = seq || null; s.t0 = performance.now(); }, hush() { s.talk = 0; },
      gest(g) { s.g = g; s.gt = 0; if (g === 'wave') s.waveT = 0; }, spin(v) { s.yaw = v; dirty = 3; }, front() { s.yaw = opt.yaw || 0; s.vy = 0; },
      ready() { return [...TX.values()].every(o => o.t); },
      dispose() { if (!alive) return; alive = false; cancelAnimationFrame(raf); offs.forEach(f => f()); try { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {} }
    };
    raf = requestAnimationFrame(frame); return api;
  }
  window.HC3D = { mount };
})();
