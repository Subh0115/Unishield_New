import React, { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import useVisualizationStore from '../../store/visualizationStore'
import { api } from '../../api'
import { analyzeFields, recommendCharts, autoConfigure, designDefaults, enrichField } from '../../utils/chartAutoConfig'

const SUBTYPE_LABELS = {
  pie: ['Basic', 'Donut', 'Semi-Circle', 'Sunburst', 'Rose'],
  bar: ['Vertical', 'Horizontal', 'Stacked', 'Grouped', 'Percentage', 'Normalized'],
  line: ['Line', 'Smooth', 'Area', 'Stacked Area', 'Combo', 'Step'],
  metric: ['Single Value', 'Gauge', 'Progress Bar', 'Stat & Trend', 'Sparkline', 'Waterfall', 'Funnel'],
  table: ['Data Grid', 'Summary', 'Pivot Table', 'Cross Tab', 'Aggregations'],
  heatmap: ['Calendar', 'Matrix', 'Choropleth'],
  treemap: ['Treemap', 'Circle Packing'],
  network: ['Sankey', 'Force Graph'],
}

const STYLE_ICONS = {
  pie: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z',
  bar: 'M4 9h4v11H4zm12 4h4v7h-4zm-6-9h4v16h-4z',
  line: 'M3 21V3m0 12 5-8 4 6 5-9 4 7',
  heatmap: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  table: 'M3 3h18v18H3V3zm2 4h14V5H5v2zm0 4h14V9H5v2zm0 4h14v-2H5v2zm0 4h14v-2H5v2z',
  metric: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  treemap: 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 4h8v4h-8zm0-4h4v4h-4z',
  network: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15l-4-4 4-4m3 8l4-4-4-4',
}

const FALLBACK_FIELDS = [
  { name: 'rule.level', type: 'number', label: 'Alert Level' },
  { name: 'rule.id', type: 'string', label: 'Rule ID' },
  { name: 'rule.description', type: 'string', label: 'Description' },
  { name: 'rule.mitre.tactic', type: 'string', label: 'MITRE Tactic' },
  { name: 'rule.mitre.technique', type: 'string', label: 'MITRE Technique' },
  { name: 'agent.name', type: 'string', label: 'Agent Name' },
  { name: 'agent.id', type: 'string', label: 'Agent ID' },
  { name: 'agent.status', type: 'string', label: 'Agent Status' },
  { name: 'srcip', type: 'ip', label: 'Source IP' },
  { name: 'dstip', type: 'ip', label: 'Dest IP' },
  { name: 'srcport', type: 'number', label: 'Source Port' },
  { name: 'dstport', type: 'number', label: 'Dest Port' },
  { name: 'protocol', type: 'string', label: 'Protocol' },
  { name: '@timestamp', type: 'date', label: 'Timestamp' },
  { name: 'rule.groups', type: 'string', label: 'Rule Groups' },
  { name: 'rule.category', type: 'string', label: 'Rule Category' },
  { name: 'data.vulnerability.severity', type: 'string', label: 'Vuln Severity' },
  { name: 'data.malware.name', type: 'string', label: 'Malware Name' },
  { name: 'data.action', type: 'string', label: 'Action' },
]

export default function TypeSelector() {
  const { chartTypes, chartType, chartSubtype, setChartType, setDataConfig, setDesign, nextStep, dataConfig } = useVisualizationStore()
  const [fields, setFields] = useState(FALLBACK_FIELDS)
  const [selectedFields, setSelectedFields] = useState([])
  const [tab, setTab] = useState('recommended')

  useEffect(() => {
    api('fields', { index: dataConfig.index }).then(list => {
      if (Array.isArray(list) && list.length > 0) setFields(list)
    }).catch(() => {})
  }, [dataConfig.index])

  const fieldAnalysis = useMemo(() => {
    const all = fields.map(enrichField)
    return {
      all,
      categories: all.reduce((a, f) => { a[f.category] = (a[f.category] || 0) + 1; return a }, {}),
    }
  }, [fields])

  const filteredFields = useMemo(() => {
    const sel = new Set(selectedFields)
    if (sel.size === 0) return fieldAnalysis.all
    return fieldAnalysis.all.filter(f => sel.has(f.name))
  }, [fieldAnalysis, selectedFields])

  const recommendations = useMemo(() => {
    const selected = fields.filter(f => selectedFields.includes(f.name))
    return recommendCharts(selected.length > 0 ? selected : fields.slice(0, 5))
  }, [fields, selectedFields])

  const handleSelect = (type, subtype) => {
    const config = autoConfigure(type, fields.filter(f => selectedFields.includes(f.name) || f.name === 'agent.name' || f.name === 'rule.level' || f.name === '@timestamp'))
    setChartType(type, subtype)
    if (config) {
      setDataConfig(config.dataConfig)
      setDesign('colors', designDefaults(type).colors)
    }
    setTimeout(() => nextStep(), 300)
  }

  const toggleField = (name) => {
    setSelectedFields(prev => prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name])
  }

  const topRecs = recommendations.slice(0, 4)
  const bestRec = topRecs[0]

  return (
    <div className="p-4 space-y-4">
      {/* Field Selector */}
      <div className="gcard p-3">
        <div className="flex items-center justify-between mb-2">
          <div>
            <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">Select Data Fields</label>
            <p className="text-[8px] text-[#9ca3af]/60">Pick fields to auto-recommend the best chart type</p>
          </div>
          <span className="text-[9px] text-[#9ca3af]">{selectedFields.length} selected</span>
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
          {fieldAnalysis.all.map(f => {
            const active = selectedFields.includes(f.name)
            const catColors = { numeric: '#22c55e', string: '#8b5cf6', date: '#06b6d4', ip: '#f97316', boolean: '#eab308' }
            return (
              <button key={f.name} onClick={() => toggleField(f.name)}
                className={`px-2 py-1 rounded text-[9px] transition-all flex items-center gap-1 ${
                  active ? 'bg-[#EF843C]/10 text-[#EF843C] border border-[#EF843C]/40' : 'bg-[#f8f9fa] dark:bg-[#0f1117] text-[#9ca3af] border border-transparent hover:border-[#2a3042]'
                }`}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: catColors[f.category] || '#9ca3af' }} />
                {f.label || f.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Recommendation Banner */}
      {bestRec && bestRec.score > 50 && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="gcard p-3 border-l-2 border-l-[#EF843C] bg-gradient-to-r from-[#EF843C]/5 to-transparent">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[9px] font-semibold text-[#EF843C] uppercase tracking-wider">Recommended</span>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-bold text-[#1a1c23] dark:text-[#e4e6eb] capitalize">{bestRec.id} Chart</span>
                <span className="text-[9px] text-[#22c55e] font-medium">{bestRec.score}% match</span>
              </div>
              <p className="text-[9px] text-[#9ca3af] mt-0.5">{fieldDescriptions[bestRec.id]}</p>
            </div>
            <button onClick={() => handleSelect(bestRec.id, bestRec.subtype)}
              className="gbtn-primary text-[10px] px-3 py-1.5">
              Use {bestRec.id === 'pie' ? 'Pie' : bestRec.id === 'bar' ? 'Bar' : bestRec.id === 'line' ? 'Line' :
                bestRec.id === 'metric' ? 'Metric' : bestRec.id === 'table' ? 'Table' :
                bestRec.id === 'heatmap' ? 'Heatmap' : bestRec.id === 'treemap' ? 'Treemap' : 'Network'}
            </button>
          </div>
        </motion.div>
      )}

      {/* Chart Type Grid */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <button onClick={() => setTab('recommended')}
            className={`gbtn text-[10px] ${tab === 'recommended' ? 'gbtn-primary' : 'gbtn-ghost'}`}>
            Recommended ({topRecs.length})
          </button>
          <button onClick={() => setTab('all')}
            className={`gbtn text-[10px] ${tab === 'all' ? 'gbtn-primary' : 'gbtn-ghost'}`}>
            All Types ({chartTypes.length})
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {(tab === 'recommended' ? topRecs : chartTypes).map((item, i) => {
            const id = item.id || item
            const type = chartTypes.find(t => t.id === id)
            if (!type) return null
            const rec = tab === 'recommended' ? item : recommendations.find(r => r.id === id)
            return (
              <motion.button
                key={type.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => handleSelect(type.id, rec?.subtype || type.subtypes[0])}
                className={`gcard p-4 text-left hover:shadow-md transition-all duration-200 relative ${
                  chartType === type.id ? 'ring-2 ring-[#EF843C] bg-[#EF843C]/5' : ''
                }`}>
                {rec && rec.score > 50 && tab === 'recommended' && (
                  <div className="absolute -top-2 -right-2 bg-[#22c55e] text-white text-[7px] font-bold px-1.5 py-0.5 rounded-full shadow">
                    {rec.score}%
                  </div>
                )}
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    chartType === type.id ? 'bg-[#EF843C] text-white' : 'bg-[#f3f4f6] dark:bg-[#2d3140] text-[#5f6368] dark:text-[#9aa0b0]'
                  }`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d={STYLE_ICONS[type.id] || STYLE_ICONS.bar} />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{type.name}</div>
                    <div className="text-[9px] text-[#9ca3af]">{type.subtypes.length} variants</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {SUBTYPE_LABELS[type.id]?.slice(0, 3).map(st => (
                    <span key={st} className={`px-1.5 py-0.5 rounded text-[8px] font-medium ${
                      chartType === type.id && chartSubtype === type.subtypes[SUBTYPE_LABELS[type.id].indexOf(st)]
                        ? 'bg-[#EF843C]/20 text-[#EF843C]'
                        : 'bg-[#f3f4f6] dark:bg-[#2d3140] text-[#9ca3af] dark:text-[#6b7280]'
                    }`}>{st}</span>
                  ))}
                  {SUBTYPE_LABELS[type.id]?.length > 3 && (
                    <span className="text-[8px] text-[#9ca3af]">+{SUBTYPE_LABELS[type.id].length - 3}</span>
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const fieldDescriptions = {
  pie: 'Best for showing distributions and proportions across categories',
  bar: 'Ideal for comparing values across different categories',
  line: 'Perfect for time-series trends and patterns over time',
  metric: 'Great for displaying KPIs, scores, and key metrics at a glance',
  table: 'Best when you need to see raw data and detailed records',
  heatmap: 'Excellent for showing intensity patterns across two dimensions',
  treemap: 'Ideal for hierarchical data and part-to-whole relationships',
  network: 'Perfect for visualizing connections between IPs and entities',
}
