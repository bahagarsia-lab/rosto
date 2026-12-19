/* Sprout forest: infinite floating photo-islands, living trees from the user's pictures (pan, zoom, select, plant). */
(function(){
'use strict';
var W=window.WORLD,TT=window.TREES,hash=TT.hash,IW=W.IW,IH=W.IH,PX=W.PX,PY=W.PY,GP=W.GP;
var cv,c,box,DPR=1,VW=0,VH=0,Q=1,KT=.19;
var cam={x:500,y:300,z:.55},tgt=null,vel={x:0,y:0},sel=null,fresh=null,parts=[],clouds=[],stars=[],now=0,last=0,running=false,fpsAcc=0,fpsN=0;
var ISLIMG=null,visTrees=[],byIsl={},bver=-1,leafT=0;
function dark(){return document.documentElement.dataset.theme==='dark'}
function isl(){if(!ISLIMG){ISLIMG=new Image();ISLIMG.src='isb-farm.webp'}return ISLIMG}
function s2w(sx,sy){return[cam.x+(sx-VW/2)/cam.z,cam.y+(sy-VH/2)/cam.z]}
function resize(){if(!box||!cv)return;var r=box.getBoundingClientRect();if(!r.width)return;DPR=Math.min(window.devicePixelRatio||1,Q?2:1.2);VW=r.width;VH=r.height;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);cv.style.width=VW+'px';cv.style.height=VH+'px'}
function initSky(){clouds=[];for(var i=0;i<9;i++)clouds.push({x:Math.random(),y:Math.random(),s:.5+Math.random()*.9,p:.15+Math.random()*.4,v:3+Math.random()*6});stars=[];for(var j=0;j<60;j++)stars.push([Math.random(),Math.random(),Math.random()])}
/* ---------- per-island tree lists ---------- */
function rebuildLists(){
 byIsl={};(store.trees||[]).forEach(function(x){if(x.gx==null)return;var t=W.tileInfo(x.gx,x.gy);if(!t.plot)return;var k=t.ix+','+t.iy;(byIsl[k]=byIsl[k]||[]).push({x:x,id:t.id,y:W.PLOTS[t.id][1]})});
 for(var k in byIsl)byIsl[k].sort(function(a,b){return a.y-b.y});bver=W.ver()}
/* ---------- particles ---------- */
function burst(x,y,type,n,sp){for(var i=0;i<n;i++){var a=Math.random()*6.283,v=(.3+Math.random())*(sp||50);
 parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(type==='spark'?30:10),l:0,m:.7+Math.random()*.9,t:type,r:2+Math.random()*3,rot:Math.random()*6})}}
function drawParts(dt){
 for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.l+=dt;if(p.l>p.m){parts.splice(i,1);continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.t==='leaf'?10:p.t==='dust'?160:40)*dt;p.rot+=dt*3;var a=1-p.l/p.m;
  c.save();c.globalAlpha=Math.min(1,a*1.6);c.translate(p.x,p.y);
  if(p.t==='spark'){c.rotate(p.rot);c.fillStyle='#fff7b0';c.shadowColor='#ffe46a';c.shadowBlur=8;var r=p.r*(.6+a);c.fillRect(-r/3,-r,r*.66,r*2);c.fillRect(-r,-r/3,r*2,r*.66)}
  else if(p.t==='dust'){c.fillStyle='#9a6a3a';c.beginPath();c.arc(0,0,p.r*a+1,0,6.3);c.fill()}
  else{c.rotate(p.rot);c.fillStyle=p.r>3?'#7bd335':'#5fb82a';c.beginPath();c.ellipse(0,0,p.r*1.7,p.r*.8,0,0,6.3);c.fill()}
  c.restore()}}
/* ---------- sky ---------- */
function drawSky(){
 var d=dark(),g=c.createLinearGradient(0,0,0,VH);
 if(d){g.addColorStop(0,'#0a1236');g.addColorStop(.6,'#1c2f78');g.addColorStop(1,'#3a56a8')}else{g.addColorStop(0,'#3a9bf5');g.addColorStop(.55,'#7cc8ff');g.addColorStop(1,'#cfeeff')}
 c.fillStyle=g;c.fillRect(0,0,VW,VH);
 if(d){c.fillStyle='#fff';stars.forEach(function(s){c.globalAlpha=.35+.5*Math.abs(Math.sin(now*.8+s[2]*9));c.fillRect(s[0]*VW,s[1]*VH,1.6,1.6)});c.globalAlpha=1}
 clouds.forEach(function(k){var px=((k.x*VW*1.6+now*k.v-cam.x*k.p*cam.z*.5)%(VW*1.6+300)+VW*1.6+300)%(VW*1.6+300)-150,py=((k.y*VH*1.3-cam.y*k.p*cam.z*.5)%(VH*1.3)+VH*1.3)%(VH*1.3)-40,s=k.s*60*Math.max(.7,cam.z+.3);
  c.fillStyle=d?'rgba(150,170,230,.22)':'rgba(255,255,255,.88)';c.beginPath();c.arc(px,py,s*.7,0,6.3);c.arc(px+s*.8,py+s*.12,s*.55,0,6.3);c.arc(px-s*.8,py+s*.15,s*.5,0,6.3);c.arc(px+s*.3,py-s*.35,s*.55,0,6.3);c.fill()})}
/* ---------- one island ---------- */
function ellipseRing(x,y,rx,ry,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.3);c.stroke()}
function drawIsland(ix,iy,dt){
 var o=W.ipos(ix,iy),no=W.islandNo(ix,iy),bob=Math.sin(now*.7+no*1.7)*4,ox=o[0],oy=o[1]+bob,im=isl();
 if(im.complete&&im.naturalWidth)c.drawImage(im,ox,oy,IW,IH);
 else{c.fillStyle='#6cc62e';c.fillRect(ox+40,oy+60,IW-80,IH*.6)}
 var list=byIsl[ix+','+iy]||[],fr=fresh,np=store.nextPlot,PL=W.PLOTS,st=Q&&cam.z>.38;
 /* next-plot marker */
 if(np){var nt=W.tileInfo(np.gx,np.gy);if(nt.plot&&nt.ix===ix&&nt.iy===iy){var q=PL[nt.id],bx=ox+q[0],by=oy+q[1],jb=Math.sin(now*3)*4;
  c.save();c.fillStyle='#43e060';c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(bx,by-12+jb);c.lineTo(bx-9,by-26+jb);c.lineTo(bx+9,by-26+jb);c.closePath();c.fill();c.stroke();c.restore()}}
 /* selected free plot */
 if(sel&&sel.plot){var st2=W.tileInfo(sel.plot.gx,sel.plot.gy);if(st2.ix===ix&&st2.iy===iy){var pq=PL[st2.id];ellipseRing(ox+pq[0],oy+pq[1],26,12,'rgba(255,255,255,'+(.6+.35*Math.sin(now*5))+')',3)}}
 var any=false;
 for(var i=0;i<list.length;i++){var e=list[i],x=e.x,q2=PL[e.id],px=ox+q2[0],py=oy+q2[1]+3;
  if(!x.ok&&false)continue;
  var sz=x.ok?(.82+.26*Math.min(1,(+x.m||0)/90)):.72,k=KT*sz,sp=W.spOf(x),seed=hash(x.gx,x.gy);
  /* cull by screen */
  var sx=(px-cam.x)*cam.z+VW/2,sy=(py-cam.y)*cam.z+VH/2;if(sx<-120||sx>VW+120||sy<-60||sy>VH+260)continue;
  var big=276*k*cam.z,strips=!Q?0:big>46?(Q?9:5):0,isF=fr&&fr.x===x;
  /* contact shadow */
  c.fillStyle='rgba(30,70,10,.28)';c.beginPath();c.ellipse(px,py,22*sz,8*sz,0,0,6.3);c.fill();
  if(isF){var g=(now-fr.t0)/2.8;if(g<0)continue;if(g>=1&&!fr.done)fr.done=1;
   TT.grow(c,sp,px,py,k,now,Math.min(1,g),{seed:seed,strips:strips});
   if(g<.5&&Math.random()<.35)burst(px+(Math.random()-.5)*30,py,'dust',1,40);
   if(!fr.fx&&g>.28){fr.fx=1;burst(px,py-30,'spark',22,70);burst(px,py-10,'dust',10,60)}}
  else TT.draw(c,sp,px,py,k,now,{seed:seed,strips:strips,dead:!x.ok});
  if(sel&&sel.tree===x)ellipseRing(px,py,30,12,'rgba(255,255,255,'+(.7+.3*Math.sin(now*5))+')',3);
  visTrees.push({x:x,px:px,py:py,k:k});
  if(Q&&x.ok&&cam.z>.45&&(now*10+e.id*7)%61<.12&&parts.length<80)parts.push({x:px+(Math.random()-.5)*50*sz,y:py-120*sz,vx:6+Math.random()*10,vy:6,l:0,m:2.6,t:'leaf',r:2+Math.random()*2,rot:Math.random()*6})}
}
/* ---------- frame ---------- */
function draw(dt){
 if(bver!==W.ver())rebuildLists();
 c.setTransform(DPR,0,0,DPR,0,0);drawSky();visTrees=[];
 c.save();c.translate(VW/2,VH/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
 var hw=VW/2/cam.z+IW*.1,hh=VH/2/cam.z,top=cam.y-hh-IH,bot=cam.y+hh+40;
 var i0=Math.floor(top/PY),i1=Math.ceil(bot/PY);
 for(var iy=i0;iy<=i1;iy++){var a=Math.floor((cam.x-hw-IW-iy*PX*.5)/PX),b=Math.ceil((cam.x+hw-iy*PX*.5)/PX);
  for(var ix=a;ix<=b;ix++)drawIsland(ix,iy,dt)}
 drawParts(dt);c.restore()}
function frame(t){
 if(!running)return;
 var vis=document.getElementById('s-forest');if(!vis||!vis.classList.contains('on')||document.hidden){running=false;return}
 requestAnimationFrame(frame);
 var dt=Math.min(.05,(t-last)/1000||.016);last=t;now+=dt;
 fpsAcc+=dt;fpsN++;if(fpsN>=90){var avg=fpsAcc/fpsN;if(avg>.034&&Q>0){Q=0;resize()}fpsAcc=0;fpsN=0}
 if(tgt){var f=1-Math.pow(.0008,dt);cam.x+=(tgt.x-cam.x)*f;cam.y+=(tgt.y-cam.y)*f;if(tgt.z)cam.z+=(tgt.z-cam.z)*f;if(Math.abs(tgt.x-cam.x)<1&&Math.abs(tgt.y-cam.y)<1){var cb=tgt.cb;tgt=null;if(cb)cb()}}
 else if(!ptr.size&&(Math.abs(vel.x)>2||Math.abs(vel.y)>2)){cam.x+=vel.x*dt;cam.y+=vel.y*dt;var d=Math.pow(.04,dt);vel.x*=d;vel.y*=d}
 draw(dt)}
function kick(){if(!cv)return;resize();if(!running){running=true;last=performance.now();requestAnimationFrame(frame)}}
function fly(x,y,z,cb){tgt={x:x,y:y-30,z:z||null,cb:cb};vel.x=vel.y=0;kick()}
function zoomAt(f,sx,sy){var z0=cam.z,z1=Math.max(.28,Math.min(1.8,z0*f));if(sx==null){sx=VW/2;sy=VH/2}var w=s2w(sx,sy);cam.z=z1;cam.x=w[0]-(sx-VW/2)/z1;cam.y=w[1]-(sy-VH/2)/z1;if(tgt&&tgt.z)tgt.z=Math.max(.28,Math.min(1.8,tgt.z))}
/* ---------- input ---------- */
var ptr=new Map(),st=null,lastTap=0,pd0=0;
function bind(){
 cv.style.touchAction='none';
 cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});tgt=null;vel.x=vel.y=0;
  if(ptr.size===1)st={x:e.clientX,y:e.clientY,t:performance.now(),moved:false,lx:e.clientX,ly:e.clientY,lt:performance.now()};
  if(ptr.size===2){var a=Array.from(ptr.values());pd0=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);st&&(st.moved=true)}hideHint()});
 cv.addEventListener('pointermove',function(e){if(!ptr.has(e.pointerId))return;var p=ptr.get(e.pointerId),dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  var r=cv.getBoundingClientRect();
  if(ptr.size>=2){var a=Array.from(ptr.values()),d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),mx=(a[0].x+a[1].x)/2-r.left,my=(a[0].y+a[1].y)/2-r.top;if(pd0>0)zoomAt(d/pd0,mx,my);pd0=d;cam.x-=dx/2/cam.z;cam.y-=dy/2/cam.z;return}
  if(!st)return;if(!st.moved&&Math.hypot(e.clientX-st.x,e.clientY-st.y)>7)st.moved=true;
  if(st.moved){cam.x-=dx/cam.z;cam.y-=dy/cam.z;var t=performance.now(),dtt=(t-st.lt)/1000;if(dtt>.008){vel.x=vel.x*.5+(-dx/cam.z/dtt)*.5;vel.y=vel.y*.5+(-dy/cam.z/dtt)*.5;st.lt=t}}});
 function up(e){if(!ptr.has(e.pointerId))return;ptr.delete(e.pointerId);
  if(ptr.size===0&&st){var t=performance.now();if(!st.moved&&t-st.t<450){var r=cv.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
    if(t-lastTap<320){zoomAt(1.5,sx,sy);lastTap=0}else{lastTap=t;tap(sx,sy)}}
   else if(t-st.lt>90){vel.x=vel.y=0}st=null}
  if(ptr.size===1){var a=Array.from(ptr.values())[0];st={x:a.x,y:a.y,t:performance.now(),moved:true,lx:a.x,ly:a.y,lt:performance.now()}}}
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',function(e){e.preventDefault();var r=cv.getBoundingClientRect();zoomAt(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top)},{passive:false})}
function tap(sx,sy){
 var w=s2w(sx,sy),hit=null,i;
 for(i=visTrees.length-1;i>=0;i--){var v=visTrees[i];var dx=Math.abs(w[0]-v.px),dy=w[1]-v.py;if(dx<138*v.k*.8&&dy>-250*v.k&&dy<14){hit=v;break}}
 if(hit){sel={tree:hit.x};showCard();return}
 /* nearest plot */
 var iy=Math.floor((w[1]+IH*.0)/PY),best=null,bd=1e9,dyy,iyy,ixx;
 for(iyy=iy-1;iyy<=iy+1;iyy++){var ix0=Math.floor((w[0]-iyy*PX*.5)/PX);for(ixx=ix0-1;ixx<=ix0+1;ixx++){var o=W.ipos(ixx,iyy);
  for(i=0;i<W.PLOTS.length;i++){var p=W.PLOTS[i],ddx=(w[0]-o[0]-p[0])/30,ddy=(w[1]-o[1]-p[1])/15,d=ddx*ddx+ddy*ddy;if(d<1&&d<bd){bd=d;best={gx:ixx*GP+p[2],gy:iyy*GP+p[3]}}}}}
 if(best){var oc=W.occ()[W.key(best.gx,best.gy)];sel=oc?{tree:oc}:{plot:best,free:true};showCard();return}
 sel=null;showCard()}
/* ---------- UI ---------- */
var CARD,SHEET,HINT;
function $$(i){return document.getElementById(i)}
function hideHint(){if(HINT&&!HINT.hidden){HINT.classList.add('out');setTimeout(function(){HINT.hidden=true},400);try{localStorage.setItem('rosto_fh','1')}catch(e){}}}
function persist(){try{localStorage.setItem('rosto',JSON.stringify(store))}catch(e){}}
function plotName(gx,gy){var t=W.tileInfo(gx,gy);return tx('Участок {0}',W.islandNo(t.ix,t.iy)+1)+' · '+(t.lx)+':'+(t.ly)}
function fdate(ts){try{return new Date(ts).toLocaleDateString(LANG,{day:'numeric',month:'short'})+' '+new Date(ts).toLocaleTimeString(LANG,{hour:'2-digit',minute:'2-digit'})}catch(e){return''}}
function flyPlot(gx,gy,z){var p=W.plotXY(gx,gy);if(!p)return;fly(p[0],p[1],z)}
function showCard(){
 if(!CARD)return;
 if(!sel){CARD.hidden=true;return}
 var h='';
 if(sel.tree){var x=sel.tree,s=TT.SP[W.spOf(x)];
  h='<b>'+s.emo+' '+tx(s.name)+'</b><span>'+(x.ok?tx('Вырос'):tx('Засох'))+' · '+tx('{0} мин',x.m)+'</span><span>'+plotName(x.gx,x.gy)+' · '+fdate(x.t)+'</span>'}
 else{h='<b>🟫 '+tx('Свободное место')+'</b><span>'+plotName(sel.plot.gx,sel.plot.gy)+'</span><button id="fnext" class="btn sm">'+tx('Посадить здесь следующее')+'</button>'}
 CARD.innerHTML=h+'<button class="fx" id="fclose" aria-label="Close">✕</button>';CARD.hidden=false;
 $$('fclose').onclick=function(){sel=null;showCard()};
 var nb=$$('fnext');if(nb)nb.onclick=function(){store.nextPlot={gx:sel.plot.gx,gy:sel.plot.gy};persist();W.bump();sel=null;showCard()};
 if(sel.tree&&sel.tree.gx!=null)flyPlot(sel.tree.gx,sel.tree.gy,Math.max(cam.z,.7))}
function openSheet(){
 var cnt={},tr=store.trees||[],max=0;tr.forEach(function(x){if(x.gx==null)return;var t=W.tileInfo(x.gx,x.gy),n=W.islandNo(t.ix,t.iy);cnt[n]=(cnt[n]||0)+1;if(n>max)max=n});
 var h='<div class="fsh-h">'+tx('Участки')+'<button class="fx" id="fsx" aria-label="Close">✕</button></div><div class="fsh-l">';
 for(var n=0;n<=max+1;n++){var c0=cnt[n]||0;h+='<button class="chip" data-n="'+n+'"><span>'+tx('Участок {0}',n+1)+' · '+c0+'/'+W.N+' 🌳</span></button>'}
 SHEET.innerHTML=h+'</div>';SHEET.hidden=false;$$('fsx').onclick=function(){SHEET.hidden=true};
 SHEET.querySelectorAll('[data-n]').forEach(function(b){b.onclick=function(){var p=W.islandAt(+b.dataset.n),o=W.ipos(p[0],p[1]);SHEET.hidden=true;fly(o[0]+500,o[1]+300,.55)}})}
function homeTarget(){var tr=store.trees||[],l=null;tr.forEach(function(x){if(x.gx!=null&&(!l||x.t>l.t))l=x});return l}
function init(){
 box=$$('fmap');cv=$$('fcv');if(!box||!cv)return;c=cv.getContext('2d');CARD=$$('fcard');SHEET=$$('fsheet');HINT=$$('fhint');
 try{if(localStorage.getItem('rosto_fh')==='1')HINT.hidden=true}catch(e){}
 initSky();bind();isl();for(var i=0;i<9;i++)TT.img(i);
 $$('fzi').onclick=function(){zoomAt(1.3)};$$('fzo').onclick=function(){zoomAt(1/1.3)};
 $$('fhome').onclick=function(){var l=homeTarget();l?flyPlot(l.gx,l.gy,.7):fly(500,300,.55)};
 $$('fisl').onclick=openSheet;
 if(window.ResizeObserver)new ResizeObserver(function(){resize()}).observe(box);window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)kick()});
 var l=homeTarget(),p=l&&W.plotXY(l.gx,l.gy);cam.x=p?p[0]:500;cam.y=p?p[1]-30:300;cam.z=.62}
window.FOREST={init:init,kick:kick,fly:fly,zoom:function(z){cam.z=z;kick()},
 onPlanted:function(x){fresh={x:x,t0:now+.4,fx:0};W.bump();sel=null;if(CARD)CARD.hidden=true},
 refresh:function(){W.rebuild();bver=-1;if(fresh){var x=fresh.x;fresh.t0=now+.5;fresh.fx=0;flyPlot(x.gx,x.gy,.8)}}};
})();
