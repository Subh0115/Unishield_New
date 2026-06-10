import React from 'react'

export default function MetricChartView({ data, config = {} }) {
  const total = data?.reduce((s, d) => s + (d.value || 0), 0) || 0
  const firstItem = data?.[0]
  const value = firstItem?.value || total
  const label = firstItem?.name || 'Total'
  const subtype = config.subtype || 'single'

  if (subtype === 'gauge') {
    const pct = Math.min(100, Math.max(0, value))
    return (
      <div className="h-full flex flex-col items-center justify-center p-4">
        <div className="relative w-24 h-12 overflow-hidden">
          <div className="absolute inset-0 rounded-t-full border-4 border-[#2d3140] border-b-0" />
          <div className="absolute inset-0 rounded-t-full border-4 border-[#EF843C] border-b-0"
            style={{ clipPath: `polygon(50% 100%, ${50 - 50 * Math.cos(pct / 100 * Math.PI)}% ${50 - 50 * Math.sin(pct / 100 * Math.PI)}%, 50% 100%)` }}
          />
        </div>
        <div className="text-2xl font-bold text-[#1a1c23] dark:text-[#e4e6eb] mt-1">{value.toLocaleString()}</div>
        <div className="text-[10px] text-[#9ca3af]">{label}</div>
      </div>
    )
  }

  if (subtype === 'progress') {
    const pct = Math.min(100, Math.max(0, (data[1]?.value ? (value / data[1].value) * 100 : value % 101)))
    return (
      <div className="h-full flex flex-col justify-center p-4 gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-[#9ca3af]">{label}</span>
          <span className="text-lg font-bold text-[#1a1c23] dark:text-[#e4e6eb]">{Math.round(pct)}%</span>
        </div>
        <div className="w-full h-2 bg-[#f3f4f6] dark:bg-[#2d3140] rounded-full overflow-hidden">
          <div className="h-full rounded-full bg-[#EF843C] transition-all duration-500" style={{ width: pct + '%' }} />
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col justify-center p-4">
      <div className="text-[10px] uppercase tracking-wider text-[#9ca3af] dark:text-[#6b7280] font-semibold">{label}</div>
      <div className="text-3xl font-bold text-[#1a1c23] dark:text-[#e4e6eb] mt-1">{value.toLocaleString()}</div>
      {data.length > 1 && (
        <div className="text-[10px] text-[#16a34a] mt-0.5 flex items-center gap-0.5">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 5l7 7-1.41 1.41L13 9.83V21h-2V9.83l-4.59 4.58L5 12l7-7z" /></svg>
          {data[1]?.name || ''}
        </div>
      )}
    </div>
  )
}
