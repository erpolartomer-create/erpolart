import { Component } from 'react';
import { getLocale, localizedPath } from '../lib/locale';
import { EMAIL, PHONE, PHONE_HREF } from '../data/contact';
import './sea/sea.css';
import './sea/sea-page.css';

// Uygulama çökünce görünen ekran. Yönlendirici, çeviri ve 3B sahne de çökmüş olabilir;
// bu yüzden hiçbirine dayanmaz: düz bağlantı, kendi metinleri, hareketsiz deniz.
const TEXT = {
  tr: ['Sayfa açılamadı.', 'Beklenmedik bir hata oldu. Sayfayı yenilemek çoğu zaman yeterlidir. Sürerse bizi arayın ya da yazın.', 'Sayfayı yenile', 'Ana sayfaya dön'],
  en: ['This page could not open.', 'Something unexpected went wrong. Reloading the page usually fixes it. If it does not, call or write to us.', 'Reload the page', 'Back to the homepage'],
  de: ['Die Seite konnte nicht geöffnet werden.', 'Es ist ein unerwarteter Fehler aufgetreten. Meist hilft es, die Seite neu zu laden. Falls nicht, rufen oder schreiben Sie uns.', 'Seite neu laden', 'Zur Startseite'],
};

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    // eslint-disable-next-line react/prop-types
    if (!this.state.hasError) return this.props.children;

    const locale = getLocale();
    const [title, text, reload, home] = TEXT[locale];
    return (
      <div className="dz dz-page">
        <main className="sp-crash" role="alert">
          <h1>{title}</h1>
          <p className="dz-lead">{text}</p>
          <div className="dz-row">
            <button type="button" className="dz-btn" onClick={() => window.location.reload()}>{reload}</button>
            <a href={localizedPath('/', locale)} className="dz-link">{home}</a>
          </div>
          <p><a href={PHONE_HREF}>{PHONE}</a><br /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        </main>
      </div>
    );
  }
}
