import { ComponentSpec } from '../hooks/useDataSense'
import { KPICard } from './KPICard'
import { BarChartComponent } from './BarChartComponent'
import { LineChartComponent } from './LineChartComponent'
import { AreaChartComponent } from './AreaChartComponent'
import { PieChartComponent } from './PieChartComponent'
import { ScatterPlotComponent } from './ScatterPlotComponent'
import { RadarChartComponent } from './RadarChartComponent'
import { AlertComponent } from './AlertComponent'

interface DynamicComponentProps {
  spec: ComponentSpec
  delayMs?: number
  seed?: number
  onDragStart?: (e: React.DragEvent) => void
  onDrop?: (e: React.DragEvent) => void
  onDragOver?: (e: React.DragEvent) => void
}

const VARIANTS = ['variant-tech', 'variant-minimal', 'variant-inset', 'variant-highlight', '']

export function DynamicComponent({ 
  spec, 
  delayMs = 0, 
  seed = 0,
  onDragStart,
  onDrop,
  onDragOver
}: DynamicComponentProps) {
  const { type, props, data, size = 'medium' } = spec

  // Select a variant based on the seed
  const variantIndex = Math.floor(Math.abs(Math.sin(seed) * VARIANTS.length))
  const variantClass = VARIANTS[variantIndex]

  // Bento Box sizing class
  const bentoClass = `bento-${size}`

  const renderContent = () => {
    switch (type) {
      case 'KPICard':
        return <KPICard {...props as any} variantClass={variantClass} />
      case 'BarChart':
        return <BarChartComponent {...props as any} data={data} variantClass={variantClass} />
      case 'LineChart':
        return <LineChartComponent {...props as any} data={data} variantClass={variantClass} />
      case 'AreaChart':
        return <AreaChartComponent {...props as any} data={data} variantClass={variantClass} />
      case 'PieChart':
        return <PieChartComponent {...props as any} data={data} variantClass={variantClass} />
      case 'ScatterPlot':
        return <ScatterPlotComponent {...props as any} data={data} variantClass={variantClass} />
      case 'RadarChart':
        return <RadarChartComponent {...props as any} data={data} variantClass={variantClass} />
      case 'Alert':
        return <AlertComponent {...props as any} variantClass={variantClass} />
      default:
        console.warn(`Unknown component type: ${type}`)
        return null
    }
  }

  const content = renderContent()
  if (!content) return null

  return (
    <div
      className={`animate-fade-in ${bentoClass}`}
      style={{ animationDelay: `${delayMs}ms`, animationFillMode: 'both' }}
      draggable
      onDragStart={onDragStart}
      onDrop={onDrop}
      onDragOver={onDragOver}
    >
      {content}
    </div>
  )
}
