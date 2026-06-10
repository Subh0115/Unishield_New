import React from 'react'

const PALETTES = [
  { id: 'security', colors: ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#2563eb', '#7c3aed'] },
  { id: 'ocean', colors: ['#0c4a6e', '#0369a1', '#0284c7', '#38bdf8', '#7dd3fc', '#bae6fd'] },
  { id: 'forest', colors: ['#14532d', '#166534', '#15803d', '#22c55e', '#4ade80', '#86efac'] },
  { id: 'sunset', colors: ['#7c2d12', '#9a3412', '#c2410c', '#ea580c', '#f97316', '#fdba74'] }
]

export default function ColorPicker({ value = '#EF843C', onChange, showPalettes = true }) {
  return (
    <div className="flex items-center gap-2">
      <input type="color" value={value} onChange={e => onChange(e.target.value)}
        className="w-7 h-7 rounded cursor-pointer border border-[#e5e7eb] dark:border-[#2d3140]" />
      <input value={value} onChange={e => onChange(e.target.value)}
        className="ginput text-[10px] px-1.5 py-1 w-20 font-mono" />
      {showPalettes && (
        <div className="flex gap-0.5">
          {PALETTES.map(p => (
            <button key={p.id} onClick={() => onChange(p.colors[0])}
              className="w-4 h-4 rounded-sm hover:scale-110 transition-transform"
              style={{ backgroundColor: p.colors[0] }} title={p.id} />
          ))}
        </div>
      )}
    </div>
  )
}
