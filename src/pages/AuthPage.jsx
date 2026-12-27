import { useState, useEffect } from 'react';
import { originUrl, LOCALES } from '../lib/locale';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../store/authStore';
import { supabase } from '../lib/supabase';
import SeaGate from '../components/sea/SeaGate';
import PassField from '../components/sea/PassField';
import copy from '../locales/seaPages';
import { AFTER_LOGIN, drop, keptPath } from '../lib/keep';

const AuthPage = () => {
  const { t, i18n } = useTranslation();
  const c = copy[LOCALES.includes(i18n.language) ? i18n.language : 'tr'].auth;
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login, register, loading, error, clearError, user } = useAuthStore();

  // Adres belirler: /register hesap açma, /login ve /auth giriş (paylaşılan bağlantı doğru formu açsın)
  const isLogin = location.pathname !== '/register';
  const [isRegistered, setIsRegistered] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');

  // Giriş sonrası dönülecek yol: router state → tarayıcıda saklanan yol (Google girişi, yeni sekmede doğrulama) → '/'
  // Sayfa açılırken BİR KEZ okunur. Her çizimde yeniden okunursa, kayıt silindikten sonraki ilk çizimde '/' çıkar,
  // yönlendirme bir kez daha çalışır ve müşteri siparişi yerine ana sayfaya düşer (doğrulama dönüşünde görüldü).
  const [from] = useState(() => {
    const st = location.state?.from;
    return (st ? (st.pathname || '/') + (st.search || '') : null) || keptPath(AFTER_LOGIN) || '/';
  });
  // Sipariş verirken gelen müşteri: neden giriş istendiğini ve seçiminin durduğunu söyleriz
  const buying = /^\/(order|checkout)(\/|\?|$)/.test(from);

  const clearStoredRedirect = () => drop(AFTER_LOGIN);

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: originUrl(from), // Giriş sonrası yönlenecek sayfa
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    });
    if (error) console.error(t('auth.loginErrorPrefix'), error.message);
  };

  // E-posta doğrulama bağlantısı müşteriyi girişli getirir: oturum kapatılmaz, kaldığı yere (siparişine) devam eder.
  // Bağlantı başka bir tarayıcıda açıldıysa oturum gelmez; o zaman doğrulandığı yazar ve giriş formu görünür.
  useEffect(() => {
    if (searchParams.get('verified') === 'true') setIsVerified(true);
  }, [searchParams]);

  // Giriş yapmış kullanıcı bu sayfada durmaz (Google dönüşü ve e-posta doğrulaması dahil)
  useEffect(() => {
    if (user) {
      clearStoredRedirect();
      navigate(from || '/', { replace: true });
    }
  }, [user, navigate, from]);

  const switchMode = () => {
    navigate(isLogin ? '/register' : '/login', { replace: true, state: location.state });
    setIsRegistered(false);
    clearError();
    setLocalError('');
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setLocalError('');

    if (isLogin && email.trim().toLowerCase() === 'hello@erpolart.com') {
      setLocalError(c.admin);
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setLocalError(c.mismatch);
      return;
    }

    try {
      if (isLogin) {
        await login(email, password);
        clearStoredRedirect();
        navigate(from, { replace: true });
      } else {
        const data = await register(name, email, password);
        if (data?.session) {
          // Email onayı devre dışı → kullanıcı zaten giriş yapmış
          clearStoredRedirect();
          navigate(from, { replace: true });
        } else {
          setIsRegistered(true);
        }
      }
    } catch {
      // error is set in store
    }
  };

  const displayError = localError || error;

  const sent = isRegistered;
  return (
    <SeaGate title={isLogin ? c.doIn : c.doUp}>
      <h1>{sent ? c.checkTitle : isLogin ? c.in : c.up}</h1>
      {sent ? (
        <>
          <p className="dz-lead">{c.checkText} <strong>{email}</strong></p>
          {buying && <p className="sp-fine" style={{ marginTop: '0.8rem' }}>{c.checkBuying}</p>}
          <button type="button" className="dz-link" onClick={switchMode}>{c.back}</button>
        </>
      ) : (
        <>
          <p className="sp-fine" style={{ marginTop: '0.8rem' }} role={isVerified ? 'status' : undefined}>{isVerified ? c.verified : buying ? c.buying : isLogin ? c.inText : c.upText}</p>
          <button type="button" onClick={handleGoogleLogin} className="dz-btn sp-ghost" style={{ width: '100%', marginTop: '1.4rem' }}>{c.google}</button>
          <p className="sp-or">{c.or}</p>
          <form onSubmit={handleSubmit} className="sp-form" style={{ marginTop: '1rem' }}>
            {!isLogin && <label className="sp-field">{c.name}<input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>}
            <label className="sp-field">{c.email}<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <PassField label={c.pass} c={c} autoComplete={isLogin ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
            {!isLogin && <PassField label={c.pass2} c={c} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />}
            {!isLogin && <p className="sp-hint">{c.min}</p>}
            {displayError && <p role="alert" className="sp-error">{displayError}</p>}
            <button type="submit" disabled={loading} className="dz-btn">{loading ? c.busy : isLogin ? c.doIn : c.doUp}</button>
          </form>
          <div className="sp-more">
            <button type="button" className="dz-link" onClick={switchMode}>{isLogin ? c.toUp : c.toIn} {isLogin ? c.doUp : c.doIn}</button>
            {isLogin && <Link to="/forgot-password" className="dz-link">{c.forgot}</Link>}
          </div>
          <p className="sp-hint" style={{ marginTop: '0.6rem' }}>{c.legal[0]}<Link to="/mesafeli-satis-sozlesmesi" className="underline">{c.legal[1]}</Link>{c.legal[2]}<Link to="/gizlilik-politikasi" className="underline">{c.legal[3]}</Link>{c.legal[4]}</p>
        </>
      )}
    </SeaGate>
  );
};

export default AuthPage;
