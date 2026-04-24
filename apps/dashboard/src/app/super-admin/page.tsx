'use client';
import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '@/components/Nav';
import { getMe, getBusinesses, createBusiness, createBusinessUser, getStats, type Business, type Stats } from '@/lib/api';

export default function SuperAdminPage() {
  const router = useRouter();

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [stats, setStats]           = useState<Stats | null>(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');

  // create business form
  const [bizForm, setBizForm]   = useState({ name: '', plan: 'starter' });
  const [bizErr, setBizErr]     = useState('');
  const [bizSaving, setBizSaving] = useState(false);
  const [showBizForm, setShowBizForm] = useState(false);

  // create user form
  const [selectedBiz, setSelectedBiz] = useState<string | null>(null);
  const [userForm, setUserForm] = useState({ email: '', password: '', role: 'admin' });
  const [userErr, setUserErr]   = useState('');
  const [userSaving, setUserSaving] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('token')) { router.push('/login'); return; }
    getMe().then(user => {
      if (user.role !== 'super_admin') { router.push('/ads'); return; }
      load();
    }).catch(() => router.push('/login'));
  }, []);

  async function load() {
    try {
      const [biz, s] = await Promise.all([getBusinesses(), getStats()]);
      setBusinesses(biz);
      setStats(s);
    } catch {
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateBusiness(e: FormEvent) {
    e.preventDefault();
    setBizErr('');
    setBizSaving(true);
    try {
      const biz = await createBusiness(bizForm) as any;
      setBusinesses(prev => [{ ...biz, _count: { users:0, locations:0, ads:0 } }, ...prev]);
      setBizForm({ name: '', plan: 'starter' });
      setShowBizForm(false);
    } catch (err: any) {
      setBizErr(err.message);
    } finally {
      setBizSaving(false);
    }
  }

  async function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    if (!selectedBiz) return;
    setUserErr('');
    setUserSaving(true);
    try {
      await createBusinessUser(selectedBiz, userForm);
      setBusinesses(prev => prev.map(b =>
        b.id === selectedBiz ? { ...b, _count: { ...b._count, users: b._count.users + 1 } } : b
      ));
      setUserForm({ email: '', password: '', role: 'admin' });
      setSelectedBiz(null);
    } catch (err: any) {
      setUserErr(err.message);
    } finally {
      setUserSaving(false);
    }
  }

  const planColor: Record<string, string> = {
    starter: '#dbeafe', business: '#dcfce7', enterprise: '#fef9c3',
  };
  const planText: Record<string, string> = {
    starter: '#1d4ed8', business: '#15803d', enterprise: '#a16207',
  };

  return (
    <>
      <Nav />
      <main style={s.main}>
        <div style={s.pageHeader}>
          <div>
            <h2 style={s.title}>Super Admin</h2>
            <p style={s.sub}>Manage all businesses and users</p>
          </div>
          <button style={s.btnPrimary} onClick={() => setShowBizForm(v => !v)}>
            {showBizForm ? '✕ Cancel' : '+ New Business'}
          </button>
        </div>

        {/* Global stats */}
        {stats && (
          <div style={s.statRow}>
            <StatCard icon="🏢" label="Businesses"      value={businesses.length} color="#7c3aed" />
            <StatCard icon="📡" label="Total Sessions"  value={stats.total_sessions} color="#2563eb" />
            <StatCard icon="📢" label="Active Ads"      value={stats.active_ads}     color="#16a34a" />
          </div>
        )}

        {/* Create business form */}
        {showBizForm && (
          <form onSubmit={handleCreateBusiness} style={s.card}>
            <h3 style={s.cardTitle}>Create Business</h3>
            <div style={s.grid2}>
              <Field label="Business Name">
                <input style={s.input} value={bizForm.name} required
                  onChange={e => setBizForm(f => ({ ...f, name: e.target.value }))} />
              </Field>
              <Field label="Plan">
                <select style={s.input} value={bizForm.plan}
                  onChange={e => setBizForm(f => ({ ...f, plan: e.target.value }))}>
                  <option value="starter">Starter</option>
                  <option value="business">Business</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </Field>
            </div>
            {bizErr && <p style={s.error}>{bizErr}</p>}
            <button style={s.btnPrimary} disabled={bizSaving}>
              {bizSaving ? 'Creating...' : 'Create Business'}
            </button>
          </form>
        )}

        {/* Add user modal */}
        {selectedBiz && (
          <div style={s.overlay} onClick={() => setSelectedBiz(null)}>
            <div style={s.modal} onClick={e => e.stopPropagation()}>
              <div style={s.modalHeader}>
                <h3 style={s.cardTitle}>Add Admin User</h3>
                <button style={s.closeBtn} onClick={() => setSelectedBiz(null)}>✕</button>
              </div>
              <p style={s.modalSub}>
                Business: <strong>{businesses.find(b => b.id === selectedBiz)?.name}</strong>
              </p>
              <form onSubmit={handleCreateUser} style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                <Field label="Email">
                  <input style={s.input} type="email" value={userForm.email} required
                    onChange={e => setUserForm(f => ({ ...f, email: e.target.value }))} />
                </Field>
                <Field label="Password">
                  <input style={s.input} type="password" value={userForm.password} required minLength={8}
                    onChange={e => setUserForm(f => ({ ...f, password: e.target.value }))} />
                </Field>
                <Field label="Role">
                  <select style={s.input} value={userForm.role}
                    onChange={e => setUserForm(f => ({ ...f, role: e.target.value }))}>
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                  </select>
                </Field>
                {userErr && <p style={s.error}>{userErr}</p>}
                <button style={{ ...s.btnPrimary, width:'100%' }} disabled={userSaving}>
                  {userSaving ? 'Creating...' : 'Create User'}
                </button>
              </form>
            </div>
          </div>
        )}

        {loading && <p style={s.muted}>Loading...</p>}
        {error   && <p style={s.error}>{error}</p>}

        {!loading && businesses.length === 0 && (
          <div style={s.empty}>No businesses yet. Create your first one above.</div>
        )}

        {/* Business list */}
        <div style={s.list}>
          {businesses.map(biz => (
            <div key={biz.id} style={s.bizCard}>
              <div style={s.bizMain}>
                <div style={s.bizIcon}>🏢</div>
                <div style={{ flex:1 }}>
                  <div style={s.bizTop}>
                    <span style={s.bizName}>{biz.name}</span>
                    <span style={{ ...s.badge, background: planColor[biz.plan], color: planText[biz.plan] }}>
                      {biz.plan}
                    </span>
                  </div>
                  <div style={s.bizMeta}>
                    <span>👤 {biz._count.users} users</span>
                    <span>📍 {biz._count.locations} locations</span>
                    <span>📢 {biz._count.ads} ads</span>
                    <span style={s.bizId}>{biz.id}</span>
                  </div>
                </div>
              </div>
              <button style={s.btnAddUser} onClick={() => { setSelectedBiz(biz.id); setUserErr(''); }}>
                + Add User
              </button>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

function StatCard({ icon, label, value, color }: { icon:string; label:string; value:number; color:string }) {
  return (
    <div style={s.statCard}>
      <div style={{ ...s.statIcon, background: color + '18', color }}>{icon}</div>
      <div>
        <div style={s.statValue}>{value}</div>
        <div style={s.statLabel}>{label}</div>
      </div>
    </div>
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
  main:       { maxWidth:'960px', margin:'0 auto', padding:'1.5rem 1rem' },
  pageHeader: { display:'flex', alignItems:'flex-start', justifyContent:'space-between',
                marginBottom:'1.5rem', gap:'1rem', flexWrap:'wrap' },
  title:      { fontSize:'1.3rem', fontWeight:700, color:'#1e293b' },
  sub:        { fontSize:'0.82rem', color:'#64748b', marginTop:'0.15rem' },
  statRow:    { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',
                gap:'1rem', marginBottom:'1.5rem' },
  statCard:   { background:'#fff', borderRadius:'12px', padding:'1.1rem',
                display:'flex', alignItems:'center', gap:'0.875rem',
                boxShadow:'0 2px 8px rgba(0,0,0,0.07)' },
  statIcon:   { width:'44px', height:'44px', borderRadius:'10px', display:'flex',
                alignItems:'center', justifyContent:'center', fontSize:'1.2rem', flexShrink:0 },
  statValue:  { fontSize:'1.6rem', fontWeight:700, color:'#1e293b', lineHeight:1 },
  statLabel:  { fontSize:'0.78rem', color:'#64748b', marginTop:'0.15rem' },
  card:       { background:'#fff', borderRadius:'12px', padding:'1.25rem', marginBottom:'1.5rem',
                boxShadow:'0 2px 8px rgba(0,0,0,0.07)', display:'flex', flexDirection:'column', gap:'0.875rem' },
  cardTitle:  { fontSize:'1rem', fontWeight:600, color:'#1e293b' },
  grid2:      { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' },
  input:      { padding:'0.6rem 0.75rem', borderRadius:'8px', border:'1px solid #e2e8f0',
                fontSize:'0.9rem', width:'100%' },
  btnPrimary: { padding:'0.6rem 1.25rem', background:'linear-gradient(135deg,#1e3a5f,#2563eb)',
                color:'#fff', border:'none', borderRadius:'8px', cursor:'pointer',
                fontSize:'0.875rem', fontWeight:600, alignSelf:'flex-start' },
  btnAddUser: { padding:'0.4rem 0.875rem', background:'transparent', border:'1px solid #e2e8f0',
                borderRadius:'8px', cursor:'pointer', fontSize:'0.78rem', color:'#475569',
                whiteSpace:'nowrap' as const, flexShrink:0 },
  list:       { display:'flex', flexDirection:'column', gap:'0.75rem' },
  bizCard:    { background:'#fff', borderRadius:'12px', padding:'1rem 1.25rem',
                boxShadow:'0 2px 8px rgba(0,0,0,0.07)',
                display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap' as const },
  bizMain:    { display:'flex', alignItems:'center', gap:'0.875rem', flex:1, minWidth:0 },
  bizIcon:    { width:'40px', height:'40px', background:'#f1f5f9', borderRadius:'10px',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.2rem', flexShrink:0 },
  bizTop:     { display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.3rem', flexWrap:'wrap' as const },
  bizName:    { fontWeight:600, fontSize:'0.95rem', color:'#1e293b' },
  bizMeta:    { display:'flex', gap:'0.75rem', fontSize:'0.775rem', color:'#64748b', flexWrap:'wrap' as const },
  bizId:      { fontFamily:'monospace', fontSize:'0.7rem', color:'#94a3b8' },
  badge:      { fontSize:'0.7rem', fontWeight:600, padding:'0.2rem 0.55rem', borderRadius:'99px' },
  overlay:    { position:'fixed', inset:0, background:'rgba(0,0,0,0.45)',
                display:'flex', alignItems:'center', justifyContent:'center',
                zIndex:50, padding:'1rem' },
  modal:      { background:'#fff', borderRadius:'16px', padding:'1.5rem',
                width:'100%', maxWidth:'420px', boxShadow:'0 24px 64px rgba(0,0,0,0.3)' },
  modalHeader:{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'0.5rem' },
  modalSub:   { fontSize:'0.82rem', color:'#64748b', marginBottom:'1rem' },
  closeBtn:   { background:'none', border:'none', cursor:'pointer', fontSize:'1rem', color:'#94a3b8' },
  empty:      { textAlign:'center', padding:'3rem', color:'#94a3b8', background:'#fff',
                borderRadius:'12px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)' },
  muted:      { color:'#94a3b8', textAlign:'center', padding:'2rem' },
  error:      { color:'#dc2626', fontSize:'0.825rem', background:'#fef2f2',
                padding:'0.5rem 0.75rem', borderRadius:'6px' },
};
