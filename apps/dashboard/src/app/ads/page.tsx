'use client';
import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '@/components/Nav';
import { getAds, createAd, updateAd, getMe, type Ad } from '@/lib/api';

const EMPTY = { title:'', media_url:'', type:'image' as const,
                duration_seconds:10, skip_allowed:false, is_active:true };

export default function AdsPage() {
  const router  = useRouter();
  const [ads, setAds]           = useState<Ad[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [form, setForm]         = useState(EMPTY);
  const [saving, setSaving]     = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formErr, setFormErr]   = useState('');
  const [businessId, setBusinessId] = useState<string | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('token')) { router.push('/login'); return; }
    Promise.all([load(), getMe().then(u => setBusinessId(u.business_id))]);
  }, []);

  async function load() {
    try {
      setAds(await getAds());
    } catch {
      setError('Failed to load ads. Are you logged in?');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setFormErr('');
    setSaving(true);
    if (!businessId) { setFormErr('Your account has no business assigned.'); setSaving(false); return; }
    try {
      const ad = await createAd({ ...form, business_id: businessId });
      setAds(prev => [ad, ...prev]);
      setForm(EMPTY);
      setShowForm(false);
    } catch (err: any) {
      setFormErr(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(ad: Ad) {
    try {
      const updated = await updateAd(ad.id, { is_active: !ad.is_active });
      setAds(prev => prev.map(a => a.id === ad.id ? updated : a));
    } catch {}
  }

  return (
    <>
      <Nav />
      <main style={s.main}>
        <div style={s.header}>
          <h2 style={s.title}>Ads</h2>
          <button style={s.btnPrimary} onClick={() => setShowForm(v => !v)}>
            {showForm ? '✕ Cancel' : '+ New Ad'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} style={s.card}>
            <h3 style={s.cardTitle}>Create Ad</h3>
            <Field label="Title">
              <input style={s.input} value={form.title} required
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label="Media URL">
              <input style={s.input} type="url" value={form.media_url} required
                placeholder="https://example.com/ad.jpg"
                onChange={e => setForm(f => ({ ...f, media_url: e.target.value }))} />
            </Field>
            <div style={s.grid2}>
              <Field label="Type">
                <select style={s.input} value={form.type}
                  onChange={e => setForm(f => ({ ...f, type: e.target.value as 'image'|'video' }))}>
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
              </Field>
              <Field label="Duration (seconds)">
                <input style={s.input} type="number" min={1} value={form.duration_seconds}
                  onChange={e => setForm(f => ({ ...f, duration_seconds: +e.target.value }))} />
              </Field>
            </div>
            <div style={s.checkRow}>
              <label style={s.checkLabel}>
                <input type="checkbox" checked={form.skip_allowed}
                  onChange={e => setForm(f => ({ ...f, skip_allowed: e.target.checked }))} />
                Skip allowed
              </label>
              <label style={s.checkLabel}>
                <input type="checkbox" checked={form.is_active}
                  onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
                Active
              </label>
            </div>
            {formErr && <p style={s.error}>{formErr}</p>}
            <button style={{ ...s.btnPrimary, width:'100%' }} disabled={saving}>
              {saving ? 'Creating...' : 'Create Ad'}
            </button>
          </form>
        )}

        {loading && <p style={s.muted}>Loading...</p>}
        {error   && <p style={s.error}>{error}</p>}

        {!loading && !error && ads.length === 0 && (
          <div style={s.empty}>No ads yet. Create your first ad above.</div>
        )}

        <div style={s.list}>
          {ads.map(ad => (
            <div key={ad.id} style={s.adCard}>
              {ad.media_url && (
                <div style={s.thumb}>
                  {ad.type === 'video'
                    ? <video src={ad.media_url} style={s.thumbMedia} muted />
                    : <img src={ad.media_url} alt={ad.title} style={s.thumbMedia} />}
                </div>
              )}
              <div style={s.adBody}>
                <div style={s.adTop}>
                  <span style={s.adTitle}>{ad.title}</span>
                  <span style={{ ...s.badge, background: ad.is_active ? '#dcfce7' : '#f1f5f9',
                                 color: ad.is_active ? '#16a34a' : '#64748b' }}>
                    {ad.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div style={s.adMeta}>
                  <span>🎬 {ad.type}</span>
                  <span>⏱ {ad.duration_seconds}s</span>
                  <span>{ad.skip_allowed ? '⏭ Skippable' : '🔒 No skip'}</span>
                </div>
                <button style={s.btnToggle} onClick={() => toggleActive(ad)}>
                  {ad.is_active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'0.25rem' }}>
      <label style={{ fontSize:'0.78rem', fontWeight:600, color:'#475569' }}>{label}</label>
      {children}
    </div>
  );
}

const s: Record<string, React.CSSProperties> = {
  main:      { maxWidth:'900px', margin:'0 auto', padding:'1.5rem 1rem' },
  header:    { display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.25rem' },
  title:     { fontSize:'1.3rem', fontWeight:700, color:'#1e293b' },
  card:      { background:'#fff', borderRadius:'12px', padding:'1.25rem', marginBottom:'1.5rem',
               boxShadow:'0 2px 8px rgba(0,0,0,0.07)', display:'flex', flexDirection:'column', gap:'0.875rem' },
  cardTitle: { fontSize:'1rem', fontWeight:600, color:'#1e293b', marginBottom:'0.25rem' },
  grid2:     { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' },
  input:     { padding:'0.6rem 0.75rem', borderRadius:'8px', border:'1px solid #e2e8f0',
               fontSize:'0.9rem', width:'100%' },
  checkRow:  { display:'flex', gap:'1.5rem' },
  checkLabel:{ display:'flex', alignItems:'center', gap:'0.4rem', fontSize:'0.875rem', cursor:'pointer' },
  btnPrimary:{ padding:'0.6rem 1.25rem', background:'linear-gradient(135deg,#1e3a5f,#2563eb)',
               color:'#fff', border:'none', borderRadius:'8px', cursor:'pointer',
               fontSize:'0.875rem', fontWeight:600 },
  btnToggle: { marginTop:'0.5rem', padding:'0.35rem 0.85rem', background:'transparent',
               border:'1px solid #e2e8f0', borderRadius:'6px', cursor:'pointer',
               fontSize:'0.78rem', color:'#475569' },
  list:      { display:'flex', flexDirection:'column', gap:'0.75rem' },
  adCard:    { background:'#fff', borderRadius:'12px', overflow:'hidden', display:'flex',
               boxShadow:'0 2px 8px rgba(0,0,0,0.07)' },
  thumb:     { width:'120px', minWidth:'120px', background:'#f1f5f9', overflow:'hidden' },
  thumbMedia:{ width:'100%', height:'100%', objectFit:'cover', display:'block' },
  adBody:    { padding:'0.875rem 1rem', flex:1 },
  adTop:     { display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.4rem' },
  adTitle:   { fontWeight:600, fontSize:'0.95rem', color:'#1e293b', flex:1 },
  badge:     { fontSize:'0.72rem', fontWeight:600, padding:'0.2rem 0.6rem', borderRadius:'99px' },
  adMeta:    { display:'flex', gap:'0.875rem', fontSize:'0.78rem', color:'#64748b', flexWrap:'wrap' },
  empty:     { textAlign:'center', padding:'3rem', color:'#94a3b8', background:'#fff',
               borderRadius:'12px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)' },
  muted:     { color:'#94a3b8', textAlign:'center', padding:'2rem' },
  error:     { color:'#dc2626', fontSize:'0.825rem', background:'#fef2f2',
               padding:'0.5rem 0.75rem', borderRadius:'6px' },
};
