/**
 * 状态机。不 import 任何 DSH 模块，now 可注入，方便单测。
 *
 * 所有时间推进都是「步进式」：把 now - lastTickAt 切成 5 分钟一段逐段逼近，
 * 且单次最多推进 6 小时——否则隔一夜回来会一次顶爆。
 */
import { createHash } from 'node:crypto'

import {
  ZONE_KEYS, emptyZones, levelOf, climaxTypeOf, CLIMAX_TYPES, METHODS,
} from './zones.js'
import {
  MODES, MODE_KEYS, LATCH_PROGRESS, LATCH_AROUSAL_MAX,
  PASSIVE_PROGRESS_MIN, PASSIVE_RATE,
} from './modes.js'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const STEP = 5 * MINUTE
const MAX_ADVANCE = 6 * HOUR
const LOG_MAX = 80
const LOG_TTL = 24 * HOUR

/** armed 重新开闸的阈值：情欲退到这个值以下才算「攒过一次了」。 */
const HEAT_RESET = 90
/** 部位灵敏度每小时自然回落。 */
const ZONE_DECAY_PER_HOUR = 4
/** 高潮之后多久内视为「还没冷静」。 */
const UNREST_MS = 10 * MINUTE

export const DEFAULT_SETTINGS = {
  personaPreset: 'tsundere',
  personaNote: '',
  parenStyle: '（）',
  parenMax: 2,
  inject: true,
  sealMinutes: 30,
  bridge: 'off',
  zoneDecayPerHour: ZONE_DECAY_PER_HOUR,
}

const NUMERIC_SETTINGS = {
  parenMax: [1, 4],
  sealMinutes: [0, 1440],
  zoneDecayPerHour: [0, 30],
}

const BRIDGE_MODES = ['off', 'read', 'readwrite']

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo))
const round1 = (n) => Math.round(n * 10) / 10

/** 由种子得到 0–1，同一 seed 永远同值——避免轮询时数字自己跳。 */
export function seededUnit(seed) {
  const digest = createHash('sha256').update(String(seed)).digest()
  return digest.readUInt32BE(0) / 4294967296
}

function pushLog(state, now, entry) {
  const log = {
    id: `log-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    at: now,
    kind: entry.kind || 'manual',
    mode: entry.mode || null,
    zone: entry.zone || null,
    delta: entry.delta || null,
    level: Number.isFinite(entry.level) ? entry.level : null,
    text: String(entry.text || ''),
  }
  state.logs.unshift(log)
  if (state.logs.length > LOG_MAX) state.logs.length = LOG_MAX
  return log
}

/* ------------------------------------------------------------------ 构造 */

export function createState(now = Date.now()) {
  return {
    version: 1,
    createdAt: now,
    updatedAt: now,
    lastTickAt: now,
    modes: {
      hypnosis: { on: false, stage: 'idle', progress: 0, obedience: 0, since: 0, sealedUntil: 0 },
      paralysis: { on: false, progress: 0, resistance: 0, since: 0 },
      rewrite: { on: false, progress: 0, reversed: false, since: 0 },
      heat: { on: false, progress: 0, permanent: false, since: 0 },
    },
    zones: emptyZones(),
    climax: {
      total: 0,
      lastAt: 0,
      armed: true,
      passive: 0,
      byType: Object.fromEntries(CLIMAX_TYPES.map((type) => [type, 0])),
    },
    logs: [],
    settings: { ...DEFAULT_SETTINGS },
  }
}

export function hydrate(raw, now = Date.now()) {
  const base = createState(now)
  if (!raw || typeof raw !== 'object') return base
  const state = { ...base, ...raw }
  state.settings = { ...DEFAULT_SETTINGS, ...(raw.settings && typeof raw.settings === 'object' ? raw.settings : {}) }
  state.modes = {
    hypnosis: { ...base.modes.hypnosis, ...(raw.modes?.hypnosis || {}) },
    paralysis: { ...base.modes.paralysis, ...(raw.modes?.paralysis || {}) },
    rewrite: { ...base.modes.rewrite, ...(raw.modes?.rewrite || {}) },
    heat: { ...base.modes.heat, ...(raw.modes?.heat || {}) },
  }
  state.zones = { ...base.zones }
  for (const key of ZONE_KEYS) {
    if (raw.zones?.[key] && typeof raw.zones[key] === 'object') {
      state.zones[key] = {
        level: clamp(Math.round(raw.zones[key].level || 0), 0, 5),
        ecstasy: Math.max(0, Math.round(raw.zones[key].ecstasy || 0)),
        sensitivity: clamp(raw.zones[key].sensitivity || 0, 0, 100),
        lastAt: Number.isFinite(raw.zones[key].lastAt) ? raw.zones[key].lastAt : 0,
      }
    }
  }
  state.climax = {
    ...base.climax,
    ...(raw.climax && typeof raw.climax === 'object' ? raw.climax : {}),
    byType: { ...base.climax.byType, ...(raw.climax?.byType || {}) },
  }
  state.logs = Array.isArray(raw.logs) ? raw.logs.filter((item) => item && typeof item === 'object').slice(0, LOG_MAX) : []
  if (!Number.isFinite(state.lastTickAt)) state.lastTickAt = now
  if (!Number.isFinite(state.updatedAt)) state.updatedAt = now
  // 四模式互斥：脏数据里如果同时开着好几个，只留优先级最高的那个
  const live = MODE_KEYS.filter((key) => state.modes[key].on)
  if (live.length > 1) {
    const keep = live[0]
    for (const key of live) if (key !== keep) state.modes[key].on = false
  }
  return state
}

/* ------------------------------------------------------------------ 推进 */

/** 唤起程度的代理值：发情开着就用它，否则看最近有没有刚高潮。 */
function arousalHintOf(state, now) {
  if (state.modes.heat.on) return clamp(state.modes.heat.progress, 0, 100)
  const last = state.climax.lastAt || 0
  if (last && now - last < UNREST_MS) return 80
  return 20
}

function decayModes(state, now, slice) {
  const hours = slice / HOUR
  for (const key of MODE_KEYS) {
    const mode = state.modes[key]
    const def = MODES[key]
    if (mode.on) continue
    // 催眠进入「唯命是从」后不再自然消退，只有解除能清
    if (key === 'hypnosis' && mode.stage === 'latched') continue
    const before = mode.progress
    if (before <= 0) continue
    const floor = key === 'heat' && mode.permanent ? 30 : 0
    const next = Math.max(floor, before - def.decayPerHour * hours)
    mode.progress = clamp(next, 0, 100)
    if (before > 0 && mode.progress <= 0) {
      pushLog(state, now, { kind: 'decay', mode: key, text: `${def.zh}已消退` })
    }
  }
}

function decayZones(state, now, slice) {
  const hours = slice / HOUR
  const rate = Number(state.settings.zoneDecayPerHour)
  if (!(rate > 0)) return
  for (const key of ZONE_KEYS) {
    const zone = state.zones[key]
    if (zone.sensitivity > 0) zone.sensitivity = clamp(zone.sensitivity - rate * hours, 0, 100)
  }
}

/** 发情久了会压住催眠——拮抗固定小系数，保证两者能共存。 */
function antagonize(state, now, slice) {
  const hours = slice / HOUR
  const heat = state.modes.heat.progress
  if (heat <= 0) return
  const bite = Math.min(3 * hours, heat * 0.5)
  state.modes.hypnosis.progress = clamp(state.modes.hypnosis.progress - bite, 0, 100)
}

/** 催眠的阶段迁移。 */
export function nextHypnosisStage(state, now = Date.now()) {
  const h = state.modes.hypnosis
  if (h.stage === 'entering' && h.on && h.progress >= LATCH_PROGRESS && arousalHintOf(state, now) < LATCH_AROUSAL_MAX) {
    h.stage = 'latched'
    pushLog(state, now, { kind: 'latch', mode: 'hypnosis', text: '进入唯命是从' })
    return 'latched'
  }
  if (h.stage === 'releasing' && (!h.sealedUntil || now >= h.sealedUntil)) {
    h.stage = 'idle'
    h.progress = 0
    h.obedience = 0
    h.sealedUntil = 0
    return 'idle'
  }
  if (!h.on && h.stage === 'idle') {
    h.progress = 0
  }
  return null
}

export function advance(state, now = Date.now()) {
  const last = Number.isFinite(state.lastTickAt) ? state.lastTickAt : now
  let dt = Math.max(0, Math.min(now - last, MAX_ADVANCE))
  state.lastTickAt = now

  while (dt > 0) {
    const slice = Math.min(STEP, dt)
    decayModes(state, now, slice)
    decayZones(state, now, slice)
    antagonize(state, now, slice)
    dt -= slice
  }

  // 阈值状态位：只有真的退下去了才允许下一次触发
  if (!state.climax.armed && state.modes.heat.progress < HEAT_RESET) state.climax.armed = true

  nextHypnosisStage(state, now)

  const keep = state.logs.filter((log) => now - log.at < LOG_TTL)
  if (keep.length !== state.logs.length) state.logs = keep

  state.updatedAt = now
  return state
}

/* ------------------------------------------------------------------ 操作 */

export function toggleMode(state, now, modeKey, on) {
  const mode = state.modes[modeKey]
  if (!mode) return { ok: false, error: 'unknown-mode' }
  const def = MODES[modeKey]

  if (on) {
    if (mode.on) return { ok: true, unchanged: true }
    mode.on = true
    mode.since = now
    if (modeKey === 'hypnosis' && mode.stage === 'idle') mode.stage = 'entering'
    if (modeKey === 'heat' && mode.progress >= 100) mode.permanent = true
    pushLog(state, now, {
      kind: 'modeOn',
      mode: modeKey,
      text: `${def.zh}开始`,
    })
  } else {
    if (!mode.on) return { ok: true, unchanged: true }
    mode.on = false
    if (modeKey === 'hypnosis') {
      mode.stage = 'releasing'
      mode.sealedUntil = now + clamp(state.settings.sealMinutes, 0, 1440) * MINUTE
      pushLog(state, now, { kind: 'modeOff', mode: modeKey, text: `${def.zh}解除` })
      pushLog(state, now, {
        kind: 'memorySeal',
        mode: modeKey,
        text: `记忆封存到 ${new Date(mode.sealedUntil).toISOString()}`,
      })
    } else {
      pushLog(state, now, { kind: 'modeOff', mode: modeKey, text: `${def.zh}关闭` })
    }
  }

  state.updatedAt = now
  return { ok: true }
}

/** 服从：她被命令且照做。催眠的进度靠这个推，不靠按钮。 */
export function obey(state, now, command = '') {
  const h = state.modes.hypnosis
  if (!h.on) return { ok: false, error: 'hypnosis-off' }
  h.obedience += 1
  h.progress = clamp(h.progress + 2, 0, 100)
  state.updatedAt = now
  return { ok: true, obedience: h.obedience, progress: round1(h.progress) }
}

export function climax(state, now, zoneKey, cause = '') {
  const type = zoneKey ? climaxTypeOf(zoneKey) : null
  state.climax.total += 1
  if (type) state.climax.byType[type] = (state.climax.byType[type] || 0) + 1
  if (zoneKey && state.zones[zoneKey]) state.zones[zoneKey].ecstasy += 1
  state.climax.lastAt = now
  state.climax.armed = false
  state.modes.heat.progress = clamp(state.modes.heat.progress + 4, 0, 100)
  if (state.modes.heat.progress >= 100) state.modes.heat.permanent = true
  pushLog(state, now, {
    kind: 'climax',
    mode: 'heat',
    zone: zoneKey || null,
    text: cause || '高潮',
  })
  state.updatedAt = now
  return { ok: true, type }
}

export function touchZone(state, now, zoneKey, methodKey) {
  const zone = state.zones[zoneKey]
  const method = METHODS[methodKey]
  if (!zone) return { ok: false, error: 'unknown-zone' }
  if (!method) return { ok: false, error: 'unknown-method' }

  const heat = state.modes.heat
  const ampl = heat.permanent ? 1.3 : heat.on ? 1.8 : 1
  const gain = method.base * ampl * (1 + heat.progress / 200)

  const beforeLevel = zone.level
  zone.sensitivity = clamp(zone.sensitivity + gain, 0, 100)
  zone.lastAt = now
  const nextLevel = levelOf(zone.sensitivity)
  if (nextLevel > beforeLevel) {
    zone.level = nextLevel
    pushLog(state, now, {
      kind: 'levelUp',
      zone: zoneKey,
      level: nextLevel,
      text: `开发等级 → Lv.${nextLevel}`,
    })
  }

  pushLog(state, now, {
    kind: 'apply',
    zone: zoneKey,
    delta: { sensitivity: round1(gain) },
    text: `${method.zh}`,
  })

  if (heat.on && state.climax.armed && zone.sensitivity >= 80 && climaxTypeOf(zoneKey)) {
    climax(state, now, zoneKey, `${method.zh} → 高潮`)
  }

  state.updatedAt = now
  return { ok: true, sensitivity: round1(zone.sensitivity), level: zone.level }
}

/**
 * 被动高潮：只发生在信息层——不靠触碰，光是「被注意到」就足够。
 * 由调用方传入一个稳定 seed（例如这条消息的时间戳），同一件事不会反复抽。
 */
export function maybePassiveClimax(state, now, seed) {
  const h = state.modes.hypnosis
  if (h.stage !== 'latched' || h.progress < PASSIVE_PROGRESS_MIN) return false
  if (!state.climax.armed) return false
  const p = ((h.progress - PASSIVE_PROGRESS_MIN) / 20) * PASSIVE_RATE
  if (seededUnit(seed) >= p) return false
  state.climax.passive += 1
  state.climax.total += 1
  state.climax.lastAt = now
  state.climax.armed = false
  pushLog(state, now, { kind: 'passiveClimax', mode: 'hypnosis', text: '没有碰她，只是被看着' })
  state.updatedAt = now
  return true
}

export function resetState(state, now = Date.now()) {
  const fresh = createState(now)
  for (const key of Object.keys(state)) delete state[key]
  Object.assign(state, fresh)
  pushLog(state, now, { kind: 'manual', text: '全部重置' })
  return state
}

/* ------------------------------------------------------------------ 视图 */

export function viewOf(state, now = Date.now()) {
  advance(state, now)
  const modes = {}
  for (const key of MODE_KEYS) {
    const m = state.modes[key]
    modes[key] = { on: !!m.on, progress: round1(m.progress) }
    if (key === 'hypnosis') {
      modes[key].stage = m.stage
      modes[key].obedience = m.obedience
      modes[key].since = m.since
      modes[key].sealedUntil = m.sealedUntil
      modes[key].sealRemainingMs = m.sealedUntil > now ? m.sealedUntil - now : 0
    }
    if (key === 'paralysis') modes[key].resistance = round1(m.resistance)
    if (key === 'rewrite') modes[key].reversed = !!m.reversed
    if (key === 'heat') modes[key].permanent = !!m.permanent
  }

  const zones = {}
  for (const key of ZONE_KEYS) {
    const z = state.zones[key]
    zones[key] = {
      level: z.level,
      ecstasy: z.ecstasy,
      sensitivity: round1(z.sensitivity),
      lastAt: z.lastAt,
    }
  }

  return {
    ok: true,
    now,
    settings: { ...state.settings },
    modes,
    zones,
    climax: {
      total: state.climax.total,
      byType: { ...state.climax.byType },
      passive: state.climax.passive,
      armed: !!state.climax.armed,
      lastAt: state.climax.lastAt,
      sinceLastMs: state.climax.lastAt ? now - state.climax.lastAt : null,
    },
    logs: state.logs.slice(0, 40),
    updatedAt: state.updatedAt,
  }
}

/* ------------------------------------------------------------------ 设置 */

export function applySettings(state, patch) {
  const rejected = []
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return { rejected, changed: false }
  let changed = false

  for (const [key, raw] of Object.entries(patch)) {
    if (!(key in DEFAULT_SETTINGS)) { rejected.push(key); continue }
    if (key === 'personaPreset' || key === 'personaNote' || key === 'parenStyle') {
      state.settings[key] = String(raw ?? '')
      changed = true
      continue
    }
    if (key === 'inject') {
      state.settings.inject = raw !== false
      changed = true
      continue
    }
    if (key === 'bridge') {
      const value = String(raw ?? 'off')
      if (!BRIDGE_MODES.includes(value)) { rejected.push(key); continue }
      state.settings.bridge = value
      changed = true
      continue
    }
    const range = NUMERIC_SETTINGS[key]
    const parsed = Number(raw)
    if (!range || !Number.isFinite(parsed)) { rejected.push(key); continue }
    state.settings[key] = clamp(parsed, range[0], range[1])
    changed = true
  }

  return { rejected, changed }
}

export { MODES, MODE_KEYS, MINUTE, HOUR, DAY }
