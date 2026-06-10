import React, { useState, useEffect } from 'react'
import useVisualizationStore from '../../store/visualizationStore'
import { api } from '../../api'

const FALLBACK_FIELDS = [
  { name: 'rule.level', type: 'number', category: 'Rule' },
  { name: 'rule.id', type: 'string', category: 'Rule' },
  { name: 'rule.description', type: 'string', category: 'Rule' },
  { name: 'rule.groups', type: 'string', category: 'Rule' },
  { name: 'agent.name', type: 'string', category: 'Agent' },
  { name: 'agent.id', type: 'string', category: 'Agent' },
  { name: 'agent.ip', type: 'ip', category: 'Agent' },
  { name: 'agent.status', type: 'string', category: 'Agent' },
  { name: 'agent.os.name', type: 'string', category: 'Agent' },
  { name: 'srcip', type: 'ip', category: 'Network' },
  { name: 'dstip', type: 'ip', category: 'Network' },
  { name: 'srcport', type: 'number', category: 'Network' },
  { name: 'dstport', type: 'number', category: 'Network' },
  { name: 'protocol', type: 'string', category: 'Network' },
  { name: 'location', type: 'string', category: 'Location' },
  { name: 'rule.mitre.id', type: 'string', category: 'Threat' },
  { name: 'rule.mitre.technique', type: 'string', category: 'Threat' }
]

const OPERATORS = {
  string: ['is', 'is not', 'contains', 'starts with', 'ends with', 'exists', 'does not exist', 'is one of'],
  number: ['is', 'is not', 'is greater than', 'is less than', 'is between', 'exists', 'does not exist'],
  ip: ['is', 'is not', 'is in subnet', 'exists', 'does not exist']
}

const TRANSFORMATION_TYPES = [
  { id: 'aggregate', label: 'Aggregate', config: { groupBy: [], metrics: [{ type: 'count', name: 'count' }] } },
  { id: 'sort', label: 'Sort', config: { field: '', order: 'desc' } },
  { id: 'limit', label: 'Limit', config: { size: 10 } },
  { id: 'format', label: 'Format', config: { template: '' } }
]

export default function QueryBuilder() {
  const { dataConfig, addFilter, removeFilter, addTransformation, removeTransformation } = useVisualizationStore()

  const [newField, setNewField] = useState('')
  const [newOp, setNewOp] = useState('is')
  const [newVal, setNewVal] = useState('')
  const [fields, setFields] = useState(FALLBACK_FIELDS)

  useEffect(() => {
    api('fields', { index: dataConfig.index }).then(list => {
      if (Array.isArray(list) && list.length > 0) {
        setFields(list.map(f => ({
          name: f.name, type: f.type || 'string', category: f.category || (f.name.includes('.') ? f.name.split('.')[0].replace(/^./, c => c.toUpperCase()) : 'Other')
        })))
      }
    }).catch(() => {})
  }, [dataConfig.index])

  const fieldType = fields.find(f => f.name === newField)?.type || 'string'
  const ops = OPERATORS[fieldType] || OPERATORS.string

  const handleAddFilter = () => {
    if (!newField) return
    addFilter({ field: newField, operator: newOp, value: newVal })
    setNewVal('')
  }

  return (
    <div className="space-y-2">
      {/* Existing Filters */}
      {dataConfig.filters.map((f, i) => (
        <div key={i} className="flex items-center gap-1 bg-[#f9fafb] dark:bg-[#0f1117] rounded-lg px-2 py-1.5 text-[10px]">
          <span className="font-medium text-[#EF843C]">{f.field}</span>
          <span className="text-[#9ca3af]">{f.operator}</span>
          <span className="text-[#1a1c23] dark:text-[#e4e6eb] font-medium">{f.value}</span>
          <button onClick={() => removeFilter(i)} className="ml-auto text-[#9ca3af] hover:text-[#dc2626]">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
      ))}

      {/* Add Filter Row */}
      <div className="flex items-center gap-1 flex-wrap">
        <select value={newField} onChange={e => setNewField(e.target.value)}
          className="ginput text-[10px] px-1.5 py-1 flex-1 min-w-[100px]">
          <option value="">Select field...</option>
          {[...new Set(fields.map(f => f.category))].map(cat => (
            <optgroup key={cat} label={cat}>
              {fields.filter(f => f.category === cat).map(f => (
                <option key={f.name} value={f.name}>{f.name}</option>
              ))}
            </optgroup>
          ))}
        </select>

        <select value={newOp} onChange={e => setNewOp(e.target.value)}
          className="ginput text-[10px] px-1.5 py-1 flex-1 min-w-[80px]">
          {ops.map(op => <option key={op} value={op}>{op}</option>)}
        </select>

        <input value={newVal} onChange={e => setNewVal(e.target.value)}
          placeholder="Value"
          className="ginput text-[10px] px-1.5 py-1 flex-1 min-w-[80px]"
          onKeyDown={e => e.key === 'Enter' && handleAddFilter()} />

        <button onClick={handleAddFilter} className="gbtn-primary text-[10px] px-2 py-1">
          + Add
        </button>
      </div>

      {/* Transformations */}
      <div className="mt-3 pt-2 border-t border-[#e5e7eb] dark:border-[#2d3140]/50">
        <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1.5">Transformations</label>
        {dataConfig.transformations.map((t, i) => (
          <div key={i} className="flex items-center gap-1 bg-[#f9fafb] dark:bg-[#0f1117] rounded-lg px-2 py-1.5 text-[10px] mb-1">
            <span className="font-medium text-[#EF843C]">{t.type}</span>
            <span className="text-[#9ca3af]">{JSON.stringify(t.config).slice(0, 30)}</span>
            <button onClick={() => removeTransformation(i)} className="ml-auto text-[#9ca3af] hover:text-[#dc2626]">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
        ))}
        <div className="flex gap-1 flex-wrap mt-1">
          {TRANSFORMATION_TYPES.map(t => (
            <button key={t.id} onClick={() => addTransformation(t)}
              className="gbtn-ghost text-[9px] px-1.5 py-0.5">
              + {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
