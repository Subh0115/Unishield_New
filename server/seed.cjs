const DEMO_VIZ_CONFIGS = [
  {
    id: 'viz_alert_timeline', title: 'Alert Timeline (24h)', type: 'line', subtype: 'area',
    tags: ['timeline', 'alerts', 'realtime'],
    config: {
      dataSource: { index: 'unishield360-alerts-4.x-*', timeRange: { from: 'now-24h', to: 'now' }, refreshInterval: 30, mockType: 'timeline' },
      design: { colors: { palette: 'sunset' }, typography: { title: { fontFamily: 'Inter', size: 16, weight: 'bold', color: '#e4e6eb' } } },
      display: { showLegend: true, legendPosition: 'bottom', showTitle: true }
    }
  },
  {
    id: 'viz_severity_donut', title: 'Alert Severity Distribution', type: 'pie', subtype: 'donut',
    tags: ['severity', 'distribution', 'security'],
    config: {
      dataSource: { index: 'unishield360-alerts-4.x-*', timeRange: { from: 'now-24h', to: 'now' }, mockType: 'categories' },
      design: { colors: { palette: 'security' } },
      display: { showLegend: true, legendPosition: 'bottom', showTitle: true }
    }
  },
  {
    id: 'viz_top_agents', title: 'Top 10 Agents by Alerts', type: 'bar', subtype: 'horizontal',
    tags: ['agents', 'top', 'ranking'],
    config: {
      dataSource: { index: 'unishield360-alerts-4.x-*', timeRange: { from: 'now-7d', to: 'now' }, mockType: 'agents' },
      design: { colors: { palette: 'ocean' } },
      display: { showLegend: false, showTitle: true }
    }
  },
  {
    id: 'viz_critical_metric', title: 'Critical Alerts', type: 'metric', subtype: 'single',
    tags: ['critical', 'kpi', 'overview'],
    config: {
      dataSource: { index: 'unishield360-alerts-4.x-*', timeRange: { from: 'now-24h', to: 'now' }, mockType: 'categories' },
      design: { colors: { palette: 'security' }, typography: { title: { size: 14 } } },
      display: { showTitle: true, showToolbar: false }
    }
  },
  {
    id: 'viz_recent_table', title: 'Recent Alerts', type: 'table', subtype: 'data-grid',
    tags: ['recent', 'alerts', 'table'],
    config: {
      dataSource: { index: 'unishield360-alerts-4.x-*', timeRange: { from: 'now-1h', to: 'now' }, mockType: 'timeline' },
      design: {},
      display: { showTitle: true, showToolbar: false }
    }
  },
  {
    id: 'viz_compliance_gauge', title: 'Compliance Score', type: 'metric', subtype: 'gauge',
    tags: ['compliance', 'score', 'gauge'],
    config: {
      dataSource: { index: 'unishield360-alerts-4.x-*', mockType: 'categories' },
      design: { colors: { palette: 'forest' } },
      display: { showTitle: true }
    }
  },
  {
    id: 'viz_protocol_treemap', title: 'Traffic by Protocol', type: 'pie', subtype: 'basic',
    tags: ['network', 'protocol', 'traffic'],
    config: {
      dataSource: { index: 'unishield360-alerts-4.x-*', mockType: 'categories' },
      design: { colors: { palette: 'neon' } },
      display: { showLegend: true, showTitle: true }
    }
  },
  {
    id: 'viz_top_rules', title: 'Top Alert Rules', type: 'bar', subtype: 'vertical',
    tags: ['rules', 'top', 'ranking'],
    config: {
      dataSource: { index: 'unishield360-alerts-4.x-*', timeRange: { from: 'now-24h', to: 'now' }, mockType: 'rules' },
      design: { colors: { palette: 'sunset' } },
      display: { showLegend: false, showTitle: true }
    }
  },
  {
    id: 'viz_malware_timeline', title: 'Malware Detection Trend', type: 'line', subtype: 'smooth',
    tags: ['malware', 'threat', 'timeline'],
    config: {
      dataSource: { index: 'unishield360-alerts-4.x-*', mockType: 'timeline' },
      design: { colors: { palette: 'neon' } },
      display: { showLegend: true, showTitle: true }
    }
  },
  {
    id: 'viz_agent_status', title: 'Agent Status Overview', type: 'metric', subtype: 'progress',
    tags: ['agents', 'status', 'health'],
    config: {
      dataSource: { mockType: 'categories' },
      design: { colors: { palette: 'forest' } },
      display: { showTitle: true }
    }
  },
  {
    id: 'viz_heatmap_activity', title: 'Activity Heatmap', type: 'heatmap', subtype: 'matrix',
    tags: ['activity', 'heatmap', 'pattern'],
    config: {
      dataSource: { mockType: 'categories' },
      design: { colors: { palette: 'sunset' } },
      display: { showTitle: true }
    }
  },
  {
    id: 'viz_os_distribution', title: 'OS Distribution', type: 'pie', subtype: 'donut',
    tags: ['os', 'distribution', 'assets'],
    config: {
      dataSource: { mockType: 'categories' },
      design: { colors: { palette: 'ocean' } },
      display: { showLegend: true, showTitle: true }
    }
  }
]

const DEMO_DASHBOARDS = [
  {
    id: 'dash_soc_overview', title: 'SOC Overview', description: 'Real-time security operations center overview',
    widgets: [
      { vizId: 'viz_alert_timeline', x: 0, y: 0, w: 8, h: 3 },
      { vizId: 'viz_severity_donut', x: 8, y: 0, w: 4, h: 3 },
      { vizId: 'viz_top_agents', x: 0, y: 3, w: 4, h: 3 },
      { vizId: 'viz_critical_metric', x: 4, y: 3, w: 2, h: 3 },
      { vizId: 'viz_recent_table', x: 6, y: 3, w: 6, h: 3 }
    ]
  },
  {
    id: 'dash_compliance', title: 'Compliance Dashboard', description: 'PCI, GDPR, HIPAA compliance monitoring',
    widgets: [
      { vizId: 'viz_severity_donut', x: 0, y: 0, w: 4, h: 3, title: 'PCI Alert Categories' },
      { vizId: 'viz_alert_timeline', x: 4, y: 0, w: 4, h: 3, title: 'GDPR Events Timeline' },
      { vizId: 'viz_compliance_gauge', x: 8, y: 0, w: 4, h: 3, title: 'HIPAA Compliance Score' },
      { vizId: 'viz_recent_table', x: 0, y: 3, w: 6, h: 3, title: 'Failed Audits' },
      { vizId: 'viz_top_rules', x: 6, y: 3, w: 6, h: 3, title: 'Compliance by Standard' }
    ]
  },
  {
    id: 'dash_network', title: 'Network Security', description: 'Traffic analysis and network threat monitoring',
    widgets: [
      { vizId: 'viz_protocol_treemap', x: 0, y: 0, w: 4, h: 3, title: 'Traffic by Protocol' },
      { vizId: 'viz_top_agents', x: 4, y: 0, w: 4, h: 3, title: 'Top Source IPs' },
      { vizId: 'viz_alert_timeline', x: 8, y: 0, w: 4, h: 3, title: 'Port Scan Timeline' },
      { vizId: 'viz_recent_table', x: 0, y: 3, w: 12, h: 3, title: 'Top Talkers' }
    ]
  },
  {
    id: 'dash_endpoint', title: 'Endpoint Security', description: 'Agent health, malware, and vulnerability monitoring',
    widgets: [
      { vizId: 'viz_agent_status', x: 0, y: 0, w: 3, h: 2, title: 'Total Agents' },
      { vizId: 'viz_critical_metric', x: 3, y: 0, w: 3, h: 2, title: 'Active Alerts' },
      { vizId: 'viz_compliance_gauge', x: 6, y: 0, w: 3, h: 2, title: 'Critical Vulnerabilities' },
      { vizId: 'viz_agent_status', x: 9, y: 0, w: 3, h: 2, title: 'Compliance Score' },
      { vizId: 'viz_malware_timeline', x: 0, y: 2, w: 6, h: 3, title: 'Malware Detection Trend' },
      { vizId: 'viz_os_distribution', x: 6, y: 2, w: 3, h: 3, title: 'OS Distribution' },
      { vizId: 'viz_top_rules', x: 9, y: 2, w: 3, h: 3, title: 'Top Vulnerabilities' }
    ]
  },
  {
    id: 'dash_executive', title: 'Executive Summary', description: 'High-level security posture overview for management',
    widgets: [
      { vizId: 'viz_critical_metric', x: 0, y: 0, w: 3, h: 2, title: 'Total Alerts (24h)' },
      { vizId: 'viz_malware_timeline', x: 3, y: 0, w: 3, h: 2, title: 'Alert Trend' },
      { vizId: 'viz_severity_donut', x: 6, y: 0, w: 3, h: 2, title: 'Critical Count' },
      { vizId: 'viz_compliance_gauge', x: 9, y: 0, w: 3, h: 2, title: 'Compliance Score' },
      { vizId: 'viz_top_rules', x: 0, y: 2, w: 6, h: 3, title: 'Top 5 Rules' },
      { vizId: 'viz_severity_donut', x: 6, y: 2, w: 3, h: 3, title: 'Alert Severity' },
      { vizId: 'viz_recent_table', x: 9, y: 2, w: 3, h: 3, title: 'Recent Critical Alerts' }
    ]
  }
]

function seedDemoData(db) {
  console.log('🌱 Seeding demo visualizations and dashboards...')

  const now = new Date().toISOString()
  const adminId = 'user_admin'
  let seededVizzes = 0
  let seededDashboards = 0

  // Check if already seeded
  const existingViz = db.prepare('SELECT COUNT(*) as cnt FROM visualizations').get()
  if (existingViz.cnt > 0) {
    console.log(`✔ ${existingViz.cnt} visualizations already exist, skipping seed`)
    return { visualizations: existingViz.cnt, dashboards: 0 }
  }

  // Seed visualizations
  const insertViz = db.prepare(`INSERT INTO visualizations (id, user_id, title, description, type, subtype, config, version, is_template, tags, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?, ?)`)

  for (const v of DEMO_VIZ_CONFIGS) {
    insertViz.run(v.id, adminId, v.title, v.description || '', v.type, v.subtype,
      JSON.stringify(v.config), JSON.stringify(v.tags || []), now, now)
    seededVizzes++
  }
  console.log(`✔ ${seededVizzes} demo visualizations created`)

  // Seed dashboards + widgets
  const insertDash = db.prepare(`INSERT INTO dashboards (id, user_id, title, description, layout_config, settings, is_public, created_at, updated_at)
    VALUES (?, ?, ?, ?, '{"cols":12,"rowHeight":100,"padding":[10,10]}', '{"refreshInterval":30,"theme":"dark","timeRange":{"from":"now-24h","to":"now"},"globalFilters":{"selectedAgents":[],"selectedSeverities":[],"customFilters":[]}}', 1, ?, ?)`)
  const insertWidget = db.prepare(`INSERT INTO dashboard_widgets (id, dashboard_id, visualization_id, position_x, position_y, width, height, override_config, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)

  for (const dash of DEMO_DASHBOARDS) {
    insertDash.run(dash.id, adminId, dash.title, dash.description, now, now)
    dash.widgets.forEach((w, i) => {
      const widgetId = 'wgt_' + dash.id + '_' + i
      insertWidget.run(widgetId, dash.id, w.vizId, w.x, w.y, w.w, w.h,
        JSON.stringify({ title: w.title || '' }), i, now, now)
    })
    seededDashboards++
  }
  console.log(`✔ ${seededDashboards} demo dashboards created with ${DEMO_DASHBOARDS.reduce((s, d) => s + d.widgets.length, 0)} total widgets`)

  return { visualizations: seededVizzes, dashboards: seededDashboards }
}

module.exports = { seedDemoData, DEMO_VIZ_CONFIGS, DEMO_DASHBOARDS }
