// The guide: a small pixel butterfly in moving colour. The first rises out of the ring, each next one out of the word lit before; it flies into the name the visitor should look at next;
// as it reaches the word it bursts into glowing pixels and the word lights up. When the next name is due, a new one rises from the ring.
// Flight is steered, never a straight line: pulled toward the word, pushed sideways by a slow wandering drift, bobbing with each wing beat.
// Kept cheap: no canvas shadows, one soft glow per frame, at most 60 frames a second, and nothing drawn at all while it rests.
const WING = [ // one wing, from the body outwards; 1 upper wing, 2 lower wing, 3 the bright inner edge
  '..1111.',
  '.111111',
  '3111111',
  '311111.',
  '31111..',
  '3222...',
  '32222..',
  '.2222..',
  '..22...',
]
export function butterfly({ from, target, hidden, landed }) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.id = 'fly'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const b = { x: 0, y: 0, vx: 0, vy: 0, on: false, a: 0, flap: 0, heading: 0, seed: Math.random() * 100, to: null }, bits = []
  let last = 0, drew = false, gone = null, wait = 0
  const hue = (h, l = .62) => `hsl(${(((h % 1) + 1) % 1) * 360} 95% ${l * 100}%)`
  function frame(now) {
    requestAnimationFrame(frame); if (now - last < 15.5) return // 60 frames a second is plenty, even on a 144 Hz screen
    const dt = Math.min(.05, (now - last) / 1000 || .016), t = now / 1000; last = now
    const el = calm ? null : target(), hide = hidden()
    // a new flight starts when there is a word to show that has not been reached yet
    if (!b.on && el && el !== gone && !hide && now > wait) { const r = gone?.getBoundingClientRect(), s = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : from(); Object.assign(b, { x: s.x, y: s.y, vx: (Math.random() - .5) * 80, vy: r ? -90 : -150, on: true, to: el, a: 0 }); if (r) pop(s.x, s.y, t, 14) } /* the first rises out of the ring; each next one flies out of the word the last one lit */
    if (b.on && el !== b.to) { b.to = el; if (!el) { b.on = false; pop(b.x, b.y, t, 24) } }
    if (!b.on && !bits.length) { if (drew) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); drew = false } return }
    const W = innerWidth, H = innerHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); drew = true
    b.a += ((hide || !b.on ? 0 : 1) - b.a) * Math.min(1, dt * (hide ? 8 : 3))
    if (b.on && b.to) {
      const r = b.to.getBoundingClientRect(), gx = r.left + r.width / 2, gy = r.top + r.height / 2
      const dx = gx - b.x, dy = gy - b.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(300, 90 + d * 1.6), ux = dx / d, uy = dy / d
      const w = Math.sin(t * .8 + b.seed) * .9 + Math.sin(t * 2.1 + b.seed * 2) * .5, wander = Math.min(150, d * .5) // drifts less as it closes in, so it goes in
      b.flap += dt * 13; const beat = Math.sin(b.flap)
      b.vx += ((ux * sp - b.vx) * 2.6 - uy * w * wander) * dt; b.vy += ((uy * sp - b.vy) * 2.6 + ux * w * wander + (beat > 0 ? -55 : 35)) * dt
      b.x += b.vx * dt; b.y += b.vy * dt
      b.heading += (Math.max(-.7, Math.min(.7, Math.atan2(b.vx, -b.vy) * .5)) - b.heading) * Math.min(1, dt * 6)
      if (Math.random() < dt * 40) bits.push({ x: b.x + (Math.random() - .5) * 6, y: b.y + 3, vx: (Math.random() - .5) * 10, vy: 10 + Math.random() * 14, h: t * .12 + Math.random() * .1, life: 1, s: 1.5 + Math.random() * 1.5 })
      // into the word: it bursts into pixels and the word lights up
      if (b.x > r.left + 4 && b.x < r.right - 4 && b.y > r.top && b.y < r.bottom) { b.on = false; gone = b.to; pop(b.x, b.y, t, 46, r); landed?.(b.to) }
    }
    g.globalCompositeOperation = 'lighter'
    for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.life -= dt / (p.big ? .9 : 1.4); if (p.life <= 0) { bits.splice(i, 1); continue } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy *= p.big ? .97 : 1
      const s = p.s * (.4 + .6 * p.life); g.fillStyle = hue(p.h); g.globalAlpha = p.life * .22; g.fillRect(p.x - s * 1.6, p.y - s * 1.6, s * 3.2, s * 3.2); g.globalAlpha = p.life * .9; g.fillRect(p.x - s / 2, p.y - s / 2, s, s) }
    g.globalAlpha = 1
    if (b.on && b.a > .02) draw(t)
    g.globalCompositeOperation = 'source-over'
  }
  // a burst of glowing pixels: out of the butterfly, spread across the word it flew into
  function pop(x, y, t, n, r) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 120, sx = r ? r.left + Math.random() * r.width : x, sy = r ? r.top + Math.random() * r.height : y; bits.push({ x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, h: t * .12 + i / n, life: 1, s: 2 + Math.random() * 2, big: true }) } wait = performance.now() + 600 }
  function draw(t) {
    const P = Math.max(2.2, Math.min(3, innerWidth / 760)), open = .34 + .66 * Math.abs(Math.cos(b.flap)), h0 = t * .12
    g.save(); g.translate(b.x, b.y); g.rotate(b.heading); g.globalAlpha = b.a
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, P * 9); glow.addColorStop(0, hue(h0, .6).replace('hsl(', 'hsla(').replace(')', ' / .35)')); glow.addColorStop(1, 'hsla(0 0% 0% / 0)'); g.fillStyle = glow; g.fillRect(-P * 9, -P * 9, P * 18, P * 18)
    for (const side of [-1, 1]) WING.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = row[x]; if (c === '.') continue
      g.fillStyle = hue(h0 + (c === '2' ? .14 : 0) + x * .025, c === '3' ? .8 : .62 - x * .012); g.fillRect(side * (P * .5 + x * P * open) - (side < 0 ? P * open : 0), (y - 4.5) * P, P * open + .5, P + .5) } })
    g.fillStyle = 'rgba(240,244,255,.95)'; g.fillRect(-P * .45, -3 * P, P * .9, P * 8)
    g.fillRect(-P * 1.5, -6.2 * P, P * .6, P * .6); g.fillRect(P * .9, -6.2 * P, P * .6, P * .6); g.fillRect(-P * 1.05, -5.4 * P, P * .45, P * 1.4); g.fillRect(P * .6, -5.4 * P, P * .45, P * 1.4)
    g.restore()
  }
  requestAnimationFrame(frame)
  return b
}
