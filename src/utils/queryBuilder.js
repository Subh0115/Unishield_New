export function buildElasticQuery(dataConfig) {
  const { filters = [], filterMatch = 'and', timeRange, query } = dataConfig
  if (query) {
    try { return typeof query === 'string' ? JSON.parse(query) : query } catch { return {} }
  }

  const must = []
  const filter = []

  if (timeRange) {
    filter.push({
      range: { '@timestamp': { gte: timeRange.from || 'now-24h', lte: timeRange.to || 'now' } }
    })
  }

  for (const f of filters) {
    if (!f.field || !f.operator) continue
    const clause = buildClause(f)
    if (clause) {
      if (f.operator === 'exists' || f.operator === 'does not exist') {
        filter.push(clause)
      } else {
        must.push(clause)
      }
    }
  }

  const bool = {}
  if (must.length) bool.must = must
  if (filter.length) bool.filter = filter
  if (must.length && filterMatch === 'or') {
    bool.minimum_should_match = 1
    bool.should = must.splice(0)
    delete bool.must
  }

  return Object.keys(bool).length ? { bool } : { match_all: {} }
}

function buildClause(f) {
  const { field, operator, value } = f
  switch (operator) {
    case 'is': return { term: { [field]: value } }
    case 'is not': return { bool: { must_not: { term: { [field]: value } } } }
    case 'is greater than': return { range: { [field]: { gt: value } } }
    case 'is less than': return { range: { [field]: { lt: value } } }
    case 'is greater than or equal': return { range: { [field]: { gte: value } } }
    case 'is less than or equal': return { range: { [field]: { lte: value } } }
    case 'contains': return { wildcard: { [field]: `*${value}*` } }
    case 'starts with': return { prefix: { [field]: value } }
    case 'exists': return { exists: { field } }
    case 'does not exist': return { bool: { must_not: { exists: { field } } } }
    default: return { term: { [field]: value } }
  }
}

export function buildDQL(dataConfig) {
  const { filters = [], filterMatch = 'and' } = dataConfig
  const parts = filters.map(f => {
    const val = /^\d+(\.\d+)?$/.test(f.value) ? f.value : `"${f.value}"`
    return `${f.field}:${val}`
  })
  return parts.length ? parts.join(` ${filterMatch === 'and' ? 'AND' : 'OR'} `) : '*'
}
