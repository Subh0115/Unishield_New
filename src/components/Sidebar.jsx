import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const NAV_SECTIONS = [
  { key: 'discover', label: 'Discover', icon: 'search' },
  {
    key: 'maindash', label: 'Dashboards', icon: 'dashboard2',
    children: [
      { key: 'dashboard', label: 'SOC Main', icon: 'dashboard' },
      { key: 'securitydash', label: 'Security', icon: 'security' },
      { key: 'pfsensedash', label: 'pfSense', icon: 'globe' },
    ]
  },
  { key: 'visualizations', label: 'Visualizations', icon: 'chart',
    children: [
      { key: 'vizguide', label: 'Viz Guide', icon: 'book' },
    ]
  },
  { key: 'dashboards', label: 'Dashboards', icon: 'dashboard2' },
  { key: 'analytics', label: 'Analytics', icon: 'analytics' },
  { key: 'securityhub', label: 'Security Hub', icon: 'security' },
  { key: 'scan', label: 'Scanner', icon: 'scan' },
  { key: 'health', label: 'Health', icon: 'health' },
  { key: 'auditlogs', label: 'Audit Logs', icon: 'report' },
  { key: 'indices', label: 'Indices', icon: 'indices' },
  { key: 'geo', label: 'Geo', icon: 'geo' },
  {
    key: 'rules', label: 'Rules', icon: 'settings',
    children: [
      { key: 'createrule', label: 'Create Rule', icon: 'create' },
      { key: 'rulegroups', label: 'Groups', icon: 'groups' },
      { key: 'grouprules', label: 'Group Rules', icon: 'assignment' },
      { key: 'ruleview', label: 'Rule View', icon: 'visibility' },
      { key: 'ruleguide', label: 'Rule Guide', icon: 'book' },
    ]
  },
  { key: 'decoder', label: 'Decoder', icon: 'decode' },
  {
    key: 'alerting', label: 'Alerting', icon: 'alert',
    children: [
      { key: 'manager', label: 'Dashboard', icon: 'dashboard' },
      { key: 'alertinbox', label: 'Alert Inbox', icon: 'bell' },
      { key: 'bulkalerts', label: 'Bulk Alerts', icon: 'scan' },
      { key: 'alertrules', label: 'Alert Rules', icon: 'settings' },
      { key: 'signals', label: 'Signal Scoring', icon: 'chart' },
      { key: 'cases', label: 'Cases', icon: 'case' },
      { key: 'analysis', label: 'Analysis', icon: 'analytics' },
      { key: 'channels', label: 'Channels', icon: 'webhook' },
      { key: 'clients', label: 'Clients', icon: 'groups' },
      { key: 'reports', label: 'Reports', icon: 'report' },
      { key: 'playbooks', label: 'Playbooks', icon: 'assignment' },
    ]
  },
]

const NavIcon = ({ icon, className }) => {
  const icons = {
    search: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
    dashboard: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    security: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    health: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>,
    settings: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
    groups: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    assignment: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h6"/></svg>,
    visibility: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    decode: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
    book: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
    create: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>,
    chart: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>,
    dashboard2: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>,
    scan: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 7V5a2 2 0 012-2h2"/><path d="M17 3h2a2 2 0 012 2v2"/><path d="M21 17v2a2 2 0 01-2 2h-2"/><path d="M7 21H5a2 2 0 01-2-2v-2"/><circle cx="12" cy="12" r="3"/><path d="M12 9v2m0 2v2"/></svg>,
    analytics: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>,
    indices: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
    geo: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="10" r="3"/><path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 7 8 11.7z"/></svg>,
    alert: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    bell: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22c1.1 0 2-.9 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>,
    webhook: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07"/></svg>,
    report: <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/><line x1="9" y1="11" x2="13" y2="11"/></svg>,
  }
  return icons[icon] || null
}

function isChildActive(active, item) {
  if (item.children) return item.children.some(c => c.key === active)
  return item.key === active
}

export default function Sidebar({ active, onSelect, collapsed, onToggle }) {
  const [expanded, setExpanded] = useState('rules')

  const isInMainDash = ['dashboard', 'securitydash', 'pfsensedash'].includes(active)
  const isInViz = ['vizguide', 'visualizations'].includes(active)
  const isInRules = ['createrule', 'rulegroups', 'grouprules', 'ruleview', 'ruleguide'].includes(active)
  const isInAlerting = ['alertrules', 'channels', 'reports', 'alertinbox', 'cases', 'bulkalerts', 'analysis', 'clients', 'signals', 'manager'].includes(active)

  React.useEffect(() => {
    if (isInMainDash) setExpanded('maindash')
    else if (isInViz) setExpanded('visualizations')
    else if (isInRules) setExpanded('rules')
    else if (isInAlerting) setExpanded('alerting')
  }, [active, isInMainDash, isInRules, isInViz, isInAlerting])

  return (
    <motion.aside
      animate={{ width: collapsed ? 52 : 220 }}
      className="h-full bg-white dark:bg-[#151a28] border-r border-[#e8eaed] dark:border-[#2a3042] flex flex-col overflow-hidden shrink-0"
    >
      <div className="flex items-center justify-between px-3 h-12 border-b border-[#e8eaed] dark:border-[#2a3042]">
        {!collapsed && <span className="text-[10px] font-semibold text-[#9ca3af] dark:text-[#6b7280] uppercase tracking-widest">Navigate</span>}
        <button onClick={onToggle} className="p-1.5 rounded-lg hover:bg-[#f1f3f4] dark:hover:bg-[#2a3042] text-[#5f6368] dark:text-[#9aa0b0] transition-colors">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {collapsed ? <path d="M9 18l6-6-6-6"/> : <path d="M15 18l-6-6 6-6"/>}
          </svg>
        </button>
      </div>
      <nav className="flex-1 py-3 space-y-0.5 px-2 overflow-y-auto">
        {NAV_SECTIONS.map(item => {
          if (item.children) {
            const isExpanded = !collapsed && expanded === item.key
            const parentActive = item.key === 'rules' ? isInRules : item.key === 'visualizations' ? isInViz : item.key === 'alerting' ? isInAlerting : item.key === 'maindash' ? isInMainDash : false
            return (
              <div key={item.key}>
                <button
                  onClick={() => {
                    if (collapsed) { onToggle(); setExpanded(item.key); return }
                    setExpanded(expanded === item.key ? null : item.key)
                    onSelect(item.key)
                  }}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 text-xs font-medium rounded-lg transition-all duration-150 ${
                    parentActive
                      ? 'bg-[#EF843C]/10 text-[#EF843C] dark:text-[#EF843C] dark:bg-[#EF843C]/10'
                      : 'text-[#5f6368] dark:text-[#9aa0b0] hover:bg-[#f1f3f4] dark:hover:bg-[#2a3042] hover:text-[#324059] dark:hover:text-[#e4e6eb]'
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <NavIcon icon={item.icon} className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
                  {!collapsed && (
                    <svg className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                  )}
                </button>
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      {item.children.map(child => (
                        <button
                          key={child.key}
                          onClick={() => onSelect(child.key)}
                          className={`w-full flex items-center gap-3 pl-8 pr-2.5 py-1.5 text-[11px] font-medium rounded-lg transition-all duration-150 ${
                            active === child.key
                              ? 'bg-[#EF843C]/10 text-[#EF843C] dark:text-[#EF843C] dark:bg-[#EF843C]/10'
                              : 'text-[#5f6368] dark:text-[#9aa0b0] hover:bg-[#f1f3f4] dark:hover:bg-[#2a3042] hover:text-[#324059] dark:hover:text-[#e4e6eb]'
                          }`}
                        >
                          <NavIcon icon={child.icon} className="w-3.5 h-3.5 shrink-0" />
                          <span>{child.label}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          }
          return (
            <button
              key={item.key}
              onClick={() => onSelect(item.key)}
              className={`w-full flex items-center gap-3 px-2.5 py-2 text-xs font-medium rounded-lg transition-all duration-150 ${
                active === item.key
                  ? 'bg-[#EF843C]/10 text-[#EF843C] dark:text-[#EF843C] dark:bg-[#EF843C]/10'
                  : 'text-[#5f6368] dark:text-[#9aa0b0] hover:bg-[#f1f3f4] dark:hover:bg-[#2a3042] hover:text-[#324059] dark:hover:text-[#e4e6eb]'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <NavIcon icon={item.icon} className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>
      <div className="p-3 border-t border-[#e8eaed] dark:border-[#2a3042]">
        {!collapsed && (
          <a href="https://unishield360.com" target="_blank" rel="noopener noreferrer"
            className="text-[10px] text-[#9ca3af] dark:text-[#6b7280] font-medium hover:text-soc-accent transition-colors">
            UniShield SOC v2.0
          </a>
        )}
      </div>
    </motion.aside>
  )
}