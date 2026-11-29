/**
 * 主面板第一页：左边选模式 + 启动键，右边立绘和热区。
 *
 * 懒加载 chunk，由 client.js 通过 require.async('./client.stage.js') 拉取。
 * 文案、fetch、artUrl 全部由主入口作为 props 传进来，这里不重复实现。
 */
window.__ModuleLoader__.load({
  id: 'dsh-hypno-edu',
  chunk: 'client.stage.js',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const MODE_ORDER = ['hypnosis', 'paralysis', 'rewrite', 'heat']

    const ACCENT = {
      hypnosis: '#6fc3c9',
      paralysis: '#9aa0a6',
      rewrite: '#a98ad0',
      heat: '#e0836c',
    }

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

    /**
     * 黄框：四个模式的选择格，互斥。
     * 仿游戏主菜单：左喇叭口 + 中间横带 + 右喇叭口拼成一个霓虹长条。
     */
    function ModePicker({ modes, picked, onPick, tr, artUrl }) {
      const tiles = {
        l: `url(${artUrl('neon_left.png')})`,
        c: `url(${artUrl('neon_mid.png')})`,
        r: `url(${artUrl('neon_right.png')})`,
      }
      return h('div', { className: 'he-neon-list' },
        MODE_ORDER.map((key) => {
          const data = modes[key] || {}
          const sel = picked === key
          return h('button', {
            key,
            className: 'he-neon',
            'data-sel': sel ? 'true' : 'false',
            'data-on': data.on ? 'true' : 'false',
            style: { '--accent': ACCENT[key] },
            title: tr(`tip.${key}`),
            onClick: () => onPick(key),
          },
            h('span', { className: 'he-neon-tile he-neon-l', style: { backgroundImage: tiles.l } }),
            h('span', { className: 'he-neon-tile he-neon-c', style: { backgroundImage: tiles.c } }),
            h('span', { className: 'he-neon-tile he-neon-r', style: { backgroundImage: tiles.r } }),
            h('span', { className: 'he-neon-text' }, tr(`mode.${key}`)),
          )
        }),
      )
    }

    /**
     * 启动键：仿游戏里的洗脑开关——中间一个圆环，左右各一束电波，中间一条横带。
     * 点一下开，再点一下关（不再单独放「解除」）。
     */
    function LaunchPad({ modes, picked, tr, artUrl, onToggleMode, onClimax, busy }) {
      const anyOn = picked ? Boolean(modes[picked]?.on) : false
      const label = picked ? tr(`mode.${picked}`) : tr('launch.pick')
      const ready = Boolean(picked) && !busy
      const accent = picked ? ACCENT[picked] : '#6fc3c9'

      return h('div', { className: 'he-pad' },
        h('div', {
          className: 'he-wheel',
          'data-on': anyOn ? 'true' : 'false',
          style: { '--accent': accent },
        },
          h('button', {
            className: 'he-wheel-btn',
            disabled: !ready,
            onClick: () => onToggleMode(picked),
            title: label,
          },
            h('span', { className: 'he-wheel-core' }),
            h('img', {
              className: 'he-wheel-img',
              src: artUrl(anyOn ? 'wheel_on.png' : 'wheel_off.png'),
              alt: '',
            }),
            h('span', { className: 'he-wheel-text' }, anyOn ? `${label}ON` : label),
          ),
        ),
        h('div', { className: 'he-pad-state', 'data-on': anyOn ? 'true' : 'false' },
          anyOn ? 'ON' : 'OFF',
        ),
        h('div', { className: 'he-pad-label' }, label),
        h('div', { className: 'he-pad-actions' },
          h('button', {
            className: 'he-btn',
            'data-danger': 'true',
            disabled: busy,
            onClick: onClimax,
          }, tr('launch.climax')),
        ),
      )
    }

    /**
     * @param meta       静态表（部位 / 手段 / 模式 / 人设），由主入口从 /meta 取一次
     * @param artUrl     主入口的素材地址生成器
     * @param ensureZones 取 zones chunk（抽屉/剖面在里面），第一次点热区时才需要
     */
    function StageOverview({ view, meta, tr, artUrl, ensureZones, onTouch, onLaunch, onRelease, onClimax, busy }) {
      const [sheet, setSheet] = React.useState(null)
      const [zoneMod, setZoneMod] = React.useState(null)
      const [picked, setPicked] = React.useState(null)
      const modes = view?.modes || {}
      const zones = view?.zones || {}
      const tables = meta || {}
      const zoneOf = (key) => (tables.zones || []).find((item) => item.key === key) || { key, zh: key, icon: 'icon_hand.png' }
      const dataOf = (key) => zones[key] || { level: 0, ecstasy: 0, sensitivity: 0 }

      /** 启动键合一：开着就关，关着就开。 */
      const toggleMode = (key) => {
        if (!key) return
        if (modes[key]?.on) onRelease(key)
        else onLaunch(key)
      }

      // 已经有模式开着的话，选择格先指向它
      React.useEffect(() => {
        if (picked) return
        const active = MODE_ORDER.find((key) => modes[key]?.on)
        if (active) setPicked(active)
      }, [modes, picked])

      /** 点热区：先把 zones chunk 拿到手，再开抽屉。 */
      const open = async (target) => {
        let mod = zoneMod
        if (!mod && ensureZones) {
          try {
            mod = await ensureZones()
            setZoneMod(mod)
          } catch {
            return
          }
        }
        setSheet(target)
      }

      return h('div', { className: 'he-stage' },
        h('div', { className: 'he-stage-modes' },
          h('div', { className: 'he-stage-hint' }, tr('launch.hint')),
          h(ModePicker, {
            modes,
            picked,
            onPick: (key) => setPicked((current) => (current === key ? null : key)),
            tr,
            artUrl,
          }),
          h(LaunchPad, { modes, picked, tr, artUrl, onToggleMode: toggleMode, onClimax, busy }),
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
              onClick: () => open(spot.xray ? { type: 'xray' } : { type: 'zone', key: spot.key }),
            })
          }),
        ),
        zoneMod && sheet?.type === 'zone'
          ? h(zoneMod.ZoneDetail, {
              zoneKey: sheet.key,
              zone: zoneOf(sheet.key),
              data: dataOf(sheet.key),
              tr,
              artUrl,
              onTouch,
              onClose: () => setSheet(null),
              busy,
            })
          : null,
        zoneMod && sheet?.type === 'xray'
          ? h(zoneMod.XrayPanel, {
              zones,
              meta: tables,
              tr,
              artUrl,
              onTouch,
              onClose: () => setSheet(null),
              busy,
            })
          : null,
      )
    }

    const css = `
    .he-stage{display:flex;gap:18px;align-items:flex-start}
    @media (max-width:860px){.he-stage{flex-direction:column-reverse}}
    .he-stage-modes{flex:0 0 300px;display:flex;flex-direction:column;gap:10px}
    @media (max-width:860px){.he-stage-modes{flex:none;width:100%}}
    .he-stage-hint{font-size:11px;color:#7c828d}
    .he-neon-list{display:flex;flex-direction:column;gap:4px}
    .he-neon{position:relative;display:flex;align-items:center;justify-content:center;
      width:100%;height:54px;padding:0;border:0;background:transparent;cursor:pointer;
      transition:transform .12s ease}
    .he-neon:hover{transform:scale(1.02)}
    .he-neon:disabled{cursor:default}
    .he-neon-tile{position:absolute;top:0;height:100%;background-repeat:no-repeat;
      background-size:100% 100%;pointer-events:none;opacity:.3;
      transition:opacity .2s ease,filter .2s ease}
    .he-neon-l{left:0;width:62px}
    .he-neon-c{left:54px;right:54px}
    .he-neon-r{right:0;width:62px}
    .he-neon[data-sel="true"] .he-neon-tile{opacity:1;filter:drop-shadow(0 0 7px var(--accent))}
    .he-neon[data-on="true"] .he-neon-tile{opacity:1;filter:drop-shadow(0 0 11px var(--accent));
      animation:he-neon-breathe 2.4s ease-in-out infinite}
    .he-neon-text{position:relative;font-size:13px;letter-spacing:4px;color:#9aa0a6;
      transition:color .2s ease,text-shadow .2s ease}
    .he-neon[data-sel="true"] .he-neon-text{color:#fff;text-shadow:0 0 10px var(--accent)}
    .he-neon[data-on="true"] .he-neon-text{color:#fff}
    @keyframes he-neon-breathe{0%,100%{opacity:.72}50%{opacity:1}}
    .he-pad{display:flex;flex-direction:column;align-items:center;gap:6px;padding:6px 0 4px}
    /* 洗脑开关：一个圆环，开着时三层辉光叠出「双圈发光」 */
    .he-wheel{position:relative;display:flex;align-items:center;justify-content:center;
      width:100%;height:118px}
    .he-wheel-btn{position:relative;width:96px;height:96px;padding:0;border:0;
      background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;
      transition:transform .15s ease}
    .he-wheel-btn:hover:not(:disabled){transform:scale(1.06)}
    .he-wheel-btn:disabled{opacity:.45;cursor:default}
    /* 中间那颗粉紫实心圆，开着才亮——素材本身是镂空环 */
    .he-wheel-core{position:absolute;inset:25%;border-radius:50%;opacity:0;
      background:radial-gradient(circle at 42% 34%, #ee63e4, #a41bb0 70%);
      transition:opacity .3s ease,box-shadow .3s ease}
    .he-wheel[data-on="true"] .he-wheel-core{opacity:1;
      box-shadow:0 0 22px rgba(232,90,224,.75), inset 0 0 14px rgba(255,255,255,.25)}
    .he-wheel-img{width:100%;height:100%;object-fit:contain;display:block}
    .he-wheel-text{position:absolute;font-size:10px;font-weight:700;letter-spacing:.5px;
      color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.5);pointer-events:none;z-index:1}
    /* wheel_off 本身只有 27% 不透明度，不提亮在深底上看不见 */
    .he-wheel:not([data-on="true"]) .he-wheel-img{filter:brightness(2.3)}
    .he-wheel[data-on="true"] .he-wheel-img{
      filter:drop-shadow(0 0 5px rgba(255,255,255,.9)) drop-shadow(0 0 15px rgba(232,92,224,.9))
        drop-shadow(0 0 34px rgba(232,92,224,.55))}
    .he-pad-state{min-width:64px;padding:2px 12px;border-radius:20px;text-align:center;
      font-size:11px;letter-spacing:1.4px;color:#8b929e;border:1px dashed rgba(255,255,255,.35)}
    .he-pad-state[data-on="true"]{color:#7fd6a8;border-style:solid;
      border-color:rgba(127,214,168,.8);background:rgba(127,214,168,.1)}
    .he-pad-label{font-size:11px;color:#8b929e;text-align:center;min-height:16px}
    .he-pad-actions{display:flex;gap:8px;margin-top:2px}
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
    `

    return { StageOverview, css }
  },
})
