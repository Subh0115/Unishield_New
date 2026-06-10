import React, { useState, useCallback } from 'react'
import useDashboardStore from '../../store/dashboardStore'

const TIME_OPTIONS = [
  { label: 'Last 15 min', value: 'now-15m' },
  { label: 'Last 30 min', value: 'now-30m' },
  { label: 'Last 1 hour', value: 'now-1h' },
  { label: 'Last 6 hours', value: 'now-6h' },
  { label: 'Last 24 hours', value: 'now-24h' },
  { label: 'Last 7 days', value: 'now-7d' },
  { label: 'Last 30 days', value: 'now-30d' },
]

export default function DashboardQueryBar() {
  const {
    globalFilters, setGlobalFilters, refreshAllWidgets
  } = useDashboardStore()
  const [dqlInput, setDqlInput] = useState(globalFilters.dql || '')
  const [showTimePicker, setShowTimePicker] = useState(false)
  const [refreshVal, setRefreshVal] = useState(0)
  const [refreshUnit, setRefreshUnit] = useState('s')
  const [showFilters, setShowFilters] = useState(false)
  const [filterField, setFilterField] = useState('')
  const [filterOp, setFilterOp] = useState('is')
  const [filterVal, setFilterVal] = useState('')

  const currentTime = TIME_OPTIONS.find(t => t.value === globalFilters.timeRange.from) || TIME_OPTIONS[3]

  const handleSearch = useCallback(() => {
    setGlobalFilters({ dql: dqlInput })
    setTimeout(() => refreshAllWidgets(), 50)
  }, [dqlInput, setGlobalFilters, refreshAllWidgets])

  const handleTimeSelect = (val) => {
    setGlobalFilters({ timeRange: { ...globalFilters.timeRange, from: val } })
    setTimeout(() => refreshAllWidgets(), 50)
    setShowTimePicker(false)
  }

  const addFilter = () => {
    if (!filterField || !filterVal) return
    setGlobalFilters({
      customFilters: [...globalFilters.customFilters, { field: filterField, operator: filterOp, value: filterVal, id: Date.now() }]
    })
    setFilterField(''); setFilterVal('')
    setTimeout(() => refreshAllWidgets(), 50)
  }

  const removeFilter = (id) => {
    setGlobalFilters({ customFilters: globalFilters.customFilters.filter(f => f.id !== id) })
    setTimeout(() => refreshAllWidgets(), 50)
  }

  return (
    <div className="space-y-1.5">
      {/* Search Bar */}
      <div className="flex items-center gap-1.5 px-2 py-1 border rounded bg-white dark:bg-[#151a28] border-[#e8eaed] dark:border-[#2d3140]">
        <div className="relative">
          <button className="text-xs text-[#9ca3af] hover:text-[#5f6368] p-0.5 shrink-0" title="Saved queries">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>
          </button>
        </div>
        <div className="flex-1 min-w-0 flex items-center gap-1.5">
          <input type="text" placeholder="Search — rule.level:>=12 OR agent.name:*"
            value={dqlInput} onChange={e => setDqlInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSearch() }}
            className="flex-1 min-w-[60px] px-1.5 py-1 text-xs border-none outline-none rounded bg-white dark:bg-[#151a28] text-[#324059] dark:text-[#e4e6eb] placeholder-[#9ca3af]" />
          <span className="text-[10px] font-semibold text-[#9ca3af] uppercase px-1.5 py-0.5 rounded border border-[#e5e7eb] dark:border-[#2d3140] shrink-0">DQL</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {/* Time Range */}
          <div className="relative">
            <button onClick={() => setShowTimePicker(!showTimePicker)}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs border border-[#e5e7eb] dark:border-[#2d3140] rounded whitespace-nowrap transition-colors bg-white dark:bg-[#2d2d2d] text-[#324059] dark:text-[#e4e6eb]">
              <span className="font-medium">{currentTime.label}</span>
              <span className="text-[10px]"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polyline points="6 9 12 15 18 9"/></svg></span>
            </button>
            {showTimePicker && (
              <div className="absolute top-full right-0 mt-1 w-44 gcard p-1.5 z-50 shadow-xl" onClick={e => e.stopPropagation()}>
                {TIME_OPTIONS.map(t => (
                  <button key={t.value} onClick={() => handleTimeSelect(t.value)}
                    className={`w-full text-left px-2 py-1 text-[11px] rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] ${globalFilters.timeRange.from === t.value ? 'text-[#EF843C] font-medium' : 'text-[#5f6368] dark:text-[#9aa0b0]'}`}>
                    {t.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Refresh */}
          <div className="inline-flex items-center gap-1 shrink-0">
            <span className="text-[10px] font-medium text-[#6b7280] dark:text-[#9ca3af] whitespace-nowrap">Refresh every</span>
            <input type="number" min="0" value={refreshVal} onChange={e => setRefreshVal(parseInt(e.target.value) || 0)}
              className="w-12 px-1.5 py-1 text-xs text-center rounded border outline-none bg-[#0f1117] border-[#2d3140] text-[#e4e6eb] focus:border-[#EF843C]" />
            <select value={refreshUnit} onChange={e => setRefreshUnit(e.target.value)}
              className="appearance-none px-1.5 py-1 text-xs rounded border outline-none pr-5 bg-[#0f1117] border-[#2d3140] text-[#e4e6eb] focus:border-[#EF843C]">
              <option value="s">sec</option><option value="m">min</option>
            </select>
          </div>

          {/* Search button */}
          <button onClick={handleSearch}
            className="px-2 py-1 text-xs font-semibold rounded transition-all whitespace-nowrap gbtn-primary">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          </button>
        </div>
      </div>

      {/* Filter Chips Row */}
      <div className="flex items-center gap-1 flex-wrap">
        <div className="relative">
          <button onClick={() => setShowFilters(!showFilters)}
            className="px-1.5 py-0.5 text-[10px] border rounded bg-white dark:bg-[#151a28] border-[#e5e7eb] dark:border-[#2d3140] text-[#9ca3af]" title="Add filter">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
          </button>
          {showFilters && (
            <div className="absolute top-full left-0 mt-1 w-80 gcard p-3 z-50 shadow-xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center gap-2">
                <input value={filterField} onChange={e => setFilterField(e.target.value)} placeholder="Field" className="ginput flex-1 px-2 py-1 text-[10px]" />
                <select value={filterOp} onChange={e => setFilterOp(e.target.value)} className="ginput px-1 py-1 text-[10px] w-16">
                  <option value="is">is</option><option value="contains">contains</option><option value=">">&gt;</option><option value="<">&lt;</option>
                </select>
                <input value={filterVal} onChange={e => setFilterVal(e.target.value)} placeholder="Value" className="ginput flex-1 px-2 py-1 text-[10px]"
                  onKeyDown={e => e.key === 'Enter' && addFilter()} />
                <button onClick={addFilter} className="gbtn-primary text-[10px] px-2 py-1">+</button>
              </div>
            </div>
          )}
        </div>
        {globalFilters.customFilters.map(f => (
          <span key={f.id} className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium rounded bg-[#EF843C]/10 text-[#EF843C] border border-[#EF843C]/30">
            {f.field}: {f.value}
            <button onClick={() => removeFilter(f.id)} className="hover:text-[#dc2626]"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
          </span>
        ))}
        <button onClick={() => setShowFilters(true)} className="text-[10px] text-[#EF843C] hover:underline px-1">+ Add filter</button>
        {globalFilters.customFilters.length > 0 && (
          <button onClick={() => { setGlobalFilters({ customFilters: [] }); setTimeout(() => refreshAllWidgets(), 50) }}
            className="text-[10px] text-[#dc2626] hover:underline px-1">Clear all</button>
        )}
      </div>
    </div>
  )
}
