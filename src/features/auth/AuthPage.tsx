import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { signIn, signUp } from './AuthService'
import { useAuthStore } from '@/store/useAuthStore'
import gsap from 'gsap'

const carouselItems = [
  {
    name: 'Emily Blunt',
    role: 'Award-winning Actress',
    text: '"Stuttering didn\'t stop me. Acting became my safe space to speak freely."',
    image: '/carousel/emily.jpg'
  },
  {
    name: 'Ed Sheeran',
    role: 'Global Music Icon',
    text: '"Embrace your weirdness. My stutter made me who I am today."',
    image: '/carousel/ed.jpg'
  },
  {
    name: 'Samuel L. Jackson',
    role: 'Legendary Actor',
    text: '"I still stutter today. It doesn\'t define what I can achieve."',
    image: '/carousel/samuel.jpg'
  }
]

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeSlide, setActiveSlide] = useState(0)

  const navigate = useNavigate()
  const setUser = useAuthStore((state) => state.setUser)
  const setSession = useAuthStore((state) => state.setSession)

  const containerRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    // Initial entrance animation
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 1, ease: 'power3.out' }
      )
    }
  }, [])

  useEffect(() => {
    // Carousel auto scroll
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % carouselItems.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const toggleMode = () => {
    setIsLogin(!isLogin)
    setError('')
    if (formRef.current) {
      gsap.fromTo(
        formRef.current,
        { opacity: 0, x: isLogin ? -20 : 20 },
        { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' }
      )
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (isLogin) {
        const data = await signIn(email, password)
        setUser(data.user)
        setSession(data.session)
        navigate('/dashboard')
      } else {
        const data = await signUp(email, password)
        setUser(data.user)
        setSession(data.session)
        navigate('/dashboard')
      }
    } catch (err: any) {
      setError(err.message)
      gsap.fromTo(
        formRef.current,
        { x: -10 },
        { x: 10, yoyo: true, repeat: 3, duration: 0.1, ease: 'sine.inOut' }
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.pageContainer}>
      <div ref={containerRef} style={styles.cardContainer}>
        
        {/* Left Side: Carousel */}
        <div style={styles.leftPanel}>
          {carouselItems.map((item, index) => (
            <div 
              key={index}
              style={{
                ...styles.slide,
                opacity: activeSlide === index ? 1 : 0,
                backgroundImage: `url(${item.image})`,
              }}
            >
              <div style={styles.gradientOverlay}></div>
              <div style={styles.slideContent}>
                <h3 style={styles.slideName}>{item.name} <span style={styles.slideRole}>- {item.role}</span></h3>
                <p style={styles.slideText}>{item.text}</p>
              </div>
            </div>
          ))}
          
          <div style={styles.indicators}>
            {carouselItems.map((_, i) => (
              <div 
                key={i} 
                style={{
                  ...styles.indicatorDot, 
                  background: activeSlide === i ? 'var(--accent-terra)' : 'rgba(255,255,255,0.4)',
                  width: activeSlide === i ? '24px' : '8px'
                }} 
              />
            ))}
          </div>
        </div>

        {/* Right Side: Form */}
        <div style={styles.rightPanel}>
          <div style={styles.formWrapper}>
            
            <div style={styles.logoContainer}>
              <img src="/favicon.svg" alt="Sol Logo" style={styles.logoImg} />
            </div>

            <h2 style={styles.title}>
              {isLogin ? 'Login to Your Account' : 'Create Your Account'}
            </h2>

            {error && <div style={styles.errorBanner}>{error}</div>}

            <form ref={formRef} onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  style={styles.input}
                />
              </div>
              
              <div style={styles.inputGroup}>
                <label style={styles.label}>Password</label>
                <div style={styles.passwordWrapper}>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    style={{...styles.input, paddingRight: '40px'}}
                  />
                  {/* Pseudo eye icon just for visuals matching the screenshot */}
                  <span style={styles.eyeIcon}>O</span>
                </div>
              </div>

              <button type="submit" style={styles.submitBtn} disabled={loading}>
                {loading ? 'Processing...' : (isLogin ? 'Login' : 'Sign Up')}
              </button>
            </form>

            <div style={styles.toggleContainer}>
              <span style={styles.toggleText}>
                {isLogin ? "Don't have an account?" : "Already have an account?"}
              </span>
              <button type="button" onClick={toggleMode} style={styles.toggleBtn}>
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </div>
          </div>
        </div>

      </div>
      
      <style>{`
        @media (max-width: 800px) {
          .auth-card-container {
            flex-direction: column !important;
            height: auto !important;
            max-width: 500px !important;
          }
          .auth-left-panel {
            height: 300px !important;
            min-height: 300px !important;
          }
          .auth-right-panel {
            padding: 2rem !important;
          }
        }
      `}</style>
    </div>
  )
}

const styles = {
  pageContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: '#EFF3F0',
    padding: '2rem',
  },
  cardContainer: {
    display: 'flex',
    flexDirection: 'row' as const,
    width: '100%',
    maxWidth: '1000px',
    height: '600px',
    background: '#FFFFFF',
    borderRadius: '24px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
    overflow: 'hidden',
  },
  leftPanel: {
    flex: 1,
    position: 'relative' as const,
    backgroundColor: '#17302B',
  },
  slide: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundSize: 'cover',
    backgroundPosition: 'center top',
    transition: 'opacity 0.8s ease-in-out',
  },
  gradientOverlay: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(to top, rgba(23,48,43,0.95) 0%, rgba(23,48,43,0.6) 40%, rgba(0,0,0,0) 100%)',
  },
  slideContent: {
    position: 'absolute' as const,
    bottom: '50px',
    left: '0',
    padding: '0 2.5rem',
    color: '#FFF',
  },
  slideName: {
    fontFamily: 'serif',
    fontSize: '1.5rem',
    fontWeight: 600,
    marginBottom: '0.5rem',
    color: '#FFFFFF',
  },
  slideRole: {
    fontFamily: 'sans-serif',
    fontSize: '1rem',
    fontWeight: 400,
    color: 'var(--accent-terra)',
  },
  slideText: {
    fontSize: '1.1rem',
    lineHeight: '1.5',
    opacity: 0.9,
  },
  indicators: {
    position: 'absolute' as const,
    bottom: '25px',
    left: '2.5rem',
    display: 'flex',
    gap: '8px',
  },
  indicatorDot: {
    height: '6px',
    borderRadius: '3px',
    transition: 'all 0.3s ease',
  },
  rightPanel: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '3rem',
  },
  formWrapper: {
    width: '100%',
    maxWidth: '380px',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: '2rem',
  },
  logoImg: {
    height: '55px',
    width: 'auto',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '2.5rem',
    alignSelf: 'flex-start',
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'flex-start',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#6B7280', // Lighter grey for label
  },
  passwordWrapper: {
    position: 'relative' as const,
    width: '100%',
  },
  eyeIcon: {
    position: 'absolute' as const,
    right: '1rem',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#9CA3AF',
    fontFamily: 'sans-serif',
    fontSize: '0.8rem',
    pointerEvents: 'none' as const,
  },
  input: {
    width: '100%',
    padding: '0.85rem 1rem',
    background: '#EEF2FF', // Very light blue as requested in design
    border: '1px solid transparent',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontFamily: 'inherit',
    fontSize: '0.95rem',
    transition: 'border-color 0.3s ease',
    outline: 'none',
  },
  submitBtn: {
    marginTop: '0.5rem',
    width: '100%',
    padding: '0.85rem',
    background: 'var(--accent-terra)',
    color: '#FFF',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.2s ease, transform 0.1s ease',
  },
  errorBanner: {
    width: '100%',
    background: 'rgba(200, 121, 104, 0.1)',
    border: '1px solid var(--accent-terra)',
    color: 'var(--accent-terra)',
    padding: '0.75rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    fontSize: '0.9rem',
    textAlign: 'center' as const,
  },
  toggleContainer: {
    marginTop: '2rem',
    fontSize: '0.9rem',
  },
  toggleText: {
    color: 'var(--text-secondary)',
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--accent-green)',
    fontWeight: 600,
    cursor: 'pointer',
    marginLeft: '0.5rem',
    fontSize: '0.9rem',
  },
}

export default AuthPage
