import React, { useState, useRef, useEffect } from 'react'
import { supabase } from '@/api/client'
import { Mic, Square, RefreshCw } from 'lucide-react'
import gsap from 'gsap'

export const PracticeModule: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [loadingAI, setLoadingAI] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [transcript, setTranscript] = useState<string | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const micIconRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isRecording && micIconRef.current) {
      gsap.to(micIconRef.current, {
        scale: 1.2,
        boxShadow: '0 0 20px rgba(236, 72, 153, 0.6)',
        yoyo: true,
        repeat: -1,
        duration: 0.8,
        ease: 'sine.inOut'
      })
    } else if (micIconRef.current) {
      gsap.killTweensOf(micIconRef.current)
      gsap.to(micIconRef.current, { scale: 1, boxShadow: '0 0 0 rgba(0,0,0,0)', duration: 0.3 })
    }
  }, [isRecording])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream)
      audioChunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data)
        }
      }

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setAudioBlob(blob)
        setAudioUrl(url)
      }

      mediaRecorderRef.current.start()
      setIsRecording(true)
      setFeedback(null)
      setTranscript(null)
    } catch (err) {
      console.error("Error accessing microphone", err)
      alert("Microphone access is required to practice.")
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
      setIsRecording(false)
    }
  }

  const getAIFeedback = async () => {
    if (!audioBlob) return
    setLoadingAI(true)
    
    try {
      const formData = new FormData()
      formData.append('audio', audioBlob, 'recording.webm')

      const { data, error } = await supabase.functions.invoke('analyze-speech', {
        body: formData,
      })

      if (error) throw error
      
      setTranscript(data.transcript)
      setFeedback(data.feedback)
      
    } catch (err: any) {
      console.error("AI feedback error", err)
      setFeedback("Sorry, we couldn't process the audio at this time.")
    } finally {
      setLoadingAI(false)
    }
  }

  const reset = () => {
    setAudioUrl(null)
    setAudioBlob(null)
    setFeedback(null)
    setTranscript(null)
  }

  return (
    <div style={styles.container}>
      <div style={styles.sectionTitle}>
        <span style={styles.sectionTitleText}>DAILY PRACTICE</span>
      </div>

      <div className="surface-card" style={styles.card}>
        <p style={styles.subtitle}>Read a passage or talk freely. Get AI-powered feedback.</p>

        <div style={styles.promptCard}>
        <h3>Tongue Twister of the Day</h3>
        <p>"Peter Piper picked a peck of pickled peppers..."</p>
      </div>

      <div style={styles.recorderArea}>
        {!audioUrl ? (
          <div 
            ref={micIconRef} 
            style={{...styles.recordBtn, background: isRecording ? 'var(--accent-terra)' : 'var(--bg-color)'}}
            onClick={isRecording ? stopRecording : startRecording}
          >
            {isRecording ? <Square size={32} color="#fff" /> : <Mic size={32} color="var(--accent-green)" />}
          </div>
        ) : (
          <div style={styles.playbackArea}>
            <audio src={audioUrl} controls style={styles.audioPlayer} />
            <div style={styles.actions}>
              <button className="btn btn-secondary" onClick={reset}>
                <RefreshCw size={18} style={{marginRight: 8}}/> Retry
              </button>
              <button className="btn btn-primary" onClick={getAIFeedback} disabled={loadingAI}>
                {loadingAI ? 'Analyzing...' : 'Get AI Feedback'}
              </button>
            </div>
          </div>
        )}
      </div>

      {feedback && (
        <div style={styles.feedbackCard}>
          <h4>Transcript:</h4>
          <p style={styles.transcriptText}>"{transcript}"</p>
          <hr style={styles.divider} />
          <h4>AI Feedback:</h4>
          <p style={styles.aiText}>{feedback}</p>
        </div>
      )}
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
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column' as const,
  },
  subtitle: {
    color: 'var(--text-secondary)',
    marginBottom: '2rem',
  },
  promptCard: {
    background: 'var(--bg-color)',
    padding: '1.5rem',
    borderRadius: 'var(--radius-md)',
    marginBottom: '2rem',
    borderLeft: '4px solid var(--accent-mustard)',
  },
  recorderArea: {
    display: 'flex',
    justifyContent: 'center',
    padding: '2rem 0',
  },
  recordBtn: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'background 0.3s ease',
  },
  playbackArea: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    gap: '1.5rem',
  },
  audioPlayer: {
    width: '100%',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
  },
  feedbackCard: {
    marginTop: '2rem',
    padding: '1.5rem',
    background: 'var(--bg-color)',
    border: '1px solid #E2E8F0',
    borderRadius: 'var(--radius-md)',
  },
  transcriptText: {
    fontStyle: 'italic',
    color: 'var(--text-secondary)',
    marginBottom: '1rem',
    marginTop: '0.5rem',
  },
  aiText: {
    color: 'var(--text-primary)',
    lineHeight: '1.6',
    marginTop: '0.5rem',
  },
  divider: {
    border: 'none',
    borderTop: '1px solid #E2E8F0',
    margin: '1rem 0',
  }
}
