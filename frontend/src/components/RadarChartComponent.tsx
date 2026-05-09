import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts'

interface RadarChartComponentProps {
  title: string
  nameKey: string
  valueKey: string
  insight?: string
  data?: Record<string, unknown>[]
  variantClass?: string
}

export function RadarChartComponent({ title, nameKey, valueKey, insight, data = [], variantClass = '' }: RadarChartComponentProps) {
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
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="var(--border-dim)" />
            <PolarAngleAxis
              dataKey={nameKey}
              tick={{ fill: 'var(--text-ash)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 'auto']}
              tick={{ fill: 'var(--text-ash)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--bg-midnight)',
                borderColor: 'var(--border-dim)',
                borderRadius: '0px',
                color: 'var(--text-polar)',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                border: '1px solid var(--border-dim)'
              }}
              itemStyle={{ color: 'var(--accent-amber)' }}
              labelStyle={{ color: 'var(--text-ash)' }}
            />
            <Radar
              name={title}
              dataKey={valueKey}
              stroke="var(--accent-amber)"
              fill="var(--accent-amber)"
              fillOpacity={0.5}
            />
          </RadarChart>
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
