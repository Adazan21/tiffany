// Stands in for the Windows host and the engine, so the real desktop runs in a browser with sample data.
// The desktop's own code is unchanged; only its messages to Windows land here, and nothing leaves the page.
(() => {
  const ears = [], send = d => ears.forEach(f => f({ data: d }))
  window.__wvl = e => ears.forEach(f => f(e))
  let fed = false
  const feed = () => {
    if (fed) return; fed = true;
    ;(()=>{const now=Date.now(),send=d=>window.__wvl({data:d});
const projects=Array.from({length:9},(_,i)=>({key:'p'+i,name:['Website redesign','Quarterly report numbers and a very long project title that keeps going','Keyboard firmware','Tax paperwork','Game mod','Home server','Recipe book','Thesis chapter 3','Photo sorter'][i],cwd:'D:\\\\work\\\\proj'+i,last:now-i*37*6e4,busy:i===1?1:0,live:i<3?1:0,waiting:i===2,slots:{},today:1200*i}));
send({t:'snap',s:{t:now,scanning:false,exe:'claude',signedIn:true,cpu:{name:'AMD Ryzen 9 7950X3D 16-Core Processor',pct:37,cores:Array.from({length:32},(_,i)=>(i*37)%100),coreTemp:61,socTemp:48},gpu:{name:'NVIDIA GeForce RTX 4090',pct:22,edge:54,hot:63,watts:120,vramUsed:9e9,vramTotal:24e9},mem:{used:41e9,total:64e9},top:[{name:'msedge',pct:12},{name:'Workstation',pct:8}],disks:[{name:'C:',used:7e11,total:1e12},{name:'D:',used:1.9e12,total:2e12}],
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
    setTimeout(() => send({ t: 'toast', text: 'A sample desktop. Click around: on your PC it shows your own chats, files and games.' }), 1200)
  }
  const said = { 'chat.send': 'This is a sample. On your PC, Claude answers right here, and its checklist builds inside the shape.', open: 'On your PC this opens it without leaving the desktop.', play: 'On your PC this switches to game mode.', discord: 'On your PC, Discord opens inside the desktop.' }
  const shim = {
    addEventListener: (t, f) => { if (t === 'message') ears.push(f) },
    removeEventListener() {},
    postMessage: m => {
      let o = {}; try { o = JSON.parse(String(m).slice(1)) } catch {}
      if (o.t === 'ready') setTimeout(feed, 300)
      const text = said[o.t] ?? (o.t === 'watch' ? said.play : null)
      if (text) send({ t: 'toast', text })
    },
  }
  window.chrome = window.chrome || {}; window.chrome.webview = shim
  // inside the front page's frame the desktop looks for Windows on its parent, so it finds the same stand-in there
  try { if (window.parent !== window) { window.parent.chrome = window.parent.chrome || {}; window.parent.chrome.webview = shim } } catch {}
})()
