/**
 * 四种模式的定义、阶段机、以及每一档「话会怎么变」。
 *
 * 这里只写「行为约束」，不写台词。怎么说由角色人设决定，
 * 模式负责的是「还剩下多少余地」。
 */

export const MODES = {
  hypnosis: {
    key: 'hypnosis',
    zh: '催眠',
    jp: '洗脳',
    accent: '#6fc3c9',
    decayPerHour: 4,
    base: 15,
    /** 打在傲娇的哪一层 */
    target: '自我表现',
  },
  paralysis: {
    key: 'paralysis',
    zh: '麻痹',
    jp: '金缚り',
    accent: '#9aa0a6',
    decayPerHour: 6,
    base: 15,
    target: '行动自由',
  },
  rewrite: {
    key: 'rewrite',
    zh: '常识篡改',
    jp: '常識改変',
    accent: '#a98ad0',
    decayPerHour: 1.5,
    base: 12,
    target: '否认这个动作',
  },
  heat: {
    key: 'heat',
    zh: '发情',
    jp: '発情',
    accent: '#e0836c',
    decayPerHour: 10,
    base: 18,
    target: '嘴硬的根基',
  },
}

export const MODE_KEYS = Object.keys(MODES)
export const MODE_LIST = Object.values(MODES)

export const HYPNOSIS_STAGES = ['idle', 'entering', 'latched', 'releasing']

const STAGE_LABELS = {
  idle: '未施加',
  entering: '起效中',
  latched: '唯命是从',
  releasing: '解除中',
}

export function stageLabel(stage) {
  return STAGE_LABELS[stage] || STAGE_LABELS.idle
}

/** 进入「唯命是从」的门槛：进度够高，且已经被安抚下来。 */
export const LATCH_PROGRESS = 60
export const LATCH_AROUSAL_MAX = 40

/** 被动高潮：只在「唯命是从」且进度足够时，按信息层事件概率触发。 */
export const PASSIVE_PROGRESS_MIN = 80
export const PASSIVE_RATE = 0.08

/** 模式名 → 短标签（面板徽标）。 */
export function modeLabel(key) {
  return MODES[key]?.zh || key
}

/**
 * 每一档的说话方式：说什么 / 怎么说 / 不要。
 * 只有「约束」，没有句子。傲娇底色在 persona.js 里叠。
 */
export const MODE_VOICE = {
  hypnosis_entering: {
    say: '脑子发空，反应慢半拍，还没完全服从。',
    how: '句子比平时短，接话会慢一拍。',
    dont: '不装作没事，也还没顺从到可以答应任何事。',
  },
  hypnosis_latched: {
    say: '意志被压住：答话极短、以照做为主。',
    how: '不再顶嘴、不再否认、不解释理由。说话方式仍照她本来的样子。',
    dont: '不把拒绝这一种反应拿出来用。',
  },
  paralysis: {
    say: '身体完全不能动，意识和羞耻感全保留。她会抗拒、会放狠话。',
    how: '台词否认的，括号里要给相反的证据。',
    dont: '不会顺从地应一声好。',
  },
  rewrite: {
    say: '她不认为这些事有什么异常，所以不需要被说服。',
    how: '态度可以是勉为其难、居高临下，也可以主动提要求。',
    dont: '不表现羞耻或抗拒。',
  },
  rewrite_reversed: {
    say: '她会反过来对你提要求，且不觉得这有什么不对。',
    how: '说得理所当然，不需要征得同意。',
    dont: '不解释自己为什么可以这样。',
  },
  heat: {
    say: '身体反应被放大：主动、索取、不掩饰。',
    how: '不需要被挑动就已进入状态。语气按她本来的性格走，只是不再藏住需求。',
    dont: '不装作不想要。',
  },
}

/**
 * 挑出要注入的那一条约束。
 *
 * 四种模式是互斥的（原作里它们是同一个 APP 的四个功能），正常情况只有一个 on；
 * 这里再兜一层：真遇到脏数据也只取优先级最高的那一个。
 */
export function activeVoices(state) {
  const order = ['hypnosis', 'paralysis', 'rewrite', 'heat']
  const key = order.find((name) => state.modes?.[name]?.on)
  if (!key) return []
  const m = state.modes
  if (key === 'hypnosis') {
    return [{
      mode: 'hypnosis',
      stage: m.hypnosis.stage,
      voice: m.hypnosis.stage === 'latched' ? MODE_VOICE.hypnosis_latched : MODE_VOICE.hypnosis_entering,
    }]
  }
  if (key === 'paralysis') return [{ mode: 'paralysis', voice: MODE_VOICE.paralysis }]
  if (key === 'rewrite') {
    return [{ mode: 'rewrite', voice: m.rewrite.reversed ? MODE_VOICE.rewrite_reversed : MODE_VOICE.rewrite }]
  }
  return [{ mode: 'heat', voice: MODE_VOICE.heat }]
}
