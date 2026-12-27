import { useState } from 'react';
import { Link } from 'react-router-dom';
import { originUrl, LOCALES } from '../lib/locale';
import i18n from '../i18n';
import { supabase } from '../lib/supabase';
import SeaGate from '../components/sea/SeaGate';
import copy from '../locales/seaPages';

const ForgotPasswordPage = () => {
  const c = copy[LOCALES.includes(i18n.language) ? i18n.language : 'tr'].auth;
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleResetRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: originUrl(`/update-password?lang=${i18n.language}`),
      });

      if (resetError) throw resetError;

      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError(c.forgotErr);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SeaGate title={c.forgot}>
      <h1>{c.forgotTitle}</h1>
      <p className="sp-fine" style={{ marginTop: '0.8rem' }} role={success ? 'status' : undefined}>{success ? c.forgotOk : c.forgotText}</p>
      {!success && (
        <form onSubmit={handleResetRequest} className="sp-form">
          <label className="sp-field">{c.email}<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          {error && <p role="alert" className="sp-error">{error}</p>}
          <button type="submit" disabled={loading} className="dz-btn">{loading ? c.busy : c.forgotDo}</button>
        </form>
      )}
      <Link to="/login" className="dz-link">{c.back}</Link>
    </SeaGate>
  );
};

export default ForgotPasswordPage;
