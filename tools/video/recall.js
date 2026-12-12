const {setup,tap,scrollTo,record}=require('./lib');
const T='2027-03-05T17:42:00-05:00';
const W=(p,ms)=>p.waitForTimeout(ms);
async function demoEnv(lang){const env=await setup({time:T});const {p}=env;await p.click('#demo');await W(p,3600);return env}
const clips={
 async today_intro(){const env=await demoEnv();const {p}=env;
   await record(env,'today_intro',async()=>{await W(p,5000);await scrollTo(p,380,2600);await W(p,1500);await scrollTo(p,0,2200);await W(p,2500)});return env},
 async deeds(){const env=await demoEnv();const {p}=env;
   await record(env,'deeds',async()=>{await W(p,800);
     await scrollTo(p,'.chip:has-text("Maghrib")',2200,330);await W(p,700);
     await tap(p,'.chip:has-text("Maghrib")',{after:900});
     await tap(p,'.chip:has-text("Isha")',{after:1800});
     await tap(p,'.chip:has-text("Taraweeh")',{after:900});
     await tap(p,'.chip:has-text("Dua before")',{after:900});
     await scrollTo(p,'.chip:has-text("Gave sadaqah")',1400,330);
     await tap(p,'.chip:has-text("Gave sadaqah")',{after:700});
     await tap(p,'.chip:has-text("Act of kindness")',{after:1200});
     await scrollTo(p,'#dpts',2200,250);await W(p,3500);});return env},
 async journey(){const env=await demoEnv();const {p}=env;
   await record(env,'journey',async()=>{await W(p,500);await tap(p,'nav >> text=Journey',{after:2600});
     await scrollTo(p,'h2:has-text("Level")',4200,520);await W(p,1800);await scrollTo(p,'h2:has-text("Badges")',2200,100);await W(p,2600)});return env},
 async iftar(){const env=await demoEnv();const {p}=env;
   await record(env,'iftar',async()=>{await W(p,3500);await tap(p,'#chcity',{after:2400});await scrollTo(p,0,10);await W(p,2500);
     await p.keyboard.press('Escape');await W(p,300);
     const cl=await p.$('.sheet .x, [aria-label=Close]'); if(cl){await tap(p,cl,{after:800})}
     await W(p,2000)});return env},
 async qadr(){const env=await demoEnv();const {p}=env;
   await record(env,'qadr',async()=>{await W(p,600);await scrollTo(p,'.chip:has-text("Prayed qiyam")',2400,420);await W(p,1600);
     await tap(p,'.chip:has-text("Prayed qiyam")',{after:1400});await tap(p,'.chip:has-text("Made the dua")',{after:1600});
     await tap(p,'.chip:has-text("Read Quran at night")',{after:2500})});return env},
 async hadith(){const env=await demoEnv();const {p}=env;
   await record(env,'hadith',async()=>{await W(p,500);await scrollTo(p,'text=Hadith of the day',2200,120);await W(p,2600);
     await tap(p,'text=I did it',{after:1800});
     await scrollTo(p,'#bead',2400,330);await W(p,500);
     for(let i=0;i<9;i++)await tap(p,'#bead',{after:230,real:true});
     await tap(p,'text=Alhamdulillah',{after:600});
     for(let i=0;i<6;i++)await tap(p,'#bead',{after:230,real:true});
     await W(p,1500)});return env},
 async quran(){const env=await demoEnv();const {p}=env;
   await tap(p,'nav >> text=Quran',{after:2500});
   await record(env,'quran',async()=>{await W(p,2400);
     await tap(p,'#rnext',{after:1900});await tap(p,'#rnext',{after:2000});
     await tap(p,'#aplay',{after:2600});
     await tap(p,'#qtoggle',{after:1300});
     await p.selectOption('#rec','Abdurrahmaan_As-Sudais_192kbps',{timeout:3000}).catch(e=>console.log('sel',e.message.slice(0,80)));await W(p,1600);
     await p.selectOption('#rec','MaherAlMuaiqly128kbps',{timeout:3000}).catch(()=>{});await W(p,1400);
     await tap(p,'#qtheme',{after:1800});await tap(p,'#qtoggle',{after:5500});
   });return env},
 async customize(){const env=await demoEnv();const {p}=env;
   await record(env,'customize',async()=>{await W(p,600);await tap(p,'#gear',{after:1300});
     await tap(p,'#cust',{after:1600});
     await tap(p,'[aria-label="Move Deeds checklist up"]',{after:900});
     await tap(p,'[aria-label="Move Deeds checklist up"]',{after:900});
     await tap(p,'[aria-label="Move Deeds checklist up"]',{after:1200});
     await scrollTo(p,0,10);
     const sc=await p.$('.sheet'); if(sc) await p.evaluate(()=>{const s=document.querySelector('.sheet');const e=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;const s0=s.scrollTop,t0=performance.now();const f=()=>{const k=Math.min(1,(performance.now()-t0)/1800);s.scrollTop=s0+500*e(k);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
     await W(p,2600);
     await p.screenshot({path:'cust_dbg.png'});
   });return env},
 async family(){const env=await demoEnv();const {p}=env;
   await record(env,'family',async()=>{await W(p,500);await scrollTo(p,'#fam',2400,90);await W(p,3000);
     await tap(p,'[data-fam="d3"]',{after:1500});
     await p.screenshot({path:'fam_dbg.png'});
     const c=p.locator('[data-cheer="2"]').first(); if(await c.count()) await tap(p,c,{after:2600}); else await W(p,1500);
     await scrollTo(p,'.bar',1600,420);await W(p,2400);
     await tap(p,'#gocircle',{after:3800});await scrollTo(p,300,1800);await W(p,2000)});return env},
 async recap(){const env=await demoEnv();const {p}=env;
   await record(env,'recap',async()=>{await W(p,500);await tap(p,'nav >> text=Recap',{after:2200});
     for(let i=0;i<4;i++)await tap(p,'#rcn',{after:1500});
     await tap(p,'#share2',{after:3500});await W(p,1500)});return env},
};
(async()=>{const names=process.argv.slice(2);for(const n of (names.length?names:Object.keys(clips))){try{const env=await clips[n]();await env.b.close()}catch(e){console.log('FAIL',n,e.message)}}})();
