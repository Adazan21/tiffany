/* The phone version: on a small screen the 3D desktop scene is skipped, and the page is one calm column built around the trailer.
   (Add ?desktop to the address to see the full site on a phone.) */
(() => {
  const root = document.documentElement; if (!root.classList.contains('phone')) return
  const el = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const k in attrs) if (k === 'class') n.className = attrs[k]; else if (k === 'html') n.innerHTML = attrs[k]; else n.setAttribute(k, attrs[k]); n.append(...kids.filter(Boolean)); return n }
  const video = el('video', { controls: '', playsinline: '', preload: 'metadata', poster: 'media/poster.jpg' }); video.src = 'media/trailer-1080.mp4'
  const play = el('button', { class: 'pbig', type: 'button', 'aria-label': 'Play the trailer' }, el('span'))
  play.onclick = () => { play.hidden = true; video.play().catch(() => { play.hidden = false }) }
  video.addEventListener('play', () => { play.hidden = true }); video.addEventListener('pause', () => { if (video.currentTime < .2) play.hidden = false })
  const road = document.querySelector('section[data-id=road] .road')
  const stages = road ? [...road.children].map(li => { const h = li.querySelector('h3'); return el('div', { class: 'pstage ' + li.className }, el('h3', { html: h ? h.innerHTML : '' }), el('ul', { html: li.querySelector('ul')?.innerHTML ?? '' })) }) : []
  const page = el('main', { id: 'phone' },
    el('header', {}, el('b', {}, 'Tiffany'), el('span', {}, 'for Windows')),
    el('h1', {}, 'Your desktop, alive.'),
    el('p', { class: 'plead' }, 'A living 3D desktop for Windows with Claude built in: your PC, your chats and your games in one place.'),
    el('div', { class: 'pfilm' }, video, play),
    el('div', { class: 'prow' }, el('button', { class: 'btn main', type: 'button', 'data-share': 'trailer' }, 'Share the trailer'), el('a', { class: 'btn', href: 'https://github.com/Adazan21/workstation/releases/latest/download/WorkstationSetup.exe', download: '' }, 'Download for Windows')),
    el('p', { class: 'pnote' }, 'Best on a Windows PC: open this page on your computer to try the live demo.'),
    stages.length ? el('section', { class: 'proad' }, el('h2', {}, 'Road map'), ...stages, document.querySelector('section[data-id=road] form.suggest')?.cloneNode(true)) : null, /* the suggestion box too: site.js sends it */
    el('footer', {}, el('a', { href: 'https://github.com/Adazan21/workstation', rel: 'noopener' }, 'Open source · MIT')))
  document.body.prepend(page)
})()
