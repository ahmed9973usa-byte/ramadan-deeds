const {setup,tap}=require('./lib');
(async()=>{
 for (const l of ['en','ar','es','fr','ur','ru']) {
  const env=await setup({time:'2027-03-05T17:42:00-05:00'}); const {p}=env;
  await p.click('#demo'); await p.waitForTimeout(3600);
  await p.click('#gear'); await p.waitForTimeout(600);
  await p.selectOption('#lang', l); await p.waitForTimeout(800);
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  const x = await p.$('#modal .x, #modal [aria-label="Close"], [data-close]'); 
  await p.evaluate(()=>{const m=document.querySelector('#modal'); if(m && getComputedStyle(m).display!=='none'){ const b=[...m.querySelectorAll('button')].find(b=>/close|done|✕|×|إغلاق/i.test(b.textContent+b.getAttribute('aria-label'))); if(b) b.click(); }});
  await p.waitForTimeout(3500);
  await p.screenshot({path:`stills/lang_${l}.png`});
  await p.evaluate(()=>window.scrollTo(0,520)); await p.waitForTimeout(600);
  await p.screenshot({path:`stills/lang_${l}_b.png`});
  await env.b.close();
 }
})();
