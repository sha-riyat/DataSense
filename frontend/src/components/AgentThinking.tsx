import { useEffect, useState } from 'react'

interface AgentThinkingProps {
  insights: string[]
  progress: number
  status: 'uploading' | 'analyzing' | 'done' | 'error'
}

const STATUS_MESSAGES: Record<string, string> = {
  uploading: 'INITIALIZING_UPLOADER...',
  analyzing: 'RUNNING_AGENTIC_WORKFLOW_0XF4...',
  done: 'EXECUTION_COMPLETE_RENDERING_UI',
  error: 'CRITICAL_PROCESS_FAILURE',
}

export function AgentThinking({ insights, progress, status }: AgentThinkingProps) {
  const [visibleCount, setVisibleCount] = useState(0)

  useEffect(() => {
    if (insights.length === 0) return
    const timer = setInterval(() => {
      setVisibleCount((c) => {
        if (c >= insights.length) { clearInterval(timer); return c }
        return c + 1
      })
    }, 400)
    return () => clearInterval(timer)
  }, [insights])

  return (
    <div className="agent-thinking">
      <div className="thinking-header">
        {status !== 'error' && <div className="thinking-pulse" />}
        <span className="thinking-title mono">{STATUS_MESSAGES[status]}</span>
      </div>

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{
            width: `${progress}%`,
            background: status === 'error'
              ? '#ff5555'
              : 'var(--accent-amber)',
          }}
        />
      </div>

      <div className="thinking-log" style={{ marginTop: '24px' }}>
        <div className="log-line mono" style={{ color: 'var(--text-ash)', marginBottom: '8px' }}>
          [SYSTEM] Initializing secure data channel...
        </div>
        {insights.length > 0 ? (
          insights.slice(0, visibleCount).map((line, i) => (
            <div
              key={i}
              className={`log-line mono ${i === visibleCount - 1 && status !== 'done' ? 'active' : 'done'}`}
            >
              <span style={{ opacity: 0.5 }}>[{new Date().toLocaleTimeString()}]</span> {line}
            </div>
          ))
        ) : (
          <div className="log-line mono active">
            Waiting for agent feedback...
          </div>
        )}
      </div>
    </div>
  )
}
