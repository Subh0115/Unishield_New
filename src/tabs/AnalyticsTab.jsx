import React, { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { api } from '../api'
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const DIMENSIONS = [
  { id: 'timeline', label: 'Timeline', icon: 'activity', type: 'timeline' },
  { id: 'severity', label: 'Severity', icon: 'alert-triangle', type: 'categories' },
  { id: 'agents', label: 'Top Agents', icon: 'monitor', type: 'agents' },
  { id: 'rules', label: 'Top Rules', icon: 'file-text', type: 'rules' },
  { id: 'categories', label: 'Categories', icon: 'pie-chart', type: 'categories' },
]

const PIE_COLORS = ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#2563eb', '#7c3aed', '#06b6d4', '#f97316']

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg px-3 py-2 text-[11px] shadow-xl">
      <div className="text-[#9ca3af] dark:text-[#6b7280] mb-1">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: p.color }} />
          <span style={{ color: p.color }}>{p.name}: <span className="font-semibold text-[#1a1c23] dark:text-white">{p.value?.toLocaleString()}</span></span>
        </div>
      ))}
    </div>
  )
}

export default function AnalyticsTab() {
  const [dimension, setDimension] = useState('timeline')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('now-24h')
  const [chartType, setChartType] = useState('auto')

  const fetchData = async (dim) => {
    setLoading(true)
    try {
      const dimConfig = DIMENSIONS.find(d => d.id === dim)
      const mockType = dimConfig?.type || 'categories'
      const points = dim === 'timeline' ? 24 : 10
      const d = await api('mock/dashboard-data', { type: mockType, points })
      setData(Array.isArray(d) ? d : (d?.data || []))
    } catch { setData([]) }
    setLoading(false)
  }

  useEffect(() => {
    fetchData(dimension)
  }, [dimension])

  const total = useMemo(() => data.reduce((s, d) => s + (d.value || 0), 0), [data])
  const avg = data.length > 0 ? Math.round(total / data.length) : 0
  const maxItem = data.length > 0 ? data.reduce((a, b) => (a.value || 0) > (b.value || 0) ? a : b) : null

  const renderChart = () => {
    if (loading) {
      return (
        <div className="h-72 flex items-center justify-center">
          <svg className="w-5 h-5 animate-spin text-[#9ca3af]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="40" />
          </svg>
        </div>
      )
    }

    if (!data.length) {
      return <div className="h-72 flex items-center justify-center text-[10px] text-[#9ca3af]">No data</div>
    }

    if (dimension === 'severity' || dimension === 'categories') {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-72">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value" nameKey="name">
                {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="transparent" />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
            </PieChart>
          </ResponsiveContainer>
          <ResponsiveContainer>
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="value" radius={[3, 3, 0, 0]} maxBarSize={40}>
                {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )
    }

    if (dimension === 'timeline') {
      return (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF843C" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF843C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                tickFormatter={v => new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} />
              <YAxis tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />
              <Tooltip content={<ChartTooltip />} labelFormatter={v => new Date(v).toLocaleString()} />
              <Area type="monotone" dataKey="value" stroke="#EF843C" strokeWidth={2} fill="url(#areaGrad)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )
    }

    return (
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 8, right: 8, bottom: 0, left: data.some(d => d.name?.length > 12) ? 80 : 60 }}>
            <XAxis type="number" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 8, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={data.some(d => d.name?.length > 12) ? 80 : 60} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="value" fill="#EF843C" radius={[0, 3, 3, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      {/* Header */}
      <div className="gcard px-4 py-3 bg-gradient-to-r from-[#EF843C]/10 to-transparent">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-[#1a1c23] dark:text-[#e4e6eb]">Analytics</h1>
            <p className="text-[10px] text-[#9ca3af] mt-0.5">Multi-dimensional alert analysis</p>
          </div>
          <select value={timeRange} onChange={e => setTimeRange(e.target.value)}
            className="ginput text-[10px] px-2 py-1.5">
            <option value="now-15m">Last 15 minutes</option>
            <option value="now-1h">Last 1 hour</option>
            <option value="now-6h">Last 6 hours</option>
            <option value="now-24h">Last 24 hours</option>
            <option value="now-7d">Last 7 days</option>
            <option value="now-30d">Last 30 days</option>
          </select>
        </div>
      </div>

      {/* Dimension Tabs */}
      <div className="gcard px-2 py-1.5 flex items-center gap-1 overflow-x-auto">
        {DIMENSIONS.map(d => (
          <button key={d.id} onClick={() => setDimension(d.id)}
            className={`text-[10px] px-2.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
              dimension === d.id
                ? 'bg-[#EF843C]/10 text-[#EF843C] dark:text-[#EF843C] dark:bg-[#EF843C]/10'
                : 'text-[#5f6368] dark:text-[#9aa0b0] hover:bg-[#f1f3f4] dark:hover:bg-[#2a3042]'
            }`}>
            {d.label}
          </button>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { label: 'Total Events', value: total, color: '#EF843C' },
          { label: 'Average', value: avg, color: '#8b5cf6' },
          { label: 'Peak Value', value: maxItem?.value || 0, color: '#06b6d4' },
          { label: 'Data Points', value: data.length, color: '#22c55e' },
        ].map((stat, i) => (
          <div key={i} className="gcard p-2.5">
            <div className="text-[9px] text-[#9ca3af] uppercase tracking-wider">{stat.label}</div>
            <div className="text-lg font-bold mt-0.5" style={{ color: stat.color }}>{stat.value.toLocaleString()}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="gcard p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">
            {DIMENSIONS.find(d => d.id === dimension)?.label} Distribution
          </span>
          {!loading && data.length > 0 && (
            <span className="text-[9px] text-[#6b7280]">{data.length} items</span>
          )}
        </div>
        {renderChart()}
      </div>

      {/* Raw Data Table */}
      {!loading && data.length > 0 && (
        <div className="gcard p-3">
          <div className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-2">Data</div>
          <div className="max-h-40 overflow-y-auto">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="text-[9px] uppercase tracking-wider text-[#9ca3af] border-b border-[#e5e7eb] dark:border-[#2d3140]/50">
                  <th className="text-left py-1.5 px-2 font-medium">Name</th>
                  <th className="text-right py-1.5 px-2 font-medium">Count</th>
                  <th className="text-right py-1.5 px-2 font-medium">%</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d, i) => (
                  <tr key={i} className="border-b border-[#e5e7eb]/30 dark:border-[#2d3140]/20 hover:bg-[#f9fafb]/50 dark:hover:bg-[#2d3140]/30 transition-colors">
                    <td className="py-1 px-2 text-[#1a1c23] dark:text-[#e4e6eb]">{d.name || d.time || '-'}</td>
                    <td className="py-1 px-2 text-right text-[#EF843C] font-medium">{(d.value || 0).toLocaleString()}</td>
                    <td className="py-1 px-2 text-right text-[#9ca3af]">{total > 0 ? ((d.value / total) * 100).toFixed(1) : '0.0'}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  )
}
