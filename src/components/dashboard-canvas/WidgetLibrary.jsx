import React, { useState, useEffect } from 'react'
import useDashboardStore from '../../store/dashboardStore'
import { visualizationApi } from '../../services/visualizationApi'
import { Icon } from '../../utils/icons'
import ChartTypeNavbar from './ChartTypeNavbar'

export default function WidgetLibrary() {
  const [vizzes, setVizzes] = useState([])
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const { addWidget, toggleLibrary } = useDashboardStore()

  useEffect(() => {
    setLoading(true)
    visualizationApi.list()
      .then(list => setVizzes(Array.isArray(list) ? list : (list?.data || [])))
      .catch(() => setVizzes([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = vizzes.filter(v => {
    if (typeFilter && v.type !== typeFilter) return false
    if (search && !v.title?.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 h-10 border-b border-[#e8eaed] dark:border-[#2a3042] shrink-0">
        <span className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">Widget Library</span>
        <button onClick={toggleLibrary} className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#9ca3af] hover:text-[#EF843C] transition-colors">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <ChartTypeNavbar value={typeFilter} onChange={setTypeFilter} />

      <div className="p-3 border-b border-[#e8eaed] dark:border-[#2a3042]">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search widgets..."
          className="ginput w-full px-2 py-1 text-[10px]"
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="h-16 bg-[#f3f4f6] dark:bg-[#2d3140] rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-center">
            <div className="text-[10px] text-[#9ca3af]">No visualizations found</div>
          </div>
        ) : (
          filtered.map(viz => (
            <div key={viz.id} className="px-3 py-2.5 border-b border-[#e8eaed]/50 dark:border-[#2a3042]/50 hover:bg-[#f9fafb]/50 dark:hover:bg-[#2d3140]/30 transition-colors">
              <div className="flex items-start gap-2">
                <Icon name={viz.type} size={20} className="text-[#EF843C]" />
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-medium text-[#1a1c23] dark:text-[#e4e6eb] truncate">{viz.title}</div>
                  <div className="text-[9px] text-[#9ca3af] capitalize">{viz.type} chart</div>
                </div>
                <button
                  onClick={() => {
                    addWidget(viz.id, { x: 0, w: 4, h: 3 }, viz.title)
                  }}
                  className="gbtn-primary text-[9px] px-2 py-0.5 shrink-0"
                >
                  + Add
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
