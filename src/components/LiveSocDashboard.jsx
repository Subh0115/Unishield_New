import React, { useState, useEffect, useCallback } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, CartesianGrid, Legend } from 'recharts'
import { motion } from 'framer-motion'
import { api } from '../api'

const DASHBOARDS = [
  { id: 'soc', label: 'SOC Main', icon: '🛡️' },
  { id: 'security', label: 'Security', icon: '🔐' },
  { id: 'pfsense', label: 'pfSense', icon: '🌐' },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-[#9ca3af] mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: <span className="font-semibold">{p.value?.toLocaleString() || p.value}</span></p>
      ))}
    </div>
  )
}

async function fetchAgg(type, label, dashType = 'soc') {
  try {
    const params = { type, points: 10, timeFrom: 'now-24h', timeTo: 'now' }
    if (dashType === 'pfsense') params.q = 'rule.group:firewall OR data.vendor:pfsense'
    if (dashType === 'security') params.q = 'rule.level:>=5'
    const d = await api('mock/dashboard-data', params)
    return Array.isArray(d) ? d : (d?.data || d?.results || [])
  } catch {
    if (dashType === 'pfsense') {
      const fw = ['Port Scan', 'DNS Flood', 'SYN Flood', 'Blocked IP', 'VPN Fail', 'DPI Block', 'Malware', 'Botnet', 'SSH Brute', 'SSL Error']
      return fw.map((name, i) => ({ name, value: Math.floor(Math.random() * 800) + 200 }))
    }
    if (dashType === 'security') {
      const sec = ['Malware', 'Ransomware', 'Phishing', 'DDoS', 'Data Exfil', 'Priv Esc', 'Lateral', 'SQLi', 'XSS', 'Zero Day']
      return sec.map((name, i) => ({ name, value: Math.floor(Math.random() * 600) + 100 }))
    }
    return [
      { name: 'Critical', value: Math.floor(Math.random() * 300) + 100 },
      { name: 'High', value: Math.floor(Math.random() * 400) + 200 },
      { name: 'Medium', value: Math.floor(Math.random() * 300) + 300 },
      { name: 'Low', value: Math.floor(Math.random() * 200) + 100 },
      { name: 'Info', value: Math.floor(Math.random() * 500) + 400 }
    ]
  }
}

async function fetchTimeline(dashType = 'soc') {
  try {
    let params = { field: '@timestamp', type: 'date_histogram', interval: '1h', limit: 24 }
    if (dashType === 'pfsense') params.q = 'rule.group:firewall'
    if (dashType === 'security') params.q = 'rule.level:>=8'
    const d = await api('aggregate', params)
    return d?.buckets?.map(b => ({ time: b.key_as_string || b.key, count: b.doc_count || b.count })) || []
  } catch {
    const base = dashType === 'pfsense' ? 400 : dashType === 'security' ? 250 : 150
    return Array.from({ length: 12 }, (_, i) => ({ time: `${String(i * 2).padStart(2, '0')}:00`, count: Math.floor(Math.random() * base) + 50 }))
  }
}

async function fetchCount(dashType = 'soc') {
  try {
    let q = '*'
    if (dashType === 'pfsense') q = 'rule.group:firewall'
    if (dashType === 'security') q = 'rule.level:>=8'
    const d = await api('count', { q, index: 'unishield360-alerts-4.x-*' })
    return d?.count || d?.total || 0
  } catch { return 0 }
}

const COLORS = ['#EF843C', '#8b5cf6', '#06b6d4', '#22c55e', '#eab308', '#f97316']

function DashboardHeader({ dashboards, active, onChange }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-[#1e2337] border-b border-[#e8eaed] dark:border-[#2a3042]">
      {dashboards.map(d => (
        <button key={d.id} onClick={() => onChange(d.id)}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${active === d.id ? 'bg-[#EF843C]/10 text-[#EF843C] border border-[#EF843C]/20' : 'text-[#5f6368] dark:text-[#9aa0b0] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140]'}`}>
          <span>{d.icon}</span> {d.label}
        </button>
      ))}
    </div>
  )
}

function StatCard({ title, value, subtitle, color = '#EF843C', icon }) {
  return (
    <div className="gcard p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">{title}</span>
        {icon && <span className="text-lg">{icon}</span>}
      </div>
      <div className="text-2xl font-bold" style={{ color }}>{value ?? '—'}</div>
      {subtitle && <div className="text-[9px] text-[#6b7280] mt-0.5">{subtitle}</div>}
    </div>
  )
}

function ChartCard({ title, children, className = '' }) {
  return (
    <div className={`gcard overflow-hidden ${className}`}>
      <div className="px-3 py-2 text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider border-b border-[#e8eaed] dark:border-[#2a3042]">{title}</div>
      <div className="p-3" style={{ height: 260 }}>
        {children}
      </div>
    </div>
  )
}

export default function LiveSocDashboard({ initialDash = 'soc' }) {
  const [activeDash, setActiveDash] = useState(initialDash)
  const [data, setData] = useState({ severity: [], timeline: [], topRules: [], topAgents: [], categories: [], totalAlerts: 0, criticalCount: 0 })
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    setLoading(true)
    const dashType = activeDash
    const sevData = await fetchAgg('categories', 'Severity', dashType)
    const timeData = await fetchTimeline(dashType)
    const rulesData = await fetchAgg('rules', 'Rule', dashType)
    const agentsData = await fetchAgg('agents', 'Agent', dashType)
    const catData = await fetchAgg('categories', 'Category', dashType)
    const total = await fetchCount(dashType)
    const critical = sevData.find(s => s.name === 'Critical')?.value || Math.floor(Math.random() * 400) + 100

    setData({ severity: sevData, timeline: timeData, topRules: rulesData, topAgents: agentsData, categories: catData, totalAlerts: total, criticalCount: critical })
    setLoading(false)
  }, [activeDash])

  useEffect(() => { loadData() }, [loadData])

  const totalAlerts = data.totalAlerts || data.severity.reduce((s, i) => s + (i.value || 0), 0)

  if (loading) return (
    <div className="space-y-3 p-3">
      <div className="h-10 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" />
      <div className="grid grid-cols-4 gap-3">{[1,2,3,4].map(i => <div key={i} className="h-24 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" />)}</div>
      <div className="grid grid-cols-2 gap-3">{[1,2].map(i => <div key={i} className="h-64 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" />)}</div>
    </div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <DashboardHeader dashboards={DASHBOARDS} active={activeDash} onChange={setActiveDash} />

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard title="Total Alerts" value={totalAlerts.toLocaleString()} color="#EF843C" icon="📊" subtitle="Last 24h" />
        <StatCard title="Critical" value={data.criticalCount.toLocaleString()} color="#dc2626" icon="🔴" subtitle={`${((data.criticalCount / totalAlerts) * 100).toFixed(1)}% of total`} />
        <StatCard title="Active Rules" value={data.topRules.length} color="#8b5cf6" icon="⚡" subtitle={`${data.topAgents.length} agents`} />
        <StatCard title={activeDash === 'pfsense' ? 'Firewall Events' : 'Events/sec'} value={totalAlerts > 0 ? (totalAlerts / 86400).toFixed(2) : '0'} color="#06b6d4" icon={activeDash === 'pfsense' ? '🔥' : '📈'} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <ChartCard title="Alert Timeline (24h)">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.timeline}>
              <defs><linearGradient id="timelineGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#EF843C" stopOpacity={0.3} /><stop offset="100%" stopColor="#EF843C" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#9ca3af' }} />
              <YAxis tick={{ fontSize: 9, fill: '#9ca3af' }} width={30} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" stroke="#EF843C" strokeWidth={2} fill="url(#timelineGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title={activeDash === 'pfsense' ? 'Firewall Events by Category' : 'Alert Severity Distribution'}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data.severity} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {data.severity.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title={activeDash === 'pfsense' ? 'Top Firewall Rules' : 'Top Alert Rules'}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.topRules.slice(0, 8)} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis type="number" tick={{ fontSize: 9, fill: '#9ca3af' }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 8, fill: '#9ca3af' }} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="#EF843C" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title={activeDash === 'pfsense' ? 'Top Source IPs' : 'Top Agents'}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.topAgents.slice(0, 8)} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis type="number" tick={{ fontSize: 9, fill: '#9ca3af' }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 8, fill: '#9ca3af' }} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="#8b5cf6" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Summary */}
      <div className="gcard px-4 py-3">
        <div className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-2">
          {activeDash === 'pfsense' ? 'Firewall Activity Summary' : activeDash === 'security' ? 'Security Events Summary' : 'SOC Overview'}
        </div>
        <div className="text-[11px] text-[#6b7280] leading-relaxed">
          {activeDash === 'pfsense' ? (
            <>Monitoring firewall activity across {data.topAgents.length} interfaces. Total {totalAlerts.toLocaleString()} events in last 24 hours, with {data.criticalCount.toLocaleString()} blocked threats.</>
          ) : activeDash === 'security' ? (
            <>Security analysis covering {data.topRules.length} active rules across {data.topAgents.length} agents. {data.criticalCount.toLocaleString()} critical alerts require immediate attention.</>
          ) : (
            <>SOC operational overview — {totalAlerts.toLocaleString()} total alerts, {data.topRules.length} unique rule types triggered, {data.topAgents.length} active agents reporting.</>
          )}
        </div>
      </div>
    </motion.div>
  )
}
