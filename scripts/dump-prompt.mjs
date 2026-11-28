#!/usr/bin/env node
/**
 * 不启动 DSH，直接看「这一轮会被注入什么」。
 *
 *   node scripts/dump-prompt.mjs                 取第一个档案
 *   node scripts/dump-prompt.mjs --key ws:d:\...  指定档案
 *   node scripts/dump-prompt.mjs --list           列出所有档案
 *
 * 关掉 inject 或全空时应当输出空行——那是正确行为，不是 bug。
 */
import { readFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import { hydrate } from '../lib/state.js'
import { promptOf, isEmpty } from '../lib/prompt.js'

const HOME = process.env.DSH_HOME || join(homedir(), '.dsh')
const FILE = join(HOME, 'hypno-edu', 'state.json')

const args = process.argv.slice(2)
const listOnly = args.includes('--list')
const keyIndex = args.indexOf('--key')
const wantedKey = keyIndex >= 0 ? args[keyIndex + 1] : ''

if (!existsSync(FILE)) {
  console.error(`没有状态文件：${FILE}`)
  console.error('先在 DSH 里用一次面板，或手动建一个空档案。')
  process.exit(1)
}

const raw = JSON.parse(readFileSync(FILE, 'utf8').replace(/^\uFEFF/, ''))
const profiles = raw?.profiles && typeof raw.profiles === 'object' ? raw.profiles : {}
const keys = Object.keys(profiles)

if (keys.length === 0) {
  console.log('（没有档案）')
  process.exit(0)
}

if (listOnly) {
  for (const key of keys) {
    const p = hydrate(profiles[key])
    const on = Object.entries(p.modes).filter(([, m]) => m.on).map(([k]) => k)
    console.log(`${key}\t${isEmpty(p) ? '空' : '有状态'}\t模式：${on.join(',') || '无'}`)
  }
  process.exit(0)
}

const key = wantedKey && profiles[wantedKey] ? wantedKey : keys[0]
const profile = hydrate(profiles[key])
const text = promptOf(profile, Date.now())

console.log(`# 档案：${key}`)
console.log(`# 设置：inject=${profile.settings.inject} paren=${profile.settings.parenStyle} max=${profile.settings.parenMax}`)
console.log(`# 长度：${text.length} 字`)
console.log('--- 8< ---')
console.log(text || '（空：这一轮不会注入任何内容）')
console.log('--- 8< ---')
