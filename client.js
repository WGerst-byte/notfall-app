/**
 * Client half of the Notruf bundle.
 *
 * Registers the sidebar panel (a global panel icon plus the main panel it
 * selects) that shows Austria's emergency numbers as large `tel:` buttons. The
 * Host half serves the same numbers as an installable standalone app; the
 * header button links to it, and the app itself opens full screen from the home
 * screen. Text goes through the Client locale service (German and English).
 */
window.__ModuleLoader__.load({
  id: '@local/notruf-app',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Locale namespace owned by this plugin. */
    const NS = 'notruf'
    /** Sidebar panel id and the matching main-slot key. */
    const PANEL_ID = 'notruf'
    /** Mount point of the standalone app served by the Host half. */
    const PWA_PATH = '/notruf/'

    const DE = {
      'panel.label': 'Notruf',
      'page.title': 'Notruf Österreich',
      'page.subtitle': 'Die wichtigsten Notrufnummern auf einen Blick. Tippen Sie auf eine Karte, um direkt anzurufen.',
      'page.openApp': 'App öffnen',
      'page.openAppHint': 'Als App auf dem Smartphone installierbar',
      'alert.label': 'Bei akuter Lebensgefahr wählen Sie den Euro-Notruf',
      'alert.call': '112 anrufen',
      'euro.name': 'Euro-Notruf',
      'euro.hint': 'Akute Lebensgefahr · europaweit',
      'rescue.name': 'Rettung',
      'rescue.hint': 'Medizinischer Notfall, Verletzte',
      'fire.name': 'Feuerwehr',
      'fire.hint': 'Brand, Unfall, technische Hilfe',
      'police.name': 'Polizei',
      'police.hint': 'Gefahr für Personen, Straftaten',
      'poison.name': 'VIZ – Giftnotruf',
      'poison.hint': 'Vergiftungsinformationszentrale · 24 h',
      'doctor.name': 'Ärzte-Notdienst',
      'doctor.hint': 'Arzt außerhalb der Ordinationszeiten',
      'footer.note': 'Im Zweifel immer 112 wählen – der Euro-Notruf ist in ganz Europa kostenlos erreichbar.',
      'footer.offline': 'Die Nummern funktionieren auch ohne Internetverbindung.',
    }

    const EN = {
      'panel.label': 'Emergency numbers',
      'page.title': 'Emergency numbers Austria',
      'page.subtitle': "The most important emergency numbers at a glance. Tap a card to call directly.",
      'page.openApp': 'Open app',
      'page.openAppHint': 'Installable as an app on your phone',
      'alert.label': 'In acute danger to life, call the European emergency number',
      'alert.call': 'Call 112',
      'euro.name': 'European emergency',
      'euro.hint': 'Acute danger to life · Europe-wide',
      'rescue.name': 'Ambulance',
      'rescue.hint': 'Medical emergencies, injured people',
      'fire.name': 'Fire brigade',
      'fire.hint': 'Fire, accidents, technical rescue',
      'police.name': 'Police',
      'police.hint': 'Danger to people, crime',
      'poison.name': 'Poison control (VIZ)',
      'poison.hint': 'Poison information centre · 24 h',
      'doctor.name': 'Doctors on call',
      'doctor.hint': 'Doctor outside office hours',
      'footer.note': 'When in doubt, always call 112 – the European emergency number is free throughout Europe.',
      'footer.offline': 'These numbers work without an internet connection.',
    }

    /**
     * One tappable number. `href` is the dial target, `number` the visible one;
     * the accent identifies the service and is the only literal color here.
     */
    const CARDS = [
      { key: 'euro', href: 'tel:112', number: '112', glyph: 'phone', accent: '#b3261e' },
      { key: 'rescue', href: 'tel:144', number: '144', glyph: 'cross', accent: '#0b5394' },
      { key: 'fire', href: 'tel:122', number: '122', glyph: 'flame', accent: '#c2410c' },
      { key: 'police', href: 'tel:133', number: '133', glyph: 'shield', accent: '#16365c' },
      { key: 'poison', href: 'tel:+4314064343', number: '01 406 43 43', glyph: 'flask', accent: '#156b3f' },
      { key: 'doctor', href: 'tel:141', number: '141', glyph: 'clock', accent: '#6a3fa0' },
    ]

    /** Glyph paths on a 24×24 grid, drawn in the chip's white. */
    const GLYPHS = {
      phone: {
        stroke: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',
      },
      cross: { fill: 'M14 2h-4v8H2v4h8v8h4v-8h8v-4h-8z' },
      flame: { fill: 'M13.5 2c.4 3 2.4 4.6 3.9 6.3A8.6 8.6 0 0 1 19.5 14a7.5 7.5 0 0 1-15 0c0-2.2 1-4.2 2.6-5.9.5 1 1.3 1.8 2.3 2.2C9.8 7.6 10.9 4.5 13.5 2z' },
      shield: { fill: 'M12 2 3.5 5.6v6.2c0 4.6 3.4 8.1 8.5 10.2 5.1-2.1 8.5-5.6 8.5-10.2V5.6L12 2z' },
      flask: {
        stroke: 'M9 3h6M10 3v5.5L5.2 17.2A2.5 2.5 0 0 0 7.4 21h9.2a2.5 2.5 0 0 0 2.2-3.8L14 8.5V3',
        extra: 'M7.7 15.5h8.6',
      },
      clock: { stroke: 'M12 7.5V12l3 1.8', circle: true },
    }

    /** Panel page styles; inherits every surface and text color from the theme. */
    const CSS = `
.nr-page{height:100%;min-height:0;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}
.nr-scroll{flex:1;min-height:0;overflow-y:auto;padding:calc(var(--dsh-frame-top-clearance,0px) + 28px) clamp(16px,4vw,40px) 40px}
.nr-wrap{width:100%;max-width:960px;margin:0 auto}
.nr-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 24px;margin:0 0 20px}
.nr-heading{min-width:0}
.nr-title{margin:0;font-size:26px;line-height:1.2;font-weight:600;letter-spacing:-0.01em}
.nr-sub{margin:6px 0 0;max-width:56ch;font-size:14px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.nr-open{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex:none;min-height:44px;padding:10px 14px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600;line-height:1.2;text-decoration:none}
.nr-open-arrow{color:var(--dsw-alias-label-secondary);font-size:14px}
.nr-open:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.nr-alert{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 20px;margin:0 0 20px;padding:16px 20px;border-radius:14px;background:#b3261e;color:#fff;text-decoration:none}
.nr-alert-text{font-size:15px;font-weight:600;line-height:1.35}
.nr-alert-number{font-size:30px;font-weight:700;line-height:1;letter-spacing:-0.02em;font-variant-numeric:tabular-nums}
.nr-alert:focus-visible{outline:2px solid var(--dsw-alias-label-primary);outline-offset:2px}
.nr-alert:active{background:#8f1c16}
.nr-grid{list-style:none;margin:0;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(258px,1fr))}
.nr-card{display:flex;flex-direction:column;gap:8px;min-height:132px;box-sizing:border-box;padding:16px 18px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:16px;background:var(--dsw-alias-card-fill);color:var(--dsw-alias-label-primary);text-decoration:none;transition:background-color .15s ease}
.nr-card:active{background:var(--dsw-alias-interactive-bg-active)}
.nr-card:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.nr-card-top{display:flex;align-items:center;gap:10px;min-width:0}
.nr-chip{flex:none;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:10px;background:var(--nr-accent);color:#fff}
.nr-name{min-width:0;font-size:14px;font-weight:600;line-height:1.3}
.nr-number{margin-top:auto;font-size:32px;font-weight:700;line-height:1.05;letter-spacing:-0.02em;font-variant-numeric:tabular-nums;white-space:nowrap}
.nr-hint{font-size:12px;line-height:1.35;color:var(--dsw-alias-label-secondary)}
.nr-foot{display:flex;flex-direction:column;gap:4px;margin:22px 0 0;padding-top:16px;border-top:1px solid var(--dsw-alias-border-l1)}
.nr-foot p{margin:0;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
@media (hover: hover) {
  .nr-open:hover{background:var(--dsw-alias-bg-layer-2)}
  .nr-alert:hover{background:#9c1f18}
  .nr-card:hover{background:var(--dsw-alias-card-fill-hover)}
}
@media (forced-colors: active) {
  .nr-card,.nr-alert,.nr-chip{border:1px solid CanvasText}
}
@media (max-width: 640px) {
  .nr-title{font-size:22px}
  .nr-number{font-size:28px}
  .nr-alert-number{font-size:26px}
}
@media (prefers-reduced-motion: reduce) {
  .nr-card{transition:none}
}
`

    /**
     * Draw one service glyph.
     * @param props - the glyph name from {@link GLYPHS}.
     * @returns the svg element.
     */
    function Glyph({ name }) {
      const glyph = GLYPHS[name] ?? {}
      const common = {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }
      const parts = []
      if (glyph.circle) parts.push(h('circle', { key: 'circle', cx: 12, cy: 12, r: 9, ...common }))
      if (glyph.stroke) parts.push(h('path', { key: 'stroke', d: glyph.stroke, ...common }))
      if (glyph.extra) parts.push(h('path', { key: 'extra', d: glyph.extra, ...common }))
      if (glyph.fill) parts.push(h('path', { key: 'fill', d: glyph.fill, fill: 'currentColor' }))
      return h('svg', { viewBox: '0 0 24 24', width: 22, height: 22, 'aria-hidden': 'true', focusable: 'false', style: { display: 'block' } }, parts)
    }

    /**
     * The sidebar's panel icon: the emergency cross, sized by the sidebar.
     * @param props - the sidebar's icon share.
     * @returns the icon element.
     */
    function NotrufPanelIcon({ size }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 36 36', 'aria-hidden': 'true', focusable: 'false', style: { display: 'block' } },
        h('g', { transform: 'translate(18 18) scale(0.75) translate(-18 -18)' },
          h('path', { fill: '#c62828', d: 'M14.2 2h7.6a2.2 2.2 0 0 1 2.2 2.2v7.6h7.6A2.2 2.2 0 0 1 34 14.2v7.6a2.2 2.2 0 0 1-2.2 2.2h-7.6v7.6A2.2 2.2 0 0 1 21.8 34h-7.6a2.2 2.2 0 0 1-2.2-2.2v-7.6H4.2A2.2 2.2 0 0 1 2 21.8v-7.6A2.2 2.2 0 0 1 4.2 12h7.6V4.2A2.2 2.2 0 0 1 14.2 2z' })))
    }

    /** Origin-relative URL of the installable app served by the Host half. */
    const APP_URL = (typeof window === 'undefined' ? '' : window.location.origin) + PWA_PATH

    /**
     * The main panel: the alert banner and one card per emergency number.
     * @param props - the slot's translated text seat.
     * @returns the panel page.
     */
    function NotrufPage({ t }) {
      const tt = typeof t === 'function' ? t : (key) => key
      return h('section', { className: 'nr-page' },
        h('style', null, CSS),
        h('div', { className: 'nr-scroll' },
          h('div', { className: 'nr-wrap' },
            h('header', { className: 'nr-head' },
              h('div', { className: 'nr-heading' },
                h('h1', { className: 'nr-title' }, tt('page.title')),
                h('p', { className: 'nr-sub' }, tt('page.subtitle'))),
              h('a', {
                className: 'nr-open',
                href: APP_URL,
                target: '_blank',
                rel: 'noopener noreferrer',
                title: tt('page.openAppHint'),
              }, tt('page.openApp'), h('span', { className: 'nr-open-arrow', 'aria-hidden': 'true' }, '\u2197'))),
            h('a', { className: 'nr-alert', href: 'tel:112' },
              h('span', { className: 'nr-alert-text' }, tt('alert.label')),
              h('span', { className: 'nr-alert-number' }, '112')),
            h('ul', { className: 'nr-grid' }, CARDS.map((card) => h('li', { key: card.key },
              // No aria-label: the visible name, number and hint are the accessible
              // name, exactly as in the standalone app.
              h('a', {
                className: 'nr-card',
                href: card.href,
                style: { '--nr-accent': card.accent },
              },
              h('span', { className: 'nr-card-top' },
                h('span', { className: 'nr-chip' }, h(Glyph, { name: card.glyph })),
                h('span', { className: 'nr-name' }, tt(card.key + '.name'))),
              h('span', { className: 'nr-number' }, card.number),
              h('span', { className: 'nr-hint' }, tt(card.key + '.hint')))))),
            h('footer', { className: 'nr-foot' },
              h('p', null, tt('footer.note')),
              h('p', null, tt('footer.offline'))))))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, 'de', DE), 'notruf: german dictionary')
        ctx.effect(() => ctx.locale.register(NS, 'en', EN), 'notruf: english dictionary')
        const t = ctx.locale.bind(NS)
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 5,
          locale: NS,
          label: () => t('panel.label'),
        }, NotrufPanelIcon))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, NotrufPage))
      },
    }
  },
})
