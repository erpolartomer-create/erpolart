import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { TRY_PER_USD } from '../data/webPricing';

// Şablonlar sayfa başına bir kez çekilir; bileşenler arası paylaşılır.
let templatesPromise = null;

const mapTemplate = (t) => ({
  ...t,
  preview_image: t.image_url || t.preview_image,
  short_pitch: t.short_pitch || t.description,
});

// Derleme sırasındaki HTML üretimi (prerender) şablonları önceden verir; böylece ilk
// çizimde kartlar ve fiyatlar HTML'de yer alır. Tarayıcıda çağrılmaz.
let seeded = null;
export const seedTemplates = (list) => {
  seeded = (list || []).filter((t) => t.project_code === 'erpolart').map(mapTemplate);
  templatesPromise = Promise.resolve(seeded);
};
export const getSeededTemplate = (id) => seeded?.find((t) => String(t.id) === String(id)) || null;

const loadTemplates = () => {
  if (!templatesPromise) {
    templatesPromise = supabase
      .from('templates')
      .select('*')
      .eq('project_code', 'erpolart')
      .then(({ data, error }) => {
        if (error) throw error;
        return (data || []).map(mapTemplate);
      })
      .catch((err) => {
        templatesPromise = null; // sonraki denemede yeniden çek
        console.error('Error fetching templates:', err);
        return [];
      });
  }
  return templatesPromise;
};

export const useTemplates = () => {
  const [templates, setTemplates] = useState(seeded || []);
  const [loading, setLoading] = useState(!seeded);

  useEffect(() => {
    let alive = true;
    loadTemplates().then((list) => {
      if (!alive) return;
      setTemplates(list);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  return { templates, loading };
};

// Fiyatı sayfa diline göre biçimlendirir: Türkçede sabit ₺ (TRY_PER_USD), diğer dillerde $.
// Günlük kura bağlı değildir; ödeme sayfası ve sunucu aynı sabiti kullanır.
export const usePriceFormatter = (lang) => (price) => {
  const usd = parseFloat(String(price ?? '').replace(/[^0-9.]/g, '')) || 0;
  const l = String(lang || '');
  if (l.startsWith('tr')) return `₺${Math.round(usd * TRY_PER_USD).toLocaleString('tr-TR')}`;
  // Almancada binlik ayırıcı noktadır: "$1,360" orada 1 dolar 36 sent diye okunur
  return `$${usd.toLocaleString(l.startsWith('de') ? 'de-DE' : 'en-US')}`;
};
