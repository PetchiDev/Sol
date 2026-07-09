import React, { useState } from 'react'
import { Plus, Edit2, Trash2 } from 'lucide-react'

export const AdminDashboard: React.FC = () => {
  const [exercises] = useState([
    { id: 1, title: 'Tongue Twister 1', type: 'twister' },
    { id: 2, title: 'Reading Passage (Easy)', type: 'reading' },
  ])

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Admin Panel (CMS)</h1>
        <p style={styles.subtitle}>Configure exercises, tongue twisters, and relaxation media.</p>
      </header>

      <div style={styles.grid}>
        {/* Practice Modules Management */}
        <div className="surface-card" style={styles.card}>
          <div style={styles.cardHeader}>
            <h3>Practice Modules</h3>
            <button className="btn btn-primary" style={styles.smallBtn}>
              <Plus size={16} /> Add New
            </button>
          </div>
          
          <ul style={styles.list}>
            {exercises.map(ex => (
              <li key={ex.id} style={styles.listItem}>
                <div>
                  <span style={styles.itemTitle}>{ex.title}</span>
                  <span style={styles.badge}>{ex.type}</span>
                </div>
                <div style={styles.actions}>
                  <button style={styles.iconBtn}><Edit2 size={16} /></button>
                  <button style={{...styles.iconBtn, color: 'var(--accent-pink)'}}><Trash2 size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Relaxation Media Management */}
        <div className="surface-card" style={styles.card}>
          <div style={styles.cardHeader}>
            <h3>Relaxation Media</h3>
            <button className="btn btn-primary" style={styles.smallBtn}>
              <Plus size={16} /> Add Media
            </button>
          </div>
          <p style={styles.emptyText}>No media uploaded yet.</p>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '2rem',
  },
  header: {
    marginBottom: '1rem',
  },
  title: {
    fontSize: '2.5rem',
    background: '-webkit-linear-gradient(45deg, #66FCF1, #45A29E)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '1.1rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '1.5rem',
  },
  card: {
    padding: '2rem',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  smallBtn: {
    padding: '0.5rem 1rem',
    fontSize: '0.9rem',
    display: 'flex',
    gap: '0.5rem',
  },
  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  listItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    background: '#F8FAFC',
    borderRadius: 'var(--radius-sm)',
    marginBottom: '0.5rem',
    border: '1px solid #E2E8F0',
  },
  itemTitle: {
    fontWeight: 600,
    marginRight: '1rem',
  },
  badge: {
    fontSize: '0.75rem',
    background: 'rgba(42, 71, 71, 0.1)',
    color: 'var(--accent-green)',
    padding: '0.2rem 0.5rem',
    borderRadius: 'var(--radius-full)',
  },
  actions: {
    display: 'flex',
    gap: '0.5rem',
  },
  iconBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    padding: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'color 0.2s',
  },
  emptyText: {
    color: 'var(--text-secondary)',
    fontStyle: 'italic',
    textAlign: 'center' as const,
    padding: '2rem 0',
  }
}
