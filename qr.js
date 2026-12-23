/* A tiny QR maker: byte mode, version 4, error level L (up to 78 characters). QR(text) gives a 33x33 table of true and false */
const QR = text => {
  const n = 33, D = 80, E = 20, raw = new TextEncoder().encode(text); if (raw.length > 78) return null;
  const bits = []; const put = (v,k) => { for (let i = k-1; i >= 0; i--) bits.push(v>>i&1); };
  put(4,4); put(raw.length,8); for (const b of raw) put(b,8); put(0,Math.min(4,D*8-bits.length)); while (bits.length%8) bits.push(0);
  const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i,i+8).join(''),2)); for (let i = 0; cw.length < D; i++) cw.push(i%2 ? 17 : 236);
  const ex = [], lg = []; for (let i = 0, x = 1; i < 255; i++) { ex[i] = ex[i+255] = x; lg[x] = i; x <<= 1; if (x > 255) x ^= 285; } const mul = (a,b) => a && b ? ex[lg[a]+lg[b]] : 0;
  let g = [1]; for (let i = 0; i < E; i++) { const o = Array(g.length+1).fill(0); g.forEach((v,j) => { o[j] ^= v; o[j+1] ^= mul(v,ex[i]); }); g = o; }
  const r = [...cw,...Array(E).fill(0)]; for (let i = 0; i < D; i++) { const k = r[i]; if (k) g.forEach((v,j) => r[i+j] ^= mul(v,k)); } const all = [...cw,...r.slice(D)];
  const m = Array.from({ length:n },() => Array(n).fill(null)), set = (x,y,v) => { if (x >= 0 && y >= 0 && x < n && y < n) m[y][x] = !!v; };
  for (const [X,Y] of [[0,0],[n-7,0],[0,n-7]]) for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) { const d = Math.max(Math.abs(x-3),Math.abs(y-3)); set(X+x,Y+y,d !== 2 && d < 4); }
  for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(26+x,26+y,Math.max(Math.abs(x),Math.abs(y)) !== 1);
  for (let i = 8; i < n-8; i++) { set(i,6,i%2 === 0); set(6,i,i%2 === 0); } set(8,n-8,1);
  let f = 1<<3, c = f<<10; for (let i = 14; i >= 10; i--) if (c>>i&1) c ^= 0x537<<(i-10); f = (f<<10|c)^0x5412; const F = i => f>>i&1; // level L, mask 0
  for (let i = 0; i < 6; i++) { set(8,i,F(i)); set(14-(i+9),8,F(i+9)); } set(8,7,F(6)); set(8,8,F(7)); set(7,8,F(8)); for (let i = 0; i < 8; i++) set(n-1-i,8,F(i)); for (let i = 8; i < 15; i++) set(8,n-15+i,F(i));
  let k = 0, up = true; for (let x = n-1; x > 0; x -= 2) { if (x === 6) x--; for (let i = 0; i < n; i++) { const y = up ? n-1-i : i; for (const X of [x,x-1]) if (m[y][X] === null) { const b = k < 800 ? all[k>>3]>>(7-k%8)&1 : 0; k++; m[y][X] = !!(b^((X+y)%2 === 0)); } } up = !up; }
  return m; };
if (typeof module !== 'undefined') module.exports = QR;
