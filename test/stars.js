// node test/stars.js <part 0-3>: every floating star must be reachable
const C=require('../core.js'),part=+process.argv[2],only=process.argv[3];let n=0;
C.COURSES.forEach((c,ci)=>c.holes.forEach((h,k)=>{if(only?only!==ci+':'+k:n++%4!==part)return;const w=C.build(h),left=new Set(h.star.keys());let beam=[{b:C.ball(w),t:0}],seen=new Set(),T=Date.now();
 for(let d=1;d<=16&&left.size&&beam.length&&Date.now()-T<(+process.env.TL||9000);d++){const nx=[];for(const s of beam)for(const wt of process.env.TL?[1,2.3]:[1])for(let A=-168;A<=0;A+=+(process.env.DA||8))for(let p=.3;p<=1.001;p+=.14){if(!left.size)break;const b={...s.b};let t=s.t+wt,e=0;C.shoot(b,A*Math.PI/180,p,0);while(!e){t+=C.DT;for(const v of C.step(w,b,t))if(!['bounce','portal','boost'].includes(v[0]))e=v[0];for(const i of left)if(Math.abs(b.x-h.star[i][0])<26&&Math.hypot(b.x-h.star[i][0],b.y-h.star[i][1])<26)left.delete(i)}if(e==='rest')nx.push({b,t})}
  const buckets=new Map();for(const q of nx){const K=(q.b.x/60|0)+','+(q.b.y/60|0);if(seen.has(K))continue;q.K=K;buckets.set(K,q)}
  // aim for places close to the stars that are left, and further along
  const v=q=>Math.min(...[...left].map(i=>Math.abs(q.b.x-h.star[i][0])+Math.abs(q.b.y-h.star[i][1])));const all=[...buckets.values()];beam=[...new Set([...all.sort((a,b)=>v(a)-v(b)).slice(0,8),...all.sort((a,b)=>b.b.x-a.b.x).slice(0,6)])];beam.forEach(q=>seen.add(q.K))}
 if(left.size)console.log('MISS',ci+':'+k,h.name,h.more,[...left].map(i=>h.star[i].join(',')).join(' | '),'of',h.star.length)}));console.log('done',part)
