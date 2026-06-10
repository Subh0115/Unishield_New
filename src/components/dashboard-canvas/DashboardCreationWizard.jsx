import React, { useState, useMemo } from 'react'
import { dashboardApi } from '../../services/dashboardApi'
import toast from 'react-hot-toast'

const TIERS = [
  { id: 'basic', label: 'Basic', desc: '3-4 widgets, single row, key metrics', icon: 'simple' },
  { id: 'advanced', label: 'Advanced', desc: '5-7 widgets, multi-row, detailed analysis', icon: 'layers' },
  { id: 'soc', label: 'SOC', desc: '6-10 widgets, full SOC operations view', icon: 'shield' },
  { id: 'custom', label: 'Custom', desc: 'Start from scratch or pick your own', icon: 'plus' },
]

const CATEGORIES = {
  basic: [
    { id: 'overview', label: 'Alert Overview', desc: 'Total alerts, severity, top agents, timeline' },
    { id: 'health', label: 'System Health', desc: 'Agent status, compliance score, activity heatmap' },
  ],
  advanced: [
    { id: 'threat', label: 'Threat Monitoring', desc: 'Malware trends, top rules, protocol traffic, alerts table' },
    { id: 'endpoint', label: 'Endpoint Security', desc: 'Agent health, OS distribution, top agents, compliance' },
    { id: 'network', label: 'Network Security', desc: 'Protocol distribution, top agents, timeline, alerts' },
    { id: 'compliance', label: 'Compliance', desc: 'Compliance score, severity, timeline, rules, alerts table' },
  ],
  soc: [
    { id: 'full_soc', label: 'Full SOC Overview', desc: 'Complete SOC operations - all metrics, charts, and tables' },
    { id: 'incident_response', label: 'Incident Response', desc: 'Critical alerts, malware timeline, top rules, agent status' },
    { id: 'executive', label: 'Executive Summary', desc: 'High-level KPIs, trends, and compliance for management' },
  ],
  custom: [
    { id: 'blank', label: 'Blank Dashboard', desc: 'Start empty and add widgets manually' },
    { id: 'from_scratch', label: 'Pick Visualizations', desc: 'Select from saved visualizations' },
  ],
}

const TEMPLATE_WIDGETS = {
  basic_overview: [
    { vizType: 'metric', title: 'Total Alerts', x: 0, y: 0, w: 3, h: 2 },
    { vizType: 'metric', title: 'Critical Alerts', x: 3, y: 0, w: 3, h: 2 },
    { vizType: 'pie', title: 'Severity Distribution', x: 6, y: 0, w: 3, h: 2 },
    { vizType: 'bar', title: 'Top Agents', x: 9, y: 0, w: 3, h: 2 },
    { vizType: 'line', title: 'Alert Timeline', x: 0, y: 2, w: 6, h: 3 },
    { vizType: 'table', title: 'Recent Alerts', x: 6, y: 2, w: 6, h: 3 },
  ],
  basic_health: [
    { vizType: 'metric', title: 'Active Agents', x: 0, y: 0, w: 3, h: 2 },
    { vizType: 'metric', title: 'Compliance Score', x: 3, y: 0, w: 3, h: 2 },
    { vizType: 'heatmap', title: 'Activity Heatmap', x: 6, y: 0, w: 6, h: 2 },
    { vizType: 'line', title: 'Alert Timeline', x: 0, y: 2, w: 12, h: 3 },
  ],
  advanced_threat: [
    { vizType: 'metric', title: 'Critical Threats', x: 0, y: 0, w: 3, h: 2 },
    { vizType: 'line', title: 'Malware Trend', x: 3, y: 0, w: 5, h: 2 },
    { vizType: 'pie', title: 'Protocol Traffic', x: 8, y: 0, w: 4, h: 2 },
    { vizType: 'bar', title: 'Top Alert Rules', x: 0, y: 2, w: 6, h: 3 },
    { vizType: 'table', title: 'Alert Details', x: 6, y: 2, w: 6, h: 3 },
  ],
  advanced_endpoint: [
    { vizType: 'metric', title: 'Online Agents', x: 0, y: 0, w: 2, h: 2 },
    { vizType: 'metric', title: 'Offline Agents', x: 2, y: 0, w: 2, h: 2 },
    { vizType: 'metric', title: 'Critical Alerts', x: 4, y: 0, w: 2, h: 2 },
    { vizType: 'metric', title: 'Compliance', x: 6, y: 0, w: 2, h: 2 },
    { vizType: 'pie', title: 'OS Distribution', x: 8, y: 0, w: 4, h: 2 },
    { vizType: 'bar', title: 'Top Agents by Alerts', x: 0, y: 2, w: 4, h: 3 },
    { vizType: 'line', title: 'Malware Detection Trend', x: 4, y: 2, w: 4, h: 3 },
    { vizType: 'table', title: 'Recent Alerts', x: 8, y: 2, w: 4, h: 3 },
  ],
  advanced_network: [
    { vizType: 'pie', title: 'Traffic by Protocol', x: 0, y: 0, w: 4, h: 2 },
    { vizType: 'bar', title: 'Top Talkers', x: 4, y: 0, w: 4, h: 2 },
    { vizType: 'metric', title: 'Total Traffic', x: 8, y: 0, w: 4, h: 2 },
    { vizType: 'line', title: 'Network Timeline', x: 0, y: 2, w: 6, h: 3 },
    { vizType: 'table', title: 'Network Alerts', x: 6, y: 2, w: 6, h: 3 },
  ],
  advanced_compliance: [
    { vizType: 'metric', title: 'Compliance Score', x: 0, y: 0, w: 4, h: 2 },
    { vizType: 'pie', title: 'Severity Distribution', x: 4, y: 0, w: 4, h: 2 },
    { vizType: 'line', title: 'Alert Timeline', x: 8, y: 0, w: 4, h: 2 },
    { vizType: 'bar', title: 'Top Rules', x: 0, y: 2, w: 6, h: 3 },
    { vizType: 'table', title: 'Compliance Alerts', x: 6, y: 2, w: 6, h: 3 },
  ],
  soc_full_soc: [
    { vizType: 'metric', title: 'Total Alerts', x: 0, y: 0, w: 2, h: 2 },
    { vizType: 'metric', title: 'Critical', x: 2, y: 0, w: 2, h: 2 },
    { vizType: 'metric', title: 'Compliance', x: 4, y: 0, w: 2, h: 2 },
    { vizType: 'metric', title: 'Active Agents', x: 6, y: 0, w: 2, h: 2 },
    { vizType: 'metric', title: 'Threats', x: 8, y: 0, w: 2, h: 2 },
    { vizType: 'metric', title: 'Avg Response', x: 10, y: 0, w: 2, h: 2 },
    { vizType: 'line', title: 'Alert Timeline', x: 0, y: 2, w: 6, h: 3 },
    { vizType: 'pie', title: 'Severity', x: 6, y: 2, w: 3, h: 3 },
    { vizType: 'bar', title: 'Top Agents', x: 9, y: 2, w: 3, h: 3 },
    { vizType: 'bar', title: 'Top Rules', x: 0, y: 5, w: 4, h: 3 },
    { vizType: 'pie', title: 'Protocol Traffic', x: 4, y: 5, w: 4, h: 3 },
    { vizType: 'table', title: 'Recent Alerts', x: 8, y: 5, w: 4, h: 3 },
  ],
  soc_incident_response: [
    { vizType: 'metric', title: 'Critical Alerts', x: 0, y: 0, w: 3, h: 2 },
    { vizType: 'metric', title: 'Active Incidents', x: 3, y: 0, w: 3, h: 2 },
    { vizType: 'metric', title: 'Avg Response', x: 6, y: 0, w: 3, h: 2 },
    { vizType: 'metric', title: 'Contained', x: 9, y: 0, w: 3, h: 2 },
    { vizType: 'line', title: 'Malware Trend', x: 0, y: 2, w: 6, h: 3 },
    { vizType: 'bar', title: 'Top Rules', x: 6, y: 2, w: 6, h: 3 },
    { vizType: 'table', title: 'Incident Details', x: 0, y: 5, w: 12, h: 3 },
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

const LEVEL_LABELS = { basic: 'Basic', advanced: 'Advanced', soc: 'SOC', custom: 'Custom' }
const TIER_COLORS = { basic: '#16a34a', advanced: '#2563eb', soc: '#dc2626', custom: '#7c3aed' }

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  )
}

function LayoutPreview({ widgets }) {
  const maxX = Math.max(...widgets.map(w => w.x + w.w), 12)
  const maxY = Math.max(...widgets.map(w => w.y + w.h), 6)
  return (
    <div className="relative" style={{ minHeight: 100 }}>
      <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${maxX}, 1fr)` }}>
        {widgets.map((w, i) => (
          <div key={i}
            className="bg-[#f3f4f6] dark:bg-[#2d3140] rounded border border-[#e5e7eb] dark:border-[#3d4152] flex items-center justify-center text-[7px] text-[#9ca3af] overflow-hidden p-0.5 text-center"
            style={{ gridColumn: `${w.x + 1} / span ${w.w}`, gridRow: `${w.y + 1} / span ${w.h}`, minHeight: 28 }}>
            {w.title}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function DashboardCreationWizard({ onClose, onCreated }) {
  const [step, setStep] = useState('tier')
  const [tier, setTier] = useState(null)
  const [category, setCategory] = useState(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)

  const allCategories = useMemo(() => {
    const items = []
    for (const [t, cats] of Object.entries(CATEGORIES)) {
      for (const cat of cats) {
        items.push({ ...cat, tier: t, tierLabel: LEVEL_LABELS[t], color: TIER_COLORS[t] })
      }
    }
    return items
  }, [])

  const filteredCategories = useMemo(() => {
    if (!search) {
      if (tier) return CATEGORIES[tier] || []
      return allCategories
    }
    const q = search.toLowerCase()
    return allCategories.filter(c =>
      c.label.toLowerCase().includes(q) ||
      c.desc.toLowerCase().includes(q) ||
      c.tierLabel.toLowerCase().includes(q)
    )
  }, [search, tier, allCategories])

  const tierCategories = tier ? CATEGORIES[tier] || [] : []

  const handleSelectCategory = (cat) => {
    setCategory(cat)
    const key = `${tier}_${cat.id}`
    const widgets = TEMPLATE_WIDGETS[key]
    if (!widgets) {
      const dummy = [{ vizType: 'metric', title: 'Dashboard', x: 0, y: 0, w: 12, h: 4 }]
      setName(`${LEVEL_LABELS[tier]} ${cat.label}`)
      createDashboard(name || `${LEVEL_LABELS[tier]} ${cat.label}`, dummy)
      return
    }
    setStep('configure')
    if (!name) setName(`${LEVEL_LABELS[tier]} ${cat.label}`)
    if (!description) setDescription(cat.desc)
  }

  const MOCK_MAP = { line: 'timeline', pie: 'categories', bar: 'agents', table: 'categories', metric: 'categories', heatmap: 'categories' }

  const createDashboard = async (title, widgets) => {
    setCreating(true)
    try {
      const dash = await dashboardApi.create({
        title: title || 'New Dashboard',
        description: description || '',
      })
      if (widgets && widgets.length > 0) {
        const layoutWidgets = widgets.map((w, i) => ({
          visualization_id: null,
          position_x: w.x || 0,
          position_y: w.y || i,
          width: w.w || 4,
          height: w.h || 3,
          override_config: {
            title: w.title,
            config: { type: w.vizType || 'bar' },
            mockType: MOCK_MAP[w.vizType] || 'categories'
          }
        }))
        await dashboardApi.updateLayout(dash.id, layoutWidgets)
      }
      toast.success(`Dashboard "${title}" created`)
      onCreated?.(dash.id)
    } catch (e) {
      toast.error('Failed to create: ' + e.message)
    }
    setCreating(false)
    onClose()
  }

  const handleCreate = () => {
    const key = `${tier}_${category.id}`
    const widgets = TEMPLATE_WIDGETS[key]
    createDashboard(name, widgets)
  }

  const handleUseTemplate = async (templateId) => {
    setCreating(true)
    try {
      const dash = await dashboardApi.applyTemplate(templateId)
      toast.success('Dashboard created from template')
      onCreated?.(dash.id)
      onClose()
    } catch (e) {
      toast.error('Template failed: ' + e.message)
    }
    setCreating(false)
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] max-h-[80vh] gcard z-50 shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 h-11 border-b border-[#e8eaed] dark:border-[#2a3042] shrink-0">
          <div className="flex items-center gap-2">
            {step !== 'tier' && (
              <button onClick={() => setStep('tier')} className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140]">
                <ChevronLeft />
              </button>
            )}
            <span className="text-[11px] font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">
              {step === 'tier' && 'New Dashboard'}
              {step === 'category' && `Choose ${LEVEL_LABELS[tier]} Category`}
              {step === 'configure' && 'Configure Dashboard'}
            </span>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#9ca3af]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-4 py-2 border-b border-[#e8eaed] dark:border-[#2a3042]">
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search dashboards, templates, categories..."
            className="ginput w-full px-3 py-1.5 text-[10px]" autoFocus />
        </div>

        {/* Step 1: Tier Selection */}
        {step === 'tier' && (
          <div className="flex-1 overflow-y-auto p-4">
            {search ? (
              <div className="space-y-1">
                <div className="text-[9px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-2">
                  Results ({filteredCategories.length})
                </div>
                {filteredCategories.length === 0 ? (
                  <div className="text-[10px] text-[#9ca3af] text-center py-4">No results found</div>
                ) : (
                  filteredCategories.map(cat => (
                    <button key={cat.tier + '_' + cat.id} onClick={() => { setTier(cat.tier); setCategory(cat); handleSelectCategory(cat) }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#f9fafb] dark:hover:bg-[#2d3140]/50 transition-colors text-left">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-medium text-[#1a1c23] dark:text-[#e4e6eb]">{cat.label}</div>
                        <div className="text-[9px] text-[#9ca3af]">{cat.desc}</div>
                      </div>
                      <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#f3f4f6] dark:bg-[#2d3140] text-[#9ca3af] uppercase">{cat.tierLabel}</span>
                    </button>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {TIERS.map(t => (
                  <button key={t.id} onClick={() => { setTier(t.id); setStep('category') }}
                    className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl border border-[#e8eaed] dark:border-[#2a3042] hover:border-[#EF843C]/30 dark:hover:border-[#EF843C]/30 hover:bg-[#f9fafb] dark:hover:bg-[#2d3140]/30 transition-all text-left">
                    <div className="w-9 h-9 rounded-lg bg-[#f3f4f6] dark:bg-[#2d3140] flex items-center justify-center shrink-0">
                      <span className="text-base">{t.id === 'basic' ? '1' : t.id === 'advanced' ? '2' : t.id === 'soc' ? '3' : '+'}</span>
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{t.label}</div>
                      <div className="text-[9px] text-[#9ca3af] mt-0.5">{t.desc}</div>
                    </div>
                    <svg className="w-4 h-4 text-[#9ca3af]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Category Selection */}
        {step === 'category' && (
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-2 gap-2">
              {tierCategories.map(cat => {
                const key = `${tier}_${cat.id}`
                const widgetCount = TEMPLATE_WIDGETS[key]?.length || 0
                return (
                  <button key={cat.id} onClick={() => handleSelectCategory(cat)}
                    className="p-3 rounded-xl border border-[#e8eaed] dark:border-[#2a3042] hover:border-[#EF843C]/30 hover:bg-[#f9fafb] dark:hover:bg-[#2d3140]/30 transition-all text-left">
                    <div className="text-[11px] font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{cat.label}</div>
                    <div className="text-[9px] text-[#9ca3af] mt-1">{cat.desc}</div>
                    {widgetCount > 0 && (
                      <span className="inline-block mt-1.5 text-[8px] px-1.5 py-0.5 rounded bg-[#f3f4f6] dark:bg-[#2d3140] text-[#9ca3af]">{widgetCount} widgets</span>
                    )}
                  </button>
                )
              })}
            </div>

            {tier && (
              <div className="mt-4 px-3 py-2 rounded-lg bg-[#f3f4f6] dark:bg-[#2d3140]/50">
                <div className="text-[9px] text-[#9ca3af]">
                  Templates also available: <button onClick={() => handleUseTemplate('tpl_soc_overview')} className="text-[#EF843C] hover:underline">SOC Overview</button>, {' '}
                  <button onClick={() => handleUseTemplate('tpl_compliance')} className="text-[#EF843C] hover:underline">Compliance</button>, {' '}
                  <button onClick={() => handleUseTemplate('tpl_network')} className="text-[#EF843C] hover:underline">Network</button>, {' '}
                  <button onClick={() => handleUseTemplate('tpl_endpoint')} className="text-[#EF843C] hover:underline">Endpoint</button>, {' '}
                  <button onClick={() => handleUseTemplate('tpl_executive')} className="text-[#EF843C] hover:underline">Executive</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Configure */}
        {step === 'configure' && category && (
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">Dashboard Name</div>
            <input value={name} onChange={e => setName(e.target.value)}
              className="ginput w-full px-3 py-2 text-xs" placeholder="My Dashboard" autoFocus />

            <div className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">Description</div>
            <textarea value={description} onChange={e => setDescription(e.target.value)}
              className="ginput w-full px-3 py-2 text-[10px] resize-none" rows={2} placeholder="Brief description..." />

            <div className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">Layout Preview</div>
            <div className="bg-[#f9fafb] dark:bg-[#1a1c23] rounded-lg p-2 border border-[#e5e7eb] dark:border-[#2d3140]">
              <LayoutPreview widgets={TEMPLATE_WIDGETS[`${tier}_${category.id}`] || []} />
            </div>
            <div className="text-[8px] text-[#9ca3af] text-center">
              {(TEMPLATE_WIDGETS[`${tier}_${category.id}`] || []).length} widgets · Adjustable after creation
            </div>
          </div>
        )}

        {/* Footer */}
        {step === 'configure' && (
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#e8eaed] dark:border-[#2a3042]">
            <button onClick={() => setStep('category')} className="gbtn-ghost text-[10px] px-2 py-1">Back</button>
            <button onClick={handleCreate} disabled={!name.trim() || creating}
              className={`gbtn-primary text-[10px] px-4 py-1.5 ${!name.trim() || creating ? 'opacity-50 cursor-not-allowed' : ''}`}>
              {creating ? 'Creating...' : `Create ${LEVEL_LABELS[tier] || ''} Dashboard`}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
