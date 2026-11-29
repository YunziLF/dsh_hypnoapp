window.__ModuleLoader__.load({
  id: 'dsh-hypno-edu',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'dsh-hypno-edu'
    const API = '/dsh-hypno-api'
    const POLL_MS = 2500

    /* ------------------------------------------------------------ 文案 */

    const zh = {
      'panel.title': '催眠教育',
      'panel.subtitle': '四种模式 · 十二处',
      'tab.overview': '总览',
      'tab.zones': '部位',
      'tab.logs': '日志',
      'tab.settings': '设置',
      'mode.hypnosis': '催眠',
      'mode.paralysis': '麻痹',
      'mode.rewrite': '常识篡改',
      'mode.heat': '发情',
      'mode.on': '进行中',
      'mode.off': '未施加',
      'mode.enter': '施加',
      'mode.exit': '解除',
      'launch.hint': '四种模式互斥：点一个，再按下面的圆钮启动',
      'launch.pick': '还没选模式',
      'launch.done': '已启动',
      'launch.climax': '强制高潮',
      'launch.climaxDone': '高潮了',
      'tip.hypnosis': '弱化意识，使其听从任何指示',
      'tip.paralysis': '保留意识的情况下控制身体的行动',
      'tip.rewrite': '篡改替换对常识的认识',
      'tip.heat': '将身体和意识都变得淫乱',
      'stage.idle': '未施加',
      'stage.entering': '起效中',
      'stage.latched': '唯命是从',
      'stage.releasing': '解除中',
      'field.progress': '进度',
      'field.obedience': '服从',
      'field.resistance': '反抗',
      'field.permanent': '常時発情',
      'field.seal': '记忆封存',
      'field.reversed': '反向要求',
      'zones.inside': 'Cross-section',
      'zones.title': '敏感带',
      'zones.level': 'Lv',
      'zones.ecstasy': '高潮',
      'zones.sensitivity': '灵敏度',
      'zones.pick': '选一个部位',
      'zones.method': '手段',
      'logs.title': '调教日志',
      'logs.empty': '还没有记录',
      'logs.all': '全部',
      'settings.scope': '生效范围',
      'settings.currentTarget': '当前对话',
      'settings.workspace': '工作区',
      'settings.session': '会话',
      'settings.inScope': '已在生效范围内',
      'settings.outScope': '还没加进名单，现在不生效',
      'settings.useCurrentWorkspace': '只对当前工作区生效',
      'settings.useCurrentSession': '只对当前会话生效',
      'settings.scopeWorkspaces': '生效的工作区',
      'settings.scopeSessions': '生效的对话',
      'settings.workspacesHint': '勾上后，这个工作区里的所有对话都会受影响',
      'settings.sessionsHint': '只对这几个对话生效；和工作区是「或」的关系',
      'settings.checked': '已勾',
      'settings.currentBadge': '当前',
      'settings.refresh': '刷新清单',
      'settings.dead': '没活着',
      'settings.sessionsUnit': '个会话',
      'settings.live': '活跃中',
      'settings.archived': '已归档',
      'settings.noWorkspaces': '还没读到任何工作区：先在 DSH 里打开过一次对话',
      'settings.noSessions': '还没有会话记录',
      'settings.on': '生效中',
      'settings.scopeEnabled': '总开关',
      'settings.modeAny': '命中任一即可',
      'settings.modeAll': '两边都要命中',
      'settings.manual': '当前名单',
      'settings.manualHint': '这是勾选结果；直接改文件也可以：~/.dsh/hypno-edu/scope.json',
      'settings.emptyScope': '已保存：名单是空的，现在哪里都不生效',
      'settings.persona': '人设底色',
      'settings.paren': '括号样式',
      'settings.parenMax': '每轮描写条数',
      'settings.sealMinutes': '记忆封存（分钟）',
      'settings.inject': '注入提示词',
      'settings.bridge': '激素桥',
      'settings.save': '保存设置',
      'settings.saved': '已保存',
      'settings.reset': '全部重置',
      'settings.resetConfirm': '再点一次确认重置',
      'bridge.off': '关闭',
      'bridge.read': '只读',
      'bridge.readwrite': '读写',
      'state.notInScope': '当前对话还没加进名单：面板可以照常看，但不会影响回复',
      'state.outOfScope': '这个工作区/会话不在生效范围内',
      'state.outOfScopeHint': '到「设置 → 生效范围」把当前工作区加进去',
      'state.addCurrent': '把当前工作区加进去',
      'state.added': '已加入生效范围',
      'state.noCurrent': '还没读到当前工作区：先在 DSH 里发一条消息',
      'settings.embedHint': '四个模式、十二处敏感带，以及它们怎么影响对话',
      'state.empty': '还没有任何状态',
      'state.emptyHint': '施加一个模式，或去「部位」点一下',
      'state.error': '读不到状态',
      'summary.climax': '累计高潮',
      'summary.passive': '其中被动',
      'summary.recent': '最近',
      'time.just': '刚刚',
      'time.min': '分钟前',
      'time.hour': '小时前',
      'time.day': '天前',
      'log.apply': '施术',
      'log.modeOn': '开始',
      'log.modeOff': '关闭',
      'log.latch': '进入唯命是从',
      'log.levelUp': '等级提升',
      'log.climax': '高潮',
      'log.passiveClimax': '被动高潮',
      'log.memorySeal': '记忆封存',
      'log.decay': '消退',
      'log.manual': '操作',
      'sidebar.label': '催眠教育',
    }

    const en = {
      'panel.title': 'Hypno Education',
      'panel.subtitle': 'four modes · twelve zones',
      'tab.overview': 'Overview',
      'tab.zones': 'Zones',
      'tab.logs': 'Logs',
      'tab.settings': 'Settings',
      'mode.hypnosis': 'Hypnosis',
      'mode.paralysis': 'Paralysis',
      'mode.rewrite': 'Rewrite',
      'mode.heat': 'Heat',
      'mode.on': 'active',
      'mode.off': 'idle',
      'mode.enter': 'Apply',
      'mode.exit': 'Release',
      'launch.hint': 'Modes are exclusive: pick one, then press the round button',
      'launch.pick': 'no mode picked',
      'launch.done': 'started',
      'launch.climax': 'Force climax',
      'launch.climaxDone': 'climax',
      'tip.hypnosis': 'Weaken her awareness so she follows any instruction',
      'tip.paralysis': 'Freeze the body while keeping the mind awake',
      'tip.rewrite': 'Rewrite what she takes for granted',
      'tip.heat': 'Make body and mind equally lewd',
      'stage.idle': 'idle',
      'stage.entering': 'taking hold',
      'stage.latched': 'obedient',
      'stage.releasing': 'releasing',
      'field.progress': 'Progress',
      'field.obedience': 'Obedience',
      'field.resistance': 'Resistance',
      'field.permanent': 'Permanent heat',
      'field.seal': 'Memory sealed',
      'field.reversed': 'Reversed',
      'zones.title': 'Zones',
      'zones.level': 'Lv',
      'zones.ecstasy': 'climax',
      'zones.sensitivity': 'sensitivity',
      'zones.pick': 'Pick a zone',
      'zones.method': 'Method',
      'logs.title': 'Log',
      'logs.empty': 'nothing yet',
      'logs.all': 'all',
      'settings.scope': 'Scope',
      'settings.currentTarget': 'This conversation',
      'settings.workspace': 'Workspace',
      'settings.session': 'Session',
      'settings.inScope': 'in scope',
      'settings.outScope': 'not in scope yet',
      'settings.useCurrentWorkspace': 'Only this workspace',
      'settings.useCurrentSession': 'Only this session',
      'settings.scopeWorkspaces': 'Workspaces',
      'settings.scopeSessions': 'Conversations',
      'settings.workspacesHint': 'every chat inside these folders is affected',
      'settings.sessionsHint': 'only these chats; OR-ed with the workspace list',
      'settings.checked': 'checked',
      'settings.currentBadge': 'current',
      'settings.refresh': 'Refresh',
      'settings.dead': 'offline',
      'settings.sessionsUnit': 'sessions',
      'settings.live': 'live',
      'settings.archived': 'archived',
      'settings.noWorkspaces': 'No workspace yet - open a chat in DSH once',
      'settings.noSessions': 'no sessions yet',
      'settings.on': 'active',
      'settings.scopeEnabled': 'Master switch',
      'settings.modeAny': 'any match',
      'settings.modeAll': 'both required',
      'settings.manual': 'Current list',
      'settings.manualHint': 'Result of the checkboxes; you can also edit ~/.dsh/hypno-edu/scope.json',
      'settings.emptyScope': 'saved: the list is empty, nothing is in scope now',
      'settings.persona': 'Persona',
      'settings.paren': 'Parenthesis',
      'settings.parenMax': 'Body notes per reply',
      'settings.sealMinutes': 'Seal minutes',
      'settings.inject': 'Inject prompt',
      'settings.bridge': 'Hormone bridge',
      'settings.save': 'Save',
      'settings.saved': 'saved',
      'settings.reset': 'Reset all',
      'settings.resetConfirm': 'tap again to confirm',
      'bridge.off': 'off',
      'bridge.read': 'read',
      'bridge.readwrite': 'read/write',
      'state.notInScope': 'Not in scope: the panel still works, it just will not touch replies',
      'state.outOfScope': 'This workspace/session is out of scope',
      'state.outOfScopeHint': 'Add it under Settings → Scope',
      'state.addCurrent': 'Add this workspace',
      'state.added': 'added to scope',
      'state.noCurrent': 'No current workspace yet - send a message in DSH first',
      'settings.embedHint': 'Four modes, twelve zones, and how they bend the conversation',
      'state.empty': 'No state yet',
      'state.emptyHint': 'Apply a mode, or touch a zone',
      'state.error': 'Cannot read state',
      'summary.climax': 'climaxes',
      'summary.passive': 'passive',
      'summary.recent': 'last',
      'time.just': 'just now',
      'time.min': 'min ago',
      'time.hour': 'h ago',
      'time.day': 'd ago',
      'log.apply': 'touch',
      'log.modeOn': 'on',
      'log.modeOff': 'off',
      'log.latch': 'latched',
      'log.levelUp': 'level up',
      'log.climax': 'climax',
      'log.passiveClimax': 'passive climax',
      'log.memorySeal': 'sealed',
      'log.decay': 'faded',
      'log.manual': 'manual',
      'sidebar.label': 'Hypno Education',
    }

    /* ------------------------------------------------------------ 请求器 */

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
      const res = await fetch(`${boot.base || API}${pathname}${apiQuery()}`, {
        cache: 'no-store',
        ...init,
      })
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
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body || {}),
    })

    /* ------------------------------------------------------------ 小工具 */

    function ago(t, tr) {
      if (!t) return '—'
      const ms = Date.now() - t
      if (ms < 60_000) return tr('time.just')
      if (ms < 3_600_000) return `${Math.floor(ms / 60_000)} ${tr('time.min')}`
      if (ms < 86_400_000) return `${Math.floor(ms / 3_600_000)} ${tr('time.hour')}`
      return `${Math.floor(ms / 86_400_000)} ${tr('time.day')}`
    }

    /* ------------------------------------------------------------ 样式 */

    const CSS = `
    .he-root{box-sizing:border-box;height:100%;display:flex;flex-direction:column;
      background:#14161a;color:#e6e8ec;font-size:13px;line-height:1.6;position:relative;overflow:hidden}
    .he-bg{position:absolute;inset:0;background-size:cover;background-position:center;
      filter:blur(18px) brightness(.4);opacity:.55;pointer-events:none}
    .he-head{position:relative;display:flex;align-items:baseline;gap:10px;
      padding:14px 18px 8px;border-bottom:1px solid rgba(255,255,255,.06)}
    .he-head b{font-size:15px;letter-spacing:.5px}
    .he-head span{color:#8b929e;font-size:11px}
    .he-nav{position:relative;display:flex;gap:4px;padding:8px 14px 0}
    .he-nav button{background:transparent;border:0;color:#8b929e;padding:6px 12px;
      border-radius:8px 8px 0 0;cursor:pointer;font-size:12px}
    .he-nav button[data-on="true"]{background:rgba(255,255,255,.06);color:#e6e8ec}
    .he-body{position:relative;flex:1;overflow:auto;padding:14px 18px 24px}
    /* ---- 第一页：左模式 + 右立绘 ---- */
    .he-stage{display:flex;gap:18px;align-items:flex-start}
    @media (max-width:860px){.he-stage{flex-direction:column-reverse}}
    .he-stage-modes{flex:0 0 300px;display:flex;flex-direction:column;gap:10px}
    @media (max-width:860px){.he-stage-modes{flex:none;width:100%}}
    .he-stage-hint{font-size:11px;color:#7c828d}
    /* 黄框：模式选择格 */
    .he-mp{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .he-mp-cell{display:flex;flex-direction:column;gap:5px;align-items:flex-start;
      background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.12);
      border-radius:9px;padding:8px 9px;cursor:pointer;text-align:left;
      transition:border-color .15s ease,background .15s ease}
    .he-mp-cell:hover{background:rgba(255,255,255,.07)}
    .he-mp-cell[data-sel="true"]{border-color:var(--accent);background:rgba(255,255,255,.08);
      box-shadow:0 0 0 1px var(--accent) inset}
    .he-mp-cell[data-on="true"] .he-mp-name{color:var(--accent)}
    .he-mp-name{font-size:12px;color:#c9cdd4}
    .he-mp-pips{display:flex;gap:2px}
    .he-mp-pips i{width:8px;height:3px;border-radius:2px;background:rgba(255,255,255,.12)}
    .he-mp-pips i[data-on="true"]{background:var(--accent)}
    /* 蓝圈启动 + 红虚线状态 */
    .he-pad{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 0 4px}
    .he-pad-btn{width:86px;height:86px;border-radius:50%;cursor:pointer;
      border:1.5px solid rgba(111,195,201,.55);background:radial-gradient(circle at 50% 35%,
      rgba(111,195,201,.22),rgba(111,195,201,.05) 70%);
      display:flex;align-items:center;justify-content:center;
      transition:transform .12s ease,box-shadow .2s ease,border-color .2s ease}
    .he-pad-btn:hover:not(:disabled){transform:scale(1.04);box-shadow:0 0 18px rgba(111,195,201,.35)}
    .he-pad-btn:disabled{opacity:.4;cursor:default}
    .he-pad-btn[data-on="true"]{border-color:rgba(111,195,201,.95);
      box-shadow:0 0 22px rgba(111,195,201,.45)}
    .he-pad-arrow{font-size:26px;line-height:1;color:#9fd6da}
    .he-pad-state{min-width:64px;padding:2px 12px;border-radius:20px;text-align:center;
      font-size:11px;letter-spacing:1.4px;color:#8b929e;
      border:1px dashed rgba(255,255,255,.35)}
    .he-pad-state[data-on="true"]{color:#7fd6a8;border-style:solid;
      border-color:rgba(127,214,168,.8);background:rgba(127,214,168,.1)}
    .he-pad-label{font-size:11px;color:#8b929e;text-align:center;min-height:16px}
    .he-pad-actions{display:flex;gap:8px;margin-top:2px}
    .he-sm{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);
      border-radius:11px;padding:9px 11px;transition:border-color .2s ease}
    .he-sm[data-on="true"]{border-color:var(--accent);box-shadow:0 0 0 1px rgba(255,255,255,.02) inset}
    .he-sm-top{display:flex;align-items:center;gap:8px}
    .he-sm-name{font-size:13px;font-weight:600;letter-spacing:.4px}
    .he-sm-badge{margin-left:auto;font-size:10px;padding:1px 7px;border-radius:20px;
      border:1px dashed rgba(255,255,255,.3);color:#8b929e;letter-spacing:.6px}
    .he-sm[data-on="true"] .he-sm-badge{border-style:solid;border-color:var(--accent);
      color:var(--accent);background:rgba(255,255,255,.05)}
    .he-sm-stage{font-size:11px;color:#8b929e;margin:2px 0 6px}
    .he-sm-bar{height:5px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}
    .he-sm-bar i{display:block;height:100%;background:var(--accent);border-radius:3px;
      transition:width .3s ease}
    .he-sm-actions{display:flex;align-items:center;gap:8px;margin-top:8px}
    .he-sm-strength{margin-left:auto;display:flex;gap:3px}
    .he-pip{width:20px;height:20px;border-radius:5px;font-size:10px;padding:0;
      background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);
      color:#c9cdd4;cursor:pointer}
    .he-pip:hover:not(:disabled){background:rgba(111,195,201,.25);border-color:rgba(111,195,201,.5)}
    .he-pip:disabled{opacity:.3;cursor:default}
    .he-stage-figure{position:relative;flex:1;min-width:0;max-width:420px;margin:0 auto}
    .he-figure-img{display:block;width:100%;height:auto;
      filter:drop-shadow(0 8px 24px rgba(0,0,0,.45))}
    .he-hot{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;
      border:1px solid rgba(120,220,230,.35);background:rgba(110,200,215,.06);
      cursor:pointer;transition:transform .15s ease,background .15s ease,border-color .15s ease}
    .he-hot:hover{transform:scale(1.35);background:rgba(110,200,215,.3);
      border-color:rgba(120,220,230,.9)}
    .he-hot[data-hot="true"]{background:rgba(224,131,108,.35);
      border-color:rgba(224,131,108,.85);box-shadow:0 0 10px rgba(224,131,108,.35)}
    .he-hot-xray{width:26px;height:26px;margin:-13px 0 0 -13px}

    /* ---- 浮层 ---- */
    .he-sheet-mask{position:fixed;inset:0;z-index:60;display:flex;align-items:center;
      justify-content:center;background:rgba(6,8,11,.55);backdrop-filter:blur(2px)}
    .he-sheet{position:relative;background:#1b1e24;border:1px solid rgba(255,255,255,.12);
      border-radius:14px;padding:14px;max-width:min(92vw,460px);max-height:86vh;overflow:auto;
      box-shadow:0 18px 48px rgba(0,0,0,.55)}
    .he-sheet-zone{width:min(92vw,360px)}
    .he-sheet-xray{width:min(92vw,420px)}
    .he-zd-head{display:flex;align-items:center;gap:10px;margin-bottom:8px}
    .he-zd-head img{width:26px;height:26px;object-fit:contain}
    .he-zd-head b{display:block;font-size:13px}
    .he-zd-head span{display:block;font-size:11px;color:#8b929e}
    .he-zd-head button{margin-left:auto}
    .he-zd-bar{height:5px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden;margin-bottom:6px}
    .he-zd-bar i{display:block;height:100%;background:rgba(111,195,201,.8)}
    .he-zd-methods{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
    .he-xray-head{display:flex;align-items:center;margin-bottom:8px}
    .he-xray-head b{font-size:13px}
    .he-xray-head button{margin-left:auto}
    .he-xray-wrap{position:relative}
    .he-xray-wrap img{display:block;width:100%;height:auto;border-radius:10px}
    .he-xray-list{display:flex;flex-direction:column;gap:4px;margin-top:10px;font-size:12px}
    .he-xray-row{display:flex;align-items:center;gap:10px;padding:4px 8px;border-radius:7px;
      background:rgba(255,255,255,.03)}
    .he-xray-name{min-width:64px}

    .he-grid{display:grid;grid-template-columns:minmax(240px,1fr) minmax(300px,1.1fr);gap:16px}
    @media (max-width:820px){.he-grid{grid-template-columns:1fr}}
    .he-card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);
      border-radius:12px;padding:12px 14px}
    .he-art{position:relative;border-radius:12px;overflow:hidden;
      background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.07)}
    .he-art img{display:block;width:100%;height:auto}
    .he-art .he-line{position:absolute;inset:0;mix-blend-mode:screen;opacity:.45;pointer-events:none}
    .he-spot{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;
      border:1px solid rgba(120,220,230,.5);background:rgba(110,200,215,.12);cursor:pointer;
      transition:transform .15s ease,background .15s ease}
    .he-spot:hover{transform:scale(1.25);background:rgba(110,200,215,.35)}
    .he-spot[data-hot="true"]{background:rgba(224,131,108,.5);border-color:rgba(224,131,108,.9)}
    .he-spot[data-hot="true"]::after{content:'';position:absolute;inset:-6px;border-radius:50%;
      border:1px solid rgba(224,131,108,.35)}
    .he-mode{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}
    .he-mode:last-child{margin-bottom:0}
    .he-mode-top{display:flex;align-items:center;gap:8px}
    .he-dot{width:8px;height:8px;border-radius:50%;flex:none}
    .he-mode-name{font-weight:600;letter-spacing:.5px}
    .he-badge{margin-left:auto;font-size:11px;color:#8b929e}
    .he-bar{height:6px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}
    .he-bar i{display:block;height:100%;border-radius:3px;transition:width .3s ease}
    .he-btn{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);
      color:#e6e8ec;border-radius:8px;padding:4px 10px;cursor:pointer;font-size:12px}
    .he-btn:hover{background:rgba(255,255,255,.14)}
    .he-btn[data-primary="true"]{background:rgba(111,195,201,.22);border-color:rgba(111,195,201,.5)}
    .he-btn[data-danger="true"]{background:rgba(224,131,108,.18);border-color:rgba(224,131,108,.45)}
    .he-btn:disabled{opacity:.4;cursor:default}
    .he-meta{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;color:#8b929e;font-size:11px}
    .he-zones{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
    .he-zone{display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.04);
      border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:8px 10px;cursor:pointer}
    .he-zone[data-sel="true"]{border-color:rgba(111,195,201,.6);background:rgba(111,195,201,.12)}
    .he-zone img{width:26px;height:26px;object-fit:contain;flex:none;opacity:.85}
    .he-zone .he-zn{font-size:12px}
    .he-zone .he-zv{font-size:11px;color:#8b929e}
    .he-mini{height:4px;border-radius:2px;background:rgba(255,255,255,.08);margin-top:4px;overflow:hidden}
    .he-mini i{display:block;height:100%;background:rgba(111,195,201,.75)}
    .he-methods{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
    .he-method{display:flex;flex-direction:column;align-items:center;gap:4px;width:64px;
      padding:6px 4px;border-radius:8px;border:1px solid rgba(255,255,255,.1);
      background:rgba(255,255,255,.03);cursor:pointer;font-size:11px;color:#c9cdd4}
    .he-method:hover{background:rgba(111,195,201,.16);border-color:rgba(111,195,201,.45)}
    .he-method img{width:22px;height:22px;object-fit:contain}
    .he-logs{display:flex;flex-direction:column;gap:6px}
    .he-log{display:flex;gap:10px;align-items:baseline;padding:6px 10px;border-radius:8px;
      background:rgba(255,255,255,.03)}
    .he-log time{color:#7c828d;font-size:11px;flex:none;width:64px}
    .he-log .he-kind{font-size:11px;padding:1px 6px;border-radius:6px;
      background:rgba(255,255,255,.08);flex:none}
    .he-log .he-text{color:#c9cdd4}
    .he-filters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
    .he-form{display:flex;flex-direction:column;gap:12px;max-width:620px}
    .he-row{display:flex;flex-direction:column;gap:4px}
    .he-row label{font-size:12px;color:#8b929e}
    .he-row input,.he-row select,.he-row textarea{background:rgba(0,0,0,.3);
      border:1px solid rgba(255,255,255,.12);border-radius:8px;color:#e6e8ec;
      padding:6px 8px;font-size:12px;font-family:inherit}
    .he-row textarea{min-height:64px;resize:vertical}
    .he-inline{display:flex;align-items:center;gap:8px}
    .he-empty{padding:28px;text-align:center;color:#8b929e}
    .he-empty b{display:block;color:#e6e8ec;margin-bottom:6px;font-size:13px}
    .he-cur{display:flex;flex-direction:column;gap:2px;background:rgba(255,255,255,.03);
      border:1px solid rgba(255,255,255,.08);border-radius:8px;padding:8px 10px;font-size:12px}
    .he-cur b{color:#8b929e;font-weight:400;margin-right:6px}
    .he-ok{color:#7fd6a8;font-size:11px}
    .he-warn{color:#e0a86c;font-size:11px}
    .he-hint{color:#7c828d;font-size:11px}
    .he-banner{display:flex;align-items:center;gap:10px;margin-bottom:12px;padding:8px 12px;
      border-radius:9px;background:rgba(224,168,108,.12);border:1px solid rgba(224,168,108,.35);
      color:#e6c69a;font-size:12px}
    .he-banner span{flex:1}
    .he-banner button{flex:none}
    .he-section{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);
      border-radius:10px;padding:10px 12px;margin-bottom:12px}
    .he-section-head{display:flex;align-items:baseline;gap:10px;margin-bottom:6px}
    .he-section-head b{font-size:13px;font-weight:600}
    .he-section-head span{color:#8b929e;font-size:11px;flex:1}
    .he-section-head button{flex:none}
    .he-sum{color:#8b929e;font-size:11px;margin-bottom:6px;word-break:break-all}
    .he-tag{font-size:10px;padding:0 5px;border-radius:5px;flex:none;
      background:rgba(111,195,201,.18);border:1px solid rgba(111,195,201,.45);color:#9fd6da}
    .he-pick{display:flex;flex-direction:column;gap:2px;max-height:220px;overflow:auto;
      background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.08);border-radius:8px;padding:4px}
    .he-pick-tall{max-height:260px}
    .he-pick-row{display:flex;align-items:center;gap:8px;padding:4px 6px;border-radius:6px;
      cursor:pointer;font-size:12px}
    .he-pick-row:hover{background:rgba(255,255,255,.05)}
    .he-pick-name{flex:none;min-width:96px;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .he-pick-path{flex:1;color:#7c828d;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px}
    .he-pick-row em{font-style:normal;color:#7c828d;font-size:11px}
    .he-flash{position:absolute;right:16px;bottom:14px;padding:6px 12px;border-radius:8px;
      background:rgba(111,195,201,.18);border:1px solid rgba(111,195,201,.4);
      color:#cdeff2;font-size:12px;opacity:0;transition:opacity .2s ease;pointer-events:none}
    .he-flash[data-on="true"]{opacity:1}
    .he-embed{position:relative;background:transparent;color:#e6e8ec;font-size:13px;line-height:1.6;
      padding:2px 0 8px}
    .he-embed-head{display:flex;align-items:baseline;gap:10px;margin-bottom:12px}
    .he-embed-head b{font-size:14px}
    .he-embed-head span{color:#8b929e;font-size:11px}
    .he-strip{display:flex;align-items:center;gap:6px;padding:2px 8px;font-size:11px;color:#8b929e;
      border-radius:6px;background:rgba(255,255,255,.03)}
    .he-strip-dot{width:6px;height:6px;border-radius:50%;background:#5c626d;flex:none}
    .he-strip-dot[data-on="true"]{background:#6fc3c9;box-shadow:0 0 6px rgba(111,195,201,.7)}
    .he-strip-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .he-side{display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;
      padding:6px 4px;color:#c9cdd4;font-size:10px}
    .he-side .he-ring{width:22px;height:22px;border-radius:50%;
      border:1px solid rgba(111,195,201,.5);display:flex;align-items:center;justify-content:center;
      font-size:10px;color:#9fd6da}
    .he-side[data-on="true"] .he-ring{background:rgba(111,195,201,.25);border-color:rgba(111,195,201,.9)}
    `

    /* ------------------------------------------------------------ 立绘热区坐标（百分比，基于 1074×2175 立绘） */

    const SPOTS = {
      nipple:   { x: 47, y: 26 },
      breast:   { x: 53, y: 29 },
      armpit:   { x: 38, y: 24 },
      other:    { x: 50, y: 44 },
      buttock:  { x: 55, y: 55 },
      thigh:    { x: 42, y: 66 },
      clitoris: { x: 49, y: 58 },
      vagina:   { x: 51, y: 61 },
      anal:     { x: 57, y: 62 },
      cervix:   { x: 50, y: 52 },
      gspot:    { x: 46, y: 57 },
      uterus:   { x: 52, y: 49 },
    }

    /* ------------------------------------------------------------ 组件 */

    function usePanel() {
      const [view, setView] = React.useState(null)
      const [scope, setScope] = React.useState(null)
      const [targets, setTargets] = React.useState(null)
      const [error, setError] = React.useState(false)
      const [flash, setFlash] = React.useState('')
      const alive = React.useRef(true)
      const flashTimer = React.useRef(null)

      const refresh = React.useCallback(async () => {
        try {
          const res = await call('/state')
          if (!alive.current) return
          if (res.ok && res.data && res.data.ok) {
            setView(res.data)
            setError(false)
          } else if (res.status === 403) {
            setView(null)
            setError(false)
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
        refresh()
        loadScope()
        loadTargets()
        const timer = setInterval(() => {
          if (!document.hidden) { refresh(); loadScope(); loadTargets() }
        }, POLL_MS)
        const onVisible = () => { if (!document.hidden) { refresh(); loadScope(); loadTargets() } }
        document.addEventListener('visibilitychange', onVisible)
        return () => {
          alive.current = false
          clearInterval(timer)
          document.removeEventListener('visibilitychange', onVisible)
          if (flashTimer.current) clearTimeout(flashTimer.current)
        }
      }, [refresh, loadScope, loadTargets])

      const say = React.useCallback((text) => {
        setFlash(text)
        if (flashTimer.current) clearTimeout(flashTimer.current)
        flashTimer.current = setTimeout(() => {
          if (alive.current) setFlash('')
        }, 1800)
      }, [])

      return { view, setView, scope, targets, error, flash, say, refresh, loadScope, loadTargets }
    }

    function ModeCard({ modeKey, mode, tr, onToggle, onStrength, busy }) {
      const on = !!mode?.on
      const stage = mode?.stage
      const progress = Math.round(mode?.progress || 0)
      const accent = mode?.accent || '#6fc3c9'
      const badge = modeKey === 'hypnosis'
        ? tr(`stage.${stage || 'idle'}`)
        : on ? tr('mode.on') : tr('mode.off')

      return h('div', { className: 'he-mode' },
        h('div', { className: 'he-mode-top' },
          h('span', { className: 'he-dot', style: { background: accent, opacity: on ? 1 : 0.35 } }),
          h('span', { className: 'he-mode-name' }, tr(`mode.${modeKey}`)),
          h('span', { className: 'he-badge' }, badge),
          h('button', {
            className: 'he-btn',
            'data-primary': on ? 'false' : 'true',
            'data-danger': on ? 'true' : 'false',
            disabled: busy,
            onClick: () => onToggle(modeKey, !on),
          }, on ? tr('mode.exit') : tr('mode.enter')),
        ),
        h('div', { className: 'he-bar' },
          h('i', { style: { width: `${progress}%`, background: accent } })),
        h('div', { className: 'he-meta' },
          h('span', null, `${tr('field.progress')} ${progress}`),
          modeKey === 'hypnosis' ? h('span', null, `${tr('field.obedience')} ${mode.obedience || 0}`) : null,
          modeKey === 'paralysis' ? h('span', null, `${tr('field.resistance')} ${Math.round(mode.resistance || 0)}`) : null,
          modeKey === 'rewrite' && mode.reversed ? h('span', null, tr('field.reversed')) : null,
          modeKey === 'heat' && mode.permanent ? h('span', null, tr('field.permanent')) : null,
          modeKey === 'hypnosis' && mode.sealRemainingMs > 0
            ? h('span', null, `${tr('field.seal')} ${Math.ceil(mode.sealRemainingMs / 60000)}m`)
            : null,
        ),
        h('div', { className: 'he-methods', style: { marginTop: '6px' } },
          [1, 2, 3, 4, 5].map((level) => h('button', {
            key: level,
            className: 'he-btn',
            disabled: busy || !on,
            onClick: () => onStrength(modeKey, level),
          }, String(level))),
        ),
      )
    }

    function Overview({ view, tr, onToggle, onStrength, onZone, busy }) {
      const modes = view?.modes || {}
      const climax = view?.climax || {}
      const latest = view?.logs?.[0]

      return h('div', { className: 'he-grid' },
        h('div', null,
          h('div', { className: 'he-art' },
            h('img', { src: artUrl('zoneAnalysis_body.png'), alt: '' }),
            h('img', { className: 'he-line', src: artUrl('zoneAnalysis_body_line.png'), alt: '' }),
            Object.entries(SPOTS).map(([key, pos]) => {
              const zone = view?.zones?.[key]
              const hot = zone && (zone.level > 0 || zone.sensitivity > 0)
              return h('button', {
                key,
                className: 'he-spot',
                'data-hot': hot ? 'true' : 'false',
                title: `${key} Lv.${zone?.level || 0}`,
                style: { left: `${pos.x}%`, top: `${pos.y}%` },
                onClick: () => onZone(key),
              })
            }),
          ),
          h('div', { className: 'he-card', style: { marginTop: '12px' } },
            h('div', { className: 'he-meta', style: { marginTop: 0 } },
              h('span', null, `${tr('summary.climax')} ${climax.total || 0}`),
              h('span', null, `${tr('summary.passive')} ${climax.passive || 0}`),
              h('span', null, `${tr('summary.recent')} ${ago(climax.lastAt, tr)}`),
            ),
            latest
              ? h('div', { className: 'he-log', style: { marginTop: '8px' } },
                  h('time', null, ago(latest.at, tr)),
                  h('span', { className: 'he-kind' }, tr(`log.${latest.kind}`) || latest.kind),
                  h('span', { className: 'he-text' }, latest.text || ''),
                )
              : null,
          ),
        ),
        h('div', { className: 'he-card' },
          ['hypnosis', 'paralysis', 'rewrite', 'heat'].map((key) => h(ModeCard, {
            key,
            modeKey: key,
            mode: { ...modes[key], accent: ACCENT[key] },
            tr,
            onToggle,
            onStrength,
            busy,
          })),
        ),
      )
    }

    const ACCENT = {
      hypnosis: '#6fc3c9',
      paralysis: '#9aa0a6',
      rewrite: '#a98ad0',
      heat: '#e0836c',
    }

    /* ------------------------------------------------------------ 三级工作台 */

    /** 立绘上的隐形热区（坐标是 whale_body.png 的百分比，931×2234，已对图校准）。 */
    const HOTSPOTS = [
      { key: 'nipple', left: 36.5, top: 29.2 },
      { key: 'breast', left: 52.5, top: 29.5 },
      { key: 'armpit', left: 26.5, top: 23.2 },
      { key: 'abdomen', zone: 'other', left: 50.0, top: 35.5, xray: true },
      { key: 'crotch', zone: 'vagina', left: 50.0, top: 47.5, xray: true },
      { key: 'thigh', left: 40.5, top: 55.0 },
      { key: 'buttock', left: 57.0, top: 47.0 },
    ]

    /** 剖面图里的五处（坐标是 whale_xray.png 的百分比，667×667）。 */
    const XRAY_SPOTS = [
      { zone: 'uterus', left: 33, top: 30 },
      { zone: 'cervix', left: 45, top: 55 },
      { zone: 'gspot', left: 39, top: 62 },
      { zone: 'vagina', left: 46, top: 72 },
      { zone: 'anal', left: 76, top: 60 },
    ]

    /** 通用浮层：点空白处关掉。 */
    function Sheet({ children, onClose, className }) {
      return h('div', { className: 'he-sheet-mask', onClick: onClose },
        h('div', { className: `he-sheet ${className || ''}`, onClick: (e) => e.stopPropagation() }, children),
      )
    }

    function ZoneDetail({ zoneKey, zone, data, methods, tr, onTouch, onClose, busy }) {
      return h(Sheet, { onClose, className: 'he-sheet-zone' },
        h('div', { className: 'he-zd-head' },
          h('img', { src: artUrl(zone.icon), alt: '' }),
          h('div', null,
            h('b', null, zone.zh),
            h('span', null, `${tr('zones.level')}.${data.level} · ${tr('zones.ecstasy')} ${data.ecstasy}`),
          ),
          h('button', { className: 'he-btn', onClick: onClose }, '×'),
        ),
        h('div', { className: 'he-zd-bar' },
          h('i', { style: { width: `${Math.min(100, data.sensitivity)}%` } }),
        ),
        h('div', { className: 'he-meta', style: { marginTop: 0 } },
          h('span', null, `${tr('zones.sensitivity')} ${Math.round(data.sensitivity)}`),
        ),
        h('div', { className: 'he-zd-methods' },
          methods.map((method) => h('button', {
            key: method.key,
            className: 'he-method',
            disabled: busy,
            onClick: () => onTouch(zoneKey, method.key),
          },
            h('img', { src: artUrl(method.icon), alt: '' }),
            h('span', null, method.zh),
          )),
        ),
      )
    }

    function XrayPanel({ zones, meta, tr, onTouch, onClose, busy }) {
      const zoneOf = (key) => (meta.zones || []).find((item) => item.key === key) || { key, zh: key, icon: 'icon_hand.png' }
      const dataOf = (key) => zones[key] || { level: 0, ecstasy: 0, sensitivity: 0 }
      return h(Sheet, { onClose, className: 'he-sheet-xray' },
        h('div', { className: 'he-xray-head' },
          h('b', null, tr('zones.inside')),
          h('button', { className: 'he-btn', onClick: onClose }, '×'),
        ),
        h('div', { className: 'he-xray-wrap' },
          h('img', { src: artUrl('whale_xray.png'), alt: '' }),
          XRAY_SPOTS.map((spot) => {
            const data = dataOf(spot.zone)
            const zone = zoneOf(spot.zone)
            const hot = data.level > 0 || data.sensitivity > 0
            return h('button', {
              key: spot.zone,
              className: 'he-hot he-hot-xray',
              'data-hot': hot ? 'true' : 'false',
              style: { left: `${spot.left}%`, top: `${spot.top}%` },
              title: zone.zh,
              onClick: () => onTouch(spot.zone, 'penis'),
            })
          }),
        ),
        h('div', { className: 'he-xray-list' },
          XRAY_SPOTS.map((spot) => {
            const data = dataOf(spot.zone)
            const zone = zoneOf(spot.zone)
            return h('div', { key: spot.zone, className: 'he-xray-row' },
              h('span', { className: 'he-xray-name' }, zone.zh),
              h('span', null, `${tr('zones.level')}.${data.level}`),
              h('span', { className: 'he-pick-path' }, `${tr('zones.ecstasy')} ${data.ecstasy}`),
            )
          }),
        ),
      )
    }

    /** 第一页：左边选模式 + 启动键，右边立绘和热区。 */
    function StageOverview({ view, tr, onToggle, onStrength, onTouch, onLaunch, onRelease, onClimax, busy }) {
      const [sheet, setSheet] = React.useState(null)
      const [picked, setPicked] = React.useState(null)
      const modes = view?.modes || {}
      const zones = view?.zones || {}
      const meta = view?.meta || {}
      const methods = meta.methods || []
      const zoneOf = (key) => (meta.zones || []).find((item) => item.key === key) || { key, zh: key, icon: 'icon_hand.png' }
      const dataOf = (key) => zones[key] || { level: 0, ecstasy: 0, sensitivity: 0 }

      // 已经有模式开着的话，选择格先指向它
      React.useEffect(() => {
        if (picked) return
        const active = MODE_ORDER.find((key) => modes[key]?.on)
        if (active) setPicked(active)
      }, [modes, picked])

      return h('div', { className: 'he-stage' },
        h('div', { className: 'he-stage-modes' },
          h('div', { className: 'he-stage-hint' }, tr('launch.hint')),
          h(ModePicker, {
            modes,
            picked,
            onPick: (key) => setPicked((current) => (current === key ? null : key)),
            tr,
          }),
          h(LaunchPad, {
            modes,
            picked,
            tr,
            onLaunch,
            onRelease,
            onClimax,
            busy,
          }),
        ),
        h('div', { className: 'he-stage-figure' },
          h('img', { className: 'he-figure-img', src: artUrl('whale_body.png'), alt: '' }),
          HOTSPOTS.map((spot) => {
            const data = dataOf(spot.zone || spot.key)
            const hot = data.level > 0 || data.sensitivity > 0
            return h('button', {
              key: spot.key,
              className: 'he-hot',
              'data-hot': hot ? 'true' : 'false',
              style: { left: `${spot.left}%`, top: `${spot.top}%` },
              title: zoneOf(spot.zone || spot.key).zh,
              onClick: () => setSheet(spot.xray ? { type: 'xray' } : { type: 'zone', key: spot.key }),
            })
          }),
        ),
        sheet?.type === 'zone'
          ? h(ZoneDetail, {
              zoneKey: sheet.key,
              zone: zoneOf(sheet.key),
              data: dataOf(sheet.key),
              methods,
              tr,
              onTouch,
              onClose: () => setSheet(null),
              busy,
            })
          : null,
        sheet?.type === 'xray'
          ? h(XrayPanel, {
              zones,
              meta,
              tr,
              onTouch,
              onClose: () => setSheet(null),
              busy,
            })
          : null,
      )
    }

    const MODE_ORDER = ['hypnosis', 'paralysis', 'rewrite', 'heat']

    /** 黄框：四个模式的选择格，互斥——点一个就是选它。 */
    function ModePicker({ modes, picked, onPick, tr }) {
      return h('div', { className: 'he-mp' },
        MODE_ORDER.map((key) => {
          const data = modes[key] || {}
          const sel = picked === key
          const pips = Math.round((data.progress || 0) / 10)
          return h('button', {
            key,
            className: 'he-mp-cell',
            'data-sel': sel ? 'true' : 'false',
            'data-on': data.on ? 'true' : 'false',
            style: { '--accent': ACCENT[key] },
            title: tr(`tip.${key}`),
            onClick: () => onPick(key),
          },
            h('span', { className: 'he-mp-name' }, tr(`mode.${key}`)),
            h('span', { className: 'he-mp-pips' },
              Array.from({ length: 10 }, (_, i) => h('i', { key: i, 'data-on': pips > i ? 'true' : 'false' })),
            ),
          )
        }),
      )
    }

    /** 蓝圈启动键 + 红虚线 ON/OFF。 */
    function LaunchPad({ modes, picked, tr, onLaunch, onRelease, onClimax, busy }) {
      const anyOn = picked ? Boolean(modes[picked]?.on) : false
      const label = picked ? tr(`mode.${picked}`) : tr('launch.pick')
      const ready = Boolean(picked) && !busy
      return h('div', { className: 'he-pad' },
        h('button', {
          className: 'he-pad-btn',
          'data-on': anyOn ? 'true' : 'false',
          disabled: !ready,
          onClick: () => onLaunch(picked),
          title: label,
        },
          h('span', { className: 'he-pad-arrow' }, '\u2191'),
        ),
        h('div', { className: 'he-pad-state', 'data-on': anyOn ? 'true' : 'false' },
          anyOn ? 'ON' : 'OFF',
        ),
        h('div', { className: 'he-pad-label' }, label),
        h('div', { className: 'he-pad-actions' },
          h('button', {
            className: 'he-btn',
            disabled: busy || !picked,
            onClick: () => onRelease(picked),
          }, tr('mode.exit')),
          h('button', {
            className: 'he-btn',
            'data-danger': 'true',
            disabled: busy,
            onClick: onClimax,
          }, tr('launch.climax')),
        ),
      )
    }

    function Zones({ view, tr, selected, setSelected, onTouch, busy }) {
      const zones = view?.zones || {}
      const meta = view?.meta || {}
      const list = meta.zones || []
      const methods = meta.methods || []
      const sel = selected && zones[selected] ? selected : null

      return h('div', null,
        h('div', { className: 'he-zones' },
          list.map((zone) => {
            const data = zones[zone.key] || { level: 0, ecstasy: 0, sensitivity: 0 }
            return h('div', {
              key: zone.key,
              className: 'he-zone',
              'data-sel': sel === zone.key ? 'true' : 'false',
              onClick: () => setSelected(zone.key),
            },
              h('img', { src: artUrl(zone.icon), alt: '' }),
              h('div', { style: { flex: 1, minWidth: 0 } },
                h('div', { className: 'he-zn' }, `${zone.zh} · ${tr('zones.level')}.${data.level}`),
                h('div', { className: 'he-zv' }, `${tr('zones.ecstasy')} ${data.ecstasy} · ${Math.round(data.sensitivity)}`),
                h('div', { className: 'he-mini' }, h('i', { style: { width: `${data.sensitivity}%` } })),
              ),
            )
          }),
        ),
        sel
          ? h('div', { className: 'he-card', style: { marginTop: '14px' } },
              h('div', { className: 'he-mode-name' }, `${tr('zones.method')} · ${(list.find((z) => z.key === sel) || {}).zh || sel}`),
              h('div', { className: 'he-methods' },
                methods.map((method) => h('button', {
                  key: method.key,
                  className: 'he-method',
                  disabled: busy,
                  onClick: () => onTouch(sel, method.key),
                },
                  h('img', { src: artUrl(method.icon), alt: '' }),
                  h('span', null, method.zh),
                )),
              ),
            )
          : h('div', { className: 'he-empty' }, tr('zones.pick')),
      )
    }

    function Logs({ view, tr }) {
      const [filter, setFilter] = React.useState('all')
      const logs = view?.logs || []
      const kinds = ['all', 'apply', 'modeOn', 'modeOff', 'latch', 'levelUp', 'climax', 'passiveClimax', 'memorySeal', 'decay', 'manual']
      const shown = filter === 'all' ? logs : logs.filter((log) => log.kind === filter)

      return h('div', null,
        h('div', { className: 'he-filters' },
          kinds.map((kind) => h('button', {
            key: kind,
            className: 'he-btn',
            'data-primary': filter === kind ? 'true' : 'false',
            onClick: () => setFilter(kind),
          }, kind === 'all' ? tr('logs.all') : (tr(`log.${kind}`) || kind))),
        ),
        shown.length === 0
          ? h('div', { className: 'he-empty' }, tr('logs.empty'))
          : h('div', { className: 'he-logs' },
              shown.map((log) => h('div', { key: log.id, className: 'he-log' },
                h('time', null, ago(log.at, tr)),
                h('span', { className: 'he-kind' }, tr(`log.${log.kind}`) || log.kind),
                h('span', { className: 'he-text' }, log.text || ''),
              )),
            ),
      )
    }

    function Settings({ view, scope, targets, tr, onSave, onScope, onReset, onRefresh, busy }) {
      const settings = view?.settings || {}
      const [persona, setPersona] = React.useState(settings.personaPreset || 'tsundere')
      const [paren, setParen] = React.useState(settings.parenStyle || '（）')
      const [parenMax, setParenMax] = React.useState(String(settings.parenMax ?? 2))
      const [seal, setSeal] = React.useState(String(settings.sealMinutes ?? 30))
      const [inject, setInject] = React.useState(settings.inject !== false)
      const [bridgeMode, setBridgeMode] = React.useState(settings.bridge || 'off')
      const [wsList, setWsList] = React.useState([...(scope?.scope?.workspaces || [])])
      const [selList, setSelList] = React.useState([...(scope?.scope?.sessions || [])])
      const [scopeOn, setScopeOn] = React.useState(scope?.scope?.enabled !== false)
      const [scopeMode, setScopeMode] = React.useState(scope?.scope?.mode || 'any')
      const [stage, setStage] = React.useState(0)

      /**
       * 只在第一次拿到数据时用服务端的值填表。
       * 之后 2.5 秒一次的轮询不再覆盖——否则用户刚勾上的东西会被下一轮刷掉。
       */
      const settingsSeeded = React.useRef(false)
      React.useEffect(() => {
        if (settingsSeeded.current) return
        if (!view?.settings) return
        settingsSeeded.current = true
        setPersona(view.settings.personaPreset || 'tsundere')
        setParen(view.settings.parenStyle || '（）')
        setParenMax(String(view.settings.parenMax ?? 2))
        setSeal(String(view.settings.sealMinutes ?? 30))
        setInject(view.settings.inject !== false)
        setBridgeMode(view.settings.bridge || 'off')
      }, [view])

      const scopeSeeded = React.useRef(false)
      React.useEffect(() => {
        if (scopeSeeded.current) return
        if (!scope?.scope) return
        scopeSeeded.current = true
        setWsList([...(scope.scope.workspaces || [])])
        setSelList([...(scope.scope.sessions || [])])
        setScopeOn(scope.scope.enabled !== false)
        setScopeMode(scope.scope.mode || 'any')
      }, [scope])

      const personaOptions = Object.values(view?.meta?.personas || { tsundere: { key: 'tsundere', label: '傲娇' } })
      const current = targets?.current || {}
      const workspaces = targets?.workspaces || []

      return h('div', { className: 'he-form' },
        h('div', { className: 'he-row' },
          h('label', null, tr('settings.persona')),
          h('select', { value: persona, onChange: (e) => setPersona(e.target.value) },
            personaOptions.map((item) => h('option', { key: item.key, value: item.key }, item.label)),
          ),
        ),
        h('div', { className: 'he-row' },
          h('label', null, tr('settings.paren')),
          h('select', { value: paren, onChange: (e) => setParen(e.target.value) },
            ['（）', '【】', '**'].map((item) => h('option', { key: item, value: item }, item)),
          ),
        ),
        h('div', { className: 'he-row' },
          h('label', null, tr('settings.parenMax')),
          h('input', { type: 'number', min: 1, max: 4, value: parenMax, onChange: (e) => setParenMax(e.target.value) }),
        ),
        h('div', { className: 'he-row' },
          h('label', null, tr('settings.sealMinutes')),
          h('input', { type: 'number', min: 0, max: 1440, value: seal, onChange: (e) => setSeal(e.target.value) }),
        ),
        h('div', { className: 'he-row' },
          h('label', null, tr('settings.bridge')),
          h('select', { value: bridgeMode, onChange: (e) => setBridgeMode(e.target.value) },
            ['off', 'read', 'readwrite'].map((item) => h('option', { key: item, value: item }, tr(`bridge.${item}`))),
          ),
        ),
        h('div', { className: 'he-inline' },
          h('input', { type: 'checkbox', checked: inject, onChange: (e) => setInject(e.target.checked) }),
          h('label', null, tr('settings.inject')),
        ),
        h('div', { className: 'he-row' },
          h('label', null, tr('settings.currentTarget')),
          h('div', { className: 'he-cur' },
            h('div', null,
              h('b', null, tr('settings.workspace')),
              h('span', null, current.cwd || '—'),
            ),
            h('div', null,
              h('b', null, tr('settings.session')),
              h('span', null, current.sessionId || '—'),
            ),
            h('div', { className: current.inScope ? 'he-ok' : 'he-warn' },
              current.inScope ? tr('settings.inScope') : tr('settings.outScope')),
          ),
          h('div', { className: 'he-inline' },
            h('button', {
              className: 'he-btn',
              'data-primary': 'true',
              disabled: busy || !current.cwd,
              onClick: () => setWsList(current.cwd ? [current.cwd] : []),
            }, tr('settings.useCurrentWorkspace')),
            h('button', {
              className: 'he-btn',
              disabled: busy || !current.sessionId,
              onClick: () => setSelList(current.sessionId ? [current.sessionId] : []),
            }, tr('settings.useCurrentSession')),
          ),
        ),
        h('div', { className: 'he-section' },
          h('div', { className: 'he-section-head' },
            h('b', null, tr('settings.scopeWorkspaces')),
            h('span', null, tr('settings.workspacesHint')),
            h('button', {
              className: 'he-btn',
              disabled: busy,
              onClick: () => onRefresh && onRefresh(),
            }, tr('settings.refresh')),
          ),
          h('div', { className: 'he-sum' },
            `${tr('settings.checked')} ${wsList.length}`,
            wsList.length ? `：${wsList.map((p) => String(p).split('\\').filter(Boolean).slice(-1)[0]).join('、')}` : '',
          ),
          h('div', { className: 'he-pick' },
            workspaces.length === 0
              ? h('div', { className: 'he-hint' }, tr('settings.noWorkspaces'))
              : workspaces.map((item) => h('label', { key: item.path, className: 'he-pick-row' },
                  h('input', {
                    type: 'checkbox',
                    checked: wsList.some((value) => value === item.path),
                    onChange: () => setWsList((list) => (list.some((value) => value === item.path)
                      ? list.filter((value) => value !== item.path)
                      : [...list, item.path])),
                  }),
                  h('span', { className: 'he-pick-name' }, item.label),
                  h('span', { className: 'he-pick-path' }, item.path),
                  h('em', null, `${(item.sessions || []).length} ${tr('settings.sessionsUnit')}`),
                  item.inScope ? h('b', { className: 'he-ok' }, tr('settings.on')) : null,
                )),
          ),
        ),
        h('div', { className: 'he-section' },
          h('div', { className: 'he-section-head' },
            h('b', null, tr('settings.scopeSessions')),
            h('span', null, tr('settings.sessionsHint')),
            h('button', {
              className: 'he-btn',
              disabled: busy,
              onClick: () => onRefresh && onRefresh(),
            }, tr('settings.refresh')),
          ),
          h('div', { className: 'he-sum' },
            `${tr('settings.checked')} ${selList.length}`,
            selList.length ? `：${selList.map((id) => {
              const hit = (workspaces || [])
                .flatMap((item) => item.sessions || [])
                .find((session) => session.id === id)
              return hit ? hit.title : id
            }).join('、')}` : '',
          ),
          h('div', { className: 'he-pick he-pick-tall' },
            (workspaces.flatMap((item) => (item.sessions || []).map((s) => ({ ...s, workspace: item.path }))))
              .length === 0
              ? h('div', { className: 'he-hint' }, tr('settings.noSessions'))
              : (workspaces.flatMap((item) => (item.sessions || []).map((s) => ({ ...s, workspace: item.path }))))
                  .slice(0, 60)
                  .map((s) => {
                    const isCurrent = targets?.currentKey && s.key === targets.currentKey
                    return h('label', { key: s.id, className: 'he-pick-row' },
                      h('input', {
                        type: 'checkbox',
                        checked: selList.includes(s.id) || s.inScope === true,
                        onChange: () => setSelList((list) => (list.includes(s.id)
                          ? list.filter((value) => value !== s.id)
                          : [...list, s.id])),
                      }),
                      h('span', { className: 'he-pick-name', title: s.id }, s.title || s.id),
                      isCurrent ? h('b', { className: 'he-tag' }, tr('settings.currentBadge')) : null,
                      h('span', { className: 'he-pick-path' },
                        [
                          s.live ? tr('settings.live') : tr('settings.dead'),
                          ago(s.lastActiveAt, tr),
                          s.archived ? tr('settings.archived') : '',
                        ].filter(Boolean).join(' · ')),
                    )
                  }),
          ),
        ),
        h('div', { className: 'he-inline' },
          h('input', { type: 'checkbox', checked: scopeOn, onChange: (e) => setScopeOn(e.target.checked) }),
          h('label', null, tr('settings.scopeEnabled')),
          h('select', { value: scopeMode, onChange: (e) => setScopeMode(e.target.value), style: { marginLeft: '10px' } },
            h('option', { value: 'any' }, tr('settings.modeAny')),
            h('option', { value: 'all' }, tr('settings.modeAll')),
          ),
        ),
        h('div', { className: 'he-row' },
          h('label', null, tr('settings.manual')),
          h('textarea', {
            value: [...wsList, ...selList.map((id) => `#${id}`)].join('\n'),
            readOnly: true,
            style: { opacity: 0.75 },
          }),
          h('div', { className: 'he-hint' }, tr('settings.manualHint')),
        ),
        h('div', { className: 'he-inline' },
          h('button', {
            className: 'he-btn',
            'data-primary': 'true',
            disabled: busy,
            onClick: () => onSave({
              personaPreset: persona,
              parenStyle: paren,
              parenMax: Number(parenMax),
              sealMinutes: Number(seal),
              inject,
              bridge: bridgeMode,
            }),
          }, tr('settings.save')),
          h('button', {
            className: 'he-btn',
            disabled: busy,
            onClick: () => onScope({
              workspaces: wsList,
              sessions: selList,
              enabled: scopeOn,
              mode: scopeMode,
            }),
          }, tr('settings.scope')),
          h('button', {
            className: 'he-btn',
            'data-danger': stage === 1 ? 'true' : 'false',
            disabled: busy,
            onClick: () => {
              if (stage === 0) { setStage(1); return }
              setStage(0)
              onReset()
            },
          }, stage === 0 ? tr('settings.reset') : tr('settings.resetConfirm')),
        ),
      )
    }

    /** 面板和设置页共用的一套动作。 */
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
          } else if (res?.status === 403) {
            say(tr('state.outOfScope'))
            refresh()
          } else if (res?.data?.hint) {
            say(res.data.hint)
          } else if (res?.data?.error) {
            say(res.data.error)
          } else {
            say(tr('state.error'))
          }
          return res
        } catch {
          say(tr('state.error'))
          return null
        } finally {
          setBusy(false)
        }
      }, [busy, tr, setView, say, refresh])

      const onToggle = (mode, on) => run(
        () => post('/act', { kind: 'toggle', mode, on, strength: 2 }),
        on ? tr('mode.on') : tr('mode.off'),
      )
      const onStrength = (mode, level) => run(
        () => post('/act', { kind: 'toggle', mode, on: true, strength: level }),
        `${tr(`mode.${mode}`)} +${level}`,
      )
      const onTouch = (zone, method) => run(
        () => post('/act', { kind: 'touch', zone, method }),
        `${zone} · ${method}`,
      )
      const onSave = (patch) => run(() => post('/settings', patch), tr('settings.saved'))
      const onScope = (patch) => run(async () => {
        const res = await post('/scope', patch)
        await loadScope()
        await loadTargets()
        return res
      }, tr('settings.saved'))
      const onReset = () => run(() => post('/reset', { confirm: true }), tr('settings.reset'))
      const onLaunch = (mode) => run(
        () => post('/act', { kind: 'launch', modes: mode ? [mode] : [], strength: 3 }),
        tr('launch.done'),
      )
      const onRelease = (mode) => run(
        () => post('/act', { kind: 'launch', modes: mode ? [mode] : [], on: false }),
        tr('mode.exit'),
      )
      const onClimax = () => run(() => post('/act', { kind: 'climax' }), tr('launch.climaxDone'))

      /** 把「当前对话」一键加进名单，保留已有条目。 */
      const addCurrent = (targets) => run(async () => {
        const cwd = targets?.current?.cwd
        if (!cwd) return { ok: false, data: { hint: tr('state.noCurrent') } }
        const scope = targets?.scope || {}
        const existing = scope.workspaces || []
        const next = existing.some((item) => item === cwd) ? existing : [...existing, cwd]
        const res = await post('/scope', {
          workspaces: next,
          sessions: scope.sessions || [],
          enabled: true,
          mode: scope.mode || 'any',
        })
        await loadScope()
        await loadTargets()
        return res
      }, tr('state.added'))

      return { busy, run, onToggle, onStrength, onTouch, onSave, onScope, onReset, addCurrent, onLaunch, onRelease, onClimax }
    }

    function PanelPage({ t }) {
      const tr = typeof t === 'function' ? t : (key) => zh[key] || key
      const { view, setView, scope, targets, error, flash, say, refresh, loadScope, loadTargets } = usePanel()
      const [tab, setTab] = React.useState('overview')
      const [selected, setSelected] = React.useState(null)
      const { busy, onToggle, onStrength, onTouch, onSave, onScope, onReset, addCurrent, onLaunch, onRelease, onClimax } = useActions({
        tr, setView, say, refresh, loadScope, loadTargets,
      })

      const tabBtn = (key, label) => h('button', {
        key,
        'data-on': tab === key ? 'true' : 'false',
        onClick: () => setTab(key),
      }, label)

      const scopedOut = Boolean(view) && view.scoped === false

      return h('div', { className: 'he-root' },
        h('div', { className: 'he-bg', style: { backgroundImage: `url(${artUrl('tame_huku.png')})` } }),
        h('div', { className: 'he-head' },
          h('b', null, tr('panel.title')),
          h('span', null, tr('panel.subtitle')),
        ),
        h('div', { className: 'he-nav' },
          tabBtn('overview', tr('tab.overview')),
          tabBtn('zones', tr('tab.zones')),
          tabBtn('logs', tr('tab.logs')),
          tabBtn('settings', tr('tab.settings')),
        ),
        h('div', { className: 'he-body' },
          error
            ? h('div', { className: 'he-empty' }, h('b', null, tr('state.error')))
            : null,
          scopedOut
            ? h('div', { className: 'he-banner' },
                h('span', null, tr('state.notInScope')),
                h('button', {
                  className: 'he-btn',
                  'data-primary': 'true',
                  disabled: busy || !targets?.current?.cwd,
                  onClick: () => addCurrent(targets),
                }, tr('state.addCurrent')),
              )
            : null,
          view && tab === 'overview'
            ? h(StageOverview, { view, tr, onToggle, onStrength, onTouch, onLaunch, onRelease, onClimax, busy })
            : null,
          view && tab === 'zones'
            ? h(Zones, { view, tr, selected, setSelected, onTouch, busy })
            : null,
          view && tab === 'logs' ? h(Logs, { view, tr }) : null,
          tab === 'settings'
            ? h(Settings, { view, scope, targets, tr, onSave, onScope, onReset, onRefresh: loadTargets, busy })
            : null,
        ),
        h('div', { className: 'he-flash', 'data-on': flash ? 'true' : 'false' }, flash),
        h('style', null, CSS),
      )
    }

    /** 设置页里的入口：只放设置项，不摆立绘。 */
    function SettingsSection({ t }) {
      const tr = typeof t === 'function' ? t : (key) => zh[key] || key
      const { view, setView, scope, targets, flash, say, refresh, loadScope, loadTargets } = usePanel()
      const { busy, onSave, onScope, onReset } = useActions({ tr, setView, say, refresh, loadScope, loadTargets })
      return h('div', { className: 'he-embed' },
        h('div', { className: 'he-embed-head' },
          h('b', null, tr('panel.title')),
          h('span', null, tr('settings.embedHint')),
        ),
        h(Settings, { view, scope, targets, tr, onSave, onScope, onReset, onRefresh: loadTargets, busy }),
        h('div', { className: 'he-flash', 'data-on': flash ? 'true' : 'false' }, flash),
        h('style', null, CSS),
      )
    }

    /** 侧栏图标：同心的三层爱心，线性风格，跟好感度那颗心一个路子。 */
    function SideIcon({ size = 20 }) {
      const heart = 'M12 20.6c-.4 0-.8-.14-1.1-.4C6.9 16.9 3.4 13.7 3.4 9.7c0-3.1 2.4-5.3 5.2-5.3 1.6 0 2.8.75 3.4 1.7.6-.95 1.8-1.7 3.4-1.7 2.8 0 5.2 2.2 5.2 5.3 0 4-3.5 7.2-7.5 10.5-.3.26-.7.4-1.1.4Z'
      const shrink = (k) => `translate(12 12) scale(${k}) translate(-12 -12)`
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        style: { display: 'block' },
        'aria-hidden': true,
      },
        h('path', { d: heart }),
        h('path', { d: heart, transform: shrink(0.62), strokeWidth: 1.8 }),
        h('path', { d: heart, transform: shrink(0.28), strokeWidth: 2.2 }),
      )
    }

    /** 输入框上方那一条：现在开着哪几个模式。 */
    function DockStrip({ t }) {
      const tr = typeof t === 'function' ? t : (key) => zh[key] || key
      const { view } = usePanel()
      const active = view
        ? ['hypnosis', 'paralysis', 'rewrite', 'heat'].filter((key) => view.modes?.[key]?.on)
        : []
      const text = active.length
        ? active.map((key) => tr(`mode.${key}`)).join(' · ')
        : tr('mode.off')
      return h('div', { className: 'he-strip', title: tr('sidebar.label') },
        h('span', { className: 'he-strip-dot', 'data-on': active.length ? 'true' : 'false' }),
        h('span', { className: 'he-strip-text' }, text),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }))
        const disposers = []
        const add = (value) => {
          if (typeof value === 'function') disposers.push(value)
        }
        const mount = () => {
          if (disposers.length) return
          // 侧栏：和其它插件一样，先等 main，再挂到 sidebar.panellist
          try {
            add(ctx.slots.inject('main', () => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
              name: 'sidebar.panellist',
              id: 'hypno-edu',
              order: 27,
              label: () => '催眠教育',
            }, SideIcon))))
          } catch {}
          // 主面板
          try {
            add(ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'hypno-edu' }, PanelPage)))
          } catch {}
          // 输入框上方那一条
          try {
            add(ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
              name: 'conversation.composer.dock',
              id: 'hypno-edu-strip',
              order: 30,
            }, DockStrip)))
          } catch {}
          // 设置页里的入口
          try {
            add(ctx.slots.inject('settings.section', () => ctx.slots.register({
              name: 'settings.section',
              id: 'hypno-edu',
              order: 27,
              label: () => '催眠教育',
            }, SettingsSection)))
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
