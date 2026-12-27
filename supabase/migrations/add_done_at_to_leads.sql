-- Talebin "cevaplandı" işareti (leads).
--
-- Supabase Dashboard → SQL Editor'de bir kez çalıştırın. Yalnızca NULL kabul eden yeni bir
-- kolon ekler; mevcut satırlara, RLS politikalarına ve yetkilere dokunmaz.
-- Tekrar çalıştırmak zararsızdır (IF NOT EXISTS).
--
-- Panel bu kolon olmadan da çalışır; o durumda işaret yalnızca işaretlediğiniz tarayıcıda durur,
-- telefondan girince aynı talep yine "bekliyor" görünür (src/store/adminDataStore.js → markLead).

alter table public.leads
  add column if not exists done_at timestamptz;

comment on column public.leads.done_at is 'Yönetici talebi cevaplandı olarak işaretlediğinde yazılan an. Boşsa talep bekliyordur.';

-- Doğrulama
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'leads' and column_name = 'done_at';
