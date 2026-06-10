import React from 'react'

const QUICK_PRESETS = [
  { label: '30m', value: 'now-30m' },
  { label: '1h', value: 'now-1h' },
  { label: '6h', value: 'now-6h' },
  { label: '24h', value: 'now-24h' },
  { label: '7d', value: 'now-7d' },
  { label: '30d', value: 'now-30d' }
]

export default function TimeRangeSelector({ value, onChange, showLabel = false }) {
  return (
    <div className="flex items-center gap-1">
      {showLabel && <span className="text-[9px] text-[#9ca3af] font-medium mr-1">Time:</span>}
      <select value={value || 'now-24h'} onChange={e => onChange(e.target.value)}
        className="ginput text-[9px] px-1.5 py-1">
        {QUICK_PRESETS.map(p => (
          <option key={p.value} value={p.value}>{p.label}</option>
        ))}
      </select>
    </div>
  )
}
