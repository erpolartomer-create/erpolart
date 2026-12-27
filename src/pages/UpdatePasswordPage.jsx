import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LOCALES } from '../lib/locale';
import i18n from '../i18n';
import { supabase } from '../lib/supabase';
import SeaGate from '../components/sea/SeaGate';
import PassField from '../components/sea/PassField';
import copy from '../locales/seaPages';

const UpdatePasswordPage = () => {
  const c = copy[LOCALES.includes(i18n.language) ? i18n.language : 'tr'].auth;
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [expired, setExpired] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkToken = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const hash = window.location.hash;

      // Yenileme bağlantısıyla gelen bir oturum yoksa bağlantı geçersizdir: sessizce girişe atmak yerine nedenini söyleriz
      if (!session && !hash.includes('access_token=')) setExpired(true);
    };
    checkToken();
  }, []);



  const handleUpdate = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError(c.mismatch);
      return;
    }

    if (password.length < 6) {
      setError(c.min);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) throw updateError;

      setSuccess(true);

      // URL Temizliği - Hash ve parametreleri temizle
      window.history.replaceState({}, document.title, "/");

      // Güncel oturumdaki kullanıcıyı al (Rolü belirle)
      const { data: { user: updatedUser } } = await supabase.auth.getUser();

      // Oturumu Sonlandır (Linkin tekrar kullanılmasını engelle)
      await supabase.auth.signOut();

      setTimeout(() => {
        // Güvenli Yönlendirme
        if (updatedUser?.email === 'hello@erpolart.com') {
          navigate('/admin/login', { replace: true });
        } else {
          navigate('/login', { replace: true });
        }
      }, 3000);



    } catch (err) {
      console.error(err);
      setError(c.newErr);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SeaGate title={c.newTitle}>
      <h1>{c.newTitle}</h1>
      <p className="sp-fine" style={{ marginTop: '0.8rem' }} role={success || expired ? 'status' : undefined}>{success ? c.newOk : expired ? c.expired : c.newText}</p>
      {expired && !success ? (
        <div className="sp-more" style={{ marginTop: '1.4rem' }}>
          <Link to="/forgot-password" className="dz-btn">{c.again}</Link>
          <Link to="/login" className="dz-link">{c.back}</Link>
        </div>
      ) : success ? <Link to="/login" className="dz-link">{c.back}</Link> : (
        <form onSubmit={handleUpdate} className="sp-form">
          <PassField label={c.pass} c={c} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <PassField label={c.pass2} c={c} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          <p className="sp-hint">{c.min}</p>
          {error && <p role="alert" className="sp-error">{error}</p>}
          <button type="submit" disabled={loading} className="dz-btn">{loading ? c.busy : c.newDo}</button>
        </form>
      )}
    </SeaGate>
  );
};

export default UpdatePasswordPage;
