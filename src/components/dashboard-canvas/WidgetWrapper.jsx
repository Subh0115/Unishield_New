import React, { useState, useRef, useEffect, useCallback } from 'react'
import useDashboardStore from '../../store/dashboardStore'
import ChartContainer from '../charts/ChartContainer'
import WidgetContextMenu from './WidgetContextMenu'
import toast from 'react-hot-toast'

const TIME_OPTIONS = [
  { label: '15m', value: 'now-15m' },
  { label: '1h', value: 'now-1h' },
  { label: '6h', value: 'now-6h' },
  { label: '24h', value: 'now-24h' },
  { label: '7d', value: 'now-7d' },
  { label: '30d', value: 'now-30d' },
]

export default function WidgetWrapper({ widgetId }) {
  const {
    widgets, ui, dataCache, setUISelected, removeWidget,
    toggleConfigPanel, setFullscreenWidget, updateWidgetConfig,
    fetchWidgetData, widgetOrder
  } = useDashboardStore()
  const [contextMenu, setContextMenu] = useState(null)
  const [showTimePicker, setShowTimePicker] = useState(false)
  const [showPanelMenu, setShowPanelMenu] = useState(false)
  const timeRef = useRef(null)
  const menuRef = useRef(null)
  const widget = widgets[widgetId]
  const isSelected = ui.selectedWidgetId === widgetId
  const isFullscreen = ui.fullscreenWidgetId === widgetId

  const closeMenus = useCallback((e) => {
    if (timeRef.current && !timeRef.current.contains(e.target)) setShowTimePicker(false)
    if (menuRef.current && !menuRef.current.contains(e.target)) setShowPanelMenu(false)
  }, [])
  useEffect(() => { document.addEventListener('mousedown', closeMenus); return () => document.removeEventListener('mousedown', closeMenus) }, [closeMenus])

  // Keyboard shortcut: Ctrl+L = toggle legend
  useEffect(() => {
    const handler = (e) => { if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); toggleLegend() } }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  })

  if (!widget) return null

  const override = widget.override_config || {}
  const vizConfig = override.config || {}
  const displayTitle = override.title || widget.title || 'Widget'
  const overrideTime = override.timeRange
  const showLegend = vizConfig.display?.showLegend !== false

  const data = dataCache[widgetId]
  const isLoading = data?.isLoading
  const hasError = !!data?.error

  const handleTimeSelect = (val) => {
    updateWidgetConfig(widgetId, { timeRange: val === 'dashboard' ? undefined : val })
    fetchWidgetData(widgetId, true)
    setShowTimePicker(false)
  }

  const toggleLegend = useCallback(() => {
    updateWidgetConfig(widgetId, { config: { ...vizConfig, display: { ...vizConfig.display, showLegend: !showLegend } } })
  }, [widgetId, vizConfig, updateWidgetConfig])

  return (
    <div
      id={`widget-${widgetId}`}
      className={`h-full flex flex-col ${isSelected ? 'ring-2 ring-[#EF843C] rounded-xl' : ''} ${isFullscreen ? 'fixed inset-4 z-[9999] bg-white dark:bg-[#1a1c23] shadow-2xl rounded-xl' : ''}`}
      onClick={() => setUISelected(widgetId)}
      onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY }) }}
    >
      {/* Widget Header */}
      <div className={`flex items-center justify-between px-3 py-1.5 border-b border-[#e8eaed] dark:border-[#2a3042] ${isFullscreen ? '' : 'widget-drag-handle cursor-grab active:cursor-grabbing'} select-none`}>
        <div className="flex items-center gap-1.5 min-w-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#9ca3af] shrink-0">
            <line x1="8" y1="6" x2="8" y2="18" /><line x1="12" y1="6" x2="12" y2="18" /><line x1="16" y1="6" x2="16" y2="18" />
          </svg>
          <span className="text-[11px] font-semibold text-[#1a1c23] dark:text-[#e4e6eb] truncate">{displayTitle}</span>
          {/* Per-widget time range */}
          <div className="relative" ref={timeRef}>
            <button onClick={(e) => { e.stopPropagation(); setShowTimePicker(s => !s) }}
              className="text-[8px] text-[#9ca3af] hover:text-[#EF843C] border border-transparent hover:border-[#EF843C]/30 px-1 py-0.5 rounded transition-colors">
              {overrideTime ? TIME_OPTIONS.find(t => t.value === overrideTime)?.label : 'auto'}
            </button>
            {showTimePicker && (
              <div className="absolute top-full left-0 mt-1 z-50 bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg shadow-xl py-1 min-w-[100px]">
                <button onClick={() => handleTimeSelect('dashboard')}
                  className={`w-full text-left px-3 py-1 text-[10px] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] ${!overrideTime ? 'text-[#EF843C]' : 'text-[#5f6368] dark:text-[#9aa0b0]'}`}>Auto</button>
                {TIME_OPTIONS.map(t => (
                  <button key={t.value} onClick={() => handleTimeSelect(t.value)}
                    className={`w-full text-left px-3 py-1 text-[10px] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] ${overrideTime === t.value ? 'text-[#EF843C]' : 'text-[#5f6368] dark:text-[#9aa0b0]'}`}>{t.label}</button>
                ))}
              </div>
            )}
          </div>
          {isLoading && (
            <svg className="animate-spin shrink-0" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="40" />
            </svg>
          )}
          {!isLoading && !hasError && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] shrink-0" title="OK" />
          )}
          {hasError && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#dc2626] shrink-0" title={data.error} />
          )}
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {/* Panel options dropdown */}
          <div className="relative" ref={menuRef}>
            <button onClick={(e) => { e.stopPropagation(); setShowPanelMenu(s => !s) }}
              className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#9ca3af] hover:text-[#EF843C] transition-colors" title="Panel options">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                <path d="M.164 10.329 1.87 8 .163 5.67c.18-.601.43-1.19.758-1.757a8.197 8.197 0 0 1 1.142-1.535l2.872.313L6.099.05a8.166 8.166 0 0 1 3.8-.003l1.166 2.644 2.872-.313a8.166 8.166 0 0 1 1.899 3.293L14.13 8l1.706 2.33c-.18.601-.43 1.19-.758 1.757a8.197 8.197 0 0 1-1.142 1.535l-2.872-.313-1.164 2.641a8.166 8.166 0 0 1-3.8.003l-1.166-2.644-2.872.313a8.166 8.166 0 0 1-1.899-3.293Z"/>
              </svg>
            </button>
            {showPanelMenu && (
              <div className="absolute top-full right-0 mt-1 z-[60] bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg shadow-xl py-1 min-w-[170px]">
                <button onClick={() => { setShowPanelMenu(false); setUISelected(widgetId); toggleConfigPanel() }}
                  className="w-full text-left px-3 py-1.5 text-[11px] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#5f6368] dark:text-[#9aa0b0] flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                  Edit Panel
                </button>
                <button onClick={() => { setShowPanelMenu(false); toggleLegend() }}
                  className="w-full text-left px-3 py-1.5 text-[11px] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#5f6368] dark:text-[#9aa0b0] flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
                  {showLegend ? 'Hide Legend' : 'Show Legend'}
                </button>
                <button onClick={() => { setShowPanelMenu(false); setFullscreenWidget(widgetId) }}
                  className="w-full text-left px-3 py-1.5 text-[11px] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#5f6368] dark:text-[#9aa0b0] flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
                  {isFullscreen ? 'Exit Fullscreen' : 'Maximize'}
                </button>
                <div className="h-px bg-[#e5e7eb] dark:bg-[#2d3140] my-1" />
                <button onClick={() => { setShowPanelMenu(false); navigator.clipboard?.writeText(widgetId).then(() => toast.success('Widget ID copied')) }}
                  className="w-full text-left px-3 py-1.5 text-[11px] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#5f6368] dark:text-[#9aa0b0] flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  Duplicate
                </button>
                <div className="h-px bg-[#e5e7eb] dark:bg-[#2d3140] my-1" />
                <button onClick={() => { setShowPanelMenu(false); removeWidget(widgetId) }}
                  className="w-full text-left px-3 py-1.5 text-[11px] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#dc2626] flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  Delete Panel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Widget Content */}
      <div className={`flex-1 min-h-0 ${isFullscreen ? 'p-4' : ''}`}>
        <ChartContainer widgetId={widgetId} config={vizConfig} />
      </div>
      {contextMenu && (
        <WidgetContextMenu widgetId={widgetId} position={contextMenu} onClose={() => setContextMenu(null)} />
      )}
    </div>
  )
}
