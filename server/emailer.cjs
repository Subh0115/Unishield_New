// Email Engine — multi-tenant, multi-provider (SMTP/SendGrid/SES), forwarding, digest

const nodemailer = require('nodemailer')

class Emailer {
  constructor(db) {
    this.db = db
  }

  // Send a single alert email
  async sendAlertEmail(alert, channel, template, clientConfig) {
    const subject = this.renderTemplate(template?.subject || 'Alert: {{title}}', alert)
    const bodyHtml = this.renderTemplate(template?.body_html || '<h2>{{title}}</h2><p>{{description}}</p>', alert)
    const bodyText = this.renderTemplate(template?.body_text || '', alert)

    const transporter = this.createTransport(channel, clientConfig)
    const toAddrs = this.getRecipients(channel, clientConfig)

    for (const to of toAddrs) {
      try {
        const info = await transporter.sendMail({
          from: channel?.config?.from_email || clientConfig?.contact_email || 'alerts@unishield360.local',
          to,
          subject,
          html: bodyHtml,
          text: bodyText || undefined
        })
        this.db.addEmailLog({
          template_id: template?.id || null,
          alert_id: alert.id,
          client_id: clientConfig?.id || null,
          from_addr: info.envelope?.from || '',
          to_addrs: [to],
          subject,
          status: 'sent'
        })
      } catch (err) {
        this.db.addEmailLog({
          template_id: template?.id || null,
          alert_id: alert.id,
          client_id: clientConfig?.id || null,
          from_addr: '',
          to_addrs: [to],
          subject,
          status: 'failed',
          error: err.message
        })
      }
    }
    return { sent: toAddrs.length }
  }

  // Send bulk digest email
  async sendDigest(clientConfig, alerts, template) {
    const summary = {
      total: alerts.length,
      critical: alerts.filter(a => a.severity === 'critical').length,
      high: alerts.filter(a => a.severity === 'high').length,
      medium: alerts.filter(a => a.severity === 'medium').length,
      low: alerts.filter(a => a.severity === 'low').length,
      byRule: {}
    }
    for (const a of alerts) {
      const key = a.rule_id || 'unknown'
      summary.byRule[key] = (summary.byRule[key] || 0) + 1
    }

    const digestHtml = `
      <h2>Alert Digest — ${new Date().toLocaleDateString()}</h2>
      <p>Total: ${summary.total} alerts | Critical: ${summary.critical} | High: ${summary.high} | Medium: ${summary.medium} | Low: ${summary.low}</p>
      <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%">
        <tr style="background:#f5f5f5"><th>Severity</th><th>Count</th></tr>
        <tr><td style="color:#dc2626">Critical</td><td>${summary.critical}</td></tr>
        <tr><td style="color:#ea580c">High</td><td>${summary.high}</td></tr>
        <tr><td style="color:#ca8a04">Medium</td><td>${summary.medium}</td></tr>
        <tr><td style="color:#16a34a">Low</td><td>${summary.low}</td></tr>
      </table>
      <hr/>
      <h3>Alert Details</h3>
      <ul>
        ${alerts.slice(0, 50).map(a => `<li><strong>[${a.severity.toUpperCase()}]</strong> ${a.title} — ${new Date(a.created_at).toLocaleString()}</li>`).join('')}
      </ul>
      ${alerts.length > 50 ? `<p>... and ${alerts.length - 50} more</p>` : ''}
    `

    const transporter = this.createTransport(null, clientConfig)
    const toAddrs = clientConfig.forwarding_addrs || []

    for (const to of toAddrs) {
      try {
        await transporter.sendMail({
          from: clientConfig.contact_email || 'digest@unishield360.local',
          to,
          subject: `Alert Digest — ${new Date().toLocaleDateString()} (${summary.total} alerts)`,
          html: digestHtml
        })
      } catch (err) {
        console.error('Digest send failed:', err.message)
      }
    }

    return { sent: toAddrs.length, summary }
  }

  // Forward alert to multiple clients
  async forwardAlert(alert, channels, templates) {
    const results = { clients: [], total: 0 }
    const clients = this.db.getAllClientConfigs(alert.user_id || 'user_admin').filter(c => c.enabled)
    for (const client of clients) {
      if (this.filterSeverity(client, alert.severity)) {
        for (const channel of channels) {
          const template = this.pickTemplate(templates, client)
          await this.sendAlertEmail(alert, channel, template, client)
          results.total++
        }
        results.clients.push(client.name)
      }
    }
    return results
  }

  filterSeverity(client, severity) {
    const levels = ['info', 'low', 'medium', 'high', 'critical']
    const minIdx = levels.indexOf(client.alert_filter_severity || 'medium')
    const sevIdx = levels.indexOf(severity)
    return sevIdx >= minIdx
  }

  getRecipients(channel, clientConfig) {
    if (channel?.type === 'email' && channel?.config?.recipients) {
      return channel.config.recipients.split(',').map(s => s.trim()).filter(Boolean)
    }
    if (clientConfig?.forwarding_addrs) {
      return clientConfig.forwarding_addrs
    }
    return []
  }

  createTransport(channel, clientConfig) {
    const config = channel?.config || clientConfig || {}
    if (config.service === 'sendgrid') {
      return nodemailer.createTransport({
        service: 'SendGrid',
        auth: { user: 'apikey', pass: config.api_key || config.smtp_pass }
      })
    }
    if (config.service === 'ses') {
      return nodemailer.createTransport({
        SES: require('aws-sdk').SES({ apiVersion: '2010-12-01', region: config.region || 'us-east-1' })
      })
    }
    return nodemailer.createTransport({
      host: config.smtp_host || 'localhost',
      port: config.smtp_port || 587,
      secure: !!config.smtp_secure,
      auth: config.smtp_user ? { user: config.smtp_user, pass: config.smtp_pass } : undefined,
      tls: { rejectUnauthorized: false }
    })
  }

  pickTemplate(templates, clientConfig) {
    if (templates && templates.length > 0) return templates[0]
    return null
  }

  renderTemplate(template, data) {
    return template.replace(/\{\{([^}]+)\}\}/g, (_, key) => {
      const val = this.getFieldValue(data, key.trim())
      return val != null ? String(val) : `{{${key}}}`
    })
  }

  getFieldValue(obj, path) {
    if (!path) return null
    return path.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : null), obj)
  }
}

module.exports = Emailer
