import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { enterpriseApi } from '../services/enterpriseApi'
import { useToast } from '../context/ToastContext'
import { Icon } from '../utils/icons'

const SEV_LEVELS = ['info', 'low', 'medium', 'high', 'critical']
const FORWARD_MODES = ['separate', 'combined', 'digest']

export default function ClientsTab() {
  const { success, error: showError } = useToast()
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState(null)

  const load = async () => {
    setLoading(true)
    try { const cl = await enterpriseApi.getClients(); setClients(Array.isArray(cl) ? cl : (cl?.clients || cl?.data || [])) }
    catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSave = async () => {
    if (!edit?.name) { showError('Name is required'); return }
    try {
      if (edit.id) { await enterpriseApi.updateClient(edit.id, edit); success('Client updated') }
      else { await enterpriseApi.createClient(edit); success('Client created') }
      setEdit(null); load()
    } catch (e) { showError(e.message) }
  }

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>

  if (edit) return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3 max-w-3xl">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{edit.id ? 'Edit' : 'New'} Client</h2>
        <button onClick={() => setEdit(null)} className="gbtn-ghost text-xs">{'\u2190'} Back</button>
      </div>
      <div className="gcard p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Client Name</div>
            <input value={edit.name || ''} onChange={e => setEdit({ ...edit, name: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-xs" />
          </div>
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Domain</div>
            <input value={edit.domain || ''} onChange={e => setEdit({ ...edit, domain: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-xs" placeholder="client.com" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Contact Name</div>
            <input value={edit.contact_name || ''} onChange={e => setEdit({ ...edit, contact_name: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-xs" />
          </div>
          <div>
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Contact Email</div>
            <input value={edit.contact_email || ''} onChange={e => setEdit({ ...edit, contact_email: e.target.value })}
              className="ginput w-full px-3 py-1.5 text-xs" placeholder="admin@client.com" />
          </div>
        </div>
        <div className="border-t border-[#e8eaed] dark:border-[#2a3042] pt-3">
          <div className="text-[9px] text-[#9ca3af] uppercase mb-2">Email Forwarding</div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">SMTP Host</div>
              <input value={edit.smtp_host || ''} onChange={e => setEdit({ ...edit, smtp_host: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs font-mono" placeholder="smtp.client.com" />
            </div>
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">SMTP Port</div>
              <input type="number" value={edit.smtp_port || 587} onChange={e => setEdit({ ...edit, smtp_port: parseInt(e.target.value) || 587 })}
                className="ginput w-full px-3 py-1.5 text-xs" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">SMTP User</div>
              <input value={edit.smtp_user || ''} onChange={e => setEdit({ ...edit, smtp_user: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs" />
            </div>
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">SMTP Password</div>
              <input value={edit.smtp_pass || ''} onChange={e => setEdit({ ...edit, smtp_pass: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs" type="password" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Forwarding Addresses (comma separated)</div>
            <input value={(edit.forwarding_addrs || []).join(', ')} onChange={e => setEdit({ ...edit, forwarding_addrs: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
              className="ginput w-full px-3 py-1.5 text-xs" placeholder="soc@client.com, admin@client.com" />
          </div>
          <div className="grid grid-cols-3 gap-3 mt-3">
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Forwarding Mode</div>
              <select value={edit.forwarding_mode || 'separate'} onChange={e => setEdit({ ...edit, forwarding_mode: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs">
                {FORWARD_MODES.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Min Severity</div>
              <select value={edit.alert_filter_severity || 'medium'} onChange={e => setEdit({ ...edit, alert_filter_severity: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs">
                {SEV_LEVELS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Digest Time</div>
              <input type="time" value={edit.digest_time || '08:00'} onChange={e => setEdit({ ...edit, digest_time: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 pt-1">
          <button onClick={handleSave} className="gbtn-primary text-xs px-4 py-1.5">Save</button>
          <button onClick={() => setEdit(null)} className="gbtn-ghost text-xs px-3 py-1.5">Cancel</button>
        </div>
      </div>
    </motion.div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3">
      <div className="gcard px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Clients</h2>
          <span className="text-[10px] text-[#9ca3af]">{clients.length} clients configured</span>
        </div>
        <button onClick={() => setEdit({ forwarding_mode: 'separate', smtp_port: 587, alert_filter_severity: 'medium', digest_time: '08:00', enabled: true, forwarding_addrs: [] })}
          className="gbtn-primary text-xs px-3 py-1.5">+ New Client</button>
      </div>
      {clients.length === 0 ? (
        <div className="gcard p-8 text-center">
          <Icon name="empty" size={36} className="text-[#9ca3af] mb-3" />
          <div className="text-sm text-[#9ca3af] mb-4">No clients configured — add clients to enable email forwarding</div>
          <button onClick={() => setEdit({ forwarding_mode: 'separate', smtp_port: 587, alert_filter_severity: 'medium', digest_time: '08:00', enabled: true, forwarding_addrs: [] })}
            className="gbtn-primary text-xs px-4 py-1.5">Add Client</button>
        </div>
      ) : (
        <div className="space-y-1.5">
          {clients.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="gcard px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-2 h-2 rounded-full ${c.enabled ? 'bg-[#16a34a]' : 'bg-[#9ca3af]'}`} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{c.name}</div>
                  <div className="text-[9px] text-[#9ca3af] mt-0.5">
                    {c.contact_email} · {(c.forwarding_addrs || []).length} forwarding addresses
                    {c.daily_digest ? ' · Daily digest' : ''}
                  </div>
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => setEdit(c)} className="gbtn-ghost text-[9px] px-2 py-0.5">Edit</button>
                <button onClick={() => enterpriseApi.deleteClient(c.id).then(load)} className="gbtn-ghost text-[9px] px-2 py-0.5 text-[#dc2626]">Delete</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
