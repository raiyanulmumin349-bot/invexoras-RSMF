// Vexoras গেম: দাবা ও রঙ কার্ড (UNO-ধাঁচ)
function game(){page('গেম');add(app,el('button','♟ দাবা: দুইজন',()=>chess(false)),el('button','♟ দাবা: কম্পিউটার',()=>chess(true)),el('button','🃏 রঙ কার্ড',cards))}

function chess(cpu,rm){page('দাবা');
let b=[...'rnbqkbnr'+'p'.repeat(8)+'.'.repeat(32)+'P'.repeat(8)+'RNBQKBNR'],white=true,sel=-1,over='',ready=false,last=[];const start=b.slice();
const view=el('div');app.append(view);
const isW=p=>p!=='.'&&p===p.toUpperCase(),mine=(p,w)=>p!=='.'&&isW(p)===w;
function raw(b,i){const p=b[i],w=isW(p),t=p.toLowerCase(),r=i>>3,c=i%8,out=[];
const inside=(y,x)=>y>=0&&y<8&&x>=0&&x<8;
if(t==='p'){const d=w?-1:1,y=r+d;if(!inside(y,c))return out;
if(b[y*8+c]==='.'){out.push(y*8+c);if(r===(w?6:1)&&b[(r+2*d)*8+c]==='.')out.push((r+2*d)*8+c)}
for(const x of [c-1,c+1])if(inside(y,x)&&mine(b[y*8+x],!w))out.push(y*8+x);return out}
const line=[[1,0],[-1,0],[0,1],[0,-1]],diag=[[1,1],[1,-1],[-1,1],[-1,-1]];
const dirs=t==='r'?line:t==='b'?diag:t==='n'?[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]:[...line,...diag];
for(const [dy,dx] of dirs){let y=r+dy,x=c+dx;while(inside(y,x)){const q=b[y*8+x];if(mine(q,w))break;out.push(y*8+x);if(q!=='.'||t==='n'||t==='k')break;y+=dy;x+=dx}}
return out}
const move=(b,f,t)=>{const n=b.slice();n[t]=n[f];n[f]='.';if(n[t]==='P'&&t<8)n[t]='Q';if(n[t]==='p'&&t>55)n[t]='q';return n};
const check=(b,w)=>{const k=b.indexOf(w?'K':'k');return b.some((p,i)=>mine(p,!w)&&raw(b,i).includes(k))};
const legal=i=>raw(b,i).filter(t=>!check(move(b,i,t),isW(b[i])));
const all=()=>b.flatMap((p,i)=>mine(p,white)?legal(i).map(t=>[i,t]):[]);
function play(f,t){last=[f,t];b=move(b,f,t);white=!white;sel=-1;
if(!all().length)over=check(b,white)?(white?'কিস্তিমাত! কালো জিতেছে':'কিস্তিমাত! সাদা জিতেছে'):'ড্র';
if(over&&!rm)reward(50);if(over&&rm&&over!=='ড্র')win(rm,white!==rm.white);
draw();
if(cpu&&!white&&!over)setTimeout(()=>{const v={'.':0,P:1,N:3,B:3,R:5,Q:9};const m=all().map(m=>{const n=move(b,...m);let reply=0;n.forEach((p,i)=>{if(mine(p,true))for(const t of raw(n,i))if(n[t]!=='.'&&!mine(n[t],true))reply=Math.max(reply,v[n[t]]||0)});return[m,(v[b[m[1]]]||0)-reply+(check(n,true)?.6:0)+Math.random()*.4]}).sort((a,c)=>c[1]-a[1])[0][0];play(...m)},400)}
function draw(){view.textContent='';view.append(box(over||(white?'সাদার চাল':'কালোর চাল')+(!over&&check(b,white)?' (চেক!)':'')));
const g=el('div');g.style.cssText='display:grid;grid-template-columns:repeat(8,1fr)';const hints=sel<0?[]:legal(sel);
b.forEach((p,i)=>{const s=el('button',p==='.'?'':{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}[p.toLowerCase()]+'\uFE0E',()=>{
if(over||(cpu&&!white)||(rm&&(!ready||white!==rm.white)))return;if(hints.includes(i)){if(!rm)return play(sel,i);const f=sel;sel=-1;return rm.ref.update({moves:[...rm.moves,f+'-'+i]})}sel=mine(b[i],white)?i:-1;draw()});
s.style.cssText='margin:0;padding:0;border-radius:0;aspect-ratio:1;min-width:0;font-size:min(8.5vw,38px);line-height:1;background:'+(i===sel?'#ffc43d':hints.includes(i)?'#7ee0b8':last.includes(i)?'#f6f08a':((i>>3)+i)%2?'#b58863':'#f0d9b5')+';color:'+(isW(p)?'#fff':'#000')+';text-shadow:0 0 2px '+(isW(p)?'#000':'#fff');g.append(s)});
view.append(g,el('button','নতুন খেলা',()=>rm?room():chess(cpu)))}
draw();if(rm){app.append(box('রুম কোড: '+rm.id+' | আপনি '+(rm.white?'সাদা':'কালো')));watch(rm.ref,d=>{const x=d.data();ready=!!x.guest;rm.moves=x.moves;b=start.slice();white=true;over='';sel=-1;x.moves.forEach(m=>{const [f,t]=m.split('-').map(Number);if(mine(b[f],white)&&legal(f).includes(t))play(f,t)});draw()})}}

function cards(){page('রঙ কার্ড');
const C=['🔴','🔵','🟢','🟡'],V=['0','1','2','3','4','5','6','7','8','9','স্কিপ','+২','★'];
const card=()=>{const v=V[Math.random()*V.length|0];return{c:v==='★'?'':C[Math.random()*4|0],v}};
const hand=()=>Array.from({length:7},card);
let me=hand(),pc=hand(),top={c:C[0],v:'5'},end='',pick=-1;
const view=el('div');app.append(view);
const fit=x=>x.v==='★'||x.c===top.c||x.v===top.v;
function put(h,i,col){const x=h.splice(i,1)[0];top={c:col||x.c,v:x.v};const other=h===me?pc:me;
if(x.v==='+২')other.push(card(),card());
if(!h.length){end=h===me?'আপনি জিতেছেন!':'কম্পিউটার জিতেছে';reward(25);return false}
return x.v==='স্কিপ'||x.v==='+২'}
function bot(){let again=true;while(again&&!end){const i=pc.findIndex(fit);if(i<0){pc.push(card());break}again=put(pc,i,pc[i].v==='★'?C[Math.random()*4|0]:'')}draw()}
function mineMove(i,col){pick=-1;if(put(me,i,col))draw();else bot()}
function draw(){view.textContent='';view.append(box(end||'টেবিলে: '+top.c+' '+top.v+' | কম্পিউটারের কার্ড: '+pc.length));
if(end)return view.append(el('button','আবার খেলুন',cards));
if(pick>=0)return C.forEach(c=>view.append(el('button',c+' রঙ নিন',()=>mineMove(pick,c))));
me.forEach((x,i)=>{const s=el('button',x.c+' '+x.v,()=>{if(!fit(x))return;if(x.v==='★'){pick=i;draw()}else mineMove(i)});if(!fit(x))s.style.opacity=.45;view.append(s)});
view.append(el('button','কার্ড তুলুন',()=>{me.push(card());bot()}))}
draw()}

// ---- Ludo, Carrom ও Enemy দোকান ----
function game(){page('গেমিং সেন্টার');add(app,el('button','🎲 Ludo: বনাম কম্পিউটার',()=>ludo(true,[0,1,2,3])),el('button','🎲 Ludo: দুইজন',()=>ludo(false,[0,2])),el('button','🎲 Ludo: চারজন',()=>ludo(false,[0,1,2,3])),el('button','🎯 Carrom: দুইজন',carrom),el('button','♟ দাবা: দুইজন',()=>chess(false)),el('button','♟ দাবা: কম্পিউটার',()=>chess(true)),el('button','🃏 রঙ কার্ড',cards))}
function canvas(n){const c=el('canvas');c.width=c.height=n;c.style.cssText='width:100%;border-radius:16px;box-shadow:0 12px 24px #0008;touch-action:none';return c}
function disc(g,x,y,r,col){g.fillStyle='#0005';g.beginPath();g.arc(x+2,y+3,r,0,7);g.fill();const q=g.createRadialGradient(x-r/3,y-r/3,1,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.35,col);q.addColorStop(1,col);g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}

function ludo(cpu,who,rm){page('Ludo');
const P='1,6 2,6 3,6 4,6 5,6 6,5 6,4 6,3 6,2 6,1 6,0 7,0 8,0 8,1 8,2 8,3 8,4 8,5 9,6 10,6 11,6 12,6 13,6 14,6 14,7 14,8 13,8 12,8 11,8 10,8 9,8 8,9 8,10 8,11 8,12 8,13 8,14 7,14 6,14 6,13 6,12 6,11 6,10 6,9 5,8 4,8 3,8 2,8 1,8 0,8 0,7 0,6'.split(' ').map(s=>s.split(',').map(Number));
const COL=['#e63946','#2a9d4b','#f4b400','#1d7ed6'],NAME=['লাল','সবুজ','হলুদ','নীল'],SAFE=[0,8,13,21,26,34,39,47];
const H=[i=>[i+1,7],i=>[7,i+1],i=>[13-i,7],i=>[7,13-i]],BASE=[[1,1],[10,1],[10,10],[1,10]];
const pos=[0,1,2,3].map(()=>[-1,-1,-1,-1]);let t=0,dice=0,busy=false,over='',ok=[],log=[],seen=0,ready=false;const mine=rm?(rm.white?0:2):-1;
const info=box(),cv=canvas(450),g=cv.getContext('2d'),D=[];
const rowT=el('div'),rowB=el('div');for(const r of [rowT,rowB])r.style.cssText='display:flex;justify-content:space-between;align-items:center;margin:8px 0';
[0,1,2,3].forEach(p=>{const d=el('canvas');d.width=d.height=80;const w=el('div');w.style.cssText='text-align:center;font-weight:bold';w.append(d,el('div',NAME[p]+(cpu&&p?' (কম্পিউটার)':'')));
d.style.cssText='width:72px;height:72px;border-radius:16px;touch-action:manipulation';d.onclick=()=>{if(who[t]===p&&!(cpu&&p)&&(!rm||(p===mine&&ready)))roll()};D[p]={d,w,v:1}});
rowT.append(D[0].w,D[1].w);rowB.append(D[3].w,D[2].w);add(app,info,rowT,cv,rowB);
function face(p){const {d,v}=D[p],c=d.getContext('2d'),on=who[t]===p&&!over;c.fillStyle=on?COL[p]:'#777';c.fillRect(0,0,80,80);
c.fillStyle='#fff';c.fillRect(8,8,64,64);c.fillStyle=COL[p];const m={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[v];
for(const i of m){c.beginPath();c.arc(22+(i%3)*18,22+(i/3|0)*18,6,0,7);c.fill()}
D[p].w.style.opacity=who.includes(p)?(on?1:.45):.15;d.style.boxShadow=on?'0 0 18px 4px '+COL[p]:'none'}
const abs=(p,v)=>(v+p*13)%52;
function xy(p,k){const v=pos[p][k];let x,y;if(v<0){x=BASE[p][0]+(k%2)*2+.5;y=BASE[p][1]+(k>>1)*2+.5}else if(v===56){x=6.3+k*.45;y=6.3+p*.45}else{[x,y]=v<51?P[abs(p,v)]:H[p](v-51);x+=(k-1.5)*.1}return[x*30+15,y*30+15]}
function paint(){g.fillStyle='#fffaf0';g.fillRect(0,0,450,450);
BASE.forEach(([x,y],p)=>{g.fillStyle=COL[p];g.fillRect((x-1)*30,(y-1)*30,180,180);g.fillStyle='#fff';g.fillRect(x*30,y*30,120,120)});
g.lineWidth=1;P.forEach(([x,y],i)=>{g.fillStyle=i%13===0?COL[i/13]:SAFE.includes(i)?'#bbb':'#fff';g.fillRect(x*30,y*30,30,30);g.strokeStyle='#999';g.strokeRect(x*30,y*30,30,30)});
H.forEach((f,p)=>{for(let i=0;i<5;i++){const [x,y]=f(i);g.fillStyle=COL[p];g.fillRect(x*30+1,y*30+1,28,28)}});
who.forEach(p=>pos[p].forEach((v,k)=>{const [x,y]=xy(p,k);disc(g,x,y,11,COL[p]);
if(p===who[t]&&ok.includes(k)){g.strokeStyle='#111';g.lineWidth=3;g.setLineDash([5,4]);g.beginPath();g.arc(x,y,16,0,7);g.stroke();g.setLineDash([])}}));
[0,1,2,3].forEach(face)}
const say=s=>info.textContent=over||NAME[who[t]]+' এর পালা: '+s;
const wait=(ms,f)=>setTimeout(()=>{if(cv.isConnected)f()},ms);
function turn(){ok=[];paint();say('ছক্কায় চাপুন');if(cpu&&who[t])wait(600,roll)}
function next(){if(rm&&who[t]===mine&&dice!==6&&!over){send()}if(dice!==6)t=(t+1)%who.length;dice=0;busy=false;turn()}
function roll(){if(busy||over)return;busy=true;const p=who[t];let n=0;
(function spin(){if(!cv.isConnected)return;D[p].v=1+(Math.random()*6|0);face(p);D[p].d.style.transform='rotate('+(n<9?n*40:0)+'deg)';
if(n++<9)return setTimeout(spin,70);dice=D[p].v;
ok=[0,1,2,3].filter(k=>pos[p][k]<0?dice===6:pos[p][k]+dice<=56);paint();
if(!ok.length){log.push(dice+':-1');say(dice+' উঠেছে, চাল নেই');return wait(900,next)}
if(cpu&&p)return wait(500,()=>move(ok.sort((a,b)=>pos[p][b]-pos[p][a])[0]));
if(ok.length===1)return wait(400,()=>move(ok[0]));
say(dice+' উঠেছে, গুটিতে চাপুন')})()}
function move(k){const p=who[t];log.push(dice+':'+k);let steps=pos[p][k]<0?1:dice;ok=[];
(function hop(){if(!cv.isConnected)return;pos[p][k]++;paint();if(--steps>0)return setTimeout(hop,160);
const v=pos[p][k];if(v<51&&!SAFE.includes(abs(p,v)))who.forEach(q=>{if(q!==p)pos[q]=pos[q].map(w=>w>=0&&w<51&&abs(q,w)===abs(p,v)?-1:w)});
if(pos[p].every(w=>w===56)){over=NAME[p]+' জিতেছে! 🏆';paint();say('');if(!rm)return reward(40);send();return win(rm,p===mine)}paint();wait(350,next)})()}
const send=()=>{const turnLog=log.join(',');log=[];seen++;rm.ref.update({moves:[...rm.moves,rm.moves.length+'|'+turnLog]}).catch(()=>alert('চাল পাঠানো যায়নি'))};
function apply(p,d,k){if(k<0)return;pos[p][k]=pos[p][k]<0?0:pos[p][k]+d;const v=pos[p][k];if(v<51&&!SAFE.includes(abs(p,v)))who.forEach(q=>{if(q!==p)pos[q]=pos[q].map(w=>w>=0&&w<51&&abs(q,w)===abs(p,v)?-1:w)});if(pos[p].every(w=>w===56)){over=NAME[p]+' জিতেছে! 🏆';win(rm,p===mine)}}
cv.onclick=e=>{const p=who[t];if(!ok.length||(cpu&&p))return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*450/r.width,y=(e.clientY-r.top)*450/r.height;
const best=ok.map(k=>{const [a,b]=xy(p,k);return[Math.hypot(a-x,b-y),k]}).sort((a,b)=>a[0]-b[0])[0];if(best[0]<34)move(best[1])};
turn();
if(rm){const tag=box('রুম কোড: '+rm.id+' | আপনি '+NAME[mine]);app.append(tag,el('button','কোড কপি',()=>navigator.clipboard.writeText(rm.id)));
watch(rm.ref,d=>{const x=d.data();ready=!!x.guest;rm.moves=x.moves;let got=false;while(seen<x.moves.length){const p=who[seen%2];x.moves[seen].split('|')[1].split(',').forEach(m=>{const [a,b]=m.split(':').map(Number);apply(p,a,b)});seen++;got=true}if(got){t=seen%2;dice=0;busy=false;turn()}if(!ready)say('বন্ধুর অপেক্ষায়...')})}}

function carrom(){page('Carrom');const info=box(),cv=canvas(360),g=cv.getContext('2d');add(app,info,cv,el('button','নতুন খেলা',carrom));
const mk=(x,y,col,r=9)=>({x,y,vx:0,vy:0,col,r});const coins=[mk(180,180,'#d62828')];
for(let i=0;i<12;i++){const a=i*Math.PI/6,d=i%2?38:21;coins.push(mk(180+Math.cos(a)*d,180+Math.sin(a)*d,i%4<2?'#f8ead0':'#222'))}
let turn=0,score=[0,0],moving=false,keep=false,over='',drag=null;const s=mk(180,300,'#3a86ff',13);
const left=c=>coins.some(o=>o.col===c),all=()=>s.out?coins:[...coins,s];
function paint(){const w=g.createRadialGradient(180,180,20,180,180,260);w.addColorStop(0,'#ffe3ae');w.addColorStop(1,'#d49a55');g.fillStyle=w;g.fillRect(0,0,360,360);g.strokeStyle='#b3392f';g.lineWidth=2;for(const r of [48,12]){g.beginPath();g.arc(180,180,r,0,7);g.stroke()}g.strokeRect(62,62,236,236);g.strokeStyle='#7a4a1e';g.lineWidth=14;g.strokeRect(7,7,346,346);
for(const [x,y] of [[26,26],[334,26],[26,334],[334,334]])disc(g,x,y,17,'#111');
g.strokeStyle='#7a4a1e';g.lineWidth=2;for(const y of [60,300]){g.beginPath();g.moveTo(70,y);g.lineTo(290,y);g.stroke()}
all().forEach(o=>disc(g,o.x,o.y,o.r,o.col));
if(drag){g.strokeStyle='#fff';g.beginPath();g.moveTo(s.x,s.y);g.lineTo(2*s.x-drag[0],2*s.y-drag[1]);g.stroke()}
info.textContent=over||'খেলোয়াড় '+(turn+1)+(turn?' (কালো)':' (সাদা)')+' | স্কোর '+score.join(' - ')+' | স্ট্রাইকার ছুঁয়ে পেছনে টেনে ছাড়ুন'}
function step(){if(!cv.isConnected)return;for(let n=0;n<3;n++){const a=all();a.forEach(o=>{o.x+=o.vx/3;o.y+=o.vy/3;
if(o.x<14+o.r||o.x>346-o.r){o.vx*=-.85;o.x=Math.max(14+o.r,Math.min(346-o.r,o.x))}if(o.y<14+o.r||o.y>346-o.r){o.vy*=-.85;o.y=Math.max(14+o.r,Math.min(346-o.r,o.y))}});
for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,m=p.r+q.r;if(d<m){const nx=dx/d,ny=dy/d,v=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny,o=(m-d)/2;p.x-=nx*o;p.y-=ny*o;q.x+=nx*o;q.y+=ny*o;if(v>0){p.vx-=v*nx;p.vy-=v*ny;q.vx+=v*nx;q.vy+=v*ny}}}
a.forEach(o=>{if([26,334].some(x=>[26,334].some(y=>Math.hypot(o.x-x,o.y-y)<18))){o.vx=o.vy=0;if(o===s)s.out=true;else{coins.splice(coins.indexOf(o),1);const mine=turn?'#222':'#f8ead0';
if(o.col==='#d62828'){score[turn]+=3;keep=true}else{score[o.col==='#222'?1:0]++;if(o.col===mine)keep=true}}}})}
all().forEach(o=>{o.vx*=.975;o.vy*=.975;if(Math.hypot(o.vx,o.vy)<.08)o.vx=o.vy=0});
if(all().some(o=>o.vx||o.vy)){paint();return requestAnimationFrame(step)}
moving=false;if(!left('#222')||!left('#f8ead0'))over=score[0]===score[1]?'ড্র':'খেলোয়াড় '+(score[0]>score[1]?1:2)+' জিতেছে!';if(over)reward(35);
if(!keep||s.out)turn=1-turn;s.out=false;s.x=180;s.y=turn?60:300;paint()}
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*360/r.height]};
let slide=false;cv.onpointerdown=e=>{if(moving||over)return;const [x,y]=at(e);cv.setPointerCapture(e.pointerId);if(Math.hypot(x-s.x,y-s.y)<28)drag=[x,y];else if(Math.abs(y-s.y)<30)slide=true};
cv.onpointermove=e=>{const [x,y]=at(e);if(drag){drag=[x,y];paint()}else if(slide){s.x=Math.max(70,Math.min(290,x));paint()}};
cv.onpointerup=()=>{slide=false;if(!drag)return;let dx=s.x-drag[0],dy=s.y-drag[1];drag=null;const d=Math.hypot(dx,dy);if(d<10)return paint();const k=Math.min(d,100)*.16/d;s.vx=dx*k;s.vy=dy*k;moving=true;keep=false;step()};
paint()}

// ১,৫০০ Enemy: প্রতিটার ছবি নম্বর থেকে তৈরি হয়
const price=k=>k<=1000?20:k<=1400?60:150,rare=k=>k<=1000?'Common':k<=1400?'Rare':'Legendary';
for(let k=1;k<=1500;k++)SHOP['c'+k]=['Enemy #'+k,price(k)];
function enemy(k){const c=el('canvas');c.width=c.height=160;const g=c.getContext('2d');let z=k*7919;const r=n=>(z=(z*48271)%2147483647)%n;
const h=(k*137)%360;g.fillStyle=k<=1000?'#264653':k<=1400?'#5a189a':'#b5651d';g.fillRect(0,0,160,160);
const body='hsl('+h+',75%,55%)';g.fillStyle='hsl('+((h+180)%360)+',80%,70%)';for(const d of [-1,1]){g.beginPath();g.moveTo(80+d*20,60);g.lineTo(80+d*(40+r(30)),8+r(25));g.lineTo(80+d*50,75);g.fill()}
const sides=4+r(7),rad=46+r(14);g.fillStyle=body;g.strokeStyle='#111';g.lineWidth=4;g.beginPath();for(let i=0;i<sides;i++){const a=i*2*Math.PI/sides-.3;g.lineTo(80+Math.cos(a)*rad,92+Math.sin(a)*rad)}g.closePath();g.fill();g.stroke();
const eyes=1+r(3);for(let i=0;i<eyes;i++){const x=80+(i-(eyes-1)/2)*26;disc(g,x,80,10,'#fff');disc(g,x,82,4,'#c1121f')}
g.fillStyle='#111';g.fillRect(56,106,48,14);g.fillStyle='#fff';for(let x=58,n=3+r(3);x<100;x+=48/n){g.beginPath();g.moveTo(x,106);g.lineTo(x+4,116);g.lineTo(x+8,106);g.fill()}
return c.toDataURL('image/png')}

function shop(start=1){page('Enemy দোকান');const ref=db.doc('wallets/'+me.uid),info=box(),jump=field('নম্বর লিখুন (1-1500)'),v=el('div');v.className='grid';let w,from=start;
add(app,info,el('button','দৈনিক ২০ কয়েন নিন',()=>ref.update({coins:w.coins+20,last:now()}).catch(()=>alert('২৪ ঘণ্টা পর আবার নিতে পারবেন।'))),jump,
el('button','খুঁজুন',()=>{from=Math.max(1,Math.min(1500,parseInt(jump.value)||1));draw()}),el('button','আগের',()=>{from=Math.max(1,from-12);draw()}),el('button','পরের',()=>{from=Math.min(1489,from+12);draw()}),v);
function draw(){if(!w)return;info.textContent='INVEX COIN: '+w.coins+' | আপনার Enemy: '+w.owned.filter(i=>i[0]==='c').length;v.textContent='';
for(let k=from;k<from+12&&k<=1500;k++){const id='c'+k,have=w.owned.includes(id),img=el('img');img.src=enemy(k);img.style.cssText='width:100%;border-radius:14px';
const d=box(img,el('b','#'+k+' '+rare(k)));
if(have){const a=el('a','PNG নামান');a.href=img.src;a.download='enemy-'+k+'.png';d.append(el('div'),a)}
else{const b=el('button',price(k)+' কয়েন',()=>ref.update({coins:w.coins-price(k),owned:[...w.owned,id]}));b.disabled=w.coins<price(k);if(b.disabled)b.style.opacity=.5;d.append(b)}v.append(d)}}
watch(ref,d=>{w=d.data();draw()})}

// ---- Owner কয়েন দেবেন ----
const oldProfile=profile;
profile=function(){oldProfile();if(me.email===OWNER)app.append(el('button','👑 কয়েন দিন',giveCoins))};
function giveCoins(){page('Owner: কয়েন দিন');const id=field('ইউজারের X-Code'),n=field('কত কয়েন (1-100000)');n.type='number';
add(app,box(id,n,el('button','কয়েন পাঠান',async()=>{const amount=Number(n.value);if(!Number.isInteger(amount)||amount<1||amount>100000)return alert('সঠিক সংখ্যা দিন');
const s=await db.collection('users').where('xcode','==',id.value.trim().toUpperCase()).get();if(s.empty)return alert('X-Code পাওয়া যায়নি');
if(!confirm(s.docs[0].data().name+' কে '+amount+' কয়েন দেবেন?'))return;
await db.doc('wallets/'+s.docs[0].id).update({coins:firebase.firestore.FieldValue.increment(amount)});n.value='';alert('পাঠানো হয়েছে')})))}

// ---- বাজার, রুম, ভল্ট, আপলোড, Owner Panel ----
const oldHome=home;
home=function(){oldHome();const g=app.querySelector('.grid');
g.append(tile('বাজার','Enemy কেনাবেচা',market),tile('অনলাইন রুম','দুই ফোনে দাবা',room),tile('গোপন নোট','পাসওয়ার্ড দিয়ে',vault),tile('আপলোড','ছবি, ভিডিও, PDF',upload),tile('Achievement','আপনার অর্জন',badges));
if(me.email===OWNER)g.append(tile('Owner Panel','নিয়ন্ত্রণ',panel));
const note=box('');app.append(note);watch(db.doc('notice/main'),d=>note.textContent='📢 '+(d.exists?d.data().text:'কোনো ঘোষণা নেই'));
const req=el('button','',friends);req.hidden=true;app.append(req);watch(db.collection('requests').where('to','==',me.uid),s=>{const c=s.docs.filter(d=>!d.data().ok).length;req.hidden=!c;req.textContent='🔔 '+c+'টি বন্ধু রিকোয়েস্ট'})};

function market(){page('বাজার');const item=field('আপনার Enemy নম্বর'),cost=field('দাম (কয়েন)'),list=el('div');
add(app,box(item,cost,el('button','বিক্রিতে দিন',async()=>{const id='c'+Number(item.value),p=Number(cost.value);if(!Number.isInteger(p)||p<1||p>100000)return alert('দাম ১-১০০০০০ দিন');
await db.doc('market/'+me.uid+'_'+id).set({seller:me.uid,item:id,price:p});alert('তালিকায় উঠেছে')})),list);
watch(db.collection('market').limit(30),s=>{list.textContent='';s.forEach(d=>{const x=d.data(),img=el('img');const label=el('b');art(x.item,img,label);
const mine=x.seller===me.uid;list.append(box(img,label,el('div',x.price+' কয়েন'),el('button',mine?'তুলে নিন':'কিনুন',()=>mine?d.ref.delete():confirm('কিনবেন?')&&buy(d.ref))))})})}
function buy(ref){return db.runTransaction(async t=>{const L=(await t.get(ref)).data();if(!L)throw Error('বিক্রি হয়ে গেছে');
const a=db.doc('wallets/'+me.uid),b=db.doc('wallets/'+L.seller),m=(await t.get(a)).data(),s=(await t.get(b)).data();
if(m.coins<L.price||m.owned.includes(L.item))throw Error('কয়েন কম, অথবা এটা আপনার আছে');
t.update(a,{coins:m.coins-L.price,owned:[...m.owned,L.item],deal:ref.id});t.update(b,{coins:s.coins+L.price,owned:s.owned.filter(i=>i!==L.item),deal:ref.id});t.delete(ref)})}

function room(){page('অনলাইন দাবা');const c=field('রুম কোড');
add(app,box(c,el('button','নতুন প্রাইভেট রুম',async()=>{const id=crypto.randomUUID().slice(0,8).toUpperCase();await db.doc('rooms/'+id).set({host:me.uid,guest:'',moves:[]});online(id)}),
el('button','কোড দিয়ে যোগ দিন',async()=>{const id=c.value.trim().toUpperCase(),ref=db.doc('rooms/'+id),d=(await ref.get()).data();if(!d)return alert('রুম নেই');
if(d.host!==me.uid&&d.guest!==me.uid){if(d.guest)return alert('রুম ভর্তি');await ref.update({guest:me.uid})}online(id)})))}
function online(id){const ref=db.doc('rooms/'+id);ref.get().then(d=>chess(false,{ref,id,white:d.data().host===me.uid}))}

const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
function vault(){page('গোপন নোট');const pw=field('পাসওয়ার্ড (ভুলে গেলে ফেরত পাবেন না)'),t=field('গোপন লেখা',true),list=el('div'),col=db.collection('users/'+me.uid+'/vault');pw.type='password';
add(app,box(pw,t,el('button','লক করে সেভ',async()=>{if(pw.value.length<6||!t.value)return alert('কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড ও লেখা দিন');
const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pw.value,salt),new TextEncoder().encode(t.value));
await col.add({salt:b64(salt),iv:b64(iv),data:b64(data)});t.value=''})),list);
watch(col,s=>{list.textContent='';s.docs.forEach((d,i)=>{const x=d.data(),out=el('div');list.append(box('🔒 নোট '+(i+1),out,
el('button','খুলুন',async()=>{try{out.textContent=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(x.iv)},await key(pw.value,un(x.salt)),un(x.data)))}catch(e){alert('পাসওয়ার্ড ভুল')}}),
el('button','মুছুন',()=>confirm('মুছবেন?')&&d.ref.delete())))})})}

function upload(){page('আপলোড');if(typeof CLOUD==='undefined'||CLOUD==='PASTE')return app.append(box('config.js-এ CLOUD আর PRESET বসান।'));
const f=el('input'),t=field('শিরোনাম'),s=el('select');f.type='file';f.accept='image/*,video/*,application/pdf';
[['post','Community'],['doc','Library'],['video','ভিডিও']].forEach(([v,n])=>{const o=el('option',n);o.value=v;s.append(o)});
const b=el('button','আপলোড করুন',async()=>{const file=f.files[0];if(!file||!t.value.trim())return alert('ফাইল ও শিরোনাম দিন');if(file.size>10e6)return alert('১০ MB-এর ছোট ফাইল দিন');
b.disabled=true;try{const d=new FormData();d.append('file',file);d.append('upload_preset',PRESET);
const r=await(await fetch('https://api.cloudinary.com/v1_1/'+CLOUD+'/auto/upload',{method:'POST',body:d})).json();if(!r.secure_url)throw Error(r.error?.message);
await db.collection('items').add({type:s.value,title:t.value.trim(),url:r.secure_url,uid:me.uid,name:me.displayName,at:now()});alert('আপলোড হয়েছে')}finally{b.disabled=false}});
add(app,box('যার লিংক থাকবে সে-ই ফাইল দেখতে পারবে।',f,t,s,b))}

function badges(){page('Achievement');const v=el('div');app.append(v);watch(db.doc('wallets/'+me.uid),d=>{const w=d.data(),n=w.owned.filter(i=>/^[cx]/.test(i)).length;v.textContent='';
[['প্রথম Enemy',n,1],['শিকারি',n,10],['সংগ্রাহক',n,50],['মাস্টার',n,200],['১০০ কয়েন',w.coins,100],['১০০০ কয়েন',w.coins,1000]].forEach(([name,have,need])=>v.append(box((have>=need?'🏆 ':'🔒 ')+name+' ('+Math.min(have,need)+'/'+need+')')))})}

function panel(){page('Owner Panel');const t=field('সবার জন্য ঘোষণা'),list=el('div');
add(app,box(t,el('button','ঘোষণা দিন',()=>db.doc('notice/main').set({text:t.value.trim()}))),el('button','👑 কয়েন দিন',giveCoins),
el('button','পোস্ট সরান',()=>items('post','Community')),el('button','ডকুমেন্ট সরান',()=>items('doc','Library')),el('button','ভিডিও সরান',()=>items('video','ভিডিও')),list);
watch(db.collection('users').limit(100),s=>{list.textContent='';s.forEach(u=>{if(u.id===me.uid)return;const ref=db.doc('bans/'+u.id),row=box(u.data().name+' | '+u.data().xcode,el('div'));list.append(row);
ref.get().then(d=>{const b=el('button',d.exists?'ব্যান তুলুন':'ব্যান করুন',async()=>{if(!confirm('নিশ্চিত?'))return;await(d.exists?ref.delete():ref.set({at:now()}));panel()});row.append(b)})})})}

// ---- Owner-এর Enemy ও পূর্ণ প্রোফাইল ----
async function cloud(file){if(typeof CLOUD==='undefined'||CLOUD==='PASTE')throw Error('config.js-এ CLOUD আর PRESET বসান');
if(!file||!file.type.startsWith('image/')||file.size>5e6)throw Error('৫ MB-এর ছোট ছবি দিন');
const d=new FormData();d.append('file',file);d.append('upload_preset',PRESET);const r=await(await fetch('https://api.cloudinary.com/v1_1/'+CLOUD+'/image/upload',{method:'POST',body:d})).json();if(!r.secure_url)throw Error('আপলোড হয়নি');return r.secure_url}
function art(id,img,label){if(id[0]==='c'){img.src=enemy(Number(id.slice(1)));if(label)label.textContent='Enemy #'+id.slice(1)}else db.doc('enemies/'+id).get().then(d=>{if(d.exists){img.src=d.data().url;if(label)label.textContent=d.data().name}})}
function thumb(src){const i=el('img');i.src=src||'icon.png';i.style.cssText='width:96px;height:96px;object-fit:cover;border-radius:16px';return i}

const oldPanel=panel;
panel=function(){oldPanel();app.insertBefore(el('button','➕ নতুন Enemy যোগ করুন',addEnemy),app.children[1])};
function addEnemy(){page('নতুন Enemy');const name=field('নাম'),cost=field('দাম (১-১০০০০০ কয়েন)'),f=el('input');f.type='file';f.accept='image/*';
const b=el('button','যোগ করুন',async()=>{const p=Number(cost.value);if(!name.value.trim()||!Number.isInteger(p)||p<1||p>100000)return alert('নাম ও সঠিক দাম দিন');
b.disabled=true;try{const url=await cloud(f.files[0]);await db.doc('enemies/x'+Date.now()).set({name:name.value.trim(),url,price:p,on:true});name.value=cost.value=f.value='';alert('যোগ হয়েছে')}finally{b.disabled=false}});
add(app,box('Gemini বা ChatGPT দিয়ে বানানো ছবি বেছে দিন। অন্যের চরিত্র বা লোগো দেবেন না।',f,name,cost,b),el('button','স্পেশাল দোকান দেখুন',special))}

const oldShop=shop;
shop=function(s){oldShop(s);app.insertBefore(el('button','⭐ স্পেশাল Enemy',special),app.children[1])};
function special(){page('স্পেশাল Enemy');const info=box(),v=el('div');add(app,info,v);const ref=db.doc('wallets/'+me.uid);let w,list=[];
function draw(){if(!w)return;info.textContent='INVEX COIN: '+w.coins;v.textContent='';list.forEach(d=>{const x=d.data(),have=w.owned.includes(d.id),boss=me.email===OWNER;if(!x.on&&!boss)return;
const b=el('button',have?'আপনার আছে':x.price+' কয়েনে কিনুন',()=>ref.update({coins:w.coins-x.price,owned:[...w.owned,d.id]}));b.disabled=have||!x.on||w.coins<x.price;if(b.disabled)b.style.opacity=.5;
const row=box(thumb(x.url),el('div',x.name),b);if(boss)row.append(el('button',x.on?'বিক্রি বন্ধ':'বিক্রি চালু',()=>d.ref.update({on:!x.on})));v.append(row)})}
watch(ref,d=>{w=d.data();draw()});watch(db.collection('enemies'),s=>{list=s.docs;draw()})}

profile=async function(){page('Edit Profile');const ref=db.doc('users/'+me.uid),u=(await ref.get()).data()||{};
const pic=thumb(me.photoURL),f=el('input'),name=field('Your name'),bio=field('About you',true),own=el('div');pic.style.borderRadius='50%';f.type='file';f.accept='image/*';name.value=me.displayName||'';bio.value=u.bio||'';
const save=el('button','Save Profile',async()=>{if(!name.value.trim())return alert('Enter a name');save.disabled=true;try{const photo=f.files[0]?await cloud(f.files[0]):me.photoURL||'';
await me.updateProfile({displayName:name.value.trim().slice(0,40),photoURL:photo});await ref.set({name:me.displayName,photo,bio:bio.value.slice(0,200)},{merge:true});pic.src=photo||'icon.png';alert('Saved')}finally{save.disabled=false}});
add(app,box(pic,el('div','Change photo'),f,name,bio,save),box('UID: '+me.uid+'\nPlayer Code: P-'+me.uid.slice(-6).toUpperCase()+'\nX-Code: '+code(me.uid),el('div'),el('button','Copy X-Code',()=>navigator.clipboard.writeText(code(me.uid)))),
el('button','💰 Shop',()=>shop()),el('button','🛒 Market',market),el('button','🏆 Achievements',badges));
if(me.email===OWNER)app.append(el('button','👑 Owner Panel',panel));
add(app,el('button','Log out',()=>firebase.auth().signOut()),el('h2','My Collection'),own);
watch(db.doc('wallets/'+me.uid),d=>{const w=d.data();own.textContent='';own.append(box('INVEX COIN: '+w.coins));w.owned.forEach(id=>{if(!/^[cx]/.test(id))return own.append(box(SHOP[id]?SHOP[id][0]:id));
const img=thumb(),label=el('div');art(id,img,label);own.append(box(img,label,el('button','Sell',async()=>{const p=Number(prompt('Price in coins?'));if(!Number.isInteger(p)||p<1||p>100000)return;await db.doc('market/'+me.uid+'_'+id).set({seller:me.uid,item:id,price:p});alert('Listed in the market')})))})})};

async function see(uid){page('প্রোফাইল');const u=(await db.doc('users/'+uid).get()).data();const w=(await db.doc('wallets/'+uid).get()).data();
add(app,box(thumb(u.photo),el('h2',u.name),el('div',u.bio||''),el('small',u.xcode+(w?' | সংগ্রহ '+w.owned.length:''))),el('button','চ্যাট',()=>chat(uid)))}

// ---- ফুটবল (পেনাল্টি) ও ক্রিকেট ----
const oldGame=game;
game=function(){oldGame();app.append(el('button','⚽ ফুটবল পেনাল্টি',football),el('button','🏏 ক্রিকেট',cricket))};

function football(){page('ফুটবল পেনাল্টি');const info=box(),cv=canvas(360),g=cv.getContext('2d');add(app,info,cv,el('button','নতুন খেলা',football));
let shots=0,goals=0,bx=180,by=310,kx=180,busy=false,msg='গোলপোস্টের যেখানে মারবেন সেখানে চাপুন';
function paint(){for(let i=0;i<9;i++){g.fillStyle=i%2?'#2f9e50':'#278a44';g.fillRect(0,i*40,360,40)}g.fillStyle='#14213d';g.fillRect(0,0,360,40);for(let i=0;i<90;i++){g.fillStyle=['#ffb703','#fff','#ff6b8b'][i%3];g.fillRect((i*37)%356,(i*13)%34,4,4)}g.strokeStyle='#ffffff66';g.lineWidth=1;for(let x=50;x<=310;x+=13){g.beginPath();g.moveTo(x,50);g.lineTo(x,150);g.stroke()}for(let y=50;y<=150;y+=13){g.beginPath();g.moveTo(50,y);g.lineTo(310,y);g.stroke()}g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(50,50,260,100);
g.fillStyle='#ffb703';g.fillRect(kx-24,90,48,60);disc(g,kx,82,14,'#ffd6a5');disc(g,bx,by,13,'#fff');
info.textContent='শট '+shots+'/5 | গোল '+goals+' | '+msg}
cv.onpointerdown=e=>{if(busy||shots>=5)return;const r=cv.getBoundingClientRect(),tx=(e.clientX-r.left)*360/r.width,ty=(e.clientY-r.top)*360/r.height;if(ty>200)return;
busy=true;const dive=[90,180,270][Math.random()*3|0];let f=0;
(function run(){if(!cv.isConnected)return;f++;const p=f/30;bx=180+(tx-180)*p;by=310+(ty-310)*p;kx=180+(dive-180)*p;paint();if(f<30)return requestAnimationFrame(run);
shots++;const inside=tx>56&&tx<304&&ty>56&&ty<150,saved=inside&&Math.abs(tx-dive)<40&&ty>72;
msg=!inside?'বাইরে!':saved?'সেভ!':'গোল!';if(inside&&!saved)goals++;if(shots>=5)msg+=' খেলা শেষ';paint();if(shots>=5)reward(20+goals*6);
setTimeout(()=>{if(shots<5){bx=180;by=310;kx=180;busy=false;paint()}},900)})()};
paint()}

function cricket(){page('ক্রিকেট');const info=box(),cv=canvas(360),g=cv.getContext('2d');
let balls=0,runs=0,out=0,y=0,live=false,msg='বল ছাড়তে ব্যাট চাপুন। বল হলুদ দাগে এলে মারুন';
const over=()=>balls>=12||out>=3;
function paint(){g.fillStyle='#1b7f3b';g.fillRect(0,0,360,360);g.fillStyle='#2f9e50';g.beginPath();g.ellipse(180,190,172,165,0,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.fillStyle='#d9b77e';g.fillRect(130,20,100,320);
g.fillStyle='#ffe66d';g.fillRect(130,285,100,12);g.fillStyle='#fff';for(const x of [165,178,191])g.fillRect(x,315,5,25);
disc(g,180,24,13,'#1d7ed6');disc(g,146,292,15,'#ffb703');g.save();g.translate(156,300);g.rotate(live?-.9:.4);g.fillStyle='#a9713a';g.fillRect(0,-5,48,11);g.restore();if(live){g.fillStyle='#0003';g.beginPath();g.ellipse(180,y+14,9,4,0,0,7);g.fill();disc(g,180,y,7+y/60,'#c1121f')}info.textContent='রান '+runs+' | উইকেট '+out+'/3 | বল '+balls+'/12\n'+msg+(over()?' | খেলা শেষ':'')}
function end(text){live=false;balls++;msg=text;paint();if(over())reward(Math.min(50,20+runs))}
function bowl(){live=true;y=30;msg='';const speed=3+Math.random()*3;
(function run(){if(!cv.isConnected||!live)return;y+=speed;if(y>330){out++;return end('বোল্ড আউট!')}paint();requestAnimationFrame(run)})()}
const bat=el('button','🏏 ব্যাট',()=>{if(over())return;if(!live)return bowl();const d=Math.abs(y-291);
if(d>60){out++;return end('ক্যাচ আউট!')}const r=d<8?6:d<18?4:d<32?2:1;runs+=r;end(r+' রান!')});
bat.style.cssText='width:100%;padding:18px;font-size:22px';add(app,info,cv,bat,el('button','নতুন খেলা',cricket));paint()}

// ---- ছবি পোস্ট, লাইক, কমেন্ট ----
const oldItems=items;
items=function(type,title){return type==='post'?feed():oldItems(type,title)};
function feed(){page('Community');const t=field('কিছু লিখুন',true),f=el('input'),list=el('div');f.type='file';f.accept='image/*';
const send=el('button','পোস্ট করুন',async()=>{const file=f.files[0],text=t.value.trim();if(!file&&!text)return;send.disabled=true;
try{const url=file?await cloud(file):'';await db.collection('items').add({type:'post',title:text,url,uid:me.uid,name:me.displayName,at:now()});t.value=f.value=''}finally{send.disabled=false}});
add(app,box(t,f,send),list);let inner=[];
watch(db.collection('items').orderBy('at','desc').limit(60),s=>{inner.forEach(u=>u());inner=[];list.textContent='';
s.docs.filter(d=>d.data().type==='post').slice(0,20).forEach(d=>{const x=d.data(),row=box(el('b',x.name),el('div',x.title));
if(x.url&&x.url.startsWith('https://res.cloudinary.com/')){const i=el('img');i.src=x.url;i.style.cssText='width:100%;height:auto;border-radius:14px;border:0';row.append(i)}
const likes=d.ref.collection('likes'),cm=d.ref.collection('comments');let liked=false;
const lb=el('button','🤍 0',()=>liked?likes.doc(me.uid).delete():likes.doc(me.uid).set({at:now()}));
const cl=el('div'),ci=field('কমেন্ট লিখুন');
row.append(lb,cl,ci,el('button','কমেন্ট দিন',async()=>{const text=ci.value.trim();if(!text)return;ci.value='';await cm.add({uid:me.uid,name:me.displayName,text,at:now()})}));
if(x.uid===me.uid||me.email===OWNER)row.append(el('button','পোস্ট মুছুন',()=>confirm('মুছবেন?')&&d.ref.delete()));
const a=likes.onSnapshot(q=>{liked=q.docs.some(z=>z.id===me.uid);lb.textContent=(liked?'❤️ ':'🤍 ')+q.size},()=>{});
const b=cm.orderBy('at').limitToLast(20).onSnapshot(q=>{cl.textContent='';q.forEach(z=>cl.append(el('small',z.data().name+': '+z.data().text)))},()=>{});
inner.push(a,b);subs.push(a,b);list.append(row)})})}

// ---- খেলা শেষে কয়েন ----
function reward(n){db.doc('wallets/'+me.uid).update({coins:firebase.firestore.FieldValue.increment(n),play:now()})
.then(()=>alert('🎉 '+n+' কয়েন পেলেন!')).catch(()=>alert('এবার কয়েন যোগ হয়নি। দুই পুরস্কারের মাঝে অন্তত ১ মিনিট লাগবে।'))}

// ---- খেলার ভেতরের ✕ ও ⋮ মেনু ----
let inGame=false;
const oldEl=el;el=function(tag,text,fn){const e=oldEl(tag,text,fn);if(text==='নতুন খেলা'||text==='আবার খেলুন')e.hidden=true;return e};
const oldClear=clear;clear=function(){oldClear();inGame=false;nav.style.display=me?'flex':'none'};
function frame(restart,rm){inGame=true;nav.style.display='none';app.firstChild.remove();history.pushState({g:1},'');
const bar=el('div'),menu=box();bar.style.cssText='display:flex;justify-content:flex-end;gap:6px';menu.hidden=true;
const leave=async()=>{if(!confirm(rm?'বের হলে দুজনেরই খেলা শেষ হবে। বের হবেন?':'খেলা থেকে বের হবেন?'))return;if(rm)await rm.ref.update({closed:true});home()};
if(!rm)menu.append(el('button','🔄 নতুন ম্যাচ শুরু',()=>{if(confirm('নতুন ম্যাচ শুরু করবেন?'))restart()}));
menu.append(el('button','🚪 বের হয়ে যান',leave));
bar.append(el('button','⋮',()=>{menu.hidden=!menu.hidden}),el('button','✕',leave));app.prepend(bar,menu);
if(rm)watch(rm.ref,d=>{if(d.data().closed&&inGame){home();alert('খেলা শেষ: একজন বের হয়ে গেছেন।')}})}
addEventListener('popstate',()=>{if(inGame)history.pushState({g:1},'')});
const G={chess,cards,ludo,carrom,football,cricket};
chess=function(cpu,rm){G.chess(cpu,rm);frame(()=>chess(cpu),rm)};
cards=function(){G.cards();frame(()=>cards())};
ludo=function(cpu,who){G.ludo(cpu,who);frame(()=>ludo(cpu,who))};
carrom=function(){G.carrom();frame(()=>carrom())};
football=function(){G.football();frame(()=>football())};
cricket=function(){G.cricket();frame(()=>cricket())};

// ---- একসাথে অনেক স্টিকার যোগ ----
const oldAdd=addEnemy;
addEnemy=function(){oldAdd();const f=el('input'),p=field('সবগুলোর দাম (কয়েন)'),info=el('div');f.type='file';f.accept='image/*';f.multiple=true;
const b=el('button','সব একসাথে যোগ করুন',async()=>{const price=Number(p.value);if(!Number.isInteger(price)||price<1||price>100000||!f.files.length)return alert('ছবি ও দাম দিন');
b.disabled=true;let n=0;try{for(const file of f.files){const url=await cloud(file);await db.doc('enemies/x'+Date.now()).set({name:file.name.replace(/\.[^.]+$/,''),url,price,on:true});info.textContent=(++n)+'/'+f.files.length+' যোগ হয়েছে'}}finally{b.disabled=false}});
add(app,box('একসাথে অনেক ছবি',f,p,b,info))};

// ---- হালকা ডিজাইন: সার্চ, বন্ধু, চ্যাট, পোস্ট, প্রোফাইল ----
document.head.append(Object.assign(document.createElement('style'),{textContent:`
body.lt{background:#f0f2f5;color:#111}body.lt .card{background:#fff;border:0!important;color:#111;box-shadow:0 1px 3px #0002}
body.lt h2,body.lt h1{color:#0d8f66}body.lt small{color:#65676b}body.lt input,body.lt textarea{background:#f0f2f5;border:1px solid #ccd0d5;color:#111;border-radius:24px}
body.lt button{background:#e4e6eb;color:#111}body.lt button.go{background:#12a36d;color:#fff}
.row{display:flex;align-items:center;gap:12px;padding:10px;background:#fff;border-radius:14px;margin:4px 0}.row .mid{flex:1;min-width:0}.row b,.row small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body .row img.dp,img.dp{width:48px;height:48px;border-radius:50%;object-fit:cover;border:0;flex:none}
.bub{max-width:78%;width:fit-content;background:#fff;padding:8px 12px;border-radius:14px;margin:6px 0;overflow-wrap:anywhere;white-space:pre-wrap}.bub.my{margin-left:auto;background:#d9fdd3}
.send{position:fixed;left:0;right:0;bottom:0;display:flex;gap:6px;padding:8px;background:#f0f2f5}`}));
const lastClear=clear;clear=function(){lastClear();document.body.classList.remove('lt')};
function light(title){page(title);document.body.classList.add('lt')}
const cache={};const user=id=>cache[id]||(cache[id]=db.doc('users/'+id).get().then(d=>d.data()||{name:'ইউজার'}));
function dp(src){const i=el('img');i.className='dp';i.src=src||'icon.png';return i}
function person(uid,sub,...btns){const i=dp(),n=el('b','...'),s=el('small',sub||''),mid=add(el('div'),n,s);mid.className='mid';const r=add(el('div'),i,mid,...btns);r.className='row';
user(uid).then(u=>{i.src=u.photo||'icon.png';n.textContent=u.name;if(!sub)s.textContent=u.xcode||''});i.onclick=mid.onclick=()=>see(uid);return r}
function go(t,f){const b=el('button',t,f);b.className='go';return b}
async function relation(uid){for(const id of [me.uid+'_'+uid,uid+'_'+me.uid]){const s=await db.collection('requests').where(id.startsWith(me.uid+'_')?'from':'to','==',me.uid).get();const d=s.docs.find(x=>x.id===id);if(d)return d}return null}
async function addFriend(uid){if(await relation(uid))return alert('আগেই রিকোয়েস্ট বা বন্ধুত্ব আছে');await db.doc('requests/'+me.uid+'_'+uid).set({from:me.uid,to:uid,ok:false});alert('রিকোয়েস্ট পাঠানো হয়েছে')}

async function search(){light('খুঁজুন');const q=field('🔍 নাম বা X-Code লিখুন'),list=el('div');add(app,q,list);
const all=(await db.collection('users').limit(300).get()).docs.filter(d=>d.id!==me.uid);
const draw=()=>{const k=q.value.trim().toLowerCase();list.textContent='';all.filter(d=>(d.data().name+' '+d.data().xcode).toLowerCase().includes(k)).slice(0,30).forEach(d=>list.append(person(d.id,'',go('যোগ করুন',()=>addFriend(d.id)))))};q.oninput=draw;draw()}

friends=function(){light('চ্যাট ও বন্ধু');const q=field('🔍 বন্ধু খুঁজুন'),req=el('div'),list=el('div'),got={};add(app,q,go('+ নতুন বন্ধু খুঁজুন',search),req,list);
const filter=()=>[...list.children].forEach(r=>r.style.display=r.textContent.toLowerCase().includes(q.value.toLowerCase())?'':'none');q.oninput=filter;
['from','to'].forEach(side=>watch(db.collection('requests').where(side,'==',me.uid),s=>{got[side]=s.docs;req.textContent='';list.textContent='';
Object.values(got).flat().forEach(d=>{const r=d.data(),o=r.from===me.uid?r.to:r.from;
if(r.ok){const row=person(o,'মেসেজ করতে 💬 চাপুন',go('💬',()=>chat(o)));list.append(row)}
else if(r.to===me.uid)req.append(person(o,'বন্ধু রিকোয়েস্ট',go('গ্রহণ',()=>d.ref.update({ok:true})),el('button','✕',()=>d.ref.delete())));
else req.append(person(o,'অপেক্ষায় আছে',el('button','বাতিল',()=>d.ref.delete())))})}))};

chat=function(o){light('');app.textContent='';nav.style.display='none';
const list=el('div'),t=field('মেসেজ লিখুন'),col=db.collection('chats/'+[me.uid,o].sort().join('_')+'/messages');list.style.paddingBottom='70px';
const send=go('➤',()=>{const text=t.value.trim();if(!text)return;t.value='';return col.add({uid:me.uid,text,at:now()})}),bar=add(el('div'),t,send);bar.className='send';
add(app,person(o,'প্রোফাইল দেখতে চাপুন',el('button','✕',friends)),list,bar);
watch(col.orderBy('at').limitToLast(100),s=>{list.textContent='';s.forEach(d=>{const x=d.data(),b=el('div',x.text);b.className=x.uid===me.uid?'bub my':'bub';if(x.at)b.append(el('small',x.at.toDate().toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'})));list.append(b)});scrollTo(0,document.body.scrollHeight)})};

see=async function(uid){light('প্রোফাইল');const u=(await db.doc('users/'+uid).get()).data(),w=(await db.doc('wallets/'+uid).get()).data()||{owned:[]},mine=uid===me.uid;
const pic=dp(u.photo);pic.style.cssText='width:110px;height:110px';const cover=add(box(pic,el('h2',u.name),el('div',u.bio||''),el('small',u.xcode+' | সংগ্রহ '+w.owned.length)));cover.style.textAlign='center';
if(mine)cover.append(go('✏️ প্রোফাইল বদলান',()=>profile()));else cover.append(go('➕ বন্ধু যোগ',()=>addFriend(uid)),el('button','💬 মেসেজ',async()=>{const r=await relation(uid);r&&r.data().ok?chat(uid):alert('আগে বন্ধু হতে হবে')}));
const show=u.show||[],g=el('div');g.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:8px';add(app,cover,el('h2','কালেকশন'),g);
if(!w.owned.length)g.append(el('small','এখনো কিছু নেই'));
[...w.owned].sort((a,b)=>show.includes(b)-show.includes(a)).forEach(id=>{const img=el('img'),name=el('small',SHOP[id]?SHOP[id][0]:'');img.style.cssText='width:100%;border-radius:12px;border:0;height:auto';const c=box(img,name);c.style.margin='0';if(show.includes(id))c.prepend(el('div','⭐'));
if(/^[cx]/.test(id))art(id,img,name);else img.remove();
if(mine)c.append(el('button',show.includes(id)?'সরান':'⭐ সামনে',async()=>{await db.doc('users/'+uid).set({show:show.includes(id)?show.filter(x=>x!==id):[...show,id].slice(-6)},{merge:true});see(uid)}));g.append(c)})};

feed=function(){light('Community');const t=field('আপনার মনে কী আছে?'),f=el('input'),list=el('div');f.type='file';f.accept='image/*,video/*';let inner=[];
const send=go('পোস্ট করুন',async()=>{const file=f.files[0],text=t.value.trim();if(!file&&!text)return;send.disabled=true;try{const url=file?await media(file):'';await db.collection('items').add({type:'post',title:text,url,uid:me.uid,name:me.displayName,at:now()});t.value=f.value=''}finally{send.disabled=false}});
const top=add(el('div'),dp(me.photoURL),t);top.className='row';add(app,box(top,f,send),list);
watch(db.collection('items').orderBy('at','desc').limit(60),s=>{inner.forEach(x=>x());inner=[];list.textContent='';
s.docs.filter(d=>d.data().type==='post').slice(0,20).forEach(d=>{const x=d.data(),likes=d.ref.collection('likes'),cm=d.ref.collection('comments');let liked=false;
const card=box(person(x.uid,x.at?x.at.toDate().toLocaleDateString('bn-BD'):'এইমাত্র'),el('div',x.title));
if(x.url&&x.url.startsWith('https://res.cloudinary.com/')){const i=el('img');i.src=x.url;i.style.cssText='width:100%;height:auto;border:0;border-radius:8px';if(x.url.includes('/video/upload/')){const m=el('video');m.src=x.url;m.controls=true;m.playsInline=true;m.preload='metadata';m.poster=x.url.replace(/\.\w+$/,'.jpg');m.style.cssText='width:100%;max-height:70vh;border-radius:8px;background:#000';card.append(m)}else card.append(i)}
const lb=el('button','👍 লাইক',()=>liked?likes.doc(me.uid).delete():likes.doc(me.uid).set({at:now()})),cl=el('div'),ci=field('কমেন্ট লিখুন');
const area=add(el('div'),cl,ci,go('পাঠান',async()=>{const text=ci.value.trim();if(!text)return;ci.value='';await cm.add({uid:me.uid,name:me.displayName,text,at:now()})}));area.hidden=true;
const cb=el('button','💬 কমেন্ট',()=>{area.hidden=!area.hidden});add(card,lb,cb);
if(x.uid===me.uid||me.email===OWNER)card.append(el('button','🗑',()=>confirm('মুছবেন?')&&d.ref.delete()));card.append(area);list.append(card);
const a=likes.onSnapshot(q=>{liked=q.docs.some(z=>z.id===me.uid);lb.textContent='👍 '+(q.size||'')+' লাইক';lb.style.color=liked?'#1877f2':''},()=>{}),
b=cm.orderBy('at').limitToLast(20).onSnapshot(q=>{cb.textContent='💬 '+(q.size||'')+' কমেন্ট';cl.textContent='';q.forEach(z=>{const n=el('div',z.data().name+': '+z.data().text);n.className='bub';n.style.background='#f0f2f5';cl.append(n)})},()=>{});inner.push(a,b);subs.push(a,b)})})};

const lastHome=home;home=function(){lastHome();const s=el('button','🔍 মানুষ খুঁজুন',search),m=el('button','👤 আমার প্রোফাইল ও কালেকশন',()=>see(me.uid));s.style.width=m.style.width='100%';app.prepend(s,m)};

// ---- সীমিত সংখ্যা ও লিডারবোর্ড ----
const maxC=k=>200+k%101;
async function purchase(id,price){await db.runTransaction(async t=>{const wr=db.doc('wallets/'+me.uid),sr=db.doc('supply/'+id);
const w=(await t.get(wr)).data(),s=await t.get(sr),sold=s.exists?s.data().sold:0;
const max=id[0]==='c'?maxC(+id.slice(1)):(await t.get(db.doc('enemies/'+id))).data().supply||10;
if(sold>=max)throw Error('সব বিক্রি হয়ে গেছে');if(w.coins<price)throw Error('কয়েন কম');if(w.owned.includes(id))throw Error('এটা আপনার আছে');
t.update(wr,{coins:w.coins-price,owned:[...w.owned,id]});t.set(sr,{sold:sold+1});t.set(db.doc('buys/'+me.uid+'_'+id),{uid:me.uid,price,at:now()})});alert('কেনা হয়েছে 🎉')}
function card(id,img,title,price,max,owned){const left=el('small','...'),b=el('button',owned?'আপনার আছে':price+' কয়েন',()=>purchase(id,price));b.disabled=owned;
watch(db.doc('supply/'+id),d=>{const n=max-(d.exists?d.data().sold:0);left.textContent='বাকি '+n+'/'+max;if(n<=0){b.disabled=true;b.textContent='শেষ'}});const c=box(img,el('b',title),left,b);c.style.margin='0';return c}
function grid(){const g=el('div');g.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';return g}
function pic(src){const i=thumb(src);i.style.cssText='width:100%;border-radius:14px';return i}
shop=function(from){from=from||1;light('দোকান');const ref=db.doc('wallets/'+me.uid),info=box(),g=grid(),jump=field('নম্বর (1-1500)');
add(app,info,go('দৈনিক ২০ কয়েন',async()=>{const w=(await ref.get()).data();await ref.update({coins:w.coins+20,last:now()}).catch(()=>alert('২৪ ঘণ্টা পর আবার নিন'))}),el('button','⭐ স্পেশাল',special),jump,el('button','খুঁজুন',()=>shop(Math.max(1,Math.min(1500,+jump.value||1)))),el('button','পরের',()=>shop(Math.min(1491,from+10))),g);
ref.get().then(d=>{for(let k=from;k<from+10&&k<=1500;k++)g.append(card('c'+k,pic(enemy(k)),'#'+k,price(k),maxC(k),d.data().owned.includes('c'+k)))});watch(ref,d=>info.textContent='INVEX COIN: '+d.data().coins)};
special=async function(){light('স্পেশাল');const g=grid();app.append(g);const w=(await db.doc('wallets/'+me.uid).get()).data(),s=await db.collection('enemies').get();
s.docs.filter(d=>d.data().on).forEach(d=>{const x=d.data();g.append(card(d.id,pic(x.url),x.name,x.price,x.supply||10,w.owned.includes(d.id)))})};
addEnemy=function(){light('নতুন কালেকশন');const f=el('input'),p=field('দাম (কয়েন)'),q=field('প্রতিটা কতটা থাকবে? (যেমন 10)'),info=el('div');f.type='file';f.accept='image/*';f.multiple=true;
const b=go('যোগ করুন',async()=>{const price=+p.value,supply=+q.value;if(!f.files.length||!(price>=1&&price<=100000)||!Number.isInteger(price)||!(supply>=1)||!Number.isInteger(supply))return alert('ছবি, দাম ও সংখ্যা দিন');
b.disabled=true;let n=0;try{for(const file of f.files){const url=await cloud(file);await db.doc('enemies/x'+Date.now()).set({name:file.name.replace(/\.[^.]+$/,''),url,price,supply,on:true});info.textContent=(++n)+'/'+f.files.length}}finally{b.disabled=false}});add(app,box(f,p,q,b,info))};
const lastBuy=buy;buy=function(ref){return db.runTransaction(async t=>{const L=(await t.get(ref)).data();if(!L)throw Error('বিক্রি হয়ে গেছে');const a=db.doc('wallets/'+me.uid),b=db.doc('wallets/'+L.seller),m=(await t.get(a)).data(),s=(await t.get(b)).data();
if(m.coins<L.price||m.owned.includes(L.item))throw Error('কয়েন কম বা আগেই আছে');t.update(a,{coins:m.coins-L.price,owned:[...m.owned,L.item],deal:ref.id});t.update(b,{coins:s.coins+L.price,owned:s.owned.filter(i=>i!==L.item),deal:ref.id});t.delete(ref);t.set(db.doc('buys/'+me.uid+'_'+L.item),{uid:me.uid,price:L.price,at:now()})})};
rank=function(days){days=days||7;light('🏆 লিডারবোর্ড');const list=el('div');add(app,...[['সাপ্তাহিক',7],['মাসিক',30],['বার্ষিক',365]].map(([n,d])=>(d===days?go:(t,f)=>el('button',t,f))(n,()=>rank(d))),el('small','এই সময়ে কেনা কালেকশনের মোট দাম, যা এখনো নিজের কাছে আছে'),list);
db.collection('buys').where('at','>=',new Date(Date.now()-days*864e5)).get().then(async s=>{const sum={},own={};for(const d of s.docs){const x=d.data(),id=d.id.slice(x.uid.length+1);own[x.uid]=own[x.uid]||((await db.doc('wallets/'+x.uid).get()).data()||{owned:[]}).owned;if(own[x.uid].includes(id))sum[x.uid]=(sum[x.uid]||0)+x.price}
const top=Object.entries(sum).sort((a,b)=>b[1]-a[1]).slice(0,20);if(!top.length)list.append(el('div','এখনো কেউ নেই'));top.forEach(([u,v],i)=>list.append(person(u,(['🥇','🥈','🥉'][i]||'#'+(i+1))+' মূল্য '+v)))})};

// ---- নতুন রঙ কার্ড (৪-৬ জন) ----
document.head.append(Object.assign(document.createElement('style'),{textContent:`
.uc{width:58px;height:86px;border-radius:12px;border:4px solid #fff!important;font:800 22px sans-serif;color:#fff!important;padding:0;margin:3px;box-shadow:0 4px 10px #0007;transition:transform .2s;flex:none}
.table{background:radial-gradient(#1f8a5b,#0b3d2a);border-radius:24px;padding:14px;text-align:center;margin:8px 0}
.seat{display:inline-block;padding:6px 10px;margin:3px;border-radius:12px;background:#0006;color:#fff;font-size:13px}.seat.on{background:#ffb703;color:#111;transform:scale(1.1)}
.card,.grid button{backdrop-filter:blur(10px)}button{transition:transform .15s}button:active{transform:scale(.94)}#app{animation:in .3s}@keyframes in{from{opacity:0;transform:translateY(10px)}}`}));
function uno(N){page('রঙ কার্ড: '+N+' জন');const HEX={r:'#e63946',b:'#1d7ed6',g:'#2a9d4b',y:'#e9a100',w:'#222'};
let deck=[];const fill=()=>{for(const c of 'rbgy')for(const v of [0,1,2,3,4,5,6,7,8,9,1,2,3,4,5,6,7,8,9,'⊘','⊘','⇄','⇄','+2','+2'])deck.push({c,v});for(let i=0;i<4;i++)deck.push({c:'w',v:'★'},{c:'w',v:'+4'});deck.sort(()=>Math.random()-.5)};
const take=()=>{if(!deck.length)fill();return deck.pop()};fill();
const hands=Array.from({length:N},()=>Array.from({length:7},take));let top=take();while(top.c==='w'||typeof top.v!=='number')top=take();
let color=top.c,turn=0,dir=1,end='',pick=null,msg='আপনার পালা';const v=el('div');app.append(v);
const fit=x=>x.c==='w'||x.c===color||x.v===top.v;const nx=k=>(turn+dir*k+N*4)%N;
function face(x,f){const b=el('button',String(x.v),f);b.className='uc';b.style.background=x.c==='w'?'conic-gradient(#e63946,#e9a100,#2a9d4b,#1d7ed6,#e63946)':HEX[x.c];return b}
function play(p,i,col){const x=hands[p].splice(i,1)[0];top=x;color=x.c==='w'?col:x.c;msg='';
if(!hands[p].length){end=p===0?'🏆 আপনি জিতেছেন!':'খেলোয়াড় '+(p+1)+' জিতেছে';if(p===0)reward(25);return draw()}
let step=1;if(x.v==='⇄')dir=-dir;if(x.v==='⊘')step=2;const n=x.v==='+2'?2:x.v==='+4'?4:0;if(n){for(let k=0;k<n;k++)hands[nx(1)].push(take());step=2}
if(hands[p].length===1)msg=(p?'খেলোয়াড় '+(p+1):'আপনি')+': শেষ কার্ড!';turn=nx(step);next()}
function next(){draw();if(turn&&!end)setTimeout(bot,900)}
function bot(){if(!v.isConnected||end||!turn)return;const h=hands[turn],i=h.findIndex(fit);
if(i<0){const c=take();h.push(c);if(!fit(c)){turn=nx(1);return next()}return play(turn,h.length-1,'rbgy'[Math.random()*4|0])}
const best=['r','b','g','y'].sort((a,b)=>h.filter(z=>z.c===b).length-h.filter(z=>z.c===a).length)[0];play(turn,i,best)}
function draw(){v.textContent='';const t=el('div');t.className='table';
hands.forEach((h,p)=>{if(!p)return;const s=el('span','🤖 '+(p+1)+' | 🂠 '+h.length);s.className='seat'+(turn===p?' on':'');t.append(s)});
const back=el('button','তুলুন',()=>{if(turn||end||pick!==null)return;const c=take();hands[0].push(c);if(fit(c)){msg='তোলা কার্ডটা দিতে পারেন';draw()}else{turn=nx(1);next()}});back.className='uc';back.style.cssText='background:#111;font-size:14px';
const mid=add(el('div'),back,face(top));const dot=el('div','চলতি রঙ');dot.style.cssText='background:'+HEX[color]+';color:#fff;border-radius:20px;padding:4px';
add(t,mid,dot,el('div',end||(turn?'খেলোয়াড় '+(turn+1)+' ভাবছে...':msg||'আপনার পালা')));v.append(t);
if(end)return v.append(el('button','🔄 নতুন ম্যাচ শুরু',()=>cards(N)));
if(pick!==null){'rbgy'.split('').forEach(c=>{const b=el('button','রঙ নিন',()=>{const i=pick;pick=null;play(0,i,c)});b.className='uc';b.style.cssText='background:'+HEX[c]+';font-size:13px';v.append(b)});return}
const row=el('div');row.style.cssText='display:flex;overflow-x:auto;padding:16px 4px';
hands[0].forEach((x,i)=>{const ok=!turn&&fit(x),b=face(x,()=>{if(!ok)return;if(x.c==='w'){pick=i;draw()}else play(0,i)});if(ok)b.style.transform='translateY(-10px)';else b.style.opacity=.55;row.append(b)});v.append(row)}
draw()}
cards=function(n){if(!n){page('রঙ কার্ড');return [4,5,6].forEach(k=>app.append(go(k+' জন (আপনি + কম্পিউটার)',()=>cards(k))))}uno(n);frame(()=>cards(n))};

// ---- টুলস ----
function tools(){light('টুলস');[['🧮 ক্যালকুলেটর',calc],['🕒 ডিজিটাল ঘড়ি',clock],['✅ To-do',todo],['🎵 Music ও Video',player]].forEach(([n,f])=>{const b=el('button',n,f);b.style.width='100%';app.append(b)})}
function calc(){light('ক্যালকুলেটর');const s=field(''),g=el('div');s.readOnly=true;g.style.cssText='display:grid;grid-template-columns:repeat(4,1fr)';
'789/456*123-0.=+C()⌫'.split('').forEach(k=>g.append(el('button',k,()=>{if(k==='C')s.value='';else if(k==='⌫')s.value=s.value.slice(0,-1);else if(k==='='){try{if(/^[\d+\-*/(). ]+$/.test(s.value))s.value=String(Function('return '+s.value)())}catch(e){s.value='ভুল'}}else s.value+=k})));add(app,s,g)}
function clock(){light('ঘড়ি');const h=el('h1'),d=el('div'),c=add(box(h,d));h.style.cssText='font-size:44px;text-align:center';app.append(c);
const tick=()=>{if(!h.isConnected)return;const n=new Date();h.textContent=n.toLocaleTimeString('bn-BD');d.textContent=n.toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric'});setTimeout(tick,1000)};tick()}
function todo(){light('To-do');const t=field('নতুন কাজ'),list=el('div');let a=[];try{a=JSON.parse(localStorage.getItem('todo'))||[]}catch(e){}
const show=()=>{try{localStorage.setItem('todo',JSON.stringify(a))}catch(e){}list.textContent='';a.forEach((x,i)=>list.append(box(el('button',(x.d?'✅ ':'⬜ ')+x.t,()=>{x.d=!x.d;show()}),el('button','🗑',()=>{a.splice(i,1);show()}))))};
add(app,t,go('যোগ করুন',()=>{if(t.value.trim()){a.push({t:t.value.trim()});t.value='';show()}}),list);show()}
function player(){light('Music ও Video');const f=el('input'),v=el('video'),n=el('div');f.type='file';f.accept='audio/*,video/*';v.controls=true;v.style.width='100%';f.onchange=()=>{const x=f.files[0];if(!x)return;n.textContent=x.name;v.src=URL.createObjectURL(x);v.play()};add(app,box('ফোনের গান বা ভিডিও বেছে নিন',f,n,v))}
const h2=home;home=function(){h2();const b=el('button','🧰 টুলস',tools);b.style.width='100%';app.append(b)};

// ---- বৈজ্ঞানিক ক্যালকুলেটর ----
const saved=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function solveExpr(s){const e=s.replace(/×/g,'*').replace(/÷/g,'/').replace(/π/g,'PI').replace(/\^/g,'**').replace(/√/g,'sqrt').replace(/%/g,'/100');
if(!/^(sin|cos|tan|sqrt|log|ln|PI|[\d+\-*/(). ])+$/.test(e))throw 0;const rad=x=>x*Math.PI/180;
const r=Function('sin','cos','tan','sqrt','log','ln','PI','return '+e)(x=>Math.sin(rad(x)),x=>Math.cos(rad(x)),x=>Math.tan(rad(x)),Math.sqrt,Math.log10,Math.log,Math.PI);
if(!Number.isFinite(r))throw 0;return +r.toFixed(10)}
calc=function(){light('বৈজ্ঞানিক ক্যালকুলেটর');const s=field('0'),out=el('h2'),g=el('div'),h=el('div');let past=saved('calc',[]);s.readOnly=true;s.style.cssText='font-size:28px;text-align:right';
g.style.cssText='display:grid;grid-template-columns:repeat(5,1fr)';
const live=()=>{try{out.textContent=s.value?'= '+solveExpr(s.value):''}catch(e){out.textContent=''}};
const hist=()=>{h.textContent='';past.forEach(x=>h.append(box(x)))};
'sin( cos( tan( log( ln( √( ^ ( ) % 7 8 9 ÷ C 4 5 6 × ⌫ 1 2 3 - π 0 . + ='.split(' ').forEach(k=>{const b=el('button',k.replace('(','')||'(',()=>{
if(k==='C')s.value='';else if(k==='⌫')s.value=s.value.slice(0,-1);else if(k==='='){try{const r=solveExpr(s.value);past=[s.value+' = '+r,...past].slice(0,8);keep('calc',past);s.value=String(r);hist()}catch(e){return alert('হিসাবটা ঠিকভাবে লিখুন')}}else s.value+=k;live()});
if(k==='=')b.className='go';g.append(b)});add(app,s,out,g,el('h2','আগের হিসাব'),h);hist()};

// ---- পড়াশোনা ----
const stats=()=>saved('study',{right:0,total:0});
const WORDS='Brave:সাহসী Ancient:প্রাচীন Generous:উদার Honest:সৎ Curious:কৌতূহলী Enormous:বিশাল Fragile:ভঙ্গুর Diligent:পরিশ্রমী Harmony:সম্প্রীতি Journey:যাত্রা Knowledge:জ্ঞান Victory:বিজয় Silent:নীরব Rapid:দ্রুত Humble:বিনয়ী Danger:বিপদ Freedom:স্বাধীনতা Gratitude:কৃতজ্ঞতা Patience:ধৈর্য Wisdom:প্রজ্ঞা'.split(' ').map(x=>x.split(':'));
const SCI=[['সূর্যের সবচেয়ে কাছের গ্রহ কোনটি?','বুধ','শুক্র','মঙ্গল'],['পানির রাসায়নিক সংকেত কী?','H₂O','CO₂','O₂'],['গাছ খাদ্য তৈরির সময় কোন গ্যাস নেয়?','কার্বন ডাই-অক্সাইড','অক্সিজেন','নাইট্রোজেন'],['মানুষের শরীরে রক্ত পাম্প করে কে?','হৃৎপিণ্ড','ফুসফুস','যকৃৎ'],['বলের SI একক কী?','নিউটন','জুল','ওয়াট'],['কোষের শক্তিঘর কোনটি?','মাইটোকন্ড্রিয়া','নিউক্লিয়াস','রাইবোজোম'],['বাতাসে সবচেয়ে বেশি কোন গ্যাস?','নাইট্রোজেন','অক্সিজেন','আর্গন'],['স্বাভাবিক চাপে পানি কত ডিগ্রি সেলসিয়াসে ফোটে?','১০০','৯০','১২০'],['শব্দ কোনটির ভেতর দিয়ে চলতে পারে না?','শূন্য মাধ্যম','পানি','লোহা'],['সবচেয়ে বড় গ্রহ কোনটি?','বৃহস্পতি','শনি','নেপচুন']];
const mix=a=>[...a].sort(()=>Math.random()-.5);
function study(){light('📚 পড়াশোনা');const s=stats();app.append(box('আপনার ড্যাশবোর্ড\nসঠিক উত্তর: '+s.right+' / '+s.total+'\nসাফল্য: '+(s.total?Math.round(s.right*100/s.total):0)+'%'));
[['🔤 শব্দ শিখুন',flash],['📝 শব্দ কুইজ',()=>quiz('শব্দ কুইজ',mix(WORDS).slice(0,10).map(([e,b])=>[e+' মানে কী?',b,...mix(WORDS.filter(w=>w[1]!==b)).slice(0,2).map(w=>w[1])]))],['🔬 বিজ্ঞান কুইজ',()=>quiz('বিজ্ঞান',mix(SCI))],['➗ গণিত সমাধান',maths],['📖 ডিজিটাল লাইব্রেরি',()=>items('doc','Library')],['🎬 শিক্ষামূলক ভিডিও',()=>items('video','ভিডিও')],['🗒 আমার নোট',notes]].forEach(([n,f])=>{const b=el('button',n,f);b.style.width='100%';app.append(b)})}
function flash(){light('শব্দ শিখুন');let i=0,open=false;const c=box(),show=()=>{c.textContent=(i+1)+'/'+WORDS.length+'\n'+WORDS[i][0]+(open?'\n= '+WORDS[i][1]:'')};c.style.cssText='font-size:30px;text-align:center;padding:40px';
add(app,c,go('অর্থ দেখুন',()=>{open=true;show()}),el('button','পরের শব্দ',()=>{i=(i+1)%WORDS.length;open=false;show()}));show()}
function quiz(title,list){light(title);let i=0,score=0;const v=el('div');app.append(v);
const ask=()=>{v.textContent='';if(i>=list.length)return add(v,box('শেষ! স্কোর '+score+'/'+list.length),go('আবার পড়াশোনায়',study));const [q,right,...wrong]=list[i];let done=false;v.append(box((i+1)+'. '+q));
mix([right,...wrong]).forEach(o=>{const b=el('button',o,()=>{if(done)return;done=true;const s=stats();s.total++;if(o===right){s.right++;score++;b.style.background='#9be15d'}else{b.style.background='#ff8a8a';v.append(box('সঠিক উত্তর: '+right))}keep('study',s);v.append(go('পরের প্রশ্ন',()=>{i++;ask()}))});b.style.width='100%';v.append(b)})};ask()}
function maths(){light('গণিত সমাধান');const a=field('a'),b=field('b'),c=field('c'),out=box('সমীকরণ ax² + bx + c = 0 (সরল সমীকরণ হলে a = 0)');[a,b,c].forEach(x=>x.type='number');
add(app,out,a,b,c,go('ধাপে ধাপে সমাধান',()=>{const A=+a.value,B=+b.value,C=+c.value,f=x=>+x.toFixed(4);
if(!A){out.textContent=B?'bx + c = 0\nx = −c ÷ b\nx = '+f(-C/B):'a অথবা b-এর মান দিন';return}
const D=B*B-4*A*C;out.textContent='D = b² − 4ac = '+f(D)+'\n'+(D<0?'D < 0, তাই বাস্তব সমাধান নেই':'x = (−b ± √D) ÷ 2a\nx₁ = '+f((-B+Math.sqrt(D))/(2*A))+'\nx₂ = '+f((-B-Math.sqrt(D))/(2*A)))}))}
const h3=home;home=function(){h3();const b=el('button','📚 পড়াশোনা',study);b.style.width='100%';app.append(b)};

// ---- শব্দভাণ্ডার ভাগ ১ ----
`ability:সক্ষমতা absent:অনুপস্থিত accept:গ্রহণ-করা accident:দুর্ঘটনা achieve:অর্জন-করা active:সক্রিয় add:যোগ-করা admire:প্রশংসা-করা advice:উপদেশ afraid:ভীত age:বয়স agree:একমত-হওয়া air:বাতাস allow:অনুমতি-দেওয়া alone:একা always:সর্বদা angry:রাগান্বিত animal:প্রাণী answer:উত্তর appear:উপস্থিত-হওয়া apply:আবেদন-করা arrive:পৌঁছানো art:শিল্প ask:জিজ্ঞাসা-করা attack:আক্রমণ attention:মনোযোগ autumn:শরৎকাল avoid:এড়িয়ে-চলা awake:জাগ্রত bad:খারাপ balance:ভারসাম্য bank:তীর/ব্যাংক base:ভিত্তি beautiful:সুন্দর become:হওয়া begin:শুরু-করা behave:আচরণ-করা believe:বিশ্বাস-করা below:নিচে benefit:উপকার best:সর্বোত্তম bird:পাখি birth:জন্ম bitter:তিক্ত blame:দোষ-দেওয়া blind:অন্ধ blood:রক্ত boat:নৌকা body:শরীর boil:সিদ্ধ-করা bone:হাড় book:বই borrow:ধার-নেওয়া bottom:তলদেশ brain:মস্তিষ্ক branch:শাখা bread:রুটি break:ভাঙা breathe:শ্বাস-নেওয়া bridge:সেতু bright:উজ্জ্বল bring:আনা broad:প্রশস্ত build:নির্মাণ-করা burn:পোড়ানো busy:ব্যস্ত buy:কেনা calm:শান্ত care:যত্ন careful:সতর্ক carry:বহন-করা catch:ধরা cause:কারণ certain:নিশ্চিত chance:সুযোগ change:পরিবর্তন cheap:সস্তা child:শিশু choose:পছন্দ-করা city:শহর clean:পরিষ্কার clear:স্পষ্ট clever:চালাক climb:আরোহণ-করা close:বন্ধ-করা cloth:কাপড় cloud:মেঘ cold:ঠান্ডা collect:সংগ্রহ-করা colour:রং come:আসা common:সাধারণ compare:তুলনা-করা complete:সম্পূর্ণ condition:অবস্থা continue:চালিয়ে-যাওয়া control:নিয়ন্ত্রণ cook:রান্না-করা corner:কোণ correct:সঠিক cost:খরচ count:গণনা-করা country:দেশ courage:সাহস cover:ঢেকে-রাখা create:সৃষ্টি-করা cross:পার-হওয়া crowd:ভিড় cruel:নিষ্ঠুর cry:কাঁদা culture:সংস্কৃতি cure:আরোগ্য custom:প্রথা cut:কাটা daily:দৈনিক damage:ক্ষতি dance:নাচ dark:অন্ধকার daughter:কন্যা dawn:ভোর dead:মৃত dear:প্রিয় death:মৃত্যু debt:ঋণ decide:সিদ্ধান্ত-নেওয়া deep:গভীর defeat:পরাজয় defend:রক্ষা-করা delay:বিলম্ব deliver:পৌঁছে-দেওয়া demand:দাবি deny:অস্বীকার-করা depend:নির্ভর-করা describe:বর্ণনা-করা desire:আকাঙ্ক্ষা destroy:ধ্বংস-করা develop:উন্নত-করা die:মারা-যাওয়া different:ভিন্ন difficult:কঠিন dirty:নোংরা discover:আবিষ্কার-করা discuss:আলোচনা-করা disease:রোগ distance:দূরত্ব divide:ভাগ-করা doubt:সন্দেহ draw:আঁকা dream:স্বপ্ন drink:পান-করা drive:চালানো drop:ফোঁটা dry:শুকনো duty:কর্তব্য eager:আগ্রহী early:তাড়াতাড়ি earn:উপার্জন-করা earth:পৃথিবী easy:সহজ eat:খাওয়া education:শিক্ষা effect:প্রভাব effort:প্রচেষ্টা empty:খালি encourage:উৎসাহ-দেওয়া end:শেষ enemy:শত্রু enjoy:উপভোগ-করা enough:যথেষ্ট enter:প্রবেশ-করা equal:সমান escape:পালানো evening:সন্ধ্যা event:ঘটনা exact:যথাযথ example:উদাহরণ exercise:অনুশীলন expect:প্রত্যাশা-করা expensive:দামি explain:ব্যাখ্যা-করা eye:চোখ`.split(' ').forEach(x=>{const p=x.split(':');p[1]=p[1].replace(/-/g,' ');if(!WORDS.some(w=>w[0].toLowerCase()===p[0]))WORDS.push(p)});

// ---- লার্নিং সাইট ----
const NOTES=[['Cell (কোষ)','The basic unit of life. জীবনের গঠন ও কাজের একক।'],['Photosynthesis (সালোকসংশ্লেষণ)','6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂। উদ্ভিদ আলো দিয়ে খাদ্য বানায়।'],['Force (বল)','F = ma। বল = ভর × ত্বরণ।'],['Speed (দ্রুতি)','v = s/t। দূরত্ব ÷ সময়।'],['Density (ঘনত্ব)','ρ = m/V। ভর ÷ আয়তন।'],["Ohm's law (ওহমের সূত্র)",'V = IR। তাপমাত্রা স্থির থাকলে।'],['Atom (পরমাণু)','Protons, neutrons, electrons। প্রোটন, নিউট্রন, ইলেকট্রন।'],['Acid and base (অম্ল ও ক্ষার)','pH < 7 অম্ল, pH > 7 ক্ষার, ২৫°C-এ ৭ নিরপেক্ষ।'],['Energy (শক্তি)','KE = ½mv², PE = mgh।']];
function list(title,rows){light(title);const q=field('🔍 খুঁজুন'),v=el('div');const draw=()=>{v.textContent='';const k=q.value.toLowerCase();rows.filter(r=>(r[0]+r[1]).toLowerCase().includes(k)).slice(0,60).forEach(r=>v.append(box(el('b',r[0]),el('div',r[1]))))};q.oninput=draw;add(app,q,v);draw()}
function mcq(){light('MCQ পরীক্ষা');const w=(n,rev)=>quiz('MCQ',mix(WORDS).slice(0,n).map(x=>{const a=rev?1:0,b=1-a;return[x[a]+(rev?' এর ইংরেজি কী?':' মানে কী?'),x[b],...mix(WORDS.filter(y=>y[b]!==x[b])).slice(0,3).map(y=>y[b])]}));
[['ইংরেজি → বাংলা (১০)',()=>w(10)],['ইংরেজি → বাংলা (৫০)',()=>w(50)],['বাংলা → ইংরেজি (২০)',()=>w(20,1)],['বিজ্ঞান MCQ',()=>quiz('বিজ্ঞান',mix(SCI))]].forEach(([n,f])=>{const b=go(n,f);b.style.width='100%';app.append(b)})}
study=function(){light('📚 লার্নিং');const s=stats();app.append(box('সঠিক উত্তর: '+s.right+' / '+s.total));
[['📝 MCQ পরীক্ষা',mcq],['📖 শব্দভাণ্ডার ('+WORDS.length+')',()=>list('শব্দভাণ্ডার',WORDS)],['🔤 ফ্ল্যাশকার্ড',flash],['🔬 বিজ্ঞান নোট',()=>list('বিজ্ঞান',NOTES)],['➗ সমীকরণ সমাধান',maths],['🗂 লাইব্রেরি',()=>items('doc','Library')],['🎬 ভিডিও',()=>items('video','ভিডিও')],['🗒 আমার নোট',notes]].forEach(([n,f])=>{const b=el('button',n,f);b.style.width='100%';app.append(b)})};

// ---- সায়েন্স ক্যালকুলেটর ----
let isRad=false,ans=0,mem=0;
solveExpr=function(s){let e=s.replace(/×/g,'*').replace(/÷/g,'/').replace(/π/g,'PI').replace(/\^/g,'**').replace(/√/g,'sqrt').replace(/%/g,'/100').replace(/Ans/g,'('+ans+')').replace(/(\d+)!/g,'fact($1)');
if(!/^(asin|acos|atan|sin|cos|tan|sqrt|cbrt|log|ln|fact|PI|e|mod|[\d+\-*/(). ])+$/.test(e))throw 0;e=e.replace(/mod/g,'%');
const k=isRad?1:Math.PI/180,z=x=>Math.abs(x)<1e-12?0:x,f={asin:x=>Math.asin(x)/k,acos:x=>Math.acos(x)/k,atan:x=>Math.atan(x)/k,sin:x=>z(Math.sin(x*k)),cos:x=>z(Math.cos(x*k)),tan:x=>z(Math.tan(x*k)),sqrt:Math.sqrt,cbrt:Math.cbrt,log:Math.log10,ln:Math.log,fact:n=>{if(n>170)throw 0;let r=1;for(let i=2;i<=n;i++)r*=i;return r},PI:Math.PI,e:Math.E};
const r=Function(...Object.keys(f),'return '+e)(...Object.values(f));if(!Number.isFinite(r))throw 0;return +r.toPrecision(12)};
calc=function(){light('সায়েন্স ক্যালকুলেটর');const s=field('0'),out=el('h2'),g=el('div');s.readOnly=true;s.style.cssText='font-size:26px;text-align:right';g.style.cssText='display:grid;grid-template-columns:repeat(5,1fr)';
const K={DEG:'',sin:'sin(',cos:'cos(',tan:'tan(','sin⁻¹':'asin(','cos⁻¹':'acos(','tan⁻¹':'atan(',log:'log(',ln:'ln(',e:'e','√':'√(','∛':'cbrt(','x²':'^2','xʸ':'^','10ˣ':'10^','1/x':'^(-1)','n!':'!',mod:'mod',EXP:'×10^','π':'π','(':'(',')':')','%':'%','M+':'','MR':'',7:'7',8:'8',9:'9','⌫':'',C:'',4:'4',5:'5',6:'6','×':'×','÷':'÷',1:'1',2:'2',3:'3','+':'+','-':'-',0:'0','.':'.',Ans:'Ans','=':''};
const order='DEG sin cos tan π sin⁻¹ cos⁻¹ tan⁻¹ e log ln √ ∛ x² xʸ 10ˣ 1/x n! mod EXP ( ) % M+ MR 7 8 9 ⌫ C 4 5 6 × ÷ 1 2 3 + - 0 . Ans ='.split(' ');
order.forEach(k=>{const b=el('button',k==='DEG'&&isRad?'RAD':k,()=>{if(k==='DEG'){isRad=!isRad;b.textContent=isRad?'RAD':'DEG'}else if(k==='C')s.value='';else if(k==='⌫')s.value=s.value.slice(0,-1);else if(k==='MR')s.value+=mem<0?'('+mem+')':mem;
else if(k==='='||k==='M+'){try{const r=solveExpr(s.value);ans=r;if(k==='M+')mem+=r;else s.value=String(r)}catch(x){return alert('হিসাবটা ঠিকভাবে লিখুন')}}else s.value+=K[k];try{out.textContent=s.value?'= '+solveExpr(s.value):''}catch(x){out.textContent=''}});b.style.padding='10px 2px';if(k==='=')b.className='go';g.append(b)});add(app,s,out,g)};
setTimeout(()=>nav.append(el('button','📚 শিখুন',study),el('button','🧮 ক্যালক',calc)));

// ---- শব্দভাণ্ডার ভাগ ২ ----
`face:মুখ fact:তথ্য fail:ব্যর্থ-হওয়া fair:ন্যায্য faith:বিশ্বাস fall:পড়ে-যাওয়া false:মিথ্যা family:পরিবার famous:বিখ্যাত far:দূরে farmer:কৃষক fast:দ্রুতগামী fat:মোটা father:বাবা fault:দোষ fear:ভয় feed:খাওয়ানো feel:অনুভব-করা female:নারী fever:জ্বর few:অল্প field:মাঠ fight:লড়াই fill:পূর্ণ-করা find:খুঁজে-পাওয়া fine:চমৎকার finger:আঙুল finish:সমাপ্ত-করা fire:আগুন firm:দৃঢ় first:প্রথম fish:মাছ fix:মেরামত-করা flag:পতাকা flame:শিখা flat:সমতল flood:বন্যা floor:মেঝে flow:প্রবাহ flower:ফুল fly:ওড়া fog:কুয়াশা fold:ভাঁজ-করা follow:অনুসরণ-করা food:খাদ্য fool:বোকা foot:পা force:বল foreign:বিদেশি forest:বন forget:ভুলে-যাওয়া forgive:ক্ষমা-করা form:আকার fortune:ভাগ্য forward:সামনে free:মুক্ত fresh:তাজা friend:বন্ধু frighten:ভয়-দেখানো fruit:ফল full:পূর্ণ fun:মজা funny:হাস্যকর future:ভবিষ্যৎ gain:লাভ-করা game:খেলা garden:বাগান gate:ফটক gather:জড়ো-করা general:সাধারণত-প্রযোজ্য gentle:নম্র gift:উপহার girl:মেয়ে give:দেওয়া glad:আনন্দিত glass:কাচ glory:গৌরব go:যাওয়া goal:লক্ষ্য gold:সোনা good:ভালো govern:শাসন-করা grain:শস্যদানা grand:জমকালো grass:ঘাস grateful:কৃতজ্ঞ grave:কবর great:মহান greed:লোভ green:সবুজ greet:অভিবাদন-জানানো grief:শোক ground:ভূমি group:দল grow:বেড়ে-ওঠা guard:পাহারাদার guess:অনুমান-করা guest:অতিথি guide:পথপ্রদর্শক guilty:দোষী habit:অভ্যাস hair:চুল half:অর্ধেক hand:হাত hang:ঝোলানো happen:ঘটা happy:সুখী hard:শক্ত harm:ক্ষতি-করা harvest:ফসল-তোলা haste:তাড়াহুড়া hate:ঘৃণা-করা head:মাথা heal:সেরে-ওঠা health:স্বাস্থ্য hear:শোনা heart:হৃদয় heat:তাপ heaven:স্বর্গ heavy:ভারী height:উচ্চতা help:সাহায্য hero:বীর hide:লুকানো high:উঁচু hill:পাহাড় history:ইতিহাস hit:আঘাত-করা hold:ধরে-রাখা hole:গর্ত holiday:ছুটির-দিন holy:পবিত্র home:বাড়ি honey:মধু honour:সম্মান hope:আশা horse:ঘোড়া hot:গরম hour:ঘণ্টা house:ঘর huge:বিরাট human:মানুষ hunger:ক্ষুধা hunt:শিকার-করা hurry:তাড়া-করা hurt:ব্যথা-দেওয়া husband:স্বামী ice:বরফ idea:ধারণা idle:অলস ignore:উপেক্ষা-করা ill:অসুস্থ image:প্রতিচ্ছবি imagine:কল্পনা-করা imitate:অনুকরণ-করা important:গুরুত্বপূর্ণ improve:উন্নতি-করা include:অন্তর্ভুক্ত-করা income:আয় increase:বৃদ্ধি-করা industry:শিল্পকারখানা inform:জানানো injury:আঘাত ink:কালি innocent:নির্দোষ inside:ভিতরে insist:জোর-দেওয়া inspire:অনুপ্রাণিত-করা instead:পরিবর্তে insult:অপমান intelligent:বুদ্ধিমান intend:ইচ্ছা-করা interest:আগ্রহ invent:উদ্ভাবন-করা invite:আমন্ত্রণ-করা iron:লোহা island:দ্বীপ jealous:ঈর্ষান্বিত jewel:রত্ন job:চাকরি join:যোগদান-করা joke:কৌতুক joy:আনন্দ judge:বিচারক juice:রস jump:লাফ-দেওয়া jungle:জঙ্গল just:ন্যায়পরায়ণ justice:ন্যায়বিচার keen:তীক্ষ্ণ keep:রাখা key:চাবি kick:লাথি-মারা kill:হত্যা-করা kind:দয়ালু king:রাজা kitchen:রান্নাঘর knee:হাঁটু knife:ছুরি knock:টোকা-দেওয়া know:জানা labour:শ্রম lack:অভাব lake:হ্রদ lamp:বাতি land:জমি language:ভাষা large:বড় last:শেষের late:দেরি laugh:হাসা law:আইন lay:বিছানো lazy:অলস-প্রকৃতির lead:নেতৃত্ব-দেওয়া leaf:পাতা learn:শেখা least:সবচেয়ে-কম leave:ত্যাগ-করা left:বাম lend:ধার-দেওয়া length:দৈর্ঘ্য lesson:পাঠ letter:চিঠি level:স্তর liberty:মুক্তি library:গ্রন্থাগার lie:মিথ্যা-বলা life:জীবন lift:উত্তোলন-করা light:আলো like:পছন্দ-করা limit:সীমা line:রেখা lion:সিংহ lip:ঠোঁট listen:মন-দিয়ে-শোনা little:ছোট live:বাস-করা load:বোঝা lock:তালা lonely:নিঃসঙ্গ long:লম্বা look:তাকানো loose:ঢিলা lose:হারানো loss:লোকসান loud:উচ্চস্বর love:ভালোবাসা low:নিচু loyal:অনুগত luck:কপাল lunch:দুপুরের-খাবার`.split(' ').forEach(x=>{const p=x.split(':');p[1]=p[1].replace(/-/g,' ');if(!WORDS.some(w=>w[0].toLowerCase()===p[0]))WORDS.push(p)});

// ---- ১১ বনাম ১১ কাপ ফুটবল ----
const NAT=[['বাংলাদেশ','#006a4e',70],['আর্জেন্টিনা','#6ec6ff',88],['ব্রাজিল','#ffd60a',87],['ফ্রান্স','#1d3fbf',88],['স্পেন','#d00000',86],['জার্মানি','#eeeeee',84],['পর্তুগাল','#7a0019',85],['ইংল্যান্ড','#c9c9ff',85],['জাপান','#14213d',78],['মরক্কো','#2d6a4f',80],['সৌদি আরব','#38b000',72],['জর্ডান','#ff5d8f',70]];
const CUPS=['বিশ্ব কাপ','এশিয়া কাপ','আমেরিকা কাপ'],ROUND=['গ্রুপ ম্যাচ','কোয়ার্টার ফাইনাল','সেমি ফাইনাল','ফাইনাল 🏆'];
function btn(t,f,col){const b=go(t,f);b.style.width='100%';if(col)b.style.background=col;return b}
football=function(){page('⚽ কাপ বাছুন');CUPS.forEach((c,i)=>app.append(btn('🏆 '+c,()=>pickTeam(c),['#3a0ca3','#9d0208','#005f73'][i])))};
function pickTeam(cup){page('আপনার দেশ');const g=grid();NAT.forEach((n,i)=>{const b=el('button',n[0]+' '+n[2],()=>preview(cup,i,0));b.style.cssText='border-left:10px solid '+n[1]+';margin:0';g.append(b)});app.append(g)}
function preview(cup,me_,round){page(cup+' | '+ROUND[round]);let o;do{o=Math.random()*NAT.length|0}while(o===me_);
app.append(box(NAT[me_][0]+' ('+NAT[me_][2]+')\n🆚\n'+NAT[o][0]+' ('+NAT[o][2]+')'),btn('খেলা শুরু',()=>match(cup,me_,o,round)))}
function match(cup,a,b,round){page(ROUND[round]);const W=600,H=900,info=box(),cv=el('canvas'),g=cv.getContext('2d');cv.width=360;cv.height=440;cv.style.cssText='width:100%;border-radius:16px;touch-action:none';
const F=[[.5,.03],[.15,.24],[.38,.2],[.62,.2],[.85,.24],[.15,.46],[.38,.43],[.62,.43],[.85,.46],[.37,.68],[.63,.68]];
const P=[0,1].flatMap(t=>F.map(([x,y],i)=>({t,i,hx:(t?1-x:x)*W,hy:(t?y:1-y)*H,x:0,y:0})));
const ball={x:0,y:0,vx:0,vy:0,own:null,cool:0},score=[0,0],joy={x:0,y:0};let ctl=P[9],start=null,sprint=false,left=120,prev=0,over=false,msg='',freeze=0;
function kickoff(t){P.forEach(p=>{p.x=p.hx;p.y=p.t?Math.min(p.hy,H/2-20):Math.max(p.hy,H/2+20)});const k=P[t*11+9];k.x=W/2;k.y=H/2;ball.own=k;ball.x=W/2;ball.y=H/2;freeze=50}
const d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
function kick(x,y,s){const p=ball.own;if(!p)return;const k=Math.hypot(x-ball.x,y-ball.y)||1;ball.vx=(x-ball.x)/k*s;ball.vy=(y-ball.y)/k*s;ball.own=null;ball.cool=14;ball.from=p}
function pass(){const p=ball.own;if(!p)return;const ax=joy.x,ay=joy.y||(joy.x?0:p.t?1:-1);const best=P.filter(q=>q.t===p.t&&q!==p&&q.i).map(q=>{const k=d(p,q);return[((q.x-p.x)*ax+(q.y-p.y)*ay)/k*300-k,q]}).sort((m,n)=>n[0]-m[0])[0][1];kick(best.x,best.y,Math.min(11,4+d(p,best)/45));if(!p.t)ctl=best}
function shoot(){const p=ball.own;if(!p)return;kick(W/2+(p.t?(Math.random()-.5)*150:joy.x*75+(Math.random()-.5)*50),p.t?H+30:-30,12)}
function move(p,x,y,s){const k=Math.hypot(x-p.x,y-p.y);if(k>2){p.x+=(x-p.x)/k*Math.min(s,k);p.y+=(y-p.y)/k*Math.min(s,k)}}
function step(){if(freeze>0)return freeze--;const o=ball.own;
if(!o||o.t){const near=P.filter(p=>!p.t&&p.i).sort((m,n)=>d(m,ball)-d(n,ball))[0];if(d(near,ball)+40<d(ctl,ball))ctl=near}else ctl=o;
const chase=[0,1].map(t=>P.filter(p=>p.t===t&&p.i&&p!==ctl).sort((m,n)=>d(m,ball)-d(n,ball))[0]);
P.forEach(p=>{const sp=1.7+NAT[p.t?b:a][2]/140;if(p===ctl){const s=sp*(sprint?1.6:1.15);p.x+=joy.x*s;p.y+=joy.y*s}
else if(!p.i)move(p,Math.max(W/2-65,Math.min(W/2+65,ball.x)),p.t?28:H-28,sp*.95);
else if(p===o){const gy=p.t?H:0;if(Math.abs(p.y-gy)<230&&Math.random()<.04)shoot();else if(P.some(q=>q.t!==p.t&&d(p,q)<40)&&Math.random()<.03)pass();else move(p,W/2+(p.hx-W/2)*.4,gy,sp*.85)}
else if(p===chase[p.t]&&(!o||o.t!==p.t))move(p,ball.x,ball.y,sp*.95);
else move(p,p.hx+(ball.x-W/2)*.25,p.hy+(ball.y-H/2)*.6+(o&&o.t===p.t?(p.t?90:-90):0),sp*.75);
p.x=Math.max(8,Math.min(W-8,p.x));p.y=Math.max(8,Math.min(H-8,p.y))});
if(ball.cool)ball.cool--;
if(ball.own){const p=ball.own;ball.x=p.x;ball.y=p.y+(p.t?11:-11);const th=P.find(q=>q.t!==p.t&&d(p,q)<18);if(th&&p.i&&Math.random()<(th.t?NAT[b][2]/3000:.05))ball.own=th}
else{ball.x+=ball.vx;ball.y+=ball.vy;ball.vx*=.983;ball.vy*=.983;
const c=P.find(p=>(!ball.cool||p!==ball.from)&&d(p,ball)<(p.i?14:21));if(c&&(c.i||Math.random()<.8)){ball.own=c;if(!c.i)setTimeout(()=>{if(ball.own===c)pass()},700)}
const inGoal=Math.abs(ball.x-W/2)<75;if(ball.y<0||ball.y>H){if(inGoal){const t=ball.y<0?0:1;score[t]++;msg='⚽ গোল! '+NAT[t?b:a][0];kickoff(1-t);if(left<=0)end()}else{ball.vy*=-.5;ball.y=Math.max(0,Math.min(H,ball.y))}}
if(ball.x<0||ball.x>W){ball.vx*=-.6;ball.x=Math.max(0,Math.min(W,ball.x))}}}
function paint(){const cx=Math.max(-20,Math.min(W-340,ball.x-180)),cy=Math.max(-40,Math.min(H-400,ball.y-220));g.fillStyle='#14213d';g.fillRect(0,0,360,440);g.save();g.translate(-cx,-cy);
for(let i=0;i<12;i++){g.fillStyle=i%2?'#3a9d45':'#33903e';g.fillRect(0,i*75,W,75)}g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(0,0,W,H);g.beginPath();g.moveTo(0,H/2);g.lineTo(W,H/2);g.stroke();g.beginPath();g.arc(W/2,H/2,70,0,7);g.stroke();
g.strokeRect(150,0,300,130);g.strokeRect(150,H-130,300,130);g.fillStyle='#fff8';g.fillRect(W/2-75,-22,150,22);g.fillRect(W/2-75,H,150,22);
P.forEach(p=>{g.fillStyle='#0004';g.beginPath();g.ellipse(p.x+4,p.y+9,11,5,0,0,7);g.fill();disc(g,p.x,p.y,11,p.i?NAT[p.t?b:a][1]:'#ff7b00');disc(g,p.x,p.y-9,5,'#e0ac69');
if(p===ctl){g.strokeStyle='#ffe600';g.lineWidth=3;g.beginPath();g.ellipse(p.x,p.y+6,17,9,0,0,7);g.stroke()}});disc(g,ball.x,ball.y,6,'#fff');g.restore();
if(start){g.fillStyle='#fff3';g.beginPath();g.arc(start[0],start[1],45,0,7);g.fill();disc(g,start[0]+joy.x*35,start[1]+joy.y*35,18,'#ddd')}
info.textContent=NAT[a][0]+' '+score[0]+' - '+score[1]+' '+NAT[b][0]+'\n⏱ '+(left>0?Math.ceil(left)+' সে.':'গোল্ডেন গোল')+(msg?' | '+msg:'')}
function end(){over=true;const win=score[0]>score[1];if(win)reward(round===3?50:30);paint();
v.append(box(win?(round===3?'🏆 '+cup+' চ্যাম্পিয়ন!':'জিতেছেন! পরের রাউন্ডে'):'হেরে গেছেন'),btn(win&&round<3?'পরের ম্যাচ':'নতুন কাপ',()=>{if(win&&round<3)preview(cup,a,round+1);else football()}))}
function loop(t){if(!cv.isConnected||over)return;const dt=prev?Math.min(.05,(t-prev)/1000):0;prev=t;if(!freeze)left-=dt;step();if(left<=0&&score[0]!==score[1]&&!over)end();if(!over){paint();requestAnimationFrame(loop)}}
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*440/r.height]};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);start=at(e)};cv.onpointermove=e=>{if(!start)return;const p=at(e),x=p[0]-start[0],y=p[1]-start[1],k=Math.max(35,Math.hypot(x,y));joy.x=x/k;joy.y=y/k};
cv.onpointerup=cv.onpointercancel=()=>{start=null;joy.x=joy.y=0};
const bar=el('div'),v=el('div');bar.style.cssText='display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px';
const key=(t,col,down,up)=>{const k=el('button',t);k.style.cssText='background:'+col+';padding:18px 0;touch-action:none;user-select:none';k.onpointerdown=down;k.onpointerup=k.onpointercancel=up||null;bar.append(k)};
key('🎯 পাস','#4cc9f0',()=>{if(ball.own===ctl)pass()});key('💥 শট','#ff6b6b',()=>{if(ball.own===ctl)shoot()});key('⚡ দৌড়','#80ed99',()=>sprint=true,()=>sprint=false);
add(app,info,cv,bar,v);kickoff(0);requestAnimationFrame(loop);frame(()=>match(cup,a,b,round))}

// ---- বন্ধুর সাথে অনলাইন রুম ----
function win(rm,me_){const k='won-'+rm.id;if(!me_||saved(k,0))return;keep(k,1);reward(50)}
room=function(){light('👥 বন্ধুর সাথে খেলুন');const c=field('বন্ধুর দেওয়া রুম কোড');
const create=async game=>{const id=crypto.randomUUID().slice(0,6).toUpperCase();await db.doc('rooms/'+id).set({host:me.uid,guest:'',moves:[],game});online(id)};
add(app,box('একজন রুম বানাবে, অন্যজন সেই কোড দিয়ে যোগ দেবে।',go('🎲 নতুন Ludo রুম',()=>create('ludo')),go('♟ নতুন দাবা রুম',()=>create('chess'))),box(c,go('যোগ দিন',async()=>{const id=c.value.trim().toUpperCase(),ref=db.doc('rooms/'+id),d=(await ref.get()).data();if(!d||d.closed)return alert('রুম নেই');
if(d.host!==me.uid&&d.guest!==me.uid){if(d.guest)return alert('রুম ভর্তি');await ref.update({guest:me.uid})}online(id)})))};
online=async function(id){const ref=db.doc('rooms/'+id),d=(await ref.get()).data(),rm={ref,id,white:d.host===me.uid,moves:d.moves};if(d.game==='ludo'){G.ludo(false,[0,2],rm);frame(null,rm)}else chess(false,rm)};
const lastGame=game;game=function(){lastGame();app.append(el('button','👥 বন্ধুর সাথে অনলাইন Ludo / দাবা',room))};

// ---- ভিডিও আপলোড, লোডিং, ম্যাথ সলভার ----
document.head.append(Object.assign(document.createElement('style'),{textContent:`
.load{position:fixed;inset:0;background:#0008;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;z-index:50;color:#fff;font-weight:700}
.load i,#app:empty:after{content:'';width:52px;height:52px;border-radius:50%;border:6px solid #fff4;border-top-color:#ffb703;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}button{min-height:44px;touch-action:manipulation}img,video{max-width:100%}`}));
async function media(file){const video=file.type.startsWith('video/');if(!video&&!file.type.startsWith('image/'))throw Error('শুধু ছবি বা ভিডিও দিন');
if(file.size>(video?40e6:10e6))throw Error(video?'৪০ MB-এর ছোট ভিডিও দিন':'১০ MB-এর ছোট ছবি দিন');
const box_=el('div'),p=el('div','আপলোড হচ্ছে... 0%');box_.className='load';add(box_,el('i'),p);document.body.append(box_);
try{return await new Promise((ok,no)=>{const x=new XMLHttpRequest(),d=new FormData();d.append('file',file);d.append('upload_preset',PRESET);
x.open('POST','https://api.cloudinary.com/v1_1/'+CLOUD+'/'+(video?'video':'image')+'/upload');x.upload.onprogress=e=>p.textContent='আপলোড হচ্ছে... '+Math.round(e.loaded*100/e.total)+'%';
x.onload=()=>{let r={};try{r=JSON.parse(x.responseText)}catch(e){}r.secure_url?ok(r.secure_url):no(Error(r.error?.message||'আপলোড হয়নি'))};x.onerror=()=>no(Error('ইন্টারনেট সমস্যা'));x.send(d)})}finally{box_.remove()}}
function solveMath(text){const bn='০১২৩৪৫৬৭৮৯';let s=text.replace(/[০-৯]/g,c=>bn.indexOf(c)).replace(/\s/g,'').replace(/X/g,'x').replace(/²/g,'^2').replace(/−/g,'-');
if(!s.includes('='))return 'মান = '+solveExpr(s);
const parts=s.split('=');if(parts.length!==2)throw 0;const e='('+parts[0]+')-('+parts[1]+')';
const F=v=>solveExpr(e.replace(/(\d|\)|x)(?=x|\()/g,'$1*').replace(/x/g,'('+v+')'));
const c=F(0),p=F(1),m=F(-1),a=(p+m)/2-c,b=(p-m)/2,r=v=>+v.toFixed(5);
for(const v of [2,3,5])if(Math.abs(F(v)-(a*v*v+b*v+c))>1e-6)return 'এটা সরল বা দ্বিঘাত সমীকরণ নয়, সমাধান করতে পারছি না';
if(Math.abs(a)<1e-9){if(Math.abs(b)<1e-9)return Math.abs(c)<1e-9?'সব মানই সমাধান':'কোনো সমাধান নেই';return 'ধাপ ১: '+r(b)+'x + ('+r(c)+') = 0\nধাপ ২: x = '+r(-c)+' ÷ '+r(b)+'\nউত্তর: x = '+r(-c/b)}
const D=b*b-4*a*c,head='a = '+r(a)+', b = '+r(b)+', c = '+r(c)+'\nD = b² − 4ac = '+r(D)+'\n';
return head+(D<0?'D < 0, বাস্তব সমাধান নেই':'x = (−b ± √D) ÷ 2a\nউত্তর: x = '+r((-b+Math.sqrt(D))/(2*a))+', '+r((-b-Math.sqrt(D))/(2*a)))}
maths=function(){light('➗ ম্যাথ সলভার');const q=field('যেমন: 2x+3=11 বা x^2-5x+6=0 বা 25*4+10'),out=box('অঙ্ক লিখে সমাধান চাপুন');
add(app,q,go('সমাধান করো',()=>{try{out.textContent=solveMath(q.value)}catch(e){out.textContent='বুঝতে পারিনি। শুধু সংখ্যা, x আর + - * / ^ ( ) = ব্যবহার করুন।'}}),out)};
tools=function(){light('টুলস');[['➗ ম্যাথ সলভার',maths],['🧮 ক্যালকুলেটর',calc],['✅ To-do',todo],['🎵 Music ও Video',player]].forEach(([n,f])=>{const b=el('button',n,f);b.style.width='100%';app.append(b)})};

// ---- নতুন ক্রিকেট ----
cricket=function(overs){if(!overs){light('🏏 ক্রিকেট');app.append(btn('২ ওভারের ম্যাচ',()=>cricket(2)),btn('৫ ওভারের ম্যাচ',()=>cricket(5)));return}
page('🏏 রান তাড়া');const target=overs*(8+(Math.random()*5|0)),info=box(),cv=canvas(360),g=cv.getContext('2d');let runs=0,out=0,balls=0,t=0,state='wait',speed=0,line=0,hit=null,swing=0,msg='বল করতে যেকোনো শট চাপুন';
const done=()=>runs>=target||out>=3||balls>=overs*6;
function paint(){const sky=g.createLinearGradient(0,0,0,120);sky.addColorStop(0,'#0b1d51');sky.addColorStop(1,'#3a6ea5');g.fillStyle=sky;g.fillRect(0,0,360,120);
for(let i=0;i<220;i++){g.fillStyle=['#ffb703','#fff','#ff6b8b','#4cc9f0'][i%4];g.fillRect((i*47)%360,62+(i*29)%52,3,3)}for(const x of [30,330]){g.fillStyle='#fff';g.fillRect(x-14,14,28,12);g.fillRect(x-2,26,4,60)}
g.fillStyle='#2f9e50';g.fillRect(0,115,360,245);g.fillStyle='#d9b77e';g.beginPath();g.moveTo(155,135);g.lineTo(205,135);g.lineTo(275,345);g.lineTo(85,345);g.fill();g.fillStyle='#fff';g.fillRect(105,295,150,3);
for(const x of [171,180,189])g.fillRect(x,126,3,20);for(const x of [164,180,196])g.fillRect(x-2,300,5,42);
disc(g,180,128-(state==='ball'?0:4),8,'#e63946');
disc(g,142,262,13,'#1d7ed6');g.fillStyle='#1d4ed8';g.fillRect(133,275,18,34);g.save();g.translate(152,284);g.rotate(swing>0?-1.9+swing/10:.9);g.fillStyle='#c68b59';g.fillRect(0,-6,54,12);g.restore();
if(state==='ball'){const y=135+t*t*170,x=180+line*t;g.fillStyle='#0004';g.beginPath();g.ellipse(x,y+12,4+t*7,3,0,0,7);g.fill();disc(g,x,y-Math.sin(t*3.14)*24,3+t*6,'#c1121f')}
if(hit){disc(g,hit.x,hit.y,hit.r,'#c1121f')}
if(state==='ball'){g.fillStyle='#0008';g.fillRect(20,8,320,14);g.fillStyle='#80ed99';g.fillRect(20+320*.82,8,320*.12,14);g.fillStyle='#fff';g.fillRect(20+320*Math.min(1,t),5,4,20)}
info.textContent='রান '+runs+'/'+out+' | ওভার '+(balls/6|0)+'.'+balls%6+' | লক্ষ্য '+target+(done()?'':' (দরকার '+(target-runs)+')')+'\n'+msg}
function finish(text,r){state='wait';balls++;msg=text;runs+=r;if(done()){const won=runs>=target;msg+=won?' | 🏆 আপনি জিতেছেন!':' | হেরে গেছেন';if(won)reward(overs>2?50:30);keys.textContent='';keys.append(btn('আবার ম্যাচ',()=>cricket()))}paint()}
function loop(){if(!cv.isConnected)return;if(state==='ball'){t+=speed;if(t>=1.08){if(Math.abs(line)<22){out++;finish('বোল্ড! ❌',0)}else finish('ডট বল',0)}}
if(swing>0)swing--;if(hit){hit.x+=hit.dx;hit.y+=hit.dy;hit.r*=.97;if(hit.y<60||hit.x<0||hit.x>360)hit=null}paint();if(state==='ball'||swing||hit)requestAnimationFrame(loop)}
function shot(power){if(done())return;if(state==='wait'){const running=swing>0||hit;state='ball';t=0;hit=null;speed=.009+Math.random()*.008;line=Math.random()*90-45;msg='সবুজ দাগে এলে মারুন!';if(!running)loop();return}
swing=12;const d=Math.abs(t-.88),win_=[.13,.09,.06][power];if(d>win_*2)return finish('ফস্কে গেল',0);
hit={x:180+line*t,y:135+t*t*170,dx:(Math.random()-.5)*14,dy:-4-power*4,r:9};
if(d>win_){if(power&&Math.random()<.25*power){out++;return finish('ক্যাচ আউট! ❌',0)}return finish('১ রান',1)}
const r=power===0?(d<.05?2:1):power===1?(d<.04?4:2):(d<.03?6:4);finish(r===6?'ছক্কা! 🎆':r===4?'চার! 🔥':r+' রান',r)}
const keys=el('div');keys.style.cssText='display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px';
[['🛡 ঠেকাও',0],['🏏 ড্রাইভ',1],['💥 ছক্কা',2]].forEach(([n,p])=>{const k=go(n,()=>shot(p));k.style.background=['#4cc9f0','#80ed99','#ff6b6b'][p];keys.append(k)});add(app,info,cv,keys);paint();frame(()=>cricket(overs))};

// ---- PDF রিডার ----
function pdfReader(){light('📄 PDF রিডার');const f=el('input'),info=el('div','ফোনের একটা PDF বেছে নিন'),cv=el('canvas');f.type='file';f.accept='application/pdf';cv.style.cssText='width:100%;background:#fff;border-radius:8px';let doc,n=1,task;
const lib=()=>window.pdfjsLib?Promise.resolve():new Promise((ok,no)=>{const s=el('script'),base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';s.src=base+'pdf.min.js';s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.js';ok()};s.onerror=()=>no(Error('ইন্টারনেট দেখুন'));document.head.append(s)});
async function show(){if(!doc)return;if(task)task.cancel();const p=await doc.getPage(n),v=p.getViewport({scale:2});cv.width=v.width;cv.height=v.height;info.textContent='পাতা '+n+' / '+doc.numPages;task=p.render({canvasContext:cv.getContext('2d'),viewport:v});task.promise.catch(()=>{})}
f.onchange=async()=>{if(!f.files[0])return;info.textContent='খুলছে...';try{await lib();doc=await pdfjsLib.getDocument({data:await f.files[0].arrayBuffer(),isEvalSupported:false}).promise;n=1;show()}catch(e){info.textContent='PDF খোলা যায়নি'}};
const bar=add(el('div'),el('button','◀ আগের',()=>{if(n>1){n--;show()}}),go('পরের ▶',()=>{if(doc&&n<doc.numPages){n++;show()}}));add(app,f,info,bar,cv)}

// ---- থিম ----
const THEMES={'বেগুনি':'linear-gradient(160deg,#3b1055,#7a1f5c 45%,#0f5e59)','সমুদ্র':'linear-gradient(160deg,#03045e,#0077b6,#00b4d8)','বন':'linear-gradient(160deg,#081c15,#1b4332,#40916c)','সূর্যাস্ত':'linear-gradient(160deg,#6a040f,#d00000,#f48c06)','রাত':'linear-gradient(160deg,#000,#14213d)'};
const themeCss=el('style');document.head.append(themeCss);
function setTheme(n){themeCss.textContent='body:not(.lt){background:'+(THEMES[n]||THEMES['বেগুনি'])+' fixed}';keep('theme',n)}
setTheme(saved('theme','বেগুনি'));
function themes(){page('🎨 থিম');Object.entries(THEMES).forEach(([n,c])=>app.append(btn(n,()=>setTheme(n),c))) ;app.querySelectorAll('button.go').forEach(b=>b.style.color='#fff')}
const h5=home;home=function(){h5();app.append(btn('📄 PDF রিডার',pdfReader),btn('🎨 থিম বদলান',themes),btn('🎬 ভিডিও পোস্ট করুন',()=>feed()),el('small','সংস্করণ ৫'))};

// ---- সুন্দর নোটিফিকেশন ও নিচের বার ----
document.head.append(Object.assign(document.createElement('style'),{textContent:`
.toast{position:fixed;left:16px;right:16px;top:16px;z-index:99;padding:14px 18px;border-radius:18px;background:linear-gradient(120deg,#6a11cb,#2575fc);color:#fff;font-weight:700;text-align:center;box-shadow:0 8px 24px #0006;animation:in .3s}
body nav button,body.lt nav button{background:none!important;color:#fff!important;border:0;box-shadow:none;margin:0;padding:8px 0;font-size:12px}`}));
window.alert=text=>{const t=el('div',String(text));t.className='toast';document.querySelectorAll('.toast').forEach(x=>x.remove());document.body.append(t);t.onclick=()=>t.remove();setTimeout(()=>t.remove(),3500)};

// ---- দৈনিক মিশন: ২০টা ----
const day=()=>new Date().toISOString().slice(0,10);
const played=()=>{const p=saved('played',{});return p.d===day()?p.s:0};
setInterval(()=>{if(inGame&&!document.hidden)keep('played',{d:day(),s:played()+1})},1000);
function missions(){light('🎯 আজকের মিশন');const info=box(),list=el('div'),ref=db.doc('wallets/'+me.uid);add(app,info,list);
watch(ref,d=>{const w=d.data(),done=w.mt&&w.mt.toDate().toISOString().slice(0,10)===day()?w.mn:0,min=Math.floor(played()/60);
info.textContent='কয়েন: '+w.coins+'\nআজ খেলেছেন: '+min+' মিনিট | মিশন '+done+'/20';list.textContent='';
for(let k=1;k<=20;k++){const b=go(k<=done?'✅ নেওয়া হয়েছে':k===done+1&&min>=k?'২,৫০০ কয়েন নিন':'🔒 ২,৫০০',async()=>{b.disabled=true;await ref.update({coins:w.coins+2500,mn:k,mt:now()})});
b.disabled=!(k===done+1&&min>=k);if(b.disabled)b.style.opacity=.5;list.append(box(el('b','মিশন '+k+': মোট '+k+' মিনিট গেম খেলুন'),el('div'),b))}})}
win=function(rm,me_){const k='won-'+rm.id;if(!me_||saved(k,0))return;keep(k,1);reward(200)};
const h6=home;home=function(){h6();app.prepend(btn('🎯 দৈনিক মিশন: ৫০,০০০ কয়েন পর্যন্ত',missions,'#ffb703'));app.append(el('small','সংস্করণ ৬'))};

// ---- AI সহকারী (Firebase AI Logic) ----
let aiModel;
async function loadAI(){
if(aiModel)return aiModel;
if(typeof SITEKEY==='undefined'||SITEKEY==='PASTE')throw Error('Set SITEKEY in config.js');
const url='https://www.gstatic.com/firebasejs/13.5.1/';
const [A,C,I]=await Promise.all(['firebase-app.js','firebase-app-check.js','firebase-ai.js'].map(f=>import(url+f)));
const a=A.initializeApp(firebaseConfig,'ai');
C.initializeAppCheck(a,{provider:new C.ReCaptchaEnterpriseProvider(SITEKEY),isTokenAutoRefreshEnabled:true});
return aiModel=I.getGenerativeModel(I.getAI(a,{backend:new I.GoogleAIBackend()}),{model:'gemini-3.5-flash-lite',
systemInstruction:'You are the helper of the Invexoras CBR website. Reply in the language the user writes in, usually English. Keep answers short, clear and safe for students.'})}
function aiPage(){light('🤖 AI Assistant');nav.style.display='none';
const list=el('div'),t=field('Ask anything');let session;list.style.paddingBottom='70px';
const say=(text,mine)=>{const b=el('div',text);b.className=mine?'bub my':'bub';list.append(b);scrollTo(0,document.body.scrollHeight);return b};
const send=go('➤',async()=>{const text=t.value.trim();if(!text||send.disabled)return;send.disabled=true;t.value='';say(text,true);const b=say('Thinking...');
try{session=session||(await loadAI()).startChat();b.textContent=(await session.sendMessage(text)).response.text()}
catch(e){b.textContent='Could not get an answer: '+e.message;t.value=text}
finally{send.disabled=false;scrollTo(0,document.body.scrollHeight)}});
const bar=add(el('div'),t,send);bar.className='send';add(app,el('button','✕ Close',()=>home()),list,bar);say('Assalamu alaikum! How can I help you?')}
const aiHome=home;home=function(){aiHome();app.append(btn('🤖 AI সহকারী',aiPage,'#6a11cb'))};

// ---- Invex Photo Studio + Advanced Sketch Studio ----
(function(){
const LOGO='data:image/jpeg;base64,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';
const ADJ='Velvet Opaline Smoky Luminous Muted Satin Misty Regal Dusky Glazed Iridescent Soft Deep Radiant Mineral Silken Antique Dreamy Polished Shadow Botanical Moonlit Rich Frosted Enchanted'.split(' '),HUE='Rose Crimson Coral Amber Gold Chartreuse Moss Emerald Jade Teal Aqua Azure Cobalt Indigo Violet Amethyst Magenta Plum Umber Slate'.split(' '),HEX='52283258222D5F1C276515206C0F177D3D4D863445902A3B9A2030A41624A75267B5455CC2384FCF2B40DC1E30BE7B8BC97183D36779DD5D6DE75260D3A6B1DA9FABE198A4E8919DEF8A9452282B5822245F1C1C6518156C160F7D3D42863437902A2A9A2520A42116A75259B54549C23838CF312BDC2C1EBE7B80C97174D36767DD615DE75D52D3A6A9DA9FA1E19898E89491EF928A522E28582B225F291C6528156C280F7D453D864134903E2A9A3D20A43D16A75D52B55845C25438CF522BDC521EBE847BC97F71D37C67DD7B5DE77B52D3ACA6DAA99FE1A798E8A691EFA68A523E285840225F431C6547156C4C0F7D5E3D86613490662A9A6C20A47316A77E52B58245C28838CF912BDC9B1EBE9D7BC9A171D3A667DDAC5DE7B452D3BDA6DABF9FE1C398E8C791EFCC8A524728584C225F511C6558156C600F7D6B3D867334907C2A9A8620A49216A79052B59A45C2A638CFB42BDCC41EBEAC7BC9B471D3BD67DDC85DE7D552D3C7A6DACC9FE1D398E8DA91EFE28A4B52284D58224E5F1C4E65154E6C0F727D3D75863477902A779A2076A41698A7529DB5459FC238A0CF2B9FDC1EB2BE7BB6C971B8D367B8DD5DB7E752CBD3A6CEDA9FCFE198CFE891CFEF8A3D52283B5822385F1C3465152F6C0F5C7D3D59863455902A4E9A2047A4167CA75278B54571C23869CF2B5FDC1E9CBE7B99C97194D3678DDD5D85E752BCD3A6BADA9FB7E198B2E891ADEF8A28523022582E1C5F2C15652C0F6C2D3D7D493486452A9043209A4316A44452A76145B55D38C25B2BCF5A1EDC5B7BBE8771C98467D3825DDD8152E782A6D3AE9FDAAC98E1AA91E8AA8AEFAB28523E2258401C5F431565470F6C4C3D7D5E3486612A9066209A6C16A47352A77E45B58238C2882BCF911EDC9B7BBE9D71C9A167D3A65DDDAC52E7B4A6D3BD9FDABF98E1C391E8C78AEFCC28524B2258521C5F591565620F6C6B3D7D7334867D2A9088209A9416A4A252A79A45B5A738C2B62BCFC71EDCDA7BBEB471C9BE67D3CA5DDDD752E7E6A6D3CC9FDAD398E1DB91E8E48AEFEE284E522251581C545F1555650F556C3D777D347C862A7F9020819A1682A452A0A745A6B538ABC22BAECF1EAEDC7BB8BE71BDC967C1D35DC3DD52C4E7A6CFD39FD3DA98D5E191D6E88AD7EF2844522244581C435F1541650F3E6C3D677D3467862A669020639A165EA4528AA7458AB53888C22B85CF1E7FDC7BA7BE71A7C967A6D35DA3DD529EE7A6C4D39FC4DA98C3E191C1E88ABEEF2836522232581C2C5F1526650F1F6C3D527D344B862A4390203A9A162FA4526EA74565B5385BC22B4ECF1E40DC7B91BE718AC96782D35D78DD526DE7A6B5D39FB0DA98AAE191A4E88A9CEF292852252258211C5F1F15651D0F6C3E3D7D383486322A902F209A2D16A45352A74B45B54438C23F2BCF3C1EDC7C7BBE7571C97067D36C5DDD6A52E7A7A6D3A29FDA9E98E19C91E89A8AEF372852372258381C5F3915653C0F6C533D7D533486552A9057209A5C16A47052A77045B57138C2752BCF7B1EDC927BBE9271C99467D3975DDD9B52E7B6A6D3B69FDAB798E1B991E8BC8AEF412852442258481C5F4E1565540F6C633D7D6834866E2A9076209A7F16A48552A78B45B59438C29E2BCFAB1EDCA37BBEA871C9AF67D3B75DDDC152E7C1A6D3C49FDAC998E1CE91E8D58AEF5228525822565F1C5965155C6C0F5D7D3D7C863483902A889A208BA4168EA752A7B545AFC238B6CF2BBBDC1EBEBE7BBEC971C4D367CADD5DCEE752D0D3A6D3DA9FD7E198DBE891DEEF8ADF5228445822445F1C436515416C0F3E7D3D67863467902A669A2063A4165EA7528AB5458AC23888CF2B85DC1E7FBE7BA7C971A7D367A6DD5DA3E7529ED3A6C4DA9FC4E198C3E891C1EF8ABE5237285837225F381C6539156C3C0F7D533D86533490552A9A5720A45C16A77052B57045C27138CF752BDC7B1EBE927BC99271D39467DD975DE79B52D3B6A6DAB69FE1B798E8B991EFBC8A283D52223B581C385F1534650F2F6C3D5C7D3459862A5590204E9A1647A4527CA74578B53871C22B69CF1E5FDC7B9CBE7199C96794D35D8DDD5285E7A6BCD39FBADA98B7E191B2E88AADEF';
const COLORS=Array.from({length:500},(_,i)=>['#'+HEX.substr(i*6,6),ADJ[i%25]+' '+HUE[i/25|0]]);

document.head.append(Object.assign(document.createElement('style'),{textContent:`
.sk{position:fixed;inset:0;z-index:40;background:#02071c;color:#fff;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;grid-template-areas:"top" "stage" "tools" "dock";grid-template-columns:minmax(0,1fr)}
.sk button,.sk label.sb{width:auto!important;margin:0!important;padding:6px 10px!important;min-height:40px;flex:none;font-size:13px;border-radius:10px;border:1px solid #1b7cff!important;background:#0b1a48!important;color:#fff!important;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:4px}
.sk button.on{background:#17e4ff!important;color:#021033!important;font-weight:700}.sk button:disabled{opacity:.35}
.sk .top{grid-area:top}.sk .stage{grid-area:stage;position:relative;overflow:hidden;touch-action:none;min-height:0;background:#0a0f24}
.sk .stage canvas{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none}
.sk .tools{grid-area:tools}.sk .dock{grid-area:dock;height:30vh;overflow-y:auto;background:#050d2a;border-top:2px solid #1b7cff}
.skbar{display:flex;gap:6px;padding:6px;overflow-x:auto;align-items:center}.skbar>span,.skbar>b{flex:none;font-size:12px}
.sk input[type=range]{flex:1;min-width:110px;margin:0;padding:0}
.sk input[type=text],.sk input[type=search],.sk select{width:auto!important;flex:1;min-width:110px;margin:0!important;padding:8px!important;font-size:14px;border-radius:8px;background:#fff;color:#000}
.sk input[type=color]{width:46px!important;height:40px;flex:none;padding:0!important;margin:0!important}
.skpal{display:grid;grid-template-columns:repeat(auto-fill,minmax(32px,1fr));gap:4px;padding:6px}
.sk .skpal button{width:100%!important;min-height:32px;height:32px;padding:0!important;border:2px solid #fff3!important;border-radius:8px}
.sk .skpal button.on{border:3px solid #fff!important}
.skly{display:flex;gap:6px;padding:4px 6px;align-items:center}.skly.on{background:#12306e}.skly span{flex:1;font-size:13px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.skhint{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:#a9c4ff;pointer-events:none}.skhint[hidden]{display:none}
@media(min-width:860px){.sk{grid-template-columns:130px minmax(0,1fr) 300px;grid-template-rows:auto minmax(0,1fr);grid-template-areas:"top top top" "tools stage dock"}.sk .tools{flex-direction:column;overflow-y:auto}.sk .dock{height:auto;border-top:0;border-left:2px solid #1b7cff}}
.ps{display:flex;flex-direction:column;gap:12px}.ps .g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#app .ps button{margin:0;width:100%;box-sizing:border-box;text-align:left;font-family:inherit;color:#fff;background:#17243c;border:1px solid #1b7cff;border-radius:18px;padding:16px;min-height:120px;display:flex;flex-direction:column;gap:6px}
#app .ps i{font-style:normal;font-size:30px}#app .ps b{font-size:16px}#app .ps small{color:#b7c6e6;font-size:12px}
#app .ps button.back{min-height:0;align-items:center}#app .ps img{width:150px;align-self:center;border-radius:24px}`}));

// ---------- helpers ----------
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const cx=c=>c.getContext('2d',{willReadFrequently:true});
const copy=c=>{const d=canvas(c.width,c.height);cx(d).drawImage(c,0,0);return d};
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const B=(t,f,cls)=>{const b=el('button',t,f);if(cls)b.className=cls;return b};
const bar=(...k)=>{const d=el('div');d.className='skbar';d.append(...k);return d};
const slider=(label,min,max,val,fn,done)=>{const i=el('input');i.type='range';i.min=min;i.max=max;i.value=val;const v=el('b',String(val));i.oninput=()=>{v.textContent=i.value;fn&&fn(+i.value)};if(done)i.onchange=()=>done(+i.value);const d=bar(el('span',label),i,v);d.input=i;return d};
const fileButton=(text,accept,fn)=>{const l=el('label',text);l.className='sb';const i=el('input');i.type='file';i.accept=accept;i.hidden=true;i.onchange=()=>{const f=i.files[0];i.value='';if(f)Promise.resolve(fn(f)).catch(e=>alert('Could not open file: '+e.message))};l.append(i);return l};
const loadImg=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('Not a readable image'));im.src=src});
async function readImage(file,max){const u=URL.createObjectURL(file);try{const im=await loadImg(u),k=Math.min(1,max/Math.max(im.width,im.height));const c=canvas(Math.max(1,Math.round(im.width*k)),Math.max(1,Math.round(im.height*k)));cx(c).drawImage(im,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(u)}}
function download(blob,name){const a=el('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function exportImg(c,type,name){let out=c;if(type==='jpg'){out=canvas(c.width,c.height);const g=cx(out);g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(c,0,0)}out.toBlob(b=>b?download(b,name+'.'+type):alert('Export failed'),type==='jpg'?'image/jpeg':'image/png',.93)}
function shell(onExit){clear();nav.style.display='none';const root=el('div');root.className='sk';app.append(root);
const top=bar(),stage=el('div'),tools=bar(),dock=el('div');top.classList.add('top');stage.className='stage';tools.classList.add('tools');dock.className='dock';root.append(top,stage,tools,dock);
top.append(B('‹ Back',()=>{nav.style.display='';onExit()}));return{root,top,stage,tools,dock}}

// ---------- zoomable view: pinch, wheel, pan, up to 100x ----------
function viewer(stage,o){const cv=el('canvas');stage.append(cv);const g=cv.getContext('2d');let s=1,tx=0,ty=0,raf=0,last=null,active=null;const pts=new Map();
const dpr=()=>window.devicePixelRatio||1;
function draw(){raf=0;const d=dpr(),w=stage.clientWidth,h=stage.clientHeight;if(!w)return;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(s*d,0,0,s*d,tx*d,ty*d);g.imageSmoothingEnabled=s<3;o.draw(g,s)}
const redraw=()=>{if(!raf)raf=requestAnimationFrame(draw)};
const size=()=>o.size();
function fit(rect){const [W,H]=size();if(!W)return;const r=rect||{x:0,y:0,w:W,h:H};s=clamp(Math.min(stage.clientWidth/r.w,stage.clientHeight/r.h)*.95,.05,100);tx=stage.clientWidth/2-(r.x+r.w/2)*s;ty=stage.clientHeight/2-(r.y+r.h/2)*s;o.zoom&&o.zoom(s);redraw()}
function zoomAt(f,px,py){const n=clamp(s*f,.05,100);tx=px-(px-tx)*n/s;ty=py-(py-ty)*n/s;s=n;o.zoom&&o.zoom(s);redraw()}
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const img=p=>({x:(p[0]-tx)/s,y:(p[1]-ty)/s});
cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=pos(e);pts.set(e.pointerId,p);
if(pts.size===1){active=e.pointerId;last=p;if(size()[0]&&!o.panning())o.down(img(p))}else{if(active!==null){o.cancel&&o.cancel();active=null}}};
cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;const p=pos(e),old=pts.get(e.pointerId);
if(pts.size===2){const other=[...pts].find(([k])=>k!==e.pointerId)[1];const d0=Math.hypot(old[0]-other[0],old[1]-other[1]),d1=Math.hypot(p[0]-other[0],p[1]-other[1]);tx+=(p[0]-old[0])/2;ty+=(p[1]-old[1])/2;if(d0>0)zoomAt(d1/d0,(p[0]+other[0])/2,(p[1]+other[1])/2);redraw()}
else if(e.pointerId===active){if(o.panning()){tx+=p[0]-old[0];ty+=p[1]-old[1];redraw()}else if(size()[0])o.move(img(p))}
pts.set(e.pointerId,p)};
cv.onpointerup=cv.onpointercancel=e=>{if(!pts.delete(e.pointerId))return;if(e.pointerId===active){active=null;if(!o.panning()&&size()[0])o.up()}};
cv.onwheel=e=>{e.preventDefault();const p=pos(e);zoomAt(e.deltaY<0?1.15:1/1.15,p[0],p[1])};
new ResizeObserver(redraw).observe(stage);
return{redraw,fit,zoom:f=>zoomAt(f,stage.clientWidth/2,stage.clientHeight/2),get scale(){return s}}}

// ---------- pixel helpers ----------
// line mask: darker than its surroundings, or very dark
function lineMask(src){const w=src.width,h=src.height,c=canvas(w,h),g=cx(c);g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(src,0,0);const d=g.getImageData(0,0,w,h).data;
const gray=new Uint8Array(w*h),sum=new Float64Array((w+1)*(h+1));for(let y=0,i=0;y<h;y++){let row=0;for(let x=0;x<w;x++,i++){const v=(d[i*4]*3+d[i*4+1]*6+d[i*4+2])/10;gray[i]=v;row+=v;sum[(y+1)*(w+1)+x+1]=sum[y*(w+1)+x+1]+row}}
const R=Math.max(8,Math.round(Math.max(w,h)/60)),m=new Uint8Array(w*h);for(let y=0,i=0;y<h;y++){const y0=Math.max(0,y-R),y1=Math.min(h,y+R+1);for(let x=0;x<w;x++,i++){const x0=Math.max(0,x-R),x1=Math.min(w,x+R+1);const mean=(sum[y1*(w+1)+x1]-sum[y0*(w+1)+x1]-sum[y1*(w+1)+x0]+sum[y0*(w+1)+x0])/((x1-x0)*(y1-y0));if(gray[i]<90||gray[i]<mean-18)m[i]=1}}return m}
function dilate(m,w,h,r){for(let k=0;k<r;k++){const n=m.slice();for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(!m[i]&&((x&&m[i-1])||(x<w-1&&m[i+1])||(y&&m[i-w])||(y<h-1&&m[i+w])))n[i]=1;m=n}return m}
// flood fill from (x,y); same(i) says whether pixel i belongs
function flood(w,h,x,y,same){const out=new Uint8Array(w*h),st=new Int32Array(w*h);let n=0;const push=i=>{if(!out[i]&&same(i)){out[i]=1;st[n++]=i}};push(y*w+x);
while(n){const i=st[--n],px=i%w;if(px)push(i-1);if(px<w-1)push(i+1);if(i>=w)push(i-w);if(i<w*(h-1))push(i+w)}return out}
function maskCanvas(m,w,h){const c=canvas(w,h),g=cx(c),d=g.createImageData(w,h);for(let i=0;i<m.length;i++)if(m[i])d.data[i*4+3]=255;g.putImageData(d,0,0);return c}
function bounds(c){const w=c.width,h=c.height,d=cx(c).getImageData(0,0,w,h).data;let a=w,b=h,e=-1,f=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>8){if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}return e<0?null:{x:a,y:b,w:e-a+1,h:f-b+1}}

// ---------- project storage (this device) ----------
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('invex-sketch',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function idbDo(mode,fn){const db_=await idb();return new Promise((ok,no)=>{const t=db_.transaction('p',mode),q=fn(t.objectStore('p'));t.oncomplete=()=>{db_.close();ok(q.result)};t.onerror=()=>{db_.close();no(t.error)}})}

// ======================= SKETCH STUDIO =======================
function sketch(){
let P=null,tool='fill',selMode='tap',selOp='replace',color=COLORS[12][0],colorName=COLORS[12][1],size=12,gap=1,inside=true,panel='colors',query='';
let sel=null,lines=null,linesGap=-1,undo=[],redo=[],stroke=null,poly=[],move=null,saveTimer=0,dirty=false,uid=1;
const exit=()=>{clearTimeout(saveTimer);if(dirty)autosave();studio()};
const ui=shell(exit);
const name=el('input');name.type='text';name.value='My sketch';name.oninput=()=>{if(P){P.name=name.value;changed()}};
const zoomText=el('b','');
const view=viewer(ui.stage,{size:()=>P?[P.w,P.h]:[0,0],panning:()=>tool==='pan',zoom:s=>zoomText.textContent=Math.round(s*100)+'%',draw:paint,down,move:drag,up,cancel});
const hint=el('div','Upload a sketch or drawing to start');hint.className='skhint';ui.stage.append(hint);
const undoB=B('↶',()=>history(undo,redo)),redoB=B('↷',()=>history(redo,undo));
ui.top.append(name,fileButton('📤 Upload','image/*',async f=>open(await readImage(f,1600))),undoB,redoB,B('－',()=>view.zoom(1/1.5)),zoomText,B('＋',()=>view.zoom(1.5)),B('Fit',()=>view.fit()),B('Zoom sel',()=>{const r=sel&&bounds(sel);r?view.fit(r):alert('Select something first')}),B('💾 Save',saveFile),fileButton('📂 Load','.json,application/json',loadFile),B('Resume',resume),B('⬇ Export',()=>show('export')));

const TOOLS=[['pan','✋ Pan'],['select','⬚ Select'],['fill','🪣 Fill'],['brush','🖌 Brush'],['eraser','🩹 Eraser'],['pick','💧 Picker'],['text','🔤 Text'],['move','✥ Move']];
function drawTools(){const at=ui.tools.scrollLeft;ui.tools.textContent='';TOOLS.forEach(([k,t])=>ui.tools.append(B(t,()=>setTool(k),tool===k?'on':'')));
['colors','layers','options'].forEach(k=>ui.tools.append(B({colors:'🎨 Colors',layers:'🗂 Layers',options:'⚙ Options'}[k],()=>show(k),panel===k?'on':'')));ui.tools.prepend(...[...ui.tools.children].slice(-3));ui.tools.scrollLeft=at}
function setTool(k){if(move&&k!=='move')applyMove();poly=[];tool=k;if(k==='move')startMove();if(k==='select'||k==='move'||k==='text'||k==='brush'||k==='eraser')panel='options';if(k==='fill'||k==='pick')panel='colors';drawTools();drawDock();view.redraw()}
function show(k){panel=k;drawTools();drawDock()}

// ----- layers -----
const cur=()=>P&&P.layers.find(l=>l.id===P.active);
const newLayer=(n,c)=>({id:uid++,name:n,c:c||canvas(P.w,P.h),visible:true,locked:false,opacity:1,color:null,mask:null,orig:false});
const snapshot=()=>({layers:P.layers.map(l=>({...l})),active:P.active,w:P.w,h:P.h});
function push(){undo.push(snapshot());if(undo.length>25)undo.shift();redo=[]}
function history(from,to){if(!P||!from.length)return;move=null;poly=[];to.push(snapshot());const s=from.pop();P.layers=s.layers;P.active=s.active;changed();drawDock()}
function changed(){lines=null;dirty=true;view.redraw();undoB.disabled=!undo.length;redoB.disabled=!redo.length;clearTimeout(saveTimer);saveTimer=setTimeout(autosave,1500)}
// paint layer that receives paint: never the locked original
function target(){let l=cur();if(!l.locked&&l.visible)return l;if(l.orig){l=[...P.layers].reverse().find(x=>!x.orig&&!x.locked&&x.visible);if(!l){l=newLayer('Paint '+P.layers.length);P.layers.splice(P.layers.findIndex(x=>x.orig),0,l)}P.active=l.id;return l}alert('This layer is locked or hidden');return null}
function open(c){P={w:c.width,h:c.height,name:name.value,layers:[],active:0};const o=newLayer('Original Image',c);o.orig=true;o.locked=true;const p=newLayer('Colors');P.layers=[p,o];P.active=p.id;reset()}
function reset(){sel=null;move=null;poly=[];undo=[];redo=[];hint.hidden=true;changed();drawDock();view.fit()}

// ----- drawing -----
function compose(g,forExport){g.save();const clean=forExport==='transparent';if(!clean){g.fillStyle='#fff';g.fillRect(0,0,P.w,P.h)}
for(const l of P.layers){if(!l.visible)continue;g.globalAlpha=l.opacity;g.globalCompositeOperation=l.orig?'multiply':'source-over';
if(move&&l.id===move.id&&!forExport){g.drawImage(move.rest,0,0);g.save();g.translate(move.cx+move.x,move.cy+move.y);g.rotate(move.r*Math.PI/180);g.scale(move.s,move.s);g.drawImage(move.part,-move.cx,-move.cy);g.restore()}
else if(stroke&&!forExport&&l.id===stroke.id)g.drawImage(stroke.preview,0,0);else g.drawImage(l.c,0,0)}g.restore()}
const frame=canvas(1,1);
function paint(g,s){if(!P)return;if(frame.width!==P.w||frame.height!==P.h){frame.width=P.w;frame.height=P.h}const f=cx(frame);f.clearRect(0,0,P.w,P.h);compose(f);g.drawImage(frame,0,0);
if(sel){g.globalAlpha=.3;g.drawImage(sel,0,0);g.globalAlpha=1}
if(poly.length){g.strokeStyle='#e0007a';g.lineWidth=2/s;g.beginPath();poly.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke()}}
const full=()=>{const c=canvas(P.w,P.h);compose(cx(c),true);return c};

// ----- regions -----
function prepare(){if(lines&&linesGap===gap)return;const o=P.layers.find(l=>l.orig);let m=o?lineMask(o.c):new Uint8Array(P.w*P.h);lines={raw:m,wide:gap?dilate(m,P.w,P.h,gap):m};linesGap=gap}
function region(x,y){x|=0;y|=0;if(x<0||y<0||x>=P.w||y>=P.h)return null;prepare();const m=lines.wide;if(m[y*P.w+x])return null;return dilate(flood(P.w,P.h,x,y,i=>!m[i]),P.w,P.h,gap+2)}
function selectShape(shape){const c=selOp==='replace'||!sel?canvas(P.w,P.h):copy(sel),g=cx(c);g.globalCompositeOperation=selOp==='remove'?'destination-out':'source-over';g.drawImage(shape,0,0);sel=bounds(c)?c:null;view.redraw()}
function invert(){const c=canvas(P.w,P.h),g=cx(c);g.fillRect(0,0,P.w,P.h);if(sel){g.globalCompositeOperation='destination-out';g.drawImage(sel,0,0)}sel=bounds(c)?c:null;view.redraw()}
function fillWith(mask){const l=target();if(!l)return;push();l.c=copy(l.c);const t=copy(mask),g=cx(t);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,P.w,P.h);cx(l.c).drawImage(t,0,0);l.color=color;changed();drawDock()}

// ----- pointer -----
function down(p){const x=p.x|0,y=p.y|0;
if(tool==='fill'){if(x<0||y<0||x>=P.w||y>=P.h)return;if(sel&&cx(sel).getImageData(x,y,1,1).data[3])return fillWith(sel);const r=region(x,y);if(!r)return;const c=maskCanvas(r,P.w,P.h);if(sel){const g=cx(c);g.globalCompositeOperation='destination-in';g.drawImage(sel,0,0)}if(bounds(c))fillWith(c)}
else if(tool==='pick'){if(x<0||y<0||x>=P.w||y>=P.h)return;const d=cx(full()).getImageData(x,y,1,1).data;setColor('#'+[0,1,2].map(i=>d[i].toString(16).padStart(2,'0')).join(''),'Picked color')}
else if(tool==='text'){if(x<0||y<0||x>=P.w||y>=P.h)return;const t=prompt('Text:');if(!t)return;push();const l=newLayer('Text: '+t.slice(0,14));const g=cx(l.c);g.fillStyle=color;g.font='bold '+Math.max(14,size*4)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,p.x,p.y);P.layers.push(l);P.active=l.id;changed();drawDock()}
else if(tool==='move'){if(move)move.from={x:p.x-move.x,y:p.y-move.y}}
else if(tool==='select'){if(selMode==='tap'){const r=region(x,y);if(r)selectShape(maskCanvas(r,P.w,P.h))}
else if(selMode==='polygon'){poly.push(p);drawDock();view.redraw()}
else if(selMode==='lasso'){poly=[p]}
else{const c=canvas(P.w,P.h);stroke={sel:true,c,last:p};dot(p,p);view.redraw()}}
else{const l=cur().orig&&cur().locked?target():cur();if(!l)return;if(l.locked||!l.visible)return alert('This layer is locked or hidden');push();l.c=copy(l.c);
let clip=sel;if(!clip&&inside){const r=region(x,y);if(r)clip=maskCanvas(r,P.w,P.h)}
stroke={id:l.id,layer:l,clip,c:canvas(P.w,P.h),preview:canvas(P.w,P.h),erase:tool==='eraser',last:p};dot(p,p)}}
function dot(a,b){const g=cx(stroke.c);g.strokeStyle=g.fillStyle=stroke.sel||stroke.erase?'#000':color;g.lineCap=g.lineJoin='round';g.lineWidth=size;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x+.01,b.y);g.stroke();
if(stroke.sel){view.redraw();return}
const t=copy(stroke.c),tg=cx(t);if(stroke.clip){tg.globalCompositeOperation='destination-in';tg.drawImage(stroke.clip,0,0)}
const q=cx(stroke.preview);q.clearRect(0,0,P.w,P.h);q.drawImage(stroke.layer.c,0,0);q.globalCompositeOperation=stroke.erase?'destination-out':'source-over';q.drawImage(t,0,0);q.globalCompositeOperation='source-over';view.redraw()}
function drag(p){if(stroke){dot(stroke.last,p);stroke.last=p}else if(tool==='move'&&move&&move.from){move.x=p.x-move.from.x;move.y=p.y-move.from.y;view.redraw()}else if(tool==='select'&&selMode==='lasso'&&poly.length){poly.push(p);view.redraw()}}
function up(){if(stroke){if(stroke.sel)selectShape(stroke.c);else{stroke.layer.c=copy(stroke.preview);stroke.layer.color=color;changed();drawDock()}stroke=null;view.redraw()}else if(tool==='select'&&selMode==='lasso')closePoly()}
function cancel(){if(stroke&&!stroke.sel)undo.pop();stroke=null;if(selMode==='lasso')poly=[];view.redraw()}
function closePoly(){if(poly.length>2){const c=canvas(P.w,P.h),g=cx(c);g.beginPath();poly.forEach(p=>g.lineTo(p.x,p.y));g.closePath();g.fill();poly=[];selectShape(c)}else poly=[];drawDock();view.redraw()}

// ----- move / resize / rotate -----
function startMove(){if(!P)return;const l=cur();if(l.locked){alert('Unlock this layer to move it');tool='pan';return}const part=copy(l.c),rest=canvas(P.w,P.h);if(sel){const g=cx(part);g.globalCompositeOperation='destination-in';g.drawImage(sel,0,0);const r=cx(rest);r.drawImage(l.c,0,0);r.globalCompositeOperation='destination-out';r.drawImage(sel,0,0)}
const b=bounds(part);if(!b){alert('This layer is empty');tool='pan';return}move={id:l.id,part,rest,cx:b.x+b.w/2,cy:b.y+b.h/2,x:0,y:0,s:1,r:0,from:null}}
function applyMove(){const m=move;move=null;if(!m||(!m.x&&!m.y&&m.s===1&&!m.r)){view.redraw();return}const l=P.layers.find(x=>x.id===m.id);push();const c=copy(m.rest),g=cx(c);g.translate(m.cx+m.x,m.cy+m.y);g.rotate(m.r*Math.PI/180);g.scale(m.s,m.s);g.drawImage(m.part,-m.cx,-m.cy);l.c=c;sel=null;changed();drawDock()}

// ----- AI parts -----
async function aiParts(btn_){if(!P)return;const o=P.layers.find(l=>l.orig);const small=canvas(Math.round(P.w*Math.min(1,768/Math.max(P.w,P.h))),Math.round(P.h*Math.min(1,768/Math.max(P.w,P.h))));const g=cx(small);g.fillStyle='#fff';g.fillRect(0,0,small.width,small.height);g.drawImage(o.c,0,0,small.width,small.height);
btn_.disabled=true;btn_.textContent='🤖 Working...';
try{const m=await loadAI();const res=await m.generateContent([{inlineData:{mimeType:'image/jpeg',data:small.toDataURL('image/jpeg',.9).split(',')[1]}},'Find the main parts of this drawing, for example Hair, Face, Eyes, Eyebrows, Clothes, Hands, Background. Reply with ONLY a JSON array, no other text: [{"name":"Hair","polygon":[[x,y],...]}]. Coordinates are 0-1000 relative to image width and height. Trace each outline with 8 to 40 points. Only include parts that are visible.']);
const t=res.response.text();const list=JSON.parse(t.slice(t.indexOf('['),t.lastIndexOf(']')+1)).filter(a=>a&&Array.isArray(a.polygon)&&a.polygon.length>2);if(!list.length)throw Error('No parts found');
push();const at=P.layers.findIndex(x=>x.orig);const made=list.slice(0,12).map(a=>{const l=newLayer(String(a.name||'Part').slice(0,20));const mk=canvas(P.w,P.h),q=cx(mk);q.beginPath();a.polygon.forEach(([x,y])=>q.lineTo(x/1000*P.w,y/1000*P.h));q.closePath();q.fill();l.mask=mk;return l});P.layers.splice(at,0,...made);selectLayer(made[0]);changed();show('layers');alert(made.length+' part layers made. Tap a layer to select its area, then fill. Fix mistakes with Select > Add / Remove.')}
catch(e){alert('AI could not find parts: '+e.message)}finally{btn_.disabled=false;btn_.textContent='🤖 AI Auto Select'}}
function selectLayer(l){if(move)applyMove();P.active=l.id;if(l.mask)sel=l.mask;view.redraw();drawDock()}

// ----- layer actions -----
function layerAct(a){const l=cur(),i=P.layers.indexOf(l);if(move)applyMove();
if(a==='add'){push();const n=newLayer('Layer '+P.layers.length);P.layers.splice(i+1,0,n);P.active=n.id}
else if(a==='rename'){const t=prompt('Layer name:',l.name);if(!t)return;push();l.name=t.slice(0,30)}
else if(a==='dup'){push();const n={...l,id:uid++,name:l.name+' copy',c:copy(l.c),orig:false,locked:false};P.layers.splice(i+1,0,n);P.active=n.id}
else if(a==='del'){if(l.orig)return alert('The Original Image is protected and cannot be deleted');if(l.locked)return alert('Unlock first');if(P.layers.length<3)return alert('Keep at least one paint layer');push();P.layers.splice(i,1);P.active=P.layers[Math.max(0,i-1)].id}
else if(a==='up'||a==='down'){const j=i+(a==='up'?1:-1);if(j<0||j>=P.layers.length)return;push();P.layers.splice(i,1);P.layers.splice(j,0,l)}
else if(a==='merge'){const b=P.layers[i-1];if(!b)return alert('There is no layer below');if(l.orig||b.orig)return alert('The Original Image cannot be merged');if(l.locked||b.locked)return alert('Unlock both layers');push();b.c=copy(b.c);const g=cx(b.c);g.globalAlpha=l.opacity;g.drawImage(l.c,0,0);P.layers.splice(i,1);P.active=b.id}
else if(a==='sep'){if(!sel)return alert('Select an area first');if(l.locked&&!l.orig)return alert('Unlock first');const part=copy(l.c),g=cx(part);g.globalCompositeOperation='destination-in';g.drawImage(sel,0,0);if(!bounds(part))return alert('Nothing on this layer inside the selection');push();const n=newLayer('Separated part',part);n.mask=sel;if(!l.orig){l.c=copy(l.c);const q=cx(l.c);q.globalCompositeOperation='destination-out';q.drawImage(sel,0,0)}P.layers.splice(i+1,0,n);P.active=n.id}
changed();drawDock()}

// ----- colors -----
function setColor(h,n){color=h;colorName=n;drawDock()}

// ----- bottom / side panel -----
function drawDock(){const d=ui.dock,top=d.scrollTop;d.textContent='';if(undoB){undoB.disabled=!undo.length;redoB.disabled=!redo.length}
if(panel==='colors'){const pickc=el('input');pickc.type='color';pickc.value=color;pickc.onchange=()=>setColor(pickc.value,'Custom');const q=el('input');q.type='search';q.placeholder='Search 500 colors';q.value=query;const grid=el('div');grid.className='skpal';
const fillGrid=()=>{grid.textContent='';const t=query.toLowerCase();COLORS.forEach(([h,n])=>{if(t&&!(n+' '+h).toLowerCase().includes(t))return;const b=B('',()=>{setColor(h,n)},h===color?'on':'');b.title=n+' '+h;b.style.setProperty('background',h,'important');grid.append(b)})};q.oninput=()=>{query=q.value;fillGrid()};fillGrid();d.append(bar(pickc,el('b',colorName+' '+color.toUpperCase())),bar(q),grid)}
else if(panel==='layers'){if(!P){d.append(bar(el('span','Upload a sketch first')));return}const ai=B('🤖 AI Auto Select',()=>aiParts(ai));
d.append(bar(ai,B('＋ New',()=>layerAct('add')),B('✎ Rename',()=>layerAct('rename')),B('⧉ Duplicate',()=>layerAct('dup')),B('🗑 Delete',()=>layerAct('del')),B('▲ Up',()=>layerAct('up')),B('▼ Down',()=>layerAct('down')),B('⤓ Merge down',()=>layerAct('merge')),B('✂ Separate selection',()=>layerAct('sep'))));
const l=cur();d.append(slider('Layer opacity',0,100,Math.round(l.opacity*100),v=>{l.opacity=v/100;view.redraw()},()=>changed()));
d.append(bar(el('span','Layer color'),B('Recolor with current',()=>{if(l.locked||l.orig)return alert('Unlock a paint layer first');push();l.c=copy(l.c);const g=cx(l.c);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,P.w,P.h);l.color=color;changed()})));
[...P.layers].reverse().forEach(x=>{const r=el('div');r.className='skly'+(x.id===P.active?' on':'');const n=el('span',(x.orig?'🖼 ':'')+x.name);n.onclick=()=>selectLayer(x);r.append(B(x.visible?'👁':'🚫',()=>{push();x.visible=!x.visible;changed();drawDock()}),n,B(x.locked?'🔒':'🔓',()=>{push();x.locked=!x.locked;changed();drawDock()}));d.append(r)})}
else if(panel==='export'){if(!P){d.append(bar(el('span','Upload a sketch first')));return}const n=()=>(P.name||'invex-sketch').replace(/[^\w\u0980-\u09ff -]/g,'');
d.append(bar(B('⬇ PNG',()=>exportImg(full(),'png',n())),B('⬇ JPG',()=>exportImg(full(),'jpg',n())),B('⬇ SVG',()=>{const imgs=P.layers.filter(l=>l.visible).map(l=>`<image width="${P.w}" height="${P.h}" opacity="${l.opacity}"${l.orig?' style="mix-blend-mode:multiply"':''} href="${l.c.toDataURL()}"/>`).join('');download(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${P.w}" height="${P.h}" viewBox="0 0 ${P.w} ${P.h}"><rect width="100%" height="100%" fill="#fff"/>${imgs}</svg>`],{type:'image/svg+xml'}),n()+'.svg')})))}
else{if(tool==='select'){const m=bar(el('span','Method'));[['tap','Auto (tap)'],['brush','Brush'],['lasso','Lasso'],['polygon','Polygon']].forEach(([k,t])=>m.append(B(t,()=>{selMode=k;poly=[];drawDock();view.redraw()},selMode===k?'on':'')));
const o=bar(el('span','Mode'));[['replace','New'],['add','＋ Add'],['remove','－ Remove']].forEach(([k,t])=>o.append(B(t,()=>{selOp=k;drawDock()},selOp===k?'on':'')));o.append(B('Invert',()=>P&&invert()),B('Clear',()=>{sel=null;poly=[];drawDock();view.redraw()}),B('Fill selection',()=>sel&&fillWith(sel)));d.append(m,o);if(selMode==='polygon')d.append(bar(B('✓ Close polygon ('+poly.length+' points)',closePoly)))}
if(tool==='move'&&move){const act=f=>()=>{if(!move)startMove();if(move){f();view.redraw()}};d.append(bar(B('Bigger',act(()=>move.s*=1.1)),B('Smaller',act(()=>move.s/=1.1)),B('⟲ 15°',act(()=>move.r-=15)),B('⟳ 15°',act(()=>move.r+=15)),B('✓ Apply',()=>{applyMove();startMove();drawDock()}),B('✕ Cancel',()=>{move=null;setTool('pan')})),bar(el('span','Drag on the picture to move')))}
if(tool==='brush'||tool==='eraser'||tool==='text'||tool==='select')d.append(slider(tool==='text'?'Text size':'Brush size',1,100,size,v=>size=v));
const chk=B((inside?'✅':'⬜')+' Stay inside lines',()=>{inside=!inside;drawDock()});d.append(bar(chk),slider('Close line gaps',0,3,gap,v=>{gap=v;lines=null}))}
d.scrollTop=top}

// ----- save / load -----
function pack(){return{v:1,name:P.name,w:P.w,h:P.h,active:P.active,layers:P.layers.map(l=>({...l,c:l.c.toDataURL(),mask:l.mask?l.mask.toDataURL():null}))}}
async function unpack(j){if(!j||!j.layers||!j.w)throw Error('Not a sketch project');const from=async u=>{const c=canvas(j.w,j.h);cx(c).drawImage(await loadImg(u),0,0);return c};const layers=[];for(const l of j.layers){layers.push({...l,c:await from(l.c),mask:l.mask?await from(l.mask):null});uid=Math.max(uid,l.id+1)}P={w:j.w,h:j.h,name:j.name,active:j.active,layers};name.value=j.name;reset()}
async function autosave(){if(!P)return;dirty=false;try{const d=pack();await idbDo('readwrite',s=>s.put(d,'last'))}catch(e){console.warn('autosave',e)}}
function saveFile(){if(!P)return alert('Upload a sketch first');autosave();download(new Blob([JSON.stringify(pack())],{type:'application/json'}),(P.name||'sketch')+'.invex.json')}
async function loadFile(f){await unpack(JSON.parse(await f.text()))}
async function resume(){const j=await idbDo('readonly',s=>s.get('last'));if(!j)return alert('No auto-saved project on this device yet');if(P&&!confirm('Replace the open project with the last auto-save?'))return;await unpack(j)}
drawTools();drawDock()}

// ======================= PHOTO STUDIOS =======================
function pixels(src,fn){const c=copy(src),g=cx(c),d=g.getImageData(0,0,c.width,c.height);fn(d.data,c.width,c.height);g.putImageData(d,0,0);return c}
function blurred(src,r){r=Math.round(r);if(r<1)return copy(src);return pixels(src,(d,w,h)=>{const t=new Uint8ClampedArray(d.length);
const pass=(a,b,len,count,step,line)=>{for(let l=0;l<count;l++){const o=l*line;for(let k=0;k<4;k++){let s=0;for(let i=-r;i<=r;i++)s+=a[o+clamp(i,0,len-1)*step+k];for(let i=0;i<len;i++){b[o+i*step+k]=s/(2*r+1);s+=a[o+Math.min(len-1,i+r+1)*step+k]-a[o+Math.max(0,i-r)*step+k]}}}};
for(let n=0;n<2;n++){pass(d,t,w,h,4,w*4);pass(t,d,h,w,w*4,4)}})}
const each=f=>src=>pixels(src,d=>{for(let i=0;i<d.length;i+=4){const o=f(d[i],d[i+1],d[i+2]);d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2]}});
const lum=(r,g,b)=>.3*r+.6*g+.1*b;
const mix=(a,b,t)=>{const c=copy(a),g=cx(c);g.globalAlpha=t;g.drawImage(b,0,0);return c};
const FILTERS={'B&W':each((r,g,b)=>{const l=lum(r,g,b);return[l,l,l]}),
'Sepia':each((r,g,b)=>[.39*r+.77*g+.19*b,.35*r+.69*g+.17*b,.27*r+.53*g+.13*b]),
'Vintage':each((r,g,b)=>[r*.9+40,g*.85+28,b*.7+30]),'Warm':each((r,g,b)=>[r*1.12+8,g*1.03,b*.88]),'Cool':each((r,g,b)=>[r*.88,g*1.02,b*1.14+8]),
'Vivid':each((r,g,b)=>{const l=lum(r,g,b);return[l+(r-l)*1.6,l+(g-l)*1.6,l+(b-l)*1.6]}),'Fade':each((r,g,b)=>[r*.75+50,g*.75+50,b*.75+55]),
'Invert':each((r,g,b)=>[255-r,255-g,255-b]),'Cartoon':each((r,g,b)=>[Math.round(r/64)*64,Math.round(g/64)*64,Math.round(b/64)*64]),
'Pixel':s=>{const k=Math.max(6,Math.round(s.width/90)),t=canvas(Math.ceil(s.width/k),Math.ceil(s.height/k));cx(t).drawImage(s,0,0,t.width,t.height);const c=canvas(s.width,s.height),g=cx(c);g.imageSmoothingEnabled=false;g.drawImage(t,0,0,s.width,s.height);return c},
'Pencil':s=>{const gray=FILTERS['B&W'](s),inv=blurred(FILTERS.Invert(gray),Math.max(3,s.width/150)),b=cx(inv).getImageData(0,0,s.width,s.height).data;return pixels(gray,d=>{for(let i=0;i<d.length;i+=4){const v=Math.min(255,d[i]*255/(256-b[i]));d[i]=d[i+1]=d[i+2]=v}})}};
function adjust(src,a){return pixels(src,(d,w,h)=>{const bright=a.bright*1.2,con=(100+a.contrast)/100,sat=(100+a.sat)/100,warm=a.warm*.5;
for(let i=0;i<d.length;i+=4){let r=(d[i]-128)*con+128+bright+warm,g=(d[i+1]-128)*con+128+bright,b=(d[i+2]-128)*con+128+bright-warm;const l=lum(r,g,b);d[i]=l+(r-l)*sat;d[i+1]=l+(g-l)*sat;d[i+2]=l+(b-l)*sat}
if(a.sharp){const o=d.slice(),k=a.sharp/100;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;for(let c=0;c<3;c++)d[i+c]=o[i+c]+k*(4*o[i+c]-o[i+c-4]-o[i+c+4]-o[i+c-w*4]-o[i+c+w*4])}}})}
function autoEnhance(src){return pixels(src,d=>{const hist=new Array(256).fill(0);for(let i=0;i<d.length;i+=4)hist[lum(d[i],d[i+1],d[i+2])|0]++;const n=d.length/4;let lo=0,hi=255,s=0;while(lo<254&&(s+=hist[lo])<n*.01)lo++;s=0;while(hi>lo+1&&(s+=hist[hi])<n*.01)hi--;const k=255/Math.max(40,hi-lo);for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++)d[i+c]=(d[i+c]-lo)*k})}

const STUDIOS=[['adjust','🎚️','Adjust & Enhance','Fix your photo'],['effects','✨','Effects & Filters','Add effects'],['blur','🌀','Blur & Focus','Blur and focus'],['manip','🖼️','Manipulation','Background & objects'],['design','🎨','Creative Design & Portrait','Text, stickers & portrait']];

function editor(kind){
let img=null,preview=null,undo=[],redo=[],mode='',paintMask=null,last=null,rect=null,color='#ffffff',size=40,amount=8,tol=30,sticker='😎',adj={bright:0,contrast:0,sat:0,warm:0,sharp:0},second=null;
const ui=shell(()=>studio());ui.top.append(el('b',STUDIOS.find(s=>s[0]===kind)[2]),fileButton('📤 Upload','image/*',async f=>{img=await readImage(f,1600);undo=[];redo=[];preview=null;mode='';rect=paintMask=null;hint.hidden=true;draw();view.fit()}));
const view=viewer(ui.stage,{size:()=>img?[img.width,img.height]:[0,0],panning:()=>!mode,draw:(g,s)=>{if(!img)return;g.drawImage(preview||img,0,0);if(paintMask){g.globalAlpha=.4;g.drawImage(paintMask,0,0);g.globalAlpha=1}if(rect){g.strokeStyle='#17e4ff';g.lineWidth=3/s;g.strokeRect(rect.x,rect.y,rect.w,rect.h)}},down,move:drag,up,cancel:()=>{paintMask=rect=null;view.redraw()}});
const hint=el('div','Upload a photo to start. Pinch to zoom.');hint.className='skhint';ui.stage.append(hint);
const undoB=B('↶',()=>step(undo,redo)),redoB=B('↷',()=>step(redo,undo));
ui.top.append(undoB,redoB,B('Fit',()=>view.fit()),B('⬇ PNG',()=>img&&exportImg(img,'png','invex-photo')),B('⬇ JPG',()=>img&&exportImg(img,'jpg','invex-photo')));
function step(a,b){if(!a.length)return;b.push(img);img=a.pop();preview=null;rect=paintMask=null;draw();view.fit()}
function commit(c){undo.push(img);if(undo.length>12)undo.shift();redo=[];img=c;preview=null;rect=paintMask=second=null;draw()}
function need(){if(!img)alert('Upload a photo first');return img}
const busy=f=>()=>{if(!need())return;setTimeout(()=>{try{f()}catch(e){alert('Failed: '+e.message)}},10)};
function setMode(m){mode=mode===m?'':m;rect=paintMask=null;preview=null;draw()}
const M=(m,t)=>B(t,()=>need()&&setMode(m),mode===m?'on':'');
function draw(){undoB.disabled=!undo.length;redoB.disabled=!redo.length;view.redraw();const t=ui.tools,d=ui.dock,at=t.scrollLeft;t.textContent='';d.textContent='';
const colorIn=el('input');colorIn.type='color';colorIn.value=color;colorIn.oninput=()=>color=colorIn.value;
if(kind==='adjust'){t.append(B('🪄 Auto Enhance',busy(()=>commit(autoEnhance(img)))),B('✓ Apply',busy(()=>{commit(preview||img);adj={bright:0,contrast:0,sat:0,warm:0,sharp:0};draw()})),B('Reset',()=>{adj={bright:0,contrast:0,sat:0,warm:0,sharp:0};preview=null;draw()}));
[['bright','Brightness',-100],['contrast','Contrast',-100],['sat','Saturation',-100],['warm','Warmth',-100],['sharp','Sharpness',0]].forEach(([k,n,min])=>d.append(slider(n,min,100,adj[k],v=>adj[k]=v,()=>{if(img){preview=adjust(img,adj);view.redraw()}})))}
if(kind==='effects'){let full=null,power=100;Object.keys(FILTERS).forEach(n=>t.append(B(n,busy(()=>{full=FILTERS[n](img);preview=mix(img,full,power/100);view.redraw()}))));
d.append(slider('Strength',0,100,power,v=>power=v,()=>{if(full&&preview){preview=mix(img,full,power/100);view.redraw()}}),bar(B('✓ Apply',()=>{if(preview){full=null;commit(preview)}}),B('Cancel',()=>{preview=null;full=null;view.redraw()})))}
if(kind==='blur'){t.append(B('Blur all',busy(()=>commit(blurred(img,amount)))),M('radial','🎯 Radial focus'),M('tilt','↕ Tilt-shift'),M('blurbrush','🖌 Blur brush'));
d.append(slider('Blur amount',1,30,amount,v=>amount=v),slider(mode==='blurbrush'?'Brush size':'Focus size',10,300,size*2,v=>size=v/2));if(mode)d.append(bar(el('span',mode==='blurbrush'?'Paint the area to blur':'Tap the part that should stay sharp')))}
if(kind==='manip'){t.append(B('⟳ Rotate',busy(()=>{const c=canvas(img.height,img.width),g=cx(c);g.translate(c.width,0);g.rotate(Math.PI/2);g.drawImage(img,0,0);commit(c);view.fit()})),
B('⇋ Flip',busy(()=>{const c=canvas(img.width,img.height),g=cx(c);g.translate(c.width,0);g.scale(-1,1);g.drawImage(img,0,0);commit(c)})),
M('crop','✂ Crop'),B('⤢ Resize',busy(()=>{const p=+prompt('New size in percent (10 - 200):',50);if(!(p>=10&&p<=200))return;const c=canvas(Math.round(img.width*p/100),Math.round(img.height*p/100));if(c.width*c.height>9e6)return alert('Too big');cx(c).drawImage(img,0,0,c.width,c.height);commit(c);view.fit()})),
M('erasebg','🪄 Remove background'),M('object','🧽 Remove object'),B('🖍 New background',busy(()=>{const c=canvas(img.width,img.height),g=cx(c);g.fillStyle=color;g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0);commit(c)})),
fileButton('➕ Add photo','image/*',async f=>{if(!need())return;second=await readImage(f,Math.max(img.width,img.height));mode='place';draw()}));
d.append(bar(el('span','Background color'),colorIn));
if(mode==='erasebg')d.append(slider('Tolerance',5,100,tol,v=>tol=v),bar(el('span','Tap the background color. Works best on a plain background.')));
if(mode==='object')d.append(slider('Brush size',5,150,size,v=>size=v),bar(el('span','Paint over a small object, then lift your finger')));
if(mode==='crop')d.append(bar(el('span','Drag a box, then'),B('✓ Crop',()=>{if(!rect||rect.w<5||rect.h<5)return;const c=canvas(Math.round(rect.w),Math.round(rect.h));cx(c).drawImage(img,-Math.round(rect.x),-Math.round(rect.y));mode='';commit(c);view.fit()})));
if(mode==='place')d.append(slider('Photo size %',5,150,40,v=>size=v),bar(el('span','Tap where to put the photo')))}
if(kind==='design'){t.append(M('text','🔤 Text'),M('sticker','😎 Sticker'),M('draw','✏ Draw'),M('smooth','💆 Skin smooth'),M('radial','👤 Portrait blur'),
B('🖼 Frame',busy(()=>{const m=Math.round(Math.max(img.width,img.height)*.04),c=canvas(img.width+m*2,img.height+m*2),g=cx(c);g.fillStyle=color;g.fillRect(0,0,c.width,c.height);g.drawImage(img,m,m);commit(c);view.fit()})),
B('🌑 Vignette',busy(()=>{const c=copy(img),g=cx(c),w=c.width,h=c.height,r=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.hypot(w,h)/2);r.addColorStop(0,'#0000');r.addColorStop(1,'#000c');g.fillStyle=r;g.fillRect(0,0,w,h);commit(c)})));
d.append(bar(el('span','Color'),colorIn),slider('Size',5,200,size,v=>size=v));
if(mode==='sticker'){const s=bar();'😎 😂 😍 🥳 ❤️ ⭐ 🔥 👑 🎉 🌸 🦋 ✨ 🕶️ 🎩 💯 🌙'.split(' ').forEach(e=>s.append(B(e,()=>{sticker=e;draw()},sticker===e?'on':'')));d.append(s)}
if(mode)d.append(bar(el('span',mode==='radial'?'Tap the face to keep it sharp':mode==='text'||mode==='sticker'?'Tap on the photo to place it':'Paint on the photo')))
}
if(mode)t.prepend(B('✋ Stop tool',()=>setMode(mode)));t.scrollLeft=at}
const inImg=p=>p.x>=0&&p.y>=0&&p.x<img.width&&p.y<img.height;
const BRUSH=['blurbrush','smooth','object','draw'];
function down(p){if(BRUSH.includes(mode)){paintMask=canvas(img.width,img.height);last=p;stroke(p)}else if(mode==='crop'){last=p;rect={x:p.x,y:p.y,w:0,h:0};view.redraw()}else last=p}
function stroke(p){const g=cx(paintMask);g.strokeStyle=mode==='draw'?color:'#ff00aa';g.lineCap=g.lineJoin='round';g.lineWidth=mode==='draw'?Math.max(1,size/4):size;g.beginPath();g.moveTo(last.x,last.y);g.lineTo(p.x+.01,p.y);g.stroke();last=p;view.redraw()}
function drag(p){if(paintMask)stroke(p);else if(mode==='crop'&&rect){const x=clamp(p.x,0,img.width),y=clamp(p.y,0,img.height),a=clamp(last.x,0,img.width),b=clamp(last.y,0,img.height);rect={x:Math.min(a,x),y:Math.min(b,y),w:Math.abs(x-a),h:Math.abs(y-b)};view.redraw()}else last=p}
const clipped=(layer,mask)=>{const t=copy(layer),g=cx(t);g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);const c=copy(img);cx(c).drawImage(t,0,0);return c};
function up(){const p=last;
if(paintMask){const m=paintMask;paintMask=null;if(mode==='draw'){const c=copy(img);cx(c).drawImage(m,0,0);commit(c)}else if(mode==='blurbrush')commit(clipped(blurred(img,amount),blurred(m,4)));else if(mode==='smooth')commit(clipped(mix(img,blurred(img,Math.max(2,img.width/250)),.75),blurred(m,6)));else commit(heal(img,m));return}
if(!p||!inImg(p))return;
if(mode==='radial'||mode==='tilt'){const soft=blurred(img,amount),m=canvas(img.width,img.height),g=cx(m),r=size*Math.max(img.width,img.height)/300;const gr=mode==='radial'?g.createRadialGradient(p.x,p.y,r,p.x,p.y,r*2):g.createLinearGradient(0,p.y-r*2,0,p.y+r*2);
if(mode==='radial'){gr.addColorStop(0,'#0000');gr.addColorStop(1,'#000')}else{gr.addColorStop(0,'#000');gr.addColorStop(.28,'#0000');gr.addColorStop(.72,'#0000');gr.addColorStop(1,'#000')}g.fillStyle=gr;g.fillRect(0,0,m.width,m.height);commit(clipped(soft,m))}
else if(mode==='erasebg'){const w=img.width,d=cx(img).getImageData(0,0,w,img.height).data,s=((p.y|0)*w+(p.x|0))*4;if(!d[s+3])return;const m=flood(w,img.height,p.x|0,p.y|0,i=>Math.abs(d[i*4]-d[s])+Math.abs(d[i*4+1]-d[s+1])+Math.abs(d[i*4+2]-d[s+2])<=tol*3&&d[i*4+3]>0);commit(pixels(img,a=>{for(let i=0;i<m.length;i++)if(m[i])a[i*4+3]=0}))}
else if(mode==='text'||mode==='sticker'){const t=mode==='text'?prompt('Text:'):sticker;if(!t)return;const c=copy(img),g=cx(c);g.font='bold '+Math.round(size*Math.max(img.width,img.height)/600)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';if(mode==='text'){g.lineWidth=Math.max(2,size/20);g.strokeStyle='#000';g.strokeText(t,p.x,p.y)}g.fillStyle=color;g.fillText(t,p.x,p.y);commit(c)}
else if(mode==='place'&&second){const c=copy(img),k=(size/100)*img.width/second.width,w=second.width*k,h=second.height*k;cx(c).drawImage(second,p.x-w/2,p.y-h/2,w,h);mode='';commit(c)}}
// fill a painted area from the pixels around it
function heal(src,mask){const b=bounds(mask);if(!b)return src;const pad=4,x0=Math.max(0,b.x-pad),y0=Math.max(0,b.y-pad),w=Math.min(src.width-x0,b.w+pad*2),h=Math.min(src.height-y0,b.h+pad*2);const c=copy(src),g=cx(c),im=g.getImageData(x0,y0,w,h),d=im.data,m=cx(mask).getImageData(x0,y0,w,h).data;
const todo=new Uint8Array(w*h);let left=0;for(let i=0;i<w*h;i++)if(m[i*4+3]>20){todo[i]=1;left++}
while(left){const done=[];for(let i=0;i<w*h;i++){if(!todo[i])continue;const x=i%w,y=i/w|0;let n=0,s=[0,0,0,0];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const a=x+dx,bb=y+dy;if(a<0||bb<0||a>=w||bb>=h)continue;const j=bb*w+a;if(todo[j])continue;for(let k=0;k<4;k++)s[k]+=d[j*4+k];n++}if(n){for(let k=0;k<4;k++)d[i*4+k]=s[k]/n;done.push(i)}}if(!done.length)break;done.forEach(i=>{todo[i]=0});left-=done.length}
g.putImageData(im,x0,y0);return c}
draw()}

// ---------- studio menu ----------
function studio(){page('INVEX Photo Studio');nav.style.display='';const wrap=el('div');wrap.className='ps';
const logo=el('img');logo.src=LOGO;logo.alt='Invex Photo Studio';
const card=(icon,title,sub,fn)=>{const b=el('button',undefined,fn);b.append(el('i',icon),el('b',title),el('small',sub));return b};
const g=el('div');g.className='g2';STUDIOS.slice(0,4).forEach(([k,i,t,s])=>g.append(card(i,t,s,()=>editor(k))));
const[k,i,t,s]=STUDIOS[4];const back=el('button','‹ Home',()=>home());back.className='back';
wrap.append(logo,g,card(i,t,s,()=>editor(k)),card('✏️','Advanced Sketch Studio','Upload a sketch, layers, 500 colors',sketch),back);app.append(wrap)}
document.addEventListener('open-studio',studio);
window.INVEX_LOGO=LOGO;
})();
// ---- নতুন হোম ডিজাইন (English) ----
(function(){
document.head.append(Object.assign(document.createElement('style'),{textContent:`
main h1 span{color:#17e4ff}
#app .hm button{margin:0;box-sizing:border-box;width:100%;color:#fff;font-family:inherit;display:flex;align-items:center;border:1px solid #1b7cff;border-radius:16px;box-shadow:0 0 10px #0a6cff55;line-height:1.25}
.hm{display:flex;flex-direction:column;gap:10px}.hm i{font-style:normal;flex:none}.hm span{min-width:0;text-align:left}.hm b{display:block;font-size:14px}.hm small{display:block;font-size:11px;color:inherit;opacity:.85}
.hm .who{display:flex;align-items:center;gap:12px;padding:14px;border-radius:22px;background:linear-gradient(135deg,#0a1b4d,#071030);border:2px solid #1e90ff;box-shadow:0 0 18px #1e90ff77}
.hm .who img{width:76px;height:76px;border-radius:50%;border:3px solid #17e4ff;object-fit:cover;flex:none}.hm .who span{flex:1}.hm .who b{font-size:22px}.hm .who small{font-size:13px}
.hm .vip{text-align:center;color:#5fd8ff;font-weight:800;font-size:13px}.hm .vip i{display:block;font-size:34px}
.hm .g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.hm .g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#app .hm .g3 button{flex-direction:column;justify-content:center;gap:4px;padding:10px 4px;min-height:96px;background:linear-gradient(180deg,#0b1a48,#061033)}
.hm .g3 i{font-size:30px}.hm .g3 span{text-align:center}.hm .g3 b{font-size:13px}.hm .g3 small{font-size:10px;color:#a9c4ff}
#app .hm .g2 button{gap:10px;padding:12px 10px;min-height:66px;border:0;color:#14083a}.hm .g2 i,.hm .wide i{font-size:28px}
#app .hm button.wide{gap:14px;padding:14px 18px;min-height:64px;border:0}.hm .wide span{flex:1}.hm .wide b{font-size:18px}
body nav{background:#050d2a;border-top:2px solid #1b7cff;border-radius:18px 18px 0 0}
nav button{display:flex;flex-direction:column;align-items:center;gap:2px}nav button i{font-style:normal;font-size:22px}`}));

THEMES['Neon']='linear-gradient(180deg,#040b26,#06143d 60%,#02081c)';
if(!saved('neon',0)){setTheme('Neon');keep('neon',1)}
themes=function(){page('Themes');[['Neon','Neon Blue'],['বেগুনি','Purple'],['সমুদ্র','Ocean'],['বন','Forest'],['সূর্যাস্ত','Sunset'],['রাত','Night']].forEach(([k,n])=>app.append(btn(n,()=>setTheme(k),THEMES[k])));app.querySelectorAll('button').forEach(b=>b.style.color='#fff')};

const title=document.querySelector('main h1');if(title)title.innerHTML='INVEXORAS <span>CBR</span>';

function tileH(icon,name,sub,fn,bg){const b=el('button',undefined,fn);const s=el('span');s.append(el('b',name));if(sub)s.append(el('small',sub));b.append(el('i',icon),s);if(bg)b.style.background=bg;return b}
const wide=(icon,name,sub,fn,bg,color)=>{const b=tileH(icon,name,sub,fn,bg);b.className='wide';b.style.color=color||'#fff';b.append(el('i','›'));return b};
const group=(cls,...k)=>{const d=el('div');d.className=cls;d.append(...k);return d};

const studioCard=()=>{const b=wide('','Invex Photo Studio','Photo editing & Sketch Studio',()=>document.dispatchEvent(new Event('open-studio')),'linear-gradient(90deg,#061a4d,#0a4bd1)');const im=el('img');im.src=window.INVEX_LOGO;im.style.cssText='width:60px;height:60px;border-radius:14px;flex:none';b.querySelector('i').replaceWith(im);return b};
home=function(){clear();nav.style.display='';
const img=el('img');img.src=me.photoURL||'icon.png';
const coin=el('small','🪙 INVEX COIN: …');
const info=group('',el('b',me.displayName),el('small',code(me.uid)),coin);const sp=el('span');sp.append(...info.children);
const who=group('who',img,sp);if(me.email===OWNER){const v=group('vip',el('i','👑'),el('div','VIP'));who.append(v)}
who.onclick=()=>see(me.uid);
watch(db.doc('wallets/'+me.uid),d=>{if(d.exists){coin.textContent='🪙 INVEX COIN: '+d.data().coins;img.style.borderColor=d.data().owned.includes('frame_blue')?'#4cd9c0':'#17e4ff'}});
const notice=el('small');notice.hidden=true;watch(db.doc('notice/main'),d=>{const t=d.exists&&d.data().text;notice.hidden=!t;notice.textContent='📢 '+(t||'')});
const req=wide('🔔','Friend requests','',()=>friends(),'#c1121f');req.style.display='none';
watch(db.collection('requests').where('to','==',me.uid),s=>{const n=s.docs.filter(d=>!d.data().ok).length;req.style.display=n?'flex':'none';req.querySelector('b').textContent=n+' friend request(s)'});

const small=group('g3',
tileH('📝','Notes','Write your notes',()=>notes()),
tileH('📚','Library','Books & documents',()=>items('doc','Library')),
tileH('🏆','Tournament','Join and compete',()=>items('tour','Tournament')),
tileH('▶️','Videos','Watch videos',()=>items('video','Videos')),
tileH('🔐','Secret Notes','Password protected',()=>vault()),
tileH('📈','Ranking','Top collectors',()=>rank()),
tileH('📋','Assignments','Your to-do list',()=>todo()),
tileH('🎮','Games','Play and enjoy',()=>game()),
tileH('🚩','Missions','Earn coins',()=>missions()));

const big=group('g2',
tileH('✉️','Messenger','Friends & chat',()=>friends(),'#ff7ab8'),
tileH('👥','Community','Posts & talks',()=>feed(),'#5eead4'),
tileH('🎒','Collection','Coins & items',()=>shop(),'#ffe66d'),
tileH('🛒','Market','Buy & sell',()=>market(),'#86efac'),
tileH('🌐','Online Room','Play with a friend',()=>room(),'#ffb347'),
tileH('⬆️','Upload','Photo, video, PDF',()=>upload(),'#93c5fd'),
tileH('🎓','Study','Learn & practice',()=>study(),'#c4b5fd'),
tileH('🧰','Tools','Math, music, more',()=>tools(),'#bef264'),
tileH('📄','PDF Reader','Open a PDF',()=>pdfReader(),'#fca5a5'),
tileH('🏅','Achievements','Your badges',()=>badges(),'#fdba74'),
tileH('🔍','Find People','Search users',()=>search(),'#67e8f9'),
tileH('👤','My Profile','Card & collection',()=>see(me.uid),'#f0abfc'));

const box_=group('hm',who,notice,req,
studioCard(),
small,
wide('🎨','Change Theme','Style the app your way',()=>themes(),'#ffb703','#1a1030'),
big,
wide('🤖','AI Assistant','Ask anything',()=>aiPage(),'linear-gradient(90deg,#3a0ca3,#6a11cb)'));
if(me.email===OWNER)box_.append(wide('🛡️','Owner Panel','Manage the app',()=>panel(),'#334155'));
if(installer)box_.append(wide('📲','Install App','Add to home screen',()=>installer.prompt(),'#0f766e'));
app.append(box_)};

addEventListener('load',()=>setTimeout(()=>{nav.textContent='';[['🏠','Home',()=>home()],['🎮','Game',()=>game()],['🚩','Mission',()=>missions()],['🧮','Calc',()=>calc()],['👤','Profile',()=>see(me.uid)]].forEach(([i,n,f])=>{const b=el('button',undefined,f);b.append(el('i',i),el('span',n));nav.append(b)})}));
})();
// ---- Player profile card (everyone) ----
(function(){
document.head.append(Object.assign(document.createElement('style'),{textContent:`
.pf{display:flex;flex-direction:column;gap:12px;color:#fff}
.pf .panel{background:linear-gradient(160deg,#170b33,#0a0720);border:1px solid #6d28d9;border-radius:18px;padding:14px;box-shadow:0 0 14px #7c3aed44}
.pf h3{margin:0 0 10px;font-size:13px;letter-spacing:1px;color:#c4b5fd;text-transform:uppercase}
.pf .head{display:flex;gap:14px;align-items:center}
.pf .head img{width:96px;height:96px;flex:none;border-radius:50%;object-fit:cover;border:3px solid #a855f7;box-shadow:0 0 18px #a855f7aa}
.pf .info{flex:1;min-width:0}.pf .info b{display:block;font-size:22px;overflow-wrap:anywhere}
.pf .tag{display:inline-block;background:#6d28d9;border-radius:6px;padding:2px 10px;font-size:11px;margin:4px 0}
.pf .info small{display:block;font-size:12px;color:#b9b0d9;overflow-wrap:anywhere}
.pf .bio{margin-top:10px;font-size:13px;color:#ddd6fe;white-space:pre-wrap;overflow-wrap:anywhere}
.pf .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}
.pf .stats div{background:#1d1240;border-radius:12px;padding:10px 4px}.pf .stats b{display:block;font-size:20px}.pf .stats small{font-size:11px;color:#b9b0d9}
.pf .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.pf .item{background:#1d1240;border:1px solid #4c1d95;border-radius:12px;padding:6px;text-align:center;font-size:11px;min-width:0;overflow-wrap:anywhere}
.pf .item img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;border:0;height:auto}
.pf .item i{display:block;font-style:normal;font-size:30px}.pf .item.locked{opacity:.4}
#app .pf button{margin:0;box-sizing:border-box;background:#6d28d9;color:#fff;border:1px solid #a855f7;border-radius:10px;padding:10px;font-family:inherit;font-size:13px}
#app .pf .item button{width:100%;margin-top:4px;padding:4px;font-size:11px}
.pf .acts{display:grid;grid-template-columns:1fr 1fr;gap:8px}`}));

const EXTRA={frame_blue:['🖼️','Blue Frame'],title_pro:['🎖️','Pro Title'],medal_legend:['🏅','Legend Medal']};
const div=(cls,...k)=>{const d=el('div');d.className=cls;d.append(...k);return d};
const panelBox=(title,...k)=>{const d=div('panel');if(title)d.append(el('h3',title));d.append(...k);return d};
const stat=(value,label)=>{const d=el('div'),b=el('b',String(value));d.append(b,el('small',label));d.value=b;return d};
const enemies=ids=>ids.filter(i=>/^[cx]/.test(i));

see=async function(uid){page('Player Profile');const wrap=div('pf',panelBox('',el('small','Loading...')));app.append(wrap);
const [us,ws]=await Promise.all([db.doc('users/'+uid).get(),db.doc('wallets/'+uid).get()]);
if(!wrap.isConnected)return;
const u=us.data()||{name:'Player'},w=ws.data()||{coins:0,owned:[]},owned=w.owned||[],mine=uid===me.uid,mineCount=enemies(owned).length;
wrap.textContent='';

const pic=el('img');pic.src=u.photo||'icon.png';
const copy=el('button','📋 Copy ID',()=>navigator.clipboard.writeText(u.xcode||code(uid)));
const info=div('info',el('b',u.name||'Player'));const tag=el('span',mine&&me.email===OWNER?'👑 Owner':mineCount>=200?'Master':mineCount>=50?'Collector':mineCount>=10?'Hunter':'Rookie');tag.className='tag';
info.append(tag,el('small','ID: '+(u.xcode||code(uid))),el('small','UID: '+uid));
const head=panelBox('',div('head',pic,info));if(u.bio)head.append(div('bio',document.createTextNode(u.bio)));

const rankStat=stat('…','Rank'),stats=div('stats',rankStat,stat(w.coins||0,'Coins'),stat(mineCount,'Enemies'));
const statBox=panelBox('Stats',stats,div('bio',document.createTextNode('Rank is by enemies owned, then coins.')));

const acts=div('acts');
if(mine){acts.append(el('button','✏️ Edit Profile',()=>profile()),el('button','💰 Enemy Shop',()=>shop()),el('button','🛒 Market',()=>market()),el('button','🏆 Achievements',()=>badges()))}
else acts.append(el('button','➕ Add Friend',()=>addFriend(uid)),el('button','💬 Message',async()=>{const r=await relation(uid);r&&r.data().ok?chat(uid):alert('You need to be friends first')}));

const ach=div('cards',...[['🥉','First Enemy',mineCount,1],['🎯','Hunter',mineCount,10],['📦','Collector',mineCount,50],['👑','Master',mineCount,200],['🪙','100 Coins',w.coins||0,100],['💎','1000 Coins',w.coins||0,1000]].map(([icon,name,have,need])=>{const d=div('item',el('i',icon),el('div',name),el('small',Math.min(have,need)+'/'+need));if(have<need)d.classList.add('locked');return d}));

// collection: pinned ones first, 30 at a time
const show=u.show||[],grid=div('cards'),list=[...owned].sort((a,b)=>show.includes(b)-show.includes(a));let shown=0;
const more=el('button','Show more',()=>draw());
function draw(){list.slice(shown,shown+30).forEach(id=>{const name=el('div',(show.includes(id)?'⭐ ':'')+(EXTRA[id]?EXTRA[id][1]:id)),d=div('item');
if(/^[cx]/.test(id)){const img=el('img');art(id,img,name);d.append(img,name)}else d.append(el('i',EXTRA[id]?EXTRA[id][0]:'🎁'),name);
if(mine)d.append(el('button',show.includes(id)?'Unpin':'⭐ Pin',async()=>{await db.doc('users/'+uid).set({show:show.includes(id)?show.filter(x=>x!==id):[...show,id].slice(-6)},{merge:true});see(uid)}));
grid.append(d)});shown+=30;more.hidden=shown>=list.length}
draw();
const coll=panelBox('Collection ('+owned.length+')',grid,more);if(!owned.length)coll.append(el('small','Nothing collected yet'));

wrap.append(head,statBox,acts,panelBox('Achievements',ach),coll);

db.collection('wallets').get().then(s=>{const mineN=mineCount,coins=w.coins||0;let r=1;s.forEach(d=>{if(d.id===uid)return;const x=d.data(),n=enemies(x.owned||[]).length;if(n>mineN||(n===mineN&&(x.coins||0)>coins))r++});rankStat.value.textContent='#'+r}).catch(()=>{rankStat.value.textContent='—'});
};
})();
