import React, { useState, useMemo } from 'react'
import useDashboardStore from '../../store/dashboardStore'
import toast from 'react-hot-toast'

export default function VizCenterPanel({ onClose }) {
  const { widgets, widgetOrder, removeWidget, currentDashboard, saveDashboard } = useDashboardStore()
  const [selected, setSelected] = useState(new Set())
  const [search, setSearch] = useState('')
  const [view, setView] = useState('grid')

  const widgetList = useMemo(() =>
    widgetOrder.map(id => widgets[id]).filter(Boolean)
      .filter(w => !search || w.title?.toLowerCase().includes(search.toLowerCase()) || w.id?.toLowerCase().includes(search.toLowerCase())),
    [widgetOrder, widgets, search]
  )

  const toggleSelect = (id) => {
    setSelected(prev => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id); else n.add(id)
      return n
    })
  }

  const selectAll = () => {
    if (selected.size === widgetList.length) setSelected(new Set())
    else setSelected(new Set(widgetList.map(w => w.id)))
  }

  const deleteSelected = () => {
    if (selected.size === 0) return
    const count = selected.size
    selected.forEach(id => removeWidget(id))
    setSelected(new Set())
    toast.success(`${count} widget${count > 1 ? 's' : ''} deleted`)
    saveDashboard()
  }

  const deleteSingle = (id) => {
    removeWidget(id)
    setSelected(prev => { const n = new Set(prev); n.delete(id); return n })
    toast.success('Widget deleted')
    saveDashboard()
  }

  const getTypeBadge = (w) => {
    const type = w.override_config?.config?.type || w.visualization_type || 'widget'
    const colors = { line: '#EF843C', bar: '#8b5cf6', pie: '#06b6d4', area: '#22c55e', metric: '#eab308', table: '#7c3aed', heatmap: '#dc2626', geo: '#f97316', treemap: '#14b8a6' }
    return { type, color: colors[type] || '#9ca3af' }
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] max-h-[85vh] gcard z-50 shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#e8eaed] dark:border-[#2d3140]">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">
              Visualization Center
            </h3>
            <span className="text-[10px] text-[#9ca3af] bg-[#f3f4f6] dark:bg-[#2d3140] px-2 py-0.5 rounded-full">
              {widgetList.length} widget{widgetList.length !== 1 ? 's' : ''}
            </span>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#9ca3af]">&times;</button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-[#e8eaed] dark:border-[#2d3140]">
          <div className="flex items-center gap-2">
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search widgets..." className="ginput px-2 py-1 text-xs w-48" />
            <button onClick={selectAll} className="gbtn-ghost text-[10px] px-2 py-1">
              {selected.size === widgetList.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setView(v => v === 'grid' ? 'list' : 'grid')}
              className="gbtn-ghost text-[10px] px-2 py-1" title="Toggle view">
              {view === 'grid' ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              )}
            </button>
            {selected.size > 0 && (
              <button onClick={deleteSelected} className="gbtn-primary text-[10px] px-3 py-1 bg-[#dc2626] hover:bg-[#b91c1c] flex items-center gap-1">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                Delete ({selected.size})
              </button>
            )}
          </div>
        </div>

        {/* Widget Grid/List */}
        <div className="flex-1 overflow-y-auto p-4">
          {widgetList.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-12 h-12 mx-auto text-[#9ca3af] mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              <div className="text-sm text-[#9ca3af] mb-1">{search ? 'No widgets match your search' : 'No widgets in this dashboard'}</div>
              <div className="text-[10px] text-[#6b7280]">{search ? 'Try a different search term' : 'Add widgets from the library to get started'}</div>
            </div>
          ) : view === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {widgetList.map(w => {
                const { type, color } = getTypeBadge(w)
                const isSel = selected.has(w.id)
                return (
                  <div key={w.id}
                    onClick={() => toggleSelect(w.id)}
                    className={`gcard p-3 cursor-pointer transition-all relative ${isSel ? 'ring-2 ring-[#EF843C] border-[#EF843C]' : 'hover:shadow-md'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-[9px] font-bold uppercase`} style={{ backgroundColor: color }}>
                          {type.slice(0, 2)}
                        </div>
                        <div>
                          <div className="text-[11px] font-semibold text-[#1a1c23] dark:text-[#e4e6eb] leading-tight truncate max-w-[120px]">{w.title || 'Widget'}</div>
                          <span className="text-[9px] text-[#9ca3af] capitalize">{type}</span>
                        </div>
                      </div>
                      <div onClick={e => { e.stopPropagation(); deleteSingle(w.id) }}
                        className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#9ca3af] hover:text-[#dc2626] opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${isSel ? 'bg-[#EF843C] border-[#EF843C]' : 'border-[#d1d5db] dark:border-[#4a4d5e]'}`}>
                      {isSel && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
                    </div>
                    <div className="text-[9px] text-[#9ca3af] mt-1">Position: ({w.position_x}, {w.position_y})</div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="space-y-1">
              {widgetList.map(w => {
                const { type, color } = getTypeBadge(w)
                const isSel = selected.has(w.id)
                return (
                  <div key={w.id} onClick={() => toggleSelect(w.id)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all ${isSel ? 'bg-[#EF843C]/10 ring-1 ring-[#EF843C]/30' : 'hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140]'}`}>
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 ${isSel ? 'bg-[#EF843C] border-[#EF843C]' : 'border-[#d1d5db] dark:border-[#4a4d5e]'}`}>
                      {isSel && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
                    </div>
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                    <span className="text-[11px] font-medium text-[#1a1c23] dark:text-[#e4e6eb] flex-1 truncate">{w.title || 'Widget'}</span>
                    <span className="text-[9px] text-[#9ca3af] capitalize w-16">{type}</span>
                    <span className="text-[9px] text-[#9ca3af] w-20">({w.position_x}, {w.position_y})</span>
                    <button onClick={e => { e.stopPropagation(); deleteSingle(w.id) }}
                      className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#9ca3af] hover:text-[#dc2626]">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2 border-t border-[#e8eaed] dark:border-[#2d3140] text-[9px] text-[#9ca3af]">
          <span>{selected.size > 0 ? `${selected.size} selected` : `${widgetList.length} total widgets`}</span>
          <button onClick={onClose} className="gbtn-ghost text-[10px] px-3 py-1">Close</button>
        </div>
      </div>
    </>
  )
}
