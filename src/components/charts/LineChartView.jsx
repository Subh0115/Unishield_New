import React, { useState, useCallback } from 'react'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid, ReferenceArea } from 'recharts'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg px-3 py-2 text-[11px] shadow-xl">
      <div className="text-[#9ca3af] dark:text-[#6b7280] mb-1">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span style={{ color: p.color }}>{p.name}: <span className="font-semibold text-[#1a1c23] dark:text-white">{p.value?.toLocaleString()}</span></span>
        </div>
      ))}
    </div>
  )
}

export default function LineChartView({ data, config = {}, onClick }) {
  const isArea = config.subtype === 'area' || config.subtype === 'stacked-area'
  const isSmooth = config.subtype === 'smooth'
  const showLegend = config.display?.showLegend !== false
  const showGrid = true
  const ChartComponent = isArea ? AreaChart : LineChart
  const enableBrush = config.display?.enableBrush !== false

  const [brush, setBrush] = useState({ left: null, right: null })
  const [zoom, setZoom] = useState(null)

  if (!data || data.length === 0) {
    return <div className="h-full flex items-center justify-center text-[10px] text-[#9ca3af]">No data</div>
  }

  const dataKey = data[0]?.value !== undefined ? 'value' : Object.keys(data[0] || {}).find(k => k !== 'time' && k !== 'name') || 'value'
  const xKey = data[0]?.time ? 'time' : data[0]?.name ? 'name' : 'name'

  const handleMouseDown = useCallback((e) => {
    if (!enableBrush || !e?.activeLabel) return
    setBrush({ left: e.activeLabel, right: null })
  }, [enableBrush])

  const handleMouseMove = useCallback((e) => {
    if (!enableBrush || !brush.left || !e?.activeLabel) return
    setBrush(prev => ({ ...prev, right: e.activeLabel }))
  }, [enableBrush, brush.left])

  const handleMouseUp = useCallback(() => {
    if (!enableBrush || !brush.left || !brush.right) { setBrush({ left: null, right: null }); return }
    const l = brush.left < brush.right ? brush.left : brush.right
    const r = brush.left < brush.right ? brush.right : brush.left
    if (l !== r) setZoom({ left: l, right: r })
    setBrush({ left: null, right: null })
  }, [enableBrush, brush])

  const handleZoomOut = useCallback(() => setZoom(null), [])

  const domainData = zoom ? data.filter(d => {
    const label = d[xKey]
    return label >= zoom.left && label <= zoom.right
  }) : data

  return (
    <div className="w-full h-full relative">
      {zoom && (
        <button onClick={handleZoomOut}
          className="absolute top-1 right-1 z-10 gbtn-ghost text-[9px] px-1.5 py-0.5 rounded">Reset Zoom</button>
      )}
      <ResponsiveContainer width="100%" height="100%">
        <ChartComponent
          data={domainData}
          margin={{ top: 8, right: 8, bottom: 0, left: -20 }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />}
          <XAxis dataKey={xKey} tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && <Legend wrapperStyle={{ fontSize: 10 }} />}
          {enableBrush && brush.left && brush.right && (
            <ReferenceArea x1={brush.left} x2={brush.right} stroke="#EF843C" strokeOpacity={0.3} fill="#EF843C" fillOpacity={0.08} />
          )}
          {isArea ? (
            <>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF843C" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF843C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type={isSmooth ? 'monotone' : 'linear'} dataKey={dataKey} stroke="#EF843C" strokeWidth={2} fill="url(#colorValue)" dot={{ r: 2, fill: '#EF843C', stroke: 'none' }} activeDot={{ r: 5, fill: '#EF843C', stroke: '#fff', strokeWidth: 2, onClick: onClick ? (_, entry) => onClick(entry.payload) : undefined }} />
            </>
          ) : (
            <Line type={isSmooth ? 'monotone' : 'linear'} dataKey={dataKey} stroke="#EF843C" strokeWidth={2} dot={{ r: 2, fill: '#EF843C', stroke: 'none' }} activeDot={{ r: 5, fill: '#EF843C', stroke: '#fff', strokeWidth: 2, onClick: onClick ? (_, entry) => onClick(entry.payload) : undefined }} />
          )}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  )
}
