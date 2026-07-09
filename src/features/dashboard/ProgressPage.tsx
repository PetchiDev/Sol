import React, { useState, useRef } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Mic, Square, Loader } from 'lucide-react'
import { supabase } from '@/api/client'

const mockData = [
  { day: 'Mon', fluency: 65, anxiety: 80 },
  { day: 'Tue', fluency: 68, anxiety: 75 },
  { day: 'Wed', fluency: 72, anxiety: 60 },
  { day: 'Thu', fluency: 70, anxiety: 65 },
  { day: 'Fri', fluency: 80, anxiety: 50 },
  { day: 'Sat', fluency: 85, anxiety: 40 },
  { day: 'Sun', fluency: 82, anxiety: 45 },
]

export const ProgressPage: React.FC = () => {
  // Voice Chat State
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [feedback, setFeedback] = useState('')
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = processAudio
      mediaRecorder.start()
      setIsRecording(true)
      setFeedback('')
      setTranscript('')
    } catch (err) {
      console.error('Error accessing microphone', err)
      alert('Microphone access is required to use the AI Voice Chat.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
    }
  }

  const processAudio = async () => {
    setIsProcessing(true)
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })

    try {
      // Create a File from the Blob to upload
      const file = new File([audioBlob], 'audio.webm', { type: 'audio/webm' })
      const formData = new FormData()
      formData.append('file', file)

      // Get the session to pass the token
      const { data: { session } } = await supabase.auth.getSession()

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-speech`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
          },
          body: formData,
        }
      )

      if (!response.ok) {
        throw new Error('Failed to process speech')
      }

      const result = await response.json()
      setTranscript(result.transcript)
      setFeedback(result.feedback)

    } catch (error) {
      console.error('Error processing audio:', error)
      setFeedback('There was an error analyzing your speech. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.sectionTitle}>
        <span style={styles.sectionTitleText}>PROGRESS & INSIGHTS</span>
      </div>

      <div className="surface-card" style={styles.chartCard}>
        <h3 style={styles.cardTitle}>Fluency vs Anxiety (This Week)</h3>
        <p style={styles.cardSubtitle}>Notice how your fluency increases as anxiety drops.</p>
        
        <div style={styles.chartWrapper}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockData}>
              <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-soft)' }}
                itemStyle={{ color: 'var(--text-primary)' }}
              />
              <Line type="monotone" dataKey="fluency" stroke="var(--accent-green)" strokeWidth={3} dot={{ r: 4 }} name="Fluency" />
              <Line type="monotone" dataKey="anxiety" stroke="var(--accent-terra)" strokeWidth={3} dot={{ r: 4 }} name="Anxiety" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Voice Chat Section */}
      <div style={styles.sectionTitle}>
        <span style={styles.sectionTitleText}>AI VOICE CHAT</span>
      </div>

      <div className="surface-card" style={styles.chatCard}>
        <p style={styles.chatSubtitle}>
          Speak to Sahana AI. It will analyze your speech patterns and provide helpful suggestions for improvement.
        </p>

        <div style={styles.recorderArea}>
          <button 
            style={{...styles.recordBtn, background: isRecording ? 'var(--accent-terra)' : 'var(--bg-color)'}}
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isProcessing}
          >
            {isRecording ? <Square size={32} color="#fff" /> : <Mic size={32} color="var(--accent-green)" />}
          </button>
          
          <div style={styles.statusText}>
            {isRecording ? 'Recording... Tap to stop' : isProcessing ? 'AI is analyzing your voice...' : 'Tap mic to start speaking'}
          </div>
        </div>

        {isProcessing && (
          <div style={styles.loadingArea}>
            <Loader size={24} color="var(--text-secondary)" className="spin" />
          </div>
        )}

        {feedback && (
          <div style={styles.feedbackCard}>
            <h4 style={styles.feedbackLabel}>Transcript:</h4>
            <p style={styles.transcriptText}>"{transcript}"</p>
            <hr style={styles.divider} />
            <h4 style={styles.feedbackLabel}>AI Suggestion:</h4>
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
  chartCard: {
    padding: '2rem',
  },
  cardTitle: {
    fontSize: '1.2rem',
    color: 'var(--text-primary)',
    marginBottom: '0.25rem',
  },
  cardSubtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    marginBottom: '2rem',
  },
  chartWrapper: {
    height: '250px',
    width: '100%',
  },
  chatCard: {
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column' as const,
  },
  chatSubtitle: {
    color: 'var(--text-secondary)',
    marginBottom: '2rem',
    fontSize: '0.95rem',
  },
  recorderArea: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    gap: '1rem',
  },
  recordBtn: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    border: '2px solid #E2E8F0',
    transition: 'all 0.3s ease',
  },
  statusText: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    fontWeight: 500,
  },
  loadingArea: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: '2rem',
  },
  feedbackCard: {
    marginTop: '2rem',
    padding: '1.5rem',
    background: 'var(--bg-color)',
    border: '1px solid #E2E8F0',
    borderRadius: 'var(--radius-md)',
  },
  feedbackLabel: {
    color: 'var(--text-primary)',
    fontSize: '0.95rem',
  },
  transcriptText: {
    fontStyle: 'italic',
    color: 'var(--text-secondary)',
    marginBottom: '1rem',
    marginTop: '0.5rem',
    fontSize: '0.95rem',
  },
  aiText: {
    color: 'var(--text-primary)',
    lineHeight: '1.6',
    marginTop: '0.5rem',
    fontSize: '0.95rem',
  },
  divider: {
    border: 'none',
    borderTop: '1px solid #E2E8F0',
    margin: '1rem 0',
  }
}
