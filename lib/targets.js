/**
 * 枚举「可以选的工作区和会话」。
 *
 * DSH 把会话落在 $DSH_HOME/sessions/<编码后的工作区>/<会话 id>/，
 * 目录名是工作区路径的编码：
 *   D:\DSH工作区\工作台  →  --D-DSH~5DE5~4F5C~533A-~5DE5~4F5C~53F0--
 *     · 非 ASCII 转 UTF-8 的 ~XXXX
 *     · 反斜杠转 -
 *     · 两头各加 -- 包起来
 *
 * 这里不去问 DSH 要名单，直接读目录——不依赖任何服务，也不会因为服务缺失而失效。
 */
import { readdirSync, statSync, existsSync } from 'node:fs'
import { join } from 'node:path'

/** 把目录名解码回 Windows 路径；解不出来就返回空串。 */
export function decodeWorkspaceName(name) {
  const raw = String(name || '')
  if (!raw.startsWith('--') || !raw.endsWith('--')) return ''
  const inner = raw.slice(2, -2)
  if (!inner) return ''
  const decoded = inner.replace(/~([0-9A-Fa-f]{4})/g, (_match, hex) => String.fromCharCode(parseInt(hex, 16)))
  const dash = decoded.indexOf('-')
  if (dash <= 0) return ''
  const drive = decoded.slice(0, dash)
  if (!/^[A-Za-z]$/.test(drive)) return ''
  const rest = decoded.slice(dash + 1).split('-').join('\\')
  return `${drive.toUpperCase()}:\\${rest}`
}

/** 反向编码，用于把路径对回目录（仅用于展示与匹配，不写盘）。 */
export function encodeWorkspaceName(path) {
  const value = String(path || '')
  let out = ''
  for (const char of value) {
    const code = char.codePointAt(0)
    if (char === ':') continue
    if (char === '\\' || char === '/') { out += '-'; continue }
    if (code < 128) { out += char; continue }
    out += `~${code.toString(16).toUpperCase().padStart(4, '0')}`
  }
  return `--${out}--`
}

function safeStat(target) {
  try { return statSync(target) } catch { return null }
}

function listDir(target) {
  try { return readdirSync(target, { withFileTypes: true }) } catch { return [] }
}

/**
 * 返回候选目标：
 *   { workspaces: [{ path, name, sessions: [{ id, lastActiveAt }] }] }
 * 按最近活跃时间倒序。
 */
export function listTargets(home) {
  const root = join(home, 'sessions')
  if (!existsSync(root)) return { workspaces: [] }

  const workspaces = []
  for (const entry of listDir(root)) {
    if (!entry.isDirectory()) continue
    const path = decodeWorkspaceName(entry.name)
    if (!path) continue
    const dir = join(root, entry.name)
    const sessions = []
    let latest = safeStat(dir)?.mtimeMs || 0

    for (const child of listDir(dir)) {
      if (!child.isDirectory()) continue
      const childDir = join(dir, child.name)
      const files = listDir(childDir)
      const hasSession = files.some((file) => file.name.startsWith('session.') || file.name.endsWith('.jsonl') || file.name.endsWith('.zstd'))
      if (!hasSession) continue
      // 用会话文件本身的时间：目录 mtime 不随内容变化，靠它排序会一直停在建目录那天
      let mtime = safeStat(childDir)?.mtimeMs || 0
      for (const file of files) {
        const stamped = safeStat(join(childDir, file.name))?.mtimeMs || 0
        if (stamped > mtime) mtime = stamped
      }
      if (mtime > latest) latest = mtime
      sessions.push({ id: child.name, lastActiveAt: Math.round(mtime) })
    }

    sessions.sort((a, b) => b.lastActiveAt - a.lastActiveAt)
    workspaces.push({ path, name: entry.name, sessions, lastActiveAt: Math.round(latest) })
  }

  workspaces.sort((a, b) => b.lastActiveAt - a.lastActiveAt)
  return { workspaces }
}
