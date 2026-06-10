import React, { useRef, useEffect, useCallback, useState } from 'react'
import useDashboardStore from '../../store/dashboardStore'

const ROW_H = 80
const GAP = 8

export default function DashboardGrid({ children }) {
  const gridRef = useRef(null)
  const [gridW, setGridW] = useState(800)
  const {
    widgets, updateWidgetPosition, updateWidgetSize,
    pushSnapshot, saveDashboard, ui
  } = useDashboardStore()
  const saveTimer = useRef(null)

  // Measure grid width
  useEffect(() => {
    const el = gridRef.current
    if (!el) return
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) setGridW(entry.contentRect.width)
    })
    ro.observe(el)
    setGridW(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  const commit = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => { pushSnapshot(); saveDashboard() }, 2000)
  }, [pushSnapshot, saveDashboard])

  // Drag via mousedown on .widget-drag-handle
  useEffect(() => {
    const grid = gridRef.current
    if (!grid || !ui.isEditMode) return
    function onDown(e) {
      const h = e.target.closest('.widget-drag-handle')
      if (!h) return
      const el = h.closest('[data-widget-id]')
      if (!el) return
      const sx = e.clientX, sy = e.clientY
      const ox = el.offsetLeft, oy = el.offsetTop
      el.classList.add('dragging')
      el.style.zIndex = 100
      function onMove(ev) { el.style.left = (ox + ev.clientX - sx) + 'px'; el.style.top = (oy + ev.clientY - sy) + 'px' }
      function onUp() {
        el.classList.remove('dragging'); el.style.zIndex = ''
        document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp)
        const id = el.dataset.widgetId
        if (id) {
          const cellW = (grid.clientWidth - GAP * 2) / 12
          updateWidgetPosition(id, {
            position_x: Math.max(0, Math.round((el.offsetLeft - GAP) / cellW)),
            position_y: Math.max(0, Math.round((el.offsetTop - GAP) / ROW_H))
          })
          commit()
        }
      }
      document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp)
    }
    grid.addEventListener('mousedown', onDown)
    return () => grid.removeEventListener('mousedown', onDown)
  }, [updateWidgetPosition, commit, ui.isEditMode])

  // Resize via mousedown on .widget-resize-handle
  useEffect(() => {
    const grid = gridRef.current
    if (!grid || !ui.isEditMode) return
    function onDown(e) {
      const h = e.target.closest('.widget-resize-handle')
      if (!h) return
      e.stopPropagation()
      const el = h.closest('[data-widget-id]')
      if (!el) return
      const sx = e.clientX, sy = e.clientY
      const ow = el.offsetWidth, oh = el.offsetHeight
      el.classList.add('resizing')
      function onMove(ev) {
        el.style.width = Math.max(150, ow + ev.clientX - sx) + 'px'
        el.style.height = Math.max(100, oh + ev.clientY - sy) + 'px'
      }
      function onUp() {
        el.classList.remove('resizing')
        document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp)
        const id = el.dataset.widgetId
        if (id) {
          const cellW = (grid.clientWidth - GAP * 2) / 12
          updateWidgetSize(id, {
            width: Math.max(2, Math.round(el.offsetWidth / cellW)),
            height: Math.max(2, Math.round(el.offsetHeight / ROW_H))
          })
          commit()
        }
      }
      document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp)
    }
    grid.addEventListener('mousedown', onDown)
    return () => grid.removeEventListener('mousedown', onDown)
  }, [updateWidgetSize, commit, ui.isEditMode])

  const cellW = (gridW - GAP * 2) / 12

  return (
    <div ref={gridRef} className="dashboard-grid" style={{ position: 'relative', width: '100%', minHeight: 400 }}>
      {React.Children.map(children, child => {
        if (!child || !child.key) return child
        const w = widgets[child.key]
        if (!w) return child
        return (
          <div
            key={'wrap-' + child.key}
            data-widget-id={child.key}
            className="dashboard-widget"
            style={{
              position: 'absolute',
              left: GAP + (w.position_x || 0) * cellW,
              top: GAP + (w.position_y || 0) * ROW_H,
              width: (w.width || 4) * cellW - GAP,
              height: (w.height || 3) * ROW_H - GAP,
              zIndex: 1
            }}
          >
            {child}
            <div className="widget-resize-handle" title="Drag to resize" style={{
              position: 'absolute', right: 2, bottom: 2, width: 20, height: 20,
              cursor: 'se-resize', zIndex: 20, opacity: 0.7,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(239,132,60,0.1)', borderRadius: 4,
              transition: 'opacity 0.15s, transform 0.15s'
            }}
              onMouseEnter={e => e.currentTarget.style.opacity = '1'}
              onMouseLeave={e => e.currentTarget.style.opacity = '0.7'}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EF843C" strokeWidth="2">
                <polyline points="8 20 20 20 20 8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        )
      })}
    </div>
  )
}
