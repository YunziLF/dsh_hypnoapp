/**
 * 部位的两种视图：
 *   - Sheet / ZoneDetail / XrayPanel：立绘热区点开的抽屉与剖面
 *   - Zones：面板里的「部位」页
 *
 * 懒加载 chunk。文案、fetch、artUrl 由主入口作为 props 传进来。
 */
window.__ModuleLoader__.load({
  id: 'dsh-hypno-edu',
  chunk: 'client.zones.js',
  factory(require) {
    const React = require('react')
    const h = React.createElement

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

    /** 施术按钮：不再列七种手段，就一个「刺激」，底板用游戏里的圆角按钮。 */
    function HitButton({ tr, artUrl, onHit, busy, wide }) {
      const skin = {
        maskImage: `url(${artUrl('button_round_sliced.png')})`,
        WebkitMaskImage: `url(${artUrl('button_round_sliced.png')})`,
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
        background: 'linear-gradient(180deg, rgba(111,195,201,.9), rgba(111,195,201,.55))',
      }
      return h('button', {
        className: 'he-hit',
        'data-wide': wide ? 'true' : 'false',
        disabled: busy,
        onClick: onHit,
      },
        h('span', { className: 'he-hit-bg', style: skin }),
        h('span', { className: 'he-hit-text' }, tr('zones.hit')),
      )
    }

    function ZoneDetail({ zoneKey, zone, data, tr, artUrl, onTouch, onClose, busy }) {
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
        h(HitButton, {
          tr,
          artUrl,
          wide: true,
          busy,
          onHit: () => onTouch(zoneKey, 'hand'),
        }),
      )
    }

    function XrayPanel({ zones, meta, tr, artUrl, onTouch, onClose, busy }) {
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
              disabled: busy,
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

    /** 「部位」页：十二格 + 选中后施术。静态表由主入口从 /meta 传进来。 */
    function Zones({ view, meta, tr, artUrl, selected, setSelected, onTouch, busy }) {
      const zones = view?.zones || {}
      const tables = meta || {}
      const list = tables.zones || []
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
              h(HitButton, { tr, artUrl, busy, onHit: () => onTouch(sel, 'hand') }),
            )
          : h('div', { className: 'he-empty' }, tr('zones.pick')),
      )
    }

    const css = `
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
    /* 素材当遮罩：形状来自游戏贴图，颜色随主题 */
    .he-hit{position:relative;display:flex;align-items:center;justify-content:center;
      width:132px;height:44px;margin-top:12px;padding:0;border:0;background:transparent;
      cursor:pointer;transition:transform .12s ease,filter .2s ease}
    .he-hit[data-wide="true"]{width:100%;height:48px}
    .he-hit:hover:not(:disabled){transform:scale(1.02);filter:brightness(1.1)}
    .he-hit:disabled{opacity:.4;cursor:default}
    .he-hit-bg{position:absolute;inset:0;pointer-events:none;filter:drop-shadow(0 2px 6px rgba(0,0,0,.35))}
    .he-hit-text{position:relative;font-size:13px;letter-spacing:2px;color:#0d1418;font-weight:600}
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
    .he-zones{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
    .he-zone{display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.04);
      border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:8px 10px;cursor:pointer}
    .he-zone[data-sel="true"]{border-color:rgba(111,195,201,.6);background:rgba(111,195,201,.12)}
    .he-zone img{width:26px;height:26px;object-fit:contain;flex:none;opacity:.85}
    .he-zone .he-zn{font-size:12px}
    .he-zone .he-zv{font-size:11px;color:#8b929e}
    .he-mini{height:4px;border-radius:2px;background:rgba(255,255,255,.08);margin-top:4px;overflow:hidden}
    .he-mini i{display:block;height:100%;background:rgba(111,195,201,.75)}
    .he-mode-name{font-weight:600;letter-spacing:.5px}
    `

    return { ZoneDetail, XrayPanel, Zones, css }
  },
})
