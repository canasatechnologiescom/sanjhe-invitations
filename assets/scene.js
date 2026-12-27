// The landing page's 3D world: a phone whose screen opens like a pop-up book.
// Everything is built from code, so there are no models to download.
window.SCENE = (canvas, opts) => {
  const T = THREE, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const soft = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const spring = x => { x = clamp(x); return x === 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 9.5); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.outputEncoding = T.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T.VSMShadowMap; gl.setClearColor(0, 0);
  const sc = new T.Scene, cam = new T.PerspectiveCamera(28, 1, 1, 90);
  const C = { lilac: 0xfbf9ff, violet: 0xcfc3ea, plum: 0x9a8bc0, coral: 0xec9f8d, rose: 0xf7d3ca, berry: 0xcf7466, gold: 0xf3c894, saffron: 0xef9d6c, sage: 0xc3cfbd, leaf: 0x9db39f, night: 0x5d4e84, white: 0xffffff };

  // ---- light ----
  const hemi = new T.HemisphereLight(0xffffff, 0xd9c4e6, .62), sun = new T.DirectionalLight(0xffeedd, .74), rim = new T.DirectionalLight(0xff9d86, .22);
  sun.position.set(-7, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.blurSamples = 16; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 32 }); rim.position.set(7, 4, -6);
  const glow = new T.PointLight(0xffb866, 0, 9, 1.6); glow.position.set(0, 1.3, -.5); sc.add(hemi, sun, rim, glow);
  { const s = new T.Scene, box = (x, y, z, w, h, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.background = new T.Color(0xb9a6de); box(-5, 7, 5, 6, 5, 0xffffff, 4); box(7, 2, 3, 3, 7, 0xffb9a6, 3); box(0, 6, -6, 8, 3, 0xffffff, 2);
    const g = new T.PMREMGenerator(gl); sc.environment = g.fromScene(s, .04).texture; }

  // ---- paper ----
  const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = 128 + (Math.random() - .5) * 90; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.3, 1.3); return t; })();
  const mats = {}, paper = (c, o) => { const k = c + JSON.stringify(o || ''); return mats[k] || (mats[k] = new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: .94, metalness: 0, bumpMap: grain, bumpScale: .012, envMapIntensity: .28, side: T.DoubleSide, ...o })); };
  const lit = []; // things that glow after dark
  const lamp = (c, day = .06, dark = 1.15) => { const m = new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), emissive: new T.Color(c).convertSRGBToLinear(), emissiveIntensity: day, roughness: .8, envMapIntensity: .25, side: T.DoubleSide }); lit.push([m, day, dark]); return m; };
  const metal = new T.MeshStandardMaterial({ color: new T.Color(0xe3b878).convertSRGBToLinear(), roughness: .34, metalness: .8, envMapIntensity: 1.15 });
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const cut = (s, d = .07) => new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 40 });
  const shape = f => { const s = new T.Shape; f(s); return s; };
  const circle = (r, x = 0, y = 0) => shape(s => s.absarc(x, y, r, 0, PI * 2));
  const rect = (w, h, r = 0, x = 0, y = 0) => shape(s => { const a = x - w / 2, b = x + w / 2, t = y + h; s.moveTo(a + r, y); s.lineTo(b - r, y); if (r) s.quadraticCurveTo(b, y, b, y + r); s.lineTo(b, t - r); if (r) s.quadraticCurveTo(b, t, b - r, t); s.lineTo(a + r, t); if (r) s.quadraticCurveTo(a, t, a, t - r); s.lineTo(a, y + r); if (r) s.quadraticCurveTo(a, y, a + r, y); });
  const star = (r, k = .27) => shape(s => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 2, b = a + PI / 4; i ? 0 : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); s.quadraticCurveTo(Math.cos(a + .3) * r * k, Math.sin(a + .3) * r * k, Math.cos(b) * r * k, Math.sin(b) * r * k); const c = a + PI / 2; s.quadraticCurveTo(Math.cos(c - .3) * r * k, Math.sin(c - .3) * r * k, Math.cos(c) * r, Math.sin(c) * r); } });
  // a scalloped arch opening, the kind cut into jaalis and jharokhas
  const archHole = (w, h, n = 4) => { const p = new T.Path, half = w / 2, sp = h * .55, pts = []; for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2), a = PI * t; pts.push([half * Math.cos(a), sp + (h - sp) * Math.pow(Math.sin(a), .8)]); } p.moveTo(-half, 0); p.lineTo(half, 0); p.lineTo(half, sp);
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = Math.hypot(mx, my - sp) || 1, k = .17; p.quadraticCurveTo(mx + mx / l * k, my + (my - sp) / l * k, x1, y1); } p.lineTo(-half, 0); return p; };
  const dome = (s, x, y, r) => { s.lineTo(x + r, y); s.bezierCurveTo(x + r * 1.28, y + r * .75, x + r * .42, y + r * 1.15, x + r * .06, y + r * 1.75); s.lineTo(x, y + r * 2.1); s.lineTo(x - r * .06, y + r * 1.75); s.bezierCurveTo(x - r * .42, y + r * 1.15, x - r * 1.28, y + r * .75, x - r, y); };

  // ---- the phone ----
  const rig = new T.Group; sc.add(rig);
  const PW = 3.3, PL = 6.7, slab = (w, l, r, d, m) => { const g = new T.ExtrudeGeometry(rect(w, l, r, 0, -l / 2), { depth: d, bevelEnabled: true, bevelThickness: .055, bevelSize: .055, bevelSegments: 5, curveSegments: 24 }); g.rotateX(-PI / 2); return mesh(g, m); };
  const body = slab(PW, PL, .52, .12, new T.MeshStandardMaterial({ color: new T.Color(0xd8cde9).convertSRGBToLinear(), roughness: .3, metalness: .72, envMapIntensity: 1.15 })); body.position.y = -.24; rig.add(body);
  const face = slab(PW - .06, PL - .06, .5, .01, new T.MeshStandardMaterial({ color: 0x0b0810, roughness: .25, metalness: .2 })); face.position.y = -.085; face.scale.y = .5; rig.add(face);
  const scr = document.createElement('canvas'); scr.width = 640; scr.height = 1320; const sx = scr.getContext('2d'), st = new T.CanvasTexture(scr); st.encoding = T.sRGBEncoding; st.anisotropy = 8;
  { const g = new T.ShapeGeometry(rect(PW - .2, PL - .2, .42, 0, -(PL - .2) / 2), 24), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (PW - .2) + .5, p.getY(i) / (PL - .2) + .5); g.rotateX(-PI / 2);
    const m = new T.MeshStandardMaterial({ map: st, roughness: .5, envMapIntensity: .2, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: .1 }), o = new T.Mesh(g, m); lit.push([m, .03, .12]); o.position.y = .005; o.receiveShadow = true; rig.add(o); }
  const pill = slab(.72, .19, .09, .004, new T.MeshBasicMaterial({ color: 0x0b0810 })); pill.position.set(0, .0, -PL / 2 + .36); pill.scale.y = .3; pill.castShadow = false; rig.add(pill);

  // ---- pop-ups: every piece is hinged to the screen and stands up in turn ----
  const worlds = {}, W = k => { const g = new T.Group; g.visible = false; rig.add(g); return worlds[k] = { g, parts: [], k: 0 }; };
  const add = (w, o, z, delay, kind = 'fold') => { const h = new T.Group; h.position.z = z; h.add(o); w.g.add(h); w.parts.push({ h, delay, kind }); return h; };
  const flat = (s, c, d) => mesh(cut(s, d), typeof c === 'number' ? paper(c) : c);
  const group = (...a) => { const g = new T.Group; a.forEach(o => o && g.add(o)); return g; };
  const beads = (pts, r, cols, m = 0) => { const im = new T.InstancedMesh(new T.IcosahedronGeometry(r, 1), new T.MeshStandardMaterial({ roughness: .9, flatShading: true, envMapIntensity: .3 }), pts.length), q = new T.Object3D, c = new T.Color; pts.forEach((p, i) => { q.position.set(...p); q.rotation.set(i, i * 2.1, 0); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, c.setHex(cols[(i + (p[3] || 0)) % cols.length]).convertSRGBToLinear()); }); im.castShadow = true; return im; };
  const drop = (x, y, n, s = .135, z = .1, o = 0) => Array.from({ length: n }, (_, i) => [x, y - i * s, z, o]);
  const swag = (x0, x1, y, sag, n, z = .1) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [mix(x0, x1, t), y - Math.sin(PI * t) * sag, z, 0]; });
  const bloom = (r, c, m) => { const g = new T.Group; for (let k = 0; k < 3; k++) { const q = 1 - k * .29, o = flat(shape(s => { for (let i = 0; i <= 80; i++) { const a = i / 80 * PI * 2, R = r * q * (1 + .13 * Math.cos(a * 8 + k)); i ? s.lineTo(Math.cos(a) * R, Math.sin(a) * R) : s.moveTo(R, 0); } }), k === 2 ? m : c, .05); o.position.z = k * .075; o.rotation.z = k * .4; g.add(o); } return g; };
  const at = (o, x, y, z = 0, r = 0) => { o.position.set(x, y, z); o.rotation.z = r; return o; };
  const bush = (c, w) => flat(shape(s => { s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); const n = 5; for (let i = 0; i < n; i++) { const a = w / 2 - w * i / n, b = w / 2 - w * (i + 1) / n, h = .34 + .3 * Math.sin(PI * (i + .8) / (n + .6)); s.bezierCurveTo(a + .12, h * 1.5, b - .12, h * 1.5, b, i === n - 1 ? 0 : h * .75); } }), c);
  const tree = (h, r, c, d) => group(flat(rect(.1, h), C.plum), at(flat(circle(r), c), 0, h, .04), at(flat(circle(r * .66), d), r * .25, h - r * .12, .13), at(flat(circle(r * .36), c), r * .38, h - r * .2, .22));
  const flame = () => mesh(new T.LatheGeometry([[0, -.11], [.055, -.05], [.062, 0], [.03, .09], [0, .17]].map(p => new T.Vector2(...p)), 12), lamp(0xffa860, .55, 1.5));

  const fold = (h, w, c) => { // a cypress made of two crossed cut-outs
    const f = () => shape(s => { s.moveTo(-.035, 0); s.lineTo(.035, 0); s.lineTo(.035, h * .12); s.bezierCurveTo(w * 1.15, h * .22, w * .62, h * .62, 0, h); s.bezierCurveTo(-w * .62, h * .62, -w * 1.15, h * .22, -.035, h * .12); }), a = flat(f(), c, .035), b = flat(f(), c, .035); a.position.z = -.017; const g = new T.Group; b.position.x = -.017; b.rotation.y = PI / 2; g.add(a, b); g.rotation.y = .5; return g; };
  const ring = (R, r0, c, d = .05) => { const q = circle(R), h = new T.Path; h.absarc(0, 0, r0, 0, PI * 2, true); q.holes.push(h); return flat(q, c, d); };
  const cloud = (w, c) => flat(shape(s => { const n = 5, b = w / n; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); for (let i = 0; i < n; i++) { const x = w / 2 - b * i, k = .42 + .5 * Math.sin(PI * (i + .5) / n); s.bezierCurveTo(x + .1, b * 1.5 * k, x - b - .1, b * 1.5 * k, x - b, i === n - 1 ? 0 : b * .35 * k); } }), c, .04);
  const starHole = (x, y, r) => { const q = new T.Path, k = .3; for (let i = 0; i < 8; i++) { const a = -i * PI / 4 + PI / 2, R = i % 2 ? r * k : r; i ? q.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R) : q.moveTo(x, y + r); } return q; };
  const foot = z => { const g = group(at(bloom(.36, C.coral, C.gold), -1.42, .32), at(bloom(.25, C.lilac, C.coral), -1.0, .23, .1), at(bloom(.2, C.rose, C.gold), -1.78, .2, .12), at(bloom(.31, C.rose, C.berry), 1.4, .28), at(bloom(.24, C.lilac, C.saffron), 1.02, .22, .1), at(bloom(.2, C.coral, C.lilac), 1.76, .2, .12)); g.position.z = z; return g; };

  { // wedding: a jharokha cut five papers deep, coral at the heart and chalk at the front
    const w = W('wedding');
    add(w, group(at(ring(2.75, 2.35, 0xe9e1f7), 0, 1.7), at(ring(2.2, 1.85, 0xf1ebfb), 0, 1.7, .06)), -3.0, 0);
    add(w, flat(shape(s => { s.moveTo(-2.75, 0); s.lineTo(2.75, 0); s.lineTo(2.75, 1.15); dome(s, 2.3, 1.15, .34); s.lineTo(1.9, 1.15); s.lineTo(1.9, 1.75); dome(s, 1.45, 1.75, .36); s.lineTo(1.0, 1.75); s.lineTo(1.0, 2.35); dome(s, 0, 2.35, .85); s.lineTo(-1.0, 2.35); s.lineTo(-1.0, 1.75); dome(s, -1.45, 1.75, .36); s.lineTo(-1.9, 1.75); s.lineTo(-1.9, 1.15); dome(s, -2.3, 1.15, .34); s.lineTo(-2.75, 1.15); }), C.violet, .05), -2.62, .06);
    const N = 5, tone = [0xe58a78, 0xefa897, 0xf6c6bb, 0xfbe2dc, 0xfdf9ff];
    add(w, flat(rect(2.2, 2.4), lamp(0xf5b795, .12, .72), .02), -2.4, .1);
    for (let i = 0; i < N; i++) { const t = i / (N - 1), sc_ = mix(.5, 1, t), front = i === N - 1, W2 = 1.6 - (N - 1 - i) * .05;
      const o = shape(s => { s.moveTo(-W2, 0); s.lineTo(W2, 0); if (front) { s.lineTo(W2, 2.5); s.lineTo(1.78, 2.5); s.lineTo(1.78, 2.66); s.lineTo(1.62, 2.66); dome(s, 1.4, 2.66, .17); s.lineTo(1.1, 2.66); s.bezierCurveTo(.86, 3.0, .3, 3.02, 0, 3.56); s.bezierCurveTo(-.3, 3.02, -.86, 3.0, -1.1, 2.66); dome(s, -1.4, 2.66, .17); s.lineTo(-1.62, 2.66); s.lineTo(-1.78, 2.66); s.lineTo(-1.78, 2.5); s.lineTo(-W2, 2.5); } else { s.lineTo(W2, 2.52); s.lineTo(-W2, 2.52); } });
      o.holes.push(archHole(2.62 * sc_, .5 + 1.78 * mix(.62, 1, t), 4));
      if (front) for (let k = -6; k <= 6; k++) if (k) o.holes.push(starHole(k * .222, 2.44, .055));
      add(w, group(flat(o, tone[i], .06), front && at(flat(star(.2), metal, .05), 0, 2.92, .07)), -2.25 + i * .27, .14 + i * .055); }
    const mg = []; for (const [x, n] of [[-1.0, 8], [-.74, 5], [.74, 5], [1.0, 8]]) mg.push(...drop(x, 1.98, n, .115, .2, x > 0 ? 1 : 0));
    add(w, beads(mg, .062, [C.saffron, C.gold, C.lilac]), -1.28, .46, 'rise');
    add(w, group(mesh(new T.BoxGeometry(2.7, .1, .95), paper(C.lilac), 0, .05), mesh(new T.BoxGeometry(2.2, .1, .72), paper(C.rose), 0, .15, -.06), mesh(new T.BoxGeometry(1.7, .1, .5), paper(C.coral), 0, .25, -.12)), -.68, .36, 'rise');
    add(w, group(at(fold(2.0, .4, C.sage), -2.05, 0), at(fold(1.4, .32, C.leaf), -1.7, 0, .42), at(fold(1.75, .36, C.sage), 2.05, 0), at(fold(1.15, .28, C.leaf), 1.72, 0, .42)), -1.2, .3);
    add(w, foot(0), -.32, .48);
    const dy = group(); for (const x of [-.72, -.36, 0, .36, .72]) dy.add(mesh(new T.CylinderGeometry(.075, .04, .055, 18), metal, x, .03), at(flame(), x, .14)); dy.children.forEach((o, k) => { if (k % 2) o.scale.setScalar(.72); });
    add(w, dy, -.02, .54, 'rise');
  }
  { // birthday: a paper cake, rings of light behind it
    const w = W('birthday');
    add(w, group(at(ring(2.5, 2.12, 0xe9e1f7), 0, 1.75), at(ring(1.98, 1.62, C.rose), 0, 1.75, .06), at(flat(circle(1.45), 0xf2b5a6, .05), 0, 1.75, .12)), -2.8, 0);
    const bn = group(), cs = [C.lilac, C.coral, C.violet, C.gold, C.rose]; for (const [y, sag, n, z] of [[3.55, .5, 13, 0], [3.0, .4, 11, .25]]) for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = mix(-2.3, 2.3, t); bn.add(at(flat(shape(s => { s.moveTo(-.15, 0); s.lineTo(.15, 0); s.lineTo(.15, -.26); s.lineTo(0, -.17); s.lineTo(-.15, -.26); }), cs[(i + n) % 5], .02), x, y - Math.sin(PI * t) * sag, z, (t - .5) * .55)); }
    add(w, bn, -2.2, .14);
    const cake = group(), tier = (r, h, y, c, d) => { cake.add(mesh(new T.CylinderGeometry(r, r, h, 64), paper(c), 0, y + h / 2)); const n = Math.round(r * 17), sw = []; for (let i = 0; i < n * 6; i++) { const q = i / 6 % 1, a = i / (n * 6) * PI * 2; sw.push([Math.cos(a) * (r + .02), y + h - .06 - Math.sin(PI * q) * .13, Math.sin(a) * (r + .02), 0]); } cake.add(beads(sw, .027, [d]), mesh(new T.CylinderGeometry(r + .03, r + .03, .05, 64), paper(d), 0, y + h), mesh(new T.CylinderGeometry(r + .025, r + .025, .06, 64), paper(d), 0, y + .03)); };
    cake.add(mesh(new T.CylinderGeometry(1.42, 1.42, .06, 64), metal, 0, .1), mesh(new T.CylinderGeometry(.5, .7, .1, 40), metal, 0, .03)); tier(1.15, .74, .13, C.lilac, C.coral); tier(.82, .66, .9, C.rose, C.lilac); tier(.5, .58, 1.59, C.lilac, C.coral);
    const cf = (x, y, z, r, c, m, ry) => { const b = bloom(r, c, m); b.position.set(x, y, z); b.rotation.y = ry; cake.add(b); }; cf(-.72, 1.02, .86, .24, C.coral, C.gold, -.6); cf(-.42, 1.3, .72, .17, C.lilac, C.saffron, -.4); cf(.4, 1.78, .38, .19, C.coral, C.gold, .6); cf(.2, 2.0, .47, .13, C.rose, C.saffron, .3);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3, x = Math.cos(a) * .27, z = Math.sin(a) * .27; cake.add(mesh(new T.CylinderGeometry(.02, .02, .44, 10), paper(C.coral), x, 2.4, z), at(flame(), x, 2.72, z)); cake.children[cake.children.length - 1].scale.setScalar(.8); }
    add(w, cake, -1.35, .24, 'rise');
    const fan = (r, c) => { const g = new T.Group, n = 28; const geo = new T.BufferGeometry, v = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + .5) / n * PI * 2, d = (i + 1) / n * PI * 2, z = .09; v.push(0, 0, 0, Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(b) * r, Math.sin(b) * r, z, 0, 0, 0, Math.cos(b) * r, Math.sin(b) * r, z, Math.cos(d) * r, Math.sin(d) * r, 0); } geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); g.add(mesh(geo, paper(c, { flatShading: true, bumpMap: null })), at(flat(circle(r * .2), C.lilac, .04), 0, 0, .06)); return g; };
    add(w, group(at(fan(.62, C.coral), -1.9, 1.35), at(fan(.42, C.lilac), -2.15, 2.25, .1), at(fan(.36, C.gold), -1.45, .62, .2), at(fan(.55, C.violet), 1.95, 1.75), at(fan(.4, C.rose), 1.7, .85, .15), at(fan(.3, C.coral), 2.2, 2.6, .1)), -1.95, .4);
    const gift = (x, a, h, c, k) => at(group(mesh(new T.BoxGeometry(a, h, a), paper(c), 0, h / 2), mesh(new T.BoxGeometry(a * 1.02, h * 1.01, a * .13), paper(k), 0, h / 2), mesh(new T.BoxGeometry(a * .13, h * 1.012, a * 1.02), paper(k), 0, h / 2), at(bloom(a * .3, k, C.gold), 0, h + .02, .0)), x, 0);
    const gs = group(gift(-1.3, .56, .42, C.violet, C.lilac), gift(1.35, .5, .5, C.coral, C.lilac)); gs.children.forEach(g => { g.children[3].rotation.x = -PI / 2; g.rotation.y = .4; }); add(w, gs, -.3, .5, 'rise');
  }
  { // house-warming: a small paper house, lights on
    const w = W('home');
    add(w, group(at(ring(2.55, 2.2, 0xe9e1f7), 0, 1.55), at(flat(circle(.62), 0xf7cfa6, .05), 1.2, 2.75, .08)), -2.95, 0);
    add(w, flat(shape(s => { s.moveTo(-2.75, 0); s.lineTo(2.75, 0); s.lineTo(2.75, .9); s.bezierCurveTo(1.9, 1.75, 1.0, .95, 0, 1.45); s.bezierCurveTo(-.9, 1.95, -1.9, 1.3, -2.75, 1.5); }), 0xe3daf4, .05), -2.62, .06);
    add(w, flat(shape(s => { s.moveTo(-2.6, 0); s.lineTo(2.6, 0); s.lineTo(2.6, .55); s.bezierCurveTo(1.5, 1.2, .8, .5, 0, .85); s.bezierCurveTo(-1, 1.35, -1.8, .7, -2.6, .85); }), C.violet, .05), -2.35, .12);
    const h = group(), wl = rect(2.4, 1.6), hole = (s, x, y, a, b) => { const p = new T.Path; p.moveTo(x - a / 2, y); p.lineTo(x + a / 2, y); p.lineTo(x + a / 2, y + b * .72); p.quadraticCurveTo(x + a / 2, y + b, x, y + b); p.quadraticCurveTo(x - a / 2, y + b, x - a / 2, y + b * .72); p.lineTo(x - a / 2, y); s.holes.push(p); }; hole(wl, -.76, .62, .46, .68); hole(wl, .76, .62, .46, .68); hole(wl, 0, 0, .6, 1.22);
    h.add(at(flat(wl, C.lilac, .08), 0, 0, .54), mesh(new T.BoxGeometry(2.36, 1.6, .98), lamp(0xf6c493, .1, .75), 0, .8, 0), mesh(new T.BoxGeometry(2.62, .08, 1.5), paper(C.rose), 0, .02, .1));
    const gable = shape(s => { s.moveTo(-1.5, 0); s.lineTo(1.5, 0); s.lineTo(0, 1.18); }); h.add(mesh(cut(gable, 1.2), paper(C.coral), 0, 1.6, -.62)); const gf = shape(s => { s.moveTo(-1.24, 0); s.lineTo(1.24, 0); s.lineTo(0, .98); }); { const q = new T.Path; q.absarc(0, .36, .17, 0, PI * 2, true); gf.holes.push(q); } h.add(at(flat(circle(.2), lamp(0xf6c493, .12, .85), .02), 0, 1.98, .585), at(flat(gf, C.lilac, .05), 0, 1.62, .61));
    for (let i = 0; i < 9; i++) { const t = i / 8, x = mix(-1.5, 1.5, t), y = 1.6 + 1.18 * (1 - Math.abs(x) / 1.5); h.add(at(flat(circle(.085), C.rose, .03), x, y - .03, .665)); }
    h.add(mesh(new T.BoxGeometry(.26, .75, .26), paper(C.lilac), .82, 2.45, -.2), mesh(new T.BoxGeometry(.35, .08, .35), paper(C.coral), .82, 2.84, -.2));
    const dr = flat(shape(s => { s.moveTo(0, 0); s.lineTo(.6, 0); s.lineTo(.6, .88); s.quadraticCurveTo(.6, 1.22, .3, 1.22); s.quadraticCurveTo(0, 1.22, 0, .88); }), C.berry, .04); dr.position.set(-.3, 0, .64); dr.rotation.y = -1.05; h.add(dr);
    for (const x of [-.76, .76]) h.add(mesh(new T.BoxGeometry(.024, .66, .03), paper(C.lilac), x, .95, .6), mesh(new T.BoxGeometry(.46, .024, .03), paper(C.lilac), x, .95, .6), mesh(new T.BoxGeometry(.6, .1, .16), paper(C.sage), x, .57, .7));
    add(w, h, -1.6, .2, 'rise');
    const tr = []; for (let i = 0; i < 7; i++) tr.push(...drop(-.36 + i * .12, 1.33, i % 2 ? 1 : 3, .09, .72, i)); [-.96, -.82, -.69, -.56, .56, .69, .82, .96].forEach((x, i) => tr.push([x, .66, .74, i])); add(w, beads(tr, .05, [C.saffron, C.gold, C.coral]), -1.6, .45, 'rise');
    add(w, group(at(fold(2.2, .44, C.sage), -2.05, 0), at(fold(1.45, .32, C.leaf), -1.72, 0, .4), at(fold(1.7, .36, C.sage), 2.05, 0), at(cloud(1.1, 0xf4effc), -1.5, 3.05, -.9), at(cloud(.8, 0xf4effc), 1.0, 3.2, -.9)), -1.1, .32);
    add(w, foot(0), -.35, .48);
  }
  { // company event: a paper stage in front of a paper city
    const w = W('company');
    add(w, group(at(ring(2.55, 2.2, 0xe9e1f7), 0, 1.75), at(flat(circle(1.6), C.rose, .05), 0, 1.75, .06)), -2.95, 0);
    const sky = (hs, c, wn) => { const g = group(), n = hs.length, bw = 5.2 / n; hs.forEach((h, i) => { const x = -2.6 + bw * (i + .5), b = shape(s => { const a = bw * .45; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, h); if (i % 3 === 0) { s.lineTo(a * .5, h); s.lineTo(a * .5, h + .16); s.lineTo(-a * .5, h + .16); s.lineTo(-a * .5, h); } else if (i % 3 === 1) s.lineTo(0, h + .28); s.lineTo(-a, h); }); g.add(at(flat(b, c, .045), x, 0)); if (wn) for (let y = .4; y < h - .15; y += .25) for (const q of [-.26, 0, .26]) if ((i * 7 + y * 31 + q * 13 | 0) % 3) g.add(at(flat(rect(.07, .1), wn, .012), x + q * bw, y, .05)); }); return g; };
    add(w, sky([1.7, 2.3, 2.9, 2.2, 3.1, 2.5, 2.9, 1.9, 1.5], 0xe0d7f2), -2.66, .06); add(w, sky([1.3, 1.9, 1.5, 1.0, 1.1, 1.6, 2.1, 1.4], C.violet, lamp(0xffe3bd, .5, 1.6)), -2.3, .14);
    for (let i = 0; i < 4; i++) { const t = i / 3, a = mix(1.12, 1.62, t), o = rect(a * 2 + .5, 2.05 + t * .62, .1), q = new T.Path, H = 1.75 + t * .55; q.moveTo(-a, 0); q.lineTo(a, 0); q.lineTo(a, H * .6); q.bezierCurveTo(a, H, a * .5, H, 0, H); q.bezierCurveTo(-a * .5, H, -a, H, -a, H * .6); q.lineTo(-a, 0); o.holes.push(q); add(w, flat(o, [0xe58a78, 0xf2b1a2, 0xf9d8d0, 0xfdf9ff][i], .06), -2.0 + i * .3, .18 + i * .06); }
    add(w, flat(rect(2.3, 1.8), lamp(0xf2b6a0, .08, .45), .02), -2.1, .16); add(w, at(flat(star(.36), C.lilac, .04), 0, 1.12), -2.02, .2);
    add(w, group(mesh(new T.CylinderGeometry(1.55, 1.55, .16, 64), paper(C.lilac), 0, .08), mesh(new T.CylinderGeometry(1.32, 1.32, .12, 64), paper(C.rose), 0, .21), mesh(new T.CylinderGeometry(1.34, 1.34, .02, 64), metal, 0, .16)), -.98, .34, 'rise'); w.parts[w.parts.length - 1].h.children[0].scale.z = .5;
    add(w, group(mesh(new T.CylinderGeometry(.14, .2, .6, 8), paper(C.coral), 0, .57), mesh(new T.BoxGeometry(.42, .04, .28), paper(C.lilac), 0, .89), mesh(new T.CylinderGeometry(.009, .009, .22, 6), metal, 0, 1.02), mesh(new T.SphereGeometry(.03, 10, 8), metal, 0, 1.13)), -.95, .42, 'rise');
    const beamM = new T.MeshBasicMaterial({ color: 0xffe2bd, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }); w.beam = beamM; const bm = group(); for (const x of [-.8, 0, .8]) { const b = new T.Mesh(new T.ConeGeometry(.5, 2.0, 32, 1, true), beamM); b.position.set(x * .8, 1.2, 0); b.rotation.z = x * .28; bm.add(b); } add(w, bm, -.95, .4, 'rise');
    const seats = group(); for (let q = 0; q < 2; q++) for (let i = 0; i < 7; i++) { const a = (i - 3) * .19, R = 2.1 + q * .5, x = Math.sin(a) * R, z = Math.cos(a) * R - 2.1, c = group(mesh(new T.BoxGeometry(.27, .05, .25), paper(q ? C.violet : C.coral), 0, .2, 0), mesh(new T.BoxGeometry(.27, .3, .04), paper(q ? C.violet : C.coral), 0, .35, .12), mesh(new T.CylinderGeometry(.02, .06, .2, 8), paper(C.lilac), 0, .1, 0)); c.position.set(x, 0, z); c.rotation.y = a; seats.add(c); } add(w, seats, -.22, .5, 'rise');
    add(w, group(at(fold(1.5, .32, C.sage), -2.15, 0), at(fold(1.5, .32, C.sage), 2.15, 0)), -1.0, .32);
  }

  // ---- lanterns and stars in the air ----
  const air = new T.Group; sc.add(air); const float = [];
  const lan = (x, y, z, s, c) => { const pr = [[.02, .5], [.2, .48], [.23, .42], [.46, .2], [.5, 0], [.4, -.26], [.2, -.42], [.17, -.5], [.02, -.52]].map(p => new T.Vector2(...p)), m = lamp(c, .1, .62); m.flatShading = true; const g = group(mesh(new T.LatheGeometry(pr, 10), m), mesh(new T.CylinderGeometry(.21, .24, .07, 10), metal, 0, .49), mesh(new T.CylinderGeometry(.18, .18, .06, 10), metal, 0, -.49), mesh(new T.CylinderGeometry(.012, .012, .42, 5), metal, 0, -.73), mesh(new T.SphereGeometry(.05, 10, 8), paper(C.coral), 0, -.95)); const cord = new T.Mesh(new T.CylinderGeometry(.008, .008, 14, 4), paper(C.plum)); cord.position.y = 7.5; g.add(cord); g.scale.setScalar(s); g.position.set(x, y, z); air.add(g); float.push({ g, y, x, p: Math.random() * 7, lan: 1, sc: s }); };
  lan(5.0, 3.0, -1.9, .66, C.coral); lan(-5.0, 3.3, -2.2, .6, C.gold); lan(6.6, 1.7, -3, .48, C.gold); lan(-6.7, 1.9, -3, .46, C.coral);
  const sg = cut(star(.3), .07); for (const [x, y, z, s] of [[2.75, 1.5, .9, .5], [2.35, 3.1, -1.2, .34], [-2.5, .5, 1.9, .34]]) { const g = mesh(sg, metal); g.scale.setScalar(s); g.position.set(x, y, z); g.castShadow = false; air.add(g); float.push({ g, y, x, p: Math.random() * 7, s: .25 + Math.random() * .4 }); }
  const dots = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 780 }, (_, i) => i % 3 === 0 ? (Math.random() - .5) * 46 : i % 3 === 1 ? -3 + Math.random() * 22 : -14 - Math.random() * 10), 3)), new T.PointsMaterial({ color: 0xfff0d6, size: .085, transparent: true, opacity: 0, depthWrite: false })); sc.add(dots);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-PI / 2), new T.ShadowMaterial({ color: 0x51356b, opacity: .16 })); floor.position.y = -1.55; floor.receiveShadow = true; sc.add(floor);

  // ---- confetti when the occasion changes ----
  const CN = 150, conf = new T.InstancedMesh(new T.PlaneGeometry(.12, .17), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8 }), CN), cp = [], qo = new T.Object3D; { const c = new T.Color; for (let i = 0; i < CN; i++) { cp.push({ t: 9 }); conf.setColorAt(i, c.setHex([C.coral, C.gold, C.violet, C.lilac, C.lilac, C.rose][i % 6]).convertSRGBToLinear()); } } conf.frustumCulled = false; conf.visible = false; rig.add(conf);
  const burst = () => { if (calm) return; conf.visible = true; for (const p of cp) { const a = Math.random() * PI * 2, v = 1 + Math.random() * 2.6; Object.assign(p, { x: Math.cos(a) * .5, y: .3, z: -1.2 + Math.sin(a) * .5, vx: Math.cos(a) * v, vy: 4 + Math.random() * 4.5, vz: Math.sin(a) * v, r: Math.random() * 6, s: (Math.random() - .5) * 11, t: 0 }); } };

  // ---- printed stationery ----
  const suite = new T.Group; rig.add(suite); const pieces = [];
  const print = (w, h, pw, ph, draw, o = {}) => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    const sh = o.shape || rect(w, h, .06, 0, -h / 2), g = new T.Group, back = mesh(cut(sh, .045), paper(o.back || C.lilac)); back.position.z = -.05; const fg = new T.ShapeGeometry(sh, 16), p = fg.attributes.position, u = fg.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    const f = new T.Mesh(fg, new T.MeshStandardMaterial({ map: t, roughness: .92, bumpMap: grain, bumpScale: .008, envMapIntensity: .2 })); f.receiveShadow = true; g.add(back, f); suite.add(g); const q = { g, to: o.to, rot: o.rot, delay: o.delay, redraw() { x.setTransform(1, 0, 0, 1, 0, 0); draw(x, pw, ph); t.needsUpdate = true; } }; pieces.push(q); return q; };
  const F = (x, px, w = 340) => x.font = `${w} ${px}px Fraunces, Georgia, serif`;
  const fitText = (x, t, y, px, max, w = 340) => { F(x, px, w); const m = x.measureText(t).width; if (m > max) F(x, px * max / m, w); x.fillText(t, x.canvas.width / 2, y); };
  const starAt = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 4; i++) { const a = i * PI / 2 - PI / 2, b = a + PI / 4; i ? 0 : x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.quadraticCurveTo(cx + Math.cos(b) * r * .2, cy + Math.sin(b) * r * .2, cx + Math.cos(a + PI / 2) * r, cy + Math.sin(a + PI / 2) * r); } x.fill(); };
  const you = () => YOU.day, couple = () => `${you().a} & ${you().b}`;
  const words = { wedding: () => [you().a, '&', you().b, 'are getting married'], birthday: () => [you().a + '’s', 'birthday', '', 'Cake at 7 pm'], home: () => [you().a, '&', you().b, 'have a new home'], company: () => ['Founders’', 'Night', '', 'Doors open at 7 pm'] };
  let kind = 'wedding', shown = null, wait = 0;
  const screen = () => { const x = sx, w = 640, h = 1320, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e6dcf6'); g.addColorStop(.55, '#fbf4f6'); g.addColorStop(1, '#fdfaff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const t = words[kind](); starAt(x, 320, 758, 20, '#d98a76'); x.fillStyle = '#33243f';
    if (t[1] === '&') { fitText(x, t[0], 878, 104, 540); F(x, 54, 300); x.fillStyle = '#d0705c'; x.fillText('&', 320, 944); x.fillStyle = '#33243f'; fitText(x, t[2], 1040, 104, 540); } else { fitText(x, t[0], 892, 104, 560); fitText(x, t[1], 1008, 104, 560); }
    x.fillStyle = '#6a5a78'; x.font = '500 34px Inter, sans-serif'; x.fillText(t[3], 320, 1118); x.fillText(YOU.long(2), 320, 1168); x.fillStyle = '#33243f'; x.beginPath(); x.roundRect ? x.roundRect(190, 1206, 260, 62, 31) : x.rect(190, 1206, 260, 62); x.fill(); x.fillStyle = '#fff'; x.font = '600 28px Inter, sans-serif'; x.fillText('Open invitation', 320, 1247); st.needsUpdate = true; };
  const bg = (x, w, h, c) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; };
  const arches = (x, cx, by, W0, H0, cols) => cols.forEach((c, i) => { const k = 1 - i * .17, w = W0 * k, h = H0 * k; x.fillStyle = c; x.beginPath(); x.moveTo(cx - w / 2, by); x.lineTo(cx - w / 2, by - h * .5); x.bezierCurveTo(cx - w / 2, by - h * .84, cx - w * .14, by - h * .82, cx, by - h); x.bezierCurveTo(cx + w * .14, by - h * .82, cx + w / 2, by - h * .84, cx + w / 2, by - h * .5); x.lineTo(cx + w / 2, by); x.fill(); });
  const line = (x, a, b, w, c, k = 2) => { x.strokeStyle = c; x.lineWidth = k; x.strokeRect(a, a, w - a * 2, b - a * 2); };
  const INK = '#33243f', CLAY = '#d0705c', FOIL = '#e2b27c';
  const pair = (x, cy, px, max, gap = 1) => { x.fillStyle = INK; fitText(x, you().a, cy, px, max); F(x, px * .5, 300); x.fillStyle = CLAY; x.fillText('&', x.canvas.width / 2, cy + px * .62 * gap); x.fillStyle = INK; fitText(x, you().b, cy + px * 1.46 * gap, px, max); };
  const small = (x, t, y, px, c = '#6a5a78') => { x.fillStyle = c; F(x, px, 400); x.fillText(t, x.canvas.width / 2, y); };
  const eyelet = (x, y, r) => { x.strokeStyle = FOIL; x.lineWidth = r * .3; x.beginPath(); x.arc(x.canvas.width / 2, y, r, 0, 7); x.stroke(); };
  { // welcome signage, an arched board
    const W0 = 1.75, H0 = 2.85, a = W0 / 2, b = H0 / 2, sh = shape(s => { s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b * .3); s.bezierCurveTo(a, b * .82, a * .3, b * .78, 0, b); s.bezierCurveTo(-a * .3, b * .78, -a, b * .82, -a, b * .3); });
    print(W0, H0, 700, 1140, (x, w, h) => { bg(x, w, h, '#fdfbff'); arches(x, w / 2, 470, 380, 330, ['#f8dcd4', '#f4c3b7', '#efab9b', '#e68f7d']); starAt(x, w / 2, 400, 26, '#fff8f2'); small(x, 'Welcome to the', 578, 44); small(x, 'wedding of', 632, 44); pair(x, 770, 122, 580); small(x, YOU.span(), 1052, 38, CLAY); }, { shape: sh, to: [-2.6, 2.35, -1.5], rot: [-.26, .3, .04], delay: 0 }); }
  print(1.35, 2.95, 560, 1224, (x, w, h) => { bg(x, w, h, '#4a3a63'); line(x, 26, h, w, FOIL, 3); starAt(x, w / 2, 112, 24, '#f0b9a0'); x.fillStyle = '#fbf6ff'; fitText(x, 'Itinerary', 226, 100, 440);
    [[1, 'Luncheon', '2 pm'], [1, 'Engagement', '9 pm'], [2, 'Haldi', '8 am'], [2, 'Vivaah', '2 pm'], [2, 'Reception', '9 pm']].forEach(([d, n, t], i) => { const y = 350 + i * 132 + (d - 1) * 74; if (i === 0 || i === 2) small(x, YOU.long(d), y - 22, 30, '#f0b9a0'); x.fillStyle = '#fbf6ff'; F(x, 50, 340); x.fillText(n, w / 2, y + 42); small(x, t, y + 86, 32, '#cfc0de'); }); }, { back: C.night, to: [2.5, 2.55, -1.8], rot: [-.24, -.3, -.04], delay: .08 });
  { const sh = circle(.74), q = print(1.48, 1.48, 600, 600, (x, w, h) => { bg(x, w, h, '#efab9b'); x.strokeStyle = '#fff3ea'; x.lineWidth = 5; x.beginPath(); x.arc(w / 2, h / 2, 262, 0, 7); x.stroke(); x.fillStyle = '#4a2430'; F(x, 84, 340); x.fillText('Team', w / 2, 262); fitText(x, you().a, 392, 128, 440); starAt(x, w / 2, 470, 18, '#fff3ea'); }, { shape: sh, back: C.coral, to: [-.62, 3.75, -2.6], rot: [-.14, .1, .09], delay: .14 }); q.g.add(mesh(new T.CylinderGeometry(.035, .035, 1.25, 10), paper(C.lilac), 0, -1.2, -.07)); }
  { const sh = circle(.52), h = new T.Path; h.absarc(0, .38, .05, 0, PI * 2, true); sh.holes.push(h); print(1.04, 1.04, 440, 440, (x, w, h2) => { bg(x, w, h2, '#fbe9d2'); eyelet(x, h2 / 2 - .38 * 423, 28); x.fillStyle = INK; F(x, 50, 340); x.fillText('With love', w / 2, 212); fitText(x, `${you().a} & ${you().b}`, 284, 50, 350); starAt(x, w / 2, 346, 13, CLAY); }, { shape: sh, back: C.gold, to: [.95, 3.3, -2.3], rot: [-.14, -.1, -.1], delay: .2 }); }
  { // key card holder, the card peeping out of its sleeve
    const q = print(1.62, 1.05, 680, 440, (x, w, h) => { bg(x, w, h, '#cfc3ea'); line(x, 20, h, w, '#fbf9ff', 3); starAt(x, w / 2, 120, 22, '#fbf9ff'); x.fillStyle = INK; F(x, 74, 330); x.fillText('Your room key', w / 2, 236); fitText(x, `${you().a} & ${you().b}`, 320, 52, 540); }, { back: C.violet, to: [-2.72, 1.0, .75], rot: [-.42, .26, .05], delay: .22 });
    const c = mesh(cut(rect(1.4, .8, .07, 0, -.4), .025), paper(C.coral)); c.position.set(.06, .3, -.085); q.g.add(c, at(flat(rect(1.4, .11, 0, 0, 0), C.night, .006), .06, .54, -.058)); }
  { const sh = shape(s => { s.moveTo(-.48, -.92); s.lineTo(.48, -.92); s.lineTo(.48, .45); s.bezierCurveTo(.48, .78, .15, .73, 0, .94); s.bezierCurveTo(-.15, .73, -.48, .78, -.48, .45); }), h = new T.Path; h.absarc(0, .6, .06, 0, PI * 2, true); sh.holes.push(h);
    print(.96, 1.88, 420, 822, (x, w, h) => { bg(x, w, h, '#f1eafb'); eyelet(x, h / 2 - .6 * 437, 34); pair(x, 372, 84, 340); small(x, 'Name', 610, 32); x.fillStyle = INK; x.fillRect(60, 664, w - 120, 2); small(x, 'Room', 716, 32); x.fillStyle = INK; x.fillRect(60, 768, w - 120, 2); }, { shape: sh, back: 0xe9e1f7, to: [2.6, 1.1, .5], rot: [-.42, -.22, -.09], delay: .26 }); }
  print(1.5, 1.08, 640, 460, (x, w, h) => { bg(x, w, h, '#fdfbff'); line(x, 20, h, w, FOIL, 3); x.fillStyle = INK; F(x, 112, 300); x.fillText('Welcome', w / 2, 214); small(x, 'We’re so glad you’re here', 288, 38); fitText(x, `${you().a} & ${you().b}`, 368, 46, 520, 360); }, { to: [-2.62, .5, 2.95], rot: [-.62, .2, .07], delay: .3 });
  print(1.5, 1.08, 640, 460, (x, w, h) => { bg(x, w, h, '#efab9b'); line(x, 20, h, w, '#fff3ea', 3); x.fillStyle = '#4a2430'; F(x, 108, 300); x.fillText('Thank you', w / 2, 218); small(x, 'for celebrating with us', 290, 38, '#4a2430'); starAt(x, w / 2, 366, 18, '#fff3ea'); }, { back: C.coral, to: [2.62, .5, 3.05], rot: [-.62, -.2, -.06], delay: .34 });
  const repaint = () => { screen(); pieces.forEach(p => p.redraw()); };

  // ---- where the camera is in each chapter ----
  //          yaw   pitch  dist  look  pop  night cards ox    oy    | on a tall screen: dist, oy
  const K = [[-.36, .20, 19.6, 1.0, 1, .10, 0, 0, .268, 21.5, .215], [.0, .80, 14.6, .25, 1, 0, 0, .235, .0, 25.5, .262], [.34, .27, 16.4, 1.15, 1, .42, 0, .235, .02, 21.5, .20], [.0, .10, 18.8, 1.35, 1, 1, 0, 0, .25, 21.0, .215], [.0, .55, 18.6, .95, 0, .06, 1, -.225, .0, 27.5, .245]];
  const day = { top: [240, 235, 250], bot: [247, 236, 238] }, dusk = { top: [213, 200, 236], bot: [249, 218, 207] }, dark = { top: [33, 24, 50], bot: [94, 70, 112] };
  let vw = 1, vh = 1, mx = 0, my = 0, tx = 0, ty = 0, spin = 0, sv = 0, drag = null, pos = 0, target = 0, last = 0, clock = 0, on = true, born = 0, qual = Math.min(devicePixelRatio || 1, 1.75), slow = 0, seen = 0, live = true;
  const size = () => { vw = canvas.clientWidth || innerWidth; vh = canvas.clientHeight || innerHeight; gl.setPixelRatio(qual); gl.setSize(vw, vh, false); cam.aspect = vw / vh; };
  const v3 = new T.Vector3;
  const frame = now => {
    requestAnimationFrame(frame); if (!on) { last = now; return; } const raw = (now - last) / 1000, dt = Math.min(.05, raw || .016); last = now; clock += dt;
    if (clock > 3 && raw < .3) { slow += raw; if (++seen === 50) { if (slow / 50 > .028 && qual > .85) { qual -= .25; size(); } slow = seen = 0; } }
    pos += (target - pos) * (calm ? 1 : 1 - Math.exp(-dt * 5)); const i = Math.min(K.length - 2, Math.floor(pos)), u = soft(pos - i), a = K[i], b = K[i + 1], P = a.map((v, n) => mix(v, b[n], u)), wide = vw > vh * 1.02;
    mx += (tx - mx) * .05; my += (ty - my) * .05; if (!drag) { spin += sv; sv *= .94; spin += (0 - spin) * (1 - Math.exp(-dt * .7)); }
    const n = P[5], L = (p, q, t) => p.map((v, k) => Math.round(mix(v, q[k], t))), mid = n < .5 ? [L(day.top, dusk.top, n * 2), L(day.bot, dusk.bot, n * 2)] : [L(dusk.top, dark.top, n * 2 - 1), L(dusk.bot, dark.bot, n * 2 - 1)];
    opts.sky && opts.sky(mid[0], mid[1], n);
    hemi.intensity = mix(.56, .34, n); sun.intensity = mix(.62, .12, n); hemi.color.setRGB(1, mix(1, .86, n), 1); rim.intensity = mix(.2, .38, n); glow.intensity = n * (shown === 'company' ? .4 : .95) * (1 + (calm ? 0 : .05 * Math.sin(clock * 7) + .04 * Math.sin(clock * 11.3))); dots.material.opacity = clamp((n - .45) * 2); floor.material.opacity = mix(.15, .4, n);
    for (const [m, d, k] of lit) m.emissiveIntensity = mix(d, k, soft(n * 1.15));
    worlds.company.beam.opacity = .02 + .035 * n;
    // pop-ups: the old one folds away before the new one stands up
    if (shown !== kind) { const o = shown && worlds[shown]; if (!o || o.k <= .02) { shown = kind; screen(); burstWait = .35; } }
    if (burstWait > 0 && (burstWait -= dt) <= 0 && clock > 4) burst();
    for (const k in worlds) { const w = worlds[k], want = k === shown && shown === kind ? P[4] * (clock > .5 ? 1 : 0) : 0, sp = want > w.k ? .72 : 1.9; w.k = calm ? want : w.k + clamp(want - w.k, -dt * sp, dt * sp); w.g.visible = w.k > .004; if (!w.g.visible) continue;
      for (const p of w.parts) { const q = clamp((w.k - p.delay * .8) / .56), e = want ? spring(q) : soft(q); p.h.visible = q > .003; if (p.kind === 'fold') { p.h.rotation.x = (1 - e) * PI * .497; p.h.position.y = (1 - clamp(e)) * .06; } else { p.h.scale.set(mix(.75, 1, clamp(e)), Math.max(.001, e), mix(.75, 1, clamp(e))); } } }
    // stationery flies out of the screen
    const cq = P[6]; suite.visible = cq > .01; if (suite.visible) for (const [j, p] of pieces.entries()) { const e = soft((cq - p.delay * .9) / .62), k = wide ? 1 : .72, hop = Math.sin(PI * e) * 1.1, bob = calm ? 0 : Math.sin(clock * .8 + j * 1.7) * .07 * e; p.g.position.set(p.to[0] * e * k, mix(.05, p.to[1] * (wide ? 1 : .86), e) + hop + bob, mix(.6, p.to[2] * (wide ? 1 : p.to[2] > 0 ? 1.1 : .95), e)); p.g.rotation.set(mix(-PI / 2, p.rot[0], e), p.rot[1] * e + (calm ? 0 : Math.sin(clock * .6 + j) * .05 * e), p.rot[2] * e); p.g.scale.setScalar(Math.max(.001, (wide ? 1 : .8) * soft(e * 1.6))); p.g.visible = e > .005; }
    for (const o of float) { if (o.lan) { const q = soft((P[5] - .5) / .4); o.g.visible = wide && q > .01; o.g.scale.setScalar(o.sc * Math.max(.01, q)); } else o.g.visible = (wide || o.y < 2.2) && P[6] < .2; o.g.position.y = o.y + (calm ? 0 : Math.sin(clock * .7 + o.p) * .13); if (o.lan) o.g.rotation.z = calm ? 0 : Math.sin(clock * .55 + o.p) * .05; else o.g.rotation.y = calm ? .4 : clock * o.s + o.p; }
    if (conf.visible) { let any = false; cp.forEach((p, k) => { p.t += dt; if (p.t < 4) { any = true; p.vy -= 7.5 * dt; const dr = Math.exp(-dt * 1.6); p.vx *= dr; p.vz *= dr; p.vy = Math.max(p.vy, -1.5); p.x += (p.vx + Math.sin(p.t * 4 + p.r) * .4) * dt; p.y += p.vy * dt; p.z += p.vz * dt; qo.position.set(p.x, p.y, p.z); qo.rotation.set(p.r + p.t * p.s, p.t * p.s * .7, p.r); qo.scale.setScalar(clamp(4 - p.t)); } else qo.scale.setScalar(0); qo.updateMatrix(); conf.setMatrixAt(k, qo.matrix); }); conf.instanceMatrix.needsUpdate = true; conf.visible = any; }
    rig.position.y = calm ? 0 : Math.sin(clock * .9) * .07; rig.rotation.y = spin; rig.rotation.z = calm ? 0 : Math.sin(clock * .6) * .012;
    // camera: beside the words on a wide screen, below them on a tall one
    const intro = calm ? 0 : Math.exp(-clock * 1.5), yaw = P[0] + mx * .2 - intro * .7, pit = clamp(P[1] + my * .07, .06, 1.3), D = (wide ? P[2] * Math.max(1, 1.62 / cam.aspect) : P[9] * Math.max(.8, .5 / cam.aspect)) * (1 + intro * .35);
    v3.set(0, P[3], -.3); cam.position.set(Math.sin(yaw) * Math.cos(pit) * D, P[3] + Math.sin(pit) * D, -.3 + Math.cos(yaw) * Math.cos(pit) * D); cam.lookAt(v3);
    wide ? cam.setViewOffset(vw, vh, -vw * P[7], -vh * P[8], vw, vh) : cam.setViewOffset(vw, vh, 0, -vh * P[10], vw, vh);
    gl.render(sc, cam);
  };
  let burstWait = 0;
  size(); addEventListener('resize', size); repaint(); if (document.fonts) Promise.all([document.fonts.load('500 90px Fraunces'), document.fonts.load('500 30px Inter')]).then(repaint).catch(() => {});
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; } if (drag) { const d = (e.clientX - drag) * .006; drag = e.clientX; spin += d; sv = d; } }, { passive: true });
  opts.grab.addEventListener('pointerdown', e => { if (!e.target.closest('a,button,input,label,.talk')) drag = e.clientX || 1; }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => drag = null);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); live = on = false; opts.lost && opts.lost(); });
  requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
  return { go: v => target = clamp(v, 0, K.length - 1.0001), jump: v => { target = pos = clamp(v, 0, K.length - 1.0001); }, kind: k => kind = k, repaint, run: v => { on = v && live; } };
};
