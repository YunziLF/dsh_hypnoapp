/**
 * 「设置」页：人设、括号、封存、激素桥、生效范围（工作区 / 对话两套选择器）。
 * 也用于 DSH 自己的设置页入口（SettingsSection）。
 *
 * 懒加载 chunk。数据与动作由主入口准备好后作为 props 传进来。
 */
window.__ModuleLoader__.load({
  id: 'dsh-hypno-edu',
  chunk: 'client.settings.js',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    function Settings({ view, meta, scope, targets, tr, ago, onSave, onScope, onReset, onRefresh, busy }) {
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
       * 之后轮询不再覆盖——否则用户刚勾上的东西会被下一轮刷掉。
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

      const personaOptions = Object.values(meta?.personas || { tsundere: { key: 'tsundere', label: '傲娇' } })
      const current = targets?.current || {}
      const workspaces = targets?.workspaces || []
      const allSessions = workspaces.flatMap((item) => (item.sessions || []).map((s) => ({ ...s, workspace: item.path })))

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
            selList.length
              ? `：${selList.map((id) => {
                  const hit = allSessions.find((session) => session.id === id)
                  return hit ? hit.title : id
                }).join('、')}`
              : '',
          ),
          h('div', { className: 'he-pick he-pick-tall' },
            allSessions.length === 0
              ? h('div', { className: 'he-hint' }, tr('settings.noSessions'))
              : allSessions.slice(0, 60).map((s) => {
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

    /** DSH 设置页里的入口：外壳 + Settings，不摆立绘。 */
    function SettingsSection(props) {
      const { tr, flash } = props
      return h('div', { className: 'he-embed' },
        h('div', { className: 'he-embed-head' },
          h('b', null, tr('panel.title')),
          h('span', null, tr('settings.embedHint')),
        ),
        h(Settings, props),
        h('div', { className: 'he-flash', 'data-on': flash ? 'true' : 'false' }, flash),
      )
    }

    const css = `
    .he-form{display:flex;flex-direction:column;gap:12px;max-width:620px}
    .he-row{display:flex;flex-direction:column;gap:4px}
    .he-row label{font-size:12px;color:#8b929e}
    .he-row input,.he-row select,.he-row textarea{background:rgba(0,0,0,.3);
      border:1px solid rgba(255,255,255,.12);border-radius:8px;color:#e6e8ec;
      padding:6px 8px;font-size:12px;font-family:inherit}
    .he-row textarea{min-height:64px;resize:vertical}
    .he-inline{display:flex;align-items:center;gap:8px}
    .he-cur{display:flex;flex-direction:column;gap:2px;background:rgba(255,255,255,.03);
      border:1px solid rgba(255,255,255,.08);border-radius:8px;padding:8px 10px;font-size:12px}
    .he-cur b{color:#8b929e;font-weight:400;margin-right:6px}
    .he-ok{color:#7fd6a8;font-size:11px}
    .he-warn{color:#e0a86c;font-size:11px}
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
    .he-embed{position:relative;background:transparent;color:#e6e8ec;font-size:13px;line-height:1.6;
      padding:2px 0 8px}
    .he-embed-head{display:flex;align-items:baseline;gap:10px;margin-bottom:12px}
    .he-embed-head b{font-size:14px}
    .he-embed-head span{color:#8b929e;font-size:11px}
    `

    return { Settings, SettingsSection, css }
  },
})
