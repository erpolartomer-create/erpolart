import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import useAdminAuthStore from '../../store/adminAuthStore';
import SeaGate from '../../components/sea/SeaGate';
import PassField from '../../components/sea/PassField';
import CodeField from '../../components/sea/CodeField';
import copy from '../../locales/seaPages';
import { openSample } from '../../lib/sample';
import './admin.css';

const c = copy.tr.auth;
const HEADS = {
  password: ['Dümene geçin.', 'Bu giriş yalnızca site yöneticisi içindir.'],
  challenge: ['Doğrulama kodu', 'Doğrulama uygulamanızdaki altı haneli kodu yazın. Altıncı rakamla birlikte kendiliğinden denenir.'],
  enroll: ['İki aşamalı girişi kurun', 'Google Authenticator, 1Password gibi bir uygulamayla bu kodu okutun, sonra uygulamada çıkan altı haneyi yazın.'],
};

// Denizin üstündeki saat: Antalya'da şu an
const Watch = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20 * 1000);
    return () => clearInterval(t);
  }, []);
  const say = (o) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', ...o }).format(now);
  return (
    <p className="ad-watch">
      <time dateTime={now.toISOString()}>{say({ hour: '2-digit', minute: '2-digit' })}</time>
      <span>{say({ weekday: 'long', day: 'numeric', month: 'long' })} · Antalya</span>
    </p>
  );
};

const AdminLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('password'); // password | challenge | enroll
  const [factorId, setFactorId] = useState(null);
  const [code, setCode] = useState('');
  const [enroll, setEnroll] = useState(null); // { qr, secret }
  const navigate = useNavigate();
  // E-postadaki bağlantıyla gelen, girişten sonra o kayda gider (ProtectedRoute.jsx)
  const to = useLocation().state?.from || '/admin';
  const enter = () => navigate(to, { replace: true });
  const signedIn = useAdminAuthStore((state) => state.adminUser?.email === 'hello@erpolart.com' && !state.mfaPending);
  const adminLogin = useAdminAuthStore((state) => state.adminLogin);
  const verifyMfa = useAdminAuthStore((state) => state.verifyMfa);
  const startEnroll = useAdminAuthStore((state) => state.startEnroll);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (email !== 'hello@erpolart.com') {
      setError('Bu adresle panele girilemez.');
      setLoading(false);
      return;
    }

    try {
      const mfa = await adminLogin(email, password);
      if (mfa.step === 'challenge') {
        setFactorId(mfa.factorId);
        setStep('challenge');
      } else if (mfa.step === 'enroll') {
        // Kurulum başlatılamazsa (ör. projede TOTP kapalı) girişi engelleme
        const e2 = await startEnroll().catch(() => null);
        if (!e2) return enter();
        setFactorId(e2.factorId);
        setEnroll({ qr: e2.qr, secret: e2.secret });
        setStep('enroll');
      } else {
        enter();
      }
    } catch (err) {
      setError(/invalid login/i.test(err.message) ? 'E-posta ya da şifre yanlış.' : `Giriş yapılamadı: ${err.message || 'bilinmeyen hata'}`);
    } finally {
      setLoading(false);
    }
  };

  const checkCode = async (value) => {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      if (!/^\d{6}$/.test(value)) throw new Error('Altı haneli kodu yazın.');
      await verifyMfa(factorId, value);
      enter();
    } catch (err) {
      setError(err.message || 'Kod doğrulanamadı.');
      if (value.length === 6) setCode(''); // kod yarım dakikada değişir: kutular yenisi için boşalır
    } finally {
      setLoading(false);
    }
  };
  const handleCode = (e) => { e.preventDefault(); checkCode(code); };
  // Altıncı rakam yazılınca (ya da kod yapıştırılınca) düğmeye basmayı beklemeden denenir
  const typeCode = (value) => { setCode(value); if (value.length === 6) checkCode(value); else if (error) setError(''); };

  if (signedIn && step === 'password' && !loading) return <Navigate to={to} replace />; // oturum zaten açık

  const [title, text] = HEADS[step];
  const second = step !== 'password';
  return (
    <SeaGate title="Yönetici girişi" scene="watch" bare aside={<Watch />}>
      <p className="ad-over">Yönetim paneli</p>
      <h1>{title}</h1>
      <p className="sp-fine" style={{ marginTop: '0.8rem' }}>{text}</p>
      <ol className="ad-steps" aria-label="Giriş adımları">
        <li aria-current={second ? undefined : 'step'} data-done={second || undefined}><i>{second ? <Check size={15} strokeWidth={3} aria-hidden /> : 1}</i>Şifre</li>
        <li aria-current={second ? 'step' : undefined}><i>2</i>Doğrulama kodu</li>
      </ol>
      {step === 'password' ? (
        <form onSubmit={handleSubmit} className="sp-form">
          <label className="sp-field">{c.email}<input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <PassField label={c.pass} c={c} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p role="alert" className="sp-error">{error}</p>}
          <button type="submit" disabled={loading} className="dz-btn">{loading ? c.busy : c.doIn}</button>
          <Link to="/forgot-password" className="dz-link">{c.forgot}</Link>
          {import.meta.env.DEV && <button type="button" className="dz-link" onClick={openSample}>Örnek verilerle aç (yalnızca bu bilgisayarda)</button>}
        </form>
      ) : (
        <form onSubmit={handleCode} className="sp-form">
          {step === 'enroll' && enroll && (
            <div>
              <img src={enroll.qr} alt="İki aşamalı giriş için QR kodu" className="ad-qr" />
              <p className="sp-hint" style={{ marginTop: '0.8rem', overflowWrap: 'anywhere' }}>Kodu okutamıyorsanız bu anahtarı elle yazın: <strong>{enroll.secret}</strong></p>
            </div>
          )}
          <CodeField label="Altı haneli kod" value={code} onChange={typeCode} invalid={Boolean(error)} autoFocus />
          {error && <p role="alert" className="sp-error">{error}</p>}
          <button type="submit" disabled={loading} className="dz-btn">{loading ? c.busy : step === 'enroll' ? 'Kurulumu bitir' : 'Doğrula'}</button>
          {step === 'enroll' && <button type="button" className="dz-link" onClick={enter}>Şimdilik atla</button>}
        </form>
      )}
    </SeaGate>
  );
};

export default AdminLoginPage;
