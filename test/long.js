// node test/long.js <part 0-3>: for each hole the fewest shots found, and any hole in one (several start times, also with the hardest club)
const C=require('../core.js'),part=+process.argv[2],only=process.argv[3],WT=[1,2.1,3.3];
function fly(w,s,a,p,wait,mv){const b={...s.b};if(mv)b.mv=mv;let t=s.t+wait,e=0;C.shoot(b,a*Math.PI/180,p,0);while(!e){t+=C.DT;for(const v of C.step(w,b,t))if(!['bounce','portal','boost'].includes(v[0]))e=v[0]}return[e,b,t]}
const M=JSON.parse(process.env.MOD||'{}'),ball0=C.ball;C.ball=w=>Object.assign(ball0(w),M);
let n=0;C.COURSES.forEach((c,ci)=>c.holes.forEach((h,k)=>{if(only?only!==ci+':'+k:n++%4!==part)return;const w=C.build(h),t0=Date.now();let ace=0;
 for(const mv of [1,1.17])for(const wt of WT)for(let a=-88;a<=-4;a+=4)for(let p=.6;p<=1.001;p+=.1)if(fly(w,{b:C.ball(w),t:0},a,p,wt,mv)[0]==='holed')ace++;
 let beam=[{b:C.ball(w),t:0}],best=0,far=0,seen=new Set();for(let d=1;d<=13&&!best&&beam.length;d++){const nx=[];
  o:for(const s of beam)for(const wt of d>1&&d%2?[1,2.4]:[1])for(let a=-168;a<=0;a+=7)for(let p=.3;p<=1.001;p+=.14){const[e,b,t]=fly(w,s,a,p,wt);if(e==='holed'){best=d;break o}if(e==='rest')nx.push({b,t})}
  const v=x=>x.b.x-(h.top<0&&x.b.x<h.old-300?x.b.y*3-1500:0);nx.sort((x,y)=>v(y)-v(x));beam=[];for(const q of nx){const K=(q.b.x/50|0)+','+(q.b.y/50|0);if(!seen.has(K)&&beam.length<9){seen.add(K);beam.push(q)}}if(beam[0])far=Math.max(far,beam[0].b.x|0)}
 console.log(ci+':'+k,best?'OK':'FAIL',best,'ace',ace,'w',h.w,h.more,h.name,best?'':'far '+far+' of '+h.cup+' old '+h.old,(Date.now()-t0)+'ms')}))
