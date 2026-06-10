import React, { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { api } from '../api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import GeoMapChart from '../components/charts/GeoMapChart'

const BarTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="bg-white dark:bg-[#1a1d27] border border-[#e5e7eb] dark:border-[#2d3140] rounded-lg px-3 py-2 text-[11px] shadow-xl">
      <div className="font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{d.payload.name}</div>
      <div className="text-[#6b7280]">{d.value?.toLocaleString()} alerts</div>
    </div>
  )
}

export default function GeoTab() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('value')

  useEffect(() => {
    ;(async () => {
      try {
        const d = await api('geo', { index: 'unishield360-alerts-4.x-*', field: 'GeoLocation.country_name', size: 50 })
        const items = (d.buckets || d.results || []).map(b => ({
          name: b.key || b.country || 'Unknown',
          key: b.key || b.country || 'XX',
          value: b.doc_count || b.count || 0
        }))
        setData(items)
      } catch { setData([]) }
      finally { setLoading(false) }
    })()
  }, [])

  const filtered = useMemo(() => {
    let items = [...data]
    if (search) {
      const q = search.toLowerCase()
      items = items.filter(d => d.name.toLowerCase().includes(q) || d.key.toLowerCase().includes(q))
    }
    if (sortBy === 'value') items.sort((a, b) => b.value - a.value)
    else if (sortBy === 'name') items.sort((a, b) => a.name.localeCompare(b.name))
    return items
  }, [data, search, sortBy])

  const totalAlerts = useMemo(() => data.reduce((s, d) => s + d.value, 0), [data])
  const topCountry = data.length > 0 ? data[0] : null

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-6 w-48 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-72 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" />
          <div className="h-72 bg-[#f3f4f6] dark:bg-[#2d3140] rounded animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      {/* Header */}
      <div className="gcard px-4 py-3 bg-gradient-to-r from-[#EF843C]/10 to-transparent">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-[#1a1c23] dark:text-[#e4e6eb]">Geo Intelligence</h1>
            <p className="text-[10px] text-[#9ca3af] mt-0.5">
              {totalAlerts.toLocaleString()} alerts from {data.length} countries
              {topCountry ? ` - Top: ${topCountry.name} (${topCountry.value.toLocaleString()})` : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Treemap + Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2 gcard p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">Geographic Distribution</span>
            <span className="text-[9px] text-[#6b7280]">{data.length} regions</span>
          </div>
          <div className="h-72">
            <GeoMapChart data={filtered} />
          </div>
        </div>

        <div className="gcard p-3">
          <span className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-2">Top Regions</span>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filtered.slice(0, 10)} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 36 }}>
                <XAxis type="number" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 8, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={32} />
                <Tooltip content={<BarTooltip />} />
                <Bar dataKey="value" fill="#EF843C" radius={[0, 3, 3, 0]} maxBarSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Search + Sort Controls */}
      <div className="gcard px-3 py-2 flex items-center gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search countries..."
          className="ginput text-[10px] px-2 py-1.5 flex-1 min-w-0" />
        <select value={sortBy} onChange={e => setSortBy(e.target.value)}
          className="ginput text-[10px] px-2 py-1.5">
          <option value="value">Sort by alerts</option>
          <option value="name">Sort by name</option>
        </select>
        <span className="text-[10px] text-[#9ca3af] whitespace-nowrap">{filtered.length} of {data.length}</span>
      </div>

      {/* Country Cards */}
      {filtered.length === 0 ? (
        <div className="gcard p-6 text-center">
          <div className="text-xs text-[#9ca3af] mb-1">No matching countries</div>
          <div className="text-[10px] text-[#6b7280]">Try adjusting your search</div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
          {filtered.map((d, i) => (
            <motion.div key={d.key || i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
              className="gcard p-2.5 hover:shadow-md transition-all cursor-default">
              <div className="text-[13px] font-bold text-[#1a1c23] dark:text-[#e4e6eb]">{d.key || d.name}</div>
              <div className="text-[9px] text-[#6b7280] mt-0.5">{d.name}</div>
              <div className="text-xs font-semibold text-[#EF843C] mt-1">{d.value.toLocaleString()}</div>
              <div className="w-full h-1 bg-[#f3f4f6] dark:bg-[#2d3140] rounded-full mt-1 overflow-hidden">
                <div className="h-full bg-[#EF843C] rounded-full transition-all" style={{ width: `${Math.min(100, (d.value / (data[0]?.value || 1)) * 100)}%` }} />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
