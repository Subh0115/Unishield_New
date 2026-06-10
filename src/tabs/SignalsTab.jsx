import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { enterpriseApi } from '../services/enterpriseApi'
import { notificationsApi } from '../services/notificationsApi'
import { useToast } from '../context/ToastContext'
import { Icon } from '../utils/icons'

const OPERATORS = ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'contains', 'regex']

export default function SignalsTab() {
  const { success, error: showError } = useToast()
  const [rules, setRules] = useState([])
  const [signals, setSignals] = useState([])
  const [selectedRuleId, setSelectedRuleId] = useState('')
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState(null)

  const loadRules = async () => {
    try {
      const r = await notificationsApi.getAlertRules()
      const rulesArr = Array.isArray(r) ? r : (r?.rules || r?.data || [])
      setRules(rulesArr)
      if (!selectedRuleId && rulesArr.length > 0) setSelectedRuleId(rulesArr[0].id)
    } catch {}
  }

  const loadSignals = async () => {
    if (!selectedRuleId) { setSignals([]); return }
    try { const sg = await enterpriseApi.getSignals(selectedRuleId); setSignals(Array.isArray(sg) ? sg : (sg?.signals || sg?.data || [])) }
    catch {}
  }

  useEffect(() => { (async () => { setLoading(true); await loadRules(); setLoading(false) })() }, [])
  useEffect(() => { loadSignals() }, [selectedRuleId])

  const handleSave = async () => {
    if (!edit?.name) { showError('Name is required'); return }
    try {
      if (edit.id) { await enterpriseApi.updateSignal(edit.id, edit); success('Signal updated') }
      else { await enterpriseApi.createSignal({ ...edit, rule_id: selectedRuleId }); success('Signal created') }
      setEdit(null); loadSignals()
    } catch (e) { showError(e.message) }
  }

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>

  const selectedRule = rules.find(r => r.id === selectedRuleId)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="gcard px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Signal Scoring</h2>
          <span className="text-[10px] text-[#9ca3af]">Configure signal weights for alert confidence scoring</span>
        </div>
        <select value={selectedRuleId} onChange={e => setSelectedRuleId(e.target.value)}
          className="ginput px-3 py-1.5 text-xs w-48">
          {rules.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>

      {selectedRule && (
        <div className="gcard p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Signals for: {selectedRule.name}</div>
            <button onClick={() => setEdit({ weight: 1.0, operator: 'eq', value: '', enabled: true, field_name: 'rule.level' })}
              className="gbtn-primary text-[9px] px-2 py-1">+ Add Signal</button>
          </div>
          <div className="text-[10px] text-[#9ca3af] bg-[#f3f4f6] dark:bg-[#2d3140] rounded-lg px-3 py-2">
            Signal score = sum of all matching signal weights. Score &gt; 10 = high confidence, &gt; 5 = medium, &gt; 1 = low
          </div>
          <div className="space-y-1">
            {signals.map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140]">
                <div className="flex items-center gap-3 text-xs">
                  <button onClick={() => enterpriseApi.updateSignal(s.id, { enabled: !s.enabled }).then(loadSignals)}
                    className={`w-6 h-3.5 rounded-full transition-colors relative ${s.enabled ? 'bg-[#EF843C]' : 'bg-[#d1d5db]'}`}>
                    <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-0.5 transition-transform ${s.enabled ? 'translate-x-3' : 'translate-x-0.5'}`} />
                  </button>
                  <span className="font-medium text-[#1a1c23] dark:text-[#e4e6eb]">{s.name || s.field_name}</span>
                  <span className="text-[#9ca3af]">{s.field_name} {s.operator} "{s.value}"</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#EF843C]">x{s.weight}</span>
                  <button onClick={() => setEdit(s)} className="gbtn-ghost text-[9px] px-1.5 py-0.5">Edit</button>
                  <button onClick={() => enterpriseApi.deleteSignal(s.id).then(loadSignals)}
                    className="gbtn-ghost text-[9px] px-1.5 py-0.5 text-[#dc2626]">Del</button>
                </div>
              </motion.div>
            ))}
            {signals.length === 0 && <div className="text-[10px] text-[#9ca3af] text-center py-4">No signals — click "Add Signal" to start scoring</div>}
          </div>
        </div>
      )}

      {edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center" onClick={() => setEdit(null)}>
          <div className="gcard w-[420px] p-4 space-y-3 z-10" onClick={e => e.stopPropagation()}>
            <div className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{edit.id ? 'Edit' : 'New'} Signal</div>
            <div className="space-y-3">
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Name</div>
                <input value={edit.name || ''} onChange={e => setEdit({ ...edit, name: e.target.value })}
                  className="ginput w-full px-3 py-1.5 text-xs" placeholder="e.g. High Rule Level" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Field</div>
                  <input value={edit.field_name || ''} onChange={e => setEdit({ ...edit, field_name: e.target.value })}
                    className="ginput w-full px-3 py-1.5 text-xs" placeholder="rule.level" />
                </div>
                <div>
                  <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Operator</div>
                  <select value={edit.operator || 'eq'} onChange={e => setEdit({ ...edit, operator: e.target.value })}
                    className="ginput w-full px-3 py-1.5 text-xs">
                    {OPERATORS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Value</div>
                  <input value={edit.value || ''} onChange={e => setEdit({ ...edit, value: e.target.value })}
                    className="ginput w-full px-3 py-1.5 text-xs" placeholder="10" />
                </div>
              </div>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Weight</div>
                <input type="number" step="0.1" value={edit.weight || 1.0} onChange={e => setEdit({ ...edit, weight: parseFloat(e.target.value) || 1.0 })}
                  className="ginput w-full px-3 py-1.5 text-xs" />
                <div className="text-[8px] text-[#9ca3af] mt-0.5">Higher weight = stronger signal. Weights are summed for total score.</div>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={handleSave} className="gbtn-primary text-xs px-4 py-1.5">Save</button>
              <button onClick={() => setEdit(null)} className="gbtn-ghost text-xs px-3 py-1.5">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}
