/* STARLAB Aerospace Studio: app shell, Python runner, badges, portfolio. */
{
const P = window.PROJECTS, BYID = Object.fromEntries(P.map(p => [p.id, p]));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PYODIDE = new URL('py/', document.baseURI).href;

/* ───────── state ───────── */
const KEY = 'starlab-studio-v1';
const blank = () => ({ name:'', code:{}, passed:{}, fails:{}, hints:{}, hintNotes:{}, written:{}, bench:{}, review:{}, ach:{}, updated:0 });
let S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch(e) {}
let db = null, dbDoc = null, dbTimer = 0, dbBusy = false, dbAgain = false;
function save(){
  S.updated = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) {}
  if (dbDoc){ clearTimeout(dbTimer); dbTimer = setTimeout(pushDb, 1500); }
}
async function pushDb(){
  if (dbBusy){ dbAgain = true; return; }
  dbBusy = true;
  try { await dbDoc.set({ json: JSON.stringify(S), updated: S.updated }); } catch(e) {}
  dbBusy = false; if (dbAgain){ dbAgain = false; pushDb(); }
}
(async () => {
  try {
    if (!window.claude?.use) return;
    const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!d || !u) return;
    const id = await u.id(); if (!id) return;
    db = d; const doc = db.collection('data/users/' + id).doc('progress');
    const snap = await doc.get();
    if (snap.exists && !(snap.metadata && snap.metadata.fromCache)){
      const r = snap.data();
      if (r && r.updated > (S.updated||0)){ try { S = Object.assign(blank(), JSON.parse(r.json)); try{localStorage.setItem(KEY, JSON.stringify(S));}catch(e){} route(); } catch(e){} }
    }
    dbDoc = doc;
    if (S.updated && (!snap.exists || (snap.data()?.updated||0) < S.updated)) pushDb();
  } catch(e) {}
})();

const passedArr = pid => (S.passed[pid] ||= []);
const stepsDone = p => p.steps.filter((_, i) => passedArr(p.id)[i]).length;
const allSteps = p => stepsDone(p) === p.steps.length;
const benchPassed = p => !p.bench || !!S.bench[p.id]?.passed;
const earned = p => p.id === 'preflight' ? allSteps(p) : !!S.review[p.id]?.done;

/* ───────── patches & achievement art ───────── */
let uid = 0;
const ICONS = {
  check: `<path d="M-14 2l9 9 19-21" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-22 22h44" stroke="#fff" stroke-width="3" opacity=".6"/>`,
  rocket: `<path d="M0-30c7 8 9 18 9 28H-9c0-10 2-20 9-28z" fill="#fff"/><rect x="-9" y="1" width="18" height="6" fill="#fff" opacity=".9"/><rect x="-9" y="11" width="18" height="15" fill="#fff"/><path d="M-9 14l-8 12h8zM9 14l8 12h-8z" fill="#d71920"/><path d="M-5 28l5 10 5-10z" fill="#d71920"/>`,
  ascent: `<path d="M-30 30a60 60 0 0 1 60 -2" fill="none" stroke="#ffffff" stroke-width="3" opacity=".8"/><path d="M-26 26C-22 0-10-18 22-26" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/><path d="M14-30l14 2-6 12z" fill="#fff"/>`,
  orbit: `<circle r="10" fill="#ffffff"/><ellipse rx="30" ry="12" fill="none" stroke="#fff" stroke-width="2.5" transform="rotate(-20)"/><circle r="22" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 4" opacity=".7"/><rect x="24" y="-17" width="7" height="7" fill="#d71920" transform="rotate(-20 27 -13)"/>`,
  capsule: `<path d="M-22-12a22 14 0 0 1 44 0z" fill="#fff"/><path d="M-22-12L0 6 22-12" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/><path d="M-6 8h12l4 14h-20z" fill="#cfd5e2"/><path d="M-12 22h24" stroke="#d71920" stroke-width="4"/><path d="M-14 26q14 10 28 0" fill="none" stroke="#d71920" stroke-width="2" opacity=".8"/>`,
  nozzle: `<path d="M-6-28h12v10l-3 4c10 6 15 18 17 30h-40c2-12 7-24 17-30l-3-4z" fill="#d9d9d9"/><path d="M-20 16l20 18 20-18z" fill="#fff" opacity=".85"/>`,
  plane: `<path d="M0-28l3 16 27 6v5l-27-2-2 14 8 5v3l-9-2-9 2v-3l8-5-2-14-27 2v-5l27-6z" fill="#fff"/>`,
  dial: `<circle r="24" fill="none" stroke="#fff" stroke-width="3"/><path d="M-24 0h48" stroke="#fff" stroke-width="1.5" opacity=".5"/><path d="M-20 8C-12 8-10-14-2-14S6 2 12 0s6-2 8-2" fill="none" stroke="#d71920" stroke-width="3"/><path d="M0-24v6M0 18v6M-24 0h6" stroke="#fff" stroke-width="2"/>`,
};
function patchSVG(p, on = true, cls = 'patch'){
  const id = 'pt' + (++uid), c = on ? '#d71920' : '#6b6b6b', field = on ? '#0a0a0a' : '#2b2b2b';
  const name = p.patch;
  return `<svg class="${cls}" viewBox="-60 -60 120 120" role="img" aria-label="${esc(p.title)} patch${on?'':' (locked)'}">
<defs><path id="${id}" d="M-42 0a42 42 0 1 1 84 0a42 42 0 1 1-84 0"/><path id="${id}b" d="M-44 6a44 44 0 0 0 88 0"/></defs>
<circle r="58" fill="${c}"/><circle r="58" fill="none" stroke="#000" stroke-width="2" stroke-dasharray="2 2" opacity=".5"/><circle r="53" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/>
<circle r="34" fill="${field}"/><circle r="34" fill="none" stroke="#fff" stroke-width="1.5" opacity=".5"/>
<text font-family="Space Grotesk, sans-serif" font-weight="700" font-size="10.5" fill="#fff" letter-spacing="1.2"><textPath href="#${id}" startOffset="25%" text-anchor="middle">${esc(name)}</textPath></text>
<text font-family="Space Grotesk, sans-serif" font-weight="700" font-size="9" fill="#fff" opacity=".9" letter-spacing="1.5"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">STARLAB · ${p.num === 0 ? 'START' : 'MISSION ' + p.num}</textPath></text>
<g transform="scale(.82)" opacity="${on ? 1 : .55}">${ICONS[p.icon]}</g>
${[-1,1].map(k=>`<path transform="translate(${k*46} 2) scale(.9)" d="M0-4l1.2 2.6 2.8.3-2.1 1.9.6 2.8L0 2.2-2.5 3.6l.6-2.8L-4-1.1l2.8-.3z" fill="#fff" opacity=".85"/>`).join('')}
</svg>`;
}
const ACH = [
  { id:'first_run', name:'First Light', desc:'Run your first Python program', g:'M-8-10l18 10-18 10z' },
  { id:'bug_hunter', name:'Bug Hunter', desc:'Pass a check after a failed attempt', g:'M0-12a7 9 0 1 1 0 18a7 9 0 1 1 0-18M-12-4h24M-12 6h24M0-12v18' },
  { id:'clean_sheet', name:'Clean Sheet', desc:'Finish a mission\'s steps without hints', g:'M-10 0l7 7 13-14' },
  { id:'test_pilot', name:'Test Pilot', desc:'Pass your first flight test', g:'M0-14l4 10h10l-8 6 3 10-9-6-9 6 3-10-8-6h10z' },
  { id:'trade_study', name:'Trade Study', desc:'Run a test bench 10 times in one mission', g:'M-12 10V-2M-4 10V-10M4 10V2M12 10V-6' },
  { id:'snowball', name:'Snowball', desc:'Find a drone design that diverges', g:'M0-12a12 12 0 1 0 .1 0M-5-3a2 2 0 1 0 .1 0M5 3a2 2 0 1 0 .1 0' },
  { id:'tight_fit', name:'Tight Fit', desc:'Drone under 1.8 m span that still meets spec', g:'M-14-6h28v12h-28zM-10 0h20' },
  { id:'flight_director', name:'Flight Director', desc:'Earn all eight mission patches', g:'M0-13a13 13 0 1 0 .1 0M0-6v6l5 4' },
  { id:'published', name:'Published', desc:'Download your engineering portfolio', g:'M-9-12h13l5 5v19h-18zM-5 0h10M-5 5h10' },
];
const achSVG = (a, on) => `<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-19l16.5 9.5v19L0 19-16.5 9.5v-19z" fill="${on?'#d71920':'#888'}"/><path d="${a.g}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function award(id){
  if (S.ach[id]) return; S.ach[id] = Date.now(); save();
  const a = ACH.find(x => x.id === id); toast(achSVG(a, true), 'Achievement: ' + a.name, a.desc);
}
function toast(svg, title, text){
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = svg + `<div><b></b><span></span></div>`; t.querySelector('b').textContent = title; t.querySelector('span').textContent = text;
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 5200);
}
function checkGlobal(){
  if (P.every(earned)) award('flight_director');
}

/* ───────── Python ───────── */
let py = null, pyErr = null, sink = null;
const pyReady = (async () => {
  const pill = $('#pyPill'), txt = $('#pyText');
  try {
    await new Promise((res, rej) => { const s = document.createElement('script'); s.src = PYODIDE + 'pyodide.js'; s.onload = res; s.onerror = () => rej(new Error('script')); document.head.appendChild(s); });
    txt.textContent = 'Starting Python…';
    py = await loadPyodide({ indexURL: PYODIDE, stdLibURL: PYODIDE + 'python_stdlib.wasm' });
    py.setStdout({ batched: s => { if (sink) sink.push(s); } });
    py.setStderr({ batched: s => { if (sink) sink.push(s); } });
    pill.className = 'pill ready'; txt.textContent = 'Python ready';
    document.querySelectorAll('[data-needs-py]').forEach(b => b.disabled = false);
  } catch (e) {
    pyErr = e; pill.className = 'pill err'; txt.textContent = 'Python failed to load';
    const r = document.querySelector('.result'); if (r){ r.className = 'result no'; r.innerHTML = '<b>Python could not load.</b>Check your internet connection and reload the page. If it keeps failing, try another browser (Chrome, Edge, Firefox or Safari).'; }
  }
})();

function newNS(p){
  const ns = py.globals.get('dict')();
  py.runPython(window.PRELUDE, { globals: ns });
  if (p.lib) py.runPython(p.lib, { globals: ns });
  return ns;
}
function run(code, ns, filename){
  return py.runPython(code, { globals: ns, filename });
}
function lastErr(e){
  const msg = String(e && e.message || e);
  const lines = msg.trim().split('\n');
  let last = lines[lines.length - 1];
  const ln = [...msg.matchAll(/File "<(step|exec)>", line (\d+)/g)].pop();
  return { last, line: ln ? +ln[2] : null, full: msg };
}
function friendly(info, code){
  const { last, line } = info;
  const at = line ? ` on line ${line}` : '';
  const src = line && code ? code.split('\n')[line - 1] : null;
  const show = src ? `<br><code>${esc(src.trim())}</code>` : '';
  let m;
  if (/^CheckFailed: /.test(last)) return { title: 'Not quite yet', body: esc(last.replace(/^CheckFailed: /, '')) };
  if (/IndentationError/.test(last)) return { title: 'Indentation problem' + at, body: 'Code inside a <code>def</code>, <code>for</code> or <code>if</code> must be indented 4 spaces more than the line that opens it, and lines in the same block must line up.' + show };
  if (/SyntaxError/.test(last)) return { title: 'Python can\'t read this' + at, body: 'Look for a missing colon at the end of a <code>def</code>/<code>if</code>/<code>for</code> line, an unclosed bracket or quote, or <code>=</code> where <code>==</code> was meant. ' + esc(last.replace(/^SyntaxError: /,'')) + show };
  if ((m = last.match(/NameError: name '(.+?)' is not defined/))) return { title: `Python doesn't know "${esc(m[1])}"` + at, body: `Check the spelling (capitals matter). If it's a function from an earlier step, make sure that step is complete. If it's <code>math</code>, add <code>import math</code> at the top.` + show };
  if (/NoneType/.test(last)) return { title: 'A value is still None' + at, body: 'Something you were meant to set is still empty. Finish the TODO that assigns it.' + show };
  if (/math domain error/.test(last)) return { title: 'Math domain error' + at, body: 'A square root got a negative number, or a log got zero or less. Check the signs and the order of the values.' + show };
  if (/ZeroDivisionError/.test(last)) return { title: 'Division by zero' + at, body: 'Something you divide by is 0. Is a variable still at its starting value?' + show };
  if (/OverflowError/.test(last)) return { title: 'A number got too big' + at, body: 'A value blew up, usually a sign error that makes a simulation run away.' + show };
  if ((m = last.match(/TypeError: (.+)/))) return { title: 'Type error' + at, body: esc(m[1]) + '. Often this means a function was called with the wrong number of inputs, or returned the wrong thing.' + show };
  return { title: 'Python error' + at, body: esc(last) + show };
}
/* Run the student's earlier steps (their own passed code) into a namespace, silently. */
function buildUpTo(p, idx){
  const ns = newNS(p);
  const old = sink; sink = [];
  try { for (let i = 0; i < idx; i++) run(codeOf(p, i), ns, '<earlier>'); }
  finally { sink = old; }
  return ns;
}
const codeOf = (p, i) => (S.code[p.id] && S.code[p.id][i] != null) ? S.code[p.id][i] : p.steps[i].starter;

/* ───────── routing ───────── */
let view = { pid: null, sec: null }, sim = null, cm = null;
function go(hash){ if (location.hash !== '#' + hash) location.hash = hash; else route(); }
window.addEventListener('hashchange', route);
function route(){
  const h = location.hash.slice(1);
  const m = h.match(/^m-([a-z]+)(?:-([a-z0-9]+))?$/);
  if (sim){ sim.dispose(); sim = null; }
  if (h === 'teacher') showTeacher();
  else if (m && BYID[m[1]]){ showMission(m[1], m[2] || 'brief'); }
  else showHome();
  window.scrollTo(0, 0);
}
$('#homeBtn').onclick = () => go('home');
$('#nameIn').value = S.name || '';
$('#nameIn').addEventListener('input', e => { S.name = e.target.value.slice(0, 40); save(); });
$('#exportBtn').onclick = openPortfolio;
$('#progBtn').onclick = openProgress;

/* ───────── home ───────── */
function showHome(){
  $('#mission').hidden = true; $('#teacher').hidden = true; $('#home').hidden = false; view = { pid: null };
  const totalSteps = P.reduce((a, p) => a + p.steps.length, 0), done = P.reduce((a, p) => a + stepsDone(p), 0);
  $('#sPatches').textContent = `${P.filter(earned).length}/${P.length}`;
  $('#sSteps').textContent = `${done}/${totalSteps}`;
  $('#sAch').textContent = `${Object.keys(S.ach).length}/${ACH.length}`;
  $('#patchwall').innerHTML = P.map(p => `<button class="pw" data-go="m-${p.id}">${patchSVG(p, earned(p))}<span>${p.num ? 'Mission ' + p.num : 'Preflight'}</span></button>`).join('');
  $('#cards').innerHTML = P.map(p => {
    const sd = stepsDone(p), tot = p.steps.length + (p.bench ? 1 : 0) + (p.id === 'preflight' ? 0 : 1);
    const prog = sd + (p.bench && benchPassed(p) && S.bench[p.id] ? 1 : 0) + (S.review[p.id]?.done ? 1 : 0);
    const status = earned(p) ? 'Patch earned' : prog ? `${prog} of ${tot} complete` : 'Not started';
    return `<button class="card ${earned(p) ? 'done' : ''}" data-go="m-${p.id}">${patchSVG(p, earned(p))}
      <div><div class="meta">${p.num ? 'Mission ' + p.num : 'Start here'} · ${esc(p.time)} · ${esc(p.level)}</div><h3>${esc(p.title)}</h3><p>${esc(p.short)}</p>
      <div class="bar"><i style="width:${Math.round(prog / tot * 100)}%"></i></div><div class="state"><span>${status}</span><span class="mono">${p.file}</span></div></div></button>`;
  }).join('');
  $('#achs').innerHTML = ACH.map(a => `<div class="a ${S.ach[a.id] ? 'on' : ''}">${achSVG(a, !!S.ach[a.id])}<div><b>${a.name}</b>${a.desc}</div></div>`).join('');
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
}

/* ───────── mission ───────── */
function sections(p){
  const s = [{ k: 'brief', label: 'Brief', ok: true }];
  p.steps.forEach((st, i) => s.push({ k: 's' + (i + 1), label: `${i + 1}`, title: st.title, ph: st.phase, ok: i === 0 || passedArr(p.id)[i - 1], passed: passedArr(p.id)[i] }));
  if (p.bench) s.push({ k: 'bench', label: 'Test bench', ok: allSteps(p), passed: benchPassed(p) && !!S.bench[p.id] });
  if (p.id !== 'preflight') s.push({ k: 'review', label: 'Design review', ok: allSteps(p) && benchPassed(p), passed: !!S.review[p.id]?.done });
  return s;
}
function showMission(pid, sec){
  const p = BYID[pid];
  const secs = sections(p);
  let cur = secs.find(s => s.k === sec);
  if (!cur || !cur.ok) cur = secs[0];
  view = { pid, sec: cur.k };
  $('#home').hidden = true; $('#teacher').hidden = true; $('#mission').hidden = false;
  $('#mFile').textContent = `${p.num ? 'Mission ' + p.num : 'Preflight'} · ${p.file}`;
  $('#mTitle').textContent = p.title;
  $('#mTabs').innerHTML = secs.map(s => `<button class="tab ${s.k === cur.k ? 'on' : ''} ${s.passed ? 'passed' : ''}" role="tab" aria-selected="${s.k === cur.k}" ${s.ok ? '' : 'disabled'} data-k="${s.k}" title="${esc(s.title || s.label)}${s.ok ? '' : ' (locked)'}">${s.k[0] === 's' ? `<span class="dot">${s.passed ? '✓' : s.label}</span><span class="ph">${esc(s.title)}</span>` : (s.passed ? '✓ ' : '') + s.label}</button>`).join('');
  document.querySelectorAll('#mTabs .tab').forEach(b => b.onclick = () => go(`m-${pid}-${b.dataset.k}`));
  const on = document.querySelector('#mTabs .tab.on'); on && on.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (cur.k === 'brief') renderBrief(p);
  else if (cur.k === 'bench') renderBench(p);
  else if (cur.k === 'review') renderReview(p);
  else renderStep(p, +cur.k.slice(1) - 1);
}
function reqRows(p){
  const ok = earned(p) || (p.bench && benchPassed(p) && S.bench[p.id]);
  return `<table class="reqs"><tbody>${p.reqs.map(([id, t]) => `<tr><td>${id}</td><td>${esc(t)}</td><td class="st" style="color:var(${ok ? '--ok' : '--muted'})">${ok ? 'Verified' : 'Open'}</td></tr>`).join('')}</tbody></table>`;
}
function renderBrief(p){
  const first = sections(p).find(s => s.ok && !s.passed && s.k !== 'brief');
  $('#lesson').innerHTML = `<div class="kicker">${p.num ? 'Mission ' + p.num : 'Preflight'} · ${esc(p.level)} · ${esc(p.time)}</div>
    <h2>${esc(p.title)}</h2><p>${p.brief}</p>
    <h3 style="font-size:17px;margin-top:18px">Requirements</h3>${reqRows(p)}
    <p class="ap"><b>AP Physics link:</b> ${esc(p.ap)}</p>
    <div class="story"><b>From the field: ${esc(p.story.title)}</b><p>${esc(p.story.text)}</p></div>
    <div class="row"><button class="btn primary" id="startBtn">${first ? (first.k === 's1' ? 'Start step 1' : 'Continue: ' + (first.title || first.label)) : 'Review your work'}</button>${earned(p) && nextUp(p) ? `<button class="btn" data-next="${nextUp(p).id}">Next mission →</button>` : ''}</div>`;
  $('#startBtn').onclick = () => go(`m-${p.id}-${first ? first.k : 's1'}`);
  $('#pane').innerHTML = `<div class="patchbig">${patchSVG(p, earned(p))}<div class="cap">${earned(p) ? 'Patch earned. Nice work, engineer.' : 'Complete every step' + (p.bench ? ', pass the flight test' : '') + (p.id === 'preflight' ? '' : ' and submit your design review') + ' to earn this patch.'}</div>${earned(p) ? nextCta(p) : ''}</div>`;
  bindNext();
}

/* what to fly next */
function nextUp(p){
  const i = P.indexOf(p);
  for (let k = 1; k < P.length; k++){ const q = P[(i + k) % P.length]; if (!earned(q)) return q; }
  return null;
}
function nextCta(p){
  const q = nextUp(p);
  return `<div class="nextm">${q ? `<span class="up">Up next</span><button class="btn primary" data-next="${q.id}">Mission ${q.num}: ${esc(q.title)} →</button>` : '<span class="up">Every mission complete. Time to download your portfolio.</span><button class="btn primary" data-portfolio>Open my portfolio</button>'}<button class="btn ghost" data-home>All missions</button></div>`;
}
function bindNext(root = document){
  root.querySelectorAll('[data-next]').forEach(b => b.onclick = () => go('m-' + b.dataset.next));
  root.querySelectorAll('[data-home]').forEach(b => b.onclick = () => go('home'));
  root.querySelectorAll('[data-portfolio]').forEach(b => b.onclick = openPortfolio);
}
$('#backBtn').onclick = () => go('home');

/* step */
function renderStep(p, i){
  const st = p.steps[i], hintsShown = ((S.hints[p.id] ||= {})[i]) || 0, passed = passedArr(p.id)[i];
  const lastHint = hintsShown === st.hints.length - 1;
  $('#lesson').innerHTML = `<div class="kicker">Step ${i + 1} of ${p.steps.length} · ${st.rigor ? 'Engineering check (required)' : esc(st.phase)}</div><h2>${esc(st.title)}</h2>${st.lesson}
    ${st.written ? `<div class="written"><label for="wr">Your derivation and explanation</label><p class="ap">${esc(st.written)}</p><textarea id="wr" maxlength="2500" placeholder="Write your algebra step by step, then your explanation. Plain text is fine, e.g. R(m_load + εS) = m_load + S"></textarea><div class="cnt" id="wrn"></div></div>` : ''}
    <div class="hints" id="hints">${st.hints.slice(0, hintsShown).map((h, k) => `<div class="hint"><b>Hint ${k + 1}${k === st.hints.length - 1 ? ' (the answer)' : ''}</b>${h}</div>`).join('')}</div>
    <div id="gate"></div>
    <div class="row" style="margin-top:14px">${hintsShown < st.hints.length ? `<button class="btn" id="hintBtn">${lastHint ? 'Last hint: show the answer' : `Get a hint (${hintsShown + 1} of ${st.hints.length})`}</button>` : ''}
    <button class="btn primary" id="nextBtn" ${passed ? '' : 'hidden'}>${i + 1 < p.steps.length ? 'Next step →' : (p.bench ? 'Go to the test bench →' : (nextUp(p) ? 'Next mission →' : 'See your patch →'))}</button></div>`;
  $('#pane').innerHTML = `<div class="ide"><div class="idebar"><span class="fname">${p.file}  ·  step ${i + 1}</span>
      <button class="btn" id="resetBtn" title="Restore the starter code">Reset</button>
      <button class="btn primary" id="runBtn" data-needs-py ${py ? '' : 'disabled'}>Run</button>
      <button class="btn go" id="checkBtn" data-needs-py ${py ? '' : 'disabled'}>Check my work</button></div>
    <div class="editor" id="editor"></div>
    <div class="result ${passed ? 'ok' : 'info'}" id="result">${passed ? '<b>Verified.</b>This step passed its checks. You can keep experimenting.' : (py ? '<b>Your turn.</b>Edit the code, press <b>Run</b> to try it, then <b>Check my work</b>.' : (pyErr ? '<b>Python could not load.</b>Reload the page or check your connection.' : '<b>Python is loading…</b>The first load takes 5–20 seconds. You can start reading and editing.'))}</div>
    <div class="console" id="console"><span class="lbl">Output</span><span id="out"></span></div></div>`;
  const code = codeOf(p, i);
  const host = $('#editor');
  if (window.CodeMirror){
    cm = CodeMirror(host, { value: code, mode: 'python', theme: 'star', lineNumbers: true, indentUnit: 4, tabSize: 4, styleActiveLine: true, viewportMargin: Infinity,
      extraKeys: { Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    '), 'Shift-Tab': c => c.indentSelection('subtract'), 'Ctrl-Enter': () => doRun(p, i, false), 'Cmd-Enter': () => doRun(p, i, false) } });
    cm.on('change', () => { (S.code[p.id] ||= {})[i] = cm.getValue(); save(); });
    setTimeout(() => cm.refresh(), 30);
  } else {
    const ta = document.createElement('textarea'); ta.className = 'fallback'; ta.value = code; ta.spellcheck = false; host.appendChild(ta);
    cm = { getValue: () => ta.value, setValue: v => ta.value = v, removeLineClass(){}, addLineClass(){}, eachLine(){} };
    ta.addEventListener('input', () => { (S.code[p.id] ||= {})[i] = ta.value; save(); });
  }
  $('#runBtn').onclick = () => doRun(p, i, false);
  $('#checkBtn').onclick = () => doRun(p, i, true);
  $('#resetBtn').onclick = () => { if ($('#resetBtn').dataset.sure){ cm.setValue(st.starter); delete $('#resetBtn').dataset.sure; $('#resetBtn').textContent = 'Reset'; } else { $('#resetBtn').dataset.sure = 1; $('#resetBtn').textContent = 'Click again to reset'; setTimeout(() => { const b = $('#resetBtn'); if (b){ delete b.dataset.sure; b.textContent = 'Reset'; } }, 3000); } };
  const reveal = () => { S.hints[p.id][i] = hintsShown + 1; save(); renderStep(p, i); };
  const hb = $('#hintBtn'); if (hb) hb.onclick = () => {
    if (!lastHint) return reveal();
    $('#gate').innerHTML = `<div class="written gate"><label for="tried">Before the answer: what have you tried, and where are you stuck?</label><textarea id="tried" maxlength="600" placeholder="e.g. I set burnout1 to upper, but the check says the round trip is off, so I think I'm missing the structure."></textarea><div class="row" style="justify-content:space-between"><span class="cnt" id="triedn"></span><button class="btn primary" id="triedBtn" disabled>Show the last hint</button></div></div>`;
    hb.hidden = true;
    const t = $('#tried'), b = $('#triedBtn'), n = $('#triedn');
    const upd = () => { const k = t.value.trim().length; b.disabled = k < 40; n.textContent = k < 40 ? `${k} / 40 characters` : 'Thanks. Writing it down often shows you the answer.'; };
    t.addEventListener('input', upd); upd(); t.focus();
    b.onclick = () => { ((S.hintNotes[p.id] ||= {})[i]) = t.value.trim(); reveal(); };
  };
  const wr = $('#wr');
  if (wr){
    wr.value = (S.written[p.id] || {})[i] || '';
    const upd = () => { const k = wr.value.trim().length; $('#wrn').textContent = k < 80 ? `${k} / 80 characters minimum` : `${k} characters ✓`; ((S.written[p.id] ||= {})[i]) = wr.value; save(); };
    wr.addEventListener('input', upd); upd();
  }
  $('#nextBtn').onclick = () => { if (i + 1 >= p.steps.length && !p.bench && p.id === 'preflight' && nextUp(p)) return go('m-' + nextUp(p).id); go(`m-${p.id}-${i + 1 < p.steps.length ? 's' + (i + 2) : (p.bench ? 'bench' : 'brief')}`); };
}
async function doRun(p, i, check){
  if (!py) return;
  const res = $('#result'), out = $('#out'), code = cm.getValue();
  if (cm.eachLine) cm.eachLine(l => cm.removeLineClass(l, 'background', 'cm-error-line'));
  res.className = 'result info'; res.innerHTML = check ? '<b>Running checks…</b>' : '<b>Running…</b>';
  out.textContent = '';
  await new Promise(r => setTimeout(r, 20));
  award('first_run');
  let ns;
  try { ns = buildUpTo(p, i); }
  catch (e){ res.className = 'result no'; res.innerHTML = `<b>An earlier step has a problem.</b>Go back and re-check it, then return here.`; return; }
  sink = [];
  let err = null;
  try { run(code, ns, '<step>'); if (check) run(p.steps[i].test, ns, '<check>'); }
  catch (e){ err = lastErr(e); }
  const printed = sink.join('\n'); sink = null;
  out.textContent = printed || (err ? '' : '(no output)');
  if (err){
    if (err.line && !/CheckFailed/.test(err.last) && cm.addLineClass){ cm.addLineClass(err.line - 1, 'background', 'cm-error-line'); }
    const f = friendly(err, code);
    res.className = 'result no'; res.innerHTML = `<b>${f.title}</b>${f.body}`;
    if (check){ const fl = (S.fails[p.id] ||= {}); fl[i] = (fl[i] || 0) + 1; save(); }
    try { ns.destroy(); } catch(e) {}
    return;
  }
  try { ns.destroy(); } catch(e) {}
  if (!check){ res.className = 'result info'; res.innerHTML = '<b>Ran without errors.</b>Happy with the output? Press <b>Check my work</b>.'; return; }
  if (p.steps[i].written && (((S.written[p.id] || {})[i]) || '').trim().length < 80){
    res.className = 'result no'; res.innerHTML = '<b>Your numbers check out. One more part.</b>Write your derivation and explanation in the box under the lesson (at least 80 characters). It is part of this check, and it goes into your portfolio.';
    const w = $('#wr'); if (w){ w.scrollIntoView({ block: 'center', behavior: 'smooth' }); w.focus({ preventScroll: true }); }
    return;
  }
  const first = !passedArr(p.id)[i];
  passedArr(p.id)[i] = true; (S.code[p.id] ||= {})[i] = code;
  if (first) milestone();
  if (S.fails[p.id]?.[i]) award('bug_hunter');
  save();
  res.className = 'result ok';
  res.innerHTML = `<b>Verified ✓</b>${i + 1 < p.steps.length ? 'Step complete. The next step is unlocked.' : (p.bench ? 'Model complete. The test bench is unlocked: time to fly it.' : 'All steps verified. Patch earned! Press <b>Next mission</b> to keep going.')}`;
  $('#nextBtn').hidden = false;
  if (first){
    toast(`<svg viewBox="-20 -20 40 40"><circle r="18" fill="#d71920"/><path d="M-8 0l6 6 11-12" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>`, `Step ${i + 1} verified`, p.steps[i].title);
    if (allSteps(p)){
      if (!Object.values(S.hints[p.id] || {}).some(Boolean)) award('clean_sheet');
      if (earned(p)) toast(patchSVG(p, true), 'Mission patch earned', p.title);
    }
    checkGlobal();
    showMissionTabsOnly(p);
  }
}
function showMissionTabsOnly(p){
  const secs = sections(p);
  document.querySelectorAll('#mTabs .tab').forEach(b => { const s = secs.find(x => x.k === b.dataset.k); if (!s) return; b.disabled = !s.ok; b.classList.toggle('passed', !!s.passed); if (s.passed && b.querySelector('.dot')) b.querySelector('.dot').textContent = '✓'; });
}

/* bench */
const JSREF = {
  hohmann(a1, a2){ const MU = 3.986004418e14, RE = 6378e3, r1 = RE + a1 * 1000, r2 = RE + a2 * 1000, a = (r1 + r2) / 2;
    return [Math.sqrt(MU * (2 / r1 - 1 / a)) - Math.sqrt(MU / r1), Math.sqrt(MU / r2) - Math.sqrt(MU * (2 / r2 - 1 / a)), Math.PI * Math.sqrt(a ** 3 / MU) / 3600]; }
};
function judge(pid, d, p){
  switch (pid){
    case 'staging': return { ok: d.total != null && d.best[0] != null && Math.abs(p.f - d.best[0]) <= 0.0101 && d.total < 21000,
      why: d.total == null ? 'This split is impossible: one stage would have to carry more structure than it can lift.' : d.total >= 21000 ? `Liftoff mass ${Math.round(d.total).toLocaleString()} kg is over the 21-tonne limit.` : Math.abs(p.f - d.best[0]) > 0.0101 ? `Close, but your trade study says ${Math.round(d.best[0] * 100)}% is lightest.` : '' };
    case 'ascent': return { ok: d.ok, why: d.crashed ? 'The rocket hit the ground: it tipped over too early or too far.' : d.perigee < 120 ? `Perigee is ${d.perigee.toFixed(0)} km, so the orbit dips back into the atmosphere. ${d.fpa > 3 || d.apogee > 1500 ? 'Too much vertical speed: tilt over sooner.' : 'Try a longer or flatter tilt.'}` : '' };
    case 'orbits': { const r = JSREF.hohmann(p.alt1, p.alt2), close = (a, b) => Math.abs(a - b) <= Math.abs(b) * 0.005;
      const match = close(d.dv1, r[0]) && close(d.dv2, r[1]) && close(d.hours, r[2]) && Math.abs(d.geo - 23.934) < 0.05;
      const mission = p.alt1 === 300 && p.alt2 === 35786;
      return { ok: match && mission, why: !match ? 'Your numbers don\'t put the satellite on the target orbit. Recheck your hohmann() function.' : !mission ? 'Your model works here. Set 300 km → 35,786 km to fly the qualifying mission.' : '' }; }
    case 'reentry': return { ok: d.max_g <= 12 && p.angle >= 2, why: p.angle < 2 ? 'Below 2° a real lifting capsule risks skipping off the atmosphere. Stay in the corridor.' : `Peak deceleration ${d.max_g.toFixed(1)} g is over the 12 g crew limit.` };
    case 'nozzle': { const sep = d.pe_ratio_sl < 0.4; return { ok: p.alt === 0 && d.F_sl >= 0.99 * d.best_sl && !sep,
      why: p.alt !== 0 ? 'Qualification is done at sea level: set the test altitude to 0 km.' : sep ? 'Flow separation at sea level: this bell is too big for thick air.' : `Thrust is ${(d.F_sl / d.best_sl * 100).toFixed(1)}% of the best possible at sea level; you need 99%.` }; }
    case 'uav': return { ok: d.closed && p.payload >= 1 && p.hours >= 1 && d.mass <= 5 && d.span <= 2.2,
      why: !d.closed ? 'The design diverged: no aircraft can meet these requirements with this technology.' : p.payload < 1 || p.hours < 1 ? 'The customer needs at least 1 kg and 1 hour.' : d.mass > 5 ? `Takeoff mass ${d.mass.toFixed(2)} kg is over 5 kg.` : `Span ${d.span.toFixed(2)} m won't fit the 2.2 m case.` };
    case 'autopilot': return { ok: d.ok, why: d.settle == null ? 'The plane never settled within ±2 m.' : d.settle > 15 ? `Settled at ${d.settle.toFixed(1)} s; the spec is 15 s. More KP or less KD.` : d.overshoot >= 5 ? `Overshoot ${d.overshoot.toFixed(1)} m; the spec is under 5 m. More KD or less KI.` : `Final error ${d.final_error.toFixed(2)} m; it should be under 0.5 m. KI removes steady error.` };
  }
}
function readouts(pid, d, p){
  const f0 = (v, n = 0) => (v == null || !isFinite(v)) ? '—' : v.toLocaleString(undefined, { maximumFractionDigits: n, minimumFractionDigits: n });
  switch (pid){
    case 'staging': return [['Liftoff mass', d.total == null ? 'impossible' : f0(d.total) + ' kg'], ['Upper stack', d.upper == null ? '—' : f0(d.upper) + ' kg'], ['Your best split', d.best[0] == null ? '—' : Math.round(d.best[0] * 100) + '%'], ['Best mass', f0(d.best[1]) + ' kg']];
    case 'ascent': return [['Perigee', d.crashed ? 'crash' : f0(d.perigee) + ' km'], ['Apogee', d.crashed ? '—' : (d.apogee > 90000 ? 'escape' : f0(d.apogee) + ' km')], ['Burnout speed', f0(d.v / 1000, 2) + ' km/s'], ['Max-Q', f0(d.maxq / 1000, 1) + ' kPa']];
    case 'orbits': return [['Burn 1', f0(d.dv1, 0) + ' m/s'], ['Burn 2', f0(d.dv2, 0) + ' m/s'], ['Total Δv', f0(d.dv1 + d.dv2, 0) + ' m/s'], ['Coast', f0(d.hours, 2) + ' h'], ['Target period', f0(d.period, 2) + ' h'], ['GEO check', f0(d.geo, 3) + ' h']];
    case 'reentry': return [['Peak g', f0(d.max_g, 1)], ['Peak heating', f0(d.peak_heat / 1e6, 2) + ' MW/m²'], ['Heat load', f0(d.heat_load / 1e6, 0) + ' MJ/m²'], ['Time to chutes', f0(d.time, 0) + ' s']];
    case 'nozzle': return [['Thrust here', f0(d.F / 1000, 1) + ' kN'], ['Isp here', f0(d.isp, 0) + ' s'], ['Sea-level thrust', f0(d.F_sl / 1000, 1) + ' kN'], ['p_exit / p_sea', f0(d.pe_ratio_sl, 2)], ['Exit Mach', f0(d.M, 2)], ['Best at sea level', f0(d.best_sl / 1000, 1) + ' kN']];
    case 'uav': return d.closed ? [['Takeoff mass', f0(d.mass, 2) + ' kg'], ['Wingspan', f0(d.span, 2) + ' m'], ['Cruise power', f0(d.power, 0) + ' W'], ['Battery', f0(d.battery, 2) + ' kg'], ['Cruise speed', f0(d.speed, 1) + ' m/s'], ['Iterations', d.iterations]] : [['Result', 'diverged'], ['Iterations', d.iterations]];
    case 'autopilot': return [['Settle time', d.settle == null ? 'never' : f0(d.settle, 1) + ' s'], ['Overshoot', f0(Math.max(0, d.overshoot), 1) + ' m'], ['Final error', f0(d.final_error, 2) + ' m'], ['Spec', d.ok ? 'met' : 'not met']];
  }
}
function chartFor(pid, d, p){
  const C = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const cob = C('--cobalt'), sig = C('--signal'), ok = C('--ok'), mu = C('--muted');
  switch (pid){
    case 'staging': return { title: 'Liftoff mass for every split (your trade study)', o: { x: { label: 'stage 1 share of Δv' }, y: { label: 'kg', min: 0, max: 80000 }, series: [{ pts: d.sweep, color: cob, name: 'liftoff mass (kg)' }], hlines: [{ y: 21000, color: mu, label: '21 t limit' }], markers: [{ x: d.best[0], y: d.best[1], color: ok, label: 'lightest' }, { x: p.f, y: d.total, color: sig, label: 'this design' }] } };
    case 'ascent': return { title: 'Altitude and speed during the burn', o: { x: { label: 'time (s)' }, y: { label: 'km', min: 0 }, y2: { min: 0 }, series: [{ pts: d.path.map(r => [r[0], r[3]]), color: cob, name: 'altitude (km)' }, { pts: d.path.map(r => [r[0], r[4] / 1000]), color: sig, axis: 'y2', name: 'speed (km/s, right)' }], hlines: [{ y: 7.8, axis: 'y2', color: ok, label: 'orbital speed 7.8 km/s' }] } };
    case 'orbits': { const MU = 3.986004418e14, RE = 6378e3, r1 = RE + p.alt1 * 1000, r2 = RE + p.alt2 * 1000, a = (r1 + r2) / 2, pts = [];
      const v1 = Math.sqrt(MU / r1) / 1000, v2 = Math.sqrt(MU / r2) / 1000; pts.push([0, v1], [1, v1]);
      for (let k = 0; k <= 40; k++){ const nu = k / 40 * Math.PI, e = (r2 - r1) / (r2 + r1), r = a * (1 - e * e) / (1 + e * Math.cos(nu)); pts.push([1 + d.hours * k / 40, Math.sqrt(MU * (2 / r - 1 / a)) / 1000]); }
      pts.push([1 + d.hours, v2], [2 + d.hours, v2]);
      return { title: 'Speed through the mission (burns are the jumps)', o: { x: { label: 'hours' }, y: { label: 'km/s', min: 0 }, series: [{ pts, color: cob, name: 'speed (km/s)' }], markers: [{ x: 1, y: v1 + d.dv1 / 1000, color: sig, label: 'burn 1' }, { x: 1 + d.hours, y: v2, color: sig, label: 'burn 2' }] } }; }
    case 'reentry': return { title: 'Deceleration and heating', o: { x: { label: 'time (s)' }, y: { label: 'g', min: 0 }, y2: { min: 0 }, series: [{ pts: d.track.map(r => [r[0], r[3]]), color: sig, name: 'deceleration (g)' }, { pts: d.track.map(r => [r[0], r[4]]), color: cob, axis: 'y2', name: 'heating (MW/m², right)' }], hlines: [{ y: 12, color: ok, label: '12 g crew limit' }] } };
    case 'nozzle': return { title: 'Thrust vs area ratio', o: { x: { label: 'area ratio ε' }, y: { label: 'kN' }, series: [{ pts: d.sl.map(r => [r[0], r[1] / 1000]), color: sig, name: 'sea level' }, { pts: d.vac.map(r => [r[0], r[1] / 1000]), color: cob, name: 'vacuum' }], markers: [{ x: p.eps, y: d.F / 1000, color: ok, label: `ε ${p.eps} at ${p.alt} km` }] } };
    case 'uav': return { title: 'Sizing loop: mass at each iteration', o: { x: { label: 'iteration' }, y: { label: 'kg', min: 0 }, series: [{ pts: d.history.map((m, k) => [k, m]), color: cob, name: 'mass estimate (kg)' }], hlines: [{ y: 5, color: sig, label: '5 kg limit' }] } };
    case 'autopilot': return { title: 'Altitude response to a 100 m step', o: { x: { label: 'time (s)' }, y: { label: 'm', min: 0 }, bands: [{ lo: 98, hi: 102, color: 'rgba(53,212,141,.18)' }], series: [{ pts: d.t.map((t, k) => [t, d.h[k]]), color: cob, name: 'altitude (m)' }], hlines: [{ y: 100, color: ok, label: 'target' }, { y: 105, color: sig, label: '5 m overshoot limit' }], markers: d.settle != null ? [{ x: d.settle, y: d.h[d.t.indexOf(d.settle)] ?? 100, color: ok, label: `settled ${d.settle.toFixed(1)} s` }] : [] } };
  }
}
let benchNS = null, benchKey = '';
function renderBench(p){
  const b = p.bench, B = (S.bench[p.id] ||= { runs: 0 });
  const params = Object.assign(Object.fromEntries(b.controls.map(c => [c.id, c.value])), B.params || {});
  $('#lesson').innerHTML = `<div class="kicker">Test bench · runs your code</div><h2>${esc(b.title)}</h2><p>${esc(b.goal)}</p>
    <div id="ctrls">${b.controls.map(c => c.type === 'toggle'
      ? `<label class="tog"><input type="checkbox" id="c_${c.id}" ${params[c.id] ? 'checked' : ''}> ${esc(c.label)}</label>`
      : `<div class="ctrl"><label for="c_${c.id}">${esc(c.label)} <output id="o_${c.id}">${c.fmt(+params[c.id])}</output></label><input type="range" id="c_${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${params[c.id]}"></div>`).join('')}</div>
    <div class="row"><button class="btn signal" id="flyBtn" data-needs-py ${py ? '' : 'disabled'}>Run flight test</button>${p.id === 'nozzle' || p.id === 'uav' ? '' : '<button class="btn" id="replayBtn">Replay</button>'}</div>
    <div id="verdict"></div><div class="readouts" id="ros"></div>
    <h3 style="font-size:17px;margin-top:18px">Verification matrix</h3>${reqRows(p)}`;
  $('#pane').innerHTML = `<div class="bench"><div class="stage" id="stage"></div><div class="chartbox"><div class="ct" id="ctitle"></div><div class="chart"><canvas id="chart"></canvas></div></div></div>`;
  sim = window.SIMS.mount($('#stage'), p.id);
  let last = null, timer = 0;
  const get = () => { const o = {}; b.controls.forEach(c => { const el = $('#c_' + c.id); o[c.id] = c.type === 'toggle' ? (el.checked ? 1 : 0) : +el.value; }); return o; };
  const draw = () => { if (!last || !$('#chart') || view.sec !== 'bench') return; const c = chartFor(p.id, last.d, last.p); $('#ctitle').textContent = c.title; window.SIMS.drawChart($('#chart'), c.o); };
  new ResizeObserver(draw).observe($('#chart'));
  const exec = async (flight) => {
    if (!py || !$('#verdict') || view.pid !== p.id) return;
    const prm = get(); B.params = prm; save();
    const key = p.steps.map((_, i) => codeOf(p, i)).join('\n#--\n');
    let d;
    try {
      if (!benchNS || benchKey !== p.id + key){ try { benchNS && benchNS.destroy(); } catch(e) {} benchNS = buildUpTo(p, p.steps.length); benchKey = p.id + key; }
      sink = []; run(window.BENCH[p.id](prm), benchNS, '<bench>');
      const outp = sink.join('\n').trim().split('\n').pop(); sink = null;
      d = JSON.parse(outp.replace(/\bNaN\b|-?\bInfinity\b/g, 'null'));
    } catch (e){
      sink = null; const f = friendly(lastErr(e));
      $('#verdict').innerHTML = `<div class="verdict no"><b>${f.title}</b>Your code raised an error on the test bench: ${f.body}</div>`; benchNS = null; return;
    }
    last = { d, p: prm };
    sim.update(d, prm); draw();
    $('#ros').innerHTML = readouts(p.id, d, prm).map(([k, v]) => `<div class="ro"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('');
    if (p.id === 'uav'){ if (!d.closed) award('snowball'); else if (d.span < 1.8 && d.mass <= 5 && prm.payload >= 1 && prm.hours >= 1) award('tight_fit'); }
    if (!flight){ $('#verdict').innerHTML = `<div class="verdict" style="background:var(--panel2)"><b>Preview</b>Press Run flight test to fly this configuration and score it.</div>`; return; }
    B.runs = (B.runs || 0) + 1; if (B.runs >= 10) award('trade_study');
    sim.play();
    const j = judge(p.id, d, prm);
    if (j.ok){
      const first = !B.passed; B.passed = true; B.result = { params: prm, readouts: readouts(p.id, d, prm), when: Date.now() };
      $('#verdict').innerHTML = `<div class="verdict ok"><b>Flight test passed ✓</b>All requirements verified. Your design review is unlocked.</div>`;
      if (first){ milestone(); award('test_pilot'); showMissionTabsOnly(p); setTimeout(() => { const r = document.querySelector('.reqs'); r && (r.outerHTML = reqRows(p)); }, 0); }
    } else {
      $('#verdict').innerHTML = `<div class="verdict no"><b>Not qualified yet</b>${esc(j.why)}</div>`;
    }
    save();
  };
  b.controls.forEach(c => { const el = $('#c_' + c.id); el.addEventListener('input', () => { if (c.fmt && $('#o_' + c.id)) $('#o_' + c.id).textContent = c.fmt(+el.value); clearTimeout(timer); timer = setTimeout(() => exec(false), 120); }); });
  $('#flyBtn').onclick = () => exec(true);
  const rp = $('#replayBtn'); if (rp) rp.onclick = () => sim && sim.play();
  pyReady.then(() => { if (view.pid === p.id && view.sec === 'bench') exec(false); });
}

/* review */
const QUESTIONS = [
  ['What did you build?', 'Explain your model in plain words, as you would to an interviewer who isn\'t a physicist.'],
  ['What was the key trade-off?', 'Which design decision mattered most, and which number from your test bench shows it?'],
  ['What would you do next?', 'If this were a real program, what would you test, improve or worry about? Think about what the model leaves out.'],
];
function renderReview(p){
  const R = (S.review[p.id] ||= { a: ['', '', ''], done: false });
  $('#lesson').innerHTML = `<div class="kicker">Design review · your engineering notebook</div><h2>Defend your design</h2>
    <p>Every real program ends with a design review where engineers explain their work to people who weren't in the room. These answers go into your portfolio, so write them for an admissions officer or a hiring manager.</p>
    <form class="review" id="rv">${QUESTIONS.map(([q, h], k) => `<label for="q${k}">${q}</label><div class="ap" style="margin-bottom:6px">${h}</div><textarea id="q${k}" maxlength="1500"></textarea><div class="cnt" id="n${k}"></div>`).join('')}
    <div class="row" style="margin-top:14px"><button class="btn primary" type="submit" id="rvBtn">${R.done ? 'Update design review' : 'Submit design review'}</button>${R.done && nextUp(p) ? `<button class="btn" type="button" data-next="${nextUp(p).id}">Next mission →</button>` : ''}<span class="ap" id="rvMsg"></span></div></form>`;
  QUESTIONS.forEach((_, k) => { const t = $('#q' + k); t.value = R.a[k] || ''; const upd = () => { const n = t.value.trim().length; if (!$('#n' + k)) return; $('#n' + k).textContent = n < 80 ? `${n} / 80 characters minimum` : `${n} characters ✓`; R.a[k] = t.value; save(); }; t.addEventListener('input', upd); upd(); });
  $('#rv').addEventListener('submit', e => {
    e.preventDefault();
    if (R.a.some(a => (a || '').trim().length < 80)){ $('#rvMsg').textContent = 'Each answer needs at least 80 characters. Be specific: use your numbers.'; return; }
    const first = !R.done; R.done = true; R.when = Date.now(); save();
    $('#rvMsg').textContent = 'Saved to your portfolio.';
    if (first){ milestone(); toast(patchSVG(p, true), 'Mission patch earned', p.title); checkGlobal(); renderReview(p); showMissionTabsOnly(p); }
  });
  $('#pane').innerHTML = `<div class="patchbig"><div>${patchSVG(p, R.done)}<div class="cap">${R.done ? 'Mission complete. This patch and your review are in your portfolio.' : 'Submit your review to earn this patch.'}</div>${R.done ? nextCta(p) : ''}</div></div>`;
  bindNext();
}

/* ───────── portfolio ───────── */
function fullCode(p){ return `# ${p.file}  ·  STARLAB Aerospace Studio, ${p.num ? 'Mission ' + p.num : 'Preflight'}: ${p.title}\n# Engineer: ${S.name || 'Student'}\n` + p.steps.map((s, i) => `\n# ── Step ${i + 1}: ${s.title} ──\n` + codeOf(p, i).replace(/\s+$/, '') + '\n').join(''); }
function portfolioHTML(){
  const name = S.name || 'Student engineer', date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const done = P.filter(p => stepsDone(p) > 0);
  const sec = p => {
    const B = S.bench[p.id], R = S.review[p.id];
    return `<section><div class="h">${patchSVG(p, earned(p), 'pp')}<div><div class="k">${p.num ? 'Mission ' + p.num : 'Preflight'} · ${earned(p) ? 'Complete' : 'In progress'}</div><h2>${esc(p.title)}</h2></div></div>
<p>${p.brief}</p>
<h3>Requirements and verification</h3><table>${p.reqs.map(([id, t]) => `<tr><td class="id">${id}</td><td>${esc(t)}</td><td class="${B?.passed || (p.id === 'preflight' && earned(p)) ? 'ok' : 'open'}">${B?.passed || (p.id === 'preflight' && earned(p)) ? 'Verified' : 'Open'}</td></tr>`).join('')}</table>
${B?.result ? `<h3>Flight test results</h3><table>${B.result.readouts.map(([k, v]) => `<tr><td>${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join('')}</table><p class="small">Final test configuration: ${Object.entries(B.result.params).map(([k, v]) => `${esc(k)} = ${esc(v)}`).join(', ')}. ${B.runs} test runs in total.</p>` : ''}
<h3>Model development</h3><ol>${p.steps.map((s, i) => `<li>${esc(s.title)} (${esc(s.phase)}): ${passedArr(p.id)[i] ? (s.rigor ? 'verified independently: derivation, conservation or hand-calculation check, and sensitivity study' : 'verified against reference values') : 'not yet verified'}</li>`).join('')}</ol>
${p.steps.some((s, i) => s.written && (S.written[p.id] || {})[i]) ? `<h3>Derivations and verification</h3>${p.steps.map((s, i) => s.written && (S.written[p.id] || {})[i] ? `<p><b>${esc(s.title)}</b><br>${esc(S.written[p.id][i]).replace(/\n/g, '<br>')}</p>` : '').join('')}` : ''}
${R?.done ? `<h3>Design review</h3>${QUESTIONS.map(([q], k) => `<p><b>${q}</b><br>${esc(R.a[k]).replace(/\n/g, '<br>')}</p>`).join('')}` : ''}
<h3>Source code: ${p.file}</h3><pre>${esc(fullCode(p))}</pre></section>`;
  };
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)}: Aerospace Engineering Portfolio</title>
<style>body{font:16px/1.55 Inter,system-ui,sans-serif;color:#0a0a0a;max-width:860px;margin:0 auto;padding:32px 20px}h1,h2,h3{font-family:"Space Grotesk",Inter,sans-serif;letter-spacing:-.02em;line-height:1.1}h1{font-size:40px;margin:0}h2{font-size:26px;margin:2px 0}h3{font-size:17px;margin:22px 0 6px}.cover{background:#0a0a0a;border-bottom:5px solid #d71920;color:#fff;border-radius:14px;padding:28px}.cover p{color:#cccccc}.patches svg{width:84px;height:84px;margin:4px}section{border-top:3px solid #d71920;margin-top:36px;padding-top:20px;break-before:page}.h{display:flex;gap:16px;align-items:center}.pp{width:96px;height:96px;flex:none}.k{color:#d71920;font-weight:600;font-size:14px}table{width:100%;border-collapse:collapse;font-size:14.5px}td{border-bottom:1px solid #e0e0e0;padding:6px 8px;vertical-align:top}.id{font-family:monospace;color:#d71920;white-space:nowrap}.ok{color:#0a7d4b;font-weight:600}.open{color:#888}pre{background:#0d0d0d;color:#ececec;padding:14px;border-radius:8px;font-size:12.5px;overflow-x:auto;white-space:pre-wrap}.small{font-size:13.5px;color:#555}</style></head><body>
<div class="cover"><div style="font-weight:600;color:#d71920">STARLAB Aerospace Studio</div><h1>${esc(name)}</h1><p>Aerospace engineering portfolio · ${date}</p>
<p>${P.filter(earned).length} of ${P.length} missions complete. Each mission follows an engineering process: requirements, a physics model written in Python and verified against reference values, a simulated flight test against the requirements, and a written design review.</p>
<div class="patches">${P.map(p => patchSVG(p, earned(p), 'pp')).join('')}</div></div>
${done.length ? done.map(sec).join('') : '<p>No missions started yet.</p>'}
<p class="small" style="margin-top:40px">Generated by STARLAB Aerospace Studio. Physics models are simplified teaching versions of standard engineering methods: Tsiolkovsky rocket equation, point-mass ascent simulation, Hohmann transfer, ballistic entry with Sutton-Graves heating, isentropic nozzle flow, fixed-wing sizing loop, and PID control.</p></body></html>`;
}
async function openPortfolio(){
  const html = portfolioHTML(), fn = `STARLAB Portfolio ${(S.name || 'Student').replace(/[^\p{L}\p{N} _.-]/gu, '')}.html`;
  const box = document.createElement('div'); box.className = 'modal';
  box.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="Your portfolio"><div class="row" style="justify-content:space-between"><h2>Your engineering portfolio</h2><button class="btn" id="pfClose">Close</button></div>
    <p class="ap">One file with your patches, requirements, verification matrix, flight-test results, design reviews and full source code for every mission you've started. Open it in a browser and print to PDF, or attach it to an application.</p>
    <div class="row" style="margin:12px 0 16px"><button class="btn primary" id="pfDl">Download portfolio (.html)</button>${P.filter(p => stepsDone(p)).map(p => `<button class="btn" data-py="${p.id}">${p.file}</button>`).join('')}</div>
    <div class="ap" id="pfMsg"></div><div id="pfPrev" style="border:1px solid var(--line);border-radius:10px;padding:0 16px 16px;margin-top:10px;max-height:50vh;overflow:auto"></div></div>`;
  document.body.appendChild(box);
  const prev = new DOMParser().parseFromString(html, 'text/html'); $('#pfPrev').innerHTML = prev.body.innerHTML;
  $('#pfPrev').querySelectorAll('section').forEach(s => s.style.cssText = 'border-top:1px solid var(--line);margin-top:20px;padding-top:12px');
  $('#pfPrev').querySelectorAll('.cover').forEach(s => s.style.cssText = 'background:var(--navy);color:#fff;border-radius:12px;padding:18px;margin-top:16px');
  $('#pfPrev').querySelectorAll('svg.pp').forEach(s => s.style.cssText = 'width:64px;height:64px');
  $('#pfPrev').querySelectorAll('pre').forEach(s => s.style.cssText = 'background:var(--code);color:var(--codeInk);padding:12px;border-radius:8px;font-size:12.5px;overflow-x:auto;white-space:pre-wrap');
  const close = () => box.remove();
  $('#pfClose').onclick = close; box.addEventListener('click', e => { if (e.target === box) close(); });
  document.addEventListener('keydown', function k(e){ if (e.key === 'Escape'){ close(); document.removeEventListener('keydown', k); } });
  const dl = async (filename, data) => {
    try {
      const d = await (window.claude?.use ? claude.use('downloads') : null);
      if (!d) throw new Error('unavailable');
      await d.save({ filename, data });
      $('#pfMsg').textContent = 'Saved: ' + filename; return true;
    } catch (e){
      try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: filename.endsWith('.py') ? 'text/x-python' : 'text/html' })); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); }
      catch (e2) {}
      $('#pfMsg').textContent = 'If no download started, your browser blocked it here. You can select and copy the preview below instead.'; return false;
    }
  };
  $('#pfDl').onclick = async () => { await dl(fn, html); award('published'); };
  box.querySelectorAll('[data-py]').forEach(b => b.onclick = () => dl(BYID[b.dataset.py].file, fullCode(BYID[b.dataset.py])));
}

/* ───────── save / load progress file ───────── */
function milestone(){ S.unsaved = (S.unsaved || 0) + 1; save(); nag(); }
let nagHidden = false;
function nag(){
  const n = S.unsaved || 0, bar = $('#nag');
  if (!bar) return;
  if (n < 1 || nagHidden){ bar.hidden = true; return; }
  bar.hidden = false;
  $('#nagText').textContent = n === 1 ? 'You have 1 new milestone since you last saved your progress file.' : `You have ${n} new milestones since you last saved your progress file.`;
}
$('#nagSave').onclick = () => saveProgress($('#nagText'));
$('#nagLater').onclick = () => { nagHidden = true; nag(); };
function summary(st){
  const pass = st.passed || {};
  const steps = Object.values(pass).reduce((a, arr) => a + (arr || []).filter(Boolean).length, 0);
  const patches = P.filter(p => p.id === 'preflight' ? p.steps.every((_, i) => (pass[p.id] || [])[i]) : !!st.review?.[p.id]?.done).length;
  return { steps, patches };
}
const P_ = n => n === 1 ? '1 patch' : `${n} patches`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const stamp = t => t ? new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'never';
async function saveProgress(msgEl){
  const d = new Date(), ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fn = `STARLAB progress ${(S.name || 'Student').replace(/[^\p{L}\p{N} _.-]/gu, '').trim() || 'Student'} ${ymd}.json`;
  const snapshot = Object.assign({}, S, { unsaved: 0, lastSaved: Date.now() });
  const data = JSON.stringify({ app: 'starlab-aerospace-studio', version: 1, savedAt: new Date().toISOString(), state: snapshot }, null, 1);
  let ok = false, why = 'The download was blocked. Ask your teacher to allow downloads on this device.';
  if (window.claude?.use){
    // Inside Claude: only the downloads capability can save files.
    try {
      const dl = await claude.use('downloads');
      if (dl){ await dl.save({ filename: fn, data }); ok = true; }
      else why = 'Saving files isn\'t available here. Open the course from your teacher\'s link to save progress files.';
    } catch (e) { why = 'The save was cancelled, so nothing was saved. Try again and choose Save.'; }
  } else {
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = fn; document.body.appendChild(a); a.click(); a.remove(); ok = true; } catch (e) {}
  }
  if (ok){ S.unsaved = 0; S.lastSaved = Date.now(); save(); nag(); if (msgEl) msgEl.textContent = `Saved "${fn}". Move it to your Google Drive so it's safe.`; }
  else if (msgEl) msgEl.textContent = why;
  const ls = $('#lastSaved'); if (ls) ls.textContent = stamp(S.lastSaved);
}
function openProgress(){
  const box = document.createElement('div'); box.className = 'modal';
  const cur = summary(S);
  box.innerHTML = `<div class="box narrow" role="dialog" aria-modal="true" aria-label="Save or load progress"><div class="row" style="justify-content:space-between"><h2>Your progress file</h2><button class="btn" id="pgClose">Close</button></div>
    <p class="ap">Your work saves automatically in this browser, but school Chromebooks often erase it when you sign out or switch devices. Save a progress file at the end of every class, keep it in your Google Drive, and load it whenever you start on a new device.</p>
    <div class="pgrid"><div class="ro"><span>On this device</span><b>${P_(cur.patches)} · ${plural(cur.steps, 'step')}</b></div><div class="ro"><span>Last saved to a file</span><b id="lastSaved">${stamp(S.lastSaved)}</b></div></div>
    <div class="pgcol"><div><h3>Save</h3><p class="ap">Downloads one small file with all your code, answers and badges.</p><button class="btn primary" id="pgSave">Save progress file</button><p class="ap" id="pgSaveMsg" aria-live="polite"></p></div>
    <div><h3>Load</h3><p class="ap">Pick a progress file you saved earlier. You'll see what's in it before anything changes.</p><label class="btn" for="pgFile">Choose progress file…</label><input type="file" id="pgFile" accept=".json,application/json" hidden><div id="pgPreview" aria-live="polite"></div></div></div></div>`;
  document.body.appendChild(box);
  const close = () => box.remove();
  $('#pgClose').onclick = close; box.addEventListener('click', e => { if (e.target === box) close(); });
  document.addEventListener('keydown', function k(e){ if (e.key === 'Escape'){ close(); document.removeEventListener('keydown', k); } });
  $('#pgSave').onclick = () => saveProgress($('#pgSaveMsg'));
  $('#pgFile').onchange = async e => {
    const f = e.target.files[0], pv = $('#pgPreview'); if (!f) return;
    let obj;
    try { obj = JSON.parse(await f.text()); } catch (err) { obj = null; }
    if (!obj || obj.app !== 'starlab-aerospace-studio' || !obj.state || typeof obj.state !== 'object'){
      pv.innerHTML = '<div class="verdict no"><b>That isn\'t a STARLAB progress file.</b>Choose a file named "STARLAB progress …".</div>'; return;
    }
    const inc = summary(obj.state), older = (obj.state.updated || 0) < (S.updated || 0);
    pv.innerHTML = `<div class="verdict" style="background:var(--panel2)"><b></b><span id="pvLine"></span><div class="row" style="margin-top:10px"><button class="btn primary" id="pgApply">Replace my progress with this file</button><button class="btn" id="pgCancel">Cancel</button></div></div>`;
    pv.querySelector('b').textContent = `${obj.state.name || 'Unnamed engineer'} · saved ${stamp(Date.parse(obj.savedAt))}`;
    $('#pvLine').textContent = `The file has ${P_(inc.patches)} and ${plural(inc.steps, 'step')}; this device has ${P_(cur.patches)} and ${plural(cur.steps, 'step')}.${older && (inc.steps < cur.steps) ? ' This file has less progress than this device: loading it would lose work.' : ''}`;
    $('#pgCancel').onclick = () => { pv.innerHTML = ''; e.target.value = ''; };
    $('#pgApply').onclick = () => {
      S = Object.assign(blank(), obj.state, { unsaved: 0 });
      save(); $('#nameIn').value = S.name || ''; nagHidden = false; nag();
      close(); route();
      toast(`<svg viewBox="-20 -20 40 40"><circle r="18" fill="#d71920"/><path d="M-8 0l6 6 11-12" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>`, 'Progress loaded', `${P_(inc.patches)}, ${plural(inc.steps, 'step')}`);
    };
  };
}

/* ───────── teacher key (AES-GCM, key derived from the password; the password is not in this code) ───────── */
let keyHTML = null;
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function decryptKey(pw){
  const K = window.TEACHER_KEY;
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(K.salt), iterations: K.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(K.iv) }, key, b64(K.ct));
  return new TextDecoder().decode(pt);
}
function showTeacher(){
  view = { pid: null, sec: 'teacher' };
  $('#home').hidden = true; $('#mission').hidden = true; $('#teacher').hidden = false;
  const root = $('#teacher');
  if (!keyHTML){
    root.innerHTML = `<div class="tklock gut"><div class="tkcard"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
      <h1>Teacher answer key</h1><p class="ap">Answers, derivations, passing test-bench settings, grading rubrics and model design reviews for all eight missions. Enter the teacher password to open it.</p>
      <form id="tkForm" class="row" style="margin-top:14px"><label for="tkPw" class="sr">Teacher password</label><input id="tkPw" type="password" autocomplete="current-password" placeholder="Teacher password" required><button class="btn primary" id="tkGo" type="submit">Open key</button></form>
      <p class="ap" id="tkMsg" aria-live="polite"></p>
      <button class="btn" id="tkBack" type="button">← Back to missions</button></div></div>`;
    $('#tkBack').onclick = () => go('home');
    $('#tkPw').focus();
    $('#tkForm').addEventListener('submit', async e => {
      e.preventDefault();
      const btn = $('#tkGo'), msg = $('#tkMsg');
      if (!window.crypto?.subtle || !window.TEACHER_KEY){ msg.textContent = 'This browser can\'t open the key. Try an up-to-date Chrome.'; return; }
      btn.disabled = true; msg.textContent = 'Checking…';
      try { keyHTML = await decryptKey($('#tkPw').value.trim()); showTeacher(); }
      catch (err){ msg.textContent = 'That password didn\'t work. Passwords are case-sensitive.'; $('#tkPw').select(); }
      finally { if ($('#tkGo')) $('#tkGo').disabled = false; }
    });
    return;
  }
  root.innerHTML = `<div class="tkbar gut"><div class="wrap row"><h1>Teacher answer key</h1><span style="flex:1"></span><button class="btn" id="tkHome">← Missions</button><button class="btn" id="tkLock">Lock</button></div></div>
    <div class="tkbody gut"><div class="wrap tkgrid"><nav class="tktoc" aria-label="Contents"><b>Contents</b><ol id="tkToc"></ol></nav><article class="tkdoc" id="tkDoc"></article></div></div>`;
  const doc = $('#tkDoc'); doc.innerHTML = keyHTML;
  doc.querySelectorAll('table').forEach(t => { const w = document.createElement('div'); w.className = 'scroll'; t.parentNode.insertBefore(w, t); w.appendChild(t); });
  const toc = $('#tkToc');
  doc.querySelectorAll('h2').forEach(h => { const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; b.onclick = () => h.scrollIntoView({ behavior: 'smooth', block: 'start' }); li.appendChild(b); toc.appendChild(li); });
  $('#tkHome').onclick = () => go('home');
  $('#tkLock').onclick = () => { keyHTML = null; showTeacher(); };
}
/* mission briefing video chapters */
{
  const v = $('#bVideo'), btns = [...document.querySelectorAll('#chapters button')];
  const mark = () => { const t = v.currentTime; let k = 0; btns.forEach((b, i) => { if (t >= +b.dataset.t - 0.25) k = i; }); btns.forEach((b, i) => b.classList.toggle('on', i === k && (t > 0 || !v.paused))); };
  btns.forEach(b => b.onclick = () => { v.currentTime = +b.dataset.t; const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); mark(); });
  v.addEventListener('timeupdate', mark); v.addEventListener('seeked', mark);
  window.addEventListener('hashchange', () => { if (!v.paused && location.hash.slice(1) !== 'home' && location.hash.length > 1) v.pause(); });
}
$('#teacherLink').onclick = e => { e.preventDefault(); go('teacher'); };

route();
nag();
}
