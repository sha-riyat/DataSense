import { useCallback, useState } from 'react'

interface DropZoneProps {
  onFile: (file: File) => void
  disabled?: boolean
}

export function DropZone({ onFile, disabled }: DropZoneProps) {
  const [dragOver, setDragOver] = useState(false)

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      if (disabled) return
      const file = e.dataTransfer.files[0]
      if (file?.name.endsWith('.csv')) onFile(file)
    },
    [onFile, disabled]
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) onFile(file)
    },
    [onFile]
  )

  return (
    <div className="dropzone-container">
      <div className="dropzone-hero">
        <h1 className="display-lg">The Precisely Coded Dashboard</h1>
        <p className="subheading">
          Upload a CSV file. Our agentic interface constructs 
          a functional analysis workspace instantly. No templates. No friction.
        </p>
      </div>

      <div
        id="csv-dropzone"
        className={`dropzone${dragOver ? ' drag-over' : ''}`}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onClick={() => !disabled && document.getElementById('csv-file-input')?.click()}
      >
        <span className="dropzone-icon mono">01</span>
        <h4 className="dropzone-title">
          {dragOver ? 'RELEASE TO ANALYZE' : 'DROP CSV HERE'}
        </h4>
        <p className="dropzone-sub mono">DATA_INPUT_CHANNEL_01</p>
        
        <button id="browse-csv-btn" className="dropzone-cta" type="button" disabled={disabled}>
          START ANALYSIS
        </button>
        
        <input
          id="csv-file-input"
          type="file"
          accept=".csv"
          style={{ display: 'none' }}
          onChange={handleChange}
        />
      </div>

      <div style={{ marginTop: '64px', display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {['SALES_REPORT.CSV', 'NETWORK_LOGS.CSV', 'USER_METRICS.CSV'].map((name) => (
          <span
            key={name}
            className="mono"
            style={{
              fontSize: '13px',
              color: 'var(--text-ash)',
              background: 'var(--bg-deep)',
              border: '1px solid var(--border-dim)',
              padding: '6px 16px',
              borderRadius: 'var(--radius-pill)',
              textTransform: 'uppercase'
            }}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  )
}
