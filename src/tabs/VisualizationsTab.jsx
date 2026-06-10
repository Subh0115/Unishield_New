import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import useVisualizationStore from '../store/visualizationStore'
import VizBuilderWizard from '../components/visualization-builder/VizBuilderWizard'
import { visualizationApi } from '../services/visualizationApi'

import { Icon } from '../utils/icons'
import ChartPreview from '../components/visualization-builder/ChartPreview'
import toast from 'react-hot-toast'

export default function VisualizationsTab() {
  const { reset, loadVisualization, chartType, title, chartSubtype, dataConfig, setStep, setChartType } = useVisualizationStore()
  const [mode, setMode] = useState('list')
  const [vizzes, setVizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(new Set())
  const [viewViz, setViewViz] = useState(null)

  const hasPendingTemplate = chartType && !mode.startsWith('create')

  const loadVizzes = async () => {
    setLoading(true)
    try {
      const list = await visualizationApi.list()
      const arr = Array.isArray(list) ? list : (list?.data || [])
      setVizzes(arr)
      setUseLocal(false)
    } catch {
      setVizzes([])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadVizzes()
  }, [])

  const handleCreate = () => {
    reset()
    setMode('create')
  }

  const handleCreateFromTemplate = () => {
    setStep(1)
    setMode('create')
  }

  const handleEdit = async (id) => {
    await loadVisualization(id)
    setMode('edit')
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this visualization?')) return
    try {
      await visualizationApi.delete(id)
      toast.success('Visualization deleted')
      loadVizzes()
    } catch (e) {
      toast.error('Delete failed: ' + (e.message || 'Unknown error'))
    }
  }

  const handleOpen = async (viz) => {
    await loadVisualization(viz.id)
    setViewViz(viz)
  }

  const handleClone = async (id) => {
    try {
      await visualizationApi.clone(id)
      toast.success('Visualization cloned')
      loadVizzes()
    } catch (e) {
      toast.error('Clone failed: ' + (e.message || 'Unknown error'))
    }
  }

  const bulkDelete = async () => {
    if (selected.size === 0) return
    if (!confirm(`Delete ${selected.size} visualization${selected.size > 1 ? 's' : ''}?`)) return
    const ids = [...selected]
    try {
      await Promise.all(ids.map(id => visualizationApi.delete(id)))
      toast.success(`${ids.length} deleted`)
      setSelected(new Set())
      loadVizzes()
    } catch {
      toast.error('Bulk delete failed')
    }
  }

  const toggleSelect = (id) => {
    setSelected(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n })
  }

  const selectAll = () => {
    if (selected.size === filtered.length) setSelected(new Set())
    else setSelected(new Set(filtered.map(v => v.id)))
  }

  const filtered = vizzes.filter(v => {
    if (!search) return true
    const q = search.toLowerCase()
    return v.title?.toLowerCase().includes(q) || v.type?.toLowerCase().includes(q)
  })

  // Builder mode
  if (mode === 'create' || mode === 'edit') {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between px-4 py-2">
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">
            {mode === 'create' ? 'New Visualization' : 'Edit Visualization'}
          </h2>
          <button onClick={() => { reset(); setMode('list'); loadVizzes() }} className="gbtn-ghost text-xs">
            ← Back to List
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <VizBuilderWizard onSaved={() => { setMode('list'); loadVizzes() }} />
        </div>
      </div>
    )
  }

  // List mode
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="gcard px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Visualization Center</h2>
          <span className="text-[10px] text-[#9ca3af] dark:text-[#6b7280]">{vizzes.length} saved visualizations</span>
        </div>
        <button onClick={handleCreate} className="gbtn-primary text-xs px-3 py-1.5 flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Visualization
        </button>
      </div>

      {/* Pending template banner */}
      {hasPendingTemplate && (
        <div className="gcard p-3 border-l-2 border-l-[#EF843C] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#EF843C] shrink-0">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            <div>
              <div className="text-[11px] font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Template ready: {title || chartType} chart</div>
              <div className="text-[9px] text-[#9ca3af]">Pre-filled from template — click to open the builder</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={handleCreateFromTemplate} className="gbtn-primary text-[10px] px-3 py-1">Open Builder</button>
            <button onClick={reset} className="gbtn-ghost text-[10px] px-2 py-1">Dismiss</button>
          </div>
        </div>
      )}

      <div className="gcard px-3 py-2 flex items-center gap-2">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search visualizations..."
          className="ginput flex-1 px-3 py-1.5 text-xs" />
        {filtered.length > 0 && (
          <button onClick={selectAll} className="gbtn-ghost text-[9px] px-2 py-1 whitespace-nowrap">
            {selected.size === filtered.length ? 'Deselect' : 'Select All'}
          </button>
        )}
        {selected.size > 0 && (
          <button onClick={bulkDelete} className="gbtn-ghost text-[9px] px-2 py-1 text-[#dc2626] whitespace-nowrap">
            Delete ({selected.size})
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="gcard p-4">
              <div className="h-4 w-24 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse mb-2" />
              <div className="h-3 w-16 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse mb-3" />
              <div className="h-20 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="gcard p-8 text-center">
          <Icon name="chart" size={36} className="text-[#9ca3af] mb-3" />
          <div className="text-sm text-[#9ca3af] mb-1">No visualizations yet</div>
          <div className="text-[10px] text-[#6b7280] mb-4">Create your first visualization to get started</div>
          <button onClick={handleCreate} className="gbtn-primary text-xs px-4 py-1.5">Create Visualization</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((viz, i) => (
            <motion.div key={viz.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="gcard p-4 hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div onClick={e => e.stopPropagation()}>
                    <div onClick={() => toggleSelect(viz.id)}
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center cursor-pointer transition-colors ${selected.has(viz.id) ? 'bg-[#EF843C] border-[#EF843C]' : 'border-[#d1d5db] dark:border-[#4a4d5e]'}`}>
                      {selected.has(viz.id) && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
                    </div>
                  </div>
                  <Icon name={viz.type} size={20} className="text-[#EF843C]" />
                  <div>
                    <div className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{viz.title}</div>
                    <div className="text-[9px] text-[#9ca3af] capitalize">{viz.type} chart · v{viz.version || 1}</div>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {(viz.tags || []).slice(0, 3).map((tag, j) => (
                  <span key={j} className="px-1.5 py-0.5 rounded bg-[#f3f4f6] dark:bg-[#2d3140] text-[8px] text-[#9ca3af]">{tag}</span>
                ))}
                {(viz.tags || []).length > 3 && <span className="text-[8px] text-[#9ca3af]">+{viz.tags.length - 3}</span>}
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => handleOpen(viz)} className="gbtn-ghost text-[9px] px-2 py-0.5">Open</button>
                <button onClick={() => handleEdit(viz.id)} className="gbtn-ghost text-[9px] px-2 py-0.5">Edit</button>
                <button onClick={() => handleClone(viz.id)} className="gbtn-ghost text-[9px] px-2 py-0.5">Clone</button>
                <button onClick={() => handleDelete(viz.id)} className="gbtn-ghost text-[9px] px-2 py-0.5 text-[#dc2626]">Delete</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      {/* View Modal */}
      {viewViz && (
        <div className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-8" onClick={() => setViewViz(null)}>
          <div className="bg-white dark:bg-[#151a28] rounded-xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#e8eaed] dark:border-[#2a3042]">
              <div>
                <h3 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{viewViz.title}</h3>
                <span className="text-[10px] text-[#9ca3af] capitalize">{viewViz.type} chart · v{viewViz.version || 1}</span>
              </div>
              <button onClick={() => setViewViz(null)} className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#9ca3af] hover:text-[#EF843C]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="flex-1 p-4 min-h-[300px]">
              {viewViz.config ? (
                <div style={{ width: '100%', height: '400px' }}>
                  <ChartPreview />
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-[#9ca3af] text-sm">
                  No preview data available
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-[#e8eaed] dark:border-[#2a3042]">
              <button onClick={() => { handleEdit(viewViz.id); setViewViz(null) }} className="gbtn-primary text-xs px-3 py-1.5">Edit in Builder</button>
              <button onClick={() => setViewViz(null)} className="gbtn-ghost text-xs px-3 py-1.5">Close</button>
            </div>
          </div>
        </div>
      )}

    </motion.div>
  )
}
