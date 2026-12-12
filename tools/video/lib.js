const { chromium } = require('playwright');
const fs = require('fs');
const CSS = `#demobar{display:none!important}
@media (max-width:519px){.lan.big{aspect-ratio:1/2.25}}
#__tap{position:fixed;left:0;top:0;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;pointer-events:none;z-index:99999;
 background:radial-gradient(circle,rgba(255,214,120,.55) 0,rgba(255,200,90,.25) 45%,rgba(255,200,90,0) 70%);border:2px solid rgba(255,220,140,.9);opacity:0;transform:scale(.6);transition:opacity .18s,transform .18s}
#__tap.on{opacity:1;transform:scale(1)}#__tap.out{opacity:0;transform:scale(1.5);transition:opacity .45s,transform .45s}
::-webkit-scrollbar{display:none}`;
async function setup(opts={}) {
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--autoplay-policy=no-user-gesture-required','--hide-scrollbars','--force-device-scale-factor=2']});
  const c = await b.newContext({viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true,
     locale:opts.locale||'en-US', timezoneId:'America/New_York', serviceWorkers:'block'});
  if (opts.lang) await c.addInitScript(l=>{try{const k='ramadan-deeds-v1';const s=JSON.parse(localStorage.getItem(k)||'{}');}catch(e){}}, opts.lang);
  await c.route(/everyayah\.com/, r=>r.fulfill({path:__dirname+'/silent.mp3', contentType:'audio/mpeg', headers:{'Access-Control-Allow-Origin':'*'}}));
  const p = await c.newPage();
  if (opts.time) await p.clock.install({time:new Date(opts.time)});
  p.on('pageerror', e=>console.log('PAGEERR', e.message));
  await p.goto('http://localhost:8765/index.html');
  await p.addStyleTag({content:CSS});
  await p.evaluate(()=>{const d=document.createElement('div');d.id='__tap';document.body.appendChild(d);
    window.__tapAt=(x,y)=>{const t=document.getElementById('__tap');t.className='';t.style.left=x+'px';t.style.top=y+'px';void t.offsetWidth;t.className='on';setTimeout(()=>t.className='out',260)};
    window.__scroll=(y,ms)=>new Promise(res=>{const se=document.scrollingElement,s0=se.scrollTop,t0=performance.now();const e=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
      const st=()=>{const k=Math.min(1,(performance.now()-t0)/ms);se.scrollTop=s0+(y-s0)*e(k);k<1?requestAnimationFrame(st):res()};requestAnimationFrame(st)});});
  await p.evaluate(()=>{const o=window.toast;if(typeof o==='function'){window.toast=function(m,...a){return o.call(this,String(m).replace(' (sample)',''),...a)}}});
  await p.waitForTimeout(800);
  const cdp = await c.newCDPSession(p);
  return {b,c,p,cdp};
}
async function tap(p, sel, opts={}) {
  const el = typeof sel==='string' ? p.locator(sel).first() : sel;
  await el.scrollIntoViewIfNeeded().catch(()=>{});
  const bb = await el.boundingBox();
  const x = bb.x+bb.width*(opts.fx??0.5), y = bb.y+bb.height*(opts.fy??0.5);
  await p.evaluate(([x,y])=>window.__tapAt(x,y),[x,y]);
  await p.waitForTimeout(140);
  if (opts.real) await p.touchscreen.tap(x,y); else await el.click({force:true});
  await p.waitForTimeout(opts.after??550);
}
async function scrollTo(p, yOrSel, ms=1200, offset=120) {
  let y = yOrSel;
  if (typeof yOrSel==='string') { const bb=await p.locator(yOrSel).first().boundingBox(); const st=await p.evaluate(()=>document.scrollingElement.scrollTop); y=bb.y+st-offset; }
  await p.evaluate(([y,ms])=>window.__scroll(y,ms),[y,ms]);
  await p.waitForTimeout(100);
}
async function record(env, name, fn) {
  const {cdp,p} = env; const frames=[];
  cdp.on('Page.screencastFrame', async f=>{frames.push({ts:f.metadata.timestamp,data:f.data}); try{await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId})}catch(e){}});
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:780,maxHeight:1688,everyNthFrame:1});
  await p.waitForTimeout(300);
  const t0 = Date.now()/1000;
  await fn();
  await p.waitForTimeout(300);
  const t1 = Date.now()/1000;
  await cdp.send('Page.stopScreencast');
  cdp.removeAllListeners('Page.screencastFrame');
  // write 30fps sequence
  const dir = __dirname+'/rec/'+name; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  frames.sort((a,b)=>a.ts-b.ts);
  const start = Math.min(frames[0].ts, t0+0.0), end = t1;
  const n = Math.round((end-start)*30); let j=0;
  const bufs = frames.map(f=>Buffer.from(f.data,'base64'));
  for (let i=0;i<n;i++){ const t=start+i/30; while(j+1<frames.length && frames[j+1].ts<=t) j++; fs.writeFileSync(`${dir}/${String(i).padStart(5,'0')}.jpg`, bufs[j]); }
  console.log(name, 'frames', frames.length, 'out', n, 'dur', (n/30).toFixed(1));
}
module.exports={setup,tap,scrollTo,record};
