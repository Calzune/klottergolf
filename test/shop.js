// Collection: migration of old players, buying, equipping, challenge unlock, rewards; screenshots on phone sizes.
const {chromium}=require('playwright'),path=require('path'),out=process.argv[2],A=require('assert');
(async()=>{const b=await chromium.launch(),errs=[],url='file://'+path.join(__dirname,'../index.html');
const open=async(vp,ls)=>{const c=await b.newContext({viewport:vp});await c.addInitScript(l=>{if(!localStorage.length)for(const k in l)localStorage.setItem('kg.'+k,JSON.stringify(l[k]))},ls);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.waitForTimeout(300);return p};
const old=await open({width:844,height:390},{xp:17,hat:3,ch:2,name:'Ada'});console.log('old player:',await old.innerText('#mCoin'),await old.innerText('#bShop'));await old.screenshot({path:out+'/s-menu.png'});
await old.click('#bShop');await old.waitForTimeout(200);await old.screenshot({path:out+'/s-land.png'});
const p=await open({width:390,height:844},{coins:500,own:[],stats:{holes:19}});await p.click('#bShop');await p.click('#bGift');A.equal(await p.innerText('#shC'),'550 mynt');A(!await p.isVisible('#bGift'));
await p.click('#it6');await p.click('#bBuy');A.equal(await p.innerText('#shC'),'430 mynt');await p.waitForTimeout(100);await p.screenshot({path:out+'/s-ch.png'});
for(const [n,k,i] of [[2,'cl',3],[3,'bl',5],[4,'tr',2],[5,'ht',12]]){await p.click(`#tabs button:nth-child(${n})`);await p.click('#it'+i);if(await p.isEnabled('#bBuy'))await p.click('#bBuy');await p.waitForTimeout(80);await p.screenshot({path:`${out}/s-${k}.png`})}
await p.click('#bShut').catch(()=>{});if(await p.isVisible('#menu')){await p.click('#bSolo');await p.click('#lvls button:nth-child(1)');await p.waitForFunction(()=>__kg.s.clock>__kg.s.start);
await p.evaluate(()=>{__kg.fire(-1.5,.02);const s=__kg.s,q=s.P[0].ball;q.x=s.W.cx;q.y=s.W.cy+2;q.vx=0;q.vy=50});await p.waitForTimeout(500);A.equal(await p.evaluate(()=>JSON.parse(localStorage['kg.stats']).holes),20);console.log('hole reward ok, coins',await p.evaluate(()=>localStorage['kg.coins']));await p.waitForTimeout(2300);console.log('toast:',await p.innerText('#msg'))}
console.log('errors',errs);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
