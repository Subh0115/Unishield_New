import React, { useMemo } from 'react'
import { Treemap, ResponsiveContainer, Tooltip } from 'recharts'

const COLORS = ['#EF843C', '#8b5cf6', '#06b6d4', '#22c55e', '#eab308', '#f97316', '#dc2626', '#7c3aed', '#14b8a6', '#f43f5e']

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  if (!d) return null
  return (
    <div className="bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg px-3 py-2 text-[11px] shadow-xl">
      <div className="font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{d.name}</div>
      <div className="text-[#6b7280]">{d.value?.toLocaleString()}</div>
    </div>
  )
}

function TreemapContent({ depth, x, y, width, height, name, value, payload }) {
  const isLarge = width > 30 && height > 20
  return (
    <g>
      <rect x={x} y={y} width={width} height={height}
        fill={payload?.fill || COLORS[depth % COLORS.length]}
        stroke="#fff" strokeWidth={1} rx={2} ry={2} />
      {isLarge && (
        <text x={x + width / 2} y={y + height / 2}
          textAnchor="middle" fill="#fff"
          fontSize={Math.min(12, Math.max(8, width / 10))}
          fontWeight={600}
          style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
          {name}
        </text>
      )}
    </g>
  )
}

export default function TreemapChartView({ data, config = {}, onClick }) {
  const colors = config.colors || COLORS

  const chartData = useMemo(() => {
    if (!data || data.length === 0) return []
    return data.map((d, i) => ({
      name: d.name || d.key || `Item ${i + 1}`,
      value: d.value || d.doc_count || 0,
      fill: d.color || colors[i % colors.length]
    }))
  }, [data, colors])

  if (!chartData.length) {
    return <div className="h-full flex items-center justify-center text-[10px] text-[#9ca3af]">No data</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <Treemap
        data={chartData}
        dataKey="value"
        aspectRatio={4 / 3}
        stroke="#fff"
        fill="#6b7280"
        content={<TreemapContent />}
        onClick={onClick ? (entry) => onClick(entry) : undefined}
      >
        <Tooltip content={<CustomTooltip />} />
      </Treemap>
    </ResponsiveContainer>
  )
}
