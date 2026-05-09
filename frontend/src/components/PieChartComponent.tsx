import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'

interface PieChartComponentProps {
  title: string
  nameKey: string
  valueKey: string
  insight?: string
  data?: Record<string, unknown>[]
  variantClass?: string
}

const COLORS = [
  '#f3f3f3', // Polar White
  '#e7c59a', // Amber Glow
  '#949494', // Ash Gray
  '#c1c1c1', // Slate
  '#333333', // Dark Carbon
  '#00ac5c', // Neon Green
]

export function PieChartComponent({ title, nameKey, valueKey, insight, data = [], variantClass = '' }: PieChartComponentProps) {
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
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={5}
              dataKey={valueKey}
              nameKey={nameKey}
              animationDuration={1500}
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="var(--bg-deep)" strokeWidth={2} />
              ))}
            </Pie>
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
              itemStyle={{ color: 'var(--text-polar)' }}
              labelStyle={{ color: 'var(--text-ash)' }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36} 
              formatter={(value) => <span className="mono" style={{ color: 'var(--text-ash)', fontSize: '11px' }}>{value.toUpperCase()}</span>}
            />
          </PieChart>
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
