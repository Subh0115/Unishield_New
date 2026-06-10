import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { enterpriseApi } from '../services/enterpriseApi'
import { useToast } from '../context/ToastContext'
import { Icon } from '../utils/icons'

const SEV = ['critical', 'high', 'medium', 'low', 'info']
const SEV_COLORS = { critical: '#dc2626', high: '#ea580c', medium: '#ca8a04', low: '#16a34a', info: '#2563eb' }
const STATUSES = ['open', 'investigating', 'resolved', 'closed']

export default function CasesTab() {
  const { success, error: showError } = useToast()
  const [cases, setCases] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState(null)
  const [detail, setDetail] = useState(null)
  const [noteInput, setNoteInput] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await enterpriseApi.getCasesWithAlertCount()
      setCases(Array.isArray(res.cases) ? res.cases : (res.cases?.data || []))
      setStats(res.stats || null)
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const loadDetail = async (id) => {
    try { setDetail(await enterpriseApi.getCase(id)) }
    catch {}
  }

  const handleSave = async () => {
    if (!edit?.title) { showError('Title is required'); return }
    try {
      edit.id ? await enterpriseApi.updateCase(edit.id, edit) : await enterpriseApi.createCase(edit)
      success(edit.id ? 'Case updated' : 'Case created')
      setEdit(null); load()
    } catch (e) { showError(e.message) }
  }

  const handleAddNote = async () => {
    if (!noteInput.trim() || !detail) return
    try { await enterpriseApi.addCaseNote(detail.id, noteInput.trim()); setNoteInput(''); loadDetail(detail.id) }
    catch (e) { showError(e.message) }
  }

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>

  if (detail) return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setDetail(null)} className="gbtn-ghost text-xs">{'\u2190'} Back</button>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{detail.title}</h2>
          <span className="text-[9px] px-1.5 py-0.5 rounded font-medium" style={{ backgroundColor: (SEV_COLORS[detail.severity] || '#9ca3af') + '20', color: SEV_COLORS[detail.severity] || '#9ca3af' }}>{detail.severity}</span>
          <span className="text-[9px] text-[#6b7280] bg-[#f3f4f6] dark:bg-[#2d3140] px-1.5 py-0.5 rounded">{detail.status}</span>
        </div>
        <div className="flex gap-1">
          <button onClick={() => { setEdit(detail); setDetail(null) }} className="gbtn-ghost text-xs">Edit</button>
          <select onChange={e => enterpriseApi.updateCase(detail.id, { status: e.target.value }).then(() => loadDetail(detail.id))} value={detail.status}
            className="ginput px-2 py-1 text-[10px] w-24">
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="gcard p-3 col-span-2 space-y-3">
          <div className="text-[10px] text-[#6b7280]">{detail.description || 'No description'}</div>
          {detail.category && <div className="text-[9px] text-[#9ca3af]">Category: {detail.category}</div>}
          {detail.mitre_attack_id && <div className="text-[9px] text-[#9ca3af]">MITRE ATT&CK: {detail.mitre_attack_id}</div>}
          {detail.resolution && <div className="text-[10px] text-[#16a34a] bg-[#16a34a]/10 rounded px-2 py-1">Resolution: {detail.resolution}</div>}
          <div className="border-t border-[#e8eaed] dark:border-[#2a3042] pt-3">
            <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Notes</div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(detail.notes || []).map(n => (
                <div key={n.id} className="bg-[#f9fafb] dark:bg-[#2d3140]/50 rounded-lg px-3 py-2 text-[10px]">
                  <div className="text-[#1a1c23] dark:text-[#e4e6eb]">{n.content}</div>
                  <div className="text-[#9ca3af] mt-1">{new Date(n.created_at).toLocaleString()}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <input value={noteInput} onChange={e => setNoteInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                className="ginput flex-1 px-3 py-1.5 text-xs" placeholder="Add a note..." />
              <button onClick={handleAddNote} className="gbtn-primary text-xs px-3 py-1.5">Add</button>
            </div>
          </div>
        </div>
        <div className="gcard p-3">
          <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Linked Alerts ({detail.alerts?.length || 0})</div>
          <div className="space-y-1 max-h-80 overflow-y-auto">
            {(detail.alerts || []).map(a => (
              <div key={a.id} className="flex items-center gap-2 px-2 py-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140]">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: SEV_COLORS[a.severity] || '#9ca3af' }} />
                <span className="text-[10px] text-[#1a1c23] dark:text-[#e4e6eb] truncate">{a.title}</span>
              </div>
            ))}
            {(detail.alerts || []).length === 0 && <div className="text-[10px] text-[#9ca3af]">No alerts linked</div>}
          </div>
        </div>
      </div>
    </motion.div>
  )

  if (edit) return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3 max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{edit.id ? 'Edit' : 'New'} Case</h2>
        <button onClick={() => setEdit(null)} className="gbtn-ghost text-xs">{'\u2190'} Back</button>
      </div>
      <div className="gcard p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Title</div>
            <input value={edit.title || ''} onChange={e => setEdit({ ...edit, title: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-xs" />
          </div>
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Severity</div>
            <select value={edit.severity || 'medium'} onChange={e => setEdit({ ...edit, severity: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-xs">
              {SEV.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div>
          <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Description</div>
          <textarea value={edit.description || ''} onChange={e => setEdit({ ...edit, description: e.target.value })}
            className="ginput w-full px-3 py-1.5 text-[10px] resize-none" rows={3} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Category</div>
            <input value={edit.category || ''} onChange={e => setEdit({ ...edit, category: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-xs" placeholder="e.g. malware, phishing" />
          </div>
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">MITRE ATT&CK ID</div>
            <input value={edit.mitre_attack_id || ''} onChange={e => setEdit({ ...edit, mitre_attack_id: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-xs font-mono" placeholder="T1566.001" />
          </div>
        </div>
        <div>
          <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Resolution (when closing)</div>
          <textarea value={edit.resolution || ''} onChange={e => setEdit({ ...edit, resolution: e.target.value })}
            className="ginput w-full px-3 py-1.5 text-[10px] resize-none" rows={2} />
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={handleSave} className="gbtn-primary text-xs px-4 py-1.5">Save</button>
          <button onClick={() => setEdit(null)} className="gbtn-ghost text-xs px-3 py-1.5">Cancel</button>
        </div>
      </div>
    </motion.div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="gcard px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Cases</h2>
          <div className="text-[9px] text-[#9ca3af] mt-0.5 flex gap-2">
            <span>Total: {stats?.total || 0}</span>
            <span>Open: {stats?.open || 0}</span>
            {stats?.bySeverity?.map(s => (
              <span key={s.key} style={{ color: SEV_COLORS[s.key] || '#9ca3af' }}>{s.key}: {s.cnt}</span>
            ))}
          </div>
        </div>
        <button onClick={() => setEdit({ severity: 'medium', status: 'open' })} className="gbtn-primary text-xs px-3 py-1.5">+ New Case</button>
      </div>
      {cases.length === 0 ? (
        <div className="gcard p-8 text-center">
          <Icon name="empty" size={36} className="text-[#9ca3af] mb-3" />
          <div className="text-sm text-[#9ca3af] mb-4">No cases yet — create one from the Alert Inbox</div>
          <button onClick={() => setEdit({ severity: 'medium', status: 'open' })} className="gbtn-primary text-xs px-4 py-1.5">Create Case</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          {cases.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="gcard p-4 cursor-pointer hover:shadow-md transition-all" onClick={() => loadDetail(c.id)}>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: (SEV_COLORS[c.severity] || '#9ca3af') + '15' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={SEV_COLORS[c.severity] || '#9ca3af'} strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${c.status === 'open' ? 'bg-[#EF843C]' : c.status === 'resolved' ? 'bg-[#16a34a]' : c.status === 'closed' ? 'bg-[#6b7280]' : 'bg-[#ca8a04]'}`} />
                    <span className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] truncate">{c.title}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-medium" style={{ backgroundColor: (SEV_COLORS[c.severity] || '#9ca3af') + '20', color: SEV_COLORS[c.severity] || '#9ca3af' }}>{c.severity}</span>
                  </div>
                  <div className="text-[9px] text-[#9ca3af] mt-1 flex gap-3">
                    <span>{c.status}</span>
                    {c.category && <span>{c.category}</span>}
                    <span>{new Date(c.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
