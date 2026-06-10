import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { api, apiDelete } from '../api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function AuditLogsTab() {
  const { hasRole } = useAuth()
  const [logs, setLogs] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const pageSize = 50

  const loadLogs = async (pg = page) => {
    setLoading(true)
    try {
      const [logData, statsData] = await Promise.all([
        api('audit-logs', { limit: pageSize, offset: pg * pageSize }),
        api('audit-logs/stats')
      ])
      setLogs(Array.isArray(logData) ? logData : [])
      setStats(statsData)
    } catch {
      setLogs([])
    }
    setLoading(false)
  }

  useEffect(() => { loadLogs() }, [page])

  const handleClear = async () => {
    if (!confirm('Delete all audit logs? This cannot be undone.')) return
    try { await apiDelete('audit-logs'); toast.success('Audit logs cleared'); loadLogs() }
    catch { toast.error('Failed to clear audit logs') }
  }

  const actionColors = {
    create: 'text-green-600 dark:text-green-400',
    update: 'text-blue-600 dark:text-blue-400',
    delete: 'text-red-600 dark:text-red-400',
    login: 'text-purple-600 dark:text-purple-400',
    logout: 'text-gray-600 dark:text-gray-400'
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold text-soc-text dark:text-soc-darktext">Audit Logs</h1>
        <div className="flex items-center gap-2">
          {stats && (
            <span className="text-[10px] text-soc-stext/60 dark:text-soc-darkstext/60">
              {stats.total} total events
            </span>
          )}
          {hasRole('admin') && (
            <button onClick={handleClear} className="gbtn-ghost text-[10px] text-red-500">
              Clear All
            </button>
          )}
          <button onClick={() => loadLogs()} className="gbtn-ghost text-[10px]" title="Refresh">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
          </button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {stats.byAction?.slice(0, 8).map((s, i) => (
            <div key={i} className="gcard p-2.5">
              <div className={`text-lg font-bold ${actionColors[s.action] || 'text-soc-text'}`}>{s.cnt}</div>
              <div className="text-[9px] text-soc-stext/60 dark:text-soc-darkstext/60 capitalize">{s.action}</div>
            </div>
          ))}
        </div>
      )}

      <div className="gcard overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-soc-border/50 dark:border-soc-darkborder/50 bg-soc-bg/50 dark:bg-soc-darkbg/50">
                <th className="text-left px-3 py-2 font-semibold text-soc-stext/60 dark:text-soc-darkstext/60">Time</th>
                <th className="text-left px-3 py-2 font-semibold text-soc-stext/60 dark:text-soc-darkstext/60">Action</th>
                <th className="text-left px-3 py-2 font-semibold text-soc-stext/60 dark:text-soc-darkstext/60">User</th>
                <th className="text-left px-3 py-2 font-semibold text-soc-stext/60 dark:text-soc-darkstext/60">Entity</th>
                <th className="text-left px-3 py-2 font-semibold text-soc-stext/60 dark:text-soc-darkstext/60">Details</th>
                <th className="text-left px-3 py-2 font-semibold text-soc-stext/60 dark:text-soc-darkstext/60">IP</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="px-3 py-8 text-center text-soc-stext/40 dark:text-soc-darkstext/40">Loading...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan="6" className="px-3 py-8 text-center text-soc-stext/40 dark:text-soc-darkstext/40">No audit logs found</td></tr>
              ) : (
                logs.map((log, i) => (
                  <tr key={log.id || i} className="border-b border-soc-border/30 dark:border-soc-darkborder/30 hover:bg-soc-bg/30 dark:hover:bg-soc-darkbg/30 transition-colors">
                    <td className="px-3 py-2 text-soc-stext/70 dark:text-soc-darkstext/70 whitespace-nowrap font-mono text-[10px]">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-3 py-2">
                      <span className={`font-medium capitalize ${actionColors[log.action] || ''}`}>{log.action}</span>
                    </td>
                    <td className="px-3 py-2 text-soc-stext dark:text-soc-darkstext">{log.user_id || '-'}</td>
                    <td className="px-3 py-2 text-soc-stext dark:text-soc-darkstext">
                      <span className="text-soc-stext/50 dark:text-soc-darkstext/50">{log.entity_type}</span>
                      {log.entity_id && <span className="ml-1 font-mono text-[10px]">#{log.entity_id.slice(0, 20)}</span>}
                    </td>
                    <td className="px-3 py-2 text-soc-stext/70 dark:text-soc-darkstext/70 max-w-[200px] truncate">{log.details || '-'}</td>
                    <td className="px-3 py-2 text-soc-stext/50 dark:text-soc-darkstext/50 font-mono text-[10px]">{log.ip_address || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-soc-stext/60 dark:text-soc-darkstext/60">
        <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
          className="gbtn-ghost text-[10px] disabled:opacity-30">Previous</button>
        <span>Page {page + 1}</span>
        <button onClick={() => setPage(p => p + 1)}
          className="gbtn-ghost text-[10px]" disabled={logs.length < pageSize}>Next</button>
      </div>
    </motion.div>
  )
}
