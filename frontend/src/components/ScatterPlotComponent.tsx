import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis
} from 'recharts'

interface ScatterPlotComponentProps {
  title: string
  xKey: string
  yKey: string
  insight?: string
  data?: Record<string, unknown>[]
  variantClass?: string
}

export function ScatterPlotComponent({ title, xKey, yKey, insight, data = [], variantClass = '' }: ScatterPlotComponentProps) {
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
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-dim)" vertical={false} />
            <XAxis
              type="number"
              dataKey={xKey}
              name={xKey}
              tick={{ fill: 'var(--text-ash)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="number"
              dataKey={yKey}
              name={yKey}
              tick={{ fill: 'var(--text-ash)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
            />
            <ZAxis range={[60, 400]} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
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
            <Scatter name={title} data={data} fill="var(--accent-amber)" shape="circle" />
          </ScatterChart>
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
