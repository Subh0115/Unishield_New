// Smart chart auto-configuration engine
// Analyzes Wazuh API fields and recommends optimal chart setup

const FIELD_CATEGORIES = {
  numeric: ['number', 'long', 'integer', 'float', 'double', 'short', 'byte'],
  string: ['string', 'text', 'keyword'],
  date: ['date'],
  ip: ['ip'],
  boolean: ['boolean'],
}

const AGG_MAP = {
  count: { label: 'Count', needsField: false },
  avg: { label: 'Average', needsField: true, fieldTypes: ['numeric'] },
  sum: { label: 'Sum', needsField: true, fieldTypes: ['numeric'] },
  min: { label: 'Min', needsField: true, fieldTypes: ['numeric'] },
  max: { label: 'Max', needsField: true, fieldTypes: ['numeric'] },
  cardinality: { label: 'Unique Count', needsField: true, fieldTypes: ['string', 'ip', 'numeric'] },
  percentile: { label: 'Percentile', needsField: true, fieldTypes: ['numeric'] },
  std_dev: { label: 'Std Dev', needsField: true, fieldTypes: ['numeric'] },
}

export function categorizeField(field) {
  const t = (field.type || 'string').toLowerCase()
  for (const [cat, types] of Object.entries(FIELD_CATEGORIES)) {
    if (types.includes(t)) return cat
  }
  return 'string'
}

function cardinalityHint(name) {
  const low = ['level', 'status', 'severity', 'priority', 'category', 'type', 'protocol', 'method', 'action', 'stage', 'phase', 'grade', 'tier', 'class', 'group', 'region', 'os']
  const parts = name.toLowerCase().split('.')
  const last = parts[parts.length - 1]
  if (low.includes(last)) return 'low'
  return 'high'
}

const FIELD_SCORES = {
  'rule.level': { category: 'numeric', importance: 10, label: 'Alert Level' },
  'rule.id': { category: 'string', importance: 7, label: 'Rule ID' },
  'rule.description': { category: 'string', importance: 5, label: 'Rule Description' },
  'rule.mitre.tactic': { category: 'string', importance: 8, label: 'MITRE Tactic' },
  'rule.mitre.technique': { category: 'string', importance: 7, label: 'MITRE Technique' },
  'rule.mitre.id': { category: 'string', importance: 6, label: 'MITRE ID' },
  'rule.category': { category: 'string', importance: 8, label: 'Rule Category' },
  'rule.groups': { category: 'string', importance: 6, label: 'Rule Groups' },
  'agent.name': { category: 'string', importance: 9, label: 'Agent Name' },
  'agent.id': { category: 'string', importance: 7, label: 'Agent ID' },
  'agent.ip': { category: 'ip', importance: 6, label: 'Agent IP' },
  'agent.os.name': { category: 'string', importance: 6, label: 'OS Name' },
  'agent.status': { category: 'string', importance: 5, label: 'Agent Status' },
  'agent.version': { category: 'string', importance: 4, label: 'Agent Version' },
  'srcip': { category: 'ip', importance: 8, label: 'Source IP' },
  'dstip': { category: 'ip', importance: 8, label: 'Dest IP' },
  'srcport': { category: 'numeric', importance: 7, label: 'Source Port' },
  'dstport': { category: 'numeric', importance: 7, label: 'Dest Port' },
  'protocol': { category: 'string', importance: 8, label: 'Protocol' },
  'location': { category: 'string', importance: 5, label: 'Location' },
  '@timestamp': { category: 'date', importance: 10, label: 'Timestamp' },
  'data.vulnerability.severity': { category: 'string', importance: 8, label: 'Vuln Severity' },
  'data.vulnerability.cve': { category: 'string', importance: 7, label: 'CVE ID' },
  'data.vulnerability.title': { category: 'string', importance: 5, label: 'Vuln Title' },
  'data.malware.name': { category: 'string', importance: 8, label: 'Malware Name' },
  'data.malware.type': { category: 'string', importance: 7, label: 'Malware Type' },
  'data.status': { category: 'string', importance: 5, label: 'Status' },
  'data.action': { category: 'string', importance: 6, label: 'Action' },
}

export function enrichField(field) {
  const known = FIELD_SCORES[field.name]
  const cat = known ? known.category : categorizeField(field)
  return {
    name: field.name,
    type: field.type || 'string',
    category: cat,
    label: known?.label || field.label || field.name,
    importance: known?.importance || 3,
    cardinality: cardinalityHint(field.name),
    isNumeric: cat === 'numeric',
    isString: cat === 'string',
    isDate: cat === 'date',
    isIp: cat === 'ip',
  }
}

const CHART_RULES = [
  {
    id: 'pie',
    score: (cats, fields) => {
      const strings = fields.filter(f => f.isString && f.cardinality === 'low')
      const nums = fields.filter(f => f.isNumeric)
      if (strings.length >= 1 && nums.length >= 0) return 70 + strings.length * 5
      return 0
    },
    recommendSubtype: (fields) => {
      if (fields.some(f => f.cardinality === 'low' && f.importance >= 7)) return 'donut'
      return 'basic'
    },
    recommendConfig: (fields) => {
      const bucketField = fields.find(f => f.isString && f.cardinality === 'low') || fields.find(f => f.isString) || { name: 'rule.level' }
      const metricField = fields.find(f => f.isNumeric)
      return {
        metrics: [{ aggregation: 'count', field: '', label: 'Count', axis: 'left', axisLabel: 'Count' }],
        buckets: { enabled: true, type: 'terms', field: bucketField.name, size: 10, interval: 'auto' },
      }
    }
  },
  {
    id: 'bar',
    score: (cats, fields) => {
      const strings = fields.filter(f => f.isString)
      const nums = fields.filter(f => f.isNumeric)
      if (strings.length >= 1 && nums.length >= 0) return 80 + strings.length * 3
      if (strings.length >= 1) return 60
      return 0
    },
    recommendSubtype: (fields) => {
      const highCard = fields.filter(f => f.isString && f.cardinality === 'high')
      if (highCard.length > 3) return 'horizontal'
      return 'vertical'
    },
    recommendConfig: (fields) => {
      const bucketField = fields.find(f => f.isString && f.importance >= 7) || fields.find(f => f.isString) || { name: 'agent.name' }
      return {
        metrics: [{ aggregation: 'count', field: '', label: 'Count', axis: 'left', axisLabel: 'Count' }],
        buckets: { enabled: true, type: 'terms', field: bucketField.name, size: 10, interval: 'auto' },
      }
    }
  },
  {
    id: 'line',
    score: (cats, fields) => {
      const hasDate = fields.some(f => f.isDate)
      const nums = fields.filter(f => f.isNumeric)
      if (hasDate && nums.length >= 1) return 90
      if (hasDate) return 70
      return 0
    },
    recommendSubtype: (fields) => {
      const nums = fields.filter(f => f.isNumeric)
      if (nums.length >= 2) return 'combo'
      return 'line'
    },
    recommendConfig: (fields) => {
      const metricField = fields.find(f => f.isNumeric) || { name: '' }
      return {
        metrics: [{ aggregation: metricField.name ? 'avg' : 'count', field: metricField.name, label: metricField.name ? `Avg ${metricField.label}` : 'Event Count', axis: 'left', axisLabel: 'Count' }],
        buckets: { enabled: true, type: 'date_histogram', field: '@timestamp', size: 48, interval: '1h' },
      }
    }
  },
  {
    id: 'metric',
    score: (cats, fields) => {
      if (fields.length === 0) return 50
      const nums = fields.filter(f => f.isNumeric)
      if (nums.length >= 1) return 85 + nums.length * 5
      return 50
    },
    recommendSubtype: (fields) => {
      const nums = fields.filter(f => f.isNumeric)
      if (nums.length >= 2) return 'stat-trend'
      if (nums.some(f => f.name.includes('score') || f.name.includes('pct'))) return 'gauge'
      return 'single'
    },
    recommendConfig: (fields) => {
      const metricField = fields.find(f => f.isNumeric) || { name: '' }
      const agg = metricField.name ? 'avg' : 'count'
      return {
        metrics: [{ aggregation: agg, field: metricField.name, label: metricField.name ? `Avg ${metricField.label}` : 'Total Events', axis: 'left', axisLabel: 'Value' }],
        buckets: { enabled: false, type: 'terms', field: 'rule.level', size: 10, interval: 'auto' },
      }
    }
  },
  {
    id: 'table',
    score: (cats, fields) => {
      if (fields.length === 0) return 60
      const tops = fields.filter(f => f.importance >= 5)
      if (tops.length >= 2) return 75 + tops.length * 3
      return 60
    },
    recommendSubtype: () => 'data-grid',
    recommendConfig: (fields) => {
      return {
        metrics: [{ aggregation: 'count', field: '', label: 'Count', axis: 'left', axisLabel: 'Count' }],
        buckets: { enabled: false, type: 'terms', field: 'rule.level', size: 10, interval: 'auto' },
      }
    }
  },
  {
    id: 'heatmap',
    score: (cats, fields) => {
      const strings = fields.filter(f => f.isString && f.cardinality === 'low')
      const nums = fields.filter(f => f.isNumeric)
      const hasDate = fields.some(f => f.isDate)
      if (strings.length >= 2 && nums.length >= 1) return 80
      if (hasDate && nums.length >= 1) return 70
      if (strings.length >= 1 && nums.length >= 1) return 60
      return 0
    },
    recommendSubtype: (fields) => {
      if (fields.some(f => f.isDate)) return 'calendar'
      return 'matrix'
    },
    recommendConfig: (fields) => {
      const xField = fields.find(f => f.isString && f.cardinality === 'low') || fields.find(f => f.isString) || { name: 'rule.level' }
      const yField = fields.find(f => f.isString && f.name !== xField.name) || { name: 'agent.name' }
      return {
        metrics: [{ aggregation: 'count', field: '', label: 'Count', axis: 'left', axisLabel: 'Intensity' }],
        buckets: { enabled: true, type: 'terms', field: xField.name, size: 10, interval: 'auto' },
      }
    }
  },
  {
    id: 'treemap',
    score: (cats, fields) => {
      const strings = fields.filter(f => f.isString && f.cardinality === 'low')
      const nums = fields.filter(f => f.isNumeric)
      if (strings.length >= 1 && nums.length >= 0) return 65 + strings.length * 5
      return 0
    },
    recommendSubtype: (fields) => {
      if (fields.filter(f => f.isString).length >= 2) return 'circle-packing'
      return 'treemap'
    },
    recommendConfig: (fields) => {
      const bucketField = fields.find(f => f.isString && f.cardinality === 'low') || fields.find(f => f.isString) || { name: 'rule.level' }
      return {
        metrics: [{ aggregation: 'count', field: '', label: 'Count', axis: 'left', axisLabel: 'Size' }],
        buckets: { enabled: true, type: 'terms', field: bucketField.name, size: 20, interval: 'auto' },
      }
    }
  },
  {
    id: 'network',
    score: (cats, fields) => {
      const ips = fields.filter(f => f.isIp)
      if (ips.length >= 2) return 90
      if (ips.length >= 1) return 70
      return 0
    },
    recommendSubtype: (fields) => {
      const ips = fields.filter(f => f.isIp)
      if (ips.length >= 2) return 'sankey'
      return 'force'
    },
    recommendConfig: (fields) => {
      return {
        metrics: [{ aggregation: 'count', field: '', label: 'Connections', axis: 'left', axisLabel: 'Count' }],
        buckets: { enabled: true, type: 'terms', field: 'srcip', size: 20, interval: 'auto' },
      }
    }
  },
]

export function analyzeFields(rawFields) {
  if (!rawFields || rawFields.length === 0) return { fields: [], categories: {} }
  const enriched = rawFields.map(enrichField)
  const cats = {}
  for (const f of enriched) {
    cats[f.category] = (cats[f.category] || 0) + 1
  }
  return { fields: enriched, categories: cats }
}

export function recommendCharts(fields) {
  const { fields: enriched, categories: cats } = analyzeFields(fields)
  if (enriched.length === 0) {
    return CHART_RULES.map(r => ({ ...r, score: 50, subtype: r.recommendSubtype([]), config: r.recommendConfig([]), rank: 5 }))
  }

  const scored = CHART_RULES.map(rule => {
    const score = rule.score(cats, enriched)
    return {
      ...rule,
      score,
      subtype: rule.recommendSubtype(enriched),
      config: rule.recommendConfig(enriched),
      rank: 0,
    }
  })

  scored.sort((a, b) => b.score - a.score)
  scored.forEach((r, i) => { r.rank = i + 1 })

  return scored
}

export function autoConfigure(chartType, fields) {
  const { fields: enriched } = analyzeFields(fields)
  const rule = CHART_RULES.find(r => r.id === chartType)
  if (!rule) return null
  return {
    chartType: rule.id,
    chartSubtype: rule.recommendSubtype(enriched),
    dataConfig: rule.recommendConfig(enriched),
  }
}

export function designDefaults(chartType) {
  const palette = {
    pie: 'security',
    bar: 'ocean',
    line: 'sunset',
    metric: 'forest',
    table: 'cool',
    heatmap: 'neon',
    treemap: 'cyber',
    network: 'matrix',
  }
  return {
    colors: { palette: palette[chartType] || 'security', custom: [], conditional: [] },
    labels: { show: true, position: 'outside', format: '{name}: {value}' },
    animation: { entry: { type: 'morph', duration: 1000, easing: 'ease-out' }, hover: { scale: 1.05, effect: 'highlight' } },
  }
}
