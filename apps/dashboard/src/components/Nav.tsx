'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getMe } from '@/lib/api';

const BASE_LINKS = [
  { href: '/ads',   label: '📢 Ads'   },
  { href: '/stats', label: '📊 Stats' },
];

export default function Nav() {
  const path   = usePathname();
  const router = useRouter();
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    getMe().then(u => setIsSuperAdmin(u.role === 'super_admin')).catch(() => {});
  }, []);

  const links = isSuperAdmin
    ? [...BASE_LINKS, { href: '/super-admin', label: '🛡 Super Admin' }]
    : BASE_LINKS;

  function logout() {
    localStorage.removeItem('token');
    router.push('/login');
  }

  return (
    <nav style={s.nav}>
      <span style={s.brand}>📶 WiFi Platform</span>
      <div style={s.links}>
        {links.map(l => (
          <Link key={l.href} href={l.href} style={{ ...s.link, ...(path.startsWith(l.href) ? s.active : {}) }}>
            {l.label}
          </Link>
        ))}
      </div>
      <button onClick={logout} style={s.logout}>Logout</button>
    </nav>
  );
}

const s: Record<string, React.CSSProperties> = {
  nav:    { display:'flex', alignItems:'center', gap:'1rem', padding:'0.75rem 1.5rem',
            background:'#1e3a5f', color:'#fff', flexWrap:'wrap' },
  brand:  { fontWeight:700, fontSize:'1rem', marginRight:'auto' },
  links:  { display:'flex', gap:'0.25rem' },
  link:   { padding:'0.4rem 0.85rem', borderRadius:'8px', color:'rgba(255,255,255,0.75)',
            textDecoration:'none', fontSize:'0.875rem', transition:'background 0.15s' },
  active: { background:'rgba(255,255,255,0.15)', color:'#fff' },
  logout: { background:'transparent', border:'1px solid rgba(255,255,255,0.3)', color:'#fff',
            padding:'0.35rem 0.85rem', borderRadius:'8px', cursor:'pointer', fontSize:'0.8rem' },
};
