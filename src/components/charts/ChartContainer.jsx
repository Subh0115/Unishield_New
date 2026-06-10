import React from 'react'
import useDashboardStore from '../../store/dashboardStore'
import PieChartView from './PieChartView'
import BarChartView from './BarChartView'
import LineChartView from './LineChartView'
import HeatmapChart from './HeatmapChart'
import TableChartView from './TableChartView'
import MetricChartView from './MetricChartView'
import GeoMapChart from './GeoMapChart'
import TreemapChartView from './TreemapChartView'

function ChartSkeleton({ type }) {
  if (type === 'pie') return <div className="h-full flex items-center justify-center"><div className="w-24 h-24 rounded-full bg-[#f3f4f6] dark:bg-[#2d3140] animate-pulse" /></div>
  if (type === 'metric') return <div className="h-full flex flex-col gap-2 p-4"><div className="h-4 w-20 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" /><div className="h-8 w-16 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" /></div>
  return <div className="h-full flex flex-col gap-2 p-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-3 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" style={{ width: (80 - i * 10) + '%' }} />)}</div>
}

function ChartError({ error, onRetry }) {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-2 p-4">
      <svg className="w-6 h-6 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <span className="text-[10px] text-[#dc2626] text-center">{error}</span>
      {onRetry && <button onClick={onRetry} className="gbtn-primary text-[10px] px-2 py-1">Retry</button>}
    </div>
  )
}

function ChartEmpty() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-1 p-4 text-[#9ca3af] dark:text-[#6b7280]">
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M18 20V10M12 20V4M6 20v-6" />
      </svg>
      <span className="text-[10px]">No data available</span>
    </div>
  )
}

const CHART_RENDERERS = {
  pie: PieChartView,
  bar: BarChartView,
  line: LineChartView,
  heatmap: HeatmapChart,
  table: TableChartView,
  metric: MetricChartView,
  geo: GeoMapChart,
  treemap: TreemapChartView
}

export default function ChartContainer({ widgetId, config = {} }) {
  const dataCache = useDashboardStore(s => s.dataCache)
  const fetchWidgetData = useDashboardStore(s => s.fetchWidgetData)
  const globalFilters = useDashboardStore(s => s.globalFilters)
  const setGlobalFilters = useDashboardStore(s => s.setGlobalFilters)
  const drillDown = useDashboardStore(s => s.drillDown)
  const widgets = useDashboardStore(s => s.widgets)
  const cached = dataCache[widgetId]
  const chartType = config.type || 'bar'
  const Renderer = CHART_RENDERERS[chartType]
  const filterKey = JSON.stringify(globalFilters)
  const widget = widgets[widgetId]
  const crossFilter = widget?.cross_filter

  React.useEffect(() => {
    if (widgetId) fetchWidgetData(widgetId)
  }, [widgetId])

  React.useEffect(() => {
    if (widgetId) fetchWidgetData(widgetId, true)
  }, [filterKey])

  const handleChartClick = React.useCallback((entry) => {
    if (!crossFilter?.enabled || !crossFilter?.field) return
    const value = entry?.name || entry?.payload?.name || ''
    if (!value) return

    const existing = globalFilters.customFilters.find(
      f => f.field === crossFilter.field && f.value === value
    )
    if (existing) return

    const newFilter = { field: crossFilter.field, operator: 'is', value, id: Date.now() }
    setGlobalFilters({ customFilters: [...globalFilters.customFilters, newFilter] })
    drillDown({ label: `${crossFilter.field}: ${value}`, field: crossFilter.field, value })
  }, [crossFilter, globalFilters.customFilters, setGlobalFilters, drillDown])

  if (!cached || cached.isLoading) return <ChartSkeleton type={chartType} />
  if (cached.error) return <ChartError error={cached.error} onRetry={() => fetchWidgetData(widgetId)} />
  if (!cached.data || cached.data.length === 0) return <ChartEmpty />

  return (
    <div className="w-full h-full">
      <Renderer data={cached.data} config={config} onClick={handleChartClick} />
    </div>
  )
}
