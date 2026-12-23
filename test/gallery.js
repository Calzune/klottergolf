// node test/gallery.js <outdir> <course> <first> <last>: screenshot of each whole hole
const {chromium}=require('playwright'),path=require('path');const [,,out,co,a,z]=process.argv,E=[];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:844,height:390}});p.on('pageerror',e=>E.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&E.push(m.text().slice(0,300)));
await p.goto('file://'+path.join(__dirname,'../index.html'));for(let h=+a;h<=+z;h++){await p.evaluate(([c,h])=>__kg.level(c,h),[+co,h-1]);await p.waitForFunction(()=>__kg.s.clock>__kg.s.start,null,{timeout:30000});await p.click('#bView');await p.waitForTimeout(1200);await p.screenshot({path:`${out}/v${co}h${h}.png`})}
console.log('course',co,'errors',E);await b.close()})().catch(e=>{console.error(co,e.message.slice(0,300),E);process.exit(1)});
