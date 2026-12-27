import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Languages, Pencil, Plus, Trash2, X } from 'lucide-react';
import API from '../../services/api';
import { uploadToStorage } from '../../services/storageService';
import { toast } from '../../components/Toast';
import { Confirm, Page } from '../../components/admin/AdminParts';

/* eslint-disable react/prop-types */

// Seçilebilen teknolojiler ve özellikler (formda çoğaltılabilir)
const TECH_OPTIONS = ['React', 'Next.js', 'Tailwind CSS', 'Framer Motion', 'Node.js', 'Supabase', 'Three.js', 'n8n', 'Make.com', 'OpenAI API', 'Resend', 'Stripe'];
const DEFAULT_FEATURE_OPTIONS = [
  'AI-Powered Dashboard',
  'Automated Lead & CRM System',
  'SaaS Platform Architecture',
  'Real-Time Analytics Panel',
  'Multi-Language Interface',
  'Secure Cloud Infrastructure',
  'E-Commerce & Payment Integration',
  'Online Booking & Appointment',
  'Full SEO Optimization Suite',
  'Mobile-First Responsive Design',
  'Powerful Admin Control Panel',
  'Smart Blog & Content System',
  'API Integration & Webhooks',
  'Email & Notification Automation',
  'Premium Animations & Motion UI',
  'Custom Branding & Identity System',
];

// Eski kayıtlarda kalmış, artık gösterilmeyen özellik adları
const GHOST_LIST = [
  'Service Menu', 'Gallery', 'Admin Panel', 'Blog', 'Dark Mode', 'Metadata', 'Architecture', 'Clinic', 'Appointment Logic', 'CMS', 'Native Content', 'Unified Management', 'Visual Asset Engine'
];

const emptyForm = {
  templateId: '',
  name: '',
  category: '',
  price: '',
  tier: 1,
  status: 'available',
  is_sold: false,
  short_pitch: { tr: '', en: '', de: '' },
  core_breakdown: { tr: '', en: '', de: '' },
  previewImage: '',
  techStack: '',
  features: '',
  demoUrl: '',
  structure_type: 'One Page',
  pages_info: '',
  extra_services: [],
};

const LANGS = { tr: 'Türkçe', en: 'İngilizce', de: 'Almanca' };
const TIERS = { 1: 'Kurumsal', 2: 'Pro', 3: 'Premium', 4: 'Platinum' };
const split = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

// Üç dilde yazılan uzun metin; Türkçesinden diğerleri çevrilir
const Texts = ({ field, title, form, rows, busy, onChange, onTranslate }) => (
  <div className="sp-full">
    <div className="ad-label"><p>{title}</p><button type="button" className="dz-link" disabled={busy} onClick={() => onTranslate(field)}><Languages size={18} aria-hidden /> {busy ? 'Çevriliyor…' : 'Türkçesinden çevir'}</button></div>
    <div className="sp-form" style={{ marginTop: '0.4rem' }}>
      {Object.entries(LANGS).map(([l, name]) => (
        <label key={l} className={`sp-field${l === 'tr' ? ' sp-full' : ''}`}>{name}<textarea name={`${field}.${l}`} rows={rows} value={form[field][l]} onChange={onChange} /></label>
      ))}
    </div>
  </div>
);

const AdminTemplates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploadError, setUploadError] = useState(null);
  const [removing, setRemoving] = useState(null); // silinmesi sorulan şablon
  const [failed, setFailed] = useState(false); // liste yüklenemedi
  const [customTech, setCustomTech] = useState('');
  const [isTranslating, setIsTranslating] = useState({ short_pitch: false, core_breakdown: false });
  const [isTranslatingServices, setIsTranslatingServices] = useState(false);
  const [featurePool, setFeaturePool] = useState(DEFAULT_FEATURE_OPTIONS);
  const [newFeatureName, setNewFeatureName] = useState('');
  const [newFeatureEN, setNewFeatureEN] = useState('');
  const [newFeatureDE, setNewFeatureDE] = useState('');
  const [isTranslatingFeature, setIsTranslatingFeature] = useState(false);
  const [isTranslatingAllFeatures, setIsTranslatingAllFeatures] = useState(false);
  // EN → { tr, de } translation map for custom features added this session
  const [featureTranslations, setFeatureTranslations] = useState({});

  // Tracks whether the form pushed a history entry so back-button closes modal
  const formOpenRef = useRef(false);

  const closeForm = () => {
    formOpenRef.current = false;
    setShowForm(false);
    if (window.history.state?.adminFormOpen) {
      window.history.back();
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      if (formOpenRef.current) {
        formOpenRef.current = false;
        setShowForm(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [techPool, setTechPool] = useState(TECH_OPTIONS);

  const fetchTemplates = async () => {
    try {
      const { data } = await API.get('/templates');
      setTemplates(data || []);
      setFailed(false);
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTemplates(); }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [field, lang] = name.split('.');
      setForm({
        ...form,
        [field]: { ...form[field], [lang]: value }
      });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleTranslate = async (field) => {
    const sourceText = form[field].tr;
    if (!sourceText) { toast.warning('Önce Türkçe alanını doldurun.'); return; }

    setIsTranslating(prev => ({ ...prev, [field]: true }));
    try {
      const { data } = await API.post('/ai/translate', {
        text: sourceText,
        targetLanguages: ['en', 'de']
      });

      if (data.translations) {
        setForm(prev => ({
          ...prev,
          [field]: {
            ...prev[field],
            en: data.translations.en || prev[field].en,
            de: data.translations.de || prev[field].de,
          }
        }));
      }
    } catch (err) {
      console.error("Translation Error: Backend unreachable", err);
      toast.error('Çeviri şu an yapılamıyor.');
    } finally {
      setIsTranslating(prev => ({ ...prev, [field]: false }));
    }
  };

  const handleTranslateServices = async () => {
    setIsTranslatingServices(true);
    try {
      const updatedServices = await Promise.all(
        form.extra_services.map(async (service) => {
          if (!service.name) return service;
          try {
            const { data } = await API.post('/ai/translate', {
              text: service.name,
              targetLanguages: ['en', 'de']
            });
            return {
              ...service,
              name_en: data.translations?.en || service.name_en,
              name_de: data.translations?.de || service.name_de,
            };
          } catch (err) {
            console.error("Service translation failed:", err);
            return service;
          }
        })
      );
      setForm(prev => ({ ...prev, extra_services: updatedServices }));
    } catch (err) {
      console.error(err);
      toast.error('Ek hizmetler çevrilemedi.');
    } finally {
      setIsTranslatingServices(false);
    }
  };

  const toggleOption = (listName, option) => {
    const currentList = form[listName].split(',').map(s => s.trim()).filter(Boolean);
    let newList;
    if (currentList.includes(option)) {
      newList = currentList.filter(item => item !== option);
    } else {
      newList = [...currentList, option];
    }
    setForm({ ...form, [listName]: newList.join(', ') });
  };

  const hardWipeFields = (field) => {
    setForm(prev => ({ ...prev, [field]: '' }));
  };

  const addTechToPool = (name) => {
    if (!name.trim()) return;
    const trimmed = name.trim();
    if (!techPool.some(t => t.toLowerCase() === trimmed.toLowerCase())) {
      setTechPool(prev => [...prev, trimmed]);
    }
    setCustomTech('');
  };

  const translateNewFeature = async () => {
    if (!newFeatureName.trim()) return;
    setIsTranslatingFeature(true);
    try {
      const { data } = await API.post('/ai/translate', {
        text: newFeatureName,
        targetLanguages: ['en', 'de'],
      });
      if (data.translations) {
        setNewFeatureEN(data.translations.en || '');
        setNewFeatureDE(data.translations.de || '');
      }
    } catch {
      toast.error('Çeviri yapılamadı.');
    } finally {
      setIsTranslatingFeature(false);
    }
  };

  const addFeatureToPool = () => {
    const enLabel = newFeatureEN.trim() || newFeatureName.trim();
    if (!enLabel) return;
    if (!featurePool.some(f => f.toLowerCase() === enLabel.toLowerCase())) {
      setFeaturePool(prev => [...prev, enLabel]);
    }
    // Persist TR and DE translations so they travel to the DB on save
    if (newFeatureName.trim() || newFeatureDE.trim()) {
      setFeatureTranslations(prev => ({
        ...prev,
        [enLabel]: { tr: newFeatureName.trim(), de: newFeatureDE.trim() },
      }));
    }
    setNewFeatureName('');
    setNewFeatureEN('');
    setNewFeatureDE('');
  };

  const translateAllFeatures = async () => {
    const selected = form.features.split(',').map(s => s.trim()).filter(Boolean);
    if (!selected.length) return;
    setIsTranslatingAllFeatures(true);
    try {
      const results = await Promise.all(
        selected.map(async (enFeature) => {
          // Skip if already translated this session
          if (featureTranslations[enFeature]?.tr) return { enFeature, tr: featureTranslations[enFeature].tr, de: featureTranslations[enFeature].de };
          try {
            const { data } = await API.post('/ai/translate', {
              text: enFeature,
              targetLanguages: ['tr', 'de'],
            });
            return { enFeature, tr: data.translations?.tr || enFeature, de: data.translations?.de || enFeature };
          } catch {
            return { enFeature, tr: enFeature, de: enFeature };
          }
        })
      );
      setFeatureTranslations(prev => {
        const next = { ...prev };
        results.forEach(({ enFeature, tr, de }) => { next[enFeature] = { tr, de }; });
        return next;
      });
      toast.success(`${selected.length} özellik çevrildi.`);
    } catch {
      toast.error('Özellikler çevrilemedi.');
    } finally {
      setIsTranslatingAllFeatures(false);
    }
  };

  const removeFeatureFromPool = (feature) => {
    setFeaturePool(prev => prev.filter(f => f !== feature));
    const currentList = form.features.split(',').map(s => s.trim()).filter(Boolean);
    if (currentList.includes(feature)) {
      setForm(prev => ({ ...prev, features: currentList.filter(f => f !== feature).join(', ') }));
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setUploadError('Görsel en çok 5 MB olabilir.');
    setUploadError(null);
    const reader = new FileReader();
    reader.onloadend = () => setForm({ ...form, previewImage: reader.result });
    reader.readAsDataURL(file);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, templateId: templates.length + 1 });
    setFeatureTranslations({});
    formOpenRef.current = true;
    window.history.pushState({ adminFormOpen: true }, '');
    setShowForm(true);
  };

  const openEdit = (template) => {
    setEditingId(template.id);

    const templateTechs = (template.tech_stack || []);

    // GHOST FILTERING: Purge legacy entries from the specific template's selected list
    const templateFeatures = (template.features_tr || template.features_en || template.features || []).filter(f => {
      const low = f.toLowerCase();
      const isOfficial = DEFAULT_FEATURE_OPTIONS.some(off => off.toLowerCase() === low);
      if (isOfficial) return true;
      // Remove if it contains any ghost term
      const isGhost = GHOST_LIST.some(ghost => low.includes(ghost.toLowerCase()));
      return !isGhost;
    }).map(f => {
      // Auto-normalization to official names
      const off = DEFAULT_FEATURE_OPTIONS.find(o => o.toLowerCase() === f.toLowerCase());
      return off || f;
    });

    // Sync individual tech pool (but features pool remains static)
    setTechPool(prev => {
      const p = [...prev];
      templateTechs.forEach(t => { if (!p.some(prevT => prevT.toLowerCase() === t.toLowerCase())) p.push(t); });
      return p;
    });

    setForm({
      templateId: template.template_id || template.templateId,
      name: template.name,
      category: template.category,
      price: template.price,
      tier: template.tier,
      status: template.status || 'available',
      is_sold: template.is_sold || false,
      short_pitch: typeof template.description === 'object' ? template.description : (typeof template.short_pitch === 'object' ? template.short_pitch : { tr: template.description || '', en: '', de: '' }),
      core_breakdown: typeof template.core_breakdown === 'object' ? template.core_breakdown : { tr: template.long_description || '', en: '', de: '' },
      previewImage: template.image_url || template.preview_image || '',
      techStack: templateTechs.join(', '),
      features: templateFeatures.join(', '),
      demoUrl: template.demo_url || '',
      structure_type: template.structure_type || 'One Page',
      pages_info: template.pages_info || '',
      extra_services: template.extra_services || [],
    });
    // Re-build featureTranslations from DB data (features=EN, features_tr=TR, features_de=DE)
    const enArr = templateFeatures;
    const trArr = template.features_tr || [];
    const deArr = template.features_de || [];
    const initTranslations = {};
    enArr.forEach((enF, i) => {
      if (trArr[i] || deArr[i]) {
        initTranslations[enF] = { tr: trArr[i] || '', de: deArr[i] || '' };
      }
    });
    setFeatureTranslations(initTranslations);

    formOpenRef.current = true;
    window.history.pushState({ adminFormOpen: true }, '');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let finalImageUrl = form.previewImage;
      if (form.previewImage?.startsWith('data:image')) {
        const fileName = `tpl_${form.templateId}_${Date.now()}.png`;
        finalImageUrl = await uploadToStorage('logos', `templates/${fileName}`, form.previewImage);
      }

      // Final Purge before database sync
      const finalFeatures = form.features.split(',').map(s => s.trim()).filter(Boolean).filter(f => {
        const low = f.toLowerCase();
        const isOfficial = DEFAULT_FEATURE_OPTIONS.some(off => off.toLowerCase() === low);
        if (isOfficial) return true;
        const isGhost = GHOST_LIST.some(ghost => low.includes(ghost.toLowerCase()));
        return !isGhost;
      });

      // Build per-language feature arrays from featureTranslations map
      const featuresTR = finalFeatures.map(f => featureTranslations[f]?.tr || f);
      const featuresDE = finalFeatures.map(f => featureTranslations[f]?.de || f);

      const payload = {
        name: form.name,
        description: form.short_pitch, // Mapped to snake_case 'description'
        price: form.price,
        image_url: finalImageUrl,
        demo_url: form.demoUrl,
        category: form.category,
        project_code: 'erpolart',
        template_id: Number(form.templateId),
        tier: Number(form.tier),
        is_sold: form.is_sold,
        status: form.is_sold ? 'sold' : 'available',
        core_breakdown: form.core_breakdown,
        tech_stack: form.techStack.split(',').map(s => s.trim()).filter(Boolean),
        features: finalFeatures,
        features_tr: featuresTR,
        features_de: featuresDE,
        structure_type: form.structure_type,
        pages_info: form.pages_info,
        extra_services: form.extra_services,
      };

      if (editingId) { 
        await API.put(`/templates/${editingId}`, payload); 
      } else { 
        await API.post('/templates', payload); 
      }

      closeForm();
      fetchTemplates();
    } catch (err) {
      console.error(err);
      toast.error(`Kaydedilemedi: ${err.response?.data?.message || err.message}`);
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    setRemoving(null);
    try { 
      await API.delete(`/templates/${id}`);
      fetchTemplates(); 
    } catch (err) { 
      console.error(err); 
      toast.error(err.response?.data?.message || 'Şablon silinemedi.');
    }
  };

  const setService = (index, fields) => setForm({ ...form, extra_services: form.extra_services.map((s, i) => (i === index ? { ...s, ...fields } : s)) });
  const chosenTech = split(form.techStack);
  const chosenFeatures = split(form.features);
  const sold = templates.filter((x) => x.is_sold).length;
  const add = <button type="button" onClick={openCreate} className="dz-btn dz-btn-s"><Plus size={19} aria-hidden /> Yeni şablon</button>;

  if (!showForm) {
    return (
      <Page title="Şablonlar" lead={loading ? 'Şablonlar yükleniyor…' : failed ? null : `${templates.length} şablon kayıtlı, ${sold} tanesi satıldı. Şablonlar şu an sitede gösterilmiyor.`} action={add}>
        <ul className="ad-rows">
          {templates.map((x) => (
            <li key={x.id} className="ad-tpl">
              <img src={x.image_url || x.preview_image} alt="" className="ad-thumb" loading="lazy" />
              <p><strong>{x.name}</strong><small>No {x.template_id}, {TIERS[x.tier] || x.tier}</small></p>
              <p>{x.category}</p>
              <p><strong>${String(x.price ?? '').replace('$', '')}</strong></p>
              <p className="sp-state" data-state={x.is_sold ? 'sold' : 'active'}>{x.is_sold ? 'Satıldı' : 'Satışta'}</p>
              <p className="ad-acts">
                <button type="button" className="ad-icon" aria-label={`${x.name}: düzenle`} title="Düzenle" onClick={() => openEdit(x)}><Pencil size={20} aria-hidden /></button>
                <button type="button" className="ad-icon" aria-label={`${x.name}: sil`} title="Sil" onClick={() => setRemoving(x)}><Trash2 size={20} aria-hidden /></button>
              </p>
            </li>
          ))}
        </ul>
        {failed && <p className="sp-note sp-error" role="alert">Şablonlar yüklenemedi. <button type="button" className="underline" onClick={fetchTemplates}>Tekrar dene</button></p>}
        {!loading && !failed && !templates.length && <p className="ad-none">Henüz şablon yok.</p>}
        {removing && <Confirm title="Şablon silinsin mi?" text={<><strong>{removing.name}</strong> kalıcı olarak silinir, geri alınamaz.</>} yes="Evet, sil" onYes={() => handleDelete(removing.id)} onClose={() => setRemoving(null)} />}
      </Page>
    );
  }

  return (
    <Page title={editingId ? form.name || 'Şablon' : 'Yeni şablon'} action={<button type="button" className="dz-link" onClick={closeForm}><ArrowLeft size={20} aria-hidden /> Tüm şablonlar</button>}>
      <form onSubmit={handleSubmit} className="sp-form ad-tform">
        <label className="sp-field">Ad<input name="name" value={form.name} onChange={handleChange} required /></label>
        <label className="sp-field">Sıra no<input name="templateId" value={form.templateId} onChange={handleChange} required /></label>
        <label className="sp-field">Kategori<input name="category" value={form.category} onChange={handleChange} required /></label>
        <label className="sp-field">Fiyat (dolar)<input name="price" value={form.price} onChange={handleChange} required /></label>
        <label className="sp-field">Seviye
          <select name="tier" value={form.tier} onChange={handleChange}>{Object.entries(TIERS).map(([n, name]) => <option key={n} value={n}>{name}</option>)}</select>
        </label>
        <label className="sp-field">Yapı
          <select name="structure_type" value={form.structure_type} onChange={handleChange}><option value="One Page">Tek sayfa</option><option value="Multi Page">Çok sayfa</option><option value="SaaS Platform">Yazılım (SaaS)</option></select>
        </label>
        <label className="sp-field sp-full">Sayfalar ve bölümler<input name="pages_info" value={form.pages_info} onChange={handleChange} placeholder="Örneğin: ana sayfa, odalar, yönetim paneli" /></label>
        <label className="sp-field sp-full">Canlı demo adresi<input name="demoUrl" value={form.demoUrl} onChange={handleChange} placeholder="https://" /></label>
        <label className="ad-check sp-full"><input type="checkbox" checked={form.is_sold} onChange={(e) => setForm({ ...form, is_sold: e.target.checked })} /> Satıldı</label>

        <Texts field="short_pitch" title="Kısa tanıtım" rows={2} form={form} busy={isTranslating.short_pitch} onChange={handleChange} onTranslate={handleTranslate} />
        <Texts field="core_breakdown" title="Ayrıntılı anlatım" rows={4} form={form} busy={isTranslating.core_breakdown} onChange={handleChange} onTranslate={handleTranslate} />

        <div className="sp-full">
          <label className="sp-field sp-file">Görsel <small>(en çok 5 MB)</small><input type="file" accept="image/*, .jpg, .jpeg, .png, .webp" onChange={handleImageUpload} /></label>
          {uploadError && <p className="sp-error" role="alert">{uploadError}</p>}
          {form.previewImage && <img src={form.previewImage} alt="Şablonun görseli" className="ad-shot" />}
        </div>

        <div className="sp-full ad-block">
          <div className="ad-label">
            <h2>Ek hizmetler</h2>
            <span className="dz-row">
              <button type="button" className="dz-link" onClick={handleTranslateServices} disabled={isTranslatingServices || !form.extra_services.length}><Languages size={18} aria-hidden /> {isTranslatingServices ? 'Çevriliyor…' : 'Türkçesinden çevir'}</button>
              <button type="button" className="dz-link" onClick={() => setForm({ ...form, extra_services: [...form.extra_services, { id: Date.now(), name: '', name_en: '', name_de: '', price: 0 }] })}><Plus size={18} aria-hidden /> Hizmet ekle</button>
            </span>
          </div>
          {form.extra_services.map((s, i) => (
            <fieldset key={s.id} className="ad-service">
              <legend className="sr-only">{s.name || `Ek hizmet ${i + 1}`}</legend>
              <label className="sp-field">Türkçe<input value={s.name || ''} onChange={(e) => setService(i, { name: e.target.value })} /></label>
              <label className="sp-field">İngilizce<input value={s.name_en || ''} onChange={(e) => setService(i, { name_en: e.target.value })} /></label>
              <label className="sp-field">Almanca<input value={s.name_de || ''} onChange={(e) => setService(i, { name_de: e.target.value })} /></label>
              <label className="sp-field">Fiyat (dolar)<input type="number" value={s.price} onChange={(e) => setService(i, { price: Number(e.target.value) })} /></label>
              <button type="button" className="ad-icon" aria-label={`${s.name || 'Ek hizmet'}: kaldır`} title="Kaldır" onClick={() => setForm({ ...form, extra_services: form.extra_services.filter((_, k) => k !== i) })}><Trash2 size={20} aria-hidden /></button>
            </fieldset>
          ))}
        </div>

        <div className="sp-full ad-block">
          <div className="ad-label"><h2>Teknolojiler</h2><button type="button" className="dz-link" onClick={() => hardWipeFields('techStack')} disabled={!chosenTech.length}>Seçimi temizle</button></div>
          <div className="ad-chips" role="group" aria-label="Teknolojiler">
            {[...new Set([...techPool, ...chosenTech])].map((x) => <button key={x} type="button" aria-pressed={chosenTech.includes(x)} onClick={() => toggleOption('techStack', x)}>{x}</button>)}
          </div>
          <div className="ad-add">
            <label className="sp-field">Listede yoksa ekleyin<input value={customTech} onChange={(e) => setCustomTech(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTechToPool(customTech); } }} /></label>
            <button type="button" className="dz-btn dz-btn-s sp-ghost" onClick={() => addTechToPool(customTech)} disabled={!customTech.trim()}>Ekle</button>
          </div>
        </div>

        <div className="sp-full ad-block">
          <div className="ad-label">
            <h2>Özellikler</h2>
            <span className="dz-row">
              <button type="button" className="dz-link" onClick={translateAllFeatures} disabled={isTranslatingAllFeatures || !chosenFeatures.length}><Languages size={18} aria-hidden /> {isTranslatingAllFeatures ? 'Çevriliyor…' : 'Seçilenleri çevir'}</button>
              <button type="button" className="dz-link" onClick={() => hardWipeFields('features')} disabled={!chosenFeatures.length}>Seçimi temizle</button>
            </span>
          </div>
          <div className="ad-chips" role="group" aria-label="Özellikler">
            {[...new Set([...featurePool, ...chosenFeatures])].map((x) => (
              <span key={x}>
                <button type="button" aria-pressed={chosenFeatures.includes(x)} onClick={() => toggleOption('features', x)}>{x}{featureTranslations[x]?.tr && <Languages size={16} aria-label="Çevrildi" />}</button>
                {!chosenFeatures.includes(x) && <button type="button" className="ad-drop" aria-label={`${x}: listeden çıkar`} title="Listeden çıkar" onClick={() => removeFeatureFromPool(x)}><X size={16} aria-hidden /></button>}
              </span>
            ))}
          </div>
          <div className="ad-add">
            <label className="sp-field">Yeni özellik (Türkçe)<input value={newFeatureName} onChange={(e) => setNewFeatureName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (newFeatureEN) addFeatureToPool(); else translateNewFeature(); } }} /></label>
            <button type="button" className="dz-btn dz-btn-s sp-ghost" onClick={translateNewFeature} disabled={isTranslatingFeature || !newFeatureName.trim()}><Languages size={18} aria-hidden /> {isTranslatingFeature ? 'Çevriliyor…' : 'Çevir'}</button>
            <button type="button" className="dz-btn dz-btn-s sp-ghost" onClick={addFeatureToPool} disabled={!newFeatureName.trim()}>Listeye ekle</button>
          </div>
          {(newFeatureEN || newFeatureDE) && (
            <div className="sp-form" style={{ marginTop: '0.8rem' }}>
              <label className="sp-field">İngilizce<input value={newFeatureEN} onChange={(e) => setNewFeatureEN(e.target.value)} /></label>
              <label className="sp-field">Almanca<input value={newFeatureDE} onChange={(e) => setNewFeatureDE(e.target.value)} /></label>
            </div>
          )}
        </div>

        <div className="sp-full ad-save"><button type="submit" className="dz-btn" disabled={loading}>{loading ? 'Kaydediliyor…' : editingId ? 'Değişiklikleri kaydet' : 'Şablonu ekle'}</button></div>
      </form>
    </Page>
  );
};

export default AdminTemplates;
