// The island's Discord call: who is in it, who is talking, who is muted, from the Discord app's own local connection (app/discordrpc.mjs
// tells {t:'discord.call'} and {t:'discord.rpc'}); nothing reads Discord's window.
//   - in the notch: Discord's segment becomes the faces of the people in the call, a green ring on whoever is talking, a red dot on anyone
//     muted (up to four, then +n)
//   - its click: the call card stretches out of the notch, the faces large with the clock at the right as windrobe's, and under them your
//     own buttons: mute, deafen, leave, open Discord. Each press is one command to Discord; nothing is pressed by itself.
//   - "Open Discord" brings the Discord app forward, or starts it.
// No call (or the call row not set up, or Discord not running): Discord's segment is its badge and unread count, as before.
import { el, engine, host, on as hear, clock } from './link.js'
import { glyph, G } from './island-face.js'

const MIC = '<rect x="5.6" y="1.8" width="4.8" height="8" rx="2.4" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" d="M3.4 7.8a4.6 4.6 0 0 0 9.2 0M8 12.4v2"/>'
const MICOFF = MIC + '<path stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M2.5 2.5l11 11"/>'
const EAR = '<path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M2.6 10V8a5.4 5.4 0 0 1 10.8 0v2"/><rect x="1.8" y="9" width="3.2" height="5" rx="1.3" fill="currentColor"/><rect x="11" y="9" width="3.2" height="5" rx="1.3" fill="currentColor"/>'
const EAROFF = EAR + '<path stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M2.5 2.5l11 11"/>'
const LEAVE = '<path fill="currentColor" d="M8 6.2c2.6 0 5 .8 6.3 2.1.5.5.5 1.2.1 1.7l-1 1.1c-.3.4-.9.5-1.4.3l-1.6-.7c-.4-.2-.6-.6-.6-1V8.4A9 9 0 0 0 8 8.1a9 9 0 0 0-1.8.3v1.3c0 .4-.2.8-.6 1l-1.6.7c-.5.2-1.1.1-1.4-.3l-1-1.1c-.4-.5-.4-1.2.1-1.7C3 7 5.4 6.2 8 6.2z"/>'

/* the Discord app forward, or started: Workstation.exe does it (as every Discord button does since the web Discord went) */
export async function bringDiscord() { host({ t: 'discord', on: true }); return true }

// ctx: { box, face, on(), say(text) }
export function call(ctx) {
  const { face } = ctx
  let C = { on: false, people: [], me: null, channel: null }, rpc = { state: 'off', why: '' }, card = null
  const listeners = new Set()
  hear('discord.call', m => { C = { on: !!m.on, people: Array.isArray(m.people) ? m.people : [], me: m.me ?? null, channel: m.channel ?? null }; for (const f of listeners) f(); if (face.kind() === 'call' && !C.on) { face.show(null); card = null } else if (card?.isConnected) paintCard() })
  hear('discord.rpc', m => { rpc = { state: m.state || 'off', why: m.why || '', client: m.client }; for (const f of listeners) f() })
  const meP = () => C.people.find(p => p.id === C.me) ?? null

  /* a face: the avatar comes from the engine as a data: URL (the page never reaches the internet); until it has come, the name's first letter */
  const tip = p => p.name + (p.speaking ? ', talking' : '') + (p.deaf ? ', deafened' : p.mute ? ', muted' : '')
  function pic(f, p) {
    const want = /^data:image\//.test(p.avatar || '') ? p.avatar : ''
    if (f.dataset.pic === want && f.firstChild) return; f.dataset.pic = want
    f.replaceChildren(want ? el('img', { src: want, alt: '', draggable: 'false' }) : el('b', { class: 'cini', 'aria-hidden': 'true' }, (Array.from(String(p.name || '?').trim())[0] || '?').toUpperCase()), el('i', { 'aria-hidden': 'true' }))
  }
  function faceOf(p, big, cls = '') { const f = el('span', { class: 'cface' + (big ? ' big' : '') + (cls ? ' ' + cls : ''), 'data-id': p.id }); touch(f, p); return f }
  /* only what changed: the ring, the muted dot, the name, the picture once it came */
  function touch(n, p) {
    const f = n.classList.contains('cface') ? n : n.querySelector('.cface'); if (!f) return
    f.classList.toggle('talk', !!p.speaking); f.classList.toggle('muted', !!(p.mute || p.deaf)); f.title = tip(p); pic(f, p)
    n.classList.toggle('talk', !!p.speaking)
    const nm = n.querySelector('.cname'); if (nm && nm.textContent !== p.name) nm.textContent = p.name
    const st = n.querySelector('.cstate'); if (st) st.textContent = p.speaking ? 'Talking' : p.deaf ? 'Deafened' : p.mute ? 'Muted' : p.id === C.me ? 'You' : ''
  }
  const same = (box, l, more) => box && box.children.length === l.length + (more > 0 ? 1 : 0) && l.every((p, i) => box.children[i]?.dataset.id === p.id)
  /* the call's name: the channel's, or for a call with no channel name (a DM or group call) who it is with */
  const where = () => C.channel?.name ? C.channel.name : (() => { const o = C.people.filter(p => p.id !== C.me).map(p => p.name); return o.length ? 'Call with ' + (o.length > 2 ? o.slice(0, 2).join(', ') + ' and ' + (o.length - 2) + ' more' : o.join(' and ')) : 'In a call' })()
  const who = (p, cls) => el('span', { class: 'cwho ' + cls, 'data-id': p.id }, faceOf(p, true), el('small', { class: 'cname' }, p.name))
  /* the notch's Discord segment: faces while in a call */
  function paintSeg(seg) {
    let f = seg.querySelector('.idfaces'); if (!f) { f = el('span', { class: 'idfaces' }); seg.prepend(f) }
    seg.classList.toggle('incall', C.on && C.people.length > 0)
    if (!C.on) { f.replaceChildren(); return }
    const l = C.people.slice(0, 4), more = C.people.length - l.length
    if (same(f, l, more)) { l.forEach((p, i) => touch(f.children[i], p)); return } /* only the rings change: nothing is drawn again */
    f.replaceChildren(...l.map(p => faceOf(p)), ...(more > 0 ? [el('span', { class: 'cmore' }, '+' + more)] : [])) /* never a null: replaceChildren would write it as the word "null" */
  }

  // ---- the call card
  let clockT = 0
  function open() {
    if (!C.on) return false
    card = el('div', { class: 'gcard gcall' })
    paintCard(true)
    const n = Math.min(6, C.people.length)
    face.show({ kind: 'call', node: card, w: Math.max(380, 110 + n * 70 + 110), h: 160, top: 0, glow: '88,101,242' })
    clearInterval(clockT); clockT = setInterval(() => { if (!card?.isConnected) { clearInterval(clockT); clockT = 0; return } const t = card.querySelector('.ctime'); if (t) t.textContent = clock(new Date()) }, 15000)
    return true
  }
  function paintCard(first) {
    if (!card) return
    const m = meP(), btn = (g, label, fn, on) => el('button', { class: 'cbtn' + (on ? ' on' : ''), type: 'button', title: label, 'aria-label': label, 'aria-pressed': String(!!on), onclick: e => { e.stopPropagation(); fn() } }, glyph(g))
    const l = C.people.slice(0, 6), more = C.people.length - l.length
    const row = card.querySelector('.cfaces')
    if (!first && same(row, l, more)) {
      l.forEach((p, i) => touch(row.children[i], p)); card.querySelector('.cbar small').textContent = 'Voice · ' + where()
      const b = card.querySelectorAll('.cbtn'); b[0]?.classList.toggle('on', !!m?.mute); b[1]?.classList.toggle('on', !!m?.deaf); return
    }
    card.replaceChildren(
      el('div', { class: 'ctop st' }, el('div', { class: 'cfaces' }, ...l.map(p => who(p, 'ccard')), more > 0 ? el('span', { class: 'cmore big' }, '+' + more) : null), el('b', { class: 'ctime' }, clock(new Date()))),
      el('div', { class: 'cbar st' }, el('small', {}, 'Voice · ' + where()),
        el('span', { class: 'cbtns' },
          btn(m?.mute ? MICOFF : MIC, m?.mute ? 'Unmute' : 'Mute', () => engine({ t: 'discord.rpc.mute', on: !meP()?.mute }), m?.mute),
          btn(m?.deaf ? EAROFF : EAR, m?.deaf ? 'Undeafen' : 'Deafen', () => engine({ t: 'discord.rpc.deaf', on: !meP()?.deaf }), m?.deaf),
          el('button', { class: 'cbtn leave', type: 'button', title: 'Leave the call', 'aria-label': 'Leave the call', onclick: e => { e.stopPropagation(); engine({ t: 'discord.rpc.leave' }) } }, glyph(LEAVE)),
          el('button', { class: 'cbtn', type: 'button', title: 'Open Discord', 'aria-label': 'Open Discord', onclick: e => { e.stopPropagation(); bringDiscord() } }, glyph(G.chat)))))
  }
  /* the same row inside the Discord pill's card (#discall), when the pill is not in the notch */
  function row() {
    if (!C.on) return null
    const m = meP()
    return el('div', { class: 'dcall' }, el('div', { class: 'cfaces' }, ...C.people.slice(0, 6).map(p => who(p, 'ccard'))),
      el('div', { class: 'dacts' },
        el('button', { type: 'button', onclick: () => engine({ t: 'discord.rpc.mute', on: !meP()?.mute }) }, m?.mute ? 'Unmute' : 'Mute'),
        el('button', { type: 'button', onclick: () => engine({ t: 'discord.rpc.deaf', on: !meP()?.deaf }) }, m?.deaf ? 'Undeafen' : 'Deafen'),
        el('button', { type: 'button', onclick: () => engine({ t: 'discord.rpc.leave' }) }, 'Leave')))
  }
  /* the opened island's Call tab (island-tabs.js): the call's name, everyone's face and name with who talks and who is muted, your own
     mute, deafen and leave, and Discord forward. tab() builds it, tab.paint() changes it in place */
  let tv = null
  function tab() {
    const b = (g, label, cls, fn) => el('button', { class: 'kbtn ' + cls, type: 'button', title: label, 'aria-label': label, onclick: e => { e.stopPropagation(); fn() } }, glyph(g), el('span', {}, label))
    tv = { title: el('b', {}), count: el('small', {}), grid: el('div', { class: 'kgrid st' }),
      mute: b(MIC, 'Mute', 'kmute', () => engine({ t: 'discord.rpc.mute', on: !meP()?.mute })), deaf: b(EAR, 'Deafen', 'kdeaf', () => engine({ t: 'discord.rpc.deaf', on: !meP()?.deaf })),
      leave: b(LEAVE, 'Leave', 'kleave', () => engine({ t: 'discord.rpc.leave' })), open: b(G.discord, 'Open Discord', 'kopen', () => bringDiscord()) }
    tv.node = el('div', { class: 'tcall' }, el('div', { class: 'khead st' }, el('span', { class: 'kbadge', 'aria-hidden': 'true' }, glyph(G.discord)), el('span', { class: 'ktx' }, tv.title, tv.count)),
      tv.grid, el('div', { class: 'kbtns st' }, tv.mute, tv.deaf, tv.leave, tv.open))
    paintTab(); return tv.node
  }
  function paintTab() {
    if (!tv) return
    const l = C.people.slice(0, 8), more = C.people.length - l.length, m = meP()
    tv.title.textContent = where(); tv.count.textContent = C.people.length === 1 ? 'Just you' : C.people.length + ' in the call' + (C.people.some(p => p.speaking) ? ' · ' + C.people.filter(p => p.speaking).map(p => p.name).join(', ') + ' talking' : '')
    if (same(tv.grid, l, more)) l.forEach((p, i) => touch(tv.grid.children[i], p))
    else { tv.grid.replaceChildren(...l.map(p => { const n = el('span', { class: 'cwho kwho', 'data-id': p.id }, faceOf(p, true), el('small', { class: 'cname' }, p.name), el('small', { class: 'cstate' })); touch(n, p); return n }), ...(more > 0 ? [el('span', { class: 'cmore big' }, '+' + more)] : [])) }
    const set = (n, on, g, label) => { n.classList.toggle('on', !!on); n.setAttribute('aria-pressed', String(!!on)); n.title = label; n.setAttribute('aria-label', label); n.replaceChildren(glyph(g), el('span', {}, label)) }
    set(tv.mute, m?.mute, m?.mute ? MICOFF : MIC, m?.mute ? 'Unmute' : 'Mute'); set(tv.deaf, m?.deaf, m?.deaf ? EAROFF : EAR, m?.deaf ? 'Undeafen' : 'Deafen')
  }
  tab.h = () => 44 + Math.ceil(Math.max(1, Math.min(8, C.people.length) + (C.people.length > 8 ? 1 : 0)) / 4) * 96 + 52
  tab.paint = paintTab
  engine({ t: 'discord.rpc.state' }) /* what it knows now, once */
  return { on: () => C.on, state: () => C, rpc: () => rpc, paintSeg, open, row, tab, listen: f => listeners.add(f) }
}
