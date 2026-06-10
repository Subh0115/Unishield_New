// SOAR Playbook Engine — automated response actions

class PlaybookEngine {
  constructor(db) {
    this.db = db
  }

  // Evaluate a playbook against an alert
  async execute(alert, playbook) {
    const results = { playbook_id: playbook.id, playbook_name: playbook.name, alert_id: alert.id, actions: [], status: 'completed' }
    const actions = playbook.actions || []
    for (const action of actions) {
      if (!action.enabled) continue
      try {
        const result = await this.executeAction(action, alert, playbook)
        results.actions.push({ action: action.name || action.type, status: 'success', result })
      } catch (err) {
        results.actions.push({ action: action.name || action.type, status: 'failed', error: err.message })
        if (playbook.stop_on_failure) {
          results.status = 'failed'
          break
        }
      }
    }
    return results
  }

  // Execute a single action
  async executeAction(action, alert, playbook) {
    switch (action.type) {
      case 'wazuh_active_response':
        return this.wazuhActiveResponse(action.config, alert)
      case 'wazuh_api':
        return this.wazuhApiCall(action.config)
      case 'webhook':
        return this.webhookCall(action.config)
      case 'create_case':
        return this.createCase(action.config, alert)
      case 'update_alert':
        return this.updateAlert(action.config, alert)
      case 'email_notify':
        return this.sendEmail(action.config, alert)
      case 'slack_notify':
        return this.webhookCall(action.config)
      case 'external_api':
        return this.externalApiCall(action.config)
      case 'delay':
        return this.delay(action.config.duration || 1000)
      case 'condition':
        return this.evaluateCondition(action.config, alert)
      default:
        throw new Error('Unknown action type: ' + action.type)
    }
  }

  // Wazuh active-response — block IP, run command on agent
  async wazuhActiveResponse(config, alert) {
    const wazuhApi = require('./wazuhClient.cjs')
    const agentId = config.agent_field ? this.getFieldValue(alert, config.agent_field) : alert.matched_fields?.agent_id
    const command = config.command || 'firewall-drop'
    const args = config.arguments_template ? this.renderTemplate(config.arguments_template, alert) : alert.matched_fields?.source_ip || '0.0.0.0'

    return wazuhApi.post('/active-response', {
      agents: agentId ? [agentId] : undefined,
      agent_id: agentId || undefined,
      command,
      arguments: args,
      custom: config.custom || false
    })
  }

  // Generic Wazuh API call
  async wazuhApiCall(config) {
    const wazuhApi = require('./wazuhClient.cjs')
    const method = config.method || 'GET'
    const path = config.path || '/'
    const body = config.body || undefined
    return wazuhApi.request(method, path, body)
  }

  // Webhook call
  async webhookCall(config) {
    const url = config.url || config.webhook_url
    if (!url) throw new Error('Webhook URL required')
    const https = url.startsWith('https') ? require('https') : require('http')
    return new Promise((resolve, reject) => {
      const data = JSON.stringify(config.body || {})
      const parsed = new URL(url)
      const opts = {
        hostname: parsed.hostname, port: parsed.port || 443, path: parsed.pathname,
        method: config.method || 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data), ...(config.headers || {}) }
      }
      const r = https.request(opts, res => { let d=''; res.on('data',c=>d+=c); res.on('end',()=>resolve({status:res.statusCode, body:d})); });
      r.on('error', reject);
      r.write(data);
      r.end();
    })
  }

  // Create a case from alert
  async createCase(config, alert) {
    return this.db.createCase({
      title: this.renderTemplate(config.title_template || alert.title, alert),
      description: this.renderTemplate(config.description_template || alert.description, alert),
      severity: alert.severity || 'medium',
      status: 'open',
      category: config.category || ''
    })
  }

  // Update alert status
  async updateAlert(config, alert) {
    const updates = {}
    if (config.status) updates.status = config.status
    if (config.severity) updates.severity = config.severity
    if (config.signal_score) updates.signal_score = config.signal_score
    return this.db.updateAlertInstance(alert.id, updates)
  }

  // Send email via emailer
  async sendEmail(config, alert) {
    const Emailer = require('./emailer.cjs')
    const emailer = new Emailer(this.db)
    const channel = config.channel_id ? this.db.getNotificationChannel(config.channel_id) : null
    const template = config.template_id ? this.db.getEmailTemplate(config.template_id) : null
    const client = config.client_id ? this.db.getClientConfig(config.client_id) : null
    return emailer.sendAlertEmail(alert, channel, template, client)
  }

  // External API call (VirusTotal, AbuseIPDB, etc)
  async externalApiCall(config) {
    const url = config.url
    if (!url) throw new Error('External API URL required')
    const https = url.startsWith('https') ? require('https') : require('http')
    const apiKey = config.api_key || process.env[config.api_key_env] || ''
    return new Promise((resolve, reject) => {
      const parsed = new URL(url)
      const opts = {
        hostname: parsed.hostname, port: parsed.port || 443, path: parsed.pathname + (parsed.search || ''),
        method: config.method || 'GET',
        headers: { ...(config.headers || {}), ...(apiKey ? { 'Authorization': 'Bearer ' + apiKey } : {}) }
      }
      const r = https.request(opts, res => { let d=''; res.on('data',c=>d+=c); res.on('end',()=>resolve({status:res.statusCode, body:d})); });
      r.on('error', reject);
      r.end();
    })
  }

  // Delay — wait for X ms
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  // Evaluate a condition inside a playbook
  evaluateCondition(config, alert) {
    const fieldVal = this.getFieldValue(alert, config.field)
    switch (config.operator) {
      case 'eq': return fieldVal === config.value
      case 'neq': return fieldVal !== config.value
      case 'gt': return Number(fieldVal) > Number(config.value)
      case 'contains': return String(fieldVal).includes(String(config.value))
      case 'exists': return fieldVal != null
      default: return false
    }
  }

  // Run playbook against ALL matching alerts
  async runForRecentAlerts(playbook, userId = 'user_admin', limit = 50) {
    const alerts = this.db.getAllAlertInstances(userId, { status: 'open', limit })
    const results = []
    for (const alert of alerts) {
      if (this.evaluateTrigger(playbook.trigger, alert)) {
        results.push(await this.execute(alert, playbook))
      }
    }
    return { total: alerts.length, matched: results.length, results }
  }

  // Check if alert matches playbook trigger
  evaluateTrigger(trigger, alert) {
    if (!trigger) return true
    if (trigger.severity && trigger.severity !== alert.severity) return false
    if (trigger.source && trigger.source !== alert.source) return false
    if (trigger.rule_id && trigger.rule_id !== alert.rule_id) return false
    if (trigger.min_score && (alert.signal_score || 0) < trigger.min_score) return false
    return true
  }

  getFieldValue(obj, path) {
    if (!path || !obj) return null
    return path.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : null), obj)
  }

  renderTemplate(template, data) {
    return (template || '').replace(/\{\{([^}]+)\}\}/g, (_, key) => {
      const val = this.getFieldValue(data, key.trim())
      return val != null ? String(val) : `{{${key}}}`
    })
  }
}

module.exports = PlaybookEngine
