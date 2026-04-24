import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'WiFi Dashboard' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                     background: '#f8fafc', color: '#1e293b', minHeight: '100vh' }}>
        {children}
      </body>
    </html>
  );
}
