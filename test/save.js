// Purchases must survive a reload. Served over http, seeded once.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),A=require('assert');
(async()=>{const srv=http.createServer((q,r)=>{const f=path.join(__dirname,'..',q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.setHeader('content-type',f.endsWith('js')?'text/javascript':'text/html');r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch(),p=await b.newPage();await p.goto('http://localhost:'+srv.address().port);await p.evaluate(()=>{localStorage['kg.coins']='500'});await p.reload();
await p.click('#bShop');await p.click('#it6');await p.click('#bBuy');await p.click('#tabs button:nth-child(2)');await p.click('#it3');await p.click('#bBuy');
const get=()=>p.evaluate(()=>[localStorage['kg.gear'],localStorage['kg.own'],localStorage['kg.coins']].join(' '));const a=await get();await p.reload();const z=await get();console.log(a,'\n'+z,'\n'+await p.innerText('#mCoin'));A.equal(a,z);A(z.includes('ch6')&&z.includes('cl3'));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)})
