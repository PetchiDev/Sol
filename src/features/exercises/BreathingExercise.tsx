import React, { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'

type PatternKey = 'box' | 'calm478' | 'diaphragm'

const BREATH_PATTERNS: Record<PatternKey, { label: string, phases: [string, number][] }> = {
  box: { label: "Box breathing", phases: [["Breathe in", 4], ["Hold", 4], ["Breathe out", 4], ["Hold", 4]] },
  calm478: { label: "4-7-8 calm", phases: [["Breathe in", 4], ["Hold", 7], ["Breathe out", 8]] },
  diaphragm: { label: "Diaphragmatic", phases: [["Breathe in slowly", 5], ["Breathe out slowly", 6]] },
}

export const BreathingExercise: React.FC = () => {
  const [patternKey, setPatternKey] = useState<PatternKey>('box')
  const [running, setRunning] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(BREATH_PATTERNS.box.phases[0][1])
  const [cycles, setCycles] = useState(0)
  const pattern = BREATH_PATTERNS[patternKey]

  const stateRef = useRef({ phaseIdx: 0, secondsLeft: BREATH_PATTERNS.box.phases[0][1], cycles: 0 })

  useEffect(() => {
    stateRef.current = { phaseIdx: 0, secondsLeft: pattern.phases[0][1], cycles: 0 }
    setPhaseIdx(0)
    setSecondsLeft(pattern.phases[0][1])
    setCycles(0)
    setRunning(false)
  }, [patternKey, pattern])

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      let { phaseIdx: pIdx, secondsLeft: s, cycles: c } = stateRef.current
      
      if (s > 1) {
        s -= 1
      } else {
        pIdx = (pIdx + 1) % pattern.phases.length
        if (pIdx === 0) c += 1
        s = pattern.phases[pIdx][1]
      }
      
      stateRef.current = { phaseIdx: pIdx, secondsLeft: s, cycles: c }
      
      setPhaseIdx(pIdx)
      setSecondsLeft(s)
      setCycles(c)
    }, 1000)
    return () => clearInterval(t)
  }, [running, pattern])

  const phaseName = pattern.phases[phaseIdx][0]
  const phaseTotal = pattern.phases[phaseIdx][1]
  const growing = phaseName.toLowerCase().includes("in")
  const shrinking = phaseName.toLowerCase().includes("out")
  
  // Adjusted scale math slightly to ensure full expansion and full contraction.
  const progress = 1 - (secondsLeft - 1) / phaseTotal
  const circleScale = growing 
    ? 0.5 + 0.5 * progress 
    : shrinking 
      ? 1.0 - 0.5 * progress 
      : (growing || shrinking) ? 1.0 : (phaseName.toLowerCase().includes("hold") && phaseIdx === 1 ? 1.0 : 0.5)

  const reset = () => {
    setRunning(false)
    stateRef.current = { phaseIdx: 0, secondsLeft: pattern.phases[0][1], cycles: 0 }
    setPhaseIdx(0)
    setSecondsLeft(pattern.phases[0][1])
    setCycles(0)
  }

  return (
    <div style={styles.container}>
      <div style={styles.sectionTitle}>
        <span style={styles.sectionTitleText}>BREATHING EXERCISE</span>
      </div>

      <div style={styles.tabsContainer}>
        {(Object.entries(BREATH_PATTERNS) as [PatternKey, any][]).map(([key, p]) => (
          <button
            key={key}
            onClick={() => setPatternKey(key)}
            style={{
              padding: "8px 14px",
              borderRadius: 999,
              border: `1px solid ${patternKey === key ? 'var(--accent-green)' : '#E2E8F0'}`,
              background: patternKey === key ? 'var(--accent-green)' : 'var(--bg-surface)',
              color: patternKey === key ? '#fff' : 'var(--text-primary)',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="surface-card" style={styles.card}>
        <div style={styles.circleContainer}>
          <div
            style={{
              width: 220 * circleScale,
              height: 220 * circleScale,
              borderRadius: "50%",
              background: `radial-gradient(circle at 35% 30%, #4F7C82, #17302B)`,
              transition: "width 1s linear, height 1s linear",
              boxShadow: `0 0 0 1px #CBD8D4`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <div style={{ textAlign: "center", color: '#F6F8F7' }}>
              <div style={{ fontSize: 18, fontWeight: 500, opacity: running ? 1 : 0.7 }}>
                {running ? phaseName : 'Ready'}
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: 34, marginTop: 4 }}>
                {running ? secondsLeft : pattern.phases[0][1]}
              </div>
            </div>
          </div>
        </div>

        <div style={styles.controls}>
          <button 
            className="btn btn-primary" 
            onClick={() => setRunning((r) => !r)}
            style={{ ...styles.actionBtn, background: running ? 'var(--accent-terra)' : 'var(--accent-green)' }}
          >
            {running ? <Pause size={18} /> : <Play size={18} />}
            {running ? "Pause" : "Start"}
          </button>
          
          <button className="btn btn-secondary" onClick={reset} style={styles.actionBtn}>
            <RotateCcw size={18} /> Reset
          </button>
        </div>

        <div style={{ fontSize: 13, opacity: 0.65, marginTop: '2rem' }}>
          Cycles completed: <strong style={{ fontFamily: 'monospace' }}>{cycles}</strong>
        </div>
        
        <p style={{ fontSize: 13.5, opacity: 0.7, marginTop: 18, lineHeight: 1.6, textAlign: 'center', maxWidth: '400px' }}>
          Do 4–6 cycles before a call, a class, or any moment you expect to speak. A settled breath gives your speech muscles room to work without racing.
        </p>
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
  tabsContainer: {
    display: 'flex',
    gap: '0.75rem',
    overflowX: 'auto' as const,
    paddingBottom: '0.5rem',
  },
  card: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    padding: '4rem 2rem',
    minHeight: '400px',
  },
  circleContainer: {
    position: 'relative' as const,
    width: '250px',
    height: '250px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '2rem',
  },
  controls: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1rem'
  },
  actionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
  }
}
