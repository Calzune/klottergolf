// Every building piece in every theme, and random mixes, must build and be possible to finish. node test/custom.js <part 0-3>
const C=require('../core.js'),part=+process.argv[2]||0;let s=7;const R=n=>(s=(s*16807)%2147483647)%n;const L=[];
for(const p of C.PIECES)for(const t of 'adg')L.push(t+p);for(let i=0;i<48;i++){let c='abcdefghijk'[R(11)];for(let n=2+R(7);n--;)c+=C.PIECES[R(C.PIECES.length)];L.push(c)}
function fly(w,q,a,p,wait){const b={...q.b};let t=q.t+wait,e=0;C.shoot(b,a*Math.PI/180,p,0);while(!e){t+=C.DT;for(const v of C.step(w,b,t))if(!['bounce','portal','boost'].includes(v[0]))e=v[0]}return[e,b,t]}
let bad=0,ace=0;L.forEach((c,i)=>{if(i%4!==part)return;if(!C.okCode(c))throw c;const h=C.custom(c),w=C.build(h);let beam=[{b:C.ball(w),t:0}],best=0,far=0,seen=new Set();for(let d=1;d<=14&&!best&&beam.length;d++){const nx=[];
 o:for(const q of beam)for(const wt of d%2?[1,2.4]:[1])for(let a=-168;a<=0;a+=7)for(let p=.3;p<=1.001;p+=.14){const[e,b,t]=fly(w,q,a,p,wt);if(e==='holed'){best=d;break o}if(e==='rest')nx.push({b,t})}
 nx.sort((x,y)=>y.b.x-x.b.x);beam=[];for(const q of nx){const K=(q.b.x/50|0)+','+(q.b.y/50|0);if(!seen.has(K)&&beam.length<9){seen.add(K);beam.push(q)}}if(beam[0])far=Math.max(far,beam[0].b.x|0)}
 if(!best){bad++;console.log('FAIL',c,'far',far,'of',h.cup)}else if(c.length>2)console.log(c,'found',best,'par',h.par,'w',h.w)});console.log('part',part,'bad',bad);process.exit(bad)
