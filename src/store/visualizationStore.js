import { create } from 'zustand'
import { api, apiPost, apiPut } from '../api'

const CHART_TYPES = [
  { id: 'pie', name: 'Pie Chart', icon: 'pie-chart', subtypes: ['basic', 'donut', 'semi-circle', 'sunburst', 'rose'] },
  { id: 'bar', name: 'Bar Chart', icon: 'bar-chart', subtypes: ['vertical', 'horizontal', 'stacked', 'grouped', 'percentage', 'normalized'] },
  { id: 'line', name: 'Line Chart', icon: 'trending-up', subtypes: ['line', 'smooth', 'area', 'stacked-area', 'combo', 'step'] },
  { id: 'metric', name: 'Metric', icon: 'activity', subtypes: ['single', 'gauge', 'progress', 'stat-trend', 'sparkline', 'waterfall', 'funnel'] },
  { id: 'table', name: 'Table', icon: 'table', subtypes: ['data-grid', 'summary', 'pivot', 'cross-tab', 'aggregation'] },
  { id: 'heatmap', name: 'Heatmap', icon: 'grid', subtypes: ['calendar', 'matrix', 'choropleth'] },
  { id: 'treemap', name: 'Treemap', icon: 'layout', subtypes: ['treemap', 'circle-packing'] },
  { id: 'network', name: 'Network', icon: 'share-2', subtypes: ['sankey', 'force'] }
]

const initialState = {
  currentStep: 1,
  totalSteps: 4,
  chartType: null,
  chartSubtype: null,
  dataConfig: {
    index: 'unishield360-alerts-4.x-*',
    timeRange: { from: 'now-24h', to: 'now' },
    refreshInterval: 30,
    metrics: [{ aggregation: 'count', field: '', label: '', axis: 'left', axisLabel: 'Count' }],
    buckets: { enabled: true, type: 'terms', field: 'rule.level', size: 10, interval: 'auto' },
    filters: [],
    filterMatch: 'and',
    transformations: [],
    query: null,
    chartMode: 'normal',
    orderBucketsBySum: false,
    showValuesOnChart: false
  },
  design: {
    colors: { palette: 'security', custom: [], conditional: [] },
    typography: { title: { fontFamily: 'Inter', size: 18, weight: 'bold', color: '#ffffff' }, labels: { fontFamily: 'Inter', size: 11, color: '#9ca3af' } },
    layout: { padding: [20, 30, 40, 50], background: 'transparent', border: { width: 0, color: '#2a3042', radius: 8 }, shadow: { x: 0, y: 2, blur: 8, color: 'rgba(0,0,0,0.15)' } },
    labels: { show: true, position: 'outside', format: '{name}: {value}' },
    animation: { entry: { type: 'morph', duration: 1000, easing: 'ease-out' }, hover: { scale: 1.05, effect: 'highlight' } }
  },
  display: {
    showLegend: true,
    legendPosition: 'bottom',
    showTitle: true,
    showToolbar: true,
    showTooltip: true,
    dataLabels: { show: true, filter: '', align: 'horizontal', truncate: 200 },
    xAxis: { position: 'bottom', showLines: true, showLabels: true },
    grid: { showXLines: true, showYLines: 'none' },
    threshold: { show: false, value: 0, label: 'Threshold', color: '#dc2626' }
  },
  currentVizId: null,
  previewData: null,
  previewLoading: false,
  previewError: null,
  title: '',
  description: '',
  tags: [],
  isPublic: false,
  isTemplate: false,
  version: 1,
  versionHistory: [],
  visualizations: [],
  showSaveDialog: false
}

function deepFill(obj, defaults) {
  const out = { ...defaults }
  if (!obj || typeof obj !== 'object') return out
  for (const key of Object.keys(obj)) {
    const ov = obj[key], dv = defaults[key]
    if (ov !== null && typeof ov === 'object' && !Array.isArray(ov) && dv && typeof dv === 'object' && !Array.isArray(dv)) {
      out[key] = deepFill(ov, dv)
    } else {
      out[key] = ov
    }
  }
  return out
}

const useVisualizationStore = create((set, get) => ({
  ...initialState,
  chartTypes: CHART_TYPES,

  reset: () => set({ ...initialState, chartTypes: CHART_TYPES }),

  setStep: (step) => set({ currentStep: Math.max(1, Math.min(step, 4)) }),
  nextStep: () => { const s = get().currentStep; if (s < 4) set({ currentStep: s + 1 }) },
  prevStep: () => { const s = get().currentStep; if (s > 1) set({ currentStep: s - 1 }) },

  setChartType: (type, subtype) => set({ chartType: type, chartSubtype: subtype || null }),

  setDataConfig: (partial) => set(state => ({
    dataConfig: { ...state.dataConfig, ...partial }
  })),

  addMetric: (metric) => set(state => ({
    dataConfig: { ...state.dataConfig, metrics: [...state.dataConfig.metrics, metric || { aggregation: 'count', field: '', label: '', axis: 'left', axisLabel: 'Count' }] }
  })),
  removeMetric: (index) => set(state => ({
    dataConfig: { ...state.dataConfig, metrics: state.dataConfig.metrics.filter((_, i) => i !== index) }
  })),
  updateMetric: (index, partial) => set(state => ({
    dataConfig: {
      ...state.dataConfig,
      metrics: state.dataConfig.metrics.map((m, i) => i === index ? { ...m, ...partial } : m)
    }
  })),
  setBuckets: (partial) => set(state => ({
    dataConfig: { ...state.dataConfig, buckets: { ...state.dataConfig.buckets, ...partial } }
  })),

  addFilter: (filter) => set(state => ({
    dataConfig: { ...state.dataConfig, filters: [...state.dataConfig.filters, filter] }
  })),

  removeFilter: (index) => set(state => ({
    dataConfig: {
      ...state.dataConfig,
      filters: state.dataConfig.filters.filter((_, i) => i !== index)
    }
  })),

  addTransformation: (transform) => set(state => ({
    dataConfig: { ...state.dataConfig, transformations: [...state.dataConfig.transformations, transform] }
  })),

  removeTransformation: (index) => set(state => ({
    dataConfig: {
      ...state.dataConfig,
      transformations: state.dataConfig.transformations.filter((_, i) => i !== index)
    }
  })),

  setDesign: (section, values) => set(state => ({
    design: { ...state.design, [section]: { ...state.design[section], ...values } }
  })),

  setDisplay: (partial) => set(state => ({
    display: { ...state.display, ...partial }
  })),
  setChartMode: (mode) => set(state => ({
    dataConfig: { ...state.dataConfig, chartMode: mode }
  })),
  setDisplayNested: (section, values) => set(state => ({
    display: { ...state.display, [section]: { ...state.display[section], ...values } }
  })),

  fetchPreview: async () => {
    set({ previewLoading: true, previewError: null })
    try {
      const state = get()
      const { dataConfig, chartType, chartSubtype } = state
      const { index, timeRange, buckets, metrics } = dataConfig
      const bucketField = buckets?.enabled ? (buckets.field || 'rule.level') : null

      const params = {
        index: index || 'unishield360-alerts-4.x-*',
        start_date: timeRange.from || 'now-24h',
        end_date: timeRange.to || 'now'
      }

      let data = []

      if (chartType === 'line' || chartSubtype?.includes('area')) {
        params.field = '@timestamp'
        params.type = 'date_histogram'
        params.interval = buckets?.interval || '1h'
        params.limit = buckets?.size || 48
        const result = await api('aggregate', params)
        data = (result.buckets || []).map(b => ({
          time: b.key_as_string || new Date(b.key).toISOString(),
          value: b.doc_count
        }))
      } else if (chartType === 'table') {
        params.limit = buckets?.size || 10
        const result = await api('search', params)
        data = (result.results || []).slice(0, params.limit)
      } else if (chartType === 'metric') {
        const result = await api('count', params)
        data = [{ name: 'Total Events', value: result.count || 0, color: '#EF843C' }]
      } else {
        params.field = bucketField || 'agent.name'
        params.type = 'terms'
        params.limit = buckets?.size || 10
        const result = await api('aggregate', params)
        data = (result.buckets || []).map(b => ({
          name: b.key,
          value: b.doc_count
        }))
      }

      set({ previewData: data, previewLoading: false, previewError: null })
    } catch (e) {
      console.warn('Live API failed, falling back to mock:', e.message)
      try {
        const state = get()
        const { dataConfig, chartType } = state
        const { buckets } = dataConfig
        const bucketField = buckets?.enabled ? (buckets.field || 'rule.level') : null
        let mockType = 'categories'
        if (chartType === 'line' || bucketField === '@timestamp') mockType = 'timeline'
        else if (chartType === 'pie') mockType = 'categories'
        else if (chartType === 'bar') mockType = 'agents'
        else if (chartType === 'table') mockType = 'categories'
        const mockData = await api('mock/dashboard-data', { type: mockType, points: buckets?.size || 10, metric: dataConfig.metrics?.[0]?.aggregation || 'count' })
        set({ previewData: mockData, previewLoading: false, previewError: null })
      } catch (mockErr) {
        set({ previewError: e.message, previewLoading: false })
      }
    }
  },

  setTitle: (title) => set({ title }),
  setDescription: (desc) => set({ description: desc }),
  addTag: (tag) => set(state => ({ tags: [...state.tags, tag] })),
  removeTag: (tag) => set(state => ({ tags: state.tags.filter(t => t !== tag) })),
  setPublic: (isPublic) => set({ isPublic }),
  setTemplate: (isTemplate) => set({ isTemplate }),

  setShowSaveDialog: (show) => set({ showSaveDialog: show }),

  saveVisualization: async () => {
    const { chartType, chartSubtype, dataConfig, design, display, title, description, tags, isPublic, isTemplate, currentVizId } = get()
    if (!title) return { error: 'Title is required' }
    const payload = {
      title,
      description,
      type: chartType,
      subtype: chartSubtype,
      config: { dataSource: dataConfig, design, display },
      tags,
      is_public: isPublic,
      is_template: isTemplate
    }
    try {
      let result
      if (currentVizId) {
        result = await apiPut(`visualizations/${currentVizId}`, payload)
      } else {
        result = await apiPost('visualizations', payload)
      }
      return result
    } catch (e) {
      return { error: 'Failed to save visualization: ' + (e.message || 'Unknown error') }
    }
  },

  loadVisualization: async (id) => {
    try {
      const viz = await api('visualizations/' + id)
      if (!viz) return
      const config = viz.config || {}
      set({
        currentVizId: viz.id,
        chartType: viz.type,
        chartSubtype: viz.subtype,
        dataConfig: deepFill(config.dataSource, initialState.dataConfig),
        design: deepFill(config.design, initialState.design),
        display: deepFill(config.display, initialState.display),
        title: viz.title,
        description: viz.description || '',
        tags: viz.tags || [],
        isPublic: viz.is_public,
        isTemplate: viz.is_template,
        version: viz.version || 1,
        currentStep: 1
      })
      const { fetchPreview } = get()
      if (fetchPreview) fetchPreview()
      return true
    } catch (e) {
      console.error('Failed to load visualization:', e)
      return false
    }
  },

  setCurrentVizId: (id) => set({ currentVizId: id }),

  loadVersions: async (id) => {
    try {
      const versions = await api('visualizations/' + id + '/versions')
      set({ versionHistory: versions })
    } catch (e) {
      console.error('Failed to load versions:', e)
    }
  },

  loadVisualizations: async () => {
    try {
      const list = await api('visualizations')
      set({ visualizations: list })
    } catch (e) {
      console.error('Failed to load visualizations:', e)
    }
  }
}))

export default useVisualizationStore
