import React, { useState } from 'react'

const COMMON_FIELDS = [
  'rule.level', 'rule.id', 'rule.description', 'rule.groups',
  'agent.name', 'agent.id', 'agent.ip', 'agent.os.name',
  'srcip', 'dstip', 'srcport', 'dstport', 'protocol'
]

const OPERATORS = ['is', 'is not', 'is greater than', 'is less than', 'contains', 'exists', 'does not exist']

export default function FilterBuilder({ filters = [], onAdd, onRemove, onChange }) {
  const [field, setField] = useState('')
  const [op, setOp] = useState('is')
  const [value, setValue] = useState('')
  const [match, setMatch] = useState('and')

  const handleAdd = () => {
    if (!field) return
    onAdd({ field, operator: op, value, id: Date.now() })
    setValue('')
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1">
        <span className="text-[9px] text-[#9ca3af]">Match:</span>
        <select value={match} onChange={e => setMatch(e.target.value)}
          className="text-[9px] bg-transparent border border-[#e5e7eb] dark:border-[#2d3140] rounded px-1 py-0.5">
          <option value="and">ALL</option>
          <option value="or">ANY</option>
        </select>
      </div>

      {filters.map((f, i) => (
        <div key={f.id || i} className="flex items-center gap-1 bg-[#f9fafb] dark:bg-[#0f1117] rounded px-2 py-1 text-[10px]">
          <span className="font-medium text-[#EF843C]">{f.field}</span>
          <span className="text-[#9ca3af]">{f.operator}</span>
          <span className="text-[#1a1c23] dark:text-[#e4e6eb]">{f.value}</span>
          <button onClick={() => onRemove(i)} className="ml-auto text-[#9ca3af] hover:text-[#dc2626]">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
      ))}

      <div className="flex gap-1">
        <select value={field} onChange={e => setField(e.target.value)}
          className="ginput text-[9px] px-1 py-1 flex-1 min-w-0">
          <option value="">Field...</option>
          {COMMON_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        <select value={op} onChange={e => setOp(e.target.value)}
          className="ginput text-[9px] px-1 py-1 w-20">
          {OPERATORS.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <input value={value} onChange={e => setValue(e.target.value)}
          placeholder="Value" className="ginput text-[9px] px-1 py-1 w-20"
          onKeyDown={e => e.key === 'Enter' && handleAdd()} />
        <button onClick={handleAdd} className="gbtn-primary text-[9px] px-1.5 py-1">+</button>
      </div>
    </div>
  )
}
