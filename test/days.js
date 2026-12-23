// node test/days.js <from> <to>: which daily seeds can be finished, and the par they deserve. Also "stars": every floating star must be reachable.
const C=require('../core.js');const [,,a,z]=process.argv;
function search(h,maxd,starMode){const w=C.build(h);let beam=[{b:C.ball(w),t:0}],hit=new Set(),big=C.isGiant(h),wins=0;const start=Date.now();
 for(let d=1;d<=maxd;d++){const nx=[];for(const s of beam)for(let A=-175;A<=0;A+=starMode?6:6)for(let p=.25;p<=1.001;p+=.125){const b={...s.b};let t=s.t+1,end=0;C.shoot(b,A*Math.PI/180,p,0);while(!end){t+=C.DT;for(const e of C.step(w,b,t))if(!['bounce','portal','boost'].includes(e[0]))end=e[0];if(starMode)h.star.forEach((q,i)=>{if(Math.hypot(b.x-q[0],b.y-q[1])<26)hit.add(i)})}
   if(end==='holed'){wins++;if(!starMode)return d}else if(end==='rest')nx.push({b,t})}
  if(starMode&&hit.size===h.star.length)return 1;nx.sort((x,y)=>Math.hypot(x.b.x-w.cx,(x.b.y-w.cy)*(h.top<0?3:1))-Math.hypot(y.b.x-w.cx,(y.b.y-w.cy)*(h.top<0?3:1)));const seen=new Set();beam=[];for(const n of nx){const k=(n.b.x/60|0)+','+(n.b.y/60|0);if(!seen.has(k)&&beam.length<(starMode?8:10)){seen.add(k);beam.push(n)}}}
 return starMode?[...h.star.keys()].filter(i=>!hit.has(i)):0}
if(a==='stars'){for(const c of C.COURSES.filter((_,i)=>i%4==z))c.holes.forEach(h=>{if(!h.star||!h.star.length)return console.log('NO STAR',c.name,h.name);const r=search(h,C.isGiant(h)?12:5,1);if(r!==1)console.log('UNREACHED',c.name,'/',h.name,r.map(i=>h.star[i]))});console.log('done',z)}
else{const o=[];const t0=Date.now();for(let i=+a;i<+z&&Date.now()-t0<55000;i++){const d=search(C.gen(i),5,0);if(d)o.push(`[${i},${Math.max(2,Math.min(5,d+1))}]`)}console.log(o.join(','))}
