import React, { useState } from 'react'
import useVisualizationStore from '../../store/visualizationStore'
import QueryBuilder from './QueryBuilder'
import MetricsBucketsConfig from './MetricsBucketsConfig'
import ChartPreview from './ChartPreview'

export default function DataConfig() {
  const { dataConfig, setDataConfig, fetchPreview, previewData, previewLoading } = useVisualizationStore()
  const [tab, setTab] = useState('metrics')

  const INDICES = [
    'unishield360-alerts-4.x-*',
    'unishield360-alerts-*',
    'wazuh-alerts-*',
    'unishield360-events-*'
  ]

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 pt-3 pb-2">
        <button onClick={() => setTab('metrics')}
          className={`gbtn text-[10px] ${tab === 'metrics' ? 'gbtn-primary' : 'gbtn-ghost'}`}>
          Metrics & Buckets
        </button>
        <button onClick={() => setTab('visual')}
          className={`gbtn text-[10px] ${tab === 'visual' ? 'gbtn-primary' : 'gbtn-ghost'}`}>
          Data Source
        </button>
        <button onClick={() => setTab('json')}
          className={`gbtn text-[10px] ${tab === 'json' ? 'gbtn-primary' : 'gbtn-ghost'}`}>
          JSON Editor
        </button>
      </div>

      <div className="flex-1 flex gap-3 p-4 overflow-hidden">
        <div className="flex-1 overflow-y-auto space-y-3">
          {tab === 'metrics' ? (
            <MetricsBucketsConfig />
          ) : tab === 'visual' ? (
            <>
              {/* Index Selector */}
              <div className="gcard p-3">
                <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1.5">Index Pattern</label>
                <select
                  value={dataConfig.index}
                  onChange={e => setDataConfig({ index: e.target.value })}
                  className="ginput w-full px-2 py-1.5 text-xs"
                >
                  {INDICES.map(idx => <option key={idx} value={idx}>{idx}</option>)}
                </select>
              </div>

              {/* Time Range */}
              <div className="gcard p-3">
                <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1.5">Time Range</label>
                <div className="flex gap-2">
                  <select
                    value={dataConfig.timeRange.from}
                    onChange={e => setDataConfig({ timeRange: { ...dataConfig.timeRange, from: e.target.value } })}
                    className="ginput flex-1 px-2 py-1.5 text-xs"
                  >
                    <option value="now-15m">Last 15 minutes</option>
                    <option value="now-1h">Last 1 hour</option>
                    <option value="now-6h">Last 6 hours</option>
                    <option value="now-24h">Last 24 hours</option>
                    <option value="now-7d">Last 7 days</option>
                    <option value="now-30d">Last 30 days</option>
                    <option value="now-90d">Last 90 days</option>
                    <option value="custom">Custom...</option>
                  </select>
                </div>
              </div>

              {/* Refresh Interval */}
              <div className="gcard p-3">
                <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1.5">Auto Refresh</label>
                <select
                  value={dataConfig.refreshInterval}
                  onChange={e => setDataConfig({ refreshInterval: parseInt(e.target.value) })}
                  className="ginput w-full px-2 py-1.5 text-xs"
                >
                  <option value={0}>Off</option>
                  <option value={10}>Every 10 seconds</option>
                  <option value={30}>Every 30 seconds</option>
                  <option value={60}>Every minute</option>
                  <option value={300}>Every 5 minutes</option>
                </select>
              </div>

              {/* Filters */}
              <div className="gcard p-3">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">Filters</label>
                  <select value={dataConfig.filterMatch} onChange={e => setDataConfig({ filterMatch: e.target.value })}
                    className="text-[9px] bg-transparent border border-[#e5e7eb] dark:border-[#2d3140] rounded px-1 py-0.5">
                    <option value="and">ALL conditions</option>
                    <option value="or">ANY condition</option>
                  </select>
                </div>
                <QueryBuilder />
              </div>

              {/* Preview Button */}
              <button onClick={fetchPreview} disabled={previewLoading}
                className="gbtn-primary w-full text-xs py-2 flex items-center justify-center gap-1">
                {previewLoading ? (
                  <><svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83"/></svg> Loading...</>
                ) : (
                  <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3" /></svg> Preview Data</>
                )}
              </button>
            </>
          ) : (
            <div className="gcard p-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">JSON Query Editor</label>
                <button className="text-[9px] text-[#EF843C] hover:underline" onClick={() => {
                  try {
                    const formatted = JSON.stringify(JSON.parse(dataConfig.query || '{}'), null, 2)
                    setDataConfig({ query: formatted })
                  } catch {}
                }}>Format</button>
              </div>
              <textarea
                value={dataConfig.query || JSON.stringify({
                  bool: { must: [{ match_all: {} }], filter: [] }
                }, null, 2)}
                onChange={e => setDataConfig({ query: e.target.value })}
                className="ginput w-full font-mono text-[10px] p-2"
                rows={20}
                spellCheck={false}
              />
            </div>
          )}
        </div>

        {/* Preview Panel */}
        <div className="w-80 shrink-0">
          <div className="gcard h-full flex flex-col">
            <div className="px-3 py-2 text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider border-b border-[#e8eaed] dark:border-[#2a3042]">
              Live Preview
            </div>
            <div className="flex-1 p-2">
              <ChartPreview />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
