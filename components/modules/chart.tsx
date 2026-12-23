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

export interface ChartDatum {
  label: string
  value: number
}

interface ChartProps {
  data: ChartDatum[]
  height?: number
  tone?: 'default' | 'muted' | 'warning'
  showAxis?: boolean
  showTooltip?: boolean
  referenceValue?: number
  className?: string
}

const COLOR = 'var(--chart-color)'

function Frame({
  height = 48,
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
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: 'var(--chart-text)', fillOpacity: 0.85 }}
        />
      )}
      {showTooltip && (
        <Tooltip
          cursor={{ stroke: 'var(--chart-grid)' }}
          contentStyle={{
            background: 'var(--s-color-base-surface)',
            color: 'var(--s-color-text-body)',
            border: '1px solid var(--s-color-base-border)',
            borderRadius: 0,
            boxShadow: 'none',
            fontSize: 12,
          }}
          itemStyle={{ color: 'var(--s-color-text-body)' }}
          labelStyle={{ color: 'var(--s-color-text-body)' }}
        />
      )}
      {referenceValue !== undefined && (
        <ReferenceLine
          y={referenceValue}
          stroke="var(--chart-ref)"
          strokeOpacity={0.6}
          strokeDasharray="4 4"
        />
      )}
    </>
  )
}

export function ChartLine({ data, height, tone, className, ...extras }: ChartProps) {
  return (
    <Frame height={height} tone={tone} className={className}>
      <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
        <Extras {...extras} />
        <Line
          type="monotone"
          dataKey="value"
          stroke={COLOR}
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
      <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <Extras {...extras} />
        <Area
          type="monotone"
          dataKey="value"
          stroke={COLOR}
          strokeWidth={2}
          fill={COLOR}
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
      <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <Extras {...extras} />
        <Bar dataKey="value" fill={COLOR} radius={0} isAnimationActive={false} />
      </BarChart>
    </Frame>
  )
}

export const Chart = { Line: ChartLine, Area: ChartArea, Bar: ChartBar }

export default Chart
export { ChartLine as Line, ChartArea as Area, ChartBar as Bar }
