import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface BarChartComponentProps {
  title: string
  xKey: string
  yKey: string
  insight?: string
  data?: Record<string, unknown>[]
  variantClass?: string
}

export function BarChartComponent({ title, xKey, yKey, insight, data = [], variantClass = '' }: BarChartComponentProps) {
  if (!data || data.length === 0) {
    return (
      <div className={`card ${variantClass}`}>
        <h4 className="heading mono">{title}</h4>
        <p className="mono" style={{ color: 'var(--text-ash)', marginTop: '12px' }}>DATA_STREAM_NULL</p>
      </div>
    )
  }

  return (
    <div className={`card ${variantClass}`}>
      <div className="card-header">
        <h4 className="heading mono" style={{ textTransform: 'uppercase' }}>{title}</h4>
      </div>

      <div style={{ width: '100%', height: 320, marginTop: '24px' }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-dim)" />
            <XAxis
              dataKey={xKey}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--text-ash)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
              dy={10}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--text-ash)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
              tickFormatter={(val) => {
                if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`
                if (val >= 1000) return `${(val / 1000).toFixed(1)}k`
                return val
              }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{
                backgroundColor: 'var(--bg-midnight)',
                borderColor: 'var(--border-dim)',
                borderRadius: '0px',
                color: 'var(--text-polar)',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px'
              }}
              itemStyle={{ color: 'var(--accent-amber)' }}
            />
            <Bar
              dataKey={yKey}
              fill="var(--text-polar)"
              radius={[0, 0, 0, 0]}
              animationDuration={1500}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {insight && (
        <div className="card-insight mono" style={{ fontSize: '13px' }}>
          <span style={{ color: 'var(--accent-amber)' }}>&gt;</span> {insight}
        </div>
      )}
    </div>
  )
}
