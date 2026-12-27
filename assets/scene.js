// The landing page's 3D world: a phone whose screen opens like a pop-up book.
// Everything is built from code, so there are no models to download.
window.SCENE = (canvas, opts) => {
  const T = THREE, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const soft = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const spring = x => { x = clamp(x); return x === 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 9.5); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.outputEncoding = T.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.setClearColor(0, 0);
  const sc = new T.Scene, cam = new T.PerspectiveCamera(28, 1, 1, 90);
  const C = { lilac: 0xf5f0fc, violet: 0x9c86cf, plum: 0x5b4588, coral: 0xf0907c, rose: 0xf4b6ab, berry: 0x9c3d6e, gold: 0xe9b654, saffron: 0xf39a3d, sage: 0x8fae8a, leaf: 0x5f8468, night: 0x2e2650, white: 0xffffff };

  // ---- light ----
  const hemi = new T.HemisphereLight(0xffffff, 0xcdb9ea, .62), sun = new T.DirectionalLight(0xfff1e2, .74), rim = new T.DirectionalLight(0xff9d86, .22);
  sun.position.set(-6, 11, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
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
  const metal = new T.MeshStandardMaterial({ color: new T.Color(0xe2ad55).convertSRGBToLinear(), roughness: .3, metalness: .85, envMapIntensity: 1.1 });
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const cut = (s, d = .07) => new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 20 });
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
  const body = slab(PW, PL, .52, .24, new T.MeshStandardMaterial({ color: new T.Color(0x8a72bd).convertSRGBToLinear(), roughness: .26, metalness: .8, envMapIntensity: 1.1 })); body.position.y = -.36; rig.add(body);
  const face = slab(PW - .06, PL - .06, .5, .01, new T.MeshStandardMaterial({ color: 0x0b0810, roughness: .25, metalness: .2 })); face.position.y = -.085; face.scale.y = .5; rig.add(face);
  const scr = document.createElement('canvas'); scr.width = 640; scr.height = 1320; const sx = scr.getContext('2d'), st = new T.CanvasTexture(scr); st.encoding = T.sRGBEncoding; st.anisotropy = 8;
  { const g = new T.ShapeGeometry(rect(PW - .2, PL - .2, .42, 0, -(PL - .2) / 2), 24), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (PW - .2) + .5, p.getY(i) / (PL - .2) + .5); g.rotateX(-PI / 2);
    const m = new T.MeshStandardMaterial({ map: st, roughness: .5, envMapIntensity: .2, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: .1 }), o = new T.Mesh(g, m); lit.push([m, .1, .2]); o.position.y = .005; o.receiveShadow = true; rig.add(o); }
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
  const flame = () => mesh(new T.LatheGeometry([[0, -.11], [.055, -.05], [.062, 0], [.03, .09], [0, .17]].map(p => new T.Vector2(...p)), 12), lamp(0xffb347, .9, 2.2));

  { // wedding: a palace at dusk and a mandap hung with marigolds
    const w = W('wedding');
    add(w, at(flat(circle(1.5), C.coral), 0, 2.35), -2.75, 0);
    add(w, flat(shape(s => { s.moveTo(-2.5, 0); s.lineTo(2.5, 0); s.lineTo(2.5, 1.5); dome(s, 2.05, 1.5, .4); s.lineTo(1.5, 1.5); s.lineTo(1.5, 2.05); dome(s, 0, 2.3, .95); s.lineTo(-1.5, 2.05); s.lineTo(-1.5, 1.5); dome(s, -2.05, 1.5, .4); s.lineTo(-2.5, 1.5); }), C.violet), -2.45, .08);
    const m = shape(s => { s.moveTo(-1.62, 0); s.lineTo(1.62, 0); s.lineTo(1.62, 2.3); s.lineTo(1.78, 2.3); s.lineTo(1.78, 2.5); s.lineTo(1.1, 2.5); s.bezierCurveTo(.8, 2.95, .28, 2.95, 0, 3.4); s.bezierCurveTo(-.28, 2.95, -.8, 2.95, -1.1, 2.5); s.lineTo(-1.78, 2.5); s.lineTo(-1.78, 2.3); s.lineTo(-1.62, 2.3); }); m.holes.push(archHole(2.35, 2.12));
    const trim = shape(s => { s.moveTo(-1.3, 0); s.lineTo(1.3, 0); s.lineTo(1.3, 2.26); s.lineTo(-1.3, 2.26); }); trim.holes.push(archHole(2.06, 1.96));
    add(w, group(flat(trim, C.rose, .05), at(flat(m, C.lilac, .1), 0, 0, .12), at(flat(star(.24), metal, .06), 0, 2.72, .24)), -1.6, .2);
    const mg = []; for (const [x, n] of [[-.92, 7], [-.62, 5], [-.32, 3], [.32, 3], [.62, 5], [.92, 7]]) mg.push(...drop(x, 1.93, n, .14, .18, x > 0 ? 1 : 0)); mg.push(...swag(-1.6, 0, 2.42, .3, 13, .32), ...swag(0, 1.6, 2.42, .3, 13, .32));
    add(w, beads(mg, .085, [C.saffron, C.gold, C.saffron, 0xffc95e]), -1.6, .42, 'rise');
    add(w, group(mesh(new T.BoxGeometry(2.3, .16, .8), paper(C.berry), 0, .08), mesh(new T.BoxGeometry(1.75, .16, .55), paper(C.rose), 0, .24), at(flat(rect(1.05, .5, .12), C.coral, .1), 0, .32, -.12), mesh(new T.BoxGeometry(1.1, .14, .34), paper(C.lilac), 0, .39, .03)), -.95, .34, 'rise');
    add(w, group(at(tree(1.15, .42, C.sage, C.leaf), -1.72, 0), at(tree(.85, .34, C.leaf, C.sage), 1.75, 0)), -.75, .3);
    const dy = group(); for (const x of [-1.12, -.72, .72, 1.12]) { dy.add(mesh(new T.CylinderGeometry(.1, .055, .07, 16), metal, x, .04), at(flame(), x, .18)); }
    add(w, dy, -.22, .5, 'rise');
    add(w, group(at(bloom(.34, C.coral, C.gold), -1.4, .3), at(bloom(.24, C.lilac, C.saffron), -1.02, .22, .1), at(bloom(.3, C.berry, C.gold), 1.42, .27), at(bloom(.22, C.rose, C.gold), 1.06, .2, .1)), -.42, .46);
  }
  { // birthday: a three-tier cake
    const w = W('birthday');
    add(w, at(flat(circle(1.55), C.rose), 0, 2.0), -2.7, 0);
    const bn = group(), pole = x => mesh(new T.CylinderGeometry(.035, .035, 3.1, 8), paper(C.plum), x, 1.55); bn.add(pole(-2.15), pole(2.15)); const cs = [C.coral, C.gold, C.violet, C.lilac, C.berry]; for (let i = 0; i < 10; i++) { const t = (i + .5) / 10, x = mix(-2.1, 2.1, t), y = 3.05 - Math.sin(PI * t) * .55; bn.add(at(flat(shape(s => { s.moveTo(-.19, 0); s.lineTo(.19, 0); s.lineTo(0, -.42); }), cs[i % 5], .03), x, y, 0, (t - .5) * .7)); }
    add(w, bn, -2.2, .12);
    const cake = group(), tier = (r, h, y, c, d) => { cake.add(mesh(new T.CylinderGeometry(r, r, h, 48), paper(c), 0, y + h / 2)); const n = Math.round(r * 15), pts = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, l = .1 + .13 * Math.abs(Math.sin(i * 2.3)); const o = mesh(new T.SphereGeometry(.105, 12, 10), paper(d), Math.cos(a) * r, y + h - l, Math.sin(a) * r); o.scale.set(1, 1.7, .6); o.rotation.y = -a + PI / 2; cake.add(o); } cake.add(mesh(new T.CylinderGeometry(r + .035, r + .035, .09, 48), paper(d), 0, y + h)); };
    cake.add(mesh(new T.CylinderGeometry(1.5, 1.58, .1, 56), metal, 0, .05)); tier(1.22, .78, .1, C.lilac, C.coral); tier(.86, .66, .88, C.violet, C.lilac); tier(.52, .54, 1.54, C.rose, C.berry);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3, x = Math.cos(a) * .3, z = Math.sin(a) * .3; cake.add(mesh(new T.CylinderGeometry(.034, .034, .4, 10), paper(i % 2 ? C.gold : C.white), x, 2.32, z), at(flame(), x, 2.64, z)); }
    add(w, cake, -1.35, .22, 'rise');
    const bl = (x, y, c, s = 1) => { const g = group(mesh(new T.SphereGeometry(.4 * s, 28, 22), new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: .32, envMapIntensity: .7 })), mesh(new T.CylinderGeometry(.008, .008, y, 5), paper(C.plum), 0, -y / 2 - .4 * s)); g.children[0].scale.y = 1.18; return at(g, x, y); };
    add(w, group(bl(-1.95, 2.35, C.coral), bl(-1.5, 2.95, C.violet, .85), bl(1.95, 2.5, C.gold), bl(1.6, 1.85, C.berry, .75)), -1.75, .4, 'rise');
    const gift = (x, s, c, r) => at(group(mesh(new T.BoxGeometry(s, s * .8, s), paper(c), 0, s * .4), mesh(new T.BoxGeometry(s * 1.02, s * .82, s * .2), paper(r), 0, s * .4), mesh(new T.TorusGeometry(s * .16, s * .05, 8, 18), paper(r), -s * .15, s * .92), mesh(new T.TorusGeometry(s * .16, s * .05, 8, 18), paper(r), s * .15, s * .92)), x, 0);
    add(w, group(gift(-1.25, .6, C.berry, C.gold), gift(1.3, .5, C.coral, C.lilac)), -.25, .5, 'rise');
  }
  { // house-warming: a home with the lights on
    const w = W('home');
    add(w, at(flat(circle(1.05), C.gold), 1.15, 2.5), -2.75, 0);
    add(w, flat(shape(s => { s.moveTo(-2.6, 0); s.lineTo(2.6, 0); s.lineTo(2.6, .8); s.bezierCurveTo(1.6, 1.7, .9, .7, 0, 1.2); s.bezierCurveTo(-.9, 1.9, -1.7, 1.2, -2.6, 1.3); }), C.violet), -2.45, .08);
    const h = group(), wl = rect(2.5, 1.65); const hole = (x, y, a, b) => { const p = new T.Path; p.moveTo(x - a / 2, y); p.lineTo(x + a / 2, y); p.lineTo(x + a / 2, y + b); p.lineTo(x - a / 2, y + b); p.lineTo(x - a / 2, y); wl.holes.push(p); }; hole(-.78, .7, .5, .55); hole(.78, .7, .5, .55); hole(0, 0, .62, 1.18);
    h.add(at(flat(wl, C.lilac, .1), 0, 0, .55), mesh(new T.BoxGeometry(2.5, 1.65, 1.0), lamp(0xffd08a, .28, 1.5), 0, .825, 0));
    const gable = shape(s => { s.moveTo(-1.52, 0); s.lineTo(1.52, 0); s.lineTo(0, 1.25); }), roof = mesh(cut(gable, 1.5), paper(C.coral), 0, 1.62, -.72); h.add(roof, at(flat(circle(.2), lamp(0xffd08a, .3, 1.6), .05), 0, 2.05, .8), mesh(new T.BoxGeometry(.3, .85, .3), paper(C.berry), .85, 2.55, -.15), mesh(new T.BoxGeometry(.4, .1, .4), paper(C.rose), .85, 3.0, -.15));
    h.add(at(flat(rect(.62, 1.18), C.berry, .06), -.29, 0, .7), mesh(new T.SphereGeometry(.035, 10, 8), metal, -.08, .56, .79)); h.children[h.children.length - 2].rotation.y = -.95; h.children[h.children.length - 2].position.set(-.36, 0, .66);
    for (const x of [-.78, .78]) h.add(mesh(new T.BoxGeometry(.035, .55, .05), paper(C.plum), x, .975, .63), mesh(new T.BoxGeometry(.5, .035, .05), paper(C.plum), x, .975, .63), mesh(new T.BoxGeometry(.64, .13, .18), paper(C.sage), x, .64, .73));
    add(w, h, -1.6, .2, 'rise');
    const tr = []; for (let i = 0; i < 7; i++) tr.push(...drop(-.36 + i * .12, 1.24, i % 2 ? 1 : 3, .1, .74, i)); tr.push(...[-.96, -.78, -.6, .6, .78, .96].map((x, i) => [x, .76, .78, i])); add(w, beads(tr, .06, [C.saffron, C.gold, C.coral]), -1.6, .45, 'rise');
    add(w, group(at(tree(1.5, .55, C.sage, C.leaf), -1.95, 0), at(tree(1.0, .4, C.leaf, C.sage), 1.95, 0)), -1.05, .32);
    const f = group(); for (let i = 0; i < 13; i++) { const x = -1.56 + i * .26; if (Math.abs(x) > .45) f.add(at(flat(shape(s => { s.moveTo(-.075, 0); s.lineTo(.075, 0); s.lineTo(.075, .4); s.lineTo(0, .5); s.lineTo(-.075, .4); }), C.white, .04), x, 0)); } f.add(mesh(new T.BoxGeometry(1.1, .06, .03), paper(C.white), -1.05, .27, -.02), mesh(new T.BoxGeometry(1.1, .06, .03), paper(C.white), 1.05, .27, -.02)); add(w, f, -.2, .5);
  }
  { // company event: a stage in front of the city
    const w = W('company');
    add(w, at(flat(circle(1.35), C.rose), -.5, 2.3), -2.75, 0);
    const sky = (hs, c, wn) => { const g = group(), n = hs.length, bw = 5 / n; hs.forEach((h, i) => { const x = -2.5 + bw * (i + .5); g.add(at(flat(rect(bw * .92, h), c, .06), x, 0)); if (wn) for (let r = .35; r < h - .2; r += .3) for (const q of [-.24, 0, .24]) if ((i * 7 + r * 31 + q * 13 | 0) % 3) g.add(at(flat(rect(.09, .13), wn, .02), x + q * bw, r, .07)); }); return g; };
    add(w, sky([1.9, 2.8, 2.2, 3.4, 2.5, 3.0, 2.0], C.violet), -2.45, .08); add(w, sky([1.4, 2.1, 1.2, 1.0, 1.3, 2.3, 1.6], C.plum, lamp(0xffd08a, .35, 1.7)), -2.05, .16);
    add(w, group(mesh(new T.BoxGeometry(3.3, .3, 1.35), paper(C.berry), 0, .15), mesh(new T.BoxGeometry(3.36, .07, 1.41), paper(C.gold), 0, .31), at(flat(rect(2.7, 1.55, .1), C.lilac, .08), 0, .55, -.55), at(flat(rect(2.5, 1.35, .07), lamp(C.coral, .12, .75), .03), 0, .65, -.46), at(flat(star(.45), C.lilac, .03), 0, 1.32, -.42)), -1.2, .22, 'rise');
    const pd = group(mesh(new T.CylinderGeometry(.2, .28, .62, 6), paper(C.violet), -.85, .66), mesh(new T.CylinderGeometry(.012, .012, .3, 6), metal, -.85, 1.1), mesh(new T.SphereGeometry(.045, 10, 8), metal, -.85, 1.26)); add(w, pd, -.95, .4, 'rise');
    const beamM = new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }); worlds.company.beam = beamM;
    const tr = group(mesh(new T.BoxGeometry(.09, 3.2, .09), paper(C.plum), -1.85, 1.6), mesh(new T.BoxGeometry(.09, 3.2, .09), paper(C.plum), 1.85, 1.6), mesh(new T.BoxGeometry(3.79, .11, .11), paper(C.plum), 0, 3.2)); for (const x of [-1.25, -.42, .42, 1.25]) { const l = group(mesh(new T.CylinderGeometry(.1, .14, .26, 14), paper(C.night), 0, -.1), mesh(new T.CircleGeometry(.12, 18).rotateX(PI / 2), lamp(0xffe2ad, .8, 2), 0, -.235)); const b = new T.Mesh(new T.ConeGeometry(.62, 2.5, 24, 1, true), beamM); b.position.y = -1.48; l.add(b); at(l, x, 3.1, 0, -x * .22); tr.add(l); }
    add(w, tr, -1.0, .34);
    const seats = group(); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = -1.25 + i * .5 + r * .0, z = r * .5; seats.add(mesh(new T.BoxGeometry(.32, .06, .28), paper(r ? C.coral : C.gold), x, .22, z), mesh(new T.BoxGeometry(.32, .34, .05), paper(r ? C.coral : C.gold), x, .4, z + .14), mesh(new T.BoxGeometry(.05, .2, .05), paper(C.plum), x, .1, z)); } add(w, seats, -.05, .5, 'rise');
  }

  // ---- lanterns and stars in the air ----
  const air = new T.Group; sc.add(air); const float = [];
  const lan = (x, y, z, s, c) => { const pr = [[.02, .5], [.2, .48], [.23, .42], [.46, .2], [.5, 0], [.4, -.26], [.2, -.42], [.17, -.5], [.02, -.52]].map(p => new T.Vector2(...p)), m = lamp(c, .1, 1.05); m.flatShading = true; const g = group(mesh(new T.LatheGeometry(pr, 10), m), mesh(new T.CylinderGeometry(.21, .24, .07, 10), metal, 0, .49), mesh(new T.CylinderGeometry(.18, .18, .06, 10), metal, 0, -.49), mesh(new T.CylinderGeometry(.012, .012, .42, 5), metal, 0, -.73), mesh(new T.SphereGeometry(.05, 10, 8), paper(C.coral), 0, -.95)); const cord = new T.Mesh(new T.CylinderGeometry(.008, .008, 14, 4), paper(C.plum)); cord.position.y = 7.5; g.add(cord); g.scale.setScalar(s); g.position.set(x, y, z); air.add(g); float.push({ g, y, x, p: Math.random() * 7, lan: 1 }); };
  lan(4.0, 2.5, -2.2, .8, C.coral); lan(-2.6, 4.9, -3.6, .62, C.gold); lan(5.0, 1.3, -1.0, .55, C.gold);
  const sg = cut(star(.3), .07); for (const [x, y, z, s] of [[2.7, 2.9, .3, .9], [2.5, 1.1, 2.2, .5], [-2.35, .55, 2.5, .5], [.9, 4.9, -2.2, .6], [-2.3, 3.7, -1.6, .55], [3.9, .7, .6, .6]]) { const g = mesh(sg, metal); g.scale.setScalar(s); g.position.set(x, y, z); g.castShadow = false; air.add(g); float.push({ g, y, x, p: Math.random() * 7, s: .25 + Math.random() * .4 }); }
  const dots = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 780 }, (_, i) => i % 3 === 0 ? (Math.random() - .5) * 46 : i % 3 === 1 ? -3 + Math.random() * 22 : -14 - Math.random() * 10), 3)), new T.PointsMaterial({ color: 0xfff0d6, size: .085, transparent: true, opacity: 0, depthWrite: false })); sc.add(dots);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-PI / 2), new T.ShadowMaterial({ color: 0x3b2466, opacity: .2 })); floor.position.y = -1.55; floor.receiveShadow = true; sc.add(floor);

  // ---- confetti when the occasion changes ----
  const CN = 150, conf = new T.InstancedMesh(new T.PlaneGeometry(.12, .17), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8 }), CN), cp = [], qo = new T.Object3D; { const c = new T.Color; for (let i = 0; i < CN; i++) { cp.push({ t: 9 }); conf.setColorAt(i, c.setHex([C.coral, C.gold, C.violet, C.lilac, C.berry, C.rose][i % 6]).convertSRGBToLinear()); } } conf.frustumCulled = false; conf.visible = false; rig.add(conf);
  const burst = () => { if (calm) return; conf.visible = true; for (const p of cp) { const a = Math.random() * PI * 2, v = 1 + Math.random() * 2.6; Object.assign(p, { x: Math.cos(a) * .5, y: .3, z: -1.2 + Math.sin(a) * .5, vx: Math.cos(a) * v, vy: 4 + Math.random() * 4.5, vz: Math.sin(a) * v, r: Math.random() * 6, s: (Math.random() - .5) * 11, t: 0 }); } };

  // ---- printed stationery ----
  const suite = new T.Group; rig.add(suite); const pieces = [];
  const print = (w, h, pw, ph, draw, o = {}) => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    const sh = o.shape || rect(w, h, .06, 0, -h / 2), g = new T.Group, back = mesh(cut(sh, .045), paper(o.back || C.lilac)); back.position.z = -.05; const fg = new T.ShapeGeometry(sh, 16), p = fg.attributes.position, u = fg.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    const f = new T.Mesh(fg, new T.MeshStandardMaterial({ map: t, roughness: .92, bumpMap: grain, bumpScale: .008, envMapIntensity: .2 })); f.receiveShadow = true; g.add(back, f); suite.add(g); const q = { g, to: o.to, rot: o.rot, delay: o.delay, redraw() { x.setTransform(1, 0, 0, 1, 0, 0); draw(x, pw, ph); t.needsUpdate = true; } }; pieces.push(q); return q; };
  const F = (x, px, w = 500) => x.font = `${w} ${px}px Fraunces, Georgia, serif`;
  const fitText = (x, t, y, px, max, w = 480) => { F(x, px, w); const m = x.measureText(t).width; if (m > max) F(x, px * max / m, w); x.fillText(t, x.canvas.width / 2, y); };
  const starAt = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 4; i++) { const a = i * PI / 2 - PI / 2, b = a + PI / 4; i ? 0 : x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.quadraticCurveTo(cx + Math.cos(b) * r * .2, cy + Math.sin(b) * r * .2, cx + Math.cos(a + PI / 2) * r, cy + Math.sin(a + PI / 2) * r); } x.fill(); };
  const you = () => YOU.day, couple = () => `${you().a} & ${you().b}`;
  const words = { wedding: () => [you().a, '&', you().b, 'are getting married'], birthday: () => [you().a + '’s', 'birthday', '', 'Cake at 7 pm'], home: () => [you().a, '&', you().b, 'have a new home'], company: () => ['Founders’', 'Night', '', 'Doors open at 7 pm'] };
  let kind = 'wedding', shown = null, wait = 0;
  const screen = () => { const x = sx, w = 640, h = 1320, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c9b7ee'); g.addColorStop(.5, '#f6d3cd'); g.addColorStop(1, '#fbf5f2'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const t = words[kind](); starAt(x, 320, 758, 26, '#9c3d6e'); x.fillStyle = '#4a2350';
    if (t[1] === '&') { fitText(x, t[0], 878, 104, 540); F(x, 58, 400); x.fillStyle = '#9c3d6e'; x.fillText('&', 320, 944); x.fillStyle = '#4a2350'; fitText(x, t[2], 1040, 104, 540); } else { fitText(x, t[0], 892, 104, 560); fitText(x, t[1], 1008, 104, 560); }
    x.fillStyle = '#6b4c74'; x.font = '500 34px Inter, sans-serif'; x.fillText(t[3], 320, 1118); x.fillText(YOU.long(2), 320, 1168); x.fillStyle = '#9c3d6e'; x.beginPath(); x.roundRect ? x.roundRect(190, 1206, 260, 62, 31) : x.rect(190, 1206, 260, 62); x.fill(); x.fillStyle = '#fff'; x.font = '600 28px Inter, sans-serif'; x.fillText('Open invitation', 320, 1247); st.needsUpdate = true; };
  const bg = (x, w, h, c) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; };
  print(2.15, 3.0, 602, 840, (x, w, h) => { bg(x, w, h, '#fbf7fe'); x.fillStyle = '#f3b1a4'; x.beginPath(); x.arc(w / 2, 0, 250, 0, PI); x.fill(); x.fillStyle = '#ef8f7b'; x.beginPath(); x.arc(w / 2, 0, 165, 0, PI); x.fill(); starAt(x, w / 2, 62, 40, '#fff6ec'); x.fillStyle = '#4a2350'; fitText(x, you().a, 420, 96, 500); F(x, 54, 400); x.fillStyle = '#9c3d6e'; x.fillText('&', w / 2, 486); x.fillStyle = '#4a2350'; fitText(x, you().b, 578, 96, 500); x.fillStyle = '#6b4c74'; x.font = '500 28px Inter, sans-serif'; x.fillText('invite you to their wedding', w / 2, 672); fitText(x, YOU.span(), 730, 34, 500, 500); }, { to: [-2.75, 1.75, -.7], rot: [-.42, .42, .1], delay: 0 });
  print(1.5, 3.1, 420, 868, (x, w, h) => { bg(x, w, h, '#5b4588'); x.strokeStyle = '#c9b7ee'; x.lineWidth = 3; x.strokeRect(24, 24, w - 48, h - 48); starAt(x, w / 2, 100, 26, '#f3b56b'); x.fillStyle = '#fbf3ff'; fitText(x, 'Dinner', 218, 80, 330); x.font = '500 28px Inter, sans-serif'; ['Paneer tikka', 'Dal makhani', 'Subz biryani', 'Lachha paratha', 'Gulab jamun'].forEach((t, i) => { x.fillText(t, w / 2, 330 + i * 96); if (i < 4) { x.fillStyle = '#8f79c0'; x.fillRect(w / 2 - 40, 372 + i * 96, 80, 2); x.fillStyle = '#fbf3ff'; } }); }, { back: C.plum, to: [3.0, 1.75, -.7], rot: [-.4, -.42, -.09], delay: .1 });
  print(1.5, 1.9, 420, 532, (x, w, h) => { bg(x, w, h, '#ef8f7b'); x.fillStyle = '#fff4ea'; x.font = '500 34px Inter, sans-serif'; x.fillText('Table', w / 2, 120); F(x, 280, 400); x.fillText('7', w / 2, 380); starAt(x, w / 2, 456, 24, '#fff4ea'); }, { back: C.coral, to: [2.85, .75, 2.1], rot: [-.55, -.28, .1], delay: .2 });
  { const s = shape(s => { s.moveTo(-.55, -.95); s.lineTo(.55, -.95); s.lineTo(.55, .6); s.lineTo(.25, .95); s.lineTo(-.25, .95); s.lineTo(-.55, .6); }), h = new T.Path; h.absarc(0, .72, .085, 0, PI * 2, true); s.holes.push(h);
    print(1.1, 1.9, 330, 570, (x, w, h) => { bg(x, w, h, '#fbe6c4'); x.strokeStyle = '#d39a3c'; x.lineWidth = 7; x.beginPath(); x.arc(w / 2, 69, 32, 0, 7); x.stroke(); x.fillStyle = '#5b3a2a'; fitText(x, 'Thank you', 255, 58, 270); x.fillStyle = '#9c3d6e'; fitText(x, you().a, 372, 50, 260); x.font = '500 26px Inter'; x.fillText('&', w / 2, 414); fitText(x, you().b, 468, 50, 260); }, { shape: s, back: 0xf3d9a6, to: [-2.75, .7, 2.1], rot: [-.55, .3, -.16], delay: .26 }); }
  { const g = new T.Group; g.add(mesh(cut(rect(2.7, 1.8, .06, 0, -.9), .06), paper(C.violet)), at(flat(shape(s => { s.moveTo(-1.33, .87); s.lineTo(1.33, .87); s.lineTo(0, -.12); }), 0xb09ade, .02), 0, 0, .062), at(flat(star(.26), metal, .05), 0, .0, .09)); suite.add(g); pieces.push({ g, to: [.1, 3.1, -2.3], rot: [-.16, .06, .05], delay: .14, redraw() {} }); }
  const repaint = () => { screen(); pieces.forEach(p => p.redraw()); };

  // ---- where the camera is in each chapter ----
  //          yaw   pitch  dist  look  pop  night cards
  const K = [[-.50, .40, 15.6, .95, 1, .16, 0], [.10, .84, 13.4, .15, 1, 0, 0], [.42, .33, 14.8, 1.05, 1, .30, 0], [-.30, .17, 12.8, 1.25, 1, 1, 0], [.0, .60, 18.4, .75, 0, .10, 1]];
  const day = { top: [236, 231, 247], bot: [250, 226, 221] }, dusk = { top: [170, 146, 214], bot: [250, 190, 170] }, dark = { top: [30, 22, 58], bot: [92, 58, 112] };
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
    hemi.intensity = mix(.64, .20, n); sun.intensity = mix(.74, .13, n); rim.intensity = mix(.2, .38, n); glow.intensity = n * (shown === 'company' ? .5 : 1.35) * (1 + (calm ? 0 : .05 * Math.sin(clock * 7) + .04 * Math.sin(clock * 11.3))); dots.material.opacity = clamp((n - .45) * 2); floor.material.opacity = mix(.2, .34, n);
    for (const [m, d, k] of lit) m.emissiveIntensity = mix(d, k, soft(n * 1.15));
    worlds.company.beam.opacity = .02 + .035 * n;
    // pop-ups: the old one folds away before the new one stands up
    if (shown !== kind) { const o = shown && worlds[shown]; if (!o || o.k <= .02) { shown = kind; screen(); burstWait = .35; } }
    if (burstWait > 0 && (burstWait -= dt) <= 0 && clock > 4) burst();
    for (const k in worlds) { const w = worlds[k], want = k === shown && shown === kind ? P[4] * (clock > .5 ? 1 : 0) : 0, sp = want > w.k ? .72 : 1.9; w.k = calm ? want : w.k + clamp(want - w.k, -dt * sp, dt * sp); w.g.visible = w.k > .004; if (!w.g.visible) continue;
      for (const p of w.parts) { const q = clamp((w.k - p.delay * .8) / .56), e = want ? spring(q) : soft(q); p.h.visible = q > .003; if (p.kind === 'fold') { p.h.rotation.x = (1 - e) * PI * .497; p.h.position.y = (1 - clamp(e)) * .06; } else { p.h.scale.set(mix(.75, 1, clamp(e)), Math.max(.001, e), mix(.75, 1, clamp(e))); } } }
    // stationery flies out of the screen
    const cq = P[6]; suite.visible = cq > .01; if (suite.visible) for (const [j, p] of pieces.entries()) { const e = soft((cq - p.delay * .9) / .62), k = wide ? 1 : .72, hop = Math.sin(PI * e) * 1.1, bob = calm ? 0 : Math.sin(clock * .8 + j * 1.7) * .07 * e; p.g.position.set(p.to[0] * e * k, mix(.05, p.to[1], e) + hop + bob, mix(.6, p.to[2] * (wide ? 1 : p.to[2] > 0 ? 1.25 : 1.5), e)); p.g.rotation.set(mix(-PI / 2, p.rot[0], e), p.rot[1] * e + (calm ? 0 : Math.sin(clock * .6 + j) * .05 * e), p.rot[2] * e); p.g.scale.setScalar(Math.max(.001, (wide ? 1 : .8) * soft(e * 1.6))); p.g.visible = e > .005; }
    for (const o of float) { o.g.visible = o.lan ? wide : (wide || o.y < 2.2) && P[6] < .2; o.g.position.y = o.y + (calm ? 0 : Math.sin(clock * .7 + o.p) * .13); if (o.lan) o.g.rotation.z = calm ? 0 : Math.sin(clock * .55 + o.p) * .05; else o.g.rotation.y = calm ? .4 : clock * o.s + o.p; }
    if (conf.visible) { let any = false; cp.forEach((p, k) => { p.t += dt; if (p.t < 4) { any = true; p.vy -= 7.5 * dt; const dr = Math.exp(-dt * 1.6); p.vx *= dr; p.vz *= dr; p.vy = Math.max(p.vy, -1.5); p.x += (p.vx + Math.sin(p.t * 4 + p.r) * .4) * dt; p.y += p.vy * dt; p.z += p.vz * dt; qo.position.set(p.x, p.y, p.z); qo.rotation.set(p.r + p.t * p.s, p.t * p.s * .7, p.r); qo.scale.setScalar(clamp(4 - p.t)); } else qo.scale.setScalar(0); qo.updateMatrix(); conf.setMatrixAt(k, qo.matrix); }); conf.instanceMatrix.needsUpdate = true; conf.visible = any; }
    rig.position.y = calm ? 0 : Math.sin(clock * .9) * .07; rig.rotation.y = spin; rig.rotation.z = calm ? 0 : Math.sin(clock * .6) * .012;
    // camera: beside the words on a wide screen, below them on a tall one
    const intro = calm ? 0 : Math.exp(-clock * 1.5), yaw = P[0] + mx * .2 - intro * .7, pit = clamp(P[1] + my * .07, .06, 1.3), D = P[2] * (wide ? Math.max(1.06, 1.72 / cam.aspect) : (1.5 + .22 * Math.max(0, 1 - Math.abs(pos - 1))) * Math.max(1, .5 / cam.aspect)) * (1 + intro * .5);
    v3.set(0, P[3], -.3); cam.position.set(Math.sin(yaw) * Math.cos(pit) * D, P[3] + Math.sin(pit) * D, -.3 + Math.cos(yaw) * Math.cos(pit) * D); cam.lookAt(v3);
    wide ? cam.setViewOffset(vw, vh, -vw * .228, 0, vw, vh) : cam.setViewOffset(vw, vh, 0, -vh * .235, vw, vh);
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
