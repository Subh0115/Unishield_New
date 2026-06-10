import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { enterpriseApi } from '../services/enterpriseApi'
import { useToast } from '../context/ToastContext'
import { Icon } from '../utils/icons'

const SEV_COLORS = { critical: '#dc2626', high: '#ea580c', medium: '#ca8a04', low: '#16a34a', info: '#2563eb' }
const REC_TYPE_COLORS = { noise: '#dc2626', spike: '#ea580c', coverage: '#2563eb', top_agent: '#ca8a04', setup: '#7c3aed', signal: '#06b6d4' }

function TimelineChart({ data }) {
  if (!data || data.length === 0) return <div className="text-[10px] text-[#9ca3af] text-center py-4">No data</div>
  const max = Math.max(...data.map(d => d.cnt), 1)
  return (
    <div className="flex items-end gap-0.5 h-20">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-0.5" title={`${d.day || d.hour}: ${d.cnt}`}>
          <div className="w-full bg-[#EF843C] rounded-t transition-all hover:bg-[#d9742a]" style={{ height: `${(d.cnt / max) * 100}%`, minHeight: d.cnt > 0 ? 2 : 0 }} />
        </div>
      ))}
    </div>
  )
}

export default function AnalysisTab() {
  const { success, error: showError } = useToast()
  const [reports, setReports] = useState([])
  const [timeline, setTimeline] = useState(null)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [detail, setDetail] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [r, t] = await Promise.all([
        enterpriseApi.getAnalysisReports(),
        enterpriseApi.getTimeline(7)
      ])
      setReports(Array.isArray(r) ? r : (r?.reports || r?.data || []))
      setTimeline(t || null)
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleRunAnalysis = async () => {
    setRunning(true)
    try {
      const result = await enterpriseApi.runAnalysis()
      success('Analysis complete')
      load()
      if (result?.report) setDetail(result)
    } catch (e) { showError(e.message) }
    setRunning(false)
  }

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>

  if (detail) return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setDetail(null)} className="gbtn-ghost text-xs">{'\u2190'} Back</button>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{detail.report?.title || 'Analysis'}</h2>
        </div>
        <button onClick={() => enterpriseApi.deleteAnalysisReport(detail.report?.id).then(() => { setDetail(null); load() })}
          className="gbtn-ghost text-xs text-[#dc2626]">Delete</button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="gcard p-4">
          <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Alert Summary</div>
          <div className="space-y-2">
            {detail.summary?.bySeverity?.map(s => (
              <div key={s.key} className="flex items-center justify-between text-xs">
                <span style={{ color: SEV_COLORS[s.key] || '#9ca3af' }}>{s.key}</span>
                <span className="font-semibold">{s.cnt}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="gcard p-4">
          <div className="text-[9px] text-[#9ca3af] uppercase mb-2">By Source</div>
          <div className="space-y-2">
            {detail.summary?.bySource?.map(s => (
              <div key={s.key} className="flex items-center justify-between text-xs">
                <span>{s.key}</span>
                <span className="font-semibold">{s.cnt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="gcard p-4">
        <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Recommendations</div>
        <div className="space-y-2">
          {(detail.recommendations || []).map((r, i) => (
            <div key={i} className={`px-3 py-2 rounded-lg text-[10px] border-l-2`}
              style={{ borderColor: REC_TYPE_COLORS[r.type] || '#9ca3af', backgroundColor: (REC_TYPE_COLORS[r.type] || '#9ca3af') + '08' }}>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{r.title}</span>
                <span className="text-[9px] px-1 py-0.5 rounded" style={{ backgroundColor: (SEV_COLORS[r.severity] || '#9ca3af') + '20', color: SEV_COLORS[r.severity] || '#9ca3af' }}>{r.severity}</span>
              </div>
              <div className="text-[#6b7280] mt-0.5">{r.description}</div>
            </div>
          ))}
          {(detail.recommendations || []).length === 0 && <div className="text-[10px] text-[#9ca3af]">No recommendations — system looks healthy</div>}
        </div>
      </div>
    </motion.div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="gcard px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Analysis & Recommendations</h2>
          <span className="text-[10px] text-[#9ca3af]">{reports.length} reports · {timeline?.total || 0} alerts in 7 days</span>
        </div>
        <button onClick={handleRunAnalysis} disabled={running}
          className="gbtn-primary text-xs px-3 py-1.5 flex items-center gap-1">
          {running ? <><Icon name="loading" size={10} /> Running...</> : 'Run Analysis'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="gcard p-4 col-span-2">
          <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Alert Timeline (7 days)</div>
          <TimelineChart data={timeline?.byDay} />
          <div className="flex justify-between text-[8px] text-[#9ca3af] mt-1">
            {(timeline?.byDay || []).slice(0, 7).map(d => <span key={d.day}>{d.day?.slice(5)}</span>)}
          </div>
        </div>
        <div className="space-y-3">
          <div className="gcard p-4">
            <div className="text-[9px] text-[#9ca3af] uppercase mb-2">By Severity</div>
            <div className="space-y-1.5">
              {(timeline?.bySeverity || []).map(s => (
                <div key={s.key} className="flex items-center justify-between text-xs">
                  <span style={{ color: SEV_COLORS[s.key] || '#9ca3af' }}>{s.key}</span>
                  <span className="font-semibold">{s.cnt}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="gcard p-4">
            <div className="text-[9px] text-[#9ca3af] uppercase mb-2">By Source</div>
            <div className="space-y-1.5">
              {(timeline?.bySource || []).map(s => (
                <div key={s.key} className="flex items-center justify-between text-xs">
                  <span>{s.key}</span>
                  <span className="font-semibold">{s.cnt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="gcard p-4">
        <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Hourly Distribution</div>
        <TimelineChart data={timeline?.byHour} />
        <div className="flex justify-between text-[8px] text-[#9ca3af] mt-1">
          {['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:00'].map(h => <span key={h}>{h}</span>)}
        </div>
      </div>

      <div className="gcard p-4">
        <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Past Reports</div>
        {reports.length === 0 ? (
          <div className="text-[10px] text-[#9ca3af] text-center py-4">No reports yet — click "Run Analysis"</div>
        ) : (
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {reports.map(r => (
              <div key={r.id} className="flex items-center justify-between px-3 py-1.5 text-[10px] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] rounded cursor-pointer"
                onClick={() => enterpriseApi.getAnalysisReport(r.id).then(d => setDetail({ report: r, summary: d.summary ? JSON.parse(typeof d.summary === 'string' ? d.summary : '{}') : {}, recommendations: d.recommendations || [] }))}>
                <div className="flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#EF843C" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                    <line x1="9" y1="15" x2="15" y2="15"/>
                  </svg>
                  <span className="text-[#1a1c23] dark:text-[#e4e6eb]">{r.title}</span>
                </div>
                <span className="text-[#9ca3af]">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
