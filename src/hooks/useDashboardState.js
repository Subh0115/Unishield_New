import { useEffect, useCallback } from 'react'
import useDashboardStore from '../store/dashboardStore'

export default function useDashboardState(dashboardId) {
  const store = useDashboardStore()

  useEffect(() => {
    if (!store.dashboards.length) store.loadDashboards()
  }, [])

  useEffect(() => {
    if (dashboardId) store.loadDashboard(dashboardId)
  }, [dashboardId])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        store.undo()
      }
      if (e.ctrlKey && e.key === 'z' && e.shiftKey) {
        e.preventDefault()
        store.redo()
      }
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault()
        store.saveDashboard()
      }
      if (e.key === 'Escape') {
        store.setUISelected(null)
        store.setUi({ isConfigPanelOpen: false, isLibraryOpen: false })
      }
      if (e.key === 'Delete' && store.ui.selectedWidgetId) {
        store.removeWidget(store.ui.selectedWidgetId)
        store.setUISelected(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [store])

  return store
}
