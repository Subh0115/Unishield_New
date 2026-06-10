import React from 'react'
import useDashboardStore from '../../store/dashboardStore'

export default function WidgetConfigPanel() {
  const {
    widgets, ui, updateWidgetConfig,
    toggleConfigPanel, setUISelected
  } = useDashboardStore()
  const widgetId = ui.selectedWidgetId
  const widget = widgets[widgetId]

  if (!widget) return null

  const override = widget.override_config || {}

  const handleChange = (key, value) => {
    updateWidgetConfig(widgetId, { [key]: value })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 h-10 border-b border-[#e8eaed] dark:border-[#2a3042] shrink-0">
        <span className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">Widget Settings</span>
        <button onClick={() => { toggleConfigPanel(); setUISelected(null) }}
          className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#9ca3af] hover:text-[#EF843C] transition-colors">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Title */}
        <div>
          <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Title</label>
          <input
            value={override.title || widget.title || ''}
            onChange={e => handleChange('title', e.target.value)}
            className="ginput w-full px-2 py-1.5 text-xs"
            placeholder="Widget title"
          />
        </div>

        <div className="h-px bg-[#e5e7eb] dark:bg-[#2d3140]" />

        {/* Time Range Override */}
        <div>
          <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Time Range</label>
          <select
            value={override.timeRange || 'dashboard'}
            onChange={e => handleChange('timeRange', e.target.value)}
            className="ginput w-full px-2 py-1.5 text-[10px]"
          >
            <option value="dashboard">Use Dashboard Default</option>
            <option value="now-15m">Last 15 minutes</option>
            <option value="now-1h">Last 1 hour</option>
            <option value="now-6h">Last 6 hours</option>
            <option value="now-24h">Last 24 hours</option>
            <option value="now-7d">Last 7 days</option>
          </select>
        </div>

        {/* Refresh Interval Override */}
        <div>
          <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Refresh Interval</label>
          <select
            value={override.refreshInterval || 'dashboard'}
            onChange={e => handleChange('refreshInterval', e.target.value)}
            className="ginput w-full px-2 py-1.5 text-[10px]"
          >
            <option value="dashboard">Use Dashboard Default</option>
            <option value="10">10 seconds</option>
            <option value="30">30 seconds</option>
            <option value="60">1 minute</option>
            <option value="300">5 minutes</option>
          </select>
        </div>

        <div className="h-px bg-[#e5e7eb] dark:border-[#2d3140]" />

        {/* Mock Data Type (dev only) */}
        <div>
          <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Mock Data Type</label>
          <select
            value={override.mockType || 'categories'}
            onChange={e => handleChange('mockType', e.target.value)}
            className="ginput w-full px-2 py-1.5 text-[10px]"
          >
            <option value="categories">Categories</option>
            <option value="timeline">Timeline</option>
            <option value="agents">Top Agents</option>
            <option value="rules">Rules</option>
          </select>
          <div className="text-[8px] text-[#6b7280] mt-0.5">Development mock data — remove in production</div>
        </div>

        <div className="h-px bg-[#e5e7eb] dark:bg-[#2d3140]" />

        {/* Cross-Filter */}
        <div>
          <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Cross-Filter</label>
          <label className="flex items-center gap-2 cursor-pointer mb-1">
            <input type="checkbox" checked={widget.cross_filter?.enabled || false}
              onChange={e => {
                const { setWidgetCrossFilter } = useDashboardStore.getState()
                setWidgetCrossFilter(widgetId, { enabled: e.target.checked, field: e.target.checked ? 'category' : null })
              }}
              className="w-3 h-3 rounded border-[#d1d5db] text-[#EF843C]" />
            <span className="text-[11px] text-[#5f6368] dark:text-[#9aa0b0]">Act as Filter Source</span>
          </label>
          {widget.cross_filter?.enabled && (
            <input value={widget.cross_filter?.field || ''}
              onChange={e => {
                const { setWidgetCrossFilter } = useDashboardStore.getState()
                setWidgetCrossFilter(widgetId, { ...widget.cross_filter, field: e.target.value })
              }}
              placeholder="Filter field (e.g. agent, severity)"
              className="ginput w-full px-2 py-1.5 text-[9px]" />
          )}
        </div>

        <div className="h-px bg-[#e5e7eb] dark:bg-[#2d3140]" />

        {/* Min / Max Height */}
        <div>
          <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Min Height (rows)</label>
          <input type="number" min={1} max={6} value={override.minH || 2}
            onChange={e => handleChange('minH', Math.max(1, Math.min(6, parseInt(e.target.value) || 2)))}
            className="ginput w-full px-2 py-1.5 text-xs" />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Max Height (rows)</label>
          <input type="number" min={3} max={20} value={override.maxH || 10}
            onChange={e => handleChange('maxH', Math.max(3, Math.min(20, parseInt(e.target.value) || 10)))}
            className="ginput w-full px-2 py-1.5 text-xs" />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Max Width (cols)</label>
          <input type="number" min={4} max={12} value={override.maxW || 12}
            onChange={e => handleChange('maxW', Math.max(4, Math.min(12, parseInt(e.target.value) || 12)))}
            className="ginput w-full px-2 py-1.5 text-xs" />
        </div>

        <div className="h-px bg-[#e5e7eb] dark:bg-[#2d3140]" />

        {/* Display Options */}
        <div className="space-y-2">
          <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Display</label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={override.showTitle !== false}
              onChange={e => handleChange('showTitle', e.target.checked)}
              className="w-3 h-3 rounded border-[#d1d5db] text-[#EF843C]" />
            <span className="text-[11px] text-[#5f6368] dark:text-[#9aa0b0]">Show Title</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={override.showRefresh !== false}
              onChange={e => handleChange('showRefresh', e.target.checked)}
              className="w-3 h-3 rounded border-[#d1d5db] text-[#EF843C]" />
            <span className="text-[11px] text-[#5f6368] dark:text-[#9aa0b0]">Show Refresh Timer</span>
          </label>
        </div>
      </div>
    </div>
  )
}
