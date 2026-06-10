import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { enterpriseApi } from '../services/enterpriseApi'
import { Icon } from '../utils/icons'

const SEV_COLORS = { critical: '#dc2626', high: '#ea580c', medium: '#ca8a04', low: '#16a34a', info: '#2563eb' }

function StatCard({ label, value, color, icon }) {
  return (
    <div className="gcard p-4 flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: (color || '#EF843C') + '15' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color || '#EF843C'} strokeWidth="2">
          {icon === 'bell' && <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>}
          {icon === 'shield' && <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></>}
          {icon === 'case' && <><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></>}
          {icon === 'mail' && <><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></>}
          {icon === 'rule' && <><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></>}
          {icon === 'chart' && <><path d="M18 20V10M12 20V4M6 20v-6"/></>}
          {icon === 'trend' && <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>}
        </svg>
      </div>
      <div>
        <div className="text-2xl font-bold text-[#1a1c23] dark:text-[#e4e6eb]">{value}</div>
        <div className="text-[10px] text-[#9ca3af]">{label}</div>
      </div>
    </div>
  )
}

export default function ManagerTab() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      try { setStats(await enterpriseApi.getManagerStats()) }
      catch {}
      setLoading(false)
    })()
  }, [])

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>
  if (!stats) return <div className="p-4 text-xs text-[#dc2626]">Failed to load manager stats</div>

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 p-3">
      <div className="gcard px-4 py-3">
        <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Manager Dashboard</h2>
        <span className="text-[10px] text-[#9ca3af]">UniShield SOC Alerting System Overview</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Alerts" value={stats.totalAlerts} color="#dc2626" icon="bell" />
        <StatCard label="Open Alerts" value={stats.openAlerts} color="#ea580c" icon="trend" />
        <StatCard label="Total Cases" value={stats.totalCases} color="#2563eb" icon="case" />
        <StatCard label="Open Cases" value={stats.openCases} color="#EF843C" icon="shield" />
        <StatCard label="Alert Rules" value={stats.totalRules} color="#7c3aed" icon="rule" />
        <StatCard label="Clients" value={stats.totalClients} color="#06b6d4" icon="chart" />
      </div>

      {stats.alertsByDay && stats.alertsByDay.length > 0 && (
        <div className="gcard p-4">
          <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Alerts by Day (Last 7)</div>
          <div className="flex items-end gap-2 h-28">
            {(() => {
              const max = Math.max(...stats.alertsByDay.map(d => d.cnt), 1)
              return stats.alertsByDay.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[8px] text-[#9ca3af] font-semibold">{d.cnt}</span>
                  <div className="w-full bg-[#EF843C] rounded-t transition-all" style={{ height: `${(d.cnt / max) * 100}%`, minHeight: d.cnt > 0 ? 4 : 0 }} />
                  <span className="text-[8px] text-[#9ca3af]">{d.day?.slice(5)}</span>
                </div>
              ))
            })()}
          </div>
        </div>
      )}

      {stats.emailStats && stats.emailStats.length > 0 && (
        <div className="gcard p-4">
          <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Email Delivery</div>
          <div className="flex gap-4">
            {stats.emailStats.map(e => (
              <div key={e.status} className="flex items-center gap-2 text-xs">
                <span className={`w-2 h-2 rounded-full ${e.status === 'sent' ? 'bg-[#16a34a]' : e.status === 'failed' ? 'bg-[#dc2626]' : 'bg-[#ca8a04]'}`} />
                <span className="text-[#6b7280]">{e.status}</span>
                <span className="font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{e.cnt}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {stats.topRules && stats.topRules.length > 0 && (
        <div className="gcard p-4">
          <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Top Triggered Rules</div>
          <div className="space-y-1.5">
            {stats.topRules.map((r, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="text-[#1a1c23] dark:text-[#e4e6eb]">{r.rule_id || 'Unknown'}</span>
                <span className="font-semibold text-[#EF843C]">{r.cnt}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="gcard p-4">
        <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Quick Actions</div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <button onClick={() => window.location.hash = '#alertinbox'} className="gbtn-ghost text-xs py-2">View Alert Inbox</button>
          <button onClick={() => window.location.hash = '#cases'} className="gbtn-ghost text-xs py-2">Manage Cases</button>
          <button onClick={() => window.location.hash = '#analysis'} className="gbtn-ghost text-xs py-2">Run Analysis</button>
          <button onClick={() => window.location.hash = '#clients'} className="gbtn-ghost text-xs py-2">Manage Clients</button>
        </div>
      </div>
    </motion.div>
  )
}
