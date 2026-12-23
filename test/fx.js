// Catches effects mid-flight and measures frame time under a 4x slowed CPU.
const {chromium}=require('playwright'),path=require('path'),out=process.argv[2];
(async()=>{const b=await chromium.launch(),errs=[];const one=async(name,course,holeN,setup,wait)=>{const p=await b.newPage({viewport:{width:844,height:390}});p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+path.join(__dirname,'../index.html'));if(name==='menu'){await p.waitForTimeout(400);await p.screenshot({path:out+'/fx-menu.png'});return}
 await p.click('#bSolo');await p.click(`#courses button:nth-child(${course+1})`);await p.click('#bStart');for(let i=0;i<holeN;i++){await p.evaluate(()=>{const s=__kg.s;s.P[0].done=true;s.P[0].sc[s.G.hole]=3});await p.waitForFunction(()=>__kg.s.screen==='board');await p.click('#bNext')}
 await p.waitForFunction(()=>__kg.s.clock>__kg.s.start+.3);await p.evaluate(setup);await p.waitForTimeout(wait);await p.screenshot({path:`${out}/fx-${name}.png`});
 if(name==='cannon'){const cd=await p.context().newCDPSession(p);await cd.send('Emulation.setCPUThrottlingRate',{rate:4});console.log('ms/frame, 4x slower cpu:',await p.evaluate(()=>new Promise(r=>{let n=0,t0;const f=t=>{t0??=t;if(n++===60)r(((t-t0)/60).toFixed(1));else requestAnimationFrame(f)};requestAnimationFrame(f)})))}};
 const near=(dx,dy,vx,vy)=>`(()=>{const s=__kg.s,b=s.P[0].ball;__kg.fire(-1.2,.3);b.x=${dx};b.y=${dy};b.vx=${vx};b.vy=${vy}})()`;
 await Promise.all([one('menu'),one('cannon',2,3,near(320,480,60,-30),330),one('holed',0,0,near(900,420,0,60),450),one('planet',3,1,near(640,150,60,60),2500),one('splash',4,2,near(600,420,0,300),200),one('ice',4,4,`__kg.fire(-.9,.95)`,500)]);
 console.log('errors',errs);await b.close()})()
