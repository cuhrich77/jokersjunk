import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { VARIANTS, TRAILER } from '../lib/estimate';
import { createJunkKit, layoutItems, layoutSections } from './junkModels';

// 3D 7x14 dump trailer. With `qty` (item picker) the chosen items drop in as models;
// without it, `fills` = [0..1] x4 (front to tailgate) heaps mixed junk into each section.
// Drag to rotate; vertical swipes still scroll the page on phones.
export default function TrailerScene({ fills, qty, height = 360 }) {
  const mountRef = useRef(null);
  const noteRef = useRef(null);
  const qtyRef = useRef(qty);
  qtyRef.current = qty;
  const fillsRef = useRef(fills);
  fillsRef.current = fills;

  useEffect(() => {
    const mount = mountRef.current;
    const L = TRAILER.lengthFt, W = TRAILER.widthFt, H = TRAILER.heightFt, SL = L / 4, D = 2.6;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 300);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xa9b4bf, 2.0));
    const sun = new THREE.DirectionalLight(0xffffff, 1.9);
    sun.position.set(12, 24, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 });
    scene.add(sun);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.18 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const mat = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.3, ...(o || {}) });
    const box = (w, h, d, m, x, y, z) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true;
      scene.add(b); return b;
    };
    const cyl = (r, len, m) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), m);

    const steel = mat(0x2b3037, { metalness: 0.55, roughness: 0.45 });
    const wall = mat(0x59626e, { metalness: 0.35, roughness: 0.55 });
    box(L, 0.25, W, mat(0x4a525c, { roughness: 0.8 }), 0, D - 0.125, 0);
    const sides = []; // see-through when facing the camera, so the load shows
    [1, -1].forEach((s) => {
      const panel = box(L + 0.3, H, 0.15, wall.clone(), 0, D + H / 2, s * (W / 2 + 0.075));
      sides.push({ mesh: panel, axis: 'z', s });
      box(L + 0.3, 0.18, 0.28, steel, 0, D + H + 0.09, s * (W / 2 + 0.075));
      [-L / 2, -SL, 0, SL, L / 2].forEach((x) => box(0.22, H + 0.2, 0.22, steel, x, D + H / 2 - 0.05, s * (W / 2 + 0.26)));
      box(L + 0.6, 0.45, 0.35, steel, 0, D - 0.47, s * 2.4);
    });
    sides.push({ mesh: box(0.15, H, W + 0.3, wall.clone(), -L / 2 - 0.075, D + H / 2, 0), axis: 'x', s: -1 });
    sides.push({ mesh: box(0.15, H, W + 0.3, mat(0x7b2d8b, { metalness: 0.35, roughness: 0.55 }), L / 2 + 0.075, D + H / 2, 0), axis: 'x', s: 1 }); // purple tailgate
    const tl = Math.hypot(4, 2.4), ang = Math.atan2(2.4, 4);
    [1, -1].forEach((s) => { const b = box(tl, 0.35, 0.3, steel, -L / 2 - 2, D - 0.47, s * 1.2); b.rotation.y = -s * ang; });
    box(1.1, 0.38, 0.55, steel, -L / 2 - 4.4, D - 0.47, 0);
    const jack = cyl(0.13, D - 0.3, steel); jack.position.set(-L / 2 - 2.8, (D - 0.3) / 2 + 0.15, 0); scene.add(jack);
    const tire = mat(0x17191c, { roughness: 0.9, metalness: 0 }), rim = mat(0xb9c0c8, { metalness: 0.8, roughness: 0.3 });
    [-1.45, 1.45].forEach((x) => [1, -1].forEach((s) => {
      const t = cyl(1.15, 0.72, tire); t.rotation.x = Math.PI / 2; t.position.set(x, 1.15, s * 3.2); t.castShadow = true; scene.add(t);
      const r = cyl(0.6, 0.74, rim); r.rotation.x = Math.PI / 2; r.position.copy(t.position); scene.add(r);
    }));

    // Section dividers
    const lineM = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
    [-SL, 0, SL].forEach((x) => {
      const pts = [[x, D + 0.01, -W / 2], [x, D + H, -W / 2], [x, D + H, W / 2], [x, D + 0.01, W / 2], [x, D + 0.01, -W / 2]].map((a) => new THREE.Vector3(...a));
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineM));
    });

    // Lettering on both sides
    const sign = document.createElement('canvas'); sign.width = 1024; sign.height = 160;
    const sg = sign.getContext('2d');
    sg.fillStyle = '#fff'; sg.textAlign = 'center'; sg.textBaseline = 'middle';
    sg.font = '900 104px "Barlow Condensed", "Arial Narrow", sans-serif';
    sg.fillText('JOKERS JUNK REMOVAL', 512, 84, 990);
    const signTex = new THREE.CanvasTexture(sign);
    [1, -1].forEach((s) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 1.64), new THREE.MeshBasicMaterial({ map: signTex, transparent: true }));
      m.position.set(0, D + H / 2, s * (W / 2 + 0.39));
      if (s < 0) m.rotation.y = Math.PI;
      scene.add(m);
    });

    // Junk: one model per item, keyed so existing ones slide and new ones drop in
    const kit = createJunkKit();
    const live = new Map();
    let signature = '';
    const sync = () => {
      const q = qtyRef.current, f = fillsRef.current || [0, 0, 0, 0];
      const next = JSON.stringify(q || f);
      if (next === signature) return;
      signature = next;
      const { placed, left } = q ? layoutItems(q, VARIANTS, TRAILER) : layoutSections(f, TRAILER);
      const keep = new Set();
      let fresh = 0;
      placed.forEach((p) => {
        keep.add(p.key);
        let o = live.get(p.key);
        if (!o) {
          o = { obj: kit.make(p.kind, p.size, p.seed, p.lying), goal: new THREE.Vector3(), vy: 0, wait: Math.min(fresh++ * 2, 45) };
          o.obj.position.set(p.x, D + p.y + 7, p.z);
          o.obj.visible = false;
          scene.add(o.obj); live.set(p.key, o);
        }
        o.goal.set(p.x, D + p.y, p.z);
        o.obj.rotation.y = p.turn;
      });
      live.forEach((o, key) => { if (!keep.has(key)) { scene.remove(o.obj); live.delete(key); } });
      if (noteRef.current) {
        noteRef.current.textContent = left ? `+ ${left} more ${left === 1 ? 'item' : 'items'} on the next trip` : '';
        noteRef.current.style.display = left ? 'block' : 'none';
      }
    };
    const animate = () => {
      live.forEach((o) => {
        if (o.wait > 0) { o.wait -= 1; return; }
        const p = o.obj.position;
        o.obj.visible = true;
        p.x += (o.goal.x - p.x) * 0.2; p.z += (o.goal.z - p.z) * 0.2;
        o.vy -= 0.035; p.y += o.vy;
        if (p.y <= o.goal.y) { p.y = o.goal.y; o.vy = Math.abs(o.vy) > 0.2 ? -o.vy * 0.22 : 0; }
      });
    };

    // Camera orbit
    const target = new THREE.Vector3(-1.5, D + H * 0.3, 0);
    const cam = { theta: 0.78, phi: 0.95, r: 24 }, goal = { ...cam };
    let lastInteract = 0, drag = null;
    const el = renderer.domElement;
    const onDown = (e) => { drag = { x: e.clientX, y: e.clientY }; lastInteract = performance.now(); };
    const onMove = (e) => {
      if (!drag) return;
      goal.theta -= (e.clientX - drag.x) * 0.008;
      if (e.pointerType === 'mouse') goal.phi = Math.min(1.45, Math.max(0.15, goal.phi - (e.clientY - drag.y) * 0.008));
      drag = { x: e.clientX, y: e.clientY }; lastInteract = performance.now();
    };
    const onUp = () => { drag = null; };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);

    const resize = () => {
      const w = mount.clientWidth, h = mount.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); el.style.width = w + 'px'; el.style.height = h + 'px';
      camera.aspect = w / h;
      goal.r = w < 480 ? 30 : 24;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize); ro.observe(mount); resize();

    let raf;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!drag && performance.now() - lastInteract > 3500) goal.theta += 0.0025; // gentle idle spin
      ['theta', 'phi', 'r'].forEach((k) => { cam[k] += (goal[k] - cam[k]) * 0.12; });
      camera.position.set(
        target.x + cam.r * Math.sin(cam.phi) * Math.sin(cam.theta),
        target.y + cam.r * Math.cos(cam.phi),
        target.z + cam.r * Math.sin(cam.phi) * Math.cos(cam.theta));
      camera.lookAt(target);
      sync();
      animate();
      sides.forEach((w) => {
        const near = camera.position[w.axis] * w.s > (w.axis === 'x' ? L : W) / 2;
        const m = w.mesh.material;
        m.transparent = true; m.depthWrite = !near;
        m.opacity += ((near ? 0.22 : 1) - m.opacity) * 0.15;
        w.mesh.castShadow = !near;
      });
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
      });
      kit.dispose();
      signTex.dispose();
      renderer.dispose();
      if (el.parentNode) el.parentNode.removeChild(el);
    };
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      <div
        ref={mountRef}
        aria-label="3D view of our 7 by 14 foot trailer showing your items loaded in it"
        role="img"
        style={{ width: '100%', height, touchAction: 'pan-y', cursor: 'grab', borderRadius: 16, overflow: 'hidden',
          background: 'radial-gradient(ellipse at 50% 35%, #ffffff 0%, #eef3ef 60%, #dfe7e1 100%)' }}
      />
      <div ref={noteRef} style={{ display: 'none', position: 'absolute', left: 10, bottom: 10, padding: '4px 12px',
        borderRadius: 50, background: '#7b2d8b', color: '#fff', fontSize: '.8rem', fontWeight: 700 }} />
    </div>
  );
}
