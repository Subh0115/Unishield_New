import React, { useEffect } from 'react'
import useVisualizationStore from '../../store/visualizationStore'
import PieChartView from '../charts/PieChartView'
import BarChartView from '../charts/BarChartView'
import LineChartView from '../charts/LineChartView'
import HeatmapChart from '../charts/HeatmapChart'
import TableChartView from '../charts/TableChartView'
import MetricChartView from '../charts/MetricChartView'

export default function ChartPreview() {
  const { chartType, chartSubtype, design, display, previewData, previewLoading, previewError, dataConfig, fetchPreview } = useVisualizationStore()

  useEffect(() => {
    if (chartType) fetchPreview()
  }, [chartType, chartSubtype, dataConfig.metrics, dataConfig.buckets, dataConfig.index, dataConfig.filters, dataConfig.timeRange.from, dataConfig.timeRange.to])

  if (!chartType) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-[#9ca3af] dark:text-[#6b7280]">
          <svg className="w-10 h-10 mx-auto mb-2 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M18 20V10M12 20V4M6 20v-6" />
          </svg>
          <div className="text-[11px]">Select a chart type to preview</div>
        </div>
      </div>
    )
  }

  if (previewLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <svg className="w-6 h-6 mx-auto animate-spin text-[#EF843C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
          <div className="text-[10px] text-[#9ca3af] mt-1">Loading preview...</div>
        </div>
      </div>
    )
  }

  if (previewError) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-[11px] text-[#dc2626]">{previewError}</div>
      </div>
    )
  }

  const chartData = previewData

  const mergedConfig = {
    type: chartType,
    subtype: chartSubtype,
    design,
    display,
    dataSource: dataConfig
  }

  const renderChart = () => {
    if (!chartData || (Array.isArray(chartData) && chartData.length === 0)) {
      return <div className="h-full flex items-center justify-center text-[#9ca3af] text-[10px]">No data available</div>
    }

    switch (chartType) {
      case 'pie': return <PieChartView data={chartData} config={mergedConfig} />
      case 'bar': return <BarChartView data={chartData} config={mergedConfig} />
      case 'line': return <LineChartView data={chartData} config={mergedConfig} />
      case 'heatmap': return <HeatmapChart data={chartData} config={mergedConfig} />
      case 'table': return <TableChartView data={chartData} config={mergedConfig} />
      case 'metric': return <MetricChartView data={chartData} config={mergedConfig} />
      default: return <div className="h-full flex items-center justify-center text-[#9ca3af]">Preview not available</div>
    }
  }

  const layout = design?.layout || {}
  const padding = layout?.padding || [20, 30, 40, 50]
  return (
    <div className="w-full p-2" style={{
      height: '450px',
      maxHeight: '450px',
      overflow: 'hidden',
      backgroundColor: layout?.background || 'transparent',
      padding: padding.map(p => p + 'px').join(' ')
    }}>
      {renderChart()}
    </div>
  )
}
