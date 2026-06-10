import { api, apiPost, apiPut, apiDelete } from '../api'

export const visualizationApi = {
  list: () => api('visualizations'),

  get: (id) => api('visualizations/' + id),

  create: (data) => apiPost('visualizations', data),

  update: (id, data) => apiPut('visualizations/' + id, data),

  delete: (id) => apiDelete('visualizations/' + id),

  clone: (id) => apiPost('visualizations/' + id + '/clone'),

  getVersions: (id) => api('visualizations/' + id + '/versions'),

  rollback: (id, version) => apiPost('visualizations/' + id + '/rollback/' + version)
}
