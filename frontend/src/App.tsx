import React, { useState, useRef, useEffect } from 'react'
import { Send, Sparkles, LayoutDashboard, MessageSquare, Terminal as TerminalIcon } from 'lucide-react'
import { useDataSense } from './hooks/useDataSense'
import { DropZone } from './components/DropZone'
import { AgentThinking } from './components/AgentThinking'
import { DynamicComponent } from './components/DynamicComponent'
import { CopilotProvider, useCopilot } from './context/CopilotContext'

function Dashboard() {
  const {
    status,
    result,
    error,
    progress,
    chatHistory,
    chatLoading,
    analyze,
    sendChat,
    reset,
  } = useDataSense()

  const { agentStatus, agentInsights, setAgentStatus, addInsight, clearInsights } = useCopilot()
  const [dashboardSeed, setDashboardSeed] = useState(0)
  const [chatInput, setChatInput] = useState('')
  const [components, setComponents] = useState<any[]>([])
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Sync Copilot Status
  useEffect(() => {
    if (status === 'uploading' || status === 'analyzing') setAgentStatus('analyzing')
    else if (status === 'done') setAgentStatus('rendering')
    else setAgentStatus('idle')
  }, [status])

  // Sync Insights & Dashboard (A2UI Sync)
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    if (status === 'done' && result) {
      setDashboardSeed(Math.random())
      setComponents(result.components)
      clearInsights()
      result.insights?.forEach(ins => addInsight(ins))
    }
  }, [chatHistory, chatLoading, status, !!result])

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || chatLoading) return
    sendChat(chatInput)
    setChatInput('')
  }

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('index', index.toString())
  }

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    const sourceIndex = parseInt(e.dataTransfer.getData('index'))
    const newComponents = [...components]
    const [removed] = newComponents.splice(sourceIndex, 1)
    newComponents.splice(targetIndex, 0, removed)
    setComponents(newComponents)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  // Handle enter key in textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleChatSubmit(e)
    }
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-logo">
          <span className="logo-text">DATASENSE</span>
          <span className="header-badge">AGENTIC v1.0</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <button className="chat-btn">
            LET'S CHAT
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <main className={`main-layout ${status === 'done' ? 'with-sidebar' : ''}`}>
        
        {/* Left/Main Area: Dashboard & Upload */}
        <div className="dashboard-area" style={{ flex: 1 }}>
          {status === 'idle' && (
            <DropZone onFile={analyze} />
          )}

          {(status === 'uploading' || status === 'analyzing') && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 2rem' }}>
              <AgentThinking insights={[]} progress={progress} status={status} />
            </div>
          )}

          {error && (
            <div style={{ padding: '4rem 2rem', maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
              <div className="alert-component critical" style={{ marginBottom: '2rem' }}>
                <div className="alert-icon">⚠️</div>
                <div>
                  <h4 className="alert-title">Analysis Failed</h4>
                  <p className="alert-message">{error}</p>
                </div>
              </div>
              <button onClick={reset} className="dropzone-cta">Try Again</button>
            </div>
          )}

          {status === 'done' && result && (
            <div className="dashboard">
              <div className="dashboard-header">
                <div>
                  <h2 className="display">Dashboard</h2>
                  <span className="dashboard-filename mono">{result.filename}</span>
                </div>
                <button className="chat-btn" onClick={reset}>
                  RE-UPLOAD
                </button>
              </div>

              {/* Agent's generated components grid */}
              <div className="components-grid">
                {components.map((spec, idx) => (
                  <DynamicComponent
                    key={`${spec.type}-${idx}`}
                    spec={spec}
                    delayMs={idx * 50}
                    seed={dashboardSeed + idx}
                    onDragStart={(e) => handleDragStart(e, idx)}
                    onDrop={(e) => handleDrop(e, idx)}
                    onDragOver={handleDragOver}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Copilot Engine & Chat */}
        <aside className={`sidebar ${status === 'idle' ? 'hidden' : ''}`}>
          <div className="sidebar-header">
            <span className="sidebar-title">COPILOT_ENGINE</span>
            <span className={`sidebar-badge ${agentStatus}`}>{agentStatus.toUpperCase()}</span>
          </div>

          <div className="chat-messages">
            {/* A2UI Sync Log */}
            <div className="insights-panel">
              <div className="insights-title mono">
                <Sparkles size={12} className="text-amber-400" /> A2UI_SYNC_LOG
              </div>
              {agentInsights.length === 0 && (status === 'analyzing' || status === 'uploading') ? (
                <div className="log-entry pulse mono" style={{ fontSize: '11px', padding: '10px' }}>
                  <span className="text-amber-500">&gt;</span> INITIALIZING_A2UI_STREAM...
                </div>
              ) : (
                agentInsights.map((insight, idx) => (
                  <div key={idx} className="insight-item mono animate-slide-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                    <span className="text-emerald-500">✔</span> {insight}
                  </div>
                ))
              )}
            </div>

            {/* Chat History (Only visible when analysis is done) */}
            {status === 'done' && (
              <>
                {chatHistory.length === 0 ? (
                  <div className="empty-chat mono" style={{ opacity: 0.5 }}>
                    <p>&gt; READY_FOR_QUERY</p>
                    <p style={{ fontSize: '11px' }}>System awaits data analysis requests...</p>
                  </div>
                ) : (
                  chatHistory.map((msg, idx) => (
                    <div key={idx} className={`chat-message ${msg.role}`}>
                      {msg.content}
                    </div>
                  ))
                )}

                {/* Loading Indicator */}
                {chatLoading && (
                  <div className="chat-message assistant" style={{ display: 'flex', gap: '4px' }}>
                    <span className="thinking-pulse" style={{ width: 6, height: 6 }} />
                    <span className="thinking-pulse" style={{ width: 6, height: 6, animationDelay: '0.2s' }} />
                    <span className="thinking-pulse" style={{ width: 6, height: 6, animationDelay: '0.4s' }} />
                  </div>
                )}
              </>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input (Only visible when analysis is done) */}
          {status === 'done' && (
            <form className="chat-input-area" onSubmit={handleChatSubmit}>
              <textarea
                className="chat-input"
                placeholder="Ask about your data..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                disabled={chatLoading}
              />
              <button
                type="submit"
                className="chat-send-btn"
                disabled={!chatInput.trim() || chatLoading}
              >
                <Send size={18} />
              </button>
            </form>
          )}
        </aside>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <CopilotProvider>
      <Dashboard />
    </CopilotProvider>
  )
}
