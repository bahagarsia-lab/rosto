/* Sprout forest: infinite floating photo-islands, living trees from the user's pictures (pan, zoom, select, plant). */
(function(){
'use strict';
var W=window.WORLD,TT=window.TREES,hash=TT.hash,IW=W.IW,IH=W.IH,PX=W.PX,PY=W.PY,GP=W.GP;
var cv,c,box,DPR=1,VW=0,VH=0,Q=1,KT=.2;
var cam={x:500,y:300,z:.55},tgt=null,vel={x:0,y:0},sel=null,fresh=null,parts=[],clouds=[],stars=[],now=0,last=0,running=false,fpsAcc=0,fpsN=0;
var ISLIMG=null,visTrees=[],byIsl={},bver=-1,leafT=0;
function dark(){return document.documentElement.dataset.theme==='dark'}
function isl(){if(!ISLIMG){ISLIMG=new Image();ISLIMG.src='isb-farm.webp'}return ISLIMG}
function s2w(sx,sy){return[cam.x+(sx-VW/2)/cam.z,cam.y+(sy-VH/2)/cam.z]}
function resize(){if(!box||!cv)return;var r=box.getBoundingClientRect();if(!r.width)return;DPR=Math.min(window.devicePixelRatio||1,Q?2:1.2);VW=r.width;VH=r.height;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);cv.style.width=VW+'px';cv.style.height=VH+'px'}
function initSky(){clouds=[];for(var i=0;i<9;i++)clouds.push({x:Math.random(),y:Math.random(),s:.5+Math.random()*.9,p:.15+Math.random()*.4,v:3+Math.random()*6});stars=[];for(var j=0;j<60;j++)stars.push([Math.random(),Math.random(),Math.random()])}
/* ---------- per-island tree lists ---------- */
function rebuildLists(){bver=W.ver()}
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
/* ---------- the endless field: baked tile sprites ---------- */
var TW=W.TW,TH=W.TH,SPR=null,SPRK='';
function themeKey(){return dark()?'d':(document.documentElement.dataset.theme==='winter'?'w':'s')}
function mk(w,h){var k=document.createElement('canvas');k.width=w*2;k.height=h*2;var x=k.getContext('2d');x.scale(2,2);return[k,x]}
function dia(x,cx,cy,a,b){x.beginPath();x.moveTo(cx,cy-b);x.lineTo(cx+a,cy);x.lineTo(cx,cy+b);x.lineTo(cx-a,cy);x.closePath()}
function bakeTile(gv,sv,th){
 var w=TW+4,h=TH+18,m=mk(w,h),x=m[1],cx=w/2,cy=TH/2+2,win=th==='w';
 var G=win?[['#f4f9ff','#dbe9f7'],['#eef5fd','#d2e2f4'],['#f8fbff','#e0ecf8']][gv]:[['#b4ea46','#86d02e'],['#a8e23c','#7cc628'],['#bdef52','#8fd634']][gv];
 dia(x,cx,cy,TW/2+.6,TH/2+.6);var g=x.createLinearGradient(0,cy-TH/2,0,cy+TH/2);g.addColorStop(0,G[0]);g.addColorStop(1,G[1]);x.fillStyle=g;x.fill();
 x.save();dia(x,cx,cy,TW/2,TH/2);x.clip();
 x.strokeStyle=win?'rgba(150,185,225,.5)':'rgba(40,120,10,.28)';x.lineWidth=1.2;x.stroke();
 if(!win){x.lineCap='round';for(var i=0;i<14;i++){var px=cx+(TT.hash(gv*9+i,sv)-.5)*TW*.9,py=cy+(TT.hash(i,gv*5+sv)-.5)*TH*.9,l=2+TT.hash(i,7)*2.5;x.strokeStyle=TT.hash(i,3)>.5?'rgba(215,255,110,.6)':'rgba(40,130,10,.35)';x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+1,py-l*.6,px+(TT.hash(i,5)-.5)*3,py-l);x.stroke()}}
 x.restore();
 /* raised soil bed */
 var a=TW*.31,b=TH*.31,D=7,sy=cy-2;
 var L=win?['#5e4636','#4a3528']:['#8a4f22','#6a3a18'],R=win?['#74594a','#5b4233']:['#a8662b','#84501f'];
 x.lineJoin='round';
 x.beginPath();x.moveTo(cx-a,sy);x.lineTo(cx,sy+b);x.lineTo(cx,sy+b+D);x.lineTo(cx-a,sy+D);x.closePath();var lg=x.createLinearGradient(0,sy,0,sy+b+D);lg.addColorStop(0,L[0]);lg.addColorStop(1,L[1]);x.fillStyle=lg;x.fill();
 x.beginPath();x.moveTo(cx+a,sy);x.lineTo(cx,sy+b);x.lineTo(cx,sy+b+D);x.lineTo(cx+a,sy+D);x.closePath();var rg=x.createLinearGradient(0,sy,0,sy+b+D);rg.addColorStop(0,R[0]);rg.addColorStop(1,R[1]);x.fillStyle=rg;x.fill();
 dia(x,cx,sy,a,b);var T=win?['#a07a62','#7b5a46']:[['#d79a58','#a8682e'],['#cf9150','#9f6029'],['#dca262','#b07034']][sv];var tg=x.createLinearGradient(cx-a,sy-b,cx+a,sy+b);tg.addColorStop(0,T[0]);tg.addColorStop(1,T[1]);x.fillStyle=tg;x.fill();
 x.save();dia(x,cx,sy,a,b);x.clip();for(var j=0;j<9;j++){var qx=cx+(TT.hash(j,sv+2)-.5)*a*1.5,qy=sy+(TT.hash(sv,j+4)-.5)*b*1.4;x.fillStyle='rgba(70,35,8,.22)';x.beginPath();x.ellipse(qx,qy,2.4,1.2,0,0,6.3);x.fill();x.fillStyle='rgba(255,225,170,.25)';x.beginPath();x.ellipse(qx-1,qy-1,1.6,.8,0,0,6.3);x.fill()}
 var hg=x.createLinearGradient(0,sy-b,0,sy+b);hg.addColorStop(0,'rgba(255,240,200,.35)');hg.addColorStop(.5,'rgba(255,240,200,0)');x.fillStyle=hg;x.fillRect(cx-a,sy-b,a*2,b*2);x.restore();
 dia(x,cx,sy,a,b);x.lineWidth=1.3;x.strokeStyle=win?'rgba(40,25,20,.6)':'rgba(70,35,8,.65)';x.stroke();
 if(win){x.strokeStyle='#fff';x.lineWidth=2.6;x.lineCap='round';x.beginPath();x.moveTo(cx-a+2,sy);x.lineTo(cx,sy-b+1.5);x.lineTo(cx+a-2,sy);x.stroke()}
 return m[0]}
function bakeDeco(kind,th){
 var m=mk(40,36),x=m[1],win=th==='w',cx=20,by=32;
 function puff(px,py,r,c1,c2,c3){var g=x.createRadialGradient(px-r*.35,py-r*.4,r*.1,px,py,r*1.1);g.addColorStop(0,c1);g.addColorStop(.55,c2);g.addColorStop(1,c3);x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,6.3);x.fill();x.strokeStyle='rgba(20,80,5,.45)';x.lineWidth=1;x.stroke();x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(px-r*.35,py-r*.45,r*.28,r*.16,-.5,0,6.3);x.fill()}
 x.fillStyle='rgba(20,50,5,.25)';x.beginPath();x.ellipse(cx,by,15,4.5,0,0,6.3);x.fill();
 if(kind===0){var c=win?['#ffffff','#d6f0e0','#7fb59a']:['#d8ff6a','#6fd024','#1f7a0c'];puff(cx-7,by-7,8,c[0],c[1],c[2]);puff(cx+7,by-8,9,c[0],c[1],c[2]);puff(cx,by-14,9,c[0],c[1],c[2])}
 else if(kind===1){x.strokeStyle='#3a9a14';x.lineWidth=1.4;[[-6,0],[0,-2],[6,1]].forEach(function(p){x.beginPath();x.moveTo(cx+p[0],by);x.lineTo(cx+p[0],by-10)+0;x.stroke();var fc=win?'#ffffff':['#fff','#ffd84a','#ff7ab8'][Math.abs(p[0])%3];x.fillStyle=fc;for(var q=0;q<5;q++){var an=q/5*6.28;x.beginPath();x.ellipse(cx+p[0]+Math.cos(an)*3,by-11+p[1]+Math.sin(an)*3,2.2,2.2,0,0,6.3);x.fill()}x.fillStyle='#ffb800';x.beginPath();x.arc(cx+p[0],by-11+p[1],1.7,0,6.3);x.fill()})}
 else if(kind===2){var p=function(c){c.beginPath();c.moveTo(cx-13,by-1);c.quadraticCurveTo(cx-14,by-14,cx-3,by-16);c.quadraticCurveTo(cx+11,by-17,cx+13,by-5);c.quadraticCurveTo(cx+10,by+1,cx,by);c.quadraticCurveTo(cx-10,by+1,cx-13,by-1);c.closePath()};p(x);var g=x.createLinearGradient(cx-13,by-16,cx+13,by);g.addColorStop(0,'#eef0f4');g.addColorStop(.5,'#b4bac6');g.addColorStop(1,'#757d8c');x.fillStyle=g;x.fill();x.strokeStyle='rgba(50,55,70,.6)';x.lineWidth=1;x.stroke();if(win){x.fillStyle='#fff';x.beginPath();x.ellipse(cx-1,by-14,10,4,-.1,0,6.3);x.fill()}x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.ellipse(cx-5,by-11,4,2,-.5,0,6.3);x.fill()}
 else{x.lineCap='round';for(var i=0;i<7;i++){var px=cx-9+i*3,l=8+TT.hash(i,2)*7;x.strokeStyle=win?'#cfe6dd':(i%2?'#4cb81c':'#7ad92c');x.lineWidth=2.2;x.beginPath();x.moveTo(px,by);x.quadraticCurveTo(px+(i-3)*1.6,by-l*.6,px+(i-3)*2.4,by-l);x.stroke()}}
 return m[0]}
function sprites(){var k=themeKey();if(SPR&&SPRK===k)return SPR;var th=k==='w'?'w':'s';SPR={g:[],d:[]};for(var gv=0;gv<3;gv++){SPR.g[gv]=[];for(var sv=0;sv<3;sv++)SPR.g[gv][sv]=bakeTile(gv,sv,th)}for(var d=0;d<4;d++)SPR.d[d]=bakeDeco(d,th);SPRK=k;return SPR}
function drawSky(){c.fillStyle=themeKey()==='w'?'#e8f1fb':'#7ccc2a';c.fillRect(0,0,VW,VH)}
/* ---------- the field itself ---------- */
function drawField(){
 var S=sprites(),z=cam.z,x0=cam.x-VW/2/z-TW,x1=cam.x+VW/2/z+TW,y0=cam.y-VH/2/z-TH,y1=cam.y+VH/2/z+TH+30;
 var s0=Math.floor(2*y0/TH)-1,s1=Math.ceil(2*y1/TH)+1,d0=Math.floor(2*x0/TW)-1,d1=Math.ceil(2*x1/TW)+1,hw=TW/2+2,hh=TH/2+2;
 for(var s=s0;s<=s1;s++){for(var d=d0;d<=d1;d++){if(((s+d)&1))continue;var gx=(s+d)/2,gy=(s-d)/2,X=d*TW/2,Y=s*TH/2;
  c.drawImage(S.g[(hash(gx,gy)*3)|0][(hash(gx+9,gy+4)*3)|0],X-hw,Y-hh,TW+4,TH+18)}}
 if(z>.34)for(var s2=s0;s2<=s1;s2++){for(var d2=d0;d2<=d1;d2++){if(((s2+d2)&1))continue;var gx2=(s2+d2)/2,gy2=(s2-d2)/2,r=hash(gx2*3+1,gy2*7+2);
  if(r<.2){var k=(r*20)|0;c.drawImage(S.d[k%4],d2*TW/2-20+(hash(gx2,gy2+5)-.5)*8,s2*TH/2+TH/2-30,40,36)}}}}
function marks(){
 var np=store.nextPlot;
 if(np){var p=W.tpos(np.gx,np.gy),jb=Math.sin(now*3)*4;c.save();c.fillStyle='#43e060';c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(p[0],p[1]-6+jb);c.lineTo(p[0]-9,p[1]-22+jb);c.lineTo(p[0]+9,p[1]-22+jb);c.closePath();c.fill();c.stroke();c.restore()}
 if(sel&&sel.plot){var q=W.tpos(sel.plot.gx,sel.plot.gy);ellipseRing(q[0],q[1]-2,TW*.4,TH*.4,'rgba(255,255,255,'+(.6+.35*Math.sin(now*5))+')',3)}}
function ellipseRing(x,y,rx,ry,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.3);c.stroke()}
var HOUSE=null,CHIM=[[.338,.083],[.43,.195],[.66,.15],[.568,.038]];function houseImg(){if(!HOUSE){HOUSE=[];for(var i=0;i<4;i++){var m=new Image();m.src='tree-house'+i+'.webp';HOUSE.push(m)}}return HOUSE}
function eachHouse(fn){var z=cam.z,a=W.tinv(cam.x-VW/2/z,cam.y-VH/2/z),b=W.tinv(cam.x+VW/2/z,cam.y-VH/2/z),cc=W.tinv(cam.x-VW/2/z,cam.y+VH/2/z),d=W.tinv(cam.x+VW/2/z,cam.y+VH/2/z);
 var gxs=[a[0],b[0],cc[0],d[0]],gys=[a[1],b[1],cc[1],d[1]],i0=Math.floor(Math.min.apply(0,gxs)/16)-1,i1=Math.floor(Math.max.apply(0,gxs)/16)+1,j0=Math.floor(Math.min.apply(0,gys)/16)-1,j1=Math.floor(Math.max.apply(0,gys)/16)+1;
 for(var ix=i0;ix<=i1;ix++)for(var iy=j0;iy<=j1;iy++){var p=W.tpos(ix*16+2.5,iy*16+2.5);fn(p[0],p[1],ix,iy)}}
function post(x,y,h){c.fillStyle='#c98a4a';c.fillRect(x-1.6,y-h,3.2,h);c.fillStyle='#e8b070';c.fillRect(x-1.6,y-h,1.4,h)}
function fence(x0,y0,x1,y1,h){h=h||13;var len=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(len/11)),i;c.strokeStyle='#b8793a';c.lineWidth=2;for(var r=0;r<2;r++){c.beginPath();c.moveTo(x0,y0-4-r*5);c.lineTo(x1,y1-4-r*5);c.stroke()}
 for(i=0;i<=n;i++){var t=i/n;post(x0+(x1-x0)*t,y0+(y1-y0)*t,h)}}
function gatePost(x,y){c.fillStyle='#a8661f';c.fillRect(x-2.6,y-24,5.2,24);c.fillStyle='#d99a50';c.fillRect(x-2.6,y-24,2.2,24);c.fillStyle='#c9c4ba';c.fillRect(x-4,y-28,8,5);c.fillStyle='#e6e2d8';c.fillRect(x-4,y-28,8,2)}
function frontFence(cx,cy,hx,hy){var L=[cx-hx+2,cy],B=[cx,cy+hy-1],R=[cx+hx-2,cy],g=.17;
 /* left-front edge with a gate in the middle */
 var m0=[L[0]+(B[0]-L[0])*(.5-g),L[1]+(B[1]-L[1])*(.5-g)],m1=[L[0]+(B[0]-L[0])*(.5+g),L[1]+(B[1]-L[1])*(.5+g)];
 fence(L[0],L[1],m0[0],m0[1]);fence(m1[0],m1[1],B[0],B[1]);fence(B[0],B[1],R[0],R[1]);
 /* gate leaf: two rails + slats, then posts */
 c.strokeStyle='#8a4f18';c.lineWidth=2.4;for(var r=0;r<2;r++){c.beginPath();c.moveTo(m0[0],m0[1]-6-r*8);c.lineTo(m1[0],m1[1]-6-r*8);c.stroke()}
 c.strokeStyle='#e0a860';c.lineWidth=2.2;for(var i=1;i<6;i++){var t=i/6,gx=m0[0]+(m1[0]-m0[0])*t,gy=m0[1]+(m1[1]-m0[1])*t;c.beginPath();c.moveTo(gx,gy-1);c.lineTo(gx,gy-17);c.stroke()}
 gatePost(m0[0],m0[1]);gatePost(m1[0],m1[1])}
function gardens(){var hx=TW*1.08,hy=TH*1.08;eachHouse(function(cx,cy,ix,iy){
 c.save();c.lineJoin='round';
 c.beginPath();c.moveTo(cx,cy-hy-3);c.lineTo(cx+hx+4,cy);c.lineTo(cx,cy+hy+4);c.lineTo(cx-hx-4,cy);c.closePath();c.fillStyle='#3f8f1c';c.fill();
 var g=c.createLinearGradient(0,cy-hy,0,cy+hy);g.addColorStop(0,'#86d63c');g.addColorStop(1,'#5cb62a');
 c.beginPath();c.moveTo(cx,cy-hy);c.lineTo(cx+hx,cy);c.lineTo(cx,cy+hy);c.lineTo(cx-hx,cy);c.closePath();c.fillStyle=g;c.fill();
 if(themeKey()==='w'){c.fillStyle='rgba(255,255,255,.7)';c.fill()}
 /* yellow sand yard */
 var sk=.84,sg=c.createLinearGradient(0,cy-hy*sk,0,cy+hy*sk);sg.addColorStop(0,'#f4dc92');sg.addColorStop(1,'#e2c374');
 c.beginPath();c.moveTo(cx,cy-hy*sk-2);c.lineTo(cx+hx*sk+3,cy);c.lineTo(cx,cy+hy*sk+3);c.lineTo(cx-hx*sk-3,cy);c.closePath();c.fillStyle='#caa95c';c.fill();
 c.beginPath();c.moveTo(cx,cy-hy*sk);c.lineTo(cx+hx*sk,cy);c.lineTo(cx,cy+hy*sk);c.lineTo(cx-hx*sk,cy);c.closePath();c.fillStyle=sg;c.fill();
 for(var i=0;i<46;i++){var su=hash(ix*3+i,iy*5+i*3),sv=hash(ix+i*7,iy*2+i),sx2=cx+(su-.5)*hx*1.7*sk,sy2=cy+(sv-.5)*hy*1.7*sk;if(Math.abs(sx2-cx)/(hx*sk)+Math.abs(sy2-cy)/(hy*sk)>.95)continue;c.fillStyle=i%3?'rgba(190,150,70,.45)':'rgba(255,245,200,.7)';c.beginPath();c.ellipse(sx2,sy2,1.6,.8,0,0,6.3);c.fill()}
 /* flowers */
 var cols=['#ff7aa8','#ffffff','#ffd23f','#c77dff','#ff9f4a'];for(i=0;i<60;i++){var u=hash(ix*7+i,iy*3+i*2),v=hash(ix+i*5,iy*11+i),fx=cx+(u-.5)*hx*1.6,fy=cy+(v-.5)*hy*1.6;var dd=Math.abs(fx-cx)/hx+Math.abs(fy-cy)/hy;if(dd>.97||dd<.88)continue;
  c.fillStyle='#2f7a14';c.fillRect(fx-.6,fy-1,1.2,3);c.fillStyle=cols[i%5];c.beginPath();c.arc(fx,fy-2,2.2,0,6.3);c.fill()}
 /* back fences */
 fence(cx-hx+2,cy,cx,cy-hy+1);fence(cx,cy-hy+1,cx+hx-2,cy);
 c.restore()})}
function houses(list){var h=houseImg();for(var i=0;i<4;i++)if(!h[i].complete||!h[i].naturalWidth)return;eachHouse(function(cx,cy,ix,iy){list.push({house:1,cx:cx,cy:cy,px:cx,py:cy+TH*.75,v:(hash(ix*5+1,iy*3+2)*4)|0})})}
function bushes(x,y,s){c.fillStyle='#3f9a1c';c.beginPath();c.arc(x,y,9*s,0,6.3);c.arc(x+9*s,y+2*s,7*s,0,6.3);c.arc(x-8*s,y+3*s,7*s,0,6.3);c.fill();c.fillStyle='#6fd02f';c.beginPath();c.arc(x-2*s,y-3*s,6*s,0,6.3);c.arc(x+7*s,y,4*s,0,6.3);c.fill()}
function pot(x,y,s,col){c.fillStyle='#b8602a';c.beginPath();c.moveTo(x-5*s,y-7*s);c.lineTo(x+5*s,y-7*s);c.lineTo(x+3.5*s,y);c.lineTo(x-3.5*s,y);c.closePath();c.fill();c.fillStyle='#d9803c';c.fillRect(x-5.5*s,y-9*s,11*s,3*s);
 c.fillStyle='#2f8a1e';c.beginPath();c.ellipse(x,y-11*s,6*s,3.5*s,0,0,6.3);c.fill();for(var i=0;i<5;i++){c.fillStyle=col[i%col.length];c.beginPath();c.arc(x+(i-2)*2.6*s,y-12.5*s-(i%2)*2*s,2.1*s,0,6.3);c.fill();c.fillStyle='#ffe9a0';c.beginPath();c.arc(x+(i-2)*2.6*s,y-12.5*s-(i%2)*2*s,.7*s,0,6.3);c.fill()}}
function barrel(x,y){c.fillStyle='#8a5522';c.beginPath();c.ellipse(x,y,9,3.6,0,0,6.3);c.fill();c.fillStyle='#a8692e';c.fillRect(x-9,y-13,18,13);c.beginPath();c.ellipse(x,y-13,9,3.6,0,0,6.3);c.fill();c.fillStyle='#6b4a22';c.beginPath();c.ellipse(x,y-13,6.6,2.5,0,0,6.3);c.fill();c.strokeStyle='#4a3a2a';c.lineWidth=1.4;c.beginPath();c.moveTo(x-9,y-9);c.lineTo(x+9,y-9);c.moveTo(x-9,y-4);c.lineTo(x+9,y-4);c.stroke();c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x-7,y-12,2.5,11)}
function pumpkin(x,y,s){c.fillStyle='#e8751a';c.beginPath();c.ellipse(x,y-4*s,6*s,4.6*s,0,0,6.3);c.fill();c.fillStyle='#f59a3a';c.beginPath();c.ellipse(x-1.5*s,y-4.6*s,3*s,3.6*s,0,0,6.3);c.fill();c.strokeStyle='#b8560e';c.lineWidth=.8;c.beginPath();c.moveTo(x,y-8.5*s);c.lineTo(x,y+.4*s);c.stroke();c.fillStyle='#4a7a1e';c.fillRect(x-.8*s,y-10*s,1.8*s,2.5*s)}
function mailbox(x,y){c.fillStyle='#7a4a22';c.fillRect(x-1.3,y-15,2.6,15);c.fillStyle='#d8342a';c.beginPath();c.moveTo(x-6,y-15);c.lineTo(x-6,y-21);c.quadraticCurveTo(x,y-25,x+6,y-21);c.lineTo(x+6,y-15);c.closePath();c.fill();c.fillStyle='#ff6a5a';c.fillRect(x-4,y-21,2,5);c.fillStyle='#fff';c.fillRect(x+4,y-24,1.6,5)}
function lantern(x,y){c.fillStyle='#3a2f2a';c.fillRect(x-1.2,y-32,2.4,32);c.fillStyle='#3a2f2a';c.fillRect(x-5,y-42,10,3);var d=themeKey()==='d',g=c.createRadialGradient(x,y-37,0,x,y-37,d?34:16);g.addColorStop(0,'rgba(255,225,120,'+(d?.85:.45)+')');g.addColorStop(1,'rgba(255,225,120,0)');c.fillStyle=g;c.beginPath();c.arc(x,y-37,d?34:16,0,6.3);c.fill();c.fillStyle='#ffe58a';c.fillRect(x-3.6,y-39,7.2,8);c.strokeStyle='#3a2f2a';c.lineWidth=1.2;c.strokeRect(x-3.6,y-39,7.2,8);c.fillStyle='#3a2f2a';c.beginPath();c.moveTo(x-5,y-39);c.lineTo(x,y-44);c.lineTo(x+5,y-39);c.closePath();c.fill()}
function decor(cx,cy,hx,hy,ix,iy){var pc=[['#ff6aa0','#ffd23f','#ff9f4a'],['#c77dff','#ffffff','#ff6aa0']];
 barrel(cx-hx*.6,cy+hy*.04);pumpkin(cx-hx*.46,cy+hy*.14,1);pumpkin(cx-hx*.52,cy+hy*.2,.7);
 lantern(cx+hx*.62,cy+hy*.06);
 pot(cx+hx*.34,cy+hy*.5,1.15,pc[0]);pot(cx+hx*.46,cy+hy*.42,1,pc[1]);pot(cx+hx*.2,cy+hy*.6,.9,pc[1])}
var SHAD=[];function shadow(i){if(SHAD[i])return SHAD[i];var im=HOUSE[i],w=220,h=Math.round(w*im.naturalHeight/im.naturalWidth),cv=document.createElement('canvas');cv.width=w+16;cv.height=h+16;var x=cv.getContext('2d');try{x.filter='blur(3px)'}catch(e){}x.drawImage(im,8,8,w,h);x.filter='none';x.globalCompositeOperation='source-in';x.fillStyle='#14340a';x.fillRect(0,0,cv.width,cv.height);SHAD[i]=cv;return cv}
function drawHouse(e){var im=HOUSE[e.v],hw2=150,hh2=hw2*im.naturalHeight/im.naturalWidth,x0=e.px-hw2/2,y0=e.py-hh2,hx=TW*1.08,hy=TH*1.08;
 bushes(e.px-hw2*.5,e.py-8,1.15);
 var sh=shadow(e.v),k2=hw2/220;c.save();c.translate(e.px,e.py-10);c.globalAlpha=.3;c.transform(1,0,-.45,-.22,0,0);c.drawImage(sh,-(110+8)*k2,-(sh.height-8)*k2,sh.width*k2,sh.height*k2);c.restore();
 c.fillStyle='rgba(60,40,10,.3)';c.beginPath();c.ellipse(e.px,e.py-10,hw2*.36,13,0,0,6.3);c.fill();
 c.imageSmoothingQuality='high';c.drawImage(im,x0,y0,hw2,hh2);decor(e.cx,e.cy,hx,hy);frontFence(e.cx,e.cy,hx,hy);bushes(e.px+hw2*.47,e.py-4,1.05);mailbox(e.cx-hx*.7,e.cy+hy*.78);
 var ex=x0+hw2*CHIM[e.v][0],ey=y0+hh2*CHIM[e.v][1]-2;for(var k=0;k<4;k++){var ph=(now*.22+k/4)%1,sx=ex+ph*16+Math.sin(now*1.3+k)*3,sy=ey-ph*44,r=3+ph*7;c.fillStyle='rgba(255,255,255,'+(.85*(1-ph))+')';c.beginPath();c.arc(sx,sy,r,0,6.3);c.fill()}}
function wseed(px,py){return(((px*.0014+py*.001)%1)+1)%1}
function drawTrees(){
 var fr=fresh,z=cam.z,list=[];
 houses(list);
 (store.trees||[]).forEach(function(x){if(x.gx==null)return;var p=W.tpos(x.gx,x.gy),sx=(p[0]-cam.x)*z+VW/2,sy=(p[1]-cam.y)*z+VH/2;if(sx<-140||sx>VW+140||sy<-120||sy>VH+260)return;list.push({x:x,px:p[0],py:p[1]+2})});
 list.sort(function(a,b){return a.py-b.py});
 for(var i=0;i<list.length;i++){var e=list[i];if(e.house){drawHouse(e);continue}var x=e.x,px=e.px,py=e.py,sz=x.ok?(.86+.24*Math.min(1,(+x.m||0)/90)):.76,k=KT*sz,sp=W.spOf(x);
  c.fillStyle='rgba(30,70,10,.3)';c.beginPath();c.ellipse(px,py+1,20*sz,7*sz,0,0,6.3);c.fill();
  var isF=fr&&fr.x===x;
  if(isF){var g=(now-fr.t0)/1.2;if(g<0)continue;if(g>=1&&!fr.done)fr.done=1;
   if(g<1)TT.growL(c,sp,px,py,k,now,g,{});else TT.draw(c,sp,px,py,k,now,{seed:wseed(px,py),amp:1.7,strips:0});
   if(!fr.fx&&g>.05){fr.fx=1;burst(px,py-30,'spark',22,70)}}
  else TT.draw(c,sp,px,py,k,now,{seed:wseed(px,py),amp:1.7,strips:0,dead:!x.ok});
  if(sel&&sel.tree===x)ellipseRing(px,py,26,10,'rgba(255,255,255,'+(.7+.3*Math.sin(now*5))+')',3);
  visTrees.push({x:x,px:px,py:py,k:k})}}
/* ---------- frame ---------- */
function draw(dt){
 if(bver!==W.ver())rebuildLists();
 c.setTransform(DPR,0,0,DPR,0,0);drawSky();visTrees=[];
 c.save();c.translate(VW/2,VH/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
 drawField();gardens();marks();drawTrees();
 drawParts(dt);c.restore();if(themeKey()==='d'){c.fillStyle='rgba(8,18,60,.42)';c.fillRect(0,0,VW,VH)}ambient(dt)}
var amb=[];
function ambient(dt){var k=themeKey(),i,a;if(!amb.length)for(i=0;i<20;i++)amb.push({x:Math.random()*VW,y:Math.random()*VH,ph:Math.random()*6.3,s:.6+Math.random()*.8,r:Math.random()*6.3});
 for(i=0;i<amb.length;i++){a=amb[i];
  if(k==='d'){a.x+=Math.sin(now*.6+a.ph)*9*dt;a.y+=Math.cos(now*.5+a.ph)*7*dt;var al=.5+.5*Math.sin(now*2+a.ph*3),g=c.createRadialGradient(a.x,a.y,0,a.x,a.y,9);g.addColorStop(0,'rgba(255,240,140,'+al+')');g.addColorStop(1,'rgba(255,240,140,0)');c.fillStyle=g;c.beginPath();c.arc(a.x,a.y,9,0,6.3);c.fill()}
  else if(k==='w'){a.y+=(18+12*a.s)*dt;a.x+=Math.sin(now*.8+a.ph)*10*dt;c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(a.x,a.y,1.4+1.6*a.s,0,6.3);c.fill()}
  else{a.y+=(15+10*a.s)*dt;a.x+=(10+Math.sin(now*1.3+a.ph)*14)*dt;a.r+=dt*1.6;c.save();c.translate(a.x,a.y);c.rotate(a.r);c.fillStyle=i%3?'#5fc22a':'#f2c230';c.beginPath();c.ellipse(0,0,5.5*a.s,2.6*a.s,0,0,6.3);c.fill();c.restore()}
  if(a.y>VH+12){a.y=-12;a.x=Math.random()*VW}if(a.x>VW+12){a.x=-12;a.y=Math.random()*VH}if(a.x<-14)a.x=VW+10}}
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
function zoomAt(f,sx,sy){var z0=cam.z,z1=Math.max(.3,Math.min(1.8,z0*f));if(sx==null){sx=VW/2;sy=VH/2}var w=s2w(sx,sy);cam.z=z1;cam.x=w[0]-(sx-VW/2)/z1;cam.y=w[1]-(sy-VH/2)/z1;if(tgt&&tgt.z)tgt.z=Math.max(.28,Math.min(1.8,tgt.z))}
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
 /* nearest tile */
 var ti=W.tinv(w[0],w[1]),best={gx:Math.round(ti[0]),gy:Math.round(ti[1])};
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
  h='<b>'+s.emo+' '+tx(s.name)+'</b><span>'+(x.ok?tx('Вырос'):tx('Засох'))+' · '+tx('{0} мин',x.m)+((x.c===1||x.c===3)&&window.CATS?' · '+CI[x.c]+' '+tx(CATS[x.c]):'')+'</span><span>'+plotName(x.gx,x.gy)+' · '+fdate(x.t)+'</span>'}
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
 SHEET.querySelectorAll('[data-n]').forEach(function(b){b.onclick=function(){var p=W.islandAt(+b.dataset.n),o=W.ipos(p[0],p[1]);SHEET.hidden=true;fly(o[0],o[1],.55)}})}
function homeTarget(){var tr=store.trees||[],l=null;tr.forEach(function(x){if(x.gx!=null&&(!l||x.t>l.t))l=x});return l}
function init(){
 box=$$('fmap');cv=$$('fcv');if(!box||!cv)return;c=cv.getContext('2d');CARD=$$('fcard');SHEET=$$('fsheet');HINT=$$('fhint');
 try{if(localStorage.getItem('rosto_fh')==='1')HINT.hidden=true}catch(e){}
 initSky();bind();for(var i=0;i<9;i++)TT.img(i);
 $$('fzi').onclick=function(){zoomAt(1.3)};$$('fzo').onclick=function(){zoomAt(1/1.3)};
 $$('fhome').onclick=function(){var l=homeTarget();l?flyPlot(l.gx,l.gy,.7):fly(W.tpos(7,7)[0],W.tpos(7,7)[1],.55)};
 $$('fisl').onclick=openSheet;
 if(window.ResizeObserver)new ResizeObserver(function(){resize()}).observe(box);window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)kick()});
 var l=homeTarget(),p=l&&W.plotXY(l.gx,l.gy);var h0=W.tpos(7,7);cam.x=p?p[0]:h0[0];cam.y=p?p[1]-30:h0[1];cam.z=.62}
window.FOREST={init:init,kick:kick,fly:fly,zoom:function(z){cam.z=z;kick()},
 onPlanted:function(x){fresh={x:x,t0:now+.4,fx:0};W.bump();sel=null;if(CARD)CARD.hidden=true},
 refresh:function(){W.rebuild();bver=-1;if(fresh){var x=fresh.x;fresh.t0=now+.5;fresh.fx=0;flyPlot(x.gx,x.gy,.8)}}};
})();
