// Alert Evaluation Engine — dual source: Wazuh rules + custom alert rules

class Alerter {
  constructor(db) {
    this.db = db
  }

  // Evaluate a new event against ALL rules (Wazuh + custom)
  evaluate(event, userId = 'user_admin') {
    const results = { matched: [], scores: [] }
    const rules = this.db.getAllAlertRules(userId)
    for (const rule of rules) {
      if (!rule.enabled) continue
      const match = this.matchRule(rule, event)
      if (match) {
        const score = this.calcSignalScore(rule.id, event)
        const instance = this.db.createAlertInstance({
          user_id: userId,
          rule_id: rule.id,
          wazuh_rule_id: event.rule?.id || event.wazuh_rule_id || null,
          title: rule.name,
          description: this.renderTemplate(rule.description || rule.name, event),
          severity: rule.severity,
          source: rule.source || 'custom',
          signal_score: score.total,
          signal_label: score.label,
          matched_fields: match,
          raw_data: event
        })
        results.matched.push(instance)
        results.scores.push(score)
      }
    }
    return results
  }

  // Check if event matches rule conditions
  matchRule(rule, event) {
    const conditions = rule.conditions || []
    if (conditions.length === 0) return null
    const logic = rule.condition_logic || 'AND'
    const matched = {}
    let passCount = 0
    for (const cond of conditions) {
      const fieldValue = this.getFieldValue(event, cond.field)
      const condPass = this.evaluateCondition(fieldValue, cond.operator, cond.value)
      if (condPass) {
        matched[cond.field] = fieldValue
        passCount++
      } else if (logic === 'AND') {
        return null
      }
    }
    if (logic === 'AND') return matched
    return passCount > 0 ? matched : null
  }

  // Get nested field value from event object
  getFieldValue(obj, path) {
    if (!path) return null
    const parts = path.split('.')
    let val = obj
    for (const p of parts) {
      if (val == null || typeof val !== 'object') return null
      val = val[p]
    }
    return val
  }

  // Evaluate a single condition
  evaluateCondition(fieldValue, operator, targetValue) {
    if (fieldValue == null) return false
    switch (operator) {
      case 'eq': return String(fieldValue) === String(targetValue)
      case 'neq': return String(fieldValue) !== String(targetValue)
      case 'gt': return Number(fieldValue) > Number(targetValue)
      case 'gte': return Number(fieldValue) >= Number(targetValue)
      case 'lt': return Number(fieldValue) < Number(targetValue)
      case 'lte': return Number(fieldValue) <= Number(targetValue)
      case 'contains': return String(fieldValue).toLowerCase().includes(String(targetValue).toLowerCase())
      case 'regex': {
        try { return new RegExp(targetValue).test(String(fieldValue)) }
        catch { return false }
      }
      default: return false
    }
  }

  // Calculate signal score for an alert
  calcSignalScore(ruleId, event) {
    let total = 0
    const signals = this.db.getAllAlertSignals(ruleId)
    const details = []
    for (const sig of signals) {
      if (!sig.enabled) continue
      const val = this.getFieldValue(event, sig.field_name)
      const match = this.evaluateCondition(val, sig.operator, sig.value)
      if (match) {
        total += sig.weight
        details.push({ field: sig.field_name, weight: sig.weight })
      }
    }
    const label =
      total >= 10 ? 'high_confidence' :
      total >= 5 ? 'medium_confidence' :
      total >= 1 ? 'low_confidence' : 'unknown'
    return { total: Math.round(total * 10) / 10, label, details, eventCount: 1 }
  }

  // Simple template renderer for alert descriptions
  renderTemplate(template, data) {
    return template.replace(/\{\{([^}]+)\}\}/g, (_, key) => {
      return this.getFieldValue(data, key.trim()) || `{{${key}}}`
    })
  }

  // Evaluate Wazuh rule match
  evaluateWazuhRule(wazuhRuleId, event, userId = 'user_admin') {
    const rules = this.db.getAllAlertRules(userId)
    for (const rule of rules) {
      if (!rule.enabled) continue
      if (rule.source !== 'wazuh') continue
      const wazuhRuleIds = rule.wazuh_rule_ids || []
      if (wazuhRuleIds.includes(String(wazuhRuleId)) || wazuhRuleIds.includes('*')) {
        return this.evaluate(event, userId)
      }
    }
    return { matched: [], scores: [] }
  }

  // Bulk evaluate multiple events
  evaluateBulk(events, userId = 'user_admin') {
    const results = { total: events.length, matched: 0, instances: [] }
    for (const event of events) {
      const res = this.evaluate(event, userId)
      if (res.matched.length > 0) {
        results.matched += res.matched.length
        results.instances.push(...res.matched)
      }
    }
    return results
  }
}

module.exports = Alerter
