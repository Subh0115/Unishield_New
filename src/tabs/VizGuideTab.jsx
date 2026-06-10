import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import useVisualizationStore from '../store/visualizationStore'
import { getAllTemplates, getCategories, getCategoryMeta, applyTemplate } from '../services/vizTemplates'

const CHART_ICONS = {
  'pie-chart': 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10V2z',
  'bar-chart': 'M4 20V10M10 20V4M16 20v-6M22 20v-2',
  'trending-up': 'M22 7l-7 7-4-4-7 7',
  'activity': 'M22 12h-4l-3 9L9 3l-3 9H2',
  'table': 'M3 3h18v18H3V3zm0 6h18M9 3v18',
  'grid': 'M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 0h7v7h-7v-7z',
  'layout': 'M3 3h7v18H3V3zm11 0h7v6h-7V3zm0 8h7v10h-7V11z',
  'share-2': 'M18 6L6 18M18 18L6 6',
  'plus': 'M12 5v14M5 12h14',
}

function ChartTypeIcon({ name, size = 20 }) {
  const path = CHART_ICONS[name] || CHART_ICONS['bar-chart']
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  )
}

export default function VizGuideTab() {
  const { setTab } = useApp()
  const { reset, setChartType, setTitle, setDescription, setDataConfig, setDisplay, setStep } = useVisualizationStore()
  const [search, setSearch] = useState('')
  const [activeCat, setActiveCat] = useState(null)

  const allTemplates = getAllTemplates()
  const categories = getCategories()

  const filtered = allTemplates.filter(t => {
    if (activeCat && t.category !== activeCat) return false
    if (search) {
      const q = search.toLowerCase()
      return t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || t.chartType.toLowerCase().includes(q)
    }
    return true
  })

  const useTemplate = (tpl) => {
    const applied = applyTemplate(tpl)
    reset()
    setChartType(applied.chartType, applied.subtype)
    setTitle(applied.title)
    setDescription(applied.description)
    if (applied.dataConfig) setDataConfig(applied.dataConfig)
    if (applied.display) setDisplay(applied.display)
    setStep(1)
    setTab('visualizations')
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.12 }} className="space-y-3 max-w-4xl">
      <div className="flex items-center gap-2 px-0.5">
        <h2 className="text-sm font-bold text-soc-text dark:text-soc-darktext">Visualization Guide</h2>
      </div>

      {/* Chart type reference */}
      <div className="border border-soc-border/50 dark:border-soc-darkborder/50 rounded-lg overflow-hidden">
        <div className="px-3.5 py-2.5 bg-[#f8f9fa] dark:bg-[#252832] text-xs font-semibold text-soc-text dark:text-soc-darktext">
          Chart Types Reference
        </div>
        <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
          {categories.map(cat => {
            const meta = getCategoryMeta(cat)
            return (
              <div key={cat} className="flex items-start gap-2.5 px-2.5 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#252832]">
                <div className="w-7 h-7 rounded-md flex items-center justify-center shrink-0" style={{ backgroundColor: meta.color + '20', color: meta.color }}>
                  <ChartTypeIcon name={meta.icon} size={15} />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-soc-text dark:text-soc-darktext">{cat}</div>
                  <div className="text-[9px] text-soc-stext/60 dark:text-soc-darkstext/60">{meta.desc}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Category filter tabs */}
      <div className="flex flex-wrap gap-1.5">
        <button onClick={() => setActiveCat(null)}
          className={`px-2.5 py-1 text-[10px] font-medium rounded-md transition-colors ${!activeCat ? 'bg-[#EF843C] text-white' : 'bg-[#f1f3f4] dark:bg-[#2a3042] text-soc-stext dark:text-soc-darkstext hover:bg-white dark:hover:bg-[#3d4152]'}`}>
          All ({allTemplates.length})
        </button>
        {categories.map(cat => {
          const meta = getCategoryMeta(cat)
          const count = allTemplates.filter(t => t.category === cat).length
          return (
            <button key={cat} onClick={() => setActiveCat(activeCat === cat ? null : cat)}
              className={`px-2.5 py-1 text-[10px] font-medium rounded-md transition-colors ${activeCat === cat ? 'text-white' : 'bg-[#f1f3f4] dark:bg-[#2a3042] text-soc-stext dark:text-soc-darkstext hover:bg-white dark:hover:bg-[#3d4152]'}`}
              style={activeCat === cat ? { backgroundColor: meta.color } : {}}>
              {cat} ({count})
            </button>
          )
        })}
      </div>

      {/* Search */}
      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search visualizations by name, type, or description..."
        className="w-full px-3 py-2 text-xs bg-[#f3f4f6] dark:bg-[#2d3140] rounded-lg outline-none text-soc-text dark:text-soc-darktext border border-transparent focus:border-[#EF843C]/30 transition-colors" />

      {/* Results count */}
      <div className="text-[10px] font-semibold text-soc-stext/50 dark:text-soc-darkstext/50 uppercase tracking-wider">
        {filtered.length} Visualization{filtered.length !== 1 ? 's' : ''} Available
      </div>

      {/* Template cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
        {filtered.map(t => {
          const meta = getCategoryMeta(t.category)
          return (
            <div key={t.id} className="bg-white dark:bg-[#1a1d27] border border-soc-border/50 dark:border-soc-darkborder/50 rounded-lg overflow-hidden hover:shadow-md hover:scale-[1.01] transition-all duration-200">
              <div className="h-1" style={{ backgroundColor: meta?.color || '#6b7280' }} />
              <div className="p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="w-5 h-5 rounded flex items-center justify-center shrink-0" style={{ color: meta?.color || '#6b7280' }}>
                    <ChartTypeIcon name={meta?.icon || 'bar-chart'} size={13} />
                  </div>
                  <span className="text-xs font-semibold text-soc-text dark:text-soc-darktext">{t.name}</span>
                  <span className="ml-auto text-[8px] font-medium px-1.5 py-0.5 rounded bg-[#f3f4f6] dark:bg-[#2d3140] text-soc-stext/60 dark:text-soc-darkstext/60 capitalize">{t.chartType}</span>
                </div>
                <div className="text-[10px] text-soc-stext/60 dark:text-soc-darkstext/60 mb-2.5">{t.desc}</div>
                <button onClick={() => useTemplate(t)}
                  className="w-full mt-1 px-2 py-1 text-[9px] font-medium rounded-md bg-[#EF843C] text-white hover:bg-[#e0752a] transition-all text-center">
                  + Use Template
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
