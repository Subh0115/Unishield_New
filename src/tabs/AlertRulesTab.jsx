import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { notificationsApi } from '../services/notificationsApi'
import { useToast } from '../context/ToastContext'
import { Icon } from '../utils/icons'

const SEVERITIES = ['info', 'low', 'medium', 'high', 'critical']
const SEV_COLORS = { info: '#2563eb', low: '#16a34a', medium: '#ca8a04', high: '#ea580c', critical: '#dc2626' }
const OPERATORS = [
  { value: 'eq', label: 'Equals' },
  { value: 'neq', label: 'Not Equals' },
  { value: 'gt', label: 'Greater Than' },
  { value: 'gte', label: 'Greater or Equal' },
  { value: 'lt', label: 'Less Than' },
  { value: 'lte', label: 'Less or Equal' },
  { value: 'contains', label: 'Contains' },
  { value: 'regex', label: 'Matches Regex' }
]

function ConditionRow({ cond, index, onChange, onRemove }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <select value={cond.field || ''} onChange={e => onChange(index, { ...cond, field: e.target.value })}
        className="ginput px-2 py-1 text-[10px] w-32">
        <option value="">Select field…</option>
        <option value="rule.level">Rule Level</option>
        <option value="rule.id">Rule ID</option>
        <option value="agent.name">Agent Name</option>
        <option value="agent.id">Agent ID</option>
        <option value="data.title">Alert Title</option>
        <option value="data.severity">Severity</option>
        <option value="location">Location</option>
      </select>
      <select value={cond.operator || 'eq'} onChange={e => onChange(index, { ...cond, operator: e.target.value })}
        className="ginput px-2 py-1 text-[10px] w-24">
        {OPERATORS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <input value={cond.value || ''} onChange={e => onChange(index, { ...cond, value: e.target.value })}
        placeholder="value" className="ginput px-2 py-1 text-[10px] w-28" />
      <button onClick={() => onRemove(index)} className="p-1 text-[#dc2626] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] rounded">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  )
}

export default function AlertRulesTab() {
  const { success, error: showError } = useToast()
  const [rules, setRules] = useState([])
  const [channels, setChannels] = useState([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [r, c] = await Promise.all([notificationsApi.getAlertRules(), notificationsApi.getChannels()])
      setRules(Array.isArray(r) ? r : (r?.rules || r?.data || []))
      setChannels(Array.isArray(c) ? c : (c?.channels || c?.data || []))
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSave = async () => {
    if (!edit?.name) { showError('Name is required'); return }
    try {
      if (edit.id) {
        await notificationsApi.updateAlertRule(edit.id, edit)
        success('Alert rule updated')
      } else {
        await notificationsApi.createAlertRule(edit)
        success('Alert rule created')
      }
      setEdit(null)
      load()
    } catch (e) { showError(e.message) }
  }

  const handleDelete = async (id) => {
    try { await notificationsApi.deleteAlertRule(id); success('Alert rule deleted'); load() }
    catch (e) { showError(e.message) }
  }

  const toggleEnabled = async (rule) => {
    try { await notificationsApi.updateAlertRule(rule.id, { enabled: !rule.enabled }); load() }
    catch (e) { showError(e.message) }
  }

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>

  if (edit !== null) {
    const isNew = !edit.id
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3 max-w-3xl">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{isNew ? 'New' : 'Edit'} Alert Rule</h2>
          <button onClick={() => setEdit(null)} className="gbtn-ghost text-xs">{'\u2190'} Back</button>
        </div>
        <div className="gcard p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Name</div>
              <input value={edit.name || ''} onChange={e => setEdit({ ...edit, name: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs" placeholder="Alert rule name" />
            </div>
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Severity</div>
              <select value={edit.severity || 'high'} onChange={e => setEdit({ ...edit, severity: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs">
                {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Description</div>
            <textarea value={edit.description || ''} onChange={e => setEdit({ ...edit, description: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-[10px] resize-none" rows={2} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-[9px] text-[#9ca3af] uppercase">Conditions</div>
              <button onClick={() => setEdit({ ...edit, conditions: [...(edit.conditions || []), { field: 'rule.level', operator: 'gte', value: '10' }] })}
                className="gbtn-ghost text-[9px] px-2 py-0.5">+ Add Condition</button>
            </div>
            <div className="space-y-1.5">
              {(edit.conditions || []).map((c, i) => (
                <ConditionRow key={i} index={i} cond={c}
                  onChange={(idx, updated) => {
                    const next = [...(edit.conditions || [])]
                    next[idx] = updated
                    setEdit({ ...edit, conditions: next })
                  }}
                  onRemove={(idx) => setEdit({ ...edit, conditions: (edit.conditions || []).filter((_, j) => j !== idx) })} />
              ))}
            </div>
          </div>
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Notify Channels</div>
            <div className="flex flex-wrap gap-2">
              {channels.filter(c => c.enabled).map(ch => (
                <label key={ch.id} className="flex items-center gap-1.5 text-xs cursor-pointer">
                  <input type="checkbox" checked={(edit.channel_ids || []).includes(ch.id)}
                    onChange={e => {
                      const ids = edit.channel_ids || []
                      setEdit({ ...edit, channel_ids: e.target.checked ? [...ids, ch.id] : ids.filter(id => id !== ch.id) })
                    }}
                    className="accent-[#EF843C]" />
                  {ch.name}
                </label>
              ))}
              {channels.filter(c => c.enabled).length === 0 && <span className="text-[10px] text-[#9ca3af]">No channels — create one in Channels tab</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Cooldown (seconds)</div>
              <input type="number" value={edit.cooldown || 300} onChange={e => setEdit({ ...edit, cooldown: parseInt(e.target.value) || 300 })}
                className="ginput w-full px-3 py-1.5 text-xs" min={0} />
            </div>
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
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Alert Rules</h2>
          <span className="text-[10px] text-[#9ca3af]">{rules.length} rules</span>
        </div>
        <button onClick={() => setEdit({ conditions: [], channel_ids: [], cooldown: 300, severity: 'high', enabled: true })}
          className="gbtn-primary text-xs px-3 py-1.5">+ New Rule</button>
      </div>
      {rules.length === 0 ? (
        <div className="gcard p-8 text-center">
          <Icon name="empty" size={36} className="text-[#9ca3af] mb-3" />
          <div className="text-sm text-[#9ca3af] mb-1">No alert rules yet</div>
          <div className="text-[10px] text-[#6b7280] mb-4">Create rules to get notified when conditions are met</div>
          <button onClick={() => setEdit({ conditions: [], channel_ids: [], cooldown: 300, severity: 'high', enabled: true })}
            className="gbtn-primary text-xs px-4 py-1.5">Create Rule</button>
        </div>
      ) : (
        <div className="space-y-1.5">
          {rules.map((rule, i) => (
            <motion.div key={rule.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="gcard px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <button onClick={() => toggleEnabled(rule)}
                  className={`w-7 h-4 rounded-full transition-colors relative shrink-0 ${rule.enabled ? 'bg-[#EF843C]' : 'bg-[#d1d5db] dark:bg-[#4a4d5e]'}`}>
                  <div className={`w-3 h-3 bg-white rounded-full shadow absolute top-0.5 transition-transform ${rule.enabled ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] truncate">{rule.name}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-medium" style={{ backgroundColor: SEV_COLORS[rule.severity] + '20', color: SEV_COLORS[rule.severity] }}>{rule.severity}</span>
                  </div>
                  <div className="text-[9px] text-[#9ca3af] mt-0.5">
                    {(rule.conditions || []).length} condition{(rule.conditions || []).length !== 1 ? 's' : ''}
                    {(rule.channel_ids || []).length > 0 && ` · ${rule.channel_ids.length} channel${rule.channel_ids.length !== 1 ? 's' : ''}`}
                    {rule.cooldown > 0 && ` · ${rule.cooldown}s cooldown`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => setEdit(rule)} className="gbtn-ghost text-[9px] px-2 py-0.5">Edit</button>
                <button onClick={() => handleDelete(rule.id)} className="gbtn-ghost text-[9px] px-2 py-0.5 text-[#dc2626]">Delete</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
