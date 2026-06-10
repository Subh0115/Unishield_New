import { create } from 'zustand'
import { api, apiPost, apiPut, apiDelete } from '../api'

const useDashboardStore = create((set, get) => ({
  currentDashboard: null,
  dashboards: [],
  widgets: {},
  widgetOrder: [],
  dataCache: {},
  globalFilters: {
    timeRange: { from: 'now-24h', to: 'now' },
    selectedAgents: [],
    selectedSeverities: [],
    customFilters: [],
    dql: '',
    filterMatch: 'and'
  },
  ui: {
    isLibraryOpen: false,
    isConfigPanelOpen: false,
    selectedWidgetId: null,
    isDragging: false,
    isSaving: false,
    connectionStatus: 'connected',
    fullscreenWidgetId: null,
    isEditMode: false,
    isDashboardFullscreen: false
  },
  drillDownStack: [],
  undoStack: [],
  redoStack: [],

  setUi: (partial) => set(state => ({
    ui: { ...state.ui, ...partial }
  })),

  loadDashboards: async () => {
    try {
      const list = await api('dashboards')
      set({ dashboards: list })
    } catch (e) {
      console.error('Failed to load dashboards:', e)
    }
  },

  loadDashboard: async (id) => {
    try {
      const dash = await api('dashboards/' + id)
      const widgets = {}
      const widgetOrder = []
      if (dash.widgets) {
        for (const w of dash.widgets) {
          widgets[w.id] = w
          widgetOrder.push(w.id)
        }
      }
      set({
        currentDashboard: dash,
        widgets,
        widgetOrder,
        undoStack: [],
        redoStack: []
      })
      get().refreshAllWidgets()
    } catch (e) {
      console.error('Failed to load dashboard:', e)
    }
  },

  saveDashboard: async () => {
    const { currentDashboard, widgets, widgetOrder } = get()
    if (!currentDashboard) return
    set(state => ({ ui: { ...state.ui, isSaving: true } }))
    try {
      const layoutWidgets = widgetOrder.map(id => ({
        id,
        visualization_id: widgets[id].visualization_id,
        position_x: widgets[id].position_x || 0,
        position_y: widgets[id].position_y || 0,
        width: widgets[id].width || 4,
        height: widgets[id].height || 3,
        override_config: widgets[id].override_config || {}
      }))
      await apiPut('dashboards/' + currentDashboard.id, {
        title: currentDashboard.title,
        description: currentDashboard.description,
        layout_config: currentDashboard.layout_config,
        settings: currentDashboard.settings
      })
      await apiPut('dashboards/' + currentDashboard.id + '/layout', { widgets: layoutWidgets })
      set(state => ({ ui: { ...state.ui, isSaving: false } }))
    } catch (e) {
      console.error('Failed to save dashboard:', e)
      set(state => ({ ui: { ...state.ui, isSaving: false } }))
    }
  },

  addWidget: async (vizId, position = {}, vizTitle) => {
    const { widgetOrder, currentDashboard } = get()
    const tempId = 'wgt_temp_' + Date.now()
    let config = {}
    let vizType = 'bar'
    const MOCK_MAP = { pie: 'categories', bar: 'categories', line: 'timeline', heatmap: 'rules', table: 'agents', metric: 'categories', geo: 'categories', treemap: 'categories' }
    try {
      const viz = await api('visualizations/' + vizId)
      if (viz) {
        config = viz.config || {}
        vizType = viz.type || 'bar'
        vizTitle = vizTitle || viz.title
      }
    } catch {}
    const newWidget = {
      id: tempId,
      dashboard_id: currentDashboard?.id,
      visualization_id: vizId,
      position_x: position.x || 0,
      position_y: position.y || widgetOrder.length,
      width: position.w || 4,
      height: position.h || 3,
      override_config: { config, mockType: MOCK_MAP[vizType] || 'categories' },
      title: vizTitle || 'New Widget'
    }
    set(state => ({
      widgets: { ...state.widgets, [tempId]: newWidget },
      widgetOrder: [...state.widgetOrder, tempId]
    }))
    get().pushSnapshot()
    get().fetchWidgetData(tempId)
  },

  removeWidget: (widgetId) => {
    const { widgets, widgetOrder } = get()
    const newWidgets = { ...widgets }
    delete newWidgets[widgetId]
    set({
      widgets: newWidgets,
      widgetOrder: widgetOrder.filter(id => id !== widgetId)
    })
    get().pushSnapshot()
  },

  updateWidgetPosition: (widgetId, position) => {
    set(state => {
      const widget = state.widgets[widgetId]
      if (!widget) return state
      return {
        widgets: {
          ...state.widgets,
          [widgetId]: { ...widget, ...position }
        }
      }
    })
  },

  updateWidgetSize: (widgetId, size) => {
    set(state => {
      const widget = state.widgets[widgetId]
      if (!widget) return state
      return {
        widgets: {
          ...state.widgets,
          [widgetId]: { ...widget, ...size }
        }
      }
    })
  },

  updateWidgetConfig: (widgetId, config) => {
    set(state => {
      const widget = state.widgets[widgetId]
      if (!widget) return state
      return {
        widgets: {
          ...state.widgets,
          [widgetId]: { ...widget, override_config: { ...widget.override_config, ...config } }
        }
      }
    })
    get().pushSnapshot()
  },

  setGlobalFilters: (filters) => set(state => ({
    globalFilters: { ...state.globalFilters, ...filters }
  })),

  clearAllFilters: () => set({
    globalFilters: { timeRange: { from: 'now-24h', to: 'now' }, selectedAgents: [], selectedSeverities: [], customFilters: [] }
  }),

  fetchWidgetData: async (widgetId, force = false) => {
    const { widgets, dataCache, globalFilters } = get()
    const widget = widgets[widgetId]
    if (!widget) return

    const cached = dataCache[widgetId]
    if (!force && cached && Date.now() - cached.timestamp < 30000) return

    set(state => ({
      dataCache: {
        ...state.dataCache,
        [widgetId]: { data: cached?.data || [], timestamp: Date.now(), isLoading: true, error: null }
      }
    }))

    try {
      const vizId = widget.visualization_id
      let vizType = 'bar'
      let vizConfig = {}

      if (vizId) {
        try {
          const viz = await api('visualizations/' + vizId)
          if (viz) { vizType = viz.type || 'bar'; vizConfig = viz.config || {} }
        } catch {}
      }

      const ds = vizConfig.dataSource || widget.override_config?.config?.dataSource || {}
      const mockType = ds.mockType || widget.override_config?.mockType || 'categories'
      const tr = globalFilters.timeRange || { from: 'now-24h', to: 'now' }

      let data = []

      if (mockType === 'timeline' || vizType === 'line') {
        const res = await api('aggregate', {
          index: ds.index || 'unishield360-alerts-4.x-*',
          field: '@timestamp', type: 'date_histogram', interval: '1h', limit: 48,
          start_date: tr.from, end_date: tr.to
        }).catch(() => null)
        data = (res?.buckets || []).map(b => ({ time: b.key_as_string || new Date(b.key).toISOString(), value: b.doc_count }))
      } else if (vizType === 'metric') {
        const res = await api('count', {
          index: ds.index || 'unishield360-alerts-4.x-*',
          start_date: tr.from, end_date: tr.to
        }).catch(() => null)
        data = [{ name: 'Events', value: res?.count || 0 }]
      } else if (vizType === 'table') {
        const res = await api('search', {
          index: ds.index || 'unishield360-alerts-4.x-*',
          limit: 10, sort: '@timestamp', order: 'desc',
          start_date: tr.from, end_date: tr.to
        }).catch(() => null)
        data = (res?.results || []).slice(0, 10)
      } else {
        const bucketField = ds.buckets?.field || 'rule.level'
        const res = await api('aggregate', {
          index: ds.index || 'unishield360-alerts-4.x-*',
          field: bucketField, type: 'terms', limit: 10,
          start_date: tr.from, end_date: tr.to
        }).catch(() => null)
        data = (res?.buckets || []).map(b => ({ name: b.key, value: b.doc_count }))
      }

      if (!data.length && mockType) {
        const mockRes = await api('mock/dashboard-data', {
          type: mockType, points: 10,
          agents: globalFilters.selectedAgents.join(','),
          severities: globalFilters.selectedSeverities.join(',')
        }).catch(() => [])
        data = mockRes
      }

      set(state => ({
        dataCache: {
          ...state.dataCache,
          [widgetId]: { data, timestamp: Date.now(), isLoading: false, error: null }
        }
      }))
    } catch (e) {
      set(state => ({
        dataCache: {
          ...state.dataCache,
          [widgetId]: { data: [], timestamp: Date.now(), isLoading: false, error: e.message }
        }
      }))
    }
  },

  refreshAllWidgets: async () => {
    const { widgetOrder } = get()
    for (const id of widgetOrder) {
      get().fetchWidgetData(id)
    }
  },

  pushSnapshot: () => {
    const { widgets, widgetOrder, undoStack } = get()
    set({
      undoStack: [...undoStack.slice(-49), { widgets: { ...widgets }, widgetOrder: [...widgetOrder] }],
      redoStack: []
    })
  },

  undo: () => {
    const { undoStack, redoStack, widgets, widgetOrder } = get()
    if (undoStack.length === 0) return
    const snapshot = undoStack[undoStack.length - 1]
    set({
      redoStack: [...redoStack, { widgets: { ...widgets }, widgetOrder: [...widgetOrder] }],
      undoStack: undoStack.slice(0, -1),
      widgets: snapshot.widgets,
      widgetOrder: snapshot.widgetOrder
    })
  },

  redo: () => {
    const { redoStack, undoStack, widgets, widgetOrder } = get()
    if (redoStack.length === 0) return
    const snapshot = redoStack[redoStack.length - 1]
    set({
      undoStack: [...undoStack, { widgets: { ...widgets }, widgetOrder: [...widgetOrder] }],
      redoStack: redoStack.slice(0, -1),
      widgets: snapshot.widgets,
      widgetOrder: snapshot.widgetOrder
    })
  },

  setUISelected: (widgetId) => set(state => ({
    ui: { ...state.ui, selectedWidgetId: widgetId }
  })),

  toggleLibrary: () => set(state => ({
    ui: { ...state.ui, isLibraryOpen: !state.ui.isLibraryOpen }
  })),

  toggleConfigPanel: () => set(state => ({
    ui: { ...state.ui, isConfigPanelOpen: !state.ui.isConfigPanelOpen }
  })),

  setFullscreenWidget: (widgetId) => set(state => ({
    ui: { ...state.ui, fullscreenWidgetId: state.ui.fullscreenWidgetId === widgetId ? null : widgetId }
  })),

  exitFullscreen: () => set(state => ({
    ui: { ...state.ui, fullscreenWidgetId: null }
  })),

  setWidgetCrossFilter: (widgetId, crossFilter) => set(state => {
    const widget = state.widgets[widgetId]
    if (!widget) return state
    return {
      widgets: {
        ...state.widgets,
        [widgetId]: { ...widget, cross_filter: crossFilter }
      }
    }
  }),

  drillDown: (filter) => set(state => ({
    drillDownStack: [...state.drillDownStack, { ...filter, timestamp: Date.now() }]
  })),

  drillUp: () => set(state => {
    if (state.drillDownStack.length === 0) return state
    return { drillDownStack: state.drillDownStack.slice(0, -1) }
  }),

  clearDrillDown: () => set({ drillDownStack: [] })
}))

export default useDashboardStore
