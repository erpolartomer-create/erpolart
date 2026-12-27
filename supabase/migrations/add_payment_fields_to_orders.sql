-- Ödeme kaydı + sipariş içeriği kolonları (orders).
--
-- Supabase Dashboard → SQL Editor'de bir kez çalıştırın. Yalnızca NULL kabul eden
-- yeni kolonlar ekler; mevcut satırlara, RLS politikalarına ve yetkilere dokunmaz.
-- Tekrar çalıştırmak zararsızdır (IF NOT EXISTS).
--
-- Backend bu kolonlar olmadan da çalışır (yoksa onlarsız yazar), ancak o durumda:
--   * başarılı işlemin PayTR numarası saklanmaz → iade için panelden aramak gerekir,
--   * aynı sipariş için ikinci tahsilat (çift ödeme) tespit edilemez,
--   * hizmet siparişinde ne satıldığı (paket, ekler, firma) kayda geçmez.

alter table public.orders
  add column if not exists paid_at            timestamptz,
  add column if not exists paytr_merchant_oid text,     -- başarılı işlemin tam merchant_oid'i (iade API'si bunu ister)
  add column if not exists paid_amount        numeric,  -- gerçekte tahsil edilen tutar (vade farkı dahil)
  add column if not exists paid_currency      text,     -- TL / USD / EUR ...
  add column if not exists installment_count  integer,  -- 0/null = tek çekim
  add column if not exists order_details      jsonb,    -- { source, tier, pages, langCount, extras[], maintenance, monthly_fee, company }
  add column if not exists customer_phone     text,
  add column if not exists lang               text;

comment on column public.orders.paytr_merchant_oid is 'Başarılı PayTR işleminin merchant_oid değeri (sipariş UUID + deneme eki). İade için gerekli.';
comment on column public.orders.paid_amount        is 'Tahsil edilen tutar (paid_currency cinsinden, vade farkı dahil). amount kolonu USD liste fiyatıdır.';
comment on column public.orders.order_details      is 'Hizmet siparişinin içeriği: kaynak, paket, sayfa sayısı, ek hizmetler, bakım, firma.';

-- Doğrulama
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'orders'
  and column_name in ('paid_at','paytr_merchant_oid','paid_amount','paid_currency','installment_count','order_details','customer_phone','lang')
order by column_name;
