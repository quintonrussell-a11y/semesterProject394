import { useState, useEffect } from 'react'
import { API } from './App.jsx'

export default function Dashboard({ token, username, onLogout }) {
  const [data, setData] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetched, setFetched] = useState(false)
  const [elapsed, setElapsed] = useState(null)

  async function fetchDashboard() {
    setLoading(true)
    setError('')
    const t0 = performance.now()
    try {
      const res = await fetch(`${API}/api/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Request failed')
      setData(json.data)
      setMessage(json.message)
      setElapsed(Math.round(performance.now() - t0))
      setFetched(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Auto-fetch on mount
  useEffect(() => { fetchDashboard() }, [])

  return (
    <div style={styles.page}>
      <div style={styles.grid} aria-hidden />

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div>
            <span style={styles.badge}>MEOOOOW</span>
            <h1 style={styles.appTitle}>Student Portal</h1>
          </div>
          <div style={styles.headerRight}>
            <span style={styles.user}>👤 {username}</span>
            <button style={styles.logoutBtn} onClick={onLogout}>Sign Out</button>
          </div>
        </div>
      </header>

      <main style={styles.main}>

        {/* Success banner */}
        {fetched && !error && (
          <div style={styles.successBanner}>
            <span style={styles.successIcon}>✅</span>
            <div>
              <p style={styles.successTitle}>Authenticated GET Request Successful</p>
              <p style={styles.successMsg}>{message}</p>
            </div>
            {elapsed && (
              <span style={styles.elapsed}>{elapsed}ms</span>
            )}
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div style={styles.errorBanner}>
            <span>⚠</span>
            <p>{error}</p>
            <button style={styles.retryBtn} onClick={fetchDashboard}>Retry</button>
          </div>
        )}

        {/* API endpoint info */}
        <div style={styles.endpointCard}>
          <div style={styles.endpointLeft}>
            <span style={styles.methodBadge}>GET</span>
            <span style={styles.endpointPath}>/api/dashboard</span>
          </div>
          <div style={styles.endpointRight}>
            <span style={{ ...styles.statusDot, background: fetched && !error ? 'var(--green)' : loading ? 'var(--yellow)' : 'var(--red)' }} />
            <span style={styles.statusText}>
              {loading ? 'Fetching…' : fetched && !error ? '200 OK' : error ? '401 / Error' : 'Idle'}
            </span>
            <span style={styles.authTag}>🔐 JWT Required</span>
          </div>
        </div>

        {/* Data grid */}
        {loading && !data && (
          <div style={styles.skeletonGrid}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={styles.skeleton} />
            ))}
          </div>
        )}

        {data && (
          <>
            <h2 style={styles.sectionTitle}>Academic Dashboard</h2>
            <div style={styles.dataGrid}>
              {data.map((item, i) => (
                <div
                  key={item.id}
                  style={{
                    ...styles.dataCard,
                    animationDelay: `${i * 0.08}s`,
                    borderColor: item.color + '40',
                  }}
                >
                  <span style={{ ...styles.dataIcon, color: item.color }}>{item.icon}</span>
                  <div>
                    <p style={styles.dataValue}>{item.value}</p>
                    <p style={styles.dataTitle}>{item.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* JWT raw token display */}
        {fetched && (
          <div style={styles.tokenCard}>
            <p style={styles.tokenLabel}>🔑 JWT Token (Bearer)</p>
            <p style={styles.tokenValue}>{token.slice(0, 60)}…</p>
            <p style={styles.tokenNote}>
              This token is sent as <code>Authorization: Bearer &lt;token&gt;</code> with every protected request.
              Accessing <code>GET /api/dashboard</code> without it returns <strong>401 Unauthorized</strong>.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'radial-gradient(ellipse 60% 40% at 80% 10%, rgba(124,106,247,0.1) 0%, transparent 60%), var(--bg)',
    position: 'relative',
  },
  grid: {
    position: 'fixed',
    inset: 0,
    backgroundImage: `
      linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
    `,
    backgroundSize: '40px 40px',
    pointerEvents: 'none',
    zIndex: 0,
  },
  header: {
    position: 'sticky',
    top: 0,
    background: 'rgba(10,10,15,0.85)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid var(--border)',
    zIndex: 10,
    padding: '0 2rem',
  },
  headerInner: {
    maxWidth: '960px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '1rem 0',
  },
  badge: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.65rem',
    color: 'var(--accent2)',
    letterSpacing: '0.1em',
    display: 'block',
    marginBottom: '0.2rem',
  },
  appTitle: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#fff',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  user: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    color: 'var(--muted)',
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid var(--border-bright)',
    color: 'var(--text)',
    borderRadius: '8px',
    padding: '0.4rem 0.9rem',
    fontSize: '0.8rem',
    fontFamily: 'var(--font-display)',
    fontWeight: 600,
    cursor: 'pointer',
  },
  main: {
    maxWidth: '960px',
    margin: '0 auto',
    padding: '2.5rem 2rem 4rem',
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  successBanner: {
    background: 'rgba(52,211,153,0.08)',
    border: '1px solid rgba(52,211,153,0.25)',
    borderRadius: 'var(--radius)',
    padding: '1.25rem 1.5rem',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1rem',
    animation: 'fadeUp 0.4s ease both',
  },
  successIcon: { fontSize: '1.4rem', flexShrink: 0 },
  successTitle: {
    fontWeight: 700,
    fontSize: '0.95rem',
    color: 'var(--green)',
    marginBottom: '0.2rem',
  },
  successMsg: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--muted)',
  },
  elapsed: {
    marginLeft: 'auto',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--green)',
    background: 'rgba(52,211,153,0.1)',
    padding: '0.2rem 0.6rem',
    borderRadius: '100px',
    flexShrink: 0,
  },
  errorBanner: {
    background: 'rgba(248,113,113,0.08)',
    border: '1px solid rgba(248,113,113,0.2)',
    borderRadius: 'var(--radius)',
    padding: '1rem 1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    color: 'var(--red)',
    fontSize: '0.9rem',
    fontFamily: 'var(--font-mono)',
  },
  retryBtn: {
    marginLeft: 'auto',
    background: 'var(--red)',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '0.3rem 0.8rem',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.8rem',
  },
  endpointCard: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '1rem 1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '0.75rem',
  },
  endpointLeft: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  methodBadge: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    fontWeight: 700,
    background: 'rgba(52,211,153,0.15)',
    color: 'var(--green)',
    border: '1px solid rgba(52,211,153,0.3)',
    borderRadius: '5px',
    padding: '0.25rem 0.5rem',
    letterSpacing: '0.1em',
  },
  endpointPath: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.9rem',
    color: '#fff',
  },
  endpointRight: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  statusDot: {
    width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
    boxShadow: '0 0 6px currentColor',
    animation: 'pulse-ring 2s infinite',
  },
  statusText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--muted)',
  },
  authTag: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.68rem',
    color: 'var(--accent2)',
    background: 'rgba(124,106,247,0.1)',
    border: '1px solid rgba(124,106,247,0.2)',
    borderRadius: '100px',
    padding: '0.2rem 0.6rem',
  },
  sectionTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: 'var(--muted)',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    fontSize: '0.75rem',
  },
  dataGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '1rem',
  },
  dataCard: {
    background: 'var(--bg2)',
    border: '1px solid',
    borderRadius: 'var(--radius)',
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    animation: 'fadeUp 0.4s ease both',
    transition: 'transform 0.15s, box-shadow 0.15s',
  },
  dataIcon: { fontSize: '2rem', lineHeight: 1 },
  dataValue: { fontSize: '1.6rem', fontWeight: 800, color: '#fff', lineHeight: 1 },
  dataTitle: { fontSize: '0.78rem', color: 'var(--muted)', marginTop: '0.25rem', fontWeight: 600 },
  skeletonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '1rem',
  },
  skeleton: {
    height: '90px',
    borderRadius: 'var(--radius)',
    background: 'linear-gradient(90deg, var(--bg2) 25%, var(--bg3) 50%, var(--bg2) 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
  },
  tokenCard: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '1.25rem 1.5rem',
  },
  tokenLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.72rem',
    color: 'var(--accent2)',
    marginBottom: '0.5rem',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  tokenValue: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--text)',
    wordBreak: 'break-all',
    marginBottom: '0.75rem',
    opacity: 0.7,
  },
  tokenNote: {
    fontSize: '0.78rem',
    color: 'var(--muted)',
    lineHeight: 1.7,
  },
}
