import { useState, useCallback, useEffect } from 'react'
import axios from 'axios'

export interface ColumnInfo {
  name: string
  type: string
  category: 'date' | 'numeric' | 'categorical'
  nulls: number
  unique: number
  stats?: { mean: number; std: number; min: number; max: number; sum: number }
  outliers?: number
  top_values?: Record<string, number>
}

export interface DataProfile {
  row_count: number
  column_count: number
  columns: ColumnInfo[]
  patterns: string[]
  chart_data: {
    timeseries?: { date_col: string; value_col: string; data: Record<string, unknown>[] }
    bar?: { category_col: string; value_col: string; data: Record<string, unknown>[] }
    scatter?: { x_col: string; y_col: string; data: Record<string, unknown>[] }
    kpi?: { col: string; value: number; mean: number; max: number }
  }
}

export interface ComponentSpec {
  type: 'KPICard' | 'BarChart' | 'LineChart' | 'Alert' | 'ScatterPlot'
  props: Record<string, unknown>
  data?: Record<string, unknown>[]
}

export interface AnalysisResult {
  filename: string
  profile: DataProfile
  components: ComponentSpec[]
  insights: string[]
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

type Status = 'idle' | 'uploading' | 'analyzing' | 'done' | 'error'

const API_BASE = '/api'

export function useDataSense() {
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])
  const [chatLoading, setChatLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  const analyze = useCallback(async (file: File) => {
    setStatus('uploading')
    setError(null)
    setProgress(10)

    try {
      const formData = new FormData()
      formData.append('file', file)

      setStatus('analyzing')
      setProgress(40)

      const response = await axios.post<AnalysisResult>(
        `${API_BASE}/analyze`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (e) => {
            if (e.total) setProgress(10 + (e.loaded / e.total) * 30)
          },
        }
      )

      setProgress(90)
      setTimeout(() => {
        setResult(response.data)
        setStatus('done')
        setProgress(100)
      }, 500)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.detail || err.message
        : 'Une erreur inattendue est survenue.'
      setError(message)
      setStatus('error')
      setProgress(0)
    }
  }, [])

  const sendChat = useCallback(async (message: string) => {
    if (!message.trim()) return
    const userMsg: ChatMessage = { role: 'user', content: message }
    setChatHistory((prev) => [...prev, userMsg])
    setChatLoading(true)

    try {
      const response = await axios.post<{ response: string }>(`${API_BASE}/chat`, {
        message,
        history: chatHistory,
      })
      const assistantMsg: ChatMessage = { role: 'assistant', content: response.data.response }
      setChatHistory((prev) => [...prev, assistantMsg])
    } catch {
      setChatHistory((prev) => [
        ...prev,
        { role: 'assistant', content: "Désolé, une erreur s'est produite. Réessayez." },
      ])
    } finally {
      setChatLoading(false)
    }
  }, [chatHistory])

  const reset = useCallback(() => {
    setStatus('idle')
    setResult(null)
    setError(null)
    setChatHistory([])
    setProgress(0)
  }, [])

  // Auto-sync for MCP triggered events
  useEffect(() => {
    const pollEvents = async () => {
      try {
        const response = await axios.get<{ events: any[] }>(`${API_BASE}/events`)
        const events = response.data.events
        for (const event of events) {
          if (event.type === 'NEW_DASHBOARD') {
            setResult(event.payload)
            setStatus('done')
          }
        }
      } catch (err) {
        console.error("Polling error:", err)
      }
    }

    const interval = setInterval(pollEvents, 2000)
    return () => clearInterval(interval)
  }, [status])

  return { status, result, error, progress, chatHistory, chatLoading, analyze, sendChat, reset }
}
