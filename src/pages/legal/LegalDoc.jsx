import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Seo } from '../../components/sea/SeaParts';

/* eslint-disable react/prop-types */

// Yasal metinlerin ortak sayfası: başlık, tarih, bölümler
const LegalDoc = ({ title, updated, desc, children }) => {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <article className="sp-text sp-doc">
      <Seo title={`${title} | ErpolArt`} desc={desc} />
      <Helmet><meta name="robots" content="index, follow" /></Helmet>
      <h1>{title}</h1>
      <p>{updated}</p>
      {children}
    </article>
  );
};

export default LegalDoc;
