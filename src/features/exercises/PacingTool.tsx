import React, { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'

export const PacingTool: React.FC = () => {
  const [bpm, setBpm] = useState(60) // Beats per minute
  const [isPlaying, setIsPlaying] = useState(false)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const timerIdRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendulumRef = useRef<HTMLDivElement>(null)

  const playClick = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new window.AudioContext()
    }
    const osc = audioCtxRef.current.createOscillator()
    const gainNode = audioCtxRef.current.createGain()

    osc.connect(gainNode)
    gainNode.connect(audioCtxRef.current.destination)

    osc.type = 'sine'
    osc.frequency.value = 800
    
    gainNode.gain.setValueAtTime(1, audioCtxRef.current.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + 0.1)

    osc.start(audioCtxRef.current.currentTime)
    osc.stop(audioCtxRef.current.currentTime + 0.1)
  }

  const animatePendulum = (duration: number) => {
    if (pendulumRef.current) {
      gsap.fromTo(
        pendulumRef.current,
        { rotation: -30 },
        { 
          rotation: 30, 
          duration, 
          ease: 'sine.inOut', 
          yoyo: true, 
          repeat: 1 
        }
      )
    }
  }

  useEffect(() => {
    if (isPlaying) {
      const intervalMs = (60 / bpm) * 1000
      // Initial click
      playClick()
      animatePendulum(intervalMs / 1000)

      timerIdRef.current = setInterval(() => {
        playClick()
        animatePendulum(intervalMs / 1000)
      }, intervalMs)
    } else {
      if (timerIdRef.current) clearInterval(timerIdRef.current)
      if (pendulumRef.current) gsap.killTweensOf(pendulumRef.current)
    }

    return () => {
      if (timerIdRef.current) clearInterval(timerIdRef.current)
    }
  }, [isPlaying, bpm])

  return (
    <div style={styles.container}>
      <div style={styles.sectionTitle}>
        <span style={styles.sectionTitleText}>SPEECH PACING</span>
      </div>

      <div className="surface-card" style={styles.card}>
        <p style={styles.subtitle}>Use the metronome to slow down and pace your speech.</p>

      <div style={styles.visualizer}>
        <div style={styles.pivot}></div>
        <div ref={pendulumRef} style={styles.pendulumArm}>
          <div style={styles.pendulumWeight}></div>
        </div>
      </div>

      <div style={styles.controls}>
        <div style={styles.bpmDisplay}>{bpm} BPM</div>
        <input 
          type="range" 
          min="30" 
          max="120" 
          value={bpm} 
          onChange={(e) => setBpm(Number(e.target.value))}
          style={styles.slider}
        />
        
        <div style={{ marginTop: '2rem' }}>
          {!isPlaying ? (
            <button className="btn btn-primary" onClick={() => setIsPlaying(true)}>Start Pacing</button>
          ) : (
            <button className="btn btn-secondary" onClick={() => setIsPlaying(false)}>Stop</button>
          )}
        </div>
      </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.5rem',
    paddingBottom: '2rem',
  },
  sectionTitle: {
    marginTop: '1rem',
  },
  sectionTitleText: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: 'var(--text-secondary)',
    letterSpacing: '1px',
    textTransform: 'uppercase' as const,
  },
  card: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    padding: '3rem 2rem',
    minHeight: '400px',
  },
  subtitle: {
    color: 'var(--text-secondary)',
    marginBottom: '3rem',
    textAlign: 'center' as const,
  },
  visualizer: {
    position: 'relative' as const,
    width: '200px',
    height: '200px',
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '3rem',
  },
  pivot: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: 'var(--text-secondary)',
    position: 'absolute' as const,
    top: 0,
    zIndex: 2,
  },
  pendulumArm: {
    position: 'absolute' as const,
    top: '10px',
    width: '4px',
    height: '160px',
    backgroundColor: '#CBD5E1',
    transformOrigin: 'top center',
    display: 'flex',
    justifyContent: 'center',
  },
  pendulumWeight: {
    position: 'absolute' as const,
    bottom: '-15px',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    background: 'var(--accent-terra)',
    boxShadow: '0 4px 10px rgba(200, 121, 104, 0.4)',
  },
  controls: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
  },
  bpmDisplay: {
    fontSize: '2rem',
    fontWeight: 700,
    marginBottom: '1rem',
  },
  slider: {
    width: '100%',
    cursor: 'pointer',
  }
}
