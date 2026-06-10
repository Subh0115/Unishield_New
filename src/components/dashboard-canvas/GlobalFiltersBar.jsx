import React, { useState, useCallback } from 'react'
import useDashboardStore from '../../store/dashboardStore'
import { Icon } from '../../utils/icons'

const SEVERITY_OPTIONS = [
  { value: 'critical', label: 'Critical', color: '#dc2626' },
  { value: 'high', label: 'High', color: '#ea580c' },
  { value: 'medium', label: 'Medium', color: '#ca8a04' },
  { value: 'low', label: 'Low', color: '#16a34a' },
  { value: 'info', label: 'Info', color: '#2563eb' }
]

const QUICK_AGENTS = ['win-server-01', 'ubuntu-web-01', 'centos-db-01', 'win-10-prod', 'mac-prod-01']

export default function GlobalFiltersBar() {
  const {
    globalFilters, setGlobalFilters, clearAllFilters, refreshAllWidgets
  } = useDashboardStore()

  const [showAgentDropdown, setShowAgentDropdown] = useState(false)
  const [showSeverityDropdown, setShowSeverityDropdown] = useState(false)
  const [dqlInput, setDqlInput] = useState(globalFilters.dql || '')
  const [customField, setCustomField] = useState('')
  const [customOp, setCustomOp] = useState('is')
  const [customVal, setCustomVal] = useState('')

  const hasFilters = globalFilters.selectedAgents.length > 0 ||
    globalFilters.selectedSeverities.length > 0 ||
    globalFilters.customFilters.length > 0 ||
    !!globalFilters.dql

  const applyDql = useCallback(() => {
    setGlobalFilters({ dql: dqlInput })
    setTimeout(() => refreshAllWidgets(), 50)
  }, [dqlInput, setGlobalFilters, refreshAllWidgets])

  const toggleAgent = (agent) => {
    const exists = globalFilters.selectedAgents.includes(agent)
    setGlobalFilters({
      selectedAgents: exists
        ? globalFilters.selectedAgents.filter(a => a !== agent)
        : [...globalFilters.selectedAgents, agent]
    })
    setTimeout(() => refreshAllWidgets(), 50)
  }

  const toggleSeverity = (sev) => {
    const exists = globalFilters.selectedSeverities.includes(sev)
    setGlobalFilters({
      selectedSeverities: exists
        ? globalFilters.selectedSeverities.filter(s => s !== sev)
        : [...globalFilters.selectedSeverities, sev]
    })
    setTimeout(() => refreshAllWidgets(), 50)
  }

  const addCustomFilter = () => {
    if (!customField || !customVal) return
    setGlobalFilters({
      customFilters: [...globalFilters.customFilters, {
        field: customField,
        operator: customOp,
        value: customVal,
        id: Date.now()
      }]
    })
    setCustomField('')
    setCustomVal('')
    setTimeout(() => refreshAllWidgets(), 50)
  }

  const removeCustomFilter = (id) => {
    setGlobalFilters({ customFilters: globalFilters.customFilters.filter(f => f.id !== id) })
    setTimeout(() => refreshAllWidgets(), 50)
  }

  const handleClearAll = () => {
    clearAllFilters()
    setDqlInput('')
    setTimeout(() => refreshAllWidgets(), 50)
  }

  const activeCount = (globalFilters.dql ? 1 : 0) +
    globalFilters.selectedAgents.length +
    globalFilters.selectedSeverities.length +
    globalFilters.customFilters.length

  return (
    <div className="gcard mx-3 px-3 py-2">
      {/* DQL Search Bar */}
      <div className="flex items-center gap-1.5 mb-2">
        <div className="relative">
          <button className="text-xs text-[#9ca3af] hover:text-[#5f6368] p-0.5" title="Saved queries">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>
          </button>
        </div>
        <div className="flex-1 min-w-0 flex items-center gap-1.5">
          <input type="text" placeholder='Search — field:value OR agent.name:*'
            value={dqlInput} onChange={e => setDqlInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && applyDql()}
            className="flex-1 min-w-[60px] px-2 py-1 text-xs bg-white dark:bg-[#151a28] border border-[#e8eaed] dark:border-[#2a3042] rounded-lg outline-none text-[#324059] dark:text-[#e4e6eb] placeholder-[#9ca3af]" />
          <span className="text-[9px] font-semibold text-[#9ca3af] uppercase px-1.5 py-0.5 rounded border border-[#e5e7eb] dark:border-[#2d3140] shrink-0">DQL</span>
        </div>
        <button onClick={applyDql}
          className="gbtn-primary text-[10px] px-2 py-1 flex items-center gap-1 shrink-0">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        </button>
      </div>

      {/* Filters Row */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider flex items-center gap-1 shrink-0">
          <Icon name="search" size={12} />
          Filters
          {activeCount > 0 && (
            <span className="bg-[#EF843C] text-white text-[8px] rounded-full w-4 h-4 flex items-center justify-center">
              {activeCount}
            </span>
          )}
        </span>

        <div className="w-px h-4 bg-[#e5e7eb] dark:bg-[#2d3140]" />

        {/* Agent Filter */}
        <div className="relative">
          <button onClick={() => { setShowAgentDropdown(!showAgentDropdown); setShowSeverityDropdown(false) }}
            className={`gbtn-ghost text-[10px] px-2 py-1 inline-flex items-center gap-1 ${globalFilters.selectedAgents.length > 0 ? 'bg-[#EF843C]/10 text-[#EF843C]' : ''}`}>
            <Icon name="agent" size={12} />
            Agents{globalFilters.selectedAgents.length > 0 ? ` (${globalFilters.selectedAgents.length})` : ''}
          </button>
          {showAgentDropdown && (
            <div className="absolute top-full left-0 mt-1 w-48 gcard p-2 z-50 shadow-xl" onClick={e => e.stopPropagation()}>
              <div className="text-[9px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-1.5 px-1">Select Agents</div>
              {QUICK_AGENTS.map(agent => (
                <label key={agent} className="flex items-center gap-2 px-1 py-1 hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] rounded cursor-pointer">
                  <input type="checkbox" checked={globalFilters.selectedAgents.includes(agent)}
                    onChange={() => toggleAgent(agent)}
                    className="w-3 h-3 rounded border-[#d1d5db] text-[#EF843C]" />
                  <span className="text-[11px] text-[#1a1c23] dark:text-[#e4e6eb]">{agent}</span>
                </label>
              ))}
              <button onClick={() => setShowAgentDropdown(false)}
                className="mt-1 w-full gbtn-primary text-[9px] py-1">Apply</button>
            </div>
          )}
        </div>

        {/* Severity Filter */}
        <div className="relative">
          <button onClick={() => { setShowSeverityDropdown(!showSeverityDropdown); setShowAgentDropdown(false) }}
            className={`gbtn-ghost text-[10px] px-2 py-1 inline-flex items-center gap-1 ${globalFilters.selectedSeverities.length > 0 ? 'bg-[#EF843C]/10 text-[#EF843C]' : ''}`}>
            <Icon name="activity" size={12} />
            Severity{globalFilters.selectedSeverities.length > 0 ? ` (${globalFilters.selectedSeverities.length})` : ''}
          </button>
          {showSeverityDropdown && (
            <div className="absolute top-full left-0 mt-1 w-44 gcard p-2 z-50 shadow-xl" onClick={e => e.stopPropagation()}>
              <div className="text-[9px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-1.5 px-1">Select Severity</div>
              {SEVERITY_OPTIONS.map(sev => (
                <label key={sev.value} className="flex items-center gap-2 px-1 py-1 hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] rounded cursor-pointer">
                  <input type="checkbox" checked={globalFilters.selectedSeverities.includes(sev.value)}
                    onChange={() => toggleSeverity(sev.value)}
                    className="w-3 h-3 rounded border-[#d1d5db] text-[#EF843C]" />
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: sev.color }} />
                  <span className="text-[11px] text-[#1a1c23] dark:text-[#e4e6eb]">{sev.label}</span>
                </label>
              ))}
              <button onClick={() => setShowSeverityDropdown(false)}
                className="mt-1 w-full gbtn-primary text-[9px] py-1">Apply</button>
            </div>
          )}
        </div>

        <div className="w-px h-4 bg-[#e5e7eb] dark:bg-[#2d3140]" />

        {/* Custom Filter Input */}
        <div className="flex items-center gap-1 flex-1 min-w-0">
          <input value={customField} onChange={e => setCustomField(e.target.value)}
            placeholder="Field"
            className="ginput text-[9px] px-1.5 py-1 w-20" />
          <select value={customOp} onChange={e => setCustomOp(e.target.value)}
            className="ginput text-[9px] px-1 py-1 w-16">
            <option value="is">is</option>
            <option value="contains">contains</option>
            <option value=">">&gt;</option>
            <option value="<">&lt;</option>
          </select>
          <input value={customVal} onChange={e => setCustomVal(e.target.value)}
            placeholder="Value"
            className="ginput text-[9px] px-1.5 py-1 w-20"
            onKeyDown={e => e.key === 'Enter' && addCustomFilter()} />
          <button onClick={addCustomFilter} className="gbtn-primary text-[9px] px-1.5 py-1">+</button>
        </div>

        {/* Active filter chips */}
        {globalFilters.customFilters.map(f => (
          <span key={f.id} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#eff6ff] dark:bg-[#EF843C]/10 border border-[#bfdbfe] dark:border-[#EF843C]/30 text-[9px] text-[#e0752a]">
            {f.field}: {f.value}
            <button onClick={() => removeCustomFilter(f.id)} className="hover:text-[#dc2626]">
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </span>
        ))}

        {hasFilters && (
          <>
            <div className="w-px h-4 bg-[#e5e7eb] dark:bg-[#2d3140]" />
            <button onClick={handleClearAll} className="text-[9px] text-[#dc2626] hover:underline shrink-0">Clear All</button>
          </>
        )}
      </div>
    </div>
  )
}
