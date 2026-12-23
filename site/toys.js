// 222 toys, one per skill. The same toys form every scene; scrolling moves them between formations.
(() => {
  const D = window.DATA,
    App = window.App,
    T = window.THREE,
    $ = (s) => document.querySelector(s);
  const VW = () => document.documentElement.clientWidth,
    canvas = $('#toys'),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let gl;
  try {
    gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    canvas.remove();
    return;
  }
  document.documentElement.classList.add('live');
  const phone = matchMedia('(max-width:52rem),(max-aspect-ratio:4/5)');
  const small = VW() < 832;
  gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75));
  gl.toneMapping = T.NeutralToneMapping;
  gl.toneMappingExposure = 1.05;
  gl.shadowMap.enabled = !small;
  gl.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 1, 90),
    DIST = 30;
  camera.position.z = DIST;
  const H = 2 * Math.tan((15 * Math.PI) / 180) * DIST;
  let W = H,
    tall = false;
  scene.environment = new T.PMREMGenerator(gl).fromScene(new T.RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.75;
  const sun = new T.DirectionalLight('#fff6e8', 2.1);
  sun.position.set(-7, 13, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  // --- shapes: one per category ---------------------------------------------
  const css = getComputedStyle(document.documentElement);
  const hue = (p) => new T.Color(css.getPropertyValue(`--${p}`).trim());
  const dark = new T.Color('#120d3d');
  const paint = (geo, color) => {
    const g = geo.index ? geo.toNonIndexed() : geo,
      n = g.attributes.position.count,
      c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) color.toArray(c, i * 3);
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.deleteAttribute('uv');
    return g;
  };
  const join = (...g) => T.mergeGeometries(g);
  const ball = (r, x, y, z, c, sy = 1) => paint(new T.SphereGeometry(r, 20, 14).scale(1, sy, 1).translate(x, y, z), c);
  const puffy = (shape, depth, bevel) =>
    new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6, curveSegments: 14 }).translate(0, 0, -depth / 2);
  const shapes = {
    engineering: (c) => {
      const s = new T.Shape(),
        hole = new T.Path();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        s[i ? 'lineTo' : 'moveTo'](0.43 * Math.cos(a), 0.43 * Math.sin(a));
      }
      s.closePath();
      hole.absarc(0, 0, 0.27, 0, 7, true);
      s.holes.push(hole);
      return paint(puffy(s, 0.2, 0.08), c);
    },
    ui: (c) => join(paint(new T.CapsuleGeometry(0.3, 0.6, 10, 24).rotateZ(Math.PI / 2), c), ball(0.235, 0.27, 0, 0.13, new T.Color('#ffffff'))),
    motion: (c) => {
      const pts = [],
        turns = 3.2;
      for (let i = 0; i <= 90; i++) {
        const t = i / 90,
          a = t * turns * 2 * Math.PI;
        pts.push(new T.Vector3(0.36 * Math.cos(a), (t - 0.5) * 0.92, 0.36 * Math.sin(a)));
      }
      const e = pts.at(-1),
        b = pts[0];
      return join(paint(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 110, 0.105, 10), c), ball(0.105, e.x, e.y, e.z, c), ball(0.105, b.x, b.y, b.z, c));
    },
    sites: (c) =>
      join(
        paint(new T.RoundedBoxGeometry(1.08, 0.82, 0.24, 5, 0.1), c),
        paint(new T.RoundedBoxGeometry(0.84, 0.36, 0.1, 3, 0.05).translate(0, -0.13, 0.1), hue('engineering')),
        ...['ui', 'motion', 'three-d'].map((p, i) => ball(0.055, -0.37 + i * 0.15, 0.24, 0.12, hue(p))),
      ),
    'three-d': (c) => paint(new T.RoundedBoxGeometry(0.76, 0.76, 0.76, 6, 0.13), c),
    mascots: (c) =>
      join(
        ball(0.5, 0, 0, 0, c),
        ball(0.1, -0.17, 0.08, 0.43, dark, 1.35),
        ball(0.1, 0.17, 0.08, 0.43, dark, 1.35),
        ball(0.033, -0.14, 0.14, 0.525, new T.Color('#fff')),
        ball(0.033, 0.2, 0.14, 0.525, new T.Color('#fff')),
        ball(0.17, -0.33, 0.4, 0, c),
        ball(0.17, 0.33, 0.4, 0, c),
        ball(0.07, 0, -0.08, 0.475, hue('video'), 0.7),
      ),
    video: (c) => {
      const s = new T.Shape();
      s.moveTo(-0.26, -0.36);
      s.lineTo(0.4, 0);
      s.lineTo(-0.26, 0.36);
      s.closePath();
      return paint(puffy(s, 0.16, 0.13), c);
    },
    decks: (c) =>
      join(...[-1, 0, 1].map((k) => paint(new T.RoundedBoxGeometry(0.98, 0.66, 0.11, 4, 0.05).translate(k * 0.09, k * 0.13, -k * 0.2), k < 0 ? c : k ? hue('ui') : hue('sites')))),
  };
  const gloss = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.16 });

  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const order = App.packOrder,
    size = {};
  for (const s of D.skills) size[s[2]] = (size[s[2]] || 0) + 1;
  const people = Object.keys(size).sort((a, b) => size[b] - size[a] || a.localeCompare(b));
  const toys = D.skills.map((s, i) => ({
    i,
    name: s[0],
    pack: s[1],
    who: s[2],
    use: s[3],
    url: s[4],
    lag: rnd(),
    spin: 0.12 + rnd() * 0.3,
    axis: new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(),
    turn: rnd() * 6.3,
    bob: rnd() * 6.3,
    p: new T.Vector3((rnd() - 0.5) * 4, -14 - rnd() * 8, (rnd() - 0.5) * 6),
    v: new T.Vector3(),
    s: 0,
    grow: 1,
    q: new T.Quaternion(),
    big: 0.9 + rnd() * 0.75,
  }));
  const meshes = {};
  for (const p of order) {
    const mine = toys.filter((t) => t.pack === p),
      m = new T.InstancedMesh(shapes[p](hue(p)), gloss, mine.length);
    mine.forEach((t, k) => ((t.mesh = m), (t.k = k)));
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add((meshes[p] = m));
  }

  // --- formations: where every toy sits, as [x, y, z, size, tidy] ------------
  const F = {},
    labels = {};
  const px = (x) => (x / W + 0.5) * VW(),
    py = (y) => (0.5 - y / H) * innerHeight;
  const place = (node, x, y) => ((node.style.left = `${px(x)}px`), (node.style.top = `${py(y)}px`));
  // Where an element sits in its own scene, whatever the scroll position
  const box = (q) => {
    const e = $(q),
      r = e.getBoundingClientRect(),
      top = r.top - e.closest('.stage').getBoundingClientRect().top;
    return { top, bottom: top + r.height };
  };
  let drop = 0;
  function build() {
    seed = 99;
    // A swarm that leaves the headline readable
    const spots = [],
      rx = tall ? W * 0.62 : W * 0.4,
      ry = tall ? H * 0.27 : H * 0.33;
    F.hero = toys.map((t) => {
      let best,
        far = -1;
      for (let k = 0; k < 14; k++) {
        const a = [(rnd() - 0.5) * W * 1.25, (rnd() - 0.5) * H * 1.2, rnd() * 10 - 7];
        const q = DIST / (DIST - a[2]),
          inside = ((a[0] * q) / rx) ** 2 + ((a[1] * q) / ry) ** 2;
        if (inside < 1 || (!tall && Math.abs(a[0] * q) < W * 0.43 && a[1] * q < H * 0.31 && a[1] * q > -H * 0.12)) continue;
        let near = 1e9;
        for (const b of spots) near = Math.min(near, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
        if (near > far) ((far = near), (best = a));
      }
      best ||= [W * 0.6, (rnd() - 0.5) * H, -3];
      spots.push(best);
      return [...best, t.big * (tall ? 0.72 : 1.12), 0];
    });
    // Eight sorted discs
    const cols = tall ? 2 : 4,
      rows = 8 / cols,
      top = box('.stage h2').bottom / innerHeight + (tall ? 0.03 : 0.045),
      cw = (W * (tall ? 0.96 : 0.92)) / cols,
      ch = (H * (0.97 - top)) / rows;
    const R = Math.min(cw * 0.42, (ch - (tall ? 0.9 : 1.75)) / 2),
      gap = R / Math.sqrt(68),
      seat = {};
    order.forEach((p, i) => {
      const x = ((i % cols) - (cols - 1) / 2) * cw,
        y = H / 2 - H * top - ch * Math.floor(i / cols) - R;
      seat[p] = [x, y, 0];
      const b = $(`#packs [data-pack="${p}"]`);
      place(b, x, y - R - 0.12);
    });
    F.packs = toys.map((t) => {
      const [x, y] = seat[t.pack],
        k = seat[t.pack][2]++,
        r = gap * Math.sqrt(k + 0.5),
        a = k * 2.39996;
      return [x + r * Math.cos(a), y + r * Math.sin(a), 0, gap * 1.72, 1];
    });
    // A skyline: one stack per author, with single-skill authors along the front (rows on a phone)
    const seen = {},
      lanes = (a) => (size[a] >= 8 ? 2 : 1),
      towers = people.filter((a) => size[a] > 1),
      singles = people.filter((a) => size[a] === 1);
    const long = size[people[0]];
    const wideness = towers.reduce((sum, a) => sum + lanes(a) + 0.35, 0),
      unit = Math.min((H * 0.6) / Math.ceil(long / 2), (W * 0.92) / wideness),
      left = {},
      floor = -H * 0.33,
      front = (W * 0.92) / singles.length;
    towers.reduce((x, a) => ((left[a] = x), x + (lanes(a) + 0.35) * unit), -W * 0.46);
    const tile = Math.min(W * 0.066, (H * (box('.sky').top / innerHeight - 0.115)) / 16.6);
    const seats = new Map([...toys].sort((a, b) => people.indexOf(a.who) - people.indexOf(b.who) || order.indexOf(a.pack) - order.indexOf(b.pack)).map((t, n) => [t, n]));
    F.authors = toys.map((t) => {
      const k = (seen[t.who] = (seen[t.who] ?? -1) + 1);
      if (tall) {
        const n = seats.get(t);
        return [((n % 14) - 6.5) * tile, H / 2 - H * 0.115 - Math.floor(n / 14) * tile, 0, tile, 1];
      }
      if (size[t.who] === 1) return [-W * 0.46 + (singles.indexOf(t.who) + 0.5) * front, -H * 0.42, 0, Math.min(front, unit) * 1.05, 1];
      const l = lanes(t.who);
      return [left[t.who] + ((k % l) + 0.5) * unit, floor + (Math.floor(k / l) + 0.5) * unit, 0, unit * 1.02, 1];
    });
    $('#tops').replaceChildren(
      ...towers.slice(0, 4).map((a) => {
        const s = App.el('span', { textContent: `${D.authors[a][0]}, ${size[a]}` });
        place(s, left[a] + (lanes(a) + 0.3) * unit, floor + (Math.ceil(size[a] / lanes(a)) - 0.5) * unit);
        return s;
      }),
    );
    // A terminal prompt
    const u = tall ? W * 0.062 : Math.min(H * 0.056, W * 0.034),
      ox = tall ? 0 : W * 0.25,
      oy = tall ? H * 0.3 : 0,
      pts = [];
    for (let k = 0; k < 150; k++) {
      const along = (k % 50) / 49,
        lane = Math.floor(k / 50) - 1,
        f = Math.abs(along * 2 - 1);
      pts.push([-5.4 + (1 - f) * 5 + lane * 0.85, 4 - along * 8, lane * 0.3]);
    }
    for (let k = 0; k < toys.length - 150; k++) pts.push([1.4 + (Math.floor(k / 3) / Math.ceil((toys.length - 150) / 3)) * 4.8, -3.9 + (k % 3) * 0.72, (k % 3) * 0.3]);
    F.setup = toys.map((t) => {
      const [x, y, z] = pts[(t.i * 97) % pts.length];
      return [ox + x * u, oy + y * u, z, u * 1.15, 0.8];
    });
    ring();
  }
  // The chosen skills in the middle, all the others in orbit around them
  function ring() {
    const [, make, check] = App.jobs[App.job],
      chosen = [...make, ...(check ? [check] : [])],
      cx = tall ? 0 : W * 0.18,
      gapTop = 62,
      gapEnd = tall ? box('.ask').top - 14 : 0,
      cy = tall ? H / 2 - ((gapTop + gapEnd) / 2 / innerHeight) * H : H * 0.1;
    const r0 = tall
        ? Math.min(W * 0.42, ((gapEnd - gapTop) / 2 / innerHeight) * H * 0.88)
        : Math.min(W * 0.235, H * 0.42, (cy - H / 2 + (box('.answer').top / innerHeight) * H) * 0.86),
      room = tall ? Math.min(W * 0.3, r0 * 0.8) : W * 0.14;
    F.jobs = toys.map((t) => {
      const c = chosen.indexOf(t.name);
      if (c >= 0) return [cx + (c - (chosen.length - 1) / 2) * room, tall ? cy * 0.84 : cy + 0.4, 5, tall ? Math.min(1.35, r0 * 0.52) : 2.5, 1];
      return { r: r0 * (1 + (t.lag - 0.5) * 0.22), a: t.i * 2.39996, z: -4 + Math.sin(t.bob) * 1.6, cx, cy, s: tall ? 0.42 : 0.62 };
    });
    $('#picked').replaceChildren(
      ...(tall ? [] : chosen).map((name, c) => {
        const s = App.el('span', { textContent: name }),
          q = DIST / (DIST - 5);
        place(s, (cx + (c - (chosen.length - 1) / 2) * room) * q, (cy + (tall ? 0.2 : 0.4)) * q - (tall ? 1.15 + (c % 2) * 0.75 : 2.05));
        return s;
      }),
    );
  }
  App.onJob = ring;

  // --- scroll ----------------------------------------------------------------
  const scenes = [...document.querySelectorAll('[data-form]')],
    grounds = { hero: '#b4bcff', packs: '#c2f2de', jobs: '#ffc9e0', authors: '#ffe89c', setup: '#b4bcff' };
  const tint = Object.fromEntries(Object.entries(grounds).map(([k, v]) => [k, new T.Color(v)])),
    mix = new T.Color();
  let stops = [],
    from = 'hero',
    to = 'hero',
    f = 0,
    asleep = false;
  function measure() {
    tall = phone.matches;
    camera.aspect = VW() / innerHeight;
    camera.updateProjectionMatrix();
    W = H * camera.aspect;
    const c = sun.shadow.camera;
    c.left = -W * 0.7;
    c.right = W * 0.7;
    c.top = H * 0.7;
    c.bottom = -H * 0.7;
    c.near = 1;
    c.far = 50;
    c.updateProjectionMatrix();
    gl.setSize(VW(), innerHeight, false);
    stops = scenes.map((s) => ({ name: s.dataset.form, start: s.offsetTop, end: s.offsetTop + s.offsetHeight - innerHeight }));
    build();
    read();
  }
  function read() {
    const y = scrollY;
    from = to = stops[0].name;
    f = 0;
    for (let k = 1; k < stops.length; k++) {
      const begin = Math.max(stops[k - 1].end, stops[k].start - innerHeight),
        e = (y - begin) / (stops[k].start - begin);
      if (e >= 0) {
        from = stops[k - 1].name;
        to = stops[k].name;
        f = Math.min(1, e);
      }
    }
    drop = (Math.max(0, y - stops.at(-1).start) / innerHeight) * H;
    const sheet = $('#skills').getBoundingClientRect(),
      ink = $('#mcp').getBoundingClientRect(),
      foot = $('footer').getBoundingClientRect();
    asleep = (sheet.top <= 0 && ink.bottom >= innerHeight) || foot.top <= 0;
    mix.copy(tint[from]).lerp(tint[to], f);
    document.documentElement.style.setProperty('--ground', `#${mix.getHexString()}`);
    for (const s of scenes) {
      const n = s.dataset.form,
        on = n === to ? f : n === from ? 1 - f : 0,
        layer = { packs: '#packs', jobs: '#picked', authors: '#tops' }[n];
      if (layer) {
        const o = Math.max(0, on * 5 - 4);
        $(layer).style.opacity = o;
        $(layer).style.visibility = o ? 'visible' : 'hidden';
      }
    }
  }

  // --- pointer ---------------------------------------------------------------
  const mouse = { x: 0, y: 0, on: false, sx: 0, sy: 0 },
    tip = $('#tip');
  let hot = null,
    free = false;
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      Object.assign(mouse, { on: true, sx: e.clientX, sy: e.clientY, x: (e.clientX / VW() - 0.5) * W, y: (0.5 - e.clientY / innerHeight) * H });
      free = !e.target.closest('a,button,input,code,.sheet,.ink,footer,.bar');
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    mouse.on = false;
  });
  addEventListener('click', (e) => {
    if (hot && hot.url && !e.target.closest('a,button,input,code') && !String(getSelection())) open(hot.url, '_blank', 'noopener');
  });
  function hover() {
    let best = null,
      near = 1e9;
    if (mouse.on && free && !asleep)
      for (const t of toys) {
        const q = DIST / (DIST - t.p.z),
          d = Math.hypot(t.p.x * q - mouse.x, t.p.y * q - mouse.y),
          r = t.s * q * 0.6;
        if (d < r && d - t.p.z * 0.1 < near) ((near = d - t.p.z * 0.1), (best = t));
      }
    if (best !== hot) {
      hot = best;
      tip.hidden = !hot;
      document.body.style.cursor = hot && hot.url ? 'pointer' : '';
      if (hot)
        tip.replaceChildren(
          App.el('b', { textContent: hot.name }),
          `${hot.use}. `,
          App.el('small', { textContent: hot.url ? `By ${D.authors[hot.who][0]}` : 'Made for this collection' }),
        );
    }
    if (hot) tip.style.transform = `translate(${Math.min(mouse.sx + 18, VW() - tip.offsetWidth - 12)}px,${Math.min(mouse.sy + 18, innerHeight - tip.offsetHeight - 12)}px)`;
  }

  // --- every frame -------------------------------------------------------------
  const o = new T.Object3D(),
    qa = new T.Quaternion(),
    qb = new T.Quaternion(),
    eu = new T.Euler(),
    A = [],
    B = [];
  const tilt = {
    engineering: [0.35, 0.3, 0.2],
    ui: [0.2, -0.25, 0.25],
    motion: [0.35, 0, -0.35],
    sites: [0.12, -0.4, 0.08],
    'three-d': [0.6, 0.75, 0],
    mascots: [0, 0, 0],
    video: [0.1, -0.4, 0],
    decks: [0.15, -0.45, 0.05],
  };
  const at = (name, t, now, out) => {
    const g = F[name][t.i];
    if (Array.isArray(g)) {
      for (let k = 0; k < 5; k++) out[k] = g[k];
    } else {
      const a = g.a + now * 0.09;
      out[0] = g.cx + Math.cos(a) * g.r;
      out[1] = g.cy + Math.sin(a) * g.r;
      out[2] = g.z;
      out[3] = g.s;
      out[4] = 0;
    }
    if (name === 'setup' && tall) out[1] += drop;
    if (name === 'hero') {
      out[0] += Math.sin(now * 0.35 + t.bob) * 0.22;
      out[1] += Math.cos(now * 0.43 + t.bob * 2) * 0.28;
    }
    return out;
  };
  // On a slow computer, drop the shadows first and then the sharpness
  let slow = 0,
    level = 0;
  function pace(gone) {
    slow = gone > 0.03 && gone < 0.24 ? slow + 1 : Math.max(0, slow - 2);
    if (slow < 40 || level > 1) return;
    slow = 0;
    if (level++) gl.setPixelRatio(1);
    else {
      sun.castShadow = false;
    }
  }
  let last = 0;
  function frame(ms) {
    requestAnimationFrame(frame);
    const now = calm ? 0 : ms / 1000,
      gone = Math.min(0.25, (ms - last) / 1000 || 0.016),
      parts = Math.ceil(gone / 0.017),
      dt = gone / parts;
    last = ms;
    if (!asleep) pace(gone);
    if (asleep) {
      if (hot) hover();
      return;
    }
    hover();
    for (const t of toys) {
      const a = at(from, t, now, A),
        b = at(to, t, now, B);
      let e = Math.min(1, Math.max(0, f * 1.7 - t.lag * 0.7));
      e = e * e * (3 - 2 * e);
      const arc = Math.sin(e * Math.PI) * 3 * (t.lag - 0.3);
      const x = a[0] + (b[0] - a[0]) * e,
        y = a[1] + (b[1] - a[1]) * e,
        z = a[2] + (b[2] - a[2]) * e + arc,
        s = a[3] + (b[3] - a[3]) * e,
        tidy = a[4] + (b[4] - a[4]) * e;
      if (calm) {
        t.p.set(x, y, z);
        t.s = s;
      } else {
        const k = 46 + t.lag * 34,
          damp = Math.exp(-dt * 9.5);
        for (let n = 0; n < parts; n++) {
          t.v.x += (x - t.p.x) * k * dt;
          t.v.y += (y - t.p.y) * k * dt;
          t.v.z += (z - t.p.z) * k * dt;
          if (mouse.on && t !== hot) {
            const q = DIST / (DIST - t.p.z),
              dx = t.p.x - mouse.x / q,
              dy = t.p.y - mouse.y / q,
              d = Math.hypot(dx, dy) || 0.01,
              reach = tidy > 0.5 ? 0.9 : 3;
            if (d < reach) {
              const push = ((1 - d / reach) ** 2 * (tidy > 0.5 ? 26 : 95) * dt) / d;
              t.v.x += dx * push;
              t.v.y += dy * push;
            }
          }
          t.v.multiplyScalar(damp);
          t.p.addScaledVector(t.v, dt);
        }
        t.s += (s - t.s) * (1 - Math.exp(-gone * 7));
      }
      t.grow += ((t === hot ? (tidy > 0.5 && s < 1 ? 1.9 : 1.25) : 1) - t.grow) * (1 - Math.exp(-gone * 14));
      qa.setFromAxisAngle(t.axis, t.turn + now * t.spin * 2);
      const w = tilt[t.pack];
      if (t.pack === 'mascots') {
        // they watch the pointer
        eu.set(mouse.on ? (t.p.y - mouse.y) * 0.06 : 0, mouse.on ? (mouse.x - t.p.x) * 0.06 : 0, Math.sin(now * 1.4 + t.bob) * 0.14);
        qa.setFromEuler(eu);
        qb.copy(qa);
      } else {
        eu.set(w[0] + Math.sin(now * 0.9 + t.bob) * 0.09, w[1] + Math.cos(now * 0.8 + t.bob) * 0.14, w[2]);
        qb.setFromEuler(eu);
      }
      o.position.copy(t.p);
      o.quaternion.copy(qa).slerp(qb, tidy);
      o.scale.setScalar(Math.max(0.0001, t.s * t.grow));
      if (t === hot) o.position.z += 1;
      o.updateMatrix();
      t.mesh.setMatrixAt(t.k, o.matrix);
    }
    for (const p of order) meshes[p].instanceMatrix.needsUpdate = true;
    gl.render(scene, camera);
  }
  let wide = VW(),
    high = innerHeight;
  addEventListener('resize', () => {
    if (VW() !== wide || Math.abs(innerHeight - high) > 120) {
      wide = VW();
      high = innerHeight;
      measure();
    }
  });
  addEventListener('scroll', read, { passive: true });
  new ResizeObserver(() => {
    stops = scenes.map((s) => ({ name: s.dataset.form, start: s.offsetTop, end: s.offsetTop + s.offsetHeight - innerHeight }));
    read();
  }).observe(document.body);
  measure();
  requestAnimationFrame(frame);
})();
