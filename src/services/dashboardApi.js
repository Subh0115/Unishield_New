import { api, apiPost, apiPut, apiDelete } from '../api'

export const dashboardApi = {
  list: () => api('dashboards'),

  get: (id) => api('dashboards/' + id),

  create: (data) => apiPost('dashboards', data),

  update: (id, data) => apiPut('dashboards/' + id, data),

  delete: (id) => apiDelete('dashboards/' + id),

  clone: (id) => apiPost('dashboards/' + id + '/clone'),

  export: (id) => api('dashboards/' + id + '/export'),

  import: (data) => apiPost('dashboards/import', data),

  addWidget: (dashId, data) => apiPost('dashboards/' + dashId + '/widgets', data),

  updateWidget: (dashId, widgetId, data) => apiPut('dashboards/' + dashId + '/widgets/' + widgetId, data),

  deleteWidget: (dashId, widgetId) => apiDelete('dashboards/' + dashId + '/widgets/' + widgetId),

  updateLayout: (dashId, widgets) => apiPut('dashboards/' + dashId + '/layout', { widgets }),

  getTemplates: () => api('templates'),

  applyTemplate: (id) => apiPost('templates/' + id + '/apply')
}
