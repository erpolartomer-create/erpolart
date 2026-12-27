/* eslint-disable react/prop-types */
import { Navigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useAdminAuthStore from '../store/adminAuthStore';
import { AFTER_LOGIN, keep } from '../lib/keep';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const location = useLocation();
  const { user, isInitialized } = useAuthStore();
  const { adminUser, isAdminInitialized, mfaPending } = useAdminAuthStore();

  if (adminOnly) {
    if (!isAdminInitialized) return null; // F5 sorununu çözer
    return adminUser?.email === 'hello@erpolart.com' && !mfaPending ? children : <Navigate to="/admin/login" state={{ from: location }} replace />;
  }
  
  if (!isInitialized) return null;
  if (!user) {
    // Google girişi ve e-posta doğrulaması sayfayı baştan açar (doğrulama yeni sekmede): dönülecek yol tarayıcıda saklanır
    keep(AFTER_LOGIN, location.pathname + location.search);
    // Sipariş verirken gelen kişi çoğunlukla ilk kez geliyordur: hesap açma formu açılır (girişe tek tıkla geçilir)
    const buying = /^\/(order|checkout)(\/|$)/.test(location.pathname);
    return <Navigate to={buying ? '/register' : '/login'} state={{ from: location }} replace />;
  }
  return children;
};

export default ProtectedRoute;
