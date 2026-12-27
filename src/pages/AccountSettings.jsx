import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../store/authStore';
import PassField from '../components/sea/PassField';
import copy from '../locales/seaPages';
import { supabase } from '../lib/supabase';

const AccountSettings = () => {
  const { t, i18n } = useTranslation();
  const { user, setUser } = useAuthStore();

  const [name, setName] = useState(user?.user_metadata?.full_name || user?.name || '');
  const [email] = useState(user?.email || ''); // Email is read-only
  const [newPassword, setNewPassword] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isGoogleUser = user?.app_metadata?.provider === 'google';

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const { data, error: updateError } = await supabase.auth.updateUser({
        data: { full_name: name }
      });

      if (updateError) throw updateError;

      // Update global store
      setUser(data.user);
      setSuccess(t('account.updateSuccess'));
    } catch (err) {
      console.error('Profile update error:', err);
      setError(err.message || t('account.updateError'));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (loading || isGoogleUser) return;
    if (!newPassword || newPassword.length < 6) {
      setError(t('account.passwordMinLength'));
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) throw updateError;

      setSuccess(t('account.passwordUpdateSuccess'));
      setNewPassword('');
    } catch (err) {
      console.error('Password update error:', err);
      setError(err.message || t('account.passwordUpdateError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sp-mine">
      <Helmet>
        <title>{`${t('account.title')} | ErpolArt`}</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <h1>{t('account.title')}</h1>
      <p className="dz-lead">{t('account.subtitle')}</p>
      {success && <p className="sp-note" role="status">{success}</p>}
      {error && <p className="sp-note sp-error" role="alert">{error}</p>}

      <section className="sp-pair">
        <h2>{t('account.profile')}</h2>
        <form onSubmit={handleProfileUpdate} className="sp-form">
          <label className="sp-field sp-full">{t('account.fullName')}<input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <div className="sp-full">
            <label className="sp-field">{t('account.email')}<input type="email" value={email} readOnly aria-describedby="email-sabit" /></label>
            <p id="email-sabit" className="sp-hint">{t('account.emailLockHint')}</p>
          </div>
          <button type="submit" disabled={loading} className="dz-btn sp-full">{loading ? t('account.saving') : t('account.saveChanges')}</button>
        </form>
      </section>

      <section className="sp-pair">
        <h2>{t('account.changePassword')}</h2>
        {isGoogleUser ? <p className="sp-hint">{t('account.googleAuthHint')}</p> : (
          <form onSubmit={handlePasswordUpdate} className="sp-form">
            <div className="sp-full"><PassField label={t('account.newPassword')} c={(copy[i18n.language] || copy.tr).auth} autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></div>
            <button type="submit" disabled={loading} className="dz-btn sp-ghost sp-full">{loading ? t('account.updating') : t('account.updatePassword')}</button>
          </form>
        )}
      </section>
    </div>
  );
};

export default AccountSettings;
