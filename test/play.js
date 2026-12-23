// Four pages joined through a mock room: plays a whole course, checks scores agree, takes screenshots.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'..'),out=process.argv[2];
const mock=()=>{const id=Math.random().toString(36).slice(2),ch=new BroadcastChannel('r'),ps=new Map();let mine={},cb=[];
 const mk=(peer,pr)=>({peer,by:null,isMe:peer===id,sameTab:peer===id,kind:'viewer',guest:false,presence:pr,updatedAt:0});
 const fire=()=>cb.forEach(f=>f({peers:room.peers(),joined:[],left:[],updated:[]}));
 ch.onmessage=e=>{const m=e.data;if(m.bye)ps.delete(m.id);else{const n=!ps.has(m.id);ps.set(m.id,m.p);if(n)ch.postMessage({id,p:mine})}fire()};
 const room={peers:()=>[mk(id,mine),...[...ps].map(([k,p])=>mk(k,p))],onPeers(f){cb.push(f);setTimeout(fire)},onConnection(f){setTimeout(()=>f(true))},
  presence(p){mine={...mine,...p};for(const k in mine)if(mine[k]===null)delete mine[k];if(JSON.stringify(mine).length>4000)throw Error('big');setTimeout(()=>{ch.postMessage({id,p:mine});fire()},20);return Promise.resolve()}};
 addEventListener('pagehide',()=>ch.postMessage({id,bye:1}));setTimeout(()=>ch.postMessage({id,p:mine}));window.claude={use:async n=>n==='room'?room:null}};
(async()=>{const srv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.setHeader('content-type',f.endsWith('js')?'text/javascript':'text/html');r.end(fs.readFileSync(f))}).listen(0);
 const url='http://localhost:'+srv.address().port,b=await chromium.launch(),errs=[];
 const S=(p,f)=>p.evaluate(f),shot=(p,n)=>p.screenshot({path:`${out}/${n}.png`});
 if(!process.env.ALL){ const cx=await b.newContext({viewport:{width:844,height:390},hasTouch:true}),pg=[];await cx.addInitScript(mock);const all=()=>{localStorage['kg.lv']=JSON.stringify(Object.fromEntries(Array.from({length:12},(_,i)=>[i,Array(9).fill(7)])))};await cx.addInitScript(all);
 for(let i=0;i<4;i++){const p=await cx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);pg.push(p)}
 await pg[0].waitForTimeout(500);await shot(pg[0],'menu-land');
 for(let i=0;i<4;i++){await pg[i].bringToFront();await pg[i].fill('#nick',['Ada','Bo','Cia','Dan'][i]);await pg[i].click('#bNet')}
 await pg[0].waitForTimeout(300);console.log('lobby:',await S(pg[0],()=>document.querySelector('#sPl').innerText.replace(/\n/g,' ')));await shot(pg[0],'lobby');
 if(process.env.CUP){await pg[0].click('#sTabs button:nth-child(2)');await pg[0].waitForTimeout(100);await shot(pg[0],'lobby-cup')}else{await pg[0].click('text=Regler');await pg[0].click('text=Kaos')}await pg[0].click('#bStart');await pg[0].waitForTimeout(500);
 console.log('in game:',await Promise.all(pg.map(p=>S(p,()=>__kg.s.screen+__kg.s.P.length))));
 if(!process.env.CUP){await pg[0].waitForTimeout(100);console.log('kaos:',await S(pg[0],()=>document.querySelector('#bSab').innerText));await pg[0].click('#bSab');await pg[1].bringToFront();await pg[1].waitForTimeout(500);console.log('Bo sees:',await S(pg[1],()=>document.querySelector('#msg').innerText));await shot(pg[1],'sab')}
 // a real drag on the first hole
 await pg[0].bringToFront();await pg[0].waitForTimeout(2500);await pg[0].mouse.move(500,200);await pg[0].mouse.down();await pg[0].mouse.move(395,290,{steps:5});await pg[0].waitForTimeout(500);await shot(pg[0],'aim');await pg[0].mouse.up();await pg[0].waitForTimeout(300);
 console.log('after drag strokes',await S(pg[0],()=>__kg.s.P[0].st),'seen by Bo:',await S(pg[1],()=>__kg.s.P.map(q=>q.name+q.st).join()));await shot(pg[0],'fly');
 // late joiner / reload
 await pg[3].reload();await pg[3].waitForTimeout(300);await pg[3].click('#bNet');await pg[3].waitForTimeout(300);console.log('rejoin:',await S(pg[3],()=>__kg.s.screen+__kg.s.P.length));
 for(let h=0;h<+(process.env.H||3);h++){
  for(let i=0;i<4;i++){await pg[i].bringToFront();await pg[i].waitForFunction(h=>__kg.s.G.hole===h&&__kg.s.clock>__kg.s.start&&__kg.s.P[0].ball.rest,h,{timeout:40000});
   if(!(await S(pg[i],()=>__kg.s.P[0].done)))await pg[i].evaluate(k=>{const s=__kg.s,q=s.P[0];for(let n=0;n<=k;n++){} q.st+=k;__kg.fire(-1.5,.02);q.ball.x=s.W.cx;q.ball.y=s.W.cy+2;q.ball.vx=0;q.ball.vy=50},i);
   await pg[i].waitForFunction(()=>__kg.s.P[0].done);await pg[i].waitForTimeout(150)}
  for(const p of pg){await p.bringToFront();await p.waitForFunction(()=>__kg.s.screen==='board',null,{timeout:9000})}
  const sc=await Promise.all(pg.map(p=>S(p,()=>document.querySelector('#oL').innerText.replace(/\s+/g,' '))));console.log('hole',h+1,sc[0],new Set(sc).size===1?'agree':'DISAGREE '+sc.join('|'));
  if(h==0)await shot(pg[3],'board');await pg[h%4].bringToFront();await pg[h%4].click('#bNext');await pg[h%4].waitForTimeout(200)}
 if(process.env.H==='9'){for(const p of pg){await p.bringToFront();await p.waitForTimeout(80)}console.log('final:',await Promise.all(pg.map(p=>S(p,()=>document.querySelector('#oT').innerText))));
 await pg[1].click('#bNext');await pg[1].waitForTimeout(300);console.log('new round lobby:',await S(pg[1],()=>__kg.s.screen));await pg[1].click('#bStart');await pg[1].waitForTimeout(400);console.log('restart:',await Promise.all(pg.map(p=>S(p,()=>__kg.s.screen+__kg.s.G.hole))));}
 // portrait, no room
 const c2=await b.newContext({viewport:{width:390,height:844},hasTouch:true});await c2.addInitScript(all);const p=await c2.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.waitForTimeout(500);await shot(p,'menu-port');
 await p.click('#bNet');await p.waitForTimeout(200);console.log('no room:',await S(p,()=>document.querySelector('#sInfo').innerText));await p.click('#bBack');
 await p.click('#bLoc');if(process.env.CUP)await shot(p,'port-setup');await p.click('text=Nattskogen');await p.click('#nums button:nth-child(3)');await p.click('#bStart');await p.waitForTimeout(700);await shot(p,'port-over');await p.waitForTimeout(2200);
 await p.mouse.move(200,400);await p.mouse.down();await p.mouse.move(120,470,{steps:4});await p.waitForTimeout(500);await shot(p,'port-aim');await p.mouse.up();await p.waitForTimeout(100);await p.waitForFunction(()=>__kg.s.P[0].ball.rest,null,{timeout:25000});console.log('turn passes to',await S(p,()=>__kg.s.cur));
 }
 console.log('errors',errs);await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
