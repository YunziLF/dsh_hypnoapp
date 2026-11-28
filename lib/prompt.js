/**
 * 提示词拼装。
 *
 * 五段：底色 → 状态约束 → 括号公约 → 记忆封存 → 敏感带快照。
 * 硬上限 450 字，超了从第三段开始截。
 *
 * 规矩：只写「能做什么、不能做什么」，不写台词。
 */
import { baselineOf } from './persona.js'
import { activeVoices } from './modes.js'
import { ZONES, ZONE_MAP } from './zones.js'

const MAX_CHARS = 450
const TOP_ZONES = 2

/** 四模式全关、部位全 0、高潮 0、且没有封存窗口 → 什么都不该出现。 */
export function isEmpty(profile, now = Date.now()) {
  if (!profile) return true
  const anyMode = Object.values(profile.modes || {}).some((mode) => mode && mode.on)
  if (anyMode) return false
  const hypnosis = profile.modes?.hypnosis
  if (hypnosis?.stage === 'releasing' && hypnosis.sealedUntil > now) return false
  const anyZone = Object.values(profile.zones || {}).some((zone) => zone && (zone.level > 0 || zone.sensitivity > 0 || zone.ecstasy > 0))
  if (anyZone) return false
  return !(profile.climax && profile.climax.total > 0)
}

function parenPair(style) {
  const raw = String(style || '（）')
  if (raw === '**') return ['**', '**']
  if (raw === '【】' || raw === '【 】') return ['【', '】']
  if (raw === '()' || raw === '（ ）') return ['（', '）']
  // 任意两字符都按左右拆
  const chars = [...raw]
  if (chars.length >= 2) return [chars[0], chars[chars.length - 1]]
  return ['（', '）']
}

function topZones(profile, limit = TOP_ZONES) {
  return ZONES
    .map((zone) => ({ key: zone.key, zh: zone.zh, value: profile.zones?.[zone.key] || { level: 0, sensitivity: 0 } }))
    .filter((item) => item.value.level > 0 || item.value.sensitivity > 0)
    .sort((a, b) => (b.value.sensitivity - a.value.sensitivity) || (b.value.level - a.value.level))
    .slice(0, limit)
}

/**
 * 生成注入文本。返回空串表示「这一轮什么都不加」。
 */
export function promptOf(profile, now = Date.now()) {
  if (!profile) return ''
  if (profile.settings?.inject === false) return ''
  if (isEmpty(profile, now)) return ''

  const parts = []

  const baseline = baselineOf(profile.settings)
  if (baseline) parts.push(baseline)

  const voices = activeVoices(profile)
  for (const item of voices) {
    const v = item.voice
    parts.push(`【${labelOf(item.mode, item.stage)}】${v.say}${v.how}${v.dont}`)
  }

  const [left, right] = parenPair(profile.settings?.parenStyle)
  const max = Math.max(1, Math.min(4, Number(profile.settings?.parenMax) || 2))
  parts.push(`回复里用${left}${right}括住 1~${max} 处身体状态描写，插在台词之间；只写身体和感觉，不写数值、不写镜头。`)

  const hypnosis = profile.modes?.hypnosis
  if (hypnosis?.stage === 'releasing' && hypnosis.sealedUntil > now) {
    parts.push('刚才那段时间她记不清了，只知道身上留着痕迹。')
  }

  const top = topZones(profile)
  if (top.length) {
    parts.push(`眼下最有反应的是：${top.map((item) => `${item.zh} Lv.${item.value.level}`).join('、')}。`)
  }

  return clip(parts)
}

function labelOf(modeKey, stage) {
  if (modeKey === 'hypnosis') {
    return stage === 'latched' ? '唯命是从' : '催眠'
  }
  const map = { paralysis: '麻痹', rewrite: '常识篡改', heat: '发情' }
  return map[modeKey] || modeKey
}

/** 超长时优先砍掉后段，保住底色与状态。 */
function clip(parts) {
  let text = parts.join('\n\n')
  if (text.length <= MAX_CHARS) return text
  const kept = []
  for (const part of parts) {
    const candidate = [...kept, part].join('\n\n')
    if (candidate.length > MAX_CHARS) break
    kept.push(part)
  }
  text = kept.join('\n\n')
  if (text.length > MAX_CHARS) text = `${text.slice(0, MAX_CHARS - 1)}…`
  return text
}

/** 面板用：某个部位的中文名。 */
export function zoneName(key) {
  return ZONE_MAP[key]?.zh || key
}
