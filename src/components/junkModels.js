import * as THREE from 'three';

// Low-poly junk built from code (no model files to download) plus the packing that places it.

// Rough proportions [length, height, depth]; each is scaled so its box matches the item's cuft.
const SHAPES = {
  sofa: [6.5, 2.7, 3], loveseat: [4.8, 2.7, 3], sectional: [4, 2.7, 3.2], recliner: [3, 3.2, 2.8],
  mattress: [6.5, 0.9, 5], boxspring: [6.5, 0.8, 5], bedframe: [6, 0.7, 3.5], dresser: [4, 2.6, 1.8],
  nightstand: [1.8, 2, 1.6], desk: [4.5, 2.5, 2.4], table: [5, 2.4, 3], chair: [1.6, 3, 1.6],
  bookshelf: [2.8, 4, 1.2], entcenter: [5, 3, 1.8], tv: [3.6, 2.2, 0.6], fridge: [2.8, 5.6, 2.6],
  washer: [2.3, 3, 2.4], dryer: [2.3, 3, 2.4], stove: [2.5, 3, 2.4], dishwasher: [2, 2.8, 2.1],
  waterheater: [1.6, 4.5, 1.6], freezer: [4, 2.8, 2.3], grill: [4, 3.2, 1.8], mower: [3, 2, 2],
  treadmill: [5.5, 2.6, 2.4], patioset: [3.5, 2.6, 3.5], bike: [5.5, 3.2, 0.8], tire: [2.3, 0.9, 2.3],
  bag: [1.8, 1.8, 1.8], box: [1.7, 1.4, 1.5], carpet: [6.5, 1.6, 1.6], yardpile: [5, 2, 4], junkpile: [5, 2, 4],
};
// Tall things ride lying down so they sit inside the 4 ft walls.
const LIE_DOWN = ['fridge', 'waterheater', 'bookshelf'];

const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

export function createJunkKit() {
  const boxG = new THREE.BoxGeometry(1, 1, 1);
  const cylG = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
  const ballG = new THREE.IcosahedronGeometry(0.5, 1);
  const torG = new THREE.TorusGeometry(0.38, 0.12, 10, 22);
  const mats = new Map();
  const mat = (color, metal = 0) => {
    const k = color + metal;
    if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: metal ? 0.35 : 0.85, flatShading: true }));
    return mats.get(k);
  };

  function make(kind, [w, h, d], seed = 1, lying = false) {
    const g = new THREE.Group();
    const r = rand(seed * 977 + 13);
    const pick = (a) => a[Math.floor(r() * a.length)];
    // x, y, z, sizes are fractions of the item's box; y is measured from its bottom.
    const add = (geo, m, x, y, z, sx, sy, sz) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(x * w, y * h, z * d); o.scale.set(sx * w, sy * h, sz * d);
      o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
    };
    const B = (m, ...a) => add(boxG, m, ...a);
    const C = (m, ...a) => add(cylG, m, ...a);
    const white = mat('#e9edf0', 0.25), dark = mat('#23272c'), chrome = mat('#aab3bc', 0.8);
    const wood = mat(pick(['#8a5a34', '#a8743f', '#6f4a30']));
    const fabric = mat(pick(['#4f6d8f', '#8c4a4a', '#6b7f5e', '#8a7a66', '#575c66']));
    const legs = (m, top) => [-0.43, 0.43].forEach((x) => [-0.4, 0.4].forEach((z) => B(m, x, top / 2, z, 0.09, top, 0.11)));

    switch (kind) {
      case 'sofa': case 'loveseat': case 'sectional': case 'recliner': {
        B(fabric, 0, 0.22, 0, 1, 0.38, 1);
        B(fabric, 0, 0.66, -0.36, 1, 0.66, 0.26);
        [-0.44, 0.44].forEach((x) => B(fabric, x, 0.52, 0.06, 0.12, 0.28, 0.86));
        const n = kind === 'sofa' ? 3 : kind === 'loveseat' ? 2 : 1;
        for (let i = 0; i < n; i++) B(fabric, (i - (n - 1) / 2) * (0.74 / n), 0.48, 0.12, 0.72 / n, 0.16, 0.7);
        break;
      }
      case 'mattress': case 'boxspring': {
        B(mat(kind === 'mattress' ? '#e8e4da' : '#9fb1c4'), 0, 0.5, 0, 1, 0.9, 1);
        [0.12, 0.88].forEach((y) => B(mat('#5d7692'), 0, y, 0, 1.015, 0.1, 1.015));
        break;
      }
      case 'bedframe':
        [-0.46, 0.46].forEach((z) => B(wood, 0, 0.3, z, 1, 0.5, 0.07));
        [-0.46, 0.46].forEach((x) => B(wood, x, 0.5, 0, 0.07, 1, 1));
        [-0.2, 0, 0.2].forEach((x) => B(wood, x, 0.3, 0, 0.08, 0.2, 0.9));
        break;
      case 'dresser': case 'nightstand': case 'entcenter':
        B(wood, 0, 0.5, 0, 1, 1, 0.94);
        [0.22, 0.5, 0.78].forEach((y) => { B(mat('#c59a6a'), 0, y, 0.48, 0.9, 0.22, 0.03); B(chrome, 0, y, 0.51, 0.18, 0.04, 0.03); });
        break;
      case 'desk': case 'table':
        B(wood, 0, 0.93, 0, 1, 0.14, 1); legs(wood, 0.88);
        if (kind === 'desk') B(wood, 0.28, 0.6, 0, 0.32, 0.56, 0.86);
        break;
      case 'roundtable':
        C(wood, 0, 0.93, 0, 1, 0.14, 1); C(wood, 0, 0.47, 0, 0.16, 0.82, 0.16); C(wood, 0, 0.05, 0, 0.55, 0.1, 0.55);
        break;
      case 'chair':
        B(wood, 0, 0.47, 0, 1, 0.1, 1); legs(wood, 0.45); B(wood, 0, 0.76, -0.44, 1, 0.48, 0.12);
        break;
      case 'bookshelf':
        [-0.47, 0.47].forEach((x) => B(wood, x, 0.5, 0, 0.06, 1, 1));
        B(wood, 0, 0.5, -0.46, 1, 1, 0.08);
        [0.02, 0.27, 0.52, 0.77, 0.98].forEach((y) => B(wood, 0, y, 0, 0.94, 0.035, 0.95));
        break;
      case 'tv':
        B(dark, 0, 0.56, 0, 1, 0.86, 0.3); B(mat('#3b5a78', 0.6), 0, 0.56, 0.17, 0.92, 0.74, 0.05); B(dark, 0, 0.06, 0, 0.4, 0.12, 1);
        break;
      case 'fridge':
        B(white, 0, 0.5, -0.03, 1, 1, 0.92);
        B(white, 0, 0.82, 0.46, 0.98, 0.34, 0.06); B(white, 0, 0.32, 0.46, 0.98, 0.62, 0.06);
        B(chrome, -0.34, 0.76, 0.51, 0.06, 0.18, 0.05); B(chrome, -0.34, 0.48, 0.51, 0.06, 0.24, 0.05);
        break;
      case 'washer': case 'dryer': case 'dishwasher':
        B(white, 0, 0.47, 0, 1, 0.94, 0.94); B(mat('#c8cfd6', 0.3), 0, 0.96, -0.3, 1, 0.1, 0.34);
        C(chrome, 0, 0.45, 0.48, 0.66, 0.05, 0.58).rotation.x = Math.PI / 2;
        C(dark, 0, 0.45, 0.5, 0.48, 0.05, 0.42).rotation.x = Math.PI / 2;
        break;
      case 'stove':
        B(white, 0, 0.46, 0, 1, 0.92, 0.96); B(dark, 0, 0.94, 0, 0.98, 0.04, 0.94); B(white, 0, 1, -0.44, 1, 0.14, 0.1);
        [-0.23, 0.23].forEach((x) => [-0.2, 0.22].forEach((z) => C(chrome, x, 0.97, z, 0.3, 0.025, 0.3)));
        B(dark, 0, 0.45, 0.49, 0.7, 0.4, 0.02);
        break;
      case 'waterheater':
        C(white, 0, 0.47, 0, 1, 0.94, 1); C(chrome, 0, 0.97, 0, 0.3, 0.07, 0.3);
        break;
      case 'freezer':
        B(white, 0, 0.45, 0, 1, 0.9, 1); B(mat('#d5dbe0', 0.3), 0, 0.95, 0, 1.02, 0.1, 1.02); B(chrome, 0, 0.82, 0.52, 0.24, 0.06, 0.04);
        break;
      case 'grill':
        B(dark, 0, 0.55, 0, 0.7, 0.24, 0.9); C(mat('#3a3f46', 0.7), 0, 0.72, 0, 0.56, 0.68, 0.9).rotation.z = Math.PI / 2;
        [-0.43, 0.43].forEach((x) => B(chrome, x, 0.62, 0, 0.14, 0.05, 0.8));
        legs(dark, 0.45);
        break;
      case 'mower':
        B(mat('#c0392b', 0.2), 0, 0.28, 0, 0.62, 0.26, 0.8); B(dark, 0, 0.47, 0, 0.3, 0.2, 0.42);
        [-0.28, 0.28].forEach((x) => [-0.45, 0.45].forEach((z) => { C(dark, x, 0.17, z, 0.22, 0.12, 0.33).rotation.x = Math.PI / 2; }));
        [-0.3, 0.3].forEach((z) => { B(chrome, 0.38, 0.66, z, 0.04, 0.8, 0.05).rotation.z = -0.55; });
        break;
      case 'treadmill':
        B(dark, 0, 0.1, 0, 1, 0.2, 0.9); B(mat('#444b54'), 0, 0.22, 0, 0.86, 0.04, 0.66);
        [-0.42, 0.42].forEach((z) => B(chrome, 0.38, 0.55, z, 0.05, 0.9, 0.06));
        B(dark, 0.4, 0.94, 0, 0.16, 0.12, 0.95);
        break;
      case 'patioset':
        C(chrome, 0, 0.5, 0, 0.8, 0.06, 0.8); C(chrome, 0, 0.26, 0, 0.1, 0.5, 0.1);
        add(new THREE.ConeGeometry(0.5, 1, 10), mat('#2b8fb3'), 0, 0.84, 0, 1, 0.28, 1).userData.own = true;
        C(dark, 0, 0.68, 0, 0.05, 0.36, 0.05);
        break;
      case 'bike': {
        const frame = mat(pick(['#c0392b', '#2b8fb3', '#e8a33d']), 0.5);
        [-0.32, 0.32].forEach((x) => add(torG, dark, x, 0.34, 0, 0.36, 0.68, 1));
        B(frame, 0, 0.5, 0, 0.62, 0.06, 0.12); B(frame, -0.12, 0.48, 0, 0.05, 0.42, 0.12).rotation.z = 0.35;
        B(frame, 0.14, 0.44, 0, 0.05, 0.54, 0.12).rotation.z = -0.55;
        B(dark, -0.18, 0.72, 0, 0.14, 0.06, 0.4); B(dark, 0.3, 0.78, 0, 0.05, 0.06, 1);
        break;
      }
      case 'tire':
        add(torG, dark, 0, 0.5, 0, 1, 1, 3.6).rotation.x = Math.PI / 2;
        C(chrome, 0, 0.5, 0, 0.5, 0.6, 0.5);
        break;
      case 'bag': {
        const m = mat(pick(['#1f2226', '#2b2f35', '#e7e9e4', '#39424c']));
        add(ballG, m, 0, 0.46, 0, 1.05, 0.92, 1.05).rotation.set(0, r() * 3, 0);
        C(m, 0, 0.92, 0, 0.14, 0.18, 0.14);
        break;
      }
      case 'box':
        B(mat(pick(['#c49a63', '#b4874f', '#d0aa74'])), 0, 0.5, 0, 1, 1, 1);
        B(mat('#8f6a3d'), 0, 1.005, 0, 1.005, 0.01, 0.16);
        break;
      case 'carpet': {
        const m = mat(pick(['#8c4a4a', '#6b7f5e', '#b9a78b']));
        [[-0.25, 0.3], [0.25, 0.3], [0, 0.72]].forEach(([z, y]) => { C(m, 0, y, z, 0.56, 1, 0.5).rotation.z = Math.PI / 2; });
        break;
      }
      case 'scrap':
        B(wood, 0, 0.3, 0, 1, 0.14, 0.3).rotation.set(0, r() - 0.5, (r() - 0.5) * 0.5);
        B(r() > 0.5 ? chrome : fabric, 0, 0.6, 0, 0.55, 0.5, 0.6).rotation.set(r() * 0.5, r() * 3, r() * 0.5);
        B(fabric, 0.1, 0.25, 0.1, 0.8, 0.4, 0.8).rotation.y = r() * 0.6;
        break;
      default: { // yard debris and misc piles
        const yard = kind === 'yardpile';
        for (let i = 0; i < 22; i++) {
          const m = mat(pick(yard ? ['#4d7c37', '#6a9440', '#7a5a38', '#8aa24c'] : ['#8a5a34', '#575c66', '#c49a63', '#2b8fb3', '#2b2f35']));
          const y = r() * 0.6;
          const o = add(yard && i % 3 ? ballG : boxG, m, (r() - 0.5) * (0.8 - y * 0.6), y + 0.18, (r() - 0.5) * (0.8 - y * 0.6), 0.3, 0.34, 0.34);
          o.rotation.set(r(), r() * 3, r());
        }
      }
    }
    if (!lying) return g;
    g.rotation.z = -Math.PI / 2;
    g.position.set(-h / 2, w / 2, 0);
    const outer = new THREE.Group();
    outer.add(g);
    return outer;
  }

  // Shared geometry and materials; the scene's own cleanup handles anything still attached.
  const dispose = () => { [boxG, cylG, ballG, torG].forEach((x) => x.dispose()); mats.forEach((m) => m.dispose()); };
  return { make, dispose };
}

// Height-map packing: each item goes to the lowest spot, then the one nearest the front.
export function layoutItems(qty, items, trailer) {
  const L = trailer.lengthFt, W = trailer.widthFt, H = trailer.heightFt, CELL = 0.25;
  const nx = Math.round(L / CELL), nz = Math.round(W / CELL);
  const floor = new Float32Array(nx * nz);
  const list = [];
  items.forEach((it) => {
    for (let n = 0; n < (qty[it.id] || 0); n++) {
      const kind = it.model || it.base || it.id;
      const s = it.shape || SHAPES[kind] || SHAPES.box;
      const k = Math.cbrt(it.cuft / (s[0] * s[1] * s[2]));
      list.push({ key: it.id + '#' + n, kind, size: s.map((v) => v * k), seed: list.length + 1 + it.cuft });
    }
  });
  list.sort((a, b) => b.size[0] * b.size[2] - a.size[0] * a.size[2]); // big footprints first
  const placed = [];
  let left = 0, used = 0;
  const room = L * W * H;
  list.forEach((p) => {
    const [w, h, d] = p.size;
    // short bookshelves can stand
    const lying = LIE_DOWN.includes(p.kind) && h > trailer.heightFt - 0.5;
    const bw = lying ? h : w, bh = lying ? w : h;
    let best = null;
    [[bw, d, 0], [d, bw, Math.PI / 2]].forEach(([sx, sz, turn]) => {
      const cx = Math.min(nx, Math.ceil(sx / CELL - 0.01)), cz = Math.min(nz, Math.ceil(sz / CELL - 0.01));
      for (let i = 0; i <= nx - cx; i++) for (let j = 0; j <= nz - cz; j++) {
        let top = 0;
        for (let a = i; a < i + cx; a++) for (let b = j; b < j + cz; b++) if (floor[a * nz + b] > top) top = floor[a * nz + b];
        const score = top * 100 + i + j * 0.01;
        if (!best || score < best.score) best = { score, top, i, j, cx, cz, turn };
      }
    });
    const cuft = w * h * d; // each model's box equals its cuft
    if (used + cuft > room + 0.01) { left += 1; return; }
    used += cuft;
    // Hard-to-stack items get squeezed in under the top of the walls.
    best.top = Math.max(0, Math.min(best.top, H - bh));
    for (let a = best.i; a < best.i + best.cx; a++) for (let b = best.j; b < best.j + best.cz; b++) floor[a * nz + b] = best.top + bh;
    placed.push({
      ...p, y: best.top, turn: best.turn, lying,
      x: -L / 2 + (best.i + best.cx / 2) * CELL, z: -W / 2 + (best.j + best.cz / 2) * CELL,
    });
  });
  return { placed, left };
}

// "Eyeball it": 8 spots per layer, 4 layers per section, filled bottom-up to the chosen level.
export function layoutSections(fills, trailer) {
  const L = trailer.lengthFt, W = trailer.widthFt, H = trailer.heightFt, SL = L / 4;
  const kinds = ['box', 'bag', 'box', 'scrap', 'bag', 'scrap', 'box', 'chair'];
  const placed = [];
  fills.forEach((f, s) => {
    const count = Math.round((f || 0) * 32);
    for (let n = 0; n < count; n++) {
      const r = rand(s * 101 + n * 31 + 7);
      r(); r();
      const col = n % 2, row = Math.floor(n / 2) % 4, layer = Math.floor(n / 8);
      placed.push({
        key: 's' + s + '#' + n,
        kind: kinds[Math.floor(r() * kinds.length)],
        size: [SL / 2 * 0.96, H / 4 * (0.95 + r() * 0.2), W / 4 * 0.96],
        seed: s * 40 + n + 1,
        x: -L / 2 + SL * s + (col + 0.5) * (SL / 2), y: layer * (H / 4), z: -W / 2 + (row + 0.5) * (W / 4),
        turn: (r() - 0.5) * 0.3,
      });
    }
  });
  return { placed, left: 0 };
}
