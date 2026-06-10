import React, { useState, useCallback } from 'react'
import useDashboardStore from '../../store/dashboardStore'
import { useApp } from '../../context/AppContext'
import toast from 'react-hot-toast'

const APP_TABS = [
  { id: 'discover', label: 'Discover' },
  { id: 'dashboard', label: 'SOC Dashboard' },
  { id: 'dashboards', label: 'Custom Dashboards' },
  { id: 'visualizations', label: 'Visualizations' },
  { id: 'securityhub', label: 'Security Hub' },
  { id: 'alertinbox', label: 'Alert Inbox' },
  { id: 'cases', label: 'Cases' },
  { id: 'reports', label: 'Reports' },
]

const ICON_OPTIONS = ['link', 'dashboard', 'chart', 'search', 'shield', 'bell', 'settings', 'globe', 'agent', 'report']

export default function DashboardSettingsModal({ onClose }) {
  const { currentDashboard, saveDashboard } = useDashboardStore()
  const [tab, setTab] = useState('pages')
  const [pages, setPages] = useState(currentDashboard?.pages || [{ id: 'page-1', title: 'Main', widgets: [] }])
  const [customCSS, setCustomCSS] = useState(currentDashboard?.custom_css || '')
  const [customHTML, setCustomHTML] = useState(currentDashboard?.custom_html || '')
  const [customJS, setCustomJS] = useState(currentDashboard?.custom_js || '')
  const [navItems, setNavItems] = useState(currentDashboard?.navMenu || [])
  const [newLink, setNewLink] = useState({ label: '', type: 'tab', target: 'discover', icon: 'link', url: '' })

  const handleSave = async () => {
    currentDashboard.pages = pages
    currentDashboard.custom_css = customCSS
    currentDashboard.custom_html = customHTML
    currentDashboard.custom_js = customJS
    currentDashboard.navMenu = navItems
    await saveDashboard()
    toast.success('Dashboard settings saved')
    onClose()
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] max-h-[80vh] gcard z-50 shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#e8eaed] dark:border-[#2d3140]">
          <h3 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Dashboard Settings</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#9ca3af]">&times;</button>
        </div>
        <div className="flex border-b border-[#e8eaed] dark:border-[#2d3140] px-4">
          {['pages', 'menu', 'css', 'html', 'js'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-3 py-2 text-[10px] font-semibold uppercase tracking-wider border-b-2 transition-colors ${tab === t ? 'border-[#EF843C] text-[#EF843C]' : 'border-transparent text-[#9ca3af] hover:text-[#5f6368]'}`}>
              {t === 'pages' ? 'Pages' : t === 'menu' ? '📋 Menu' : t.toUpperCase()}</button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {tab === 'pages' && (
            <div className="space-y-2">
              {pages.map((p, i) => (
                <div key={p.id} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#252832]">
                  <input value={p.title} onChange={e => { const n = [...pages]; n[i] = { ...n[i], title: e.target.value }; setPages(n) }}
                    className="ginput flex-1 px-2 py-1 text-xs" />
                  <button onClick={() => { if (pages.length > 1) setPages(pages.filter((_, j) => j !== i)) }}
                    className="gbtn-ghost text-[9px] px-2 py-1 text-[#dc2626]">Delete</button>
                </div>
              ))}
              <button onClick={() => setPages([...pages, { id: 'page-' + Date.now(), title: 'Page ' + (pages.length + 1), widgets: [] }])}
                className="gbtn-ghost text-xs px-3 py-1.5">+ Add Page</button>
            </div>
          )}
          {tab === 'menu' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <input value={newLink.label} onChange={e => setNewLink({ ...newLink, label: e.target.value })}
                  placeholder="Label" className="ginput px-2 py-1 text-xs w-28" />
                <select value={newLink.type} onChange={e => setNewLink({ ...newLink, type: e.target.value })}
                  className="ginput px-2 py-1 text-xs w-20">
                  <option value="tab">Page</option>
                  <option value="external">URL</option>
                </select>
                {newLink.type === 'tab' ? (
                  <select value={newLink.target} onChange={e => setNewLink({ ...newLink, target: e.target.value })}
                    className="ginput px-2 py-1 text-xs w-28">
                    {APP_TABS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                  </select>
                ) : (
                  <input value={newLink.url} onChange={e => setNewLink({ ...newLink, url: e.target.value })}
                    placeholder="https://" className="ginput px-2 py-1 text-xs w-40" />
                )}
                <select value={newLink.icon} onChange={e => setNewLink({ ...newLink, icon: e.target.value })}
                  className="ginput px-2 py-1 text-xs w-20">
                  {ICON_OPTIONS.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
                <button onClick={() => {
                  if (!newLink.label.trim()) return
                  setNavItems([...navItems, { ...newLink, id: 'nav_' + Date.now(), label: newLink.label.trim() }])
                  setNewLink({ label: '', type: 'tab', target: 'discover', icon: 'link', url: '' })
                }} className="gbtn-primary text-xs px-3 py-1.5">+ Add</button>
              </div>
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {navItems.length === 0 ? <div className="text-[11px] text-[#9ca3af] text-center py-4">No menu items yet</div> : navItems.map((item, i) => (
                  <div key={item.id} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#f8f9fa] dark:bg-[#252832]">
                    <span className="text-[#9ca3af] cursor-grab text-xs">☰</span>
                    <span className="text-[10px] font-medium text-[#1a1c23] dark:text-[#e4e6eb] w-24 truncate">{item.icon} {item.label}</span>
                    <span className="text-[9px] text-[#9ca3af] flex-1 truncate">{item.type === 'external' ? item.url : item.target}</span>
                    <button onClick={() => setNavItems(navItems.filter((_, j) => j !== i))}
                      className="text-[9px] text-[#dc2626] hover:underline">Delete</button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'css' && (
            <textarea value={customCSS} onChange={e => setCustomCSS(e.target.value)}
              className="ginput w-full h-64 px-3 py-2 text-[11px] font-mono resize-none" placeholder="/* Custom CSS */&#10;.dashboard-widget { border-radius: 12px; }&#10;.widget-drag-handle { background: #f0f0f0; }" />
          )}
          {tab === 'html' && (
            <textarea value={customHTML} onChange={e => setCustomHTML(e.target.value)}
              className="ginput w-full h-64 px-3 py-2 text-[11px] font-mono resize-none" placeholder="<!-- Custom HTML (injected after widget area) -->&#10;<div class='p-4 text-center text-[#9ca3af]'>Custom Footer</div>" />
          )}
          {tab === 'js' && (
            <textarea value={customJS} onChange={e => setCustomJS(e.target.value)}
              className="ginput w-full h-64 px-3 py-2 text-[11px] font-mono resize-none" placeholder="// Custom JavaScript&#10;console.log('Dashboard loaded');&#10;document.querySelectorAll('.widget-value').forEach(el => {&#10;  el.style.fontWeight = 'bold';&#10;});" />
          )}
        </div>
        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-[#e8eaed] dark:border-[#2d3140]">
          <button onClick={onClose} className="gbtn-ghost text-xs px-3 py-1.5">Cancel</button>
          <button onClick={handleSave} className="gbtn-primary text-xs px-4 py-1.5">Save Settings</button>
        </div>
      </div>
    </>
  )
}