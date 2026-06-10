import { api, apiPost, apiPut, apiDelete } from '../api'

export const enterpriseApi = {
  // Alert Instances
  getAlerts: (params) => api('alert-instances', params),
  getAlert: (id) => api('alert-instances/' + id),
  createAlert: (data) => apiPost('alert-instances', data),
  updateAlert: (id, data) => apiPut('alert-instances/' + id, data),
  deleteAlert: (id) => apiDelete('alert-instances/' + id),
  getAlertStats: () => api('alert-instances/stats'),
  evalAlert: (event) => apiPost('alert-eval', { event }),
  evalBulkAlerts: (events) => apiPost('alert-eval/bulk', { events }),
  // Alert Batches
  getBatches: () => api('alert-batches'),
  getBatch: (id) => api('alert-batches/' + id),
  createBatch: (data) => apiPost('alert-batches', data),
  updateBatch: (id, data) => apiPut('alert-batches/' + id, data),
  deleteBatch: (id) => apiDelete('alert-batches/' + id),
  // Cases
  getCases: () => api('cases'),
  getCase: (id) => api('cases/' + id),
  createCase: (data) => apiPost('cases', data),
  updateCase: (id, data) => apiPut('cases/' + id, data),
  deleteCase: (id) => apiDelete('cases/' + id),
  getCaseStats: () => api('cases/stats'),
  addCaseNote: (id, content, type) => apiPost('cases/' + id + '/notes', { content, type }),
  async getCasesWithAlertCount() {
    const cases = await this.getCases()
    const stats = await this.getCaseStats()
    return { cases, stats }
  },
  // Email Templates
  getEmailTemplates: () => api('email-templates'),
  createEmailTemplate: (data) => apiPost('email-templates', data),
  updateEmailTemplate: (id, data) => apiPut('email-templates/' + id, data),
  deleteEmailTemplate: (id) => apiDelete('email-templates/' + id),
  // Email Logs
  getEmailLogs: (limit) => api('email-logs', { limit }),
  getEmailStats: () => api('email-logs/stats'),
  // Email Send
  sendAlertEmail: (alertId, channelId, templateId, clientId) =>
    apiPost('email/send', { alert_id: alertId, channel_id: channelId, template_id: templateId, client_id: clientId }),
  forwardAlert: (alertId) => apiPost('email/forward', { alert_id: alertId }),
  // Clients
  getClients: () => api('clients'),
  getClient: (id) => api('clients/' + id),
  createClient: (data) => apiPost('clients', data),
  updateClient: (id, data) => apiPut('clients/' + id, data),
  deleteClient: (id) => apiDelete('clients/' + id),
  // Alert Signals
  getSignals: (ruleId) => api('alert-signals/' + ruleId),
  createSignal: (data) => apiPost('alert-signals', data),
  updateSignal: (id, data) => apiPut('alert-signals/' + id, data),
  deleteSignal: (id) => apiDelete('alert-signals/' + id),
  // Analysis
  runAnalysis: () => apiPost('analysis/run'),
  getTimeline: (days) => api('analysis/timeline', { days }),
  getAnalysisReports: () => api('analysis/reports'),
  getAnalysisReport: (id) => api('analysis/reports/' + id),
  deleteAnalysisReport: (id) => apiDelete('analysis/reports/' + id),
  // Bulk Schedules
  getBulkSchedules: () => api('bulk-schedules'),
  createBulkSchedule: (data) => apiPost('bulk-schedules', data),
  updateBulkSchedule: (id, data) => apiPut('bulk-schedules/' + id, data),
  deleteBulkSchedule: (id) => apiDelete('bulk-schedules/' + id),
  // Manager
  getManagerStats: () => api('manager/stats')
}
