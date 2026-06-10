import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { dashboardApi } from '../services/dashboardApi'
import DashboardCanvas from '../components/dashboard-canvas/DashboardCanvas'
import DashboardCreationWizard from '../components/dashboard-canvas/DashboardCreationWizard'
import { Icon } from '../utils/icons'
import toast from 'react-hot-toast'

function EditModal({ dash, onClose, onSaved }) {
  const [title, setTitle] = useState(dash?.title || '')
  const [desc, setDesc] = useState(dash?.description || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!title.trim()) return
    setSaving(true)
    try {
      await dashboardApi.update(dash.id, { title: title.trim(), description: desc.trim() })
      toast.success('Dashboard updated')
      onSaved()
      onClose()
    } catch (e) {
      toast.error('Update failed: ' + e.message)
    }
    setSaving(false)
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] gcard z-50 shadow-2xl p-4 space-y-3" onClick={e => e.stopPropagation()}>
        <div className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Edit Dashboard</div>
        <div>
          <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Title</div>
          <input value={title} onChange={e => setTitle(e.target.value)}
            className="ginput w-full px-3 py-1.5 text-xs" autoFocus />
        </div>
        <div>
          <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Description</div>
          <textarea value={desc} onChange={e => setDesc(e.target.value)}
            className="ginput w-full px-3 py-1.5 text-[10px] resize-none" rows={2} />
        </div>
        <div className="flex items-center justify-end gap-2 pt-1">
          <button onClick={onClose} className="gbtn-ghost text-[10px] px-3 py-1">Cancel</button>
          <button onClick={handleSave} disabled={!title.trim() || saving}
            className="gbtn-primary text-[10px] px-3 py-1">Save</button>
        </div>
      </div>
    </>
  )
}

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={onCancel} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] gcard z-50 shadow-2xl p-4 space-y-3" onClick={e => e.stopPropagation()}>
        <div className="text-[11px] text-[#1a1c23] dark:text-[#e4e6eb]">{message}</div>
        <div className="flex items-center justify-end gap-2">
          <button onClick={onCancel} className="gbtn-ghost text-[10px] px-3 py-1">Cancel</button>
          <button onClick={onConfirm} className="gbtn-primary text-[10px] px-3 py-1 bg-[#dc2626] hover:bg-[#b91c1c]">Delete</button>
        </div>
      </div>
    </>
  )
}

function DashboardCard({ dash, selected, onToggleSelect, onOpen, onEdit, onClone, onDelete }) {
  const widgetCount = dash.widgets?.length || 0
  const hasDesc = dash.description && dash.description.length > 0
  return (
    <motion.div layout className="gcard p-4 hover:shadow-md transition-all">
      <div className="flex items-start gap-3">
        <div className="pt-0.5" onClick={e => e.stopPropagation()}>
          <div onClick={() => onToggleSelect(dash.id)}
            className={`w-4 h-4 rounded border-2 cursor-pointer flex items-center justify-center transition-colors ${
              selected ? 'bg-[#EF843C] border-[#EF843C]' : 'border-[#d1d5db] dark:border-[#4a4d5e]'
            }`}>
            {selected && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
          </div>
        </div>
        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onOpen(dash.id)}>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-[#f3f4f6] dark:bg-[#2d3140] flex items-center justify-center shrink-0">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#EF843C]">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
              </svg>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] truncate">{dash.title}</div>
              <div className="text-[9px] text-[#9ca3af]">
                {widgetCount > 0 ? `${widgetCount} widget${widgetCount !== 1 ? 's' : ''}` : 'Empty'}
                {dash.updated_at && <span> · {new Date(dash.updated_at).toLocaleDateString()}</span>}
              </div>
            </div>
          </div>
          {hasDesc && <div className="text-[9px] text-[#6b7280] dark:text-[#8b8fa3] mt-0.5 line-clamp-2">{dash.description}</div>}
        </div>
      </div>
      <div className="flex items-center gap-1 mt-2 ml-7" onClick={e => e.stopPropagation()}>
        <button onClick={() => onOpen(dash.id)} className="gbtn-ghost text-[9px] px-2 py-0.5">Open</button>
        <button onClick={() => onEdit(dash)} className="gbtn-ghost text-[9px] px-2 py-0.5">Edit</button>
        <button onClick={() => onClone(dash.id)} className="gbtn-ghost text-[9px] px-2 py-0.5">Clone</button>
        <button onClick={() => onDelete(dash.id)} className="gbtn-ghost text-[9px] px-2 py-0.5 text-[#dc2626]">Delete</button>
      </div>
    </motion.div>
  )
}

export default function DashboardsTab() {
  const [mode, setMode] = useState('list')
  const [dashboards, setDashboards] = useState([])
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentId, setCurrentId] = useState(null)
  const [search, setSearch] = useState('')
  const [showWizard, setShowWizard] = useState(false)
  const [selected, setSelected] = useState(new Set())
  const [editingDash, setEditingDash] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false)
  const fileInputRef = useRef(null)

  const loadDashboards = useCallback(async () => {
    setLoading(true)
    try {
      const list = await dashboardApi.list()
      setDashboards(Array.isArray(list) ? list : (list?.data || []))
    } catch { setDashboards([]) }
    setLoading(false)
  }, [])

  const loadTemplates = useCallback(async () => {
    try {
      const list = await dashboardApi.getTemplates()
      setTemplates(Array.isArray(list) ? list : (list?.data || []))
    } catch { setTemplates([]) }
  }, [])

  useEffect(() => {
    loadDashboards()
    loadTemplates()
  }, [loadDashboards, loadTemplates])

  const handleOpen = (id) => {
    setCurrentId(id)
    setMode('view')
  }

  const handleWizardCreated = (dashId) => {
    setCurrentId(dashId)
    setMode('view')
    loadDashboards()
  }

  const handleDelete = async (id) => {
    setConfirmDelete(id)
  }

  const confirmSingleDelete = async () => {
    if (!confirmDelete) return
    try {
      await dashboardApi.delete(confirmDelete)
      toast.success('Dashboard deleted')
      setSelected(prev => { const n = new Set(prev); n.delete(confirmDelete); return n })
      loadDashboards()
    } catch { toast.error('Delete failed') }
    setConfirmDelete(null)
  }

  const handleBulkDelete = () => {
    if (selected.size === 0) return
    setConfirmBulkDelete(true)
  }

  const confirmBulkDeleteAction = async () => {
    try {
      const ids = [...selected]
      await Promise.all(ids.map(id => dashboardApi.delete(id)))
      toast.success(`${ids.length} dashboard${ids.length > 1 ? 's' : ''} deleted`)
      setSelected(new Set())
      loadDashboards()
    } catch { toast.error('Bulk delete failed') }
    setConfirmBulkDelete(false)
  }

  const handleClone = async (id) => {
    try {
      await dashboardApi.clone(id)
      toast.success('Dashboard cloned')
      loadDashboards()
    } catch { toast.error('Clone failed') }
  }

  const handleImport = () => fileInputRef.current?.click()

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (!data.dashboard || !data.dashboard.title) {
        toast.error('Invalid dashboard file')
        return
      }
      await dashboardApi.import(data)
      toast.success('Dashboard imported')
      loadDashboards()
    } catch {
      toast.error('Import failed')
    }
    e.target.value = ''
  }

  const handleApplyTemplate = async (templateId) => {
    try {
      const dash = await dashboardApi.applyTemplate(templateId)
      toast.success('Dashboard created from template')
      setCurrentId(dash.id)
      setMode('view')
      loadDashboards()
    } catch { toast.error('Failed to apply template') }
  }

  const DEMO_TEMPLATES = [
    { title: 'SOC Operations Dashboard', desc: 'Complete security operations with metrics, threat timeline, severity distribution, agent monitoring, and alert management — 12 widgets across 3 rows.', key: 'soc_full_soc' },
    { title: 'Network Security Monitor', desc: 'Protocol traffic analysis, top talkers, network timeline, and alert tracking — 5 widgets for network operations.', key: 'advanced_network' },
    { title: 'Executive Summary', desc: 'High-level KPIs, severity trends, and compliance overview — 8 widgets for management reporting.', key: 'soc_executive' },
  ]

  const MOCK_MAP = { line: 'timeline', pie: 'categories', bar: 'agents', table: 'categories', metric: 'categories', heatmap: 'categories' }
  const TEMPLATE_WIDGETS = {
    soc_full_soc: [
      { vizType: 'metric', title: 'Total Alerts', x: 0, y: 0, w: 2, h: 2 },
      { vizType: 'metric', title: 'Critical', x: 2, y: 0, w: 2, h: 2 },
      { vizType: 'metric', title: 'Compliance', x: 4, y: 0, w: 2, h: 2 },
      { vizType: 'metric', title: 'Active Agents', x: 6, y: 0, w: 2, h: 2 },
      { vizType: 'metric', title: 'Threats', x: 8, y: 0, w: 2, h: 2 },
      { vizType: 'line', title: 'Alert Timeline', x: 0, y: 2, w: 6, h: 3 },
      { vizType: 'pie', title: 'Severity', x: 6, y: 2, w: 3, h: 3 },
      { vizType: 'bar', title: 'Top Agents', x: 9, y: 2, w: 3, h: 3 },
      { vizType: 'bar', title: 'Top Rules', x: 0, y: 5, w: 4, h: 3 },
      { vizType: 'pie', title: 'Protocol Traffic', x: 4, y: 5, w: 4, h: 3 },
      { vizType: 'table', title: 'Recent Alerts', x: 8, y: 5, w: 4, h: 3 },
    ],
    advanced_network: [
      { vizType: 'pie', title: 'Traffic by Protocol', x: 0, y: 0, w: 4, h: 2 },
      { vizType: 'bar', title: 'Top Talkers', x: 4, y: 0, w: 4, h: 2 },
      { vizType: 'metric', title: 'Total Traffic', x: 8, y: 0, w: 4, h: 2 },
      { vizType: 'line', title: 'Network Timeline', x: 0, y: 2, w: 6, h: 3 },
      { vizType: 'table', title: 'Network Alerts', x: 6, y: 2, w: 6, h: 3 },
    ],
    soc_executive: [
      { vizType: 'metric', title: 'Total Events', x: 0, y: 0, w: 3, h: 2 },
      { vizType: 'metric', title: 'Critical', x: 3, y: 0, w: 3, h: 2 },
      { vizType: 'metric', title: 'Compliance Score', x: 6, y: 0, w: 3, h: 2 },
      { vizType: 'metric', title: 'Active Agents', x: 9, y: 0, w: 3, h: 2 },
      { vizType: 'bar', title: 'Top Rules', x: 0, y: 2, w: 6, h: 3 },
      { vizType: 'pie', title: 'Severity Distribution', x: 6, y: 2, w: 3, h: 3 },
      { vizType: 'line', title: 'Alert Timeline', x: 9, y: 2, w: 3, h: 3 },
      { vizType: 'table', title: 'Recent Alerts', x: 0, y: 5, w: 12, h: 3 },
    ],
  }

  const createDemoDashboards = async () => {
    const creating = toast.loading('Creating 3 demo dashboards...')
    let count = 0
    for (const tpl of DEMO_TEMPLATES) {
      try {
        const dash = await dashboardApi.create({ title: tpl.title, description: tpl.desc })
        const widgets = TEMPLATE_WIDGETS[tpl.key]
        if (widgets) {
          const layoutWidgets = widgets.map((w, i) => ({
            visualization_id: null,
            position_x: w.x || 0,
            position_y: w.y || i,
            width: w.w || 4,
            height: w.h || 3,
            override_config: { title: w.title, config: { type: w.vizType || 'bar' }, mockType: MOCK_MAP[w.vizType] || 'categories' }
          }))
          await dashboardApi.updateLayout(dash.id, layoutWidgets)
        }
        count++
        toast.loading(`Creating... (${count}/${DEMO_TEMPLATES.length})`, { id: creating })
      } catch (e) {
        toast.error(`Failed: ${tpl.title}`)
      }
    }
    toast.success(`${count} demo dashboards created!`, { id: creating })
    loadDashboards()
  }

  const toggleSelect = (id) => {
    setSelected(prev => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id); else n.add(id)
      return n
    })
  }

  const selectAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(filtered.map(d => d.id)))
    }
  }

  const filtered = dashboards.filter(d => {
    if (!search) return true
    const q = search.toLowerCase()
    return (d.title?.toLowerCase().includes(q) ||
            d.description?.toLowerCase().includes(q) ||
            (d.widgets?.length + '').includes(q))
  })

  if (mode === 'view' && currentId) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between px-4 py-2">
          <button onClick={() => { setMode('list'); loadDashboards() }} className="gbtn-ghost text-xs flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            Back to Dashboards
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <DashboardCanvas dashboardId={currentId} />
        </div>
      </div>
    )
  }

  if (mode === 'new-from-template') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Dashboard Templates</h2>
          <button onClick={() => setMode('list')} className="gbtn-ghost text-xs">{'\u2190'} Back</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {templates.map((tpl, i) => (
            <motion.div key={tpl.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="gcard p-4 hover:shadow-md transition-all">
              <div className="text-2xl mb-2">
                <Icon name={tpl.category === 'soc' ? 'soc' : tpl.category === 'compliance' ? 'compliance' : tpl.category === 'network' ? 'globe' : 'agent'} size={24} className="text-[#EF843C]" />
              </div>
              <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{tpl.name}</h3>
              <p className="text-[9px] text-[#9ca3af] mt-1 mb-3">{tpl.description}</p>
              <div className="flex items-center gap-1">
                <span className="text-[9px] text-[#6b7280] bg-[#f3f4f6] dark:bg-[#2d3140] px-1.5 py-0.5 rounded capitalize">{tpl.category}</span>
                <button onClick={() => handleApplyTemplate(tpl.id)}
                  className="gbtn-primary text-[9px] px-2 py-0.5 ml-auto">Use Template</button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      {/* Header bar */}
      <div className="gcard px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Dashboards</h2>
          <span className="text-[10px] text-[#9ca3af] dark:text-[#6b7280]">{dashboards.length} dashboards</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setMode('new-from-template')} className="gbtn-ghost text-xs">Templates</button>
          <button onClick={handleImport} className="gbtn-ghost text-xs">Import</button>
          <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />
          <button onClick={createDemoDashboards} className="gbtn-ghost text-xs text-[#EF843C]">Demo</button>
          <button onClick={() => setShowWizard(true)} className="gbtn-primary text-xs px-3 py-1.5 flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Dashboard
          </button>
        </div>
      </div>

      {showWizard && <DashboardCreationWizard onClose={() => setShowWizard(false)} onCreated={handleWizardCreated} />}
      {editingDash && <EditModal dash={editingDash} onClose={() => setEditingDash(null)} onSaved={loadDashboards} />}
      {confirmDelete && <ConfirmDialog message="Delete this dashboard?" onConfirm={confirmSingleDelete} onCancel={() => setConfirmDelete(null)} />}
      {confirmBulkDelete && <ConfirmDialog message={`Delete ${selected.size} selected dashboard${selected.size > 1 ? 's' : ''}?`} onConfirm={confirmBulkDeleteAction} onCancel={() => setConfirmBulkDelete(false)} />}

      {/* Search + selection toolbar */}
      <div className="gcard px-3 py-2 flex items-center gap-2">
        <div className="relative flex-1">
          <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[#9ca3af]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by title, description..."
            className="ginput w-full pl-7 pr-3 py-1.5 text-xs" />
        </div>
        {filtered.length > 0 && (
          <button onClick={selectAll} className="gbtn-ghost text-[9px] px-2 py-1 whitespace-nowrap">
            {selected.size === filtered.length ? 'Deselect All' : 'Select All'}
          </button>
        )}
        {selected.size > 0 && (
          <button onClick={handleBulkDelete} className="gbtn-ghost text-[9px] px-2 py-1 text-[#dc2626] whitespace-nowrap">
            Delete ({selected.size})
          </button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1,2,3].map(i => (
            <div key={i} className="gcard p-4"><div className="h-4 w-32 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" /></div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="gcard p-8 text-center">
          <Icon name="empty" size={36} className="text-[#9ca3af] mb-3" />
          <div className="text-sm text-[#9ca3af] mb-1">{search ? 'No dashboards match your search' : 'No dashboards yet'}</div>
          <div className="text-[10px] text-[#6b7280] mb-4">{search ? 'Try a different search term' : 'Create a dashboard or use a template'}</div>
          {!search && <><button onClick={() => setShowWizard(true)} className="gbtn-primary text-xs px-4 py-1.5 mr-2">Create Dashboard</button>
          <button onClick={() => setMode('new-from-template')} className="gbtn-ghost text-xs px-4 py-1.5">Use Template</button></>}
        </div>
      ) : (
        <>
          {search && filtered.length < dashboards.length && (
            <div className="text-[9px] text-[#9ca3af] px-1">{filtered.length} of {dashboards.length} dashboards match</div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map((dash, i) => (
              <DashboardCard key={dash.id} dash={dash} selected={selected.has(dash.id)}
                onToggleSelect={toggleSelect} onOpen={handleOpen} onEdit={setEditingDash}
                onClone={handleClone} onDelete={handleDelete} />
            ))}
          </div>
        </>
      )}
    </motion.div>
  )
}
