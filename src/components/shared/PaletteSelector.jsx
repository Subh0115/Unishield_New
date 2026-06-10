import React from 'react'

const PALETTES = [
  { id: 'security', name: 'Security', colors: ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#2563eb', '#7c3aed'] },
  { id: 'ocean', name: 'Ocean', colors: ['#0c4a6e', '#0369a1', '#0284c7', '#38bdf8', '#7dd3fc', '#bae6fd'] },
  { id: 'forest', name: 'Forest', colors: ['#14532d', '#166534', '#15803d', '#22c55e', '#4ade80', '#86efac'] },
  { id: 'sunset', name: 'Sunset', colors: ['#7c2d12', '#9a3412', '#c2410c', '#ea580c', '#f97316', '#fdba74'] },
  { id: 'neon', name: 'Neon', colors: ['#f43f5e', '#a855f7', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'] },
  { id: 'mono', name: 'Mono', colors: ['#111827', '#374151', '#6b7280', '#9ca3af', '#d1d5db', '#f3f4f6'] }
]

export default function PaletteSelector({ selected, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {PALETTES.map(p => (
        <button key={p.id} onClick={() => onChange(p.id)}
          className={`p-1.5 rounded-lg border transition-all ${selected === p.id ? 'border-[#EF843C] ring-1 ring-[#EF843C]' : 'border-transparent hover:border-[#2d3140]'}`}>
          <div className="flex gap-0.5 mb-0.5">
            {p.colors.slice(0, 4).map((c, i) => (
              <div key={i} className="flex-1 h-2 rounded-sm" style={{ backgroundColor: c }} />
            ))}
          </div>
          <div className="text-[8px] text-[#9ca3af]">{p.name}</div>
        </button>
      ))}
    </div>
  )
}
