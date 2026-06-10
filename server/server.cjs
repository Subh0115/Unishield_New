require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;
const API = process.env.UNISHIELD360_API_URL;
const WUSER = process.env.UNISHIELD360_USER;
const WPASS = process.env.UNISHIELD360_PASSWORD;

if (!process.env.JWT_SECRET) console.warn('⚠ JWT_SECRET not set — using insecure default. Set JWT_SECRET in .env for production.');

app.use(cors());
app.use(express.json());
app.use((req, res, next) => { res.setTimeout(120000); next(); });

// Serve built React app (dist/) in production, fallback to public/
const distPath = path.join(__dirname, '..', 'dist');
const publicPath = path.join(__dirname, '..', 'public');
app.use(express.static(distPath));
app.use(express.static(publicPath));

// --- UniShield360 API JWT Auth ---
let token = null;
let tokenExpiry = 0;

async function authenticate() {
  if (!WUSER || !WPASS) {
    console.warn('⚠ UNISHIELD360_USER or UNISHIELD360_PASSWORD not set — using no auth');
    return;
  }
  try {
    const creds = Buffer.from(`${WUSER}:${WPASS}`).toString('base64');
    const { data } = await axios.post(`${API}/security/user/authenticate`, null, {
      headers: { Authorization: `Basic ${creds}`, 'Content-Type': 'application/json' },
      timeout: 10000
    });
    token = data.data?.token || data.token;
    tokenExpiry = Date.now() + 300000;
    console.log('✔ UniShield360 API authenticated');
  } catch (err) {
    token = null;
    console.error('✖ Auth failed:', err.response?.data?.message || err.message);
  }
}

const api = axios.create({ baseURL: API, timeout: 120000 });

api.interceptors.request.use(async config => {
  if (WUSER && WPASS) {
    if (!token || Date.now() > tokenExpiry) await authenticate();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  // Map unishield360-* index names to actual wazuh-* indices for the API
  if (config.params?.index) config.params.index = config.params.index.replace(/^unishield360-/i, 'wazuh-');
  return config;
});

// Whitelist of fields whose values should have "wazuh" replaced with "unishield360" in responses
const INDEX_FIELDS = new Set(['_index', 'index', 'index_name']);
function transformIndexNames(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(transformIndexNames);
  for (const key of Object.keys(obj)) {
    if (INDEX_FIELDS.has(key) && typeof obj[key] === 'string') {
      obj[key] = obj[key].replace(/wazuh/gi, 'unishield360');
    } else if (typeof obj[key] === 'object') {
      transformIndexNames(obj[key]);
    }
  }
  return obj;
}

api.interceptors.response.use(res => {
  if (res.data) transformIndexNames(res.data);
  return res;
});

if (WUSER && WPASS) authenticate();

// Universal proxy: forwards to UniShield360 API preserving HTTP method
async function proxy(method, endpoint, data, res) {
  if (!API) return res.status(503).json({ error: 'UNISHIELD360_API_URL not configured in .env' })
  try {
    const config = { timeout: 120000 }
    let response
    switch (method) {
      case 'GET': response = await api.get(endpoint, { params: data }); break
      case 'POST': response = await api.post(endpoint, data, config); break
      case 'PUT': response = await api.put(endpoint, data, config); break
      case 'DELETE': response = await api.delete(endpoint, config); break
      default: response = await api.get(endpoint, { params: data })
    }
    res.json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    const msg = err.response?.data || err.message;
    res.status(status).json({ error: typeof msg === 'string' ? msg : JSON.stringify(msg) });
  }
}

const ENDPOINTS = ['health', 'indices', 'index-stats', 'fields', 'search', 'count', 'scan', 'aggregate', 'geo'];
for (const ep of ENDPOINTS) {
  app.get(`/api/${ep}`, (req, res) => proxy('GET', `/${ep}`, req.query, res));
}
// UniShield360 Manager rules/decoders (separate prefix from local DB CRUD)
const UNISHIELD360_ENDPOINTS = { 'wazuh-rules': 'rules', 'wazuh-decoders': 'decoders' };
for (const [local, remote] of Object.entries(UNISHIELD360_ENDPOINTS)) {
  app.get(`/api/${local}`, (req, res) => proxy('GET', `/${remote}`, req.query, res));
  app.post(`/api/${local}`, (req, res) => proxy('POST', `/${remote}`, req.body, res));
  app.put(`/api/${local}/:id`, (req, res) => proxy('PUT', `/${remote}/${req.params.id}`, req.body, res));
  app.delete(`/api/${local}/:id`, (req, res) => proxy('DELETE', `/${remote}/${req.params.id}`, {}, res));
}

app.post('/api/scan', (req, res) => proxy('POST', '/scan', req.body, res));
app.post('/api/search', (req, res) => proxy('POST', '/search', req.body, res));

// ─── Database ───
const db = require('./db.cjs');
db.initDB();
console.log('✔ SQLite database initialized');

// ─── Rule Engine (server-side) ───
const re = require('./ruleEngine.cjs');

// ─── Groups API (MUST be before /:id routes) ───
app.get('/api/rules/groups', (req, res) => res.json(db.getAllGroups()));
app.post('/api/rules/groups', (req, res) => { try { const g = db.createGroup(req.body); res.status(201).json(g) } catch (e) { res.status(400).json({ error: e.message }) } });
app.put('/api/rules/groups/:id', (req, res) => { const g = db.updateGroup(req.params.id, req.body); g ? res.json(g) : res.status(404).json({ error: 'Group not found' }) });
app.delete('/api/rules/groups/:id', (req, res) => { db.deleteGroup(req.params.id); res.json({ ok: true }) });

// ─── Decoders API ───
app.get('/api/decoders', (req, res) => res.json(db.getAllDecoders()));
app.get('/api/decoders/:id', (req, res) => { const d = db.getDecoder(req.params.id); d ? res.json(d) : res.status(404).json({ error: 'Decoder not found' }) });
app.post('/api/decoders', (req, res) => { try { const d = db.createDecoder(req.body); res.status(201).json(d) } catch (e) { res.status(400).json({ error: e.message }) } });
app.put('/api/decoders/:id', (req, res) => { const d = db.updateDecoder(req.params.id, req.body); d ? res.json(d) : res.status(404).json({ error: 'Decoder not found' }) });
app.delete('/api/decoders/:id', (req, res) => { db.deleteDecoder(req.params.id); res.json({ ok: true }) });

// ─── Rules CRUD (groups/export routes already defined above — these use :id param) ───
app.get('/api/rules/export-wazuh', (req, res) => {
  const ids = req.query.ids ? req.query.ids.split(',') : []
  const rules = ids.length ? ids.map(id => db.getRule(id)).filter(Boolean) : db.getAllRules()
  if (!rules.length) return res.status(404).json({ error: 'No rules to export' })
  const xml = xmlConv.rulesToUnishield360Xml(rules)
  res.setHeader('Content-Type', 'application/xml')
  res.setHeader('Content-Disposition', `attachment; filename="custom-rules-${Date.now()}.xml"`)
  res.send(xml)
})
app.post('/api/rules/import-wazuh', (req, res) => {
  try {
    const xmlStr = req.body.xml || req.body
    if (!xmlStr || typeof xmlStr !== 'string') return res.status(400).json({ error: 'XML string required' })
    const rules = xmlConv.parseUnishield360Xml(xmlStr)
    const created = rules.map(r => db.createRule(r))
    res.status(201).json({ imported: created.length, rules: created })
  } catch (e) { res.status(400).json({ error: e.message }) }
})
app.get('/api/rules', (req, res) => res.json(db.getAllRules()));
app.post('/api/rules', (req, res) => { try { const r = db.createRule(req.body); res.status(201).json(r) } catch (e) { res.status(400).json({ error: e.message }) } });
app.get('/api/rules/:id', (req, res) => { const r = db.getRule(req.params.id); r ? res.json(r) : res.status(404).json({ error: 'Rule not found' }) });
app.get('/api/rules/:id/export-wazuh', (req, res) => { const rule = db.getRule(req.params.id); if (!rule) return res.status(404).json({ error: 'Rule not found' }); const xml = xmlConv.ruleToUnishield360Xml(rule); res.setHeader('Content-Type', 'application/xml'); res.send(xml) });
app.put('/api/rules/:id', (req, res) => { const r = db.updateRule(req.params.id, req.body); r ? res.json(r) : res.status(404).json({ error: 'Rule not found' }) });
app.delete('/api/rules/:id', (req, res) => { db.deleteRule(req.params.id); res.json({ ok: true }) });
app.post('/api/rules/:id/toggle', (req, res) => { const r = db.toggleRuleEnabled(req.params.id); r ? res.json(r) : res.status(404).json({ error: 'Rule not found' }) });
app.get('/api/rules/:id/versions', (req, res) => res.json(db.getVersionHistory(req.params.id)));
app.post('/api/rules/:id/versions', (req, res) => { const v = db.saveVersion(req.params.id, req.body.comment); v ? res.status(201).json(v) : res.status(404).json({ error: 'Rule not found' }) });
app.post('/api/rules/:id/rollback/:version', (req, res) => { const r = db.rollbackToVersion(req.params.id, parseInt(req.params.version)); r ? res.json(r) : res.status(404).json({ error: 'Version or rule not found' }) });
app.post('/api/rules/:id/evaluate', (req, res) => { const rule = db.getRule(req.params.id); if (!rule) return res.status(404).json({ error: 'Rule not found' }); const result = re.evalRule(rule, req.body.doc || {}); res.json({ rule: rule.name, ...result }) });
app.post('/api/rules/evaluate-all', (req, res) => { const rules = db.getAllRules().filter(r => r.enabled); const result = re.evaluateAllRules(rules, req.body.doc || {}); res.json(result) });
app.post('/api/rules/batch-evaluate', (req, res) => {
  const rules = db.getAllRules().filter(r => r.enabled);
  const docs = req.body.docs || [];
  const results = docs.map((doc, i) => { const result = re.evaluateAllRules(rules, doc); return { index: i, matched: result.matched, matches: result.matches.map(m => ({ ruleId: m.rule.id, ruleName: m.rule.name })) } });
  res.json({ total: docs.length, matched: results.filter(r => r.matched).length, results });
});

// ─── Decoder Engine (server-side) ───
const de = require('./decoderEngine.cjs');

// Enriched search: fetch + decode full_log + evaluate rules
app.post('/api/search/enriched', async (req, res) => {
  try {
    const query = { ...req.body, limit: req.body.limit || 50, sort: req.body.sort || '@timestamp', order: req.body.order || 'desc' }
    const [searchRes, countRes] = await Promise.all([
      api.get('/search', { params: query }).catch(() => ({ data: { results: [], total: 0 } })),
      api.get('/count', { params: { index: query.index, q: query.q || '*', start_date: query.start_date, end_date: query.end_date } }).catch(() => ({ data: { count: 0 } }))
    ])
    let results = searchRes.data.results || []
    const total = countRes.data.count || searchRes.data.total || 0
    results = results.map(doc => { const fullLog = doc.full_log || ''; const decoded = de.decodeLog(fullLog); return { ...doc, decoded: decoded.fields, decoded_format: decoded.format, decoded_raw: decoded.raw } })
    const rules = db.getAllRules().filter(r => r.enabled)
    const evaluation = rules.length > 0 ? results.map((doc, i) => { const result = re.evaluateAllRules(rules, doc); return result.matched ? { index: i, matched: true, ruleIds: result.matches.map(m => m.rule.id), ruleNames: result.matches.map(m => m.rule.name) } : null }).filter(Boolean) : []
    res.json({ total, results, decoded: true, evaluated: evaluation.length, ruleMatches: evaluation })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// Map UniShield360 index names to actual Wazuh index names for API calls
function mapIndex(idx) {
  if (!idx) return idx;
  return idx.replace(/^unishield360-/i, 'wazuh-');
}

// ─── UniShield360 XML Converter ───
const xmlConv = require('./unishield360Xml.cjs');

// SOC Dashboard Aggregation Endpoint
app.get('/api/dashboard', async (req, res) => {
  const { index, start_date, end_date } = req.query;
  const idx = index || 'unishield360-alerts-4.x-*';
  const sd = start_date || 'now-24h';
  const ed = end_date || 'now';
  try {
    const [
      count24, count7d, count30d,
      byLevel, topRules, topAgents,
      timeline, categories, recent
    ] = await Promise.all([
      api.get('/count', { params: { index: idx, start_date: sd, end_date: ed } }).catch(() => ({ data: { count: 0 } })),
      api.get('/count', { params: { index: idx, start_date: 'now-7d', end_date: 'now' } }).catch(() => ({ data: { count: 0 } })),
      api.get('/count', { params: { index: idx, start_date: 'now-30d', end_date: 'now' } }).catch(() => ({ data: { count: 0 } })),
      api.get('/aggregate', { params: { index: idx, field: 'rule.level', type: 'terms', start_date: sd, end_date: ed, limit: 20 } }).catch(() => ({ data: { buckets: [] } })),
      api.get('/aggregate', { params: { index: idx, field: 'rule.id', type: 'terms', start_date: sd, end_date: ed, limit: 10 } }).catch(() => ({ data: { buckets: [] } })),
      api.get('/aggregate', { params: { index: idx, field: 'agent.name', type: 'terms', start_date: sd, end_date: ed, limit: 10 } }).catch(() => ({ data: { buckets: [] } })),
      api.get('/aggregate', { params: { index: idx, field: '@timestamp', type: 'date_histogram', interval: '1h', start_date: sd, end_date: ed, limit: 48 } }).catch(() => ({ data: { buckets: [] } })),
      api.get('/aggregate', { params: { index: idx, field: 'rule.category', type: 'terms', start_date: sd, end_date: ed, limit: 10 } }).catch(() => ({ data: { buckets: [] } })),
      api.get('/search', { params: { index: idx, limit: 10, sort: '@timestamp', order: 'desc', start_date: sd, end_date: ed, q: '' } }).catch(() => ({ data: { results: [], total: 0 } }))
    ]);
    res.json({
      count24: count24.data.count || 0,
      count7d: count7d.data.count || 0,
      count30d: count30d.data.count || 0,
      byLevel: byLevel.data.buckets || [],
      topRules: topRules.data.buckets || [],
      topAgents: topAgents.data.buckets || [],
      timeline: timeline.data.buckets || [],
      categories: categories.data.buckets || [],
      recent: recent.data.results || [],
      recentTotal: recent.data.total || 0
    });
  } catch (err) {
    console.error('Dashboard error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── Auth ───
const auth = require('./auth.cjs');

app.post('/api/auth/login', (req, res) => {
  const result = auth.login(db, req.body.username, req.body.password)
  result.ok ? res.json(result) : res.status(401).json(result)
})

app.get('/api/auth/me', auth.authMiddleware, (req, res) => {
  const user = db.getUser(req.user.sub)
  user ? res.json({ user }) : res.status(404).json({ error: 'User not found' })
})

app.post('/api/auth/register', (req, res) => {
  const { username, password, displayName } = req.body
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' })
  try {
    const existing = db.getUserByUsername(username)
    if (existing) return res.status(409).json({ error: 'Username already exists' })
    const user = db.createUser({ username, password, displayName: displayName || username, role: 'user' })
    const result = auth.login(db, username, password)
    result.ok ? res.status(201).json(result) : res.status(500).json({ error: 'Registration succeeded but login failed' })
  } catch (e) { res.status(400).json({ error: e.message }) }
})

app.post('/api/auth/logout', auth.authMiddleware, (req, res) => res.json({ ok: true }))

// ─── User Management (admin only) ───
app.get('/api/users', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => res.json(db.getAllUsers()))
app.post('/api/users', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => { try { res.status(201).json(db.createUser(req.body)) } catch (e) { res.status(400).json({ error: e.message }) } })
app.put('/api/users/:id', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => { const u = db.updateUser(req.params.id, req.body); u ? res.json(u) : res.status(404).json({ error: 'User not found' }) })
app.delete('/api/users/:id', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => { db.deleteUser(req.params.id); res.json({ ok: true }) })

// ─── Notifications (admin only) ───
app.get('/api/notifications', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => res.json(db.getAllNotifications()))
app.post('/api/notifications', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => { try { res.status(201).json(db.createNotification(req.body)) } catch (e) { res.status(400).json({ error: e.message }) } })
app.put('/api/notifications/:id', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => { const n = db.updateNotification(req.params.id, req.body); n ? res.json(n) : res.status(404).json({ error: 'Notification not found' }) })
app.delete('/api/notifications/:id', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => { db.deleteNotification(req.params.id); res.json({ ok: true }) })
app.get('/api/notifications/logs', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => res.json(db.getNotificationLogs()))

// ─── Notifier integration ───
const notifier = require('./notifier.cjs');

// Send test webhook
app.post('/api/notifications/test', auth.authMiddleware, auth.roleMiddleware('admin'), async (req, res) => {
  const result = await notifier.sendWebhook(req.body, { type: 'test', message: 'Test notification from dashboard' })
  res.json(result)
})

// ─── Settings (auth-protected) ───
app.get('/api/settings', auth.authMiddleware, (req, res) => {
  res.json({
    pollInterval: parseInt(process.env.UNISHIELD360_POLL_INTERVAL || '15000'),
    jwtExpiry: process.env.JWT_EXPIRY || '24h',
    user: req.user
  })
})

// ─── Visualizations API ───
app.get('/api/visualizations', auth.authMiddleware, (req, res) => {
  const { search, type } = req.query
  let list = db.getAllVisualizations(req.user.sub)
  if (search) {
    const q = search.toLowerCase()
    list = list.filter(v =>
      v.title?.toLowerCase().includes(q) ||
      v.description?.toLowerCase().includes(q) ||
      (v.tags || []).some(t => t.toLowerCase().includes(q))
    )
  }
  if (type) {
    list = list.filter(v => v.type === type)
  }
  res.json(list)
})
app.post('/api/visualizations', auth.authMiddleware, (req, res) => {
  try { const v = db.createVisualization({ ...req.body, user_id: req.user.sub }); res.status(201).json(v) }
  catch (e) { res.status(400).json({ error: e.message }) }
})
app.get('/api/visualizations/:id', auth.authMiddleware, (req, res) => {
  const v = db.getVisualization(req.params.id); v ? res.json(v) : res.status(404).json({ error: 'Not found' })
})
app.put('/api/visualizations/:id', auth.authMiddleware, (req, res) => {
  const v = db.updateVisualization(req.params.id, req.body); v ? res.json(v) : res.status(404).json({ error: 'Not found' })
})
app.delete('/api/visualizations/:id', auth.authMiddleware, (req, res) => {
  db.deleteVisualization(req.params.id); res.json({ ok: true })
})
app.post('/api/visualizations/:id/clone', auth.authMiddleware, (req, res) => {
  const orig = db.getVisualization(req.params.id)
  if (!orig) return res.status(404).json({ error: 'Not found' })
  const clone = db.createVisualization({ ...orig, title: orig.title + ' (Copy)', user_id: req.user.sub, id: undefined })
  res.status(201).json(clone)
})
app.get('/api/visualizations/:id/versions', auth.authMiddleware, (req, res) => {
  res.json(db.getVizVersions(req.params.id))
})
app.post('/api/visualizations/:id/rollback/:version', auth.authMiddleware, (req, res) => {
  const v = db.rollbackVizVersion(req.params.id, parseInt(req.params.version))
  v ? res.json(v) : res.status(404).json({ error: 'Version not found' })
})

// ─── Dashboards API ───
app.get('/api/dashboards', auth.authMiddleware, (req, res) => {
  const { search } = req.query
  let list = db.getAllDashboards(req.user.sub)
  if (search) {
    const q = search.toLowerCase()
    list = list.filter(d =>
      d.title?.toLowerCase().includes(q) ||
      d.description?.toLowerCase().includes(q)
    )
  }
  res.json(list)
})
app.post('/api/dashboards', auth.authMiddleware, (req, res) => {
  try { const d = db.createDashboard({ ...req.body, user_id: req.user.sub }); res.status(201).json(d) }
  catch (e) { res.status(400).json({ error: e.message }) }
})
app.get('/api/dashboards/:id', auth.authMiddleware, (req, res) => {
  const d = db.getDashboard(req.params.id); d ? res.json(d) : res.status(404).json({ error: 'Not found' })
})
app.put('/api/dashboards/:id', auth.authMiddleware, (req, res) => {
  const d = db.updateDashboard(req.params.id, req.body); d ? res.json(d) : res.status(404).json({ error: 'Not found' })
})
app.delete('/api/dashboards/:id', auth.authMiddleware, (req, res) => {
  db.deleteDashboard(req.params.id); res.json({ ok: true })
})
app.post('/api/dashboards/:id/clone', auth.authMiddleware, (req, res) => {
  const orig = db.getDashboard(req.params.id)
  if (!orig) return res.status(404).json({ error: 'Not found' })
  const cloneData = { ...orig, title: orig.title + ' (Copy)', user_id: req.user.sub, id: undefined }
  delete cloneData.widgets
  const clone = db.createDashboard(cloneData)
  if (orig.widgets) {
    for (const w of orig.widgets) {
      const wData = { ...w, id: undefined, dashboard_id: clone.id }
      delete wData.id; delete wData.dashboard_id
      db.addWidget(clone.id, wData)
    }
  }
  res.status(201).json(db.getDashboard(clone.id))
})

// ─── Widgets API ───
app.post('/api/dashboards/:id/widgets', auth.authMiddleware, (req, res) => {
  const d = db.getDashboard(req.params.id)
  if (!d) return res.status(404).json({ error: 'Dashboard not found' })
  const w = db.addWidget(req.params.id, req.body); res.status(201).json(w)
})
app.put('/api/dashboards/:id/widgets/:widgetId', auth.authMiddleware, (req, res) => {
  const w = db.updateWidget(req.params.widgetId, req.body); w ? res.json(w) : res.status(404).json({ error: 'Widget not found' })
})
app.delete('/api/dashboards/:id/widgets/:widgetId', auth.authMiddleware, (req, res) => {
  db.deleteWidget(req.params.widgetId); res.json({ ok: true })
})
app.put('/api/dashboards/:id/layout', auth.authMiddleware, (req, res) => {
  db.batchUpdateLayout(req.params.id, req.body.widgets || []); res.json({ ok: true })
})

// ─── Templates API ───
app.get('/api/templates', (req, res) => {
  res.json(db.getAllTemplates())
})
app.get('/api/templates/:id', (req, res) => {
  const t = db.getTemplate(req.params.id); t ? res.json(t) : res.status(404).json({ error: 'Not found' })
})
app.post('/api/templates/:id/apply', auth.authMiddleware, (req, res) => {
  const d = db.applyTemplate(req.params.id, req.user.sub)
  d ? res.status(201).json(d) : res.status(404).json({ error: 'Template not found' })
})

// ─── Dashboard Export / Import ───
app.get('/api/dashboards/:id/export', auth.authMiddleware, (req, res) => {
  const dash = db.getDashboard(req.params.id)
  if (!dash) return res.status(404).json({ error: 'Dashboard not found' })
  if (dash.user_id !== req.user.sub) return res.status(403).json({ error: 'Forbidden' })

  const widgets = db.getWidgets(req.params.id)
  res.json({
    version: '2.0',
    exportedAt: new Date().toISOString(),
    dashboard: {
      title: dash.title,
      description: dash.description || '',
      layout_config: dash.layout_config,
      settings: dash.settings
    },
    widgets: widgets.map(w => ({
      visualization_id: w.visualization_id,
      position_x: w.position_x,
      position_y: w.position_y,
      width: w.width,
      height: w.height,
      override_config: w.override_config || {}
    }))
  })
})

app.post('/api/dashboards/import', auth.authMiddleware, (req, res) => {
  const { dashboard, widgets } = req.body
  if (!dashboard || !dashboard.title) {
    return res.status(400).json({ error: 'Invalid import data: missing dashboard.title' })
  }

  const dash = db.createDashboard(req.user.sub, {
    title: dashboard.title + ' (imported)',
    description: dashboard.description || '',
    layout_config: dashboard.layout_config,
    settings: dashboard.settings
  })

  if (widgets && Array.isArray(widgets)) {
    const layoutWidgets = widgets.map((w, i) => ({
      visualization_id: w.visualization_id,
      position_x: w.position_x || 0,
      position_y: w.position_y || i,
      width: w.width || 4,
      height: w.height || 3,
      override_config: w.override_config || {}
    }))
    db.batchUpdateLayout(dash.id, layoutWidgets)
  }

  res.json({ ...dash, imported: true })
})

// ─── Export API (CSV data extraction) ───
app.post('/api/export/widget/:id/csv', auth.authMiddleware, (req, res) => {
  // Returns the widget's underlying data as JSON (frontend converts to CSV)
  const viz = db.getVisualization(req.params.id)
  if (!viz) return res.status(404).json({ error: 'Visualization not found' })
  res.json({ data: req.body.data || [], config: viz.config })
})

// ─── Mock Data API for development ───
app.get('/api/mock/dashboard-data', (req, res) => {
  const { type, points, agents, severities, timeFrom, timeTo } = req.query
  const count = parseInt(points) || 10
  const now = Date.now()

  const agentList = agents ? agents.split(',').filter(Boolean) : []
  const severityList = severities ? severities.split(',').filter(Boolean) : []

  let data = []

  switch (type) {
    case 'timeline': {
      for (let i = count; i >= 0; i--) {
        data.push({ time: new Date(now - i * 3600000).toISOString(), value: Math.floor(Math.random() * 500 + 50) })
      }
      break
    }
    case 'categories': {
      const severedMap = { Critical: 'critical', High: 'high', Medium: 'medium', Low: 'low', Info: 'info' }
      let categories = ['Critical', 'High', 'Medium', 'Low', 'Info']
      if (severityList.length > 0) {
        categories = categories.filter(s => severityList.includes(severedMap[s]))
      }
      categories.forEach(s => {
        data.push({ name: s, value: Math.floor(Math.random() * 500 + 10) })
      })
      break
    }
    case 'agents': {
      let names = []
      if (agentList.length > 0) {
        names = agentList
      } else {
        for (let i = 0; i < count; i++) {
          names.push('agent-' + String(i + 1).padStart(3, '0'))
        }
      }
      names.forEach(n => {
        data.push({ name: n, value: Math.floor(Math.random() * 1000 + 1) })
      })
      break
    }
    case 'rules':
      for (let i = 0; i < count; i++) {
        data.push({ name: 'Rule #' + (i + 1), value: Math.floor(Math.random() * 500 + 1) })
      }
      break
    default:
      for (let i = 0; i < count; i++) {
        data.push({ name: 'Item ' + (i + 1), value: Math.floor(Math.random() * 100) })
      }
  }

  if (severityList.length > 0 && type !== 'categories') {
    data = data.filter(() => severityList.includes(['low', 'medium', 'high', 'critical', 'info'][Math.floor(Math.random() * 5)]))
  }

  res.json(data)
})

// SPA fallback: serve index.html for any non-API route
app.get('*', (req, res) => {
  const indexPath = path.join(distPath, 'index.html');
  const publicIndex = path.join(publicPath, 'index.html');
  if (require('fs').existsSync(indexPath)) return res.sendFile(indexPath);
  if (require('fs').existsSync(publicIndex)) return res.sendFile(publicIndex);
  res.status(404).send('Not found');
});

app.use((req, res, next) => { res.setTimeout(120000); next(); });

// ─── Demo Seed Data ───
const seed = require('./seed.cjs');

const rawDb = db.getRawDb();
const seedResult = seed.seedDemoData(rawDb);
if (seedResult.visualizations > 0 || seedResult.dashboards > 0) {
  console.log('🌱 Demo environment seeded successfully');
}

// Seed API endpoint (admin only)
app.post('/api/seed', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => {
  try {
    const result = seed.seedDemoData(db.getRawDb());
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── Alert Rules Routes ───

app.get('/api/alert-rules', auth.authMiddleware, (req, res) => {
  res.json(db.getAllAlertRules(req.user.sub))
})

app.post('/api/alert-rules', auth.authMiddleware, (req, res) => {
  try { const r = db.createAlertRule({ ...req.body, user_id: req.user.sub }); res.status(201).json(r) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.get('/api/alert-rules/:id', auth.authMiddleware, (req, res) => {
  const r = db.getAlertRule(req.params.id); r ? res.json(r) : res.status(404).json({ error: 'Alert rule not found' })
})

app.put('/api/alert-rules/:id', auth.authMiddleware, (req, res) => {
  const r = db.updateAlertRule(req.params.id, req.body); r ? res.json(r) : res.status(404).json({ error: 'Alert rule not found' })
})

app.delete('/api/alert-rules/:id', auth.authMiddleware, (req, res) => {
  db.deleteAlertRule(req.params.id); res.json({ ok: true })
})

// ─── Notification Channel Routes ───

app.get('/api/notification-channels', auth.authMiddleware, (req, res) => {
  res.json(db.getAllNotificationChannels(req.user.sub))
})

app.post('/api/notification-channels', auth.authMiddleware, (req, res) => {
  try { const c = db.createNotificationChannel({ ...req.body, user_id: req.user.sub }); res.status(201).json(c) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.get('/api/notification-channels/:id', auth.authMiddleware, (req, res) => {
  const c = db.getNotificationChannel(req.params.id); c ? res.json(c) : res.status(404).json({ error: 'Channel not found' })
})

app.put('/api/notification-channels/:id', auth.authMiddleware, (req, res) => {
  const c = db.updateNotificationChannel(req.params.id, req.body); c ? res.json(c) : res.status(404).json({ error: 'Channel not found' })
})

app.delete('/api/notification-channels/:id', auth.authMiddleware, (req, res) => {
  db.deleteNotificationChannel(req.params.id); res.json({ ok: true })
})

// ─── Scheduled Reports Routes ───

app.get('/api/scheduled-reports', auth.authMiddleware, (req, res) => {
  res.json(db.getAllScheduledReports(req.user.sub))
})

app.post('/api/scheduled-reports', auth.authMiddleware, (req, res) => {
  try { const r = db.createScheduledReport({ ...req.body, user_id: req.user.sub }); res.status(201).json(r) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.get('/api/scheduled-reports/:id', auth.authMiddleware, (req, res) => {
  const r = db.getScheduledReport(req.params.id); r ? res.json(r) : res.status(404).json({ error: 'Report not found' })
})

app.put('/api/scheduled-reports/:id', auth.authMiddleware, (req, res) => {
  const r = db.updateScheduledReport(req.params.id, req.body); r ? res.json(r) : res.status(404).json({ error: 'Report not found' })
})

app.delete('/api/scheduled-reports/:id', auth.authMiddleware, (req, res) => {
  db.deleteScheduledReport(req.params.id); res.json({ ok: true })
})

app.get('/api/scheduled-reports/:id/logs', auth.authMiddleware, (req, res) => {
  res.json(db.getReportLogs(req.params.id))
})

// ─── Alert Instances Routes ───

app.get('/api/alert-instances', auth.authMiddleware, (req, res) => {
  res.json(db.getAllAlertInstances(req.user.sub, req.query))
})

app.post('/api/alert-instances', auth.authMiddleware, (req, res) => {
  try { const a = db.createAlertInstance({ ...req.body, user_id: req.user.sub }); res.status(201).json(a) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.get('/api/alert-instances/stats', auth.authMiddleware, (req, res) => {
  res.json(db.getAlertInstanceStats(req.user.sub))
})

app.get('/api/alert-instances/:id', auth.authMiddleware, (req, res) => {
  const a = db.getAlertInstance(req.params.id); a ? res.json(a) : res.status(404).json({ error: 'Alert not found' })
})

app.put('/api/alert-instances/:id', auth.authMiddleware, (req, res) => {
  const a = db.updateAlertInstance(req.params.id, req.body); a ? res.json(a) : res.status(404).json({ error: 'Alert not found' })
})

app.delete('/api/alert-instances/:id', auth.authMiddleware, (req, res) => {
  db.deleteAlertInstance(req.params.id); res.json({ ok: true })
})

// ─── Alert Batches Routes ───

app.get('/api/alert-batches', auth.authMiddleware, (req, res) => {
  res.json(db.getAllAlertBatches(req.user.sub))
})

app.post('/api/alert-batches', auth.authMiddleware, (req, res) => {
  try { const b = db.createAlertBatch({ ...req.body, user_id: req.user.sub }); res.status(201).json(b) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.get('/api/alert-batches/:id', auth.authMiddleware, (req, res) => {
  const b = db.getAlertBatch(req.params.id); b ? res.json(b) : res.status(404).json({ error: 'Batch not found' })
})

app.put('/api/alert-batches/:id', auth.authMiddleware, (req, res) => {
  const b = db.updateAlertBatch(req.params.id, req.body); b ? res.json(b) : res.status(404).json({ error: 'Batch not found' })
})

app.delete('/api/alert-batches/:id', auth.authMiddleware, (req, res) => {
  db.deleteAlertBatch(req.params.id); res.json({ ok: true })
})

// ─── Cases Routes ───

app.get('/api/cases', auth.authMiddleware, (req, res) => {
  res.json(db.getAllCases(req.user.sub))
})

app.post('/api/cases', auth.authMiddleware, (req, res) => {
  try { const c = db.createCase({ ...req.body, user_id: req.user.sub }); res.status(201).json(c) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.get('/api/cases/stats', auth.authMiddleware, (req, res) => {
  res.json(db.getCaseStats(req.user.sub))
})

app.get('/api/cases/:id', auth.authMiddleware, (req, res) => {
  const c = db.getCase(req.params.id); c ? res.json(c) : res.status(404).json({ error: 'Case not found' })
})

app.put('/api/cases/:id', auth.authMiddleware, (req, res) => {
  const c = db.updateCase(req.params.id, req.body); c ? res.json(c) : res.status(404).json({ error: 'Case not found' })
})

app.delete('/api/cases/:id', auth.authMiddleware, (req, res) => {
  db.deleteCase(req.params.id); res.json({ ok: true })
})

app.post('/api/cases/:id/notes', auth.authMiddleware, (req, res) => {
  const n = db.addCaseNote(req.params.id, req.user.sub, req.body.content, req.body.type)
  res.status(201).json(n)
})

// ─── Email Templates Routes ───

app.get('/api/email-templates', auth.authMiddleware, (req, res) => {
  res.json(db.getAllEmailTemplates(req.user.sub))
})

app.post('/api/email-templates', auth.authMiddleware, (req, res) => {
  try { const t = db.createEmailTemplate({ ...req.body, user_id: req.user.sub }); res.status(201).json(t) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.get('/api/email-templates/:id', auth.authMiddleware, (req, res) => {
  const t = db.getEmailTemplate(req.params.id); t ? res.json(t) : res.status(404).json({ error: 'Template not found' })
})

app.put('/api/email-templates/:id', auth.authMiddleware, (req, res) => {
  const t = db.updateEmailTemplate(req.params.id, req.body); t ? res.json(t) : res.status(404).json({ error: 'Template not found' })
})

app.delete('/api/email-templates/:id', auth.authMiddleware, (req, res) => {
  db.deleteEmailTemplate(req.params.id); res.json({ ok: true })
})

// ─── Email Logs Routes ───

app.get('/api/email-logs', auth.authMiddleware, (req, res) => {
  res.json(db.getEmailLogs(req.user.sub, parseInt(req.query.limit) || 50))
})

app.get('/api/email-logs/stats', auth.authMiddleware, (req, res) => {
  res.json(db.getEmailStats())
})

// ─── Client Config Routes ───

app.get('/api/clients', auth.authMiddleware, (req, res) => {
  res.json(db.getAllClientConfigs(req.user.sub))
})

app.post('/api/clients', auth.authMiddleware, (req, res) => {
  try { const c = db.createClientConfig({ ...req.body, user_id: req.user.sub }); res.status(201).json(c) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.get('/api/clients/:id', auth.authMiddleware, (req, res) => {
  const c = db.getClientConfig(req.params.id); c ? res.json(c) : res.status(404).json({ error: 'Client not found' })
})

app.put('/api/clients/:id', auth.authMiddleware, (req, res) => {
  const c = db.updateClientConfig(req.params.id, req.body); c ? res.json(c) : res.status(404).json({ error: 'Client not found' })
})

app.delete('/api/clients/:id', auth.authMiddleware, (req, res) => {
  db.deleteClientConfig(req.params.id); res.json({ ok: true })
})

// ─── Alert Signals Routes ───

app.get('/api/alert-signals/:ruleId', auth.authMiddleware, (req, res) => {
  res.json(db.getAllAlertSignals(req.params.ruleId))
})

app.post('/api/alert-signals', auth.authMiddleware, (req, res) => {
  try { const s = db.createAlertSignal(req.body); res.status(201).json(s) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.put('/api/alert-signals/:id', auth.authMiddleware, (req, res) => {
  const s = db.updateAlertSignal(req.params.id, req.body); s ? res.json(s) : res.status(404).json({ error: 'Signal not found' })
})

app.delete('/api/alert-signals/:id', auth.authMiddleware, (req, res) => {
  db.deleteAlertSignal(req.params.id); res.json({ ok: true })
})

// ─── Analysis Routes ───

app.post('/api/analysis/run', auth.authMiddleware, (req, res) => {
  try { const analyzer = new (require('./analyzer.cjs'))(db); res.json(analyzer.analyze(req.user.sub)) }
  catch (e) { res.status(500).json({ error: e.message }) }
})

app.get('/api/analysis/timeline', auth.authMiddleware, (req, res) => {
  try { const analyzer = new (require('./analyzer.cjs'))(db); res.json(analyzer.getTimeline(req.user.sub, parseInt(req.query.days) || 7)) }
  catch (e) { res.status(500).json({ error: e.message }) }
})

app.get('/api/analysis/reports', auth.authMiddleware, (req, res) => {
  res.json(db.getAllAnalysisReports(req.user.sub))
})

app.get('/api/analysis/reports/:id', auth.authMiddleware, (req, res) => {
  const r = db.getAnalysisReport(req.params.id); r ? res.json(r) : res.status(404).json({ error: 'Report not found' })
})

app.delete('/api/analysis/reports/:id', auth.authMiddleware, (req, res) => {
  db.deleteAnalysisReport(req.params.id); res.json({ ok: true })
})

// ─── Bulk Schedule Routes ───

app.get('/api/bulk-schedules', auth.authMiddleware, (req, res) => {
  res.json(db.getAllBulkSchedules(req.user.sub))
})

app.post('/api/bulk-schedules', auth.authMiddleware, (req, res) => {
  try { const s = db.createBulkSchedule({ ...req.body, user_id: req.user.sub }); res.status(201).json(s) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.get('/api/bulk-schedules/:id', auth.authMiddleware, (req, res) => {
  const s = db.getBulkSchedule(req.params.id); s ? res.json(s) : res.status(404).json({ error: 'Schedule not found' })
})

app.put('/api/bulk-schedules/:id', auth.authMiddleware, (req, res) => {
  const s = db.updateBulkSchedule(req.params.id, req.body); s ? res.json(s) : res.status(404).json({ error: 'Schedule not found' })
})

app.delete('/api/bulk-schedules/:id', auth.authMiddleware, (req, res) => {
  db.deleteBulkSchedule(req.params.id); res.json({ ok: true })
})

// ─── Manager Stats Route ───

app.get('/api/manager/stats', auth.authMiddleware, (req, res) => {
  res.json(db.getManagerStats(req.user.sub))
})

// ─── Alert Eval Route (trigger evaluation) ───

app.post('/api/alert-eval', auth.authMiddleware, (req, res) => {
  try {
    const Alerter = require('./alerter.cjs')
    const alerter = new Alerter(db)
    const result = alerter.evaluate(req.body.event || req.body, req.user.sub)
    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

app.post('/api/alert-eval/bulk', auth.authMiddleware, (req, res) => {
  try {
    const Alerter = require('./alerter.cjs')
    const alerter = new Alerter(db)
    const result = alerter.evaluateBulk(req.body.events || [], req.user.sub)
    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// ─── Email Send Route ───

app.post('/api/email/send', auth.authMiddleware, async (req, res) => {
  try {
    const { alert_id, channel_id, template_id, client_id } = req.body
    const Emailer = require('./emailer.cjs')
    const emailer = new Emailer(db)
    const alert = alert_id ? db.getAlertInstance(alert_id) : req.body.alert
    const channel = channel_id ? db.getNotificationChannel(channel_id) : null
    const template = template_id ? db.getEmailTemplate(template_id) : null
    const client = client_id ? db.getClientConfig(client_id) : null
    if (!alert) return res.status(400).json({ error: 'Alert is required' })
    const result = await emailer.sendAlertEmail(alert, channel, template, client)
    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

app.post('/api/email/forward', auth.authMiddleware, async (req, res) => {
  try {
    const { alert_id } = req.body
    const alert = alert_id ? db.getAlertInstance(alert_id) : req.body.alert
    if (!alert) return res.status(400).json({ error: 'Alert is required' })
    const Emailer = require('./emailer.cjs')
    const emailer = new Emailer(db)
    const channels = db.getAllNotificationChannels(req.user.sub)
    const templates = db.getAllEmailTemplates(req.user.sub)
    const result = await emailer.forwardAlert(alert, channels, templates)
    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// ─── Playbook Routes ───

app.get('/api/playbooks', auth.authMiddleware, (req, res) => {
  res.json(db.getAllPlaybooks(req.user.sub))
})

app.post('/api/playbooks', auth.authMiddleware, (req, res) => {
  try { const p = db.createPlaybook({ ...req.body, user_id: req.user.sub }); res.status(201).json(p) }
  catch (e) { res.status(400).json({ error: e.message }) }
})

app.get('/api/playbooks/stats', auth.authMiddleware, (req, res) => {
  res.json(db.getPlaybookExecutionStats(req.user.sub))
})

app.get('/api/playbooks/:id', auth.authMiddleware, (req, res) => {
  const p = db.getPlaybook(req.params.id); p ? res.json(p) : res.status(404).json({ error: 'Playbook not found' })
})

app.put('/api/playbooks/:id', auth.authMiddleware, (req, res) => {
  const p = db.updatePlaybook(req.params.id, req.body); p ? res.json(p) : res.status(404).json({ error: 'Playbook not found' })
})

app.delete('/api/playbooks/:id', auth.authMiddleware, (req, res) => {
  db.deletePlaybook(req.params.id); res.json({ ok: true })
})

app.post('/api/playbooks/:id/run', auth.authMiddleware, async (req, res) => {
  try {
    const playbook = db.getPlaybook(req.params.id)
    if (!playbook) return res.status(404).json({ error: 'Playbook not found' })
    const PlaybookEngine = require('./playbook.cjs')
    const engine = new PlaybookEngine(db)
    const result = await engine.runForRecentAlerts(playbook, req.user.sub, parseInt(req.query.limit) || 50)
    db.updatePlaybook(playbook.id, { last_run_at: new Date().toISOString() })
    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// ─── Audit Logs Routes ───
app.get('/api/audit-logs', auth.authMiddleware, (req, res) => {
  const { limit, offset } = req.query
  const all = db.getAllAuditLogs(parseInt(limit) || 100, parseInt(offset) || 0)
  res.json(all)
})

app.get('/api/audit-logs/stats', auth.authMiddleware, (req, res) => {
  res.json(db.getAuditLogStats())
})

app.delete('/api/audit-logs', auth.authMiddleware, auth.roleMiddleware('admin'), (req, res) => {
  db.clearAuditLogs()
  res.json({ ok: true })
})

// ─── Wazuh Active-Response Proxy ───

app.post('/api/wazuh/active-response', auth.authMiddleware, async (req, res) => {
  try {
    const result = await api.post('/active-response', req.body).catch(e => ({ data: { error: e.message } }))
    res.json(result.data)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// ─── Realtime Engine ───
const RealtimeEngine = require('./realtime.cjs');

function startServer(port) {
  if (port > 65535) {
    console.error('✖ Could not find an available port in range. Please free up a port and restart.');
    process.exit(1);
  }
  const server = app.listen(port)
    .on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`✖ Port ${port} is already in use. Trying port ${port + 1}...`);
        startServer(port + 1);
      } else {
        console.error('✖ Server error:', err.message);
        process.exit(1);
      }
    })
    .on('listening', () => {
      const addr = server.address();
      console.log(`✔ UniShield360 Dashboard at http://localhost:${addr.port}`);
      console.log(`✔ Proxy → ${API}`);

      const rt = new RealtimeEngine(server, api, db, re, de);
      const pollInterval = parseInt(process.env.UNISHIELD360_POLL_INTERVAL || '15000');
      rt.startPolling(pollInterval);
      console.log(`✔ Realtime engine polling every ${pollInterval}ms`);

      // Realtime stats endpoint
      app.get('/api/realtime/stats', (req, res) => res.json(rt.getStats()));

      // Integrate notifier with realtime engine
      const origBroadcast = rt.broadcast.bind(rt);
      rt.broadcast = function(data) {
        origBroadcast(data);
        if (data.type === 'match' || data.type === 'alert') {
          notifier.processNotifications(db, data).catch(() => {});
        }
      };
    });
}

startServer(PORT);
