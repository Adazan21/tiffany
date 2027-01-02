// Which bar key an open window belongs on (bar3d.js): its app's pinned key, else its app's one group key, never a spot of its own. Kept apart
// from the bar so the rules can be checked on their own (tests/shell-winmatch-test.mjs). No DOM, nothing runs at load.
//   fit(pin, win)   how surely the window is the pin's: 0 not at all, higher is surer (the bar picks the best pin)
//   groupKey(win)   the key an unpinned window stacks under: one per app, whatever id each of its windows carries
//   hidden(win)     Workstation's own page, bar, notes and helper windows: never on the bar (its app windows come dressed, exe '')
const low = v => String(v ?? '').toLowerCase()
const base = p => low(p).split('\\').pop()
const dir = p => { const s = low(p), i = s.lastIndexOf('\\'); return i > 0 ? s.slice(0, i + 1) : '' }
const crx = a => /_crx_/.test(a) /* a web app a Chromium browser opened as an app of its own */
// the Chromium browsers: a window carries the plain id, a per-profile one (Brave.ABC123, MSEdge.Profile1), the vendor's long form, or none
const FAM = [['brave', /^(brave|bravesoftware\.brave)(\.|$)/, 'brave.exe'], ['chrome', /^(chrome|google\.chrome)(\.|$)/, 'chrome.exe'], ['edge', /^msedge(\.|$)/, 'msedge.exe'],
  ['vivaldi', /^vivaldi(\.|$)/, 'vivaldi.exe'], ['opera', /^(opera|opera software\.opera)/, 'opera.exe'], ['arc', /^(arc|thebrowsercompany\.arc)(\.|_|$)/, 'arc.exe']]
const famId = a => { if (!a || crx(a)) return ''; const f = FAM.find(x => x[1].test(a)); return f ? f[0] : '' }
const famExe = e => { const n = base(e), f = FAM.find(x => x[2] === n); return f ? f[0] : '' }
// Windows' known folders in a launcher app id ("{7C5A40EF-...}\Steam\Steam.exe"): the fixed ones only
const KF = { '{7c5a40ef-a0fb-4bfc-874a-c0f2e0b9fa8e}': 'c:\\program files (x86)', '{6d809377-6af0-444b-8957-a3773f02200e}': 'c:\\program files', '{905e63b6-c1bf-494e-b29c-65b732d3d21a}': 'c:\\program files',
  '{1ac14e77-02e7-4e5d-b744-2eb1ae5198b7}': 'c:\\windows\\system32', '{f38bf404-1d43-42f2-9305-67de0b28fc23}': 'c:\\windows' }
const fromApp = a => { const m = /^(\{[0-9a-f-]+\})(\\.+\.exe)$/i.exec(String(a ?? '')); return m && KF[low(m[1])] ? KF[low(m[1])] + low(m[2]) : /^[a-z]:\\.+\.exe$/i.test(a ?? '') ? low(a) : '' }
const pinExe = p => low(p.exe) || (/\.exe$/i.test(p.target ?? '') ? low(p.target) : '') || fromApp(p.app)
const pinId = p => low(p.aumid) || (p.app && !/\\/.test(p.app) ? low(p.app) : '') /* a launcher app id is the app's AppUserModelID */
// a path with its version folders made alike: app-1.0.9275, 130.0.6723.91, "IntelliJ IDEA 2024.1" (Squirrel, Electron, JetBrains updates)
const unver = p => low(p).split('\\').map(s => s.replace(/^app-\d[\d.]*$/, '#').replace(/\d+(\.\d+)+/g, '#')).join('\\')
// a Store app's package family: from its id (Family!App) or from its folder (WindowsApps\Name_Version_Arch__Publisher\...)
const pkg = (a, e) => { if (a && a.includes('!')) return a.split('!')[0]; const m = /\\windowsapps\\([^\\_]+)_[^\\]*_([a-z0-9]{13})\\/.exec(e); return m ? m[1] + '_' + m[2] : '' }
const sys = d => !d || /^[a-z]:\\(windows\\|$)/.test(d) || d.split('\\').filter(Boolean).length < 3 /* too wide to say "the app's own folder" */

export function fit(p, w) {
  if (p.special === 'files') return !w.exe && w.app === 'Files' ? 3 : 0
  const e = low(w.exe); if (!e) return 0 /* Workstation's own windows (Settings, Calculator...) are never another app's */
  const pa = pinId(p), wa = low(w.aumid)
  if (pa && wa && pa === wa) return 9
  if (crx(wa) || crx(pa)) return 0 /* a web app joins only its own pin, and a web app's pin takes no browser windows */
  if (pa && wa && wa.startsWith(pa + '.')) return 8 /* Brave.ABC123 on Brave, MSEdge.Profile1 on MSEdge */
  const pf = famId(pa) || famExe(pinExe(p)), wf = famId(wa) || (!wa ? famExe(e) : '')
  if (pf && wf) return pf === wf ? 7 : 0
  const pe = pinExe(p), n = base(e), pn = low(p.exeName) || base(pe)
  if (pe && pe === e) return 6
  const under = low(p.under) || (sys(dir(pe)) ? '' : dir(pe))
  if (under && e.startsWith(under) && n === pn) return 5 /* Discord's app-1.0.9275\Discord.exe under its launcher's folder */
  if (pe && n === base(pe) && unver(pe) === unver(e)) return 5 /* the same program after an update moved it to a new version folder */
  const pp = pkg(pa, pe), wp = pkg(wa, e); if (pp && wp && pp === wp) return 4
  if (p.under && e.startsWith(low(p.under))) return 3 /* another program of the app's own (Steam's web helper) */
  const maker = w.product && p.product ? low(w.product) === low(p.product) : w.company && p.company ? low(w.company) === low(p.company) : low(w.app) === low(p.name)
  if (n && n === pn && maker) return 2 /* the same program's name, from the same maker (its version info, else its name) */
  return 0
}

export function groupKey(w) {
  const a = low(w.aumid), e = low(w.exe)
  if (a && crx(a)) return 'id:' + a
  const f = famId(a) || (!a ? famExe(e) : ''); if (f) return 'fam:' + f /* all of one browser's windows, whatever profile id each carries */
  const s = pkg(a, e); if (s) return 'pkg:' + s
  if (a) return 'id:' + a
  if (e) return 'exe:' + unver(e)
  return w.app ? 'app:' + low(w.app) : 'w:' + w.hwnd
}

// Workstation's own programs: the host's page, bar and notes windows (its app windows arrive with exe '' and stay), the shell core, the
// notes window and the helper programs beside Workstation.exe
const OWN = /^workstation[\w.-]*\.exe$/, HELP = /^(beat|media|procs|sensors|hands|share|tunes|gameask|webview2host)\.exe$/
export const hidden = w => { const e = low(w.exe); if (!e) return false; const n = base(e); return OWN.test(n) || HELP.test(n) && /\\workstation[^\\]*\\app\\/.test(e) }
