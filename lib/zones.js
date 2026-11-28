/**
 * 十二个部位的静态表。
 *
 * 字段：
 *   key       内部标识
 *   zh / jp   中文名 / 日文名（面板显示用）
 *   icon      assets/ 里的图标文件名
 *   critical  是否参与高潮归类（true 时高潮类型与 key 同名）
 */

export const ZONES = [
  { key: 'buttock',  zh: '臀部',     jp: '尻',        icon: 'icon_hand.png',      critical: false },
  { key: 'armpit',   zh: '腋下',     jp: '脇',        icon: 'icon_hand.png',      critical: false },
  { key: 'nipple',   zh: '乳头',     jp: '乳首',      icon: 'icon_draw.png',      critical: true  },
  { key: 'breast',   zh: '乳房',     jp: '乳房',      icon: 'icon_draw.png',      critical: false },
  { key: 'uterus',   zh: '子宫',     jp: '子宮',      icon: 'ZoneIcon_portio.png', critical: true },
  { key: 'other',    zh: '身体其他', jp: 'その他 体', icon: 'icon_hand.png',      critical: false },
  { key: 'thigh',    zh: '大腿内侧', jp: '内もも',    icon: 'icon_hand.png',      critical: false },
  { key: 'clitoris', zh: '阴蒂',     jp: 'クリトリス', icon: 'icon_vive.png',     critical: true  },
  { key: 'vagina',   zh: '阴道',     jp: '膣',        icon: 'icon_penis.png',     critical: true  },
  { key: 'anal',     zh: '肛门',     jp: 'アナル',    icon: 'icon_rotor.png',     critical: true  },
  { key: 'cervix',   zh: '宫颈',     jp: 'ポルチオ',  icon: 'ZoneIcon_portio.png', critical: false },
  { key: 'gspot',    zh: 'G点',      jp: 'Gスポット', icon: 'ZoneIcon_gspot.png', critical: true  },
]

export const ZONE_MAP = Object.fromEntries(ZONES.map((zone) => [zone.key, zone]))
export const ZONE_KEYS = ZONES.map((zone) => zone.key)

/** 六类高潮，顺序固定（面板与日志都按这个顺序排）。 */
export const CLIMAX_TYPES = ['nipple', 'clitoris', 'vagina', 'anal', 'gspot', 'uterus']

export const CLIMAX_LABELS = {
  nipple: '乳头高潮',
  clitoris: '阴蒂高潮',
  vagina: '阴道高潮',
  anal: '肛门高潮',
  gspot: 'G点高潮',
  uterus: '子宫高潮',
}

/** 七种施术手段。base 是单次灵敏度增量。 */
export const METHODS = {
  hand:   { key: 'hand',   zh: '手',     icon: 'icon_hand.png',  base: 6  },
  draw:   { key: 'draw',   zh: '画笔',   icon: 'icon_draw.png',  base: 8  },
  penis:  { key: 'penis',  zh: '插入',   icon: 'icon_penis.png', base: 12 },
  vive:   { key: 'vive',   zh: '振动棒', icon: 'icon_vive.png',  base: 10 },
  rotor:  { key: 'rotor',  zh: '跳蛋',   icon: 'icon_rotor.png', base: 9  },
  dennma: { key: 'dennma', zh: '电击',   icon: 'icon_dennma.png', base: 7 },
  cloth:  { key: 'cloth',  zh: '衣物',   icon: 'icon_cloth.png', base: 3  },
}

export const METHOD_KEYS = Object.keys(METHODS)
export const METHOD_LIST = Object.values(METHODS)

/** 部位 → 高潮类型；非 critical 部位返回 null。 */
export function climaxTypeOf(zoneKey) {
  const zone = ZONE_MAP[zoneKey]
  if (!zone || !zone.critical) return null
  return CLIMAX_TYPES.includes(zone.key) ? zone.key : null
}

/** 灵敏度 → 开发等级 0–5，每 20 点一级。 */
export function levelOf(sensitivity) {
  const value = Math.max(0, Math.min(100, Number(sensitivity) || 0))
  if (value < 20) return 0
  return Math.min(5, Math.floor(value / 20))
}

/** 全空状态：12 部位全 0。 */
export function emptyZones() {
  return Object.fromEntries(ZONE_KEYS.map((key) => [key, { level: 0, ecstasy: 0, sensitivity: 0, lastAt: 0 }]))
}
