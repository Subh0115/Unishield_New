import React, { useState, useRef, useEffect, useCallback } from 'react'
import useDashboardStore from '../../store/dashboardStore'
import { useApp } from '../../context/AppContext'

const ICON_OPTIONS = [
  { id: 'dashboard', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg> },
  { id: 'chart', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg> },
  { id: 'search', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg> },
  { id: 'shield', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> },
  { id: 'bell', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg> },
  { id: 'settings', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
  { id: 'link', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07"/></svg> },
  { id: 'globe', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> },
  { id: 'alert', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> },
  { id: 'agent', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> },
  { id: 'report', svg: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/></svg> },
]

const APP_TABS = [
  { id: 'discover', label: 'Discover' },
  { id: 'dashboard', label: 'SOC Dashboard' },
  { id: 'dashboards', label: 'Custom Dashboards' },
  { id: 'visualizations', label: 'Visualizations' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'securityhub', label: 'Security Hub' },
  { id: 'alertinbox', label: 'Alert Inbox' },
  { id: 'alertrules', label: 'Alert Rules' },
  { id: 'cases', label: 'Cases' },
  { id: 'reports', label: 'Reports' },
  { id: 'playbooks', label: 'Playbooks' },
  { id: 'manager', label: 'Manager' },
  { id: 'scan', label: 'Scanner' },
  { id: 'health', label: 'Health' },
  { id: 'indices', label: 'Indices' },
  { id: 'geo', label: 'Geo' },
  { id: 'rules', label: 'Rules' },
  { id: 'decoder', label: 'Decoder' },
]

function getIcon(id) {
  return ICON_OPTIONS.find(i => i.id === id) || ICON_OPTIONS[0]
}

export default function DashboardNavMenu() {
  const { currentDashboard, saveDashboard } = useDashboardStore()
  const { setTab } = useApp()
  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ label: '', type: 'tab', target: '', icon: 'link', url: '' })
  const [navItems, setNavItems] = useState([])
  const [dragIdx, setDragIdx] = useState(null)
  const addRef = useRef(null)

  // Load nav items from dashboard
  useEffect(() => {
    if (currentDashboard?.navMenu) setNavItems(currentDashboard.navMenu)
    else setNavItems([])
  }, [currentDashboard?.id, currentDashboard?.navMenu])

  // Save nav items to dashboard
  const saveNav = useCallback((items) => {
    setNavItems(items)
    if (currentDashboard) {
      currentDashboard.navMenu = items
      saveDashboard()
    }
  }, [currentDashboard, saveDashboard])

  // Close add panel on outside click
  useEffect(() => {
    if (!showAdd) return
    const handler = (e) => { if (addRef.current && !addRef.current.contains(e.target)) setShowAdd(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [showAdd])

  const handleAdd = () => {
    if (!form.label.trim()) return
    const newItem = { ...form, id: 'nav_' + Date.now(), label: form.label.trim() }
    saveNav([...navItems, newItem])
    setForm({ label: '', type: 'tab', target: '', icon: 'link', url: '' })
    setShowAdd(false)
    setEditingId(null)
  }

  const handleEdit = (item) => {
    setForm({ label: item.label, type: item.type, target: item.target || '', icon: item.icon || 'link', url: item.url || '' })
    setEditingId(item.id)
    setShowAdd(true)
  }

  const handleUpdate = () => {
    if (!form.label.trim() || !editingId) return
    saveNav(navItems.map(item => item.id === editingId ? { ...item, label: form.label.trim(), type: form.type, target: form.target, icon: form.icon, url: form.url } : item))
    setForm({ label: '', type: 'tab', target: '', icon: 'link', url: '' })
    setShowAdd(false)
    setEditingId(null)
  }

  const handleDelete = (id) => {
    saveNav(navItems.filter(item => item.id !== id))
  }

  const handleNavClick = (item) => {
    if (item.type === 'external' && item.url) {
      window.open(item.url, '_blank')
    } else if (item.type === 'tab') {
      setTab(item.target || 'discover')
    }
  }

  const handleDragStart = (idx) => setDragIdx(idx)
  const handleDragOver = (e, idx) => {
    e.preventDefault()
    if (dragIdx === null || dragIdx === idx) return
    const items = [...navItems]
    const [moved] = items.splice(dragIdx, 1)
    items.splice(idx, 0, moved)
    setNavItems(items)
    setDragIdx(idx)
  }
  const handleDragEnd = () => {
    if (currentDashboard) { currentDashboard.navMenu = navItems; saveDashboard() }
    setDragIdx(null)
  }

  if (!currentDashboard) return null
  if (navItems.length === 0 && !showAdd) return null

  return (
    <div className="gcard mx-3 px-2 py-1 flex items-center gap-1 flex-wrap">
      {navItems.map((item, idx) => (
        <div key={item.id} draggable onDragStart={() => handleDragStart(idx)} onDragOver={(e) => handleDragOver(e, idx)} onDragEnd={handleDragEnd}
          className="group flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded-md cursor-pointer transition-all
            hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] hover:text-[#EF843C] border border-transparent hover:border-[#EF843C]/30"
          onClick={() => handleNavClick(item)}
          title={item.type === 'external' ? item.url : `Go to ${item.label}`}>
          <span className="text-[#9ca3af]">{getIcon(item.icon).svg}</span>
          <span className="text-[#5f6368] dark:text-[#9aa0b0] group-hover:text-[#EF843C]">{item.label}</span>
          <span className="opacity-0 group-hover:opacity-100 transition-opacity ml-1">
            <button onClick={(e) => { e.stopPropagation(); handleEdit(item) }} className="p-0.5 hover:text-[#EF843C]" title="Edit">✎</button>
            <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id) }} className="p-0.5 hover:text-[#dc2626]" title="Delete">×</button>
          </span>
        </div>
      ))}
      {showAdd && (
        <div ref={addRef} className="relative inline-flex items-center gap-1 px-2 py-1 bg-white dark:bg-[#1a1d27] border border-[#EF843C] rounded-md shadow-sm" onClick={e => e.stopPropagation()}>
          <input value={form.label} onChange={e => setForm({ ...form, label: e.target.value })}
            placeholder="Label" className="w-20 px-1 py-0.5 text-[10px] bg-transparent border border-[#e5e7eb] dark:border-[#2d3140] rounded outline-none"
            onKeyDown={e => { if (e.key === 'Enter') editingId ? handleUpdate() : handleAdd() }} autoFocus />
          <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
            className="text-[9px] px-1 py-0.5 bg-transparent border border-[#e5e7eb] dark:border-[#2d3140] rounded outline-none">
            <option value="tab">Page</option>
            <option value="external">URL</option>
          </select>
          {form.type === 'tab' ? (
            <select value={form.target} onChange={e => setForm({ ...form, target: e.target.value })}
              className="text-[9px] px-1 py-0.5 bg-transparent border border-[#e5e7eb] dark:border-[#2d3140] rounded outline-none w-20">
              {APP_TABS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          ) : (
            <input value={form.url} onChange={e => setForm({ ...form, url: e.target.value })}
              placeholder="https://" className="w-28 px-1 py-0.5 text-[9px] bg-transparent border border-[#e5e7eb] dark:border-[#2d3140] rounded outline-none" />
          )}
          <select value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })}
            className="text-[9px] px-1 py-0.5 bg-transparent border border-[#e5e7eb] dark:border-[#2d3140] rounded outline-none">
            {ICON_OPTIONS.map(i => <option key={i.id} value={i.id}>{i.id}</option>)}
          </select>
          <button onClick={editingId ? handleUpdate : handleAdd}
            className="gbtn-primary text-[8px] px-1.5 py-0.5">{editingId ? 'Save' : 'Add'}</button>
          <button onClick={() => { setShowAdd(false); setEditingId(null); setForm({ label: '', type: 'tab', target: '', icon: 'link', url: '' }) }}
            className="text-[#9ca3af] hover:text-[#5f6368] text-[10px] px-1">✕</button>
        </div>
      )}
      {!showAdd && (
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-1 px-1.5 py-0.5 text-[9px] text-[#9ca3af] hover:text-[#EF843C] hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] rounded transition-all">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Link
        </button>
      )}
    </div>
  )
}
