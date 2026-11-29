/**
 * dsh-hypno-edu · Host 半
 *
 * 职责：
 *  1. 维护按 target 分区的状态（工作区或会话各一份档案）；
 *  2. 把「当前模式」注入系统提示词（作用域不命中或没动过就返回空串）；
 *  3. 通过 /api/hypno-edu/* 给面板提供数据与操作；
 *  4. 可选地读/写 dsh-emotion-engine 的激素（纯 HTTP，可完全关闭）。
 */
import { readFileSync, writeFileSync, renameSync, mkdirSync, readdirSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

import {
  DEFAULT_SETTINGS, createState, hydrate, advance, viewOf,
  toggleMode, touchZone, obey, climax, resetState, applySettings,
  nextHypnosisStage,
} from './lib/state.js'
import { promptOf, isEmpty } from './lib/prompt.js'
import {
  readScope, agentInScope, scopePayload, writeScope, normalize, sessionKey, SCOPE_FILE,
} from './lib/scope.js'
import * as bridge from './lib/bridge.js'
import { MODES, MODE_KEYS } from './lib/modes.js'
import { ZONES, ZONE_MAP, ZONE_KEYS, METHODS, METHOD_LIST, CLIMAX_TYPES, CLIMAX_LABELS } from './lib/zones.js'
import { PERSONA_PRESETS } from './lib/persona.js'
import { listTargets, decodeWorkspaceName } from './lib/targets.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const ASSETS_DIR = join(HERE, 'assets')

const HOME = process.env.DSH_HOME || join(homedir(), '.dsh')
const DATA_DIR = join(HOME, 'hypno-edu')
const STATE_FILE = join(DATA_DIR, 'state.json')

/**
 * 路由前缀**不能**用 /api：DSH 的 connection 服务注册了 `prefix: '/api'`，
 * 所有 /api/* 请求都要先过它的 admission（没有 cookie 就 401）。
 * 用一个自己的顶层前缀，直接落在 webServer 上。
 */
const API_ROOT = '/dsh-hypno-api'
const TICK_MS = 5000
const FLUSH_MS = 2000
const SAVE_INTERVAL_MS = 2000
/** 超过这么久没被访问的档案，交给被访问时的补算，不再每 tick 推进。 */
const ACTIVE_WINDOW_MS = 5 * 60 * 1000

/**
 * 最近活跃的 agent 目标。前端拿不到自己的 cwd，靠这个兜底：
 * 请求不带 cwd 时，就用最后一个动过的会话的目录。
 */
const lastActive = { dir: '', sessionId: '', at: 0 }
function rememberActive(target) {
  if (!target) return
  // QQ 桥接的会话在后台自己跑，不是用户正盯着的那个，别让它抢走「当前」
  if (String(target.sessionId || '').startsWith('qq-')) return
  if (target.dir) lastActive.dir = target.dir
  if (target.sessionId) lastActive.sessionId = target.sessionId
  if (target.dir || target.sessionId) lastActive.at = Date.now()
}

/**
 * 当前该按哪个目录判定。
 *
 * 先用 agent 事件记下的目标；它没跟上时（切换会话不会重新触发 agent/created），
 * 退到「最近被写过的会话」所在的工作区——用户刚说完话，那个会话文件就是最新的。
 */
function currentDir() {
  if (lastActive.dir) return lastActive.dir
  try {
    const { workspaces } = listTargets(HOME)
    for (const item of workspaces) {
      const freshest = (item.sessions || [])[0]
      if (freshest && !String(freshest.id).startsWith('qq-')) return item.path
    }
    return workspaces[0]?.path || ''
  } catch {
    return ''
  }
}

/** 某个会话属于哪个工作区。拿不到就返回空串。 */
function workspaceOfSession(sessionId) {
  const key = sessionKey(sessionId)
  if (!key) return ''
  try {
    const { workspaces } = listTargets(HOME)
    for (const item of workspaces) {
      if ((item.sessions || []).some((session) => sessionKey(session.id) === key)) return item.path
    }
  } catch {}
  return ''
}

/* ------------------------------------------------------------------ 会话名 */

/** 会话标题：先问 sessionTitle 服务，取不到再退回可读标签。 */
function titleOf(ctx, id) {
  try {
    const titleService = ctx.get('sessionTitle')
    if (titleService && typeof titleService.get === 'function') {
      const session = ctx.get('sessions')?.get?.(id)
      if (session) {
        const snapshot = titleService.get(session)
        const title = String(snapshot?.title ?? '').trim()
        if (title) return title
      }
    }
  } catch {}
  return ''
}

/** 没有标题时的可读名字，总比一串 uuid 强。 */
function sessionLabel(id) {
  const raw = String(id ?? '')
  if (raw.startsWith('qq-dm-')) return `QQ 私聊 ${raw.slice(6)}`
  if (raw.startsWith('qq-group-')) return `QQ 群 ${raw.slice(9)}`
  const bare = sessionKey(raw)
  return bare ? `对话 ${bare.slice(0, 8)}` : '对话'
}

/**
 * 汇总「可选的工作区与会话」。
 *
 * 三路合并（缺一路都会漏）：
 *   ① 磁盘：~/.dsh/sessions 下的目录——关掉标签页也还在，且知道归属哪个工作区
 *   ② 服务：ctx.sessions.list() / ctx.agents.list()——知道哪些此刻活着
 *   ③ 标题：ctx.sessionTitle——让列表能被人认出来
 * 再按 workspaceRegistry.archivedSessionIds 剔掉归档会话。
 */
function describeTargets(ctx) {
  const disk = listTargets(HOME)

  const liveKeys = new Set()
  try {
    const sessions = ctx.get('sessions')
    const list = typeof sessions?.list === 'function' ? sessions.list() || [] : []
    for (const item of list) {
      const id = item?.id ?? item?.sessionId
      if (id) liveKeys.add(sessionKey(id))
    }
  } catch {}
  try {
    const agents = ctx.get('agents')
    const list = typeof agents?.list === 'function' ? agents.list() || [] : []
    for (const agent of list) {
      const id = agent?.id ?? agent?.session?.id
      if (id) liveKeys.add(sessionKey(id))
    }
  } catch {}

  const archived = new Set()
  try {
    const registry = ctx.get('workspaceRegistry')
    for (const id of registry?.archivedSessionIds || []) archived.add(sessionKey(id))
  } catch {}

  const scope = readScope()
  const checked = new Set((scope.sessions || []).map(sessionKey))

  return disk.workspaces.map((item) => ({
    path: item.path,
    name: item.name,
    label: item.path.split('\\').filter(Boolean).slice(-1)[0] || item.path,
    lastActiveAt: item.lastActiveAt,
    inScope: (scope.workspaces || []).some((root) => normalize(root) === normalize(item.path)),
    sessions: item.sessions
      .filter((session) => {
        const key = sessionKey(session.id)
        // 归档且没勾着的：不列（勾了也不会生效），勾着的留着好让人取消
        return !archived.has(key) || checked.has(key)
      })
      .slice(0, 60)
      .map((session) => {
        const key = sessionKey(session.id)
        const title = titleOf(ctx, session.id)
        return {
          id: session.id,
          key,
          title: title || sessionLabel(session.id),
          hasTitle: Boolean(title),
          lastActiveAt: session.lastActiveAt,
          live: liveKeys.has(key),
          archived: archived.has(key),
          inScope: checked.has(key),
        }
      }),
  }))
}

/* ------------------------------------------------------------------ 存储 */

let store = { version: 1, profiles: {}, defaultTarget: null }
let dirty = false
let lastSaveAt = 0
let queue = Promise.resolve()

function loadStore() {
  try {
    const raw = JSON.parse(readFileSync(STATE_FILE, 'utf8').replace(/^\uFEFF/, ''))
    store = {
      version: 1,
      profiles: raw?.profiles && typeof raw.profiles === 'object' ? raw.profiles : {},
      defaultTarget: raw?.defaultTarget || null,
    }
  } catch {
    store = { version: 1, profiles: {}, defaultTarget: null }
  }
  return store
}

function writeStore() {
  mkdirSync(DATA_DIR, { recursive: true })
  const tmp = `${STATE_FILE}.tmp`
  writeFileSync(tmp, `${JSON.stringify(store, null, 2)}\n`, 'utf8')
  renameSync(tmp, STATE_FILE)
  lastSaveAt = Date.now()
  dirty = false
}

function flush() {
  if (!dirty) return
  try { writeStore() } catch { dirty = true }
}

/** 所有「读-改-写」都排进同一个队列，避免两个入口互相覆盖。 */
function withStore(fn) {
  const run = queue.then(() => fn())
  queue = run.catch(() => {})
  return run
}

const keyOf = ({ dir, sessionId }) => {
  const scope = readScope()
  if (sessionId && (scope.sessions || []).includes(sessionId)) return `session:${sessionId}`
  return `ws:${normalize(dir)}`
}

function profileFor(key, now = Date.now()) {
  if (!store.profiles[key] || typeof store.profiles[key] !== 'object') {
    store.profiles[key] = createState(now)
    dirty = true
  }
  return store.profiles[key]
}

/* ------------------------------------------------------------------ 上下文 */

function directoryOf(ctx, session) {
  const id = session && typeof session === 'object' ? (session.id ?? session.sessionId) : session
  if (id == null) return ''
  try {
    const cwd = ctx.get('sessions')?.get?.(id)?.header?.cwd
    if (typeof cwd === 'string' && cwd) return cwd
  } catch {}
  try {
    const value = ctx.get('sessionProjections')?.stateOf?.(id, 'workingDirectory')
    if (typeof value === 'string' && value) return value
  } catch {}
  try {
    const value = ctx.get('workingDirectory')?.get?.(id)
    if (typeof value === 'string' && value) return value
  } catch {}
  return ''
}

function agentTargetOf(ctx, agent) {
  const session = agent?.session
  const sessionId = session?.header?.id ?? session?.id ?? agent?.id ?? ''
  return { dir: directoryOf(ctx, session), sessionId: String(sessionId || '') }
}

/* ------------------------------------------------------------------ HTTP 工具 */

function sendJson(res, status, payload, extraHeaders) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-length': String(Buffer.byteLength(body)),
    ...(extraHeaders || {}),
  })
  res.end(body)
}

/** 那几张永不变化的表：内容与 etag 在模块加载时算一次。 */
const META_BODY = JSON.stringify({
  ok: true,
  zones: ZONES,
  methods: METHOD_LIST,
  modes: MODES,
  climaxLabels: CLIMAX_LABELS,
  personas: PERSONA_PRESETS,
})
const META_ETAG = `"${createHash('sha256').update(META_BODY).digest('hex').slice(0, 20)}"`

/**
 * 状态指纹。
 *
 * 排除掉所有「跟着 now 变」的字段（now / updatedAt / sinceLastMs / sealRemainingMs），
 * 否则每次请求指纹都不同，304 永远命中不了。剩下的部分真的变了才会换指纹。
 */
function stateTag(body) {
  const pick = (obj, drop) => Object.fromEntries(
    Object.entries(obj || {}).filter(([key]) => !drop.includes(key)),
  )
  const stable = {
    modes: Object.fromEntries(
      Object.entries(body?.modes || {}).map(([key, value]) => [key, pick(value, ['sealRemainingMs'])]),
    ),
    zones: body?.zones,
    climax: pick(body?.climax, ['sinceLastMs']),
    settings: body?.settings,
    logs: body?.logs,
    scoped: body?.scoped,
    target: body?.target,
  }
  return `"${createHash('sha256').update(JSON.stringify(stable)).digest('hex').slice(0, 20)}"`
}

function sendText(res, status, text) {
  res.writeHead(status, {
    'content-type': 'text/plain; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(text)
}

function isLoopback(req) {
  const remote = String(req.socket?.remoteAddress || '')
  return !remote || remote === '::1' || remote === '127.0.0.1' || remote === '::ffff:127.0.0.1'
}

function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) { req.destroy(); resolve(null); return }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', () => resolve(null))
  })
}

async function readJson(req) {
  const text = await readBody(req)
  if (text === null) return undefined
  if (!text) return {}
  try {
    const parsed = JSON.parse(text)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return undefined
  }
}

/** 从 query 解析目标 + 作用域校验。没带 cwd 时退回「最近活跃的会话」。 */
function resolveTarget(req) {
  let url
  try { url = new URL(req.url || '/', 'http://127.0.0.1') } catch { return null }
  const cwd = url.searchParams.get('cwd') || currentDir() || ''
  const sessionId = url.searchParams.get('session') || (cwd ? '' : lastActive.sessionId) || ''
  const scope = readScope()
  const scoped = agentInScope({ dir: cwd, sessionId }, scope)
  return { url, cwd, sessionId, scope, scoped, key: scoped ? keyOf({ dir: cwd, sessionId }) : null, implicit: !url.searchParams.get('cwd') }
}

let assetNames = null
function listAssets() {
  if (assetNames) return assetNames
  try {
    assetNames = new Set(readdirSync(ASSETS_DIR))
  } catch {
    assetNames = new Set()
  }
  return assetNames
}

const TARGETS_TTL_MS = 5000
let targetsCache = { at: 0, value: null }

/** describeTargets 要扫盘 + 逐会话取标题，5 秒内复用同一份结果。 */
function describeTargetsCached(ctx) {
  const now = Date.now()
  if (targetsCache.value && now - targetsCache.at < TARGETS_TTL_MS) return targetsCache.value
  const value = describeTargets(ctx)
  targetsCache = { at: now, value }
  return value
}

/**
 * 四种模式是**互斥**的（原作里它们是同一个 APP 的四个功能，一次只能开一个）。
 * 开某个之前先把其它的关掉，避免出现两个模式同时挂在提示词里。
 *
 * 催眠额外一条：开的同时把进度直接推满并结算阶段。
 * 之前进度只能靠「越点越久」累积，而圆环是 toggle，点第二下就关了——
 * 于是永远到不了门槛，唯命是从触发不了。这里直接一步到位。
 */
function switchMode(profile, now, modeKey) {
  for (const key of MODE_KEYS) {
    if (key !== modeKey && profile.modes[key].on) toggleMode(profile, now, key, false)
  }
  if (!profile.modes[modeKey].on) toggleMode(profile, now, modeKey, true)
  if (modeKey === 'hypnosis') {
    // 进度推满：既满足「唯命是从」的门槛，也让被动高潮（需要 ≥80）有机会触发
    profile.modes.hypnosis.progress = 100
    nextHypnosisStage(profile, now)
  }
}

/* ------------------------------------------------------------------ 插件 */

/** 必须等 systemPrompt 就绪：apply 里第一件事就是往它上面挂 context。 */
export const inject = ['systemPrompt']

export function apply(ctx) {
  loadStore()
  bridge.configure(ctx)
  let stopped = false
  const perAgent = new Map()

  /* ---------------- 提示词 ---------------- */

  const promptForAgent = (agent) => {
    try {
      const target = agentTargetOf(ctx, agent)
      rememberActive(target)
      const scope = readScope()
      if (!agentInScope(target, scope)) return ''
      const key = keyOf(target)
      const profile = store.profiles[key]
      if (!profile) return ''
      return promptOf(profile, Date.now())
    } catch {
      return ''
    }
  }

  // 主路径：每个 agent 一份，精确到会话
  ctx.on('agent/created', ({ agent }) => {
    if (!agent) return undefined
    try { rememberActive(agentTargetOf(ctx, agent)) } catch {}
    if (!agent?.ctx?.systemPrompt) return undefined
    const id = String(agent.id ?? '')
    let off = null
    try {
      off = agent.ctx.systemPrompt.context({
        name: 'hypno-edu',
        order: 59,
        text: () => (stopped ? '' : promptForAgent(agent)),
        interpolate: false,
      })
    } catch {
      return undefined
    }
    perAgent.set(id, true)
    return () => {
      perAgent.delete(id)
      try { off?.() } catch {}
    }
  })

  // 兜底：agent/created 没覆盖到的会话（老版本或已存在的 agent）
  try {
    ctx.effect(() => ctx.systemPrompt.context({
      name: 'hypno-edu-global',
      order: 60,
      text: () => {
        if (stopped || perAgent.size > 0) return ''
        try {
          const scope = readScope()
          const wd = ctx.get('workingDirectory')
          const dir = wd?.current?.() || wd?.get?.() || ''
          if (!dir) return ''
          if (!agentInScope({ dir, sessionId: '' }, scope)) return ''
          const profile = store.profiles[keyOf({ dir, sessionId: '' })]
          if (!profile) return ''
          return promptOf(profile, Date.now())
        } catch {
          return ''
        }
      },
      interpolate: false,
    }))
  } catch {}

  /* ---------------- 事件 ---------------- */

  // 收到指向她的消息：被动高潮只在这里抽一次（用消息时间戳做种子，同一件事不重抽）
  ctx.on('agent/inbox/inserted', (payload) => {
    try {
      if (stopped) return
      const agent = payload?.agent || payload?.message?.agent
      const message = payload?.message
      let target = agent ? agentTargetOf(ctx, agent) : null
      if (!target) {
        // payload 里没带 agent 时，尽量从 session 反推——用户发消息这一刻是最准的「当前」
        const session = payload?.session || payload?.message?.session
        if (session) {
          target = {
            dir: directoryOf(ctx, session),
            sessionId: String(session.header?.id ?? session.id ?? ''),
          }
        }
      }
      if (!target) return
      // 只有 sessionId 没有目录时，用会话目录反查
      if (!target.dir && target.sessionId) target.dir = workspaceOfSession(target.sessionId)
      rememberActive(target)
      const scope = readScope()
      if (!agentInScope(target, scope)) return
      const key = keyOf(target)
      const profile = store.profiles[key]
      if (!profile) return
      const now = Date.now()
      advance(profile, now)
    } catch {
      /* 情绪系统永远不该让一次对话失败 */
    }
  })

  /* ---------------- 定时推进 ---------------- */

  ctx.effect(() => {
    let lastPersistAt = 0
    const ticker = setInterval(() => {
      if (stopped) return
      const now = Date.now()
      try {
        // 只推进最近活跃过的档案：其余等真正被访问时由 viewOf 里的 advance 补算，
        // 语义等价（advance 本来就是幂等的时间补偿）。
        for (const key of Object.keys(store.profiles)) {
          const profile = store.profiles[key]
          const seenAt = Number(profile?.updatedAt) || 0
          if (now - seenAt <= ACTIVE_WINDOW_MS) advance(profile, now)
        }
        // 不因为纯粹的 tick 就写盘：一分钟落一次即可
        if (now - lastPersistAt >= 60_000) {
          lastPersistAt = now
          dirty = true
        }
      } catch {}
    }, TICK_MS)
    const flusher = setInterval(() => {
      if (stopped) return
      if (dirty && Date.now() - lastSaveAt >= SAVE_INTERVAL_MS) {
        try { writeStore() } catch { dirty = true }
      }
    }, FLUSH_MS)
    return () => {
      clearInterval(ticker)
      clearInterval(flusher)
      try { flush() } catch {}
    }
  })

  /* ---------------- 路由 ---------------- */

  const routes = [
    {
      kind: 'exact',
      path: `${API_ROOT}/scope`,
      handler: async (req, res) => {
        if (!isLoopback(req)) return sendJson(res, 403, { ok: false, error: 'loopback only' })
        if (req.method === 'POST') {
          const body = await readJson(req)
          if (body === undefined) return sendJson(res, 400, { ok: false, error: 'bad-json' })
          const result = writeScope(body)
          return sendJson(res, result.ok ? 200 : 500, result)
        }
        if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'method-not-allowed' })
        const target = resolveTarget(req)
        sendJson(res, 200, { ok: true, scoped: !!target?.scoped, scope: scopePayload(), scopeFile: SCOPE_FILE })
      },
    },
    {
      kind: 'exact',
      path: `${API_ROOT}/targets`,
      handler: (req, res) => {
        if (!isLoopback(req)) return sendJson(res, 403, { ok: false, error: 'loopback only' })
        if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'method-not-allowed' })
        const scope = readScope()
        const currentKey = sessionKey(lastActive.sessionId)
        sendJson(res, 200, {
          ok: true,
          current: {
            cwd: lastActive.dir,
            sessionId: lastActive.sessionId,
            at: lastActive.at,
            // 当前会话是否已经在名单里
            inScope: agentInScope({ dir: lastActive.dir, sessionId: lastActive.sessionId }, scope),
          },
          workspaces: describeTargetsCached(ctx),
          scope,
          scopeFile: SCOPE_FILE,
          currentKey,
        })
      },
    },
    {
      kind: 'exact',
      path: `${API_ROOT}/meta`,
      handler: (req, res) => {
        if (!isLoopback(req)) return sendJson(res, 403, { ok: false, error: 'loopback only' })
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          return sendJson(res, 405, { ok: false, error: 'method-not-allowed' })
        }
        // 这几张表永不变化：算一次 etag，之后靠缓存换成零传输
        if (req.headers['if-none-match'] === META_ETAG) {
          res.writeHead(304, { etag: META_ETAG, 'cache-control': 'public, max-age=3600' })
          return res.end()
        }
        res.writeHead(200, {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'public, max-age=3600',
          etag: META_ETAG,
          'x-content-type-options': 'nosniff',
          'content-length': String(Buffer.byteLength(META_BODY)),
        })
        res.end(req.method === 'HEAD' ? undefined : META_BODY)
      },
    },
    {
      kind: 'exact',
      path: `${API_ROOT}/state`,
      handler: (req, res) => {
        if (!isLoopback(req)) return sendJson(res, 403, { ok: false, error: 'loopback only' })
        if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'method-not-allowed' })
        const target = resolveTarget(req)
        if (!target) return sendJson(res, 400, { ok: false, error: 'bad-url' })
        const key = target.key
        const profile = profileFor(key)
        const view = viewOf(profile, Date.now())
        dirty = true
        const body = {
          ...view,
          scoped: !!target.scoped,
          target: { key, cwd: target.cwd, sessionId: target.sessionId },
        }
        const etag = stateTag(body)
        if (req.headers['if-none-match'] === etag) {
          res.writeHead(304, { etag, 'cache-control': 'no-store' })
          return res.end()
        }
        sendJson(res, 200, body, { etag })
      },
    },
    {
      kind: 'exact',
      path: `${API_ROOT}/act`,
      handler: async (req, res) => {
        if (!isLoopback(req)) return sendJson(res, 403, { ok: false, error: 'loopback only' })
        if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method-not-allowed' })
        const target = resolveTarget(req)
        const body = await readJson(req)
        if (body === undefined) return sendJson(res, 400, { ok: false, error: 'bad-json' })

        const key = target.key
        const now = Date.now()
        const result = await withStore(async () => {
          const profile = profileFor(key, now)
          advance(profile, now)
          let outcome = { ok: true }
          if (body.kind === 'toggle') {
            if (!MODE_KEYS.includes(body.mode)) return { status: 400, body: { ok: false, error: 'unknown-mode' } }
            if (body.on === false) {
              outcome = toggleMode(profile, now, body.mode, false)
              if (body.mode === 'hypnosis') {
                bridge.pushEvent(profile.settings, 'hypnosisLatched', {}).catch(() => {})
              }
            } else {
              switchMode(profile, now, body.mode)
              strengthBump(profile, now, body.mode, body.strength)
              outcome = { ok: true }
            }
          } else if (body.kind === 'touch') {
            if (!ZONE_MAP[body.zone]) return { status: 400, body: { ok: false, error: 'unknown-zone' } }
            if (!METHODS[body.method]) return { status: 400, body: { ok: false, error: 'unknown-method' } }
            outcome = touchZone(profile, now, body.zone, body.method)
            if (profile.modes.paralysis.on) bridge.pushEvent(profile.settings, 'paralysisTouch', {}).catch(() => {})
          } else if (body.kind === 'obey') {
            outcome = obey(profile, now, body.command)
          } else if (body.kind === 'launch') {
            // 启动键：开一个，同时把其它模式关掉（四模式互斥）
            const wanted = Array.isArray(body.modes)
              ? body.modes.filter((key) => MODE_KEYS.includes(key))
              : []
            const picked = wanted[0] || (MODE_KEYS.includes(body.mode) ? body.mode : '')
            if (!picked) return { status: 400, body: { ok: false, error: 'no-modes' } }
            if (body.on === false) {
              if (profile.modes[picked].on) toggleMode(profile, now, picked, false)
              outcome = { ok: true, launched: [picked], on: false }
            } else {
              switchMode(profile, now, picked)
              strengthBump(profile, now, picked, Number(body.strength) || 3)
              outcome = { ok: true, launched: [picked], on: true }
            }
          } else if (body.kind === 'climax') {
            outcome = climax(profile, now, null, String(body.cause || '强制').slice(0, 40))
          } else {
            return { status: 400, body: { ok: false, error: 'unknown-kind' } }
          }
          dirty = true
          return { status: 200, body: { ...viewOf(profile, now), result: outcome, scoped: !!target.scoped } }
        })

        sendJson(res, result.status, result.body)
      },
    },
    {
      kind: 'exact',
      path: `${API_ROOT}/settings`,
      handler: async (req, res) => {
        if (!isLoopback(req)) return sendJson(res, 403, { ok: false, error: 'loopback only' })
        if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method-not-allowed' })
        const target = resolveTarget(req)
        const body = await readJson(req)
        if (body === undefined) return sendJson(res, 400, { ok: false, error: 'bad-json' })
        const now = Date.now()
        const result = await withStore(async () => {
          const profile = profileFor(target.key, now)
          const applied = applySettings(profile, body)
          dirty = true
          return { ...viewOf(profile, now), rejected: applied.rejected, scoped: !!target.scoped }
        })
        sendJson(res, 200, result)
      },
    },
    {
      kind: 'exact',
      path: `${API_ROOT}/reset`,
      handler: async (req, res) => {
        if (!isLoopback(req)) return sendJson(res, 403, { ok: false, error: 'loopback only' })
        if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method-not-allowed' })
        const target = resolveTarget(req)
        const now = Date.now()
        const view = await withStore(async () => {
          const profile = profileFor(target.key, now)
          resetState(profile, now)
          dirty = true
          return { ...viewOf(profile, now), scoped: !!target.scoped }
        })
        sendJson(res, 200, view)
      },
    },
    {
      kind: 'exact',
      path: `${API_ROOT}/bridge`,
      handler: async (req, res) => {
        if (!isLoopback(req)) return sendJson(res, 403, { ok: false, error: 'loopback only' })
        const target = resolveTarget(req)
        const profile = store.profiles[target.key]
        const settings = profile?.settings || { ...DEFAULT_SETTINGS }
        await bridge.readHormones(settings)
        sendJson(res, 200, bridge.status(settings))
      },
    },
    {
      kind: 'exact',
      path: `${API_ROOT}/art`,
      handler: (req, res) => {
        if (!isLoopback(req)) return sendText(res, 403, 'loopback only')
        const target = resolveTarget(req)
        const name = target.url.searchParams.get('name') || ''
        if (!name || !listAssets().has(name)) return sendText(res, 404, 'not-found')
        try {
          const data = readFileSync(join(ASSETS_DIR, name))
          res.writeHead(200, {
            'content-type': name.endsWith('.png') ? 'image/png' : 'application/octet-stream',
            'cache-control': 'public, max-age=300',
            'content-length': String(data.length),
          })
          res.end(req.method === 'HEAD' ? undefined : data)
        } catch {
          sendText(res, 404, 'not-found')
        }
      },
    },
  ]

  let routeDispose = null
  const attachRoutes = () => {
    if (routeDispose) return
    let webServer
    try { webServer = ctx.get('webServer') } catch { webServer = undefined }
    if (!webServer || typeof webServer.register !== 'function') return
    try {
      const disposers = routes.map((route) => webServer.register(route))
      routeDispose = () => {
        for (const dispose of disposers) {
          try { dispose() } catch {}
        }
      }
    } catch {}
  }

  attachRoutes()
  try {
    ctx.inject(['webServer'], () => attachRoutes())
  } catch {
    ctx.effect(() => {
      const timer = setInterval(() => {
        attachRoutes()
        if (routeDispose) clearInterval(timer)
      }, 2000)
      return () => clearInterval(timer)
    })
  }
  ctx.effect(() => () => {
    stopped = true
    if (routeDispose) {
      try { routeDispose() } catch {}
    }
  })

  /* ---------------- 页面注入 ---------------- */

  ctx.on('webserver/index-inject', (table) => {
    if (!Array.isArray(table)) return
    try {
      const origin = ctx.get('webServer')?.getOrigin?.() || ''
      const tokenized = origin ? ctx.get('connection')?.authenticatedUrl?.(origin + API_ROOT) : ''
      const query = tokenized ? new URL(tokenized).search : ''
      table.push({
        kind: 'script',
        placement: 'head',
        text: `window.__DSH_HYPNO_EDU__=${JSON.stringify({ v: 1, base: API_ROOT, query, scope: scopePayload() })};`,
      })
    } catch {}
  })
}

/* ------------------------------------------------------------------ 小工具 */

/** 按钮的强度缩放：base × (0.5 + (strength-1) × 0.25)。 */
function strengthBump(profile, now, modeKey, strength) {
  const mode = profile.modes[modeKey]
  const def = MODES[modeKey]
  if (!mode || !def) return
  const raw = Number(strength)
  const level = Number.isFinite(raw) ? Math.max(1, Math.min(5, Math.round(raw))) : 2
  const scale = 0.5 + (level - 1) * 0.25
  mode.progress = Math.min(100, mode.progress + def.base * scale)
  if (modeKey === 'heat' && mode.progress >= 100) mode.permanent = true
}
