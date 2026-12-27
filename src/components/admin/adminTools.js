import { useSyncExternalStore } from 'react';
import { useSearchParams } from 'react-router-dom';

// Açık kayıt ve seçili süzgeç adreste durur: geri düğmesi kapatır, bağlantısı başka yerden de açılır.
//   const [query, setQuery] = useQuery() · setQuery({ talep: id, liste: null }) → null olan adresten silinir
export const useQuery = () => {
  const [query, set] = useSearchParams();
  return [query, (fields, opts) => set((old) => {
    const next = new URLSearchParams(old);
    Object.entries(fields).forEach(([k, v]) => { if (v) next.set(k, v); else next.delete(k); });
    return next;
  }, opts)];
};
export const useOpen = (key) => {
  const [query, set] = useQuery();
  return [query.get(key), (value, opts) => set({ [key]: value }, opts)];
};

// Liste ile ayrıntının yan yana sığdığı genişlik (admin.css ile aynı sınır)
const wide = window.matchMedia('(min-width: 1000px)');
const watch = (fn) => { wide.addEventListener('change', fn); return () => wide.removeEventListener('change', fn); };
export const useWide = () => useSyncExternalStore(watch, () => wide.matches);

// Metni dosya olarak indirir (Excel için: data/crm.js → csv)
export const download = (name, text) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
