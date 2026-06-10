import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { notificationsApi } from '../services/notificationsApi'
import { useToast } from '../context/ToastContext'
import { Icon } from '../utils/icons'

const CHANNEL_TYPES = ['slack', 'email', 'webhook', 'teams', 'pagerduty']
const TYPE_ICONS = {
  slack: '#EF843C', email: '#2563eb', webhook: '#7c3aed', teams: '#6366f1', pagerduty: '#ea580c'
}

export default function ChannelsTab() {
  const { success, error: showError } = useToast()
  const [channels, setChannels] = useState([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState(null)

  const load = async () => {
    setLoading(true)
    try { const ch = await notificationsApi.getChannels(); setChannels(Array.isArray(ch) ? ch : (ch?.channels || ch?.data || [])) }
    catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSave = async () => {
    if (!edit?.name) { showError('Name is required'); return }
    try {
      if (edit.id) {
        await notificationsApi.updateChannel(edit.id, edit)
        success('Channel updated')
      } else {
        await notificationsApi.createChannel(edit)
        success('Channel created')
      }
      setEdit(null)
      load()
    } catch (e) { showError(e.message) }
  }

  const handleDelete = async (id) => {
    try { await notificationsApi.deleteChannel(id); success('Channel deleted'); load() }
    catch (e) { showError(e.message) }
  }

  const toggleEnabled = async (ch) => {
    try { await notificationsApi.updateChannel(ch.id, { enabled: !ch.enabled }); load() }
    catch (e) { showError(e.message) }
  }

  if (loading) return <div className="p-4 text-xs text-[#9ca3af]"><Icon name="loading" size={12} className="mr-1" /> Loading...</div>

  if (edit !== null) {
    const isNew = !edit.id
    const config = edit.config || {}
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 p-3 max-w-2xl">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">{isNew ? 'New' : 'Edit'} Channel</h2>
          <button onClick={() => setEdit(null)} className="gbtn-ghost text-xs">{'\u2190'} Back</button>
        </div>
        <div className="gcard p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Name</div>
              <input value={edit.name || ''} onChange={e => setEdit({ ...edit, name: e.target.value })}
                className="ginput w-full px-3 py-1.5 text-xs" placeholder="Channel name" />
            </div>
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Type</div>
              <select value={edit.type || 'slack'} onChange={e => setEdit({ ...edit, type: e.target.value, config: {} })}
                className="ginput w-full px-3 py-1.5 text-xs">
                {CHANNEL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {edit.type === 'slack' && (
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Webhook URL</div>
              <input value={config.webhook_url || ''} onChange={e => setEdit({ ...edit, config: { ...config, webhook_url: e.target.value } })}
                className="ginput w-full px-3 py-1.5 text-xs font-mono" placeholder="https://hooks.slack.com/services/..." />
            </div>
          )}

          {edit.type === 'email' && (
            <>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">SMTP Host</div>
                <input value={config.smtp_host || ''} onChange={e => setEdit({ ...edit, config: { ...config, smtp_host: e.target.value } })}
                  className="ginput w-full px-3 py-1.5 text-xs" placeholder="smtp.gmail.com" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[9px] text-[#9ca3af] uppercase mb-1">SMTP Port</div>
                  <input value={config.smtp_port || 587} onChange={e => setEdit({ ...edit, config: { ...config, smtp_port: parseInt(e.target.value) || 587 } })}
                    className="ginput w-full px-3 py-1.5 text-xs" type="number" />
                </div>
                <div>
                  <div className="text-[9px] text-[#9ca3af] uppercase mb-1">From Email</div>
                  <input value={config.from_email || ''} onChange={e => setEdit({ ...edit, config: { ...config, from_email: e.target.value } })}
                    className="ginput w-full px-3 py-1.5 text-xs" placeholder="alerts@example.com" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Username</div>
                  <input value={config.smtp_user || ''} onChange={e => setEdit({ ...edit, config: { ...config, smtp_user: e.target.value } })}
                    className="ginput w-full px-3 py-1.5 text-xs" />
                </div>
                <div>
                  <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Password</div>
                  <input value={config.smtp_pass || ''} onChange={e => setEdit({ ...edit, config: { ...config, smtp_pass: e.target.value } })}
                    className="ginput w-full px-3 py-1.5 text-xs" type="password" />
                </div>
              </div>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Recipients (comma separated)</div>
                <input value={config.recipients || ''} onChange={e => setEdit({ ...edit, config: { ...config, recipients: e.target.value } })}
                  className="ginput w-full px-3 py-1.5 text-xs" placeholder="admin@example.com, team@example.com" />
              </div>
            </>
          )}

          {edit.type === 'webhook' && (
            <>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">URL</div>
                <input value={config.url || ''} onChange={e => setEdit({ ...edit, config: { ...config, url: e.target.value } })}
                  className="ginput w-full px-3 py-1.5 text-xs font-mono" placeholder="https://example.com/webhook" />
              </div>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Method</div>
                <select value={config.method || 'POST'} onChange={e => setEdit({ ...edit, config: { ...config, method: e.target.value } })}
                  className="ginput w-full px-3 py-1.5 text-xs">
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                </select>
              </div>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Headers (JSON)</div>
                <textarea value={config.headers || ''} onChange={e => setEdit({ ...edit, config: { ...config, headers: e.target.value } })}
                  className="ginput w-full px-3 py-1.5 text-[10px] resize-none font-mono" rows={3} placeholder='{"Authorization": "Bearer token"}' />
              </div>
            </>
          )}

          {edit.type === 'teams' && (
            <div>
              <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Webhook URL</div>
              <input value={config.webhook_url || ''} onChange={e => setEdit({ ...edit, config: { ...config, webhook_url: e.target.value } })}
                className="ginput w-full px-3 py-1.5 text-xs font-mono" placeholder="https://outlook.office.com/webhook/..." />
            </div>
          )}

          {edit.type === 'pagerduty' && (
            <>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Routing Key</div>
                <input value={config.routing_key || ''} onChange={e => setEdit({ ...edit, config: { ...config, routing_key: e.target.value } })}
                  className="ginput w-full px-3 py-1.5 text-xs font-mono" />
              </div>
              <div>
                <div className="text-[9px] text-[#9ca3af] uppercase mb-1">Severity</div>
                <select value={config.severity || 'critical'} onChange={e => setEdit({ ...edit, config: { ...config, severity: e.target.value } })}
                  className="ginput w-full px-3 py-1.5 text-xs">
                  <option value="info">Info</option><option value="warning">Warning</option>
                  <option value="error">Error</option><option value="critical">Critical</option>
                </select>
              </div>
            </>
          )}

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
          <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Notification Channels</h2>
          <span className="text-[10px] text-[#9ca3af]">{channels.length} channels</span>
        </div>
        <button onClick={() => setEdit({ type: 'slack', enabled: true, config: {} })}
          className="gbtn-primary text-xs px-3 py-1.5">+ New Channel</button>
      </div>
      {channels.length === 0 ? (
        <div className="gcard p-8 text-center">
          <Icon name="empty" size={36} className="text-[#9ca3af] mb-3" />
          <div className="text-sm text-[#9ca3af] mb-1">No channels yet</div>
          <div className="text-[10px] text-[#6b7280] mb-4">Add Slack, Email, Webhook, Teams, or PagerDuty channels</div>
          <button onClick={() => setEdit({ type: 'slack', enabled: true, config: {} })}
            className="gbtn-primary text-xs px-4 py-1.5">Create Channel</button>
        </div>
      ) : (
        <div className="space-y-1.5">
          {channels.map((ch, i) => (
            <motion.div key={ch.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="gcard px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <button onClick={() => toggleEnabled(ch)}
                  className={`w-7 h-4 rounded-full transition-colors relative shrink-0 ${ch.enabled ? 'bg-[#EF843C]' : 'bg-[#d1d5db] dark:bg-[#4a4d5e]'}`}>
                  <div className={`w-3 h-3 bg-white rounded-full shadow absolute top-0.5 transition-transform ${ch.enabled ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
                </button>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg shrink-0" style={{ backgroundColor: (TYPE_ICONS[ch.type] || '#9ca3af') + '15' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={TYPE_ICONS[ch.type] || '#9ca3af'} strokeWidth="2">
                    {ch.type === 'slack' && <><path d="M14.5 2c.5 0 1 .2 1.4.6.4.4.6.9.6 1.4v3h-11V4c0-.5.2-1 .6-1.4.4-.4.9-.6 1.4-.6h7z"/><path d="M6 14.5c0-.5.2-1 .6-1.4.4-.4.9-.6 1.4-.6h3v11H8c-.5 0-1-.2-1.4-.6-.4-.4-.6-.9-.6-1.4v-7z"/></>}
                    {ch.type === 'email' && <><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></>}
                    {ch.type === 'webhook' && <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07"/></>}
                    {ch.type === 'teams' && <><path d="M17 9v.5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V9"/><rect x="8" y="3" width="8" height="7" rx="1"/><path d="M10 16h4"/></>}
                    {ch.type === 'pagerduty' && <><circle cx="12" cy="12" r="10"/><path d="M8 7h5a3 3 0 0 1 0 6h-5V7"/><path d="M8 13h3"/></>}
                    {!['slack','email','webhook','teams','pagerduty'].includes(ch.type) && <><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></>}
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb] truncate">{ch.name}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-medium uppercase text-[#6b7280] bg-[#f3f4f6] dark:bg-[#2d3140]">{ch.type}</span>
                  </div>
                  <div className="text-[9px] text-[#9ca3af] mt-0.5">
                    {ch.type === 'slack' && (ch.config?.webhook_url ? 'Webhook configured' : 'No webhook URL')}
                    {ch.type === 'email' && (ch.config?.smtp_host || 'No SMTP configured')}
                    {ch.type === 'webhook' && (ch.config?.url || 'No URL configured')}
                    {ch.type === 'teams' && (ch.config?.webhook_url ? 'Webhook configured' : 'No webhook URL')}
                    {ch.type === 'pagerduty' && (ch.config?.routing_key ? 'Routing key configured' : 'No routing key')}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => setEdit(ch)} className="gbtn-ghost text-[9px] px-2 py-0.5">Edit</button>
                <button onClick={() => handleDelete(ch.id)} className="gbtn-ghost text-[9px] px-2 py-0.5 text-[#dc2626]">Delete</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
