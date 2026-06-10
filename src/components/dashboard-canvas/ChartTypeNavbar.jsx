import React from 'react'

const CHART_TYPES = [
  {
    id: 'all',
    label: 'All',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    color: '#9ca3af'
  },
  {
    id: 'line',
    label: 'Line',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
    color: '#EF843C'
  },
  {
    id: 'bar',
    label: 'Bar',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>,
    color: '#8b5cf6'
  },
  {
    id: 'pie',
    label: 'Pie',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.21 15.89A10 10 0 118 2.83M22 12A10 10 0 0012 2v10z"/></svg>,
    color: '#06b6d4'
  },
  {
    id: 'area',
    label: 'Area',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 17l6-6 4 4 8-8"/><path d="M3 21h18"/></svg>,
    color: '#22c55e'
  },
  {
    id: 'metric',
    label: 'Metric',
    icon: <svg width="14" height="14" viewBox="0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>,
    color: '#eab308'
  },
  {
    id: 'table',
    label: 'Table',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h6"/></svg>,
    color: '#7c3aed'
  },
  {
    id: 'heatmap',
    label: 'Heatmap',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/></svg>,
    color: '#dc2626'
  },
  {
    id: 'geo',
    label: 'Geo',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="10" r="3"/><path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 10-16 0c0 3 2.7 7 8 11.7z"/></svg>,
    color: '#f97316'
  },
  {
    id: 'treemap',
    label: 'Treemap',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h18M12 3v18"/></svg>,
    color: '#14b8a6'
  }
]

export default function ChartTypeNavbar({ value, onChange }) {
  return (
    <div className="flex items-center gap-0.5 flex-wrap px-3 py-1.5 border-b border-[#e8eaed] dark:border-[#2a3042]">
      {CHART_TYPES.map(t => (
        <button key={t.id} onClick={() => onChange(t.id === 'all' ? '' : t.id)}
          className={`flex items-center gap-1 px-2 py-1 text-[10px] font-medium rounded-md transition-all ${
            (t.id === 'all' && !value) || value === t.id
              ? 'bg-[#EF843C]/10 text-[#EF843C] border border-[#EF843C]/20 shadow-sm'
              : 'text-[#5f6368] dark:text-[#9aa0b0] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] hover:text-[#324059] dark:hover:text-[#e4e6eb] border border-transparent'
          }`}
          title={`Show ${t.label} charts`}>
          <span style={{ color: (t.id === 'all' && !value) || value === t.id ? '#EF843C' : t.color }}>
            {t.icon}
          </span>
          <span>{t.label}</span>
        </button>
      ))}
    </div>
  )
}

export { CHART_TYPES }
