import { api, apiPost, apiPut, apiDelete } from '../api'

const STORAGE_KEY = 'soc_rules'
const GROUPS_KEY = 'soc_rule_groups'
const VERSIONS_KEY = 'soc_rule_versions'
const MAX_VERSIONS = 10

function lsLoad(key) {
  try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : null }
  catch { return null }
}
function lsSave(key, data) { localStorage.setItem(key, JSON.stringify(data)) }

function loadRules() {
  const d = lsLoad(STORAGE_KEY)
  return Array.isArray(d) ? d : (d?.rules || [])
}
function saveRules(r) { lsSave(STORAGE_KEY, r) }
function loadGroups() { const d = lsLoad(GROUPS_KEY); return Array.isArray(d) ? d : [] }
function saveGroups(g) { lsSave(GROUPS_KEY, g) }

function createId() { return 'rule_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8) }
function createGroupId() { return 'grp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8) }

// ─── RULES ──────────────────────────────────────────────────────

function syncInit() {
  const s = lsLoad('soc_synced')
  if (s === 'v1') return
  lsSave('soc_synced', 'v1')
}
syncInit()

export function getAllRules() {
  return loadRules()
}
export function getRule(id) {
  return loadRules().find(r => r.id === id) || null
}
export async function fetchAllRules() {
  try { const d = await api('rules'); if (Array.isArray(d)) { saveRules(d); return d } } catch {}
  return loadRules()
}
export async function syncRules() {
  try { const d = await api('rules'); if (Array.isArray(d) && d.length) saveRules(d) } catch {}
  try { const g = await api('rules/groups'); if (Array.isArray(g)) saveGroups(g) } catch {}
}
export function createRule(data) {
  const rules = loadRules()
  const r = { id: createId(), ...data, enabled: data.enabled !== false, conditionLogic: data.conditionLogic || 'AND', actions: data.actions || [{ type: 'alert', params: { severity: 'high', message: '' } }], conditions: data.conditions || [], groupIds: data.groupIds || [], tags: data.tags || [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  rules.push(r); saveRules(rules)
  apiPost('rules', data).catch(() => {})
  return r
}
export function updateRule(id, patch) {
  const rules = loadRules()
  const r = rules.find(x => x.id === id)
  if (!r) return null
  Object.assign(r, patch, { updatedAt: new Date().toISOString() })
  saveRules(rules)
  apiPut(`rules/${id}`, patch).catch(() => {})
  return r
}
export function deleteRule(id) {
  saveRules(loadRules().filter(r => r.id !== id))
  apiDelete(`rules/${id}`).catch(() => {})
}
export function toggleRuleEnabled(id) {
  const rules = loadRules()
  const r = rules.find(x => x.id === id)
  if (!r) return null
  r.enabled = !r.enabled; r.updatedAt = new Date().toISOString()
  saveRules(rules)
  apiPost(`rules/${id}/toggle`).catch(() => {})
  return r
}

// ─── GROUPS ─────────────────────────────────────────────────────

export function getAllGroups() {
  return loadGroups()
}
export function getGroup(id) {
  return loadGroups().find(g => g.id === id)
}
export function createGroup(data = {}) {
  const groups = loadGroups()
  const g = { id: createGroupId(), name: data.name || 'New Group', description: data.description || '', color: data.color, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  groups.push(g); saveGroups(groups)
  apiPost('rules/groups', data).catch(() => {})
  return g
}
export function updateGroup(id, patch) {
  const groups = loadGroups()
  const g = groups.find(x => x.id === id)
  if (!g) return null
  Object.assign(g, patch, { updatedAt: new Date().toISOString() })
  saveGroups(groups)
  apiPut(`rules/groups/${id}`, patch).catch(() => {})
  return g
}
export function deleteGroup(id) {
  apiDelete(`rules/groups/${id}`).catch(() => {})
  saveGroups(loadGroups().filter(g => g.id !== id))
  const rules = loadRules().map(r => ({ ...r, groupIds: (r.groupIds || []).filter(gid => gid !== id) }))
  saveRules(rules)
}

// ─── GROUP MANAGEMENT ───────────────────────────────────────────

export function addRulesToGroup(groupId, ruleIds) {
  for (const ruleId of ruleIds) {
    const rule = getRule(ruleId)
    if (!rule) continue
    const gids = rule.groupIds || []
    if (!gids.includes(groupId)) updateRule(ruleId, { groupIds: [...gids, groupId] })
  }
}
export function removeRulesFromGroup(groupId, ruleIds) {
  for (const ruleId of ruleIds) {
    const rule = getRule(ruleId)
    if (!rule) continue
    updateRule(ruleId, { groupIds: (rule.groupIds || []).filter(gid => gid !== groupId) })
  }
}
export function moveRulesToGroup(sourceGroupId, targetGroupId, ruleIds) {
  for (const ruleId of ruleIds) {
    const rule = getRule(ruleId)
    if (!rule) continue
    const gids = (rule.groupIds || []).filter(gid => gid !== sourceGroupId)
    if (!gids.includes(targetGroupId)) gids.push(targetGroupId)
    updateRule(ruleId, { groupIds: gids })
  }
}
export function getRulesByGroup(groupId) {
  return getAllRules().filter(r => (r.groupIds || []).includes(groupId))
}
export function getGroupStats() {
  const groups = getAllGroups()
  const rules = getAllRules()
  return groups.map(g => {
    const groupRules = rules.filter(r => (r.groupIds || []).includes(g.id))
    return { ...g, ruleCount: groupRules.length, enabledCount: groupRules.filter(r => r.enabled).length, disabledCount: groupRules.filter(r => !r.enabled).length }
  })
}

// ─── VERSIONS ────────────────────────────────────────────────────

function loadVersions() { const d = lsLoad(VERSIONS_KEY); return d && typeof d === 'object' && !Array.isArray(d) ? d : {} }
function saveVersions(m) { lsSave(VERSIONS_KEY, m) }
function appendVersion(ruleId, snapshot, comment, map) {
  const list = map[ruleId] || []
  list.push({ id: 'v_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), ruleId, snapshot: JSON.parse(JSON.stringify(snapshot)), comment, timestamp: new Date().toISOString(), versionNumber: list.length + 1 })
  if (list.length > MAX_VERSIONS) list.splice(0, list.length - MAX_VERSIONS)
  map[ruleId] = list; saveVersions(map)
}

export function getVersionHistory(ruleId) {
  const map = loadVersions(); return (map[ruleId] || []).slice().reverse()
}
export function saveVersion(ruleId, comment = '') {
  const rule = loadRules().find(r => r.id === ruleId)
  if (!rule) return null
  const map = loadVersions()
  appendVersion(ruleId, rule, comment, map)
  apiPost(`rules/${ruleId}/versions`, { comment }).catch(() => {})
  return { versionNumber: (map[ruleId] || []).length, timestamp: new Date().toISOString() }
}
export function rollbackToVersion(ruleId, versionIndex, comment = 'Rollback') {
  apiPost(`rules/${ruleId}/rollback/${versionIndex}`, {}).catch(() => {})
  const map = loadVersions(); const list = map[ruleId]
  if (!list || versionIndex < 0 || versionIndex >= list.length) return null
  const rules = loadRules(); const idx = rules.findIndex(r => r.id === ruleId)
  if (idx === -1) return null
  const previous = { ...rules[idx] }
  const restored = { ...JSON.parse(JSON.stringify(list[versionIndex].snapshot)), updatedAt: new Date().toISOString() }
  rules[idx] = restored; saveRules(rules)
  appendVersion(ruleId, previous, comment, map)
  return restored
}
export function getVersion(ruleId, versionIndex) {
  const map = loadVersions(); const list = map[ruleId]
  if (!list || versionIndex < 0 || versionIndex >= list.length) return null
  return list[versionIndex]
}
export function exportVersionAsRule(ruleId, versionIndex) {
  const map = loadVersions(); const list = map[ruleId]
  if (!list || versionIndex < 0 || versionIndex >= list.length) return null
  const snapshot = JSON.parse(JSON.stringify(list[versionIndex].snapshot))
  snapshot.id = createId(); snapshot.name = snapshot.name + ' (v' + list[versionIndex].versionNumber + ')'
  snapshot.createdAt = new Date().toISOString(); snapshot.updatedAt = new Date().toISOString()
  const rules = loadRules(); rules.push(snapshot); saveRules(rules); return snapshot
}

// ─── EVALUATION ─────────────────────────────────────────────────

export async function evaluateRule(ruleId, doc) {
  try { return await apiPost(`rules/${ruleId}/evaluate`, { doc }) } catch { return null }
}
export async function evaluateAllRules(doc) {
  try { return await apiPost('rules/evaluate-all', { doc }) } catch { return null }
}
export async function batchEvaluateRules(docs) {
  try { return await apiPost('rules/batch-evaluate', { docs }) } catch { return null }
}

// ─── DECODERS ───────────────────────────────────────────────────

export async function getAllDecoders() {
  try { return await api('decoders') } catch { return [] }
}
export async function getDecoder(id) {
  try { return await api(`decoders/${id}`) } catch { return null }
}
export async function createDecoder(data) {
  return await apiPost('decoders', data)
}
export async function updateDecoder(id, data) {
  return await apiPut(`decoders/${id}`, data)
}
export async function deleteDecoder(id) {
  return await apiDelete(`decoders/${id}`)
}
