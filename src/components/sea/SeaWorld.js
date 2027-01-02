import * as THREE from 'three';
import glyphs from './glyphs.json';
import { barLabel, makeCanvases, paint, paintBar } from './preview';
import { REST } from './scene';

// ─────────────────────────────────────────────────────────────────────────────
// ANA SAYFA · deniz
//
// Tek bir deniz, altı gerçek gökyüzü fotoğrafı (Poly Haven, CC0; public/deniz/gok) ve suyun
// üstünde yükselen ekranlar. Sayfa kaydıkça saat ilerler: şafak → öğle → ikindi → gece → sabah.
//
// Kare başına üç geçiş: su halkaları (yükseklik alanı) → aynadaki görüntü → asıl görüntü.
// Ayna: nesneler y ekseninde ters çevrilip aynı kamerayla çizilir; su, ekrandaki yerinden okur.
// Kadraj: özne hep dünyanın ortasında durur, sağa/yukarı kaydırma mercek kaydırmasıyla (sx, sy)
// yapılır; bu yüzden ekranlar kenarda da bozulmaz.
// ─────────────────────────────────────────────────────────────────────────────

const BAR = 0.21;                                // tarayıcı çubuğunun yüksekliği
const FOV = 34; const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const AREA = 30;                                 // halkaların hesaplandığı su karesi (birim)
const SUN = [0.16, 0.1, 0.05, 0.0, 0.3, 0.12];   // güneşin/ayın yönü (radyan, sağa +)
const DEEP = ['#1b2238', '#0a5a7d', '#0f4460', '#030a18', '#2a2440', '#0d3f56'];
const HAZE = [0.62, 0.8, 0.72, 0.5, 0.6, 0.7];
export const WORK_SHOTS = ['elixir', 'vero', 'kalkan360', 'atacelik', 'oguz', 'tadilat'].map((k) => `/deniz/${k}.webp`);

const SKY = /* glsl */`
  uniform sampler2D uSkyA, uSkyB; uniform vec3 uSkyK; uniform vec2 uSkyE; // karışım, A'nın ve B'nin dönüşü · dikey ölçekleri
  vec3 sky(vec3 d, float lod) {
    float az = atan(d.x, abs(d.z)); float el = asin(clamp(d.y, -0.02, 1.0));
    vec2 v = (el * uSkyE + 0.0349) / 0.8727;
    vec3 a = textureLod(uSkyA, vec2((az - uSkyK.y) / 2.4435 + 0.5, v.x), lod).rgb;
    vec3 b = textureLod(uSkyB, vec2((az - uSkyK.z) / 2.4435 + 0.5, v.y), lod).rgb;
    return mix(a, b, uSkyK.x);
  }`;
const OUT = '\n#include <colorspace_fragment>\n'; // three yalnızca satır başındaki #include'u tanır
const VERT = /* glsl */`
  varying vec3 vW, vN; varying vec2 vUv;
  void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
// Aynada suyun altında kalan parçalar görünmesin
const CUT = 'if (uFlip > 0.5 ? vW.y > 0.0 : vW.y < -0.4) discard;';

const RISE = ['site', 'phone', 'wr', 'film', 'n', 'pg', 'tri', 'po']; // sudan yükselenler: görseller hazır olunca başlar
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);

// Görseller createImageBitmap ile ana iş parçacığı durmadan çözülür (yoksa her biri kaydırmayı ~30 ms tutuyordu).
// Çevirme seçeneğini tanımayan tarayıcıda görsel baş aşağı çıkacağı için önce iki piksellik bir dosyayla sınanır;
// sınav geçmezse eski yol (TextureLoader) kullanılır.
const DOT = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAACCAIAAAAW4yFwAAAADUlEQVR42mP4zwAC/wEIAAH/Bs6pJQAAAABJRU5ErkJggg=='; // üstte kırmızı, altta mavi
const BITMAP = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
let flips;
const canFlip = () => (flips ||= (async () => {
  try {
    const blob = new Blob([Uint8Array.from(atob(DOT), (ch) => ch.charCodeAt(0))], { type: 'image/png' });
    const bmp = await createImageBitmap(blob, BITMAP);
    const c = document.createElement('canvas'); c.width = 1; c.height = 2;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0); bmp.close(); // yazılımla çizilir: okurken ekran kartı beklenmez
    const d = g.getImageData(0, 0, 1, 1).data; return d[2] > 200 && d[0] < 50;
  } catch { return false; }
})());
const idle = (f) => (window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 80));

const roundRect = (w, h, r) => {
  const s = new THREE.Shape(); const x = -w / 2; const y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};

export class SeaWorld {
  constructor(canvas, { small = false, calm = false, hosts = [], copy, start, need, reel, onReady, onLost } = {}) {
    // start: sahnenin ilk hâli · need: iç sayfalarda yalnızca gereken dosyalar iner ({ skies, works, film, sector, draws, words, fleet, trio, portrait })
    this.copy = copy; this.need = need;
    this.canvas = canvas; this.small = small; this.opening = reel; this.hosts = hosts; this.calm = calm; this.onReady = onReady;
    this.now = { ...REST, ...start, site: 0, phone: 0, wr: 0, film: 0, n: 0, pg: 0, tri: 0, po: 0 }; this.target = start || { ...REST };
    this.alive = true; this.time = 0; this.shown = false; this.junk = [];
    this.pointer = { x: 0, y: 0, at: -9 }; this.px = 0; this.py = 0; this.drops = [];

    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    // Gölgelendirici hata dökümü yalnızca geliştirirken okunur: yayında her programın ilk kullanımında kareyi bekletiyordu
    r.debug.checkShaderErrors = import.meta.env.DEV;
    r.toneMapping = THREE.NoToneMapping; r.autoClear = true;
    this.renderer = r; this.dpr = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.75);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.6, 900);
    this.root = new THREE.Group(); this.scene.add(this.root);

    this.blank = new THREE.DataTexture(new Uint8Array([20, 26, 40, 255]), 1, 1); this.blank.needsUpdate = true;
    this.u = { uSkyA: { value: this.blank }, uSkyB: { value: this.blank }, uSkyK: { value: new THREE.Vector3() }, uSkyE: { value: new THREE.Vector2(1, 1) }, uFlip: { value: 0 }, uTime: { value: 0 }, uNight: { value: 0 }, uSun: { value: new THREE.Vector3(0, 0.1, -1) } };

    this.buildSky(); this.buildHills(); this.buildRipples(); this.buildSea();
    this.buildScreens(); this.buildNumbers(); this.buildExtras();
    this.load();
    this.resize();
    this.last = performance.now(); this.slow = 0;
    // Ekran kartı bağlamı düşerse (telefonda uzun süre arka planda kalınca olur) bellekten bırakılan görseller
    // yeniden yüklenemez: çizim durur, sayfa ilk karedeki durağan görüntüye döner.
    this.onLostGl = () => { if (!this.freed) return; this.lost = true; onLost?.(); };
    canvas.addEventListener('webglcontextlost', this.onLostGl);
    this.loop = this.loop.bind(this); this.raf = requestAnimationFrame(this.loop);
  }

  // Bir gölgelendirici ilk kez göründüğü karede derlenirse o kare takılır. Açılıştan sonra, tarayıcı
  // boştayken tek tek hazırlanır; her gereç iki kez: biri ekran, biri ayna (yansıma) geçişi için.
  warm() {
    const todo = []; this.scene.traverse((o) => { if (o.material && !todo.some((x) => x.material === o.material)) todo.push(o); });
    const step = () => {
      const o = todo.shift(); if (!o || !this.alive || this.lost) return;
      const r = this.renderer;
      try { r.setRenderTarget(this.mirror); r.compile(o, this.camera, this.scene); r.setRenderTarget(null); r.compile(o, this.camera, this.scene); } catch { /* ilk çizimde derlenir */ }
      idle(step);
    };
    idle(step);
  }

  mat(opts) { const m = new THREE.ShaderMaterial({ ...opts, uniforms: { ...this.u, ...(opts.uniforms || {}) } }); this.junk.push(m); return m; }

  buildSky() {
    const m = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 24), this.mat({
      side: THREE.BackSide, depthWrite: false, vertexShader: VERT,
      fragmentShader: `${SKY} varying vec3 vW; uniform float uTime, uNight;
        float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() { vec3 c = sky(normalize(vW - cameraPosition), 0.0); gl_FragColor = vec4(c, 1.0); ${OUT} gl_FragColor.rgb += (h(gl_FragCoord.xy) - 0.5) / 200.0; }`,
    }));
    m.renderOrder = -10; m.frustumCulled = false; this.sky = m; this.scene.add(m);
  }

  buildHills() {
    // Koyun iki yanındaki sıradağlar: ufuk rengine karışan silüetler, gece köy ışıkları
    [[-230, 0.72, 3.1, 15], [-165, 0.42, 9.7, 12]].forEach(([z, haze, seed, high]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(640, 40), this.mat({
        transparent: true, depthWrite: false, vertexShader: VERT,
        uniforms: { uSet: { value: new THREE.Vector3(haze, seed, high) } },
        fragmentShader: `${SKY} varying vec3 vW; uniform vec3 uSet; uniform float uFlip, uNight, uTime;
          float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
          float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
          float ridge(float x) { float s = 0.0, a = 0.5, f = 0.02; for (int i = 0; i < 7; i++) { s += a * n1(x * f + uSet.y * 13.0); a *= 0.5; f *= 2.13; } return s; }
          void main() {
            float y = abs(vW.y); if (uFlip > 0.5 ? vW.y > 0.0 : vW.y < 0.0) discard;
            // Ortada deniz açık kalır, iki yanda burunlar yükselir
            float open = mix(smoothstep(8.0, 120.0, -vW.x), smoothstep(45.0, 170.0, vW.x) * 0.9, step(0.0, vW.x));
            float top = (ridge(vW.x) * 1.5 - 0.3) * uSet.z * open;
            float a = smoothstep(0.0, 0.16, top - y); if (a < 0.01) discard;
            vec3 dir = normalize(vec3(vW.x, 1.5, vW.z));
            vec3 air = sky(dir, 5.0);
            vec3 body = air * vec3(0.20, 0.23, 0.30) * (0.8 + 0.4 * n1(vW.x * 0.5 + y * 0.9));
            vec3 c = mix(body, air * 0.92, uSet.x + 0.22 * (1.0 - smoothstep(0.0, 6.0, y)));
            vec2 g = vec2(vW.x * 1.1, y * 2.2); vec2 id = floor(g); float r = h1(id.x * 1.7 + id.y * 57.0 + uSet.y);
            float lamp = step(0.93, r) * smoothstep(0.32, 0.0, length(fract(g) - 0.5)) * smoothstep(top * 0.62, 0.0, y) * smoothstep(0.1, 0.5, y);
            c += vec3(1.0, 0.72, 0.38) * lamp * uNight * (1.3 + 0.3 * sin(uTime * 2.0 + r * 90.0));
            gl_FragColor = vec4(c, a); ${OUT}
          }`,
      }));
      m.position.set(0, 0, z); m.renderOrder = -5; this.root.add(m);
    });
  }

  buildRipples() {
    const n = this.small ? 256 : 384; this.rn = n;
    const mk = () => new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.rA = mk(); this.rB = mk();
    this.rippleMat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: null }, uPx: { value: 1 / n }, uDrop: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 1, 0)) } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */`
        varying vec2 vUv; uniform sampler2D uT; uniform float uPx; uniform vec4 uDrop[6];
        void main() {
          vec2 c = texture2D(uT, vUv).rg; vec2 e = vec2(uPx, 0.0);
          float s = texture2D(uT, vUv + e).r + texture2D(uT, vUv - e).r + texture2D(uT, vUv + e.yx).r + texture2D(uT, vUv - e.yx).r;
          float h = (s * 0.5 - c.g) * 0.985;
          for (int i = 0; i < 6; i++) { float d = length(vUv - uDrop[i].xy) / uDrop[i].z; h += uDrop[i].w * exp(-d * d * 3.0); }
          vec2 q = abs(vUv - 0.5) * 2.0; h *= 1.0 - smoothstep(0.82, 1.0, max(q.x, q.y));
          gl_FragColor = vec4(clamp(h, -2.0, 2.0), c.r, 0.0, 1.0);
        }`,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.rippleMat); this.quad.frustumCulled = false;
    this.flat = new THREE.Scene(); this.flat.add(this.quad); this.flatCam = new THREE.Camera();
  }

  buildSea() {
    this.mirror = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    this.seaU = { uMirror: { value: this.mirror.texture }, uRes: { value: new THREE.Vector2() }, uWave: { value: this.blank }, uRip: { value: null }, uDeep: { value: new THREE.Color() }, uSwell: { value: 1 }, uSunPow: { value: 1 }, uHaze: { value: 0.7 } };
    this.sea = new THREE.Mesh(new THREE.PlaneGeometry(1300, 1300).rotateX(-Math.PI / 2), this.mat({
      vertexShader: VERT, uniforms: this.seaU,
      fragmentShader: `${SKY}
        varying vec3 vW; uniform sampler2D uMirror, uWave, uRip; uniform vec2 uRes; uniform vec3 uDeep, uSun; uniform float uTime, uSwell, uSunPow, uHaze, uNight;
        vec2 wave(vec2 p, float s, vec2 v) { return texture2D(uWave, p * s + v * uTime).xy * 2.0 - 1.0; }
        void main() {
          vec3 V = cameraPosition - vW; float dist = length(V); V /= dist;
          vec2 p = vW.xz;
          vec2 w = wave(p, 0.021, vec2(0.004, 0.009)) * 0.9 + wave(p.yx, 0.067, vec2(-0.011, 0.007)) * 0.75 + wave(p, 0.19, vec2(0.016, -0.013)) * 0.55 + wave(p.yx, 0.46, vec2(0.02, 0.031)) * 0.3;
          float far = 1.0 / (1.0 + dist * 0.028);
          vec2 slope = w * 0.055 * uSwell * mix(0.35, 1.0, far);
          vec2 q = p / ${AREA.toFixed(1)} + 0.5;
          float ring = 0.0;
          if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
            float e = 1.0 / ${this.rn.toFixed(1)};
            vec2 g = vec2(texture2D(uRip, q + vec2(e, 0.0)).r - texture2D(uRip, q - vec2(e, 0.0)).r, texture2D(uRip, q + vec2(0.0, e)).r - texture2D(uRip, q - vec2(0.0, e)).r);
            slope += clamp(g * 1.5, -0.32, 0.32); ring = length(g);
          }
          vec3 N = normalize(vec3(-slope.x, 1.0, -slope.y));
          vec3 R = reflect(-V, N); R.y = abs(R.y) + 0.004; R = normalize(R);
          vec3 up = sky(R, 1.6 + 1.4 * (1.0 - far));
          // Yansıma: uzaktakiler dikey uzar, birkaç örnekle yumuşar
          vec2 s = gl_FragCoord.xy / uRes; vec2 off = slope * vec2(0.55, 1.25) * mix(0.5, 1.0, far);
          vec4 m = vec4(0.0);
          for (int i = 0; i < 5; i++) { float k = float(i) * 0.25 - 0.5; m += texture2D(uMirror, s + off * (1.0 + k * 0.5) + vec2(0.0, k * 0.012)); }
          m /= 5.0;
          vec3 refl = mix(up, m.rgb / max(m.a, 0.001), m.a);
          float f = 0.03 + 0.97 * pow(1.0 - max(dot(V, N), 0.0), 4.2);
          f = mix(f, 1.0, 0.14);
          vec3 c = mix(uDeep + up * 0.05, refl, f);
          vec3 S = normalize(uSun); float g = max(dot(R, S), 0.0);
          c += up * (pow(g, 90.0) * 0.5 + pow(g, 900.0) * 3.0) * uSunPow;
          c += up * clamp(ring * 0.5, 0.0, 0.25);
          vec3 low = sky(normalize(vec3(-V.x, 0.012, -V.z)), 3.0);
          c = mix(c, low, (1.0 - exp(-max(dist - 40.0, 0.0) * 0.006)) * uHaze);
          gl_FragColor = vec4(c, 1.0); ${OUT}
        }`,
    }));
    this.scene.add(this.sea);
  }

  // Suyun üstündeki cihaz: metal çerçeve + siyah kenar + ekran.
  // bar: tarayıcı çubuğunun dokusu (masaüstü) · phone: yan tuşlar ve kamera adası
  screen(w, h, { r = 0.05, tex = this.blank, deep = 0.09, bezel = 0.07, rim = 0.035, bar, phone } = {}) {
    const g = new THREE.Group(); const top = bar ? BAR : 0; const H = h + top;
    const W1 = w + bezel * 2; const H1 = H + bezel * 2; const r1 = r + bezel; const W2 = W1 + rim * 2; const H2 = H1 + rim * 2;
    const uvFit = (geo, gw, gh) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) / gw + 0.5, uv.getY(i) / gh + 0.5); return geo; };
    const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    const u = { uTex: { value: tex }, uVid: { value: 0 }, uLight: { value: 1 }, uGloss: { value: 1 } };
    const face = (uniforms) => this.mat({
      vertexShader: VERT, uniforms, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
      fragmentShader: `${SKY} varying vec3 vW, vN; varying vec2 vUv; uniform sampler2D uTex; uniform float uVid, uLight, uFlip, uGloss;
        void main() { ${CUT}
          vec3 c = texture2D(uTex, vUv).rgb; if (uVid > 0.5) c = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
          vec3 I = normalize(vW - cameraPosition); vec3 N = normalize(vN); if (dot(I, N) > 0.0) N = -N;
          float f = pow(1.0 - max(dot(-I, N), 0.0), 3.0);
          c = c * uLight + sky(reflect(I, N), 2.5) * (0.015 + 0.55 * f) * uGloss;
          gl_FragColor = vec4(c, 1.0); ${OUT} }`,
    });
    this.glass ||= this.mat({
      vertexShader: VERT, side: THREE.DoubleSide,
      fragmentShader: `${SKY} varying vec3 vW, vN; uniform float uFlip;
        void main() { ${CUT} vec3 I = normalize(vW - cameraPosition); vec3 N = normalize(vN); if (dot(I, N) > 0.0) N = -N;
          float f = 0.04 + 0.7 * pow(1.0 - max(dot(-I, N), 0.0), 3.0); vec3 R = reflect(I, N); R.y = abs(R.y);
          gl_FragColor = vec4(mix(vec3(0.004, 0.005, 0.007), sky(R, 2.5), f), 1.0); ${OUT} }`,
    });
    this.metal ||= this.mat({
      vertexShader: VERT, side: THREE.DoubleSide,
      fragmentShader: `${SKY} varying vec3 vW, vN; uniform float uFlip;
        void main() { ${CUT} vec3 I = normalize(vW - cameraPosition); vec3 N = normalize(vN); if (dot(I, N) > 0.0) N = -N;
          vec3 R = reflect(I, N); R.y = abs(R.y); vec3 S = sky(R, 4.0); float l = dot(S, vec3(0.2126, 0.7152, 0.0722));
          float key = max(dot(N, normalize(vec3(-0.45, 0.75, 0.6))), 0.0);
          float side = 1.0 - abs(N.z);
          vec3 c = mix(vec3(l), S, 0.6) * mix(0.34, 1.0, side) + vec3(0.62, 0.65, 0.7) * (0.05 + 0.5 * key * key * side);
          gl_FragColor = vec4(c, 1.0); ${OUT} }`,
    });
    // Kasa: ortası boş metal halka, içinde koyu gövde
    const ring = roundRect(W2, H2, r1 + rim); ring.holes.push(new THREE.Path(roundRect(W1, H1, r1).getPoints(12)));
    const frame = new THREE.ExtrudeGeometry(ring, { depth: deep, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 12 });
    add(frame.translate(0, 0, -deep), this.metal);
    add(new THREE.ExtrudeGeometry(roundRect(W1 + 0.01, H1 + 0.01, r1), { depth: deep - 0.02, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -deep + 0.002), this.glass);
    if (bar) {
      // Çubukla sayfa tek ekran gibi görünsün: köşeler yalnızca dışta yuvarlak
      const s = new THREE.Shape(); const x = w / 2; const y = top / 2;
      s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
      add(uvFit(new THREE.ShapeGeometry(s, 8), w, top), face({ ...u, uTex: { value: bar } }), 0, h / 2, 0);
      const p = new THREE.Shape(); const b = h / 2;
      p.moveTo(-x, b); p.lineTo(-x, -b + r); p.absarc(-x + r, -b + r, r, Math.PI, Math.PI * 1.5); p.lineTo(x - r, -b); p.absarc(x - r, -b + r, r, -Math.PI / 2, 0); p.lineTo(x, b);
      add(uvFit(new THREE.ShapeGeometry(p, 8), w, h), face(u), 0, -top / 2, 0);
    } else add(uvFit(new THREE.ShapeGeometry(roundRect(w, h, r), 14), w, h), face(u));
    if (phone) {
      add(new THREE.ShapeGeometry(roundRect(0.42, 0.115, 0.0574), 12), this.glass, 0, h / 2 - 0.125, 0.006);
      [[1, 0.62, 0.42], [-1, 1.02, 0.14], [-1, 0.68, 0.26], [-1, 0.34, 0.26]].forEach(([side, y, len]) => {
        const k = new THREE.ExtrudeGeometry(roundRect(0.05, len, 0.02), { depth: deep * 0.4, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 });
        add(k, this.metal, side * (W2 / 2 + 0.008), y, -deep * 0.7);
      });
    }
    g.userData = { u, h: H2, w: W2, was: 0 };
    this.root.add(g); return g;
  }

  buildScreens() {
    // draws: iç sayfada sırayla öne gelen ekranların çizimleri (preview.js → DRAW); telefon hep sondadır
    this.draws = [...(this.need?.draws || ['site', 'booking', 'panel']), 'phone'];
    this.canvases = makeCanvases(this.draws, this.draws.length > 4 ? 0.75 : 1);
    this.siteTex = this.canvases.map((c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
    const bar = (w, label) => { const c = document.createElement('canvas'); c.width = 1600; c.height = Math.round((1600 * BAR) / w); paintBar(c, label); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.junk.push(t); return t; };
    // Her ekranın kendi çubuğu vardır: gerçek sitede o sitenin adresi, örnekte yazılan ad durur
    this.bars = this.draws.slice(0, -1).map(() => bar(4.8, ''));
    this.plates = this.draws.slice(0, -1).map((_, i) => this.screen(4.8, 3, { tex: this.siteTex[i], bar: this.bars[i] }));
    this.phone = this.screen(1.5, 3.25, { r: 0.2, tex: this.siteTex.at(-1), deep: 0.15, bezel: 0.045, rim: 0.032, phone: true });
    this.works = (this.need && !this.need.works ? [] : WORK_SHOTS).map((_, i) => this.screen(4.95, 2.75, { bar: bar(4.95, this.hosts[i] || '') }));
    this.cinema = this.screen(9.6, 5.4, { r: 0.06, deep: 0.16, bezel: 0.1, rim: 0.05 });
    this.cinema.userData.u.uGloss.value = 0.25;
    // Dikey filmlerin ekranı (anasayfa ve reklam filmleri sayfası): yatay perde batar, bu yükselir
    if (!this.need || this.need.tall) { this.tower = this.screen(5.625, 10, { r: 0.3, deep: 0.16, bezel: 0.09, rim: 0.05 }); this.tower.userData.u.uGloss.value = 0.2; }
    this.up = !!(this.opening?.up && this.tower); this.vert = Number(this.up); this.still = this.up ? this.opening.poster : '/ai-ads/sector/reel-wide-poster.webp';
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' });
    v.onended = () => { if (this.own) { this.film(null); this.onFilmEnd?.(); } };
    this.video = v; this.videoTex = new THREE.VideoTexture(v); this.reel = this.up ? this.opening.src : '/ai-ads/sector/reel-wide.mp4';
  }

  buildNumbers() {
    const pearl = this.mat({
      vertexShader: VERT, side: THREE.DoubleSide,
      fragmentShader: `${SKY} varying vec3 vW, vN; uniform float uFlip, uNight; uniform vec3 uSun;
        void main() { ${CUT} vec3 I = normalize(vW - cameraPosition); vec3 N = normalize(vN); if (dot(I, N) > 0.0) N = -N;
          vec3 R = reflect(I, N); R.y = abs(R.y); float f = 0.06 + 0.94 * pow(1.0 - max(dot(-I, N), 0.0), 4.0);
          vec3 amb = sky(normalize(vec3(N.x, abs(N.y) * 0.8 + 0.25, -abs(N.z) * 0.6 - 0.2)), 7.0);
          float key = max(dot(N, normalize(vec3(uSun.x - 0.5, 0.75, 0.75))), 0.0);
          float foot = smoothstep(-0.2, 1.3, abs(vW.y));
          vec3 c = (amb * 1.2 + mix(vec3(1.0, 0.93, 0.88), vec3(0.8, 0.9, 1.0), uNight) * key * 0.95) * mix(0.5, 1.0, foot);
          c = mix(c, sky(R, 1.0) * 1.25, f * 0.85 + 0.12);
          gl_FragColor = vec4(c, 1.0); ${OUT} }`,
    });
    const path = (c, x0) => {
      const p = new THREE.ShapePath();
      glyphs[c].d.forEach(([o, ...a]) => {
        const q = a.map((v, i) => (i % 2 ? v : v + x0));
        if (o === 'M') p.moveTo(...q); else if (o === 'L') p.lineTo(...q); else if (o === 'Q') p.quadraticCurveTo(...q); else if (o === 'C') p.bezierCurveTo(...q);
      });
      return p.toShapes(false);
    };
    const tick = new THREE.Shape([[0, 0.3], [0.13, 0.43], [0.33, 0.23], [0.76, 0.68], [0.89, 0.55], [0.34, -0.03]].map(([x, y]) => new THREE.Vector2(x, y)));
    // Yazı: harfler yan yana · 'mark': logo · '✓' · null: o sırada denizde yazı yok
    const word = (s) => { if (s === '✓') return [tick]; if (s === 'mark') return path('mark', 0); let x = 0; return [...s].flatMap((c) => { const p = path(c, x); x += glyphs[c].w + (s === '₺0' ? 0.01 : s.length === 2 ? -0.01 : 0); return p; }); };
    const words = this.need ? this.need.words || [] : ['48', this.copy.zero, '✓'];
    this.numbers = words.map((s) => {
      if (!s) return null;
      const mark = s === 'mark'; const long = !mark && s.length > 3;
      const g = new THREE.ExtrudeGeometry(word(s), { depth: mark ? 0.13 : 0.2, bevelEnabled: true, bevelSize: mark ? 0.005 : 0.012, bevelThickness: mark ? 0.008 : 0.014, bevelSegments: mark ? 2 : 4, curveSegments: this.small ? 10 : 18 });
      g.computeBoundingBox(); const b = g.boundingBox; const y = b.min.y > -0.04 ? b.min.y : 0; g.translate(-(b.min.x + b.max.x) / 2, -y, -0.1);
      const k = mark ? 3.1 : Math.min(3.3 / (b.max.y - y), 5.3 / (b.max.x - b.min.x)); g.scale(k, k, k);
      const m = new THREE.Mesh(g, pearl); m.userData = { was: 0, ry: mark ? -0.14 : long ? -0.3 : -0.42 }; this.root.add(m); return m;
    });
  }

  // Yalnızca iç sayfalarda, istenirse kurulur:
  //   fleet: seçilen her sayfa için sudan çıkan bir ekran (en çok 20) · trio: aynı reklam üç formatta · portrait: fotoğraf
  buildExtras() {
    const { fleet, trio, portrait } = this.need || {}; const tex = (c) => { const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; this.junk.push(x); return x; };
    this.fleet = []; this.trio = [];
    if (fleet) {
      this.kinds = ['site', 'grid', 'split', 'mosaic', 'reach', 'booking'];
      this.sheets = makeCanvases([...this.kinds, 'site'], 0.5); this.sheetTex = this.sheets.map(tex);
      const proto = this.sheetTex.map((x) => this.screen(3.2, 2, { tex: x, deep: 0.08, bezel: 0.045, rim: 0.03 }));
      const first = proto.pop(); this.fleet = [first];
      for (let k = 1; k < 20; k += 1) {
        const p = proto[k % proto.length]; let o = p;
        if (k > proto.length - 1) { const d = p.userData; p.userData = {}; o = p.clone(); p.userData = d; o.userData = { h: d.h, w: d.w, was: 0 }; this.root.add(o); }
        this.fleet.push(o);
      }
      proto[0].visible = false; this.spare = proto[0];
      // Üçgen dizilim: 1, 2, 3, 4, 5, 5
      this.spots = [1, 2, 3, 4, 5, 5].flatMap((n, r) => Array.from({ length: n }, (_, c) => [r, c - (n - 1) / 2]));
    }
    if (trio) {
      this.trio = [[4.9, 2.756, -1.75, -0.5], [2.15, 2.15, 2.15, 0.35], [1.5, 2.667, 4.35, 0.9]].map(([w, h, x, z]) => { const o = this.screen(w, h, { r: 0.07 }); o.userData.u.uGloss.value = 0.4; Object.assign(o.userData, { x, z }); return o; });
      this.shots = {};
    }
    if (portrait) {
      this.portrait = this.screen(2.9, 4.005, { r: 0.09, deep: 0.12, bezel: 0.06 });
      this.portrait.userData.u.uGloss.value = 0.3; this.buildSparks(this.small ? 44 : 80);
    }
  }

  // Fotoğraftaki kıvılcımlar çerçeveden taşar. Yarıdan çoğu portrenin arkasında, kalanı iki yanında
  // yükselip söner; yüzün önünden kıvılcım geçmez.
  buildSparks(n) {
    const g = new THREE.BufferGeometry(); const r = Math.random;
    const list = (f) => new Float32Array(Array.from({ length: n }, f).flat());
    g.setAttribute('position', new THREE.BufferAttribute(list(() => (r() < 0.55 ? [(r() - 0.5) * 5, r() * 2.8, -0.35 - r() * 1.3] : [r() < 0.6 ? -1.95 - r() * 0.9 : 2.1 + r() * 0.9, r() * 2.4, r() * 1.3])), 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(list(() => [r(), 0.1 + r() * 0.16, r(), r()]), 4)); // evre, hız, eğim, boy
    this.glow = { uAmt: { value: 0 }, uPx: { value: 1 } };
    this.sparks = new THREE.Points(g, this.mat({
      transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: this.glow, // çekirdek örter, çevresindeki ışıma eklenir
      vertexShader: /* glsl */`
        attribute vec4 aSeed; uniform float uTime, uPx, uFlip; varying vec3 vW; varying float vA; varying vec2 vDir;
        void main() {
          float t = fract(uTime * aSeed.y + aSeed.x); float w = t * 8.0 + aSeed.x * 40.0; float lean = (aSeed.z - 0.35) * 1.1;
          vec4 p = modelMatrix * vec4(position + vec3(lean * t + sin(w) * 0.1, t * 3.4, cos(w * 0.8) * 0.12), 1.0);
          vec4 v = viewMatrix * p; vW = p.xyz; vDir = normalize(vec2(lean + cos(w) * 0.8, 3.4)); gl_Position = projectionMatrix * v;
          vA = smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(0.5, 1.0, t)) * (0.7 + 0.3 * sin(uTime * (5.0 + aSeed.w * 9.0) + aSeed.x * 60.0));
          gl_PointSize = (0.13 + 0.24 * aSeed.w * aSeed.w) * uPx * mix(1.0, 0.6, uFlip) / -v.z;
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vW; varying float vA; varying vec2 vDir; uniform float uAmt, uFlip;
        void main() {
          if (uFlip > 0.5 ? vW.y > 0.0 : vW.y < 0.0) discard;
          vec2 q = gl_PointCoord - 0.5; if (uFlip < 0.5) q.y = -q.y;
          float a = dot(q, vDir); float b = dot(q, vec2(vDir.y, -vDir.x));
          float d = length(vec2(b, max(abs(a) - 0.24, 0.0))); // fotoğraftakiler gibi kısa, kalın çizgi
          float core = smoothstep(0.075, 0.02, d); float halo = exp(-d * d * 90.0) * 0.2 * (1.0 - smoothstep(0.38, 0.5, length(q)));
          float k = vA * uAmt;
          gl_FragColor = vec4((vec3(1.0, 0.36, 0.07) * core + vec3(1.0, 0.16, 0.02) * halo) * k, core * k); ${OUT}
        }`,
    }));
    this.sparks.frustumCulled = false; this.root.add(this.sparks);
  }

  // Filonun önündeki ekran: ek hizmet seçilince o hizmetin ekranı gelir
  async front(kind) {
    if (!this.fleet.length || kind === this.frontKind) return;
    const swap = this.frontKind; this.frontKind = kind;
    await paint([this.sheets.at(-1)], 'otel', '', this.copy, [kind]);
    if (!this.alive || this.frontKind !== kind) return;
    this.sheetTex.at(-1).needsUpdate = true; if (swap) this.drop(0, 1.6, 1.6, 0.3);
  }

  // Perdede sessiz dönen filmi değiştirir
  async cast(src, poster, up = false) {
    if (this.reel === src) return; this.reel = src; this.own = null; this.dim = 0; this.up = up && !!this.tower;
    const t = await this.get(poster); if (!this.alive || this.reel !== src) return;
    this.poster = t; if (this.own) return; // kapak gelirken sesli film başladıysa ona dokunulmaz
    const v = this.video; v.pause(); v.src = src; v.loop = true; v.muted = true; this.playing = false; this.drop(0, 0.6, 2, 0.25);
  }

  load() {
    const L = new THREE.TextureLoader(); const s = this.small ? '-s' : '';
    const pull = async (src) => {
      if (await canFlip()) {
        try {
          const res = await fetch(src); if (!res.ok) throw new Error(String(res.status));
          const bmp = await createImageBitmap(await res.blob(), BITMAP);
          const t = new THREE.Texture(bmp); t.flipY = false; t.needsUpdate = true; t.userData.bmp = bmp; return t;
        } catch { /* eski yol */ }
      }
      return L.loadAsync(src);
    };
    const free = (t) => { t.userData.bmp?.close(); t.userData.bmp = null; };
    // Ekran kartına hemen yüklenir; çözülmüş kopya (büyük gökyüzünde ~14 MB) bellekte tutulmaz
    const send = (t) => { this.renderer.initTexture(t); if (t.userData.bmp) { this.freed = true; free(t); } this.junk.push(t); };
    const get = this.get = async (src, sky) => {
      try {
        const t = await pull(src); if (!this.alive || this.lost) { free(t); t.dispose(); return this.blank; }
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
        if (sky) { t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.MirroredRepeatWrapping; }
        send(t); return t;
      } catch { return this.blank; }
    };
    this.skies = Array(6).fill(null);
    (async () => {
      const wave = pull('/deniz/su.jpg').then((t) => { if (!this.alive || this.lost) { free(t); t.dispose(); return; } t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; send(t); this.seaU.uWave.value = t; }).catch(() => {});
      const need = this.need; const [one, ...more] = need?.skies || [0, 1, 2, 3, 4, 5];
      const first = get(`/deniz/gok/${one}${s}.webp`, true).then((t) => { this.skies[one] = t; });
      const work = async (i) => { this.works[i].userData.u.uTex.value = await get(WORK_SHOTS[i]); };
      const film = async () => { const src = this.reel; const t = await get(this.still); if (this.reel === src) this.poster = t; };
      const front = Math.round(this.now.w);
      // Bir dosya beklenmedik biçimde açılamazsa sahne yine de eldekilerle görünür (yoksa sayfa ilk görselde kalırdı)
      await Promise.all([wave, first, (!need || need.sector) && this.setSite(need?.sector || 'otel', this.name || ''), need?.works && work(front), need?.film && film()]).catch((err) => console.warn('Sahne dosyası açılamadı:', err));
      if (!this.alive) return;
      this.shown = true; this.onReady?.(); this.warm();
      for (const i of more) if (this.alive) this.skies[i] = await get(`/deniz/gok/${i}${s}.webp`, true);
      for (let i = 0; i < 6 && this.alive; i += 1) if (!need || (need.works && i !== front)) await work(i);
      if (this.alive && !need) await film();
      if (this.fleet.length && this.alive) { await this.front(this.frontKind || 'site'); await paint(this.sheets.slice(0, -1), 'otel', '', this.copy, this.kinds); if (this.alive) this.sheetTex.forEach((t) => { t.needsUpdate = true; }); }
      if (this.portrait && this.alive) this.portrait.userData.u.uTex.value = await get(need.portrait);
      if (need?.trio) for (const s of need.trio) for (const f of ['16x9', '1x1', '9x16']) if (this.alive) this.shots[`${s}-${f}`] = await get(`/ai-ads/wall/${s}-${f}.webp`);
    })().catch((err) => console.warn('Sahne dosyası açılamadı:', err));
  }

  // Ziyaretçinin yazdığı ad ve seçtiği sektörle ekranları yeniden çizer
  async setSite(sector, name) {
    this.name = name;
    const id = (this.paintId = (this.paintId || 0) + 1);
    const real = await paint(this.canvases, sector, name, this.copy, this.draws, true);
    if (!this.alive || id !== this.paintId) return;
    this.bars.forEach((b, i) => { paintBar(b.image, barLabel(this.draws[i], real[i], sector, name, this.copy)); b.needsUpdate = true; });
    this.siteTex.forEach((t) => { t.needsUpdate = true; });
    if (this.shown) this.drop(0, 0.5, 1.6, 0.22);
  }

  film(src) {
    const v = this.video; this.own = src || null; v.pause();
    v.src = src || this.reel; v.loop = !src; v.muted = !src; this.playing = false;
    if (src) { this.playing = true; v.play().catch(() => {}); }
  }

  drop(x, z, size, power) { if (!this.calm && this.drops.length < 6) this.drops.push([x / AREA + 0.5, z / AREA + 0.5, size / AREA, power]); }

  setTarget(t) { this.target = t; }

  // Sahne ekrandan çıkınca çizim ve film durur
  sleep(on) {
    if (on === !!this.away) return;
    this.away = on;
    if (this.playing) { if (on) this.video.pause(); else this.video.play().catch(() => {}); }
  }

  move(x, y) {
    const p = this.pointer; p.x = (x / this.w) * 2 - 1; p.y = 1 - (y / this.h) * 2; p.at = this.time;
    this.ray ||= new THREE.Raycaster(); this.ray.setFromCamera(p, this.camera);
    const { origin: o, direction: d } = this.ray.ray;
    if (d.y > -0.005) return;
    const k = -o.y / d.y; const hx = o.x + d.x * k; const hz = o.z + d.z * k;
    const l = Math.hypot(hx - (this.hx ?? hx), hz - (this.hz ?? hz)); this.hx = hx; this.hz = hz;
    if (Math.abs(hx) < AREA / 2 && Math.abs(hz) < AREA / 2 && l > 0.02) this.drop(hx, hz, 0.42, Math.min(0.13, 0.03 + l * 0.12));
  }

  tap(x, y) { this.hx = undefined; this.move(x, y); if (this.hx !== undefined) this.drop(this.hx, this.hz, 0.7, 0.55); }

  resize() {
    const w = window.innerWidth; const h = this.canvas.clientHeight || window.innerHeight;
    if (w === this.w && h === this.h && this.dpr === this.did) return;
    this.w = w; this.h = h; this.did = this.dpr;
    this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false);
    const k = this.small ? 0.5 : 0.6; this.mirror.setSize(Math.round(w * this.dpr * k), Math.round(h * this.dpr * k));
    this.seaU.uRes.value.set(Math.round(w * this.dpr), Math.round(h * this.dpr));
    this.camera.aspect = w / h;
  }

  // y: suyun üstündeki duruş; v: 0 batık, 1 yukarıda. Suya girip çıkarken halka bırakır.
  put(o, v, { x = 0, z = 0, ry = 0, lift = 0.32, h = o.userData.h || 3.3, light }) {
    const e = ease(clamp(v)); o.visible = e > 0.004; if (!o.visible) { o.userData.was = 0; return; }
    const bob = this.calm ? 0 : Math.sin(this.time * 0.7 + x + z) * 0.035;
    const mid = o.userData.h ? h / 2 : 0;
    o.position.set(x, mid - (1 - e) * (h + 0.7) + e * (lift + bob), z);
    o.rotation.y = ry; if (light !== undefined && o.userData.u) o.userData.u.uLight.value = light;
    if (e < 0.97 && Math.abs(e - o.userData.was) > 0.002) this.drop(x + (Math.random() - 0.5) * (o.userData.w || 3.4) * 0.9, z + (Math.random() - 0.5) * 0.4, 0.8, 0.12);
    o.userData.was = e;
  }

  apply(dt) {
    const n = this.now; const t = this.target;
    for (const k in n) n[k] = this.calm ? t[k] : damp(n[k], !this.shown && RISE.includes(k) ? 0 : t[k], k === 'sky' ? 3.2 : k === 'site' ? 2.6 : 4.6, dt);
    this.u.uTime.value = this.calm ? 0 : this.time;

    // Gökyüzü
    const i = Math.min(4, Math.max(0, Math.floor(n.sky))); const f = n.sky - i; const S = this.skies;
    const near = (j) => { for (let k = j; k >= 0; k -= 1) if (S[k]) return S[k]; return this.blank; };
    this.u.uSkyA.value = near(i); this.u.uSkyB.value = near(i + 1);
    const mix = (a) => a[i] + (a[i + 1] - a[i]) * f;
    this.u.uSkyK.value.set(ease(f), SUN[i], SUN[i + 1]); this.u.uSkyE.value.set(i === 3 ? 1.5 : 1, i === 2 ? 1.5 : 1);
    this.u.uNight.value = Math.max(0, 1 - Math.abs(n.sky - 3) * 1.25);
    const az = mix(SUN); const el = mix([0.04, 0.83, 0.14, 0.2, 0.12, 0.04]);
    this.u.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    this.cA ||= new THREE.Color(); this.cB ||= new THREE.Color();
    this.seaU.uDeep.value.lerpColors(this.cA.set(DEEP[i]), this.cB.set(DEEP[i + 1]), f);
    this.seaU.uHaze.value = mix(HAZE); this.seaU.uSwell.value = n.swell; this.seaU.uSunPow.value = mix([1, 0.5, 1, 0.8, 0.6, 1]);

    // Ekranlar
    const tilt = this.px * 0.12;
    this.plates.forEach((o, k) => {
      const d = k - n.pl; const back = Math.max(0, d); const show = n.site * clamp(1 + d * 1.25) * (k ? clamp(n.pl * 6 + 0) : 1) * clamp(3.4 - d);
      this.put(o, show, { x: back * 1.05, z: -back * 1.9, ry: -0.16 + tilt, lift: 0.34 + back * 0.62, light: 1 - 0.25 * clamp(back) });
    });
    this.put(this.phone, n.phone, { x: 2.2, z: 1.1, ry: -0.3 + tilt, lift: 0.3 });
    this.works.forEach((o, k) => {
      // Öndeki açık; sıradakiler ufka doğru dizilir, geçilen suya batar
      const d = k - n.w; const b = Math.max(0, d); const v = n.wr * (d < 0 ? clamp(1 + d * 1.5) : clamp(4.2 - d));
      this.put(o, v, { x: b * 2.3, z: -b * 3.8, ry: -0.16 + tilt, lift: 0.34 + b * 0.28, light: 1 - 0.25 * clamp(b) });
    });
    this.dim = damp(this.dim ?? 1, 1, 3, dt);
    this.vert = this.calm ? Number(this.up) : damp(this.vert, this.up ? 1 : 0, 4.2, dt);
    this.put(this.cinema, n.film * clamp(1 - this.vert * 1.9), { ry: tilt * 0.4, lift: 0.4, light: this.up ? 1 : this.dim });
    if (this.tower) this.put(this.tower, n.film * clamp(this.vert * 1.9 - 0.9), { ry: tilt * 0.4, lift: 0.4, light: this.up ? this.dim : 1 });
    // İç sayfalarda yazılar aradakilere uğramadan değişir: biri batar, öteki yükselir
    this.numbers.forEach((o, k) => o && this.put(o, this.need ? (o.userData.v = damp(o.userData.v || 0, this.shown && Math.round(t.n) === k + 1 ? 1 : 0, this.calm ? 99 : 3.4, dt)) : clamp(1.6 - Math.abs(n.n - k - 1) * 2.2), { ry: o.userData.ry + tilt * 2 + (this.calm ? 0 : Math.sin(this.time * 0.35) * 0.08), lift: 0.12 }));

    this.fleet.forEach((o, k) => {
      const [row, c] = this.spots[k];
      this.put(o, clamp(n.pg - k), { x: c * 3.75 + row * 0.55, z: 1.4 - row * 2.7, ry: -0.2 + tilt, lift: 0.26 + row * 0.34 });
    });
    if (this.trio.length) {
      // Kampanya değişirken üç ekran birlikte kararıp açılır
      const want = Math.round(n.sf); this.fade = damp(this.fade ?? 1, want === this.surf ? 1 : 0, this.calm ? 99 : 9, dt);
      if (want !== this.surf && (this.fade < 0.06 || this.surf === undefined) && this.shots[`${this.need.trio[want]}-9x16`]) { this.surf = want; ['16x9', '1x1', '9x16'].forEach((f, i) => { this.trio[i].userData.u.uTex.value = this.shots[`${this.need.trio[want]}-${f}`]; }); if (n.tri > 0.6) this.drop(0, 1, 2, 0.2); }
      this.trio.forEach((o, i) => this.put(o, n.tri * 1.5 - i * 0.25, { x: o.userData.x, z: o.userData.z, ry: -0.08 - i * 0.07 + tilt, lift: 0.36, light: this.fade * 1.3 }));
    }
    if (this.portrait) {
      this.put(this.portrait, n.po, { ry: -0.2 + tilt * 1.4, lift: 0.3 });
      this.sparks.visible = n.po > 0.05; this.glow.uAmt.value = ease(clamp(n.po * 1.4 - 0.4)); this.glow.uPx.value = (this.h * this.dpr) / (2 * TAN);
    }

    // Film yalnızca perde yukarıdayken oynar
    const v = this.video; const c = (this.up ? this.tower : this.cinema).userData.u; const idle = (this.up ? this.cinema : this.tower)?.userData.u;
    if (!this.need && n.wr > 0.5 && n.w > 2.5 && !v.src && !this.calm) { v.src = this.reel; v.preload = 'auto'; v.load(); }
    if (n.film > 0.15 && !this.playing && !this.calm) { if (!v.src) v.src = this.reel; this.playing = true; v.play().catch(() => {}); }
    if (n.film < 0.1 && this.playing) { v.pause(); this.playing = false; if (this.own) { this.film(null); this.onFilmEnd?.(); } }
    const live = this.playing && v.readyState >= 2 && (v.currentTime > 0.6 || !this.need);
    c.uTex.value = live ? this.videoTex : this.poster || this.blank; c.uVid.value = live ? 1 : 0;
    // Batan ekran öteki yöndeki filmi basık göstermesin
    if (idle?.uVid.value) { idle.uTex.value = this.blank; idle.uVid.value = 0; }

    // Kamera
    this.px = damp(this.px, this.calm ? 0 : this.pointer.x, 2.2, dt); this.py = damp(this.py, this.calm ? 0 : this.pointer.y, 2.2, dt);
    const cam = this.camera; const dist = Math.max(n.vw / cam.aspect, n.vh) / (2 * TAN);
    const ya = n.ya + this.px * 0.05; const hh = Math.max(0.35, n.h + this.py * -0.18 + (this.calm ? 0 : Math.sin(this.time * 0.5) * 0.03));
    cam.position.set(Math.sin(ya) * dist, hh, Math.cos(ya) * dist);
    cam.lookAt(0, n.ty, 0); cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[8] = -n.sx * 2; cam.projectionMatrix.elements[9] = -n.sy * 2;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    this.sky.position.copy(cam.position);

    // Kendiliğinden düşen damlalar: deniz hiç donuk kalmaz
    if (!this.calm && this.time - (this.drip || 0) > 1.5) { this.drip = this.time; this.drop((Math.random() - 0.5) * 9, 1 + Math.random() * 5, 0.5, 0.16); }
  }

  ripples() {
    const d = this.rippleMat.uniforms.uDrop.value;
    d.forEach((v, i) => { const q = this.drops[i]; if (q) v.set(...q); else v.w = 0; }); this.drops.length = 0;
    this.rippleMat.uniforms.uT.value = this.rA.texture;
    this.renderer.setRenderTarget(this.rB); this.renderer.render(this.flat, this.flatCam);
    [this.rA, this.rB] = [this.rB, this.rA]; this.seaU.uRip.value = this.rA.texture;
  }

  loop(ts) {
    if (!this.alive) return;
    this.raf = requestAnimationFrame(this.loop);
    if (document.hidden || this.away || this.lost) { this.last = ts; return; }
    const raw = (ts - this.last) / 1000; const dt = Math.min(0.05, raw); this.last = ts; this.time += dt;
    this.apply(dt);
    const r = this.renderer;
    // Halkalar sabit hızda yürür (120 Hz ekranda iki kat hızlanmasın)
    this.acc = Math.min(0.04, (this.acc || 0) + dt); while (!this.calm && this.acc >= 1 / 60) { this.ripples(); this.acc -= 1 / 60; }
    this.seaU.uRip.value ||= this.rA.texture;
    // Ayna
    this.sky.visible = false; this.sea.visible = false; this.root.scale.y = -1; this.u.uFlip.value = 1;
    r.setRenderTarget(this.mirror); r.setClearColor(0x000000, 0); r.clear(); r.render(this.scene, this.camera);
    // Asıl görüntü
    this.sky.visible = true; this.sea.visible = true; this.root.scale.y = 1; this.u.uFlip.value = 0;
    r.setRenderTarget(null); r.render(this.scene, this.camera);
    if (this.shown && this.time > 3) {
      this.slow = damp(this.slow, raw > 0.024 && raw < 0.2 ? 1 : 0, 0.8, dt);
      if (this.slow > 0.7 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.25); this.slow = 0; this.resize(); }
    }
  }

  dispose() {
    this.alive = false; cancelAnimationFrame(this.raf); this.canvas.removeEventListener('webglcontextlost', this.onLostGl);
    this.video.pause(); this.video.removeAttribute('src'); this.video.load();
    [...this.junk, ...this.siteTex, this.videoTex, this.blank, this.rA, this.rB, this.mirror, this.rippleMat].forEach((x) => x.dispose());
    this.scene.traverse((o) => o.geometry?.dispose()); this.quad.geometry.dispose(); this.renderer.dispose();
  }
}
