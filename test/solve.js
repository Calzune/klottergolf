// Beam search with noise-free shots: proves each hole can be finished without power-ups.
const C=require('../core.js');
for(const c of process.argv[2]?[C.COURSES[+process.argv[2]]]:C.COURSES)for(const h of c.holes.filter((_,i)=>!process.argv[3]||process.argv[3].includes(i))){
  const big=C.isGiant(h),da=big?9:5,dp=big?.2:.1,mod=JSON.parse(process.env.MOD||'{}'),t0=Date.now();
  const w=C.build(h); let beam=[{b:Object.assign(C.ball(w),mod),t:0,p:[]}],best=null,oneShot=0,tries=0,stuck=0;
  for(let d=1;d<=(big?18:8)&&!best;d++){const nx=[];
    for(const s of beam)for(let a=-175;a<=0;a+=da)for(let p=.2;p<=1.001;p+=dp){
      const b={...s.b};let t=s.t+1,end=0;C.shoot(b,a*Math.PI/180,p,0);tries++;
      while(!end){t+=C.DT;for(const e of C.step(w,b,t)){if(e[0]!='bounce'&&e[0]!='portal'&&e[0]!='boost')end=e[0]}if(!isFinite(b.x))throw h.name}
      if(b.fly>24)stuck++;
      if(end=='holed'){best=best||[...s.p,[a,+p.toFixed(1)]];oneShot++}
      else if(end=='rest')nx.push({b,t,p:[...s.p,[a,+p.toFixed(1)]]});}
    nx.sort((x,y)=>Math.hypot(x.b.x-w.cx,(x.b.y-w.cy)*(h.top<0?3:1))-Math.hypot(y.b.x-w.cx,(y.b.y-w.cy)*(h.top<0?3:1)));
    const seen=new Set();beam=[];for(const n of nx){const k=(n.b.x/40|0)+','+(n.b.y/40|0);if(!seen.has(k)&&beam.length<(big?9:14)){seen.add(k);beam.push(n)}}
  }
  console.log(best?'OK ':'FAIL',c.name,'/',h.name,'par',h.par,'solved in',best&&best.length,'winning',oneShot,'/',tries,'coins',w.coin.length,(Date.now()-t0)+'ms',best?'':JSON.stringify(beam.slice(0,2).map(q=>[q.b.x|0,q.b.y|0])));
}
