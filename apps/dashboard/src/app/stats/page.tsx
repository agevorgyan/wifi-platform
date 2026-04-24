'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '@/components/Nav';
import { getStats, type Stats } from '@/lib/api';

export default function StatsPage() {
  const router = useRouter();
  const [stats, setStats]     = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    if (!localStorage.getItem('token')) { router.push('/login'); return; }
    getStats()
      .then(setStats)
      .catch(() => setError('Failed to load stats.'))
      .finally(() => setLoading(false));
  }, []);

  const max = stats ? Math.max(...stats.per_location.map(l => l.sessions), 1) : 1;

  return (
    <>
      <Nav />
      <main style={s.main}>
        <h2 style={s.title}>Stats</h2>

        {loading && <p style={s.muted}>Loading...</p>}
        {error   && <p style={s.error}>{error}</p>}

        {stats && (
          <>
            <div style={s.statRow}>
              <StatCard icon="📡" label="Total Sessions" value={stats.total_sessions} color="#2563eb" />
              <StatCard icon="📢" label="Active Ads"     value={stats.active_ads}     color="#16a34a" />
            </div>

            <div style={s.card}>
              <h3 style={s.cardTitle}>Sessions per Location</h3>
              {stats.per_location.length === 0 && (
                <p style={s.muted}>No session data yet.</p>
              )}
              <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
                {stats.per_location.map(loc => (
                  <div key={loc.location_id}>
                    <div style={s.barHeader}>
                      <span style={s.locName}>{loc.location_name}</span>
                      <span style={s.locCount}>{loc.sessions} sessions</span>
                    </div>
                    <div style={s.barTrack}>
                      <div style={{ ...s.barFill, width: `${(loc.sessions / max) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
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

const s: Record<string, React.CSSProperties> = {
  main:      { maxWidth:'900px', margin:'0 auto', padding:'1.5rem 1rem' },
  title:     { fontSize:'1.3rem', fontWeight:700, color:'#1e293b', marginBottom:'1.25rem' },
  statRow:   { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'1rem', marginBottom:'1.5rem' },
  statCard:  { background:'#fff', borderRadius:'12px', padding:'1.25rem', display:'flex',
               alignItems:'center', gap:'1rem', boxShadow:'0 2px 8px rgba(0,0,0,0.07)' },
  statIcon:  { width:'48px', height:'48px', borderRadius:'12px', display:'flex',
               alignItems:'center', justifyContent:'center', fontSize:'1.3rem', flexShrink:0 },
  statValue: { fontSize:'1.75rem', fontWeight:700, color:'#1e293b', lineHeight:1 },
  statLabel: { fontSize:'0.8rem', color:'#64748b', marginTop:'0.2rem' },
  card:      { background:'#fff', borderRadius:'12px', padding:'1.25rem',
               boxShadow:'0 2px 8px rgba(0,0,0,0.07)' },
  cardTitle: { fontSize:'1rem', fontWeight:600, color:'#1e293b', marginBottom:'1.25rem' },
  barHeader: { display:'flex', justifyContent:'space-between', marginBottom:'0.35rem' },
  locName:   { fontSize:'0.875rem', fontWeight:500, color:'#334155' },
  locCount:  { fontSize:'0.8rem', color:'#64748b' },
  barTrack:  { height:'8px', background:'#f1f5f9', borderRadius:'99px', overflow:'hidden' },
  barFill:   { height:'100%', background:'linear-gradient(90deg,#1e3a5f,#2563eb)',
               borderRadius:'99px', transition:'width 0.6s ease', minWidth:'4px' },
  muted:     { color:'#94a3b8', textAlign:'center', padding:'2rem' },
  error:     { color:'#dc2626', fontSize:'0.825rem', background:'#fef2f2',
               padding:'0.5rem 0.75rem', borderRadius:'6px' },
};
