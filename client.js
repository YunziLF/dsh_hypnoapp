window.__ModuleLoader__.load({
  id: 'dsh-hypno-edu',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'dsh-hypno-edu'
    const API = '/dsh-hypno-api'
    const POLL_MS = 5000
    const TARGETS_MS = 30_000

    /* 文案表：chunk 只收 tr 函数，不各存一份 */
    const zh = {
      'panel.title': '催眠教育', 'panel.subtitle': '四种模式 · 十二处', 'sidebar.label': '催眠教育', 'tab.overview': '总览', 'tab.zones': '部位', 'tab.logs': '日志', 'tab.settings': '设置', 'mode.hypnosis': '催眠',
      'mode.paralysis': '麻痹', 'mode.rewrite': '常识篡改', 'mode.heat': '发情', 'mode.on': '进行中', 'mode.off': '未施加', 'mode.enter': '施加', 'mode.exit': '解除', 'launch.hint': '四种模式互斥：点一个，再按下面的圆钮启动',
      'launch.pick': '还没选模式', 'launch.done': '已启动', 'launch.climax': '强制高潮', 'launch.climaxDone': '高潮了', 'tip.hypnosis': '弱化意识，使其听从任何指示', 'tip.paralysis': '保留意识的情况下控制身体的行动', 'tip.rewrite': '篡改替换对常识的认识', 'tip.heat': '将身体和意识都变得淫乱',
      'stage.idle': '未施加', 'stage.entering': '起效中', 'stage.latched': '唯命是从', 'stage.releasing': '解除中', 'zones.inside': '剖面', 'zones.level': 'Lv', 'zones.ecstasy': '高潮', 'zones.sensitivity': '灵敏度',
      'zones.pick': '选一个部位', 'zones.method': '手段', 'zones.hit': '刺激', 'logs.empty': '还没有记录', 'logs.all': '全部', 'log.apply': '施术', 'log.modeOn': '开始', 'log.modeOff': '关闭', 'log.latch': '进入唯命是从',
      'log.levelUp': '等级提升', 'log.climax': '高潮', 'log.passiveClimax': '被动高潮', 'log.memorySeal': '记忆封存', 'log.decay': '消退', 'log.manual': '操作', 'time.just': '刚刚', 'time.min': '分钟前',
      'time.hour': '小时前', 'time.day': '天前', 'settings.scope': '生效范围', 'settings.currentTarget': '当前对话', 'settings.workspace': '工作区', 'settings.session': '会话', 'settings.inScope': '已在生效范围内', 'settings.outScope': '还没加进名单，现在不生效',
      'settings.useCurrentWorkspace': '只对当前工作区生效', 'settings.useCurrentSession': '只对当前会话生效', 'settings.scopeWorkspaces': '生效的工作区', 'settings.scopeSessions': '生效的对话', 'settings.workspacesHint': '勾上后，这个工作区里的所有对话都会受影响', 'settings.sessionsHint': '只对这几个对话生效；和工作区是「或」的关系', 'settings.checked': '已勾', 'settings.currentBadge': '当前',
      'settings.refresh': '刷新清单', 'settings.dead': '没活着', 'settings.sessionsUnit': '个会话', 'settings.live': '活跃中', 'settings.archived': '已归档', 'settings.on': '生效中', 'settings.scopeEnabled': '总开关', 'settings.modeAny': '命中任一即可',
      'settings.modeAll': '两边都要命中', 'settings.noWorkspaces': '还没读到任何工作区：先在 DSH 里打开过一次对话', 'settings.noSessions': '还没有会话记录', 'settings.manual': '当前名单', 'settings.manualHint': '这是勾选结果；直接改文件也可以：~/.dsh/hypno-edu/scope.json', 'settings.emptyScope': '已保存：名单是空的，现在哪里都不生效', 'settings.persona': '人设底色', 'settings.paren': '括号样式',
      'settings.parenMax': '每轮描写条数', 'settings.sealMinutes': '记忆封存（分钟）', 'settings.inject': '注入提示词', 'settings.bridge': '激素桥', 'settings.save': '保存设置', 'settings.saved': '已保存', 'settings.reset': '全部重置', 'settings.resetConfirm': '再点一次确认重置',
      'settings.embedHint': '四个模式、十二处敏感带，以及它们怎么影响对话', 'bridge.off': '关闭', 'bridge.read': '只读', 'bridge.readwrite': '读写', 'state.notInScope': '当前对话还没加进名单：面板可以照常看，但不会影响回复', 'state.outOfScope': '这个工作区/会话不在生效范围内', 'state.addCurrent': '把当前工作区加进去', 'state.added': '已加入生效范围',
      'state.noCurrent': '还没读到当前工作区：先在 DSH 里发一条消息', 'state.error': '读不到状态',
    }

    const en = {
      'panel.title': 'Hypno Education', 'panel.subtitle': 'four modes · twelve zones', 'sidebar.label': 'Hypno Education', 'tab.overview': 'Overview', 'tab.zones': 'Zones', 'tab.logs': 'Logs', 'tab.settings': 'Settings', 'mode.hypnosis': 'Hypnosis',
      'mode.paralysis': 'Paralysis', 'mode.rewrite': 'Rewrite', 'mode.heat': 'Heat', 'mode.on': 'active', 'mode.off': 'idle', 'mode.enter': 'Apply', 'mode.exit': 'Release', 'launch.hint': 'Modes are exclusive: pick one, then press the round button',
      'launch.pick': 'no mode picked', 'launch.done': 'started', 'launch.climax': 'Force climax', 'launch.climaxDone': 'climax', 'tip.hypnosis': 'Weaken her awareness so she follows any instruction', 'tip.paralysis': 'Freeze the body while keeping the mind awake', 'tip.rewrite': 'Rewrite what she takes for granted', 'tip.heat': 'Make body and mind equally lewd',
      'stage.idle': 'idle', 'stage.entering': 'taking hold', 'stage.latched': 'obedient', 'stage.releasing': 'releasing', 'zones.inside': 'Cross-section', 'zones.level': 'Lv', 'zones.ecstasy': 'climax', 'zones.sensitivity': 'sensitivity',
      'zones.pick': 'Pick a zone', 'zones.method': 'Method', 'logs.empty': 'nothing yet', 'logs.all': 'all', 'log.apply': 'touch', 'log.modeOn': 'on', 'log.modeOff': 'off', 'log.latch': 'latched',
      'log.levelUp': 'level up', 'log.climax': 'climax', 'log.passiveClimax': 'passive climax', 'log.memorySeal': 'sealed', 'log.decay': 'faded', 'log.manual': 'manual', 'time.just': 'just now', 'time.min': 'min ago',
      'time.hour': 'h ago', 'time.day': 'd ago', 'settings.scope': 'Scope', 'settings.currentTarget': 'This conversation', 'settings.workspace': 'Workspace', 'settings.session': 'Session', 'settings.inScope': 'in scope', 'settings.outScope': 'not in scope yet',
      'settings.useCurrentWorkspace': 'Only this workspace', 'settings.useCurrentSession': 'Only this session', 'settings.scopeWorkspaces': 'Workspaces', 'settings.scopeSessions': 'Conversations', 'settings.workspacesHint': 'every chat inside these folders is affected', 'settings.sessionsHint': 'only these chats; OR-ed with the workspace list', 'settings.checked': 'checked', 'settings.currentBadge': 'current',
      'settings.refresh': 'Refresh', 'settings.dead': 'offline', 'settings.sessionsUnit': 'sessions', 'settings.live': 'live', 'settings.archived': 'archived', 'settings.on': 'active', 'settings.scopeEnabled': 'Master switch', 'settings.modeAny': 'any match',
      'settings.modeAll': 'both required', 'settings.noWorkspaces': 'No workspace yet - open a chat in DSH once', 'settings.noSessions': 'no sessions yet', 'settings.manual': 'Current list', 'settings.manualHint': 'Result of the checkboxes; you can also edit ~/.dsh/hypno-edu/scope.json', 'settings.emptyScope': 'saved: the list is empty, nothing is in scope now', 'settings.persona': 'Persona', 'settings.paren': 'Parenthesis',
      'settings.parenMax': 'Body notes per reply', 'settings.sealMinutes': 'Seal minutes', 'settings.inject': 'Inject prompt', 'settings.bridge': 'Hormone bridge', 'settings.save': 'Save', 'settings.saved': 'saved', 'settings.reset': 'Reset all', 'settings.resetConfirm': 'tap again to confirm',
      'settings.embedHint': 'Four modes, twelve zones, and how they bend the conversation', 'bridge.off': 'off', 'bridge.read': 'read', 'bridge.readwrite': 'read/write', 'state.notInScope': 'Not in scope: the panel still works, it just will not touch replies', 'state.outOfScope': 'This workspace/session is out of scope', 'state.addCurrent': 'Add this workspace', 'state.added': 'added to scope',
      'state.noCurrent': 'No current workspace yet - send a message in DSH first', 'state.error': 'Cannot read state',
    }

    /* 请求器 */
    const boot = (typeof window !== 'undefined' && window.__DSH_HYPNO_EDU__) || {}
    let backendCwd = ''

    function apiQuery(extra) {
      const parts = []
      const base = String(boot.query || '')
      if (base) parts.push(base.replace(/^\?/, ''))
      if (backendCwd) parts.push(`cwd=${encodeURIComponent(backendCwd)}`)
      if (extra && extra.session) parts.push(`session=${encodeURIComponent(extra.session)}`)
      return parts.length ? `?${parts.join('&')}` : ''
    }

    async function call(pathname, init) {
      const res = await fetch(`${boot.base || API}${pathname}${apiQuery()}`, { cache: 'no-store', ...init })
      const text = await res.text()
      let data = null
      try { data = text ? JSON.parse(text) : null } catch { data = null }
      return { status: res.status, ok: res.ok, data }
    }

    function artUrl(name) {
      const q = []
      if (boot.query) q.push(String(boot.query).replace(/^\?/, ''))
      if (backendCwd) q.push(`cwd=${encodeURIComponent(backendCwd)}`)
      q.push(`name=${encodeURIComponent(name)}`)
      return `${boot.base || API}/art?${q.join('&')}`
    }

    const post = (pathname, body) => call(pathname, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}),
    })

    function ago(t, tr) {
      if (!t) return '—'
      const ms = Date.now() - t
      if (ms < 60_000) return tr('time.just')
      if (ms < 3_600_000) return `${Math.floor(ms / 60_000)} ${tr('time.min')}`
      if (ms < 86_400_000) return `${Math.floor(ms / 3_600_000)} ${tr('time.hour')}`
      return `${Math.floor(ms / 86_400_000)} ${tr('time.day')}`
    }

    /* 包内 chunk：每个 chunk 的样式只插一次 */
    function injectStyle(id, css) {
      if (!css || typeof document === 'undefined') return
      if (document.querySelector(`style[data-plugin-css="${id}"]`)) return
      const el = document.createElement('style')
      el.setAttribute('data-plugin', NS)
      el.setAttribute('data-plugin-css', id)
      el.textContent = css
      document.head.appendChild(el)
    }

    const chunkCache = Object.create(null)
    function loadChunk(file) {
      if (chunkCache[file]) return Promise.resolve(chunkCache[file])
      return require.async(`./${file}`).then((mod) => {
        injectStyle(file, mod.css)
        chunkCache[file] = mod
        return mod
      })
    }

    const StageLazy = React.lazy(async () => ({ default: (await loadChunk('client.stage.js')).StageOverview }))
    const ZonesLazy = React.lazy(async () => ({ default: (await loadChunk('client.zones.js')).Zones }))
    const LogsLazy = React.lazy(async () => ({ default: (await loadChunk('client.logs.js')).Logs }))
    const SettingsLazy = React.lazy(async () => ({ default: (await loadChunk('client.settings.js')).Settings }))
    const SettingsSectionLazy = React.lazy(async () => ({ default: (await loadChunk('client.settings.js')).SettingsSection }))
    const suspend = (node) => h(React.Suspense, { fallback: h('div') }, node)

    /* 静态表：整个会话只取一次，之后放模块级缓存 */
    let metaCache = null
    function loadMeta() {
      if (metaCache) return Promise.resolve(metaCache)
      return call('/meta')
        .then((res) => {
          if (res.ok && res.data) metaCache = res.data
          return metaCache
        })
        .catch(() => null)
    }

    /* 状态：带 if-none-match，没变就 304，不动 state */
    let stateEtag = null

    /* 状态 */
    function usePanel({ light = false } = {}) {
      const [view, setView] = React.useState(null)
      const [scope, setScope] = React.useState(null)
      const [targets, setTargets] = React.useState(null)
      const [meta, setMeta] = React.useState(metaCache)
      const [error, setError] = React.useState(false)
      const [flash, setFlash] = React.useState('')
      const alive = React.useRef(true)
      const flashTimer = React.useRef(null)
      const hasData = React.useRef(false)   // 没数据时不许 304，否则新挂载的组件会一直空白

      const refresh = React.useCallback(async () => {
        try {
          const headers = stateEtag && hasData.current ? { 'if-none-match': stateEtag } : {}
          const res = await fetch(`${boot.base || API}/state${apiQuery()}`, { cache: 'no-store', headers })
          if (res.status === 304) {
            if (!hasData.current) { stateEtag = null; return refresh() }
            return
          }
          const tag = res.headers.get('etag')
          if (tag) stateEtag = tag
          if (!alive.current) return
          const data = await res.json().catch(() => null)
          if (res.ok && data && data.ok) {
            setView(data); hasData.current = true; setError(false)
          } else if (res.status === 403) {
            setView(null); hasData.current = false; setError(false)
          } else {
            setError(true)
          }
        } catch {
          if (alive.current) setError(true)
        }
      }, [])

      const loadScope = React.useCallback(async () => {
        try {
          const res = await call('/scope')
          if (alive.current && res.ok && res.data) setScope(res.data)
        } catch {}
      }, [])

      const loadTargets = React.useCallback(async () => {
        try {
          const res = await call('/targets')
          if (alive.current && res.ok && res.data) setTargets(res.data)
        } catch {}
      }, [])

      React.useEffect(() => {
        alive.current = true
        loadMeta().then((value) => { if (value && alive.current) setMeta(value) })

        let timer = null
        // 轻量模式（比如输入框上方那条）只看状态，连作用域和会话列表都不碰
        const poll = () => { refresh(); if (!light) loadScope() }
        const start = () => { if (!timer) timer = setInterval(poll, POLL_MS) }
        const stop = () => { if (timer) { clearInterval(timer); timer = null } }

        const onVisible = () => {
          if (document.hidden) { stop(); return }   // 切到后台就彻底停下
          poll()                                     // 回前台先补一次，再恢复节奏
          start()
        }
        if (!document.hidden) { poll(); start() }
        document.addEventListener('visibilitychange', onVisible)

        return () => {
          alive.current = false
          stop()
          document.removeEventListener('visibilitychange', onVisible)
          if (flashTimer.current) clearTimeout(flashTimer.current)
        }
      }, [refresh, loadScope, light])

      const say = React.useCallback((text) => {
        setFlash(text)
        if (flashTimer.current) clearTimeout(flashTimer.current)
        flashTimer.current = setTimeout(() => { if (alive.current) setFlash('') }, 1800)
      }, [])

      return { view, setView, scope, targets, meta, error, flash, say, refresh, loadScope, loadTargets }
    }

    /* 面板与设置页共用的动作 */
    function useActions({ tr, setView, say, refresh, loadScope, loadTargets }) {
      const [busy, setBusy] = React.useState(false)

      const run = React.useCallback(async (fn, message) => {
        if (busy) return null
        setBusy(true)
        try {
          const res = await fn()
          if (res?.ok && res.data?.ok !== false) {
            if (res.data?.modes) setView(res.data)
            if (res.data?.warning === 'empty') say(tr('settings.emptyScope'))
            else if (message) say(message)
            refresh()
          } else if (res?.status === 403) { say(tr('state.outOfScope')); refresh() }
          else if (res?.data?.hint) say(res.data.hint)
          else if (res?.data?.error) say(res.data.error)
          else say(tr('state.error'))
          return res
        } catch {
          say(tr('state.error'))
          return null
        } finally { setBusy(false) }
      }, [busy, tr, setView, say, refresh])

      const onToggle = (mode, on) => run(() => post('/act', { kind: 'toggle', mode, on, strength: 2 }), on ? tr('mode.on') : tr('mode.off'))
      const onStrength = (mode, level) => run(() => post('/act', { kind: 'toggle', mode, on: true, strength: level }), `${tr(`mode.${mode}`)} +${level}`)
      const onTouch = (zone, method) => run(() => post('/act', { kind: 'touch', zone, method }), `${zone} · ${method}`)
      const onSave = (patch) => run(() => post('/settings', patch), tr('settings.saved'))
      const onScope = (patch) => run(async () => {
        const res = await post('/scope', patch)
        await loadScope(); await loadTargets()
        return res
      }, tr('settings.saved'))
      const onReset = () => run(() => post('/reset', { confirm: true }), tr('settings.reset'))
      const onLaunch = (mode) => run(() => post('/act', { kind: 'launch', modes: mode ? [mode] : [], strength: 3 }), tr('launch.done'))
      const onRelease = (mode) => run(() => post('/act', { kind: 'launch', modes: mode ? [mode] : [], on: false }), tr('mode.exit'))
      const onClimax = () => run(() => post('/act', { kind: 'climax' }), tr('launch.climaxDone'))

      /** 把「当前对话」一键加进名单，保留已有条目。 */
      const addCurrent = (targets) => run(async () => {
        const cwd = targets?.current?.cwd
        if (!cwd) return { ok: false, data: { hint: tr('state.noCurrent') } }
        const scope = targets?.scope || {}
        const existing = scope.workspaces || []
        const res = await post('/scope', {
          workspaces: existing.some((item) => item === cwd) ? existing : [...existing, cwd],
          sessions: scope.sessions || [], enabled: true, mode: scope.mode || 'any',
        })
        await loadScope(); await loadTargets()
        return res
      }, tr('state.added'))

      return { busy, run, onToggle, onStrength, onTouch, onSave, onScope, onReset, addCurrent, onLaunch, onRelease, onClimax }
    }

    /* 界面 */
    function PanelPage({ t }) {
      const tr = (key) => (typeof t === 'function' ? t(key) : (zh[key] || key))
      const { view, setView, scope, targets, meta, error, flash, say, refresh, loadScope, loadTargets } = usePanel()
      const [tab, setTab] = React.useState('overview')
      const [selected, setSelected] = React.useState(null)
      const { busy, onTouch, onSave, onScope, onReset, addCurrent, onLaunch, onRelease, onClimax } = useActions({
        tr, setView, say, refresh, loadScope, loadTargets,
      })

      // 会话列表只在设置页可见时拉，30 秒一次，切走就停
      React.useEffect(() => {
        if (tab !== 'settings') return undefined
        loadTargets()
        const timer = setInterval(loadTargets, TARGETS_MS)
        return () => clearInterval(timer)
      }, [tab, loadTargets])

      const tabBtn = (key) => h('button', {
        key, 'data-on': tab === key ? 'true' : 'false', onClick: () => setTab(key),
      }, tr(`tab.${key}`))

      const scopedOut = Boolean(view) && view.scoped === false
      let body = null
      if (view && tab === 'overview') {
        body = suspend(h(StageLazy, {
          view, meta, tr, artUrl, busy, onTouch, onLaunch, onRelease, onClimax,
          ensureZones: () => loadChunk('client.zones.js'),
        }))
      } else if (view && tab === 'zones') {
        body = suspend(h(ZonesLazy, { view, meta, tr, artUrl, selected, setSelected, onTouch, busy }))
      } else if (view && tab === 'logs') {
        body = suspend(h(LogsLazy, { view, tr, ago }))
      } else if (tab === 'settings') {
        body = suspend(h(SettingsLazy, { view, meta, scope, targets, tr, ago, busy, onSave, onScope, onReset, onRefresh: loadTargets }))
      }

      return h('div', { className: 'he-root' },
        h('div', { className: 'he-bg', style: { backgroundImage: `url(${artUrl('tame_huku.png')})` } }),
        h('div', { className: 'he-head' },
          h('b', null, tr('panel.title')), h('span', null, tr('panel.subtitle')),
        ),
        h('div', { className: 'he-nav' }, ['overview', 'zones', 'logs', 'settings'].map(tabBtn)),
        h('div', { className: 'he-body' },
          error ? h('div', { className: 'he-empty' }, h('b', null, tr('state.error'))) : null,
          scopedOut
            ? h('div', { className: 'he-banner' },
                h('span', null, tr('state.notInScope')),
                h('button', {
                  className: 'he-btn', 'data-primary': 'true',
                  disabled: busy || !targets?.current?.cwd,
                  onClick: () => addCurrent(targets),
                }, tr('state.addCurrent')),
              )
            : null,
          body,
        ),
        h('div', { className: 'he-flash', 'data-on': flash ? 'true' : 'false' }, flash),
        h('style', null, CSS_BASE),
      )
    }

    /** DSH 设置页里的入口：自己拉数据，再交给 settings chunk。 */
    function SettingsSlot({ t }) {
      const tr = (key) => (typeof t === 'function' ? t(key) : (zh[key] || key))
      const { view, setView, scope, targets, meta, flash, say, refresh, loadScope, loadTargets } = usePanel()
      const { busy, onSave, onScope, onReset } = useActions({ tr, setView, say, refresh, loadScope, loadTargets })

      React.useEffect(() => {
        loadTargets()
        const timer = setInterval(loadTargets, TARGETS_MS)
        return () => clearInterval(timer)
      }, [loadTargets])

      return h('div', { className: 'he-root he-host-embed' },
        suspend(h(SettingsSectionLazy, {
          view, meta, scope, targets, tr, ago, flash, busy, onSave, onScope, onReset, onRefresh: loadTargets,
        })),
        h('style', null, CSS_BASE),
      )
    }

    /** 侧栏图标：同心的三层爱心，线性风格，跟好感度那颗心一个路子。 */
    function SideIcon({ size = 20 }) {
      const heart = 'M12 20.6c-.4 0-.8-.14-1.1-.4C6.9 16.9 3.4 13.7 3.4 9.7c0-3.1 2.4-5.3 5.2-5.3 1.6 0 2.8.75 3.4 1.7.6-.95 1.8-1.7 3.4-1.7 2.8 0 5.2 2.2 5.2 5.3 0 4-3.5 7.2-7.5 10.5-.3.26-.7.4-1.1.4Z'
      const shrink = (k) => `translate(12 12) scale(${k}) translate(-12 -12)`
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
        style: { display: 'block' }, 'aria-hidden': true,
      },
        h('path', { d: heart }),
        h('path', { d: heart, transform: shrink(0.62), strokeWidth: 1.8 }),
        h('path', { d: heart, transform: shrink(0.28), strokeWidth: 2.2 }),
      )
    }

    /** 输入框上方那一条：只关心「哪个模式开着」，连作用域和会话列表都不拉。 */
    function DockStrip({ t }) {
      const tr = (key) => (typeof t === 'function' ? t(key) : (zh[key] || key))
      const { view } = usePanel({ light: true })
      const active = view ? ['hypnosis', 'paralysis', 'rewrite', 'heat'].filter((key) => view.modes?.[key]?.on) : []
      return h('div', { className: 'he-strip', title: tr('sidebar.label') },
        h('span', { className: 'he-strip-dot', 'data-on': active.length ? 'true' : 'false' }),
        h('span', { className: 'he-strip-text' }, active.length ? active.map((key) => tr(`mode.${key}`)).join(' · ') : tr('mode.off')),
        h('style', null, CSS_BASE),
      )
    }

    /* 基础样式：chunk 自己的样式在各自文件里 */
    const CSS_BASE = `
    .he-root{box-sizing:border-box;height:100%;display:flex;flex-direction:column;background:#14161a;color:#e6e8ec;font-size:13px;line-height:1.6;position:relative;overflow:hidden}
    .he-host-embed{height:auto;background:transparent;overflow:visible}
    .he-bg{position:absolute;inset:0;background-size:cover;background-position:center;filter:blur(18px) brightness(.4);opacity:.55;pointer-events:none}
    .he-head{position:relative;display:flex;align-items:baseline;gap:10px;padding:14px 18px 8px;border-bottom:1px solid rgba(255,255,255,.06)}
    .he-head b{font-size:15px;letter-spacing:.5px}.he-head span{color:#8b929e;font-size:11px}
    .he-nav{position:relative;display:flex;gap:4px;padding:8px 14px 0}
    .he-nav button{background:transparent;border:0;color:#8b929e;padding:6px 12px;border-radius:8px 8px 0 0;cursor:pointer;font-size:12px}
    .he-nav button[data-on="true"]{background:rgba(255,255,255,.06);color:#e6e8ec}
    .he-body{position:relative;flex:1;overflow:auto;padding:14px 18px 24px}
    .he-card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:12px 14px}
    .he-btn{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);color:#e6e8ec;border-radius:8px;padding:4px 10px;cursor:pointer;font-size:12px}
    .he-btn:hover{background:rgba(255,255,255,.14)}
    .he-btn[data-primary="true"]{background:rgba(111,195,201,.22);border-color:rgba(111,195,201,.5)}
    .he-btn[data-danger="true"]{background:rgba(224,131,108,.18);border-color:rgba(224,131,108,.45)}
    .he-btn:disabled{opacity:.4;cursor:default}
    .he-meta{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;color:#8b929e;font-size:11px}
    .he-empty{padding:28px;text-align:center;color:#8b929e}
    .he-empty b{display:block;color:#e6e8ec;margin-bottom:6px;font-size:13px}
    .he-hint{color:#7c828d;font-size:11px}
    .he-banner{display:flex;align-items:center;gap:10px;margin-bottom:12px;padding:8px 12px;border-radius:9px;background:rgba(224,168,108,.12);border:1px solid rgba(224,168,108,.35);color:#e6c69a;font-size:12px}
    .he-banner span{flex:1}.he-banner button{flex:none}
    .he-flash{position:absolute;right:16px;bottom:14px;padding:6px 12px;border-radius:8px;background:rgba(111,195,201,.18);border:1px solid rgba(111,195,201,.4);color:#cdeff2;font-size:12px;opacity:0;transition:opacity .2s ease;pointer-events:none}
    .he-flash[data-on="true"]{opacity:1}
    .he-strip{display:flex;align-items:center;gap:6px;padding:2px 8px;font-size:11px;color:#8b929e;border-radius:6px;background:rgba(255,255,255,.03)}
    .he-strip-dot{width:6px;height:6px;border-radius:50%;background:#5c626d;flex:none}
    .he-strip-dot[data-on="true"]{background:#6fc3c9;box-shadow:0 0 6px rgba(111,195,201,.7)}
    .he-strip-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .he-side{display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;padding:6px 4px;color:#c9cdd4;font-size:10px}
    .he-side .he-ring{width:22px;height:22px;border-radius:50%;border:1px solid rgba(111,195,201,.5);display:flex;align-items:center;justify-content:center;font-size:10px;color:#9fd6da}
    .he-side[data-on="true"] .he-ring{background:rgba(111,195,201,.25);border-color:rgba(111,195,201,.9)}
    `

    /* 挂载 */
    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }))
        const disposers = []
        const add = (value) => { if (typeof value === 'function') disposers.push(value) }
        const mount = () => {
          if (disposers.length) return
          // 侧栏：和其它插件一样，先等 main，再挂到 sidebar.panellist
          try {
            add(ctx.slots.inject('main', () => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
              name: 'sidebar.panellist', id: 'hypno-edu', order: 27, label: () => '催眠教育',
            }, SideIcon))))
          } catch {}
          // 主面板
          try {
            add(ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'hypno-edu' }, PanelPage)))
          } catch {}
          // 输入框上方那一条
          try {
            add(ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
              name: 'conversation.composer.dock', id: 'hypno-edu-strip', order: 30,
            }, DockStrip)))
          } catch {}
          // 设置页里的入口
          try {
            add(ctx.slots.inject('settings.section', () => ctx.slots.register({
              name: 'settings.section', id: 'hypno-edu', order: 27, label: () => '催眠教育',
            }, SettingsSlot)))
          } catch {}
        }
        mount()
        ctx.effect(() => () => {
          for (const dispose of disposers) {
            try { dispose() } catch {}
          }
          disposers.length = 0
        })
      },
    }
  },
})
