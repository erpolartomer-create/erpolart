import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import useAdminAuthStore from './store/adminAuthStore';
import { supabaseAdmin } from './lib/supabaseAdmin';
import { useTranslation } from 'react-i18next';
import { basenameFor, getLocale, LOCALES } from './lib/locale';
import { Helmet } from 'react-helmet-async';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AiVideoPage from './pages/AiVideoPage';
import NotFoundPage from './pages/NotFoundPage';
import GuidePage from './pages/GuidePage';
import { GUIDE_IDS, GUIDE_SLUGS } from './lib/slugs';

// Legal Pages
import DistanceSellingPage from './pages/legal/DistanceSellingPage';
import RefundPolicyPage from './pages/legal/RefundPolicyPage';
import PrivacyPolicyPage from './pages/legal/PrivacyPolicyPage';
import KvkkPage from './pages/legal/KvkkPage';

import useAuthStore from './store/authStore';
import { supabase } from './lib/supabase';
import ScrollToTop from './components/ScrollToTop';
import ChatBot from './components/ChatBot';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastContainer } from './components/Toast';

// Auth & Security
import ProtectedRoute from './components/ProtectedRoute';

// Giriş, ödeme, müşteri ve yönetim sayfaları yalnızca açılınca indirilir; ziyaretçinin
// yüklediği ana dosya küçük kalır. Arama motorlarına açık sayfalar bilerek doğrudan içe aktarılır
// (hazır HTML'in üstüne boş bekleme ekranı gelmesin).
const page = (load) => {
  const Page = lazy(load);
  const Lazy = (props) => <Suspense fallback={<div className="min-h-screen" />}><Page {...props} /></Suspense>;
  return Lazy;
};
const OrderSuccessPage = page(() => import('./pages/OrderSuccessPage'));
const OrderCancelPage = page(() => import('./pages/OrderCancelPage'));
const ProposalPage = page(() => import('./pages/ProposalPage'));
const OrderPage = page(() => import('./pages/OrderPage'));
const PaymentResultPage = page(() => import('./pages/PaymentResultPage'));
const AuthPage = page(() => import('./pages/AuthPage'));
const AdminLoginPage = page(() => import('./pages/admin/AdminLoginPage'));
const CustomerDashboard = page(() => import('./pages/CustomerDashboard'));
const AccountSettings = page(() => import('./pages/AccountSettings'));
const AdminLayout = page(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = page(() => import('./pages/admin/AdminDashboard'));
const AdminOrders = page(() => import('./pages/admin/AdminOrders'));
const AdminTemplates = page(() => import('./pages/admin/AdminTemplates'));
const AdminMessages = page(() => import('./pages/admin/AdminMessages'));
const AdminOffers = page(() => import('./pages/admin/AdminOffers'));
const AdminCustomers = page(() => import('./pages/admin/AdminCustomers'));
const AdminSettings = page(() => import('./pages/admin/AdminSettings'));
const AdminChatDashboard = page(() => import('./pages/admin/AdminChatDashboard'));
const ForgotPasswordPage = page(() => import('./pages/ForgotPasswordPage'));
const UpdatePasswordPage = page(() => import('./pages/UpdatePasswordPage'));

// Eski "çalışma alanı" adresi: marka formu ve değişiklik istekleri artık sipariş sayfasında
const OldWorkspace = () => <Navigate to={`/order-success/${useParams().id}`} replace />;

function App() {
  const { i18n } = useTranslation();

  useEffect(() => {
    // Site tek görünümlüdür (deniz tasarımı koyu zeminlidir); açık tema kaldırıldı
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    document.documentElement.lang = i18n.language || getLocale();
  }, [i18n.language]);

  useEffect(() => {
    const recoverSession = async () => {
      // 1. Müşteri Oturumu Kurtar
      const { data: { session } } = await supabase.auth.getSession();
      useAuthStore.getState().setUser(session?.user ?? null);

      // 2. Admin Oturumu Kurtar
      const { data: { session: adminSession } } = await supabaseAdmin.auth.getSession();
      // İki aşamalı doğrulama yarım kaldıysa panel açılmasın (setAdmin'den ÖNCE hesaplanır)
      if (adminSession) await useAdminAuthStore.getState().refreshMfa().catch(() => {});
      useAdminAuthStore.getState().setAdmin(adminSession?.user ?? null);
    };
    recoverSession();

    // Müşteri Oturum Dinleyicisi
    const { data: { subscription: authSub } } = supabase.auth.onAuthStateChange((_event, session) => {
      useAuthStore.getState().setUser(session?.user ?? null);
    });

    // Admin Oturum Dinleyicisi
    // Oturum başka bir sekmede açılır ya da yenilenirse iki aşamalı doğrulamanın durumu da yeniden hesaplanır;
    // yoksa yalnızca şifreyle açılmış oturum paneli gösterebilirdi (asıl koruma sunucuda: aal2 olmayan istek reddedilir).
    // Supabase bu dinleyicinin içinden kendi çağrılarının beklenmesini istemez (kilitlenir): bir sonraki tura bırakılır.
    const { data: { subscription: adminSub } } = supabaseAdmin.auth.onAuthStateChange((_event, session) => {
      const store = useAdminAuthStore.getState();
      if (!session) return store.setAdmin(null);
      setTimeout(async () => {
        await store.refreshMfa().catch(() => {});
        store.setAdmin(session.user);
      }, 0);
    });

    return () => {
      authSub.unsubscribe();
      adminSub.unsubscribe();
    };
  }, []);

  return (
    <ErrorBoundary>
      {/* Sayfanın dili her sayfada <html lang> olarak durur. Yalnızca Layout yazdığında, giriş / kayıt / panel / bulunamadı
          gibi Layout dışındaki sayfalara geçilince silinip boş kalıyordu (ekran okuyucular dili bilemiyordu). */}
      <Helmet><html lang={LOCALES.includes(i18n.language) ? i18n.language : getLocale()} /></Helmet>
      {/* Dil öneki (/en, /de) yönlendiricinin tabanıdır: içerideki tüm bağlantılar öneksiz yazılır */}
      <Router basename={basenameFor(getLocale())}>
        <ScrollToTop />
        <ChatBot />
        <ToastContainer />
        <Routes>
        {/* Web Sitesi Akışı (Public & Customer) */}
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="projects" element={<ProjectsPage />} />
          {/* Kaldırılan örnek proje sayfaları → projeler */}
          <Route path="projects/:id" element={<Navigate to="/projects" replace />} />
          <Route path="ai-video" element={<AiVideoPage />} />
          {/* Kaldırılan hizmet sayfaları → ana sayfa (eski linkler 404 vermesin) */}
          <Route path="saas/*" element={<Navigate to="/" replace />} />
          <Route path="ai-automations" element={<Navigate to="/" replace />} />
          {/* Hazır şablon satışı kaldırıldı: eski adresler özel proje sayfasına gider */}
          <Route path="templates/*" element={<Navigate to="/projects" replace />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          {/* Rehberler: adresi dile göre değişir (lib/slugs.js) */}
          {GUIDE_IDS.map((id) => <Route key={id} path={GUIDE_SLUGS[id][getLocale()]} element={<GuidePage id={id} />} />)}
          <Route path="order-success/:id" element={<OrderSuccessPage />} />
          <Route path="workspace/:id" element={<OldWorkspace />} />
          <Route path="order-cancel" element={<OrderCancelPage />} />
          <Route path="proposal/:id" element={<ProposalPage />} />
          <Route path="order" element={<ProtectedRoute><OrderPage /></ProtectedRoute>} />
          <Route path="checkout/:id" element={<ProtectedRoute><OrderPage /></ProtectedRoute>} />
          <Route path="checkout/proposal/:id" element={<ProtectedRoute><OrderPage /></ProtectedRoute>} />
          <Route path="payment-result" element={<PaymentResultPage />} />
          
          {/* Legal Pages */}
          <Route path="mesafeli-satis-sozlesmesi" element={<DistanceSellingPage />} />
          <Route path="iptal-ve-iade-kosullari" element={<RefundPolicyPage />} />
          <Route path="gizlilik-politikasi" element={<PrivacyPolicyPage />} />
          <Route path="kvkk-metni" element={<KvkkPage />} />

          {/* Müşteri Dash (Opsiyonel/Gizlenebilir) */}
          <Route path="dashboard" element={<ProtectedRoute><CustomerDashboard /></ProtectedRoute>} />
          {/* "Siparişlerim" ile "Hesabım" aynı listeyi gösteriyordu: tek sayfa kaldı, eski adres oraya gider */}
          <Route path="my-purchases" element={<Navigate to="/dashboard" replace />} />
          <Route path="account" element={<ProtectedRoute><AccountSettings /></ProtectedRoute>} />
        </Route>

        {/* Müşteri Giriş/Kayıt */}
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/update-password" element={<UpdatePasswordPage />} />

        {/* Admin Giriş (Tamamen Ayrıştırılmış) */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Admin Dashboard (Protected - Admin Only Session) */}
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="templates" element={<AdminTemplates />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="offers" element={<AdminOffers />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="chat" element={<AdminChatDashboard />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
