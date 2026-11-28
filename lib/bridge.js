/**
 * 与 dsh-emotion-engine 的桥。
 *
 * 只走 HTTP：不 import 它的模块、不读它的文件、不假设它的内部结构。
 * 面板没开或接口不通时静默降级，不影响本插件任何功能。
 */
const CACHE_MS = 15_000
const TIMEOUT_MS = 4000

let origin = ''
let lastRead = { at: 0, value: null }
let lastStatus = { enabled: false, ok: false, hormones: null, mapped: null }

export function configure(ctx) {
  try {
    origin = ctx.get('webServer')?.getOrigin?.() || ''
  } catch {
    origin = ''
  }
  return origin
}

export function readEnabled(settings) {
  return settings?.bridge === 'read' || settings?.bridge === 'readwrite'
}

export function writeEnabled(settings) {
  return settings?.bridge === 'readwrite'
}

/** 读激素。失败返回 null，不抛。 */
export async function readHormones(settings) {
  if (!readEnabled(settings)) {
    lastStatus = { ...lastStatus, enabled: false, ok: false }
    return null
  }
  const now = Date.now()
  if (now - lastRead.at < CACHE_MS) return lastRead.value
  lastRead = { at: now, value: null }
  if (!origin) return null

  try {
    const res = await fetch(`${origin}/dsh-emotion-api`, { signal: AbortSignal.timeout(TIMEOUT_MS) })
    if (!res.ok) return null
    const data = await res.json()
    const hormones = data?.state?.hormones
    if (!hormones || typeof hormones !== 'object') return null
    lastRead = { at: now, value: hormones }
    lastStatus = { enabled: true, ok: true, hormones, mapped: mappedGains(hormones) }
    return hormones
  } catch {
    lastStatus = { ...lastStatus, enabled: true, ok: false }
    return null
  }
}

/** 激素 → 本插件的增益系数。高于 50 才算增益。 */
export function mappedGains(hormones) {
  const n = (value) => Math.max(0, (Number(value) || 0) - 50) / 50
  const h = hormones || {}
  return {
    sensitivity: n(h.oxytocin) * 1.2 + n(h.dopamine) * 0.8,
    hypnosis: n(h.oxytocin) * 0.6 + n(h.serotonin) * 0.4 - n(h.cortisol) * 0.8,
    heat: n(h.dopamine) * 1.0,
    resistance: n(h.cortisol) * 0.6 - n(h.endorphin) * 0.4,
    global: (Number(h.melatonin) || 0) > 60 ? 0.7 : 1,
  }
}

/** 把本插件的事件写回激素。返回 'ok' | 'unsupported' | 'off'。 */
export async function pushEvent(settings, eventName, delta) {
  if (!writeEnabled(settings)) return 'off'
  if (!origin) return 'off'

  const precise = { action: 'delta', delta, cause: eventName }
  try {
    const res = await fetch(`${origin}/dsh-emotion-api`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(precise),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (res.ok) return 'ok'
    if (res.status !== 400) return 'off'
  } catch {
    return 'off'
  }

  // 对方不认 delta：回落到四个 poke 动作
  const fallback = {
    hypnosisLatched: 'praise',
    paralysisTouch: 'pat',
    rewriteApply: 'praise',
    heatApply: 'hug',
    climax: 'hug',
    passiveClimax: 'hug',
  }[eventName]
  if (!fallback) return 'unsupported'
  try {
    const res = await fetch(`${origin}/dsh-emotion-api`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: fallback }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return res.ok ? 'ok' : 'unsupported'
  } catch {
    return 'unsupported'
  }
}

export function status(settings) {
  return {
    enabled: readEnabled(settings),
    ok: lastStatus.ok === true,
    origin: origin || null,
    hormones: lastStatus.hormones,
    mapped: lastStatus.mapped,
  }
}

/** 事件 → 激素增量表（精确模式用）。 */
export const EVENT_DELTAS = {
  hypnosisLatched: { oxytocin: 6, cortisol: -4 },
  paralysisTouch: { endorphin: 3, adrenaline: -4 },
  rewriteApply: { serotonin: 3, cortisol: -2 },
  heatApply: { dopamine: 8, oxytocin: 5, adrenaline: 3 },
  climax: { dopamine: 12, oxytocin: 8, endorphin: 6 },
  passiveClimax: { dopamine: 9, oxytocin: 6 },
}
