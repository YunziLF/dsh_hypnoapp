/**
 * 工作区 / 会话作用域。
 *
 * 一条硬规矩：**空配置 = 不生效**。
 * 漏配就全放行是危险默认值，这里反着来。
 */
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, dirname } from 'node:path'

const HOME = process.env.DSH_HOME || join(homedir(), '.dsh')
const SCOPE_FILE = join(HOME, 'hypno-edu', 'scope.json')

const DEFAULTS = { enabled: true, workspaces: [], sessions: [], mode: 'any' }

let cache = { mtimeMs: -1, value: {} }

export function normalize(p) {
  return String(p ?? '')
    .trim()
    .replace(/^"|"$/g, '')
    .replace(/^\\\\\?\\/, '')
    .replace(/\\/g, '/')
    .replace(/\/+$/, '')
    .replace(/^([a-zA-Z]):/, (_m, d) => `${d.toUpperCase()}:`)
    .toLowerCase()
}

function readRaw() {
  try {
    const stat = statSync(SCOPE_FILE)
    if (stat.mtimeMs === cache.mtimeMs) return cache.value
    const parsed = JSON.parse(readFileSync(SCOPE_FILE, 'utf8').replace(/^\uFEFF/, ''))
    const value = {
      enabled: parsed?.enabled !== false,
      workspaces: Array.isArray(parsed?.workspaces) ? parsed.workspaces.filter((v) => typeof v === 'string' && v.trim()) : [],
      sessions: Array.isArray(parsed?.sessions) ? parsed.sessions.filter((v) => typeof v === 'string' && v.trim()) : [],
      mode: parsed?.mode === 'all' ? 'all' : 'any',
    }
    cache = { mtimeMs: stat.mtimeMs, value }
    return value
  } catch {
    return cache.value.enabled === undefined ? { ...DEFAULTS } : cache.value
  }
}

export function readScope() {
  const raw = readRaw()
  return { ...raw, workspaces: [...raw.workspaces], sessions: [...raw.sessions] }
}

export function scopePayload() {
  return readScope()
}

/** 目录是否在作用域内。配置空 → false。 */
export function inScope(dir, scope = readScope()) {
  if (!scope || scope.enabled !== true) return false
  const roots = scope.workspaces || []
  if (roots.length === 0) return false
  const target = normalize(dir)
  if (!target) return false
  return roots.some((root) => {
    const r = normalize(root)
    return !!r && (target === r || target.startsWith(`${r}/`))
  })
}

/**
 * 会话 id 归一化：DSH 里同一个会话有两种写法——
 *   sessions.list() 给 `9120c7fa-…`，agents / 目录名给 `session-9120c7fa-…`。
 * 比较时统一去掉前缀，但存盘时保留原样（不改别人的 id）。
 */
export function sessionKey(value) {
  const raw = String(value ?? '').trim()
  return raw.startsWith('session-') ? raw.slice('session-'.length) : raw
}

/** 会话 id 是否在作用域内。配置空 → false。 */
export function sessionInScope(sessionId, scope = readScope()) {
  if (!scope || scope.enabled !== true) return false
  const list = scope.sessions || []
  if (list.length === 0) return false
  const key = sessionKey(sessionId)
  if (!key) return false
  return list.some((item) => sessionKey(item) === key)
}

/**
 * 一个 agent 是否被管：工作区命中和会话命中按 mode 组合。
 * mode = 'any' 命中任一即可；'all' 需要两者都命中（都配置了的情况下）。
 */
export function agentInScope({ dir, sessionId }, scope = readScope()) {
  if (!scope || scope.enabled !== true) return false
  const hasWs = (scope.workspaces || []).length > 0
  const hasSessions = (scope.sessions || []).length > 0
  if (!hasWs && !hasSessions) return false
  const byWs = hasWs && inScope(dir, scope)
  const bySession = hasSessions && sessionInScope(sessionId, scope)
  if (scope.mode === 'all') return hasWs && hasSessions ? byWs && bySession : byWs || bySession
  return byWs || bySession
}

export function writeScope(patch = {}) {
  const current = readScope()
  const next = {
    enabled: typeof patch.enabled === 'boolean' ? patch.enabled : current.enabled,
    workspaces: Array.isArray(patch.workspaces) ? patch.workspaces.filter((v) => typeof v === 'string' && v.trim()) : current.workspaces,
    sessions: Array.isArray(patch.sessions) ? patch.sessions.filter((v) => typeof v === 'string' && v.trim()) : current.sessions,
    mode: patch.mode === 'all' ? 'all' : patch.mode === 'any' ? 'any' : current.mode,
  }
  try {
    mkdirSync(dirname(SCOPE_FILE), { recursive: true })
    writeFileSync(SCOPE_FILE, `${JSON.stringify(next, null, 2)}\n`, 'utf8')
    cache = { mtimeMs: -1, value: next }
    // 空名单是合法的「哪里都不生效」，不是错误。只回一个提示让界面说清楚。
    const empty = next.workspaces.length === 0 && next.sessions.length === 0
    return { ok: true, scope: next, warning: empty ? 'empty' : undefined }
  } catch (error) {
    return { ok: false, error: String(error?.message || error) }
  }
}

export { SCOPE_FILE }
