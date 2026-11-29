import test from 'node:test'
import assert from 'node:assert/strict'

import {
  createState, hydrate, advance, toggleMode, touchZone, obey, climax,
  viewOf, applySettings, resetState,
  DEFAULT_SETTINGS,
} from '../lib/state.js'
import { promptOf, isEmpty } from '../lib/prompt.js'
import { climaxTypeOf, levelOf, ZONE_KEYS, CLIMAX_TYPES } from '../lib/zones.js'
import { MODE_KEYS, LATCH_PROGRESS } from '../lib/modes.js'

const T0 = Date.parse('2026-11-28T20:00:00+08:00')
const MIN = 60_000
const HOUR = 3_600_000

test('初始状态：四模式关闭、12 部位归零、高潮为 0', () => {
  const state = createState(T0)
  assert.deepEqual(Object.keys(state.modes).sort(), [...MODE_KEYS].sort())
  for (const key of MODE_KEYS) assert.equal(state.modes[key].on, false)
  for (const key of ZONE_KEYS) {
    assert.equal(state.zones[key].level, 0)
    assert.equal(state.zones[key].ecstasy, 0)
    assert.equal(state.zones[key].sensitivity, 0)
  }
  assert.equal(state.climax.total, 0)
  assert.equal(state.climax.armed, true)
  for (const type of CLIMAX_TYPES) assert.equal(state.climax.byType[type], 0)
  assert.deepEqual(state.settings, DEFAULT_SETTINGS)
})

test('关闭的模式随时间衰减，但不会掉成负数', () => {
  // 用「常识篡改」测：它是会衰减的（每小时 1.5）；麻痹不衰减，见下一条
  const state = createState(T0)
  state.modes.rewrite.progress = 60
  advance(state, T0 + 3 * HOUR)
  assert.ok(state.modes.rewrite.progress < 60, '常识篡改应该衰减')
  assert.ok(state.modes.rewrite.progress >= 0, '不应为负')

  // 单次 advance 最多推进 6 小时，要真的走完得分开推
  const long = createState(T0)
  long.modes.rewrite.progress = 10
  let at = T0
  for (let i = 0; i < 10; i += 1) {
    at += 6 * HOUR
    advance(long, at)
  }
  assert.equal(long.modes.rewrite.progress, 0)
})

test('麻痹不随时间衰减：身体被锁着不会自己松', () => {
  const state = createState(T0)
  state.modes.paralysis.on = true
  state.modes.paralysis.progress = 40
  advance(state, T0 + 8 * HOUR)
  assert.equal(state.modes.paralysis.progress, 40)
})

test('单次推进有上限：隔一年回来也不会顶爆', () => {
  const state = createState(T0)
  state.modes.heat.progress = 50
  state.modes.heat.on = false
  advance(state, T0 + 365 * 24 * HOUR)
  assert.ok(state.modes.heat.progress <= 50)
  assert.equal(state.modes.heat.progress, 0)
})

// 原先这里测「发情压催眠」的拮抗。四模式改成互斥后那种状态不可能出现，
// 拮抗逻辑已从 state.js 删除；互斥本身由 test/smoke.test.mjs 的「启动键互斥」覆盖。

test('催眠：idle → entering → latched → releasing → idle', () => {
  const state = createState(T0)
  let now = T0

  toggleMode(state, now, 'hypnosis', true)
  assert.equal(state.modes.hypnosis.stage, 'entering')

  state.modes.hypnosis.progress = LATCH_PROGRESS
  advance(state, now)
  assert.equal(state.modes.hypnosis.stage, 'latched')
  assert.ok(state.logs.some((log) => log.kind === 'latch'))

  now += 5 * MIN
  toggleMode(state, now, 'hypnosis', false)
  assert.equal(state.modes.hypnosis.stage, 'releasing')
  assert.ok(state.modes.hypnosis.sealedUntil > now)
  assert.ok(state.logs.some((log) => log.kind === 'memorySeal'))

  advance(state, state.modes.hypnosis.sealedUntil + 1)
  assert.equal(state.modes.hypnosis.stage, 'idle')
  assert.equal(state.modes.hypnosis.progress, 0)
})

test('latched 之后不再自然衰减', () => {
  const state = createState(T0)
  state.modes.hypnosis.on = true
  state.modes.hypnosis.stage = 'latched'
  state.modes.hypnosis.progress = 80
  advance(state, T0 + 5 * HOUR)
  assert.equal(state.modes.hypnosis.progress, 80)
})

test('服从推进度（不靠按钮）', () => {
  const state = createState(T0)
  toggleMode(state, T0, 'hypnosis', true)
  const before = state.modes.hypnosis.progress
  obey(state, T0, '去上课')
  assert.equal(state.modes.hypnosis.obedience, 1)
  assert.ok(state.modes.hypnosis.progress > before)
})

test('部位刺激会升等级，并且 level 与灵敏度一致', () => {
  const state = createState(T0)
  let now = T0
  for (let i = 0; i < 6; i += 1) {
    touchZone(state, now, 'nipple', 'penis')
    now += 1000
  }
  const zone = state.zones.nipple
  assert.ok(zone.sensitivity > 0)
  assert.equal(zone.level, levelOf(zone.sensitivity))
  assert.ok(state.logs.some((log) => log.kind === 'apply'))
})

test('发情开启时敏感度增幅更大（×1.8）', () => {
  const plain = createState(T0)
  touchZone(plain, T0, 'thigh', 'hand')

  const hot = createState(T0)
  toggleMode(hot, T0, 'heat', true)
  touchZone(hot, T0, 'thigh', 'hand')

  assert.ok(hot.zones.thigh.sensitivity > plain.zones.thigh.sensitivity)
})

test('高潮：计数、归类、解除 armed、抬高发情', () => {
  const state = createState(T0)
  toggleMode(state, T0, 'heat', true)
  state.zones.clitoris.sensitivity = 79
  const before = state.climax.total
  touchZone(state, T0, 'clitoris', 'vive')
  assert.equal(state.climax.total, before + 1)
  assert.equal(state.climax.byType.clitoris, 1)
  assert.equal(state.zones.clitoris.ecstasy, 1)
  assert.equal(state.climax.armed, false)
})

test('armed 防连击：冷却结束后不会立刻再高潮', () => {
  const state = createState(T0)
  toggleMode(state, T0, 'heat', true)
  state.modes.heat.progress = 100
  state.zones.gspot.sensitivity = 95
  touchZone(state, T0, 'gspot', 'penis')
  const total = state.climax.total
  assert.equal(state.climax.armed, false)

  // 时间过去很久，但 heat 还在高位 → armed 不应重新打开
  advance(state, T0 + 2 * HOUR)
  assert.equal(state.climax.armed, false)

  // 情欲退下来之后才重新开闸
  state.modes.heat.on = false
  state.modes.heat.progress = 20
  advance(state, T0 + 6 * HOUR)
  assert.equal(state.climax.armed, true)
  assert.equal(state.climax.total, total)
})

test('高潮把发情顶到满值时，永久被动生效', () => {
  const state = createState(T0)
  toggleMode(state, T0, 'heat', true)
  state.modes.heat.progress = 99
  state.zones.uterus.sensitivity = 90
  touchZone(state, T0, 'uterus', 'penis')
  assert.equal(state.modes.heat.permanent, true)
})

test('永久被动：关闭后只掉到 30', () => {
  const state = createState(T0)
  state.modes.heat.permanent = true
  state.modes.heat.on = false
  state.modes.heat.progress = 90
  advance(state, T0 + 20 * HOUR)
  assert.ok(Math.abs(state.modes.heat.progress - 30) < 0.5, `实际 ${state.modes.heat.progress}`)
})

test('非 critical 部位不产生高潮类型', () => {
  assert.equal(climaxTypeOf('buttock'), null)
  assert.equal(climaxTypeOf('nipple'), 'nipple')
  assert.equal(climaxTypeOf('gspot'), 'gspot')
})

test('被动高潮已移除：climax.passive 保持 0，不再有信息层触发', () => {
  const state = createState(T0)
  state.modes.hypnosis.on = true
  state.modes.hypnosis.stage = 'latched'
  state.modes.hypnosis.progress = 100
  // 模拟收到一百条消息：既然机制删了，被动计数不该涨
  for (let i = 0; i < 100; i += 1) advance(state, T0 + i * 1000)
  assert.equal(state.climax.passive, 0)
  assert.equal(state.climax.total, 0)
})

test('日志最多 80 条，最新在前', () => {
  const state = createState(T0)
  for (let i = 0; i < 120; i += 1) {
    touchZone(state, T0 + i, 'thigh', 'hand')
  }
  assert.equal(state.logs.length, 80)
  assert.ok(state.logs[0].at > state.logs[79].at)
})

test('设置：越界钳制、未知字段拒绝', () => {
  const state = createState(T0)
  const result = applySettings(state, { parenMax: 99, sealMinutes: -5, nonsense: 1 })
  assert.equal(state.settings.parenMax, 4)
  assert.equal(state.settings.sealMinutes, 0)
  assert.deepEqual(result.rejected, ['nonsense'])
})

test('重置会清空一切但保留设置默认值', () => {
  const state = createState(T0)
  toggleMode(state, T0, 'heat', true)
  touchZone(state, T0, 'nipple', 'hand')
  resetState(state, T0)
  assert.equal(state.climax.total, 0)
  assert.equal(state.modes.heat.on, false)
  assert.equal(state.zones.nipple.sensitivity, 0)
})

test('hydrate：坏数据不会炸，缺字段补默认', () => {
  const state = hydrate({ modes: { heat: { on: true, progress: 42 } } }, T0)
  assert.equal(state.modes.heat.on, true)
  assert.equal(state.modes.heat.progress, 42)
  assert.equal(state.modes.hypnosis.stage, 'idle')
  assert.equal(state.zones.nipple.level, 0)
})

test('提示词：全空时返回空串（装上但没用过，一个字不留）', () => {
  const state = createState(T0)
  assert.equal(isEmpty(state), true)
  assert.equal(promptOf(state, T0), '')
})

test('提示词：开启模式后带约束，且不出现台词', () => {
  const state = createState(T0)
  toggleMode(state, T0, 'paralysis', true)
  const text = promptOf(state, T0)
  assert.ok(text.length > 0)
  assert.ok(text.includes('麻痹') || text.includes('身体完全不能动'))
  assert.ok(text.includes('（'))
  // 不许有示范台词
  assert.ok(!text.includes('「'))
  assert.equal(isEmpty(state), false)
})

test('提示词：关掉 inject 立刻为空', () => {
  const state = createState(T0)
  toggleMode(state, T0, 'heat', true)
  state.settings.inject = false
  assert.equal(promptOf(state, T0), '')
})

test('提示词：超过 450 字会截断', () => {
  const state = createState(T0)
  for (const key of MODE_KEYS) {
    state.modes[key].on = true
    state.modes[key].progress = 70
  }
  state.modes.hypnosis.stage = 'latched'
  for (const key of ZONE_KEYS) {
    state.zones[key].sensitivity = 60
    state.zones[key].level = 3
  }
  const text = promptOf(state, T0)
  assert.ok(text.length <= 451, `长度 ${text.length}`)
})

test('提示词：封存窗口内出现失忆那句，过期后消失', () => {
  const state = createState(T0)
  toggleMode(state, T0, 'hypnosis', true)
  state.modes.hypnosis.progress = 70
  advance(state, T0 + MIN)
  toggleMode(state, T0 + 2 * MIN, 'hypnosis', false)
  const during = promptOf(state, T0 + 3 * MIN)
  assert.ok(during.includes('记不清'))
  const after = promptOf(state, state.modes.hypnosis.sealedUntil + 1)
  assert.ok(!after.includes('记不清'))
})

test('互斥：脏数据里同时开着多个模式，只留优先级最高的一个', () => {
  const state = hydrate({
    modes: {
      hypnosis: { on: true, progress: 50 },
      paralysis: { on: true, progress: 30 },
      heat: { on: true, progress: 20 },
    },
  }, T0)
  const live = MODE_KEYS.filter((key) => state.modes[key].on)
  assert.equal(live.length, 1)
  assert.equal(live[0], 'hypnosis')
})

test('互斥：提示词里只会出现一条模式约束', () => {
  const state = createState(T0)
  state.modes.hypnosis.on = true
  state.modes.hypnosis.progress = 70
  state.modes.hypnosis.stage = 'latched'
  state.modes.heat.on = true
  state.modes.heat.progress = 40
  const text = promptOf(state, T0)
  const hits = ['【唯命是从】', '【发情】', '【麻痹】', '【常识篡改】'].filter((tag) => text.includes(tag))
  assert.equal(hits.length, 1, `实际命中：${hits.join(',')}`)
})

test('视图：形状稳定，供前端直接用', () => {
  const state = createState(T0)
  toggleMode(state, T0, 'rewrite', true)
  const view = viewOf(state, T0)
  assert.equal(view.ok, true)
  assert.ok(view.modes.rewrite.on)
  assert.equal(typeof view.modes.hypnosis.stage, 'string')
  assert.equal(Object.keys(view.zones).length, 12)
  assert.ok(Array.isArray(view.logs))
  assert.equal(typeof view.climax.armed, 'boolean')
})
