// Friends on the web page: phones that typed the same code talk directly to each other (WebRTC through PeerJS).
// There is no host. Every phone takes a free seat (code-0, code-1, ...) and connects to all other seats, so a round survives when anyone leaves.
const Net = (() => {
const SEATS = 8, WORDS = 'KORV BOLL GOLF KIWI TROLL GRIS TUPP SVAMP KLUBBA BANAN GURKA PIZZA GLASS HATT KRONA RAKET SPADE TOFFEL BULLE PRUTT ZOMBIE KAKTUS VALROSS PIRAT'.split(' ');
const make = () => WORDS[Math.random()*WORDS.length|0]+(10+Math.random()*90|0);
const clean = s => String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);
let me; try { me = sessionStorage.getItem('kg.sid'); } catch {} if (!me) { me = Math.random().toString(36).slice(2,14); try { sessionStorage.setItem('kg.sid',me); } catch {} }
function room(code) {
  const id = n => `klottergolf1-${code.toLowerCase()}-${n}`, links = new Set(), known = new Set(), seen = new Map();
  let peer, seat = -1, mine = {}, onP = () => {}, onC = () => {}, onDead = () => {}, tries = 0, gone = false;
  let due = 0; const fire = () => { if (!due) due = setTimeout(() => { due = 0; if (!gone) onP(); },15); }, /* later and bundled: the game answers a change with a change of its own */ pack = () => ({ i:me, p:mine }), put = m => { for (const c of links) if (c.open) try { c.send(m); } catch {} };
  function link(c) {
    if (links.size > 24) return c.close(); links.add(c); c.born = c.at = Date.now(); known.add(c.peer);
    c.on('open',() => { c.at = Date.now(); try { c.send(pack()); } catch {} });
    c.on('data',m => { c.at = Date.now(); if (!m || typeof m.i !== 'string' || m.i.length > 20 || m.i === me) return; if (m.bye) { if (seen.delete(m.i)) fire(); return; }
      if (!m.p || typeof m.p !== 'object' || JSON.stringify(m.p).length > 5000) return; if (!seen.has(m.i) && seen.size >= SEATS) return; r.warn = false; seen.set(m.i,{ p:m.p, at:Date.now() }); fire(); });
    c.on('iceStateChanged',s => { if (s === 'failed') { r.warn = !seen.size || !c.open; links.delete(c); c.close(); fire(); } });
    const off = () => links.delete(c); c.on('close',off); c.on('error',off);
  }
  const dial = n => { if (!peer || !peer.open || n === seat || [...links].some(c => c.peer === id(n))) return; const c = peer.connect(id(n),{ reliable:true, serialization:'json' }); if (c) link(c); };
  function sit(n) {
    if (gone) return; if (n >= SEATS) { r.full = true; return onDead(); }
    const p = peer = new Peer(id(n),window.__peer || {}); let was = false;
    p.on('open',() => { if (gone) return; tries = 0; if (!was) { was = true; seat = n; for (let k = 0; k < SEATS; k++) dial(k); } onC(true); });
    p.on('connection',link);
    p.on('disconnected',() => { if (!gone && !p.destroyed) setTimeout(() => { if (!gone && !p.destroyed && p.disconnected) p.reconnect(); },1500); });
    p.on('error',e => { if (gone || p !== peer) return; const t = e.type;
      if (t === 'peer-unavailable') { const k = String(e.message).match(/klottergolf1-\S+/); for (const c of links) if (!c.open && k && c.peer === k[0]) { links.delete(c); known.delete(c.peer); } return; }
      if (t === 'unavailable-id') { if (was) return; p.destroy(); return sit(n+1); }
      if (t === 'browser-incompatible') return onDead();
      if (!was) { p.destroy(); if (++tries > 4) return onDead(); setTimeout(() => sit(n),1200*tries); } });
  }
  const beat = setInterval(() => { put(pack()); const now = Date.now(); let ch = false;
    for (const [k,v] of seen) if (now-v.at > 10000) { seen.delete(k); ch = true; }
    for (const c of links) if (now-(c.open ? c.at : c.born) > 10000) { links.delete(c); c.close(); }
    for (let n = 0; n < SEATS; n++) if (known.has(id(n))) dial(n); if (ch) fire(); },2000);
  const wake = () => { if (document.hidden || gone) return; if (peer && !peer.destroyed && peer.disconnected) peer.reconnect(); put(pack()); }, bye = () => put({ i:me, bye:1 });
  document.addEventListener('visibilitychange',wake); addEventListener('pagehide',bye); addEventListener('pageshow',wake);
  const r = { code, warn:false, full:false,
    peers:() => [{ peer:me, sameTab:true, kind:'viewer', presence:mine },...[...seen].map(([k,v]) => ({ peer:k, sameTab:false, kind:'viewer', presence:v.p }))],
    onPeers(f, d) { onP = f; onDead = d; }, onConnection(f) { onC = f; sit(0); },
    presence(p) { mine = { ...mine, ...p }; for (const k in mine) if (mine[k] === null) delete mine[k]; put(pack()); fire(); return Promise.resolve(); },
    close() { bye(); gone = true; clearInterval(beat); document.removeEventListener('visibilitychange',wake); removeEventListener('pagehide',bye); removeEventListener('pageshow',wake); const p = peer; setTimeout(() => p && p.destroy(),300); } };
  return r;
}
return { room, make, clean };
})();
