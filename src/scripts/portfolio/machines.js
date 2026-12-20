export function createMachines(THREE, createRenderer) {
  const T = THREE,
    renderer = createRenderer();
  if (!renderer) return null;
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 90);
  cam.position.z = 22;
  const dome = document.createElement('canvas');
  dome.width = 1024;
  dome.height = 512;
  const ctx = dome.getContext('2d');
  ctx.fillStyle = '#17222d';
  ctx.fillRect(0, 0, 1024, 512);
  for (let [x, y, w, h, c] of [
    [0, 0, 1024, 110, '#dae7fb'],
    [0, 112, 1024, 36, '#354353'],
    [0, 292, 1024, 100, '#080a14'],
    [0, 398, 1024, 45, '#96a7bb'],
    [65, 0, 33, 512, '#ffffff'],
    [140, 0, 90, 512, '#070e13'],
    [335, 100, 76, 240, '#dafcff'],
    [463, 0, 20, 512, '#ffffff'],
    [505, 145, 70, 182, '#0d131d'],
    [660, 90, 24, 230, '#dcfaff'],
    [824, 5, 114, 350, '#ffffed'],
    [959, 188, 32, 144, '#0d1723'],
  ]) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  }
  const env = new T.CanvasTexture(dome);
  env.colorSpace = T.SRGBColorSpace;
  env.mapping = T.EquirectangularReflectionMapping;
  const gen = new T.PMREMGenerator(renderer),
    room = gen.fromEquirectangular(env);
  scene.environment = room.texture;
  gen.dispose();
  env.dispose();
  function light(c, i, x, y, z) {
    let l = new T.DirectionalLight(c, i);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  }
  light(0xfffbee, 2.45, -6, 8, 11);
  light(0xc1e2ff, 1.52, 9, 4, 7);
  light(0xeeffff, 2.1, 1, -7, -6);
  let lamp = new T.PointLight(0x11fcff, 4, 5, 1.5);
  scene.add(lamp);
  const full = Math.PI * 2,
    cos = Math.cos,
    sin = Math.sin;
  let mats = [],
    textures = [];
  function metal(color, metalness = 0.75, roughness = 0.29) {
    let m = new T.MeshStandardMaterial({ color, metalness, roughness });
    mats.push(m);
    return m;
  }
  function unlit(color, extras = {}) {
    let m = new T.MeshBasicMaterial({ color, ...extras });
    mats.push(m);
    return m;
  }
  const black = metal(0x0e141c, 0.44),
    carbon = metal(0x232b36, 0.62),
    iron = metal(0x535d68),
    rim = metal(0xb6c3cb, 0.86, 0.19),
    foil = metal(0x939598),
    ink = metal(0x050609, 0.3),
    gold = metal(0xffc540, 0.68, 0.29),
    acid = unlit(0xf6fd1d),
    cyan = unlit(0x33ffff),
    ice = unlit(0xbaffff),
    white = unlit(0xe1edfa),
    slate = metal(0x364152, 0.65, 0.36);
  let seq = 27987;
  const rand = () => (seq = (seq * 16807) % 2147483647) / 2147483647;
  function paint(size, fn) {
    let c = document.createElement('canvas');
    c.width = c.height = size;
    let g = c.getContext('2d');
    g.scale(size / 512, size / 512);
    fn(g);
    let map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    textures.push(map);
    return map;
  }
  const hatch = paint(256, (g) => {
    g.fillStyle = '#0b1117';
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#f5fa13';
    for (let i = -1; i < 7; i++) {
      g.beginPath();
      g.moveTo(i * 102, 0);
      g.lineTo(i * 102 + 55, 0);
      g.lineTo(i * 102 + 6, 512);
      g.lineTo(i * 102 - 49, 512);
      g.fill();
    }
  });
  const warning = unlit(0xffffff, { map: hatch });
  let batch = new Map(),
    geos = new Set(),
    unitCube = new T.BoxGeometry(1, 1, 1),
    cyl = new T.CylinderGeometry(1, 1, 1, 36).rotateX(Math.PI / 2),
    hex = new T.CylinderGeometry(1, 1, 1, 6).rotateX(Math.PI / 2);
  function group(parent) {
    let node = new T.Group();
    parent.add(node);
    return node;
  }
  function put(g, geo, m, x = 0, y = 0, z = 0, rot = 0, w = 1, h = 1, d = 1) {
    geos.add(geo);
    let mesh = new T.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.rotation.z = rot;
    mesh.scale.set(w, h, d);
    g.add(mesh);
    return mesh;
  }
  function box(g, m, x, y, z, w, h, d, rot = 0) {
    return put(g, unitCube, m, x, y, z, rot, w, h, d);
  }
  function disc(g, m, r, z, h, x = 0, y = 0, shape = cyl) {
    return put(g, shape, m, x, y, z, 0, r, r, h);
  }
  function bolt(g, x, y, z, r = 0.07) {
    disc(g, ink, r * 1.36, z, 0.012, x, y);
    disc(g, foil, r, z + 0.013, 0.025, x, y, hex);
    disc(g, black, r * 0.54, z + 0.029, 0.008, x, y, hex);
  }
  function shape(points, depth, bev = 0.012) {
    let s = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    s.closePath();
    let geom = new T.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: !!bev,
      bevelThickness: bev,
      bevelSize: bev,
      bevelSegments: 1,
    });
    geom.translate(0, 0, -depth / 2);
    return geom;
  }
  function slab(g, m, x, y, z, w, h, d, k = 0.1, b = 0.016) {
    let a = w / 2,
      c = h / 2;
    return put(
      g,
      shape(
        [
          [-a + k, -c],
          [a - k, -c],
          [a, -c + k],
          [a, c - k],
          [a - k, c],
          [-a + k, c],
          [-a, c - k],
          [-a, -c + k],
        ],
        d,
        b,
      ),
      m,
      x,
      y,
      z,
    );
  }
  function arc(g, m, inner, outer, z, depth, a = 0, len = full, bev = 0.009) {
    let h = new T.Shape();
    h.absarc(0, 0, outer, 0, len, false);
    if (len === full) {
      let path = new T.Path();
      path.absarc(0, 0, inner, 0, full, true);
      h.holes.push(path);
    } else {
      h.lineTo(inner * cos(len), inner * sin(len));
      h.absarc(0, 0, inner, len, 0, true);
      h.closePath();
    }
    let geo = new T.ExtrudeGeometry(h, {
      depth,
      bevelEnabled: !!bev,
      bevelThickness: bev,
      bevelSize: bev,
      bevelSegments: 1,
      curveSegments: Math.max(6, Math.ceil(len * 7)),
    });
    geo.translate(0, 0, -depth * 0.5);
    return put(g, geo, m, 0, 0, z, a);
  }
  function radial(g, m, r, a, z, w, h, d, angle = 0) {
    return box(g, m, r * cos(a), r * sin(a), z, w, h, d, a + angle);
  }
  function ringBolts(g, r, z, count, s = 0.05) {
    for (let j = 0; j < count; j++) {
      let a = (j * full) / count;
      bolt(g, cos(a) * r, sin(a) * r, z, s);
    }
  }
  function bundle(g) {
    for (let part of [...g.children]) if (part.isGroup) bundle(part);
    const parts = new Map();
    for (let obj of g.children)
      if (obj.isMesh) {
        let key = obj.material.id;
        if (!parts.has(key)) parts.set(key, []);
        parts.get(key).push(obj);
      }
    for (let meshes of parts.values()) {
      if (meshes.length < 2) continue;
      let attr = [],
        norm = [],
        uv = [];
      for (let obj of meshes) {
        obj.updateMatrix();
        let geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
        geo.applyMatrix4(obj.matrix);
        for (let [k, tgt] of [
          ['position', attr],
          ['normal', norm],
          ['uv', uv],
        ]) {
          let arr = geo.attributes[k].array;
          for (let j = 0; j < arr.length; j++) tgt.push(arr[j]);
        }
        geo.dispose();
        g.remove(obj);
      }
      let combined = new T.BufferGeometry();
      for (let [k, array, n] of [
        ['position', attr, 3],
        ['normal', norm, 3],
        ['uv', uv, 2],
      ])
        combined.setAttribute(k, new T.Float32BufferAttribute(array, n));
      put(g, combined, meshes[0].material);
    }
  }
  const lens = group(scene),
    back = group(lens),
    middle = group(lens),
    front = group(lens),
    iris = group(scene),
    petals = [],
    fins = [];
  disc(back, carbon, 1.72, -0.83, 0.5);
  for (let j = 0; j < 8; j++) {
    let a = (j * full) / 8 + 0.03;
    arc(back, j % 2 ? iron : slate, 1.57, 1.94, -0.83, 0.38, a, 0.675, 0.032);
    radial(back, j === 2 ? acid : rim, 1.96, a + 0.25, -0.82, 0.1, 0.44, 0.18);
  }
  arc(back, ink, 1.34, 1.85, -0.43, 0.28);
  arc(back, cyan, 1.74, 1.79, -0.26, 0.13);
  for (let j = 0; j < 42; j++)
    radial(back, j % 6 ? iron : rim, 1.6, (j * full) / 42, -0.14, 0.28, 0.064, 0.69);
  for (let j = 0; j < 3; j++) {
    const curve = new T.CatmullRomCurve3(
      [
        [0.5, 1.3, -0.89],
        [0.68 + j * 0.26, 1.99 + j * 0.1, -0.99],
        [1.23 + j * 0.18, 2.3 - j * 0.08, -0.68],
        [1.82 + j * 0.22, 1.9 - j * 0.15, -0.56],
        [2.22 + j * 0.135, 0.9 - j * 0.23, -0.5],
        [2.12, 0.36 - j * 0.15, -0.39],
        [1.6, 0.22 - j * 0.18, -0.35],
      ].map((x) => new T.Vector3(...x)),
    );
    put(back, new T.TubeGeometry(curve, 38, 0.081, 9, false), black);
    for (let n = 0; n < 21; n++) {
      let f = n / 22,
        pt = curve.getPointAt(f);
      let ring = disc(back, n % 5 ? iron : foil, 0.095, 0, n % 5 ? 0.019 : 0.047);
      ring.position.copy(pt);
      ring.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), curve.getTangentAt(f));
    }
  }
  arc(middle, iron, 1.05, 1.68, 0.03, 0.52);
  arc(middle, black, 1.35, 1.95, 0.09, 0.55);
  arc(middle, foil, 1.75, 1.91, 0.38, 0.04);
  arc(middle, cyan, 1.625, 1.682, 0.39, 0.042);
  for (let j = 0; j < 12; j++) {
    let a = (j * full) / 12,
      sub = group(lens);
    petals.push(sub);
    arc(sub, j % 3 === 0 ? iron : carbon, 1.82, 2.18, 0.03, 0.73, a + 0.02, 0.47, 0.024);
    arc(sub, j % 3 ? slate : foil, 1.85, 2.15, 0.441, 0.046, a + 0.04, 0.423);
    let angle = a + 0.25;
    bolt(sub, 1.99 * cos(angle), 1.99 * sin(angle), 0.485, 0.053);
    if (j === 4 || j === 10 || j === 0) {
      radial(sub, black, 2.188, angle, 0.0, 0.07, 0.74, 0.65);
      radial(sub, warning, 2.236, angle, 0, 0.014, 0.58, 0.46);
      arc(sub, j ? acid : cyan, 2.042, 2.104, 0.51, 0.015, a + 0.1, 0.28, 0);
    } else {
      for (let k = 0; k < 4; k++)
        radial(sub, k === 2 && j % 2 ? ice : ink, 2.162, angle + 0.065 * k - 0.1, 0.02, 0.107, 0.05, 0.46);
    }
  }
  arc(front, carbon, 1.22, 1.58, 0.54, 0.2);
  arc(front, rim, 1.51, 1.56, 0.669, 0.038);
  arc(front, ink, 1.25, 1.51, 0.686, 0.12);
  ringBolts(front, 1.398, 0.76, 12, 0.052);
  for (let j = 0; j < 96; j++)
    radial(
      front,
      j % 8 === 0 ? white : iron,
      1.506,
      (j * full) / 96,
      0.751,
      j % 8 ? 0.045 : 0.095,
      0.019,
      0.012,
    );
  for (let j = 0; j < 6; j++) {
    arc(front, slate, 1.58, 1.76, 0.59, 0.15, (j * full) / 6 + 0.06, 0.72, 0.014);
    arc(front, j % 2 ? cyan : iron, 1.61, 1.72, 0.682, 0.023, (j * full) / 6 + 0.12, 0.27, 0.006);
    arc(front, foil, 1.61, 1.72, 0.682, 0.023, (j * full) / 6 + 0.42, 0.095, 0.005);
  }
  arc(iris, foil, 1.06, 1.24, 0.82, 0.21);
  arc(iris, black, 0.94, 1.18, 0.94, 0.08);
  arc(iris, cyan, 0.96, 1.01, 0.99, 0.025);
  const glass = paint(768, (c) => {
    c.translate(256, 256);
    let d = c.createRadialGradient(0, 0, 0, 0, 0, 256);
    [
      [0, '#010813'],
      [0.25, '#071824'],
      [0.35, '#100e20'],
      [0.37, '#65ffff'],
      [0.39, '#06454f'],
      [0.42, '#061620'],
      [0.44, '#00ced6'],
      [0.62, '#00e6f5'],
      [0.8, '#08aabf'],
      [0.9, '#083e4b'],
      [0.98, '#82ffff'],
      [1, 'black'],
    ].forEach(([k, v]) => d.addColorStop(k, v));
    c.fillStyle = d;
    c.fillRect(-256, -256, 512, 512);
    for (let j = 0; j < 560; j++) {
      c.rotate(rand() * 6.28);
      c.fillStyle = 'rgba(164,255,255,' + rand() * 0.42 + ')';
      c.fillRect(110 + rand() * 80, -1, rand() * 74 + 10, rand() * 2.4 + 0.5);
    }
    for (let j = 0; j < 12; j++) {
      c.rotate(full / 12);
      c.lineWidth = 4;
      c.strokeStyle = '#04232d';
      c.beginPath();
      c.moveTo(110, 0);
      c.quadraticCurveTo(156, -108, 127, -217);
      c.stroke();
    }
    for (let r of [80, 94, 106, 222, 245]) {
      c.beginPath();
      c.arc(0, 0, r, 0, full);
      c.strokeStyle = '#bcffffb0';
      c.lineWidth = 2;
      c.stroke();
    }
  });
  let lensMat = unlit(0xffffff, { map: glass });
  put(iris, new T.CircleGeometry(0.972, 96), lensMat, 0, 0, 0.995);
  disc(iris, carbon, 0.418, 1.0, 0.064);
  disc(iris, cyan, 0.366, 1.04, 0.016);
  let eye = put(
    iris,
    new T.SphereGeometry(0.35, 40, 32),
    metal(0x033346, 0.83, 0.115),
    0,
    0,
    1.038,
    0,
    1,
    1,
    0.62,
  );
  let bead = disc(iris, ice, 0.059, 1.25, 0.014, -0.13, 0.112);
  disc(iris, cyan, 0.023, 1.264, 0.01, -0.044, 0.069);

  const lab = group(scene),
    modules = [],
    bridges = group(lab);
  const circuitry = paint(768, (c) => {
    c.fillStyle = '#12151b';
    c.fillRect(0, 0, 512, 512);
    for (let side = 0; side < 4; side++) {
      c.translate(256, 256);
      c.rotate(Math.PI / 2);
      c.translate(-256, -256);
      for (let n = 0; n < 55; n++) {
        let x = 50 + n * 7.5,
          y = 28 + rand() * 65,
          k = (256 - x) * 0.47;
        c.lineWidth = n % 5 ? 1.6 : 3;
        c.strokeStyle = n % 9 ? '#988539' : '#fcff43';
        c.beginPath();
        c.moveTo(x, 6);
        c.lineTo(x, y);
        c.lineTo(x + k, y + Math.abs(k));
        c.lineTo(x + k, 227);
        c.stroke();
        c.fillStyle = '#ffec78';
        c.beginPath();
        c.arc(x, y, 2.8, 0, full);
        c.fill();
      }
    }
    c.fillStyle = '#080f14';
    c.fillRect(134, 134, 244, 244);
    c.strokeStyle = '#d5d58a';
    c.lineWidth = 4;
    c.strokeRect(130, 130, 252, 252);
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++) {
        c.fillStyle = rand() > 0.35 ? '#caba59' : '#565334';
        c.fillRect(143 + i * 14.6, 143 + j * 14.6, 7.5, 7.5);
      }
  });
  let pcb = unlit(0xffffff, { map: circuitry });
  const pcbTop = paint(512, (c) => {
    c.fillStyle = '#161b20';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 12300; i++) {
      let k = rand() * 128;
      c.fillStyle = 'rgba(' + k + ',' + k + ',' + k + ',.34)';
      c.fillRect(rand() * 512, rand() * 512, 1.6, 2.1);
    }
    for (let x = 35; x < 481; x += 36)
      for (let y = 35; y < 481; y += 36) {
        c.fillStyle = '#938942';
        c.fillRect(x - 11, y - 11, 22, 22);
        c.fillStyle = rand() > 0.35 ? '#d8b946' : '#f9ff29';
        c.fillRect(x - 7, y - 7, 14, 14);
      }
  });
  const topGrid = unlit(0xffffff, { map: pcbTop });
  for (let layer = 0; layer < 3; layer++) {
    let g = group(lab);
    modules.push(g);
    let size = layer === 1 ? 3.35 : 3.51;
    slab(g, black, 0, 0, -0.055, size, size, 0.214, 0.29, 0.035);
    slab(g, layer === 1 ? gold : rim, 0, 0, 0.071, size - 0.02, size - 0.02, 0.042, 0.28, 0.018);
    slab(g, carbon, 0, 0, 0.141, size - 0.1, size - 0.1, 0.09, 0.26);
    slab(g, layer === 2 ? iron : black, 0, 0, 0.202, size - 0.29, size - 0.29, 0.046, 0.23);
    let span = size * 0.5;
    for (let side = 0; side < 4; side++) {
      let s = group(g);
      s.rotation.z = (side * full) / 4;
      let yy = span - 0.039;
      box(s, slate, 0, -yy, -0.04, 2.72, 0.14, 0.25);
      box(s, ink, 0, -yy - 0.08, -0.042, 2.24, 0.041, 0.17);
      for (let i = 0; i < 21; i++) {
        let x = (i - 10) * 0.102;
        if (layer === 0 || (layer === 2 && side % 2 === 0))
          box(s, i % 3 ? foil : iron, x, -yy - 0.105, -0.038, 0.033, 0.027, 0.132);
        else if (layer === 1) {
          box(s, gold, x, -yy - 0.105, -0.036, 0.04, 0.023, 0.126);
        }
      }
      if (layer !== 1 && side % 2) {
        let m = box(s, warning, 0.19, -yy - 0.121, -0.045, 1.02, 0.16, 0.009);
        m.rotation.x = Math.PI / 2;
        box(s, acid, -0.77, -yy - 0.112, -0.046, 0.28, 0.012, 0.057);
      }
      for (let j of [-1, 1]) {
        let x = j * (span - 0.5);
        box(s, iron, x, -yy - 0.063, -0.021, 0.27, 0.092, 0.24);
        box(s, j < 0 ? black : gold, x, -yy - 0.119, -0.021, 0.156, 0.028, 0.132);
      }
      let x = span - 0.359;
      bolt(s, -x, -x, 0.244, 0.122);
      slab(s, black, 0, -span + 0.319, 0.265, 1.94, 0.26, 0.06, 0.065);
      for (let j = 0; j < 12; j++) {
        box(
          s,
          j === 1 || j === 10 ? acid : foil,
          j * 0.147 - 0.808,
          -span + 0.327,
          0.309,
          0.077,
          0.129,
          0.03,
        );
      }
      if (layer < 2) {
        for (let j = 0; j < 21; j++) {
          let x = (j - 10) * 0.126;
          disc(s, gold, 0.034, 0.44, 0.32, x, -1.34);
          box(s, acid, x, -1.371, 0.44, 0.014, 0.018, 0.31);
        }
        box(s, acid, 0, -1.282, 0.311, 2.74, 0.07, 0.08);
      }
    }
    if (layer < 2) {
      put(g, new T.PlaneGeometry(2.85, 2.85), pcb, 0, 0, 0.239);
      for (let j = 0; j < 12; j++) {
        let side = j % 4,
          x = Math.floor(j / 4) * 0.75 - 0.75;
        let sub = group(g);
        sub.rotation.z = (side * full) / 4;
        box(sub, black, x, -0.974, 0.287, 0.36, 0.242, 0.117);
        for (let k = 0; k < 5; k++) box(sub, foil, x - 0.15 + k * 0.074, -0.974, 0.268, 0.026, 0.33, 0.049);
      }
      slab(g, iron, 0, 0, 0.305, 1.37, 1.37, 0.089, 0.1);
      slab(g, gold, 0, 0, 0.379, 1.214, 1.214, 0.043, 0.08);
      put(g, new T.PlaneGeometry(1.1, 1.1), topGrid, 0, 0, 0.428);
    } else {
      slab(g, black, 0, 0, 0.258, 2.12, 2.12, 0.085, 0.26);
      slab(g, foil, 0, 0, 0.324, 1.88, 1.88, 0.075, 0.17);
      slab(g, black, 0, 0, 0.39, 1.66, 1.66, 0.065, 0.12);
      put(g, new T.PlaneGeometry(1.432, 1.432), topGrid, 0, 0, 0.458);
      for (let i = 0; i < 4; i++) {
        let f = group(g);
        f.rotation.z = (full * i) / 4;
        fins.push(f);
        slab(f, slate, 0, -1.252, 0.266, 1.98, 0.399, 0.09, 0.09);
        if (i % 2 === 0) put(f, new T.PlaneGeometry(0.93, 0.211), warning, 0, -1.25, 0.331);
        else
          for (let j = -3; j <= 3; j++)
            box(f, j === 0 ? acid : ink, j * 0.19, -1.25, 0.334, 0.093, 0.19, 0.041, -0.24);
        bolt(f, -0.838, -0.837, 0.39, 0.066);
        box(f, acid, -1.12, -1.27, 0.293, 0.195, 0.23, 0.106, -0.56);
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    let a = (full * i) / 4 + Math.PI / 4;
    disc(bridges, rim, 0.052, 0, 2.23, 1.96 * cos(a), 1.96 * sin(a));
    for (let j = -1; j <= 1; j++)
      disc(bridges, iron, 0.114, j * 0.92, 0.21, 1.96 * cos(a), 1.96 * sin(a), hex);
  }
  for (let i = -3; i <= 3; i++)
    for (let side = 0; side < 4; side++) {
      let a = (side * full) / 4;
      box(
        bridges,
        i % 2 ? acid : gold,
        cos(a) * 0.79 - sin(a) * i * 0.194,
        sin(a) * 0.79 + cos(a) * i * 0.194,
        0,
        0.014,
        0.014,
        1.94,
      );
    }
  bundle(lab);
  bundle(lens);
  const viewQ = new T.Quaternion(),
    lensQ = new T.Quaternion(),
    labQ = new T.Quaternion();
  const axisZ = new T.Vector3(0, 0, 1),
    aim = new T.Vector3(),
    landing = new T.Vector3(),
    origin = new T.Vector3();
  const collar = group(scene);
  let chrome = metal(0xe3ba4f, 0.64, 0.2);
  for (let k = 0; k < 8; k++) {
    let a = (k * full) / 8;
    arc(collar, k % 2 === 0 ? slate : iron, 1.36, 1.47, 0, 0.15, a, 0.63, 0.012);
    arc(collar, k % 2 ? cyan : acid, 1.48, 1.5, 0.06, 0.014, a, 0.28, 0);
    for (let i = 0; i < 8; i++) {
      radial(collar, i % 3 ? rim : chrome, 1.57, a + i * 0.081, 0, i % 3 ? 0.055 : 0.127, 0.025, 0.015);
    }
  }
  bundle(collar);
  let dye = lensMat;
  dye.onBeforeCompile = (shader) => {
    shader.uniforms.warm = { value: 0 };
    dye.userData.shader = shader;
    shader.fragmentShader =
      'uniform float warm;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        'outgoingLight=mix(outgoingLight,vec3(outgoingLight.g*1.23,outgoingLight.b*.8,outgoingLight.r*.35),warm);\n#include <opaque_fragment>',
      );
  };
  const spark = group(scene);
  for (let i = 0; i < 36; i++) {
    let a = (full * i) / 36;
    radial(spark, i % 3 ? cyan : acid, 2.37, a, 0, 0.06 + rand() * 0.23, 0.015, 0.011);
  }
  bundle(spark);
  let tx = 0,
    ty = 0,
    last = 0,
    w = 0,
    h = 0;
  const ramp = (v, a, b) => {
    let x = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  function draw(width, height, p, now, x, y) {
    if (width !== w || height !== h) {
      w = width;
      h = height;
      let aspect = w / h,
        size = Math.max(5.89, 6.63 / aspect);
      cam.left = (-aspect * size) / 2;
      cam.right = -cam.left;
      cam.top = size / 2;
      cam.bottom = -cam.top;
      cam.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 1170 / w));
      renderer.setSize(w, h, false);
    }
    let dt = Math.min(120, now - last);
    last = now;
    tx += (x - tx) * (1 - Math.exp(-dt / 90));
    ty += (y - ty) * (1 - Math.exp(-dt / 90));
    let t = now * 0.001;
    let out = ramp(p, 0.24, 0.59),
      into = 1 - ramp(p, 0.39, 0.775),
      burst = ramp(p, 0, 0.43),
      separate = 1 - ramp(p, 0.59, 1),
      size = cam.right;
    lens.visible = out < 1;
    lab.visible = into < 1;
    lens.position.set(0.1 - out * (size + 4.4), 0.025 + 0.08 * sin(t * 1.34), 0);
    lens.rotation.set(
      -0.28 + ty * 0.21 + burst * 0.22,
      -0.49 + tx * 0.31 - 0.4 * burst - out * 0.51,
      -0.18 + 0.035 * sin(t * 0.9) + 0.36 * out,
      'YXZ',
    );
    lens.scale.setScalar(1.08 - burst * 0.27);
    back.position.z = -1.28 * ramp(p, 0.03, 0.39);
    back.rotation.z = -0.7 * burst;
    front.position.z = 0.94 * ramp(p, 0, 0.34);
    front.rotation.z = 0.15 * sin(t * 0.7) + 1.25 * burst;

    for (let j = 0; j < petals.length; j++) {
      let a = (j * full) / 12 + 0.25,
        b = ramp(p, 0.01 + 0.025 * (j % 3), 0.325 + 0.04 * (j % 3));
      let ext = b * (1.02 + 0.21 * (j % 3)) + 0.07 * (tx * tx + ty * ty);
      petals[j].position.set(cos(a) * ext, sin(a) * ext, b * (j % 2 ? 0.47 : -0.42));
      petals[j].rotation.z = b * 0.19;
    }
    lab.rotation.set(
      -0.99 + 0.15 * ty + 0.19 * separate,
      0.055 + tx * 0.14,
      0.68 + 0.087 * sin(t * 0.65) + tx * 0.16 + 1.14 * into + 0.29 * separate,
      'XYZ',
    );
    lab.position.set(into * (size + 4.9), -0.09 + 0.08 * cos(t * 1.45), 0);
    lab.scale.setScalar(0.995 - 0.31 * separate);
    modules.forEach((g, i) => {
      let f = 1 - ramp(p, 0.57 + (2 - i) * 0.04, 0.91 + i * 0.043);
      g.position.z = (i - 1) * (1.11 + Math.sin(t * 1.35) * 0.046 + f * 1.47);
      g.rotation.z = (i - 1) * 0.63 * f;
      g.position.x = (i - 1) * 0.56 * f;
    });
    bridges.scale.z = 1 + 1.47 * separate;
    fins.forEach((g, i) => {
      let a = g.rotation.z;
      g.position.set(0.62 * sin(a) * separate, -0.62 * cos(a) * separate, 0.51 * separate);
    });
    let pull = ramp(p, 0.1, 0.42),
      dock = ramp(p, 0.585, 0.855),
      fold = ramp(p, 0.76, 0.94),
      warm = ramp(p, 0.41, 0.59);
    lensQ.copy(lens.quaternion).slerp(viewQ, pull);
    labQ.copy(lab.quaternion);
    origin.set(0, 0, 0).applyQuaternion(lens.quaternion);
    origin.x += 0.1 * (1 - pull) - sin(pull * Math.PI) * 0.66;
    origin.z = 2.28 * pull;
    origin.y = 0.025 + 0.08 * sin(t * 1.34);
    landing
      .set(0, 0, modules[2].position.z + 0.21)
      .multiplyScalar(lab.scale.x)
      .applyQuaternion(labQ)
      .add(lab.position);
    landing.x -= lab.position.x * 0.96;
    iris.position.copy(origin).lerp(landing, dock);
    iris.quaternion
      .copy(lensQ)
      .slerp(labQ, dock)
      .multiply(new T.Quaternion().setFromAxisAngle(axisZ, 0.35 * sin(t * 0.72) + 3.5 * pull + 1.6 * dock));
    iris.scale.setScalar((1.08 + 0.14 * pull - 0.53 * dock) * (1 - 0.995 * fold));
    iris.visible = fold < 1;
    if (dye.userData.shader) dye.userData.shader.uniforms.warm.value = warm;
    cyan.color.setRGB(0.03 + 0.97 * warm, 1 - 0.11 * warm, 1 - 0.98 * warm);
    let fitted = ramp(p, 0.19, 0.44) * (1 - ramp(p, 0.56, 0.77));
    collar.visible = fitted > 0.02;
    collar.position.copy(iris.position);
    collar.position.z += 0.66;
    collar.rotation.z = -p * 3.6;
    collar.scale.setScalar(1.18 + (1 - fitted) * 3.1);
    lamp.color.setHex(p < 0.5 ? 0x14f4ff : 0xffdf12);
    lamp.position.set(p < 0.5 ? -0.44 : 0, p < 0.5 ? 0.09 : 0, p < 0.5 ? 1.89 : 0.22);
    lamp.intensity = (p < 0.5 ? 1.9 : 3.45) + sin(t * 3.6) * 0.46;
    spark.visible = p > 0.045 && p < 0.955;
    spark.rotation.z = t * 0.11 + 1.7 * p;
    spark.scale.setScalar(0.6 + sin(p * Math.PI) * 0.68);
    renderer.render(scene, cam);
  }
  function dispose() {
    geos.forEach((m) => m.dispose());
    mats.forEach((m) => m.dispose());
    textures.forEach((m) => m.dispose());
    room.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  return { renderer, draw, dispose };
}
