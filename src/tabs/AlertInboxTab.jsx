import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { enterpriseApi } from '../services/enterpriseApi'
import { useToast } from '../context/ToastContext'
import { Icon } from '../utils/icons'

const SEV_COLORS = { critical: '#dc2626', high: '#ea580c', medium: '#ca8a04', low: '#16a34a', info: '#2563eb' }
const STATUS_ICONS = { open: '●', investigating: '◐', resolved: '○', dismissed: '×' }

export default function AlertInboxTab() {
  const { success, error: showError } = useToast()
  const [alerts, setAlerts] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({ status: 'open', severity: '' })
  const [selected, setSelected] = useState(null)
  const [cases, setCases] = useState([])

  const load = async () => {
    setLoading(true)
    try {
      const [a, s, c] = await Promise.all([
        enterpriseApi.getAlerts(filter),
        enterpriseApi.getAlertStats(),
        enterpriseApi.getCases()
      ])
      setAlerts(Array.isArray(a) ? a : (a?.alerts || a?.data || []))
      setStats(s || null)
      setCases(Array.isArray(c) ? c : (c?.cases || c?.data || []))
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [filter.status, filter.severity])

  const handleAssignCase = async (alertId, caseId) => {
    try { await enterpriseApi.updateAlert(alertId, { case_id: caseId || null }); success('Case updated'); load() }
    catch (e) { showError(e.message) }
  }

  const handleBulkAction = async (action) => {
    const ids = alerts.filter(a => selected?.includes?.(a.id)).map(a => a.id) || (selected ? [selected.id] : [])
    for (const id of ids) {
      try { await enterpriseApi.updateAlert(id, { status: action }) } catch {}
    }
    success(`${ids.length} alerts ${action}`)
    load()
  }

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="gcard px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Alert Inbox</h2>
          <div className="text-[9px] text-[#9ca3af] mt-0.5 flex gap-3">
            {stats?.bySeverity?.map(s => (
              <span key={s.key} style={{ color: SEV_COLORS[s.key] || '#9ca3af' }}>
                {s.key}: {s.cnt}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })}
            className="ginput px-2 py-1 text-[10px] w-24">
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
          <select value={filter.severity} onChange={e => setFilter({ ...filter, severity: e.target.value })}
            className="ginput px-2 py-1 text-[10px] w-24">
            <option value="">All Severity</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
            <option value="info">Info</option>
          </select>
          <button onClick={load} className="gbtn-ghost text-[9px] px-2 py-1">Refresh</button>
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="gcard p-8 text-center">
          <Icon name="empty" size={36} className="text-[#9ca3af] mb-3" />
          <div className="text-sm text-[#9ca3af] mb-1">No alerts match your filter</div>
        </div>
      ) : (
        <div className="space-y-1">
          {alerts.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
              className={`gcard px-4 py-2.5 flex items-center justify-between cursor-pointer hover:shadow-md transition-all ${a.case_id ? 'border-l-2 border-l-[#EF843C]' : ''}`}
              onClick={() => setSelected(selected?.id === a.id ? null : a)}>
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-lg" style={{ color: SEV_COLORS[a.severity] || '#9ca3af' }}>{STATUS_ICONS[a.status] || '●'}</span>
                {a.signal_label === 'high_confidence' && <svg width="14" height="14" viewBox="0 0 24 24" fill="#EF843C" stroke="none"><polygon points="12,2 15,9 22,9 16,14 18,22 12,17 6,22 8,14 2,9 9,9"/></svg>}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] truncate">{a.title}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-medium" style={{ backgroundColor: (SEV_COLORS[a.severity] || '#9ca3af') + '20', color: SEV_COLORS[a.severity] || '#9ca3af' }}>{a.severity}</span>
                    <span className="text-[9px] text-[#9ca3af] bg-[#f3f4f6] dark:bg-[#2d3140] px-1.5 py-0.5 rounded">{a.source}</span>
                  </div>
                  <div className="text-[9px] text-[#9ca3af] mt-0.5 flex gap-2">
                    <span>{new Date(a.created_at).toLocaleString()}</span>
                    {a.signal_label && <span>Score: {a.signal_score}</span>}
                    {a.case_id && <span className="text-[#EF843C]">● Case #{a.case_id.slice(-6)}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {selected?.id === a.id && (
                  <>
                    <select onChange={e => handleAssignCase(a.id, e.target.value || null)} value={a.case_id || ''}
                      className="ginput px-1.5 py-1 text-[9px] w-28">
                      <option value="">No case</option>
                      {cases.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                    <button onClick={() => enterpriseApi.sendAlertEmail(a.id).then(() => success('Email sent')).catch(e => showError(e.message))}
                      className="gbtn-ghost text-[9px] px-1.5 py-1" title="Send email">📧</button>
                    <button onClick={() => enterpriseApi.forwardAlert(a.id).then(() => success('Forwarded')).catch(e => showError(e.message))}
                      className="gbtn-ghost text-[9px] px-1.5 py-1" title="Forward to clients">↗</button>
                  </>
                )}
                <button onClick={(e) => { e.stopPropagation(); enterpriseApi.updateAlert(a.id, { status: a.status === 'open' ? 'investigating' : 'resolved' }).then(load).catch(e => showError(e.message)) }}
                  className="gbtn-ghost text-[9px] px-2 py-0.5"> {a.status === 'open' ? 'Investigate' : a.status === 'investigating' ? 'Resolve' : 'Reopen'}
                </button>
                <button onClick={(e) => { e.stopPropagation(); enterpriseApi.updateAlert(a.id, { status: 'dismissed' }).then(load).catch(e => showError(e.message)) }}
                  className="gbtn-ghost text-[9px] px-2 py-0.5 text-[#dc2626]">Dismiss</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
