// Sitede görünen fiyat ile sunucunun tahsil ettiği fiyat aynı kuraldan çıkmalı.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as web from '../../src/data/webPricing.js';
import * as api from '../src/config/pricing.js';

test('site ve sunucu fiyatları birebir aynı', () => {
  for (let p = 1; p <= 20; p += 1) {
    assert.equal(web.getBasePrice(p), api.projectsBasePrice(p), `${p} sayfa`);
    assert.equal(web.getTier(p), api.projectsTier(p), `${p} sayfa paketi`);
    if (p > 1) assert.ok(web.getBasePrice(p) > web.getBasePrice(p - 1), `${p} sayfa öncekinden pahalı olmalı`);
  }
  assert.deepEqual(web.EXTRA_PRICES, { ...api.PROJECTS_EXTRAS });
  assert.equal(web.TRY_PER_USD, api.TRY_PER_USD);
  assert.deepEqual(web.MAINT, { ...api.PROJECTS_MAINT });
  assert.equal(api.computeServiceTotal({ source: 'projects', pages: 5, extras: ['reservation', 'multilang'], langCount: 3 }), 430 + 250 + 120);
});
