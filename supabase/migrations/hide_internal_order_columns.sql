-- Siparişteki iç alanları (özel notunuz, ödeme işlem numaraları) müşterinin kendi oturumundan gizler.
--
-- Neden: "orders_owner_read" politikası giriş yapmış müşterinin kendi sipariş satırını okumasına izin
-- verir (sitedeki "siparişiniz onaylandı" bildirimi bunu kullanır). Politika satırı seçer, sütunu değil:
-- satırı okuyabilen, admin_notes ve paytr_merchant_oid dahil bütün sütunlarını okur. Site bu alanları
-- hiçbir yerde göstermez; ama tarayıcıdaki oturum bilgisiyle veritabanına doğrudan soran biri görebilir.
--
-- Ne yapar: authenticated rolünün tablo geneli okuma yetkisini kaldırır, iç alanlar dışındaki sütunlar
-- için tek tek verir. Sunucu (service_role) ve yönetim paneli etkilenmez. Tekrar çalıştırmak zararsızdır.
--
-- ÇALIŞTIRMADAN ÖNCE: Supabase projesi başka sitelerle ortak. public.orders tablosunu giriş yapmış
-- kullanıcıyla doğrudan ve "select *" ile okuyan başka bir site varsa o sorgu yetki hatası verir.
-- erpolart.com kendi okumalarını sunucu üzerinden yapar, etkilenmez.
--
-- ÇALIŞTIRDIKTAN SONRA: bir deneme siparişini panelden "Yayında" yapın; müşteri hesabıyla açık duran
-- sitede "siparişiniz onaylandı" bildirimi çıkmalı. Çıkmazsa en alttaki satırla geri alın.
--
-- Sonradan eklenen sütunlar kendiliğinden görünmez (güvenli taraf). Müşterinin görmesi gereken yeni
-- bir sütun eklerseniz bu dosyayı yeniden çalıştırın.

do $$
declare cols text;
begin
  select string_agg(quote_ident(column_name), ', ' order by ordinal_position) into cols
  from information_schema.columns
  where table_schema = 'public' and table_name = 'orders'
    and column_name not in ('admin_notes', 'paytr_merchant_oid', 'iyzico_payment_id');
  if cols is null then
    raise exception 'public.orders tablosu bulunamadı';
  end if;
  revoke select on public.orders from authenticated;
  execute format('grant select (%s) on public.orders to authenticated', cols);
end $$;

-- Doğrulama: üç iç alan listede olmamalı
select column_name
from information_schema.column_privileges
where table_schema = 'public' and table_name = 'orders'
  and grantee = 'authenticated' and privilege_type = 'SELECT'
order by column_name;

-- Geri almak için:
--   grant select on public.orders to authenticated;
