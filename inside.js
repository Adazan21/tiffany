// What's inside: every part runs live on its own stage, from the desktop's own code (desk/, built by build.mjs) on sample data.
// A row of tabs picks the part; only the picked one runs, and only while its stage is on the screen (it is unloaded when scrolled away or
// switched), so a phone stays fast. Each stage is the part's own page at a fixed size, scaled to fit, as the island section does.
const SEG = (label, items, pick, at = 0) => { const box = document.createElement('div'); box.className = 'iseg'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', label)
  items.forEach(([k, name], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small' + (i === at ? ' on' : ''); b.textContent = name; b.setAttribute('aria-pressed', String(i === at)); b.onclick = () => { for (const x of box.children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)) } pick(k) }; box.append(b) })
  return box }
/* each part's own controls under its stage: they reach into its page (same site, same origin) through the stand-in's __demo */
const CONTROLS = {
  glass: demo => [SEG('Panel', [['quick', 'Quick settings'], ['cal', 'Calendar'], ['launcher', 'Launcher'], ['files', 'Files']], k => demo()?.panel(k)), tint(demo)],
  files: demo => [SEG('Try a search', [['trip tokyo', 'trip tokyo'], ['budget xlsx', 'budget xlsx'], ['logo', 'logo'], ['concert mp4', 'concert mp4']], k => demo()?.find(k), -1)],
  motion: (demo, calm) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; const say = on => { b.textContent = 'Less motion: ' + (on ? 'on' : 'off'); b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on) }; let on = calm; say(on); b.onclick = () => { on = !on; say(on); demo()?.calm(on) }; return [b] },
}
function tint(demo) {
  const l = document.createElement('label'); l.className = 'itint'; const r = document.createElement('input'), n = document.createElement('b')
  r.type = 'range'; r.min = '0'; r.max = '200'; r.value = '100'; r.setAttribute('aria-label', 'Glass tint'); n.textContent = '100%'
  r.oninput = () => { n.textContent = r.value + '%'; r.style.setProperty('--f', r.value / 2 + '%'); demo()?.tint(r.value / 100) }; r.style.setProperty('--f', '50%')
  l.append('Glass tint', r, n); return l
}

export function inside(root, { calm = false } = {}) {
  const box = root.querySelector('.inside'); if (!box || box.dataset.on) return; box.dataset.on = '1'
  const feats = [...box.querySelectorAll('.ifeats article')], tabs = box.querySelector('.itabs'), stage = box.querySelector('.istage'), ctl = box.querySelector('.ictl'), hint = box.querySelector('.hint')
  let at = -1, frame = null, seen = false, ready = false
  const demo = () => { try { return frame?.contentWindow?.__demo } catch { return null } }
  const phone = () => stage.clientWidth < 620
  /* the part's page at its own size (w x h), and the piece of it the stage shows (crop: x y w h, default all of it), scaled to fit */
  const size = () => { const a = feats[at]; if (!a || !frame) return; const w = +(phone() ? a.dataset.mw : a.dataset.w), h = +(phone() ? a.dataset.mh : a.dataset.h)
    const [cx, cy, cw, ch] = (a.dataset.crop ?? `0 0 ${w} ${h}`).split(' ').map(Number), W = stage.clientWidth, maxH = Math.max(240, innerHeight * (phone() ? .62 : .58)), k = Math.min(1.25, W / cw, maxH / ch), ox = (W - cw * k) / 2
    frame.style.width = w + 'px'; frame.style.height = h + 'px'; frame.style.transform = `translate(${ox - cx * k}px, ${-cy * k}px) scale(${k})`; stage.style.height = Math.round(ch * k) + 'px' }
  /* the part's page: made when its stage shows, gone when it leaves (nothing of it keeps running) */
  const load = () => { if (frame || at < 0 || !seen) return; const a = feats[at]; ready = false
    frame = document.createElement('iframe'); frame.title = a.querySelector('h3').textContent + ', running live with sample data'; frame.setAttribute('loading', 'eager')
    frame.onload = () => { let blank = true; try { blank = frame.contentWindow.location.href === 'about:blank' } catch {} if (blank) return; /* the empty page a frame starts with */ ready = true; stage.classList.add('live'); if (calm) setTimeout(() => demo()?.calm(true), 600)
      const f = frame; setTimeout(() => { if (frame === f && !demo()) { stage.classList.remove('live'); stage.dataset.why = 'This copy of the site is out of date: run node site/build.mjs to rebuild its live parts.' } }, 2500) } /* desk/ is built from the app (build.mjs): an old build has no stage for the part */
    stage.classList.remove('live'); delete stage.dataset.why; stage.replaceChildren(frame); size(); frame.src = a.dataset.src }
  const unload = () => { if (!frame) return; try { frame.src = 'about:blank' } catch {} frame.remove(); frame = null; ready = false; stage.classList.remove('live') }
  const pick = i => { if (i === at) return; at = i; unload()
    for (const [k, b] of [...tabs.children].entries()) { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1 }
    feats.forEach((a, k) => { a.hidden = k !== i }); const a = feats[i]; hint.textContent = a.dataset.try ?? ''
    ctl.replaceChildren(...(CONTROLS[a.dataset.k]?.(demo, calm) ?? [])); ctl.hidden = !ctl.childElementCount
    stage.style.height = ''; load() }
  feats.forEach((a, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'itab'; b.setAttribute('role', 'tab'); b.textContent = a.querySelector('h3').textContent; b.onclick = () => pick(i); tabs.append(b) })
  tabs.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const i = (at + d + feats.length) % feats.length; pick(i); tabs.children[i].focus(); tabs.children[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }) })
  box.classList.add('tabbed')
  /* runs only while its stage is on the screen */
  const io = new IntersectionObserver(es => { for (const e of es) { seen = e.isIntersecting; if (seen) load(); else unload() } }, { threshold: .08 })
  io.observe(stage)
  stage.addEventListener('scroll', () => { stage.scrollTop = stage.scrollLeft = 0 }) /* where clip is not supported */
  const fit = () => { if (!box.isConnected) { io.disconnect(); removeEventListener('resize', fit); return } size() }
  addEventListener('resize', fit)
  pick(0)
  return { pick: k => { const i = feats.findIndex(a => a.dataset.k === k); if (i >= 0) pick(i) }, get part() { return feats[at]?.dataset.k }, get ready() { return ready }, demo }
}
