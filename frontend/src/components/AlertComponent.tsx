import { AlertTriangle, AlertCircle } from 'lucide-react'

interface AlertComponentProps {
  title: string
  message: string
  severity?: 'warning' | 'critical'
  variantClass?: string
}

export function AlertComponent({ title, message, severity = 'warning', variantClass = '' }: AlertComponentProps) {
  return (
    <div className={`alert-component ${severity} ${variantClass}`}>
      <div className="alert-icon" style={{ marginTop: '4px' }}>
        {severity === 'critical' ? <AlertCircle size={18} /> : <AlertTriangle size={18} />}
      </div>
      <div>
        <h4 className="alert-title mono" style={{ textTransform: 'uppercase', fontSize: '14px' }}>
          {severity.toUpperCase()}: {title}
        </h4>
        <p className="alert-message mono" style={{ fontSize: '13px', color: 'var(--text-ash)', marginTop: '4px' }}>
          {message}
        </p>
      </div>
    </div>
  )
}
