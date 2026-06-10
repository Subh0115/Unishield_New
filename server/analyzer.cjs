// Analysis & Recommendation Engine

class Analyzer {
  constructor(db) {
    this.db = db
  }

  // Generate analysis report from alert data
  analyze(userId = 'user_admin') {
    const alerts = this.db.getAllAlertInstances(userId, { limit: 1000 })
    const rules = this.db.getAllAlertRules(userId)

    const summary = {
      totalAlerts: alerts.length,
      periodStart: alerts.length > 0 ? alerts[alerts.length - 1].created_at : null,
      periodEnd: alerts.length > 0 ? alerts[0].created_at : null,
      bySeverity: this.countBy(alerts, 'severity'),
      bySource: this.countBy(alerts, 'source'),
      byStatus: this.countBy(alerts, 'status'),
      byDay: this.countByDate(alerts)
    }

    const recommendations = this.generateRecommendations(alerts, rules, summary, userId)

    const report = this.db.createAnalysisReport({
      user_id: userId,
      title: `Alert Analysis — ${new Date().toLocaleDateString()}`,
      type: 'auto',
      period_start: summary.periodStart,
      period_end: summary.periodEnd,
      summary: JSON.stringify(summary),
      recommendations,
      data_snapshot: summary,
      status: 'completed'
    })

    return { report, summary, recommendations }
  }

  // Count by field
  countBy(arr, field) {
    const counts = {}
    for (const item of arr) {
      const key = item[field] || 'unknown'
      counts[key] = (counts[key] || 0) + 1
    }
    return Object.entries(counts).map(([key, cnt]) => ({ key, cnt })).sort((a, b) => b.cnt - a.cnt)
  }

  // Count by date
  countByDate(arr) {
    const counts = {}
    for (const item of arr) {
      const day = (item.created_at || '').slice(0, 10)
      if (day) counts[day] = (counts[day] || 0) + 1
    }
    return Object.entries(counts).map(([day, cnt]) => ({ day, cnt })).sort((a, b) => a.day.localeCompare(b.day))
  }

  // Generate actionable recommendations
  generateRecommendations(alerts, rules, summary, userId) {
    const recs = []

    // Noisy rules — rule with > 50% of total alerts
    const ruleAlertCounts = {}
    for (const a of alerts) {
      const key = a.rule_id || 'unknown'
      ruleAlertCounts[key] = (ruleAlertCounts[key] || 0) + 1
    }
    for (const [ruleId, cnt] of Object.entries(ruleAlertCounts)) {
      if (cnt > alerts.length * 0.5 && cnt > 10) {
        const rule = rules.find(r => r.id === ruleId)
        recs.push({
          type: 'noise',
          severity: 'warning',
          title: 'Noisy Rule Detected',
          description: `Rule "${rule?.name || ruleId}" generated ${cnt} alerts (${(cnt / alerts.length * 100).toFixed(1)}% of total). Consider increasing suppression or cooldown.`,
          ruleId,
          count: cnt
        })
      }
    }

    // Severity spike
    const critical = summary.bySeverity?.find(s => s.key === 'critical')
    if (critical && critical.cnt > alerts.length * 0.3) {
      recs.push({
        type: 'spike',
        severity: 'critical',
        title: 'Critical Alert Spike',
        description: `Critical alerts are ${critical.cnt} (${(critical.cnt / alerts.length * 100).toFixed(1)}% of total). Investigate immediately.`
      })
    }

    // Unassigned alerts
    const unassigned = alerts.filter(a => !a.case_id)
    if (unassigned.length > alerts.length * 0.8 && unassigned.length > 5) {
      recs.push({
        type: 'coverage',
        severity: 'info',
        title: 'Low Investigation Coverage',
        description: `${unassigned.length} of ${alerts.length} alerts have no case assigned. Create cases for critical/high alerts.`
      })
    }

    // Agents with most alerts
    const agentCounts = {}
    for (const a of alerts) {
      const agent = a.raw_data?.agent?.name || a.matched_fields?.agent || 'unknown'
      agentCounts[agent] = (agentCounts[agent] || 0) + 1
    }
    const topAgent = Object.entries(agentCounts).sort((a, b) => b[1] - a[1])[0]
    if (topAgent && topAgent[1] > alerts.length * 0.4) {
      recs.push({
        type: 'top_agent',
        severity: 'medium',
        title: 'Alert Concentration on Single Agent',
        description: `Agent "${topAgent[0]}" generated ${topAgent[1]} alerts (${(topAgent[1] / alerts.length * 100).toFixed(1)}%). Review agent health and rules.`
      })
    }

    // No rules configured
    if (rules.length === 0) {
      recs.push({
        type: 'setup',
        severity: 'high',
        title: 'No Alert Rules Configured',
        description: 'Create alert rules to start receiving notifications when conditions are met.'
      })
    }

    // Low signal score alerts
    const lowSignal = alerts.filter(a => a.signal_score < 1 && a.signal_label === 'unknown')
    if (lowSignal.length > 10) {
      recs.push({
        type: 'signal',
        severity: 'info',
        title: 'Improve Signal Scoring',
        description: `${lowSignal.length} alerts have low signal scores. Add signal rules to improve confidence.`
      })
    }

    return recs
  }

  // Get alert timeline data for charts
  getTimeline(userId = 'user_admin', days = 7) {
    const alerts = this.db.getAllAlertInstances(userId, { limit: 10000 })
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    const filtered = alerts.filter(a => new Date(a.created_at) >= startDate)
    return {
      byDay: this.countByDate(filtered),
      byHour: this.countByHour(filtered),
      bySeverity: this.countBy(filtered, 'severity'),
      bySource: this.countBy(filtered, 'source'),
      total: filtered.length
    }
  }

  countByHour(arr) {
    const counts = {}
    for (const item of arr) {
      if (!item.created_at) continue
      const hour = item.created_at.slice(11, 13)
      counts[hour] = (counts[hour] || 0) + 1
    }
    return Object.entries(counts).map(([h, c]) => ({ hour: h + ':00', cnt: c })).sort((a, b) => a.hour.localeCompare(b.hour))
  }
}

module.exports = Analyzer
