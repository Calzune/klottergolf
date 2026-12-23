// node test/deep.js <course> <hole index> <mod json>: finer search that keeps balls spread out over the whole hole
const C=require('../core.js'),[,,c,k,m]=process.argv,h=C.COURSES[c].holes[k],w=C.build(h),mod=JSON.parse(m),t0=Date.now();let beam=[{b:Object.assign(C.ball(w),mod),t:0,p:[]}],seen=new Set(),best=null;
for(let d=1;d<=12&&!best&&beam.length&&Date.now()-t0<100000;d++){const nx=[];for(const s of beam)for(let a=-175;a<=0&&!best;a+=5)for(let p=.2;p<=1.001;p+=.1){const b={...s.b};let t=s.t+1,e=0;C.shoot(b,a*Math.PI/180,p,0);while(!e){t+=C.DT;for(const v of C.step(w,b,t))if(!['bounce','portal','boost'].includes(v[0]))e=v[0]}
 const q=[...s.p,[a,+p.toFixed(1)]];if(e==='holed'){best=q;break}if(e==='rest'){const K=(b.x/50|0)+','+(b.y/50|0);if(!seen.has(K)){seen.add(K);nx.push({b,t,p:q})}}}beam=nx.slice(0,60)}
console.log(h.name,m,best?'OK in '+best.length+' par '+h.par+' '+JSON.stringify(best):'NOT FOUND, places reached '+seen.size,(Date.now()-t0)+'ms');
