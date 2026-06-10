import React, { useEffect } from 'react'
import useDashboardStore from '../../store/dashboardStore'
import DashboardToolbar from './DashboardToolbar'
import DashboardNavMenu from './DashboardNavMenu'
import DashboardQueryBar from './DashboardQueryBar'
import DrillDownBar from './DrillDownBar'
import GridLayout from './GridLayout'
import WidgetWrapper from './WidgetWrapper'
import WidgetLibrary from './WidgetLibrary'
import WidgetConfigPanel from './WidgetConfigPanel'
import useKeyboardShortcuts from '../../hooks/useKeyboardShortcuts'
import useRealtimeUpdates from '../../hooks/useRealtimeUpdates'

export default function DashboardCanvas({ dashboardId }) {
  useKeyboardShortcuts()
  useRealtimeUpdates(dashboardId)
  const {
    currentDashboard, loadDashboard, ui,
    widgetOrder, widgets, toggleLibrary, toggleConfigPanel,
    setUi
  } = useDashboardStore()

  useEffect(() => {
    if (dashboardId) {
      loadDashboard(dashboardId)
    }
  }, [dashboardId])

  if (!currentDashboard) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <svg className="w-12 h-12 mx-auto text-[#2d3140] mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
          </svg>
          <div className="text-sm text-[#9ca3af] mb-2">Loading dashboard...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <DashboardToolbar />
      <DashboardNavMenu />
      <div className="mx-3 mt-2">
        <DashboardQueryBar />
      </div>
      <DrillDownBar />

      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Main canvas */}
        <div className="dashboard-canvas-content flex-1 overflow-y-auto p-3">
          {widgetOrder.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <svg className="w-16 h-16 mx-auto text-[#2d3140] mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
                </svg>
                <div className="text-sm text-[#9ca3af] mb-1">Empty Dashboard</div>
                <div className="text-[10px] text-[#6b7280] mb-4">Add widgets from the library to get started</div>
                <button onClick={toggleLibrary} className="gbtn-primary text-xs px-4 py-1.5">
                  + Add Widget
                </button>
              </div>
            </div>
          ) : (
            <GridLayout>
              {widgetOrder.map(id => (
                <div key={id} className="gcard overflow-hidden h-full">
                  <WidgetWrapper widgetId={id} />
                </div>
              ))}
            </GridLayout>
          )}
        </div>

        {/* Widget Library Sidebar */}
        {ui.isLibraryOpen && (
          <div className="w-72 shrink-0 border-l border-[#e8eaed] dark:border-[#2a3042] overflow-y-auto">
            <WidgetLibrary />
          </div>
        )}

        {/* Config Panel */}
        {ui.isConfigPanelOpen && ui.selectedWidgetId && (
          <div className="w-72 shrink-0 border-l border-[#e8eaed] dark:border-[#2a3042] overflow-y-auto">
            <WidgetConfigPanel />
          </div>
        )}
      </div>
    </div>
  )
}
