import React, { useEffect, useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { Home, Wind, Activity, BookOpen, TrendingUp, Settings, User, LogOut } from 'lucide-react'
import { supabase } from '@/api/client'

const AppLayout: React.FC = () => {
  const user = useAuthStore((state) => state.user)
  const isAdmin = useAuthStore((state) => state.isAdmin)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()
  const location = useLocation()
  
  const [showDropdown, setShowDropdown] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [user, navigate])

  if (!user) return null

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    logout()
    navigate('/login')
  }

  const navItems = isAdmin 
    ? [
        { label: 'Admin', path: '/admin', icon: <Settings size={20} /> },
      ]
    : [
        { label: 'Today', path: '/dashboard', icon: <Home size={20} /> },
        { label: 'Breathe', path: '/breathing', icon: <Wind size={20} /> },
        { label: 'Pace', path: '/pacing', icon: <Activity size={20} /> },
        { label: 'Practice', path: '/practice', icon: <BookOpen size={20} /> },
        { label: 'Progress', path: '/progress', icon: <TrendingUp size={20} /> },
      ]

  return (
    <div style={styles.container}>
      {/* Top Header */}
      <header style={styles.header}>
        <div style={styles.logoContainer}>
          <img src="/favicon.svg" alt="Sol" style={styles.logoImg} />
        </div>
        <div style={styles.headerSpacer}></div>
        <div style={styles.profileContainer}>
          <button 
            style={styles.profileBtn} 
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <User size={24} color="var(--text-primary)" />
          </button>
          
          {showDropdown && (
            <div style={styles.dropdown}>
              <div style={styles.userEmail}>{user.email}</div>
              <hr style={styles.divider} />
              <button style={styles.signOutBtn} onClick={handleSignOut}>
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main style={styles.mainContent}>
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav style={styles.bottomNav}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path
          return (
            <button
              key={item.path}
              style={{
                ...styles.navBtn,
                color: isActive ? 'var(--accent-green)' : 'var(--text-secondary)',
              }}
              onClick={() => navigate(item.path)}
            >
              <div style={{
                ...styles.iconWrapper,
                transform: isActive ? 'translateY(-2px)' : 'none',
                fontWeight: isActive ? 600 : 400
              }}>
                {item.icon}
                <span style={styles.navLabel}>{item.label}</span>
              </div>
            </button>
          )
        })}
      </nav>
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column' as const,
    minHeight: '100vh',
    background: 'var(--bg-color)',
    paddingBottom: '80px',
  },
  header: {
    padding: '1.5rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
    position: 'relative' as const,
  },
  headerSpacer: {
    flex: 1,
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
  },
  logoImg: {
    height: '46px', // Looks good and proportional
    width: 'auto',
  },
  profileContainer: {
    position: 'relative' as const,
  },
  profileBtn: {
    background: 'var(--bg-surface)',
    border: '1px solid #E2E8F0',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: 'var(--shadow-soft)',
  },
  dropdown: {
    position: 'absolute' as const,
    top: '50px',
    right: 0,
    background: 'var(--bg-surface)',
    borderRadius: 'var(--radius-sm)',
    boxShadow: 'var(--shadow-hover)',
    padding: '1rem',
    minWidth: '200px',
    zIndex: 50,
    border: '1px solid #E2E8F0',
  },
  userEmail: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    marginBottom: '0.5rem',
    wordBreak: 'break-all' as const,
  },
  divider: {
    border: 'none',
    borderTop: '1px solid #E2E8F0',
    margin: '0.5rem 0',
  },
  signOutBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--accent-terra)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    width: '100%',
    padding: '0.5rem 0',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 500,
    justifyContent: 'flex-start',
  },
  mainContent: {
    flex: 1,
    padding: '0 2rem 2rem 2rem',
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
  },
  bottomNav: {
    position: 'fixed' as const,
    bottom: 0,
    left: 0,
    right: 0,
    height: '70px',
    background: 'var(--bg-surface)',
    borderTop: '1px solid #E2E8F0',
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: '0 1rem',
    zIndex: 100,
  },
  navBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    flex: 1,
    padding: '0.5rem',
    transition: 'color 0.2s ease',
  },
  iconWrapper: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    gap: '4px',
    transition: 'all 0.2s ease',
  },
  navLabel: {
    fontSize: '0.75rem',
  }
}

export default AppLayout
