import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { notificationsApi } from '../services/notificationsApi'
import { dashboardApi } from '../services/dashboardApi'
import { useToast } from '../context/ToastContext'
import { Icon } from '../utils/icons'

const FORMATS = ['pdf', 'csv', 'html']
const PRESETS = [
  { label: 'Daily at 8 AM', cron: '0 8 * * 1-5' },
  { label: 'Weekly Monday 8 AM', cron: '0 8 * * 1' },
  { label: 'Monthly 1st 8 AM', cron: '0 8 1 * *' },
  { label: 'Every 6 hours', cron: '0 */6 * * *' },
  { label: 'Every hour', cron: '0 * * * *' }
]

export default function ReportsTab() {
  const { success, error: showError } = useToast()
  const [reports, setReports] = useState([])
  const [dashboards, setDashboards] = useState([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState(null)
  const [logs, setLogs] = useState(null)
  const [showLogs, setShowLogs] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [r, d] = await Promise.all([notificationsApi.getReports(), dashboardApi.list()])
      setReports(Array.isArray(r) ? r : (r?.reports || r?.data || []))
      setDashboards(Array.isArray(d) ? d : (d?.data || []))
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const loadLogs = async (reportId) => {
    try {
      const data = await notificationsApi.getReportLogs(reportId)
      setLogs(Array.isArray(data) ? data : (data?.data || []))
      setShowLogs(reportId)
    } catch {}
  }

  const handleSave = async () => {
    if (!edit?.name) { showError('Name is required'); return }
    try {
      if (edit.id) {
        await notificationsApi.updateReport(edit.id, edit)
        success('Report updated')
      } else {
        await notificationsApi.createReport(edit)
        success('Report created')
      }
      setEdit(null)
      load()
    } catch (e) { showError(e.message) }
  }

  const handleDelete = async (id) => {
    try { await notificationsApi.deleteReport(id); success('Report deleted'); load() }
    catch (e) { showError(e.message) }
  }

  const toggleEnabled = async (r) => {
    try { await notificationsApi.updateReport(r.id, { enabled: !r.enabled }); load() }
    catch (e) { showError(e.message) }
  }

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>

  if (edit !== null) {
    const isNew = !edit.id
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3 max-w-2xl">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{isNew ? 'New' : 'Edit'} Scheduled Report</h2>
          <button onClick={() => setEdit(null)} className="gbtn-ghost text-xs">{'\u2190'} Back</button>
        </div>
        <div className="gcard p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Name</div>
              <input value={edit.name || ''} onChange={e => setEdit({ ...edit, name: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs" placeholder="Report name" />
            </div>
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Format</div>
              <select value={edit.format || 'pdf'} onChange={e => setEdit({ ...edit, format: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs">
                {FORMATS.map(f => <option key={f} value={f}>{f.toUpperCase()}</option>)}
              </select>
            </div>
          </div>
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Description</div>
            <textarea value={edit.description || ''} onChange={e => setEdit({ ...edit, description: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-[10px] resize-none" rows={2} />
          </div>
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Dashboard</div>
            <select value={edit.dashboard_id || ''} onChange={e => setEdit({ ...edit, dashboard_id: e.target.value || null })}
              className="ginput w-full px-3 py-1.5 text-xs">
              <option value="">Select dashboard…</option>
              {dashboards.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
            </select>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-[9px] text-[#9ca3af] uppercase">Schedule</div>
              <div className="flex gap-1">
                {PRESETS.map(p => (
                  <button key={p.cron} onClick={() => setEdit({ ...edit, schedule: p.cron })}
                    className={`text-[9px] px-1.5 py-0.5 rounded ${edit.schedule === p.cron ? 'bg-[#EF843C]/20 text-[#EF843C]' : 'text-[#9ca3af] hover:text-[#EF843C]'} transition-colors`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <input value={edit.schedule || '0 8 * * 1'} onChange={e => setEdit({ ...edit, schedule: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-xs font-mono" placeholder="0 8 * * 1" />
            <div className="text-[8px] text-[#9ca3af] mt-0.5">Cron expression: minute hour day month weekday</div>
          </div>
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Recipients (comma separated emails)</div>
            <input value={(edit.recipients || []).join(', ')} onChange={e => setEdit({ ...edit, recipients: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
              className="ginput w-full px-3 py-1.5 text-xs" placeholder="admin@example.com, team@example.com" />
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button onClick={handleSave} className="gbtn-primary text-xs px-4 py-1.5">Save</button>
            <button onClick={() => setEdit(null)} className="gbtn-ghost text-xs px-3 py-1.5">Cancel</button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="gcard px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Scheduled Reports</h2>
          <span className="text-[10px] text-[#9ca3af]">{reports.length} reports</span>
        </div>
        <button onClick={() => setEdit({ schedule: '0 8 * * 1', format: 'pdf', enabled: true, recipients: [] })}
          className="gbtn-primary text-xs px-3 py-1.5">+ New Report</button>
      </div>
      {reports.length === 0 ? (
        <div className="gcard p-8 text-center">
          <Icon name="empty" size={36} className="text-[#9ca3af] mb-3" />
          <div className="text-sm text-[#9ca3af] mb-1">No scheduled reports yet</div>
          <div className="text-[10px] text-[#6b7280] mb-4">Schedule automatic PDF/CSV reports to be emailed</div>
          <button onClick={() => setEdit({ schedule: '0 8 * * 1', format: 'pdf', enabled: true, recipients: [] })}
            className="gbtn-primary text-xs px-4 py-1.5">Create Report</button>
        </div>
      ) : (
        <div className="space-y-1.5">
          {reports.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="gcard px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <button onClick={() => toggleEnabled(r)}
                    className={`w-7 h-4 rounded-full transition-colors relative shrink-0 ${r.enabled ? 'bg-[#EF843C]' : 'bg-[#d1d5db] dark:bg-[#4a4d5e]'}`}>
                    <div className={`w-3 h-3 bg-white rounded-full shadow absolute top-0.5 transition-transform ${r.enabled ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
                  </button>
                  <div className="w-8 h-8 rounded-lg bg-[#f3f4f6] dark:bg-[#2d3140] flex items-center justify-center shrink-0">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EF843C" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                      <line x1="9" y1="15" x2="15" y2="15"/><line x1="9" y1="11" x2="13" y2="11"/>
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] truncate">{r.name}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded uppercase text-[#6b7280] bg-[#f3f4f6] dark:bg-[#2d3140]">{r.format}</span>
                    </div>
                    <div className="text-[9px] text-[#9ca3af] mt-0.5">
                      Schedule: <code className="text-[#EF843C]">{r.schedule}</code>
                      {(r.recipients || []).length > 0 && ` · ${r.recipients.length} recipient${r.recipients.length !== 1 ? 's' : ''}`}
                      {r.last_sent_at && ` · Last: ${new Date(r.last_sent_at).toLocaleDateString()}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => loadLogs(r.id)} className="gbtn-ghost text-[9px] px-2 py-0.5">Logs</button>
                  <button onClick={() => setEdit(r)} className="gbtn-ghost text-[9px] px-2 py-0.5">Edit</button>
                  <button onClick={() => handleDelete(r.id)} className="gbtn-ghost text-[9px] px-2 py-0.5 text-[#dc2626]">Delete</button>
                </div>
              </div>
              {showLogs === r.id && logs && (
                <div className="mt-3 pt-3 border-t border-[#e8eaed] dark:border-[#2a3042]">
                  <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Delivery Logs</div>
                  {logs.length === 0 ? (
                    <div className="text-[10px] text-[#6b7280]">No logs yet</div>
                  ) : (
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {logs.map(log => (
                        <div key={log.id} className="flex items-center gap-2 text-[10px]">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${log.status === 'sent' ? 'bg-[#16a34a]' : log.status === 'failed' ? 'bg-[#dc2626]' : 'bg-[#ca8a04]'}`} />
                          <span className="text-[#6b7280]">{new Date(log.sent_at).toLocaleString()}</span>
                          <span className="text-[#9ca3af]">{log.status}</span>
                          {log.error && <span className="text-[#dc2626] truncate">{log.error}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
