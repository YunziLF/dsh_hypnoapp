/**
 * 「日志」页：调教事件的筛选与时间线。
 * 懒加载 chunk；`ago` 与文案由主入口作为 props 传进来。
 */
window.__ModuleLoader__.load({
  id: 'dsh-hypno-edu',
  chunk: 'client.logs.js',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const KINDS = [
      'all', 'apply', 'modeOn', 'modeOff', 'latch', 'levelUp',
      'climax', 'passiveClimax', 'memorySeal', 'decay', 'manual',
    ]

    function Logs({ view, tr, ago }) {
      const [filter, setFilter] = React.useState('all')
      const logs = view?.logs || []
      const shown = filter === 'all' ? logs : logs.filter((log) => log.kind === filter)

      return h('div', null,
        h('div', { className: 'he-filters' },
          KINDS.map((kind) => h('button', {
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

    const css = `
    .he-logs{display:flex;flex-direction:column;gap:6px}
    .he-log{display:flex;gap:10px;align-items:baseline;padding:6px 10px;border-radius:8px;
      background:rgba(255,255,255,.03)}
    .he-log time{color:#7c828d;font-size:11px;flex:none;width:64px}
    .he-log .he-kind{font-size:11px;padding:1px 6px;border-radius:6px;
      background:rgba(255,255,255,.08);flex:none}
    .he-log .he-text{color:#c9cdd4}
    .he-filters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
    `

    return { Logs, css }
  },
})
