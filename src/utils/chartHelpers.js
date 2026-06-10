const PALETTES = {
  security: ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#2563eb', '#7c3aed'],
  ocean: ['#0c4a6e', '#0369a1', '#0284c7', '#38bdf8', '#7dd3fc', '#bae6fd'],
  forest: ['#14532d', '#166534', '#15803d', '#22c55e', '#4ade80', '#86efac'],
  sunset: ['#7c2d12', '#9a3412', '#c2410c', '#ea580c', '#f97316', '#fdba74'],
  neon: ['#f43f5e', '#a855f7', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'],
  mono: ['#111827', '#374151', '#6b7280', '#9ca3af', '#d1d5db', '#f3f4f6']
}

export function getPaletteColors(paletteId) {
  return PALETTES[paletteId] || PALETTES.security
}

export function buildChartConfig(visualization) {
  const config = visualization.config || {}
  return {
    type: visualization.type,
    subtype: visualization.subtype,
    dataSource: config.dataSource || {},
    design: config.design || {},
    display: config.display || {},
    interactions: config.interactions || {}
  }
}

export function getChartIcon(type) {
  const icons = { pie: 'Pie', bar: 'Bar', line: 'Line', heatmap: 'Heat', table: 'Tbl', metric: 'Met', treemap: 'Tree', network: 'Net' }
  return icons[type] || 'Chart'
}
