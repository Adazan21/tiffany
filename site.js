// Win.lumen's web page. The scene is the desktop's own 3D engine (engine/, copied from the app by build.mjs), running live in your browser:
// the core, the floor it floats over and a rolling count above it. The names around the edge open glass over it, as on the desktop.
import { world } from './engine/world.js'
import { cells } from './engine/font.js'
import { butterfly } from './butterfly.js'
import { roadmap, suggest, CORE_X, CORE_SC } from './road.js'
import { inside } from './inside.js'

const $ = s => document.querySelector(s), canvas = $('#scene'), body = document.body
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const TAU = Math.PI * 2, N = 6400, mix = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = k => k * k * (3 - 2 * k)
const TINT = { home: [.4, .65, 1], island: [1, .62, .42], inside: [.5, .72, 1], road: [.45, .9, .72], film: [1, .56, .42], live: [.25, .95, .65], does: [.45, .68, 1], games: [.72, .45, 1], get: [1, .8, .35], source: [.62, .78, .95] }

let W3 = null
try { W3 = document.documentElement.classList.contains('phone') ? null : world(canvas) } catch (e) { console.error(e); body.classList.add('flat') } /* phones get phone.js's page, without the 3D scene */
const D = W3?.data, A = new Float32Array(N * 12)
// the road map is built in the scene on a big enough screen with a capable graphics card; on a phone, a small window or a slow card it opens as a page like the others
let gap = 16.7 /* how far apart pictures are here, smoothed */
const weakGPU = (() => { try { const gl = canvas.getContext('webgl2'), x = gl?.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : '') } catch { return false } })()
const RM = W3 ? roadmap({ W3, N, section: document.querySelector('#parts section[data-id="road"]'), calm }) : null
const road3d = () => !!RM && !weakGPU && gap < 34 && innerWidth >= 1500 && innerHeight >= 820 && !matchMedia('(pointer: coarse)').matches
function put(i, x, y, z, w, h, e, r, g, b, l, turn = 0, roll = 0) { const o = i * 12; A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = turn; A[o + 4] = w; A[o + 5] = h; A[o + 6] = e; A[o + 7] = roll; A[o + 8] = r; A[o + 9] = g; A[o + 10] = b; A[o + 11] = l }

// the core: a ring of blocks, breathing; it slides aside when a part opens
const RING = 3600
function ring(i0, t, col, off, sc) {
  for (let j = 0; j < RING; j++) {
    const f = (j % 72) / 72, u = f * TAU + t * .18, v = Math.floor(j / 72) / 50 * TAU, w = Math.sin(u * 3 + v * 2 + t * 1.6) * .5 + .5, R = 4.4 * sc, r = 1.7 * sc
    const x = (R + r * Math.cos(v)) * Math.cos(u), y = r * Math.sin(v), z = (R + r * Math.cos(v)) * Math.sin(u), yy = y * Math.cos(.35) - z * Math.sin(.35), zz = y * Math.sin(.35) + z * Math.cos(.35)
    put(i0 + j, x + off, yy + .6, zz, .26, .26, .26, mix(col[0] * .5, col[0], w), mix(col[1] * .5, col[1], w), mix(col[2] * .6, col[2], w), .08 + w * .22, u, v)
  }
  return i0 + RING
}
function floor(i0, t) { let i = i0; for (let gx = 0; gx < 60; gx++) for (let gz = 0; gz < 40; gz++, i++) put(i, (gx - 30) * 1.1, -5 + Math.sin(gx * .25 + t * .8) * Math.cos(gz * .3 + t * .6) * .18, -gz * 1.1 + 19, .9, .12, .9, .035, .05, .11, .012 + .045 * Math.max(0, Math.sin(gx * .3 + gz * .25 - t * 1.4))); return i } /* darker than the desktop's, so the words over it read */
function digits(i0, text, P0, x0, y) { const c = cells(text, 1), m = c.out.length / 2; for (let j = 0; j < m; j++) put(i0 + j, x0 - c.w * P0 / 2 + c.out[j * 2] * P0, y + (3 - c.out[j * 2 + 1]) * P0, 0, P0 * .9, P0 * .9, P0 * .9, .84, .95, 1, .55); return i0 + m }

// a sample count that rolls up in bursts, the way a busy day does
let count = 184200 + Math.floor(Math.random() * 40000), want = count, burst = 0
setInterval(() => { if (Math.random() < .18) burst = 30 + Math.random() * 60; if (burst > 0) { const n = Math.ceil(3 + Math.random() * 14); want += n; burst-- } }, 120)

let ringAt = { x: innerWidth / 2, y: innerHeight * .45 } /* where the ring sits on screen, for the butterfly */
const view = { col: [...TINT.home], off: 0, sc: 1, open: 0, aside: -14, road: 0, sway: 1 }
let target = 'home', open = null, last = performance.now(), t0 = last
function frame(now) {
  requestAnimationFrame(frame); if (now - last < 15.5) return /* at most 60 frames a second, even on a 144 Hz screen */
  if (!W3 || document.hidden) return
  gap += (Math.min(100, now - last) - gap) * .04
  const dt = Math.min(.05, (now - last) / 1000), t = (now - t0) / 1000 * (calm ? .35 : 1); last = now
  const k = 1 - Math.exp(-dt * 3.2), aim = TINT[open ?? target] ?? TINT.home
  for (let j = 0; j < 3; j++) view.col[j] = mix(view.col[j], aim[j], k)
  view.open = mix(view.open, open ? 1 : 0, 1 - Math.exp(-dt * 4))
  const wide = innerWidth > 860, slide = wide ? view.open : 0, rm = !!RM && (RM.state === 'build' || RM.state === 'rest')
  view.road = mix(view.road, rm ? 1 : 0, 1 - Math.exp(-dt * 5)); view.sway = rm ? (view.sway < .003 ? 0 : mix(view.sway, 0, 1 - Math.exp(-dt * 7))) : mix(view.sway, 1, 1 - Math.exp(-dt * 2)) /* with the road map out the camera holds still, so its words stay put */
  view.off = view.aside * sm(slide); view.sc = mix(1, mix(.7, CORE_SC, view.road), sm(slide))
  count += Math.ceil((want - count) * Math.min(1, dt * 6))
  const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, W * H > 2.4e6 ? 1 : 1.5)
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr) }
  let i = ring(0, t, view.col, view.off, view.sc); i = floor(i, t); i = digits(i, count.toLocaleString('en-US'), .19 * mix(1, .8, sm(slide)) * (1 - sm(view.road)), view.off * .92, 5.2 - slide * .4) /* the count steps back while the road map is out */
  for (; i < N; i++) put(i, 0, -40, 0, 0, 0, 0, 0, 0, 0, 0)
  D.set(A)
  const aspect = W / H, back = aspect < 1.2 ? 36 + (1.2 - aspect) * 18 : 33
  const rc = { core: [view.off, .6, 0], back, fov: .74, W, H, dpr, dt }, nb = RM ? RM.frame(now, rc) : 0 /* the road map's bricks, after the core's in the same buffer */
  W3.fly([Math.sin(t * .12) * 1.4 * view.sway, 3, back], [0, -.2, 0], .74, 0, 0, Math.sin(t * .1) * .01 * view.sway)
  RM?.place(rc)
  // with a part open, the core settles in the middle of the free space on the left; the count's label sits just above its digits
  { const r = W3.project([view.off, .6, 0]); ringAt = { x: r[0] / dpr, y: r[1] / dpr } }
  if (open && wide) { const p0 = W3.project([view.off, .6, 0]), p1 = W3.project([view.off + 1, .6, 0]), s = (p1[0] - p0[0]) / dpr; if (s > 0) view.aside = mix(view.aside, view.aside + (W * mix(.18, CORE_X, view.road) - p0[0] / dpr) / s, .2) }
  const q = W3.project([view.off * .92, 5.2 - slide * .4 + 4.2 * .19 * mix(1, .8, sm(slide)), 0]); $('#countlabel').style.transform = `translate(${(q[0] / dpr).toFixed(1)}px,${(q[1] / dpr - 8).toFixed(1)}px) translate(-50%,-100%)`
  const tint = view.col, lp = new Float32Array(40), lc = new Float32Array(30)
  ;[[view.off, -2.6, 0, 9], [5, 6, 9, 9], [-6, 4, 6, 6]].forEach((l, j) => { lp.set(l, j * 4); lc.set(tint.map(v => v * v), j * 3) })
  W3.draw(N + nb, { still: false, sun: [.42, .8, .43], sunC: [.15, .18, .28], sky: [.016, .02, .034], lp, lc, centre: [0, 0, 0], reach: 26, fy: .5, soft: .12, night: .8, glow: .25, t, top: [0, 0, 0], low: [0, 0, 0], fog: .002 }) /* OLED black: pixels that show nothing are off */
  document.documentElement.style.setProperty('--tint', aim.map(v => Math.round(v * 255)).join(','))
}
requestAnimationFrame(frame)

// which version of each video plays smoothly here: 4K (AV1) where the browser says it can, otherwise 1440p, never lower.
// The trailer also needs a quick connection for 4K; it steps down by itself if it stalls, and the button on it lets you choose.
const AV1 = 'video/mp4; codecs="av01.0.13M.08"'
const smooth = async (w, h, br) => { try { const r = await navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: AV1, width: w, height: h, bitrate: br, framerate: 60 } }); return r.supported && r.smooth } catch { return false } }
const quick = () => { const c = navigator.connection; return !c || !c.saveData && (c.downlink ?? 20) >= 8 }
const tier = (async () => { const av1 = document.createElement('video').canPlayType(AV1) !== '', k4 = av1 && await smooth(3840, 2160, 9e6), k2 = av1 && await smooth(2560, 1440, 5.5e6); return { clip: k4 ? '' : '-h264', k4: k4 && quick(), k2 } })()
const FILMS = { '4K': 'film-2160.mp4', '1440p': 'film-1440.mp4', '1440p ': 'film-1440-h264.mp4' }
let pick = 'Auto'; try { pick = localStorage.getItem('ws-q') || 'Auto' } catch {}
async function film(v, q) {
  const t = await tier, best = t.k4 ? '4K' : t.k2 ? '1440p' : '1440p ', want = pick === 'Auto' ? best : pick === '4K' && t.k2 ? '4K' : t.k2 ? '1440p' : '1440p '
  const at = v.currentTime || 0, playing = !v.paused; v.src = 'media/' + FILMS[want]; v.dataset.q = want; if (at) v.currentTime = at; if (playing || !at) v.play().catch(() => {})
  q.textContent = (pick === 'Auto' ? 'Auto · ' : '') + want.trim(); q.hidden = false
  let stalls = 0; v.onwaiting = () => { if (v.dataset.q === '4K' && pick === 'Auto' && ++stalls >= 2 && v.currentTime > 1) { pick = 'Auto'; t.k4 = false; film(v, q) } } /* stalls twice: one step down, same moment */
}
tier.then(t => document.querySelectorAll('.pv video[data-v]').forEach(v => { v.src = `media/${v.dataset.v}${t.clip}.mp4`; v.preload = 'metadata' }))

// the date line, as on the desktop
const when = () => { const d = new Date(); $('#when').textContent = d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }) + '   ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }
when(); setInterval(when, 15000)

// the way round the page: the next name to look at pulses in moving colour. Hovering it starts a 4-second wait, then the next one takes over.
// The island first, then trying the real desktop, then the film, then getting it. A visitor who comes back carries on where they were.
const PATH = ['island', 'live', 'film', 'get']
let step = 0, waiting = 0; try { step = Math.min(PATH.length, +(localStorage.getItem('ws-step') ?? 0) || 0) } catch {}
if (/[?&]tour\b/.test(location.search)) { step = 0; try { localStorage.removeItem('ws-step') } catch {} } /* ?tour starts the guided tour again */
let lit = null /* the name the butterfly has flown into; only then does it light up */
const guide = () => document.querySelectorAll('.spot').forEach(s => s.classList.toggle('next', s.dataset.id === PATH[step] && lit === PATH[step]))
const seen = id => { if (id !== PATH[step] || waiting) return; waiting = setTimeout(() => { waiting = 0; step++; try { localStorage.setItem('ws-step', step) } catch {} guide() }, 4000) }
guide()
butterfly({ from: () => ringAt, target: () => step < PATH.length ? document.querySelector(`.spot[data-id="${PATH[step]}"] b`) : null, hidden: () => !!open, landed: () => { lit = PATH[step]; guide() } })
// the names around the edge: hover to colour the scene, click to open
for (const s of document.querySelectorAll('.spot')) {
  const v = s.querySelector('.pv video')
  s.onmouseenter = () => { v?.play().catch(() => {}); target = s.dataset.id; s.classList.add('on'); body.classList.add('hovering'); seen(s.dataset.id) }
  s.onmouseleave = () => { v?.pause(); target = 'home'; s.classList.remove('on'); body.classList.remove('hovering') }
  s.onclick = () => { seen(s.dataset.id); show(s.dataset.id) }
}
document.addEventListener('click', e => { const a = e.target.closest('[data-open]'); if (a) { e.preventDefault(); show(a.dataset.open) } })

function show(id) {
  const src = document.querySelector(`#parts section[data-id="${id}"]`); if (!src) return
  if (id === 'road' && road3d()) { /* the road map: the core slides aside as for any part, then lays its paths of bricks instead of opening glass */
    if (open === 'road' && RM.state !== 'unbuild') return
    stopFilm(); clearTimeout(close.hold); open = 'road'; $('#panel').hidden = true; $('#pbody').replaceChildren(); RM.build(performance.now())
    body.classList.add('open', 'roadmode'); body.classList.remove('hovering'); document.querySelectorAll('.spot').forEach(s => s.classList.remove('on'))
    history.replaceState(null, '', '#road'); RM.layer.querySelector('[data-road-back]').focus({ preventScroll: true }); return
  }
  if (open === 'road') { RM?.unbuild(performance.now()); body.classList.remove('roadmode') } /* from the road map straight to another part */
  stopFilm(); open = id; $('#ptitle').textContent = src.dataset.title; const b = $('#pbody'); b.replaceChildren(...[...src.children].map(n => n.cloneNode(true))); b.scrollTop = 0
  $('#panel').dataset.id = id
  for (const f of b.querySelectorAll('iframe[data-src]')) f.src = f.dataset.src; fit()
  const v = b.querySelector('#film'), q = b.querySelector('.filmbox .q'); if (v) { film(v, q); q.onclick = () => { pick = { Auto: '4K', '4K': '1440p', '1440p': 'Auto' }[pick] ?? 'Auto'; try { localStorage.setItem('ws-q', pick) } catch {} film(v, q) } }
  if (id === 'does') features(b)
  if (id === 'inside') window.__inside = inside(b, { calm }) /* every part live on its own stage (inside.js) */
  $('#panel').hidden = false; body.classList.add('open'); body.classList.remove('hovering'); document.querySelectorAll('.spot').forEach(s => s.classList.remove('on'))
  history.replaceState(null, '', '#' + id); $('#back').focus({ preventScroll: true })
}
// What it does: point at a feature and its clip plays big; left alone, the clips play through in turn, a line under each filling as it plays
function features(root) {
  const items = [...root.querySelectorAll('.feats li')], vids = [...root.querySelectorAll('.stage video')]; let at = -1, front = 0, held = false, tick = 0
  const play = i => { if (i === at) return; at = i; items.forEach((li, k) => { li.classList.toggle('on', k === i); li.style.setProperty('--p', 0) })
    const v = vids[front = 1 - front], o = vids[1 - front], c = items[i].dataset.clip; v.poster = `media/does-${c}.jpg`; tier.then(t => { if (at !== i) return; v.src = `media/does-${c}${t.clip}.mp4`; v.play().catch(() => {}) }); v.classList.add('on'); o.classList.remove('on'); setTimeout(() => { if (!o.classList.contains('on')) o.pause() }, 650) }
  const next = () => play((at + 1) % items.length)
  vids.forEach(v => { v.onended = () => { if (v === vids[front]) { if (held) { v.currentTime = 0; v.play().catch(() => {}) } else next() } } })
  items.forEach((li, k) => { li.onmouseenter = () => { held = true; play(k) }; li.onclick = () => play(k) })
  root.querySelector('.feats').onmouseleave = () => { held = false }
  clearInterval(features.t); features.t = setInterval(() => { if (!root.isConnected) return clearInterval(features.t); const v = vids[front]; if (v.duration) items[at]?.style.setProperty('--p', Math.min(1, v.currentTime / v.duration)) }, 100)
  play(0)
}
function close() {
  if (!open) return
  if (open === 'road' && RM && RM.state !== 'off') { /* the paths go back into the core first, then it slides home */
    if (RM.state === 'unbuild') return; RM.unbuild(performance.now()); history.replaceState(null, '', location.pathname)
    close.hold = setTimeout(() => { if (open === 'road') { open = null; target = 'home'; body.classList.remove('open', 'roadmode') } }, calm ? 60 : 240); return
  }
  stopFilm(); open = null; target = 'home'; body.classList.remove('open'); setTimeout(() => { if (!open) { $('#panel').hidden = true; $('#pbody').replaceChildren() } }, 700); history.replaceState(null, '', location.pathname) }
const stopFilm = () => $('#pbody video')?.pause()
$('#back').onclick = close; $('#edge').onclick = close; if (RM) RM.layer.querySelector('[data-road-back]').onclick = close
addEventListener('keydown', e => { if (e.key === 'Escape' && open) close() })
// the live desktop is laid out at 1920 x 1080 and scaled to fit its frame, so it looks exactly as it does on a monitor
function fit() {
  const fr = $('#pbody .frame'), f = fr?.querySelector('iframe'); if (f) f.style.transform = `scale(${fr.clientWidth / 1920})`
  const ib = $('#pbody .islandbox'), g = ib?.querySelector('iframe'); if (g) { const w = +g.dataset.w, h = +g.dataset.h, k = Math.min(1.6, ib.clientWidth / w); g.style.width = w + 'px'; g.style.height = h + 'px'; g.style.transform = `translateX(-50%) scale(${k})`; ib.style.height = Math.round(h * k) + 'px' } /* the island's own small page, scaled up to fill its box */
}
addEventListener('resize', () => { fit(); if (!RM) return; RM.resized(performance.now()); if (open === 'road' && (RM.state === 'build' || RM.state === 'rest') && !road3d()) show('road') /* too small for the scene now: the page instead */ })
// the suggestion box at the end of the road map: it opens a GitHub issue in a new tab, nothing is sent from here
document.addEventListener('submit', e => { const f = e.target.closest?.('form.suggest'); if (f) { e.preventDefault(); suggest(f) } })
document.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.matches?.('form.suggest textarea')) { e.preventDefault(); suggest(e.target.form) } })
const ph = document.querySelector('#phone .pinside'); if (ph) window.__inside = inside(ph, { calm }) /* the phone's column has the same live stages */
if (location.hash.length > 1) show(location.hash.slice(1))

// the bar: Tiffany answers questions about Win.lumen, here on the page
const FAQ = [
  [/island|notch|dynamic|top of the screen/, 'The island is the notch at the top of your screen. The song, Discord and every notification show in it, and it opens into tabs when your pointer comes. Drag Spotify or Discord off and they float as pills.', 'island'],
  [/notif|message|whatsapp|telegram|discord/, 'Every notification drops from the island at the top: Discord, WhatsApp, Telegram and the rest, with a picture and the words. Discord is your own Discord app, one press away.', 'island'],
  [/real|fake|ad\b|actually|cgi|render/, 'It\'s real. Open "See it live": that\'s the actual desktop, running in your browser with sample chats.', 'live'],
  [/edition|explorer|shell|replace|taskbar|alongside|whole desktop/, 'Two editions: Alongside runs with Windows Explorer, and it\'s the one you download today. Whole desktop replaces Explorer entirely, with the 3D bar as your taskbar. It\'s coming, not released yet.', 'inside'],
  [/price|cost|free|pay|money/, 'Win.lumen is free and open source (MIT). Claude itself uses your own Claude plan.', 'get'],
  [/mac|linux|windows|os\b/, 'Windows 10 and 11, for now.', 'get'],
  [/download|install|get it|setup|where|version/, 'Version 0.3.3 is out: one file from GitHub, then Tiffany sets up the rest with you. Open Get it.', 'get'],
  [/need|require|spec|laptop|gpu|ram|slow|fast/, 'Windows 10 or 11 and any NVIDIA, AMD or Intel graphics. The installer gets Node.js, Claude Code and WebView2 if your PC needs them.', 'get'],
  [/file|search|index|explorer/, 'Files keeps its own index of every file name on every drive: a search answers in 4 ms, where Windows Search takes 119 ms.', 'inside'],
  [/glass|look|design|motion|animat/, 'Every panel is clear glass with its own motif inside, and everything moves with weight and a spring. Less motion keeps it calm.', 'inside'],
  [/claude|anthropic|model|codex|ai\b|token|usage|limit/, 'Tiffany is the AI at the centre. Claude or Codex does the work, under your own account, and your usage limits and token counts show live.', 'inside'],
  [/studio|photo|video|blender|godot|3d\b/, 'Studio has Photo, Video, Motion, Web, 3D and Games, with Tiffany working live inside each one.', 'inside'],
  [/game|steam|epic|xbox|controller/, 'Game mode keeps every Steam account signed in at once, with Epic and Xbox in the same library. Pick who\'s playing, like on a console.', 'games'],
  [/netflix|youtube|twitch|spotify|stream|show/, 'Spotify docks in the island at the top; Netflix, YouTube and Twitch open inside game mode.', 'games'],
  [/privacy|data|safe|secure|password/, 'Your files, settings, brain notes and voice stay on your PC. Chats go to Anthropic under your account, as in the Claude app.', 'source'],
  [/voice|talk|speak|tiffany/, 'Say "Tiffany, open Chrome" or "Tiffany, ask Claude to...". She runs your PC and talks to Claude for you.', 'live'],
  [/code|source|github|open source|licen/, 'All of it is on GitHub under the MIT licence.', 'source'],
  [/name|workstation|lumen/, 'Win.lumen is its name, and Tiffany is still the AI inside.', 'inside'],
]
let typing = 0
$('#bar').onsubmit = e => {
  e.preventDefault(); const q = $('#ask').value.trim().toLowerCase(); if (!q) return
  const hit = FAQ.find(([re]) => re.test(q)), text = hit ? hit[1] : 'I can tell you about the island, the 3D bar, the glass, Files, game mode, privacy, what it needs and how to get it.'
  const a = $('#answer'); a.hidden = false; a.replaceChildren(Object.assign(document.createElement('b'), { textContent: 'Tiffany' }), document.createTextNode(''))
  const node = a.lastChild; let n = 0; clearInterval(typing); typing = setInterval(() => { n += 2; node.textContent = text.slice(0, n); if (n >= text.length) { clearInterval(typing); if (hit) { const go = Object.assign(document.createElement('button'), { className: 'btn', type: 'button', textContent: 'Show me' }); go.style.marginLeft = '10px'; go.onclick = () => { a.hidden = true; show(hit[2]) }; a.append(go) } } }, calm ? 1 : 16)
  $('#ask').value = ''
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('#bar')) $('#answer').hidden = true })

/* Sharing: on a phone, its own share sheet; elsewhere a small glass menu. Repost downloads the 1080p trailer and copies a caption with the link. */
{ const SITE = 'https://adazan21.github.io/tiffany/', TRAILER = SITE + '#film', LINE = 'Your desktop, alive. Win.lumen is a living 3D desktop for Windows, with Tiffany at its centre.', enc = encodeURIComponent
  const menu = document.createElement('div'); menu.id = 'sharemenu'; menu.hidden = true; menu.setAttribute('role', 'menu'); document.body.append(menu)
  const note = t => { let n = document.getElementById('sharenote'); if (!n) { n = document.createElement('div'); n.id = 'sharenote'; document.body.append(n) } n.textContent = t; n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), 2600) }
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy') } catch {} a.remove(); return ok } }
  function open(at, url, text) {
    const places = [['Copy link', null], ['X', 'https://x.com/intent/post?text=' + enc(text) + '&url=' + enc(url)], ['Reddit', 'https://www.reddit.com/submit?url=' + enc(url) + '&title=' + enc(text)], ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + enc(url)], ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + enc(url)], ['WhatsApp', 'https://wa.me/?text=' + enc(text + ' ' + url)], ['Email', 'mailto:?subject=' + enc('Win.lumen: your desktop, alive') + '&body=' + enc(text + '\n\n' + url)]]
    menu.replaceChildren(...places.map(([name, href]) => { const b = document.createElement(href ? 'a' : 'button'); b.textContent = name; b.setAttribute('role', 'menuitem'); if (href) { b.href = href; b.target = '_blank'; b.rel = 'noopener' } else { b.type = 'button'; b.onclick = async () => { note(await copy(url) ? 'Link copied' : url); menu.hidden = true } } return b }))
    const r = at.getBoundingClientRect(); menu.hidden = false; const w = menu.offsetWidth, hh = menu.offsetHeight
    menu.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px'; menu.style.top = (r.top - hh - 10 > 12 ? r.top - hh - 10 : r.bottom + 10) + 'px'
  }
  async function share(kind, at) { const url = kind === 'trailer' ? TRAILER : SITE, text = kind === 'trailer' ? 'Watch the Tiffany trailer. ' + LINE : LINE
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: 'Tiffany', text, url }); return } catch (e) { if (e.name === 'AbortError') return } }
    if (!menu.hidden && menu.dataset.kind === kind) { menu.hidden = true; return } menu.dataset.kind = kind; open(at, url, text) }
  document.addEventListener('click', e => { const s = e.target.closest('[data-share]'); if (s) { e.preventDefault(); return share(s.dataset.share, s) } const r = e.target.closest('[data-repost]'); if (r) { copy(LINE + ' ' + SITE + ' #Tiffany').then(ok => note(ok ? 'Downloading the 1080p trailer. Caption copied: paste it with the video.' : 'Downloading the 1080p trailer.')) } if (!menu.hidden && !menu.contains(e.target)) menu.hidden = true })
  addEventListener('keydown', e => { if (e.key === 'Escape') menu.hidden = true })
}
