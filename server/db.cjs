const Database = require('better-sqlite3')
const path = require('path')

const DB_PATH = path.join(__dirname, '..', 'data', 'dashboard.db')

let db

function initDB() {
  const fs = require('fs')
  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

  db = new Database(DB_PATH)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  migrate()
  return db
}

function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL DEFAULT 'New Rule',
      enabled INTEGER NOT NULL DEFAULT 1,
      overwrite INTEGER NOT NULL DEFAULT 1,
      conditionLogic TEXT NOT NULL DEFAULT 'AND',
      conditions TEXT NOT NULL DEFAULT '[]',
      actions TEXT NOT NULL DEFAULT '[{"type":"alert","params":{"severity":"high","message":""}}]',
      groupIds TEXT NOT NULL DEFAULT '[]',
      tags TEXT NOT NULL DEFAULT '[]',
      priority INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rule_groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      color TEXT DEFAULT '#6b7280',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rule_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ruleId TEXT NOT NULL REFERENCES rules(id) ON DELETE CASCADE,
      versionNumber INTEGER NOT NULL,
      snapshot TEXT NOT NULL,
      comment TEXT DEFAULT '',
      timestamp TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS decoders (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      format TEXT NOT NULL DEFAULT 'custom',
      programName TEXT DEFAULT '',
      regex TEXT DEFAULT '',
      fields TEXT NOT NULL DEFAULT '[]',
      "order" TEXT NOT NULL DEFAULT '[]',
      parentId TEXT DEFAULT '',
      enabled INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS decoder_tests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      decoderId TEXT NOT NULL REFERENCES decoders(id) ON DELETE CASCADE,
      input TEXT NOT NULL,
      expected TEXT DEFAULT '{}',
      createdAt TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_rule_versions_ruleId ON rule_versions(ruleId);
    CREATE INDEX IF NOT EXISTS idx_decoder_tests_decoderId ON decoder_tests(decoderId);
  `)

  // Migration: add columns for Phase 3 features (run-idempotent)
  try { db.exec(`ALTER TABLE rules ADD COLUMN frequency INTEGER DEFAULT 0`) } catch {}
  try { db.exec(`ALTER TABLE rules ADD COLUMN timeframe INTEGER DEFAULT 0`) } catch {}
  try { db.exec(`ALTER TABLE rules ADD COLUMN timeframeUnit TEXT DEFAULT 'm'`) } catch {}
  try { db.exec(`ALTER TABLE rules ADD COLUMN suppression INTEGER DEFAULT 0`) } catch {}
  try { db.exec(`ALTER TABLE rules ADD COLUMN suppressionMax INTEGER DEFAULT 0`) } catch {}
  try { db.exec(`ALTER TABLE rules ADD COLUMN suppressionField TEXT DEFAULT 'agent.name'`) } catch {}
  try { db.exec(`ALTER TABLE client_configs ADD COLUMN user_id TEXT`) } catch {}
  try { db.exec(`ALTER TABLE client_configs ADD COLUMN forwarding_mode TEXT DEFAULT 'separate'`) } catch {}
  try { db.exec(`ALTER TABLE client_configs ADD COLUMN daily_digest INTEGER DEFAULT 0`) } catch {}
  try { db.exec(`ALTER TABLE client_configs ADD COLUMN digest_time TEXT DEFAULT '08:00'`) } catch {}
  try { db.exec(`ALTER TABLE client_configs ADD COLUMN alert_filter_severity TEXT DEFAULT 'medium'`) } catch {}
  try { db.exec(`ALTER TABLE alert_instances ADD COLUMN client_id TEXT`) } catch {}
  try { db.exec(`ALTER TABLE alert_instances ADD COLUMN case_id TEXT`) } catch {}
  try { db.exec(`ALTER TABLE email_logs ADD COLUMN client_id TEXT`) } catch {}
  try { db.exec(`ALTER TABLE email_logs ADD COLUMN opened_at TEXT`) } catch {}
  try { db.exec(`ALTER TABLE alert_rules ADD COLUMN source TEXT DEFAULT 'custom'`) } catch {}
  try { db.exec(`ALTER TABLE alert_rules ADD COLUMN wazuh_rule_ids TEXT DEFAULT '[]'`) } catch {}
  try { db.exec(`ALTER TABLE alert_rules ADD COLUMN wazuh_match_logic TEXT DEFAULT 'ANY'`) } catch {}
  try { db.exec(`ALTER TABLE alert_rules ADD COLUMN run_playbook_id TEXT`) } catch {}
  try { db.exec(`CREATE TABLE IF NOT EXISTS playbooks (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id),
    name TEXT NOT NULL DEFAULT 'New Playbook',
    description TEXT DEFAULT '',
    enabled INTEGER NOT NULL DEFAULT 1,
    trigger TEXT DEFAULT '{}',
    actions TEXT NOT NULL DEFAULT '[]',
    stop_on_failure INTEGER NOT NULL DEFAULT 1,
    last_run_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`) } catch {}

  // Phase 4: users + notifications
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'analyst',
      displayName TEXT DEFAULT '',
      email TEXT DEFAULT '',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL DEFAULT 'webhook',
      name TEXT NOT NULL DEFAULT '',
      url TEXT DEFAULT '',
      secret TEXT DEFAULT '',
      enabled INTEGER NOT NULL DEFAULT 1,
      events TEXT NOT NULL DEFAULT '["rule.match"]',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notification_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      notificationId TEXT NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
      event TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      response TEXT DEFAULT '',
      createdAt TEXT NOT NULL
    );
  `)

  // Phase 5: Visualization + Dashboard tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS visualizations (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      title TEXT NOT NULL DEFAULT 'New Visualization',
      description TEXT DEFAULT '',
      type TEXT NOT NULL,
      subtype TEXT DEFAULT '',
      config TEXT NOT NULL DEFAULT '{}',
      thumbnail_url TEXT DEFAULT '',
      version INTEGER DEFAULT 1,
      is_template INTEGER DEFAULT 0,
      is_public INTEGER DEFAULT 0,
      tags TEXT DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS visualization_versions (
      id TEXT PRIMARY KEY,
      visualization_id TEXT NOT NULL REFERENCES visualizations(id) ON DELETE CASCADE,
      version_number INTEGER NOT NULL,
      config_snapshot TEXT NOT NULL,
      changed_by TEXT REFERENCES users(id),
      change_description TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS dashboards (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      title TEXT NOT NULL DEFAULT 'New Dashboard',
      description TEXT DEFAULT '',
      layout_config TEXT DEFAULT '{"cols":12,"rowHeight":100,"padding":[10,10]}',
      settings TEXT DEFAULT '{"refreshInterval":30,"theme":"dark","timeRange":{"from":"now-24h","to":"now"},"globalFilters":{"selectedAgents":[],"selectedSeverities":[],"customFilters":[]}}',
      is_public INTEGER DEFAULT 0,
      shared_with TEXT DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS dashboard_widgets (
      id TEXT PRIMARY KEY,
      dashboard_id TEXT NOT NULL REFERENCES dashboards(id) ON DELETE CASCADE,
      visualization_id TEXT REFERENCES visualizations(id) ON DELETE SET NULL,
      position_x INTEGER DEFAULT 0,
      position_y INTEGER DEFAULT 0,
      width INTEGER DEFAULT 4,
      height INTEGER DEFAULT 3,
      override_config TEXT DEFAULT '{}',
      sort_order INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS dashboard_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT DEFAULT '',
      preview_image_url TEXT DEFAULT '',
      dashboard_config TEXT NOT NULL,
      is_builtin INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS alert_rules (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      name TEXT NOT NULL DEFAULT 'New Alert Rule',
      enabled INTEGER NOT NULL DEFAULT 1,
      description TEXT DEFAULT '',
      severity TEXT NOT NULL DEFAULT 'high',
      condition_logic TEXT NOT NULL DEFAULT 'AND',
      conditions TEXT NOT NULL DEFAULT '[]',
      channel_ids TEXT NOT NULL DEFAULT '[]',
      cooldown INTEGER NOT NULL DEFAULT 300,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notification_channels (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      name TEXT NOT NULL DEFAULT 'New Channel',
      type TEXT NOT NULL DEFAULT 'slack',
      enabled INTEGER NOT NULL DEFAULT 1,
      config TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS scheduled_reports (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      name TEXT NOT NULL DEFAULT 'New Report',
      enabled INTEGER NOT NULL DEFAULT 1,
      description TEXT DEFAULT '',
      dashboard_id TEXT REFERENCES dashboards(id) ON DELETE SET NULL,
      format TEXT NOT NULL DEFAULT 'pdf',
      schedule TEXT NOT NULL DEFAULT '0 8 * * 1',
      recipients TEXT NOT NULL DEFAULT '[]',
      last_sent_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS report_logs (
      id TEXT PRIMARY KEY,
      report_id TEXT NOT NULL REFERENCES scheduled_reports(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending',
      error TEXT,
      file_path TEXT,
      sent_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      action TEXT NOT NULL,
      entity_type TEXT DEFAULT '',
      entity_id TEXT DEFAULT '',
      details TEXT DEFAULT '{}',
      ip_address TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS alert_instances (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      rule_id TEXT REFERENCES alert_rules(id) ON DELETE SET NULL,
      wazuh_rule_id TEXT,
      batch_id TEXT REFERENCES alert_batches(id) ON DELETE SET NULL,
      title TEXT NOT NULL DEFAULT '',
      description TEXT DEFAULT '',
      severity TEXT NOT NULL DEFAULT 'medium',
      source TEXT NOT NULL DEFAULT 'custom',
      status TEXT NOT NULL DEFAULT 'open',
      signal_score REAL DEFAULT 0,
      signal_label TEXT DEFAULT 'unknown',
      matched_fields TEXT DEFAULT '{}',
      raw_data TEXT DEFAULT '{}',
      client_id TEXT,
      case_id TEXT REFERENCES cases(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS alert_batches (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      name TEXT NOT NULL DEFAULT '',
      description TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      total_count INTEGER DEFAULT 0,
      success_count INTEGER DEFAULT 0,
      fail_count INTEGER DEFAULT 0,
      schedule_type TEXT DEFAULT 'immediate',
      scheduled_at TEXT,
      processed_at TEXT,
      file_name TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cases (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      assigned_to TEXT REFERENCES users(id),
      title TEXT NOT NULL DEFAULT '',
      description TEXT DEFAULT '',
      severity TEXT NOT NULL DEFAULT 'medium',
      status TEXT NOT NULL DEFAULT 'open',
      category TEXT DEFAULT '',
      mitre_attack_id TEXT DEFAULT '',
      resolution TEXT DEFAULT '',
      closed_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS case_notes (
      id TEXT PRIMARY KEY,
      case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id),
      content TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT 'note',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS email_templates (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      name TEXT NOT NULL DEFAULT 'New Template',
      subject TEXT NOT NULL DEFAULT 'Alert: {{title}}',
      body_html TEXT NOT NULL DEFAULT '<h2>{{title}}</h2><p>{{description}}</p>',
      body_text TEXT DEFAULT '',
      variables TEXT DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS email_logs (
      id TEXT PRIMARY KEY,
      template_id TEXT REFERENCES email_templates(id) ON DELETE SET NULL,
      alert_id TEXT REFERENCES alert_instances(id) ON DELETE SET NULL,
      client_id TEXT,
      from_addr TEXT NOT NULL,
      to_addrs TEXT NOT NULL DEFAULT '[]',
      subject TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      error TEXT,
      opened_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS client_configs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL DEFAULT 'New Client',
      contact_email TEXT DEFAULT '',
      contact_name TEXT DEFAULT '',
      domain TEXT DEFAULT '',
      smtp_host TEXT DEFAULT '',
      smtp_port INTEGER DEFAULT 587,
      smtp_user TEXT DEFAULT '',
      smtp_pass TEXT DEFAULT '',
      smtp_secure INTEGER DEFAULT 0,
      forwarding_mode TEXT DEFAULT 'separate',
      forwarding_addrs TEXT DEFAULT '[]',
      daily_digest INTEGER DEFAULT 0,
      digest_time TEXT DEFAULT '08:00',
      alert_filter_severity TEXT DEFAULT 'medium',
      enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS alert_signals (
      id TEXT PRIMARY KEY,
      rule_id TEXT REFERENCES alert_rules(id) ON DELETE CASCADE,
      name TEXT NOT NULL DEFAULT '',
      field_name TEXT NOT NULL DEFAULT '',
      weight REAL NOT NULL DEFAULT 1.0,
      operator TEXT NOT NULL DEFAULT 'eq',
      value TEXT NOT NULL DEFAULT '',
      enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS analysis_reports (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      title TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT 'auto',
      period_start TEXT,
      period_end TEXT,
      summary TEXT DEFAULT '',
      recommendations TEXT DEFAULT '[]',
      data_snapshot TEXT DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS bulk_schedules (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      name TEXT NOT NULL DEFAULT '',
      rule_ids TEXT NOT NULL DEFAULT '[]',
      channel_ids TEXT NOT NULL DEFAULT '[]',
      client_ids TEXT NOT NULL DEFAULT '[]',
      schedule_type TEXT NOT NULL DEFAULT 'cron',
      cron_expr TEXT DEFAULT '0 */6 * * *',
      batch_window INTEGER DEFAULT 3600,
      min_severity TEXT DEFAULT 'medium',
      max_batch_size INTEGER DEFAULT 100,
      enabled INTEGER NOT NULL DEFAULT 1,
      last_run_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `)

  // Seed built-in dashboard templates
  const tplCount = db.prepare('SELECT COUNT(*) as cnt FROM dashboard_templates').get()
  if (tplCount.cnt === 0) {
    const now = new Date().toISOString()
    const templates = [
      {
        id: 'tpl_soc_overview', name: 'SOC Overview', category: 'soc',
        description: 'Alert timeline, severity distribution, top agents, recent alerts',
        dashboard_config: JSON.stringify({
          title: 'SOC Overview', widgets: [
            { vizType: 'line', title: 'Alert Timeline', w: 8, h: 3, x: 0, y: 0 },
            { vizType: 'pie', title: 'Severity Distribution', w: 4, h: 3, x: 8, y: 0 },
            { vizType: 'bar', title: 'Top 10 Agents', w: 4, h: 3, x: 0, y: 3 },
            { vizType: 'metric', title: 'Active Alerts', w: 2, h: 2, x: 4, y: 3 },
            { vizType: 'table', title: 'Recent Alerts', w: 6, h: 3, x: 6, y: 3 }
          ]
        })
      },
      {
        id: 'tpl_compliance', name: 'Compliance Monitoring', category: 'compliance',
        description: 'PCI alerts, GDPR timeline, HIPAA status, failed audits',
        dashboard_config: JSON.stringify({
          title: 'Compliance Dashboard', widgets: [
            { vizType: 'pie', title: 'PCI Alert Categories', w: 4, h: 3, x: 0, y: 0 },
            { vizType: 'line', title: 'GDPR Events Timeline', w: 4, h: 3, x: 4, y: 0 },
            { vizType: 'metric', title: 'HIPAA Compliance Score', w: 4, h: 3, x: 8, y: 0 },
            { vizType: 'table', title: 'Failed Audits', w: 6, h: 3, x: 0, y: 3 },
            { vizType: 'bar', title: 'Compliance by Standard', w: 6, h: 3, x: 6, y: 3 }
          ]
        })
      },
      {
        id: 'tpl_network', name: 'Network Security', category: 'network',
        description: 'Traffic analysis, top source IPs, geo heatmap, port scan timeline',
        dashboard_config: JSON.stringify({
          title: 'Network Security', widgets: [
            { vizType: 'pie', title: 'Traffic by Protocol', w: 4, h: 3, x: 0, y: 0 },
            { vizType: 'bar', title: 'Top Source IPs', w: 4, h: 3, x: 4, y: 0 },
            { vizType: 'line', title: 'Port Scan Timeline', w: 4, h: 3, x: 8, y: 0 },
            { vizType: 'table', title: 'Top Talkers', w: 12, h: 3, x: 0, y: 3 }
          ]
        })
      },
      {
        id: 'tpl_endpoint', name: 'Endpoint Security', category: 'endpoint',
        description: 'Agent status, malware detection, vulnerabilities, OS distribution',
        dashboard_config: JSON.stringify({
          title: 'Endpoint Security', widgets: [
            { vizType: 'metric', title: 'Total Agents', w: 3, h: 2, x: 0, y: 0 },
            { vizType: 'metric', title: 'Active Alerts', w: 3, h: 2, x: 3, y: 0 },
            { vizType: 'metric', title: 'Critical Vulnerabilities', w: 3, h: 2, x: 6, y: 0 },
            { vizType: 'metric', title: 'Compliance Score', w: 3, h: 2, x: 9, y: 0 },
            { vizType: 'line', title: 'Malware Detection Trend', w: 6, h: 3, x: 0, y: 2 },
            { vizType: 'pie', title: 'OS Distribution', w: 3, h: 3, x: 6, y: 2 },
            { vizType: 'table', title: 'Top Vulnerabilities', w: 3, h: 3, x: 9, y: 2 }
          ]
        })
      },
      {
        id: 'tpl_executive', name: 'Executive Summary', category: 'soc',
        description: 'High-level overview: total alerts, trends, top rules, compliance',
        dashboard_config: JSON.stringify({
          title: 'Executive Summary', widgets: [
            { vizType: 'metric', title: 'Total Alerts (24h)', w: 3, h: 2, x: 0, y: 0 },
            { vizType: 'metric', title: 'Alert Trend', w: 3, h: 2, x: 3, y: 0 },
            { vizType: 'metric', title: 'Critical Count', w: 3, h: 2, x: 6, y: 0 },
            { vizType: 'metric', title: 'Compliance Score', w: 3, h: 2, x: 9, y: 0 },
            { vizType: 'bar', title: 'Top 5 Rules', w: 6, h: 3, x: 0, y: 2 },
            { vizType: 'pie', title: 'Alert Severity', w: 3, h: 3, x: 6, y: 2 },
            { vizType: 'table', title: 'Recent Critical Alerts', w: 3, h: 3, x: 9, y: 2 }
          ]
        })
      }
    ]
    const insertTpl = db.prepare('INSERT INTO dashboard_templates (id, name, description, category, preview_image_url, dashboard_config, is_builtin, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)')
    for (const tpl of templates) {
      insertTpl.run(tpl.id, tpl.name, tpl.description, tpl.category, '', tpl.dashboard_config, now)
    }
    console.log('✔ 5 built-in dashboard templates seeded')
  }

  // Seed default admin if no users exist
  const count = db.prepare('SELECT COUNT(*) as cnt FROM users').get()
  if (count.cnt === 0) {
    const bcrypt = require('bcryptjs')
    const hash = bcrypt.hashSync('admin', 10)
    const now = new Date().toISOString()
    db.prepare('INSERT INTO users (id, username, password, role, displayName, email, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
      'user_admin', 'admin', hash, 'admin', 'Administrator', 'admin@localhost', now, now
    )
    console.log('✔ Default admin user created (admin / admin)')
  }
}

function closeDB() {
  if (db) db.close()
}

// ─── RULES CRUD ───

function getAllRules() {
  const rows = db.prepare('SELECT * FROM rules ORDER BY updatedAt DESC').all()
  return rows.map(deserializeRule)
}

function getRule(id) {
  const row = db.prepare('SELECT * FROM rules WHERE id = ?').get(id)
  return row ? deserializeRule(row) : null
}

function createRule(data) {
  const id = data.id || 'rule_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  const stmt = db.prepare(`
    INSERT INTO rules (id, name, enabled, overwrite, conditionLogic, conditions, actions, groupIds, tags, priority, frequency, timeframe, timeframeUnit, suppression, suppressionMax, suppressionField, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  stmt.run(
    id, data.name || 'New Rule',
    data.enabled !== false ? 1 : 0,
    data.overwrite !== false ? 1 : 0,
    data.conditionLogic || 'AND',
    JSON.stringify(data.conditions || []),
    JSON.stringify(data.actions || [{ type: 'alert', params: { severity: 'high', message: '' } }]),
    JSON.stringify(data.groupIds || []),
    JSON.stringify(data.tags || []),
    data.priority || 0,
    data.frequency || 0, data.timeframe || 0, data.timeframeUnit || 'm',
    data.suppression || 0, data.suppressionMax || 0, data.suppressionField || 'agent.name',
    data.createdAt || now,
    data.updatedAt || now
  )
  return getRule(id)
}

function updateRule(id, data) {
  const existing = getRule(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updatedAt: new Date().toISOString() }
  const stmt = db.prepare(`
    UPDATE rules SET name=?, enabled=?, overwrite=?, conditionLogic=?, conditions=?, actions=?, groupIds=?, tags=?, priority=?, frequency=?, timeframe=?, timeframeUnit=?, suppression=?, suppressionMax=?, suppressionField=?, updatedAt=?
    WHERE id=?
  `)
  stmt.run(
    merged.name, merged.enabled ? 1 : 0, merged.overwrite ? 1 : 0,
    merged.conditionLogic, JSON.stringify(merged.conditions),
    JSON.stringify(merged.actions), JSON.stringify(merged.groupIds),
    JSON.stringify(merged.tags), merged.priority,
    merged.frequency || 0, merged.timeframe || 0, merged.timeframeUnit || 'm',
    merged.suppression || 0, merged.suppressionMax || 0, merged.suppressionField || 'agent.name',
    merged.updatedAt, id
  )
  return getRule(id)
}

function deleteRule(id) {
  db.prepare('DELETE FROM rules WHERE id = ?').run(id)
  return true
}

function toggleRuleEnabled(id) {
  const r = getRule(id)
  if (!r) return null
  return updateRule(id, { enabled: !r.enabled })
}

// ─── RULE VERSIONS ───

function getVersionHistory(ruleId, maxVersions = 10) {
  return db.prepare('SELECT * FROM rule_versions WHERE ruleId = ? ORDER BY versionNumber DESC LIMIT ?').all(ruleId, maxVersions)
}

function saveVersion(ruleId, comment = '') {
  const rule = getRule(ruleId)
  if (!rule) return null
  const rows = db.prepare('SELECT COUNT(*) as cnt FROM rule_versions WHERE ruleId = ?').get(ruleId)
  const versionNumber = (rows.cnt || 0) + 1
  const maxVersions = 10
  const stmt = db.prepare('INSERT INTO rule_versions (ruleId, versionNumber, snapshot, comment, timestamp) VALUES (?, ?, ?, ?, ?)')
  stmt.run(ruleId, versionNumber, JSON.stringify(rule), comment, new Date().toISOString())
  // Trim old versions
  const excess = db.prepare('SELECT id FROM rule_versions WHERE ruleId = ? ORDER BY versionNumber DESC LIMIT 1 OFFSET ?').all(ruleId, maxVersions - 1)
  if (excess.length) {
    db.prepare('DELETE FROM rule_versions WHERE ruleId = ? AND id <= ?').run(ruleId, excess[excess.length - 1].id - 1)
  }
  return { versionNumber, timestamp: new Date().toISOString() }
}

function rollbackToVersion(ruleId, versionNumber) {
  const version = db.prepare('SELECT * FROM rule_versions WHERE ruleId = ? AND versionNumber = ?').get(ruleId, versionNumber)
  if (!version) return null
  const snapshot = JSON.parse(version.snapshot)
  return updateRule(ruleId, snapshot)
}

// ─── GROUPS CRUD ───

function getAllGroups() {
  return db.prepare('SELECT * FROM rule_groups ORDER BY name ASC').all()
}

function createGroup(data) {
  const id = data.id || 'grp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare('INSERT INTO rule_groups (id, name, description, color, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)').run(
    id, data.name || 'New Group', data.description || '', data.color || '#6b7280', data.createdAt || now, data.updatedAt || now
  )
  return db.prepare('SELECT * FROM rule_groups WHERE id = ?').get(id)
}

function updateGroup(id, data) {
  const existing = db.prepare('SELECT * FROM rule_groups WHERE id = ?').get(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updatedAt: new Date().toISOString() }
  db.prepare('UPDATE rule_groups SET name=?, description=?, color=?, updatedAt=? WHERE id=?').run(
    merged.name, merged.description, merged.color, merged.updatedAt, id
  )
  return db.prepare('SELECT * FROM rule_groups WHERE id = ?').get(id)
}

function deleteGroup(id) {
  db.prepare('DELETE FROM rule_groups WHERE id = ?').run(id)
  return true
}

// ─── DECODERS CRUD ───

function getAllDecoders() {
  return db.prepare('SELECT * FROM decoders ORDER BY updatedAt DESC').all()
}

function getDecoder(id) {
  return db.prepare('SELECT * FROM decoders WHERE id = ?').get(id) || null
}

function createDecoder(data) {
  const id = data.id || 'dec_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO decoders (id, name, format, programName, regex, fields, "order", parentId, enabled, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.name || 'New Decoder', data.format || 'custom', data.programName || '',
    data.regex || '', JSON.stringify(data.fields || []), JSON.stringify(data.order || []),
    data.parentId || '', data.enabled !== false ? 1 : 0, data.createdAt || now, data.updatedAt || now
  )
  return getDecoder(id)
}

function updateDecoder(id, data) {
  const existing = getDecoder(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updatedAt: new Date().toISOString() }
  db.prepare(`UPDATE decoders SET name=?, format=?, programName=?, regex=?, fields=?, "order"=?, parentId=?, enabled=?, updatedAt=? WHERE id=?`).run(
    merged.name, merged.format, merged.programName, merged.regex,
    JSON.stringify(merged.fields), JSON.stringify(merged.order),
    merged.parentId, merged.enabled ? 1 : 0, merged.updatedAt, id
  )
  return getDecoder(id)
}

function deleteDecoder(id) {
  db.prepare('DELETE FROM decoders WHERE id = ?').run(id)
  return true
}

// ─── USERS ───

function getUserByUsername(username) {
  return db.prepare('SELECT * FROM users WHERE username = ?').get(username) || null
}

function getUser(id) {
  return db.prepare('SELECT id, username, role, displayName, email, createdAt, updatedAt FROM users WHERE id = ?').get(id) || null
}

function getAllUsers() {
  return db.prepare('SELECT id, username, role, displayName, email, createdAt, updatedAt FROM users ORDER BY createdAt ASC').all()
}

function createUser(data) {
  const bcrypt = require('bcryptjs')
  const id = data.id || 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  const hash = bcrypt.hashSync(data.password || 'changeme', 10)
  db.prepare('INSERT INTO users (id, username, password, role, displayName, email, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    id, data.username, hash, data.role || 'analyst', data.displayName || '', data.email || '', now, now
  )
  return getUser(id)
}

function updateUser(id, data) {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updatedAt: new Date().toISOString() }
  if (data.password) { const bcrypt = require('bcryptjs'); merged.password = bcrypt.hashSync(data.password, 10) }
  db.prepare('UPDATE users SET username=?, role=?, displayName=?, email=?, updatedAt=? WHERE id=?').run(
    merged.username, merged.role, merged.displayName, merged.email, merged.updatedAt, id
  )
  return getUser(id)
}

function deleteUser(id) {
  db.prepare('DELETE FROM users WHERE id = ?').run(id)
  return true
}

// ─── NOTIFICATIONS ───

function getAllNotifications() {
  return db.prepare('SELECT * FROM notifications ORDER BY createdAt DESC').all()
}

function getNotification(id) {
  return db.prepare('SELECT * FROM notifications WHERE id = ?').get(id) || null
}

function createNotification(data) {
  const id = data.id || 'notif_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare('INSERT INTO notifications (id, type, name, url, secret, enabled, events, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
    id, data.type || 'webhook', data.name || 'Webhook', data.url || '', data.secret || '',
    data.enabled !== false ? 1 : 0, JSON.stringify(data.events || ['rule.match']), now, now
  )
  return getNotification(id)
}

function updateNotification(id, data) {
  const existing = getNotification(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updatedAt: new Date().toISOString() }
  db.prepare('UPDATE notifications SET type=?, name=?, url=?, secret=?, enabled=?, events=?, updatedAt=? WHERE id=?').run(
    merged.type, merged.name, merged.url, merged.secret, merged.enabled ? 1 : 0,
    JSON.stringify(merged.events || ['rule.match']), merged.updatedAt, id
  )
  return getNotification(id)
}

function deleteNotification(id) {
  db.prepare('DELETE FROM notifications WHERE id = ?').run(id)
  return true
}

function getNotificationLogs(limit = 50) {
  return db.prepare('SELECT * FROM notification_logs ORDER BY createdAt DESC LIMIT ?').all(limit)
}

function addNotificationLog(nid, event, status, response) {
  db.prepare('INSERT INTO notification_logs (notificationId, event, status, response, createdAt) VALUES (?, ?, ?, ?, ?)').run(
    nid, event, status, response || '', new Date().toISOString()
  )
}

// ─── VISUALIZATIONS CRUD ───

function parseVizRow(row) {
  if (!row) return null
  try { row.config = typeof row.config === 'string' ? JSON.parse(row.config) : row.config } catch {}
  try { row.tags = typeof row.tags === 'string' ? JSON.parse(row.tags) : row.tags } catch {}
  return row
}

function getAllVisualizations(userId) {
  const list = userId
    ? db.prepare('SELECT * FROM visualizations WHERE user_id = ? ORDER BY updated_at DESC').all(userId)
    : db.prepare('SELECT * FROM visualizations ORDER BY updated_at DESC').all()
  return list.map(parseVizRow)
}

function getVisualization(id) {
  return parseVizRow(db.prepare('SELECT * FROM visualizations WHERE id = ?').get(id) || null)
}

function createVisualization(data) {
  const id = data.id || 'viz_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO visualizations (id, user_id, title, description, type, subtype, config, thumbnail_url, version, is_template, is_public, tags, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.title || 'New Visualization', data.description || '',
    data.type || 'bar', data.subtype || '', JSON.stringify(data.config || {}),
    data.thumbnail_url || '', data.version || 1, data.is_template ? 1 : 0,
    data.is_public ? 1 : 0, JSON.stringify(data.tags || []), now, now
  )
  return getVisualization(id)
}

function updateVisualization(id, data) {
  const existing = getVisualization(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE visualizations SET title=?, description=?, type=?, subtype=?, config=?, thumbnail_url=?, version=?, is_template=?, is_public=?, tags=?, updated_at=? WHERE id=?`).run(
    merged.title, merged.description, merged.type, merged.subtype,
    JSON.stringify(merged.config), merged.thumbnail_url, merged.version,
    merged.is_template ? 1 : 0, merged.is_public ? 1 : 0,
    JSON.stringify(merged.tags || []), merged.updated_at, id
  )
  return getVisualization(id)
}

function deleteVisualization(id) {
  db.prepare('DELETE FROM visualizations WHERE id = ?').run(id)
  return true
}

// ─── VISUALIZATION VERSIONS ───

function getVizVersions(vizId) {
  return db.prepare('SELECT * FROM visualization_versions WHERE visualization_id = ? ORDER BY version_number DESC').all(vizId)
}

function saveVizVersion(vizId, userId, comment) {
  const viz = getVisualization(vizId)
  if (!viz) return null
  const rows = db.prepare('SELECT COUNT(*) as cnt FROM visualization_versions WHERE visualization_id = ?').get(vizId)
  const versionNumber = (rows.cnt || 0) + 1
  const id = 'vv_' + Date.now()
  db.prepare('INSERT INTO visualization_versions (id, visualization_id, version_number, config_snapshot, changed_by, change_description, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    id, vizId, versionNumber, JSON.stringify(viz.config), userId || '', comment || '', new Date().toISOString()
  )
  return { id, versionNumber }
}

function rollbackVizVersion(vizId, versionNumber) {
  const version = db.prepare('SELECT * FROM visualization_versions WHERE visualization_id = ? AND version_number = ?').get(vizId, versionNumber)
  if (!version) return null
  const config = JSON.parse(version.config_snapshot)
  return updateVisualization(vizId, { config, version: versionNumber })
}

// ─── DASHBOARDS CRUD ───

function getAllDashboards(userId) {
  if (userId) return db.prepare('SELECT * FROM dashboards WHERE user_id = ? ORDER BY updated_at DESC').all(userId)
  return db.prepare('SELECT * FROM dashboards ORDER BY updated_at DESC').all()
}

function getDashboard(id) {
  const dash = db.prepare('SELECT * FROM dashboards WHERE id = ?').get(id)
  if (dash) {
    dash.widgets = getWidgets(id)
    try { dash.layout_config = JSON.parse(dash.layout_config) } catch {}
    try { dash.settings = JSON.parse(dash.settings) } catch {}
    try { dash.shared_with = JSON.parse(dash.shared_with) } catch {}
  }
  return dash || null
}

function createDashboard(data) {
  const id = data.id || 'dash_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO dashboards (id, user_id, title, description, layout_config, settings, is_public, shared_with, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.title || 'New Dashboard', data.description || '',
    JSON.stringify(data.layout_config || { cols: 12, rowHeight: 100, padding: [10, 10] }),
    JSON.stringify(data.settings || {}), data.is_public ? 1 : 0,
    JSON.stringify(data.shared_with || []), now, now
  )
  return getDashboard(id)
}

function updateDashboard(id, data) {
  const existing = db.prepare('SELECT * FROM dashboards WHERE id = ?').get(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  if (data.layout_config && typeof data.layout_config === 'object') merged.layout_config = JSON.stringify(data.layout_config)
  if (data.settings && typeof data.settings === 'object') merged.settings = JSON.stringify(data.settings)
  if (data.shared_with && Array.isArray(data.shared_with)) merged.shared_with = JSON.stringify(data.shared_with)
  db.prepare(`UPDATE dashboards SET title=?, description=?, layout_config=?, settings=?, is_public=?, shared_with=?, updated_at=? WHERE id=?`).run(
    merged.title, merged.description, merged.layout_config, merged.settings,
    merged.is_public ? 1 : 0, merged.shared_with, merged.updated_at, id
  )
  return getDashboard(id)
}

function deleteDashboard(id) {
  db.prepare('DELETE FROM dashboards WHERE id = ?').run(id)
  return true
}

// ─── WIDGETS CRUD ───

function getWidgets(dashboardId) {
  const rows = db.prepare('SELECT * FROM dashboard_widgets WHERE dashboard_id = ? ORDER BY sort_order ASC, position_y ASC, position_x ASC').all(dashboardId)
  for (const row of rows) {
    if (typeof row.override_config === 'string') {
      try { row.override_config = JSON.parse(row.override_config) } catch { row.override_config = {} }
    }
  }
  return rows
}

function addWidget(dashboardId, data) {
  const id = data.id || 'wgt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO dashboard_widgets (id, dashboard_id, visualization_id, position_x, position_y, width, height, override_config, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, dashboardId, data.visualization_id || null,
    data.position_x || 0, data.position_y || 0,
    data.width || 4, data.height || 3,
    JSON.stringify(data.override_config || {}), data.sort_order || 0, now, now
  )
  const row = db.prepare('SELECT * FROM dashboard_widgets WHERE id = ?').get(id)
  if (row) { try { row.override_config = JSON.parse(row.override_config) } catch { row.override_config = {} } }
  return row
}

function updateWidget(widgetId, data) {
  const existing = db.prepare('SELECT * FROM dashboard_widgets WHERE id = ?').get(widgetId)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  if (data.override_config && typeof data.override_config === 'object') merged.override_config = JSON.stringify(data.override_config)
  db.prepare(`UPDATE dashboard_widgets SET visualization_id=?, position_x=?, position_y=?, width=?, height=?, override_config=?, sort_order=?, updated_at=? WHERE id=?`).run(
    merged.visualization_id, merged.position_x, merged.position_y,
    merged.width, merged.height, merged.override_config,
    merged.sort_order, merged.updated_at, widgetId
  )
  const row = db.prepare('SELECT * FROM dashboard_widgets WHERE id = ?').get(widgetId)
  if (row) { try { row.override_config = JSON.parse(row.override_config) } catch { row.override_config = {} } }
  return row
}

function deleteWidget(widgetId) {
  db.prepare('DELETE FROM dashboard_widgets WHERE id = ?').run(widgetId)
  return true
}

function batchUpdateLayout(dashboardId, widgets) {
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM dashboard_widgets WHERE dashboard_id = ?').run(dashboardId)
    for (const w of widgets) {
      addWidget(dashboardId, w)
    }
  })
  tx()
  return true
}

// ─── TEMPLATES CRUD ───

function getAllTemplates() {
  return db.prepare('SELECT * FROM dashboard_templates ORDER BY is_builtin DESC, name ASC').all()
}

function getTemplate(id) {
  const tpl = db.prepare('SELECT * FROM dashboard_templates WHERE id = ?').get(id)
  if (tpl) {
    try { tpl.dashboard_config = JSON.parse(tpl.dashboard_config) } catch {}
  }
  return tpl || null
}

function applyTemplate(templateId, userId) {
  const tpl = getTemplate(templateId)
  if (!tpl) return null
  const config = typeof tpl.dashboard_config === 'string' ? JSON.parse(tpl.dashboard_config) : tpl.dashboard_config
  const dash = createDashboard({
    user_id: userId,
    title: config.title || tpl.name,
    description: tpl.description
  })
  if (config.widgets) {
    for (let i = 0; i < config.widgets.length; i++) {
      const w = config.widgets[i]
      // Create a placeholder visualization config for each widget
      const viz = createVisualization({
        user_id: userId,
        title: w.title || 'Widget ' + (i + 1),
        type: w.vizType || 'bar',
        config: { type: w.vizType || 'bar', dataSource: { mockData: true } }
      })
      const MOCK_MAP = { line: 'timeline', pie: 'categories', bar: 'agents', table: 'categories', metric: 'categories', heatmap: 'categories' }
      addWidget(dash.id, {
        visualization_id: viz.id,
        position_x: w.x || 0, position_y: w.y || i,
        width: w.w || 4, height: w.h || 3,
        override_config: { title: w.title || 'Widget', config: { type: w.vizType || 'bar' }, mockType: MOCK_MAP[w.vizType] || 'categories' }
      })
    }
  }
  return getDashboard(dash.id)
}

// ─── AUDIT LOG ───

function getAllAuditLogs(limit = 100, offset = 0) {
  return db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ? OFFSET ?').all(limit, offset)
}

function getAuditLogStats() {
  const total = db.prepare('SELECT COUNT(*) as cnt FROM audit_logs').get()
  const byAction = db.prepare('SELECT action, COUNT(*) as cnt FROM audit_logs GROUP BY action ORDER BY cnt DESC').all()
  const byDay = db.prepare("SELECT DATE(created_at) as day, COUNT(*) as cnt FROM audit_logs GROUP BY DATE(created_at) ORDER BY day DESC LIMIT 30").all()
  return { total: total?.cnt || 0, byAction, byDay }
}

function clearAuditLogs() {
  db.prepare('DELETE FROM audit_logs').run()
}

function createAuditLog(userId, action, entityType, entityId, details, ipAddress) {
  const id = 'audit_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  db.prepare('INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, details, ip_address, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    id, userId || '', action || '', entityType || '', entityId || '',
    JSON.stringify(details || {}), ipAddress || '', new Date().toISOString()
  )
  return { id }
}

// ─── ALERT RULES CRUD ───

function getAllAlertRules(userId) {
  const rows = db.prepare('SELECT * FROM alert_rules WHERE user_id = ? ORDER BY updated_at DESC').all(userId)
  return rows.map(r => ({ ...r, enabled: !!r.enabled, conditions: JSON.parse(r.conditions || '[]'), channel_ids: JSON.parse(r.channel_ids || '[]') }))
}

function getAlertRule(id) {
  const row = db.prepare('SELECT * FROM alert_rules WHERE id = ?').get(id)
  return row ? { ...row, enabled: !!row.enabled, conditions: JSON.parse(row.conditions || '[]'), channel_ids: JSON.parse(row.channel_ids || '[]') } : null
}

function createAlertRule(data) {
  const id = data.id || 'ar_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO alert_rules (id, user_id, name, enabled, description, severity, condition_logic, conditions, channel_ids, cooldown, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.name || 'New Alert Rule',
    data.enabled !== false ? 1 : 0, data.description || '',
    data.severity || 'high', data.condition_logic || 'AND',
    JSON.stringify(data.conditions || []), JSON.stringify(data.channel_ids || []),
    data.cooldown || 300, now, now
  )
  return getAlertRule(id)
}

function updateAlertRule(id, data) {
  const existing = getAlertRule(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE alert_rules SET name=?, enabled=?, description=?, severity=?, condition_logic=?, conditions=?, channel_ids=?, cooldown=?, updated_at=? WHERE id=?`).run(
    merged.name, merged.enabled ? 1 : 0, merged.description || '',
    merged.severity, merged.condition_logic,
    JSON.stringify(merged.conditions), JSON.stringify(merged.channel_ids),
    merged.cooldown || 300, merged.updated_at, id
  )
  return getAlertRule(id)
}

function deleteAlertRule(id) {
  db.prepare('DELETE FROM alert_rules WHERE id = ?').run(id)
  return true
}

// ─── NOTIFICATION CHANNELS CRUD ───

function getAllNotificationChannels(userId) {
  const rows = db.prepare('SELECT * FROM notification_channels WHERE user_id = ? ORDER BY updated_at DESC').all(userId)
  return rows.map(r => ({ ...r, enabled: !!r.enabled, config: JSON.parse(r.config || '{}') }))
}

function getNotificationChannel(id) {
  const row = db.prepare('SELECT * FROM notification_channels WHERE id = ?').get(id)
  return row ? { ...row, enabled: !!row.enabled, config: JSON.parse(row.config || '{}') } : null
}

function createNotificationChannel(data) {
  const id = data.id || 'chan_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO notification_channels (id, user_id, name, type, enabled, config, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.name || 'New Channel',
    data.type || 'slack', data.enabled !== false ? 1 : 0,
    JSON.stringify(data.config || {}), now, now
  )
  return getNotificationChannel(id)
}

function updateNotificationChannel(id, data) {
  const existing = getNotificationChannel(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE notification_channels SET name=?, type=?, enabled=?, config=?, updated_at=? WHERE id=?`).run(
    merged.name, merged.type, merged.enabled ? 1 : 0,
    JSON.stringify(merged.config), merged.updated_at, id
  )
  return getNotificationChannel(id)
}

function deleteNotificationChannel(id) {
  db.prepare('DELETE FROM notification_channels WHERE id = ?').run(id)
  return true
}

// ─── SCHEDULED REPORTS CRUD ───

function getAllScheduledReports(userId) {
  const rows = db.prepare('SELECT * FROM scheduled_reports WHERE user_id = ? ORDER BY updated_at DESC').all(userId)
  return rows.map(r => ({ ...r, enabled: !!r.enabled, recipients: JSON.parse(r.recipients || '[]') }))
}

function getScheduledReport(id) {
  const row = db.prepare('SELECT * FROM scheduled_reports WHERE id = ?').get(id)
  return row ? { ...row, enabled: !!row.enabled, recipients: JSON.parse(row.recipients || '[]') } : null
}

function createScheduledReport(data) {
  const id = data.id || 'rpt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO scheduled_reports (id, user_id, name, enabled, description, dashboard_id, format, schedule, recipients, last_sent_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.name || 'New Report',
    data.enabled !== false ? 1 : 0, data.description || '',
    data.dashboard_id || null, data.format || 'pdf',
    data.schedule || '0 8 * * 1', JSON.stringify(data.recipients || []),
    null, now, now
  )
  return getScheduledReport(id)
}

function updateScheduledReport(id, data) {
  const existing = getScheduledReport(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE scheduled_reports SET name=?, enabled=?, description=?, dashboard_id=?, format=?, schedule=?, recipients=?, updated_at=? WHERE id=?`).run(
    merged.name, merged.enabled ? 1 : 0, merged.description || '',
    merged.dashboard_id || null, merged.format, merged.schedule,
    JSON.stringify(merged.recipients), merged.updated_at, id
  )
  return getScheduledReport(id)
}

function deleteScheduledReport(id) {
  db.prepare('DELETE FROM scheduled_reports WHERE id = ?').run(id)
  return true
}

// ─── REPORT LOGS ───

function getReportLogs(reportId) {
  return db.prepare('SELECT * FROM report_logs WHERE report_id = ? ORDER BY sent_at DESC LIMIT 50').all(reportId)
}

function addReportLog(reportId, status, error, filePath) {
  const id = 'rlog_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  db.prepare('INSERT INTO report_logs (id, report_id, status, error, file_path, sent_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    id, reportId, status || 'pending', error || null, filePath || null, new Date().toISOString()
  )
  return { id }
}

// ─── ALERT INSTANCES CRUD ───

function getAllAlertInstances(userId, filters = {}) {
  let sql = 'SELECT * FROM alert_instances WHERE user_id = ?'
  const params = [userId]
  if (filters.status) { sql += ' AND status = ?'; params.push(filters.status) }
  if (filters.severity) { sql += ' AND severity = ?'; params.push(filters.severity) }
  if (filters.source) { sql += ' AND source = ?'; params.push(filters.source) }
  if (filters.case_id) { sql += ' AND case_id = ?'; params.push(filters.case_id) }
  if (filters.client_id) { sql += ' AND client_id = ?'; params.push(filters.client_id) }
  sql += ' ORDER BY created_at DESC'
  if (filters.limit) { sql += ' LIMIT ?'; params.push(filters.limit) }
  const rows = db.prepare(sql).all(...params)
  return rows.map(r => ({ ...r, matched_fields: JSON.parse(r.matched_fields || '{}'), raw_data: JSON.parse(r.raw_data || '{}') }))
}

function getAlertInstance(id) {
  const row = db.prepare('SELECT * FROM alert_instances WHERE id = ?').get(id)
  return row ? { ...row, matched_fields: JSON.parse(row.matched_fields || '{}'), raw_data: JSON.parse(row.raw_data || '{}') } : null
}

function createAlertInstance(data) {
  const id = data.id || 'ai_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO alert_instances (id, user_id, rule_id, wazuh_rule_id, batch_id, title, description, severity, source, status, signal_score, signal_label, matched_fields, raw_data, client_id, case_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.rule_id || null, data.wazuh_rule_id || null,
    data.batch_id || null, data.title || '', data.description || '',
    data.severity || 'medium', data.source || 'custom', data.status || 'open',
    data.signal_score || 0, data.signal_label || 'unknown',
    JSON.stringify(data.matched_fields || {}), JSON.stringify(data.raw_data || {}),
    data.client_id || null, data.case_id || null, now, now
  )
  return getAlertInstance(id)
}

function updateAlertInstance(id, data) {
  const existing = getAlertInstance(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE alert_instances SET title=?, description=?, severity=?, status=?, signal_score=?, signal_label=?, client_id=?, case_id=?, updated_at=? WHERE id=?`).run(
    merged.title, merged.description, merged.severity, merged.status,
    merged.signal_score, merged.signal_label, merged.client_id || null,
    merged.case_id || null, merged.updated_at, id
  )
  return getAlertInstance(id)
}

function deleteAlertInstance(id) {
  db.prepare('DELETE FROM alert_instances WHERE id = ?').run(id)
  return true
}

function getAlertInstanceStats(userId) {
  const stats = db.prepare(`
    SELECT status, severity, COUNT(*) as cnt FROM alert_instances WHERE user_id = ? GROUP BY status, severity
  `).all(userId)
  const bySeverity = db.prepare('SELECT severity, COUNT(*) as cnt FROM alert_instances WHERE user_id = ? GROUP BY severity').all(userId)
  const bySource = db.prepare('SELECT source, COUNT(*) as cnt FROM alert_instances WHERE user_id = ? GROUP BY source').all(userId)
  const total = db.prepare('SELECT COUNT(*) as cnt FROM alert_instances WHERE user_id = ?').get(userId)
  const open = db.prepare("SELECT COUNT(*) as cnt FROM alert_instances WHERE user_id = ? AND status = 'open'").get(userId)
  return { stats, bySeverity, bySource, total: total?.cnt || 0, open: open?.cnt || 0 }
}

// ─── ALERT BATCHES CRUD ───

function getAllAlertBatches(userId) {
  return db.prepare('SELECT * FROM alert_batches WHERE user_id = ? ORDER BY created_at DESC').all(userId)
}

function getAlertBatch(id) {
  return db.prepare('SELECT * FROM alert_batches WHERE id = ?').get(id)
}

function createAlertBatch(data) {
  const id = data.id || 'ab_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO alert_batches (id, user_id, name, description, status, total_count, success_count, fail_count, schedule_type, scheduled_at, file_name, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.name || '', data.description || '',
    data.status || 'pending', data.total_count || 0, 0, 0,
    data.schedule_type || 'immediate', data.scheduled_at || null,
    data.file_name || null, now, now
  )
  return getAlertBatch(id)
}

function updateAlertBatch(id, data) {
  const existing = getAlertBatch(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE alert_batches SET name=?, description=?, status=?, total_count=?, success_count=?, fail_count=?, processed_at=?, updated_at=? WHERE id=?`).run(
    merged.name, merged.description, merged.status,
    merged.total_count, merged.success_count, merged.fail_count,
    merged.processed_at || null, merged.updated_at, id
  )
  return getAlertBatch(id)
}

function deleteAlertBatch(id) {
  db.prepare('DELETE FROM alert_batches WHERE id = ?').run(id)
  return true
}

// ─── CASES CRUD ───

function getAllCases(userId) {
  const rows = db.prepare('SELECT * FROM cases WHERE user_id = ? ORDER BY created_at DESC').all(userId)
  return rows.map(r => ({ ...r, alertCount: 0 }))
}

function getCase(id) {
  const row = db.prepare('SELECT * FROM cases WHERE id = ?').get(id)
  if (!row) return null
  const alerts = db.prepare('SELECT id, title, severity, status, created_at FROM alert_instances WHERE case_id = ? ORDER BY created_at DESC').all(id)
  const notes = db.prepare('SELECT * FROM case_notes WHERE case_id = ? ORDER BY created_at ASC').all(id)
  return { ...row, alerts, notes }
}

function createCase(data) {
  const id = data.id || 'case_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO cases (id, user_id, assigned_to, title, description, severity, status, category, mitre_attack_id, resolution, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.assigned_to || null,
    data.title || '', data.description || '', data.severity || 'medium',
    data.status || 'open', data.category || '', data.mitre_attack_id || '',
    data.resolution || '', now, now
  )
  return getCase(id)
}

function updateCase(id, data) {
  const existing = db.prepare('SELECT * FROM cases WHERE id = ?').get(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  if (data.status === 'closed') merged.closed_at = merged.closed_at || new Date().toISOString()
  db.prepare(`UPDATE cases SET title=?, description=?, severity=?, status=?, assigned_to=?, category=?, mitre_attack_id=?, resolution=?, closed_at=?, updated_at=? WHERE id=?`).run(
    merged.title, merged.description, merged.severity, merged.status,
    merged.assigned_to || null, merged.category, merged.mitre_attack_id,
    merged.resolution || '', merged.closed_at || null, merged.updated_at, id
  )
  return getCase(id)
}

function deleteCase(id) {
  db.prepare('DELETE FROM cases WHERE id = ?').run(id)
  return true
}

function addCaseNote(caseId, userId, content, type) {
  const id = 'cn_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  db.prepare('INSERT INTO case_notes (id, case_id, user_id, content, type, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    id, caseId, userId || 'user_admin', content || '', type || 'note', new Date().toISOString()
  )
  return { id }
}

function getCaseStats(userId) {
  const total = db.prepare('SELECT COUNT(*) as cnt FROM cases WHERE user_id = ?').get(userId)
  const open = db.prepare("SELECT COUNT(*) as cnt FROM cases WHERE user_id = ? AND status = 'open'").get(userId)
  const bySeverity = db.prepare('SELECT severity, COUNT(*) as cnt FROM cases WHERE user_id = ? GROUP BY severity').all(userId)
  return { total: total?.cnt || 0, open: open?.cnt || 0, bySeverity }
}

// ─── EMAIL TEMPLATES CRUD ───

function getAllEmailTemplates(userId) {
  const rows = db.prepare('SELECT * FROM email_templates WHERE user_id = ? ORDER BY updated_at DESC').all(userId)
  return rows.map(r => ({ ...r, variables: JSON.parse(r.variables || '[]') }))
}

function getEmailTemplate(id) {
  const row = db.prepare('SELECT * FROM email_templates WHERE id = ?').get(id)
  return row ? { ...row, variables: JSON.parse(row.variables || '[]') } : null
}

function createEmailTemplate(data) {
  const id = data.id || 'et_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO email_templates (id, user_id, name, subject, body_html, body_text, variables, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.name || 'New Template',
    data.subject || 'Alert: {{title}}', data.body_html || '<h2>{{title}}</h2><p>{{description}}</p>',
    data.body_text || '', JSON.stringify(data.variables || []), now, now
  )
  return getEmailTemplate(id)
}

function updateEmailTemplate(id, data) {
  const existing = getEmailTemplate(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE email_templates SET name=?, subject=?, body_html=?, body_text=?, variables=?, updated_at=? WHERE id=?`).run(
    merged.name, merged.subject, merged.body_html, merged.body_text,
    JSON.stringify(merged.variables), merged.updated_at, id
  )
  return getEmailTemplate(id)
}

function deleteEmailTemplate(id) {
  db.prepare('DELETE FROM email_templates WHERE id = ?').run(id)
  return true
}

// ─── EMAIL LOGS CRUD ───

function getEmailLogs(userId, limit = 50) {
  return db.prepare('SELECT * FROM email_logs ORDER BY created_at DESC LIMIT ?').all(limit)
}

function addEmailLog(data) {
  const id = 'el_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  db.prepare(`INSERT INTO email_logs (id, template_id, alert_id, client_id, from_addr, to_addrs, subject, status, error, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.template_id || null, data.alert_id || null, data.client_id || null,
    data.from_addr || '', JSON.stringify(data.to_addrs || []), data.subject || '',
    data.status || 'pending', data.error || null, new Date().toISOString()
  )
  return { id }
}

function getEmailStats() {
  const total = db.prepare('SELECT COUNT(*) as cnt FROM email_logs').get()
  const sent = db.prepare("SELECT COUNT(*) as cnt FROM email_logs WHERE status = 'sent'").get()
  const failed = db.prepare("SELECT COUNT(*) as cnt FROM email_logs WHERE status = 'failed'").get()
  return { total: total?.cnt || 0, sent: sent?.cnt || 0, failed: failed?.cnt || 0 }
}

// ─── CLIENT CONFIGS CRUD ───

function getAllClientConfigs(userId) {
  return db.prepare('SELECT * FROM client_configs WHERE user_id = ? ORDER BY name ASC').all(userId)
}

function getClientConfig(id) {
  const row = db.prepare('SELECT * FROM client_configs WHERE id = ?').get(id)
  return row ? { ...row, forwarding_addrs: JSON.parse(row.forwarding_addrs || '[]'), enabled: !!row.enabled } : null
}

function createClientConfig(data) {
  const id = data.id || 'cl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO client_configs (id, user_id, name, contact_email, contact_name, domain, smtp_host, smtp_port, smtp_user, smtp_pass, smtp_secure, forwarding_mode, forwarding_addrs, daily_digest, digest_time, alert_filter_severity, enabled, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.name || 'New Client',
    data.contact_email || '', data.contact_name || '', data.domain || '',
    data.smtp_host || '', data.smtp_port || 587, data.smtp_user || '',
    data.smtp_pass || '', data.smtp_secure ? 1 : 0, data.forwarding_mode || 'separate',
    JSON.stringify(data.forwarding_addrs || []), data.daily_digest ? 1 : 0,
    data.digest_time || '08:00', data.alert_filter_severity || 'medium',
    data.enabled !== false ? 1 : 0, now, now
  )
  return getClientConfig(id)
}

function updateClientConfig(id, data) {
  const existing = db.prepare('SELECT * FROM client_configs WHERE id = ?').get(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE client_configs SET name=?, contact_email=?, contact_name=?, domain=?, smtp_host=?, smtp_port=?, smtp_user=?, smtp_pass=?, smtp_secure=?, forwarding_mode=?, forwarding_addrs=?, daily_digest=?, digest_time=?, alert_filter_severity=?, enabled=?, updated_at=? WHERE id=?`).run(
    merged.name, merged.contact_email, merged.contact_name, merged.domain,
    merged.smtp_host, merged.smtp_port, merged.smtp_user, merged.smtp_pass,
    merged.smtp_secure ? 1 : 0, merged.forwarding_mode,
    JSON.stringify(merged.forwarding_addrs || []), merged.daily_digest ? 1 : 0,
    merged.digest_time, merged.alert_filter_severity,
    merged.enabled !== false ? 1 : 0, merged.updated_at, id
  )
  return getClientConfig(id)
}

function deleteClientConfig(id) {
  db.prepare('DELETE FROM client_configs WHERE id = ?').run(id)
  return true
}

// ─── ALERT SIGNALS CRUD ───

function getAllAlertSignals(ruleId) {
  const rows = db.prepare('SELECT * FROM alert_signals WHERE rule_id = ? ORDER BY weight DESC').all(ruleId)
  return rows.map(r => ({ ...r, enabled: !!r.enabled }))
}

function getAlertSignal(id) {
  const row = db.prepare('SELECT * FROM alert_signals WHERE id = ?').get(id)
  return row ? { ...row, enabled: !!row.enabled } : null
}

function createAlertSignal(data) {
  const id = data.id || 'asig_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO alert_signals (id, rule_id, name, field_name, weight, operator, value, enabled, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.rule_id, data.name || '', data.field_name || '',
    data.weight || 1.0, data.operator || 'eq', data.value || '',
    data.enabled !== false ? 1 : 0, now, now
  )
  return getAlertSignal(id)
}

function updateAlertSignal(id, data) {
  const existing = getAlertSignal(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE alert_signals SET name=?, field_name=?, weight=?, operator=?, value=?, enabled=?, updated_at=? WHERE id=?`).run(
    merged.name, merged.field_name, merged.weight, merged.operator,
    merged.value, merged.enabled ? 1 : 0, merged.updated_at, id
  )
  return getAlertSignal(id)
}

function deleteAlertSignal(id) {
  db.prepare('DELETE FROM alert_signals WHERE id = ?').run(id)
  return true
}

// ─── ANALYSIS REPORTS CRUD ───

function getAllAnalysisReports(userId) {
  return db.prepare('SELECT * FROM analysis_reports WHERE user_id = ? ORDER BY created_at DESC').all(userId)
}

function getAnalysisReport(id) {
  const row = db.prepare('SELECT * FROM analysis_reports WHERE id = ?').get(id)
  return row ? { ...row, recommendations: JSON.parse(row.recommendations || '[]'), data_snapshot: JSON.parse(row.data_snapshot || '{}') } : null
}

function createAnalysisReport(data) {
  const id = data.id || 'arpt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO analysis_reports (id, user_id, title, type, period_start, period_end, summary, recommendations, data_snapshot, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.title || '', data.type || 'auto',
    data.period_start || null, data.period_end || null, data.summary || '',
    JSON.stringify(data.recommendations || []), JSON.stringify(data.data_snapshot || {}),
    data.status || 'draft', new Date().toISOString()
  )
  return getAnalysisReport(id)
}

function deleteAnalysisReport(id) {
  db.prepare('DELETE FROM analysis_reports WHERE id = ?').run(id)
  return true
}

// ─── BULK SCHEDULES CRUD ───

function getAllBulkSchedules(userId) {
  const rows = db.prepare('SELECT * FROM bulk_schedules WHERE user_id = ? ORDER BY updated_at DESC').all(userId)
  return rows.map(r => ({ ...r, enabled: !!r.enabled, rule_ids: JSON.parse(r.rule_ids || '[]'), channel_ids: JSON.parse(r.channel_ids || '[]'), client_ids: JSON.parse(r.client_ids || '[]') }))
}

function getBulkSchedule(id) {
  const row = db.prepare('SELECT * FROM bulk_schedules WHERE id = ?').get(id)
  return row ? { ...row, enabled: !!row.enabled, rule_ids: JSON.parse(row.rule_ids || '[]'), channel_ids: JSON.parse(row.channel_ids || '[]'), client_ids: JSON.parse(row.client_ids || '[]') } : null
}

function createBulkSchedule(data) {
  const id = data.id || 'bs_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO bulk_schedules (id, user_id, name, rule_ids, channel_ids, client_ids, schedule_type, cron_expr, batch_window, min_severity, max_batch_size, enabled, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.name || '',
    JSON.stringify(data.rule_ids || []), JSON.stringify(data.channel_ids || []),
    JSON.stringify(data.client_ids || []), data.schedule_type || 'cron',
    data.cron_expr || '0 */6 * * *', data.batch_window || 3600,
    data.min_severity || 'medium', data.max_batch_size || 100,
    data.enabled !== false ? 1 : 0, now, now
  )
  return getBulkSchedule(id)
}

function updateBulkSchedule(id, data) {
  const existing = getBulkSchedule(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE bulk_schedules SET name=?, rule_ids=?, channel_ids=?, client_ids=?, schedule_type=?, cron_expr=?, batch_window=?, min_severity=?, max_batch_size=?, enabled=?, last_run_at=?, updated_at=? WHERE id=?`).run(
    merged.name, JSON.stringify(merged.rule_ids), JSON.stringify(merged.channel_ids),
    JSON.stringify(merged.client_ids), merged.schedule_type,
    merged.cron_expr, merged.batch_window, merged.min_severity,
    merged.max_batch_size, merged.enabled ? 1 : 0,
    merged.last_run_at || null, merged.updated_at, id
  )
  return getBulkSchedule(id)
}

function deleteBulkSchedule(id) {
  db.prepare('DELETE FROM bulk_schedules WHERE id = ?').run(id)
  return true
}

// ─── MANAGER DASHBOARD STATS ───

function getManagerStats(userId) {
  const alerts = db.prepare('SELECT COUNT(*) as cnt FROM alert_instances WHERE user_id = ?').get(userId)
  const openAlerts = db.prepare("SELECT COUNT(*) as cnt FROM alert_instances WHERE user_id = ? AND status = 'open'").get(userId)
  const cases = db.prepare('SELECT COUNT(*) as cnt FROM cases WHERE user_id = ?').get(userId)
  const openCases = db.prepare("SELECT COUNT(*) as cnt FROM cases WHERE user_id = ? AND status = 'open'").get(userId)
  const rules = db.prepare('SELECT COUNT(*) as cnt FROM alert_rules WHERE user_id = ?').get(userId)
  const clients = db.prepare('SELECT COUNT(*) as cnt FROM client_configs WHERE user_id = ?').get(userId)
  const emailStats = db.prepare("SELECT status, COUNT(*) as cnt FROM email_logs GROUP BY status").all()
  const topRules = db.prepare('SELECT rule_id, COUNT(*) as cnt FROM alert_instances WHERE user_id = ? AND rule_id IS NOT NULL GROUP BY rule_id ORDER BY cnt DESC LIMIT 5').all(userId)
  const alertsByDay = db.prepare("SELECT DATE(created_at) as day, COUNT(*) as cnt FROM alert_instances WHERE user_id = ? GROUP BY DATE(created_at) ORDER BY day DESC LIMIT 7").all(userId)
  return {
    totalAlerts: alerts?.cnt || 0,
    openAlerts: openAlerts?.cnt || 0,
    totalCases: cases?.cnt || 0,
    openCases: openCases?.cnt || 0,
    totalRules: rules?.cnt || 0,
    totalClients: clients?.cnt || 0,
    emailStats,
    topRules,
    alertsByDay
  }
}

// ─── PLAYBOOKS CRUD ───

function getAllPlaybooks(userId) {
  const rows = db.prepare('SELECT * FROM playbooks WHERE user_id = ? ORDER BY updated_at DESC').all(userId)
  return rows.map(r => ({ ...r, enabled: !!r.enabled, stop_on_failure: !!r.stop_on_failure, trigger: JSON.parse(r.trigger || '{}'), actions: JSON.parse(r.actions || '[]') }))
}

function getPlaybook(id) {
  const row = db.prepare('SELECT * FROM playbooks WHERE id = ?').get(id)
  return row ? { ...row, enabled: !!row.enabled, stop_on_failure: !!row.stop_on_failure, trigger: JSON.parse(row.trigger || '{}'), actions: JSON.parse(row.actions || '[]') } : null
}

function createPlaybook(data) {
  const id = data.id || 'pb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO playbooks (id, user_id, name, description, enabled, trigger, actions, stop_on_failure, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, data.user_id || 'user_admin', data.name || 'New Playbook',
    data.description || '', data.enabled !== false ? 1 : 0,
    JSON.stringify(data.trigger || {}), JSON.stringify(data.actions || []),
    data.stop_on_failure !== false ? 1 : 0, now, now
  )
  return getPlaybook(id)
}

function updatePlaybook(id, data) {
  const existing = getPlaybook(id)
  if (!existing) return null
  const merged = { ...existing, ...data, updated_at: new Date().toISOString() }
  db.prepare(`UPDATE playbooks SET name=?, description=?, enabled=?, trigger=?, actions=?, stop_on_failure=?, last_run_at=?, updated_at=? WHERE id=?`).run(
    merged.name, merged.description || '', merged.enabled ? 1 : 0,
    JSON.stringify(merged.trigger), JSON.stringify(merged.actions),
    merged.stop_on_failure ? 1 : 0, merged.last_run_at || null, merged.updated_at, id
  )
  return getPlaybook(id)
}

function deletePlaybook(id) {
  db.prepare('DELETE FROM playbooks WHERE id = ?').run(id)
  return true
}

function getPlaybookExecutionStats(userId) {
  const total = db.prepare('SELECT COUNT(*) as cnt FROM playbooks WHERE user_id = ?').get(userId)
  const active = db.prepare('SELECT COUNT(*) as cnt FROM playbooks WHERE user_id = ? AND enabled = 1').get(userId)
  return { total: total?.cnt || 0, active: active?.cnt || 0 }
}

// ─── HELPERS ───

function deserializeRule(row) {
  return {
    ...row,
    enabled: !!row.enabled,
    overwrite: !!row.overwrite,
    conditions: JSON.parse(row.conditions || '[]'),
    actions: JSON.parse(row.actions || '[]'),
    groupIds: JSON.parse(row.groupIds || '[]'),
    tags: JSON.parse(row.tags || '[]')
  }
}

function getRawDb() { return db }

module.exports = {
  initDB, closeDB, getRawDb,
  getAllRules, getRule, createRule, updateRule, deleteRule, toggleRuleEnabled,
  getVersionHistory, saveVersion, rollbackToVersion,
  getAllGroups, createGroup, updateGroup, deleteGroup,
  getAllDecoders, getDecoder, createDecoder, updateDecoder, deleteDecoder,
  getUserByUsername, getUser, getAllUsers, createUser, updateUser, deleteUser,
  getAllNotifications, getNotification, createNotification, updateNotification, deleteNotification,
  getNotificationLogs, addNotificationLog,
  getAllVisualizations, getVisualization, createVisualization, updateVisualization, deleteVisualization,
  getVizVersions, saveVizVersion, rollbackVizVersion,
  getAllDashboards, getDashboard, createDashboard, updateDashboard, deleteDashboard,
  getWidgets, addWidget, updateWidget, deleteWidget, batchUpdateLayout,
  getAllTemplates, getTemplate, applyTemplate,
  createAuditLog, getAllAuditLogs, getAuditLogStats, clearAuditLogs,
  getAllAlertRules, getAlertRule, createAlertRule, updateAlertRule, deleteAlertRule,
  getAllNotificationChannels, getNotificationChannel, createNotificationChannel, updateNotificationChannel, deleteNotificationChannel,
  getAllScheduledReports, getScheduledReport, createScheduledReport, updateScheduledReport, deleteScheduledReport,
  getReportLogs, addReportLog,
  getAllAlertInstances, getAlertInstance, createAlertInstance, updateAlertInstance, deleteAlertInstance, getAlertInstanceStats,
  getAllAlertBatches, getAlertBatch, createAlertBatch, updateAlertBatch, deleteAlertBatch,
  getAllCases, getCase, createCase, updateCase, deleteCase, addCaseNote, getCaseStats,
  getAllEmailTemplates, getEmailTemplate, createEmailTemplate, updateEmailTemplate, deleteEmailTemplate,
  getEmailLogs, addEmailLog, getEmailStats,
  getAllClientConfigs, getClientConfig, createClientConfig, updateClientConfig, deleteClientConfig,
  getAllAlertSignals, getAlertSignal, createAlertSignal, updateAlertSignal, deleteAlertSignal,
  getAllAnalysisReports, getAnalysisReport, createAnalysisReport, deleteAnalysisReport,
  getAllBulkSchedules, getBulkSchedule, createBulkSchedule, updateBulkSchedule, deleteBulkSchedule,
  getManagerStats,
  getAllPlaybooks, getPlaybook, createPlaybook, updatePlaybook, deletePlaybook, getPlaybookExecutionStats
}
