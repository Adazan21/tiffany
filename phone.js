/* The phone version: on a small screen the 3D desktop scene is skipped, and the page is one calm column built around the trailer.
   (Add ?desktop to the address to see the full site on a phone.) */
(() => {
  const root = document.documentElement; if (!root.classList.contains('phone')) return
  const el = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const k in attrs) if (k === 'class') n.className = attrs[k]; else if (k === 'html') n.innerHTML = attrs[k]; else n.setAttribute(k, attrs[k]); n.append(...kids.filter(Boolean)); return n }
  const video = el('video', { controls: '', playsinline: '', preload: 'metadata', poster: 'media/poster.jpg' }); video.src = 'media/trailer-1080.mp4'
  const play = el('button', { class: 'pbig', type: 'button', 'aria-label': 'Play the trailer' }, el('span'))
  play.onclick = () => { play.hidden = true; video.play().catch(() => { play.hidden = false }) }
  video.addEventListener('play', () => { play.hidden = true }); video.addEventListener('pause', () => { if (video.currentTime < .2) play.hidden = false })
  const part = id => document.querySelector(`#parts section[data-id=${id}]`)
  const cards = id => { const c = part(id)?.querySelector('.cards'); return c ? c.cloneNode(true) : null }
  const road = part('road')?.querySelector('.road')
  const stages = road ? [...road.children].map(li => { const h = li.querySelector('h3'); return el('div', { class: 'pstage ' + li.className }, el('h3', { html: h ? h.innerHTML : '' }), el('ul', { html: li.querySelector('ul')?.innerHTML ?? '' })) }) : []
  /* the island: a notch that stretches into its panel and back, drawn with the real island's picture */
  const notch = el('div', { class: 'pnotch', 'aria-hidden': 'true' }, el('span', { class: 'pn-row' }, el('i', { class: 'g' }), el('i', { class: 'w' }), el('i', { class: 'd' }), el('i'), el('i')), el('img', { src: 'media/pv-island.jpg', alt: '' }))
  const page = el('main', { id: 'phone' },
    el('header', {}, el('a', { class: 'mark', href: './' }, el('i'), 'Win.lumen'), el('span', {}, 'for Windows')),
    el('h1', {}, 'Your desktop, alive.'),
    el('p', { class: 'plead' }, 'A living 3D desktop for Windows: a bar with your apps, an island at the top of the screen, clear glass everywhere, and Tiffany, the AI at its centre.'),
    el('div', { class: 'pfilm' }, video, play),
    el('div', { class: 'prow' }, el('a', { class: 'btn main', href: 'https://github.com/Adazan21/win.lumen/releases/latest/download/WorkstationSetup.exe', download: '' }, 'Download for Windows'), el('button', { class: 'btn', type: 'button', 'data-share': 'trailer' }, 'Share the trailer')),
    el('p', { class: 'pnote' }, 'Free · version 0.3.3 · Windows 10 and 11. Open this page on a PC to try the live desktop.'),
    el('section', { class: 'psec pisland' }, el('h2', {}, 'The island'), el('p', { class: 'plead' }, part('island')?.querySelector('.lead')?.textContent ?? ''), el('div', { class: 'pnbox' }, notch), cards('island')),
    el('section', { class: 'psec pinside' }, el('h2', {}, "What's inside"), part('inside')?.querySelector('.inside')?.cloneNode(true) /* the live stages: site.js starts them */, part('inside')?.querySelector('.eds')?.cloneNode(true), el('p', { class: 'pnote' }, part('inside')?.querySelector('.note')?.textContent ?? '')),
    el('section', { class: 'psec' }, el('h2', {}, 'Game mode'), cards('games')),
    stages.length ? el('section', { class: 'psec proad' }, el('h2', {}, 'Road map'), ...stages, part('road')?.querySelector('form.suggest')?.cloneNode(true)) : null, /* the suggestion box too: site.js sends it */
    el('footer', {}, el('a', { href: 'https://github.com/Adazan21/win.lumen', rel: 'noopener' }, 'Open source · MIT')))
  document.body.prepend(page)
})()
