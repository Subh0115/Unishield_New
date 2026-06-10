import { useEffect } from 'react'
import useDashboardStore from '../store/dashboardStore'
import toast from 'react-hot-toast'

export default function useKeyboardShortcuts() {
  useEffect(() => {
    const handler = (e) => {
      const { saveDashboard, undo, redo, toggleLibrary } = useDashboardStore.getState()
      const isInput = e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA'

      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        saveDashboard().then(() => toast.success('Dashboard saved'))
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
        toast('Undo', { icon: '↩️' })
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault()
        redo()
        toast('Redo', { icon: '↪️' })
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault()
        toggleLibrary()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
}
