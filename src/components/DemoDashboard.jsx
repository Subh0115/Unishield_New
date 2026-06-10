import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, LineChart, Line,
  ScatterChart, Scatter, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts'
import { api } from '../api'
import { parseDateStr } from '../utils'
import { Icon } from '../utils/icons'

const SEV_LABELS = {
  Critical: { color: '#dc2626', min: 15 },
  High: { color: '#ea580c', min: 12 },
  Medium: { color: '#ca8a04', min: 7 },
  Low: { color: '#16a34a', min: 1 },
  Info: { color: '#6b7280', min: 0 }
}
const SEV_ORDER = ['Critical', 'High', 'Medium', 'Low', 'Info']
const CHART_COLORS = ['#EF843C', '#8b5cf6', '#06b6d4', '#22c55e', '#eab308', '#f97316', '#ec4899', '#14b8a6']
const QUICK_TIMES = [
  { label: '1h', value: 'now-1h' },
  { label: '6h', value: 'now-6h' },
  { label: '24h', value: 'now-24h' },
  { label: '7d', value: 'now-7d' },
  { label: '30d', value: 'now-30d' }
]

const MITRE_TACTICS = [
  'Initial Access', 'Execution', 'Persistence', 'Privilege Escalation',
  'Defense Evasion', 'Credential Access', 'Discovery', 'Lateral Movement',
  'Collection', 'Command & Control', 'Exfiltration', 'Impact'
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-[#9ca3af] dark:text-[#6b7280] mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: <span className="font-semibold text-[#1a1c23] dark:text-white">{p.value?.toLocaleString() || p.value}</span>
        </p>
      ))}
    </div>
  )
}

function generateDemoData() {
  const now = Date.now()
  const timeline = Array.from({ length: 24 }, (_, i) => ({
    time: new Date(now - (23 - i) * 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    alerts: Math.floor(Math.random() * 80) + 5,
    threats: Math.floor(Math.random() * 15),
    anomalies: Math.floor(Math.random() * 8)
  }))

  const byLevel = SEV_ORDER.map(s => ({
    key: s,
    doc_count: Math.floor(Math.random() * 200) + (s === 'Critical' ? 5 : s === 'High' ? 30 : s === 'Medium' ? 80 : s === 'Low' ? 150 : 300)
  }))

  const topRules = Array.from({ length: 8 }, (_, i) => ({
    key: `Rule-${1000 + i * 7} (${['SQL Injection', 'Port Scan', 'Malware Detected', 'Brute Force', 'Data Exfil', 'Privilege Escalation', 'DNS Tunneling', 'Phishing'][i]})`,
    doc_count: Math.floor(Math.random() * 500) + 50
  }))

  const topAgents = ['win-server-01', 'ubuntu-web-01', 'win-10-prod', 'centos-db-01', 'mac-prod-01', 'linux-app-02', 'win-sql-01', 'ubuntu-docker-01']
    .map(name => ({ key: name, doc_count: Math.floor(Math.random() * 300) + 20 }))

  const categories = ['Attack', 'Malware', 'Compliance', 'Policy Violation', 'Authentication', 'System']
    .map((name, i) => ({ key: name, doc_count: Math.floor(Math.random() * 150) + 10, color: CHART_COLORS[i % CHART_COLORS.length] }))

  const geoData = [
    { name: 'North America', value: 42, color: '#EF843C' },
    { name: 'Europe', value: 28, color: '#8b5cf6' },
    { name: 'Asia Pacific', value: 18, color: '#06b6d4' },
    { name: 'South America', value: 7, color: '#22c55e' },
    { name: 'Africa', value: 3, color: '#eab308' },
    { name: 'Oceania', value: 2, color: '#f97316' }
  ]

  const complianceData = [
    { name: 'PCI DSS', score: 87, target: 95, gap: 8 },
    { name: 'HIPAA', score: 92, target: 95, gap: 3 },
    { name: 'SOC 2', score: 78, target: 90, gap: 12 },
    { name: 'GDPR', score: 84, target: 90, gap: 6 },
    { name: 'ISO 27001', score: 81, target: 88, gap: 7 }
  ]

  const threatFeed = [
    { name: 'Known C2 IPs', count: 14, change: '+3' },
    { name: 'Malware Hashes', count: 47, change: '+8' },
    { name: 'Phishing Domains', count: 23, change: '-2' },
    { name: 'Ransomware Variants', count: 6, change: '+1' }
  ]

  const incidentMetrics = {
    mttd: 4.2,
    mttr: 28.5,
    fpRate: 12.3,
    escalationRate: 8.7,
    caseClosure: 94.2,
    totalIncidents: 187,
    criticalOpen: 3,
    highOpen: 12
  }

  const mitreMatrix = MITRE_TACTICS.map(tactic => ({
    tactic,
    coverage: Math.floor(Math.random() * 40) + 60,
    detections: Math.floor(Math.random() * 15) + 3,
    alerts: Math.floor(Math.random() * 100) + 10
  }))

  const recentAlerts = Array.from({ length: 10 }, (_, i) => ({
    _id: `alert-${i}`,
    '@timestamp': new Date(now - i * 180000).toISOString(),
    rule: {
      id: Math.floor(Math.random() * 500) + 1000,
      level: [3, 5, 7, 10, 14, 5, 8, 12, 4, 15][i % 10],
      description: [
        'SQL Injection attempt blocked',
        'Port scan detected from external IP',
        'Malware signature match - Trojan.Generic',
        'Failed admin login (brute force)',
        'Data exfiltration via DNS tunneling',
        'Policy violation: USB mass storage',
        'Privilege escalation via PsExec',
        'Ransomware encryption detected',
        'Unauthorized access attempt',
        'Critical: CVE-2026-1234 exploitation'
      ][i % 10],
      groups: ['attack', 'malware', 'compliance', 'auth']
    },
    agent: { name: ['win-server-01', 'ubuntu-web-01', 'win-10-prod', 'centos-db-01'][i % 4] }
  }))

  return {
    count24: 1247,
    count7d: 8432,
    count30d: 28452,
    alertRate: 52,
    recentTotal: 10,
    byLevel, topRules, topAgents, timeline, categories: categories.map(c => ({ key: c.key, doc_count: c.doc_count })),
    recent: recentAlerts,
    geoData, complianceData, threatFeed, incidentMetrics, mitreMatrix
  }
}

function PulseDot({ color = '#22c55e' }) {
  return (
    <span className="relative inline-flex w-1.5 h-1.5">
      <span className="absolute inset-0 rounded-full animate-ping opacity-40" style={{ background: color }} />
      <span className="absolute inset-0 rounded-full" style={{ background: color }} />
    </span>
  )
}

function toSeverity(level) {
  const n = parseInt(level) || 0
  for (const s of SEV_ORDER) if (n >= SEV_LABELS[s].min) return s
  return 'Info'
}

function DrillFilter({ filters, onRemove, onClear }) {
  if (filters.length === 0) return null
  return (
    <div className="flex flex-wrap gap-1.5 px-4 py-2 bg-white dark:bg-[#1a1d27] rounded-lg border border-[#e5e7eb] dark:border-[#2d3140]">
      {filters.map((f, i) => (
        <span key={i} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#eff6ff] dark:bg-[#EF843C]/10 border border-[#bfdbfe] dark:border-[#EF843C]/30 text-[10px] text-[#e0752a] dark:text-blue-400">
          <span className="font-medium">{f.field}:</span>
          <span className="truncate max-w-[120px]">{f.value}</span>
          <button onClick={() => onRemove(i)} className="ml-0.5 hover:text-[#dc2626] transition-colors">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </span>
      ))}
      <button onClick={onClear} className="text-[10px] text-[#dc2626] hover:underline ml-1">Clear All</button>
    </div>
  )
}

function StatCard({ label, value, prev, suffix, color, onClick, icon }) {
  const pct = prev ? Math.round(((value - prev) / (prev || 1)) * 100) : 0
  const isUp = pct > 0
  return (
    <motion.button whileHover={{ scale: 1.02 }} onClick={onClick}
      className="gcard p-3 text-left hover:shadow-md transition-all group">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] uppercase tracking-wider text-[#9ca3af] dark:text-[#6b7280] font-semibold">{label}</span>
        {icon && <Icon name={icon} size={12} className="text-[#d1d5db] dark:text-[#4b5563]" />}
      </div>
      <div className="text-2xl font-bold text-[#1a1c23] dark:text-[#e4e6eb]">
        {(value || 0).toLocaleString()}{suffix || ''}
      </div>
      {prev && pct !== 0 && (
        <div className={'text-[10px] font-medium mt-0.5 flex items-center gap-0.5 ' + (isUp ? 'text-[#dc2626]' : 'text-[#16a34a]')}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" className={isUp ? '' : 'rotate-180'}><path d="M12 5l7 7-1.41 1.41L13 9.83V21h-2V9.83l-4.59 4.58L5 12l7-7z" /></svg>
          {Math.abs(pct)}%
        </div>
      )}
    </motion.button>
  )
}

export default function DemoDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [timeRange, setTimeRange] = useState('now-24h')
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [drillFilters, setDrillFilters] = useState([])
  const [activeView, setActiveView] = useState('overview')

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const sd = parseDateStr(timeRange).toISOString()
      const ed = parseDateStr('now').toISOString()
      const res = await api('dashboard', { index: 'unishield360-alerts-4.x-*', start_date: sd, end_date: ed })
      const demo = generateDemoData()
      setData({ ...demo, ...res })
      setError(null)
    } catch {
      setData(generateDemoData())
    }
    setLoading(false)
    setLastUpdated(new Date())
  }, [timeRange])

  useEffect(() => {
    fetchData()
    const timer = setInterval(fetchData, 60000)
    return () => clearInterval(timer)
  }, [fetchData])

  const addDrill = useCallback((field, value) => {
    setDrillFilters(prev => {
      if (prev.find(f => f.field === field && f.value === value)) return prev
      return [...prev, { field, value }]
    })
  }, [])

  const removeDrill = useCallback((idx) => {
    setDrillFilters(prev => prev.filter((_, i) => i !== idx))
  }, [])

  if (loading && !data) {
    return (
      <div className="space-y-3">
        <div className="flex gap-1.5 flex-wrap">{QUICK_TIMES.map(qt => <div key={qt.value} className="h-7 w-10 bg-[#f3f4f6] dark:bg-[#2d3140] rounded-lg animate-pulse" />)}</div>
        <div className="grid grid-cols-4 gap-2.5">{[1,2,3,4].map(i => <div key={i} className="gcard p-4"><div className="h-16 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" /></div>)}</div>
        <div className="grid grid-cols-2 gap-3">{[1,2].map(i => <div key={i} className="gcard p-4"><div className="h-48 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" /></div>)}</div>
      </div>
    )
  }
  if (error && !data) {
    return (
      <div className="gcard p-6 text-center">
        <Icon name="error" size={32} className="text-amber-500 mb-2" />
        <div className="text-sm text-[#dc2626] mb-3">{error}</div>
        <button onClick={fetchData} className="gbtn-primary px-4 py-1.5">Retry</button>
      </div>
    )
  }
  if (!data) return null

  const {
    count24, count7d, count30d, byLevel, topRules, topAgents, timeline,
    categories, recent, geoData, complianceData, threatFeed, incidentMetrics, mitreMatrix
  } = data

  const sevMap = {}
  for (const b of byLevel) { const s = toSeverity(b.key); sevMap[s] = (sevMap[s] || 0) + b.doc_count }
  const sevData = SEV_ORDER.filter(s => sevMap[s]).map(s => ({ name: s, value: sevMap[s], color: SEV_LABELS[s].color }))
  const sevTotal = sevData.reduce((a, b) => a + b.value, 0)

  const timelineData = (timeline || []).slice(-24).map(b => ({
    time: new Date(b.key).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    alerts: b.doc_count || 0
  }))

  const topRulesData = (topRules || []).slice(0, 8).map(b => ({ name: b.key || `Rule ${b.key}`, count: b.doc_count }))
  const topAgentsData = (topAgents || []).slice(0, 8).map(b => ({ name: b.key || 'Unknown', count: b.doc_count }))

  const navItems = [
    { id: 'overview', label: 'Overview', icon: 'activity' },
    { id: 'threats', label: 'Threat Intel', icon: 'soc' },
    { id: 'compliance', label: 'Compliance', icon: 'compliance' },
    { id: 'mitre', label: 'MITRE ATT&CK', icon: 'table' }
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
      <div className="gcard px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <PulseDot />
          <span className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">
            <Icon name="activity" size={16} className="inline mr-1" />
            Demo Security Dashboard
          </span>
          <span className="gchip text-[10px]">{(count24 || 0).toLocaleString()} alerts (24h)</span>
        </div>
        <div className="flex items-center gap-1">
          {QUICK_TIMES.map(qt => (
            <button key={qt.value} onClick={() => setTimeRange(qt.value)}
              className={'gbtn text-[10px] px-2 py-1 ' + (timeRange === qt.value ? 'gbtn-primary' : 'gbtn-ghost')}>
              {qt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-1 px-1">
        {navItems.map(item => (
          <button key={item.id} onClick={() => setActiveView(item.id)}
            className={'px-3 py-1.5 text-[10px] rounded-lg font-medium transition-all flex items-center gap-1.5 ' +
              (activeView === item.id ? 'bg-[#EF843C] text-white shadow-sm' : 'text-[#9ca3af] hover:text-[#1a1c23] dark:hover:text-[#e4e6eb]')}>
            <Icon name={item.icon} size={12} />
            {item.label}
          </button>
        ))}
      </div>

      <DrillFilter filters={drillFilters} onRemove={removeDrill} onClear={() => setDrillFilters([])} />

      {/* ─────── OVERVIEW ─────── */}
      {activeView === 'overview' && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            <StatCard label="Total Alerts" value={count24} prev={count7d / 7} color="#EF843C" icon="chart" onClick={() => addDrill('*', '*')} />
            <StatCard label="MTTD (min)" value={incidentMetrics?.mttd} suffix="m" color="#8b5cf6" icon="activity" />
            <StatCard label="MTTR (min)" value={incidentMetrics?.mttr} suffix="m" color="#06b6d4" icon="activity" />
            <StatCard label="FP Rate" value={incidentMetrics?.fpRate} suffix="%" color="#eab308" icon="chart" />
            <StatCard label="Case Closure" value={incidentMetrics?.caseClosure} suffix="%" color="#22c55e" icon="compliance" />
            <StatCard label="Open Critical" value={incidentMetrics?.criticalOpen} color="#dc2626" icon="error" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-4 gcard p-4">
              <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] mb-3">Alert Severity</h3>
              <div className="space-y-2.5">
                {sevData.map(s => {
                  const pct = sevTotal ? Math.round((s.value / sevTotal) * 100) : 0
                  return (
                    <button key={s.name} onClick={() => addDrill('rule.level', s.name)}
                      className="w-full text-left group">
                      <div className="flex items-center justify-between text-xs mb-0.5">
                        <span className="flex items-center gap-1.5 text-[#1a1c23] dark:text-[#e4e6eb]">
                          <span className="inline-block w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                          <span className="font-medium">{s.name}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="font-semibold" style={{ color: s.color }}>{s.value.toLocaleString()}</span>
                          <span className="text-[#9ca3af] dark:text-[#6b7280] text-[10px]">({pct}%)</span>
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#f3f4f6] dark:bg-[#2d3140] rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: pct + '%', backgroundColor: s.color }} />
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="lg:col-span-8 gcard p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Alert Timeline</h3>
                <span className="text-[9px] text-[#9ca3af] dark:text-[#6b7280]">24h view</span>
              </div>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                    <defs>
                      <linearGradient id="dashGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#EF843C" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#EF843C" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                    <YAxis tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="alerts" stroke="#EF843C" strokeWidth={2} fill="url(#dashGrad)" dot={false} activeDot={{ r: 4, fill: '#EF843C', stroke: '#fff', strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="lg:col-span-1 gcard p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Alert Categories</h3>
              </div>
              <div className="h-44 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.categories.map((c, i) => ({ name: c.key, value: c.doc_count, color: CHART_COLORS[i % CHART_COLORS.length] }))}
                      cx="50%" cy="50%" innerRadius={42} outerRadius={68} dataKey="value" paddingAngle={2}>
                      {data.categories.map((c, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="#fff" strokeWidth={2}
                          onClick={() => addDrill('rule.groups', c.key)} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 justify-center">
                {data.categories.slice(0, 6).map((c, i) => (
                  <button key={i} onClick={() => addDrill('rule.groups', c.key)}
                    className="inline-flex items-center gap-1 text-[10px] text-[#6b7280] dark:text-[#9ca3af] hover:text-[#1a1c23] dark:hover:text-[#e4e6eb] transition-colors">
                    <span className="w-1.5 h-1.5 rounded-sm" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                    <span className="truncate max-w-[80px]">{c.key}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 gcard p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Geographic Distribution</h3>
              </div>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={geoData} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 70 }}>
                    <XAxis type="number" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={65} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" radius={[0, 3, 3, 0]}>
                      {geoData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="gcard">
              <div className="px-4 py-3 border-b border-[#e5e7eb] dark:border-[#2d3140]/60">
                <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Top Alert Rules</h3>
              </div>
              <div className="p-3 space-y-1.5 max-h-64 overflow-y-auto">
                {topRulesData.map((r, i) => (
                  <button key={i} onClick={() => addDrill('rule.id', r.name)}
                    className="flex items-center gap-2 w-full p-2 rounded-lg hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140]/50 transition-colors group">
                    <span className="w-4 text-center text-[#9ca3af] dark:text-[#6b7280] text-[10px] font-mono shrink-0">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs text-[#1a1c23] dark:text-[#e4e6eb] truncate">{r.name}</span>
                        <span className="shrink-0 ml-2 text-xs font-semibold text-[#EF843C]">{r.count.toLocaleString()}</span>
                      </div>
                      <div className="w-full h-1 bg-[#f3f4f6] dark:bg-[#2d3140] rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#EF843C] transition-all duration-700" style={{ width: (r.count / (topRulesData[0]?.count || 1)) * 100 + '%' }} />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="gcard">
              <div className="px-4 py-3 border-b border-[#e5e7eb] dark:border-[#2d3140]/60">
                <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Top Agents</h3>
              </div>
              <div className="p-3 space-y-1.5 max-h-64 overflow-y-auto">
                {topAgentsData.map((a, i) => (
                  <button key={i} onClick={() => addDrill('agent.name', a.name)}
                    className="flex items-center gap-2 w-full p-2 rounded-lg hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140]/50 transition-colors group">
                    <span className="w-4 text-center text-[#9ca3af] dark:text-[#6b7280] text-[10px] font-mono shrink-0">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs text-[#1a1c23] dark:text-[#e4e6eb] truncate">{a.name}</span>
                        <span className="shrink-0 ml-2 text-xs font-semibold text-[#8b5cf6]">{a.count.toLocaleString()}</span>
                      </div>
                      <div className="w-full h-1 bg-[#f3f4f6] dark:bg-[#2d3140] rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#8b5cf6] transition-all duration-700" style={{ width: (a.count / (topAgentsData[0]?.count || 1)) * 100 + '%' }} />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ─────── THREAT INTEL ─────── */}
      {activeView === 'threats' && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {threatFeed.map((item, i) => (
              <div key={i} className="gcard p-3">
                <div className="text-[10px] text-[#9ca3af] dark:text-[#6b7280] uppercase tracking-wider font-medium">{item.name}</div>
                <div className="text-2xl font-bold text-[#1a1c23] dark:text-[#e4e6eb] mt-1">{item.count}</div>
                <div className={'text-[10px] font-medium mt-0.5 ' + (item.change.startsWith('+') ? 'text-[#dc2626]' : 'text-[#16a34a]')}>
                  {item.change} vs yesterday
                </div>
              </div>
            ))}
          </div>

          <div className="gcard p-4">
            <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] mb-3">Incident Response Metrics</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Total Incidents', value: incidentMetrics.totalIncidents, color: '#EF843C' },
                { label: 'MTTD (min)', value: incidentMetrics.mttd, suffix: 'm', color: '#8b5cf6' },
                { label: 'MTTR (min)', value: incidentMetrics.mttr, suffix: 'm', color: '#06b6d4' },
                { label: 'FP Rate', value: incidentMetrics.fpRate, suffix: '%', color: '#eab308' },
                { label: 'Escalation Rate', value: incidentMetrics.escalationRate, suffix: '%', color: '#f97316' },
                { label: 'Case Closure', value: incidentMetrics.caseClosure, suffix: '%', color: '#22c55e' }
              ].map((item, i) => (
                <div key={i} className="text-center p-2">
                  <div className="text-lg font-bold" style={{ color: item.color }}>{item.value}{item.suffix || ''}</div>
                  <div className="text-[9px] text-[#9ca3af] dark:text-[#6b7280] mt-0.5">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ─────── COMPLIANCE ─────── */}
      {activeView === 'compliance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="gcard p-4">
            <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] mb-3">Compliance Score</h3>
            <div className="space-y-3">
              {complianceData.map((c, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[#1a1c23] dark:text-[#e4e6eb] font-medium">{c.name}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-[#EF843C] font-bold">{c.score}%</span>
                      <span className="text-[9px] text-[#9ca3af]">target {c.target}%</span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#f3f4f6] dark:bg-[#2d3140] rounded-full overflow-hidden relative">
                    <div className="h-full rounded-full bg-[#16a34a] transition-all duration-500" style={{ width: c.score + '%' }} />
                    <div className="absolute top-0 h-full border-r-2 border-[#dc2626] opacity-60" style={{ left: c.target + '%' }} />
                  </div>
                  {c.gap > 0 && <div className="text-[9px] text-[#dc2626] mt-0.5">{c.gap}% below target</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="gcard p-4">
            <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] mb-3">Compliance Radar</h3>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={complianceData} cx="50%" cy="50%" outerRadius="75%">
                  <PolarGrid stroke="#2d3140" />
                  <PolarAngleAxis dataKey="name" tick={{ fontSize: 9, fill: '#9ca3af' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8, fill: '#6b7280' }} />
                  <Radar name="Current Score" dataKey="score" stroke="#EF843C" fill="#EF843C" fillOpacity={0.2} />
                  <Radar name="Target" dataKey="target" stroke="#16a34a" fill="#16a34a" fillOpacity={0.1} />
                  <Tooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ─────── MITRE ATT&CK ─────── */}
      {activeView === 'mitre' && (
        <div className="gcard p-4">
          <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] mb-3">MITRE ATT&CK Coverage</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[9px] uppercase tracking-wider text-[#9ca3af] dark:text-[#6b7280] border-b border-[#e5e7eb] dark:border-[#2d3140]/50">
                  <th className="text-left py-2 px-3 font-medium">Tactic</th>
                  <th className="text-center py-2 px-3 font-medium">Detection Coverage</th>
                  <th className="text-center py-2 px-3 font-medium">Detections</th>
                  <th className="text-center py-2 px-3 font-medium">Alerts</th>
                  <th className="text-center py-2 px-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {mitreMatrix.map((m, i) => {
                  const covColor = m.coverage >= 80 ? '#16a34a' : m.coverage >= 60 ? '#eab308' : '#dc2626'
                  return (
                    <tr key={i} className={'border-b border-[#e5e7eb]/50 dark:border-[#2d3140]/30 hover:bg-[#f9fafb]/50 dark:hover:bg-[#2d3140]/30 transition-colors ' + (i % 2 === 0 ? '' : 'bg-[#f9fafb]/30 dark:bg-[#0f1117]/30')}>
                      <td className="py-2.5 px-3 font-medium text-[#1a1c23] dark:text-[#e4e6eb]">{m.tactic}</td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-[#f3f4f6] dark:bg-[#2d3140] rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all" style={{ width: m.coverage + '%', backgroundColor: covColor }} />
                          </div>
                          <span className="text-[10px] font-mono" style={{ color: covColor }}>{m.coverage}%</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center text-[#9ca3af]">{m.detections}</td>
                      <td className="py-2.5 px-3 text-center text-[#9ca3af]">{m.alerts}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={'inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full ' +
                          (m.coverage >= 80 ? 'bg-[#16a34a]/10 text-[#16a34a]' : m.coverage >= 60 ? 'bg-[#eab308]/10 text-[#eab308]' : 'bg-[#dc2626]/10 text-[#dc2626]')}>
                          {m.coverage >= 80 ? 'Strong' : m.coverage >= 60 ? 'Moderate' : 'Weak'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Alerts Footer */}
      <div className="gcard">
        <div className="px-4 py-3 border-b border-[#e5e7eb] dark:border-[#2d3140]/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Recent Alerts</h3>
              <span className="gchip text-[9px]">{recent?.length || 0}</span>
            </div>
            <PulseDot color="#EF843C" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[9px] uppercase tracking-wider text-[#9ca3af] dark:text-[#6b7280] border-b border-[#e5e7eb] dark:border-[#2d3140]/50">
                <th className="text-left py-2.5 px-4 font-medium w-20">Time</th>
                <th className="text-left py-2.5 px-3 font-medium w-10">Level</th>
                <th className="text-left py-2.5 px-3 font-medium">Rule ID</th>
                <th className="text-left py-2.5 px-3 font-medium hidden sm:table-cell">Agent</th>
                <th className="text-left py-2.5 px-3 font-medium hidden md:table-cell">Description</th>
              </tr>
            </thead>
            <tbody>
              {(recent || []).slice(0, 6).map((r, i) => {
                const lv = parseInt(r.rule?.level) || 0
                const badgeCls = lv >= 15 ? 'badge-critical' : lv >= 12 ? 'badge-high' : lv >= 7 ? 'badge-medium' : lv >= 1 ? 'badge-low' : 'badge-info'
                return (
                  <tr key={r._id || i} className={'border-b border-[#e5e7eb]/50 dark:border-[#2d3140]/30 hover:bg-[#f9fafb]/50 dark:hover:bg-[#2d3140]/30 transition-colors ' + (i % 2 === 0 ? '' : 'bg-[#f9fafb]/30 dark:bg-[#0f1117]/30')}>
                    <td className="py-2.5 px-4 whitespace-nowrap text-[#6b7280] dark:text-[#9ca3af] text-[10px]">
                      {r['@timestamp'] ? new Date(r['@timestamp']).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={'text-[10px] badge ' + badgeCls}>{lv}</span>
                    </td>
                    <td className="py-2.5 px-3 text-[#EF843C]">{r.rule?.id || '--'}</td>
                    <td className="py-2.5 px-3 hidden sm:table-cell text-[#1a1c23] dark:text-[#e4e6eb]">{r.agent?.name || '--'}</td>
                    <td className="py-2.5 px-3 hidden md:table-cell text-[#6b7280] dark:text-[#9ca3af] truncate max-w-[200px]">{r.rule?.description || '--'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-[#9ca3af] dark:text-[#6b7280] pt-1">
        <div className="flex items-center gap-2">
          <PulseDot color="#EF843C" />
          <span>Demo Dashboard &middot; 60s auto-refresh</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Last: {lastUpdated.toLocaleTimeString()}</span>
          <button onClick={fetchData} className="gbtn-ghost gap-1 inline-flex items-center">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 4v6h6M23 20v-6h-6" /><path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>
    </motion.div>
  )
}
