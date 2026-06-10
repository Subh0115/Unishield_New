import { useEffect, useRef, useCallback } from 'react'
import useDashboardStore from '../store/dashboardStore'

export default function useRealtimeUpdates(dashboardId) {
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)
  const retryCount = useRef(0)
  const { setUi, refreshAllWidgets, dataCache, widgets } = useDashboardStore()

  const connect = useCallback(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const ws = new WebSocket(`${protocol}//${window.location.hostname}:3000/ws`)
    wsRef.current = ws

    ws.onopen = () => {
      retryCount.current = 0
      setUi({ connectionStatus: 'connected' })
      ws.send(JSON.stringify({ type: 'subscribe', index: 'unishield360-alerts-4.x-*' }))
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === 'match' || msg.type === 'alert') {
          refreshAllWidgets()
        }
      } catch {}
    }

    ws.onclose = () => {
      setUi({ connectionStatus: 'disconnected' })
      const delay = Math.min(1000 * Math.pow(2, retryCount.current), 30000)
      retryCount.current++
      setUi({ connectionStatus: 'reconnecting' })
      reconnectTimer.current = setTimeout(connect, delay)
    }

    ws.onerror = () => {
      ws.close()
    }
  }, [dashboardId, setUi, refreshAllWidgets])

  useEffect(() => {
    connect()
    return () => {
      if (wsRef.current) wsRef.current.close()
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
    }
  }, [connect])

  return { reconnect: connect }
}
