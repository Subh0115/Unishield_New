import { api } from '../api'

export function buildAggregationQuery(dataConfig) {
  const { metrics = [], buckets = {}, filters = [], filterMatch = 'and', index, timeRange } = dataConfig
  const params = {
    index: index || 'unishield360-alerts-4.x-*',
    start_date: timeRange?.from || 'now-24h',
    end_date: timeRange?.to || 'now'
  }

  const bucketField = buckets?.enabled ? buckets.field : null
  const bucketType = buckets?.type || 'terms'

  if (bucketField) {
    params.field = bucketField
    params.type = bucketType
    params.limit = buckets?.size || 10
    if (bucketType === 'date_histogram') {
      params.interval = buckets?.interval || '1h'
    }
  }

  return params
}

export async function fetchAggregationData(dataConfig, chartType) {
  const { metrics = [], buckets = {}, index, timeRange } = dataConfig
  const params = buildAggregationQuery(dataConfig)

  if (!chartType) return []

  try {
    if (chartType === 'line' || chartSubtypeIs(chartType, 'area')) {
      params.field = '@timestamp'
      params.type = 'date_histogram'
      params.interval = buckets?.interval || '1h'
      params.limit = buckets?.size || 48
      const res = await api('aggregate', params)
      return (res?.buckets || []).map(b => ({
        time: b.key_as_string || new Date(b.key).toISOString(),
        value: b.doc_count
      }))
    }

    if (chartType === 'metric') {
      const res = await api('count', {
        index: index || 'unishield360-alerts-4.x-*',
        start_date: timeRange?.from || 'now-24h',
        end_date: timeRange?.to || 'now'
      })
      return [{ name: 'Events', value: res?.count || 0 }]
    }

    if (chartType === 'table') {
      const res = await api('search', {
        index: index || 'unishield360-alerts-4.x-*',
        limit: buckets?.size || 10,
        sort: '@timestamp', order: 'desc',
        start_date: timeRange?.from || 'now-24h',
        end_date: timeRange?.to || 'now'
      })
      return res?.results || []
    }

    const res = await api('aggregate', params)
    return (res?.buckets || []).map(b => ({
      name: b.key,
      value: b.doc_count
    }))
  } catch {
    return null
  }
}

function chartSubtypeIs(chartType, subtype) {
  return false
}

export function generateMockData(dataConfig, chartType) {
  const { buckets = {} } = dataConfig
  const count = buckets?.size || 5
  const data = []

  if (chartType === 'line') {
    for (let i = count; i >= 0; i--) {
      data.push({ time: new Date(Date.now() - i * 3600000).toISOString(), value: Math.floor(Math.random() * 500 + 50) })
    }
    return data
  }

  const names = chartType === 'pie'
    ? ['Critical', 'High', 'Medium', 'Low', 'Info']
    : chartType === 'bar'
      ? ['agent-01', 'agent-02', 'agent-03', 'agent-04', 'agent-05']
      : ['Item A', 'Item B', 'Item C', 'Item D', 'Item E']

  names.slice(0, count).forEach(n => {
    data.push({ name: n, value: Math.floor(Math.random() * 500 + 10) })
  })
  return data
}

export function extractFieldPaths(obj, prefix) {
  prefix = prefix || ''
  const paths = []
  for (const key of Object.keys(obj || {})) {
    const p = prefix ? `${prefix}.${key}` : key
    paths.push(p)
    if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
      paths.push(...extractFieldPaths(obj[key], p))
    }
  }
  return paths
}

export async function fetchFields(index) {
  try {
    const d = await api('fields', { index: index || 'unishield360-alerts-4.x-*' })
    if (d?.fields && Array.isArray(d.fields) && d.fields.length > 0) return d.fields
  } catch {}
  const sample = await api('search', { index: index || 'unishield360-alerts-4.x-*', limit: 3, sort: '@timestamp', order: 'desc' }).catch(() => null)
  if (sample?.results?.length > 0) {
    const paths = new Set()
    for (const doc of sample.results) extractFieldPaths(doc).forEach(p => paths.add(p))
    return [...paths].map(name => ({ name, type: 'keyword' }))
  }
  return []
}
