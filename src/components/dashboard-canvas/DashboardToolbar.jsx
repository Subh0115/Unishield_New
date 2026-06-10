import React, { useState } from 'react'
import useDashboardStore from '../../store/dashboardStore'
import { exportDashboardPDF, downloadJSON } from '../../utils/exportUtils'
import { dashboardApi } from '../../services/dashboardApi'
import { useAuth } from '../../context/AuthContext'
import DashboardSettingsModal from './DashboardSettingsModal'
import VizCenterPanel from './VizCenterPanel'
import KeyboardShortcutsModal from '../KeyboardShortcutsModal'
import toast from 'react-hot-toast'

export default function DashboardToolbar() {
  const {
    currentDashboard, saveDashboard, loadDashboards,
    globalFilters, setGlobalFilters, clearAllFilters,
    ui, setUi, toggleLibrary, undo, redo,
    undoStack, redoStack, refreshAllWidgets
  } = useDashboardStore()
  const { user, logout } = useAuth()

  const [exporting, setExporting] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showVizCenter, setShowVizCenter] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [currentPage, setCurrentPage] = useState(0)
  const [refreshInterval, setRefreshInterval] = useState(0)
  const [refreshUnit, setRefreshUnit] = useState('s')
  const refreshTimer = React.useRef(null)

  React.useEffect(() => {
    if (refreshTimer.current) clearInterval(refreshTimer.current)
    if (refreshInterval <= 0) return
    const ms = refreshUnit === 'm' ? refreshInterval * 60000 : refreshInterval * 1000
    refreshTimer.current = setInterval(() => refreshAllWidgets(), ms)
    return () => { if (refreshTimer.current) clearInterval(refreshTimer.current) }
  }, [refreshInterval, refreshUnit, refreshAllWidgets])

  if (!currentDashboard) return null

  const isEditMode = ui.isEditMode
  const pages = currentDashboard.pages || [{ id: 'page-1', title: 'Main' }]

  const handleSave = async () => { await saveDashboard(); toast.success('Dashboard saved') }
  const handleUndo = () => { undo(); toast('Undo', { icon: '↩️' }) }
  const handleRedo = () => { redo(); toast('Redo', { icon: '↪️' }) }

  const handleExportPDF = async () => {
    setExporting(true); setExportOpen(false)
    try { await exportDashboardPDF(currentDashboard.title); toast.success('PDF report exported') }
    catch (e) { toast.error('PDF export failed: ' + e.message) }
    setExporting(false)
  }

  const handleClone = async () => {
    try {
      await dashboardApi.clone(currentDashboard.id)
      toast.success('Dashboard cloned')
      loadDashboards()
    } catch (e) { toast.error('Clone failed: ' + e.message) }
  }

  const handleShare = () => {
    const url = `${window.location.origin}${window.location.pathname}?dashboard=${currentDashboard.id}`
    navigator.clipboard?.writeText(url).then(() => toast.success('Link copied!')).catch(() => toast.success('Dashboard URL copied'))
    setShowShare(false)
  }

  const toggleFullscreen = () => {
    setUi({ isDashboardFullscreen: !ui.isDashboardFullscreen })
  }

  const toggleEditMode = () => {
    setUi({ isEditMode: !isEditMode })
  }

  const Btn = ({ onClick, title, active, children }) => (
    <button onClick={onClick} title={title}
      className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all border border-transparent ${active ? 'bg-[#EF843C]/10 text-[#EF843C] border-[#EF843C]/20' : 'text-[#5f6368] dark:text-[#9aa0b0] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] hover:text-[#324059] dark:hover:text-[#e4e6eb]'}`}>
      {children}
    </button>
  )

  const Divider = () => <span className="w-px h-4 bg-[#e5e7eb] dark:bg-[#2d3140] mx-1 shrink-0" />

  return (
    <div>
      <div className="gcard mx-3 mt-2 px-3 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{currentDashboard.title}</h2>
          {ui.isSaving && <span className="text-[9px] text-[#9ca3af]"><svg className="w-3 h-3 inline animate-spin mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><path d="M12 2v4"/></svg>saving...</span>}
          <Divider />
          <div className="flex items-center gap-0.5">
            {pages.map((p, i) => (
              <button key={p.id} onClick={() => setCurrentPage(i)}
                className={`text-[10px] px-2 py-1 rounded-md font-medium transition-all ${i === currentPage ? 'bg-[#EF843C]/10 text-[#EF843C]' : 'text-[#9ca3af] hover:text-[#5f6368] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140]'}`}>
                {p.title}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-0.5">
          {/* Full Screen */}
          <Btn onClick={toggleFullscreen} title={ui.isDashboardFullscreen ? 'Exit full screen' : 'Full screen'}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="inline -mt-0.5 mr-1">
              <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
            </svg>
            Full screen
          </Btn>

          {/* Share */}
          <div className="relative">
            <Btn onClick={() => setShowShare(!showShare)} title="Share dashboard">Share</Btn>
            {showShare && (
              <div className="absolute top-full right-0 mt-1 w-44 gcard p-2 z-50 shadow-xl" onClick={e => e.stopPropagation()}>
                <button onClick={handleShare} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded">📋 Copy link</button>
                <button onClick={() => { setShowShare(false); handleExportPDF() }} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded">📄 Export PDF</button>
                <button onClick={async () => {
                  setShowShare(false)
                  try { const d = await dashboardApi.export(currentDashboard.id); downloadJSON(d, currentDashboard.title); toast.success('Exported') }
                  catch (e) { toast.error('Export failed') }
                }} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded">📦 Export JSON</button>
              </div>
            )}
          </div>

          {/* Clone */}
          <Btn onClick={handleClone} title="Clone this dashboard">Clone</Btn>

          {/* Reporting */}
          <div className="relative">
            <Btn onClick={() => setExportOpen(!exportOpen)} title="Download report" active={exportOpen}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="inline -mt-0.5 mr-1">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Reporting
            </Btn>
            {exportOpen && (
              <div className="absolute top-full right-0 mt-1 w-40 gcard p-1.5 z-50 shadow-xl" onClick={e => e.stopPropagation()}>
                <button onClick={handleExportPDF} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded">PDF Report</button>
                <button onClick={async () => {
                  setExportOpen(false)
                  const data = await dashboardApi.export(currentDashboard.id)
                  downloadJSON(data, currentDashboard.title)
                  toast.success('JSON exported')
                }} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded">JSON Export</button>
              </div>
            )}
          </div>

          {/* Edit / View Toggle */}
          {isEditMode ? (
            <Btn onClick={toggleEditMode} title="Switch to view mode">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="inline -mt-0.5 mr-1">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              View
            </Btn>
          ) : (
            <Btn onClick={toggleEditMode} title="Switch to edit mode" active={true}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="inline -mt-0.5 mr-1">
                <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
              </svg>
              Edit
            </Btn>
          )}

          <Divider />

          {/* Time Range */}
          <select value={globalFilters.timeRange.from}
            onChange={e => { setGlobalFilters({ timeRange: { ...globalFilters.timeRange, from: e.target.value } }); setTimeout(() => refreshAllWidgets(), 50) }}
            className="ginput text-[9px] px-1.5 py-1">
            <option value="now-15m">15m</option><option value="now-1h">1h</option><option value="now-6h">6h</option>
            <option value="now-24h">24h</option><option value="now-7d">7d</option><option value="now-30d">30d</option>
          </select>

          <div className="flex items-center gap-0.5">
            <span className="text-[9px] text-[#9ca3af]">Refresh</span>
            <input type="number" min="0" value={refreshInterval} onChange={e => setRefreshInterval(parseInt(e.target.value) || 0)}
              className="ginput w-10 px-1 py-1 text-[10px] text-center" />
            <select value={refreshUnit} onChange={e => setRefreshUnit(e.target.value)} className="ginput text-[9px] px-1 py-1">
              <option value="s">s</option><option value="m">m</option>
            </select>
          </div>

          <Divider />

          {isEditMode && (
            <>
              <button onClick={handleUndo} disabled={undoStack.length === 0}
                className={`gbtn-ghost p-1 ${undoStack.length === 0 ? 'opacity-30 cursor-not-allowed' : ''}`} title="Undo (Ctrl+Z)">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
              </button>
              <button onClick={handleRedo} disabled={redoStack.length === 0}
                className={`gbtn-ghost p-1 ${redoStack.length === 0 ? 'opacity-30 cursor-not-allowed' : ''}`} title="Redo (Ctrl+Shift+Z)">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              </button>
              <button onClick={handleSave} className="gbtn-primary text-[10px] px-2 py-1">Save</button>
              <button onClick={() => setShowVizCenter(true)} className="gbtn-ghost p-1" title="Visualization Center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
              </button>
              <button onClick={() => setShowSettings(true)} className="gbtn-ghost p-1" title="Dashboard Settings">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              </button>
              <button onClick={toggleLibrary} className={`gbtn-ghost text-[10px] px-2 py-1 ${ui.isLibraryOpen ? 'bg-[#EF843C]/10 text-[#EF843C]' : ''}`}>
                + Add Widget
              </button>
              <Divider />
            </>
          )}

          <button onClick={refreshAllWidgets} className="gbtn-ghost p-1" title="Refresh all">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 4v6h6M23 20v-6h-6"/><path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15"/></svg>
          </button>

          {/* User Avatar */}
          {user && (
            <button onClick={logout} title={`${user.displayName || user.username} — Click to logout`}
              className="flex items-center gap-1.5 px-1.5 py-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] transition-colors ml-1">
              <div className="w-5 h-5 rounded-full bg-[#EF843C]/10 flex items-center justify-center text-[9px] font-bold text-[#EF843C] uppercase">
                {(user.displayName || user.username)?.[0] || 'U'}
              </div>
            </button>
          )}

          {/* Help */}
          <div className="relative">
            <button onClick={() => setShowHelp(!showHelp)} className="gbtn-ghost p-1" title="Help">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </button>
            {showHelp && (
              <div className="absolute top-full right-0 mt-1 w-48 gcard p-1.5 z-50 shadow-xl" onClick={e => e.stopPropagation()}>
                <button onClick={() => { setShowHelp(false); setShowShortcuts(true) }} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded">⌨ Keyboard Shortcuts</button>
                <a href="https://opensearch.org/docs" target="_blank" rel="noopener noreferrer"
                  className="block w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded">📖 Documentation</a>
                <button onClick={() => { setShowHelp(false); toast('UniShield360 v2.0') }} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded">ℹ About</button>
              </div>
            )}
          </div>

          <div className={`w-2 h-2 rounded-full ${ui.connectionStatus === 'connected' ? 'bg-[#16a34a]' : ui.connectionStatus === 'reconnecting' ? 'bg-[#ca8a04] animate-pulse' : 'bg-[#dc2626]'}`}
            title={ui.connectionStatus} />
        </div>
      </div>
      {showSettings && <DashboardSettingsModal onClose={() => setShowSettings(false)} />}
      {showVizCenter && <VizCenterPanel onClose={() => setShowVizCenter(false)} />}
      {showShortcuts && <KeyboardShortcutsModal onClose={() => setShowShortcuts(false)} />}
    </div>
  )
}
