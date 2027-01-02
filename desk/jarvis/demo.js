// Stands in for the Windows host and the engine, so the real desktop runs in a browser with sample data.
// The desktop's own code is unchanged; only its messages to Windows land here, and nothing leaves the page.
(() => {
  const ears = [], send = d => ears.forEach(f => f({ data: d }))
  window.__wvl = e => ears.forEach(f => f(e))
  const NAME = 'Win.lumen'
  /* the desktop's own words still carry the old internal name: shown here with the product's name */
  const swap = s => s.replace(/Workstation/g, NAME)
  const fix = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n
    while ((n = w.nextNode())) if (n.nodeValue.includes('Workstation')) n.nodeValue = swap(n.nodeValue)
    if (root.querySelectorAll) for (const e of root.querySelectorAll('[placeholder*=Workstation],[title*=Workstation],[aria-label*=Workstation]')) for (const a of ['placeholder', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v && v.includes('Workstation')) e.setAttribute(a, swap(v)) }
  }
  const watch = () => { fix(document.body); new MutationObserver(l => { for (const m of l) { if (m.type === 'characterData') { if (m.target.nodeValue.includes('Workstation')) m.target.nodeValue = swap(m.target.nodeValue) } else for (const a of m.addedNodes) if (a.nodeType === 1) fix(a); else if (a.nodeType === 3 && a.nodeValue.includes('Workstation')) a.nodeValue = swap(a.nodeValue) } }).observe(document.body, { childList: true, subtree: true, characterData: true }) }
  if (document.body) watch(); else addEventListener('DOMContentLoaded', watch)

  /* the engine's live feeds on a PC (the beat, hot reload): nothing to reach in a browser, so they stay quiet */
  const RealES = window.EventSource
  window.EventSource = function (url, o) { if (/^https?:\/\/(127\.0\.0\.1|localhost)/.test(String(url))) return { close() {}, addEventListener() {}, removeEventListener() {}, readyState: 2, onmessage: null, onerror: null }; return new RealES(url, o) }

  /* sample pictures: a song cover and a friend's picture, painted here */
  const paint = (size, draw) => { try { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c.toDataURL('image/png') } catch { return '' } }
  const cover = () => paint(160, (g, s) => { const l = g.createLinearGradient(0, 0, s, s); l.addColorStop(0, '#f06a9a'); l.addColorStop(1, '#3b1d6e'); g.fillStyle = l; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(255,214,170,.85)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(30 + i * 18, 110 - (i % 3) * 22, 10 + (i % 2) * 6, 0, 7); g.fill() } })
  const face = () => paint(96, (g, s) => { const l = g.createRadialGradient(40, 30, 6, 48, 48, 60); l.addColorStop(0, '#9fd0ff'); l.addColorStop(1, '#3152b8'); g.fillStyle = l; g.fillRect(0, 0, s, s); g.fillStyle = '#e8eefb'; g.beginPath(); g.arc(48, 40, 18, 0, 7); g.fill(); g.beginPath(); g.arc(48, 96, 34, 0, 7); g.fill() })

  /* an app's icon for the bar's keys: a glossy tile in the app's colour with its letter */
  const icon = (a, b, ch) => paint(64, (g, n) => { const l = g.createLinearGradient(0, 0, n, n); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.beginPath(); g.roundRect(4, 4, n - 8, n - 8, 14); g.fill(); g.fillStyle = '#fff'; g.font = '700 30px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, n / 2, n / 2 + 1) })
  const now = Date.now()
  const wins = [
    { hwnd: 101, app: 'Google Chrome', title: 'Win.lumen: your desktop, alive', exe: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', active: true, icon: '#4285f4,#34a853,C' },
    { hwnd: 102, app: 'Spotify', title: 'Spotify Premium', exe: 'C:\\Users\\you\\AppData\\Roaming\\Spotify\\Spotify.exe', icon: '#1ed760,#0e7a3a,S' },
    { hwnd: 103, app: 'Visual Studio Code', title: 'site.css: Visual Studio Code', exe: 'C:\\Users\\you\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe', icon: '#3ea6ff,#1565c0,<>' },
  ]
  for (const w of wins) { const [a, b, ch] = w.icon.split(','); w.icon = icon(a, b, ch) }
  const quick = { wifi: { on: true, state: 'connected', ssid: 'Home-5G', signal: 4 }, sound: { output: { volume: 42, muted: false, name: 'Speakers' }, input: { volume: 70, muted: false, name: 'Microphone' } }, bluetooth: { on: true }, nightLight: { on: false }, net: { online: true } }
  const answers = {
    windows: () => wins, tray: () => [], 'quick.state': () => quick, 'notes.list': () => [], 'clip.list': () => [{ id: 1, text: 'Your desktop, alive.', at: now - 6e4 }, { id: 2, text: 'https://github.com/Adazan21/win.lumen', at: now - 4e5 }],
    'wifi.list': () => [{ ssid: 'Home-5G', signal: 4, secure: true, connected: true }, { ssid: 'Cafe Guest', signal: 2, secure: false }], 'bluetooth.list': () => [], 'files.list': () => [], 'files.search': () => [], 'pins.windows': () => ({ pins: [] }),
  }

  /* ?island: only the island shows (the site's island section), with the rest of the desktop out of sight, and it plays through what it does */
  const ONLY = /[?&]island\b/.test(location.search)
  if (ONLY) { const st = document.createElement('style'); st.textContent = 'html,body{background:#000!important}body>*:not(#island):not(#discall){opacity:0!important;pointer-events:none!important}'; document.head.append(st) }
  const songs = [['Slow Bloom', 'Mochi & the Rain', '#f06a9a', '#3b1d6e'], ['Glass Hours', 'Northern Arc', '#5ad1ff', '#123a7a'], ['Night Drive', 'Lumen Club', '#ffb35a', '#5a1e2e']]
  const notes = [['Discord', 'mia', 'the new glass looks so clean'], ['WhatsApp', 'Sam', 'dinner at 8?'], ['Telegram', 'leo', 'get in the call, we\'re all here']]
  const song = (k, pos) => { const [title, artist, a, b] = songs[k % songs.length]; return { t: 'media', on: true, playing: true, title, artist, pos, dur: 180 + k * 17, art: paint(160, (g, n) => { const l = g.createLinearGradient(0, 0, n, n); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, n, n); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(30 + i * 18, 110 - ((i + k) % 3) * 22, 10 + (i % 2) * 6, 0, 7); g.fill() } }), app: 'spotify' } }
  const tour = () => { let k = 0, id = 80; const step = () => { if (document.hidden) return; const n = k++ % 4
    if (n === 0) send(song(1 + (k >> 2), 0))
    else if (n === 1) { const [app, title, line] = notes[(k >> 2) % notes.length]; send({ t: 'shell.ev', ev: 'note.added', data: { note: { id: ++id, app, title, lines: [line], avatar: face(), time: Date.now() }, pop: true, unread: 1 } }) }
    else if (n === 2) send({ t: 'shell.ev', ev: 'quick.changed', data: { what: 'sound', sound: { output: { volume: 30 + (k * 13) % 50, muted: false } } } })
    else send({ t: 'shell.ev', ev: 'quick.changed', data: { what: 'wifi', wifi: quick.wifi } }) }
    setInterval(step, 7000) }

  let fed = false
  const feed = () => {
    if (fed) return; fed = true;
    ;(()=>{const now=Date.now(),send=d=>window.__wvl({data:d});
const projects=Array.from({length:9},(_,i)=>({key:'p'+i,name:['Website redesign','Quarterly report numbers and a very long project title that keeps going','Keyboard firmware','Tax paperwork','Game mod','Home server','Recipe book','Thesis chapter 3','Photo sorter'][i],cwd:'D:\\\\work\\\\proj'+i,last:now-i*37*6e4,busy:i===1?1:0,live:i<3?1:0,waiting:i===2,slots:{},today:1200*i}));
send({t:'snap',s:{t:now,scanning:false,exe:'claude',signedIn:true,cpu:{name:'AMD Ryzen 9 7950X3D 16-Core Processor',pct:37,cores:Array.from({length:32},(_,i)=>(i*37)%100),coreTemp:61,socTemp:48},gpu:{name:'NVIDIA GeForce RTX 4090',pct:22,edge:54,hot:63,watts:120,vramUsed:9e9,vramTotal:24e9},mem:{used:41e9,total:64e9},top:[{name:'msedge',pct:12},{name:'Win.lumen',pct:8}],disks:[{name:'C:',used:7e11,total:1e12},{name:'D:',used:1.9e12,total:2e12}],
sessions:[{key:'p1',name:'Quarterly report numbers and a very long project title that keeps going',to:'x',pid:11,folder:'proj1',cwd:'D:\\\\work\\\\proj1',status:'busy',since:now-4e5,kind:'session',host:'local_abc'},{key:'p2',name:'Keyboard firmware',to:'y',pid:12,folder:'proj2',cwd:'D:\\\\work\\\\proj2',status:'waiting',since:now-9e5,kind:'session',host:null}],
projects,projectCount:9,subagents:[{name:'Check the links',type:'general-purpose',at:now-5e5,running:1},{name:'Summarise notes',type:'Explore',at:now-9e6,running:0}],subagentsRunning:1,subagentsDay:2,workflows:[{name:'Nightly review',status:'running',agents:3,tokens:182000,at:now-3e5}],jobs:[{key:'j1',name:'Check the backups',at:now+36e5,recurring:false,project:'Home server'},{key:'j2',name:'Morning summary',at:null,recurring:true,project:'Website redesign'}],tokens:Array.from({length:7},(_,i)=>({day:'d'+i,out:1e4*i,all:9e4*i}))}});
send({t:'apps',apps:['Google Chrome','Microsoft Edge','Discord','Steam','Visual Studio Code','Spotify','Claude','File Explorer','Notepad','Paint','Calculator','OBS Studio','Blender','Audacity','7-Zip File Manager'].map(n=>({name:n,path:'shell:AppsFolder\\\\'+n}))});
send({t:'desktop',items:[{name:'Invoices',path:'C:\\\\Users\\\\x\\\\Desktop\\\\Invoices',dir:true},{name:'notes.txt',path:'C:\\\\Users\\\\x\\\\Desktop\\\\notes.txt',dir:false}]});
send({t:'files',path:'D:\\\\work\\\\proj0',up:'D:\\\\work',rows:Array.from({length:40},(_,i)=>({name:i<5?'folder'+i:'a-rather-long-file-name-number-'+i+'.config.json',dir:i<5,size:1234*i,at:now}))});
send({t:'file',path:'D:\\\\work\\\\proj0\\\\readme.md',name:'readme.md',size:300,at:now,kind:'text',text:'# Readme\\n\\nSome text here.\\n'.repeat(30)});
for(let i=0;i<30;i++)send({t:'term',out:'line '+i+' of some command output that is moderately long to see wrapping behaviour in the terminal panel'});
const S=__ws;const long='Here is a **long answer** with a table and code.\n\n| Name | Value |\n|---|---|\n| alpha | 1 |\n| beta | 2 |\n\n```js\nconst x = 1; // a fairly long line of code that should scroll horizontally rather than wrap in the code block, hopefully, at any size of the screen\n```\n\n1. First step\n2. Second step with `D:\\\\work\\\\proj0\\\\readme.md`\n\nSee https://example.com/a/very/long/url/that/keeps/going/and/going/and/going/and/going/and/going/and/going/and/going/index.html for more. Supercalifragilisticexpialidocious'.repeat(1);
const items=[{k:'user',text:'Please fix the layout of the settings page and tell me what you changed. '.repeat(3)},{k:'tool',id:'t1',name:'Read',sum:'settings.js',state:'ok',out:'...'},{k:'tool',id:'t2',name:'Edit',sum:'settings.js',state:'ok',file:'D:\\\\work\\\\proj0\\\\settings.js',diff:['-old line','+new line','+another'],plus:2,minus:1},{k:'tool',id:'t3',name:'Bash',sum:'npm test',state:'bad',out:'1 failing'},{k:'text',text:long},{k:'err',text:'API Error: 529 overloaded'},{k:'user',text:'ok'},{k:'ask',rid:'r1',tool:'Bash',input:{command:'rm -rf build && npm run build -- --mode production --verbose --some-very-long-flag=value',description:'Rebuild the project'},more:true,born:0}];
S.chats.set('c2',{id:'c2',title:'Fix the settings layout',busy:true,needs:true,last:'ok',at:now,cwd:'D:\\\\work\\\\proj0',mode:'default',todo:[]});S.items.set('c2',items);
return 1})();
(()=>{const z=(o)=>({out:o,in:o*3,kept:o*20,again:o*2,usd:o/1e5,all:o*26});const hours=Array.from({length:7},(_,i)=>Array.from({length:48},(_,h)=>h>16&&h<44?(i*h*137)%9000:0));
const days=Array.from({length:30},(_,i)=>{const d=new Date(Date.now()-(29-i)*864e5);return {day:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),out:(i*7919)%300000,usd:(i*13)%40}});
window.__wvl({data:{t:'tok',s:{k:'tok',at:Date.now(),today:z(281234),was:z(150000),week:z(1500000),rate:1200,by:{'claude-opus-4':z(200000),'claude-haiku-4':z(81234)},chats:{p0:z(100000),p1:z(90000),zz:z(91234)},life:{p0:z(900000)},ctx:{},hours,days,recent:{},turn:{}}}});return 1})();
    /* the island on, Spotify and Discord docked in the notch, a song playing */
    send({ t: 'prefs.sync', prefs: { island: true, islandShow: ['spotify', 'discord', 'wifi', 'vol', 'time'], pillDock: [], islandDiscordOff: false } })
    /* the 3D bar as the taskbar: open apps sit beside its keys */
    send({ t: 'shell', on: true, device: '\\\\.\\DISPLAY1' })
    send({ t: 'media', on: true, playing: true, title: 'Slow Bloom', artist: 'Mochi & the Rain', pos: 42, dur: 180, art: cover(), app: 'spotify' })
    send({ t: 'discord', on: true, count: 1, where: 'Friends' })
    send({ t: 'shell.ev', ev: 'quick.changed', data: { what: 'wifi', wifi: quick.wifi } })
    if (ONLY) { setTimeout(tour, 6000); return }
    setTimeout(() => send({ t: 'toast', text: 'A sample desktop. Click around: on your PC it shows your own chats, files and games.' }), 1200)
    /* every notification shows in the island: a message drops from the notch */
    setTimeout(() => send({ t: 'shell.ev', ev: 'note.added', data: { note: { id: 71, app: 'Discord', title: 'mia', lines: ['the new glass looks so clean'], avatar: face(), time: Date.now() }, pop: true, unread: 1 } }), 5200)
  }
  const said = {
    'chat.send': 'This is a sample. On your PC, Claude answers right here, and its checklist builds inside the shape.', open: 'On your PC this opens it without leaving the desktop.', play: 'On your PC this switches to game mode.', discord: 'On your PC, this brings up your Discord app.',
    'apps.launch': 'On your PC this starts the app, and it sits beside the bar\'s keys.', 'window.focus': 'On your PC this brings the window forward.', 'window.toggle': 'On your PC this brings the window forward.', 'notes.open': 'On your PC this opens the app that sent it.',
  }
  const shim = {
    addEventListener: (t, f) => { if (t === 'message') ears.push(f) },
    removeEventListener() {},
    postMessage: m => {
      let o = {}; try { o = JSON.parse(String(m).slice(1)) } catch {}
      if (o.t === 'ready') setTimeout(feed, 300)
      if (o.t === 'shell.do' && o.id) { const a = answers[o.do]; setTimeout(() => send({ t: 'shell.re', id: o.id, ok: true, data: a ? a(o) : null }), 30) }
      const text = said[o.t] ?? (o.t === 'shell.do' ? said[o.do] : null) ?? (o.t === 'watch' ? said.play : null)
      if (text && !ONLY) send({ t: 'toast', text })
    },
  }
  window.chrome = window.chrome || {}; window.chrome.webview = shim
  // inside the front page's frame the desktop looks for Windows on its parent, so it finds the same stand-in there
  try { if (window.parent !== window) { window.parent.chrome = window.parent.chrome || {}; window.parent.chrome.webview = shim } } catch {}
})()
