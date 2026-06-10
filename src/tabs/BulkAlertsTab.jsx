import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { enterpriseApi } from '../services/enterpriseApi'
import { notificationsApi } from '../services/notificationsApi'
import { useToast } from '../context/ToastContext'
import { Icon } from '../utils/icons'

const SEV = ['info', 'low', 'medium', 'high', 'critical']
const SCHEDULE_OPTIONS = [
  { label: 'Immediate', value: 'immediate' },
  { label: 'Hourly', value: 'hourly' },
  { label: 'Every 6 hours', value: 'cron_6h' },
  { label: 'Daily at 8 AM', value: 'cron_daily' },
  { label: 'Weekly Monday', value: 'cron_weekly' },
  { label: 'Custom Cron', value: 'cron_custom' }
]
const CRON_MAP = { cron_6h: '0 */6 * * *', cron_daily: '0 8 * * *', cron_weekly: '0 8 * * 1' }

export default function BulkAlertsTab() {
  const { success, error: showError } = useToast()
  const [batches, setBatches] = useState([])
  const [schedules, setSchedules] = useState([])
  const [rules, setRules] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('list')
  const [bulkInput, setBulkInput] = useState('')
  const [editSchedule, setEditSchedule] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [b, s, r] = await Promise.all([
        enterpriseApi.getBatches(),
        enterpriseApi.getBulkSchedules(),
        notificationsApi.getAlertRules()
      ])
      setBatches(Array.isArray(b) ? b : (b?.batches || b?.data || []))
      setSchedules(Array.isArray(s) ? s : (s?.schedules || s?.data || []))
      setRules(Array.isArray(r) ? r : (r?.rules || r?.data || []))
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleBulkCreate = async () => {
    try {
      const lines = bulkInput.trim().split('\n').filter(Boolean)
      const events = lines.map(line => {
        const parts = line.split(',')
        return { title: parts[0] || 'Bulk Alert', severity: parts[1] || 'medium', description: parts.slice(2).join(',') }
      })
      const batch = await enterpriseApi.createBatch({ name: `Bulk ${new Date().toLocaleString()}`, total_count: events.length, status: 'processing' })
      const result = await enterpriseApi.evalBulkAlerts(events)
      await enterpriseApi.updateBatch(batch.id, { status: 'completed', success_count: result.matched, fail_count: events.length - result.matched, processed_at: new Date().toISOString() })
      success(`${result.matched} alerts created from ${events.length} events`)
      setBulkInput(''); load()
    } catch (e) { showError(e.message) }
  }

  const handleCreateSchedule = async () => {
    if (!editSchedule?.name) { showError('Name is required'); return }
    try {
      const data = { ...editSchedule }
      if (data.schedule_type !== 'immediate' && data.schedule_type !== 'cron_custom') {
        data.cron_expr = CRON_MAP[data.schedule_type] || data.cron_expr
      }
      if (data.schedule_type === 'immediate') data.cron_expr = null
      if (editSchedule.id) { await enterpriseApi.updateBulkSchedule(editSchedule.id, data); success('Schedule updated') }
      else { await enterpriseApi.createBulkSchedule(data); success('Schedule created') }
      setEditSchedule(null); load()
    } catch (e) { showError(e.message) }
  }

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="gcard px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Bulk Alerts</h2>
          <span className="text-[10px] text-[#9ca3af]">{batches.length} batches · {schedules.length} schedules</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setMode(mode === 'create' ? 'list' : 'create')}
            className={`text-xs px-3 py-1.5 rounded-lg ${mode === 'create' ? 'gbtn-primary' : 'gbtn-ghost'}`}>Bulk Create</button>
          <button onClick={() => setEditSchedule({ schedule_type: 'immediate', rule_ids: [], channel_ids: [], client_ids: [], min_severity: 'medium', max_batch_size: 100, batch_window: 3600, enabled: true })}
            className="gbtn-ghost text-xs px-3 py-1.5">+ Schedule</button>
        </div>
      </div>

      {mode === 'create' && (
        <div className="gcard p-4 space-y-3">
          <div className="text-[10px] text-[#9ca3af] mb-1">Paste alert data (CSV: title,severity,description per line):</div>
          <textarea value={bulkInput} onChange={e => setBulkInput(e.target.value)}
            className="ginput w-full px-3 py-2 text-[11px] font-mono resize-none" rows={10}
            placeholder={'Critical CPU Alert,critical,agent-12 CPU > 95%\nHigh Memory,high,agent-08 memory > 85%\nMedium Warning,medium,agent-03 disk > 80%'} />
          <div className="flex gap-2">
            <button onClick={handleBulkCreate} disabled={!bulkInput.trim()} className="gbtn-primary text-xs px-4 py-1.5">Create {bulkInput.trim().split('\n').filter(Boolean).length} Alerts</button>
            <button onClick={() => setMode('list')} className="gbtn-ghost text-xs px-3 py-1.5">Cancel</button>
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        {schedules.map((s, i) => (
          <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="gcard px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#f3f4f6] dark:bg-[#2d3140] flex items-center justify-center shrink-0">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EF843C" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{s.name}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded ${s.enabled ? 'text-[#16a34a] bg-[#16a34a]/10' : 'text-[#9ca3af] bg-[#f3f4f6]'}`}>{s.enabled ? 'Active' : 'Paused'}</span>
                  </div>
                  <div className="text-[9px] text-[#9ca3af] mt-0.5">
                    {s.schedule_type === 'immediate' ? 'Immediate' : s.cron_expr} · Min severity: {s.min_severity} · Max batch: {s.max_batch_size}
                    {s.last_run_at && ` · Last: ${new Date(s.last_run_at).toLocaleDateString()}`}
                  </div>
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => setEditSchedule(s)} className="gbtn-ghost text-[9px] px-2 py-0.5">Edit</button>
                <button onClick={() => enterpriseApi.deleteBulkSchedule(s.id).then(load)} className="gbtn-ghost text-[9px] px-2 py-0.5 text-[#dc2626]">Delete</button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="gcard p-3">
        <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Batch History</div>
        {batches.length === 0 ? <div className="text-[10px] text-[#9ca3af]">No batches yet</div> : (
          <div className="space-y-1 max-h-60 overflow-y-auto">
            {batches.map(b => (
              <div key={b.id} className="flex items-center justify-between px-3 py-1.5 text-[10px] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] rounded">
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${b.status === 'completed' ? 'bg-[#16a34a]' : b.status === 'failed' ? 'bg-[#dc2626]' : 'bg-[#ca8a04]'}`} />
                  <span className="text-[#1a1c23] dark:text-[#e4e6eb]">{b.name}</span>
                </div>
                <span className="text-[#9ca3af]">{b.success_count}/{b.total_count} · {new Date(b.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {editSchedule && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center" onClick={() => setEditSchedule(null)}>
          <div className="gcard w-[560px] max-h-[80vh] overflow-y-auto p-4 space-y-3 z-10" onClick={e => e.stopPropagation()}>
            <div className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{editSchedule.id ? 'Edit' : 'New'} Bulk Schedule</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Name</div>
                <input value={editSchedule.name || ''} onChange={e => setEditSchedule({ ...editSchedule, name: e.target.value })}
                  className="ginput w-full px-3 py-1.5 text-xs" />
              </div>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Schedule Type</div>
                <select value={editSchedule.schedule_type || 'immediate'} onChange={e => setEditSchedule({ ...editSchedule, schedule_type: e.target.value })}
                  className="ginput w-full px-3 py-1.5 text-xs">
                  {SCHEDULE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Min Severity</div>
                <select value={editSchedule.min_severity || 'medium'} onChange={e => setEditSchedule({ ...editSchedule, min_severity: e.target.value })}
                  className="ginput w-full px-3 py-1.5 text-xs">
                  {SEV.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Max Batch Size</div>
                <input type="number" value={editSchedule.max_batch_size || 100} onChange={e => setEditSchedule({ ...editSchedule, max_batch_size: parseInt(e.target.value) || 100 })}
                  className="ginput w-full px-3 py-1.5 text-xs" />
              </div>
            </div>
            {editSchedule.schedule_type === 'cron_custom' && (
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Cron Expression</div>
                <input value={editSchedule.cron_expr || ''} onChange={e => setEditSchedule({ ...editSchedule, cron_expr: e.target.value })}
                  className="ginput w-full px-3 py-1.5 text-xs font-mono" placeholder="0 */6 * * *" />
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <button onClick={handleCreateSchedule} className="gbtn-primary text-xs px-4 py-1.5">Save</button>
              <button onClick={() => setEditSchedule(null)} className="gbtn-ghost text-xs px-3 py-1.5">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}
