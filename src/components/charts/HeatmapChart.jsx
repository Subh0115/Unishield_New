import React from 'react'

export default function HeatmapChart({ data, config = {}, onClick }) {
  if (!data || data.length === 0) {
    return <div className="h-full flex items-center justify-center text-[10px] text-[#9ca3af]">No data</div>
  }

  const maxVal = Math.max(...data.map(d => d.value || 0), 1)
  const cols = Math.ceil(Math.sqrt(data.length))
  const cellSize = Math.min(40, Math.floor(100 / cols))

  return (
    <div className="w-full h-full flex items-center justify-center p-2">
      <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${cols}, ${cellSize}px)` }}>
        {data.map((d, i) => {
          const intensity = d.value / maxVal
          const r = Math.round(220 * (1 - intensity))
          const g = Math.round(120 * (1 - intensity))
          const b = Math.round(60 * (1 - intensity) + 60 * intensity)
          return (
            <div
              key={i}
              onClick={onClick ? () => onClick(d) : undefined}
              className={`flex items-center justify-center rounded text-[8px] font-mono text-white ${onClick ? 'cursor-pointer hover:opacity-80' : ''}`}
              style={{ width: cellSize, height: cellSize, backgroundColor: `rgb(${r}, ${g}, ${b})` }}
              title={`${d.name || ''}: ${d.value}`}
            >
              {d.value}
            </div>
          )
        })}
      </div>
    </div>
  )
}
