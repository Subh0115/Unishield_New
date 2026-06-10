import React from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts'

const COLORS = ['#EF843C', '#8b5cf6', '#06b6d4', '#22c55e', '#eab308', '#f97316', '#dc2626', '#7c3aed']

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg px-3 py-2 text-[11px] shadow-xl">
      <div className="text-[#9ca3af] dark:text-[#6b7280] mb-1">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: p.color }} />
          <span style={{ color: p.color }}>{p.name}: <span className="font-semibold text-[#1a1c23] dark:text-white">{p.value?.toLocaleString()}</span></span>
        </div>
      ))}
    </div>
  )
}

export default function BarChartView({ data, config = {}, onClick }) {
  const isHorizontal = config.subtype === 'horizontal'
  const isStacked = config.subtype === 'stacked'
  const showLegend = config.display?.showLegend !== false
  const cursor = onClick ? 'pointer' : 'default'

  if (!data || data.length === 0) {
    return <div className="h-full flex items-center justify-center text-[10px] text-[#9ca3af]">No data</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout={isHorizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 8, right: 8, bottom: 0, left: isHorizontal ? 60 : 0 }}
      >
        {!isHorizontal && <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} interval={0} angle={data.length > 8 ? -35 : 0} textAnchor={data.length > 8 ? 'end' : 'middle'} height={data.length > 8 ? 50 : 30} />}
        {isHorizontal && <YAxis dataKey="name" type="category" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={60} />}
        {isHorizontal && <XAxis type="number" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />}
        {!isHorizontal && <YAxis tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />}
        <Tooltip content={<CustomTooltip />} />
        {showLegend && <Legend wrapperStyle={{ fontSize: 10 }} />}
        <Bar
          dataKey="value"
          radius={isHorizontal ? [0, 3, 3, 0] : [3, 3, 0, 0]}
          stackId={isStacked ? 'stack' : undefined}
          maxBarSize={40}
          onClick={onClick ? (entry) => onClick(entry) : undefined}
          style={{ cursor }}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
          ))}
        </Bar>
        {isStacked && <Bar dataKey="value2" stackId="stack" fill="#374151" radius={[3, 3, 0, 0]} maxBarSize={40} />}
      </BarChart>
    </ResponsiveContainer>
  )
}
