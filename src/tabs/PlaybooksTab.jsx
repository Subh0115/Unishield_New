import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { enterpriseApi } from '../services/enterpriseApi'
import { useToast } from '../context/ToastContext'
import { Icon } from '../utils/icons'

const ACTION_TYPES = [
  { id: 'wazuh_active_response', label: 'Wazuh Active Response', icon: 'shield', color: '#EF843C' },
  { id: 'wazuh_api', label: 'Wazuh API Call', icon: 'api', color: '#2563eb' },
  { id: 'webhook', label: 'Webhook / Slack', icon: 'webhook', color: '#7c3aed' },
  { id: 'create_case', label: 'Create Case', icon: 'case', color: '#16a34a' },
  { id: 'update_alert', label: 'Update Alert', icon: 'bell', color: '#ca8a04' },
  { id: 'email_notify', label: 'Send Email', icon: 'mail', color: '#dc2626' },
  { id: 'external_api', label: 'External API (VT, AbuseIPDB)', icon: 'globe', color: '#06b6d4' },
  { id: 'delay', label: 'Delay / Wait', icon: 'clock', color: '#6b7280' },
  { id: 'condition', label: 'Condition', icon: 'condition', color: '#9ca3af' },
]

const ACTION_DEFAULTS = {
  wazuh_active_response: { command: 'firewall-drop', agent_field: 'matched_fields.agent_id', arguments_template: '{{matched_fields.source_ip}}' },
  wazuh_api: { method: 'GET', path: '/agents', body: null },
  webhook: { url: '', method: 'POST', headers: {}, body: { text: 'Alert: {{title}}' } },
  create_case: { title_template: '{{title}}', description_template: '{{description}}', category: '' },
  update_alert: { status: 'investigating' },
  email_notify: { channel_id: '', template_id: '', client_id: '' },
  external_api: { url: '', method: 'GET', api_key_env: 'VT_API_KEY', headers: {} },
  delay: { duration: 5000 },
  condition: { field: 'severity', operator: 'eq', value: 'critical' }
}

function ActionConfig({ action, onChange, channels, templates, clients }) {
  const set = (key, val) => onChange({ ...action, config: { ...action.config, [key]: val } })
  const cfg = action.config || {}
  const ch = channels || []
  const tm = templates || []
  const cl = clients || []

  return (
    <div className="space-y-2 text-[10px]">
      {action.type === 'wazuh_active_response' && (
        <>
          <div><label className="text-[#9ca3af] block mb-0.5">Command</label>
            <select value={cfg.command || 'firewall-drop'} onChange={e => set('command', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px]">
              <option value="firewall-drop">firewall-drop</option>
              <option value="add-to-list">add-to-list</option>
              <option value="delete-from-list">delete-from-list</option>
              <option value="restart-ossec">restart-ossec</option>
              <option value="custom">custom</option>
            </select></div>
          <div><label className="text-[#9ca3af] block mb-0.5">Agent Field (from alert)</label>
            <input value={cfg.agent_field || ''} onChange={e => set('agent_field', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px] font-mono" placeholder="matched_fields.agent_id" /></div>
          <div><label className="text-[#9ca3af] block mb-0.5">Arguments Template</label>
            <input value={cfg.arguments_template || ''} onChange={e => set('arguments_template', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px] font-mono" placeholder="{{matched_fields.source_ip}}" /></div>
        </>
      )}
      {action.type === 'webhook' && (
        <>
          <div><label className="text-[#9ca3af] block mb-0.5">Webhook URL</label>
            <input value={cfg.url || ''} onChange={e => set('url', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px] font-mono" placeholder="https://hooks.slack.com/..." /></div>
          <div><label className="text-[#9ca3af] block mb-0.5">Method</label>
            <select value={cfg.method || 'POST'} onChange={e => set('method', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px]">
              <option value="POST">POST</option><option value="PUT">PUT</option>
            </select></div>
        </>
      )}
      {action.type === 'create_case' && (
        <>
          <div><label className="text-[#9ca3af] block mb-0.5">Title Template</label>
            <input value={cfg.title_template || ''} onChange={e => set('title_template', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px] font-mono" /></div>
          <div><label className="text-[#9ca3af] block mb-0.5">Category</label>
            <input value={cfg.category || ''} onChange={e => set('category', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px]" /></div>
        </>
      )}
      {action.type === 'email_notify' && (
        <>
          <div><label className="text-[#9ca3af] block mb-0.5">Channel (SMTP config)</label>
            <select value={cfg.channel_id || ''} onChange={e => set('channel_id', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px]">
              <option value="">Default</option>
              {ch.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
          <div><label className="text-[#9ca3af] block mb-0.5">Client (forwarding)</label>
            <select value={cfg.client_id || ''} onChange={e => set('client_id', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px]">
              <option value="">None</option>
              {cl.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
        </>
      )}
      {action.type === 'update_alert' && (
        <div><label className="text-[#9ca3af] block mb-0.5">New Status</label>
          <select value={cfg.status || 'investigating'} onChange={e => set('status', e.target.value)}
            className="ginput w-full px-2 py-1 text-[10px]">
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select></div>
      )}
      {action.type === 'external_api' && (
        <>
          <div><label className="text-[#9ca3af] block mb-0.5">API URL</label>
            <input value={cfg.url || ''} onChange={e => set('url', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px] font-mono" placeholder="https://www.virustotal.com/api/v3/ip_addresses/{{matched_fields.source_ip}}" /></div>
          <div><label className="text-[#9ca3af] block mb-0.5">API Key Env Variable</label>
            <input value={cfg.api_key_env || ''} onChange={e => set('api_key_env', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px] font-mono" placeholder="VT_API_KEY" /></div>
        </>
      )}
      {action.type === 'delay' && (
        <div><label className="text-[#9ca3af] block mb-0.5">Duration (ms)</label>
          <input type="number" value={cfg.duration || 5000} onChange={e => set('duration', parseInt(e.target.value) || 5000)}
            className="ginput w-full px-2 py-1 text-[10px]" /></div>
      )}
      {action.type === 'condition' && (
        <div className="grid grid-cols-3 gap-1">
          <div><label className="text-[#9ca3af] block mb-0.5">Field</label>
            <input value={cfg.field || ''} onChange={e => set('field', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px]" placeholder="severity" /></div>
          <div><label className="text-[#9ca3af] block mb-0.5">Operator</label>
            <select value={cfg.operator || 'eq'} onChange={e => set('operator', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px]">
              <option value="eq">Equals</option><option value="neq">Not Equals</option>
              <option value="gt">Greater</option><option value="contains">Contains</option>
              <option value="exists">Exists</option>
            </select></div>
          <div><label className="text-[#9ca3af] block mb-0.5">Value</label>
            <input value={cfg.value || ''} onChange={e => set('value', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px]" /></div>
        </div>
      )}
      {action.type === 'wazuh_api' && (
        <>
          <div><label className="text-[#9ca3af] block mb-0.5">Method</label>
            <select value={cfg.method || 'GET'} onChange={e => set('method', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px]">
              <option value="GET">GET</option><option value="POST">POST</option><option value="PUT">PUT</option><option value="DELETE">DELETE</option>
            </select></div>
          <div><label className="text-[#9ca3af] block mb-0.5">API Path</label>
            <input value={cfg.path || ''} onChange={e => set('path', e.target.value)}
              className="ginput w-full px-2 py-1 text-[10px] font-mono" placeholder="/agents/:id" /></div>
        </>
      )}
    </div>
  )
}

export default function PlaybooksTab() {
  const { success, error: showError } = useToast()
  const [playbooks, setPlaybooks] = useState([])
  const [channels, setChannels] = useState([])
  const [templates, setTemplates] = useState([])
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState(null)
  const [running, setRunning] = useState(null)
  const [results, setResults] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [p, ch, t, cl] = await Promise.all([
        enterpriseApi.getBulkSchedules ? (await fetch('/api/playbooks', { headers: { Authorization: 'Bearer ' + localStorage.getItem('dashboard_token') } }).then(r => r.json())) : [],
        enterpriseApi.getChannels ? await enterpriseApi.getChannels() : [],
        enterpriseApi.getEmailTemplates ? await enterpriseApi.getEmailTemplates() : [],
        enterpriseApi.getClients ? await enterpriseApi.getClients() : []
      ])
      setPlaybooks(Array.isArray(p) ? p : [])
      setChannels(Array.isArray(ch) ? ch : (ch?.channels || ch?.data || []))
      setTemplates(Array.isArray(t) ? t : (t?.templates || t?.data || []))
      setClients(Array.isArray(cl) ? cl : (cl?.clients || cl?.data || []))
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleRun = async (playbook) => {
    setRunning(playbook.id)
    try {
      const res = await fetch('/api/playbooks/' + playbook.id + '/run', {
        method: 'POST', headers: { Authorization: 'Bearer ' + localStorage.getItem('dashboard_token') }
      })
      const data = await res.json()
      setResults(data)
      success('Playbook executed: ' + (data.matched || 0) + ' alerts matched')
    } catch (e) { showError(e.message) }
    setRunning(null)
  }

  const handleSave = async () => {
    if (!edit?.name) { showError('Name is required'); return }
    try {
      const body = JSON.stringify({ ...edit, user_id: 'user_admin' })
      const res = await fetch('/api/playbooks' + (edit.id ? '/' + edit.id : ''), {
        method: edit.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('dashboard_token') },
        body
      })
      const data = await res.json()
      if (data.error) { showError(data.error); return }
      success(edit.id ? 'Playbook updated' : 'Playbook created')
      setEdit(null); load()
    } catch (e) { showError(e.message) }
  }

  const addAction = (type) => {
    setEdit({ ...edit, actions: [...(edit.actions || []), { type, name: ACTION_TYPES.find(a => a.id === type)?.label || type, enabled: true, config: { ...ACTION_DEFAULTS[type] } }] })
  }

  const updateAction = (index, updated) => {
    const next = [...(edit.actions || [])]
    next[index] = updated
    setEdit({ ...edit, actions: next })
  }

  const removeAction = (index) => {
    setEdit({ ...edit, actions: (edit.actions || []).filter((_, i) => i !== index) })
  }

  const moveAction = (index, dir) => {
    const items = [...(edit.actions || [])]
    const target = index + dir
    if (target < 0 || target >= items.length) return
    ;[items[index], items[target]] = [items[target], items[index]]
    setEdit({ ...edit, actions: items })
  }

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>

  if (results) return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Playbook Results</h2>
        <button onClick={() => setResults(null)} className="gbtn-ghost text-xs">{'\u2190'} Back</button>
      </div>
      <div className="gcard p-4 space-y-2">
        <div className="text-xs">Total alerts scanned: <strong>{results.total}</strong></div>
        <div className="text-xs">Matched alerts: <strong>{results.matched}</strong></div>
        {(results.results || []).slice(0, 10).map((r, i) => (
          <div key={i} className="gcard p-3 text-[10px] space-y-1">
            <div className="font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Alert: {r.alert_id}</div>
            <div className="text-[#9ca3af]">Status: {r.status}</div>
            {(r.actions || []).map((a, j) => (
              <div key={j} className={`flex items-center gap-2 px-2 py-1 rounded ${a.status === 'success' ? 'bg-[#16a34a]/10' : 'bg-[#dc2626]/10'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${a.status === 'success' ? 'bg-[#16a34a]' : 'bg-[#dc2626]'}`} />
                <span>{a.action}: {a.status}</span>
                {a.error && <span className="text-[#dc2626] ml-1">{a.error}</span>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </motion.div>
  )

  if (edit) return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setEdit(null)} className="gbtn-ghost text-xs">{'\u2190'} Back</button>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{edit.id ? 'Edit' : 'New'} Playbook</h2>
        </div>
        <button onClick={handleSave} className="gbtn-primary text-xs px-4 py-1.5">Save Playbook</button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="gcard p-3 space-y-2 col-span-1">
          <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Playbook Settings</div>
          <div>
            <div className="text-[9px] text-[#9ca3af] mb-0.5">Name</div>
            <input value={edit.name || ''} onChange={e => setEdit({ ...edit, name: e.target.value })}
              className="ginput w-full px-2 py-1 text-xs" />
          </div>
          <div>
            <div className="text-[9px] text-[#9ca3af] mb-0.5">Description</div>
            <textarea value={edit.description || ''} onChange={e => setEdit({ ...edit, description: e.target.value })}
              className="ginput w-full px-2 py-1 text-[10px] resize-none" rows={2} />
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 text-[10px] cursor-pointer">
              <input type="checkbox" checked={edit.stop_on_failure !== false} onChange={e => setEdit({ ...edit, stop_on_failure: e.target.checked })} />
              Stop on failure
            </label>
          </div>
          <div className="border-t border-[#e8eaed] dark:border-[#2a3042] pt-2">
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Trigger Filter</div>
            <div className="grid grid-cols-2 gap-1">
              <div><label className="text-[#9ca3af] text-[8px]">Severity</label>
                <select value={edit.trigger?.severity || ''} onChange={e => setEdit({ ...edit, trigger: { ...edit.trigger, severity: e.target.value || undefined } })}
                  className="ginput w-full px-1.5 py-1 text-[9px]">
                  <option value="">Any</option>
                  <option value="critical">Critical</option><option value="high">High</option>
                  <option value="medium">Medium</option><option value="low">Low</option>
                </select></div>
              <div><label className="text-[#9ca3af] text-[8px]">Min Score</label>
                <input type="number" value={edit.trigger?.min_score || ''} onChange={e => setEdit({ ...edit, trigger: { ...edit.trigger, min_score: e.target.value ? parseFloat(e.target.value) : undefined } })}
                  className="ginput w-full px-1.5 py-1 text-[9px]" /></div>
            </div>
          </div>

          <div className="border-t border-[#e8eaed] dark:border-[#2a3042] pt-2">
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Add Action</div>
            <div className="grid grid-cols-2 gap-1 max-h-60 overflow-y-auto">
              {ACTION_TYPES.map(at => (
                <button key={at.id} onClick={() => addAction(at.id)}
                  className="flex items-center gap-1.5 px-2 py-1.5 text-[9px] rounded-lg hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-left transition-colors">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={at.color} strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
                  </svg>
                  <span className="truncate">{at.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-2 space-y-2">
          {(edit.actions || []).length === 0 ? (
            <div className="gcard p-8 text-center">
              <Icon name="empty" size={28} className="text-[#9ca3af] mb-2" />
              <div className="text-xs text-[#9ca3af]">No actions yet — add actions from the left panel</div>
            </div>
          ) : (
            <div className="space-y-1.5">
              {(edit.actions || []).map((action, i) => {
                const at = ACTION_TYPES.find(a => a.id === action.type)
                return (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    className="gcard p-3 border-l-4" style={{ borderLeftColor: at?.color || '#9ca3af' }}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{i + 1}. {at?.label || action.type}</span>
                        <button onClick={() => updateAction(i, { ...action, enabled: !action.enabled })}
                          className={`text-[8px] px-1.5 py-0.5 rounded ${action.enabled !== false ? 'text-[#16a34a] bg-[#16a34a]/10' : 'text-[#9ca3af] bg-[#f3f4f6]'}`}>
                          {action.enabled !== false ? 'ON' : 'OFF'}
                        </button>
                        <input value={action.name || ''} onChange={e => updateAction(i, { ...action, name: e.target.value })}
                          className="ginput px-1.5 py-0.5 text-[9px] w-28" placeholder="Custom name" />
                      </div>
                      <div className="flex gap-0.5">
                        <button onClick={() => moveAction(i, -1)} disabled={i === 0}
                          className="p-0.5 rounded hover:bg-[#f3f4f6] disabled:opacity-30">↑</button>
                        <button onClick={() => moveAction(i, 1)} disabled={i === (edit.actions || []).length - 1}
                          className="p-0.5 rounded hover:bg-[#f3f4f6] disabled:opacity-30">↓</button>
                        <button onClick={() => removeAction(i)}
                          className="p-0.5 rounded hover:bg-[#f3f4f6] text-[#dc2626]">✕</button>
                      </div>
                    </div>
                    <ActionConfig action={action} onChange={(updated) => updateAction(i, updated)}
                      channels={channels} templates={templates} clients={clients} />
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="gcard px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">SOAR Playbooks</h2>
          <span className="text-[10px] text-[#9ca3af]">{playbooks.length} playbooks</span>
        </div>
        <button onClick={() => setEdit({ trigger: {}, actions: [], stop_on_failure: true, enabled: true })}
          className="gbtn-primary text-xs px-3 py-1.5">+ New Playbook</button>
      </div>
      {playbooks.length === 0 ? (
        <div className="gcard p-8 text-center">
          <Icon name="empty" size={36} className="text-[#9ca3af] mb-3" />
          <div className="text-sm text-[#9ca3af] mb-1">No playbooks yet</div>
          <div className="text-[10px] text-[#6b7280] mb-4">Create automated response playbooks for your alerts</div>
          <button onClick={() => setEdit({ trigger: {}, actions: [], stop_on_failure: true, enabled: true })}
            className="gbtn-primary text-xs px-4 py-1.5">Create Playbook</button>
        </div>
      ) : (
        <div className="space-y-1.5">
          {playbooks.map((pb, i) => (
            <motion.div key={pb.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="gcard px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-2 h-2 rounded-full ${pb.enabled ? 'bg-[#16a34a]' : 'bg-[#9ca3af]'}`} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{pb.name}</span>
                      <span className="text-[9px] text-[#6b7280] bg-[#f3f4f6] dark:bg-[#2d3140] px-1.5 py-0.5 rounded">
                        {(pb.actions || []).length} action{(pb.actions || []).length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="text-[9px] text-[#9ca3af] mt-0.5">
                      {pb.description || 'No description'}
                      {pb.last_run_at && ` · Last run: ${new Date(pb.last_run_at).toLocaleDateString()}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => handleRun(pb)} disabled={running === pb.id}
                    className="gbtn-primary text-[9px] px-2 py-1 text-[#EF843C] bg-transparent border border-[#EF843C]/30 hover:bg-[#EF843C]/10">
                    {running === pb.id ? 'Running...' : '▶ Run'}
                  </button>
                  <button onClick={() => setEdit(pb)} className="gbtn-ghost text-[9px] px-2 py-0.5">Edit</button>
                  <button onClick={async () => { await fetch('/api/playbooks/' + pb.id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + localStorage.getItem('dashboard_token') } }); load() }}
                    className="gbtn-ghost text-[9px] px-2 py-0.5 text-[#dc2626]">Delete</button>
                </div>
              </div>
              <div className="flex gap-1 mt-2 ml-5">
                {(pb.actions || []).slice(0, 6).map((a, j) => {
                  const at = ACTION_TYPES.find(t => t.id === a.type)
                  return (
                    <span key={j} className="text-[8px] px-1.5 py-0.5 rounded-full" style={{ backgroundColor: (at?.color || '#9ca3af') + '15', color: at?.color || '#9ca3af' }}>
                      {at?.label || a.type}
                    </span>
                  )
                })}
                {(pb.actions || []).length > 6 && <span className="text-[8px] text-[#9ca3af]">+{pb.actions.length - 6}</span>}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
