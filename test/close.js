// node test/close.js <outdir> <course:hole:kind,...>: close look at one obstacle of each kind in the real game (ball moved next to it)
const {chromium}=require('playwright'),path=require('path'),C=require('../core.js');const [,,out,list]=process.argv,E=[];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:844,height:390}});p.on('pageerror',e=>E.push(e.message));await p.goto('file://'+path.join(__dirname,'../index.html'));
for(const s of list.split(',')){const [c,h,k]=s.split(':'),w=C.build(C.COURSES[c].holes[h-1]),o=w[k].at(-1),X=(k==='blt'?o[0]:o[0])-150;let y=440;for(let i=0;i<w.line.length-1;i++){const a=w.line[i],q=w.line[i+1];if(X>=a[0]&&X<=q[0]&&q[0]>a[0])y=a[1]+(q[1]-a[1])*(X-a[0])/(q[0]-a[0])}
await p.evaluate(([c,h])=>__kg.level(c,h),[+c,h-1]);await p.waitForFunction(()=>__kg.s.clock>__kg.s.start+.3,null,{timeout:30000});await p.evaluate(([x,y])=>{const b=__kg.s.P[0].ball;b.x=x;b.y=y-6;b.lx=x;b.ly=y-6;b.rest=true},[X,y]);await p.waitForTimeout(1500);await p.screenshot({path:`${out}/${c}-${h}-${k}.png`})}
console.log('errors',E);await b.close()})().catch(e=>{console.error(e.message.slice(0,300),E);process.exit(1)});
