import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react'

interface KPICardProps {
  title: string
  value: number
  unit?: string
  trend?: 'up' | 'down' | 'neutral'
  insight?: string
  variantClass?: string
}

export function KPICard({ title, value, unit = '', trend = 'neutral', insight, variantClass = '' }: KPICardProps) {
  const formattedValue = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
  }).format(value)

  return (
    <div className={`card kpi-card ${variantClass}`}>
      <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 className="heading-sm mono">{title}</h4>
        {trend && (
          <span className={`kpi-trend ${trend}`}>
            {trend === 'up' && <ArrowUpRight size={12} />}
            {trend === 'down' && <ArrowDownRight size={12} />}
            {trend === 'neutral' && <Minus size={12} />}
            <span style={{ marginLeft: '4px' }}>{trend.toUpperCase()}</span>
          </span>
        )}
      </div>

      <div style={{ margin: '12px 0' }}>
        <span className="kpi-value">{formattedValue}</span>
        {unit && <span className="kpi-unit mono" style={{ marginLeft: '8px' }}>{unit}</span>}
      </div>

      {insight && (
        <div className="card-insight mono">
          <span style={{ color: 'var(--accent-amber)' }}>&gt;</span> {insight}
        </div>
      )}
    </div>
  )
}
