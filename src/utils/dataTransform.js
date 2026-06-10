export function applyTransformations(data, transformations = []) {
  let result = [...data]
  for (const t of transformations) {
    switch (t.type) {
      case 'aggregate':
        result = aggregateData(result, t.config)
        break
      case 'sort':
        result = sortData(result, t.config)
        break
      case 'limit':
        result = limitData(result, t.config)
        break
      case 'format':
        result = formatData(result, t.config)
        break
    }
  }
  return result
}

function aggregateData(data, config = {}) {
  const { groupBy = [], metrics = [] } = config
  if (!groupBy.length) return data
  const groups = {}
  for (const row of data) {
    const key = groupBy.map(f => resolveField(row, f)).join('|')
    if (!groups[key]) groups[key] = { key, count: 0, rows: [] }
    groups[key].rows.push(row)
    groups[key].count++
  }
  return Object.values(groups).map(g => {
    const entry = { name: g.key, value: g.count }
    for (const m of metrics) {
      if (m.type === 'sum') entry[m.name || 'sum'] = g.rows.reduce((s, r) => s + (parseFloat(resolveField(r, m.field)) || 0), 0)
      if (m.type === 'avg') entry[m.name || 'avg'] = g.rows.reduce((s, r) => s + (parseFloat(resolveField(r, m.field)) || 0), 0) / g.rows.length
      if (m.type === 'min') entry[m.name || 'min'] = Math.min(...g.rows.map(r => parseFloat(resolveField(r, m.field)) || 0))
      if (m.type === 'max') entry[m.name || 'max'] = Math.max(...g.rows.map(r => parseFloat(resolveField(r, m.field)) || 0))
    }
    return entry
  })
}

function sortData(data, config = {}) {
  const { field = 'value', order = 'desc' } = config
  return [...data].sort((a, b) => {
    const va = a[field] || 0
    const vb = b[field] || 0
    return order === 'desc' ? vb - va : va - vb
  })
}

function limitData(data, config = {}) {
  const { size = 10 } = config
  return data.slice(0, size)
}

function formatData(data, config = {}) {
  const { template = '{name}: {value}' } = config
  return data.map(d => ({
    ...d,
    formatted: template.replace(/\{(\w+)\}/g, (_, k) => d[k] !== undefined ? d[k] : '')
  }))
}

function resolveField(obj, path) {
  return path.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj)
}

export function transformForChart(data, chartType) {
  if (!data || !data.length) return []
  if (chartType === 'line' || chartType === 'area') {
    return data.map((d, i) => ({
      time: d.key_as_string || d.key || d.time || `Point ${i}`,
      value: d.doc_count || d.value || d.count || 0
    }))
  }
  if (chartType === 'pie' || chartType === 'bar') {
    return data.map(d => ({
      name: d.key || d.name || 'Unknown',
      value: d.doc_count || d.value || d.count || 0
    }))
  }
  return data
}
