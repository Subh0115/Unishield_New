import React, { useMemo } from 'react'
import { Treemap, ResponsiveContainer, Tooltip } from 'recharts'

const COUNTRY_COLORS = {
  US: '#2563eb', CN: '#dc2626', RU: '#7c3aed', GB: '#059669',
  DE: '#d97706', FR: '#0284c7', JP: '#be123c', KR: '#4f46e5',
  IN: '#ea580c', BR: '#16a34a', CA: '#2563eb', AU: '#ca8a04',
  NL: '#0891b2', SE: '#1d4ed8', IT: '#b91c1c', ES: '#b45309',
  SG: '#e11d48', HK: '#dc2626', TW: '#4338ca', AE: '#0d9488',
  SA: '#15803d', IL: '#1e40af', IR: '#881337', KP: '#831843',
  ZA: '#166534', AR: '#9d174d', MX: '#b45309', TH: '#0f766e',
  VN: '#065f46', PH: '#0e7490', ID: '#134e4a', TR: '#78350f',
  PL: '#3730a3', UA: '#1d4ed8', RO: '#1e3a5f', CZ: '#1e3a8a'
}

const DEFAULT_COLOR = '#6b7280'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  if (!d) return null
  return (
    <div className="bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg px-3 py-2 text-[11px] shadow-xl">
      <div className="flex items-center gap-2 mb-1">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.fill || DEFAULT_COLOR }} />
        <span className="font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{d.name}</span>
      </div>
      <div className="text-[#6b7280]">
        <span className="font-semibold text-[#1a1c23] dark:text-white">{d.value?.toLocaleString()}</span> alerts
      </div>
    </div>
  )
}

function TreemapContent({ root, depth, x, y, width, height, index, payload, rank, name, value }) {
  const isLarge = width > 40 && height > 24
  return (
    <g>
      <rect x={x} y={y} width={width} height={height}
        fill={payload?.fill || DEFAULT_COLOR} stroke="#fff" strokeWidth={1}
        rx={2} ry={2} />
      {isLarge && (
        <>
          <text x={x + width / 2} y={y + height / 2 - 4}
            textAnchor="middle" fill="#fff" fontSize={11} fontWeight={600}
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
            {payload?.name || name}
          </text>
          <text x={x + width / 2} y={y + height / 2 + 12}
            textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize={9}>
            {value?.toLocaleString()}
          </text>
        </>
      )}
    </g>
  )
}

export default function GeoMapChart({ data, config = {}, onClick }) {
  const treemapData = useMemo(() => {
    if (!data || data.length === 0) return []
    const total = data.reduce((s, d) => s + (d.value || 0), 0)
    return data.map(d => ({
      name: d.name || d.key || 'Unknown',
      value: d.value || d.doc_count || 0,
      fill: COUNTRY_COLORS[d.key] || COUNTRY_COLORS[d.name] || d.color || DEFAULT_COLOR,
      percent: total > 0 ? ((d.value || d.doc_count || 0) / total * 100).toFixed(1) : 0
    }))
  }, [data])

  if (!treemapData.length) {
    return <div className="h-full flex items-center justify-center text-[10px] text-[#9ca3af]">No geo data</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <Treemap
        data={treemapData}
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
