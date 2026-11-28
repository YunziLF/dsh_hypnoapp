/**
 * 人设层：只给「底色」，不给台词。
 *
 * 插件不认识别处的人设，也不去读它；这里只是声明一句倾向，
 * 防止模型被模式描述带成另一个性格。
 */

export const PERSONA_PRESETS = {
  tsundere: {
    key: 'tsundere',
    label: '傲娇',
    baseline: '她的底子是傲娇：嘴上不认、行动相反、被戳中就慌。下面的状态只在这层底子上加压，不换性格。',
  },
  gentle: {
    key: 'gentle',
    label: '温柔',
    baseline: '她的底子是温柔：顺着人、不主动、容易害羞。下面的状态只在这层底子上加压，不换性格。',
  },
  cold: {
    key: 'cold',
    label: '冷淡',
    baseline: '她的底子是冷淡：话少、克制，抗拒表现为沉默。下面的状态只在这层底子上加压，不换性格。',
  },
  custom: {
    key: 'custom',
    label: '自定义',
    baseline: '',
  },
}

export const PERSONA_KEYS = Object.keys(PERSONA_PRESETS)

/** 取出要注入的底色那一行；自定义时用 settings 里的一句话。 */
export function baselineOf(settings) {
  const key = settings?.personaPreset || 'tsundere'
  if (key === 'custom') {
    const note = String(settings?.personaNote || '').trim()
    return note ? `她的底子是：${note}` : ''
  }
  return PERSONA_PRESETS[key]?.baseline || PERSONA_PRESETS.tsundere.baseline
}

export function personaLabel(key) {
  return PERSONA_PRESETS[key]?.label || PERSONA_PRESETS.tsundere.label
}
