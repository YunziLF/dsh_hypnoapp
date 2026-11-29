/**
 * 冒烟测试：不启动 DSH，用 mock ctx 跑一遍 apply()，
 * 验证 context 注册、路由注册、HTTP 契约、作用域判定。
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const HOME = mkdtempSync(join(tmpdir(), 'hypno-smoke-'))
process.env.DSH_HOME = HOME
mkdirSync(join(HOME, 'hypno-edu'), { recursive: true })
writeFileSync(join(HOME, 'hypno-edu', 'scope.json'), JSON.stringify({
  enabled: true,
  workspaces: ['D:\\DSH工作区\\工作台'],
  sessions: [],
  mode: 'any',
}))

const WORKDIR = 'D:\\DSH工作区\\工作台'
const url = `?cwd=${encodeURIComponent(WORKDIR)}`

function makeReq(method, path, body) {
  const payload = body === undefined ? [] : [Buffer.from(JSON.stringify(body))]
  return {
    method,
    url: path,
    socket: { remoteAddress: '127.0.0.1' },
    headers: {},
    setEncoding() {},
    destroy() {},
    on(event, fn) {
      if (event === 'data') for (const chunk of payload) fn(chunk)
      if (event === 'end') fn()
      return this
    },
  }
}

function makeRes() {
  return {
    statusCode: 0,
    headers: {},
    body: '',
    writeHead(status, headers) {
      this.statusCode = status
      Object.assign(this.headers, headers || {})
    },
    setHeader(key, value) { this.headers[key] = value },
    end(body) { this.body = body == null ? '' : String(body) },
  }
}

function makeCtx() {
  const contexts = []
  const routes = []
  const listeners = new Map()
  const disposers = []
  const services = new Map([
    ['webServer', {
      register(route) {
        routes.push(route)
        return () => {
          const index = routes.indexOf(route)
          if (index >= 0) routes.splice(index, 1)
        }
      },
      getOrigin() { return '' },
    }],
  ])

  const ctx = {
    get: (name) => services.get(name),
    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, [])
      listeners.get(event).push(fn)
      return () => {}
    },
    effect(fn) {
      const off = fn()
      if (typeof off === 'function') disposers.push(off)
      return off
    },
    inject(_deps, fn) { fn(ctx) },
    systemPrompt: {
      context(spec) {
        contexts.push(spec)
        return () => {}
      },
    },
  }
  return { ctx, contexts, routes, listeners, disposers, services }
}

const { apply } = await import('../index.js')

/** 每个用例都用同一套清理流程，断言失败也不会泄漏定时器。 */
async function withEnv(fn) {
  const env = makeCtx()
  apply(env.ctx)
  try {
    await fn(env)
  } finally {
    for (const dispose of env.disposers) {
      try { dispose() } catch {}
    }
  }
}

test('apply：注册兜底 context 与全部路由', async () => {
  await withEnv(async (env) => {
    assert.equal(env.routes.length, 9, `路由数量 ${env.routes.length}`)
    const paths = env.routes.map((route) => route.path)
    for (const path of [
      '/dsh-hypno-api/state', '/dsh-hypno-api/act', '/dsh-hypno-api/settings',
      '/dsh-hypno-api/scope', '/dsh-hypno-api/reset', '/dsh-hypno-api/bridge',
      '/dsh-hypno-api/art', '/dsh-hypno-api/targets', '/dsh-hypno-api/meta',
    ]) {
      assert.ok(paths.includes(path), `缺少 ${path}`)
    }
    const names = env.contexts.map((spec) => spec.name)
    assert.ok(names.includes('hypno-edu-global'))
    assert.equal(env.contexts[0].interpolate, false)
    assert.equal(typeof env.contexts[0].text(), 'string')
  })
})

test('HTTP：越界工作区照样能读，只是标 scoped=false', async () => {
  await withEnv(async (env) => {
    const state = env.routes.find((route) => route.path.endsWith('/state'))
    const res = makeRes()
    await state.handler(makeReq('GET', '/dsh-hypno-api/state?cwd=' + encodeURIComponent('D:\\别的目录')), res)
    // 面板要能打开，只是不影响回复 —— 不能拿 403 把界面挡死
    assert.equal(res.statusCode, 200)
    assert.equal(JSON.parse(res.body).scoped, false)

    const scopeRoute = env.routes.find((route) => route.path.endsWith('/scope'))
    const res2 = makeRes()
    await scopeRoute.handler(makeReq('GET', '/dsh-hypno-api/scope'), res2)
    assert.equal(res2.statusCode, 200)
    assert.equal(JSON.parse(res2.body).scoped, false)
  })
})

test('HTTP：命中工作区能读状态、能开关模式', async () => {
  await withEnv(async (env) => {
    const stateRoute = env.routes.find((route) => route.path.endsWith('/state'))
    const read = makeRes()
    await stateRoute.handler(makeReq('GET', `/dsh-hypno-api/state${url}`), read)
    assert.equal(read.statusCode, 200)
    const view = JSON.parse(read.body)
    assert.equal(view.ok, true)
    assert.equal(view.scoped, true)
    assert.equal(Object.keys(view.zones).length, 12)
    // meta 已经搬到 /meta，/state 里不该再有它
    assert.equal(view.meta, undefined, '/state 不应再带 meta')

    const act = env.routes.find((route) => route.path.endsWith('/act'))
    const write = makeRes()
    await act.handler(makeReq('POST', `/dsh-hypno-api/act${url}`, { kind: 'toggle', mode: 'hypnosis', on: true, strength: 3 }), write)
    assert.equal(write.statusCode, 200)
    const after = JSON.parse(write.body)
    assert.equal(after.modes.hypnosis.on, true)
    // 开催眠直接进「唯命是从」：进度一步推满，不再等门槛
    assert.equal(after.modes.hypnosis.stage, 'latched')
    assert.ok(after.modes.hypnosis.progress >= 60)
  })
})

test('HTTP：/targets 列出可选的会话目录', async () => {
  await withEnv(async (env) => {
    const targets = env.routes.find((route) => route.path.endsWith('/targets'))
    const res = makeRes()
    await targets.handler(makeReq('GET', '/dsh-hypno-api/targets'), res)
    assert.equal(res.statusCode, 200)
    const body = JSON.parse(res.body)
    assert.equal(body.ok, true)
    assert.ok(Array.isArray(body.workspaces))
    assert.equal(typeof body.current.inScope, 'boolean')
    // 每个条目都要能直接显示
    for (const item of body.workspaces) {
      assert.equal(typeof item.path, 'string')
      assert.equal(typeof item.label, 'string')
      assert.ok(Array.isArray(item.sessions))
    }
  })
})

test('路径编解码：会话目录名 ↔ 工作区路径', async () => {
  const { decodeWorkspaceName, encodeWorkspaceName } = await import('../lib/targets.js')
  const path = 'D:\\DSH工作区\\工作台'
  assert.equal(decodeWorkspaceName(encodeWorkspaceName(path)), path)
  assert.equal(decodeWorkspaceName('--D-DSH~5DE5~4F5C~533A-~5DE5~4F5C~53F0--'), path)
  assert.equal(decodeWorkspaceName('not-a-workspace'), '')
})

test('会话 id 归一化：带不带 session- 前缀算同一个', async () => {
  const { sessionKey, sessionInScope } = await import('../lib/scope.js')
  assert.equal(sessionKey('session-abc-123'), 'abc-123')
  assert.equal(sessionKey('abc-123'), 'abc-123')
  assert.equal(sessionKey('qq-dm-3481222068'), 'qq-dm-3481222068')
  // 名单里两种写法都能命中
  const scope = { enabled: true, workspaces: [], sessions: ['session-abc-123'], mode: 'any' }
  assert.equal(sessionInScope('abc-123', scope), true)
  assert.equal(sessionInScope('session-abc-123', scope), true)
  assert.equal(sessionInScope('abc-999', scope), false)
})

test('HTTP：启动键互斥——开一个会关掉别的', async () => {
  await withEnv(async (env) => {
    const act = env.routes.find((route) => route.path.endsWith('/act'))

    const first = makeRes()
    await act.handler(makeReq('POST', `/dsh-hypno-api/act${url}`, {
      kind: 'launch', modes: ['hypnosis'], strength: 4,
    }), first)
    assert.equal(first.statusCode, 200)
    const a = JSON.parse(first.body)
    assert.equal(a.modes.hypnosis.on, true)
    assert.ok(a.modes.hypnosis.progress > 0)

    // 换一个：催眠应当被自动解除
    const second = makeRes()
    await act.handler(makeReq('POST', `/dsh-hypno-api/act${url}`, {
      kind: 'launch', modes: ['paralysis'], strength: 3,
    }), second)
    const b = JSON.parse(second.body)
    assert.equal(b.modes.paralysis.on, true)
    assert.equal(b.modes.hypnosis.on, false, '互斥：旧模式应被关掉')
    assert.equal(b.modes.heat.on, false)

    const off = makeRes()
    await act.handler(makeReq('POST', `/dsh-hypno-api/act${url}`, {
      kind: 'launch', modes: ['paralysis'], on: false,
    }), off)
    assert.equal(JSON.parse(off.body).modes.paralysis.on, false)

    const bad = makeRes()
    await act.handler(makeReq('POST', `/dsh-hypno-api/act${url}`, { kind: 'launch', modes: [] }), bad)
    assert.equal(bad.statusCode, 400)
  })
})

test('HTTP：强制高潮记一笔', async () => {
  await withEnv(async (env) => {
    const act = env.routes.find((route) => route.path.endsWith('/act'))
    const res = makeRes()
    await act.handler(makeReq('POST', `/dsh-hypno-api/act${url}`, { kind: 'climax' }), res)
    assert.equal(res.statusCode, 200)
    const body = JSON.parse(res.body)
    assert.equal(body.climax.total, 1)
    assert.ok(body.logs.some((log) => log.kind === 'climax'))
  })
})

test('HTTP：/meta 返回静态表，带 etag 与缓存头', async () => {
  await withEnv(async (env) => {
    const meta = env.routes.find((route) => route.path.endsWith('/meta'))
    assert.ok(meta, '缺少 /meta 路由')

    const first = makeRes()
    meta.handler(makeReq('GET', '/dsh-hypno-api/meta'), first)
    assert.equal(first.statusCode, 200)
    const body = JSON.parse(first.body)
    assert.equal(body.zones.length, 12)
    assert.ok(body.methods.length >= 7)
    assert.ok(body.modes && body.personas)
    assert.ok(first.headers.etag, '应带 etag')
    assert.ok(String(first.headers['cache-control']).includes('max-age'), '应可缓存')

    // 带上 if-none-match 应当拿到 304
    const cached = {
      ...makeReq('GET', '/dsh-hypno-api/meta'),
      headers: { 'if-none-match': first.headers.etag },
    }
    const second = makeRes()
    meta.handler(cached, second)
    assert.equal(second.statusCode, 304)
    assert.equal(second.body, '')
  })
})

test('HTTP：/state 带 etag，状态没变时返回 304', async () => {
  await withEnv(async (env) => {
    const state = env.routes.find((route) => route.path.endsWith('/state'))
    const first = makeRes()
    await state.handler(makeReq('GET', `/dsh-hypno-api/state${url}`), first)
    assert.equal(first.statusCode, 200)
    const etag = first.headers.etag
    assert.ok(etag, '/state 应带 etag')

    // 同一状态再来一次：只要模式/部位/日志没动，就该 304
    const cached = { ...makeReq('GET', `/dsh-hypno-api/state${url}`), headers: { 'if-none-match': etag } }
    const second = makeRes()
    await state.handler(cached, second)
    assert.equal(second.statusCode, 304)
    assert.equal(second.body, '')

    // 改一下状态，指纹必须变
    const act = env.routes.find((route) => route.path.endsWith('/act'))
    const changed = makeRes()
    await act.handler(makeReq('POST', `/dsh-hypno-api/act${url}`, { kind: 'toggle', mode: 'heat', on: true }), changed)
    const third = { ...makeReq('GET', `/dsh-hypno-api/state${url}`), headers: { 'if-none-match': etag } }
    const after = makeRes()
    await state.handler(third, after)
    assert.equal(after.statusCode, 200, '状态变了就不该 304')
  })
})

test('HTTP：未知 mode / zone / method / kind 都是 400', async () => {
  await withEnv(async (env) => {
    const act = env.routes.find((route) => route.path.endsWith('/act'))
    for (const body of [
      { kind: 'toggle', mode: 'nope', on: true },
      { kind: 'touch', zone: 'nope', method: 'hand' },
      { kind: 'touch', zone: 'nipple', method: 'nope' },
      { kind: 'nope' },
    ]) {
      const res = makeRes()
      await act.handler(makeReq('POST', `/dsh-hypno-api/act${url}`, body), res)
      assert.equal(res.statusCode, 400, JSON.stringify(body))
    }
  })
})

test('HTTP：部位刺激与高潮链路', async () => {
  await withEnv(async (env) => {
    const act = env.routes.find((route) => route.path.endsWith('/act'))
    let res = makeRes()
    await act.handler(makeReq('POST', `/dsh-hypno-api/act${url}`, { kind: 'toggle', mode: 'heat', on: true, strength: 5 }), res)
    assert.equal(res.statusCode, 200)

    res = makeRes()
    await act.handler(makeReq('POST', `/dsh-hypno-api/act${url}`, { kind: 'touch', zone: 'clitoris', method: 'vive' }), res)
    assert.equal(res.statusCode, 200)
    const view = JSON.parse(res.body)
    assert.ok(view.zones.clitoris.sensitivity > 0)
    assert.ok(view.logs.some((log) => log.kind === 'apply'))
  })
})

test('HTTP：素材路由只放行白名单文件', async () => {
  await withEnv(async (env) => {
    const art = env.routes.find((route) => route.path.endsWith('/art'))
    const bad = makeRes()
    art.handler(makeReq('GET', `/dsh-hypno-api/art${url}&name=..%2Fpackage.json`), bad)
    assert.equal(bad.statusCode, 404)

    const good = makeRes()
    art.handler(makeReq('GET', `/dsh-hypno-api/art${url}&name=windowX3.png`), good)
    assert.equal(good.statusCode, 200)
    assert.ok(String(good.headers['content-type']).includes('image/png'))
  })
})

test('HTTP：设置与重置', async () => {
  await withEnv(async (env) => {
    const settings = env.routes.find((route) => route.path.endsWith('/settings'))
    const res = makeRes()
    await settings.handler(makeReq('POST', `/dsh-hypno-api/settings${url}`, { parenMax: 3, bridge: 'off', nonsense: 1 }), res)
    assert.equal(res.statusCode, 200)
    const view = JSON.parse(res.body)
    assert.equal(view.settings.parenMax, 3)
    assert.deepEqual(view.rejected, ['nonsense'])

    const reset = env.routes.find((route) => route.path.endsWith('/reset'))
    const res2 = makeRes()
    await reset.handler(makeReq('POST', `/dsh-hypno-api/reset${url}`, { confirm: true }), res2)
    assert.equal(res2.statusCode, 200)
    assert.equal(JSON.parse(res2.body).climax.total, 0)
  })
})

test('HTTP：可以把名单清空（不是错误，只是哪里都不生效）', async () => {
  await withEnv(async (env) => {
    const scopeRoute = env.routes.find((route) => route.path.endsWith('/scope'))
    const res = makeRes()
    await scopeRoute.handler(makeReq('POST', '/dsh-hypno-api/scope', {
      workspaces: [],
      sessions: [],
      enabled: true,
      mode: 'any',
    }), res)
    assert.equal(res.statusCode, 200, res.body)
    const body = JSON.parse(res.body)
    assert.equal(body.ok, true)
    assert.equal(body.warning, 'empty')
    assert.deepEqual(body.scope.workspaces, [])

    const state = env.routes.find((route) => route.path.endsWith('/state'))
    const after = makeRes()
    await state.handler(makeReq('GET', `/dsh-hypno-api/state${url}`), after)
    assert.equal(after.statusCode, 200)
    assert.equal(JSON.parse(after.body).scoped, false)
  })
})

test('HTTP：写作用域后会立刻按新名单判定', async () => {
  await withEnv(async (env) => {
    const scopeRoute = env.routes.find((route) => route.path.endsWith('/scope'))
    const res = makeRes()
    await scopeRoute.handler(makeReq('POST', '/dsh-hypno-api/scope', {
      workspaces: ['D:\\新工作区'],
      sessions: [],
      mode: 'any',
    }), res)
    assert.equal(res.statusCode, 200)

    const stateRoute = env.routes.find((route) => route.path.endsWith('/state'))
    const oldRes = makeRes()
    await stateRoute.handler(makeReq('GET', `/dsh-hypno-api/state${url}`), oldRes)
    assert.equal(oldRes.statusCode, 200)
    assert.equal(JSON.parse(oldRes.body).scoped, false, '旧工作区应已不在名单')

    const newRes = makeRes()
    await stateRoute.handler(makeReq('GET', '/dsh-hypno-api/state?cwd=' + encodeURIComponent('D:\\新工作区')), newRes)
    assert.equal(newRes.statusCode, 200)
    assert.equal(JSON.parse(newRes.body).scoped, true, '新工作区应在名单')
  })
})
