import { create } from 'zustand';
import { LOCALES, localizedPath, originUrl } from '../lib/locale';
import i18n from '../i18n';
import { supabase } from '../lib/supabase';
import copy from '../locales/seaPages';

const ADMIN_EMAIL = 'hello@erpolart.com';
const lang = () => (LOCALES.includes(i18n.language) ? i18n.language : 'tr');
// Hata metinleri sayfanın dilindedir (locales/seaPages.js → auth.err); sunucunun ham iletisi müşteriye gösterilmez
const words = () => copy[lang()].auth.err;
const translateAuthError = (message = '') => {
  const e = words();
  const has = (...parts) => parts.some((p) => message.includes(p));
  if (has('Invalid login credentials')) return e.invalid;
  if (has('Email not confirmed')) return e.unconfirmed;
  if (has('User already registered')) return e.exists;
  if (has('Password should be at least')) return e.short;
  if (has('Unable to validate email address')) return e.email;
  if (has('rate limit', 'over_email_send_rate_limit', 'Email rate limit')) return e.rate;
  if (has('signup is disabled')) return e.disabled;
  if (has('Too many requests')) return e.many;
  if (has('Network request failed', 'Failed to fetch', 'NetworkError')) return e.network;
  if (message) console.warn('Oturum hatası:', message);
  return e.generic;
};

const useAuthStore = create((set) => ({
  user: null,
  loading: false,
  isInitialized: false,
  error: null,

  setUser: (user) => set({ user, isInitialized: true, loading: false }),
  clearError: () => set({ error: null }),

  // Müşteri Girişi (Admin bu kapıdan giremez)
  login: async (email, password) => {
    set({ loading: true, error: null });
    if (email.trim().toLowerCase() === ADMIN_EMAIL) {
      const msg = copy[lang()].auth.admin;
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      set({ error: translateAuthError(error.message), loading: false });
      throw error;
    }
    set({ user: data.user, loading: false, isInitialized: true });
  },

  register: async (name, email, password) => {
    set({ loading: true, error: null });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name, lang: i18n.language },
        emailRedirectTo: originUrl(`/auth?verified=true&lang=${i18n.language}`),
      }
    });
    if (error) {
      set({ error: translateAuthError(error.message), loading: false });
      throw error;
    }
    // Kayıtlı bir adresle yeniden kayıt: Supabase hata vermez, kimliksiz boş bir kullanıcı döndürür ve e-posta göndermez.
    // "E-postanıza bakın" demek müşteriyi boşuna bekletirdi.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0 && !data.session) {
      const err = new Error('User already registered');
      set({ error: translateAuthError(err.message), loading: false });
      throw err;
    }
    // Email onayı devre dışıysa session hemen döner → kullanıcı zaten giriş yapmış
    if (data.session) {
      set({ user: data.user, loading: false, isInitialized: true });
    } else {
      set({ loading: false });
    }
    return data;
  },

  // Müşteri çıkışı: müşteri kendi dilindeki giriş sayfasına döner
  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, error: null, isInitialized: true, loading: false });
    window.location.href = localizedPath('/login', lang());
  }
}));

export default useAuthStore;
