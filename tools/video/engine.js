(function(){
const $=s=>document.querySelector(s);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const eo=t=>1-Math.pow(1-t,3), eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, eback=t=>{const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const lerp=(a,b,k)=>a+(b-a)*k;
const FPS=30;
const fr=(clip,lt)=>{const n=(window.MAN&&MAN[clip])||1;const i=clamp(Math.floor(lt*FPS),0,n-1);return `rec/${clip}/${String(i).padStart(5,'0')}.jpg`};

/* ---------- background ---------- */
const cv=$('#bg'),cx=cv.getContext('2d');
let seed=42;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const STARS=Array.from({length:520},()=>({x:rnd()*1920,y:rnd()*1080,r:rnd()*1.3+.25,p:rnd()*6.28,s:.4+rnd()*1.6,g:rnd()<.12}));
const DUST=Array.from({length:70},()=>({x:rnd()*1920,y:rnd()*1080,r:rnd()*2.2+.6,v:6+rnd()*14,p:rnd()*6.28,a:.15+rnd()*.35}));
function drawBg(t,mood){
  const g=cx.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#090720');g.addColorStop(.55,'#130e38');g.addColorStop(1,'#1d1350');
  cx.fillStyle=g;cx.fillRect(0,0,1920,1080);
  const rg=cx.createRadialGradient(1500,180,0,1500,180,900);rg.addColorStop(0,'rgba(120,90,220,.20)');rg.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=rg;cx.fillRect(0,0,1920,1080);
  const rg2=cx.createRadialGradient(420,1150,0,420,1150,900);rg2.addColorStop(0,'rgba(255,170,80,.10)');rg2.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=rg2;cx.fillRect(0,0,1920,1080);
  for(const s of STARS){const a=.35+.65*(.5+.5*Math.sin(t*s.s+s.p));cx.globalAlpha=a*(s.g?.95:.75);cx.fillStyle=s.g?'#ffe3a6':'#e9e4ff';cx.beginPath();cx.arc((s.x-t*2)%1920+(s.x-t*2<0?1920:0),s.y,s.r,0,6.283);cx.fill()}
  cx.globalAlpha=1;
  for(const d of DUST){let y=(d.y-t*d.v)%1080;if(y<0)y+=1080;const x=d.x+Math.sin(t*.5+d.p)*18;const a=d.a*(.6+.4*Math.sin(t*1.3+d.p));
    const gg=cx.createRadialGradient(x,y,0,x,y,d.r*4);gg.addColorStop(0,`rgba(255,210,130,${a})`);gg.addColorStop(1,'rgba(255,210,130,0)');cx.fillStyle=gg;cx.beginPath();cx.arc(x,y,d.r*4,0,6.283);cx.fill()}
  // shooting stars
  for(const st of [4.2,61,129,176,212]){const k=(t-st)/1.1;if(k>0&&k<1){const x0=300+((st*97)%900),y0=80+((st*53)%200);const x=x0+k*520,y=y0+k*190;const gr=cx.createLinearGradient(x-160,y-58,x,y);gr.addColorStop(0,'rgba(255,240,200,0)');gr.addColorStop(1,`rgba(255,240,200,${.9*(1-k)})`);cx.strokeStyle=gr;cx.lineWidth=2;cx.beginPath();cx.moveTo(x-160,y-58);cx.lineTo(x,y);cx.stroke()}}
  // vignette
  const vg=cx.createRadialGradient(960,540,500,960,540,1200);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');cx.fillStyle=vg;cx.fillRect(0,0,1920,1080);
  $('#ptr').setAttribute('transform',`translate(${(t*6)%120} ${(t*3)%120})`);
}

/* ---------- shared svg bits ---------- */
const lanternSVG=(lit,w=60)=>{const h=w*2.2;const f=lit?'url(#lg)':'#2e2560';return `<svg width="${w*2}" height="${h+40}" viewBox="${-w} -40 ${w*2} ${h+40}" style="overflow:visible"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".6" stop-color="#ffc85a"/><stop offset="1" stop-color="#e09a2e"/></linearGradient><radialGradient id="lgl"><stop offset="0" stop-color="rgba(255,200,100,.55)"/><stop offset="1" stop-color="rgba(255,200,100,0)"/></radialGradient></defs>
 <circle class="glow" cx="0" cy="${h*.5}" r="${w*1.6}" fill="url(#lgl)" opacity="${lit?1:0}"/>
 <path d="M0 -40V0" stroke="#7a6ab8" stroke-width="1.5"/><rect x="${-w*.18}" y="0" width="${w*.36}" height="${w*.22}" rx="3" fill="#c9922f"/>
 <path class="body" d="M${-w*.4} ${w*.22} L${w*.4} ${w*.22} L${w*.5} ${h*.3} L${w*.38} ${h*.82} L${-w*.38} ${h*.82} L${-w*.5} ${h*.3}Z" fill="${f}" stroke="#d9a440" stroke-width="2.5"/>
 <path d="M${-w*.25} ${w*.22}V${h*.82}M${w*.25} ${w*.22}V${h*.82}M${-w*.5} ${h*.3}H${w*.5}M${-w*.44} ${h*.58}H${w*.44}" stroke="#d9a440" stroke-width="1.6" opacity=".8"/>
 <path d="M${-w*.3} ${h*.82}L${w*.3} ${h*.82}L0 ${h}Z" fill="#c9922f"/></svg>`};
const crescentSVG=(sz)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 200 200" style="overflow:visible"><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c9"/><stop offset=".5" stop-color="#ffcf6e"/><stop offset="1" stop-color="#d98d2b"/></linearGradient><filter id="cgl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter></defs>
 <path class="cglow" d="M130 20 A85 85 0 1 0 180 150 A68 68 0 1 1 130 20Z" fill="#ffc35a" filter="url(#cgl)" opacity=".7"/>
 <path class="cfill" d="M130 20 A85 85 0 1 0 180 150 A68 68 0 1 1 130 20Z" fill="url(#cg)"/>
 <path class="cline" d="M130 20 A85 85 0 1 0 180 150 A68 68 0 1 1 130 20Z" fill="none" stroke="#ffe3a0" stroke-width="2.5" stroke-dasharray="900" stroke-dashoffset="900"/>
 <path d="M168 40 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" class="cstar" fill="#fff1c4"/></svg>`;

/* ---------- full-screen scenes ---------- */
const full=$('#full');let fullId=null;
function setFull(id,html){if(fullId!==id){full.innerHTML=html;fullId=id}}
function st(el,o,ty=0,blur=0,sc=1,tx=0){if(!el)return;el.style.opacity=o;el.style.transform=`translate(${tx}px,${ty}px) scale(${sc})`;el.style.filter=blur>0.05?`blur(${blur}px)`:'none'}
function inOut(lt,a,dur,inD=.8,outD=.6){const i=eo(seg(lt,a,a+inD)),o=1-seg(lt,dur-outD,dur);return [i*o,i,o]}
const SC={
 cold(lt,d){
  setFull('cold',`<div id="clan" class="layer">${[180,420,1500,1740,700,1220].map((x,i)=>`<div class="lan" data-i="${i}" style="left:${x-60}px;top:${-30+(i%2)*40+(i>3?-60:0)}px">${lanternSVG(true,i>3?34:48)}</div>`).join('')}</div>
   <div class="center" id="cmoon" style="top:110px">${crescentSVG(190)}</div>
   <div class="center big gold" id="ctitle" style="top:330px;font-size:150px;line-height:1.1">Ramadan Deeds</div>
   <div class="center ar gold" id="car" style="top:520px;font-size:76px" dir="rtl">أعمال رمضان</div>
   <div class="center" id="ctag" style="top:655px;font-size:32px;font-weight:300;color:#e3dcf7;letter-spacing:.04em">Track your deeds <span style="color:#ffcf7a">·</span> Light your nights <span style="color:#ffcf7a">·</span> Race to good, together</div>
   <div id="cfoot" style="position:absolute;left:72px;bottom:56px;font-size:18px;color:#9d93c9;letter-spacing:.08em">Real app screens, recorded with the app's built-in sample month</div>`);
  const out=1-seg(lt,d-.9,d);
  document.querySelectorAll('#clan .lan').forEach(e=>{const i=+e.dataset.i;const k=eo(seg(lt,.2+i*.18,1.6+i*.18));e.style.opacity=k*out;e.style.transform=`translateY(${(1-k)*-160}px) rotate(${Math.sin(lt*1.1+i)*3}deg)`;e.style.transformOrigin='50% 0'});
  const m=$('#cmoon');st(m,eo(seg(lt,.3,1.2))*out,(1-eo(seg(lt,.3,2)))*30,0,1+(1-out)*.1);
  const cl=m.querySelector('.cline');cl.setAttribute('stroke-dashoffset',900*(1-eio(seg(lt,.4,2.4))));
  m.querySelector('.cfill').setAttribute('opacity',eo(seg(lt,1.8,3)));m.querySelector('.cglow').setAttribute('opacity',.7*eo(seg(lt,2,3.4))*(.8+.2*Math.sin(lt*2)));
  const ti=$('#ctitle'),k=eo(seg(lt,2.0,3.6));st(ti,k*out,(1-k)*24,(1-k)*16,1+(1-out)*.06);ti.style.letterSpacing=`${(1-k)*.35}em`;
  const a=eo(seg(lt,3.0,4.2));st($('#car'),a*out,(1-a)*20,(1-a)*10);
  const g=eo(seg(lt,4.0,5.2));st($('#ctag'),g*out,(1-g)*20,(1-g)*8);
  st($('#cfoot'),eo(seg(lt,5,6))*out*.9);
  return {fade:1-seg(lt,0,1.2)};
 },
 problem(lt,d){
  const lines=[['Night 1.',' Big intentions.'],['Night 10.',' The plan starts to fade.'],['','Prayers slip. The Quran goal slips.'],['','And everyone fights the same battle, alone.']];
  setFull('problem',`<div id="plan" class="layer">${Array.from({length:10},(_,i)=>`<div class="lan" data-i="${i}" style="left:${170+i*160-48}px;top:${70+Math.sin(i*1.3)*14}px">${lanternSVG(true,40)}</div>`).join('')}</div>
   ${lines.map((l,i)=>`<div class="pl big" data-i="${i}" style="position:absolute;left:160px;top:${400+i*104}px;font-size:66px;white-space:nowrap"><span class="gold">${l[0]}</span>${l[1]}</div>`).join('')}
   <div id="pbetter" class="center big" style="top:470px;font-size:96px"><span class="gold">There is a better way.</span></div>`);
  const at=[.4,3.4,6.6,9.4];const fadeAll=1-seg(lt,11.8,12.5);
  document.querySelectorAll('.pl').forEach(e=>{const i=+e.dataset.i,k=eo(seg(lt,at[i],at[i]+.8));const dim=i<3?(1-.62*seg(lt,at[i+1],at[i+1]+.6)):1;st(e,k*dim*fadeAll,(1-k)*28,(1-k)*12,1,(1-k)*-20)});
  document.querySelectorAll('#plan .lan').forEach(e=>{const i=+e.dataset.i;const ent=eo(seg(lt,i*.06,.9+i*.06));const off=seg(lt,3.6+i*.55,4.3+i*.55);
    e.style.opacity=ent*(1-.72*off)*(1-seg(lt,12.6,13.4));e.style.transform=`translateY(${(1-ent)*-120}px) rotate(${Math.sin(lt*1.2+i)*3}deg)`;e.style.transformOrigin='50% 0';
    e.querySelector('.glow').setAttribute('opacity',1-off);e.querySelector('.body').setAttribute('fill',off>.5?'#2e2560':'url(#lg)')});
  const b=eo(seg(lt,12.2,13));st($('#pbetter'),b*(1-seg(lt,13.3,d)),(1-b)*20,(1-b)*14,1+.04*seg(lt,12.2,d));
  return {};
 },
 famtitle(lt,d){
  const ppl=[['You',.95,'#ffb547'],['Mum',.9,'#ffb547'],['Dad',.12,'#3fd6c2'],['Yusuf',.55,'#3fd6c2'],['Sara',.8,'#ffb547']];
  setFull('famtitle',`<div class="center big" id="ft1" style="top:250px;font-size:92px">Ramadan is better</div><div class="center big gold" id="ft2" style="top:360px;font-size:130px">together.</div>
   <div id="rings" style="position:absolute;left:0;right:0;top:600px;display:flex;justify-content:center;gap:56px">${ppl.map((p,i)=>`<div class="rg" data-i="${i}" style="text-align:center;width:130px"><svg width="120" height="120" viewBox="0 0 62 62"><circle cx="31" cy="31" r="27" fill="#2a2160" stroke="#352a6b" stroke-width="4"/><circle class="arc" data-f="${p[1]}" cx="31" cy="31" r="27" fill="none" stroke="${p[2]}" stroke-width="4" stroke-linecap="round" stroke-dasharray="169.6" stroke-dashoffset="169.6" transform="rotate(-90 31 31)"/><text x="31" y="37" text-anchor="middle" font-size="17" font-family="Reem Kufi" fill="#f4efe2">${p[0][0]}</text></svg><div style="font-size:26px;margin-top:10px">${p[0]}</div></div>`).join('')}</div>`);
  const o=1-seg(lt,d-.5,d);const a=eo(seg(lt,0,.7)),b=eo(seg(lt,.35,1.1));st($('#ft1'),a*o,(1-a)*24,(1-a)*10);st($('#ft2'),b*o,(1-b)*24,(1-b)*14,1+.03*seg(lt,0,d));
  document.querySelectorAll('.rg').forEach(e=>{const i=+e.dataset.i,k=eback(seg(lt,.7+i*.12,1.3+i*.12));st(e,clamp(k)*o,(1-k)*40);const arc=e.querySelector('.arc');arc.setAttribute('stroke-dashoffset',169.6*(1-(+arc.dataset.f)*eo(seg(lt,1.1+i*.12,2.4+i*.12))))});
  return {};
 },
 langs(lt,d){
  const L=[['en','English',0],['ar','العربية',1],['es','Español',0],['fr','Français',0],['ur','اردو',1],['ru','Русский',0]];
  setFull('langs',`<div id="lcap" style="position:absolute;left:120px;top:120px"><div class="k" style="font-size:22px;letter-spacing:.32em;text-transform:uppercase;color:#ffcf7a">Six languages</div><div class="big" style="font-size:70px;margin-top:10px">Speaks your family's language.</div></div>
   ${L.map((l,i)=>`<div class="fan" data-i="${i}" data-rtl="${l[2]}" style="left:${70+i*205}px;top:320px"><img src="stills/lang_${l[0]}.png"><div class="lb"><div style="${l[2]?'font-family:Amiri;font-size:34px;line-height:1':''}">${l[1]}</div>${l[2]?'<div class="rtl">RIGHT TO LEFT</div>':''}</div></div>`).join('')}`);
  const o=1-seg(lt,d-.6,d);const c=eo(seg(lt,0,.8));st($('#lcap'),c*o,(1-c)*24,(1-c)*10);
  document.querySelectorAll('.fan').forEach(e=>{const i=+e.dataset.i,k=eback(seg(lt,.3+i*.16,1.2+i*.16));const rtl=e.dataset.rtl==='1';const lift=rtl?eo(seg(lt,6.2,7.2)):0;const dim=rtl?1:1-.35*eo(seg(lt,6.2,7.2))*(1-seg(lt,10.5,11.3));
    e.style.opacity=clamp(k)*o*dim;e.style.transform=`translateY(${(1-k)*160-lift*28+Math.sin(lt*1.2+i)*4}px) rotate(${(i-2.5)*1.6*(1-lift)}deg) scale(${1+lift*.06})`;
    e.style.boxShadow=`0 0 0 1.2px rgba(255,215,140,${.5+lift*.5}),0 30px 60px rgba(0,0,0,.6),0 0 ${lift*80}px rgba(255,190,90,${lift*.45})`;
    const lb=e.querySelector('.lb');lb.style.opacity=eo(seg(lt,1.4+i*.16,2.2+i*.16))});
  return {};
 },
 install(lt,d){
  setFull('install',`<div id="iic" style="position:absolute;left:250px;top:300px;width:420px;height:420px"><div id="irays" style="position:absolute;inset:-260px;background:repeating-conic-gradient(from 0deg,rgba(255,205,120,.10) 0deg 6deg,rgba(0,0,0,0) 6deg 18deg);border-radius:50%;-webkit-mask:radial-gradient(circle,#000 20%,transparent 68%)"></div><img src="app/icon-512.png" style="position:absolute;inset:0;width:420px;height:420px;border-radius:96px;box-shadow:0 0 0 2px rgba(255,214,140,.7),0 40px 90px rgba(0,0,0,.6),0 0 140px rgba(255,190,90,.35)"></div>`);
  const o=1-seg(lt,d-.7,d);const k=eback(seg(lt,.1,1.1));const ic=$('#iic');ic.style.opacity=clamp(k*2)*o;ic.style.transform=`scale(${.6+.4*k}) translateY(${Math.sin(lt*1.4)*8}px)`;
  $('#irays').style.transform=`rotate(${lt*8}deg)`;$('#irays').style.opacity=eo(seg(lt,.6,1.8));
  return {};
 },
 impact(lt,d){
  const N=[[5,'daily prayers'],[30,'nights'],[604,'Quran pages'],[6,'languages'],[1,'family']];
  setFull('impact',`<div id="ik" style="position:absolute;left:160px;top:150px;font-size:22px;letter-spacing:.32em;text-transform:uppercase;color:#ffcf7a">The impact</div>
   <div style="position:absolute;left:160px;top:215px;display:flex;gap:70px">${N.map((n,i)=>`<div class="nm" data-i="${i}" data-v="${n[0]}"><div class="big gold v" style="font-size:118px;line-height:1">0</div><div style="font-size:26px;color:#d9d3ef;margin-top:6px">${n[1]}</div></div>`).join('')}</div>
   <div id="iq" style="position:absolute;left:160px;top:520px;width:1180px"><div class="big" style="font-size:58px;line-height:1.2">Small deeds. Every day. <span class="gold">Together.</span></div>
   <div style="margin-top:34px;font-size:32px;font-weight:300;line-height:1.5;color:#e3dcf7;font-style:italic">“The most beloved of deeds to Allah are those done consistently, even if they are small.”</div>
   <div style="margin-top:12px;font-size:20px;color:#a99fd6;letter-spacing:.06em">Sahih al-Bukhari 6464 · Sahih Muslim 783</div></div>`);
  const o=1-seg(lt,d-.7,d);st($('#ik'),eo(seg(lt,0,.6))*o);
  document.querySelectorAll('.nm').forEach(e=>{const i=+e.dataset.i,v=+e.dataset.v,k=eo(seg(lt,.3+i*.35,1.1+i*.35));st(e,k*o,(1-k)*30,(1-k)*10);e.querySelector('.v').textContent=Math.round(v*eo(seg(lt,.3+i*.35,1.9+i*.35)))});
  const q=$('#iq');const ch=q.children;[[ch[0],4.2],[ch[1],5.6],[ch[2],6.4]].forEach(([el,a])=>{const k=eo(seg(lt,a,a+.9));st(el,k*o,(1-k)*22,(1-k)*10)});q.style.opacity=1;
  return {};
 },
 close(lt,d){
  setFull('close',`<div class="center" id="xm" style="top:110px">${crescentSVG(150)}</div>
   <div class="center" id="xi" style="top:300px"><img src="app/icon-512.png" style="width:150px;height:150px;border-radius:36px;box-shadow:0 0 0 2px rgba(255,214,140,.7),0 0 90px rgba(255,190,90,.35)"></div>
   <div class="center big gold" id="xt" style="top:470px;font-size:120px">Ramadan Deeds</div>
   <div class="center" id="xs" style="top:640px;font-size:36px;font-weight:300;color:#e3dcf7">May Allah accept from all of us.</div>
   <div class="center ar gold" id="xa" style="top:705px;font-size:62px" dir="rtl">تقبّل الله منّا ومنكم</div>`);
  const m=$('#xm');m.querySelector('.cline').setAttribute('stroke-dashoffset',0);m.querySelector('.cglow').setAttribute('opacity',.6+.2*Math.sin(lt*2));
  [['#xm',0],['#xi',.4],['#xt',.8],['#xs',1.8],['#xa',2.4]].forEach(([s,a])=>{const k=eo(seg(lt,a,a+1));st($(s),k,(1-k)*26,(1-k)*12)});
  return {fade:seg(lt,d-1.6,d)};
 },
};

/* ---------- phone ---------- */
const pw=$('#phoneWrap');
pw.innerHTML=`<div class="phone" id="ph"><div class="scr"><img id="imA"><img id="imB"></div><div class="island"></div><div class="glare"></div></div>`;
const ph=$('#ph'),imA=$('#imA'),imB=$('#imB'),halo=$('#halo');
const CAP=$('#cap');let capKey=null;
function buildCap(c){
  const words=c.h.split(' ').map(w=>`<span class="w">${w}</span>`).join(' ');
  CAP.innerHTML=`<div class="k">${c.k}</div><div class="h">${words}</div><div class="b">${c.b}</div>${c.chips?`<div class="chips">${c.chips.map(x=>`<span class="chip">${x}</span>`).join('')}</div>`:''}`;
  CAP.style.top=(c.top||250)+'px';
}
function animCap(lt,dur){ // lt local to caption, dur its life
  const out=seg(lt,dur-.55,dur);const oo=1-eio(out);
  const k=CAP.querySelector('.k');const kk=eo(seg(lt,.15,.8));st(k,kk*oo,(1-kk)*16-out*14,(1-kk)*6);
  CAP.querySelectorAll('.h .w').forEach((w,i)=>{const a=eo(seg(lt,.3+i*.07,1.0+i*.07));st(w,a*oo,(1-a)*34-out*18,(1-a)*14)});
  const b=CAP.querySelector('.b');const bb=eo(seg(lt,.75,1.5));st(b,bb*oo,(1-bb)*20-out*14,(1-bb)*8);
  CAP.querySelectorAll('.chip').forEach((c,i)=>{const a=eback(seg(lt,1.2+i*.12,1.8+i*.12));st(c,clamp(a)*oo,(1-a)*18-out*10,0,.9+.1*a)});
}
const COL=$('#callouts');
function poseCss(p,extra){return `translate(${p.x-224}px,${p.y-466+(extra.ty||0)}px) perspective(2200px) rotateY(${p.ry}deg) rotateZ(${p.rz||0}deg) scale(${p.s*(extra.sc||1)})`}

/* ---------- chapter ---------- */
const CH=$('#chap');
window.renderAt=async function(t){
  const SCN=window.SCENES;let i=SCN.findIndex(s=>t>=s.start&&t<s.start+s.dur);if(i<0)i=SCN.length-1;
  const s=SCN[i],lt=t-s.start,prev=SCN[i-1],next=SCN[i+1];
  drawBg(t);
  let fade=0;const waits=[];
  // full scenes
  if(s.kind!=='phone'&&SC[s.kind]){full.style.display='block';const r=SC[s.kind](lt,s.dur)||{};if(r.fade!=null)fade=r.fade}else{full.style.display='none';fullId=null}
  // phone
  if(s.kind==='phone'){
    pw.style.display='block';halo.style.display='block';
    const prevPhone=prev&&prev.kind==='phone',nextPhone=next&&next.kind==='phone';
    let p={...s.pose};
    if(prevPhone){const k=eio(seg(lt,0,1.1));for(const key of ['x','y','s','ry','rz'])p[key]=lerp(prev.pose[key]||0,s.pose[key]||0,k)}
    let ty=0,op=1,sc=1;
    if(!prevPhone){const k=eo(seg(lt,0,1.2));ty=(1-k)*700;p.ry=s.pose.ry+(1-k)*-25;op=seg(lt,0,.5);sc=.92+.08*k}
    if(!nextPhone){const k=eio(seg(lt,s.dur-.8,s.dur));ty+=k*80;op*=1-k;sc*=1-.05*k}
    p.y+=Math.sin(t*.9)*6;p.ry+=Math.sin(t*.45)*1.2;
    ph.style.transform=poseCss(p,{ty,sc});ph.style.opacity=op;
    halo.style.left=(p.x-450)+'px';halo.style.top=(p.y-450+ty)+'px';halo.style.opacity=op*(.85+.15*Math.sin(t*1.3));
    // screen content
    const srcA=fr(s.clip,lt+s.off);
    let xf=0,srcB=null;
    if(prevPhone&&lt<.6){xf=1-eio(seg(lt,0,.6));srcB=fr(prev.clip,prev.dur+lt+prev.off)}
    if(imA.getAttribute('src')!==srcA){imA.setAttribute('src',srcA);waits.push(imA.decode().catch(()=>{}))}
    if(srcB){if(imB.getAttribute('src')!==srcB){imB.setAttribute('src',srcB);waits.push(imB.decode().catch(()=>{}))}imB.style.display='block';imB.style.opacity=xf}else imB.style.display='none';
    // captions
    const caps=s.caps||(s.cap?[{at:0,...s.cap}]:[]);
    let ci=-1;caps.forEach((c,j)=>{if(lt>=c.at)ci=j});
    if(ci>=0){const c=caps[ci],key=s.id+ci;if(capKey!==key){buildCap(c);capKey=key}
      const cend=(caps[ci+1]?caps[ci+1].at:s.dur);
      // keep caption across nothing; exit at end
      CAP.style.display='block';animCap(lt-c.at,cend-c.at)}
    // callouts
    COL.innerHTML='';
    (s.callouts||[]).forEach(c=>{if(lt<c.a||lt>c.b)return;const [x,y,w,h]=c.src,[dx,dy,dw]=c.dst;const sc2=dw/w;const k=eback(seg(lt,c.a,c.a+.6)),o=1-seg(lt,c.b-.4,c.b);
      const d=document.createElement('div');d.className='callout';d.style.cssText=`left:${dx}px;top:${dy}px;width:${dw}px;height:${h*sc2}px;opacity:${clamp(k)*o};transform:scale(${.85+.15*k});transform-origin:0 50%`;
      const im=document.createElement('img');im.src=srcA;im.style.width=(390*sc2)+'px';im.style.transform=`translate(${-x*sc2}px,${-y*sc2}px)`;d.appendChild(im);COL.appendChild(d);waits.push(im.decode().catch(()=>{}))});
  }else{pw.style.display='none';halo.style.display='none';COL.innerHTML='';
    if(s.cap){const key=s.id;if(capKey!==key){buildCap({...s.cap,top:s.cap.top||300});capKey=key}CAP.style.display='block';animCap(lt-.6,s.dur-.6)}else{CAP.style.display='none';capKey=null}}
  if(s.kind==='install'){CAP.style.left='860px'}else{CAP.style.left='960px'}
  // chapter label
  if(s.chap){const [n,name]=s.chap;const k=seg(t,9,10);CH.innerHTML=`<b>0${n}</b><i><u style="width:${n/7*100}%"></u></i><span>${name}</span>`;CH.style.opacity=k*(s.kind==='famtitle'?.0:1)}else CH.style.opacity=0;
  $('#brand').style.opacity=(s.kind==='cold'||s.kind==='close')?0:eo(seg(t,9,10.5));
  $('#fade').style.opacity=fade;
  await Promise.all(waits);
};
window.READY=(async()=>{await document.fonts.load('600 40px "Reem Kufi"');await document.fonts.load('300 40px "Readex Pro"');await document.fonts.load('500 40px "Readex Pro"');await document.fonts.load('700 40px "Amiri"');await document.fonts.ready;return true})();
if(location.hash==='#safe')$('#safe').style.display='block';
})();
