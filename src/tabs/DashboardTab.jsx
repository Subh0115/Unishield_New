import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import SocDashboard from '../components/SocDashboard'
import DemoDashboard from '../components/DemoDashboard'
import { dashboardApi } from '../services/dashboardApi'
import { useApp } from '../context/AppContext'
import { Icon } from '../utils/icons'
import useVisualizationStore from '../store/visualizationStore'
import { visualizationApi } from '../services/visualizationApi'

const EXAMPLE_VIZ = [
  { label: 'Alert Level Distribution', type: 'pie', desc: 'Pie chart grouped by rule.level', color: '#06b6d4', metrics: [{ aggregation: 'count', field: '', label: '' }], buckets: { enabled: true, type: 'terms', field: 'rule.level', size: 10, interval: 'auto' } },
  { label: 'MITRE Tactics', type: 'bar', desc: 'Horizontal bar by rule.mitre.tactic, size 10', color: '#8b5cf6', metrics: [{ aggregation: 'count', field: '', label: '' }], buckets: { enabled: true, type: 'terms', field: 'rule.mitre.tactic', size: 10, interval: 'auto' } },
  { label: 'Alert Timeline', type: 'line', desc: 'Line/area chart with date histogram', color: '#10b981', metrics: [{ aggregation: 'count', field: '', label: '' }], buckets: { enabled: true, type: 'date_histogram', field: '@timestamp', size: 10, interval: 'auto' } },
  { label: 'Top Alert Rules', type: 'table', desc: 'Data table by rule.name, size 10', color: '#EF843C', metrics: [{ aggregation: 'count', field: '', label: '' }], buckets: { enabled: true, type: 'terms', field: 'rule.name', size: 10, interval: 'auto' } },
]

export default function DashboardTab() {
  const { setTab } = useApp()
  const { reset, setChartType, setTitle, setDescription, setDataConfig, setDisplay, setStep } = useVisualizationStore()
  const [mode, setMode] = useState('hub')
  const [dashboards, setDashboards] = useState([])
  const [loading, setLoading] = useState(true)
  const [vizzes, setVizzes] = useState([])

  useEffect(() => {
    dashboardApi.list()
      .then(list => setDashboards(Array.isArray(list) ? list : (list?.data || [])))
      .catch(() => setDashboards([]))
      .finally(() => setLoading(false))
    visualizationApi.list()
      .then(list => setVizzes(Array.isArray(list) ? list : (list?.data || [])))
      .catch(() => setVizzes([]))
  }, [])

  const openVizBuilder = (example) => {
    const typeMap = { pie: 'pie', bar: 'bar', line: 'line', table: 'table' }
    const mockMap = { pie: 'categories', bar: 'agents', line: 'timeline', table: 'categories' }
    const subtypeMap = { pie: 'donut', bar: 'horizontal', line: 'area', table: 'data-grid' }
    reset()
    setChartType(typeMap[example.type], subtypeMap[example.type])
    setTitle(example.label)
    setDescription(example.desc)
    setDataConfig({
      mockType: mockMap[example.type],
      metrics: example.metrics,
      buckets: example.buckets,
    })
    setDisplay({ showLegend: true, legendPosition: 'bottom', showTitle: true, showToolbar: true })
    setStep(1)
    setTab('visualizations')
  }

  if (mode === 'demo') {
    return (
      <div>
        <div className="flex items-center justify-between px-2 pt-2">
          <button onClick={() => setMode('hub')} className="gbtn-ghost text-[10px] flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            Back to Dashboard Hub
          </button>
          <button onClick={() => setTab('dashboards')} className="gbtn-primary text-[10px] px-2 py-1">
            Open Dashboard Canvas
          </button>
        </div>
        <div className="p-3">
          <DemoDashboard />
        </div>
      </div>
    )
  }

  if (mode === 'classic') {
    return (
      <div>
        <div className="flex items-center justify-between px-2 pt-2">
          <button onClick={() => setMode('hub')} className="gbtn-ghost text-[10px] flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            Back to Dashboard Hub
          </button>
          <button onClick={() => setTab('dashboards')} className="gbtn-primary text-[10px] px-2 py-1">
            Open Dashboard Canvas
          </button>
        </div>
        <SocDashboard />
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      {/* Header */}
      <div className="gcard px-5 py-4 bg-gradient-to-r from-[#EF843C]/10 to-transparent">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-[#1a1c23] dark:text-[#e4e6eb]">Dashboard Hub</h1>
            <p className="text-[10px] text-[#9ca3af] mt-0.5">Monitor security events, analyze threats, and track compliance</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setMode('demo')} className="gbtn-ghost text-[10px] flex items-center gap-1">
              <Icon name="rocket" size={12} />
              Demo
            </button>
            <button onClick={() => setMode('classic')} className="gbtn-ghost text-[10px]">
              Classic
            </button>
            <button onClick={() => setTab('dashboards')} className="gbtn-primary text-[10px] px-3 py-1.5 flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              Open Canvas
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { label: 'Total Dashboards', value: dashboards.length, icon: 'dashboard', color: '#EF843C' },
          { label: 'Saved Visualizations', value: vizzes.length, icon: 'chart', color: '#8b5cf6' },
          { label: 'Ready Templates', value: 5, icon: 'template', color: '#06b6d4' },
          { label: 'Live Agents', value: '42', icon: 'agent', color: '#22c55e' }
        ].map((item, i) => (
          <div key={i} className="gcard p-3">
            <div className="flex items-center justify-between mb-1">
              <Icon name={item.icon} size={20} className="text-[#9ca3af]" />
              <span className="text-lg font-bold" style={{ color: item.color }}>
                {item.value}
              </span>
            </div>
            <div className="text-[9px] text-[#9ca3af]">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Workflow Guide */}
      <div className="gcard p-4 border-l-4 border-l-[#EF843C]">
        <h2 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] mb-2">How to Create a Dashboard</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#252832]">
            <div className="w-6 h-6 rounded-full bg-[#EF843C] text-white text-[10px] font-bold flex items-center justify-center shrink-0">1</div>
            <div>
              <div className="text-[11px] font-semibold text-soc-text dark:text-soc-darktext">Create Visualizations</div>
              <div className="text-[9px] text-soc-stext/60 dark:text-soc-darkstext/60 mt-0.5">Build charts, tables, and metrics using the visualization builder. Save them to your library.</div>
              <button onClick={() => setTab('visualizations')} className="mt-1.5 text-[9px] font-medium text-[#EF843C] hover:underline">Open Viz Builder →</button>
            </div>
          </div>
          <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#252832]">
            <div className="w-6 h-6 rounded-full bg-[#06b6d4] text-white text-[10px] font-bold flex items-center justify-center shrink-0">2</div>
            <div>
              <div className="text-[11px] font-semibold text-soc-text dark:text-soc-darktext">Assemble Dashboard</div>
              <div className="text-[9px] text-soc-stext/60 dark:text-soc-darkstext/60 mt-0.5">Combine your saved visualizations into a dashboard. Arrange with drag & drop.</div>
              <button onClick={() => setTab('dashboards')} className="mt-1.5 text-[9px] font-medium text-[#06b6d4] hover:underline">Go to Dashboards →</button>
            </div>
          </div>
        </div>
      </div>

      {/* Example Quick-Start Visualizations */}
      <div className="gcard p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Quick-Start Visualizations</h2>
            <p className="text-[9px] text-[#9ca3af] mt-0.5">Pre-configured templates — click to open the builder with settings pre-filled</p>
          </div>
          <button onClick={() => setTab('vizguide')} className="text-[9px] text-[#EF843C] hover:underline">View All Templates</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {EXAMPLE_VIZ.map((item, i) => (
            <button key={i} onClick={() => openVizBuilder(item)}
              className="p-3 rounded-lg border border-[#e8eaed] dark:border-[#2a3042] hover:bg-[#f9fafb] dark:hover:bg-[#2d3140]/50 transition-all text-left group">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-5 h-5 rounded flex items-center justify-center" style={{ backgroundColor: item.color + '20', color: item.color }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    {item.type === 'pie' && <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10V2z"/>}
                    {item.type === 'bar' && <path d="M4 9h4v11H4zm12 4h4v7h-4zm-6-9h4v16h-4z"/>}
                    {item.type === 'line' && <path d="M3 21V3m0 12 5-8 4 6 5-9 4 7"/>}
                    {item.type === 'table' && <path d="M3 3h18v18H3V3zm2 4h14V5H5v2zm0 4h14V9H5v2zm0 4h14v-2H5v2zm0 4h14v-2H5v2z"/>}
                  </svg>
                </div>
                <span className="text-[10px] font-semibold text-soc-text dark:text-soc-darktext group-hover:text-[#EF843C] transition-colors">{item.label}</span>
              </div>
              <div className="text-[8px] text-soc-stext/60 dark:text-soc-darkstext/60">{item.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Dashboard Cards */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Your Dashboards</h2>
          <button onClick={() => setTab('dashboards')} className="text-[9px] text-[#EF843C] hover:underline">View All</button>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1,2,3].map(i => <div key={i} className="gcard p-4"><div className="h-4 w-32 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" /></div>)}
          </div>
        ) : dashboards.length === 0 ? (
          <div className="gcard p-6 text-center">
            <Icon name="empty" size={32} className="text-[#9ca3af] mb-2" />
            <div className="text-xs text-[#9ca3af] mb-3">No dashboards yet. Create one or use a template.</div>
            <div className="flex items-center justify-center gap-2">
              <button onClick={() => setTab('dashboards')} className="gbtn-primary text-[10px] px-3 py-1.5">Create Dashboard</button>
              <button onClick={() => setTab('dashboards')} className="gbtn-ghost text-[10px] px-3 py-1.5">Browse Templates</button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {dashboards.slice(0, 6).map((dash, i) => (
              <motion.div key={dash.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="gcard p-4 hover:shadow-md transition-all cursor-pointer"
                onClick={() => setTab('dashboards')}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-[#f3f4f6] dark:bg-[#2d3140] flex items-center justify-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#EF843C]">
                      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{dash.title}</div>
                    <div className="text-[9px] text-[#9ca3af]">{dash.description || 'Custom dashboard'}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="gcard p-4">
        <h2 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { label: 'New Dashboard', icon: 'plus', action: () => setTab('dashboards'), desc: 'Create from scratch' },
            { label: 'Use Template', icon: 'template', action: () => setTab('dashboards'), desc: '5 pre-built options' },
            { label: 'Viz Guide', icon: 'book', action: () => setTab('vizguide'), desc: '36 template charts' },
            { label: 'Demo Dashboard', icon: 'rocket', action: () => setMode('demo'), desc: 'Full SOC demo view' },
          ].map((item, i) => (
            <button key={i} onClick={item.action}
              className="p-3 rounded-lg border border-[#e8eaed] dark:border-[#2a3042] hover:bg-[#f9fafb] dark:hover:bg-[#2d3140]/50 transition-all text-left group">
              <Icon name={item.icon} size={20} className="text-[#9ca3af] mb-1" />
              <div className="text-[11px] font-semibold text-[#1a1c23] dark:text-[#e4e6eb] group-hover:text-[#EF843C] transition-colors">{item.label}</div>
              <div className="text-[8px] text-[#9ca3af] mt-0.5">{item.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-[9px] text-[#9ca3af] py-2">
        <span>UniShield360 Dashboard v2.0 · Visualization Builder · Dashboard Canvas</span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
          System Online
        </span>
      </div>
    </motion.div>
  )
}
