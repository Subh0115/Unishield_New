import { api, apiPost, apiPut, apiDelete } from '../api'

export const notificationsApi = {
  getAlertRules: () => api('alert-rules'),
  getAlertRule: (id) => api('alert-rules/' + id),
  createAlertRule: (data) => apiPost('alert-rules', data),
  updateAlertRule: (id, data) => apiPut('alert-rules/' + id, data),
  deleteAlertRule: (id) => apiDelete('alert-rules/' + id),
  getChannels: () => api('notification-channels'),
  getChannel: (id) => api('notification-channels/' + id),
  createChannel: (data) => apiPost('notification-channels', data),
  updateChannel: (id, data) => apiPut('notification-channels/' + id, data),
  deleteChannel: (id) => apiDelete('notification-channels/' + id),
  getReports: () => api('scheduled-reports'),
  getReport: (id) => api('scheduled-reports/' + id),
  createReport: (data) => apiPost('scheduled-reports', data),
  updateReport: (id, data) => apiPut('scheduled-reports/' + id, data),
  deleteReport: (id) => apiDelete('scheduled-reports/' + id),
  getReportLogs: (id) => api('scheduled-reports/' + id + '/logs')
}
