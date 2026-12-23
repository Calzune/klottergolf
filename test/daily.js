// node test/daily.js <from> <to>: prints [seed,par] for every daily seed that can be finished but not in one shot
const C=require('../core.js'),[,,a,z]=process.argv,o=[],bad=[],T=Date.now();let i=+a;
for(;i<+z&&Date.now()-T<100000;i++){let w,h;try{h=C.gen(i);w=C.build(h)}catch(e){bad.push(i+' '+e.message);continue}
 const fly=(s,A,p)=>{const b={...s.b};let t=s.t+1,e=0;C.shoot(b,A*Math.PI/180,p,0);while(!e){t+=C.DT;for(const v of C.step(w,b,t))if(!['bounce','portal','boost'].includes(v[0]))e=v[0]}return[e,b,t]};
 let beam=[{b:C.ball(w),t:0}],best=0,seen=new Set();for(let d=1;d<=7&&!best&&beam.length;d++){const nx=[];x:for(const s of beam)for(let A=-168;A<=0;A+=8)for(let p=.4;p<=1.001;p+=.15){const[e,b,t]=fly(s,A,p);if(e==='holed'){best=d;break x}if(e==='rest')nx.push({b,t})}
  nx.sort((x,y)=>y.b.x-x.b.x);beam=[];for(const q of nx){const K=(q.b.x/50|0)+','+(q.b.y/50|0);if(!seen.has(K)&&beam.length<6){seen.add(K);beam.push(q)}}}
 if(best>1)o.push(`[${i},${Math.max(3,Math.min(8,best+(best>4?2:1)))}]`);else bad.push(i+(best?' ace':' unsolved'))}
console.log(o.join(','));console.error('reached',i,'bad',bad.join('; '))
