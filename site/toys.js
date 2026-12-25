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
  gl.toneMappingExposure = 1.12;
  gl.shadowMap.enabled = true;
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
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.radius = small ? 4 : 7;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  // The wall the toys throw their shadows on. It moves closer when they are tidy.
  const wall = new T.Mesh(new T.PlaneGeometry(120, 80), new T.ShadowMaterial({ color: '#17124f', opacity: 0.2 }));
  wall.receiveShadow = true;
  wall.position.z = -8;
  scene.add(wall);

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
    // The three axes a modeller moves things along
    blender: (c) => {
      const arm = (turn, tip, x, y, z) => [paint(turn(new T.CapsuleGeometry(0.075, 0.44, 6, 14).translate(0, 0.3, 0)), c), ball(0.165, x, y, z, hue(tip))];
      return join(
        ball(0.27, 0, 0, 0, c),
        ...arm((g) => g, 'three-d', 0, 0.58, 0),
        ...arm((g) => g.rotateZ(-Math.PI / 2), 'ui', 0.58, 0, 0),
        ...arm((g) => g.rotateX(Math.PI / 2), 'engineering', 0, 0, 0.58),
      );
    },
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

  const metal = new T.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.55,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 2.1,
    iridescence: 0.5,
    iridescenceIOR: 1.5,
  });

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
    core: s[5],
    loose: 0,
    whirl: 0,
    lag: rnd(),
    spin: 0.12 + rnd() * 0.3,
    axis: new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(),
    turn: rnd() * 6.3,
    bob: rnd() * 6.3,
    p: new T.Vector3(0, 0, -6),
    v: new T.Vector3((rnd() - 0.5) * 90, (rnd() - 0.5) * 60, rnd() * 20),
    s: 0,
    grow: 1,
    q: new T.Quaternion(),
    big: 0.9 + rnd() * 0.75,
  }));
  // Two meshes per category: glossy, and metal for the recommended skills
  const meshes = [];
  for (const p of order)
    for (const core of [0, 1]) {
      const mine = toys.filter((t) => t.pack === p && t.core === core);
      if (!mine.length) continue;
      const m = new T.InstancedMesh(shapes[p](hue(p)), core ? metal : gloss, mine.length);
      mine.forEach((t, k) => ((t.mesh = m), (t.k = k)));
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      scene.add(m);
      meshes.push(m);
    }
  const tilt = {
    engineering: [0.35, 0.3, 0.2],
    ui: [0.2, -0.25, 0.25],
    motion: [0.35, 0, -0.35],
    sites: [0.12, -0.4, 0.08],
    'three-d': [0.6, 0.75, 0],
    blender: [0.45, -0.7, 0],
    mascots: [0, 0, 0],
    video: [0.1, -0.4, 0],
    decks: [0.15, -0.45, 0.05],
  };
  // Photograph each toy once, for the list and the tiles further down the page
  {
    const studio = new T.Scene(),
      lens = new T.PerspectiveCamera(24, 1, 1, 20),
      key = new T.DirectionalLight('#fff6e8', 2.2);
    studio.environment = scene.environment;
    studio.environmentIntensity = 0.8;
    key.position.set(-3, 5, 6);
    studio.add(key);
    lens.position.z = 3.5;
    const ratio = gl.getPixelRatio();
    gl.setPixelRatio(1);
    gl.setSize(320, 320, false);
    for (const p of order)
      for (const core of [0, 1]) {
        const m = new T.Mesh(shapes[p](hue(p)), core ? metal : gloss);
        m.rotation.set(tilt[p][0], tilt[p][1], tilt[p][2]);
        studio.add(m);
        gl.render(studio, lens);
        document.documentElement.style.setProperty(`--pic-${p}-${core}`, `url(${canvas.toDataURL('image/png')})`);
        studio.remove(m);
        m.geometry.dispose();
      }
    gl.setPixelRatio(ratio);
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
    // One sorted disc per category
    const cols = tall ? 3 : 5,
      rows = Math.ceil(order.length / cols),
      top = box('.hint').bottom / innerHeight + (tall ? 0.03 : 0.045),
      cw = (W * (tall ? 0.96 : 0.92)) / cols,
      ch = (H * (0.97 - top)) / rows;
    const R = Math.min(cw * 0.42, (ch - (tall ? 0.9 : 1.75)) / 2),
      gap = R / Math.sqrt(Math.max(...order.map((p) => toys.filter((t) => t.pack === p).length))),
      seat = {};
    order.forEach((p, i) => {
      const inRow = Math.min(cols, order.length - Math.floor(i / cols) * cols),
        x = ((i % cols) - (inRow - 1) / 2) * cw,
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
      lanes = (a) => (size[a] >= 8 ? Math.max(2, Math.round(size[a] / 19)) : 1),
      floors = (a) => Math.ceil(size[a] / lanes(a)),
      towers = people.filter((a) => size[a] > 1),
      singles = people.filter((a) => size[a] === 1);
    const tallest = Math.max(...people.map(floors));
    const wideness = towers.reduce((sum, a) => sum + lanes(a) + 0.35, 0),
      unit = Math.min((H * 0.6) / tallest, (W * 0.92) / wideness),
      left = {},
      floor = -H * 0.33,
      front = (W * 0.92) / singles.length;
    towers.reduce((x, a) => ((left[a] = x), x + (lanes(a) + 0.35) * unit), -W * 0.46);
    // On a phone: as few columns as fit above the text
    const room = H * (box('.sky').top / innerHeight - 0.115),
      fits = (n) => Math.min((W * 0.924) / n, room / (Math.ceil(toys.length / n) + 0.6));
    let columns = 14;
    while (columns < 30 && fits(columns + 1) > fits(columns)) columns++;
    const tile = fits(columns);
    const seats = new Map([...toys].sort((a, b) => people.indexOf(a.who) - people.indexOf(b.who) || order.indexOf(a.pack) - order.indexOf(b.pack)).map((t, n) => [t, n]));
    F.authors = toys.map((t) => {
      const k = (seen[t.who] = (seen[t.who] ?? -1) + 1);
      if (tall) {
        const n = seats.get(t);
        return [((n % columns) - (columns - 1) / 2) * tile, H / 2 - H * 0.115 - Math.floor(n / columns) * tile, 0, tile, 1];
      }
      if (size[t.who] === 1) return [-W * 0.46 + (singles.indexOf(t.who) + 0.5) * front, -H * 0.42, 0, Math.min(front, unit) * 1.05, 1];
      const l = lanes(t.who);
      return [left[t.who] + ((k % l) + 0.5) * unit, floor + (Math.floor(k / l) + 0.5) * unit, 0, unit * 1.02, 1];
    });
    $('#tops').replaceChildren(
      // A name needs free sky to its right, so it goes on the last of equally tall towers
      ...towers.slice(0, 5).filter((a, i) => floors(a) - floors(towers[i + 1]) >= 2).map((a) => {
        const s = App.el('span', { textContent: `${D.authors[a][0]}, ${size[a]}` });
        place(s, left[a] + (lanes(a) + 0.3) * unit, floor + (floors(a) - 0.5) * unit);
        return s;
      }),
    );
    // A terminal prompt
    const u = tall ? W * 0.062 : Math.min(H * 0.056, W * 0.034),
      ox = tall ? 0 : W * 0.25,
      oy = tall ? H * 0.3 : 0,
      pts = [];
    const stroke = Math.round(toys.length * 0.225),
      arrow = stroke * 3,
      dash = toys.length - arrow;
    for (let k = 0; k < arrow; k++) {
      const along = (k % stroke) / (stroke - 1),
        lane = Math.floor(k / stroke) - 1,
        f = Math.abs(along * 2 - 1);
      pts.push([-5.4 + (1 - f) * 5 + lane * 0.85, 4 - along * 8, lane * 0.3]);
    }
    for (let k = 0; k < dash; k++) pts.push([1.4 + (Math.floor(k / 3) / Math.ceil(dash / 3)) * 4.8, -3.9 + (k % 3) * 0.72, (k % 3) * 0.3]);
    F.setup = toys.map((t) => {
      const [x, y, z] = pts[(t.i * 97) % pts.length];
      return [ox + x * u, oy + y * u, z, u * Math.min(1.15, 17 / Math.sqrt(toys.length)), 0.8];
    });
    // The pile at the end
    const chunk = tall ? 0.95 : 1.5,
      across = Math.floor((W * 1.12) / (chunk * 0.74)),
      high = new Array(across * 2).fill(0);
    F.end = toys.map((t) => {
      const c = (((t.i * 97) % toys.length) * 37) % high.length,
        x = ((c % across) / (across - 1) - 0.5) * W * 1.1,
        row = high[c]++,
        back = c >= across;
      return [x + (row % 2 ? 0.3 : -0.1) * chunk, -H / 2 + (row + 0.42) * chunk * 0.7 + (back ? 0.5 : 0), back ? -1.4 : 0.6 - row * 0.2, chunk * (0.85 + t.lag * 0.3), 0, 1];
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
  App.onJob = () => {
    ring();
    const [, make, check] = App.jobs[App.job];
    for (const t of toys) if (make.includes(t.name) || t.name === check) t.whirl = 1;
  };

  // --- scroll ----------------------------------------------------------------
  const scenes = [...document.querySelectorAll('[data-form]')],
    grounds = { hero: '#b4bcff', packs: '#c2f2de', jobs: '#ffc9e0', authors: '#ffe89c', setup: '#b4bcff', end: '#ffd9a8' },
    walls = { hero: -7.5, packs: -0.8, jobs: -6.5, authors: -0.8, setup: -1.6, end: -3 };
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
    drop = (Math.max(0, y - stops.find((s) => s.name === 'setup').start) / innerHeight) * H;
    const sheet = $('#skills').getBoundingClientRect(),
      ink = $('#mcp').getBoundingClientRect(),
      foot = $('#thanks').getBoundingClientRect();
    asleep = (sheet.top <= 0 && ink.bottom >= innerHeight) || (foot.top <= 0 && foot.bottom >= innerHeight);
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
      free = !e.target.closest('a,button,input,code,.sheet,.ink,.blue,.bar');
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    mouse.on = false;
  });
  const busy = (e) => !free || e.target.closest('a,button,input,code,label');
  let held = null,
    moved = 0;
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.button || busy(e)) return;
    moved = 0;
    if (hot) {
      held = hot;
      e.preventDefault();
    }
  });
  addEventListener(
    'pointermove',
    (e) => {
      moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    },
    { passive: true },
  );
  addEventListener('pointerup', () => {
    if (held && moved > 8) held.loose = 1;
    held = null;
  });
  addEventListener('click', (e) => {
    if (busy(e) || moved > 8 || String(getSelection())) return;
    if (hot) {
      if (hot.url) open(hot.url, '_blank', 'noopener');
    } else if (!asleep && !calm) blast(mouse.x, mouse.y);
  });
  // Click on nothing, and everything nearby jumps
  function blast(x, y) {
    for (const t of toys) {
      const q = DIST / (DIST - t.p.z),
        dx = t.p.x - x / q,
        dy = t.p.y - y / q,
        d = Math.hypot(dx, dy) || 0.1;
      if (d > 9) continue;
      const hit = (1 - d / 9) * 34;
      t.v.x += (dx / d) * hit;
      t.v.y += (dy / d) * hit + 4;
      t.v.z += hit * 0.35;
      t.loose = Math.max(t.loose, 0.75 * (1 - d / 9) + 0.15);
      t.whirl = 1;
    }
  }
  const seen = new T.Vector3();
  function hover() {
    let best = null,
      near = 1e9;
    if (held) best = held;
    else if (mouse.on && free && !asleep)
      for (const t of toys) {
        const q = DIST / (DIST - t.p.z);
        seen.copy(t.p).project(camera);
        const d = Math.hypot((seen.x * W) / 2 - mouse.x, (seen.y * H) / 2 - mouse.y),
          r = t.s * q * 0.6;
        if (d < r && d - t.p.z * 0.1 < near) ((near = d - t.p.z * 0.1), (best = t));
      }
    if (best !== hot) {
      hot = best;
      tip.hidden = !hot;
      document.body.style.cursor = hot ? 'grab' : '';
      if (hot)
        tip.replaceChildren(
          App.el('b', { textContent: hot.name }),
          `${hot.use}. `,
          App.el('small', { textContent: `${hot.url ? `By ${D.authors[hot.who][0]}` : 'Made for this collection'}${hot.core ? '. Recommended' : ''}` }),
        );
    }
    if (hot) tip.style.transform = `translate(${Math.min(mouse.sx + 18, VW() - tip.offsetWidth - 12)}px,${Math.min(mouse.sy + 18, innerHeight - tip.offsetHeight - 12)}px)`;
  }

  // --- every frame -------------------------------------------------------------
  const o = new T.Object3D(),
    qa = new T.Quaternion(),
    qb = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    eu = new T.Euler(),
    A = [],
    B = [];
  const at = (name, t, now, out) => {
    const g = F[name][t.i];
    if (Array.isArray(g)) {
      for (let k = 0; k < 6; k++) out[k] = g[k] || 0;
    } else {
      const a = g.a + now * 0.09;
      out[0] = g.cx + Math.cos(a) * g.r;
      out[1] = g.cy + Math.sin(a) * g.r;
      out[2] = g.z;
      out[3] = g.s;
      out[4] = out[5] = 0;
    }
    if (name === 'setup' && to === 'end') out[1] += H * 1.5;
    else if (name === 'setup' && tall) out[1] += drop;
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
    // The camera leans with the pointer, which is what makes the depth visible
    const ease = 1 - Math.exp(-gone * 4);
    camera.position.x += ((mouse.on && !calm ? (mouse.x / W) * 5 : 0) - camera.position.x) * ease;
    camera.position.y += ((mouse.on && !calm ? (mouse.y / H) * 3 : 0) - camera.position.y) * ease;
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    wall.position.z = walls[from] + (walls[to] - walls[from]) * f;
    hover();
    for (const t of toys) {
      const a = at(from, t, now, A),
        b = at(to, t, now, B);
      let e = Math.min(1, Math.max(0, f * 1.7 - t.lag * 0.7));
      e = e * e * (3 - 2 * e);
      const arc = Math.sin(e * Math.PI) * 3 * (t.lag - 0.3);
      const swirl = calm || to === 'end' ? 0 : Math.sin(e * Math.PI) * (0.35 + t.lag * 0.9),
        sin = Math.sin(swirl),
        cos = Math.cos(swirl),
        x0 = a[0] + (b[0] - a[0]) * e,
        y0 = a[1] + (b[1] - a[1]) * e;
      const x = x0 * cos - y0 * sin,
        y = x0 * sin + y0 * cos,
        z = a[2] + (b[2] - a[2]) * e + arc,
        s = a[3] + (b[3] - a[3]) * e,
        tidy = a[4] + (b[4] - a[4]) * e,
        rest = a[5] + (b[5] - a[5]) * e;
      if (calm) {
        t.p.set(x, y, z);
        t.s = s;
      } else {
        const hold = t === held,
          k = (46 + t.lag * 34) * (1 - Math.min(1, t.loose * 1.6)) ** 2,
          damp = Math.exp(-dt * (9.5 - 9 * Math.min(1, t.loose * 1.6)));
        t.loose = Math.max(0, t.loose - gone * 0.55);
        for (let n = 0; n < parts; n++) {
          if (hold) {
            const q = DIST / (DIST - 5);
            t.v.set((mouse.x / q - t.p.x) * 16, (mouse.y / q - t.p.y) * 16, (5 - t.p.z) * 10);
            t.p.addScaledVector(t.v, dt);
            continue;
          }
          if (t.loose > 0.3) {
            // thrown: it falls, and bounces off the edges of the window
            t.v.y -= 26 * dt;
            const q = DIST / (DIST - t.p.z);
            if (t.p.y * q < -H / 2 + 0.5 && t.v.y < 0) t.v.y *= -0.62;
            if (Math.abs(t.p.x * q) > W / 2 - 0.5 && t.v.x * t.p.x > 0) t.v.x *= -0.7;
          }
          t.v.x += (x - t.p.x) * k * dt;
          t.v.y += (y - t.p.y) * k * dt;
          t.v.z += (z - t.p.z) * k * dt;
          if (mouse.on && t !== hot && !t.loose) {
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
      t.whirl = Math.max(0, t.whirl - gone * 1.1);
      if (App.lit === t.pack) t.grow += (1.35 - t.grow) * (1 - Math.exp(-gone * 12));
      qa.setFromAxisAngle(t.axis, t.turn + now * t.spin * 2);
      if (rest) qa.slerp(qb.setFromAxisAngle(t.axis, t.turn), rest);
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
      if (t.whirl) o.quaternion.multiply(qa.setFromAxisAngle(up, t.whirl ** 2 * Math.PI * 4));
      o.scale.setScalar(Math.max(0.0001, t.s * t.grow));
      if (t === hot) o.position.z += 1;
      o.updateMatrix();
      t.mesh.setMatrixAt(t.k, o.matrix);
    }
    for (const m of meshes) m.instanceMatrix.needsUpdate = true;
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
