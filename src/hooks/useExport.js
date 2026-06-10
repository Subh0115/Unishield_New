import { useCallback } from 'react'
import toast from 'react-hot-toast'

export default function useExport() {
  const exportPNG = useCallback(async (elementId, title = 'export') => {
    try {
      const html2canvas = (await import('html2canvas')).default
      const element = document.getElementById(elementId)
      if (!element) { toast.error('Element not found'); return }
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true
      })
      const link = document.createElement('a')
      link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      toast.success('PNG exported')
    } catch (e) {
      toast.error('Export failed: ' + e.message)
    }
  }, [])

  const exportCSV = useCallback(async (data, title = 'export') => {
    try {
      const Papa = (await import('papaparse')).default
      const csv = Papa.unparse(data || [])
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.csv`
      link.click()
      URL.revokeObjectURL(link.href)
      toast.success('CSV exported')
    } catch (e) {
      toast.error('Export failed: ' + e.message)
    }
  }, [])

  return { exportPNG, exportCSV }
}
