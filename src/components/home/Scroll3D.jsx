import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import useUIStore from '../../store/uiStore';
import { OBJECT_FACTORIES, clamp01, lerp } from './three/objects';
import { MODEL_FACTORIES } from './three/models';

const FACTORIES = { ...OBJECT_FACTORIES, ...MODEL_FACTORIES };

// ─────────────────────────────────────────────────────────────────────────────
// Ana sayfadaki tüm 3D objeleri TEK bir sabit tuvalde çizer (tek WebGL bağlamı).
//
// Objelerin yeri sayfadaki "yuvalar"dan gelir: `data-stage3d` taşıyan her boş kutu
// bir yuvadır ve `data-object` hangi objenin oraya oturacağını söyler
// (laptop koddan kurulur; storefront, villa ve aicore Blender modelidir). Obje, ekranda görünen yuvasına
// uçar, o kutuya sığacak kadar büyür; yuvası ekrandan çıkınca küçülüp kaybolur.
// Laptopun ekranını ve duruşunu yuvanın `data-stage-value` değeri verir.
//
// Yuvaları CSS yerleştirdiği için düzen mobilde de kendiliğinden doğru çalışır.
// Objelerin kendisi: ./three/objects.js
// ─────────────────────────────────────────────────────────────────────────────

const cssColor = (name, fallback) => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback);

const Scroll3D = () => {
  const mountRef = useRef(null);
  const theme = useUIStore((s) => s.theme);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.innerWidth < 768;
    const dark = theme === 'dark';

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined; // WebGL yoksa sessizce vazgeç
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 60);
    camera.position.z = 10;

    const disposables = [];
    const track = (o) => { disposables.push(o); return o; };

    // Stüdyo ortamı → cam ve metal yüzeylerde gerçekçi yansıma
    const pmrem = track(new THREE.PMREMGenerator(renderer));
    scene.environment = track(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);

    const colors = {
      cyan: cssColor('--cyan', '#00E6D2'),
      indigo: cssColor('--indigo', '#5C73FF'),
      violet: cssColor('--violet', '#FF2B6D'),
      surface: cssColor('--surface', '#111116'),
      ink: cssColor('--white', '#F1F1F4'),
    };

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 4, 6);
    scene.add(key);
    [[colors.cyan, [-5, 2, 3]], [colors.violet, [5, -3, 2]]].forEach(([color, pos]) => {
      const l = new THREE.PointLight(color, 40, 25);
      l.position.set(...pos);
      scene.add(l);
    });

    // Parıltı dokusu (hale, kıvılcım)
    const gc = document.createElement('canvas');
    gc.width = gc.height = 256;
    const g = gc.getContext('2d');
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    const glowTex = track(new THREE.CanvasTexture(gc));

    const ctx = { colors, dark, isSmall, track, glowTex, blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending };

    // Objeler ihtiyaç olunca (yuvası ilk kez ekrana yaklaşınca) kurulur
    const actors = {};
    const getActor = (name) => {
      if (actors[name]) return actors[name];
      const factory = FACTORIES[name];
      if (!factory) return null;
      const built = factory(ctx);
      const root = new THREE.Group();
      root.add(built.group);
      root.visible = false;
      scene.add(root);
      actors[name] = { ...built, root, cur: { x: 0, y: 0, s: 0, st: 0 }, placed: false, pose: 'float', z: 0 };
      return actors[name];
    };

    let slots = [];
    const findSlots = () => {
      slots = Array.from(document.querySelectorAll('[data-stage3d]')).map((el) => ({ el, name: el.dataset.object || 'laptop' }));
    };
    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      findSlots();
    };
    resize();
    const rescan = setInterval(findSlots, 2000);
    window.addEventListener('resize', resize);

    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const onPointer = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (!isSmall) window.addEventListener('pointermove', onPointer, { passive: true });

    const clock = new THREE.Clock();
    let raf = 0;
    let drewEmpty = false;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const time = clock.getElapsedTime();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const unit = (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / vh; // 1px kaç sahne birimi
      pointer.sx = lerp(pointer.sx, pointer.x, 0.05);
      pointer.sy = lerp(pointer.sy, pointer.y, 0.05);

      // Her obje için ekranda en çok görünen yuvayı bul
      const best = {};
      for (const { el, name } of slots) {
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) continue;
        // Ekrana yaklaşan yuvanın objesini önceden kur (ilk karede takılma olmasın)
        if (r.bottom > -vh && r.top < vh * 2) getActor(name);
        const visH = Math.min(r.bottom, vh) - Math.max(r.top, 0);
        const visW = Math.min(r.right, vw) - Math.max(r.left, 0);
        if (visH <= 0 || visW <= 0) continue;
        const score = (visH / r.height) * (visW / r.width) * Math.min(1, (visH * visW) / (vw * vh * 0.08));
        if (!best[name] || score > best[name].score) best[name] = { el, r, score };
      }

      let anyVisible = false;
      Object.entries(actors).forEach(([name, actor]) => {
        const { cur } = actor;
        const hit = best[name];
        let ts = 0;
        if (hit && hit.score > 0.1) {
          const { el, r } = hit;
          const tx = (r.left + r.width / 2 - vw / 2) * unit;
          const ty = -(r.top + r.height / 2 - vh / 2) * unit;
          const [fitW, fitH] = actor.fit || [4.4, 3.3]; // objenin kapladığı kutu (sahne birimi)
          ts = Math.min((r.width * unit) / fitW, (r.height * unit) / fitH) * clamp01((hit.score - 0.1) / 0.3);
          const tst = Number(el.dataset.stageValue ?? el.dataset.stage3d) || 0;
          actor.pose = el.dataset.pose || 'float';
          actor.z = Number(el.dataset.z) || 0;
          actor.target = tst;
          if (!actor.placed || reduced) {
            // İlk görünüşte yuvasında belirsin; uzaktan uçarak gelmesin
            cur.x = tx; cur.y = ty; cur.st = tst; actor.placed = true;
          } else {
            cur.x = lerp(cur.x, tx, 0.09);
            cur.y = lerp(cur.y, ty, 0.16); // dikeyde kaydırmayı yakından takip et
            cur.st = lerp(cur.st, tst, 0.1);
          }
        }
        cur.s = lerp(cur.s, ts, reduced ? 1 : 0.1);
        const visible = cur.s > 0.012;
        actor.root.visible = visible;
        if (!visible) { if (ts === 0) actor.placed = false; return; }
        anyVisible = true;
        // Öne alınan obje perspektifle büyümesin diye konum ve ölçek derinliğe göre düzeltilir
        const depth = (camera.position.z - actor.z) / camera.position.z;
        actor.root.position.set(cur.x * depth, cur.y * depth, actor.z);
        actor.root.scale.setScalar(cur.s * depth);
        actor.update(time, { st: cur.st, target: actor.target ?? cur.st, px: pointer.sx, py: pointer.sy, pose: actor.pose });
      });

      if (!anyVisible && drewEmpty) return; // ekranda obje yokken çizme
      drewEmpty = !anyVisible;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(rescan);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [theme]);

  return <div ref={mountRef} aria-hidden className="fixed inset-0 z-0 pointer-events-none" />;
};

export default Scroll3D;
