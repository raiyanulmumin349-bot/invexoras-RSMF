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

profile=async function(){page('আমার প্রোফাইল');const ref=db.doc('users/'+me.uid),u=(await ref.get()).data()||{};
const pic=thumb(me.photoURL),f=el('input'),name=field('আপনার নাম'),bio=field('নিজের সম্পর্কে লিখুন',true),own=el('div');pic.style.borderRadius='50%';f.type='file';f.accept='image/*';name.value=me.displayName||'';bio.value=u.bio||'';
const save=el('button','প্রোফাইল সেভ করুন',async()=>{if(!name.value.trim())return alert('নাম দিন');save.disabled=true;try{const photo=f.files[0]?await cloud(f.files[0]):me.photoURL||'';
await me.updateProfile({displayName:name.value.trim().slice(0,40),photoURL:photo});await ref.set({name:me.displayName,photo,bio:bio.value.slice(0,200)},{merge:true});pic.src=photo||'icon.png';alert('সেভ হয়েছে')}finally{save.disabled=false}});
add(app,box(pic,el('div','ছবি বদলান'),f,name,bio,save),box('UID: '+me.uid+'\nPlayer Code: P-'+me.uid.slice(-6).toUpperCase()+'\nX-Code: '+code(me.uid),el('div'),el('button','X-Code কপি',()=>navigator.clipboard.writeText(code(me.uid)))),
el('button','💰 দোকান',()=>shop()),el('button','🛒 বাজার',market),el('button','🏆 Achievement',badges));
if(me.email===OWNER)app.append(el('button','👑 Owner Panel',panel));
add(app,el('button','লগআউট',()=>firebase.auth().signOut()),el('h2','আমার সংগ্রহ'),own);
watch(db.doc('wallets/'+me.uid),d=>{const w=d.data();own.textContent='';own.append(box('INVEX COIN: '+w.coins));w.owned.forEach(id=>{if(!/^[cx]/.test(id))return own.append(box(SHOP[id]?SHOP[id][0]:id));
const img=thumb(),label=el('div');art(id,img,label);own.append(box(img,label,el('button','বিক্রিতে দিন',async()=>{const p=Number(prompt('কত কয়েনে বিক্রি করবেন?'));if(!Number.isInteger(p)||p<1||p>100000)return;await db.doc('market/'+me.uid+'_'+id).set({seller:me.uid,item:id,price:p});alert('বাজারে উঠেছে')})))})})};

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
if(typeof SITEKEY==='undefined'||SITEKEY==='PASTE')throw Error('config.js-এ SITEKEY বসান');
const url='https://www.gstatic.com/firebasejs/13.5.1/';
const [A,C,I]=await Promise.all(['firebase-app.js','firebase-app-check.js','firebase-ai.js'].map(f=>import(url+f)));
const a=A.initializeApp(firebaseConfig,'ai');
C.initializeAppCheck(a,{provider:new C.ReCaptchaEnterpriseProvider(SITEKEY),isTokenAutoRefreshEnabled:true});
return aiModel=I.getGenerativeModel(I.getAI(a,{backend:new I.GoogleAIBackend()}),{model:'gemini-3.5-flash-lite',
systemInstruction:'You are the helper of the Invexoras CBR website. Reply in the language the user writes in, usually Bangla. Keep answers short, clear and safe for students.'})}
function aiPage(){light('🤖 AI সহকারী');nav.style.display='none';
const list=el('div'),t=field('যা জানতে চান লিখুন');let session;list.style.paddingBottom='70px';
const say=(text,mine)=>{const b=el('div',text);b.className=mine?'bub my':'bub';list.append(b);scrollTo(0,document.body.scrollHeight);return b};
const send=go('➤',async()=>{const text=t.value.trim();if(!text||send.disabled)return;send.disabled=true;t.value='';say(text,true);const b=say('ভাবছি...');
try{session=session||(await loadAI()).startChat();b.textContent=(await session.sendMessage(text)).response.text()}
catch(e){b.textContent='উত্তর আনা যায়নি: '+e.message;t.value=text}
finally{send.disabled=false;scrollTo(0,document.body.scrollHeight)}});
const bar=add(el('div'),t,send);bar.className='send';add(app,el('button','✕ বন্ধ করুন',()=>home()),list,bar);say('আসসালামু আলাইকুম! কী সাহায্য করতে পারি?')}
const aiHome=home;home=function(){aiHome();app.append(btn('🤖 AI সহকারী',aiPage,'#6a11cb'))};

// ---- স্কেচ কালারিং ----
(function(){
// প্রতিটা: রঙের কোড + নাম (১-১০২ আপনার তালিকা থেকে, ১০৩-১৫০ বাড়তি যোগ করা)
const COLORS=('e53935:লাল|8b0000:গাঢ় লাল|ff6f61:হালকা লাল|e34234:ভার্মিলিয়ন|dc143c:ক্রিমসন|ff2400:স্কারলেট|800000:মেরুন|800020:বার্গান্ডি|ffc0cb:গোলাপি|ffd1dc:হালকা গোলাপি|ff69b4:হট পিংক|ff66a3:রোজ|fa8072:স্যামন|ff7f50:কোরাল|ffcba4:পিচ|ff9800:কমলা|e65100:গাঢ় কমলা|ffb74d:হালকা কমলা|f28500:ট্যানজারিন|fbb17a:অ্যাপ্রিকট|ffbf00:অ্যাম্বার|ffeb3b:হলুদ|e6b800:গাঢ় হলুদ|fff59d:হালকা হলুদ|fff44f:লেমন হলুদ|ffd700:সোনালি|e1ad01:মাস্টার্ড|ffef00:ক্যানারি হলুদ|fffdd0:ক্রিম|fffff0:আইভরি|f5f5dc:বেইজ|43a047:সবুজ|006400:গাঢ় সবুজ|90ee90:হালকা সবুজ|4cbb17:টিয়া সবুজ|32cd32:লাইম গ্রিন|808000:অলিভ গ্রিন|98ff98:মিন্ট গ্রিন|50c878:এমারেল্ড গ্রিন|228b22:ফরেস্ট গ্রিন|9caf88:সেজ গ্রিন|7fff00:চার্ট্রিউজ|93e9be:সি-ফোম গ্রিন|40e0d0:ফিরোজা|7fdbda:অ্যাকোয়া|00e5ff:সায়ান|008080:টিল|1e63d6:নীল|00008b:গাঢ় নীল|add8e6:হালকা নীল|87ceeb:আকাশী নীল|000080:নেভি ব্লু|4169e1:রয়্যাল ব্লু|0047ab:কোবাল্ট ব্লু|4b0082:ইন্ডিগো|0f52ba:স্যাফায়ার ব্লু|ccccff:পেরিউইঙ্কল|89cff0:বেবি ব্লু|4682b4:স্টিল ব্লু|7fffd4:অ্যাকোয়ামেরিন|800080:বেগুনি|4a0e4e:গাঢ় বেগুনি|b39ddb:হালকা বেগুনি|8f00ff:ভায়োলেট|e6e6fa:ল্যাভেন্ডার|c8a2c8:লাইলাক|ff00ff:ম্যাজেন্টা|da70d6:অর্কিড|8e4585:প্লাম|e0b0ff:মভ|9966cc:অ্যামেথিস্ট|8b5a2b:বাদামি|4e2a0e:গাঢ় বাদামি|b5835a:হালকা বাদামি|7b3f00:চকলেট বাদামি|6f4e37:কফি বাদামি|d2691e:দারুচিনি|c68e17:ক্যারামেল|d2b48c:ট্যান|c3b091:খাকি|c2b280:বালু রং|cd7f32:ব্রোঞ্জ|b87333:কপার|cc7722:গেরুয়া|a0522d:সিয়েনা|80461b:রাশেট|808080:ধূসর|555555:গাঢ় ধূসর|d3d3d3:হালকা ধূসর|36454f:চারকোল গ্রে|708090:স্লেট গ্রে|b2beb5:অ্যাশ গ্রে|c0c0c0:রুপালি|8e9294:পিউটার|000000:কালো|0a0a0a:জেট ব্ল্যাক|ffffff:সাদা|faf9f6:অফ-হোয়াইট|fffafa:স্নো হোয়াইট|f0ead6:পার্ল হোয়াইট|a1062b:ডিপ ক্রিমসন|e0115f:রুবি লাল|'+
'b22222:ইট লাল|c41e3a:চেরি লাল|ff4f79:স্ট্রবেরি|e30b5d:রাস্পবেরি|fc8eac:ফ্লেমিঙ্গো|f4c2c2:বেবি পিংক|de3163:সেরিজ|c71585:গাঢ় গোলাপি|ff7518:কুমড়া কমলা|cc5500:পোড়া কমলা|f4c430:জাফরান|fada5e:রাজকীয় হলুদ|ffe5b4:হালকা পিচ|eedc82:খড় রং|f3e5ab:ভ্যানিলা|bfff00:কচি পাতা|8db600:আপেল সবুজ|355e3b:হান্টার গ্রিন|00a86b:জেড সবুজ|29ab87:জঙ্গল সবুজ|01796f:পাইন সবুজ|93c572:পেস্তা|4b5320:আর্মি গ্রিন|0bda51:ম্যালাকাইট|00ced1:গাঢ় ফিরোজা|afeeee:হালকা ফিরোজা|007ba7:সেরুলিয়ান|1ca9c9:প্যাসিফিক ব্লু|6495ed:কর্নফ্লাওয়ার|1560bd:ডেনিম|003153:প্রুশিয়ান ব্লু|191970:মধ্যরাতের নীল|b0e0e6:পাউডার ব্লু|6a5acd:স্লেট ব্লু|7851a9:রাজকীয় বেগুনি|660066:বেগুন রং|df73ff:হেলিওট্রোপ|d8bfd8:থিসল|ffdbac:ত্বক (ফর্সা)|f1c27d:ত্বক (হালকা)|c68642:ত্বক (শ্যামলা)|8d5524:ত্বক (গাঢ়)|654321:কাঠ রং|a52a2a:খয়েরি|e97451:পোড়ামাটি|483c32:টপ|f5deb3:গম রং|2f4f4f:গাঢ় স্লেট').split('|').map(s=>s.split(':'));

document.head.append(Object.assign(document.createElement('style'),{textContent:`
.sk{position:fixed;inset:0;z-index:40;background:#1c1c24;color:#fff;display:flex;flex-direction:column}
.sk button,.sk label.sb{width:auto!important;margin:0!important;padding:6px 10px!important;min-height:40px;flex:none;font-size:14px;border-radius:10px;background:#34344a!important;color:#fff!important;border:0!important;box-shadow:none}
.sk button.on{background:#ffb703!important;color:#111!important}.sk button:disabled{opacity:.35}
.skbar{display:flex;gap:6px;padding:6px;overflow-x:auto;align-items:center}
.skstage{flex:1;min-height:0;position:relative;overflow:hidden;touch-action:none;display:flex;align-items:center;justify-content:center}
.skstage canvas{max-width:100%;max-height:100%;background:#fff;transform-origin:center;touch-action:none}
.sk input[type=range]{flex:1;min-width:90px;margin:0;padding:0}
.skpal{display:grid;grid-template-columns:repeat(auto-fill,minmax(34px,1fr));gap:4px;padding:6px;height:124px;overflow-y:auto;flex:none}
.sk .skpal button{width:100%!important;min-height:34px;height:34px;padding:0!important;border:2px solid #fff3!important;border-radius:8px}
.sk .skpal button.on{border:3px solid #fff!important;outline:3px solid #ffb703}
.skhint{position:absolute;color:#bbb;text-align:center;padding:20px;pointer-events:none}`}));

function sketch(){
page('স্কেচ কালারিং');app.textContent='';nav.style.display='none';
const root=el('div');root.className='sk';app.append(root);
const row=()=>{const r=el('div');r.className='skbar';root.append(r);return r};
const top=row(),opt=row();
const stage=el('div');stage.className='skstage';root.append(stage);
const cv=el('canvas');cv.width=cv.height=0;stage.append(cv);const g=cv.getContext('2d');
const hint=el('div','📷 "ছবি দিন" চেপে আপনার পেন্সিল স্কেচ বা আউটলাইন ছবি বেছে নিন');hint.className='skhint';stage.append(hint);
const sizeRow=row(),tools=row(),pal=el('div');pal.className='skpal';root.append(pal);

let W=0,H=0,line,color,colorCv,cg,label,mask,gray,tool='brush',lock=true,rgb=[229,57,53],sizes={brush:20,eraser:30};
let undo=[],redo=[],zoom=1,tx=0,ty=0,sens=18,gap=1,dirty=false;

// ---- দাগ চেনা ও বদ্ধ অংশ ভাগ করা ----
function analyse(){
const N=W*H,S=W+1,sum=new Float64Array(S*(H+1));
for(let y=0;y<H;y++){let r=0;for(let x=0;x<W;x++){r+=gray[y*W+x];sum[(y+1)*S+x+1]=sum[y*S+x+1]+r}}
const R=Math.max(8,Math.round(Math.max(W,H)/40));let m=new Uint8Array(N);
for(let y=0;y<H;y++){const y0=Math.max(0,y-R),y1=Math.min(H,y+R+1);for(let x=0;x<W;x++){const x0=Math.max(0,x-R),x1=Math.min(W,x+R+1),
avg=(sum[y1*S+x1]-sum[y0*S+x1]-sum[y1*S+x0]+sum[y0*S+x0])/((y1-y0)*(x1-x0)),v=gray[y*W+x];
if(v<90||v<avg-sens)m[y*W+x]=1}}
for(let k=0;k<gap;k++){const n=m.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(m[i])continue;if((x&&m[i-1])||(x<W-1&&m[i+1])||(y&&m[i-W])||(y<H-1&&m[i+W]))n[i]=1}m=n}
mask=m;label=new Int32Array(N);const q=new Int32Array(N);let id=0;
const near=(i,f)=>{const x=i%W;if(x)f(i-1);if(x<W-1)f(i+1);if(i>=W)f(i-W);if(i<N-W)f(i+W)};
for(let s=0;s<N;s++){if(m[s]||label[s])continue;label[s]=++id;let h=0,t=0;q[t++]=s;while(h<t)near(q[h++],j=>{if(!m[j]&&!label[j]){label[j]=id;q[t++]=j}})}
// দাগের কিনারায় যাতে সাদা ফাঁক না থাকে, রং দাগের একটু নিচে পর্যন্ত যাবে
let edge=[];for(let i=0;i<N;i++)if(label[i])near(i,j=>{if(!label[j])edge.push(i)});
for(let k=0;k<gap+2;k++){const next=[];for(const i of edge)near(i,j=>{if(!label[j]){label[j]=label[i];next.push(j)}});edge=next}
}

function draw(){if(!W)return;colorCv.getContext('2d').putImageData(color,0,0);
g.globalCompositeOperation='source-over';g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(colorCv,0,0);
g.globalCompositeOperation='multiply';g.drawImage(line,0,0);g.globalCompositeOperation='source-over'}
let raf=0;const later=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
const view=()=>cv.style.transform='translate('+tx+'px,'+ty+'px) scale('+zoom+')';
const setZoom=z=>{zoom=Math.max(1,Math.min(12,z));if(zoom===1)tx=ty=0;view()};

// ---- ছবি আপলোড ----
function open(file){if(!file)return;if(!file.type.startsWith('image/'))return alert('শুধু ছবি দিন');
if(dirty&&!confirm('আগের রং মুছে নতুন ছবি খুলবেন?'))return;
const img=new Image(),url=URL.createObjectURL(file);
img.onerror=()=>alert('ছবিটা খোলা যায়নি');
img.onload=()=>{URL.revokeObjectURL(url);const k=Math.min(1,1200/Math.max(img.width,img.height));W=Math.round(img.width*k);H=Math.round(img.height*k);
cv.width=W;cv.height=H;line=el('canvas');colorCv=el('canvas');line.width=colorCv.width=W;line.height=colorCv.height=H;
const l=line.getContext('2d');l.fillStyle='#fff';l.fillRect(0,0,W,H);l.drawImage(img,0,0,W,H);
const d=l.getImageData(0,0,W,H).data;gray=new Uint8Array(W*H);for(let i=0;i<W*H;i++)gray[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
color=colorCv.getContext('2d').createImageData(W,H);undo=[];redo=[];dirty=false;hint.hidden=true;setZoom(1);
analyse();draw();buttons()};
img.src=url}

// ---- আন্ডু ও রিডু ----
const snap=()=>color.data.slice();
const remember=s=>{undo.push(s);if(undo.length>15)undo.shift();redo=[];dirty=true;buttons()};
const step=(from,to)=>{if(!from.length)return;to.push(snap());color.data.set(from.pop());draw();buttons()};

// ---- রং করা ----
const put=(i,on)=>{const d=color.data,p=i*4;if(on){d[p]=rgb[0];d[p+1]=rgb[1];d[p+2]=rgb[2];d[p+3]=255}else d[p+3]=0};
function regionAt(x,y){for(let r=0;r<=12;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<W&&b<H&&!mask[b*W+a])return label[b*W+a]}return 0}
function dab(x,y,region){const r=sizes[tool]/2,paint=tool==='brush';
for(let b=Math.max(0,Math.floor(y-r));b<=Math.min(H-1,Math.ceil(y+r));b++)for(let a=Math.max(0,Math.floor(x-r));a<=Math.min(W-1,Math.ceil(x+r));a++){
if((a+.5-x)**2+(b+.5-y)**2>Math.max(.5,r*r))continue;const i=b*W+a;if(paint&&lock&&label[i]!==region)continue;put(i,paint)}}
function stroke(p,q,region){const n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/Math.max(1,sizes[tool]/5)));
for(let i=1;i<=n;i++)dab(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,region);later()}
function bucket(x,y){const region=regionAt(x,y);if(!region)return;const s=snap();for(let i=0;i<W*H;i++)if(label[i]===region)put(i,true);remember(s);draw()}

// ---- আঙুল: আঁকা, দুই আঙুলে জুম ও সরানো ----
const pts=new Map();let act=null,pinch=null;
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
const two=()=>{const [a,b]=[...pts.values()];return{d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}};
stage.onpointerdown=e=>{if(!W)return;e.preventDefault();stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
if(pts.size===2){if(act&&act.before){color.data.set(act.before);draw()}act=null;pinch={...two(),z:zoom,tx,ty};return}
if(pts.size>2)return;const p=at(e),inside=p[0]>=0&&p[1]>=0&&p[0]<W&&p[1]<H;
if(tool==='move'){act={move:[e.clientX-tx,e.clientY-ty]};return}
if(!inside)return;const x=p[0]|0,y=p[1]|0;
if(tool==='bucket'){act={tap:[x,y,e.clientX,e.clientY]};return}
const region=regionAt(x,y);if(tool==='brush'&&lock&&!region)return;act={last:p,region,before:snap()};stroke(p,p,region)};
stage.onpointermove=e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
if(pinch){if(pts.size<2)return;const n=two();zoom=Math.max(1,Math.min(12,pinch.z*n.d/pinch.d));tx=pinch.tx+n.x-pinch.x;ty=pinch.ty+n.y-pinch.y;if(zoom===1)tx=ty=0;view();return}
if(!act)return;if(act.move){tx=e.clientX-act.move[0];ty=e.clientY-act.move[1];view()}else if(act.last){const p=at(e);stroke(act.last,p,act.region);act.last=p}};
stage.onpointerup=stage.onpointercancel=e=>{if(!pts.delete(e.pointerId))return;
if(act&&act.tap&&e.type==='pointerup'&&Math.hypot(e.clientX-act.tap[2],e.clientY-act.tap[3])<12)bucket(act.tap[0],act.tap[1]);
if(act&&act.before){remember(act.before);draw()}act=null;if(!pts.size)pinch=null};

// ---- সেভ ----
function save(type){if(!W)return alert('আগে ছবি দিন');draw();cv.toBlob(b=>{const a=el('a'),u=URL.createObjectURL(b);a.href=u;a.download='sketch-'+Date.now()+'.'+(type==='png'?'png':'jpg');document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)},'image/'+type,.95)}

// ---- বাটন ----
const b=(where,text,fn)=>{const e=el('button',text,fn);where.append(e);return e};
const file=el('input');file.type='file';file.accept='image/*';file.hidden=true;file.onchange=()=>{open(file.files[0]);file.value=''};root.append(file);
b(top,'✕',()=>{if(!dirty||confirm('সেভ না করা রং হারিয়ে যাবে। বের হবেন?'))home()});
b(top,'📷 ছবি দিন',()=>file.click());
const un=b(top,'↶ আন্ডু',()=>step(undo,redo)),re=b(top,'↷ রিডু',()=>step(redo,undo));
b(top,'💾 PNG',()=>save('png'));b(top,'💾 JPG',()=>save('jpeg'));
const lk=b(opt,'',()=>{lock=!lock;buttons()});
b(opt,'➖',()=>setZoom(zoom/1.5));b(opt,'➕',()=>setZoom(zoom*1.5));b(opt,'⤢ পুরো ছবি',()=>{tx=ty=0;setZoom(1)});
const redoLines=()=>{if(W){analyse();draw()}buttons()};
const sb=b(opt,'',()=>{sens=sens===18?8:sens===8?35:18;redoLines()});
const gb=b(opt,'',()=>{gap=(gap+1)%4;redoLines()});
const names={brush:'✏️ পেন্সিল',bucket:'🪣 বাকেট',eraser:'🧽 ইরেজার',move:'✋ সরান'},tb={};
for(const k in names)tb[k]=b(tools,names[k],()=>{tool=k;buttons()});
const slider=el('input'),num=el('div');slider.type='range';slider.min=1;slider.max=100;num.style.minWidth='52px';sizeRow.append(num,slider);
slider.oninput=()=>{sizes[tool]=+slider.value;num.textContent=slider.value+'x'};
const name=el('div',COLORS[0][1]);name.style.cssText='flex:none;font-size:13px;max-width:110px';sizeRow.append(name);
const sw=COLORS.map(([hex,n],i)=>{const s=el('button','',()=>{rgb=[0,2,4].map(k=>parseInt(hex.slice(k,k+2),16));name.textContent=(i+1)+'. '+n;sw.forEach(x=>x.classList.remove('on'));s.classList.add('on');if(tool==='eraser'||tool==='move'){tool='brush';buttons()}});
s.style.setProperty('background','#'+hex,'important');s.title=n;s.setAttribute('aria-label',n);pal.append(s);return s});sw[0].classList.add('on');
function buttons(){for(const k in tb)tb[k].classList.toggle('on',k===tool);
const sized=tool==='brush'||tool==='eraser';slider.disabled=!sized;if(sized)slider.value=sizes[tool];num.textContent=sized?sizes[tool]+'x':'—';
lk.textContent=lock?'🔒 দাগের ভেতরে':'🔓 খোলা';lk.classList.toggle('on',lock);un.disabled=!undo.length;re.disabled=!redo.length;
sb.textContent='দাগ ধরা: '+(sens===8?'বেশি':sens===18?'মাঝারি':'কম');gb.textContent='ফাঁক বন্ধ: '+gap}
buttons()}

const before=home;home=function(){before();app.prepend(btn('🎨 স্কেচ কালারিং',sketch,'#e63946'))};
document.addEventListener('open-sketch',sketch);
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

home=function(){clear();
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
tileH('👤','My Profile','Edit & collection',()=>profile(),'#f0abfc'));

const box_=group('hm',who,notice,req,
wide('🖌️','Sketch Coloring','Upload, color and download',()=>document.dispatchEvent(new Event('open-sketch')),'linear-gradient(90deg,#e63946,#b5179e)'),
small,
wide('🎨','Change Theme','Style the app your way',()=>themes(),'#ffb703','#1a1030'),
big,
wide('🤖','AI Assistant','Ask anything',()=>aiPage(),'linear-gradient(90deg,#3a0ca3,#6a11cb)'));
if(me.email===OWNER)box_.append(wide('🛡️','Owner Panel','Manage the app',()=>panel(),'#334155'));
if(installer)box_.append(wide('📲','Install App','Add to home screen',()=>installer.prompt(),'#0f766e'));
app.append(box_)};

addEventListener('load',()=>setTimeout(()=>{nav.textContent='';[['🏠','Home',()=>home()],['🎮','Game',()=>game()],['🚩','Mission',()=>missions()],['🧮','Calc',()=>calc()],['👤','Profile',()=>profile()]].forEach(([i,n,f])=>{const b=el('button',undefined,f);b.append(el('i',i),el('span',n));nav.append(b)})}));
})();
