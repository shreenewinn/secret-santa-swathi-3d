'use strict';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const state={gate:false,pullOpened:false,pullRevealed:false,scratchRevealed:false,giftOpened:false,spins:0,spinning:false,won:false,unlocked:false,afterGate:null,rotation:0};
const experience=$('experience'),gate=$('gate'),voucherDialog=$('voucherDialog'),scratchPanel=$('scratchPanel'),scratchCanvas=$('scratchCanvas');
const scratchContext=scratchCanvas.getContext('2d',{willReadFrequently:true});
const wait=ms=>new Promise(r=>setTimeout(r,reduced?30:ms));
const scrollToSection=(id)=>$(id).scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
const setLock=()=>document.body.classList.toggle('locked',!state.gate||voucherDialog.open||!$('failure').hidden);
const show=(el)=>el.hidden=false;
const hide=(el)=>el.hidden=true;
const appear=(el)=>el?.classList.add('visible');
const playFocus=(el)=>{try{el.focus({preventScroll:true})}catch{el.focus()}};
let progressFrame=0;
let scratchW=0,scratchH=0,scratching=false,lastPoint=null,lastCount=0,scratchTouched=false;
let dragStart=null,dragging=false,dragDistance=0,dialogTouch=null;
let prevScroll=0;
const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){appear(e.target);revealObserver.unobserve(e.target)}}),{threshold:.13});
document.querySelectorAll('.reveal').forEach(e=>revealObserver.observe(e));
const giftDivider=document.querySelector('.festive-divider');
const scratchSection=$('scratch'),giftSection=$('gift'),spinSection=$('spin'),footer=document.querySelector('footer');
hide(scratchSection);hide(giftDivider);hide(giftSection);hide(spinSection);hide(footer);
setLock();

function globalSnow(){
 const snow=$('snow'),frag=document.createDocumentFragment(),count=matchMedia('(max-width:400px)').matches?34:42;
 for(let i=0;i<count;i++){let p=document.createElement('i');
 p.style.setProperty('--left',Math.random()*100+'%');p.style.setProperty('--size',(1.2+Math.random()*2.5)+'px');p.style.setProperty('--duration',(6+Math.random()*9)+'s');p.style.setProperty('--delay',(-Math.random()*14)+'s');p.style.setProperty('--drift',((Math.random()-.5)*90)+'px');p.style.setProperty('--opacity',(.22+Math.random()*.55).toFixed(2));frag.append(p)}snow.append(frag)
}
globalSnow();
document.addEventListener('visibilitychange',()=>{$('snow').classList.toggle('paused',document.hidden)});
document.querySelectorAll('.fairy-lights').forEach(el=>{const bottom=el.parentElement.classList.contains('garland-bottom');const points=bottom?[[9,17],[6,34],[8,52],[11,70],[16,26],[22,32],[28,29],[33,37],[38,30],[43,41],[48,31],[53,40],[58,33],[64,39],[70,27],[75,33],[82,29],[88,17],[92,33],[94,53],[90,69]]:Array.from({length:13},(_,i)=>[(i+.5)/13*100,20+10*Math.sin(i*1.9)]);points.forEach(([x,y],i)=>{let b=document.createElement('i');b.style.setProperty('--x',x+'%');b.style.setProperty('--y',bottom?y+'%':y+'px');b.style.setProperty('--delay',(-i*.31)+'s');b.style.setProperty('--speed',(1.35+(i%5)*.29)+'s');el.append(b)})});
const garlandObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('light-offscreen',!e.isIntersecting)));document.querySelectorAll('.garland-seam').forEach(el=>garlandObserver.observe(el));
for(let i=0;i<32;i++){const b=document.createElement('i');b.style.setProperty('--a',(i*360/32)+'deg');b.style.setProperty('--delay',(-i*.12)+'s');document.querySelector('.wheel-lights').append(b)}
function burst(x=innerWidth/2,y=innerHeight*.42,count=125){
 if(reduced)return;let cn=$('particles'),areaW=innerWidth,areaH=innerHeight;const activeDialog=document.querySelector('dialog[open]');
 if(activeDialog){activeDialog.querySelector('.dialog-particles')?.remove();cn=document.createElement('canvas');cn.className='dialog-particles';cn.setAttribute('aria-hidden','true');activeDialog.append(cn);const bounds=activeDialog.getBoundingClientRect();areaW=bounds.width;areaH=bounds.height;x=Math.max(0,Math.min(areaW,x-bounds.left));y=Math.max(0,Math.min(areaH,y-bounds.top))}
 const ctx=cn.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);cn.width=areaW*dpr;cn.height=areaH*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 const colors=['#fff','#fbe9d4','#e93044','#65af80','#fff','#e1efe4'];const particles=Array.from({length:Math.max(count,115)},(_,i)=>{const a=Math.random()*Math.PI*2,v=2+Math.pow(Math.random(),.7)*12;return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,rot:Math.random()*Math.PI,vr:(Math.random()-.5)*.12,size:i%5===0?3+Math.random()*3:1+Math.random()*2.5,life:1,decay:.006+Math.random()*.008,color:colors[i%colors.length],star:i%4===0}});
 cancelAnimationFrame(burst.frame);const start=performance.now();
 function frame(now){ctx.clearRect(0,0,areaW,areaH);const t=(now-start)/1000;if(t<.5){const r=20+t*400;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,'+(.26*(1-t*2))+')');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
 for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.07;p.vx*=.986;p.vy*=.993;p.rot+=p.vr;p.life-=p.decay;if(p.life<=0)continue;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=Math.min(1,p.life*1.8)*(.65+.35*Math.sin(t*12+p.rot));ctx.fillStyle=p.color;ctx.shadowColor=p.color;ctx.shadowBlur=p.star?9:4;
 if(p.star){ctx.beginPath();for(let j=0;j<8;j++){let a=j*Math.PI/4,r=j%2?p.size*.25:p.size*1.9;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill()}else{ctx.beginPath();ctx.arc(0,0,p.size*.65,0,Math.PI*2);ctx.fill()}ctx.restore()}
 if(t<3&&particles.some(p=>p.life>0))burst.frame=requestAnimationFrame(frame);else{ctx.clearRect(0,0,areaW,areaH);if(activeDialog)cn.remove()}}
 burst.frame=requestAnimationFrame(frame)
}
// Keep the atmosphere aligned to the image's exact cover dimensions across mobile aspect ratios.
const sky=$('skyEffects'),skyScene=sky.parentElement;
function alignSky(){const w=skyScene.clientWidth,h=skyScene.clientHeight,k=Math.max(w/941,h/1672);sky.style.width=(941*k)+'px';sky.style.height=(1672*k)+'px'}
new ResizeObserver(alignSky).observe(skyScene);alignSky();
const starPoints=[[16.4,8.6],[89.6,11.7],[6.5,23.4],[56.4,4.9],[9.7,46.5],[31,9.5],[15,20.4],[73,5],[84,33],[43,11.2],[4.5,38.3],[94,20],[79,2.9],[47,3],[86,46],[20.8,50.3],[3.2,10.7],[64,45.7],[76,8.9],[54.3,7.4],[25,13.3]];
starPoints.forEach(([x,y],i)=>{const el=document.createElement('i');el.style.setProperty('--x',x+'%');el.style.setProperty('--y',y+'%');el.style.setProperty('--size',(i<5?8+Math.random()*5:2+Math.random()*4)+'px');el.style.setProperty('--duration',(2.1+Math.random()*4.4)+'s');el.style.setProperty('--delay',(-Math.random()*6)+'s');$('starField').append(el)});
const skyObserver=new IntersectionObserver(entries=>{for(const e of entries)sky.classList.toggle('offscreen',!e.isIntersecting)},{threshold:0});skyObserver.observe(skyScene);
history.scrollRestoration='manual';
let santaFrame=0,flightDone=false;
function finishFlight(){flightDone=true;document.documentElement.classList.remove('flight-lock');show($('scrollRide'));handleScroll()}
function stopSanta(){cancelAnimationFrame(santaFrame);const cn=$('santaTrail');cn.getContext('2d').clearRect(0,0,cn.width,cn.height);$('santaFly').classList.remove('flying');$('santaFly').style.opacity='0'}
function flySanta(){
 stopSanta();flightDone=false;hide($('scrollRide'));hide($('scrollPull'));if(reduced){finishFlight();return}
 document.documentElement.classList.add('flight-lock');
 const canvas=$('santaTrail'),santa=$('santaFly'),scene=canvas.parentElement,ctx=canvas.getContext('2d'),dpr=Math.min(devicePixelRatio||1,1.5),w=scene.clientWidth,h=scene.clientHeight;
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 santa.classList.add('flying');const t0=performance.now(),dust=[];let previous=t0,acc=0;
 function frame(now){
  if(!state.gate){stopSanta();document.documentElement.classList.remove('flight-lock');return}
  const dt=Math.min(35,now-previous),t=(now-t0)/1000;previous=now;ctx.clearRect(0,0,w,h);
  const b=santa.getBoundingClientRect(),r=scene.getBoundingClientRect(),x=b.left-r.left+b.width*.915,y=b.top-r.top+b.height*.8;
  if(t<6.4&&x>-40&&x<w+65){acc+=dt*0.12;while(acc>=1){acc--;let a=Math.random()*Math.PI*2,spread=Math.random()*8;dust.push({x:x+(Math.random()-.5)*8,y:y+(Math.random()-.5)*9,vx:.025+Math.random()*.07,vy:Math.sin(a)*.018+(Math.random()-.3)*.014,age:0,life:650+Math.random()*1150,size:.45+Math.random()*1.45,star:Math.random()<.08,sp:spread})}}
  ctx.globalCompositeOperation='lighter';
  for(let i=dust.length-1;i>=0;i--){const p=dust[i];p.age+=dt;if(p.age>=p.life){dust.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;const fade=(1-p.age/p.life)*(.65+.35*Math.sin(p.age*.017+p.sp));ctx.globalAlpha=fade;ctx.fillStyle=p.star?'#fff2bc':'#ffc66b';ctx.shadowColor='#ffb844';ctx.shadowBlur=p.star?8:4;ctx.beginPath();if(p.star){let q=p.size*2.8;ctx.moveTo(p.x,p.y-q);ctx.lineTo(p.x+p.size*.38,p.y-p.size*.38);ctx.lineTo(p.x+q,p.y);ctx.lineTo(p.x+p.size*.38,p.y+p.size*.38);ctx.lineTo(p.x,p.y+q);ctx.lineTo(p.x-p.size*.38,p.y+p.size*.38);ctx.lineTo(p.x-q,p.y);ctx.lineTo(p.x-p.size*.38,p.y-p.size*.38);ctx.closePath()}else ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill()}
  ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';
  if(t>=6.5&&!flightDone)finishFlight();
  if(t<8.6||dust.length)santaFrame=requestAnimationFrame(frame);else stopSanta()
 }
 santaFrame=requestAnimationFrame(frame)
}
async function openGate(){if(state.gate||gate.classList.contains('opening'))return;window.scrollTo({top:0,behavior:'instant'});experience.inert=false;experience.removeAttribute('aria-hidden');gate.classList.remove('closed');gate.classList.add('opening');$('openGate').disabled=true;$('welcome').classList.add('arrived');await wait(1770);hide(gate);state.gate=true;show($('snow'));setLock();$('openGate').disabled=false;flySanta();handleScroll()}
$('openGate').addEventListener('click',openGate);
const clamp01=n=>Math.max(0,Math.min(1,n));
const smooth=n=>n*n*(3-2*n);
function rideRange(){return Math.max(1,$('welcome').offsetHeight-$('pinnedScene').offsetHeight)}
$('scrollRide').addEventListener('click',()=>{if(!flightDone)return;window.scrollTo({top:$('welcome').offsetTop+rideRange()*.45,behavior:reduced?'instant':'smooth'})});
$('scrollPull').addEventListener('click',()=>scrollToSection('pull'));
function updateRide(){
 const bike=$('bike'),p=flightDone?clamp01(-$('welcome').getBoundingClientRect().top/rideRange()):0;
 const entry=smooth(clamp01(p/.38)),exit=smooth(clamp01((p-.56)/.37));
 const visible=flightDone&&p>0&&p<.95;
 if(reduced){bike.style.opacity=visible?'1':'0';bike.style.transform='none'}
 else{const x=-120*(1-entry)+155*exit,y=-80*(1-entry)+20*exit,scale=Math.max(.035,entry*(1+exit*.16));bike.style.opacity=String(visible?Math.min(1,p*12)*(1-Math.max(0,(exit-.85)/.15)):0);bike.style.transform='translate3d('+x+'%,'+y+'px,0) scale('+scale+')'}
 if(flightDone&&p<.13)show($('scrollRide'));else hide($('scrollRide'));
 if(flightDone&&p>=.35&&p<.95)show($('scrollPull'));else hide($('scrollPull'));
}
function handleScroll(){if(progressFrame)return;progressFrame=requestAnimationFrame(()=>{progressFrame=0;updateRide()})}
addEventListener('scroll',handleScroll,{passive:true});addEventListener('resize',handleScroll,{passive:true});
const handle=$('openPull'),popup=$('inlinePull');
const fleckField=document.querySelector('.paper-flecks');for(let i=0;i<23;i++){const f=document.createElement('i');f.style.setProperty('--x',((i*37.9+8)%100)+'%');f.style.setProperty('--y',((i*29.7+4)%100)+'%');f.style.setProperty('--d',(-i*.47)+'s');f.style.setProperty('--s',(1.8+i%4*.65)+'px');f.style.setProperty('--a',(i*61%360)+'deg');fleckField.append(f)}
const paperObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('paper-paused',!e.isIntersecting)));paperObserver.observe(document.querySelector('.paper-scene'));
function dragReset(){popup.classList.remove('dragging');dragging=false;dragStart=null;dragDistance=0;popup.style.setProperty('--drag','0px')}
function revealPull(){if(state.pullRevealed)return;state.pullRevealed=true;dragging=false;show(scratchSection);show($('pullDivider'));popup.classList.remove('dragging');popup.classList.add('revealed');$('inlineGreeting').setAttribute('aria-hidden','false');$('inlineCover').setAttribute('aria-hidden','true');handle.disabled=true;requestAnimationFrame(initScratch);let r=popup.getBoundingClientRect();burst(innerWidth/2,r.top+r.height*.38,150)}
handle.addEventListener('pointerdown',e=>{if(state.pullRevealed)return;dragStart=e.clientY;dragging=true;popup.classList.add('dragging');dragDistance=0;handle.setPointerCapture(e.pointerId);e.preventDefault()});
handle.addEventListener('pointermove',e=>{if(!dragging||state.pullRevealed)return;dragDistance=Math.max(0,Math.min(60,e.clientY-dragStart));popup.style.setProperty('--drag',dragDistance+'px');});
handle.addEventListener('pointerup',()=>{if(!state.pullRevealed){if(dragDistance>=20||dragDistance<7){popup.style.setProperty('--drag','60px');revealPull()}else dragReset()}dragging=false});
handle.addEventListener('pointercancel',()=>{if(!state.pullRevealed)dragReset()});
handle.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!state.pullRevealed){e.preventDefault();revealPull()}});
const scratchCoating=new Image();
scratchCoating.addEventListener('load',()=>{if(!scratchTouched&&!state.scratchRevealed){scratchW=0;scratchH=0;initScratch()}});
scratchCoating.src='assets/scratch-snowflake-coating.webp';
function initScratch(){if(state.scratchRevealed||scratchSection.hidden)return;const r=scratchCanvas.getBoundingClientRect();if(r.width<1||r.height<1)return;if(Math.abs(r.width-scratchW)<1&&Math.abs(r.height-scratchH)<1&&scratchCanvas.width>0)return;let old=null;if(scratchTouched&&scratchCanvas.width){try{old=document.createElement('canvas');old.width=scratchCanvas.width;old.height=scratchCanvas.height;old.getContext('2d').drawImage(scratchCanvas,0,0)}catch{}}scratchW=r.width;scratchH=r.height;const dpr=Math.min(2,devicePixelRatio||1);scratchCanvas.width=Math.round(r.width*dpr);scratchCanvas.height=Math.round(r.height*dpr);const ctx=scratchContext;ctx.setTransform(dpr,0,0,dpr,0,0);if(old){ctx.drawImage(old,0,0,r.width,r.height);return}ctx.globalCompositeOperation='source-over';if(scratchCoating.complete&&scratchCoating.naturalWidth){const scale=Math.max(r.width/scratchCoating.naturalWidth,r.height/scratchCoating.naturalHeight);const w=scratchCoating.naturalWidth*scale,h=scratchCoating.naturalHeight*scale;ctx.drawImage(scratchCoating,(r.width-w)/2,(r.height-h)/2,w,h);return}let g=ctx.createLinearGradient(0,0,r.width,r.height);g.addColorStop(0,'#526e54');g.addColorStop(.44,'#27553a');g.addColorStop(1,'#133727');ctx.fillStyle=g;ctx.fillRect(0,0,r.width,r.height);
let seed=72;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280}for(let i=0;i<1000;i++){let x=rnd()*r.width,y=rnd()*r.height;ctx.globalAlpha=.03+rnd()*.12;ctx.strokeStyle=i%2?'#fff':'#091f14';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(rnd()-.5)*24,y+12+rnd()*27);ctx.stroke()}ctx.globalAlpha=1}
new ResizeObserver(initScratch).observe(scratchPanel);
function point(e){let r=scratchCanvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function eraseLine(a,b){const ctx=scratchContext;ctx.save();ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=44;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.beginPath();ctx.arc(b.x,b.y,22,0,Math.PI*2);ctx.fill();ctx.restore()}
function scratchProgress(){if(state.scratchRevealed)return;let now=performance.now();if(now-lastCount<160)return;lastCount=now;const v=scratchContext.getImageData(0,0,scratchCanvas.width,scratchCanvas.height).data;let clean=0,total=0;for(let i=3;i<v.length;i+=4*43){total++;if(v[i]<64)clean++}let ratio=clean/total;$('scratchStatus').textContent=Math.round(ratio*100)+'% revealed';if(ratio>=.48)finishScratch()}
function finishScratch(){if(state.scratchRevealed)return;state.scratchRevealed=true;scratching=false;scratchPanel.classList.add('revealed','started');$('scratchStatus').textContent='Magic revealed!';hide($('scratchAlternative'));show(giftSection);show(giftDivider);burst(innerWidth*.5,Math.min(innerHeight*.65,scratchPanel.getBoundingClientRect().top+scratchPanel.clientHeight*.45),64);setTimeout(()=>ctxClear(),550)}
function ctxClear(){scratchContext.clearRect(0,0,scratchCanvas.width,scratchCanvas.height)}
scratchCanvas.addEventListener('pointerdown',e=>{if(state.scratchRevealed)return;initScratch();scratchTouched=true;scratching=true;scratchPanel.classList.add('started');scratchCanvas.setPointerCapture(e.pointerId);lastPoint=point(e);eraseLine(lastPoint,lastPoint);e.preventDefault()});
scratchCanvas.addEventListener('pointermove',e=>{if(!scratching||state.scratchRevealed)return;let p=point(e);eraseLine(lastPoint,p);lastPoint=p;scratchProgress();e.preventDefault()});
for(const type of ['pointerup','pointercancel'])scratchCanvas.addEventListener(type,()=>{scratching=false;scratchProgress();lastPoint=null});
$('scratchAlternative').addEventListener('click',finishScratch);

$('giftBox').addEventListener('click',async()=>{if(state.giftOpened)return;state.giftOpened=true;$('giftBox').classList.add('open');$('giftBox').setAttribute('aria-label','Gift opened');$('giftBox').disabled=true;burst(innerWidth/2,Math.max(70,Math.min(innerHeight*.65,$('giftBox').getBoundingClientRect().top+80)),99);if(!reduced)await wait(350);if(!state.giftOpened)return;show($('giftResult'));show(spinSection)});
const wheel=$('wheel');
async function spin(){if(state.spinning||state.won)return;state.spinning=true;state.spins++;$('spinHub').disabled=true;$('spinStatus').textContent='Santa is choosing…';const result=state.spins===1?'retry':'win';const target=result==='retry'?90:180;state.rotation=Math.ceil(state.rotation/360)*360+360*5+target;wheel.style.setProperty('--rotation',state.rotation+'deg');wheel.style.transform='rotate('+state.rotation+'deg)';await wait(4750);state.spinning=false;if(result==='retry'){burst(innerWidth/2,innerHeight*.4,85);$('spinStatus').textContent='Try again! One more spin.';$('spinHub').disabled=false;$('spinHub').setAttribute('aria-label','Spin again');return}state.won=true;$('spinStatus').textContent='You got ₹1,000!';show($('voucher'));show(footer);burst(innerWidth/2,innerHeight*.45,80);await wait(420);openVoucher()}
$('spinHub').addEventListener('click',spin);
function openVoucher(){if(!state.won||voucherDialog.open)return;voucherDialog.showModal();setLock();if(!state.unlocked){$('voucherError').textContent='Voucher details are hidden until verified.';$('password').value='';$('password').type='password';$('togglePassword').textContent='Show';playFocus($('password'))}else playFocus($('finishGift'))}
function closeVoucher(advance=false){if(voucherDialog.open)voucherDialog.close();setLock();if(advance)scrollToSection('voucher')}
$('closeVoucher').addEventListener('click',()=>closeVoucher(true));$('reopenVoucher').addEventListener('click',openVoucher);$('finishGift').addEventListener('click',()=>closeVoucher(true));voucherDialog.addEventListener('cancel',e=>{e.preventDefault();closeVoucher(true)});
$('togglePassword').addEventListener('click',()=>{let p=$('password'),visible=p.type==='text';p.type=visible?'password':'text';$('togglePassword').textContent=visible?'Show':'Hide';playFocus(p)});
// This is a playful client-side challenge, not a security boundary. No real voucher
// number is stored or sent. A real voucher must be released by server-side verification.
const passwordDigest='0dafb7f39042a53ea3ffdac1aac010e21cc5ffab13caa1937b99e8743636ddeb';
async function digest(s){const bytes=new TextEncoder().encode(s);const hash=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')}
async function correctPassword(){let v=$('password').value;try{return await digest(v)===passwordDigest}catch{return false}}
async function wrongPassword(){closeVoucher(false);$('openGate').disabled=true;state.gate=false;hide($('snow'));stopSanta();show($('failure'));setLock();await wait(2600);show(gate);gate.classList.add('opening');gate.classList.remove('closed');void gate.offsetWidth;hide($('failure'));requestAnimationFrame(()=>{gate.classList.remove('opening');gate.classList.add('closed')});await wait(1750);experience.inert=true;experience.setAttribute('aria-hidden','true');resetJourney();$('openGate').disabled=false;setLock();playFocus($('openGate'))}
function resetJourney(){
 Object.assign(state,{gate:false,pullOpened:false,pullRevealed:false,scratchRevealed:false,giftOpened:false,spins:0,spinning:false,won:false,unlocked:false,afterGate:null,rotation:0});
 popup.classList.remove('revealed');$('inlineGreeting').setAttribute('aria-hidden','true');$('inlineCover').removeAttribute('aria-hidden');dragReset();show($('inlinePullCaption'));handle.disabled=false;
 scratchPanel.classList.remove('revealed','started');scratchTouched=false;scratchW=0;scratchH=0;scratching=false;lastPoint=null;lastCount=0;$('scratchStatus').textContent='Scratch away the green layer.';show($('scratchAlternative'));
 [scratchSection,giftDivider,$('pullDivider'),giftSection,$('giftResult'),spinSection,$('voucher'),footer].forEach(hide);
 $('giftBox').classList.remove('open');$('giftBox').disabled=false;$('giftBox').setAttribute('aria-label','Open the Christmas gift box');
 wheel.classList.add('resetting');wheel.style.setProperty('--rotation','0deg');wheel.style.transform='rotate(0deg)';void wheel.offsetWidth;wheel.classList.remove('resetting');
 $('spinHub').disabled=false;$('spinHub').setAttribute('aria-label','Spin the prize wheel');$('spinStatus').textContent='';
 $('password').value='';$('welcome').classList.remove('arrived');window.scrollTo({top:0,behavior:'instant'});hide($('snow'));stopSanta();flightDone=false;document.documentElement.classList.remove('flight-lock');hide($('scrollRide'));hide($('scrollPull'));updateRide();
}
$('voucherForm').addEventListener('submit',async e=>{e.preventDefault();const submit=$('voucherForm').querySelector('button[type=submit]');submit.disabled=true;const valid=await correctPassword();submit.disabled=false;if(!valid){$('voucherError').textContent='Incorrect password. Santa is closing the gates.';wrongPassword();return}state.unlocked=true;$('premiumCard').classList.add('unlocked');$('voucherNumber').textContent='VOUCHER CODE PENDING';$('voucherEyebrow').textContent='Gift unlocked';$('voucherTitle').textContent='Merry Christmas, Swati!';$('voucherDescription').textContent='Your gift of ₹1,000 is revealed.';hide($('voucherForm'));show($('unlockedDetails'));burst(innerWidth/2,innerHeight*.42,130);playFocus($('finishGift'))});
handleScroll();

// Render supplied white-backed artwork as a transparent display layer. Flood-fill only
// the contiguous peripheral neutral background, leaving highlights inside the subject intact.
async function transparentArt(src, width=720){
 const im=new Image();im.src=src;await im.decode();const c=document.createElement('canvas');c.width=Math.min(width,im.naturalWidth);c.height=Math.round(c.width*im.naturalHeight/im.naturalWidth);const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,c.width,c.height);const data=ctx.getImageData(0,0,c.width,c.height),a=data.data,w=c.width,h=c.height,n=w*h,visited=new Uint8Array(n),q=new Int32Array(n);let tail=0,head=0;
 function add(i){if(i<0||i>=n||visited[i])return;visited[i]=1;let k=i*4,r=a[k],g=a[k+1],b=a[k+2],min=Math.min(r,g,b),max=Math.max(r,g,b);if(min>202&&max-min<28){q[tail++]=i;a[k+3]=0}}
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
 if(src.includes('swati.webp')){for(const [x,y] of [[.325,.215],[.70,.467],[.525,.835]])add(Math.floor(y*h)*w+Math.floor(x*w));}while(head<tail){const i=q[head++];if(i%w)add(i-1);if(i%w<w-1)add(i+1);add(i-w);add(i+w)}
 ctx.putImageData(data,0,0);return await new Promise(resolve=>c.toBlob(blob=>resolve(blob?URL.createObjectURL(blob):src),'image/png'));
}
(async()=>{
 try{const url=await transparentArt('assets/gift.webp',720);$('giftBox').style.setProperty('--gift-image','url("'+url+'")')}catch{}

})();
