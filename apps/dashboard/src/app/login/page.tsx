'use client';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { access_token } = await login(email, password);
      localStorage.setItem('token', access_token);
      router.push('/ads');
    } catch (err: any) {
      setError(err.message ?? 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.logo}>📶</div>
        <h1 style={s.title}>WiFi Platform</h1>
        <p style={s.sub}>Sign in to your dashboard</p>

        <form onSubmit={handleSubmit} style={s.form}>
          <label style={s.label}>Email</label>
          <input style={s.input} type="email" value={email}
            onChange={e => setEmail(e.target.value)} placeholder="admin@example.com" required />

          <label style={s.label}>Password</label>
          <input style={s.input} type="password" value={password}
            onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />

          {error && <p style={s.error}>{error}</p>}

          <button style={{ ...s.btn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}

const s: Record<string, React.CSSProperties> = {
  page:  { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
           background:'linear-gradient(135deg,#1e3a5f,#0f2027)', padding:'1rem' },
  card:  { background:'#fff', borderRadius:'16px', padding:'2rem', width:'100%', maxWidth:'380px',
           boxShadow:'0 24px 64px rgba(0,0,0,0.3)', textAlign:'center' },
  logo:  { fontSize:'2.5rem', marginBottom:'0.5rem' },
  title: { fontSize:'1.4rem', fontWeight:700, marginBottom:'0.25rem', color:'#1e293b' },
  sub:   { color:'#64748b', fontSize:'0.875rem', marginBottom:'1.5rem' },
  form:  { display:'flex', flexDirection:'column', gap:'0.5rem', textAlign:'left' },
  label: { fontSize:'0.8rem', fontWeight:600, color:'#475569' },
  input: { padding:'0.65rem 0.875rem', borderRadius:'8px', border:'1px solid #e2e8f0',
           fontSize:'0.95rem', outline:'none', width:'100%' },
  btn:   { marginTop:'0.75rem', padding:'0.8rem', background:'linear-gradient(135deg,#1e3a5f,#2563eb)',
           color:'#fff', border:'none', borderRadius:'10px', fontSize:'1rem',
           fontWeight:600, cursor:'pointer', width:'100%' },
  error: { color:'#dc2626', fontSize:'0.825rem', background:'#fef2f2',
           padding:'0.5rem 0.75rem', borderRadius:'6px' },
};
