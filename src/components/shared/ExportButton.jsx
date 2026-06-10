import React, { useRef, useState } from 'react'
import toast from 'react-hot-toast'

export default function ExportButton({ widgetId, data, title = 'export' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const exportPNG = async () => {
    try {
      const html2canvas = (await import('html2canvas')).default
      const element = document.getElementById(`widget-${widgetId}`)
      if (!element) { toast.error('Widget element not found'); return }
      const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff', useCORS: true })
      const link = document.createElement('a')
      link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      toast.success('PNG exported')
    } catch (e) {
      toast.error('Export failed: ' + e.message)
    }
    setOpen(false)
  }

  const exportCSV = () => {
    try {
      import('papaparse').then(({ default: Papa }) => {
        const csv = Papa.unparse(data || [])
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.csv`
        link.click()
        URL.revokeObjectURL(link.href)
        toast.success('CSV exported')
      })
    } catch (e) {
      toast.error('Export failed: ' + e.message)
    }
    setOpen(false)
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="gbtn-ghost text-[10px] px-2 py-1 inline-flex items-center gap-1">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Export
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-20 gcard py-1 min-w-[120px] shadow-lg">
            <button onClick={exportPNG} className="w-full px-3 py-1.5 text-[10px] text-left hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] flex items-center gap-2">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              Export PNG
            </button>
            <button onClick={exportCSV} className="w-full px-3 py-1.5 text-[10px] text-left hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] flex items-center gap-2">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              Export CSV
            </button>
          </div>
        </>
      )}
    </div>
  )
}
