(() => {
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const W=900,H=650;
const state={x:300,y:240,dir:0,coins:250,outfit:0,petted:false,dressed:false,near:null,keys:{},last:0,drag:null,target:null};
const outfits=[{name:'Blush Babe',top:'#e887b0',bottom:'#e887b0',style:'Sweet'},{name:'Denim Darling',top:'#79a9c8',bottom:'#456d91',style:'Casual chic'},{name:'Cherry Glam',top:'#9c315a',bottom:'#9c315a',style:'Glam'},{name:'Sunshine Girl',top:'#f1c56e',bottom:'#e8a85c',style:'Sunny'}];
const $=id=>document.getElementById(id);
function iso(x,y,z=0){return {x:450+(x-y)*.72,y:315+(x+y)*.36-z};}
function poly(points,fill,stroke='#ffffff55',lw=2){ctx.beginPath();points.forEach((p,i)=>{const q=iso(p[0],p[1],p[2]||0);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function ellipse(x,y,rx,ry,fill){const p=iso(x,y);ctx.beginPath();ctx.ellipse(p.x,p.y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
function line(a,b,color,width=3){const p=iso(a[0],a[1],a[2]||0),q=iso(b[0],b[1],b[2]||0);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function label(x,y,text,color='#86566e',size=15){const p=iso(x,y);ctx.fillStyle=color;ctx.font=`700 ${size}px DM Sans`;ctx.textAlign='center';ctx.fillText(text,p.x,p.y)}
function drawRoom(){
 ctx.clearRect(0,0,W,H);
 // soft backdrop and isometric floor
 const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#f9e7ef');grad.addColorStop(1,'#e8c3d2');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 poly([[0,0],[600,0],[600,450],[0,450]],'#f7dce7');
 poly([[0,0],[0,450],[175,520],[175,70]],'#edc8d8');
 poly([[0,450],[600,450],[600,520],[0,520]],'#d9aabd');
 // wall accents
 for(let i=0;i<3;i++){const p=iso(50+i*65,25);ctx.fillStyle='#fff8fb';ctx.fillRect(p.x-15,p.y-28,30,3)}
 // rug
 poly([[120,245],[430,245],[520,365],[210,365]],'#f4cbdc','#ffffffaa',4);
 // window on rear wall
 const w=iso(100,10,100);ctx.fillStyle='#fff9fb';ctx.fillRect(w.x-90,w.y-72,180,118);ctx.fillStyle='#b9d6e1';ctx.fillRect(w.x-80,w.y-62,160,98);ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.strokeRect(w.x-80,w.y-62,160,98);ctx.beginPath();ctx.moveTo(w.x,w.y-62);ctx.lineTo(w.x,w.y+36);ctx.moveTo(w.x-80,w.y-12);ctx.lineTo(w.x+80,w.y-12);ctx.stroke();
 // wardrobe
 poly([[470,65],[555,65],[555,210],[470,210]],'#b87591');poly([[478,72],[548,72],[548,204],[478,204]],'#e9b8ca');line([514,72,0],[514,204,0],'#fff1f6',4);ellipse(505,140,3,5,'#fff5fa');ellipse(525,140,3,5,'#fff5fa');label(512,55,'WARDROBE','#985d7a',13);
 // vanity and mirror
 poly([[35,205],[160,205],[160,260],[35,260]],'#b97995');poly([[65,115,70],[140,115,70],[140,185,70],[65,185,70]],'#fff5fa');poly([[72,122,72],[133,122,72],[133,178,72],[72,178,72]],'#c5dce2');label(100,103,'VANITY','#985d7a',12);
 // sofa
 poly([[350,210],[480,210],[480,300],[350,300]],'#c77d9b');poly([[355,215],[475,215],[475,270],[355,270]],'#e8aebe');poly([[350,270],[480,270],[480,300],[350,300]],'#b66f8e');
 // coffee table
 poly([[235,315],[330,315],[350,350],[255,350]],'#c58ba1');poly([[245,308],[330,308],[347,330],[260,330]],'#f9e7ee');
 // plant
 const pp=iso(555,280);ctx.fillStyle='#bd8b9f';ctx.fillRect(pp.x-9,pp.y-5,18,24);for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(pp.x+(i%2?12:-12),pp.y-20-i*5,8,15,-.5,0,Math.PI*2);ctx.fillStyle=i%2?'#79b77e':'#5d9b70';ctx.fill()}
 // door
 poly([[565,0],[600,0],[600,110],[565,110]],'#c68ba3');label(580,5,'EXIT','#fff',10);
 // object markers
 drawMarker(512,125,'WARDROBE');drawMarker(100,235,'MIRROR');drawMarker(390,250,'SOFA');drawMarker(555,280,'PLANT');
}
function drawMarker(x,y,name){const p=iso(x,y);ctx.beginPath();ctx.arc(p.x,p.y-25,13,0,Math.PI*2);ctx.fillStyle='#fff7fbdd';ctx.fill();ctx.strokeStyle='#d17da2';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#b75f87';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText(name==='WARDROBE'?'✧':name==='MIRROR'?'♡':name==='SOFA'?'☁':'✿',p.x,p.y-20)}
function drawKitkat(){
 const p=iso(state.x,state.y), bob=Math.sin(performance.now()/180)*2;
 // Ground shadow and soft selection halo make the avatar easy to locate.
 ctx.beginPath();ctx.ellipse(p.x,p.y+3,39,13,0,0,Math.PI*2);ctx.fillStyle='#70445b55';ctx.fill();
 ctx.beginPath();ctx.ellipse(p.x,p.y-86,42,65,0,0,Math.PI*2);ctx.fillStyle='#fff6fb55';ctx.fill();
 // Legs and shoes
 ctx.strokeStyle='#9b624f';ctx.lineWidth=13;ctx.lineCap='round';ctx.beginPath();
 ctx.moveTo(p.x-12,p.y-57+bob);ctx.lineTo(p.x-15,p.y-12);
 ctx.moveTo(p.x+12,p.y-57+bob);ctx.lineTo(p.x+15,p.y-12);ctx.stroke();
 ctx.fillStyle='#fff8fb';ctx.beginPath();ctx.ellipse(p.x-18,p.y-9,12,7,-.2,0,Math.PI*2);ctx.ellipse(p.x+18,p.y-9,12,7,.2,0,Math.PI*2);ctx.fill();
 // Dress / top
 ctx.fillStyle=outfits[state.outfit].top;ctx.beginPath();ctx.moveTo(p.x-20,p.y-116+bob);ctx.lineTo(p.x+20,p.y-116+bob);ctx.lineTo(p.x+31,p.y-57+bob);ctx.quadraticCurveTo(p.x,p.y-46+bob,p.x-31,p.y-57+bob);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#a86d59';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(p.x-20,p.y-108+bob);ctx.lineTo(p.x-32,p.y-65+bob);ctx.moveTo(p.x+20,p.y-108+bob);ctx.lineTo(p.x+32,p.y-65+bob);ctx.stroke();
 // Long chestnut hair behind face
 ctx.fillStyle='#70402f';ctx.beginPath();ctx.ellipse(p.x,p.y-151+bob,36,48,0,0,Math.PI*2);ctx.fill();
 // Face
 ctx.fillStyle='#bd8068';ctx.beginPath();ctx.ellipse(p.x,p.y-155+bob,26,32,0,0,Math.PI*2);ctx.fill();
 // Fringe and side locks
 ctx.fillStyle='#70402f';ctx.beginPath();ctx.ellipse(p.x,p.y-178+bob,28,16,0,Math.PI,Math.PI*2);ctx.fill();
 ctx.beginPath();ctx.ellipse(p.x-26,p.y-151+bob,10,34,-.12,0,Math.PI*2);ctx.ellipse(p.x+26,p.y-151+bob,10,34,.12,0,Math.PI*2);ctx.fill();
 // Eyes, lips and signature sparkle
 ctx.fillStyle='#3e2730';ctx.beginPath();ctx.ellipse(p.x-9,p.y-156+bob,3.2,5.2,0,0,Math.PI*2);ctx.ellipse(p.x+9,p.y-156+bob,3.2,5.2,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#d87596';ctx.beginPath();ctx.ellipse(p.x,p.y-140+bob,6,2.8,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#fff';ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.fillText('✦',p.x+31,p.y-190+bob);
 // Nameplate keeps the player character identifiable.
 ctx.font='700 14px DM Sans';ctx.fillStyle='#71425a';ctx.fillText('KITKAT',p.x,p.y+22);
}
function drawZuri(){
 const p=iso(365,350);ctx.fillStyle='#927c72';ctx.beginPath();ctx.ellipse(p.x,p.y-15,27,14,-.08,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(p.x+23,p.y-25,12,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#b59b8a';ctx.beginPath();ctx.moveTo(p.x+14,p.y-34);ctx.lineTo(p.x+18,p.y-48);ctx.lineTo(p.x+25,p.y-35);ctx.fill();ctx.beginPath();ctx.moveTo(p.x+25,p.y-35);ctx.lineTo(p.x+35,p.y-47);ctx.lineTo(p.x+36,p.y-29);ctx.fill();
 ctx.strokeStyle='#5f5049';ctx.lineWidth=2;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(p.x-16+i*8,p.y-27);ctx.lineTo(p.x-13+i*8,p.y-13);ctx.stroke()}
 ctx.strokeStyle='#927c72';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(p.x-25,p.y-17);ctx.quadraticCurveTo(p.x-50,p.y-42,p.x-40,p.y-48);ctx.stroke();
 ctx.fillStyle='#9dcb8b';ctx.beginPath();ctx.arc(p.x+27,p.y-27,2,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('Zuri',p.x,p.y+10);
}
function proximity(){const d=(x,y)=>Math.hypot(state.x-x,state.y-y);let options=[['WARDROBE',512,125],['MIRROR',100,235],['SOFA',390,250],['ZURI',365,350]];let best=null,bd=1e9;options.forEach(o=>{let v=d(o[1],o[2]);if(v<bd){bd=v;best=o}});state.near=bd<105?best[0]:null;return state.near}
function render(){drawRoom();drawZuri();drawKitkat();const near=proximity();if(near){const p=near==='ZURI'?iso(365,350):near==='WARDROBE'?iso(512,125):near==='MIRROR'?iso(100,235):iso(390,250);ctx.fillStyle='#fff';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText('Tap INTERACT',p.x,p.y-58)}}
function move(dt){
 let dx=0,dy=0;
 if(state.target){dx=state.target.x-state.x;dy=state.target.y-state.y;const dist=Math.hypot(dx,dy);if(dist<8){state.target=null;dx=0;dy=0;if(state.pendingInteract){const item=state.pendingInteract;state.pendingInteract=null;if(item==='ZURI'){state.x=365;state.y=350;interact()}else if(item==='WARDROBE'){state.x=512;state.y=125;interact()}else if(item==='MIRROR'){state.x=100;state.y=235;interact()}else if(item==='SOFA'){state.x=390;state.y=250;interact()}}}else{dx/=dist;dy/=dist}}
 else if(state.drag){dx=state.drag.dx;dy=state.drag.dy}
 else {const k=state.keys;if(k.left||k.ArrowLeft)dx-=1;if(k.right||k.ArrowRight)dx+=1;if(k.up||k.ArrowUp)dy-=1;if(k.down||k.ArrowDown)dy+=1}
 const speed=state.drag?190:145; if(dx||dy){const n=Math.hypot(dx,dy)||1;state.x+=dx/n*speed*dt;state.y+=dy/n*speed*dt}
 state.x=Math.max(45,Math.min(575,state.x));state.y=Math.max(90,Math.min(440,state.y));
}
function loop(t){const dt=Math.min(.04,(t-state.last)/1000||0);state.last=t;move(dt);render();requestAnimationFrame(loop)}
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2300)}
function updateStats(){$('coins').textContent=state.coins;$('styleStat').textContent=outfits[state.outfit].style;$('questStatus').textContent=(state.dressed?1:0)+(state.petted?1:0)+'/2';}
function interact(){const n=proximity();if(n==='WARDROBE'){openPanel('wardrobe')}else if(n==='ZURI'){state.petted=true;state.coins+=10;updateStats();toast('Zuri purrs and gives you a little head bump! +10 coins ♡')}else if(n==='MIRROR'){toast('You look gorgeous, KitKat. Your confidence is glowing! ✨');$('moodStat').textContent='Confident'}else if(n==='SOFA'){toast('A little rest before the girls’ plans? ☁');$('moodStat').textContent='Relaxed'}else toast('Move closer to an object to interact with it.')}
$('interact').addEventListener('click',interact);
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();state.keys[e.key]=true});window.addEventListener('keyup',e=>state.keys[e.key]=false);
// Drag/swipe anywhere in the room to walk. A short tap on an object selects it.
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();canvas.setPointerCapture(e.pointerId);
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 state.drag={startX:x,startY:y,lastX:x,lastY:y,dx:0,dy:0,moved:false};
 state.target=null;
});
canvas.addEventListener('pointermove',e=>{
 if(!state.drag)return;e.preventDefault();
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 const dx=x-state.drag.lastX,dy=y-state.drag.lastY;
 if(Math.hypot(x-state.drag.startX,y-state.drag.startY)>8)state.drag.moved=true;
 if(state.drag.moved){
   // Convert screen-space gesture into the room's isometric movement axes.
   state.drag.dx=(dx-dy*.75);state.drag.dy=(dx+dy*.75);
   const mag=Math.hypot(state.drag.dx,state.drag.dy)||1;state.drag.dx/=mag;state.drag.dy/=mag;
 }
 state.drag.lastX=x;state.drag.lastY=y;
});
function endGesture(e){
 if(!state.drag)return;
 const wasMoved=state.drag.moved, sx=state.drag.startX, sy=state.drag.startY;
 state.drag=null;
 if(!wasMoved){
   const targets=[['WARDROBE',512,125],['MIRROR',100,235],['SOFA',390,250],['ZURI',365,350]];
   const hit=targets.map(o=>({o,p:iso(o[1],o[2])})).sort((a,b)=>Math.hypot(sx-a.p.x,sy-a.p.y)-Math.hypot(sx-b.p.x,sy-b.p.y))[0];
   if(hit&&Math.hypot(sx-hit.p.x,sy-hit.p.y)<85){state.target={x:hit.o[1],y:hit.o[2]};state.pendingInteract=hit.o[0]}
   else {const wx=450+(sx-450)/.72,wy=315+(sy-315)/.36;state.target={x:Math.max(45,Math.min(575,wx)),y:Math.max(90,Math.min(440,wy))}}
 }
}
canvas.addEventListener('pointerup',endGesture);canvas.addEventListener('pointercancel',endGesture);
function openPanel(which){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.panel===which));const panel=$('panel');
 if(which==='wardrobe'){panel.innerHTML=`<div class="panel-title"><div><span class="eyebrow">THE STYLE STUDIO</span><h2>What's the look?</h2></div><span class="chapter">WARDROBE</span></div><p>Pick an outfit for today's plans. Your look updates in the apartment.</p><div class="choice-grid">${outfits.map((o,i)=>`<button class="choice ${state.outfit===i?'selected':''}" data-outfit="${i}"><span class="swatch" style="background:${o.top}"></span>${o.name}</button>`).join('')}</div>`;panel.querySelectorAll('[data-outfit]').forEach(b=>b.onclick=()=>{state.outfit=+b.dataset.outfit;state.dressed=true;updateStats();openPanel('wardrobe');toast(`${outfits[state.outfit].name} selected. Stunning! ✨`)})}
 else if(which==='phone'){panel.innerHTML=`<div class="panel-title"><div><span class="eyebrow">GIRLS' GROUP CHAT</span><h2>The girls 💬</h2></div><span class="chapter">3 MESSAGES</span></div><div class="quest"><span class="quest-icon">♡</span><div><b>Mia</b><small>Girls! Brunch at 1? I found the cutest place.</small></div></div><div class="quest"><span class="quest-icon">✧</span><div><b>Lexi</b><small>I'm thinking shopping first. Need a new outfit!</small></div></div><div class="quest"><span class="quest-icon">☀</span><div><b>KitKat</b><small>Count me in! Let me get ready 💕</small></div></div><button class="choice" id="reply" style="margin-top:12px;width:100%">Reply: “On my way!”</button>`;panel.querySelector('#reply').onclick=()=>toast('Message sent! The girls are excited to see you 💗')}
 else if(which==='journal'){panel.innerHTML=`<div class="panel-title"><div><span class="eyebrow">YOUR STORY</span><h2>Little moments</h2></div><span class="chapter">CHAPTER 01</span></div><div class="quest"><span class="quest-icon">♡</span><div><b>Morning routine</b><small>${state.dressed?'Outfit chosen':'Choose an outfit'} · ${state.petted?'Zuri got cuddles':'Give Zuri some love'}</small></div><span class="quest-status">${(state.dressed?1:0)+(state.petted?1:0)}/2</span></div><p>Today's plan: get ready, meet the girls and make the day yours.</p>`}
 else{panel.innerHTML=`<div class="panel-title"><div><span class="eyebrow">TODAY'S LITTLE ADVENTURE</span><h2>Get ready, KitKat!</h2></div><span class="chapter">CHAPTER 01</span></div><p>The girls are making plans. Choose your look, check on Zuri and get ready for a lovely day out.</p><div class="quest"><span class="quest-icon">♡</span><div><b>Morning routine</b><small>Get dressed and give Zuri some love.</small></div><span class="quest-status" id="questStatus">${(state.dressed?1:0)+(state.petted?1:0)}/2</span></div>`}
}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.panel)));
updateStats();requestAnimationFrame(loop);
})();