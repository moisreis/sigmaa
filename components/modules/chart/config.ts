export type ChartTone = 'default' | 'muted' | 'warning'

export interface ChartDatum {
  label: string
  value: number
}

export interface ChartProps {
  data: ChartDatum[]
  height?: number
  tone?: ChartTone
  showAxis?: boolean
  showTooltip?: boolean
  referenceValue?: number
  className?: string
}

export const CHART_COLOR = 'var(--chart-color)'
export const CHART_DEFAULT_HEIGHT = 48

export const CHART_AXIS_TICK = {
  fontSize: 11,
  fill: 'var(--chart-text)',
  fillOpacity: 0.85,
}

export const CHART_TOOLTIP_CURSOR = { stroke: 'var(--chart-grid)' }

export const CHART_TOOLTIP_CONTENT_STYLE = {
  background: 'var(--s-color-base-surface)',
  color: 'var(--s-color-text-body)',
  border: '1px solid var(--s-color-base-border)',
  borderRadius: 0,
  boxShadow: 'none',
  fontSize: 12,
}

export const CHART_TOOLTIP_ITEM_STYLE = { color: 'var(--s-color-text-body)' }
export const CHART_TOOLTIP_LABEL_STYLE = { color: 'var(--s-color-text-body)' }

export const CHART_REFERENCE_LINE = {
  stroke: 'var(--chart-ref)',
  strokeOpacity: 0.6,
  strokeDasharray: '4 4',
}

export const CHART_LINE_MARGIN = { top: 4, right: 4, bottom: 0, left: 4 }
export const CHART_AREA_MARGIN = { top: 4, right: 0, bottom: 0, left: 0 }
export const CHART_BAR_MARGIN = { top: 4, right: 0, bottom: 0, left: 0 }
