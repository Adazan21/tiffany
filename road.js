// The road map, built in the scene: the core lays three paths of bricks, brick by brick. The top one, green, is Now; the middle, amber, is Coming soon;
// the bottom, blue, is Later, and it ends in a small box for suggestions that opens a GitHub issue. Each item on the road map is a milestone: a raised,
// brighter brick with its words over it, in page text placed where the brick is on screen. The bricks share the scene's own block buffer, after the core's,
// so they cost one more batch of instances in the same draw. Once built, nothing runs: the bricks stay in the buffer and the words stay where they are.
const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = k => k * k * (3 - 2 * k), out3 = k => 1 - (1 - k) ** 3
const LANES = [
  { key: 'now', col: [.22, .86, .52], y: .22, at: 0, glow: .14 },
  { key: 'next', col: [.96, .71, .29], y: .44, at: .5, glow: .13 },
  { key: 'later', col: [.36, .61, 1], y: .635, at: 1, glow: .14 },
]
const ISSUES = 'https://github.com/Adazan21/tiffany/issues/new'
export const CORE_X = .14, CORE_SC = .62 /* where the core sits, and how big, while the road map is out */

/** The words for the suggestion box, sent as a new GitHub issue in a new tab. Nothing is sent from the page itself. */
export function suggest(form) {
  const box = form.querySelector('textarea'), text = box.value.trim(), say = form.querySelector('.said')
  if (!text) { box.focus(); form.classList.remove('need'); void form.offsetWidth; form.classList.add('need'); return }
  const title = text.replace(/\s+/g, ' ').slice(0, 60).trim(), e = encodeURIComponent
  window.open(`${ISSUES}?title=${e(title)}&body=${e(text + '\n\nSent from the road map')}&labels=suggestion&template=suggestion.md`, '_blank', 'noopener')
  box.value = ''; if (say) { say.textContent = 'Opened on GitHub in a new tab. Thank you.'; say.hidden = false; clearTimeout(suggest.t); suggest.t = setTimeout(() => { say.hidden = true }, 6000) }
}

export function roadmap({ W3, N, section, calm }) {
  const D = W3.data, O = N * 12, MAXB = Math.min(1400, W3.MAX - N)
  const put = (k, x, y, z, w, h, d, r, g, b, e, roll) => { const o = O + k * 12; D[o] = x; D[o + 1] = y; D[o + 2] = z; D[o + 3] = 0; D[o + 4] = w; D[o + 5] = h; D[o + 6] = d; D[o + 7] = roll; D[o + 8] = r; D[o + 9] = g; D[o + 10] = b; D[o + 11] = e }
  const hide = k => put(k, 0, -40, 0, 0, 0, 0, 0, 0, 0, 0, 0)

  // the words, read from the road map section so there is one copy of them
  const stages = [...section.querySelectorAll('.road > li')].map(li => {
    const h = li.querySelector('h3'), cap = h.querySelector('small')?.textContent.trim() ?? ''
    return { name: h.firstChild.textContent.trim(), cap, items: [...li.querySelectorAll('ul > li')].map(x => { const b = x.querySelector('b'), title = b.textContent.trim(), all = x.textContent; let rest = all.slice(all.indexOf(title) + title.length).replace(/^[\s:]+/, '').trim(); rest = rest.charAt(0).toUpperCase() + rest.slice(1); return { title, rest } }) }
  })
  const names = [['Now', stages[0]?.cap], ['Coming soon', 'next up'], ['Later', stages[2]?.cap]]

  // the page layer: a header with Back, the three lane names, a label per milestone and the suggestion box
  const layer = document.createElement('div'); layer.id = 'road3d'; layer.hidden = true
  layer.innerHTML = `<header class="rhead"><div><h2>Road map</h2><p></p></div></header>`
  layer.querySelector('.rhead p').textContent = section.querySelector('.lead')?.textContent ?? ''
  const back = Object.assign(document.createElement('button'), { className: 'btn', type: 'button', textContent: 'Back' }); back.dataset.roadBack = ''; layer.querySelector('.rhead').append(back)
  const laneEls = LANES.map((L, i) => { const d = document.createElement('div'); d.className = 'lane ' + L.key; d.innerHTML = '<b></b><small></small>'; d.firstChild.textContent = names[i][0]; d.lastChild.textContent = names[i][1] ?? ''; layer.append(d); return d })
  const msEls = []
  stages.slice(0, 3).forEach((s, li) => s.items.forEach(it => {
    const d = document.createElement('div'); d.className = 'ms ' + LANES[li].key; d.tabIndex = 0
    d.innerHTML = '<i class="hit"></i><div class="t"><b></b><span></span></div>'; d.querySelector('b').textContent = it.title; d.querySelector('span').textContent = it.rest
    d.setAttribute('aria-label', it.title + '. ' + it.rest); layer.append(d); msEls.push(d)
  }))
  const card = section.querySelector('form.suggest')?.cloneNode(true); if (card) { card.classList.add('in3d'); layer.append(card) }
  document.body.append(layer)

  // where things are: worked out once the core has slid aside, and again after a resize
  let cardW = 0, cardH = 0, lay = null, bricks = [], nb = 0, ms = [], pad = null, T0 = 0, U0 = 0, state = 'off', lastLand = 0, cam = '', hov = -1, moving = false, relayAt = 0
  const hv = new Float32Array(msEls.length), hvAim = new Float32Array(msEls.length)
  const SPEED = calm ? .12 : 1 /* reduced motion: the road appears almost at once */

  function camera(c) {
    const E = [0, 3, c.back], f0 = [0 - E[0], -.2 - E[1], 0 - E[2]], fl = Math.hypot(...f0), f = f0.map(v => v / fl), r0 = [-f[2], 0, f[0]], rl = Math.hypot(...r0), r = r0.map(v => v / rl), u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], th = Math.tan(c.fov / 2), a = c.W / c.H
    const proj = p => { const d = [p[0] - E[0], p[1] - E[1], p[2] - E[2]], z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2]; return [((d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / z / (th * a) + 1) / 2 * c.W, (1 - (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / z / th) / 2 * c.H] }
    const unproj = (sx, sy, zp = 0) => { const nx = sx / c.W * 2 - 1, ny = 1 - sy / c.H * 2, d = [0, 1, 2].map(j => f[j] + r[j] * nx * th * a + u[j] * ny * th), k = (zp - E[2]) / d[2]; return [E[0] + d[0] * k, E[1] + d[1] * k] }
    const xAt = (fr, y) => (fr * 2 - 1) * th * a * ((y - E[1]) * f[1] + (0 - E[2]) * f[2]) /* the x on the core's plane that shows at this fraction of the width */
    return { proj, unproj, xAt }
  }

  function layout(c) {
    const { W, H } = c, P = camera(c), ax = P.xAt(CORE_X, .6), C = P.proj([ax, .6, 0]), rx = P.proj([ax + 6.1 * CORE_SC, .6, 0])[0] - C[0] /* where the core comes to rest, not where it is mid-slide */
    const flat = C[0] + rx + .1 * W /* where every path has finished curving out of the core */
    const msX = [[.43, .885], [.47, .845], [.41, 0]], padX = Math.min(.79 * W, W - (cardW || 340) - 50 - .015 * W) /* the box sits right of the end of Later */
    msX[2][1] = (padX - .095 * W) / W
    const out = { lanes: [], C, rx, W, H, flat, ax }
    const DS = .05
    LANES.forEach((L, li) => {
      const Y = L.y * H, S = [C[0] + rx * .62, C[1] + (Y - C[1]) * .2], end = li === 2 ? padX : W * (li ? .9 : .94)
      const raw = []; for (let x = S[0]; x <= end + .5; x += 3) { const k = cl((x - S[0]) / (flat - S[0])), wv = .006 * H * Math.sin((x - flat) / W * TAU * 1.25 + li * 1.9) * sm(cl((x - flat) / (.08 * W))); const q = P.unproj(x, S[1] + (Y - S[1]) * (sm(k) + 1 - (1 - k) ** 2) / 2 + wv); q[1] = Math.max(q[1], -3.9); raw.push(q) } /* never down into the floor's tiles */
      // the same path at even steps along it, so bricks can be laid by distance
      const px = [], py = [], sx = [], at = [0]; for (let j = 1; j < raw.length; j++) at.push(at[j - 1] + Math.hypot(raw[j][0] - raw[j - 1][0], raw[j][1] - raw[j - 1][1]))
      const len = at[at.length - 1]; let j = 0; for (let s = 0; s <= len; s += DS) { while (at[j + 1] < s) j++; const k = (s - at[j]) / ((at[j + 1] - at[j]) || 1); px.push(raw[j][0] + (raw[j + 1][0] - raw[j][0]) * k); py.push(raw[j][1] + (raw[j + 1][1] - raw[j][1]) * k) }
      // the screen x of each point, for finding milestones by where they sit on screen
      for (let q = 0; q < px.length; q++) sx.push(P.proj([px[q], py[q], 0])[0])
      const sAt = X => { let q = 0; while (q < sx.length - 1 && sx[q] < X) q++; return q * DS }
      const n = stages[li]?.items.length ?? 0, [a, b] = msX[li], mS = []; for (let m = 0; m < n; m++) mS.push(sAt(W * (n > 1 ? a + (b - a) * m / (n - 1) : a)))
      out.lanes.push({ px, py, len: (px.length - 1) * DS, DS, mS, headS: sAt(flat - .01 * W) })
    })
    return out
  }
  const at = (L, s) => { const q = cl(s / L.DS, 0, L.px.length - 1.001), j = Math.floor(q), k = q - j, j2 = Math.min(j + 1, L.px.length - 1), j0 = Math.max(0, j - 1), j3 = Math.min(L.px.length - 1, j + 2), tx = L.px[j3] - L.px[j0], ty = L.py[j3] - L.py[j0], tl = Math.hypot(tx, ty) || 1; return [L.px[j] + (L.px[j2] - L.px[j]) * k, L.py[j] + (L.py[j2] - L.py[j]) * k, tx / tl, ty / tl] }

  // the bricks: three rows in a running bond, a raised brick for each milestone, an upright post at the end of Later for the suggestion box
  function pave(c) {
    cardW = card ? card.offsetWidth : 0; lay = layout(c); bricks = []; ms = []; pad = null
    let rnd = 7; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647
    const BL = .5, GAP = .07, ROWS = [-.32, 0, .32], BH = .27
    let mi = 0
    lay.lanes.forEach((L, li) => {
      const col = LANES[li].col, start = LANES[li].at, dur = 1.05, v = L.len / dur
      const land = s => start + s / v
      const tail = li < 2 ? 3.2 : 0, stop = li === 2 ? L.len - .62 : L.len
      ROWS.forEach((o, r) => {
        const end = o ? stop - tail * .55 : stop
        for (let s = (r === 1 ? (BL + GAP) / 2 : 0) + BL / 2; s < end - BL / 2; s += BL + GAP) {
          if (L.mS.some(m => Math.abs(s - m) < .82)) continue
          const [x, y, tx, ty] = at(L, s), f = tail ? cl((end - s) / (tail * (o ? .45 : 1))) : 1, k = .5 + .5 * sm(f), shade = .78 + .22 * rand()
          bricks.push({ kind: 0, li, s, x: x - ty * o, y: y + tx * o, z: (rand() - .5) * .06, roll: Math.atan2(ty, tx), w: BL * k, h: BH * (.7 + .3 * k), d: .46 * k, r: col[0] * shade, g: col[1] * shade, b: col[2] * shade, e: LANES[li].glow * (.75 + .25 * k), land: land(s) + rand() * .03, fly: .2 + .32 * s / L.len })
        }
      })
      L.mS.forEach((s, m) => { const [x, y, tx, ty] = at(L, s); const b = { kind: 1, li, s, mi, x, y, z: .32, roll: Math.atan2(ty, tx), w: 1.02, h: 1.02, d: .86, r: col[0], g: col[1], b: col[2], e: li === 2 ? .46 : .54, land: land(s) + .02, fly: .22 + .32 * s / L.len }; bricks.push(b); ms[mi] = b; mi++ })
      if (li === 2) { const s = L.len - .2, [x, y, tx, ty] = at(L, s); bricks.push({ kind: 2, li, s, x, y, z: .2, roll: Math.atan2(ty, tx), w: .34, h: 1.25, d: .7, r: col[0], g: col[1], b: col[2], e: .34, land: land(s) + .05, fly: .55 }); pad = { x, y, z: .2, land: land(s) + .12 } }
    })
    nb = Math.min(bricks.length, MAXB); bricks.length = nb; lastLand = Math.max(...bricks.map(b => b.land))
    // each label as wide as the gap to its neighbours allows
    const P = camera(c), sxOf = (L, s) => { const [x, y] = at(L, s); return P.proj([x, y, 0])[0] }
    let e0 = 0; lay.lanes.forEach(L => { const n = L.mS.length, px = n > 1 ? sxOf(L, L.mS[1]) - sxOf(L, L.mS[0]) : 400; for (let m = 0; m < n; m++) msEls[e0 + m]?.style.setProperty('--lw', Math.round(Math.max(160, Math.min(330, px - 28))) + 'px'); e0 += n })
    cardW = card ? card.offsetWidth : 0; cardH = card ? card.offsetHeight : 0 /* measured once here, never while the bricks are moving */
    // coming back: all three paths at once, each from its far end into the core
    bricks.forEach(b => { b.back = (1 - b.s / lay.lanes[b.li].len) * .32 })
  }

  // one brick at time t: on its way out of the core, landing, or laid; lifted when its milestone is pointed at
  function brick(k, b, t, c) {
    const L = lay.lanes[b.li]
    let x = b.x, y = b.y, z = b.z, sc = 1, e = b.e, lift = 0
    if (b.kind === 1) lift = hv[b.mi]; else if (b.kind === 0) { for (const m of ms) if (m.li === b.li) { const d = Math.abs(b.s - m.s); if (d < 1.9) lift = Math.max(lift, hv[m.mi] * (1 - d / 1.9) ** 2 * .4) } }
    if (state === 'unbuild') {
      const p = cl(((c.now - U0) / 1000 / SPEED - b.back) / .24); if (p >= 1) return hide(k)
      const q = p * p, [ax, ay] = at(L, Math.max(0, b.s - 1.4 * q)), dx = b.x - at(L, b.s)[0], dy = b.y - at(L, b.s)[1]
      x = ax + dx + c.core[0] - lay.ax; y = ay + dy; z = b.z + q * .9; sc = 1 - sm(p); e = b.e + .3 * Math.sin(p * Math.PI) /* the road rides home with the core as it goes back in */
    } else {
      const p = (t - (b.land - b.fly)) / b.fly
      if (p <= 0) return hide(k)
      if (p < 1) {
        // in flight: out of the core, along the path already laid, arcing over it to its place
        const q = out3(p), [ax, ay, tx, ty] = at(L, b.s * q), dx = b.x - at(L, b.s)[0], dy = b.y - at(L, b.s)[1], pull = sm(cl(p * 3.2))
        x = c.core[0] + (ax + dx * q - c.core[0]) * pull; y = c.core[1] + (ay + dy * q - c.core[1]) * pull; z = b.z + Math.sin(Math.PI * p) * (.7 + b.s * .015) * (b.kind ? 1.6 : 1)
        sc = .35 + .65 * sm(cl(p * 2.2)); e = b.e + .5
        return put(k, x, y, z, b.w * sc, b.h * sc, b.d * sc, b.r, b.g, b.b, e, b.roll + (1 - p) * (b.kind ? 1.2 : .5) * (b.s % 2 > 1 ? 1 : -1))
      }
      const age = t - b.land
      if (age < .5) { const s1 = age < .16 ? Math.sin(age / .16 * Math.PI) : 0; sc = b.kind ? 1 + .22 * Math.exp(-age * 9) * Math.cos(age * 26) : 1; e = b.e + (b.kind ? 1.2 : .55) * Math.exp(-age * (b.kind ? 4 : 7)); if (!b.kind) { put(k, x, y + s1 * -.03, z, b.w * (1 + .1 * s1), b.h * (1 - .22 * s1), b.d, b.r, b.g, b.b, e, b.roll); return } }
    }
    put(k, x, y + lift * .14, z + lift * .5, b.w * sc * (1 + lift * .06), b.h * sc * (1 + lift * .06), b.d * sc, b.r, b.g, b.b, e + lift * (b.kind === 1 ? .55 : .12), b.roll)
  }

  function words(c) {
    // each label sits over its brick; only rewritten while something moves
    const pr = p => { const q = W3.project(p); return [Math.round(q[0] / c.dpr), Math.round(q[1] / c.dpr)] }
    const t = ((c.now ?? performance.now()) - T0) / 1000 / SPEED
    msEls.forEach((el, i) => {
      const b = ms[i]; if (!b) return; const l = hv[i], y = b.y + l * .14, z = b.z + l * .5, [x0, y0] = pr([b.x, y, z]), top = pr([b.x, y + .51 * (1 + l * .06), z])[1]
      el.style.transform = `translate3d(${x0}px,${y0}px,0)`; el.style.setProperty('--hb', (y0 - top) + 'px')
      if (state === 'build' || state === 'rest') el.classList.toggle('on', t >= b.land - .02)
    })
    lay.lanes.forEach((L, i) => { const [x, y] = at(L, L.headS), p = pr([x, y - .56, 0]); laneEls[i].style.transform = `translate3d(${p[0]}px,${p[1]}px,0)`; if (state === 'build' || state === 'rest') laneEls[i].classList.toggle('on', t >= LANES[i].at + .12) })
    if (card && pad) { const p = pr([pad.x, pad.y, pad.z]), e = pr([pad.x + .75, pad.y, pad.z]); card.style.transform = `translate3d(${Math.min(e[0] + 4, c.W - cardW - 24)}px,${Math.min(p[1], c.H - 120 - cardH / 2)}px,0) translateY(-50%)`; if (state === 'build' || state === 'rest') card.classList.toggle('on', t >= pad.land) }
  }

  // pointing at a milestone, or tabbing to it, lifts its brick and the bricks either side of it a little
  msEls.forEach((el, i) => {
    const on = () => { hov = i; hvAim.fill(0); hvAim[i] = 1; msEls.forEach((m, j) => m.classList.toggle('hov', j === i)); moving = true }
    const off = () => { if (hov === i) { hov = -1; hvAim[i] = 0; el.classList.remove('hov'); moving = true } }
    el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off); el.addEventListener('focus', on); el.addEventListener('blur', off)
  })

  return {
    layer,
    get state() { return state },
    /// lay the paths: called as the core starts to slide aside
    build(now) { state = 'build'; T0 = now + 380 * SPEED; lay = null; cam = ''; layer.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => { if (state === 'build') layer.classList.add('in') })); msEls.forEach(e => e.classList.remove('on', 'hov')); laneEls.forEach(e => e.classList.remove('on')); card?.classList.remove('on'); hv.fill(0); hvAim.fill(0); hov = -1 },
    /// take them back into the core, all three at once, each from its far end
    unbuild(now) { if (state === 'off' || state === 'unbuild') return; if (!lay) { state = 'off'; nb = 0; layer.hidden = true; return } state = 'unbuild'; U0 = now; layer.classList.remove('in'); hvAim.fill(0); hov = -1; msEls.forEach(e => e.classList.remove('on', 'hov')); laneEls.forEach(e => e.classList.remove('on')); card?.classList.remove('on'); card?.querySelector('textarea')?.blur() },
    resized(now) { if (state !== 'off') relayAt = now + 300 },
    /// called every picture: writes the bricks that changed into the scene's buffer and says how many to draw
    frame(now, c) {
      if (state === 'off') return 0
      if (!lay) { if (now < T0 - 40) return 0; pave(c); moving = true }
      if (relayAt && now > relayAt && state !== 'unbuild') { relayAt = 0; pave(c); moving = true }
      const t = (now - T0) / 1000 / SPEED
      let anim = state === 'build' || state === 'unbuild'
      for (let i = 0; i < hv.length; i++) { const d = hvAim[i] - hv[i]; if (Math.abs(d) > .002) { hv[i] += d * Math.min(1, c.dt * 13); anim = true } else if (d) { hv[i] = hvAim[i]; anim = true } }
      c.now = now
      if (anim || moving) { for (let k = 0; k < nb; k++) brick(k, bricks[k], t, c); c.dirty = true }
      moving = false
      if (state === 'build' && t > lastLand + 1) state = 'rest' /* every brick has landed and cooled: from here on nothing is rewritten */
      if (state === 'unbuild' && (now - U0) / 1000 / SPEED > .6) { state = 'off'; nb = 0; setTimeout(() => { if (state === 'off') { layer.hidden = true; layer.classList.remove('in') } }, 300); return 0 }
      return nb
    },
    /// after the camera is set: moves the words if the picture moved
    place(c) {
      if (!lay || state === 'off') return
      const k = W3.project([c.core[0], c.core[1], 0]), sig = k[0].toFixed(1) + ',' + k[1].toFixed(1) + ',' + c.W + ',' + c.H
      const busy = state === 'build' || state === 'unbuild' || hv.some((v, i) => Math.abs(v - hvAim[i]) > 0) || c.dirty
      if (!busy && sig === cam) return
      cam = sig; words(c)
    },
  }
}
