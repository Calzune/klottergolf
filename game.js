{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, m => '&#'+m.charCodeAt(0)+';');
const cv = $('c'), c = cv.getContext('2d');
const { COURSES, MAXS, DT, VMAX } = Core, { CH, TH } = Draw;
const FONT = "'Lilita One',Impact,sans-serif", { SETS } = Gear, MIX = COURSES.length, DAILY = MIX+1, BUILT = MIX+2, CUP0 = MIX+3;
/* cups: three worlds in a row, three holes in each. Worlds open in the order of ORDER */
const ORDER = [0,1,2,8,4,9,6,10,3,5,11,7], CUPS = [['Träpokalen',0],['Skumpokalen',3],['Skräckpokalen',6],['Klotterpokalen',9]].map(([name,k],i) => { const ws = ORDER.slice(k,k+3); return { name, ws, holes:ws.flatMap((w,j) => [[0,4,7],[2,5,8],[1,3,6]][(i+j)%3].map(h => COURSES[w].holes[h])) }; });
const nameOf = i => i < MIX ? COURSES[i].name : i === MIX ? 'Blandat' : i === DAILY ? 'Dagens hål' : i === BUILT ? 'Våra banor' : CUPS[i-CUP0].name;
const PWN = ['','Lim','Gummi','Vingar','Broms','Komet','Magnet'], PWH = ['','Bollen fastnar där den landar','Superstuds fem gånger','Tryck i luften för att flaxa, tre gånger','Tryck i luften för att falla rakt ner','Flyger nästan spikrakt','Hålet drar till sig bollen'];
const SAB = ['Bläckplump','Skakis','Såphal boll'], SABH = ['skvätter bläck på din skärm!','gör dig skakis!','gör din boll såphal!'];
const SHOUTS = [['Snyggt!','Nej!','Haha!','Skynda!'],['Snyggt!','Skit också!','Haha!','Skynda, jag är kissnödig!'],['Snyggt, tyvärr','Jag dör!','Vila i frid','Skynda, jag åldras']], PTS = [5,3,2,1];
const MODES = [['slag','Minst slag','Alla spelar samtidigt. Lägst antal slag vinner.'],['race','Kapplöpning','Först i hål får 5 poäng, sedan 3, 2 och 1.'],['kaos','Kaos','Lägst antal slag vinner, men ni kan sabba för varandra. Stjärnor ger fler sabotage.'],['mynt','Myntjakt','Mynt ger 1 poäng, stjärnor 3 och par 5. Du måste i hål för att få dem!']];
const RULE0 = { b:0, s:1, n:9, h:0, l:0, t:1 }, rulesOf = o => ({ h:o && o.h ? 1 : 0, l:o && o.l ? 1 : 0, t:o && [0,1,2].includes(o.t) ? o.t : 1, b:o && o.b ? 1 : 0, s:o && [0,1,2].includes(o.s) ? o.s : 1, n:o && [3,6,9].includes(o.n) ? o.n : 9 });
const okMode = m => m === 'cup' || MODES.some(q => q[0] === m), isCup = () => G.mode === 'cup';
const waitS = () => (W && Core.isGiant(W.h) ? 150 : 60)*(G && G.o ? [.4,1,4][G.o.t] : 1);
/* surprises: one odd thing for a whole hole, picked from the game id so every phone gets the same */
const HAPPEN = [['Månlandning','Allt väger hälften',w => { w.g *= .5; }],['Storm','Vinden tar bollen i luften',(w,k) => { w.wind = k%2 ? 170 : -170; }],['Studsfest','Marken är av gummi',0,b => { b.me = (b.me||1)*1.65; }],['Såpgolv','Allt är halt',0,b => { b.mr = (b.mr||1)*.3; }],['Strömavbrott','Vem släckte?',w => { w.dark = 1; }],['Jätteboll','Bollen har ätit för mycket',w => { w.big = 1; },b => { b.r = 11; b.y -= 5; b.ly = b.y; }],['Magnethål','Hålet suger',w => { w.mag = 1; }],['Klister','Bollen fastnar där den landar',0,b => { b.glue = 1; }],['Guldrusch','Varje mynt är värt tre',w => { w.rich = 1; }]];
function happens() { if (!G || !G.o || !G.o.h) return -1; const pick = (h) => { let q = 17+h*7919; for (const e of G.id) q = (Math.imul(q^(q>>>15),2246822519)+e.charCodeAt(0)*2654435)>>>0; return (q>>>9); }; let last = -1, k = -1; for (let h = 0; h <= G.hole; h++) { k = pick(h)%HAPPEN.length; if (k === last) k = (k+1)%HAPPEN.length; last = k; } return k; }
const store = { get(k,d) { try { return JSON.parse(localStorage.getItem('kg.'+k)) ?? d; } catch { return d; } }, set(k,v) { try { localStorage.setItem('kg.'+k, JSON.stringify(v)); } catch {} } };

/* ---------- the collection: what you own, wear and have done (kept in this browser) ---------- */
let coins = store.get('coins',null), own = store.get('own',null); const stats = store.get('stats',{});
if (coins === null) { // first visit, or a player from before the collection existed: old hat points become coins and hats
  const old = store.get('xp',0); coins = 50+old*15; own = [0,3,8,16,28,45,70].flatMap((n,i) => i && old >= n ? ['ht'+i] : []); store.set('coins',coins); store.set('own',own); }
if (!Array.isArray(own)) own = [];
let hum = Math.min(2,Math.max(0,store.get('hum',1)|0)), replays = store.get('rep',true); const H = (...a) => a[Math.min(hum,a.length-1)];
const vis = (k,i) => (SETS[k].items[i].hum||0) <= hum, safe = (k,i) => vis(k,i) ? i : k === 'ch' ? i%4 : 0;
const owned = (k,i) => { const q = SETS[k].items[i]; return !!q && ((!q.price && !q.need) || own.includes(k+i) || !!(q.need && (stats[q.need[0]]||0) >= q.need[1])); };
const gear = { ch:store.get('ch',0), cl:0, bl:0, tr:0, ht:store.get('hat',0), ...store.get('gear',{}) }; for (const k in SETS) if (!owned(k,gear[k])) gear[k] = 0;
const kitOf = () => ({ ch:safe('ch',gear.ch), cl:safe('cl',gear.cl), bl:safe('bl',gear.bl), tr:gear.tr, hat:safe('ht',gear.ht) });
const pay = n => { coins = Math.max(0,coins+n); store.set('coins',coins); };
function bump(s, n = 1) { const was = stats[s]||0; stats[s] = was+n; store.set('stats',stats);
  for (const k in SETS) SETS[k].items.forEach(q => { if (vis(k,SETS[k].items.indexOf(q)) && q.need && q.need[0] === s && was < q.need[1] && stats[s] >= q.need[1]) setTimeout(() => { say('Upplåst: '+q.name+'!',2800); SFX.star(); }, 2200); }); }
const count = () => Object.keys(SETS).reduce((a,k) => a+SETS[k].items.filter((_,i) => vis(k,i) && owned(k,i)).length,0), allN = () => Object.keys(SETS).reduce((a,k) => a+SETS[k].items.filter((_,i) => vis(k,i)).length,0);
/* solo levels: every hole keeps up to three stars (1 finished, 2 par or better, 4 all floating stars), and stars open new worlds */
let lv = store.get('lv',null); if (!lv || typeof lv !== 'object') { lv = {}; for (let i = 0; i < MIX; i++) if (stats['clr'+i]) lv[i] = Array(9).fill(1); }
const maskOf = (w,h) => ((lv[w]||[])[h]|0), bits = m => (m&1)+(m>>1&1)+(m>>2&1), starsIn = w => COURSES[w].holes.reduce((a,_,h) => a+bits(maskOf(w,h)),0), starsAll = () => ORDER.reduce((a,w) => a+starsIn(w),0);
const cleared = w => COURSES[w].holes.every((_,h) => maskOf(w,h)&1);
/* score: par gives 100, every shot better 50 more, every shot worse 20 less (at least 20), all floating stars 25 more. The best round of each hole counts */
const best = store.get('best',{}), bestOf = (w,h) => ((best[w]||[])[h]|0) || (maskOf(w,h)&2 ? COURSES[w].holes[h].par : maskOf(w,h)&1 ? COURSES[w].holes[h].par+2 : 0);
const worth = (n,par,all) => !n ? 0 : Math.max(20,100+(n <= par ? (par-n)*50 : (par-n)*20))+(all ? 25 : 0), scoreAt = (w,h) => worth(bestOf(w,h),COURSES[w].holes[h].par,maskOf(w,h)&4), scoreIn = w => COURSES[w].holes.reduce((a,_,h) => a+scoreAt(w,h),0), scoreAll = () => ORDER.reduce((a,w) => a+scoreIn(w),0);
const GOALS = [[500,'Brons'],[900,'Silver'],[1200,'Guld']], medalOf = n => GOALS.filter(g => n >= g[0]).length, goalTxt = n => { const g = GOALS[medalOf(n)]; return g ? `${g[1]} vid ${g[0]}` : 'Guld! Slå ditt rekord'; };
function record(p) { // the owner's best number of shots on every hole of the worlds, whatever the game
  if (p !== P[0] || !p.ball.holed) return; const h = hole(), w = COURSES.findIndex(q => q.holes.includes(h)); if (w < 0) return; const k = COURSES[w].holes.indexOf(h), was = bestOf(w,k); if (!was || p.st < was || !(best[w]||[])[k]) { (best[w] = best[w] || Array(9).fill(0))[k] = was ? Math.min(was,p.st) : p.st; store.set('best',best); } }

let me = { name:store.get('name',''), get ch() { return safe('ch',gear.ch); } }, lch = [], screen = 'menu', kind = 'solo', num = 2;
let pick = { course:0, mode:'slag', tab:'w', o:{ ...RULE0,...rulesOf(store.get('rules',null)) } }, rules = false, rep = null, repAt = 0, repOf = null;
let G = null;          // running game {id,course,mode,hole,ph}
let W = null, P = [], cur = 0, clock = 0, start = 0, firstDone = 0, boardAt = 0;
let aim = null, keyAim = null, overview = 0, camx = 0, camy = 0, camz = 1, parts = [], muted = store.get('mute',false), last = 0, acc = 0, starTaken = {};
const mine = () => P[cur], ink = () => TH[W ? W.th : 0].line;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let shake = 0, slow = 0, flash = 0, blots = [], wobble = 0;
const buzz = v => { try { navigator.vibrate && navigator.vibrate(v); } catch {} };

/* ---------- sound ---------- */
let ac; const wake = () => { try { ac = ac || new (window.AudioContext||window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch {} };
function snd(f, d = .1, type = 'triangle', v = .15, to = f, at = 0) { if (muted || !ac || ac.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime+at; o.type = type; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+d); }
const SFX = { fanfare:() => [523,523,523,698,880,784,880,1046].forEach((f,i) => snd(f,.2,'square',.07,f,[0,.12,.24,.36,.6,.84,.96,1.08][i])), fart:v => { const f = 70+Math.random()*50; for (let i = 0; i < 6; i++) snd(f+(i%2)*28,.07+v*.05,'sawtooth',.13,f*.8,i*(.035+v*.02)); }, honk:() => { snd(620,.16,'square',.09,760); snd(760,.22,'square',.09,420,.15); }, tick:() => snd(900,.03,'square',.03), chord:() => [196,247,294,392].forEach((f,i) => snd(f,.5,'sawtooth',.06,f,i*.03)), coin:() => { snd(1050,.06,'square',.05); snd(1400,.12,'square',.05,1400,.06); }, hit:p => snd(320+p*300,.09,'square',.12,120), bounce:v => snd(190+v*170,.07,'triangle',.05+v*.16,110), water:() => snd(420,.4,'sine',.2,70), portal:() => snd(280,.25,'sine',.15,1100), star:() => [660,880,1180].forEach((f,i) => snd(f,.12,'triangle',.14,f,i*.07)), hole:() => [523,659,784,1046].forEach((f,i) => snd(f,.2,'triangle',.18,f,i*.1)), flap:() => snd(240,.13,'sine',.2,560), boom:() => { snd(150,.35,'sawtooth',.2,35); noise(.35,.3,900); }, pop:() => { snd(900,.06,'square',.15,200); noise(.15,.25,3000); }, suck:() => snd(700,.7,'sine',.22,40), sab:() => [400,320,240].forEach((f,i) => snd(f,.14,'sawtooth',.08,f*.8,i*.09)), fw:() => noise(.4,.12,2200) };
function noise(d, v, f) { if (muted || !ac || ac.state !== 'running') return; const n = ac.sampleRate*d|0, bf = ac.createBuffer(1,n,ac.sampleRate), a = bf.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random()*2-1)*(1-i/n)**2; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bf; q.type = 'lowpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(ac.destination); s.start(); }
/* music: an original little groove per theme, generated on the fly */
let music = store.get('music',true), beat = 0, beatAt = 0;
const TUNE = [[130.8,[0,4,7,9,12],.17],[110,[0,3,7,10,12],.19],[146.8,[0,2,5,7,9],.15],[98,[0,3,5,10,15],.24],[123.5,[0,2,4,7,11],.21],[92.5,[0,1,5,7,8],.145],[116.5,[0,4,7,11,14],.26],[103.8,[0,3,7,10,14],.23],[110,[0,2,3,7,8],.18],[164.8,[0,4,7,9,14],.14],[98,[0,1,4,7,8],.22]];
setInterval(() => {
  if (!music || muted || !ac || ac.state !== 'running' || document.hidden) return; const [root,sc,len] = TUNE[W ? W.th : 0]; if (beatAt < ac.currentTime) beatAt = ac.currentTime+.05;
  while (beatAt < ac.currentTime+.35) { const at = beatAt-ac.currentTime, k = beat%16, ch = [0,5,7,3][Math.floor(beat/16)%4], f = s => root*2**((s+ch)/12); if (k%8 === 0 || k === 6 || k === 11) snd(f(0)/2,.22,'triangle',.11,f(0)/2,at); if (k%4 === 2) snd(f(sc[2]),.07,'square',.012,f(sc[2]),at);
    const r = Math.sin((beat%64)*12.9898)*43758.5, q = r-Math.floor(r); if (q > .52) { const n = f(sc[Math.floor(q*50)%5])*2; snd(n,.16,W && W.th === 3 ? 'sine' : 'triangle',.04,n,at); } beat++; beatAt += len; }
}, 120);

let msgT; function say(t, ms = 1600) { const m = $('msg'); m.textContent = t; m.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => m.classList.remove('on'), ms); }

/* ---------- live room: everything travels as presence (absolute state, so lost messages heal) ---------- */
const WEB = !window.claude && typeof Net !== 'undefined';
const net = { code:'', room:null, state:'wait', t0:Date.now()+Math.random(), v:0, seen:0, sent:'', at:0, off:0 };
(async () => {
  if (WEB) return; try { net.room = await claude.use('room'); } catch {}
  if (!net.room) { net.state = 'none'; return refresh(); }
  plug();
})();
function plug() { const room = net.room, dead = () => { if (net.room === room) { net.state = 'none'; refresh(); } };
  net.room.onPeers(onPeers, dead); net.room.onConnection(ok => { if (net.state !== 'none') { net.state = ok ? 'ok' : 'wait'; refresh(); } }, dead); }
// on the open web page friends meet with a code, also carried by the link (?k=CODE)
function enter(code) { if (!code) return; if (net.room) net.room.close(); sig = ''; net.v = 0; net.lv = 0; net.sent = ''; net.t0 = Date.now()+Math.random(); net.code = code; net.state = 'wait'; net.room = Net.room(code); try { history.replaceState(null,'','?k='+code); } catch {} hello(); plug(); refresh(); }
function leave() { if (!net.room) return; net.room.close(); net.room = null; net.code = ''; net.state = 'wait'; try { history.replaceState(null,'',location.pathname); } catch {} }
let lock = null; const stayAwake = async () => { try { if (!document.hidden && navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch {} }; document.addEventListener('visibilitychange',() => { if (lock) stayAwake(); });
const wins = () => { const n = store.get('night',{}); return n.c && n.c === net.code ? n.w|0 : 0; };
const hello = () => send({ in:1, n:me.name, c:me.ch, ht:gear.ht, cl:gear.cl, bl:gear.bl, tr:gear.tr, t0:net.t0, w:wins(), bb:mineBuilt() });
const nn = (v, d = 0, lo = -1e5, hi = 1e5) => typeof v === 'number' && isFinite(v) ? Math.min(hi,Math.max(lo,v)) : d;
const nums = a => Array.isArray(a) ? a.slice(0,9).map(v => v == null ? null : nn(v,0,0,9999)) : [];
function people() { // everyone who pressed "Spela med kompisar", oldest first, each with a free figure
  if (!net.room) return [];
  const l = net.room.peers().filter(p => p.kind === 'viewer' && p.presence && p.presence.in).map(p => ({ peer:p.peer, self:p.sameTab, d:p.presence }))
    .sort((a,b) => nn(a.d.t0,0,0,1e14)-nn(b.d.t0,0,0,1e14) || (a.peer < b.peer ? -1 : 1));
  const used = new Set();
  for (const q of l) { let k = nn(q.d.c,0,0,CH.length-1)|0; if (used.has(k)) k = CH.findIndex((_,i) => !used.has(i)); used.add(k); q.ch = k; q.name = String(q.d.n || CH[safe('ch',k)].name).slice(0,12); }
  return l;
}
const send = p => { if (net.room) net.room.presence(p).catch(() => {}); };
function pushGame(g) { net.v++; const s = { v:net.v, id:g.id, course:g.course, mode:g.mode, hole:g.hole, ph:g.ph, o:g.o, cs:g.cs }; send({ g:s }); adopt(s); }
function adopt(g) {
  net.v = Math.max(net.v, g.v);
  if (kind !== 'net' || (screen !== 'setup' && screen !== 'shop' && !G)) return;
  if (!G && g.ph === 'end') return;
  if (G && G.id === g.id && G.hole === g.hole && G.ph === g.ph) return;
  const fresh = !G || G.id !== g.id, move = fresh || G.hole !== g.hole;
  G = { id:g.id, course:g.course, mode:g.mode, hole:g.hole, ph:g.ph, o:rulesOf(g.o), cs:g.cs };
  if (fresh) { const old = store.get('run',null); P = [Object.assign(newPlayer('me',me.name,me.ch),kitOf())]; cur = 0; if (old && old.id === G.id) Object.assign(P[0], { sc:old.sc, tm:old.tm, inv:old.inv, aw:old.aw, cn:old.cn || [] }); }
  if (move && g.ph !== 'end') loadHole();
  if (g.ph === 'end') showBoard(true);
  syncRemote();
}
/* the lobby is shared: whoever changes world, mode or rules changes it for all. Highest v wins */
function chose() { store.set('rules',pick.o); if (kind !== 'net' || !net.room) return; net.lv = (net.lv||0)+1; send({ lb:{ v:net.lv, t:pick.tab, c:pick.course, m:pick.mode, o:pick.o } }); }
function lobby() { if (G) return; let top = null; for (const p of people()) { const l = p.d.lb; if (l && Number.isSafeInteger(l.v) && l.v > 0 && l.v < 1e9 && 'wcd'.includes(l.t) && Number.isInteger(l.c) && l.c >= 0 && l.c < CUP0+CUPS.length && MODES.some(q => q[0] === l.m) && (!top || l.v > top.l.v || (l.v === top.l.v && p.peer > top.by))) top = { l, by:p.peer, self:p.self }; }
  if (!top || top.self) return; const { v, t, c, m, o } = top.l, s = { v, t, c, m, o:rulesOf(o) }; net.lv = v; pick.tab = t; pick.course = c; pick.mode = m; pick.o = s.o; const own = people().find(p => p.self); if (own && JSON.stringify(own.d.lb) !== JSON.stringify(s)) send({ lb:s }); }
const okGame = g => g && typeof g.id === 'string' && g.id.length < 20 && Number.isInteger(g.course) && g.course >= 0 && g.course < CUP0+CUPS.length && Number.isInteger(g.hole) && (g.course !== BUILT || okCs(g.cs)) && holesOf(g)[g.hole] && Number.isSafeInteger(g.v) && g.v > 0 && g.v < 1e9 && okMode(g.mode) && (g.mode === 'cup') === (g.course >= CUP0);
function onPeers() {
  if (kind !== 'net') return;
  let best = null; for (const p of people()) { const g = p.d.g; if (okGame(g) && (!best || g.v > best.v || (g.v === best.v && g.id+p.peer > best.id+best.by))) best = { ...g, by:p.peer }; }
  if (best && (best.v > net.v || (best.v === net.v && G && best.id !== G.id))) { const { by, ...g } = best; send({ g }); adopt(g); }
  lobby(); syncRemote(); refresh();
}
function syncRemote() {
  if (!G || kind !== 'net' || !P.length) return;
  const l = people(), old = new Map(P.map(p => [p.key,p])), self = P[0], out = [self]; for (const q of l) if (q.self) self.peer = q.peer;
  for (const q of l) {
    if (q.self) { self.key = 'me'; self.ch = q.ch; self.name = q.name; self.peer = q.peer; self.tg = q.d.tg === 1 ? 1 : 0; continue; }
    if (q.d.j !== G.id) continue;
    const p = old.get(q.peer) || { key:q.peer, remote:true, swing:9 }, b = Array.isArray(q.d.b) ? q.d.b : [];
    p.ch = q.ch; p.name = q.name; for (const [a,b] of [['hat','ht'],['cl','cl'],['bl','bl'],['tr','tr']]) p[a] = nn(q.d[b],0,0,SETS[b].items.length-1)|0;
    if (p.done === false && q.d.dn && q.d.hi === G.hole && p.hi === G.hole && W) { confetti(W.cx,W.cy-10,40); word(q.name+' klar!',W.cx,W.cy-120,CH[q.ch].col); }
    const kk = Array.isArray(q.d.k) ? q.d.k[1] : 0; if (kk !== p.kk) { if (p.kk !== undefined && kk && G.mode === 'kaos' && q.d.hi === G.hole) hitBy(q.name, nn(q.d.k[0],0,0,2)|0); p.kk = kk; }
    p.sc = nums(q.d.sc); p.tm = nums(q.d.tm); p.cn = nums(q.d.cn); p.hi = q.d.hi; p.done = !!q.d.dn; p.st = nn(q.d.st,0,0,99); p.aw = Array.isArray(q.d.aw) ? Array.from({ length:6 },(_,i) => nn(q.d.aw[i],0,0,9999)|0) : null; p.tg = q.d.tg === 1 ? 1 : 0;
    if (p.hi === G.hole && b.length >= 5) { p.tx = nn(b[0]); p.ty = nn(b[1]); p.fx = nn(b[2]); p.fy = nn(b[3]); p.dir = b[4] < 0 ? -1 : 1; p.rot = nn(b[5],0,-4,4); if (p.x === undefined || p.lh !== G.hole) { p.x = p.tx; p.y = p.ty; p.lh = G.hole; } }
    if (nn(q.d.sh) !== p.sh) { if (p.sh !== undefined && q.d.sh) p.swing = 0; p.sh = nn(q.d.sh); }
    p.rr = q.d.r === 1 || q.d.r === true; { const L = Array.isArray(q.d.kn) ? q.d.kn.filter(k => Array.isArray(k) && Number.isSafeInteger(k[1])).slice(0,4) : [], was = p.kn; p.kn = L.reduce((a,k) => Math.max(a,k[1]),was||0);
      if (was !== undefined && G.o && G.o.b) for (const k of L) if (k[1] > was && k[0] === self.peer && k[4] === G.hole && self.ball && !self.done) { if (self.ball.rest) say(H(`${q.name} knuffade din boll!`,`${q.name} körde på dig, den jäveln!`,`${q.name} försökte döda din boll!`),1600); clank(self.ball.x,self.ball.y,300); shove(self,nn(k[2],0,-1200,1200),nn(k[3],0,-1200,1200)); } }
    { const a = Array.isArray(q.d.tp) ? q.d.tp : null, k = a ? nn(a[2],0,0,1e14) : 0; if (k && k !== p.tk2) { if (p.tk2 !== undefined && a[3] === G.hole && screen === 'game') splat(nn(a[0],0,-200,2e4),nn(a[1],0,-6000,900)); } p.tk2 = k; }
    const e = Array.isArray(q.d.e) ? q.d.e : null; if (e && e[1] !== p.ek) { if (p.ek !== undefined || G.hole) shout(p, nn(e[0],0,0,3)|0); p.ek = e[1]; }
    out.push(p);
  }
  P = out;
}
function publish(now) { // own state, about 12 times a second and only when it changed
  if (kind !== 'net' || !net.room || !G || now-net.at < 80) return;
  const p = P[0], b = p.ball, r = Math.round, s = { j:G.id, hi:G.hole, b:[r(b.x),r(b.y),r(p.fx),r(p.fy),p.dir,r((p.rot||0)*50)/50], st:p.st, r:b.rest?1:0, dn:p.done?1:0, sc:p.sc, tm:p.tm, sh:p.shots|0, aw:p.aw, cn:G.mode === 'mynt' ? p.cn : undefined }, k = JSON.stringify(s);
  if (k !== net.sent) { net.sent = k; net.at = now; send(s); }
}

/* ---------- game flow ---------- */
const newPlayer = (key, name, ch) => ({ key, name:name || CH[ch].name, ch, sc:[], tm:[], cn:[], inv:[0,1,1,1,1,1,1], hat:0, cl:0, bl:0, tr:0, sab:-1, rot:0, st:0, done:false, dir:1, swing:9, shots:0 });
const mixes = {}, ownH = {}, okCs = l => Array.isArray(l) && l.length > 0 && l.length < 10 && l.every(q => Array.isArray(q) && Core.okCode(q[0]));
const ownHole = ([c,n,by]) => { const t = trackName(n)+(by ? ' av '+String(by).slice(0,12) : ''); return ownH[c+t] = ownH[c+t] || { ...Core.custom(c), name:t }; }, trackName = n => String(n || 'Namnlös').replace(/[<>&"]/g,'').slice(0,16);
function holesOf(g) { // the mixed course is shuffled from the game id, so every phone gets the same holes
  const n = g.o ? g.o.n : 9; if (g.course < MIX) return n < 9 ? COURSES[g.course].holes.slice(0,n) : COURSES[g.course].holes; if (g.course >= CUP0) return CUPS[g.course-CUP0].holes; if (g.course === BUILT) return okCs(g.cs) ? g.cs.slice(0,n).map(ownHole) : []; if (g.course === DAILY) { const m = /^d(\d{5})-/.exec(g.id); return [Core.daily(m ? +m[1] : Core.dayNow())]; }
  if (mixes[g.id]) return mixes[g.id].slice(0,n); let s = 7; for (const k of g.id) s = (s*31+k.charCodeAt(0))>>>0;
  const all = COURSES.filter((_,i) => i !== 7).flatMap(x => x.holes), out = []; while (out.length < 9) { s = (Math.imul(s,1664525)+1013904223)>>>0; out.push(all.splice(Math.floor(s/4294967296*all.length),1)[0]); }
  mixes[g.id] = out; return out.slice(0,n);
}
const themeOf = h => h.theme ?? COURSES.find(x => x.holes.includes(h)).theme;
const course = () => ({ name:nameOf(G.course), holes:holesOf(G) }), hole = () => holesOf(G)[G.hole];
function loadHole() {
  W = Core.build(hole()); W.th = themeOf(hole()); { const k = window.__happen ?? happens(); W.hap = k; if (k >= 0 && HAPPEN[k][2]) HAPPEN[k][2](W,G.id.charCodeAt(1)+G.hole); } clock = 0; blots = []; toms = []; wobble = 0; slow = 0; shake = 0; start = Core.isGiant(W.h) ? 3.6 : 2; firstDone = 0; boardAt = 0; aim = keyAim = null; overview = 2; parts = []; starTaken = {}; acc = 0; rep = null; repAt = 0; repOf = null; $('hud').classList.remove('off');
  loadGhost(); P.forEach(p => { if (p.remote) return; p.path = []; p.ball = Core.ball(W); p.shoved = 0; p.sep = {}; if (G.o && G.o.s !== 1) p.inv = G.o.s ? [0,3,3,3,3,3,3] : [0,0,0,0,0,0,0]; { const a = SETS.cl.items[p.cl], b = SETS.bl.items[p.bl]; for (const k of ['mv','mg','me','mr']) p.ball[k] = kind === 'solo' ? (a[k]||1)*(b[k]||1) : 1; /* with friends clubs and balls are only looks: everyone starts equal */ } if (W.hap >= 0 && HAPPEN[W.hap][3]) HAPPEN[W.hap][3](p.ball); p.st = 0; p.done = p.sc[G.hole] != null; p.fx = W.h.tee; p.fy = W.ty; p.dir = W.cx > W.h.tee ? 1 : -1; p.pw = 0; p.rot = 0; p.soap = 0; p.trail = []; if (G.mode === 'kaos' && p.sab < 0) p.sab = Math.floor(Math.random()*3); if (G.mode === 'mynt' && !p.done) p.cn[G.hole] = 0; p.swing = 9; p.joy = 0; p.bub = null; p.rec = []; });
  cur = 0; camx = W.h.w/2; camy = 300; camz = .1; show('game'); say(isCup() && G.hole%3 === 0 ? `Etapp ${G.hole/3+1} av 3: ${COURSES[CUPS[G.course-CUP0].ws[G.hole/3]].name}` : G.course === DAILY ? 'Dagens hål: '+hole().name : `Hål ${G.hole+1}: ${hole().name}`, 1900); if (W.hap >= 0) { const w = W; setTimeout(() => W === w && screen === 'game' && (say(HAPPEN[w.hap][0]+'! '+HAPPEN[w.hap][1],2400), SFX.fanfare()),1950); } hud();
  if (kind === 'local') setTimeout(() => G && screen === 'game' && P.length > 1 && say(P[cur].name+' börjar'), start*1000+(W.hap >= 0 ? 1300 : 100));
}
function finish(p, strokes) {
  if (p.done) return; p.done = true; p.st = strokes; p.sc[G.hole] = strokes; p.tm[G.hole] = p.ball.holed ? Math.max(0,Math.round((clock-start)*10)/10) : null;
  if (G.mode === 'mynt') p.cn[G.hole] = p.ball.holed ? (p.cn[G.hole]|0)+(strokes <= hole().par ? 5 : 0) : 0;
  if (!G.lv) for (let i = 0; i < G.hole; i++) { p.sc[i] ??= MAXS; p.tm[i] ??= null; }
  if (kind === 'net') store.set('run', { id:G.id, sc:p.sc, tm:p.tm, inv:p.inv, aw:p.aw, cn:p.cn });
}
const NAMES = { '-3':'Albatross!', '-2':'Eagle!', '-1':'Birdie!', 0:'Par', 1:'Bogey', 2:'Dubbelbogey' };
function events(p, ev) {
  const b = p.ball;
  for (const e of ev) {
    if (e[0] === 'bounce') { if (p.bl === 14 && e[1] > .15 && hum) SFX.fart(e[1]*.6); else SFX.bounce(e[1]); tally(p,5); b.sq = Math.min(1,e[1]*1.3); const m = e[2];
      if (e[1] > .2) { puff(b.x,b.y,m === 's' ? 14 : 3+e[1]*8,{ s:'#ffd873', i:'#dff6ff', b:'#ff6fb5' }[m] || TH[W.th].hatch); if (m === 'i' || W.th === 4) shards(b.x,b.y,6); }
      if (m === 'b' && e[1] > .3) { ring(b.x,b.y,'#ff6fb5',60); word('BOING',b.x,b.y-40,'#ff6fb5'); }
      if (e[1] > .75) { shake = Math.max(shake,7*e[1]); ring(b.x,b.y,'#fff',46); if (m !== 'b') word(H(['PANG','DUNS','KRASCH'],['PANG','PLATT','KRASCH'],['KNAK','RIP','KRASCH'])[Math.random()*3|0],b.x,b.y-40,'#ff3d2e'); buzz(20); } }
    if (e[0] === 'portal') { SFX.portal(); for (const q of W.por) { ring(q[0],q[1],'#b78bff',90); ring(q[2],q[3],'#b78bff',90); } flash = .25; p.trail = []; }
    if (e[0] === 'boost') { SFX.boom(); if (first(p)) bump('boost'); shake = 11; buzz(40); blast(e[1],e[2],b.vx,b.vy); ring(e[1],e[2],'#ffd21f',120); word('BOOM!',e[1],e[2]-60,'#ff7a1a'); }
    if (e[0] === 'water') { const hot = W.th === 5; if (first(p)) bump('splash'); tally(p,1); if (hot) { SFX.pop(); blast(e[1],e[2],0,-420); shake = 7; } else { SFX.water(); splash(e[1],e[2]); } word(hot ? 'FRÄÄÄS!' : 'PLUMS!',e[1],e[2]-50,hot ? '#ffd21f' : '#5fb7ff'); lost(p,(hot ? H('Hett!','Rumpan brinner!','Kremerad!') : H('Plums!','Blubb i brallan!','Bollen sover med fiskarna.'))+' Ett extra slag'); }
    if (e[0] === 'pop') { SFX.pop(); shake = 9; shards(e[1],e[2],18); ring(e[1],e[2],'#ff3d2e',80); word('POFF!',e[1],e[2]-46,'#ff3d2e'); lost(p,H('Aj, spetsigt!','Aj, rakt i skinkan!','Rakt genom hjärtat!')+' Ett extra slag'); }
    if (e[0] === 'hole') { SFX.suck(); shake = 6; for (let i = 0; i < 4; i++) ring(e[1],e[2],'#ff5fae',150-i*30,-1); word('SLUUURP',e[1],e[2]-60,'#ff5fae'); lost(p,H('Uppslukad!','Rymden rapade!','Borta för evigt!')+' Ett extra slag'); }
    if (e[0] === 'rest') rested(p);
    if (e[0] === 'holed') { const shoved = p.shoved; if (shoved) { p.st = Math.max(1,p.st); p.shoved = 0; word('INKNUFFAD!',W.cx,W.cy-175,'#ff6fb5'); } if (!shoved) { p.aw = p.aw || [0,0,0,0,0,0]; p.aw[3] = Math.max(p.aw[3],Math.round(Math.abs(W.cx-b.lx)/20)); } const one = p.st === 1 && !shoved, good = p.st <= hole().par, w = W; SFX.hole(); p.fx = W.cx-26; p.fy = W.cy; p.rot = 0; p.joy = 1; confetti(W.cx,W.cy-10,one ? 150 : good ? 90 : 40); ring(W.cx,W.cy,'#ffd21f',130); slow = calm ? 0 : .5; shake = 6; flash = good ? .5 : .2; buzz(one ? [60,40,60,40,120] : 50);
      if (one || p.st < hole().par) for (let i = 0; i < 6; i++) setTimeout(() => W === w && firework(w.cx+(Math.random()-.5)*500,w.cy-160-Math.random()*220), 250+i*260);
      const pre = G.lv ? scoreIn(G.course) : 0; finish(p, Math.min(p.st,MAXS)); record(p); if (G.lv) G.pre = pre; say(one ? H('Hole in one!','Hole in one! Sjukt fräckt!','Hole in one! Dödligt bra!') : NAMES[p.st-hole().par] || `I hål på ${p.st}`, 2000);
      if (replays && !calm && (one || p.st < hole().par || good && Math.hypot(p.f0[0]-W.cx,p.f0[1]-W.cy) > 620) && p.rec.length > 30) { p.rec.push([b.x,b.y,clock,p.spin||0]); repOf = p; repAt = performance.now()+1500; }
      const prize = (one ? 25 : p.st < hole().par ? 12 : good ? 7 : 4)+(Core.isGiant(W.h) ? 8 : 0); pay(prize); word('+'+prize+' mynt',W.cx,W.cy-130,'#ffd21f'); if (first(p)) { bump('holes'); if (one || Math.hypot(b.lx-W.cx,b.ly-W.cy) > 450) { bump('hio'); if (!one) word('DRÖMSLAG!',W.cx,W.cy-175,'#5fe0ff'); } if (p.st < hole().par) bump('birdie'); } if (shoved && p !== mine()) hud(); else after(p); }
  }
}
const tally = (p,i,n = 1) => { p.aw = p.aw || [0,0,0,0,0,0]; p.aw[i] += n; };
function lost(p, t) { if (p.shoved) t = H('Knuffad! Inget extra slag','Knuffad i skiten! Inget extra slag','Mördad av en kompis! Inget extra slag'); else p.st++; p.trail = []; say(t); rested(p); }
const first = p => p === P[0]; // challenges count for the phone's owner
/* waiting is no fun: whoever has finished may throw tomatoes at the others. Only for show, they never touch a ball */
let toms = [], tomN = Date.now(), tomAt = 0;
function toss(x, y) { const n = performance.now(); if (n-tomAt < 450) return; tomAt = n; x = Math.round(x); y = Math.round(y); send({ tp:[x,y,++tomN,G.hole] }); splat(x,y); }
function splat(x, y) { toms.push({ x,y,t:-.45,s:Math.random()*6 }); if (toms.length > 24) toms.shift(); snd(500,.4,'sine',.06,180); }
function drawToms(dt) { for (const q of toms) { const was = q.t; q.t += dt; if (q.t < 0) { const u = 1+q.t/.45, r = 26-u*14; c.save(); c.translate(q.x,q.y-Math.sin(u*Math.PI)*70+(1-u)*160); c.rotate(q.t*14); c.fillStyle = '#ff3d2e'; c.strokeStyle = '#7c1206'; c.lineWidth = 3; c.beginPath(); c.arc(0,0,r,0,7); c.fill(); c.stroke(); c.fillStyle = '#35c21f'; c.fillRect(-4,-r-4,8,7); c.restore(); continue; }
    if (was < 0) { noise(.16,.25,1400); for (let i = 0; i < 12; i++) add({ x:q.x,y:q.y,vx:(Math.random()-.5)*330,vy:-60-Math.random()*220,l:.5+Math.random()*.4,c:i%4 ? '#ff3d2e' : '#ffd21f',z:4 }); const p = mine(); if (p && !p.done && Math.hypot(p.fx-q.x,p.fy-30-q.y) < 55) { say(H('Tomat!','Tomat i nyllet!','Mördad av en tomat!'),900); shake = 5; buzz(30); } }
    c.globalAlpha = Math.min(1,(5-q.t)/1.5); c.fillStyle = '#e8321f'; c.beginPath(); for (let i = 0; i <= 26; i++) { const u = i/26*6.283, R = 17*(1+.3*Math.sin(u*5+q.s)+.15*Math.sin(u*8+q.s*2)); c.lineTo(q.x+Math.cos(u)*R,q.y+Math.sin(u)*R+q.t*1.5); } c.fill(); c.fillStyle = '#ffd98a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(q.x+Math.cos(i*1.7+q.s)*8,q.y+Math.sin(i*1.7+q.s)*8,1.8,0,7); c.fill(); } c.globalAlpha = 1; } toms = toms.filter(q => q.t < 5); }
function hitBy(name, k) {
  if (!P[0] || P[0].done) return; say(`${name} ${SABH[k]}`,2200); SFX.sab(); buzz(80); shake = 10;
  if (k === 0) for (let i = 0; i < 7; i++) blots.push({ x:Math.random(), y:.1+Math.random()*.8, r:.1+Math.random()*.13, s:i*13, t:0 });
  if (k === 1) wobble = clock+12; if (k === 2) P[0].soap = 1;
}
let sabN = Date.now(); function sabotage() { const p = P[0]; if (!G || p.sab < 0) return; send({ k:[p.sab,++sabN] }); tally(p,4); say(SAB[p.sab]+' skickad!'); SFX.sab(); p.sab = -1; hud(); }
function rested(p) {
  const b = p.ball, far = Math.round(Math.abs(b.x-b.lx)/20); if (!p.shoved) { p.aw = p.aw || [0,0,0,0,0,0]; p.aw[3] = Math.max(p.aw[3],far); } const tilt = b.on < 0 && Math.abs(b.nx) > .12; p.rot = tilt ? Math.atan2(b.nx,-b.ny) : 0; p.fx = tilt ? b.x-b.nx*Core.R : b.x; p.fy = tilt ? b.y-b.ny*(b.r||Core.R) : b.y+(b.r||Core.R); p.dir = W.cx >= b.x ? 1 : -1; p.pw = 0;
  if (p.shoved) { p.shoved = 0; return hud(); }
  if (p.st >= MAXS) { finish(p, MAXS); say(H(`Max ${MAXS} slag`,`Max ${MAXS} slag. Skyll på vinden`,`Dödförklarad efter ${MAXS} slag`)); } after(p);
}
function after() { // pass the phone on
  if (kind === 'local' && P.length > 1) { for (let i = 1; i <= P.length; i++) { const k = (cur+i)%P.length; if (!P[k].done) { if (k !== cur) { const n = P[k].name; setTimeout(() => G && screen === 'game' && say(`${n}, din tur!`,1200), 900); } cur = k; break; } } keyAim = null; }
  hud();
}
function fire(ang, pow) {
  const p = mine(), b = p.ball; if (!canPlay()) return;
  if (clock < wobble) ang += Math.sin(clock*7)*.13;
  if (p.pw) { p.inv[p.pw]--; if (kind === 'solo') store.set('inv',p.inv); } p.st++; p.shots++; p.dir = Math.cos(ang) < 0 ? -1 : 1; p.swing = 0; overview = 0; p.rec = []; p.sep = {}; p.f0 = [p.fx,p.fy,p.rot,p.dir];
  if (G.lv) { (p.path = p.path || []).push([Math.round(b.x),Math.round(b.y)]); if (ghost) { ghost.n++; ghost.at = clock; } }
  Core.shoot(b, ang, pow, p.pw); if (p.pw > 2) say(PWH[p.pw],1800); SFX.hit(pow); if (p.cl === 7) SFX.chord(); if (p.cl === 13) SFX.honk(); if (p.ch === 16 && hum) SFX.fart(.4); if (p.cl === 9) shards(b.x,b.y,8); if (p.soap) { b.soap = 1; p.soap = 0; } p.trail = []; puff(b.x,b.y+4,6+pow*12,TH[W.th].hatch); if (pow > .85) { ring(b.x,b.y,'#fff',50); shake = 4; } if (p.pw === 5) SFX.boom(); buzz(15); hud();
}
/* balls that knock each other (a lobby rule). The phone whose ball moves decides, and tells the other phone how hard its ball was hit */
const touchD = () => W.big ? 24 : 18; let kn = [], knN = Date.now();
function shove(q, vx, vy) { const b = q.ball; if (!b || q.done) return; if (b.rest) { Object.assign(b,{ lx:b.x, ly:b.y, lon:b.on, lox:b.ox, loy:b.oy, rest:false, on:-1, still:0, fly:0, pcd:0, vx:0, vy:0, pw:0, use:0 }); q.shoved = 1; tally(q,2); q.rec = []; q.f0 = [q.fx,q.fy,q.rot,q.dir]; q.trail = []; q.sep = {}; if (q === mine()) { aim = keyAim = charge = null; hold = 0; } } b.vx += vx; b.vy += vy-30; if (q === P[0]) buzz(40); hud(); }
function clank(x, y, v) { SFX.bounce(1); ring(x,y,'#fff',46); word(H('KLONK!','KLONK!','KROSS!'),x,y-40,'#ffd21f'); shake = Math.max(shake,Math.min(9,v/60)); }
function collide(q) {
  const a = q.ball; q.sep = q.sep || {};
  for (const o of P) { if (o === q || o.done || !o.st || !q.st || (o.remote && (o.hi !== G.hole || !o.rr || o.tx === undefined || clock < (o.ghost||0)))) continue;
    const X = o.remote ? o.tx : o.ball.x, Y = o.remote ? o.ty : o.ball.y, dx = X-a.x, dy = Y-a.y, d = Math.hypot(dx,dy); if (d > touchD()+6) { q.sep[o.key] = 1; continue; } if (d >= touchD() || !d || !q.sep[o.key]) continue;
    const nx = dx/d, ny = dy/d, still = o.remote || o.ball.rest, v = (a.vx-(still ? 0 : o.ball.vx))*nx+(a.vy-(still ? 0 : o.ball.vy))*ny; if (v < 25) continue; q.sep[o.key] = 0; if (still) tally(q,0); const k = v*.94; a.vx -= k*nx; a.vy -= k*ny; clank((a.x+X)/2,(a.y+Y)/2,v);
    if (o.remote) { o.ghost = clock+.6; kn = [...kn,[o.key,++knN,Math.round(k*nx),Math.round(k*ny),G.hole]].slice(-4); send({ kn }); } else shove(o,k*nx,k*ny); } }
const canPlay = () => { const p = mine(); return screen === 'game' && G && p && !p.done && p.ball.rest && clock >= start && !rep && !repAt; };
function checkEnd() {
  if (screen !== 'game' || !G) return;
  const here = P.filter(p => !p.remote || p.hi === G.hole || !p.done), fin = here.filter(p => p.done && (!p.remote || p.hi === G.hole));
  if (kind === 'net' && P.length > 1 && fin.length) { if (!firstDone) { firstDone = clock; if (!P[0].done) say(`${fin[0].name} är i mål! ${waitS()} sekunder kvar`,2200); }
    if (clock-firstDone > waitS() && !P[0].done) { finish(P[0],MAXS); say('Tiden är ute'); } }
  const all = fin.length === here.length || (firstDone && clock-firstDone > waitS()+3);
  if (rep || repAt) return;
  if (kind === 'net' && P[0].done && !all && P[0].tip !== G.hole && clock-firstDone > 2.2) { P[0].tip = G.hole; say('Tryck på en kompis för att kasta tomat',2600); }
  if (all) { if (!boardAt) boardAt = clock+1.8; else if (clock > boardAt) { if (G.lv) levelDone(); else if (G.own) ownDone(); else if (kind !== 'net' && course().holes.length === 1) showBoard(true); else showBoard(false); } } else boardAt = 0;
}
const rivals = {}; // computer players fill a cup up to four, the same on every phone
function field() { if (!isCup()) return P; const n = Math.max(0,4-P.length); if (!n) return P; const id = G.id+G.course; if (!rivals[id]) rivals[id] = [['Bogey-Berit',2,.02],['Slajs-Sven',10,.1],['Sand-Sture',4,.18]].map(([name,ch,s],k) => { let q = 11+k*97; for (const e of id) q = (Math.imul(q,31)+e.charCodeAt(0))>>>0; const lift = (G.course-CUP0)*.03; return { key:'bot'+k, bot:1, name, ch, tm:[], cl:k*3, hat:[0,8,1][k], sc:holesOf(G).map(h => { q = (Math.imul(q^(q>>>13),1664525)+1013904223)>>>0; const u = q/4294967296; return Math.max(1,h.par+(u < .1+s+lift ? -1 : u < .52+s+lift ? 0 : u < .85 ? 1 : 2)); }) }; }); return [...P,...rivals[id].slice(0,n)]; }
function points(p, i) { // cup: rank by strokes on hole i. Race: by time
  if (isCup()) { const s = q => q.sc[i] ?? MAXS; return PTS[field().filter(q => s(q) < s(p)).length] || 0; }
  if (G.mode === 'mynt') return (p.cn||[])[i]|0; const t = p.tm[i]; if (t == null) return 0; return PTS[P.filter(q => q.tm[i] != null && (q.tm[i] < t || (q.tm[i] === t && q.ch < p.ch))).length] || 0;
}
const byPts = () => G.mode === 'race' || G.mode === 'mynt' || isCup();
const total = p => { let s = 0; for (let i = 0; i <= G.hole; i++) s += byPts() ? points(p,i) : (p.sc[i] ?? MAXS); return s; };
const LAG = [['Röd','#ff5a4a'],['Blå','#4aa3ff']], teamsOn = () => !!(G && G.o && G.o.l && !isCup() && kind !== 'solo' && P.length > 1), teamOf = p => kind === 'net' ? p.tg|0 : P.indexOf(p)%2;
const teamTot = t => { const l = P.filter(p => teamOf(p) === t); return l.length ? l.reduce((a,p) => a+total(p),0)/l.length : null; }, teamWin = () => { const a = teamTot(0), b = teamTot(1); return a === null || b === null || a === b ? -1 : (a < b) === !byPts() ? 0 : 1; }, dec = v => String(Math.round(v*10)/10).replace('.',',');
const PRIZE = [['Krocktjuven',0,v => `knuffade ${v} bollar`],['Badkrukan',1,v => `${v} plums`],['Offret',2,v => `blev knuffad ${v} gånger`],['Kanonen',3,v => `längsta slaget, ${v} meter`],['Sabotören',4,v => `${v} sabotage`],['Studsbollen',5,v => `${v} studsar`]];
function prizes() { if (P.length < 2) return []; const out = [], had = {}; for (const i of [0,2,1,4,3,5]) { const [t,k,f] = PRIZE[i], l = [...P].sort((a,b) => ((b.aw||[])[k]|0)-((a.aw||[])[k]|0)), v = (l[0].aw||[])[k]|0; if (v < (k === 5 ? 10 : k === 3 ? 20 : 1) || v === ((l[1].aw||[])[k]|0) || had[l[0].key] > 1) continue; had[l[0].key] = (had[l[0].key]||0)+1; out.push(`<span><i style="background:${CH[l[0].ch].col}"></i><b>${t}</b> ${esc(l[0].name)}, ${f(v)}</span>`); } return out.slice(0,4); }
function ranked() { return [...field()].sort((a,b) => (byPts() ? total(b)-total(a) : total(a)-total(b)) || a.ch-b.ch); }
const placeOf = p => 1+field().filter(q => byPts() ? total(q) > total(p) : total(q) < total(p)).length, MEDAL = ['','Guld','Silver','Brons'];
let autoAt = 0;
function reward() { // once per finished round
  if (store.get('paid','') === G.id) return; store.set('paid',G.id); const p = P[0], n = course().holes.length, all = p.tm.length >= n && p.tm.slice(0,n).every(v => v != null); let got = 20;
  if (G.course === DAILY) { got = 0; if (all) { const day = Core.dayNow(), o = store.get('daily',{}), was = o.d === day ? o.b : 0; if (!was) { got += 60; bump('daily'); } if (p.sc[0] < hole().par && !(was && was < hole().par)) got += 40; if (!was || p.sc[0] < was) { store.set('daily',{ d:day, b:p.sc[0] }); G.rec = 1; } } }
  else if (isCup()) { const k = placeOf(p), o = store.get('cups',{}), i = G.course-CUP0; got = [0,150,80,50,20][k]; if (k < 4 && (!o[i] || k < o[i])) { o[i] = k; store.set('cups',o); } if (k === 1) bump('gold'); }
  else if (all) { got += 40; if (G.course < MIX && n === 9) bump('clr'+G.course); }
  if (kind === 'net' && P.length > 1 && (teamsOn() ? teamWin() === teamOf(p) : P.every(q => q === p || (byPts() ? total(q) <= total(p) : total(q) >= total(p))))) { got += 40; bump('wins'); const n = store.get('night',{}); store.set('night',{ c:net.code, w:(n.c === net.code ? n.w|0 : 0)+1 }); send({ w:wins() }); } pay(got); G.got = got; }
function showBoard(end) { if (end) { G.ph = 'end'; reward(); if (isCup()) SFX.fanfare(); const w = W; for (let i = 0; i < 9; i++) setTimeout(() => w && W === w && firework(camx+(Math.random()-.5)*vw/camz*.8,camy-Math.random()*vh/camz*.4), i*320); } autoAt = performance.now()+15000; show('board'); drawBoard(); }
function levelDone() { // solo level: hand out stars, open worlds
  if (P[0].ball.holed) { const a = P[0].path[P[0].path.length-1]; if (a) a.push(Math.round(W.cx),Math.round(W.cy+20)); if (a && a.length < 4) a.push(a[a.length-2],a[a.length-1]); saveGhost(P[0]); }
  const p = P[0], w = G.course, h = G.hole, was = maskOf(w,h), clear = cleared(w), got = p.ball.holed ? 1|(p.st <= hole().par ? 2 : 0)|(W.star.every((_,i) => starTaken['0:'+i]) ? 4 : 0) : 0;
  (lv[w] = lv[w] || Array(9).fill(0))[h] = was|got; { const o = store.get('lv',null); if (o && typeof o === 'object') for (let i = 0; i < MIX; i++) if (Array.isArray(o[i])) lv[i] = Array.from({ length:9 }, (_,k) => (o[i][k]|0)&7|((lv[i]||[])[k]|0)); } store.set('lv',lv);
  /* above: never save fewer stars than are already there */ G.stars = got; G.new = bits(got&~was); if (G.new) pay(G.new*5); if (!clear && cleared(w)) { bump('clr'+w); pay(60); }
  const now = scoreIn(w), pre = G.pre ?? now; G.pts = [worth(p.ball.holed ? p.st : 0,hole().par,got&4),now,now > pre,medalOf(now) > medalOf(pre) ? GOALS[medalOf(now)-1][1] : '']; G.ph = 'end'; if (G.pts[3]) { SFX.fanfare(); pay(50); } else if (got) SFX.star(); show('board'); drawBoard();
}
const nextLevel = () => { if (G.hole < COURSES[G.course].holes.length-1) return [G.course,G.hole+1]; const n = ORDER[ORDER.indexOf(G.course)+1]; return n !== undefined ? [n,0] : null; };
const STARS = m => [1,2,4].map(b => `<i class="${m&b ? 'on' : ''}">★</i>`).join('');
function drawBoard() {
  if (!G) return; const end = G.ph === 'end'; $('oS').hidden = !G.lv; $('bAgain').hidden = !G.lv && !(end && kind !== 'net' && G.course === DAILY); $('pod').hidden = !(end && !G.lv && isCup()); $('board').classList.toggle('two',!$('pod').hidden); $('bLeave').textContent = G.lv ? 'Till världarna' : 'Till menyn';
  if (G.own) { const p = P[0], t = tracks.find(q => q.c === G.cs[0][0]); $('bAgain').hidden = false; $('bAgain').textContent = 'Spela igen'; $('bNext').hidden = false; $('bNext').textContent = 'Till banbyggaren'; $('oA').hidden = $('oG').hidden = true; $('oT').textContent = p.ball.holed ? `${trackName(G.cs[0][1])} klar!` : 'Inte i mål'; $('oP').textContent = p.ball.holed ? 'Banan är godkänd. Nu finns den i lobbyn under Världar, Våra banor.' : 'Klara banan själv, sedan kan du dela den.'; $('oL').innerHTML = `<div><b>Slag</b><span class="num">${p.st}</span></div><div><b>Ditt rekord</b><span class="num">${t && t.b || '–'}</span></div>`; return; }
  if (G.lv) { const p = P[0], m = G.stars, nx = nextLevel();
    $('oT').textContent = m ? (m === 7 ? H('Perfekt!','Perfekt, din råtta!','Kusligt perfekt!') : 'Banan klar!') : H('Nästan!','Pinsamt nära!','Dödförklarad!');
    $('oS').innerHTML = STARS(m); $('oP').textContent = G.pts[3] ? `${G.pts[3]} i ${course().name}! ${G.pts[1]} poäng och 50 mynt.` : `${G.pts[0]} poäng på banan. ${course().name}: ${G.pts[1]} poäng${G.pts[2] ? ', nytt rekord!' : ` (${goalTxt(G.pts[1])})`}`;
    $('oL').innerHTML = [['Klara banan',1],[`Par ${hole().par} eller bättre (du slog ${p.st})`,2],['Ta alla stjärnor som svävar',4]].map(([t,b]) => `<div class="${m&b ? '' : 'miss'}"><b>${t}</b><span class="num">${m&b ? '★' : maskOf(G.course,G.hole)&b ? 'Tagen' : ''}</span></div>`).join('');
    $('bNext').hidden = !nx; $('bNext').textContent = nx && nx[0] !== G.course ? 'Till '+COURSES[nx[0]].name : 'Nästa bana'; $('bAgain').textContent = 'Försök igen'; $('bAgain').classList.toggle('go',!nx); return; }
  $('bNext').hidden = false; $('bAgain').classList.remove('go'); $('bAgain').textContent = 'Försök igen';
  const lastH = G.hole === course().holes.length-1, r = ranked(), pt = byPts(), best = r.filter(p => total(p) === total(r[0])), day = G.course === DAILY;
  $('oT').textContent = !end ? `Hål ${G.hole+1} klart` : day && P.length === 1 ? (P[0].tm[0] == null ? 'Nästan!' : `Dagens hål på ${P[0].sc[0]} slag`) : P.length === 1 && isCup() ? (placeOf(P[0]) < 4 ? `${MEDAL[placeOf(P[0])]} i ${course().name}!` : 'Fyra. Pallen väntar') : P.length === 1 ? 'Banan klar!' : teamsOn() ? (teamWin() < 0 ? 'Oavgjort!' : `Lag ${LAG[teamWin()][0]} vinner!`) : best.length > 1 ? 'Oavgjort!' : `${r[0].name} vinner!`;
  $('oP').textContent = end && day ? `${G.rec ? 'Nytt rekord för dagen! ' : ''}${G.got ? `Du fick ${G.got} mynt.` : `Ditt rekord i dag: ${store.get('daily',{}).b || 'inget än'}.`}` : end && G.got ? `Du fick ${G.got} mynt för rundan. Du har ${coins}.` : isCup() ? `${course().name}, etapp ${Math.floor(G.hole/3)+1} av 3` : `${course().name}, par ${course().holes.slice(0,G.hole+1).reduce((a,h) => a+h.par,0)} hittills`;
  { const z = end ? prizes() : []; $('oA').hidden = !z.length; $('oA').innerHTML = z.join(''); $('oG').hidden = !teamsOn(); if (teamsOn()) $('oG').innerHTML = LAG.map(([n,col],t) => `<span style="color:${col}">Lag ${n} <b>${teamTot(t) === null ? '0' : dec(teamTot(t))}</b></span>`).join('<small>snitt per spelare</small>'); }
  $('oL').innerHTML = r.map(p => { const s = p.sc[G.hole] ?? MAXS; return `<div><i style="background:${CH[p.ch].col}"></i><b${teamsOn() ? ` style="color:${LAG[teamOf(p)][1]}"` : ''}>${esc(p.name)}</b><small>${end ? '' : G.mode === 'race' ? (p.tm[G.hole] != null ? esc(p.tm[G.hole])+' s' : 'inte i hål') : esc(s)+' slag'+(pt ? `, +${points(p,G.hole)}` : '')}</small><span class="num">${esc(total(p))}${pt ? ' p' : ''}</span></div>`; }).join('');
  $('bNext').textContent = end ? 'Ny runda' : lastH ? 'Se resultatet' : 'Nästa hål';
}
function podium(t) { // the three best on their steps
  const v = $('pod'), x = v.getContext('2d'); x.clearRect(0,0,v.width,v.height); const r = ranked().slice(0,3); [[1,88,52,'#c3cfdd'],[0,210,76,'#ffc928'],[2,332,36,'#d08a4a']].forEach(([i,X,h,col]) => { const p = r[i]; if (!p) return; x.fillStyle = col; x.beginPath(); x.roundRect(X-56,200-h,112,h+10,8); x.fill(); x.fillStyle = 'rgba(0,0,0,.35)'; x.font = `34px ${FONT}`; x.textAlign = 'center'; x.fillText(placeOf(p),X,200-h/2+12); Draw.figure(x,X-6,200-h,safe('ch',p.ch),1,0,i === 0 && !calm ? 1 : 0,t+i,'#1a1f33',1.75,safe('ht',p.hat|0),0,safe('cl',p.cl|0)); });
}
function next() {
  if (!G) return;
  if (G.own) return toBuild();
  if (G.lv) { const n = nextLevel(); return n ? playLevel(...n) : toMap(); }
  if (G.ph === 'end') { const k = kind; quitGame(); kind = k; return openSetup(k); }
  const g = { ...G }; if (g.hole === course().holes.length-1) g.ph = 'end'; else g.hole++;
  if (kind === 'net') pushGame(g); else { G = g; g.ph === 'end' ? showBoard(true) : loadHole(); }
}
function quitGame() { G = null; W = null; P = []; net.sent = ''; if (kind === 'net') send({ j:null, hi:null, b:null, st:null, dn:null, sc:null, tm:null, sh:null, r:null, aw:null, tp:null, cn:null }); }
function toMenu() { quitGame(); if (kind === 'net') send({ in:null, g:null, e:null, n:null, c:null, t0:null, ht:null, cl:null, bl:null, tr:null, k:null, kn:null, lb:null, tg:null, w:null, bb:null }); if (WEB) leave(); kind = 'solo'; net.v = 0; show('menu'); }

function playLevel(w, h) { kind = 'solo'; P = [Object.assign(newPlayer('l0',me.name,me.ch),kitOf(),{ inv:bag() })]; G = { id:Math.random().toString(36).slice(2,10), course:w, mode:'slag', hole:h, ph:'play', lv:1 }; loadHole(); }
const bag = () => { const a = store.get('inv',null); return Array.isArray(a) && a.length === 7 ? a.map(v => nn(v,0,0,99)|0) : [0,3,3,3,3,3,3]; };
function again() { if (!G || kind === 'net') return; if (G.own) return playOwn(G.cs[0]); if (G.lv) return playLevel(G.course,G.hole); if (G.course === DAILY) { const k = kind; quitGame(); kind = k; pick.tab = 'd'; begin(); } }
function toMap() { const w = G ? G.course : null; quitGame(); kind = 'solo'; if (w !== null && w < MIX) mapW = w; show('map'); }

/* the ghost: your best round on a solo hole, played beside you shot by shot. Kept as rounded points, 20 a second */
let ghosts = store.get('ghost',true), ghost = null; const gKey = () => `g${G.course}-${G.hole}`;
function loadGhost() { ghost = null; if (!ghosts || !G || !G.lv) return; const o = store.get(gKey(),null); if (o && Array.isArray(o.f) && o.f.length && o.f.every(a => Array.isArray(a) && a.length > 3 && a.every(v => typeof v === 'number'))) ghost = { f:o.f, s:o.s, n:-1, at:0 }; }
function saveGhost(p) { const o = store.get(gKey(),null), f = p.path; if (!f || f.length !== p.shots || o && o.s < p.st || JSON.stringify(f).length > 14000) return; store.set(gKey(),{ s:p.st, f }); }
function drawGhost(t) { if (!ghost || ghost.n < 0) return; const a = ghost.f[Math.min(ghost.n,ghost.f.length-1)], n = a.length/2, u = ghost.n >= ghost.f.length ? n : (clock-ghost.at)/.05, last = ghost.n >= ghost.f.length-1; if (last && u >= n-1) return; const k = Math.max(0,Math.min(n-2,Math.floor(u))), v = Math.min(1,u-k), jump = Math.hypot(a[k*2+2]-a[k*2],a[k*2+3]-a[k*2+1]) > 130, x = jump ? a[k*2+2] : a[k*2]+(a[k*2+2]-a[k*2])*v, y = jump ? a[k*2+3] : a[k*2+1]+(a[k*2+3]-a[k*2+1])*v;
  c.globalAlpha = .5; c.fillStyle = '#fff'; c.strokeStyle = '#1a1f33'; c.lineWidth = 2; c.beginPath(); c.arc(x,y-1,9,Math.PI,0); c.lineTo(x+9,y+8); for (let i = 0; i < 3; i++) c.quadraticCurveTo(x+6-i*6,y+4+Math.sin(t*9+i)*2,x+3-i*6,y+8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1a1f33'; c.beginPath(); c.arc(x-3,y-1,1.7,0,7); c.arc(x+3,y-1,1.7,0,7); c.fill(); c.globalAlpha = .8; c.font = `13px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 3; c.strokeText('Rekord',x,y-15); c.fillStyle = '#fff'; c.fillText('Rekord',x,y-15); c.globalAlpha = 1; }

/* ---------- world map ---------- */
let mapW = store.get('mapw',0);
function thumb(v, w) { const x = v.getContext('2d'), q = Core.build(COURSES[w].holes[w === 7 ? 0 : 0]), W0 = 620, H0 = W0*v.height/v.width, z = v.width/W0, X = q.h.tee+230, Y = q.ty-H0*.12; x.setTransform(z,0,0,z,v.width/2-X*z,v.height/2-Y*z); q.once = 1; q.view = [X-W0/2,X+W0/2]; Draw.world(x,q,1.3,COURSES[w].theme,{ x:X,y:Y,w:W0,h:H0 }); Draw.figure(x,q.h.tee-17,q.ty,safe('ch',[0,1,2,12,13,14,11,6,15,7,17,10][w]),1,0,0,1,'#1a1f33',1.5); }
function map() {
  if (!COURSES[mapW]) mapW = 0; store.set('mapw',mapW); $('mpS').textContent = `${scoreAll()} poäng`;
  if (!$('worlds').children.length) { $('worlds').innerHTML = ORDER.map((w,k) => `<button type="button" id="w${w}"><canvas width="300" height="170"></canvas><b>${k+1}. ${COURSES[w].name}</b><small></small></button>`).join(''); ORDER.forEach(w => { try { thumb($('w'+w).querySelector('canvas'),w); } catch {} $('w'+w).onclick = () => { mapW = w; SFX.tick(); map(); }; }); }
  ORDER.forEach(w => { const b = $('w'+w), s = scoreIn(w), k = medalOf(s); b.setAttribute('aria-pressed',w === mapW); b.querySelector('small').innerHTML = `${k ? `<i class="m m${k}"></i>` : ''}${s} p &nbsp;★ ${starsIn(w)}`; });
  { const s = scoreIn(mapW), H = COURSES[mapW].holes, done = H.filter((_,i) => bestOf(mapW,i)), sum = H.reduce((a,_,i) => a+bestOf(mapW,i),0); $('mpT').innerHTML = `${COURSES[mapW].name} <small>${s} poäng. ${goalTxt(s)}${done.length === 9 ? `. ${sum} slag totalt, par ${H.reduce((a,h) => a+h.par,0)}` : ''}</small>`; }
  $('lvls').innerHTML = COURSES[mapW].holes.map((h,i) => { const m = maskOf(mapW,i), n = bestOf(mapW,i); return `<button type="button" aria-label="Bana ${i+1}, ${h.name}, ${n ? 'bäst '+n+' slag, ' : ''}${bits(m)} av 3 stjärnor"><b>${i+1}</b><small>${n ? n+' slag' : 'par '+h.par}</small><span class="st">${STARS(m)}</span></button>`; }).join('');
  [...$('lvls').children].forEach((b,i) => b.onclick = () => playLevel(mapW,i));
  { const b = $('w'+mapW), L = $('worlds'); L.scrollLeft = b.offsetLeft-L.offsetLeft-(L.clientWidth-b.clientWidth)/2; }
}
function opts() { const seg = (id,l,k,f) => btns(id,l,i => { f(i); opts(); },k); seg('oH',['Snäll','Fräck','Mörk'],hum,i => { hum = i; store.set('hum',i); shouts(); }); $('oHt').textContent = ['Bara snälla skämt. Bajs, prutt och död göms.','Bajs, prutt, dödskallar och Döden själv.','Allt det fräcka och dessutom svart humor i texter, föremål och utrop.'][hum];
  seg('oM',['Allt ljud','Utan musik','Tyst'],muted ? 2 : music ? 0 : 1,i => { muted = i === 2; music = i === 0; store.set('mute',muted); store.set('music',music); }); seg('oR',['På','Av'],replays ? 0 : 1,i => { replays = !i; store.set('rep',replays); }); seg('oGh',['På','Av'],ghosts ? 0 : 1,i => { ghosts = !i; store.set('ghost',ghosts); }); }

/* ---------- the track builder ---------- */
const PN = { h:'Kulle', d:'Dal', u:'Upp', n:'Ner', s:'Sandgrop', i:'Is', b:'Studsmatta', w:'Damm', v:'Mur', o:'Portal', H:'Kulslag', G:'Hissportar', P:'Pressar', M:'Kvarn', S:'Sågar', F:'Färja', I:'Öar', L:'Hiss', B:'Flipper', C:'Rullband', Y:'Fläktar', D:'Sågkulle', K:'Kanon', X:'Fallet' };
let tracks = store.get('banor',[]), bd = null; tracks = Array.isArray(tracks) ? tracks.filter(q => q && Core.okCode(q.c)).slice(0,20) : [];
const keep = () => { store.set('banor',tracks); if (kind === 'net') send({ bb:mineBuilt() }); }, THN = 'abcdefghijk'.split('').map((_,t) => COURSES.find(q => q.theme === t).name);
function mineBuilt() { return tracks.filter(q => q.ok).slice(0,6).map(q => [q.c,trackName(q.n)]); }
function pool() { // everyone's approved tracks, one from each player in turn
  const L = kind === 'net' ? people().map(p => (Array.isArray(p.d.bb) ? p.d.bb : []).filter(q => Array.isArray(q) && Core.okCode(q[0])).slice(0,6).map(q => [q[0],trackName(q[1]),p.name])) : [mineBuilt().map(q => [...q,''])], out = []; for (let i = 0; i < 6; i++) for (const l of L) if (l[i] && !out.some(q => q[0] === l[i][0])) out.push(l[i]); return out; }
function playOwn(q) { kind = 'solo'; P = [Object.assign(newPlayer('l0',me.name,me.ch),kitOf(),{ inv:[0,3,3,3,3,3,3] })]; G = { id:Math.random().toString(36).slice(2,10), course:BUILT, cs:[[q[0],q[1],'']], mode:'slag', hole:0, ph:'play', own:1 }; loadHole(); }
function ownDone() { const p = P[0], t = tracks.find(q => q.c === G.cs[0][0]); if (p.ball.holed && t) { if (!t.ok) { t.ok = 1; bump('built'); pay(30); } t.b = Math.min(t.b||99,p.st); keep(); SFX.fanfare(); } G.ph = 'end'; show('board'); drawBoard(); }
function toBuild() { quitGame(); kind = 'solo'; show('build'); }
function stretch(v, c, x0, x1, z) { // draw a hole, or a part of it, into a canvas
  const w = Core.build(Core.custom(c)), H = 660, X0 = Math.max(0,x0), X1 = Math.min(w.h.w,x1), x = v.getContext('2d'); v.width = Math.round((X1-X0)*z); v.height = Math.round(H*z); x.setTransform(z,0,0,z,-X0*z,30*z); w.once = 1; w.view = [X0,X1]; Draw.world(x,w,1.3,w.h.theme,{ x:(X0+X1)/2,y:300,w:X1-X0,h:H }); for (const s of w.star) Draw.star(x,s[0],s[1],1,TH[w.h.theme].line); if (X0 < 120) Draw.figure(x,103,w.ty,me.ch,1,0,0,1,'#1a1f33',1.4,safe('ht',gear.ht),0,safe('cl',gear.cl)); }
function builder() {
  const L = !bd; $('bdL').hidden = !L; $('bdE').hidden = L; $('bdNew').hidden = !L; $('bdPlay').hidden = $('bdRnd').hidden = $('bdTh').hidden = $('bdN').hidden = L; $('bdT').hidden = !L; $('bdB').textContent = L ? 'Tillbaka' : 'Spara';
  if (L) { $('bdL').innerHTML = tracks.map((q,i) => `<div><canvas></canvas><span><b>${esc(trackName(q.n))}</b><small>${q.ok ? `Godkänd, ditt rekord ${q.b} slag` : 'Klara den så kan den delas'}</small></span><button data-a="p" data-i="${i}">Spela</button><button data-a="e" data-i="${i}">Ändra</button><button data-a="s" data-i="${i}" ${q.ok ? '' : 'disabled'}>Skicka</button><button data-a="d" data-i="${i}">Ta bort</button></div>`).join('') || '<p>Bygg en egen bana av färdiga hinder. När du har klarat den kan du spela den med kompisarna.</p>'; [...$('bdL').querySelectorAll('canvas')].forEach((v,i) => { try { stretch(v,tracks[i].c,0,1500,.16); } catch {} });
    [...$('bdL').querySelectorAll('button')].forEach(b => b.onclick = () => { const i = +b.dataset.i, q = tracks[i]; if (b.dataset.a === 'p') playOwn([q.c,q.n]); if (b.dataset.a === 'e') { bd = { c:q.c, n:q.n, i }; builder(); } if (b.dataset.a === 's') shareTrack(q); if (b.dataset.a === 'd') { if (b.textContent === 'Ta bort') { b.textContent = 'Säker?'; setTimeout(() => { b.textContent = 'Ta bort'; },2500); } else { tracks.splice(i,1); keep(); builder(); } } }); return; }
  if (document.activeElement !== $('bdN')) $('bdN').value = bd.n; const n = bd.c.length-1, th = bd.c.charCodeAt(0)-97; $('bdTh').textContent = THN[th]; $('bdPlay').disabled = !n; $('bdRnd').disabled = false;
  { const c = n ? bd.c : bd.c[0]+'h', w = Core.custom(c); stretch($('bdC'),c,0,w.w,.2); $('bdC').style.opacity = n ? 1 : .3; } $('bdP').innerHTML = n ? [...bd.c.slice(1)].map((k,i) => `<button type="button" aria-label="Ta bort ${PN[k]}">${i+1}. ${PN[k]} ✕</button>`).join('')+`<small>par ${Core.custom(bd.c).par}</small>` : '<small>Tryck på bitarna nedanför. Banan byggs från vänster till höger, högst åtta bitar.</small>';
  [...$('bdP').querySelectorAll('button')].forEach((b,i) => b.onclick = () => { bd.c = bd.c.slice(0,i+1)+bd.c.slice(i+2); SFX.pop(); builder(); });
  if ($('bdK').dataset.t !== bd.c[0]) { $('bdK').dataset.t = bd.c[0]; $('bdK').innerHTML = [...Core.PIECES].map(k => `<button type="button"><canvas></canvas><span>${PN[k]}</span></button>`).join(''); [...$('bdK').children].forEach((b,i) => { const k = Core.PIECES[i], c = bd.c[0]+k, W0 = Core.custom(c).w; try { stretch(b.querySelector('canvas'),c,270,W0-320,150/Math.max(500,W0-590)); } catch {} b.onclick = () => { if (bd.c.length > 8) return say('Banan är full'); bd.c += k; SFX.tick(); builder(); const s = $('bdS'); s.scrollLeft = s.scrollWidth; }; }); }
}
async function shareTrack(q) { const url = `${location.origin}${location.pathname}?b=${q.c}.${encodeURIComponent(trackName(q.n))}`; try { if (navigator.share) return await navigator.share({ title:'Klottergolf', text:`Klarar du min bana ${trackName(q.n)}? Jag gjorde den på ${q.b} slag.`, url }); await navigator.clipboard.writeText(url); say('Länken är kopierad'); } catch (e) { if (e.name !== 'AbortError') say('Det gick inte att dela banan'); } }
function saveTrack() { if (!bd) return; const n = trackName(bd.n || 'Bana '+(tracks.length+1)); if (bd.c.length > 1) { const old = tracks[bd.i], q = old && old.c === bd.c ? { ...old, n } : { c:bd.c, n }; if (old) tracks[bd.i] = q; else { bd.i = tracks.length; tracks.push(q); } bd.n = n; keep(); } }
$('bBuild').onclick = () => show('build'); $('bdNew').onclick = () => { if (tracks.length >= 20) return say('Du har 20 banor. Ta bort en först'); bd = { c:'a', n:'', i:-1 }; builder(); }; $('bdB').onclick = () => { if (!bd) return show('menu'); saveTrack(); bd = null; builder(); };
$('bdN').oninput = e => { bd.n = e.target.value; }; $('bdN').onkeydown = e => e.stopPropagation(); $('bdTh').onclick = () => { bd.c = String.fromCharCode(97+(bd.c.charCodeAt(0)-96)%11)+bd.c.slice(1); SFX.tick(); builder(); };
$('bdRnd').onclick = () => { let c = bd.c[0], n = 3+Math.floor(Math.random()*4); while (n--) { let k; do k = Core.PIECES[Math.floor(Math.random()*24)]; while (c.includes(k,1)); c += k; } bd.c = c; SFX.star(); builder(); }; $('bdPlay').onclick = () => { saveTrack(); const q = tracks[bd.i]; playOwn([q.c,q.n]); };

/* ---------- screens ---------- */
function show(s) { screen = s; $('qr').hidden = true; for (const k of ['menu','setup','board','shop','map','opts','build']) $(k).hidden = k !== s; $('hud').hidden = s !== 'game'; $('pause').hidden = true; $('pw').hidden = true; if (s === 'menu') menuTxt(); if (s === 'map') map(); if (s === 'opts') opts(); if (s === 'build') builder(); $('hud').classList.remove('off'); if (s === 'game') hud(); }
const btns = (id, items, on, val) => { const e = $(id); e.innerHTML = items.map((t,i) => `<button type="button" aria-pressed="${i === val}">${esc(t)}</button>`).join(''); [...e.children].forEach((b,i) => b.onclick = () => { on(i); refresh(); }); };
function openSetup(k) {
  kind = k; if (k === 'net') { hello(); if (WEB && !net.code && invited) { const c = invited; invited = ''; enter(c); } }
  show('setup'); refresh(); if (k === 'net') onPeers();
}
let sig = '';
function fixLocal() { lch[0] = me.ch; for (let i = 1; i < 4; i++) if (lch[i] === undefined || lch.indexOf(lch[i]) < i) lch[i] = CH.findIndex((_,k) => vis('ch',k) && owned('ch',k) && !lch.includes(k)); }
function refresh() {
  if (screen === 'board') return drawBoard();
  if (screen === 'game') return hud();
  if (screen !== 'setup') return;
  fixLocal(); const l = people(), k = JSON.stringify([kind,num,lch,hum,rules,gear,store.get('cups',{}),store.get('daily',{}),scoreAll(),pick,net.state,net.code,net.room && net.room.warn,l.map(p => [p.name,p.ch,p.self,p.d.ht,p.d.cl,p.d.tg,p.d.w,p.d.bb]),tracks.length]); if (k === sig) return; sig = k;
  const O = pick.o, isNet = kind === 'net', ok = net.state === 'ok', door = isNet && WEB && !net.code; $('setup').classList.toggle('door',door); $('sJoin').hidden = !door; $('sCode').hidden = !(isNet && WEB && net.code); $('codeT').textContent = net.code;
  $('sT').textContent = isNet ? 'Spela med kompisar' : kind === 'local' ? 'Samma mobil' : pick.tab === 'd' ? 'Dagens hål' : 'Turnering';
  $('sInfo').textContent = isNet && WEB ? (door ? 'En av er startar ett nytt spel. De andra skriver in koden.' : net.state === 'none' ? (net.room && net.room.full ? 'Det här spelet är fullt. Starta ett nytt.' : 'Det gick inte att ansluta. Kolla att mobilen har internet och försök igen.') : !ok ? 'Ansluter…' : net.room.warn ? 'En kompis kunde inte nås. Anslut alla mobiler till samma wifi.' : l.length < 2 ? 'Väntar på kompisar. Säg koden eller skicka länken.' : 'Starta när alla syns här.') : isNet ? (ok ? 'Alla öppnar samma länk och trycker på Spela med kompisar. Starta när ni syns här.' : net.state === 'wait' ? 'Ansluter…' : 'Det gick inte att ansluta. Du måste vara inloggad på Claude och inbjuden till spelet. Samma mobil fungerar ändå.') : kind === 'local' ? 'Ni turas om att slå och skickar mobilen mellan er.' : pick.tab === 'd' ? 'Ett nytt hål varje dag, samma för alla.' : 'Nio hål i tre världar mot tre motståndare. De tre bästa får pokal.';
  $('sPl').hidden = !(isNet && ok) && kind !== 'local'; if (kind === 'local') { $('sPl').innerHTML = lch.slice(0,num).map((k,i) => `<button type="button"><i style="background:${CH[k].col}"></i>${i ? CH[k].name : esc(me.name || CH[k].name)}${i ? ' (byt)' : ''}</button>`).join(''); [...$('sPl').children].forEach((b,i) => b.onclick = () => { if (!i) return; for (let n = 1; n < CH.length; n++) { const k = (lch[i]+n)%CH.length; if (vis('ch',k) && owned('ch',k) && !lch.slice(0,num).includes(k)) { lch[i] = k; break; } } refresh(); }); } else $('sPl').innerHTML = l.map(p => `<div><canvas width="88" height="104"></canvas><span${O.l && pick.tab !== 'c' ? ` style="color:${LAG[p.d.tg === 1 ? 1 : 0][1]}"` : ''}>${esc(p.name)}${p.self ? ' (du)' : ''}${nn(p.d.w) > 0 ? `<small>${nn(p.d.w,0,0,999)|0} ${nn(p.d.w) === 1 ? 'vinst' : 'vinster'}</small>` : ''}</span></div>`).join(''), [...$('sPl').querySelectorAll('canvas')].forEach((v,i) => { const p = l[i], x = v.getContext('2d'); Draw.figure(x,38,100,safe('ch',p.ch),1,0,0,1,'#1a1f33',1.45,safe('ht',nn(p.d.ht,0,0,SETS.ht.items.length-1)|0),0,safe('cl',nn(p.d.cl,0,0,SETS.cl.items.length-1)|0)); });
  $('setup').classList.toggle('one',kind === 'solo' || door); $('sShare').hidden = !isNet || WEB; $('sNum').hidden = kind !== 'local';
  btns('nums', ['2','3','4'], i => num = i+2, num-2);
  const tabs = [['w','Världar'],['c','Turnering'],['d','Dagens hål']]; $('sTab').hidden = kind === 'solo'; btns('sTabs', [...tabs.map(q => q[1]),'Regler'], i => { rules = i === 3; if (!rules && pick.tab !== tabs[i][0]) { pick.tab = tabs[i][0]; if (pick.tab === 'd') pick.course = DAILY; else pick.course = pick.tab === 'c' ? CUP0 : 0; chose(); } sig = ''; }, rules && kind !== 'solo' ? 3 : tabs.findIndex(q => q[0] === pick.tab));
  const showR = rules && kind !== 'solo' && !door; $('sRules').hidden = !showR; $('cD').hidden = showR; $('sMode').hidden = !isNet || pick.tab === 'c'; $('sLen').hidden = pick.tab !== 'w'; const rule = (id,k,l,v) => btns(id,l,i => { pick.o[k] = v[i]; chose(); },v.indexOf(O[k]));
  rule('rB','b',['Av','På'],[0,1]); rule('rS','s',['Inga','Några','Massor'],[0,1,2]); rule('rN','n',['3','6','9'],[3,6,9]); rule('rH','h',['Av','Överraska'],[0,1]); rule('rL','l',['Var för sig','Två lag'],[0,1]); rule('rT','t',['Kort','Lagom','Lång'],[0,1,2]); $('sWait').hidden = !isNet; $('rBt').textContent = [O.b ? 'Bollarna kan knuffa bort varandra.' : '', O.h ? 'Varje bana får en egen galen händelse.' : '', O.l ? 'Laget med bäst snitt vinner.' : ''].filter(Boolean).join(' ');
  $('sSum').hidden = kind === 'solo' || door; $('sSum').textContent = [nameOf(pick.course), isNet && pick.tab !== 'c' ? MODES.find(m => m[0] === pick.mode)[1].toLowerCase() : '', pick.tab === 'w' ? (n => n+(n === 1 ? ' bana' : ' banor'))(pick.course === BUILT ? Math.min(O.n,pool().length) : O.n) : '', O.b ? 'bollkrockar' : '', O.h ? 'händelser' : '', O.l && pick.tab !== 'c' ? 'två lag' : '', ['inga specialslag','','massor av specialslag'][O.s]].filter(Boolean).join(', '); $('bLook').hidden = !(isNet && ok) && kind !== 'local'; { const lag = O.l && pick.tab !== 'c' && isNet && ok, s = l.find(p => p.self); $('bTeam').hidden = !lag; if (lag && s) { if (s.d.tg !== 0 && s.d.tg !== 1) send({ tg:l.indexOf(s)%2 }); $('bTeam').onclick = () => { send({ tg:s.d.tg === 1 ? 0 : 1 }); SFX.tick(); }; } }
  { const cups = store.get('cups',{}), ids = pick.tab === 'w' ? [...ORDER,MIX,...(pool().length || pick.course === BUILT ? [BUILT] : [])] : pick.tab === 'c' ? CUPS.map((_,i) => CUP0+i) : [DAILY]; if (!ids.includes(pick.course) ) pick.course = ids[0]; btns('courses', ids.map(i => (i === BUILT ? `Våra banor: ${pool().length}` : nameOf(i))+(cups[i-CUP0] ? ': '+MEDAL[cups[i-CUP0]].toLowerCase() : '')), i => { pick.course = ids[i]; chose(); }, ids.indexOf(pick.course)); $('crs').hidden = pick.tab === 'd';
    const o = store.get('daily',{}), t = Core.dayNow(), h = Core.daily(t); $('cTxt').textContent = pick.tab === 'd' ? `I dag: ${h.name}, par ${h.par}. ${o.d === t ? `Ditt rekord: ${o.b} slag.` : 'Klara det och få 60 mynt. Under par ger 40 till.'}` : pick.tab === 'c' ? CUPS[pick.course-CUP0].ws.map(w => COURSES[w].name).join(', ')+'.' : pick.course === BUILT ? (pool().map(q => trackName(q[1])+(q[2] ? ' av '+q[2] : '')).slice(0,9).join(', ') || 'Ingen har byggt en bana än.') : ''; }
  btns('modes', MODES.map(m => m[1]), i => { pick.mode = MODES[i][0]; chose(); }, MODES.findIndex(m => m[0] === pick.mode));
  $('modeTxt').textContent = MODES.find(m => m[0] === pick.mode)[2];
  $('bStart').disabled = isNet && !ok || pick.course === BUILT && !pool().length;
}
function begin() { fixLocal();
  if (pick.tab === 'd') pick.course = DAILY; const rid = Math.random().toString(36).slice(2,10);
  const g = { id:pick.course === DAILY ? `d${Core.dayNow()}-${rid}` : rid, course:pick.course, mode:pick.course >= CUP0 ? 'cup' : kind === 'net' ? pick.mode : 'slag', hole:0, ph:'play', o:kind === 'solo' ? undefined : { ...pick.o } };
  if (g.course === BUILT) { g.cs = pool().slice(0,9); if (!g.cs.length) return; }
  if (kind === 'net') return pushGame(g);
  P = Array.from({ length:kind === 'local' ? num : 1 }, (_,i) => { const ch = i ? lch[i] : me.ch; return newPlayer('l'+i, i ? '' : me.name, ch); }); Object.assign(P[0],kitOf()); if (kind === 'solo') P[0].inv = bag(); G = g; loadHole();
}
let hsig = '';
function hud() {
  if (!G || !P.length) return; const p = mine(), left = firstDone && !p.done && kind === 'net' ? Math.max(0,Math.ceil(waitS()-(clock-firstDone))) : 0;
  const k = JSON.stringify([G.hole,cur,left,p.pw,p.inv,p.ball.rest,muted,music,p.sab,coins,!!overview,P.map(q => [q.name,q.ch,q.st,q.done,(q.cn||[])[G.hole]])]); if (k === hsig) return; hsig = k;
  $('hN').textContent = G.hole+1; $('hP').textContent = `Par ${hole().par}`; $('hS').textContent = `Slag ${p.st}`; $('hT').textContent = left ? `${left} s kvar` : W.hap >= 0 ? HAPPEN[W.hap][0] : ''; $('hC').textContent = coins;
  $('list').hidden = P.length < 2; $('list').innerHTML = P.map((q,i) => `<span><i style="background:${CH[q.ch].col}"></i>${esc(q.name)} ${G.mode === 'mynt' ? ((q.cn||[])[G.hole]|0)+' p'+(q.done ? ', klar' : '') : q.done ? 'klar, '+esc(q.st) : esc(q.st)}${kind === 'local' && i === cur ? ' slår' : ''}</span>`).join('');
  $('pw').innerHTML = [1,2,3,4,5,6].map(i => `<button type="button" aria-pressed="${p.pw === i}" ${!p.inv[i] || !p.ball.rest || p.done ? 'disabled' : ''}>${PWN[i]}<small>${p.inv[i]} st</small></button>`).join('');
  [...$('pw').children].forEach((b,i) => b.onclick = () => { p.pw = p.pw === i+1 ? 0 : i+1; if (p.pw) say(PWH[p.pw]); $('pw').hidden = true; hud(); });
  $('bSab').hidden = !(G.mode === 'kaos' && p.sab >= 0 && !p.done); $('bSab').textContent = p.sab >= 0 ? 'Sabba: '+SAB[p.sab] : '';
  $('em').hidden = kind !== 'net'; $('bRe').hidden = kind === 'net' || !(G.lv || G.own || G.course === DAILY); if (performance.now()-sure > 2500) $('bQuit').textContent = G.own ? 'Till banbyggaren' : G.lv ? 'Till världarna' : 'Till menyn'; $('bView').setAttribute('aria-pressed',!!overview); $('bPw').hidden = !!(G.o && !G.o.s); $('bPw').classList.toggle('sel',!!p.pw); $('bPw').disabled = !p.ball.rest || p.done; $('pN').textContent = p.inv.slice(1).reduce((a,v) => a+v,0); if (!p.ball.rest || p.done) $('pw').hidden = true;
}
function shout(p, i) { p.bub = { t:SHOUTS[hum][i], at:performance.now() }; snd(500+i*90,.1,'square',.06,700); }

/* ---------- collection screen ---------- */
let tab = 'ch', sel = 0; const today = () => { const n = new Date(); return n.getFullYear()+'-'+(n.getMonth()+1)+'-'+n.getDate(); };
function menuTxt() { $('bShop').textContent = `Samling ${count()} av ${allN()}`; $('mCoin').textContent = coins+' mynt'; $('bSolo').textContent = 'Spela själv'; $('bDay').classList.toggle('new',store.get('daily',{}).d !== Core.dayNow()); }
function art(x, k, i, t, big) { // one item drawn in a 96x96 box
  x.save(); if (k === 'ch') Draw.figure(x,44,92,i,1,0,0,t,'#1d2a6b',1.36); if (k === 'cl') { x.translate(24,72); x.scale(2.7,2.7); Gear.club(x,i,0,0,-.8,'#1d2a6b',t); }
  if (k === 'ht') { if (i) { x.translate(46,96); x.scale(1.9,1.9); Draw.figure(x,0,20,me.ch,1,0,0,t,'#1d2a6b',1,i); } else { x.strokeStyle = '#1d2a6b'; x.lineWidth = 5; x.beginPath(); x.arc(48,48,22,0,7); x.moveTo(33,63); x.lineTo(63,33); x.stroke(); } }
  x.restore(); x.save(); x.translate(48,48); if (k === 'bl') { x.scale(2.6,2.6); Gear.ball(x,i,10,CH[gear.ch].col,t*.8,t); }
  if (k === 'tr') { const cs = ['#ff3d2e','#ffb400','#ffe14d','#12a86b','#35a7ff','#7a3ff2']; for (let q = 0; q < 14; q++) { const X = -38+q*5, Y = 18-Math.sin(q/13*2.6)*34, r = 1+q*.55; x.globalAlpha = .3+q/18; x.fillStyle = x.strokeStyle = i === 2 ? cs[q%6] : i === 4 ? '#e0a100' : i === 5 ? ['#ff3d2e','#ff7a1a','#ffc400'][q%3] : i === 0 ? CH[gear.ch].col : ['','#35a7ff','','#1d2a6b','','','#7a3ff2','#12a86b'][i]; x.lineWidth = 2; x.beginPath();
    if (i === 1) { x.arc(X,Y+(q%3)*5-5,r,0,7); x.stroke(); } else if (i === 7) x.fillRect(X-r,Y-r,r*2,r*2); else if (i === 3) { if (q%3 === 1) note(x,X,Y); } else if (i === 6) { x.lineWidth = 4; x.moveTo(X-5,Y+(q%2 ? 7 : -7)); x.lineTo(X,Y+(q%2 ? -7 : 7)); x.stroke(); } else { x.arc(X,Y,i === 4 ? (q%3 ? 2 : 5) : r,0,7); x.fill(); } } }
  x.restore();
}
function note(x, X, Y) { x.beginPath(); x.ellipse(X,Y,5,3.6,-.4,0,7); x.fill(); x.lineWidth = 2.4; x.beginPath(); x.moveTo(X+4,Y); x.lineTo(X+4,Y-15); x.quadraticCurveTo(X+11,Y-12,X+10,Y-6); x.stroke(); }
function shop() {
  if (from === 'setup' && kind === 'net') hello(); // friends in the lobby see the change at once
  $('shC').textContent = `${coins} mynt`; $('bGift').hidden = store.get('gift','') === today();
  btns('tabs', Object.values(SETS).map(s => s.name), i => { tab = Object.keys(SETS)[i]; sel = gear[tab]; shop(); }, Object.keys(SETS).indexOf(tab));
  const L = SETS[tab].items; if (!vis(tab,sel)) sel = safe(tab,sel); $('grid').innerHTML = L.map((q,i) => !vis(tab,i) ? '' : `<button type="button" id="it${i}" aria-pressed="${safe(tab,gear[tab]) === i}" class="${owned(tab,i) ? '' : 'lock'}${sel === i ? ' sel' : ''}"><canvas width="96" height="96"></canvas><span>${q.name}</span><small>${owned(tab,i) ? (safe(tab,gear[tab]) === i ? 'Vald' : 'Din') : q.price ? q.price+' mynt' : 'Utmaning'}</small></button>`).join('');
  L.forEach((q,i) => { const b = $('it'+i); if (!b) return; art(b.querySelector('canvas').getContext('2d'),tab,i,1.2); b.onclick = () => { sel = i; if (owned(tab,i)) { gear[tab] = i; store.set('gear',gear); SFX.coin(); } const y = $('grid').scrollTop; shop(); $('grid').scrollTop = y; $('it'+i).focus({ preventScroll:true }); }; });
  $('shE').hidden = from !== 'setup'; const q = L[sel], has = owned(tab,sel); $('dN').textContent = q.name; const st = q.need && Gear.STAT[q.need[0]].replace('{n}',q.need[1]);
  $('dT').textContent = (q.txt ? q.txt+'. ' : '')+(has ? '' : q.need ? `Utmaning: ${st}${q.need[1] > 1 ? ` (${stats[q.need[0]]||0} av ${q.need[1]})` : ''}.` : ''); $('bBuy').hidden = has || !q.price;
  $('bBuy').textContent = coins >= (q.price||0) ? `Köp för ${q.price}` : `${(q.price||0)-coins} mynt till`; $('bBuy').disabled = coins < (q.price||0);
}
$('bShop').onclick = () => { sel = gear[tab]; show('shop'); shop(); }; let from = 'menu'; $('bLook').onclick = () => { from = 'setup'; tab = 'ch'; sel = gear[tab]; show('shop'); shop(); }; $('bShut').onclick = () => { const f = from; from = 'menu'; if (f !== 'setup') return show('menu'); sig = ''; show('setup'); refresh(); };
$('bBuy').onclick = () => { const q = SETS[tab].items[sel]; if (owned(tab,sel) || !q.price || coins < q.price) return; pay(-q.price); own.push(tab+sel); store.set('own',own); gear[tab] = sel; store.set('gear',gear); SFX.star(); shop(); };
$('bGift').onclick = () => { if (store.get('gift','') === today()) return; store.set('gift',today()); pay(50); store.set('inv',bag().map((v,i) => i ? v+1 : 0)); SFX.star(); shop(); };
function preview(t) { const v = $('pv'), x = v.getContext('2d'), k = (t*.5)%1, sw = k < .4 ? -k*4.6 : k < .48 ? -1.84+(k-.4)*46 : Math.max(0,1.85-(k-.48)*5); x.clearRect(0,0,v.width,v.height); { const s = x.createLinearGradient(0,0,0,200); s.addColorStop(0,'#1f78d8'); s.addColorStop(1,'#cdf0ff'); x.fillStyle = s; x.fillRect(0,0,v.width,200); x.fillStyle = '#6b4522'; x.fillRect(0,196,v.width,44); x.fillStyle = '#35c21f'; x.fillRect(0,194,v.width,20); x.fillStyle = '#83ee4a'; x.fillRect(0,194,v.width,6); }
  const g = { ch:safe('ch',gear.ch), cl:safe('cl',gear.cl), bl:safe('bl',gear.bl), tr:gear.tr, ht:safe('ht',gear.ht), [tab]:sel }; Draw.figure(x,96,196,g.ch,1,sw,0,t,'#1d2a6b',3,g.ht,0,g.cl); x.save(); const q = Math.max(0,k-.46)*2; x.translate(146+q*170,186-q*330+q*q*170); x.scale(2,2); Gear.ball(x,g.bl,8,CH[g.ch].col,q*9,t); x.restore(); }

$('nick').value = me.name; $('nick').oninput = e => { me.name = e.target.value.trim(); store.set('name',me.name); };
let invited = WEB ? Net.clean(new URLSearchParams(location.search).get('k')) : '';
if (WEB) { $('bNew').onclick = () => { enter(Net.make()); chose(); }; const go = () => { const c = Net.clean($('code').value); if (c.length < 4) return say('Skriv koden du har fått, till exempel KORV42'); $('code').blur(); enter(c); }; $('bJoin').onclick = go; $('code').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); };
  $('bSend').onclick = async () => { const url = location.origin+location.pathname+'?k='+net.code; try { if (navigator.share) return await navigator.share({ title:'Klottergolf', text:'Spela golf med mig! Koden är '+net.code, url }); await navigator.clipboard.writeText(url); say('Länken är kopierad'); } catch (e) { if (e.name !== 'AbortError') say('Säg koden i stället: '+net.code); } };
  $('bQr').onclick = () => { const m = QR(location.origin+location.pathname+'?k='+net.code), v = $('qrC'), x = v.getContext('2d'), s = 8; if (!m) return; v.width = v.height = (m.length+6)*s; x.fillStyle = '#fff'; x.fillRect(0,0,v.width,v.height); x.fillStyle = '#10183a'; m.forEach((r,Y) => r.forEach((b,X) => b && x.fillRect((X+3)*s,(Y+3)*s,s,s))); $('qrT').textContent = net.code; $('qr').hidden = false; }; $('qr').onclick = () => { $('qr').hidden = true; };
  if (invited) { if (me.name) setTimeout(() => $('bNet').click()); else { $('bNet').textContent = 'Gå med i '+invited; setTimeout(() => say('Skriv ditt namn och tryck på Gå med',4000),400); } } }
{ const q = new URLSearchParams(location.search).get('b'); if (q) { const i = q.indexOf('.'), c = i < 0 ? q : q.slice(0,i); if (Core.okCode(c)) { const n = trackName(i < 0 ? '' : q.slice(i+1)); if (!tracks.some(t => t.c === c) && tracks.length < 20) { tracks.push({ c, n }); keep(); } try { history.replaceState(null,'',location.pathname); } catch {} setTimeout(() => { show('build'); say(`Du fick banan ${n}!`,2600); }); } } }
$('bNet').onclick = () => { $('bNet').textContent = 'Spela med kompisar'; pick.tab = 'w'; openSetup('net'); }; $('bLoc').onclick = () => { pick.tab = 'w'; openSetup('local'); };
$('bBack').onclick = toMenu; $('bStart').onclick = begin; addEventListener('pointerdown',() => { if (!lock) stayAwake(); }); $('bNext').onclick = next; $('bLeave').onclick = () => G && G.own ? toBuild() || show('menu') : G && G.lv ? toMap() : toMenu(); $('bAgain').onclick = again; $('bRe').onclick = again;
let sure = 0; $('bQuit').onclick = () => { if (performance.now()-sure < 2500) { sure = 0; return G && G.own ? toBuild() : G && G.lv ? toMap() : toMenu(); } sure = performance.now(); $('bQuit').textContent = 'Tryck igen för att lämna'; };
$('bSolo').onclick = () => { kind = 'solo'; show('map'); }; $('bCup').onclick = () => { pick.tab = 'c'; openSetup('solo'); }; $('bDay').onclick = () => { pick.tab = 'd'; openSetup('solo'); }; $('bOpt').onclick = () => show('opts'); $('oB').onclick = $('mpB').onclick = () => show('menu');
$('bView').onclick = () => { overview = overview ? 0 : 1; hud(); };
const shouts = () => { [...$('emL').children].forEach((b,i) => b.textContent = SHOUTS[hum][i]); }; $('emL').innerHTML = '<button type="button"></button>'.repeat(4); shouts();
$('bSab').onclick = sabotage; $('bPw').onclick = () => $('pw').hidden = !$('pw').hidden;
$('bPause').onclick = () => $('pause').hidden = false; $('bCont').onclick = () => $('pause').hidden = true;
const screenLock = () => { const o = window.screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); };
/* full screen: Android can do it itself (asked for at the first tap), iPhone only from the home screen, and browsers inside other apps not at all */
const UA = navigator.userAgent, IOS = /iPhone|iPod/.test(UA) || (/Macintosh|iPad/.test(UA) && navigator.maxTouchPoints > 1), INAPP = /FBAN|FBAV|FB_IAB|Instagram|Snapchat|Messenger|TikTok|musical_ly|BytedanceWebview|Line\/|; wv\)/i.test(UA), canFull = !!document.fullscreenEnabled, home = navigator.standalone === true || matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement || matchMedia('(display-mode: standalone)').matches;
const goFull = () => document.documentElement.requestFullscreen({ navigationUI:'hide' }).then(() => { try { screenLock(); } catch {} });
let auto = canFull && !home && WEB && matchMedia('(pointer:coarse)').matches;
function fullUi() { const on = !!document.fullscreenElement; $('bFull').hidden = home || !(canFull || WEB); $('bFull').textContent = on ? 'Avsluta helskärm' : 'Helskärm'; $('bFs').hidden = home || on || !canFull; }
function guideFull() { $('gT').innerHTML = (INAPP ? ['Du är inne i en annan app. Tryck på de tre prickarna eller kompassen.','Välj <b>Öppna i webbläsaren</b>.','Tryck på <b>Helskärm</b> igen där.'] : IOS ? ['Tryck på <b>Dela</b>, rutan med en pil uppåt. I nya Safari finns den under de tre prickarna.','Välj <b>Lägg till på hemskärmen</b>.','Starta Klottergolf från hemskärmen. Då försvinner webbläsaren.'] : ['Öppna webbläsarens meny.','Välj <b>Installera app</b> eller <b>Lägg till på startskärmen</b>.','Starta Klottergolf därifrån.']).map(t => `<li>${t}</li>`).join('')+(net.code || invited ? `<li>Skriv koden <b>${esc(net.code || invited)}</b> när du är inne.</li>` : ''); $('guide').hidden = false; }
$('bFull').onclick = () => { auto = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else if (canFull) goFull().catch(guideFull); else guideFull(); }; $('bFs').onclick = () => { auto = false; goFull().catch(guideFull); }; $('gB').onclick = () => { $('guide').hidden = true; };
addEventListener('click',e => { if (!auto || document.fullscreenElement || (e.target.closest && e.target.closest('#bFull,#bFs,input'))) return; auto = false; goFull().catch(() => {}); }); document.addEventListener('fullscreenchange',() => { fullUi(); size(); }); fullUi();
if (WEB && !home && !canFull && (IOS || INAPP) && !store.get('guide',0)) { store.set('guide',1); setTimeout(guideFull,300); }
$('bEm').onclick = () => $('emL').hidden = !$('emL').hidden;
[...$('emL').children].forEach((b,i) => b.onclick = () => { $('emL').hidden = true; if (G) { shout(P[0],i); send({ e:[i,Date.now()] }); } });
addEventListener('pointerdown', wake, true); addEventListener('pointerup', wake, true);

/* ---------- aiming: pull back anywhere, let go to shoot ---------- */
const pull = () => { const dx = aim.x0-aim.x, dy = aim.y0-aim.y, L = Math.hypot(dx,dy), max = Math.min(190, vw*.42, vh*.42); return L < 16 ? null : { ang:Math.atan2(dy,dx), pow:Math.min(1,(L-10)/(max-10)) }; };
cv.addEventListener('pointerdown', e => { if (rep) { rep = null; return; } if (screen !== 'game' || aim) return; const p = mine();
  if (p && p.done && kind === 'net' && P.length > 1) { const [X,Y] = spot(e); let x = (X-vw/2)/camz+camx, y = (Y-vh/2)/camz+camy; const near = P.filter(q => q.remote && !q.done && q.fx !== undefined).map(q => [Math.hypot(q.fx-x,q.fy-30-y)*camz,q]).sort((a,b) => a[0]-b[0])[0]; if (near && near[0] < 70) { x = near[1].fx+(Math.random()-.5)*16; y = near[1].fy-30+(Math.random()-.5)*16; } return toss(x,y); }
  if (p && !p.ball.rest) { if (Core.action(p.ball)) { SFX.flap(); puff(p.ball.x,p.ball.y,6); } return; }
  if (canPlay()) { overview = 0; keyAim = null; charge = null; const [X,Y] = spot(e); aim = { id:e.pointerId, x0:X, y0:Y, x:X, y:Y }; try { cv.setPointerCapture(e.pointerId); } catch {} hud(); } });
cv.addEventListener('pointermove', e => { if (aim && e.pointerId === aim.id) { [aim.x,aim.y] = spot(e); } });
cv.addEventListener('pointerup', e => { if (!aim || e.pointerId !== aim.id) return; [aim.x,aim.y] = spot(e); const a = pull(); aim = null; if (a) fire(a.ang,a.pow); });
cv.addEventListener('pointercancel', () => aim = null); cv.addEventListener('contextmenu', e => e.preventDefault());
/* arrows turn the aim, the big button runs the power meter: tap to start and tap to hit, or hold and let go */
let hold = 0, holdT = 0, charge = null;
const meter = () => { const u = (performance.now()-charge)/950%2; return .04+.96*(u < 1 ? u : 2-u); };
const defAim = p => { const b = p.ball; let a = p.dir > 0 ? -.8 : Math.PI+.8; if (p.rot) a = Math.atan2(b.ny,b.nx)+(p.dir > 0 ? .3 : -.3)*(b.ny < 0 ? 1 : -1); return { ang:a, pow:.6 }; };
function swing() { if (!canPlay()) return; overview = 0; if (!keyAim) keyAim = defAim(mine()); if (charge === null) { charge = performance.now(); SFX.tick(); return; } const a = keyAim, w = meter(); charge = null; keyAim = null; fire(a.ang,w); }
const turn = (id, d) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); if (!canPlay()) return; overview = 0; hold = d; holdT = 0; if (keyAim) keyAim.ang += d*.02; try { b.setPointerCapture(e.pointerId); } catch {} }); for (const k of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(k, () => hold = 0); b.addEventListener('click', e => { if (!e.detail && keyAim && canPlay()) keyAim.ang += d*.06; }); };
turn('bL',-1); turn('bR',1);
let goAt = 0; $('bGo').addEventListener('pointerdown', e => { e.preventDefault(); const first = charge === null; swing(); goAt = first && charge !== null ? performance.now() : 0; });
$('bGo').addEventListener('pointerup', () => { if (goAt && performance.now()-goAt > 320 && charge !== null) swing(); goAt = 0; }); $('bGo').addEventListener('click', e => { if (!e.detail) swing(); });
const keys = {}; addEventListener('keyup', e => { keys[e.key] = 0; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') hold = 0; });
addEventListener('keydown', e => { if (screen !== 'game' || e.target.closest('button,input')) return; const p = mine(), d = { ArrowLeft:-1, ArrowRight:1 }[e.key];
  if (!p.ball.rest) { if (e.key === ' ') { e.preventDefault(); if (!e.repeat && Core.action(p.ball)) SFX.flap(); } return; }
  if (d) { e.preventDefault(); hold = d; } if (e.key === ' ' && !e.repeat) { e.preventDefault(); swing(); } });
function controls(dt) { // called every frame
  const p = mine(), can = canPlay(); if (!can) { charge = null; hold = 0; } if (can && !aim && !keyAim) keyAim = defAim(p);
  if (hold && keyAim) { holdT += dt; keyAim.ang += hold*dt*Math.min(1.9,.35+holdT*1.5); p.dir = Math.cos(keyAim.ang) < 0 ? -1 : 1; }
  if (keyAim) keyAim.pow = charge === null ? .6 : meter(); const w = charge === null ? 0 : keyAim ? keyAim.pow : 0;
  $('ctl').hidden = !!(p && p.done); $('bGo').disabled = !can; $('bL').disabled = $('bR').disabled = !can; $('bGo').style.setProperty('--p',w.toFixed(3)); $('bGo').classList.toggle('on',charge !== null);
}

/* ---------- drawing ---------- */
function puff(x,y,n,col) { for (let i = 0; i < n; i++) { const a = Math.random()*6.3, v = 40+Math.random()*(n > 12 ? 260 : 80); add({ x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(n > 12 ? 170 : 20),l:.5+Math.random()*.6,c:col === 'mix' ? CH[i%4].col : col || ink() }); } }
const add = q => { if (parts.length < 500) parts.push(q); };
const COL = ['#ff3d2e','#ffd21f','#12a86b','#35a7ff','#ff6fb5','#7a3ff2'];
function confetti(x,y,n) { for (let i = 0; i < n; i++) add({ k:'c',x,y,vx:(Math.random()-.5)*560,vy:-180-Math.random()*520,l:1.4+Math.random()*1.3,c:COL[i%6],a:Math.random()*6,w:(Math.random()-.5)*14,d:1.8 }); }
function ring(x,y,c,r,dir = 1) { add({ k:'r',x,y,vx:0,vy:0,l:.5,m:.5,c,r,dir,g:0 }); }
function shards(x,y,n) { for (let i = 0; i < n; i++) { const a = Math.random()*6.3, v = 80+Math.random()*240; add({ k:'s',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,l:.5+Math.random()*.4,c:i%2 ? '#fff' : '#9fe6ff',a,w:9 }); } }
function splash(x,y) { for (let i = 0; i < 36; i++) add({ x:x+(Math.random()-.5)*20,y,vx:(Math.random()-.5)*230,vy:-120-Math.random()*400,l:.6+Math.random()*.6,c:i%3 ? '#5fb7ff' : '#fff' }); ring(x,y,'#fff',70); ring(x,y,'#5fb7ff',110); }
function blast(x,y,vx,vy) { for (let i = 0; i < 46; i++) { const f = Math.random()*.7; add({ x,y,vx:vx*f+(Math.random()-.5)*200,vy:vy*f+(Math.random()-.5)*200,l:.3+Math.random()*.5,c:['#ff3d2e','#ff7a1a','#ffd21f','#fff'][i%4],z:7,g:0 }); } }
function firework(x,y) { SFX.fw(); const c = COL[Math.random()*6|0]; for (let i = 0; i < 34; i++) { const a = i/34*6.283, v = 190+(i%2)*90; add({ x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.9+Math.random()*.4,c:i%3 ? c : '#fff',g:.35,d:1.6,z:4.5 }); } ring(x,y,c,90); }
function word(t,x,y,c) { add({ k:'w',t,x,y,vx:0,vy:-46,l:.95,m:.95,c,g:0,a:(Math.random()-.5)*.3 }); }
function drawParts() {
  for (const q of parts) { c.globalAlpha = Math.min(1,q.l*2.4); c.fillStyle = c.strokeStyle = q.c;
    if (q.k === 'r') { const u = q.dir < 0 ? q.l/q.m : 1-q.l/q.m; c.lineWidth = 7*(1-u)+1; c.beginPath(); c.arc(q.x,q.y,q.r*Math.sqrt(Math.max(0,u))+2,0,7); c.stroke(); }
    else if (q.k === 'c') { c.save(); c.translate(q.x,q.y); c.rotate(q.a); c.scale(1,Math.cos(q.a*2.3)); c.fillRect(-5,-3.5,10,7); c.restore(); }
    else if (q.k === 's') { c.save(); c.translate(q.x,q.y); c.rotate(q.a); c.beginPath(); c.moveTo(-6,3); c.lineTo(7,0); c.lineTo(-3,-4); c.fill(); c.restore(); }
    else if (q.k === 'o') { c.lineWidth = 2; c.beginPath(); c.arc(q.x,q.y,q.z,0,7); c.stroke(); }
    else if (q.k === 'q') c.fillRect(q.x-q.z,q.y-q.z,q.z*2,q.z*2);
    else if (q.k === 'n') note(c,q.x,q.y);
    else if (q.k === '*') { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i*.785, m = i%2 ? q.z*.35 : q.z*1.3; c.lineTo(q.x+Math.cos(a)*m,q.y+Math.sin(a)*m); } c.fill(); }
    else if (q.k === 'w') { const u = q.m-q.l, s = u < .12 ? u/.12*1.25+.01 : 1; c.save(); c.translate(q.x,q.y); c.rotate(q.a); c.scale(s,s); c.font = `38px ${FONT}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#1d2a6b'; c.strokeText(q.t,0,0); c.lineWidth = 4; c.strokeStyle = '#fff'; c.strokeText(q.t,0,0); c.fillText(q.t,0,0); c.restore(); }
    else { c.beginPath(); c.arc(q.x,q.y,(q.z||3.6)*Math.min(1,q.l*2.5),0,7); c.fill(); } }
  c.globalAlpha = 1;
}
function trail(p, b, live) { // colour ribbon that turns to flame at high speed or with Komet
  const T = p.trail = p.trail || []; if (live) { T.push([b.x,b.y]); if (T.length > 26) T.shift(); } else T.splice(0,2); if (T.length < 2) return;
  const s = p.tr|0, hot = live && (s === 5 || (!p.remote && (Math.hypot(b.vx,b.vy) > 800 || b.pw === 5))), RB = ['#ff3d2e','#ffb400','#ffe14d','#12a86b','#35a7ff','#7a3ff2']; c.lineCap = 'round';
  const thin = s === 1 || s === 3 || s === 4 || s === 7;
  for (let i = 1; i < T.length; i++) { const u = i/T.length, z = s === 6 && !hot ? 9 : 0, j = q => z*Math.sin(q*91.7+Math.floor(clock*20)); c.globalAlpha = u*(thin ? .4 : .8); c.strokeStyle = hot ? (u > .75 ? '#ffd21f' : u > .4 ? '#ff7a1a' : '#ff3d2e') : s === 2 ? RB[(i+Math.floor(clock*20))%6] : s === 6 ? (i%2 ? '#fff' : '#b78bff') : CH[p.ch].col;
    c.lineWidth = hot ? u*(s === 5 ? 22 : 17) : s === 2 ? u*13 : z ? 3.5 : u*(thin ? 5 : 10); c.beginPath(); c.moveTo(T[i-1][0]+j(i-1),T[i-1][1]+j(i+5)); c.lineTo(T[i][0]+j(i),T[i][1]+j(i+6)); c.stroke(); } c.globalAlpha = 1;
  if (calm || !live) return; const R = () => (Math.random()-.5)*70;
  if (hot) add({ x:b.x,y:b.y,vx:R(),vy:R()-20,l:.35,c:Math.random() > .5 ? '#ff7a1a' : '#ffd21f',g:-.3,z:s === 5 ? 8 : 6 });
  if (thin && Math.random() < .55) add({ k:{ 1:'o',3:'n',4:'*',7:'q' }[s],x:b.x,y:b.y,vx:R(),vy:R(),l:.8,c:s === 1 ? '#bfefff' : s === 4 ? '#ffd21f' : RB[Math.random()*6|0],g:s === 1 ? -.25 : s === 4 ? .3 : 0,z:3+Math.random()*4 });
}
function drawBlots(dt) {
  for (const q of blots) { q.t += dt; const a = q.t < 4 ? 1 : 1-(q.t-4)/1.5, R = q.r*Math.min(vw,vh)*Math.min(1,q.t*8)*1.6, x = q.x*vw, y = q.y*vh+q.t*4; if (a <= 0) continue; c.globalAlpha = a; c.fillStyle = '#101b55'; c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i/40*6.283, k = 1+.22*Math.sin(u*5+q.s)+.13*Math.sin(u*9+q.s*2); c.lineTo(x+Math.cos(u)*R*k,y+Math.sin(u)*R*k); } c.fill(); c.fillRect(x-R*.3,y,R*.16,R*(1+q.t*.25)); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(x-R*.35,y-R*.4,R*.2,R*.1,-.6,0,7); c.fill(); }
  c.globalAlpha = 1; blots = blots.filter(q => q.t < 5.5);
}
let vw, vh, dpr, hudTop = 10; let sharp = 2, slowT = 0; let rot = false; const spot = e => rot ? [e.clientY,innerWidth-e.clientX] : [e.clientX,e.clientY]; // finger position in the turned page
function size() { // always landscape: on a phone held upright (or with rotation locked) the whole page is turned a quarter
  rot = innerHeight > innerWidth && matchMedia('(pointer:coarse)').matches; const el = document.documentElement; el.classList.toggle('rot',rot); el.style.setProperty('--W',innerWidth+'px'); el.style.setProperty('--H',innerHeight+'px');
  dpr = Math.min(sharp,devicePixelRatio||1); vw = rot ? innerHeight : innerWidth; vh = rot ? innerWidth : innerHeight; hudTop = parseFloat(getComputedStyle($('hud')).paddingTop)||10; cv.width = vw*dpr; cv.height = vh*dpr; } size(); addEventListener('resize', size);
function camera(dt) {
  let x, y, z; const p = mine(), base = Math.min(1.25, Math.max(vh/560, vw/980)*.92, vw/430);
  const watch = p.done && kind === 'net' && !overview && !boardAt ? P.find(q => q.remote && !q.done && q.hi === G.hole && q.lh === G.hole && q.x !== undefined) : null; // finished: follow a friend who is still playing
  if (watch) { z = base*.85; const hw = vw/z/2; x = W.h.w+80 < 2*hw ? W.h.w/2 : Math.min(W.h.w+40-hw,Math.max(hw-40,watch.x)); y = Math.min(watch.y-30, 690-vh/z/2 > 200 ? 690-vh/z/2 : 300); }
  else if (overview || (p.done && P.length > 1 && !boardAt)) { z = Math.min(vw/(W.h.w+40), vh/(830-W.top)); x = W.h.w/2; y = 300+W.top/2; if (vh/z > 830-W.top+90/z) y = Math.max(y,640+100/z-vh/z/2); /* spare room: lift the ground above the buttons */
    if (overview === 2 && Core.isGiant(W.h) && !calm) { const u = Math.min(1,Math.max(0,(clock-.7)/(start-1.1))), e = u*u*(3-2*u); z = base*.62; const hw = vw/z/2; x = Math.max(hw-40,Math.min(W.h.w+40-hw,W.cx+(W.h.tee-W.cx)*e)); if (W.h.w+80 < 2*hw) x = W.h.w/2; y = Math.min(W.cy+(W.ty-W.cy)*e-90, 690-vh/z/2 > 200 ? 690-vh/z/2 : 300); } /* fly from the flag back to the tee */ }
  else { const b = p.ball, a = aim ? pull() : keyAim && { ang:keyAim.ang, pow:.5 }; z = base*(!b.rest && !calm && Math.hypot(b.x-W.cx,b.y-W.cy) < 150 ? 1.3 : 1); x = b.x+(b.rest ? (a ? Math.cos(a.ang)*a.pow : p.dir*.5)*vw/z*.26 : 0); y = b.y-vh/z*(b.rest ? .1 : 0)+(a ? Math.sin(a.ang)*a.pow*vh/z*.12 : 0);
    const hw = vw/z/2; x = W.h.w+80 < 2*hw ? W.h.w/2 : Math.min(W.h.w+40-hw,Math.max(hw-40,x)); y = Math.min(y, 690-vh/z/2 > 200 ? 690-vh/z/2 : 300); }
  const k = camz === .1 ? 1 : 1-Math.exp(-dt*6); camx += (x-camx)*k; camy += (y-camy)*k; camz += (z-camz)*k;
}
function text(s,x,y,sz,col,al = 'center') { c.font = `${sz}px ${FONT}`; c.textAlign = al; c.fillStyle = col; c.fillText(s,x,y); }
function drawPlayer(p, own, t) {
  const T = TH[W.th], b = p.remote ? p : p.ball; if (p.fx === undefined || (p.remote && p.lh !== G.hole)) return;
  const a = own && b.rest && !p.done ? (aim ? pull() : keyAim) : null; if (a && (aim || hold)) p.dir = Math.cos(a.ang) < 0 ? -1 : 1;
  const sw = a ? (aim || charge !== null ? -a.pow*1.9 : -.12) : p.swing < .5 ? -1+Math.min(1,p.swing*9)*3.2 : 0, idx = P.indexOf(p);
  const R = p.rot||0, o = p.dir*(17+(own ? 0 : idx*3));
  { c.globalAlpha = own ? 1 : .75; Draw.figure(c, p.fx-Math.cos(R)*o, p.fy-Math.sin(R)*o, safe('ch',p.ch), p.dir, sw, p.done && (!p.remote ? p.joy : 1), t, T.line, 1, safe('ht',p.hat|0), R, safe('cl',p.cl|0)); c.globalAlpha = 1; }
  if (P.length > 1 && (own || Math.hypot(p.fx-mine().fx,p.fy-mine().fy) > 60)) { const nx = p.fx-p.dir*17, ny = p.fy-70; { c.font = `17px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,16,38,.85)'; c.strokeText(p.name,nx,ny); } text(p.name,nx,ny,17,teamsOn() ? LAG[teamOf(p)][1] : '#fff'); }
  if (!p.done) {
    p.spin = (p.spin||0)+(b.x-(p.px ?? b.x))/9; p.px = b.x;
    trail(p, b, p.remote ? Math.hypot(p.tx-p.x,p.ty-p.y) > 1 : !b.rest);
    const q = b.sq > .05 && !calm ? b.sq : 0; if (b.sq) b.sq *= .86; { c.save(); c.translate(b.x,b.y); if (W.big) c.scale(1.8,1.8); if (q) { c.rotate(Math.atan2(b.nx,-b.ny)); c.scale(1+q*.35,1-q*.35); } Draw.ball(c, 0, 0, p.ch, own ? (b.rest ? p.pw : b.pw) : 0, !own, safe('bl',p.bl|0), p.spin, t); c.restore(); }
    if (own && !b.rest && b.pw === 3 && b.use) { c.fillStyle = '#fff'; c.strokeStyle = '#1b1b2a'; c.lineWidth = 2; const f = Math.sin(t*22)*8; for (const s of [-1,1]) { c.beginPath(); c.moveTo(b.x+s*6,b.y); c.quadraticCurveTo(b.x+s*16,b.y-16-f,b.x+s*28,b.y-6-f); c.quadraticCurveTo(b.x+s*17,b.y+2,b.x+s*6,b.y+2); c.fill(); c.stroke(); } }
  }
  if (p.bub && performance.now()-p.bub.at < 2200) { const x = p.fx-p.dir*17, y = p.fy-104; c.font = `24px ${FONT}`; const w = c.measureText(p.bub.t).width+22; c.fillStyle = '#fff'; c.strokeStyle = '#1d2a6b'; c.lineWidth = 3; c.beginPath(); c.roundRect(x-w/2,y-24,w,34,10); c.fill(); c.stroke(); text(p.bub.t,x,y,24,'#1d2a6b'); }
}
function drawGame(dt) {
  const T = TH[W.th]; camera(dt); shake *= Math.exp(-dt*9); const z = camz*dpr, sh = calm || shake < .3 ? 0 : shake; const jx = (Math.random()-.5)*sh*2, jy = (Math.random()-.5)*sh*2; c.setTransform(1,0,0,1,0,0); 
  c.setTransform(z,0,0,z,cv.width/2-(camx+jx)*z,cv.height/2-(camy+jy)*z); W.view = [camx-vw/camz/2,camx+vw/camz/2];
  const cam = { x:camx,y:camy,w:vw/camz,h:vh/camz }; { Draw.world(c,W,clock,W.th,cam); W.star.forEach((s,i) => { if (!starTaken[cur+':'+i]) Draw.star(c,s[0],s[1],clock,T.line); }); W.coin.forEach((s,i) => { if (!starTaken[cur+':c'+i] && s[0] > W.view[0]-20 && s[0] < W.view[1]+20) Draw.coin(c,s[0],s[1],clock); }); }
  const p = mine(); P.forEach(q => { if (q !== p && (kind !== 'local' || q.st || q.done)) drawPlayer(q,false,clock); });
  let a = canPlay() && (aim ? pull() : keyAim); if (a && clock < wobble) a = { pow:a.pow, ang:a.ang+Math.sin(clock*7)*.13 };
  if (a && !aim) { const b = p.ball, L = 62, w = charge === null ? 1 : .6+a.pow; c.save(); c.translate(b.x,b.y); c.rotate(a.ang); c.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const x = 20+i*L*w/4, s = 5+i*2.4; c.beginPath(); c.moveTo(x-s*.4,-s); c.lineTo(x+s,0); c.lineTo(x-s*.4,s); c.closePath(); c.strokeStyle = '#1a1f33'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#fff'; c.fill(); } c.restore(); }
  if (a && (aim || charge !== null)) { // dotted preview, walked with the real gravity, water drag and club
    const v = a.pow*VMAX*(p.ball.sand ? .75 : 1)*(p.ball.mv||1), n = Math.round(11*(kind === 'solo' && SETS.cl.items[p.cl].aim||1)), h = .008; const wx = W.wind||0; let x = p.ball.x, y = p.ball.y, vx = Math.cos(a.ang)*v, vy = Math.sin(a.ang)*v;
    for (let i = 1; i <= n*6; i++) { let ax = wx, ay = W.g*(p.ball.mg||1)*(p.pw === 5 && i*h < .8 ? .08 : 1); for (const q of W.pla) { const dx = q[0]-x, dy = q[1]-y, m = Math.hypot(dx,dy); if (m < q[3]) { const k = q[4]*(1-.55*m/q[3])/m; ax += dx*k; ay += dy*k; } }
      vx += ax*h; vy += ay*h; vx *= 1-W.drag*h; vy *= 1-W.drag*h; x += vx*h; y += vy*h; if (i%6) continue; const k = i/6; c.globalAlpha = 1-k/(n+3); c.fillStyle = p.cl === 10 ? '#5dff7a' : '#fff'; c.beginPath(); c.arc(x,y,Math.max(1.6,4.6-k*2.2/n),0,7); { c.lineWidth = 2.5; c.strokeStyle = 'rgba(10,14,34,.55)'; c.stroke(); } c.fill(); }
    c.globalAlpha = 1; }
  drawGhost(clock); drawPlayer(p,true,clock); drawToms(dt);
  drawParts(); Draw.weather(c,clock,W.th,cam);
  c.setTransform(dpr,0,0,dpr,0,0);
  if (a && aim) { const s = p.ball, x = Math.min(vw-90,Math.max(90,(s.x-camx)*camz+vw/2)), y = Math.min(vh-90,(s.y-camy)*camz+vh/2+26); c.fillStyle = '#fff'; c.strokeStyle = '#1d2a6b'; c.lineWidth = 3; c.beginPath(); c.roundRect(x-60,y,120,16,7); c.fill(); c.fillStyle = a.pow > .8 ? '#ff3d2e' : '#ffd21f'; c.beginPath(); c.roundRect(x-60,y,120*a.pow,16,7); c.fill(); c.beginPath(); c.roundRect(x-60,y,120,16,7); c.stroke(); }
  if (Core.isGiant(W.h) && !overview) minimap(T);
  if (flash > .01) { c.globalAlpha = calm ? 0 : flash; c.fillStyle = '#fff'; c.fillRect(0,0,vw,vh); c.globalAlpha = 1; flash *= Math.exp(-dt*6); }
  if (W.dark && !overview) darkness(); if (W.wind) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; c.lineCap = 'round'; for (let i = 0; i < 22; i++) { const s = Math.sign(W.wind), v = 500+(i*37%5)*110, L = 40+i%4*18, u = ((clock*v+i*211)%(vw+200))-100, x = s > 0 ? u : vw-u, y = (i*97+Math.sin(clock*2+i)*14)%(vh*.8)+20; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x-s*L/2,y+6,x-s*L,y); c.stroke(); } }
  drawBlots(dt);
  if (!overview && !p.done) { const fx = (W.cx-camx)*camz+vw/2, fy = Math.min(vh-120,Math.max(150,(W.cy-camy)*camz+vh/2)); if (fx > vw+5 || fx < -5) { const R = fx > vw, x = R ? vw-12 : 12, d = R ? -1 : 1; c.fillStyle = '#ff3d2e'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(x,fy); c.lineTo(x+d*24,fy-15); c.lineTo(x+d*24,fy+15); c.closePath(); c.fill(); c.stroke(); } }
  if (kind === 'solo' && G.hole === 0 && p.st === 0 && clock > start+.9 && !(starsAll() > 6) && !aim && charge === null) { const s = 'Sikta med pilarna och tryck SLÅ, eller dra bakåt och släpp'; const fs = Math.min(20,vw/29); c.font = `${fs}px ${FONT}`; const w = c.measureText(s).width+28, y = vh*.3; c.fillStyle = '#ffd21f'; c.beginPath(); c.roundRect(vw/2-w/2,y-26,w,38,10); c.fill(); text(s,vw/2,y,fs,'#1d2a6b'); }
}
let night = null;
function darkness() { // a power cut: only small pools of light around the balls, the flag and the stars
  const k = 3, w = Math.ceil(vw/k), h = Math.ceil(vh/k); night = night || document.createElement('canvas'); if (night.width !== w || night.height !== h) { night.width = w; night.height = h; } const x = night.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0,0,w,h); x.fillStyle = 'rgba(4,6,22,.93)'; x.fillRect(0,0,w,h); x.globalCompositeOperation = 'destination-out';
  const hole = (X,Y,r) => { X = ((X-camx)*camz+vw/2)/k; Y = ((Y-camy)*camz+vh/2)/k; r *= camz/k; if (X < -r || X > w+r) return; const g = x.createRadialGradient(X,Y,r*.25,X,Y,r); g.addColorStop(0,'#000'); g.addColorStop(1,'transparent'); x.fillStyle = g; x.fillRect(X-r,Y-r,r*2,r*2); };
  for (const p of P) { const b = p.remote ? p : p.ball; if (b.x !== undefined && !p.done) hole(b.x,b.y,p === mine() ? 250+Math.sin(clock*9)*6 : 110); } hole(W.cx,W.cy-30,130); W.star.forEach((s,i) => { if (!starTaken[cur+':'+i]) hole(s[0],s[1],60); }); for (const s of W.mov) { const q = Core.movPos(s,clock); hole(q[0],q[1],90); }
  c.drawImage(night,0,0,vw,vh); }
function drawReplay(dt) { // the last flight once more, slower, with a closer camera
  const s = rep.s, n = s.length, p = rep.p; rep.u += dt*60*(n-rep.u < 26 ? .2 : .62); if (rep.u >= n+1) { rep = null; return; } const k = Math.min(n-2,Math.floor(rep.u)), f = Math.min(1,rep.u-k), A = s[k], B = s[k+1], x = A[0]+(B[0]-A[0])*f, y = A[1]+(B[1]-A[1])*f, t = A[2], z = Math.min(1.7,Math.max(vh/560,vw/980)*1.35), e = rep.cam ? 1-Math.exp(-dt*7) : 1;
  rep.cam = rep.cam || [x,y]; rep.cam[0] += (x-rep.cam[0])*e; rep.cam[1] += (y-20-rep.cam[1])*e; const [X,Y] = rep.cam, Z = z*dpr; c.setTransform(Z,0,0,Z,cv.width/2-X*Z,cv.height/2-Y*Z); W.view = [X-vw/z/2,X+vw/z/2]; const cam = { x:X,y:Y,w:vw/z,h:vh/z }; Draw.world(c,W,t,W.th,cam);
  Draw.figure(c,p.f0[0]-Math.cos(p.f0[2]||0)*p.f0[3]*17,p.f0[1]-Math.sin(p.f0[2]||0)*p.f0[3]*17,safe('ch',p.ch),p.f0[3],1.6,0,t,'#fff',1,safe('ht',p.hat|0),p.f0[2]||0,safe('cl',p.cl|0));
  const a = Math.max(1,k-26); c.lineCap = 'round'; for (let i = a; i <= k; i++) { const u = (i-a)/(k-a+1); c.globalAlpha = u*.85; c.strokeStyle = '#ffd21f'; c.lineWidth = 1+u*8; if (Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]) > 90) continue; c.beginPath(); c.moveTo(s[i-1][0],s[i-1][1]); c.lineTo(s[i][0],s[i][1]); c.stroke(); } c.globalAlpha = 1; Draw.ball(c,x,y,p.ch,0,0,safe('bl',p.bl|0),B[3],t); Draw.weather(c,t,W.th,cam);
  c.setTransform(dpr,0,0,dpr,0,0); const h = Math.round(vh*.11); c.fillStyle = '#0a0d1e'; c.fillRect(0,0,vw,h); c.fillRect(0,vh-h,vw,h); if ((performance.now()/500|0)%2) { c.fillStyle = '#ff3d2e'; c.beginPath(); c.arc(vw/2-52,h/2+hudTop/3,7,0,7); c.fill(); } text('REPRIS',vw/2+6,h/2+8+hudTop/3,22,'#fff'); text('Tryck för att hoppa över',vw/2,vh-h/2+5,15,'#cfd8f5');
}
function minimap(T) { // the whole giant hole in a strip, with everyone's ball
  const tall = W.top < 0 && W.h.w < 2000, mw = tall ? 92 : Math.min(250,vw*.42), mh = tall ? 100 : 38, narrow = vw < 700, x0 = narrow ? vw-mw-12 : (vw-mw)/2, y0 = hudTop+(narrow ? 58 : 0), sx = mw/W.h.w, sy = mh/(640-W.top+(tall ? 0 : 120)), X = x => x0+x*sx, Y = y => y0+mh-(640-y)*sy;
  c.save(); c.beginPath(); c.roundRect(x0,y0,mw,mh,8); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); c.save(); c.clip(); c.fillStyle = '#7f92dd'; c.beginPath(); c.moveTo(X(0),y0+mh); for (const q of W.line) c.lineTo(X(q[0]),Y(q[1])); c.lineTo(X(W.h.w),y0+mh); c.fill(); for (const k of W.blocks) { c.beginPath(); for (const q of k.p) c.lineTo(X(q[0]),Y(Math.max(W.top-200,q[1]))); c.fill(); }
  c.fillStyle = '#ff3d2e'; c.beginPath(); c.moveTo(X(W.cx),Y(W.cy)); c.lineTo(X(W.cx),Y(W.cy)-13); c.lineTo(X(W.cx)+8,Y(W.cy)-9); c.lineTo(X(W.cx)+1.5,Y(W.cy)-6); c.lineTo(X(W.cx)+1.5,Y(W.cy)); c.fill();
  for (const p of P) { const b = p.remote ? p : p.ball; if (p.done || b.x === undefined) continue; c.fillStyle = CH[p.ch].col; c.strokeStyle = '#1d2a6b'; c.lineWidth = 1.5; c.beginPath(); c.arc(X(b.x),Math.max(y0+5,Y(b.y)),p === mine() ? 5 : 3.6,0,7); c.fill(); c.stroke(); } c.restore(); c.strokeStyle = '#1d2a6b'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x0,y0,mw,mh,8); c.stroke(); c.restore();
}
let mw = null;
function drawMenu(t) { // golfers teeing off in one of the worlds
  if (!mw) { mw = Core.build({ name:'', rad:120, tee:100, cup:2600, w:2800, g:'0,300 300,300 620,430 1300,430 1560,330 1800,430 2800,430' }); mw.th = [0,2,7,1][Math.floor(Date.now()/6e5)%4]; }
  const wide = vh <= 480 || vw > vh*1.2, h = wide ? 230 : Math.max(430,250*vh/vw), w = h*vw/vh, z = vh/h*dpr, X = 960-(wide ? w*.24 : 0), Y = 430-h*(wide ? .3 : .34); c.setTransform(z,0,0,z,cv.width/2-X*z,cv.height/2-Y*z); mw.view = [X-w/2,X+w/2]; Draw.world(c,mw,t,mw.th,{ x:X,y:Y,w,h });
  const cast = [me.ch,...[0,3,safe('ch',16),2,safe('ch',17),1].filter(q => q !== me.ch)], gap = wide ? Math.min(48,w*.115) : 50; for (let i = 0; i < 4; i++) { const x = 960+(i-1.5)*gap, k = (t*.45+i*.25)%1, sw = k < .35 ? -k*5 : k < .42 ? -1.75+(k-.35)*52 : Math.max(0,1.9-(k-.42)*5); Draw.figure(c,x,430,cast[i],1,sw,0,t,'#1a1f33',1.12,i ? 0 : safe('ht',gear.ht),0,i ? [0,3,safe('cl',14),8][i] : safe('cl',gear.cl));
    if (k > .39) { const q = (k-.39)*3.2; Draw.ball(c,x+16+q*200,424-q*330+q*q*170,cast[i],0,0,i ? [0,1,13,safe('bl',12)][i] : safe('bl',gear.bl),q*8,t); } }
}
let hudAt = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05,(now-last)/1000||0); last = now;
  if (dt > 0 && dt < .05 && screen === 'game') { slowT = Math.max(0,slowT+(dt > .026 ? dt : -dt)); if (slowT > 2 && sharp > 1) { sharp = sharp > 1.5 ? 1.5 : 1; slowT = 0; size(); } } // too slow for this phone: draw a little less sharp
  if (screen === 'shop') preview(calm ? .2 : now/1000);
  if (screen === 'board' && G && !$('pod').hidden) podium(now/1000);
  if (screen === 'menu' || !W || !G || !P.length) return drawMenu(calm ? 0 : now/1000);
  slow = Math.max(0,slow-dt); acc += dt*(slow > 0 ? .3 : 1); const p = mine();
  while (acc >= DT) { acc -= DT; clock += DT;
    P.forEach((q,i) => { if (q.remote || q.done || !q.ball) return; if (G.o && G.o.b && !q.ball.rest && P.length > 1) collide(q); const ev = Core.step(W,q.ball,clock);
      if (!q.ball.rest && q.rec && (q.tk = (q.tk|0)+1)%4 === 0) { q.rec.push([q.ball.x,q.ball.y,clock,q.spin||0]); if (q.rec.length > 330) q.rec.shift(); }
      if (G.lv && q.path && q.path.length && !q.lost && (q.gk = (q.gk|0)+1)%12 === 0 && !q.ball.rest) q.path[q.path.length-1].push(Math.round(q.ball.x),Math.round(q.ball.y));
      if (q.ball.rest && q.ball.on >= 0 && !q.rot) { q.fx = q.ball.x; q.fy = q.ball.y+(q.ball.r||Core.R); }
      if (!q.ball.rest) W.star.forEach((s,j) => { const k = i+':'+j; if (!starTaken[k] && Math.hypot(q.ball.x-s[0],q.ball.y-s[1]) < 26) { starTaken[k] = 1; const none = G.o && !G.o.s, w = 1+Math.floor(Math.random()*6); if (none) pay(5); else q.inv[w]++; if (G.mode === 'mynt') q.cn[G.hole] = (q.cn[G.hole]|0)+3; if (kind === 'solo') store.set('inv',q.inv); if (G.mode === 'kaos') q.sab = Math.floor(Math.random()*3); if (first(q)) bump('stars'); SFX.star(); puff(s[0],s[1],18,'#ffd21f'); ring(s[0],s[1],'#ffd21f',80); word(none ? '+5 mynt' : '+'+PWN[w],s[0],s[1]-36,'#ffd21f'); } });
      if (!q.ball.rest) W.coin.forEach((s,j) => { const k = i+':c'+j; if (Math.abs(q.ball.x-s[0]) < 22 && !starTaken[k] && Math.hypot(q.ball.x-s[0],q.ball.y-s[1]) < 22) { starTaken[k] = 1; pay(W.rich ? 3 : 1); if (G.mode === 'mynt') q.cn[G.hole] = (q.cn[G.hole]|0)+(W.rich ? 3 : 1); if (first(q)) bump('coins'); SFX.coin(); ring(s[0],s[1],'#ffc400',30); } });
      if (ev.length) events(q,ev); }); }
  if (overview === 2 && clock > start) { overview = 0; hud(); }
  for (const q of P) { q.swing += dt; if (q.remote && q.x !== undefined) { const f = Math.hypot(q.tx-q.x,q.ty-q.y) > 260 ? 1 : 1-Math.exp(-dt*14); q.x += (q.tx-q.x)*f; q.y += (q.ty-q.y)*f; } }
  parts = parts.filter(q => (q.l -= dt) > 0); for (const q of parts) { q.vy += 500*(q.g ?? 1)*dt; if (q.d) { const f = Math.exp(-dt*q.d); q.vx *= f; q.vy *= f; } if (q.w) q.a += q.w*dt; q.x += q.vx*dt; q.y += q.vy*dt; }
  if (p && screen !== 'setup') { if (repAt && now > repAt) { repAt = 0; if (screen === 'game' && repOf && repOf.rec && repOf.rec.length > 8 && repOf.f0) { rep = { s:repOf.rec, u:0, p:repOf }; hud(); } } if (screen !== 'game') rep = null; $('hud').classList.toggle('off',!!rep); if (rep) drawReplay(dt); if (!rep) drawGame(dt); checkEnd(); publish(now); if (G && screen === 'game') controls(dt); if (now-hudAt > 250 && screen === 'game') { hudAt = now; hud(); } }
}
requestAnimationFrame(frame);
setInterval(() => { // the longest-connected player moves everyone on if nobody presses
  if (screen === 'board' && kind === 'net' && G && G.ph !== 'end' && performance.now() > autoAt) { const l = people().filter(q => q.d.j === G.id); if (l[0] && l[0].self) next(); } }, 500);
menuTxt();
window.__kg = { get s() { return { screen, G, P, W, clock, cur, net, start, rep, repAt }; }, fire, level:playLevel, shove, cam:() => ({ x:camx, y:camy, z:camz, w:vw, h:vh }), map:() => show('map') };
}
