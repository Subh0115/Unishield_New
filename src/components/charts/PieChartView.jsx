import React from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const DEFAULT_COLORS = ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#2563eb', '#7c3aed', '#06b6d4', '#f97316']
const PALETTES = {
  security: ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#2563eb', '#7c3aed'],
  ocean: ['#0c4a6e', '#0369a1', '#0284c7', '#38bdf8', '#7dd3fc', '#bae6fd'],
  forest: ['#14532d', '#166534', '#15803d', '#22c55e', '#4ade80', '#86efac'],
  sunset: ['#7c2d12', '#9a3412', '#c2410c', '#ea580c', '#f97316', '#fdba74'],
  neon: ['#f43f5e', '#a855f7', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b']
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg px-3 py-2 text-[11px] shadow-xl">
      <div className="flex items-center gap-2 mb-1">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
        <span className="font-medium text-[#1a1c23] dark:text-[#e4e6eb]">{d.name}</span>
      </div>
      <div className="text-[#6b7280] dark:text-[#9ca3af]">
        <span className="font-semibold text-[#1a1c23] dark:text-white">{d.value?.toLocaleString()}</span>
        <span className="ml-1">({d.payload?.percent ? (d.payload.percent * 100).toFixed(1) + '%' : ''})</span>
      </div>
    </div>
  )
}

export default function PieChartView({ data, config = {}, onClick }) {
  const design = config.design || {}
  const colors = PALETTES[design.colors?.palette] || DEFAULT_COLORS
  const isDonut = config.subtype === 'donut' || config.subtype === 'semi-circle'
  const showLegend = config.display?.showLegend !== false

  const total = data.reduce((s, d) => s + (d.value || 0), 0)
  const withPercent = data.map(d => ({ ...d, percent: total > 0 ? d.value / total : 0 }))

  const handlePieClick = (_data, index) => {
    if (onClick && withPercent[index]) onClick(withPercent[index])
  }

  return (
    <div className="w-full h-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 4, right: 4, bottom: showLegend ? 20 : 4, left: 4 }}>
          <Pie
            data={withPercent}
            cx="50%" cy="50%"
            innerRadius={isDonut ? '55%' : 0}
            outerRadius="80%"
            paddingAngle={2}
            dataKey="value"
            startAngle={config.subtype === 'semi-circle' ? 180 : 0}
            endAngle={config.subtype === 'semi-circle' ? 0 : 360}
            onClick={onClick ? handlePieClick : undefined}
            style={{ cursor: onClick ? 'pointer' : 'default' }}
          >
            {withPercent.map((entry, i) => (
              <Cell key={i} fill={entry.color || colors[i % colors.length]} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          {showLegend && (
            <Legend
              layout="horizontal"
              verticalAlign="bottom"
              wrapperStyle={{ fontSize: 10, color: '#9ca3af', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              formatter={(value) => <span className="text-[10px] text-[#6b7280] dark:text-[#9ca3af]">{value}</span>}
            />
          )}
        </PieChart>
      </ResponsiveContainer>
      {isDonut && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-lg font-bold text-[#1a1c23] dark:text-[#e4e6eb]">{total.toLocaleString()}</div>
            <div className="text-[9px] text-[#9ca3af] dark:text-[#6b7280]">Total</div>
          </div>
        </div>
      )}
    </div>
  )
}
