import React, { useEffect, useRef } from 'react'
import useDashboardStore from '../../store/dashboardStore'
import { exportWidgetPNG } from '../../utils/exportUtils'
import toast from 'react-hot-toast'

export default function WidgetContextMenu({ widgetId, position, onClose }) {
  const ref = useRef(null)
  const { removeWidget, addWidget, widgets, setFullscreenWidget, toggleConfigPanel, setUISelected } = useDashboardStore()
  const widget = widgets[widgetId]

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  if (!widget) return null

  const handleDuplicate = () => {
    addWidget(widget.visualization_id, {
      x: (widget.position_x || 0) + 1,
      y: (widget.position_y || 0) + 1,
      w: widget.width || 4,
      h: widget.height || 3
    })
    onClose()
    toast('Widget duplicated')
  }

  const handleExport = async () => {
    try {
      await exportWidgetPNG(widgetId, widget.title || 'widget')
      toast.success('Widget exported as PNG')
    } catch {
      toast.error('Export failed')
    }
    onClose()
  }

  const handleFullscreen = () => {
    setFullscreenWidget(widgetId)
    onClose()
  }

  const handleSettings = () => {
    setUISelected(widgetId)
    toggleConfigPanel()
    onClose()
  }

  const handleDelete = () => {
    removeWidget(widgetId)
    onClose()
    toast('Widget removed', { icon: '🗑️' })
  }

  return (
    <div ref={ref}
      className="fixed z-[99999] gcard py-1 shadow-xl border border-[#e5e7eb] dark:border-[#2d3140] w-36"
      style={{ left: position.x, top: position.y }}
    >
      <button onClick={handleSettings} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded-none">Settings</button>
      <button onClick={handleDuplicate} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded-none">Duplicate</button>
      <button onClick={handleFullscreen} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded-none">Fullscreen</button>
      <button onClick={handleExport} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded-none">Export PNG</button>
      <div className="h-px bg-[#e5e7eb] dark:bg-[#2d3140] my-0.5" />
      <button onClick={handleDelete} className="w-full text-left gbtn-ghost text-[10px] px-2 py-1.5 rounded-none text-[#dc2626]">Delete</button>
    </div>
  )
}
