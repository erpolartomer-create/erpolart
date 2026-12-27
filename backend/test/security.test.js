// ErpolArt backend güvenlik regresyon testleri.
// Çalıştır:  cd backend && npm test
// Gerçek Supabase/PayTR/Anthropic/Resend'e DOKUNMAZ — hepsi sahte modüllerle değiştirilir.

import { test, describe, before, after, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import express from 'express';
import { createFakeDb, fakeJwt } from './helpers/fakeSupabase.js';

// ── Ortam ──
process.env.SUPABASE_URL = 'https://proj.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key';
process.env.PAYTR_MERCHANT_ID = '123456';
process.env.PAYTR_MERCHANT_KEY = 'test-merchant-key';
process.env.PAYTR_MERCHANT_SALT = 'test-merchant-salt';
process.env.PAYTR_TEST_MODE = '1';
process.env.BACKEND_URL = 'https://api.example-backend.test';
process.env.ANTHROPIC_API_KEY = 'test-anthropic';
delete process.env.ADMIN_REQUIRE_MFA;

const { db, client } = createFakeDb();
const sentEmails = [];
const aiCalls = []; // Anthropic'e giden istekler (sahte SDK kaydeder)
const emits = []; // canlı bağlantıdan giden olaylar: [oda, ad, veri]

const here = (p) => new URL(p, import.meta.url).href;
mock.module(here('../src/config/supabase.js'), { namedExports: { supabase: client } });
mock.module(here('../src/utils/sendEmail.js'), {
  defaultExport: async (o) => {
    if (net.mail === 'down') throw new Error('resend down');
    if (net.mail === 'unset') return { mock: true }; // sunucuda anahtar yokken sendEmail böyle döner
    sentEmails.push(o);
    return { id: 'mock' };
  },
});
mock.module('@supabase/supabase-js', { namedExports: { createClient: () => client } });
mock.module('@anthropic-ai/sdk', {
  defaultExport: class { constructor() { this.messages = { create: async (params) => { aiCalls.push(params); return { content: [{ text: 'ok' }] }; } }; } },
});
mock.module('@vitalets/google-translate-api', { namedExports: { translate: async (t) => ({ text: t }) } });

// Dış HTTP (döviz kuru, PayTR taksit oranları) sahte.
// net.* testler tarafından değiştirilerek arıza senaryoları benzetilir.
const realFetch = globalThis.fetch;
const net = {
  fxPrimary: 'ok',    // 'ok' | 'norates' (200 ama kur yok) | 'tiny' (saçma düşük kur) | 'down'
  fxSecondary: 'ok',
  mail: 'ok',         // 'ok' | 'down' | 'unset'
  io: 'ok',           // 'ok' | 'down'
  // PayTR'nin gerçek yanıt biçimi: anahtarlar "taksit_N"
  paytrRates: { status: 'success', max_inst_non_bus: '12', oranlar: { world: { taksit_2: 4, taksit_3: 6, taksit_6: 10 }, axess: { taksit_2: 5 } } },
};
const fxResponse = (mode, rate) => {
  if (mode === 'down') throw new Error('network down');
  if (mode === 'norates') return new Response(JSON.stringify({ result: 'error', 'error-type': 'quota-reached' }));
  if (mode === 'tiny') return new Response(JSON.stringify({ rates: { TRY: 1 } }));
  return new Response(JSON.stringify({ result: 'success', rates: { TRY: rate } }));
};

let base, server, resetFx, resetOwnerMail;
before(async () => {
  globalThis.fetch = async (url, opts) => {
    const u = String(url);
    if (net.fxDelay && (u.includes('open.er-api.com') || u.includes('frankfurter'))) await new Promise((r) => setTimeout(r, net.fxDelay));
    if (u.includes('open.er-api.com')) return fxResponse(net.fxPrimary, 40);
    if (u.includes('frankfurter')) return fxResponse(net.fxSecondary, 41);
    if (u.includes('paytr.com/odeme/taksit-oranlari')) return new Response(JSON.stringify(net.paytrRates));
    return realFetch(url, opts);
  };
  ({ __resetFxCache: resetFx } = await import('../src/utils/fxRates.js'));
  ({ __resetOwnerMail: resetOwnerMail } = await import('../src/utils/notifyOwner.js'));
  const { default: dbRoutes } = await import('../src/routes/dbRoutes.js');
  const { default: paymentRoutes } = await import('../src/routes/paymentRoutes.js');
  const { default: messageRoutes } = await import('../src/routes/messageRoutes.js');
  const { default: aiRoutes } = await import('../src/routes/aiRoutes.js');
  const { default: templateRoutes } = await import('../src/routes/templateRoutes.js');
  const { default: authRoutes } = await import('../src/routes/authRoutes.js');

  const app = express();
  app.set('trust proxy', 1); // server.js ile aynı (req.ip = gerçek istemci IP'si)
  app.use(express.json({ limit: '200kb' }));
  app.use(express.urlencoded({ extended: false }));
  app.set('io', { to: (room) => ({ emit: (name, data) => { if (net.io === 'down') throw new Error('io down'); emits.push([room, name, data]); } }) });
  app.set('mutedSessions', new Set());
  app.use('/api/auth', authRoutes);
  app.use('/api/templates', templateRoutes);
  app.use('/api/messages', messageRoutes);
  app.use('/api', paymentRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/db', dbRoutes);
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server?.close(); globalThis.fetch = realFetch; });

// ── Kimlikler ──
const U = {
  A:     { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', email: 'a@x.com', user_metadata: {}, app_metadata: {} },
  B:     { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', email: 'b@x.com', user_metadata: {}, app_metadata: {} },
  FAKEADMIN: { id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', email: 'evil@x.com', user_metadata: { role: 'admin' }, app_metadata: {} },
  ADMIN: { id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', email: 'hello@erpolart.com', user_metadata: {}, app_metadata: {} },
};
const TOK = {
  A: fakeJwt({ sub: U.A.id, aal: 'aal1' }),
  B: fakeJwt({ sub: U.B.id, aal: 'aal1' }),
  FAKEADMIN: fakeJwt({ sub: U.FAKEADMIN.id, aal: 'aal1' }),
  ADMIN: fakeJwt({ sub: U.ADMIN.id, aal: 'aal1' }),
  ADMIN_MFA: fakeJwt({ sub: U.ADMIN.id, aal: 'aal2' }),
};

const ORDER_A = '11111111-1111-4111-8111-111111111111';
const ORDER_GUEST = '22222222-2222-4222-8222-222222222222';
const ORDER_PAID = '33333333-3333-4333-8333-333333333333';
const PROPOSAL = '44444444-4444-4444-8444-444444444444';
const LOGO_OK = 'https://proj.supabase.co/storage/v1/object/public/logos/orders/x/logo_1.png';

beforeEach(() => {
  db.reset();
  sentEmails.length = 0;
  aiCalls.length = 0;
  emits.length = 0;
  net.fxDelay = 0;
  net.mail = 'ok';
  net.io = 'ok';
  net.fxPrimary = 'ok';
  net.fxSecondary = 'ok';
  resetFx?.();
  resetOwnerMail?.();
  db.users = {
    [TOK.A]: U.A, [TOK.B]: U.B, [TOK.FAKEADMIN]: U.FAKEADMIN, [TOK.ADMIN]: U.ADMIN, [TOK.ADMIN_MFA]: U.ADMIN,
  };
  db.tables = {
    orders: [
      { id: ORDER_A, user_id: U.A.id, lang: 'en', email: 'a@x.com', full_name: 'A', status: 'pending', amount: 1000, monthly_fee: 0, edit_count: 0, admin_notes: 'gizli not', project_code: 'erpolart' },
      { id: ORDER_GUEST, user_id: null, email: 'guest@x.com', full_name: 'Guest', customer_phone: '0555', address: 'Adres', status: 'pending', amount: 500, monthly_fee: 0, edit_count: 0, admin_notes: 'gizli', project_code: 'erpolart' },
      { id: ORDER_PAID, user_id: U.A.id, email: 'a@x.com', status: 'paid', amount: 10, monthly_fee: 0, edit_count: 0, project_code: 'erpolart' },
    ],
    templates: [{ id: 't1', name: 'T1', price: 1200, project_code: 'erpolart', tier: 1, extra_services: [] }],
    proposals: [{ id: PROPOSAL, amount: 3000, project_name: 'P' }],
    chat_messages: [{ id: 'm1', session_id: `user_${U.B.id}`, role: 'user', content: 'B mesajı' }],
    leads: [{ id: 'l1', email: 'lead@x.com' }],
  };
});

const call = async (path, { method = 'POST', token, body, raw, headers = {} } = {}) => {
  const h = { ...headers };
  if (token) h.Authorization = `Bearer ${token}`;
  if (body !== undefined && !raw) h['Content-Type'] = 'application/json';
  const r = await fetch(base + path, { method, headers: h, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined), redirect: 'manual' });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: r.status, json, headers: r.headers };
};
const q = (table, payload, token) => call(`/api/db/${table}/query`, { body: payload, token });
const idf = (v) => [{ type: 'eq', column: 'id', value: v }];

// ════════════════════════ DB PROXY ════════════════════════
describe('DB proxy — sipariş (orders)', () => {
  test('K1: dizi gövdeyle sipariş eklenemez (anonim)', async () => {
    const r = await q('orders', { method: 'POST', body: [{ amount: 1, status: 'paid', email: 'x@x.com' }] });
    assert.equal(r.status, 400);
    assert.equal(db.lastOf('orders', 'insert'), undefined);
  });
  test('K2: oturumlu kullanıcı proxy ile sipariş ekleyemez (status:paid dahil)', async () => {
    const r = await q('orders', { method: 'POST', body: { status: 'paid', amount: 1 } }, TOK.A);
    assert.equal(r.status, 403);
    assert.equal(db.lastOf('orders', 'insert'), undefined);
  });
  test('anonim sipariş listeleyemez', async () => {
    const r = await q('orders', { method: 'GET', select: '*', filters: [] });
    assert.equal(r.status, 403);
  });
  test('listelemede user_id filtresi sunucuda zorlanır (or filtresi genişletemez)', async () => {
    const r = await q('orders', { method: 'GET', select: '*', filters: [{ type: 'or', value: `email.eq.b@x.com,user_id.eq.${U.B.id}` }] }, TOK.A);
    assert.equal(r.status, 200);
    const last = db.lastOf('orders', 'select');
    assert.deepEqual(last.filters.find(([c]) => c === 'user_id'), ['user_id', U.A.id]);
  });
  test('başkasının sahipli siparişi ID ile okunamaz', async () => {
    assert.equal((await q('orders', { method: 'GET', select: '*', filters: idf(ORDER_A) }, TOK.B)).status, 403);
    assert.equal((await q('orders', { method: 'GET', select: '*', filters: idf(ORDER_A) })).status, 403);
  });
  test('misafir siparişi ID ile açılır ama PII ve admin notu dönmez', async () => {
    const r = await q('orders', { method: 'GET', select: '*', filters: idf(ORDER_GUEST), single: true });
    assert.equal(r.status, 200);
    for (const k of ['email', 'full_name', 'customer_phone', 'address', 'admin_notes', 'user_id']) assert.ok(!(k in r.json.data), `${k} sızdı`);
    assert.equal(r.json.data.status, 'pending');
  });
  test('sahip kendi siparişini görür ama admin_notes görmez', async () => {
    const r = await q('orders', { method: 'GET', select: '*', filters: idf(ORDER_A), single: true }, TOK.A);
    assert.equal(r.status, 200);
    assert.equal(r.json.data.email, 'a@x.com');
    assert.ok(!('admin_notes' in r.json.data));
  });
  test('PATCH: başkası ve anonim sahipli siparişi düzenleyemez', async () => {
    assert.equal((await q('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { brand_name: 'x' } }, TOK.B)).status, 403);
    assert.equal((await q('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { brand_name: 'x' } })).status, 403);
  });
  test('PATCH: status/amount/email/user_id/edit_count istemciden yazılamaz, sayaç sunucuda artar', async () => {
    const r = await q('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { brand_name: 'Marka', status: 'paid', amount: 1, email: 'e@x', user_id: U.B.id, edit_count: -99, paid_at: 'now' } }, TOK.A);
    assert.equal(r.status, 200);
    const upd = db.lastOf('orders', 'update').body;
    assert.deepEqual(Object.keys(upd).sort(), ['brand_name', 'edit_count']);
    assert.equal(upd.edit_count, 1);
    assert.equal(db.tables.orders[0].status, 'pending');
  });
  test('PATCH: revizyon limiti sunucuda uygulanır', async () => {
    db.tables.orders[0].edit_count = 5;
    const r = await q('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { brand_name: 'x' } }, TOK.A);
    assert.equal(r.status, 403);
  });
  test('PATCH: dış logo_url reddedilir, kendi Storage adresimiz kabul edilir', async () => {
    assert.equal((await q('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { logo_url: 'https://evil.example/p.png' } }, TOK.A)).status, 400);
    assert.equal((await q('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { logo_url: 'javascript:alert(1)' } }, TOK.A)).status, 400);
    assert.equal((await q('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { logo_url: LOGO_OK } }, TOK.A)).status, 200);
  });
  test('PATCH: id dışı filtre veya UUID olmayan id reddedilir', async () => {
    assert.equal((await q('orders', { method: 'PATCH', filters: [{ type: 'eq', column: 'email', value: 'a@x.com' }], body: { brand_name: 'x' } }, TOK.A)).status, 403);
    assert.equal((await q('orders', { method: 'PATCH', filters: idf('not-a-uuid'), body: { brand_name: 'x' } }, TOK.A)).status, 403);
    assert.equal((await q('orders', { method: 'PATCH', filters: [...idf(ORDER_A), { type: 'eq', column: 'user_id', value: U.A.id }], body: { brand_name: 'x' } }, TOK.A)).status, 403);
  });
  test('DELETE admin dışında kapalı', async () => {
    assert.equal((await q('orders', { method: 'DELETE', filters: idf(ORDER_A) }, TOK.A)).status, 403);
    assert.equal(db.tables.orders.length, 3);
  });
});

describe('DB proxy — select / filtre enjeksiyonu', () => {
  test('K4: ilişki gömme ile başka tablo okunamaz', async () => {
    for (const select of ['id,orders(*)', 'id,orders(count)', '*,leads(*)', '*, orders!inner(email)', 'id,x:orders(*)']) {
      const r = await q('templates', { method: 'GET', select, filters: [] });
      assert.equal(r.status, 403, select);
    }
    const r2 = await q('orders', { method: 'GET', select: '*, leads(*)', filters: idf(ORDER_GUEST) });
    assert.equal(r2.status, 403);
  });
  test('frontendin kullandığı select biçimleri geçer', async () => {
    assert.equal((await q('templates', { method: 'GET', select: '*', filters: [] })).status, 200);
    assert.equal((await q('orders', { method: 'GET', select: '*, templates:template_id(name, preview_image)', filters: [] }, TOK.A)).status, 200);
    assert.equal((await q('templates', { method: 'GET', select: '*', selectOpts: { count: 'exact' }, filters: [] })).status, 200);
  });
  test('selectOpts yalnızca count/head', async () => {
    assert.equal((await q('templates', { method: 'GET', select: '*', selectOpts: { foo: 1 }, filters: [] })).status, 403);
  });
  test('kolon / tablo / or enjeksiyonu reddedilir', async () => {
    assert.equal((await q('templates', { method: 'GET', filters: [{ type: 'eq', column: 'id;drop', value: 1 }] })).status, 400);
    assert.equal((await q('templates', { method: 'GET', filters: [{ type: 'eq', column: 'id', value: { $ne: 1 } }] })).status, 400);
    assert.equal((await q('templates', { method: 'GET', filters: [{ type: 'or', value: 'id.in.(1,2)' }] })).status, 400);
    assert.equal((await q('templates', { method: 'GET', filters: [{ type: 'like', column: 'id', value: '%' }] })).status, 400);
    assert.equal((await call('/api/db/orders;drop/query', { body: { method: 'GET' } })).status, 400);
    assert.equal((await q('templates', { method: 'PUT' })).status, 400);
  });
  test('bilinmeyen tablolar yalnızca admin', async () => {
    assert.equal((await q('dm1_appointments', { method: 'GET', select: '*', filters: [] })).status, 403);
    assert.equal((await q('dm1_appointments', { method: 'GET', select: '*', filters: [] }, TOK.A)).status, 403);
  });
});

describe('DB proxy — diğer tablolar', () => {
  test('templates: anonim/kullanıcı yazamaz', async () => {
    for (const m of ['POST', 'PATCH', 'DELETE']) {
      assert.equal((await q('templates', { method: m, filters: idf('t1'), body: { price: 1 } }, TOK.A)).status, m === 'POST' || m === 'PATCH' ? 403 : 403, m);
    }
    assert.equal(db.tables.templates[0].price, 1200);
  });
  test('leads: okunamaz; yazımda alanlar beyaz listelenir, project_code sabitlenir', async () => {
    assert.equal((await q('leads', { method: 'GET', select: '*', filters: [] })).status, 403);
    const r = await q('leads', { method: 'POST', body: { name: 'N', email: 'n@x.com', message: 'm', project_code: 'baska', amount: 5, is_admin: true } });
    assert.equal(r.status, 200);
    const ins = db.lastOf('leads', 'insert').body;
    assert.equal(ins.project_code, 'erpolart');
    assert.ok(!('amount' in ins) && !('is_admin' in ins));
  });
  test('leads: geçersiz e-posta ve dizi gövde reddedilir', async () => {
    assert.equal((await q('leads', { method: 'POST', body: { email: 'bozuk', message: 'm' } })).status, 400);
    assert.equal((await q('leads', { method: 'POST', body: [{ email: 'a@x.com' }] })).status, 400);
  });
  test('proposals: yalnızca geçerli UUID ile tek kayıt, yazma yok', async () => {
    assert.equal((await q('proposals', { method: 'GET', select: '*', filters: [] })).status, 403);
    assert.equal((await q('proposals', { method: 'GET', select: '*', filters: idf('1') })).status, 403);
    assert.equal((await q('proposals', { method: 'GET', select: '*', filters: idf(PROPOSAL) })).status, 200);
    assert.equal((await q('proposals', { method: 'POST', body: { amount: 1 } }, TOK.A)).status, 403);
  });
  test('Y5: chat — başkasının user_ oturumu okunamaz, kimse proxy ile mesaj yazamaz', async () => {
    const sB = [{ type: 'eq', column: 'session_id', value: `user_${U.B.id}` }];
    assert.equal((await q('chat_messages', { method: 'GET', select: '*', filters: sB })).status, 403);
    assert.equal((await q('chat_messages', { method: 'GET', select: '*', filters: sB }, TOK.A)).status, 403);
    assert.equal((await q('chat_messages', { method: 'GET', select: '*', filters: sB }, TOK.B)).status, 200);
    assert.equal((await q('chat_messages', { method: 'GET', select: '*', filters: [{ type: 'eq', column: 'session_id', value: 'guest_abc' }] })).status, 200);
    assert.equal((await q('chat_messages', { method: 'GET', select: '*', filters: [] })).status, 403);
    assert.equal((await q('chat_messages', { method: 'POST', body: { session_id: `user_${U.B.id}`, role: 'assistant', content: '[x](javascript:alert(1))' } })).status, 403);
  });
});

describe('Admin yetkisi', () => {
  test('user_metadata.role=admin admin yapmaz', async () => {
    assert.equal((await q('leads', { method: 'GET', select: '*', filters: [] }, TOK.FAKEADMIN)).status, 403);
    assert.equal((await call('/api/admin/orders', { method: 'GET', token: TOK.FAKEADMIN })).status, 403);
    assert.equal((await call('/api/templates', { body: { name: 'x' }, token: TOK.FAKEADMIN })).status, 403);
  });
  test('gerçek admin erişir', async () => {
    assert.equal((await q('leads', { method: 'GET', select: '*', filters: [] }, TOK.ADMIN)).status, 200);
    assert.equal((await call('/api/admin/orders', { method: 'GET', token: TOK.ADMIN })).status, 200);
  });
  test('başka sitenin yöneticisi (ortak projede app_metadata.role=admin) burada yönetici sayılmaz', async () => {
    const t = fakeJwt({ sub: 'eeee', aal: 'aal2' });
    db.users[t] = { id: 'eeee', email: 'ops@x.com', app_metadata: { role: 'admin' }, user_metadata: {} };
    assert.equal((await q('leads', { method: 'GET', select: '*', filters: [] }, t)).status, 403);
    assert.equal((await call('/api/admin/orders', { method: 'GET', token: t })).status, 403);
    assert.equal((await call('/api/templates', { body: { name: 'x' }, token: t })).status, 403);
  });
  test('ADMIN_REQUIRE_MFA=1 iken aal1 admin reddedilir, aal2 kabul', async () => {
    process.env.ADMIN_REQUIRE_MFA = '1';
    try {
      assert.equal((await call('/api/admin/orders', { method: 'GET', token: TOK.ADMIN })).status, 403);
      assert.equal((await q('leads', { method: 'GET', select: '*', filters: [] }, TOK.ADMIN)).status, 403);
      assert.equal((await call('/api/admin/orders', { method: 'GET', token: TOK.ADMIN_MFA })).status, 200);
    } finally { delete process.env.ADMIN_REQUIRE_MFA; }
  });
  test('token yok / geçersiz token', async () => {
    assert.equal((await call('/api/admin/orders', { method: 'GET' })).status, 401);
    assert.equal((await call('/api/admin/orders', { method: 'GET', token: 'garbage' })).status, 401);
  });
  test('kaldırılan eski auth uçları yok (service-role oturum kirlenmesi)', async () => {
    for (const p of ['/api/auth/login', '/api/auth/register', '/api/auth/admin-login']) {
      assert.equal((await call(p, { body: { email: 'a@x.com', password: 'x' } })).status, 404, p);
    }
  });
});

// ════════════════════════ ÖDEME ════════════════════════
describe('Ödeme', () => {
  const tok = (orderId, token, extra = {}) => call('/api/payment/paytr-direct-token', { token, body: { orderId, merchantOkUrl: 'https://evil.example/ok', merchantFailUrl: 'https://evil.example/fail', ...extra } });

  test('O2: token ucu kimlik ister', async () => {
    assert.equal((await tok(ORDER_A)).status, 401);
  });
  test('kullanılmayan iFrame token ucu kaldırıldı', async () => {
    assert.equal((await call('/api/payment/paytr-token', { body: { orderId: ORDER_A } })).status, 404);
    assert.equal((await call('/api/payment/paytr-token', { body: { orderId: ORDER_A }, token: TOK.A })).status, 404);
  });
  test('O2: başkasının siparişi için token alınamaz', async () => {
    assert.equal((await tok(ORDER_A, TOK.B)).status, 403);
  });
  test('ödenmiş sipariş için yeniden token alınamaz', async () => {
    assert.equal((await tok(ORDER_PAID, TOK.A)).status, 400);
  });
  test('O1: dönüş URL\'leri istemciden alınmaz; tutar sunucudan', async () => {
    const r = await tok(ORDER_A, TOK.A, { payment_amount: '1.00' });
    assert.equal(r.status, 200);
    // Siparişin dili (en) dönüş adresine eklenir: müşteri ödemeden sonra kendi dilindeki sayfaya döner
    assert.equal(r.json.merchant_ok_url, `https://api.example-backend.test/api/payment/success/${ORDER_A}/en`);
    assert.equal(r.json.merchant_fail_url, 'https://api.example-backend.test/api/payment/fail/en');
    assert.equal(r.json.payment_amount, (1000 * 40).toFixed(2));
  });
  test('dönüş adresi: Türkçe ve dili bilinmeyen siparişte dil eki yok; istemcinin yazdığı dil adrese girmez', async () => {
    // Ayrı IP: bu denemeler öteki testlerin istek sınırı payını harcamasın
    const from = { 'X-Forwarded-For': '203.0.113.60' };
    for (const lang of ['tr', undefined, '../evil', 'fr']) {
      db.tables.orders[0].lang = lang;
      const r = await call('/api/payment/paytr-direct-token', { token: TOK.A, body: { orderId: ORDER_A }, headers: from });
      assert.equal(r.status, 200, String(lang));
      assert.equal(r.json.merchant_ok_url, `https://api.example-backend.test/api/payment/success/${ORDER_A}`, String(lang));
      assert.equal(r.json.merchant_fail_url, 'https://api.example-backend.test/api/payment/fail', String(lang));
    }
  });
  test('geçersiz sipariş id', async () => {
    assert.equal((await tok("' or 1=1 --", TOK.A)).status, 400);
  });

  // ── Kur ──
  test('kur: kaynak kur döndürmezse token VERİLMEZ (USD rakamı TL diye çekilmez)', async () => {
    net.fxPrimary = 'norates'; net.fxSecondary = 'down';
    const r = await tok(ORDER_A, TOK.A);
    assert.equal(r.status, 503);
    assert.equal(r.json.code, 'FX_UNAVAILABLE');
    assert.ok(!('payment_amount' in r.json) && !('paytr_token' in r.json));
  });
  test('kur: birincil kaynak bozuksa yedek kaynak kullanılır', async () => {
    net.fxPrimary = 'norates';
    const r = await tok(ORDER_A, TOK.A);
    assert.equal(r.status, 200);
    assert.equal(r.json.payment_amount, (1000 * 41).toFixed(2));
  });
  test('kur: makul olmayan düşük kur reddedilir', async () => {
    net.fxPrimary = 'tiny'; net.fxSecondary = 'down';
    assert.equal((await tok(ORDER_A, TOK.A)).status, 503);
  });
  test('kur: fiyat gösterimi ile tahsilat aynı kuru kullanır', async () => {
    const shown = await call('/api/payment/rates', { method: 'GET' });
    const r = await tok(ORDER_A, TOK.A);
    assert.equal(r.json.payment_amount, (1000 * shown.json.rates.TRY).toFixed(2));
  });

  // Ayrı IP: üretimdeki istek sınırı (40/15 dk) bu dosyadaki diğer testlerle paylaşılmasın.
  const tokIp = (orderId, token, extra = {}) => call('/api/payment/paytr-direct-token', { token, body: { orderId, ...extra }, headers: { 'X-Forwarded-For': '203.0.113.50' } });
  test('Türkçe sipariş sabit ₺ fiyatla tahsil edilir; kur kaynağı çökse de ödeme alınır', async () => {
    db.tables.orders[0].lang = 'tr';
    net.fxPrimary = 'norates'; net.fxSecondary = 'down';
    const r = await tokIp(ORDER_A, TOK.A, { currency: 'USD' });
    assert.equal(r.status, 200);
    assert.equal(r.json.currency, 'TL');
    assert.equal(r.json.payment_amount, '50000.00');
  });
  test('dolar yalnızca PAYTR_CURRENCIES ile açılırsa ve yabancı dildeki siparişte kullanılır', async () => {
    assert.equal((await tokIp(ORDER_A, TOK.A, { currency: 'USD' })).json.currency, 'TL');
    process.env.PAYTR_CURRENCIES = 'TL,USD';
    try {
      const r = await tokIp(ORDER_A, TOK.A, { currency: 'USD' });
      assert.equal(r.json.currency, 'USD');
      assert.equal(r.json.payment_amount, '1000.00');
      assert.equal((await tokIp(ORDER_A, TOK.A, { currency: 'USD', installment_count: '3', cardType: 'World' })).status, 400);
      db.tables.orders[0].lang = 'tr';
      assert.equal((await tokIp(ORDER_A, TOK.A, { currency: 'USD' })).json.currency, 'TL');
    } finally { delete process.env.PAYTR_CURRENCIES; }
  });

  // ── Durum koruması ──
  test('işlemdeki sipariş (development/revision/active) için yeniden token alınamaz', async () => {
    for (const status of ['development', 'revision', 'active']) {
      db.tables.orders[0].status = status;
      const r = await tok(ORDER_A, TOK.A);
      assert.equal(r.status, 400, status);
      assert.equal(r.json.code, 'ORDER_NOT_PAYABLE');
    }
  });
  test('başarısız (failed) sipariş için ödeme tekrar denenebilir', async () => {
    db.tables.orders[0].status = 'failed';
    assert.equal((await tok(ORDER_A, TOK.A)).status, 200);
  });

  // ── Taksit ──
  test('taksit: PayTR "taksit_N" anahtarları çözülür', async () => {
    const r = await call('/api/payment/installment-rates', { method: 'GET' });
    assert.equal(r.json.status, 'success');
    assert.equal(r.json.maxInstallment, 12);
    assert.deepEqual(r.json.ratesByBrand.world, { 2: 4, 3: 6, 6: 10 });
    assert.deepEqual(r.json.ratesByBrand.axess, { 2: 5 });
  });
  test('taksit: vade farkı sunucuda eklenir', async () => {
    const r = await tok(ORDER_A, TOK.A, { installment_count: '3', cardType: 'World' });
    assert.equal(r.status, 200);
    assert.equal(r.json.payment_amount, (1000 * 40 / 0.94).toFixed(2));
    assert.equal(r.json.installment_count, '3');
    assert.equal(r.json.card_type, 'world');
  });
  test('taksit: bilinmeyen marka / oranı olmayan ya da geçersiz taksit reddedilir (sessizce tek çekime düşmez)', async () => {
    for (const extra of [
      { installment_count: '3', cardType: 'uydurma' },
      { installment_count: '3', cardType: '__proto__' },
      { installment_count: '3' },
      { installment_count: '9', cardType: 'world' },
      { installment_count: '-2', cardType: 'world' },
      { installment_count: '13', cardType: 'world' },
    ]) {
      const r = await tok(ORDER_A, TOK.A, extra);
      assert.equal(r.status, 400, JSON.stringify(extra));
      assert.equal(r.json.code, 'INSTALLMENT_UNAVAILABLE');
    }
  });
  test('tek çekimde kart markası gönderilmez', async () => {
    const r = await tok(ORDER_A, TOK.A, { installment_count: '0', cardType: 'world' });
    assert.equal(r.json.installment_count, '0');
    assert.equal(r.json.card_type, '');
  });
  test('IPv6 istemci adresi bozulmadan PayTR\'ye gider', async () => {
    const r = await call('/api/payment/paytr-direct-token', { token: TOK.A, body: { orderId: ORDER_A }, headers: { 'X-Forwarded-For': '2a02:4e0:2d00::1a3' } });
    assert.equal(r.status, 200);
    assert.equal(r.json.user_ip, '2a02:4e0:2d00::1a3');
  });
  test('/api/orders: tutar sunucuda hesaplanır, istemci tutarı yok sayılır', async () => {
    const r = await call('/api/orders', { token: TOK.A, body: { source: 'saas', tier: 'starter', direct_amount: 1, amount: 1, status: 'paid' } });
    assert.equal(r.status, 201);
    const ins = db.lastOf('orders', 'insert').body[0];
    assert.equal(ins.amount, 3500);
    assert.equal(ins.status, 'pending');
    assert.equal(ins.user_id, U.A.id);
  });
  test('/api/orders: bilinmeyen kaynak reddedilir; kimliksiz reddedilir', async () => {
    assert.equal((await call('/api/orders', { token: TOK.A, body: { source: 'free', direct_amount: 1 } })).status, 400);
    assert.equal((await call('/api/orders', { body: { source: 'saas', tier: 'starter' } })).status, 401);
  });
  test('/api/orders: bakım ücreti sunucuda hesaplanır ve sipariş içeriği kaydedilir', async () => {
    const r = await call('/api/orders', { token: TOK.A, body: { source: 'saas', tier: 'pro', extras: ['ai', 'crm'], maintenance: true, monthly: 1, monthly_fee: 1, company: ' Acme ', phone: '0555', lang: 'en' } });
    assert.equal(r.status, 201);
    const ins = db.lastOf('orders', 'insert').body[0];
    assert.equal(ins.amount, 7500 + 640 + 400);
    assert.equal(ins.monthly_fee, 250);
    assert.equal(ins.subscription_plan, 'Maintenance');
    assert.deepEqual(ins.order_details, { source: 'saas', tier: 'pro', extras: ['ai', 'crm'], maintenance: true, monthly_fee: 250, company: 'Acme' });
  });
  test('/api/orders: proje paketi sayfa sayısından türetilir (istemci tier\'ı yok sayılır); bakım seçilmezse ücret yok', async () => {
    await call('/api/orders', { token: TOK.A, body: { source: 'projects', pages: 5, tier: 'corporate', maintenance: true } });
    let ins = db.lastOf('orders', 'insert').body[0];
    assert.equal(ins.monthly_fee, 49); // 5 sayfa = pro
    assert.equal(ins.order_details.tier, 'pro');
    assert.equal(ins.order_details.pages, 5);

    await call('/api/orders', { token: TOK.A, body: { source: 'automations', tier: 'growth', monthly: 500 } });
    ins = db.lastOf('orders', 'insert').body[0];
    assert.equal(ins.monthly_fee, 0);
    assert.equal(ins.subscription_plan, 'None');
  });
  test('/api/orders: bakım dahil tutar tahsilata yansır', async () => {
    const r = await call('/api/orders', { token: TOK.A, body: { source: 'automations', tier: 'starter', maintenance: true } });
    const t = await tok(r.json.order.id, TOK.A);
    assert.equal(t.json.payment_amount, ((1500 + 500) * 50).toFixed(2));
  });
  test('/api/orders: satılmış şablon sipariş edilemez', async () => {
    assert.equal((await call('/api/orders', { token: TOK.A, body: { templateId: 't1' } })).status, 201);
    db.tables.templates[0].is_sold = true;
    assert.equal((await call('/api/orders', { token: TOK.A, body: { templateId: 't1' } })).status, 409);
  });
  test('/api/orders: order_details kolonu yoksa (migration öncesi) telefon/dil korunarak sipariş açılır', async () => {
    db.errorOn = (q) => (q.op === 'insert' && q.body?.[0] && 'order_details' in q.body[0]
      ? { code: 'PGRST204', message: "Could not find the 'order_details' column of 'orders'" } : null);
    const r = await call('/api/orders', { token: TOK.A, body: { source: 'saas', tier: 'starter', phone: '0555', lang: 'en' } });
    assert.equal(r.status, 201);
    const ins = db.lastOf('orders', 'insert').body[0];
    assert.ok(!('order_details' in ins));
    assert.equal(ins.customer_phone, '0555');
    assert.equal(ins.lang, 'en');
  });
  test('K3: order-config status yazamaz; başkasının siparişine erişemez', async () => {
    const r = await call('/api/templates/order-config', { token: TOK.A, body: { orderId: ORDER_A, status: 'paid', configuration: { brandName: 'X', logo: 'javascript:x', primaryColor: 'red;}' } } });
    assert.equal(r.status, 200);
    const upd = db.lastOf('orders', 'update').body;
    assert.ok(!('status' in upd));
    assert.equal(upd.configuration.logo, null);
    assert.equal(upd.configuration.primaryColor, '#5c73ff');
    assert.equal(db.tables.orders[0].status, 'pending');
    assert.equal((await call('/api/templates/order-config', { token: TOK.B, body: { orderId: ORDER_A } })).status, 403);
    assert.equal((await call(`/api/templates/order-config/${ORDER_A}`, { method: 'GET', token: TOK.B })).status, 403);
  });

  const sign = (oid, status, total) => crypto.createHmac('sha256', 'test-merchant-key').update(oid + 'test-merchant-salt' + status + total).digest('base64');
  const cb = (fields) => call('/api/payment/paytr-callback', { raw: new URLSearchParams(fields).toString(), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  const OID = ORDER_A.replace(/-/g, '') + 'abc';

  test('callback: sahte hash siparişi ödenmiş yapamaz', async () => {
    const r = await cb({ merchant_oid: OID, status: 'success', total_amount: '100', hash: 'bad' });
    assert.match(r.json, /bad hash/);
    assert.equal(db.tables.orders[0].status, 'pending');
  });
  test('callback: başka sipariş için alınmış imza tutarı değiştirilerek kullanılamaz', async () => {
    const r = await cb({ merchant_oid: OID, status: 'success', total_amount: '1', hash: sign(OID, 'success', '100') });
    assert.match(r.json, /bad hash/);
    assert.equal(db.tables.orders[0].status, 'pending');
  });
  test('callback: bozuk merchant_oid reddedilir', async () => {
    const r = await cb({ merchant_oid: '../../x', status: 'success', total_amount: '1', hash: 'x' });
    assert.match(r.json, /bad request/);
  });
  test('callback: geçerli imza siparişi paid yapar, tekrar gelirse idempotent', async () => {
    const f = { merchant_oid: OID, status: 'success', total_amount: '4000000', hash: sign(OID, 'success', '4000000') };
    assert.equal((await cb(f)).json, 'OK');
    assert.equal(db.tables.orders[0].status, 'paid');
    const updates = db.log.filter((x) => x.table === 'orders' && x.op === 'update').length;
    assert.equal((await cb(f)).json, 'OK');
    assert.equal(db.log.filter((x) => x.table === 'orders' && x.op === 'update').length, updates);
  });
  const OK = { merchant_oid: OID, status: 'success', total_amount: '4000000', hash: sign(OID, 'success', '4000000') };
  const FAIL = { merchant_oid: OID, status: 'failed', total_amount: '0', hash: sign(OID, 'failed', '0'), failed_reason_code: '6' };
  const updateCount = () => db.log.filter((x) => x.table === 'orders' && x.op === 'update').length;

  test('callback: DB\'ye yazılamazsa OK dönülmez (PayTR tekrar dener) ve e-posta gitmez', async () => {
    db.errorOn = (q) => (q.table === 'orders' && q.op === 'update' ? { code: '08006', message: 'connection failure' } : null);
    const r = await cb(OK);
    assert.equal(r.status, 500);
    assert.notEqual(r.json, 'OK');
    assert.equal(db.tables.orders[0].status, 'pending');
    assert.equal(sentEmails.length, 0);

    db.errorOn = null; // PayTR'nin tekrar denemesi
    assert.equal((await cb(OK)).json, 'OK');
    assert.equal(db.tables.orders[0].status, 'paid');
    assert.equal(sentEmails.length, 2);
  });
  test('callback: sipariş okunamazsa (geçici DB hatası) OK dönülmez; sipariş yoksa OK', async () => {
    db.errorOn = (q) => (q.table === 'orders' && q.op === 'select' ? { code: '08006', message: 'connection failure' } : null);
    assert.equal((await cb(OK)).status, 500);
    db.errorOn = null;
    const ghost = '99999999-9999-4999-8999-999999999999'.replace(/-/g, '') + 'x';
    assert.equal((await cb({ merchant_oid: ghost, status: 'success', total_amount: '1', hash: sign(ghost, 'success', '1') })).json, 'OK');
  });
  test('callback: ödeme kaydı yazılır (işlem no, tahsil edilen tutar, taksit)', async () => {
    assert.equal((await cb({ ...OK, currency: 'TL', installment_count: '3' })).json, 'OK');
    const o = db.tables.orders[0];
    assert.equal(o.status, 'paid');
    assert.equal(o.paytr_merchant_oid, OID);
    assert.equal(o.paid_amount, 40000);
    assert.equal(o.paid_currency, 'TL');
    assert.equal(o.installment_count, 3);
    assert.ok(o.paid_at);
  });
  test('callback: yeni kolonlar yoksa (migration öncesi) onlarsız paid yapar', async () => {
    db.errorOn = (q) => (q.op === 'update' && q.body && 'paytr_merchant_oid' in q.body
      ? { code: 'PGRST204', message: "Could not find the 'paytr_merchant_oid' column of 'orders'" } : null);
    assert.equal((await cb(OK)).json, 'OK');
    assert.equal(db.tables.orders[0].status, 'paid');
    assert.ok(db.tables.orders[0].paid_at);
    assert.ok(!('paytr_merchant_oid' in db.tables.orders[0]));
  });
  test('callback: işlemdeki siparişi geç gelen bildirim geri alamaz', async () => {
    for (const status of ['development', 'revision', 'active']) {
      db.tables.orders[0].status = status;
      assert.equal((await cb(FAIL)).json, 'OK');
      assert.equal(db.tables.orders[0].status, status, 'failed bildirimi durumu bozdu');
      assert.equal((await cb(OK)).json, 'OK');
      assert.equal(db.tables.orders[0].status, status, 'success bildirimi durumu geri aldı');
    }
    assert.equal(sentEmails.length, 0);
  });
  test('callback: başarısız bildirim yalnızca pending siparişi failed yapar, e-posta bir kez gider', async () => {
    assert.equal((await cb(FAIL)).json, 'OK');
    assert.equal(db.tables.orders[0].status, 'failed');
    assert.equal(sentEmails.length, 1);
    assert.equal((await cb(FAIL)).json, 'OK');
    assert.equal(sentEmails.length, 1);
    // başarısız denemeden sonra başarılı ödeme siparişi paid yapar
    assert.equal((await cb(OK)).json, 'OK');
    assert.equal(db.tables.orders[0].status, 'paid');
  });
  test('callback: ödenmiş siparişe farklı işlem no ile ikinci tahsilat → admin\'e çift ödeme uyarısı', async () => {
    await cb(OK);
    sentEmails.length = 0;
    const before = updateCount();

    assert.equal((await cb(OK)).json, 'OK'); // aynı işlemin tekrar bildirimi → sessiz
    assert.equal(sentEmails.length, 0);

    const OID2 = ORDER_A.replace(/-/g, '') + 'zzz';
    assert.equal((await cb({ merchant_oid: OID2, status: 'success', total_amount: '4000000', hash: sign(OID2, 'success', '4000000') })).json, 'OK');
    assert.equal(sentEmails.length, 1);
    assert.equal(sentEmails[0].email, 'hello@erpolart.com');
    assert.match(sentEmails[0].subject, /Çift ödeme/);
    assert.match(sentEmails[0].html, new RegExp(OID2));
    assert.equal(db.tables.orders[0].paytr_merchant_oid, OID, 'ilk işlem kaydı korunmalı');
    assert.equal(updateCount(), before);
  });
  test('callback: e-postalar tahsil edilen TL tutarını gösterir; düşük tutarda admin uyarılır', async () => {
    await cb({ ...OK, currency: 'TL' });
    const customer = sentEmails.find((m) => m.email === 'a@x.com');
    const admin = sentEmails.find((m) => m.email === 'hello@erpolart.com');
    assert.match(customer.html, /40\.000,00 ₺/);
    assert.match(admin.subject, /40\.000,00 ₺/);
    assert.doesNotMatch(admin.subject, /uyuşmazlığı/);

    // 1000 $'lık sipariş için 1.000 ₺ tahsilat (kur uygulanmamış gibi)
    db.tables.orders[0].status = 'pending';
    delete db.tables.orders[0].paytr_merchant_oid;
    sentEmails.length = 0;
    const low = { merchant_oid: OID, status: 'success', total_amount: '100000', hash: sign(OID, 'success', '100000') };
    assert.equal((await cb(low)).json, 'OK');
    assert.equal(db.tables.orders[0].status, 'paid');
    assert.match(sentEmails.find((m) => m.email === 'hello@erpolart.com').subject, /Tutar uyuşmazlığı/);
  });
  test('callback: hizmet siparişinde ürün adı sipariş içeriğinden gelir', async () => {
    db.tables.orders[0].order_details = { source: 'saas', tier: 'pro', extras: ['ai'], maintenance: true, company: 'Acme' };
    db.tables.orders[0].lang = 'tr';
    await cb(OK);
    assert.match(sentEmails.find((m) => m.email === 'a@x.com').html, /SaaS Projesi · Pro/);
    const admin = sentEmails.find((m) => m.email === 'hello@erpolart.com');
    assert.match(admin.subject, /SaaS · pro · ek: ai · aylık bakım/);
    assert.match(admin.html, /Acme/);
  });
  test('DB proxy: PayTR işlem no admin dışına dönmez', async () => {
    db.tables.orders[0].paytr_merchant_oid = OID;
    const r = await q('orders', { method: 'GET', select: '*', filters: idf(ORDER_A), single: true }, TOK.A);
    assert.equal(r.status, 200);
    assert.ok(!('paytr_merchant_oid' in r.json.data));
  });
  test('success redirect: UUID dışı id açık yönlendirme/enjeksiyon yapamaz', async () => {
    const r = await call('/api/payment/success/%2F%2Fevil.example', { method: 'GET' });
    assert.equal(r.status, 302);
    assert.match(r.headers.get('location'), /\/order-cancel$/);
  });
  test('ödeme dönüşü: müşteri kendi dilindeki sipariş sayfasına, ödeme işaretiyle döner', async () => {
    const go = async (path, method = 'GET') => (await call(path, { method, headers: { 'X-Forwarded-For': '203.0.113.61' } })).headers.get('location');
    assert.equal(await go(`/api/payment/success/${ORDER_A}`), `https://erpolart.com/order-success/${ORDER_A}?odeme=1`);
    assert.equal(await go(`/api/payment/success/${ORDER_A}/en`), `https://erpolart.com/en/order-success/${ORDER_A}?odeme=1`);
    assert.equal(await go(`/api/payment/success/${ORDER_A}/de`, 'POST'), `https://erpolart.com/de/order-success/${ORDER_A}?odeme=1`);
    assert.equal(await go('/api/payment/fail'), 'https://erpolart.com/order-cancel');
    assert.equal(await go('/api/payment/fail/de', 'POST'), 'https://erpolart.com/de/order-cancel');
    // Tanınmayan dil ve bozuk sipariş numarası adresi değiştiremez
    assert.equal(await go(`/api/payment/success/${ORDER_A}/xx`), `https://erpolart.com/order-success/${ORDER_A}?odeme=1`);
    assert.equal(await go('/api/payment/fail/%2F%2Fevil.example'), 'https://erpolart.com/order-cancel');
    assert.equal(await go('/api/payment/success/%2F%2Fevil.example/de'), 'https://erpolart.com/de/order-cancel');
  });
});

// ════════════════════════ FORM / E-POSTA / AI ════════════════════════
describe('İletişim formu ve e-posta', () => {
  test('Y4: geçersiz e-posta ve eksik alan reddedilir', async () => {
    assert.equal((await call('/api/messages', { body: { name: 'a', email: 'bozuk', message: 'm' } })).status, 400);
    assert.equal((await call('/api/messages', { body: { email: 'a@x.com' } })).status, 400);
    assert.equal(sentEmails.length, 0);
  });
  test('Y4: e-postalara giden kullanıcı alanları HTML-kaçışlı', async () => {
    const r = await call('/api/messages', { body: { name: '<a href="https://phish.example">Hesabınızı doğrulayın</a><script>x</script>', email: 'v@x.com', message: '<img src=x onerror=alert(1)>', service_type: '<b>s</b>' } });
    assert.equal(r.status, 201);
    assert.equal(sentEmails.length, 2);
    for (const m of sentEmails) {
      assert.ok(!/<a href="https:\/\/phish/.test(m.html), 'phishing linki kaçışsız');
      assert.ok(!/<script>|<img src=x/.test(m.html), 'script/img kaçışsız');
    }
    assert.equal(db.lastOf('leads', 'insert').body[0].project_code, 'erpolart');
  });
  test('mesaj listesi yalnızca admin', async () => {
    assert.equal((await call('/api/messages', { method: 'GET' })).status, 401);
    assert.equal((await call('/api/messages', { method: 'GET', token: TOK.A })).status, 403);
  });
});

describe('AI uçları', () => {
  test('Y5: başkasının user_ oturumuna mesaj yazılamaz', async () => {
    const body = { message: 'selam', sessionId: `user_${U.B.id}`, userId: U.B.id };
    assert.equal((await call('/api/ai/chat', { body })).status, 403);
    assert.equal((await call('/api/ai/chat', { body, token: TOK.A })).status, 403);
    assert.equal(db.lastOf('chat_messages', 'insert'), undefined);
  });
  test('kendi oturumu ve misafir oturumu çalışır; user_id token\'dan gelir', async () => {
    const r = await call('/api/ai/chat', { body: { message: 'selam', sessionId: `user_${U.A.id}`, userId: U.B.id }, token: TOK.A });
    assert.equal(r.status, 200);
    assert.equal(db.lastOf('chat_messages', 'insert').body[0].user_id, U.A.id);
    assert.equal((await call('/api/ai/chat', { body: { message: 'selam', sessionId: 'guest_x' } })).status, 200);
  });
  test('çeviri ucu yalnızca admin ve sınırlı', async () => {
    assert.equal((await call('/api/ai/translate', { body: { text: 'a', targetLanguages: ['en'] } })).status, 401);
    assert.equal((await call('/api/ai/translate', { body: { text: 'a', targetLanguages: ['en'] }, token: TOK.A })).status, 403);
    assert.equal((await call('/api/ai/translate', { body: { text: 'a', targetLanguages: ['en', 'de', 'fr', 'es', 'it', 'nl'] }, token: TOK.ADMIN })).status, 400);
    assert.equal((await call('/api/ai/translate', { body: { text: 'a', targetLanguages: ['en'] }, token: TOK.ADMIN })).status, 200);
  });
});

// ════════════════════════ DENETİM 2026-11 DÜZELTMELERİ ════════════════════════
describe('Denetim düzeltmeleri (2026-11)', () => {
  const sign = (oid, status, total) => crypto.createHmac('sha256', 'test-merchant-key').update(oid + 'test-merchant-salt' + status + total).digest('base64');
  const cb = (fields) => call('/api/payment/paytr-callback', { raw: new URLSearchParams(fields).toString(), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  const ip = (n) => ({ 'X-Forwarded-For': `198.51.100.${n}` });

  test('sohbet: geçmiş sınırı gönderilen metin üzerinden sayılır (content/text + parts hilesi)', async () => {
    for (const short of ['content', 'text']) {
      aiCalls.length = 0;
      const history = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? 'model' : 'user', [short]: 'x', parts: [{ text: 'A'.repeat(4000) }] }));
      const r = await call('/api/ai/chat', { body: { message: 'selam', sessionId: `guest_budget_${short}`, history }, headers: ip(short === 'content' ? 1 : 2) });
      assert.equal(r.status, 200);
      const sentHistory = aiCalls[0].messages.slice(0, -1);
      const chars = sentHistory.reduce((s, m) => s + m.content.length, 0);
      assert.ok(chars <= 16000, `${short}: ${chars} karakter iletildi`);
    }
  });
  test('sohbet: oturum başına günlük sınır sunucuda uygulanır (tarayıcı sayacına güvenilmez)', async () => {
    let last;
    for (let i = 0; i < 31; i++) last = await call('/api/ai/chat', { body: { message: 'selam', sessionId: 'guest_daily_cap' }, headers: ip(10 + i) });
    assert.equal(last.status, 429);
    assert.equal(last.json.code, 'CHAT_DAILY_LIMIT');
    assert.equal(aiCalls.length, 30);
    // başka oturum etkilenmez
    assert.equal((await call('/api/ai/chat', { body: { message: 'selam', sessionId: 'guest_other' }, headers: ip(60) })).status, 200);
  });
  test('sohbet: adres başına günlük sınır (oturum kimliği değiştirerek aşılamaz)', async () => {
    const realNow = Date.now;
    let t = realNow();
    Date.now = () => t; // dakikalık sınıra takılmamak için saati ilerlet
    try {
      let last;
      for (let i = 0; i < 61; i++) { t += 61_000; last = await call('/api/ai/chat', { body: { message: 'selam', sessionId: `guest_rot_${i}` }, headers: ip(200) }); }
      assert.equal(last.status, 429);
      assert.equal(last.json.code, 'CHAT_DAILY_LIMIT');
    } finally { Date.now = realNow; }
  });

  test('iletişim: otomatik yanıtta ziyaretçi metni yok; aynı adrese günde bir yanıt', async () => {
    const lure = 'Hesabiniz kilitlendi https://phish.example/v';
    const body = { name: lure, email: 'Third.Party@Victim.test', message: 'm', lang: 'en' };
    assert.equal((await call('/api/messages', { body, headers: ip(70) })).status, 201);
    assert.equal((await call('/api/messages', { body: { ...body, email: 'third.party@victim.test' }, headers: ip(71) })).status, 201);
    const replies = sentEmails.filter((m) => m.email === 'third.party@victim.test');
    assert.equal(replies.length, 1, 'aynı alıcıya birden fazla otomatik yanıt gitti');
    assert.ok(!replies[0].html.includes('phish.example') && !replies[0].html.includes('kilitlendi'));
    assert.equal(sentEmails.filter((m) => m.email === 'hello@erpolart.com').length, 2); // yönetici bildirimi her talepte
  });
  test('iletişim: yönetici bildirimi konu satırında satır sonu yok', async () => {
    await call('/api/messages', { body: { name: 'Ad\r\nBcc: x@y.z', email: 'crlf@x.test', message: 'm' }, headers: ip(72) });
    const note = sentEmails.find((m) => m.email === 'hello@erpolart.com');
    assert.ok(!/[\r\n]/.test(note.subject));
  });

  test('sipariş: fiyat tablosunda olmayan ya da yinelenen ek reddedilir', async () => {
    const bad = [
      { source: 'projects', pages: 1, extras: ['ai', 'payments'] },
      { source: 'projects', pages: 1, extras: ['Full ecommerce (paid)'] },
      { source: 'projects', pages: 1, extras: ['seo', 'seo'] },
      { source: 'projects', pages: 1, extras: ['constructor'] },
      { source: 'saas', tier: 'starter', extras: ['ecommerce'] },
    ];
    for (const b of bad) assert.equal((await call('/api/orders', { token: TOK.A, body: b })).status, 400, JSON.stringify(b));
    assert.equal(db.lastOf('orders', 'insert'), undefined);
    const ok = await call('/api/orders', { token: TOK.A, body: { source: 'projects', pages: 1, extras: ['seo'] } });
    assert.equal(ok.status, 201);
    const ins = db.lastOf('orders', 'insert').body[0];
    assert.equal(ins.amount, 300);
    assert.deepEqual(ins.order_details.extras, ['seo']);
  });

  test('ödeme belirteci: misafir (sahipsiz) siparişin e-postası ve adı kimseye dönmez', async () => {
    const r = await call('/api/payment/paytr-direct-token', { token: TOK.B, body: { orderId: ORDER_GUEST } });
    assert.equal(r.status, 403);
    assert.ok(!JSON.stringify(r.json).includes('guest@x.com'));
    assert.equal((await call('/api/payment/paytr-direct-token', { token: TOK.A, body: { orderId: ORDER_A } })).status, 200);
  });

  test('callback: üst üste gelen iki FARKLI tahsilat çift ödeme uyarısı üretir; aynı işlemin tekrarı üretmez', async () => {
    const hex = ORDER_A.replace(/-/g, '');
    const f = (suffix) => ({ merchant_oid: hex + suffix, status: 'success', total_amount: '4000000', hash: sign(hex + suffix, 'success', '4000000') });
    const isAlert = (m) => /Çift ödeme/.test(m.subject) || /Çift ödeme/.test(m.html);
    net.fxDelay = 60; // iki bildirim de siparişi "pending" okuduktan sonra yazsın
    const [a, b] = await Promise.all([cb(f('tabone')), cb(f('tabtwo'))]);
    assert.equal(a.json, 'OK'); assert.equal(b.json, 'OK');
    const alerts = sentEmails.filter(isAlert);
    assert.equal(alerts.length, 1, 'çift ödeme uyarısı gitmedi');
    const stored = db.tables.orders.find((o) => o.id === ORDER_A).paytr_merchant_oid;
    const second = stored === hex + 'tabone' ? hex + 'tabtwo' : hex + 'tabone';
    assert.ok(alerts[0].html.includes(second), 'uyarıda ikinci işlem numarası yok');

    // aynı işlem numarası iki kez üst üste gelirse uyarı yok
    const row = db.tables.orders.find((o) => o.id === ORDER_A);
    row.status = 'pending'; row.paytr_merchant_oid = null;
    sentEmails.length = 0; resetFx?.();
    await Promise.all([cb(f('same')), cb(f('same'))]);
    assert.equal(sentEmails.filter(isAlert).length, 0);
  });

  test('DB proxy: gizli sipariş sütunları filtre, or ve sıralamada kullanılamaz', async () => {
    const get = (filters, token, extra = {}) => q('orders', { method: 'GET', select: 'id', filters, ...extra }, token);
    // sahibi: dahili alanlar
    assert.equal((await get([...idf(ORDER_A), { type: 'eq', column: 'admin_notes', value: 'gizli not' }], TOK.A)).status, 403);
    assert.equal((await get([...idf(ORDER_A), { type: 'or', value: 'admin_notes.gte.g' }], TOK.A)).status, 403);
    assert.equal((await get([{ type: 'or', value: 'paytr_merchant_oid.eq.x' }], TOK.A)).status, 403);
    assert.equal((await get([], TOK.A, { order: { column: 'admin_notes', ascending: true } })).status, 403);
    // misafir sipariş: kimliği bilen kişi kişisel alanları da kullanamaz
    assert.equal((await get([...idf(ORDER_GUEST), { type: 'eq', column: 'email', value: 'guest@x.com' }])).status, 403);
    assert.equal((await get([...idf(ORDER_GUEST), { type: 'or', value: 'customer_phone.gte.0' }])).status, 403);
    assert.equal((await get([...idf(ORDER_GUEST), { type: 'eq', column: 'full_name', value: 'Guest' }], TOK.B)).status, 403);
    // meşru kullanım bozulmaz
    assert.equal((await get(idf(ORDER_GUEST))).status, 200);
    assert.equal((await get([...idf(ORDER_A), { type: 'eq', column: 'project_code', value: 'erpolart' }], TOK.A)).status, 200);
    assert.equal((await get([{ type: 'or', value: `email.eq.a@x.com,user_id.eq.${U.A.id}` }, { type: 'eq', column: 'project_code', value: 'erpolart' }], TOK.A, { order: { column: 'created_at', ascending: false } })).status, 200);
  });
});

// ════════════════════════ YÖNETİM PANELİ ════════════════════════
describe('Panel: teklif e-postası, canlı haber ve size gelen e-postalar', () => {
  const OWNER = 'hello@erpolart.com';
  const ip = (n) => ({ 'X-Forwarded-For': `203.0.113.${n}` });
  const sign = (oid, status, total) => crypto.createHmac('sha256', 'test-merchant-key').update(oid + 'test-merchant-salt' + status + total).digest('base64');
  const cb = (id, status, total) => {
    const oid = id.replace(/-/g, '') + 'abc';
    return call('/api/payment/paytr-callback', { raw: new URLSearchParams({ merchant_oid: oid, status, total_amount: total, currency: 'TL', hash: sign(oid, status, total) }).toString(), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  };
  const offer = (fields) => Object.assign(db.tables.proposals[0], { lead_name: 'Selin', lead_email: 'selin@x.com', project_name: '5 sayfalık web sitesi', amount: 850, timeline: '14 gün', features: '{"kind":"site","lang":"tr"}', ...fields });
  const mailOffer = (token, extra = {}) => call(`/api/admin/proposals/${PROPOSAL}/email`, { token, headers: ip(1), ...extra });
  const toOwner = () => sentEmails.filter((m) => m.email === OWNER);
  const write = (table, payload, token, n) => call(`/api/db/${table}/query`, { body: payload, token, headers: ip(n) });

  test('teklif e-postasını yalnızca yönetici gönderebilir', async () => {
    offer();
    assert.equal((await mailOffer()).status, 401);
    assert.equal((await mailOffer(TOK.A)).status, 403);
    assert.equal((await mailOffer(TOK.FAKEADMIN)).status, 403);
    assert.equal(sentEmails.length, 0);
  });
  test('teklif e-postası: alıcı, tutar ve bağlantı istekten değil kayıttan gelir; metin kaçışlı', async () => {
    offer({ lead_name: '<b>Selin</b>', project_name: 'Site <img src=x>\r\nBcc: x@y.z' });
    const r = await mailOffer(TOK.ADMIN, { body: { email: 'evil@x.com', lead_email: 'evil@x.com', amount: 1, url: 'https://evil.example' } });
    assert.equal(r.status, 200);
    assert.equal(sentEmails.length, 1);
    const [m] = sentEmails;
    assert.equal(m.email, 'selin@x.com');
    assert.ok(!/[\r\n]/.test(m.subject));
    assert.match(m.html, /₺42\.500/);
    assert.match(m.html, /14 gün/);
    assert.ok(m.html.includes(`href="https://erpolart.com/proposal/${PROPOSAL}"`));
    assert.ok(!/<b>Selin|<img src=x|evil/.test(m.html));
  });
  test('teklif e-postası teklifin dilinde ve o dilin sayfasına gider; bozuk ya da eski kayıt Türkçe sayılır', async () => {
    for (const [lang, subject, path, price] of [['en', /^Your offer is ready/, '/en/proposal/', '$1,850'], ['de', /^Ihr Angebot ist fertig/, '/de/proposal/', '$1,850'], ['', /^Teklifiniz hazır/, '/proposal/', '₺92.500'], ['bozuk', /^Teklifiniz hazır/, '/proposal/', '₺92.500']]) {
      sentEmails.length = 0;
      offer({ amount: 1850, features: lang === 'bozuk' ? '{bozuk' : lang ? { lang } : null });
      assert.equal((await mailOffer(TOK.ADMIN)).status, 200, lang);
      assert.match(sentEmails[0].subject, subject);
      assert.ok(sentEmails[0].html.includes(`https://erpolart.com${path}${PROPOSAL}`), lang);
      assert.ok(sentEmails[0].html.includes(price), lang);
    }
  });
  test('teklif e-postası gidemiyorsa nedeni söylenir, gitmiş gibi davranılmaz', async () => {
    offer({ lead_email: 'No Email' });
    let r = await mailOffer(TOK.ADMIN);
    assert.equal(r.status, 400); assert.match(r.json.message, /adresi yazmıyor/);
    assert.equal((await call('/api/admin/proposals/99999999-9999-4999-8999-999999999999/email', { token: TOK.ADMIN, headers: ip(1) })).status, 404);
    offer(); net.mail = 'down';
    r = await mailOffer(TOK.ADMIN);
    assert.equal(r.status, 502); assert.match(r.json.message, /gönderilemedi/);
    net.mail = 'unset'; // sunucuda e-posta anahtarı yok: sendEmail yalnızca günlüğe yazar
    r = await mailOffer(TOK.ADMIN);
    assert.equal(r.status, 503); assert.ok(!r.json.success);
  });

  test('teklif siparişi: işin adı ve teklif numarası siparişe yazılır, e-postalarda işin adı geçer', async () => {
    offer();
    const r = await call('/api/orders', { token: TOK.A, body: { isProposal: true, proposalId: PROPOSAL, lang: 'tr', email: 'selin@x.com', full_name: 'Selin' }, headers: ip(2) });
    assert.equal(r.status, 201);
    assert.deepEqual(db.lastOf('orders', 'insert').body[0].order_details, { source: 'proposal', proposal_id: PROPOSAL, project: '5 sayfalık web sitesi', company: null, kind: 'site' });
    assert.equal((await cb(r.json.order.id, 'success', '4250000')).json, 'OK');
    assert.match(sentEmails.find((m) => m.email === 'selin@x.com').html, /5 sayfalık web sitesi/);
    const [note] = toOwner();
    assert.match(note.subject, /42\.500,00 ₺ — Teklif · 5 sayfalık web sitesi/);
    assert.ok(note.html.includes(`https://erpolart.com/admin/orders?siparis=${r.json.order.id}`));
  });
  test('ödemesi geçmeyen müşteri kendi dilinde, siparişinin sayfasına döner (ikinci sipariş açılmaz)', async () => {
    const o = db.tables.orders[0];
    for (const [lang, fields, url] of [
      ['de', { order_details: { source: 'proposal', proposal_id: PROPOSAL, project: 'Website' } }, `https://erpolart.com/de/order-success/${ORDER_A}`],
      ['tr', { order_details: { source: 'projects', tier: 'pro', pages: 5 } }, `https://erpolart.com/order-success/${ORDER_A}`],
      ['en', { order_details: null, template_id: 't1' }, `https://erpolart.com/en/order-success/${ORDER_A}`],
    ]) {
      sentEmails.length = 0;
      Object.assign(o, { status: 'pending', lang, template_id: null, ...fields });
      assert.equal((await cb(ORDER_A, 'failed', '0')).json, 'OK');
      assert.ok(sentEmails[0].html.includes(`href="${url}"`), url);
    }
  });
  test('durum e-postasında satılan işin adı yazar, adı yoksa müşterinin dilinde "projeniz"', async () => {
    const o = db.tables.orders[0];
    for (const [lang, order_details, name] of [['tr', { source: 'proposal', project: 'Diş kliniği sitesi' }, 'Diş kliniği sitesi'], ['en', null, 'Your project'], ['de', { source: 'projects', tier: 'pro' }, 'Webprojekt · Pro']]) {
      sentEmails.length = 0;
      Object.assign(o, { lang, order_details });
      assert.equal((await write('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { status: 'development' } }, TOK.ADMIN, 3)).status, 200);
      await new Promise((r) => setTimeout(r, 20));
      assert.equal(sentEmails.length, 1);
      assert.ok(sentEmails[0].html.includes(name), name);
    }
  });

  test('teslim e-postası işin türüne göre yazar: film "yayında" demez', async () => {
    const o = db.tables.orders[0];
    for (const [kind, lang, title, never] of [
      ['film', 'tr', /Filminiz teslim edildi/, /yayında/],
      ['custom', 'en', /Your order has been delivered/, /is now live/],
      ['site', 'tr', /Siteniz yayında/, /teslim edildi/],
      [undefined, 'de', /live|online/i, /Ihr Film/],
    ]) {
      sentEmails.length = 0;
      Object.assign(o, { lang, status: 'development', order_details: { source: 'proposal', project: 'İş', ...(kind ? { kind } : {}) } });
      assert.equal((await write('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { status: 'active' } }, TOK.ADMIN, 10)).status, 200);
      await new Promise((r) => setTimeout(r, 20));
      assert.equal(sentEmails.length, 1, String(kind));
      assert.match(sentEmails[0].html, title, String(kind));
      assert.doesNotMatch(sentEmails[0].html, never, String(kind));
    }
  });

  test('sipariş, ödeme ve form açık panele haber verilir; haberde kişisel bilgi yoktur', async () => {
    const heard = (n, what) => { assert.equal(emits.length, n, what); emits.length = 0; };
    const { json } = await call('/api/orders', { token: TOK.A, body: { source: 'projects', pages: 1 }, headers: ip(4) });
    assert.deepEqual(emits, [['admin_room', 'panel_update', { kind: 'orders' }]]); emits.length = 0;
    await cb(json.order.id, 'failed', '0'); heard(1, 'ödeme geçmedi');
    await cb(json.order.id, 'failed', '0'); heard(0, 'aynı bildirimin tekrarı');
    await cb(json.order.id, 'success', '1000000'); heard(1, 'ödeme geldi');
    await call('/api/messages', { body: { name: 'Ada', email: 'ada@x.com', message: 'Merhaba' }, headers: ip(4) });
    assert.deepEqual(emits, [['admin_room', 'panel_update', { kind: 'leads' }]]); emits.length = 0;
    // Panelin kendi yazdıkları geri haber verilmez
    await write('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { admin_notes: 'n' } }, TOK.ADMIN, 4); heard(0, 'yönetici yazdı');
    await write('orders', { method: 'GET', filters: idf(ORDER_A) }, TOK.A, 4); heard(0, 'yalnızca okudu');
  });
  test('panele haber verilemezse ödeme yine işlenir', async () => {
    net.io = 'down';
    assert.equal((await cb(ORDER_A, 'success', '4000000')).json, 'OK');
    assert.equal(db.tables.orders[0].status, 'paid');
    assert.equal(sentEmails.length, 2);
  });
  test('müşteri sipariş bilgisi gönderince size, o siparişe giden bir e-posta gelir', async () => {
    const r = await write('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { brand_name: 'Mavi <script>x</script>', project_notes: 'Bir\nİki', brand_colors: { primary: '#112233' }, logo_url: LOGO_OK } }, TOK.A, 5);
    assert.equal(r.status, 200);
    assert.deepEqual(emits, [['admin_room', 'panel_update', { kind: 'orders' }]]);
    assert.equal(sentEmails.length, 1);
    const [m] = toOwner();
    assert.match(m.html, /Bir<br>İki/); assert.match(m.html, /#112233/);
    assert.ok(!m.html.includes('<script>'));
    assert.ok(m.html.includes(`https://erpolart.com/admin/orders?siparis=${ORDER_A}`));
    // Hak harcamayan alan, reddedilen istek ve yönetici kaydı e-posta üretmez
    sentEmails.length = 0;
    await write('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { siteData: {} } }, TOK.A, 5);
    await write('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { brand_name: 'x' } }, TOK.B, 5);
    await write('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { brand_name: 'x' } }, TOK.ADMIN, 5);
    assert.equal(sentEmails.length, 0);
  });
  test('ödemesi alınmış teklif ikinci kez ödenemez; teklif sayfası bunu bilir', async () => {
    offer();
    const order = () => call('/api/orders', { token: TOK.A, body: { isProposal: true, proposalId: PROPOSAL, lang: 'tr', email: 'selin@x.com', full_name: 'Selin' }, headers: ip(8) });
    const first = await order();
    assert.equal(first.status, 201);
    const id = first.json.order.id;
    const token = (oid) => call('/api/payment/paytr-direct-token', { token: TOK.A, body: { orderId: oid }, headers: ip(8) });
    const seen = async () => (await q('proposals', { method: 'GET', select: '*', filters: idf(PROPOSAL), single: true })).json.data;
    // Ödeme beklerken: yeniden denenebilir, teklif ödenmiş görünmez
    assert.equal((await token(id)).status, 200);
    assert.ok(!(await seen()).paid);
    // Aynı teklif için ikinci bir bekleyen sipariş açılmış olsun (başka sekme); ilki ödenince ikincisi ödenemez
    const second = await order();
    assert.equal(second.status, 201);
    assert.equal((await cb(id, 'success', '4250000')).json, 'OK');
    const again = await order();
    assert.equal(again.status, 409); assert.equal(again.json.code, 'OFFER_PAID');
    const late = await token(second.json.order.id);
    assert.equal(late.status, 400); assert.equal(late.json.code, 'OFFER_PAID');
    assert.equal((await seen()).paid, true);
    // Sütun yoksa (SQL uygulanmamış) sorgu hata verir: ödeme engellenmez, sayfa çökmez
    db.errorOn = (query) => (query.table === 'orders' && query.filters.some(([c]) => c.includes('->>')) ? { code: '42703', message: 'column orders.order_details does not exist' } : null);
    assert.ok(!(await seen()).paid);
    db.errorOn = null;
  });
  test('müşterinin gönderdiği renk ve ek hizmet yanıtları süzülür: yalnızca bilinen alanlar, sınırlı boyda', async () => {
    const big = 'x'.repeat(5000);
    const r = await write('orders', { method: 'PATCH', filters: idf(ORDER_A), body: {
      brand_name: 'Mavi',
      brand_colors: { primary: '#AaBbCc', secondary: 'red; background:url(//evil.example)', accent: '#000000', nested: { a: 1 } },
      addon_configs: { targetLanguages: 'İngilizce, Almanca', liveChat: big, chatbotContext: big, role: 'admin', html: '<img src=x onerror=1>', deep: { a: big } },
    } }, TOK.A, 9);
    assert.equal(r.status, 200);
    const saved = db.lastOf('orders', 'update').body;
    assert.deepEqual(saved.brand_colors, { primary: '#aabbcc' });
    assert.deepEqual(Object.keys(saved.addon_configs).sort(), ['chatbotContext', 'liveChat', 'targetLanguages']);
    assert.equal(saved.addon_configs.liveChat.length, 300);
    assert.equal(saved.addon_configs.chatbotContext.length, 2000);
    assert.equal(saved.addon_configs.targetLanguages, 'İngilizce, Almanca');
    const [m] = toOwner();
    assert.match(m.html, /İngilizce, Almanca/); assert.ok(!m.html.includes('evil.example')); assert.ok(!m.html.includes('onerror'));
    // Nesne olmayan değerler boş nesneye döner
    const r2 = await write('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { brand_colors: 'kırmızı', addon_configs: ['a'] } }, TOK.A, 9);
    assert.equal(r2.status, 200);
    assert.deepEqual(db.lastOf('orders', 'update').body.brand_colors, {});
    assert.deepEqual(db.lastOf('orders', 'update').body.addon_configs, {});
  });
  test('müşterinin gönderdiği bozuk değerler kaydı da e-postayı da çökertmez', async () => {
    const r = await write('orders', { method: 'PATCH', filters: idf(ORDER_A), body: { brand_name: { toString: 1 }, brand_colors: [{ toString: 1 }] } }, TOK.A, 6);
    assert.equal(r.status, 200);
    assert.equal(db.tables.orders[0].edit_count, 1);
  });
  test('teklifte değişiklik isteği size e-postayla gelir; ödeme sayfasının kopyası gelmez', async () => {
    const lead = (body) => write('leads', { method: 'POST', body }, undefined, 7);
    assert.equal((await lead({ name: 'Selin', email: null, service_type: 'revision_request', message: `[Teklif: 5 sayfalık web sitesi | ID: ${PROPOSAL}]\n\nBlog da olsun` })).status, 200);
    const [m] = toOwner();
    assert.match(m.subject, /değişiklik isteği — Selin/);
    assert.match(m.html, /Blog da olsun/); assert.ok(!m.html.includes('[Teklif:'));
    assert.ok(m.html.includes(`https://erpolart.com/admin/messages?talep=${db.tables.leads.at(-1).id}`));
    sentEmails.length = 0;
    assert.equal((await lead({ name: 'Ada', email: 'ada@x.com', service_type: 'projects', budget: '850' })).status, 200);
    assert.equal(sentEmails.length, 0);
    assert.equal(emits.length, 2);
  });
  test('iletişim formunun e-postasında seçenek kodu değil adı yazar', async () => {
    const ask = (service_type, n) => call('/api/messages', { body: { name: 'Ada', email: 'ada@x.com', message: 'Merhaba, bir sitemiz olsun istiyoruz.', service_type }, headers: ip(n) });
    for (const [n, [key, want]] of [['booking', 'Rezervasyon sistemi'], ['ai_saas', 'ai_saas'], ['constructor', 'constructor']].entries()) {
      sentEmails.length = 0;
      assert.equal((await ask(key, 60 + n)).status, 201);
      const [m] = toOwner();
      assert.ok(m.html.includes(want), key); assert.ok(!m.html.includes('Telefon'));
      assert.ok(m.html.includes(`https://erpolart.com/admin/messages?talep=${db.tables.leads.at(-1).id}`));
    }
  });
  test('sohbette bırakılan iletişim bilgisi size e-postayla gelir; aynı sohbette tür başına bir kez', async () => {
    const say = (message) => call('/api/ai/chat', { body: { message, sessionId: 'guest_lead 1' }, headers: ip(8) });
    const wait = () => new Promise((r) => setTimeout(r, 20));
    await say('merhaba, fiyat nedir?'); await say('telefonla konuşalım'); await wait();
    assert.equal(sentEmails.length, 0); // bilgi yok, yalnızca panelde görünür
    await say('bana <i>ada@x.com</i> adresinden yazın'); await say('ada@x.com demiştim'); await wait();
    assert.equal(sentEmails.length, 1);
    assert.equal(sentEmails[0].email, OWNER);
    assert.ok(!sentEmails[0].html.includes('<i>ada'));
    assert.ok(sentEmails[0].html.includes('https://erpolart.com/admin/chat?oturum=guest_lead%201'));
    await say('0532 111 22 33'); await wait();
    assert.equal(sentEmails.length, 2);
  });
  test('sohbet: yazılış biçimi ne olursa olsun telefon tanınır; fiyat ve tarih telefon sayılmaz', async () => {
    const say = async (message, i) => {
      emits.length = 0;
      assert.equal((await call('/api/ai/chat', { body: { message, sessionId: `guest_tel_${i}` }, headers: ip(20 + i) })).status, 200);
      return emits.find(([, name]) => name === 'new_lead_alert')?.[2].type;
    };
    const phones = ['0532 111 22 33', '05321112233', '0 (532) 111 22 33', '532 111 2233', '+90 532 111 22 33', '+49 30 1234567', '0049 170 1234567', '(415) 555-2671'];
    const others = ['bütçem 10.000 - 20.000', '100.000-200.000 arası', '12.12.2026 14:30 uygun mu', 'beş sayfa, 42500 lira'];
    for (const [i, m] of phones.entries()) assert.equal(await say(`numaram ${m}`, i), 'Phone', m);
    for (const [i, m] of others.entries()) assert.equal(await say(m, 40 + i), undefined, m);
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(db.lastOf('leads', 'insert').body[0].phone, '(415) 555-2671');
  });
});

describe('Yayın öncesi güvenlik denetimi (2026-12)', () => {
  const ip = (n) => ({ 'X-Forwarded-For': `192.0.2.${n}` });
  const OWNER = 'hello@erpolart.com';
  const lead = (body, n) => call('/api/db/leads/query', { body: { method: 'POST', body }, headers: ip(n) });
  const wait = () => new Promise((r) => setTimeout(r, 20));

  test('form: e-posta alanına konan dev dizi sunucuyu kilitlemez; dizi ve nesne alanlar kayda girmez', async () => {
    const huge = [`a@${'.'.repeat(150_000)} `];
    const t0 = Date.now();
    const r = await lead({ email: huge, message: 'm', name: ['x'], phone: { a: 1 }, budget: 850 }, 1);
    assert.ok(Date.now() - t0 < 1500, `istek ${Date.now() - t0} ms sürdü`);
    assert.equal(r.status, 200); // mesaj var: kayıt açılır, metin olmayan alanlar yok sayılır
    const row = db.lastOf('leads', 'insert').body;
    assert.deepEqual(Object.keys(row).sort(), ['budget', 'message', 'project_code']);
    assert.equal(row.budget, '850');
    assert.equal(row.project_code, 'erpolart');
    // yalnızca dizi e-posta: kayıt açılmaz
    assert.equal((await lead({ email: huge }, 2)).status, 400);
    // çok uzun ama biçimi doğru adres de alınmaz; olağan adres alınır
    assert.equal((await lead({ email: `a@${'b'.repeat(300)}.co`, message: 'm' }, 3)).status, 400);
    assert.equal((await lead({ email: 'ada@x.com', message: 'm' }, 4)).status, 200);
  });

  test('iletişim formu: çok uzun e-posta adresi kırpılıp kabul edilmez, sunucuyu da yormaz', async () => {
    const t0 = Date.now();
    const r = await call('/api/messages', { body: { name: 'a', email: `a@${'.'.repeat(150_000)}`, message: 'm' }, headers: ip(5) });
    assert.ok(Date.now() - t0 < 1500);
    assert.equal(r.status, 400);
    assert.equal(sentEmails.length, 0);
  });

  test('order-config yanıtı yalnızca yazılan alanları taşır (özel not ve işlem numarası dönmez)', async () => {
    db.tables.orders[0].paytr_merchant_oid = 'ERP-GIZLI';
    const r = await call('/api/templates/order-config', { token: TOK.A, body: { orderId: ORDER_A, configuration: { brandName: 'X' } } });
    assert.equal(r.status, 200);
    assert.deepEqual(Object.keys(r.json).sort(), ['configuration', 'edit_count']);
    assert.equal(r.json.edit_count, 1);
    assert.ok(!/gizli not|ERP-GIZLI/.test(JSON.stringify(r.json)));
  });

  test('revizyon hakkı: araya giren istek aynı hakkı ikinci kez harcayamaz, e-posta da üretmez', async () => {
    // İki istek sayacı aynı anda okumuş, biri yazmış olsun: diğerinin yazması boşa düşmeli
    let raced = false;
    db.errorOn = (x) => {
      if (x.table === 'orders' && x.op === 'update' && !raced) { raced = true; db.tables.orders[0].edit_count += 1; }
      return null;
    };
    const r = await call('/api/db/orders/query', { body: { method: 'PATCH', filters: idf(ORDER_A), body: { brand_name: 'İkinci' } }, token: TOK.A, headers: ip(6) });
    assert.equal(r.status, 409);
    assert.equal(db.tables.orders[0].edit_count, 1);
    assert.notEqual(db.tables.orders[0].brand_name, 'İkinci');
    await wait();
    assert.equal(sentEmails.length, 0);
    assert.equal(emits.length, 0);
    // order-config ucunda da aynı
    raced = false;
    assert.equal((await call('/api/templates/order-config', { token: TOK.A, body: { orderId: ORDER_A, configuration: {} } })).status, 409);
    assert.equal(db.tables.orders[0].edit_count, 2); // araya girenin yazdığı değer; bu istek üstüne yazmadı
    assert.equal(db.tables.orders[0].configuration, undefined);
  });

  test('revizyon hakkı: sayacı boş (eski) siparişte de ilk hak harcanır', async () => {
    delete db.tables.orders[0].edit_count;
    const r = await call('/api/db/orders/query', { body: { method: 'PATCH', filters: idf(ORDER_A), body: { brand_name: 'İlk' } }, token: TOK.A, headers: ip(7) });
    assert.equal(r.status, 200);
    assert.equal(db.tables.orders[0].edit_count, 1);
    assert.equal(db.tables.orders[0].brand_name, 'İlk');
    // istekle gelen "is" koşulu kabul edilmez
    const bad = await call('/api/db/orders/query', { body: { method: 'PATCH', filters: [...idf(ORDER_A), { type: 'is', column: 'user_id', value: null }], body: { brand_name: 'x' } }, token: TOK.A, headers: ip(7) });
    assert.equal(bad.status, 400);
  });

  test('size giden bildirimler saatte sınırlıdır: aşılınca tek bir uyarı gider, kayıtlar yine yazılır, ödeme bildirimi kesilmez', async () => {
    process.env.OWNER_MAIL_MAX_PER_HOUR = '3';
    try {
      for (let i = 0; i < 6; i++) {
        assert.equal((await call('/api/messages', { body: { name: 'Ad', email: `k${i}@x.test`, message: 'm' }, headers: ip(10 + i) })).status, 201);
      }
      const owner = sentEmails.filter((m) => m.email === OWNER);
      assert.equal(owner.length, 4); // üç bildirim + bir uyarı
      assert.match(owner[3].subject, /Çok sayıda bildirim/);
      assert.ok(owner[3].html.includes('https://erpolart.com/admin'));
      assert.equal(db.tables.leads.length, 1 + 6); // kayıtların hepsi duruyor
      assert.equal(sentEmails.filter((m) => m.email !== OWNER).length, 6); // müşteriye otomatik yanıt etkilenmez
      // ödeme bildirimi bu sınıra girmez
      sentEmails.length = 0;
      const oid = `${ORDER_A.replace(/-/g, '')}abc`;
      const hash = crypto.createHmac('sha256', 'test-merchant-key').update(`${oid}test-merchant-saltsuccess4000000`).digest('base64');
      const paid = await call('/api/payment/paytr-callback', { raw: new URLSearchParams({ merchant_oid: oid, status: 'success', total_amount: '4000000', hash }).toString(), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      assert.equal(paid.json, 'OK');
      assert.equal(sentEmails.filter((m) => m.email === OWNER).length, 1);
    } finally { delete process.env.OWNER_MAIL_MAX_PER_HOUR; }
  });

  test('/api/orders: bozuk e-posta reddedilir; uzun ad ve not kırpılır; bozuk ek listesi çökertmez', async () => {
    const order = (body) => call('/api/orders', { token: TOK.A, body: { source: 'saas', tier: 'starter', ...body }, headers: ip(20) });
    assert.equal((await order({ email: 'bozuk' })).status, 400);
    assert.equal((await order({ email: `a@${'b'.repeat(300)}.co` })).status, 400);
    assert.equal((await order({ email: ['x@y.co'] })).status, 201); // metin değilse hesabın adresi yazılır
    assert.equal(db.lastOf('orders', 'insert').body[0].email, 'a@x.com');
    const r = await order({ email: 'fatura@x.com', full_name: 'A'.repeat(500), notes: 'n'.repeat(9000), phone: { a: 1 }, selectedAddons: null });
    assert.equal(r.status, 201);
    const ins = db.lastOf('orders', 'insert').body[0];
    assert.equal(ins.email, 'fatura@x.com');
    assert.equal(ins.full_name.length, 120);
    assert.equal(ins.project_notes.length, 4000);
    assert.equal(ins.customer_phone, null);
    assert.deepEqual(ins.selected_addons, []);
    // şablon siparişinde ek listesi dizi değilse 500 yerine eksiz sipariş açılır
    db.tables.templates[0].extra_services = [{ id: 1, price: 50 }];
    const t = await call('/api/orders', { token: TOK.A, body: { templateId: 't1', selectedAddons: { length: 1 } }, headers: ip(20) });
    assert.equal(t.status, 201);
    assert.equal(db.lastOf('orders', 'insert').body[0].amount, 1200);
  });

  test('sohbet: bütün ziyaretçiler için günlük toplam sınır vardır (adres değiştirerek aşılamaz)', async () => {
    process.env.CHAT_DAILY_MAX = '1';
    try {
      await call('/api/ai/chat', { body: { message: 'selam', sessionId: 'guest_all_1' }, headers: ip(40) });
      const over = await call('/api/ai/chat', { body: { message: 'selam', sessionId: 'guest_all_2' }, headers: ip(41) });
      assert.equal(over.status, 429);
      assert.equal(over.json.code, 'CHAT_DAILY_LIMIT');
    } finally { delete process.env.CHAT_DAILY_MAX; }
    assert.equal((await call('/api/ai/chat', { body: { message: 'selam', sessionId: 'guest_all_3' }, headers: ip(42) })).status, 200);
  });
});
