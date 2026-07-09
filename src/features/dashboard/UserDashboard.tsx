import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Wind, Activity, BookOpen, TrendingUp } from 'lucide-react'

export const UserDashboard: React.FC = () => {
  const navigate = useNavigate()

  return (
    <div style={styles.container}>
      {/* Hero Card */}
      <div style={styles.heroCard}>
        <h2 style={styles.heroText} className="font-serif">
          Every steady breath makes the next word easier.
        </h2>
        
        {/* Decorative Chart */}
        <div style={styles.chartContainer}>
          {new Array(24).fill(0).map((_, i) => {
            const isMustard = i % 5 === 0;
            return (
              <div 
                key={i} 
                style={{
                  ...styles.bar,
                  background: isMustard ? 'var(--accent-mustard)' : 'var(--text-secondary)',
                  animation: `waveBar 1.8s ease-in-out ${(i % 8) * 0.09}s infinite`,
                }} 
              />
            )
          })}
        </div>
        <style>{`
          @keyframes waveBar {
            0%, 100% { height: 6px; opacity: 0.55; }
            50% { height: 34px; opacity: 1; }
          }
        `}</style>
      </div>

      <div style={styles.sectionTitle}>
        <span style={styles.sectionTitleText}>START A SESSION</span>
      </div>

      {/* Grid Menu */}
      <div style={styles.grid}>
        <button className="surface-card" style={styles.gridCard} onClick={() => navigate('/breathing')}>
          <Wind size={24} style={styles.cardIcon} />
          <h3 style={styles.cardTitle}>Breathe</h3>
          <p style={styles.cardSubtitle}>Calm the body first</p>
        </button>

        <button className="surface-card" style={styles.gridCard} onClick={() => navigate('/pacing')}>
          <Activity size={24} style={styles.cardIcon} />
          <h3 style={styles.cardTitle}>Pace</h3>
          <p style={styles.cardSubtitle}>Slow, steady speech</p>
        </button>

        <button className="surface-card" style={styles.gridCard} onClick={() => navigate('/practice')}>
          <BookOpen size={24} style={styles.cardIcon} />
          <h3 style={styles.cardTitle}>Practice</h3>
          <p style={styles.cardSubtitle}>Reading & twisters</p>
        </button>

        <button className="surface-card" style={styles.gridCard} onClick={() => navigate('/progress')}>
          <TrendingUp size={24} style={styles.cardIcon} />
          <h3 style={styles.cardTitle}>Progress</h3>
          <p style={styles.cardSubtitle}>See your trend</p>
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '2rem',
    paddingBottom: '2rem',
  },
  heroCard: {
    background: 'var(--accent-green)',
    borderRadius: 'var(--radius-lg)',
    padding: '2rem',
    color: '#FFF',
    boxShadow: 'var(--shadow-soft)',
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'space-between',
    minHeight: '220px',
  },
  heroText: {
    fontSize: '1.4rem',
    fontWeight: 400,
    color: '#FFF',
    maxWidth: '80%',
    lineHeight: '1.4',
    marginBottom: '2rem',
  },
  chartContainer: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '4px',
    height: '40px',
  },
  bar: {
    flex: 1,
    borderRadius: '4px',
    opacity: 0.9,
  },
  sectionTitle: {
    marginTop: '1rem',
  },
  sectionTitleText: {
    fontSize: '0.8rem',
    fontWeight: 700,
    color: 'var(--text-secondary)',
    letterSpacing: '1px',
    textTransform: 'uppercase' as const,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  gridCard: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'flex-start',
    textAlign: 'left' as const,
    padding: '1.5rem',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  },
  cardIcon: {
    color: 'var(--text-secondary)',
    marginBottom: '1rem',
  },
  cardTitle: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: '0.25rem',
  },
  cardSubtitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
}
