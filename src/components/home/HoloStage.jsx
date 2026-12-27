import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import useUIStore from '../../store/uiStore';

// ─────────────────────────────────────────────────────────────────────────────
// Ana sayfanın hologramı: sayfa boyunca hiç kaybolmayan tek bir parçacık bulutu.
//
// Parçacıklar Blender modellerinin (public/models/*.glb, kaynağı /blender) yüzey
// ve kenarlarından örneklenir. Sayfa kaydıkça bulut bir biçimden ötekine akar:
//   code       → yazılım         ("</>" işareti; tuvale yazılıp örneklenir)
//   window     → web siteleri    (tarayıcı pencereleri)
//   villa      → özel proje      (villa maketi + rezervasyon takvimi)
//   aicore     → yapay zekâ      (çekirdek, halkalar, çip)
//   browser    → web sitesi      (tarayıcı penceresi)
//   chip       → yapay zekâ      (çip ve kıvılcım)
//   film       → reklam filmi    (film karesi ve oynat işareti)
//   shield     → net fiyat       (kalkan ve onay işareti)
//   orbit      → kapanış         (kodla üretilen sarmal)
//   dust       → aradaki bölümler (ekrana yayılmış, soluk toz)
//
// Biçimin yeri sayfadaki yuvalardan gelir: `data-holo="villa"` taşıyan boş kutu
// ekrandayken bulut o kutuya uçar ve o biçimi alır; ekranda yuva yoksa toza dağılır.
// Bir yuva virgülle birden çok biçim verirse (`data-holo="code,window,villa"`) bulut
// o yuvadayken biçimler arasında sırayla dönüşür: fikir → site → sistem.
// Yuvaları CSS yerleştirdiği için düzen mobilde de kendiliğinden doğru çalışır.
// ─────────────────────────────────────────────────────────────────────────────

const MODELS = { window: '/models/storefront.glb', villa: '/models/villa.glb', aicore: '/models/aicore.glb' };
// Modelden örneklenmeyecek parçalar (ada göre; alt parçalarıyla birlikte)
const SKIP = { window: ['Tag'] };
const CYCLE_SECONDS = 4.6;
// Biçimin duruşu [x, y] (radyan) — ziyaretçiye hangi açıdan baksın
const SPREAD = { window: { prefix: 'Card_', by: new THREE.Vector3(1.25, 1.2, 3.2) } };
const POSE = { code: [0.05, -0.3], window: [0.16, -0.62], villa: [0.3, -0.6], aicore: [0.34, -0.4], browser: [0.08, -0.3], chip: [0.1, -0.35], film: [0.08, -0.35], shield: [0.06, -0.3], orbit: [0.5, 0], dust: [0, 0] };
// Biçimin kapladığı alan [en, boy]; yuvaya bu ölçüyle sığdırılır (verilmeyen: 2.15 birimlik kutu)
const FIT = { code: [1.75, 0.98], browser: [1.62, 1.02], chip: [1.04, 1.04], film: [1.62, 1.02], shield: [1, 1.04], orbit: [2.3, 1.2] };
const fitTo = (name, r) => { const [w, h] = FIT[name] || [2.15, 2.15]; return Math.min(r.width / w, r.height / h); };
const STAGGER = 0.9; // parçacıklar sırayla yola çıkar
const MORPH_SECONDS = 1.7;

const VERT = /* glsl */`
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec3 aSeed;
  uniform float uMix;
  uniform float uTime;
  uniform float uSize;
  uniform float uCalm;
  uniform float uScale;
  uniform float uPour;
  uniform vec3 uPointer; // ekrandaki yer (-1..1) ve itme gücü
  uniform float uAspect;
  varying float vTone;
  varying float vGlow;
  varying float vFade;

  void main() {
    float t = clamp(uMix * (1.0 + ${STAGGER.toFixed(1)}) - aSeed.x * ${STAGGER.toFixed(1)}, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 p = mix(aFrom, aTo, t);
    // Yolda girdap: düz çizgide değil, savrularak gider
    float arc = sin(t * 3.14159);
    p += arc * 0.55 * vec3(sin(aSeed.y * 40.0), cos(aSeed.z * 31.0), sin(aSeed.x * 23.0)) * uCalm;
    // Yerindeyken hafif titreşim
    p += 0.012 * vec3(sin(uTime * 0.9 + aSeed.y * 30.0), cos(uTime * 0.7 + aSeed.z * 30.0), sin(uTime * 0.8 + aSeed.x * 30.0)) * uCalm;

    // Dökülme: topların bir kısmı koddan kopup aşağıdaki siteye akar
    float pour = step(aSeed.x, 0.16) * uPour * uCalm;
    float fall = fract(uTime * (0.09 + aSeed.z * 0.07) + aSeed.y * 7.0);
    p.y -= pour * fall * fall * 1.5;
    p.x *= 1.0 + pour * fall * 0.45;
    vFade = 1.0 - pour * smoothstep(0.55, 1.0, fall);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // İmleç yaklaşınca toplar kenara çekilir
    vec2 away = (gl_Position.xy / gl_Position.w - uPointer.xy) * vec2(uAspect, 1.0);
    float push = exp(-dot(away, away) * 45.0) * uPointer.z;
    gl_Position.xy += normalize(away + 0.0001) * push * 0.11 * vec2(1.0 / uAspect, 1.0) * gl_Position.w;
    float twinkle = 0.7 + 0.3 * sin(uTime * 2.2 + aSeed.z * 60.0);
    gl_PointSize = uSize * (0.55 + aSeed.y * 1.1) * (1.0 + arc * 0.8) * (10.0 / -mv.z);
    vTone = clamp(p.x * 0.42 + p.y * 0.3 + 0.5 + (aSeed.z - 0.5) * 0.25, 0.0, 1.0);
    // Derinlik: öndeki noktalar parlak, arkadakiler soluk — biçim üç boyutlu okunur
    float depth = smoothstep(-1.1, 1.1, (mv.z + 10.0) / uScale);
    vGlow = twinkle * (0.75 + arc * 0.6) * (0.6 + 0.95 * depth);
  }
`;

const FRAG = /* glsl */`
  uniform vec3 uA;
  uniform vec3 uB;
  uniform vec3 uC;
  uniform float uOpacity;
  uniform float uInk; // açık tema: 1
  varying float vTone;
  varying float vGlow;
  varying float vFade;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.08, d);
    vec3 c = mix(uA, uB, smoothstep(0.0, 0.55, vTone));
    c = mix(c, uC, smoothstep(0.5, 1.0, vTone));
    // Koyu temada parlaklık ışığı, açık temada mürekkebin yoğunluğunu belirler (renk kararmaz)
    gl_FragColor = vec4(c * mix(vGlow, 1.0, uInk), a * uOpacity * vFade * mix(1.0, clamp(vGlow, 0.35, 1.0), uInk));
  }
`;

const cssColor = (name, fallback) => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

// Modelin kenar ve yüzeylerinden `count` nokta örnekler; 2 birimlik kutuya sığdırır
const sampleModel = (scene, count, spread, skip = []) => {
  // Üst üste binen parçaları (ör. kart destesi) birbirinden ayır: nokta bulutunda okunur olsun
  if (spread) scene.children.forEach((o) => { if (o.name.startsWith(spread.prefix)) o.position.multiply(spread.by); });
  scene.updateMatrixWorld(true);
  const parts = [];
  const skipped = (o) => { for (let n = o; n; n = n.parent) if (skip.includes(n.name)) return true; return false; };
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.position || skipped(o)) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', o.geometry.attributes.position.clone());
    if (o.geometry.index) g.setIndex(o.geometry.index.clone());
    g.applyMatrix4(o.matrixWorld);
    parts.push(g.index ? g.toNonIndexed() : g);
  });
  const merged = mergeGeometries(parts);
  merged.computeBoundingBox();
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  merged.boundingBox.getSize(size);
  merged.boundingBox.getCenter(center);
  const k = 2 / Math.max(size.x, size.y, size.z);

  const out = new Float32Array(count * 3);
  // Kenarlar: biçimi okunur kılan "ışık çizgileri"
  const edges = new THREE.EdgesGeometry(merged, 28).attributes.position.array;
  const segs = edges.length / 6;
  const cum = new Float32Array(segs);
  let total = 0;
  for (let i = 0; i < segs; i += 1) {
    const j = i * 6;
    total += Math.hypot(edges[j + 3] - edges[j], edges[j + 4] - edges[j + 1], edges[j + 5] - edges[j + 2]);
    cum[i] = total;
  }
  const nEdge = segs ? Math.floor(count * 0.78) : 0;
  for (let n = 0; n < nEdge; n += 1) {
    const r = Math.random() * total;
    let lo = 0;
    let hi = segs - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid; }
    const j = lo * 6;
    const t = Math.random();
    out[n * 3] = lerp(edges[j], edges[j + 3], t);
    out[n * 3 + 1] = lerp(edges[j + 1], edges[j + 4], t);
    out[n * 3 + 2] = lerp(edges[j + 2], edges[j + 5], t);
  }
  // Yüzeyler: hacim hissi
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(merged)).build();
  const v = new THREE.Vector3();
  for (let n = nEdge; n < count; n += 1) {
    sampler.sample(v);
    out[n * 3] = v.x; out[n * 3 + 1] = v.y; out[n * 3 + 2] = v.z;
  }
  for (let i = 0; i < count; i += 1) {
    out[i * 3] = (out[i * 3] - center.x) * k;
    out[i * 3 + 1] = (out[i * 3 + 1] - center.y) * k;
    out[i * 3 + 2] = (out[i * 3 + 2] - center.z) * k;
  }
  parts.forEach((g) => g.dispose());
  merged.dispose();
  return out;
};

// Düz biçimler tuvale çizilir, dolu pikseller noktaya çevrilir (hafif derinlikle)
const W = 520;
const H = 240;
const makeDrawn = (count, draw) => {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff';
  g.strokeStyle = '#fff';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  draw(g);
  const data = g.getImageData(0, 0, W, H).data;
  const filled = [];
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) if (data[(y * W + x) * 4 + 3] > 128) filled.push(x, y);
  const out = new Float32Array(count * 3);
  const n = filled.length / 2;
  if (!n) return makeDust(count);
  for (let i = 0; i < count; i += 1) {
    const k = Math.floor(Math.random() * n) * 2;
    out[i * 3] = ((filled[k] + Math.random()) / W - 0.5) * 2.1;
    out[i * 3 + 1] = -((filled[k + 1] + Math.random()) / H - 0.5) * 2.1 * (H / W);
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.22;
  }
  return out;
};

// Yazılım işareti
const drawCode = (g) => {
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '900 210px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  g.fillText('</>', W / 2, H / 2 + 8);
};
// Tarayıcı penceresi: adres çubuğu, başlık, düğme ve görsel
const drawBrowser = (g) => {
  g.lineWidth = 8;
  g.beginPath(); g.roundRect(80, 14, 360, 212, 22); g.stroke();
  g.lineWidth = 6;
  g.beginPath(); g.moveTo(80, 58); g.lineTo(440, 58); g.stroke();
  [108, 130, 152].forEach((x) => { g.beginPath(); g.arc(x, 36, 7, 0, 7); g.fill(); });
  g.beginPath(); g.roundRect(112, 88, 128, 20, 8); g.fill();
  g.beginPath(); g.roundRect(112, 120, 92, 20, 8); g.fill();
  g.lineWidth = 6;
  g.beginPath(); g.roundRect(114, 164, 82, 32, 16); g.stroke();
  g.beginPath(); g.roundRect(272, 88, 136, 108, 12); g.stroke();
  g.beginPath(); g.moveTo(284, 186); g.lineTo(326, 130); g.lineTo(352, 162); g.lineTo(368, 146); g.lineTo(396, 186); g.closePath(); g.fill();
};
// Yapay zekâ çipi: bacaklar, gövde ve ortada kıvılcım
const drawChip = (g) => {
  g.lineWidth = 9;
  g.beginPath(); g.roundRect(182, 42, 156, 156, 24); g.stroke();
  g.lineWidth = 8;
  [80, 120, 160].forEach((v) => {
    [[152, v, 172, v], [348, v, 368, v], [v + 140, 12, v + 140, 32], [v + 140, 208, v + 140, 228]].forEach(([x1, y1, x2, y2]) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
  });
  const spark = (x, y, r) => {
    g.beginPath(); g.moveTo(x, y - r);
    g.quadraticCurveTo(x + r * 0.14, y - r * 0.14, x + r, y); g.quadraticCurveTo(x + r * 0.14, y + r * 0.14, x, y + r);
    g.quadraticCurveTo(x - r * 0.14, y + r * 0.14, x - r, y); g.quadraticCurveTo(x - r * 0.14, y - r * 0.14, x, y - r);
    g.fill();
  };
  spark(252, 126, 50);
  spark(303, 78, 20);
};
// Film karesi ve oynat üçgeni
const drawFilm = (g) => {
  g.lineWidth = 9;
  g.beginPath(); g.roundRect(80, 18, 360, 204, 26); g.stroke();
  g.lineWidth = 14;
  g.beginPath(); g.moveTo(228, 76); g.lineTo(306, 120); g.lineTo(228, 164); g.closePath(); g.fill(); g.stroke();
};
// Güven kalkanı ve onay işareti
const drawShield = (g) => {
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(260, 12); g.lineTo(350, 42); g.lineTo(350, 116);
  g.bezierCurveTo(350, 176, 308, 210, 260, 228);
  g.bezierCurveTo(212, 210, 170, 176, 170, 116);
  g.lineTo(170, 42); g.closePath(); g.stroke();
  g.lineWidth = 22;
  g.beginPath(); g.moveTo(218, 120); g.lineTo(248, 150); g.lineTo(304, 88); g.stroke();
};

// Toz: ekrana yayılmış seyrek bulut
const makeDust = (count) => {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    out[i * 3] = (Math.random() * 2 - 1) * 2.6;
    out[i * 3 + 1] = (Math.random() * 2 - 1) * 1.25;
    out[i * 3 + 2] = (Math.random() * 2 - 1) * 1.1;
  }
  return out;
};

// Kapanış: iki kollu sarmal ve parlak bir çekirdek
const makeOrbit = (count) => {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const core = i % 6 === 0;
    const r = core ? Math.random() ** 2 * 0.22 : 0.25 + Math.random() ** 0.8 * 0.85;
    const arm = (i % 2) * Math.PI;
    const a = arm + r * 4.2 + (Math.random() - 0.5) * (core ? 6.3 : 0.7);
    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = (Math.random() - 0.5) * (core ? 0.3 : 0.07) * (1.4 - r);
    out[i * 3 + 2] = Math.sin(a) * r;
  }
  return out;
};

// dust={false}: yuva yokken toz da çizilmez (anasayfa; metnin arkası temiz kalır)
// eslint-disable-next-line react/prop-types
const HoloStage = ({ dust = true }) => {
  const mountRef = useRef(null);
  const theme = useUIStore((s) => s.theme);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.innerWidth < 768;
    const dark = theme === 'dark';
    const COUNT = isSmall ? 11000 : 30000;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
    } catch {
      document.documentElement.classList.add('no-holo'); // WebGL yok: boş yuvalar kapanır (index.css)
      return undefined;
    }
    const dpr = Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 60);
    camera.position.z = 10;

    // ── Parçacıklar
    const shapes = { dust: makeDust(COUNT), orbit: makeOrbit(COUNT), code: makeDrawn(COUNT, drawCode), browser: makeDrawn(COUNT, drawBrowser), chip: makeDrawn(COUNT, drawChip), film: makeDrawn(COUNT, drawFilm), shield: makeDrawn(COUNT, drawShield) };
    const from = new Float32Array(shapes.dust);
    const to = new Float32Array(shapes.dust);
    const seed = new Float32Array(COUNT * 3);
    for (let i = 0; i < seed.length; i += 1) seed[i] = Math.random();

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3)); // yalnızca sayım için
    geo.setAttribute('aFrom', new THREE.BufferAttribute(from, 3));
    geo.setAttribute('aTo', new THREE.BufferAttribute(to, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uMix: { value: 1 },
        uTime: { value: 0 },
        uSize: { value: (isSmall ? 1.8 : 2.1) * dpr },
        uScale: { value: 1 },
        uPour: { value: 0 },
        uPointer: { value: new THREE.Vector3() },
        uAspect: { value: 1 },
        uCalm: { value: reduced ? 0 : 1 },
        uOpacity: { value: 0 },
        uInk: { value: dark ? 0 : 1 },
        // Açık temanın camgöbeği yazı için koyudur; toplarda canlı tonu kullanılır
        uA: { value: dark ? cssColor('--cyan', '#00E6D2') : new THREE.Color('#00B8A9') },
        uB: { value: cssColor('--indigo', '#5C73FF') },
        uC: { value: cssColor('--violet', '#FF2B6D') },
      },
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    const rig = new THREE.Group();
    rig.add(points);
    scene.add(rig);

    // ── Modeller: yüklenince örneklenir; o an o biçim isteniyorsa bulut ona akar
    let alive = true;
    let drawn = true;
    let shown = 'dust'; // bulutun şu an gittiği biçim
    let mix = 1;
    const loader = new GLTFLoader();
    const asked = new Set();
    const loadModel = (name) => {
      const url = MODELS[name];
      if (!url || asked.has(name)) return;
      asked.add(name);
      loader.loadAsync(url)
        .then((gltf) => { if (alive) shapes[name] = sampleModel(gltf.scene, COUNT, SPREAD[name], SKIP[name]); })
        .catch((err) => console.warn('Hologram modeli yüklenemedi:', url, err));
    };

    const morphTo = (name) => {
      // Yoldaki parçacıkları bulundukları yerde dondur, oradan yeni biçime yolla
      const m = mix * (1 + STAGGER);
      for (let i = 0; i < COUNT; i += 1) {
        const t = smooth(m - seed[i * 3] * STAGGER);
        const j = i * 3;
        from[j] = lerp(from[j], to[j], t);
        from[j + 1] = lerp(from[j + 1], to[j + 1], t);
        from[j + 2] = lerp(from[j + 2], to[j + 2], t);
      }
      to.set(shapes[name]);
      geo.attributes.aFrom.needsUpdate = true;
      geo.attributes.aTo.needsUpdate = true;
      shown = name;
      mix = reduced ? 1 : 0;
    };

    // ── Yuvalar
    let slots = [];
    const findSlots = () => {
      slots = Array.from(document.querySelectorAll('[data-holo]'));
      // Yalnızca bu sayfanın kullandığı modeller iner
      slots.forEach((el) => el.dataset.holo.split(',').forEach((n) => loadModel(n.trim())));
    };
    // Tuval boyutu her karede eşitlenir: telefonda adres çubuğu kaydırırken açılıp kapanır
    // ve "resize" olayı ancak sonunda gelir; o arada bulut yanlış yere sıçrıyordu.
    let sizeW = 0;
    let sizeH = 0;
    const fitCanvas = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === sizeW && h === sizeH) return;
      sizeW = w; sizeH = h;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      mat.uniforms.uAspect.value = w / h;
      camera.updateProjectionMatrix();
    };
    const resize = () => { fitCanvas(); findSlots(); };
    resize();
    const rescan = setInterval(findSlots, 2000);
    window.addEventListener('resize', resize);

    const pointer = { x: 0, y: 0, sx: 0, sy: 0, on: 0 };
    const onPointer = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.on = reduced ? 0 : 1;
    };
    if (!isSmall) window.addEventListener('pointermove', onPointer, { passive: true });

    const cur = { x: 0, y: 0, s: 1, rx: 0, ry: 0, o: 0, placed: false };
    const clock = new THREE.Clock();
    let prev = 0;
    let raf = 0;
    let cycleSlot = null;
    let cycleStart = 0;
    // Telefonda: son yuva. Bulut yuvadan çıkınca toza dağılmaz; o yuvayla birlikte kayıp söner,
    // yeni yuvaya ekranın karşı ucundan uçmak yerine yerinde belirir.
    let lastSlot = null;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      fitCanvas();
      const time = clock.getElapsedTime();
      const dt = Math.min(0.05, time - prev);
      prev = time;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const unit = (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / vh; // 1px kaç sahne birimi

      // Ekranı en çok dolduran yuva
      let best = null;
      for (const el of slots) {
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) continue;
        const visH = Math.min(r.bottom, vh) - Math.max(r.top, 0);
        const visW = Math.min(r.right, vw) - Math.max(r.left, 0);
        if (visH <= 0 || visW <= 0) continue;
        const score = (visH / r.height) * (visW / r.width);
        if (!best || score > best.score) best = { el, r, score };
      }

      let want = 'dust';
      let tx = 0;
      let ty = 0;
      let ts = Math.max(vw * 0.2, vh * 0.32) * unit; // toz: ekranı kaplar
      let to_ = !dust ? 0 : dark ? 0.3 : 0.22;
      if (best && best.score > 0.3) {
        const { el, r } = best;
        // Birden çok biçim verilmişse yüklenmiş olanlar arasında sırayla dön
        const names = String(el.dataset.holo || '').split(',').map((n) => n.trim()).filter((n) => shapes[n]);
        // Yuvaya her girişte döngü baştan (ilk biçimden) başlar
        if (el !== cycleSlot) { cycleSlot = el; cycleStart = time; }
        const name = names.length ? names[Math.floor((time - cycleStart) / CYCLE_SECONDS) % names.length] : null;
        if (name) {
          want = name;
          tx = (r.left + r.width / 2 - vw / 2) * unit;
          ty = -(r.top + r.height / 2 - vh / 2) * unit;
          ts = fitTo(name, r) * unit;
          to_ = dark ? 0.95 : 0.85;
        }
      }
      if (!best || best.score <= 0.3) cycleSlot = null; // yuvadan çıkıldı
      let snap = false;
      if (isSmall) {
        if (want !== 'dust') {
          // Yeni yuvaya geçerken bulut neredeyse görünmezse konumu atla (ekran boyunca uçmasın)
          if (best.el !== lastSlot && cur.o < 0.25) snap = true;
          lastSlot = best.el;
        } else if (lastSlot && shown !== 'dust') {
          // Yuvadan çıkıldı: biçimi koru, yuvayla birlikte kaysın ve sönsün
          const r = lastSlot.getBoundingClientRect();
          want = shown;
          tx = (r.left + r.width / 2 - vw / 2) * unit;
          ty = -(r.top + r.height / 2 - vh / 2) * unit;
          ts = fitTo(shown, r) * unit;
          to_ = 0;
        } else {
          to_ = !dust ? 0 : dark ? 0.12 : 0.08; // hiç yuva görülmediyse (sayfa başı) çok soluk toz
        }
      }
      if (want !== shown) morphTo(want);
      if (mix < 1) mix = Math.min(1, mix + dt / MORPH_SECONDS);
      mat.uniforms.uMix.value = mix;
      mat.uniforms.uTime.value = time;

      const [px, py] = POSE[shown] || POSE.dust;
      if (!cur.placed || reduced || snap) {
        cur.x = tx; cur.y = ty; cur.s = ts; cur.rx = px; cur.ry = py; cur.placed = true;
      } else {
        // Yuvadayken kaydırmayı yakından izle (telefonda parmakla hızlı kaydırma: daha sıkı)
        const follow = want === 'dust' ? 0.07 : (isSmall ? 0.4 : 0.16);
        cur.x = lerp(cur.x, tx, isSmall ? follow : 0.07);
        cur.y = lerp(cur.y, ty, follow);
        cur.s = lerp(cur.s, ts, 0.07);
        cur.rx = lerp(cur.rx, px, 0.05);
        cur.ry = lerp(cur.ry, py, 0.05);
      }
      cur.o = lerp(cur.o, to_, isSmall && to_ === 0 ? 0.15 : 0.06);
      mat.uniforms.uOpacity.value = cur.o;
      pointer.sx = lerp(pointer.sx, pointer.x, 0.05);
      pointer.sy = lerp(pointer.sy, pointer.y, 0.05);

      mat.uniforms.uPour.value = lerp(mat.uniforms.uPour.value, shown === 'code' && mix >= 1 ? 1 : 0, 0.04);
      const pt = mat.uniforms.uPointer.value;
      pt.set(lerp(pt.x, pointer.x, 0.14), lerp(pt.y, -pointer.y, 0.14), lerp(pt.z, pointer.on, 0.05));

      const sway = reduced ? 0 : 1;
      rig.position.set(cur.x, cur.y + Math.sin(time * 0.8) * 0.04 * sway, 0);
      rig.scale.setScalar(cur.s);
      mat.uniforms.uScale.value = cur.s;
      rig.rotation.x = cur.rx + pointer.sy * 0.14;
      rig.rotation.y = cur.ry + pointer.sx * 0.32 + (shown === 'orbit' ? time * 0.18 : Math.sin(time * 0.32) * 0.38) * sway;
      // Bulut görünmüyorken GPU'yu yorma (son kare zaten boş çizildi)
      if (cur.o > 0.002 || drawn) renderer.render(scene, camera);
      drawn = cur.o > 0.002;
    };
    tick();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearInterval(rescan);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [theme, dust]);

  return <div ref={mountRef} aria-hidden className="fixed inset-0 z-0 pointer-events-none" />;
};

export default HoloStage;
