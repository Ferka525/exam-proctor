import Link from 'next/link';
import LogoutButton from './LogoutButton';

export default function AdminLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh' }}>
      <header
        style={{
          borderBottom: '1px solid var(--line)',
          background: 'var(--card)',
        }}
      >
        <div
          style={{
            maxWidth: 960,
            margin: '0 auto',
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 28 }}>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: '-0.01em',
              }}
            >
              Roll Book
            </span>
            <nav style={{ display: 'flex', gap: 20 }}>
              <Link
                href="/admin"
                style={{
                  fontSize: 14,
                  color: 'var(--ink-soft)',
                  textDecoration: 'none',
                }}
              >
                Upload
              </Link>
              <Link
                href="/admin/quizzes"
                style={{
                  fontSize: 14,
                  color: 'var(--ink-soft)',
                  textDecoration: 'none',
                }}
              >
                Quizzes
              </Link>
            </nav>
          </div>
          <LogoutButton />
        </div>
      </header>
      <main style={{ maxWidth: 960, margin: '0 auto', padding: '40px 24px 80px' }}>
        {children}
      </main>
    </div>
  );
}
