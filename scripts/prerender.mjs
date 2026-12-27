// Derleme sonrası çalışır (package.json → "build"): her açık sayfayı her dilde çizip
// dist/ altına hazır HTML olarak yazar ve üç dilli sitemap.xml üretir.
//
// Neden: site tek sayfalık bir React uygulaması. Bu adım olmadan her adres aynı boş
// kabuğu döndürür; JavaScript çalıştırmayan tarayıcılar (yapay zekâ botlarının çoğu)
// hiçbir içerik görmez ve tüm sayfalar aynı başlığı taşır.
//
// Dosya düzeni Cloudflare Pages'e göredir: "/en/projects" adresi dist/en/projects.html
// dosyasından, sonda eğik çizgi OLMADAN sunulur (canonical adreslerle aynı biçim).
//
// Bir sayfa çizilemezse derleme DURMAZ: o adres eskisi gibi boş kabukla açılır,
// betik sonunda hangi adreslerin atlandığını yazar.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { LOCALES, X_DEFAULT_LOCALE as X_DEFAULT, localizedPath as localized, absoluteUrl as absolute } from '../src/lib/locale.js';
import { GUIDE_IDS, GUIDE_SLUGS } from '../src/lib/slugs.js';
import { UPDATED } from '../src/data/guides.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

// Açık sayfalar (öneksiz yol). lastmod: içeriğin GERÇEKTEN değiştiği gün; sayfayı elden geçirince
// güncelleyin (her derlemede bugünü yazmak Google'ın bu alanı yok saymasına yol açar).
const STATIC_ROUTES = [
  { path: '/', lastmod: '2026-12-26' },
  { path: '/projects', lastmod: '2026-12-26' },
  { path: '/ai-video', lastmod: '2026-12-26' },
  { path: '/about', lastmod: '2026-12-26' },
  { path: '/contact', lastmod: '2026-12-26' },
  ...GUIDE_IDS.map((id) => ({ path: `/${GUIDE_SLUGS[id].tr}`, lastmod: UPDATED })),
  { path: '/gizlilik-politikasi' },
  { path: '/kvkk-metni' },
  { path: '/mesafeli-satis-sozlesmesi' },
  { path: '/iptal-ve-iade-kosullari' },
];

// "/en/projects" → dist/en/projects.html ; "/" → dist/index.html ; "/en" → dist/en.html
const fileFor = (urlPath) => path.join(dist, urlPath === '/' ? 'index.html' : `${urlPath.slice(1)}.html`);

// Kaynak kodun bir kısmı modül yüklenirken localStorage okur (tema, sepet gibi kalıcı durumlar).
// Derleme ortamında tarayıcı deposu yoktur; boş bir bellek içi depo veriyoruz.
const memoryStorage = () => {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => { data.set(k, String(v)); },
    removeItem: (k) => { data.delete(k); },
    clear: () => data.clear(),
    key: (i) => [...data.keys()][i] ?? null,
    get length() { return data.size; },
  };
};
for (const name of ['localStorage', 'sessionStorage']) {
  Object.defineProperty(globalThis, name, { value: memoryStorage(), configurable: true, writable: true });
}

// Şablondaki (index.html) varsayılan başlık ve meta etiketleri; sayfa kendi etiketini
// veriyorsa şablondaki aynı etiket kaldırılır (çift başlık / çift açıklama olmasın).
const stripDuplicates = (template, head) => {
  let out = template;
  if (/<title[\s>]/.test(head)) out = out.replace(/\s*<title>[\s\S]*?<\/title>/, '');
  const keys = [...head.matchAll(/<meta[^>]*?\b(name|property)="([^"]+)"/g)].map((m) => `${m[1]}="${m[2]}"`);
  for (const key of new Set(keys)) {
    const rx = new RegExp(`\\s*<meta(?![^>]*data-rh)[^>]*\\b${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^>]*>`, 'g');
    out = out.replace(rx, '');
  }
  if (/rel="canonical"/.test(head)) out = out.replace(/\s*<link(?![^>]*data-rh)[^>]*rel="canonical"[^>]*>/g, '');
  return out;
};

const buildPage = (template, { html, head, htmlAttributes }, urlPath, locale) => {
  let page = stripDuplicates(template, head);
  page = page.replace(/<html[^>]*>/, `<html ${htmlAttributes || `lang="${locale}"`}>`);
  page = page.replace('</head>', `${head}\n</head>`);
  // data-prerendered: bu HTML'in hangi adres için üretildiğini söyler (bkz. index.html'deki küçük betik)
  page = page.replace('<div id="root"></div>', `<div id="root" data-prerendered="${urlPath}">${html}</div>`);
  return page;
};

const sitemap = (routes) => {
  const urls = routes.flatMap((r) => LOCALES.map((l) => {
    const alternates = [
      ...LOCALES.map((a) => `<xhtml:link rel="alternate" hreflang="${a}" href="${absolute(r.path, a)}"/>`),
      `<xhtml:link rel="alternate" hreflang="x-default" href="${absolute(r.path, X_DEFAULT)}"/>`,
    ].join('');
    return `<url><loc>${absolute(r.path, l)}</loc>${r.lastmod ? `<lastmod>${r.lastmod}</lastmod>` : ''}${alternates}</url>`;
  }));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
};

const main = async () => {
  const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
  if (!template.includes('<div id="root"></div>')) throw new Error('dist/index.html içinde boş #root bulunamadı (önce "vite build" çalışmalı).');

  const routes = STATIC_ROUTES;

  // Kaynak dosyalar Vite'ın SSR yükleyicisiyle çalıştırılır (ayrı bir sunucu derlemesi gerekmez)
  const vite = await createServer({
    root,
    logLevel: 'error',
    server: { middlewareMode: true },
    appType: 'custom',
    // Tarayıcı için bağımlılık ön derlemesi burada gereksiz (yalnızca sunucu tarafında çiziyoruz). Açık kalınca temiz
    // kurulumda (yayın ortamı) arka planda başlıyor, iş bitip sunucu kapanınca yarıda kesiliyor ve derleme kaydına
    // korkutucu ama zararsız bir "The build was canceled" hatası düşüyordu.
    optimizeDeps: { noDiscovery: true, include: [] },
    // CommonJS olarak yayımlanan paketler Vite'tan geçsin ki adlandırılmış içe aktarımlar çalışsın
    // (react-router'ın Node koşulu ESM yapısını yalnızca "module-sync" ile verir.)
    // react-helmet-async: dosyası ESM yazımıyla ama paket öyle işaretli değil; eski Node sürümleri (18, 20.18 ve öncesi)
    // bunu kendi başına yükleyemiyor ve hazır sayfaların hiçbiri yazılmıyordu. Vite'tan geçince sürümden bağımsız çalışır.
    ssr: {
      noExternal: ['react-router', 'react-router-dom', 'react-helmet-async'],
      resolve: { conditions: ['module-sync', 'module', 'import'] },
    },
  });
  const failed = [];
  let written = 0;
  try {
    const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
    for (const route of routes) {
      for (const locale of LOCALES) {
        const urlPath = localized(route.path, locale);
        try {
          const result = await render(route.path, locale);
          if (!result.html || result.html.length < 500) throw new Error('boş çıktı');
          const file = fileFor(urlPath);
          await fs.mkdir(path.dirname(file), { recursive: true });
          await fs.writeFile(file, buildPage(template, result, urlPath, locale));
          written += 1;
        } catch (err) {
          failed.push(`${urlPath}: ${err.message.split('\n')[0]}`);
        }
      }
    }
  } finally {
    await vite.close();
  }

  // Boş uygulama kabuğu, aramaya kapalı:
  //  · uygulama.html → giriş, panel, ödeme gibi kişisel adresler (public/_redirects, 200)
  //  · 404.html      → bilinmeyen adresler. Cloudflare Pages bu dosyayı gerçek 404 koduyla sunar;
  //    içinde uygulama da olduğu için _redirects'te unutulan bir sayfa yine açılır.
  const shell = template
    .replace(/<title>[\s\S]*?<\/title>/, '<title>ErpolArt</title>')
    .replace(/\s*<meta[^>]*\b(?:property="og:|name="twitter:|name="description")[^>]*>/g, '')
    .replace('</title>', '</title>\n  <meta name="robots" content="noindex" />');
  await Promise.all(['uygulama.html', '404.html'].map((f) => fs.writeFile(path.join(dist, f), shell)));

  await fs.writeFile(path.join(dist, 'sitemap.xml'), sitemap(routes));

  console.log(`[prerender] ${written} sayfa yazıldı (${routes.length} adres × ${LOCALES.length} dil), sitemap.xml: ${routes.length * LOCALES.length} adres.`);
  if (failed.length) {
    console.warn(`[prerender] ${failed.length} sayfa ÇİZİLEMEDİ, bu adresler boş kabukla açılacak:\n  ${failed.join('\n  ')}`);
  }
};

main().catch((err) => {
  // Derlemeyi düşürme: site prerender olmadan da çalışır, yalnızca arama görünürlüğü zayıflar.
  console.error(`[prerender] BAŞARISIZ — site hazır HTML olmadan yayınlanacak: ${err.stack || err.message}`);
});
