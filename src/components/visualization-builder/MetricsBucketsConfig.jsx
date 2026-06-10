import React, { useEffect, useState, useMemo } from 'react'
import useVisualizationStore from '../../store/visualizationStore'
import { api } from '../../api'

const AGGREGATIONS = [
  { id: 'count', label: 'Count' },
  { id: 'avg', label: 'Average' },
  { id: 'sum', label: 'Sum' },
  { id: 'min', label: 'Min' },
  { id: 'max', label: 'Max' },
  { id: 'cardinality', label: 'Unique Count' },
]

const BUCKET_TYPES = [
  { id: 'terms', label: 'Terms' },
  { id: 'date_histogram', label: 'Date Histogram' },
  { id: 'histogram', label: 'Histogram' },
]

const CHART_MODES = [
  { id: 'normal', label: 'Normal' },
  { id: 'stacked', label: 'Stacked' },
  { id: 'grouped', label: 'Grouped' },
  { id: 'percentage', label: 'Percentage' },
]

export default function MetricsBucketsConfig() {
  const { dataConfig, chartType, updateMetric, addMetric, removeMetric, setBuckets, setDataConfig, setDisplay } = useVisualizationStore()
  const { metrics = [], buckets = {}, chartMode = 'normal' } = dataConfig || {}
  const { showLegend = true, legendPosition = 'bottom' } = useVisualizationStore().display || {}

  const [fields, setFields] = useState([
    { name: 'agent.name', type: 'string' },
    { name: 'rule.id', type: 'string' },
    { name: 'rule.level', type: 'number' },
    { name: 'rule.description', type: 'string' },
    { name: 'rule.category', type: 'string' },
    { name: 'rule.severity', type: 'string' },
    { name: '@timestamp', type: 'date' },
    { name: 'agent.id', type: 'string' },
    { name: 'agent.ip', type: 'ip' },
    { name: 'location', type: 'string' },
    { name: 'protocol', type: 'string' },
    { name: 'data.action', type: 'string' },
    { name: 'data.srcip', type: 'ip' },
    { name: 'data.dstip', type: 'ip' },
    { name: 'data.srcport', type: 'number' },
    { name: 'data.dstport', type: 'number' },
    { name: 'rule.mitre.tactic', type: 'string' },
    { name: 'rule.mitre.technique', type: 'string' },
    { name: 'rule.groups', type: 'string' },
  ])

  useEffect(() => {
    api('fields', { index: dataConfig.index }).then(list => {
      if (Array.isArray(list) && list.length > 0) {
        setFields(list.map(f => ({ name: f.name, type: f.type || 'string' })))
      }
    }).catch(() => {})
  }, [dataConfig.index])

  const numericFields = fields.filter(f => f.type === 'number' || f.type === 'long' || f.type === 'float' || f.type === 'integer')
  const stringFields = fields.filter(f => f.type === 'string' || f.type === 'keyword' || f.type === 'ip')

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {/* Metrics */}
      <div className="gcard p-3">
        <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1.5">
          Y-Axis <span className="text-[#9ca3af]/50">· Metric</span>
        </label>
        <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
          {metrics.map((m, i) => (
            <div key={i} className="flex items-center gap-1">
              <select value={m.aggregation} onChange={e => updateMetric(i, { aggregation: e.target.value })}
                className="ginput text-[10px] px-1.5 py-1 w-[90px]">
                {AGGREGATIONS.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
              {m.aggregation !== 'count' ? (
                <select value={m.field} onChange={e => updateMetric(i, { field: e.target.value })}
                  className="ginput text-[10px] px-1.5 py-1 flex-1 min-w-0">
                  <option value="">Field...</option>
                  {numericFields.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                </select>
              ) : (
                <span className="text-[9px] text-[#9ca3af]/50 px-1 flex-1">Count</span>
              )}
              <input value={m.label} onChange={e => updateMetric(i, { label: e.target.value })}
                placeholder="Label" className="ginput text-[10px] px-1.5 py-1 w-[70px]" />
              {metrics.length > 1 && (
                <button onClick={() => removeMetric(i)} className="text-[#9ca3af] hover:text-[#dc2626] shrink-0 px-0.5">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              )}
            </div>
          ))}
          {metrics.length < 3 && (
            <button onClick={() => addMetric()} className="text-[9px] text-[#EF843C] hover:underline mt-1">+ Add metric</button>
          )}
        </div>
      </div>

      {/* Buckets */}
      <div className="gcard p-3">
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">
            X-Axis <span className="text-[#9ca3af]/50">· Bucket</span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer">
            <input type="checkbox" checked={buckets.enabled !== false}
              onChange={e => setBuckets({ enabled: e.target.checked })}
              className="w-3 h-3 rounded border-[#d1d5db] text-[#EF843C] focus:ring-[#EF843C]" />
            <span className="text-[9px] text-[#9ca3af]">Split</span>
          </label>
        </div>
        {buckets.enabled !== false ? (
          <div className="space-y-1.5">
            <div className="flex gap-1">
              {BUCKET_TYPES.map(bt => (
                <button key={bt.id} onClick={() => setBuckets({ type: bt.id })}
                  className={`px-2 py-1 rounded text-[9px] font-medium transition-all ${
                    (buckets.type || 'terms') === bt.id
                      ? 'bg-[#EF843C]/10 text-[#EF843C] border border-[#EF843C]/40'
                      : 'bg-[#f8f9fa] dark:bg-[#0f1117] text-[#9ca3af] border border-transparent hover:border-[#2a3042]'
                  }`}>{bt.label}</button>
              ))}
            </div>
            <div className="flex gap-1">
              <select value={buckets.field || ''} onChange={e => setBuckets({ field: e.target.value })}
                className="ginput text-[10px] px-1.5 py-1 flex-1 min-w-0">
                <option value="">Field...</option>
                {stringFields.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
              </select>
              {(buckets.type || 'terms') === 'terms' && (
                <input type="number" value={buckets.size || 5}
                  onChange={e => setBuckets({ size: Math.max(1, parseInt(e.target.value) || 5) })}
                  min={1} max={50} className="ginput text-[10px] px-1.5 py-1 w-[50px]" title="Top N" />
              )}
              {(buckets.type || 'terms') === 'date_histogram' && (
                <select value={buckets.interval || '1h'} onChange={e => setBuckets({ interval: e.target.value })}
                  className="ginput text-[10px] px-1.5 py-1 w-[80px]">
                  <option value="1h">Hour</option><option value="6h">6h</option><option value="12h">12h</option>
                  <option value="1d">Day</option><option value="1w">Week</option><option value="1M">Month</option>
                </select>
              )}
            </div>
          </div>
        ) : (
          <div className="text-[9px] text-[#9ca3af]/50 py-2">Disabled — showing raw results</div>
        )}
      </div>

      {/* Chart Mode */}
      <div className="gcard p-3">
        <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1.5">Mode</label>
        <div className="flex gap-1 flex-wrap">
          {CHART_MODES.map(cm => (
            <button key={cm.id} onClick={() => setDataConfig({ chartMode: cm.id })}
              className={`px-2 py-1 rounded text-[9px] font-medium transition-all ${
                chartMode === cm.id
                  ? 'bg-[#EF843C]/10 text-[#EF843C] border border-[#EF843C]/40'
                  : 'bg-[#f8f9fa] dark:bg-[#0f1117] text-[#9ca3af] border border-transparent hover:border-[#2a3042]'
              }`}>{cm.label}</button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="gcard p-3">
        <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1.5">Legend</label>
        <select value={legendPosition} onChange={e => setDisplay({ legendPosition: e.target.value })}
          className="ginput text-[10px] px-1.5 py-1 w-full">
          <option value="bottom">Bottom</option>
          <option value="top">Top</option>
          <option value="right">Right</option>
          <option value="left">Left</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>
    </div>
  )
}
