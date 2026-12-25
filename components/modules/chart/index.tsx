'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts'
import { cva } from 'class-variance-authority'
import s from './chart.module.scss'
import {
  CHART_AREA_MARGIN,
  CHART_AXIS_TICK,
  CHART_BAR_MARGIN,
  CHART_COLOR,
  CHART_DEFAULT_HEIGHT,
  CHART_LINE_MARGIN,
  CHART_REFERENCE_LINE,
  CHART_TOOLTIP_CONTENT_STYLE,
  CHART_TOOLTIP_CURSOR,
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  type ChartProps,
} from './config'

export type { ChartDatum, ChartProps, ChartTone } from './config'

const variants = cva(s.chart, {
  variants: {
    tone: {
      default: '',
      muted: s.chart__muted,
      warning: s.chart__warning,
    },
  },
  defaultVariants: { tone: 'default' },
})

function Frame({
  height = CHART_DEFAULT_HEIGHT,
  tone,
  className,
  children,
}: Pick<ChartProps, 'height' | 'tone' | 'className'> & { children: React.ReactElement }) {
  return (
    <div className={variants({ tone, className })} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  )
}

function Extras({
  showAxis,
  showTooltip,
  referenceValue,
}: Pick<ChartProps, 'showAxis' | 'showTooltip' | 'referenceValue'>) {
  return (
    <>
      {showAxis && (
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} />
      )}
      {showTooltip && (
        <Tooltip
          cursor={CHART_TOOLTIP_CURSOR}
          contentStyle={CHART_TOOLTIP_CONTENT_STYLE}
          itemStyle={CHART_TOOLTIP_ITEM_STYLE}
          labelStyle={CHART_TOOLTIP_LABEL_STYLE}
        />
      )}
      {referenceValue !== undefined && <ReferenceLine y={referenceValue} {...CHART_REFERENCE_LINE} />}
    </>
  )
}

export function ChartLine({ data, height, tone, className, ...extras }: ChartProps) {
  return (
    <Frame height={height} tone={tone} className={className}>
      <LineChart data={data} margin={CHART_LINE_MARGIN}>
        <Extras {...extras} />
        <Line
          type="monotone"
          dataKey="value"
          stroke={CHART_COLOR}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </Frame>
  )
}

export function ChartArea({ data, height, tone, className, ...extras }: ChartProps) {
  return (
    <Frame height={height} tone={tone} className={className}>
      <AreaChart data={data} margin={CHART_AREA_MARGIN}>
        <Extras {...extras} />
        <Area
          type="monotone"
          dataKey="value"
          stroke={CHART_COLOR}
          strokeWidth={2}
          fill={CHART_COLOR}
          fillOpacity={0.2}
          isAnimationActive={false}
        />
      </AreaChart>
    </Frame>
  )
}

export function ChartBar({ data, height, tone, className, ...extras }: ChartProps) {
  return (
    <Frame height={height} tone={tone} className={className}>
      <BarChart data={data} margin={CHART_BAR_MARGIN}>
        <Extras {...extras} />
        <Bar dataKey="value" fill={CHART_COLOR} radius={0} isAnimationActive={false} />
      </BarChart>
    </Frame>
  )
}

export const Chart = { Line: ChartLine, Area: ChartArea, Bar: ChartBar }

export default Chart
export { ChartLine as Line, ChartArea as Area, ChartBar as Bar }
