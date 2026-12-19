/* Sprout forest view: canvas renderer for the infinite floating-island world (pan, zoom, select, plant). */
(function(){
'use strict';
var W=window.WORLD,TT=window.TREES,TW=W.TW,TH=W.TH,CLH=W.CLH,S=W.S,PT=W.PT,hash=TT.hash;
var cv,c,box,DPR=1,VW=0,VH=0,Q=1;                                   /* Q = quality 1 (full) .. 0 (lite) */
var cam={x:0,y:-60,z:1},tgt=null,vel={x:0,y:0},sel=null,fresh=null,parts=[],clouds=[],stars=[],now=0,last=0,running=false,dirty=true,fpsAcc=0,fpsN=0;
var ISL={},visTrees=[];
function wx(gx,gy){return(gx-gy)*TW/2}
function wy(gx,gy){return(gx+gy)*TH/2}
function dark(){return document.documentElement.dataset.theme==='dark'}
function winter(){return window.trS&&trS()==='w'}
function pal(){
 if(dark())return{sky:['#0a1236','#1c2f78','#3a56a8'],g:['#2f7d4a','#256a3e','#1c5532'],ring:'#3a8a52',soil:['#6a4a30','#5a3d27','#74512f'],hi:'rgba(255,255,255,.18)',cl:['#8a6a4a','#6a4c34','#4a3322'],cloud:'rgba(150,170,230,.28)',water:['#5aa6ff','#2a6fd6'],night:1};
 if(winter())return{sky:['#7fb6ee','#b9dcf8','#eaf6ff'],g:['#f4faff','#dcecf8','#bcd6ea'],ring:'#eef7ff',soil:['#8a6a52','#775842','#977254'],hi:'rgba(255,255,255,.55)',cl:['#b79a82','#957a64','#6f5848'],cloud:'rgba(255,255,255,.9)',water:['#bfe8ff','#6cb6ff'],snow:1};
 return{sky:['#3aa0ff','#7cc8ff','#d8f1ff'],g:['#8fe33c','#6cc62e','#4fa622'],ring:'#7bd335',soil:['#9a6a3a','#86582c','#a97741'],hi:'rgba(255,255,230,.5)',cl:['#d79a62','#b87c48','#8a5a32'],cloud:'rgba(255,255,255,.95)',water:['#7fe0ff','#2a8cf0']}}
var PAL=pal();
function poly(pts,fill){c.beginPath();c.moveTo(pts[0],pts[1]);for(var i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}}
function diamond(cx,cy,hw,hh){return[cx,cy-hh,cx+hw,cy,cx,cy+hh,cx-hw,cy]}
/* ---------- decor lists (static per island) ---------- */
function build(ix,iy){
 var k=ix+','+iy,I=ISL[k];if(I&&I.ver===W.ver())return I;
 var ox=ix*PT,oy=iy*PT,no=W.islandNo(ix,iy),th=[],occ=W.occ(),i,j;
 if(!I||!I.st){I=ISL[k]={ix:ix,iy:iy,ox:ox,oy:oy,no:no,st:[],tufts:[]};
  for(i=0;i<S;i++)for(j=0;j<S;j++){
   if(i>=1&&i<=S-2&&j>=1&&j<=S-2)continue;
   var gx=ox+i,gy=oy+j,h=hash(gx,gy*7+3),mid=(i===3||i===4||j===3||j===4);
   if(no===0&&i<=2&&j===0)continue;
   if(h<.1&&!mid)I.st.push({t:'rock',gx:gx+.5,gy:gy+.5,d:gx+gy+1,s:.7+hash(gx,gy)*.7});
   else if(h<.22&&!mid)I.st.push({t:'bush',gx:gx+.5,gy:gy+.5,d:gx+gy+1,s:.8+hash(gy,gx)*.5});
   else if(h<.5)I.st.push({t:'fl',gx:gx+.5,gy:gy+.5,d:gx+gy+1,s:hash(gx+5,gy),n:3+((h*40)|0)%4})}
  /* fence posts: 4 edges, gap in the middle for bridges */
  for(i=0;i<=S;i++){if(i===4)continue;
   I.st.push({t:'post',gx:ox+i,gy:oy,d:ox+i+oy,e:0,k:i});I.st.push({t:'post',gx:ox,gy:oy+i,d:ox+oy+i,e:1,k:i});
   I.st.push({t:'post',gx:ox+i,gy:oy+S,d:ox+i+oy+S,e:2,k:i});I.st.push({t:'post',gx:ox+S,gy:oy+i,d:ox+S+oy+i,e:3,k:i})}
  I.st.push({t:'bridge',gx:ox+S,gy:oy+4,d:ox+S+G()+oy+4,dir:0});I.st.push({t:'bridge',gx:ox+4,gy:oy+S,d:ox+4+oy+S+G(),dir:1});
  I.fa={c:hash(ix,iy+11)<.55,d:hash(ix+9,iy)<.55,pc:2+hash(ix,iy)*3,pd:2+hash(iy,ix)*3};
  if(no===0)I.st.push({t:'house',gx:ox+1.2,gy:oy+.7,d:ox+oy+2});
  for(i=0;i<26;i++)I.tufts.push([hash(ix*99+i,iy)*S,hash(iy*77+i,ix)*S,hash(i,ix+iy)])}
 I.ver=W.ver();I.th=[];
 for(i=0;i<S;i++)for(j=0;j<S;j++){var t=occ[(ox+i)+','+(oy+j)];if(t)I.th.push({t:'tree',gx:ox+i+.5,gy:oy+j+.5,d:ox+i+oy+j+1,x:t})}
 I.all=I.st.concat(I.th).sort(function(a,b){return a.d-b.d});
 return I}
function G(){return W.G}
/* ---------- drawing primitives ---------- */
function drawRock(px,py,s){
 var r=11*s;c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(px+2,py+1,r*1.1,r*.45,0,0,6.283);c.fill();
 c.fillStyle='#b4bdc9';
 c.beginPath();c.moveTo(px-r,py);c.lineTo(px-r*.8,py-r*.9);c.lineTo(px-r*.2,py-r*1.35);c.lineTo(px+r*.6,py-r*1.05);c.lineTo(px+r,py-r*.2);c.lineTo(px+r*.8,py);c.closePath();c.fill();
 c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.moveTo(px-r*.75,py-r*.85);c.lineTo(px-r*.2,py-r*1.3);c.lineTo(px+r*.1,py-r*.9);c.lineTo(px-r*.4,py-r*.6);c.fill()}
function drawBush(px,py,s,t,i){
 var r=9*s,sw=Math.sin(t*1.6+i)*.5;
 c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(px+2,py,r*1.2,r*.4,0,0,6.283);c.fill();
 var a=PAL.snow?['#f4faff','#b9d6cc','#6f9a8e']:PAL.night?['#4aa56a','#2f7d4a','#1d5231']:['#9bec5a','#4cb83c','#2a7d2e'];
 var o=[[-.7,-.3,.7],[.7,-.3,.7],[0,-.7,.8]];if(cam.z<.8){c.fillStyle=a[1];for(var q=0;q<3;q++){c.beginPath();c.arc(px+o[q][0]*r,py+o[q][1]*r,r*o[q][2],0,6.283);c.fill()}return}for(var k=0;k<3;k++){var g=c.createRadialGradient(px+o[k][0]*r-2,py+o[k][1]*r-3,1,px+o[k][0]*r,py+o[k][1]*r,r*o[k][2]);g.addColorStop(0,a[0]);g.addColorStop(.55,a[1]);g.addColorStop(1,a[2]);c.fillStyle=g;c.beginPath();c.arc(px+o[k][0]*r+sw,py+o[k][1]*r,r*o[k][2],0,6.283);c.fill()}}
function drawFlowers(px,py,s,n){
 var cols=['#ffffff','#ffe14d','#ff8fb8','#ffb347'];
 for(var i=0;i<n;i++){var fx=px+(hash(i,n)-.5)*20,fy=py+(hash(n,i)-.5)*8,col=cols[(i+((s*9)|0))%4];
  c.strokeStyle='#3f9a2e';c.lineWidth=1.2;c.beginPath();c.moveTo(fx,fy);c.lineTo(fx,fy-4);c.stroke();
  c.fillStyle=col;for(var p=0;p<5;p++){c.beginPath();c.arc(fx+Math.cos(p*1.256)*2.2,fy-5+Math.sin(p*1.256)*2.2,1.7,0,6.283);c.fill()}
  c.fillStyle='#ffb300';c.beginPath();c.arc(fx,fy-5,1.2,0,6.283);c.fill()}}
function drawPost(o,I){
 var px=wx(o.gx,o.gy),py=wy(o.gx,o.gy),h=15;
 c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(px+2,py,4,1.6,0,0,6.283);c.fill();
 c.fillStyle='#ac6e38';c.fillRect(px-2.6,py-h,5.2,h);
 c.fillStyle='#e8b070';c.fillRect(px-2.6,py-h,5.2,2);
 var nx=o.e===0||o.e===2?[1,0]:[0,1];if(o.k>=S||o.k===3&&false)return;
 var k2=o.k+1;if(k2===4)return;
 var qx=wx(o.gx+nx[0],o.gy+nx[1]),qy=wy(o.gx+nx[0],o.gy+nx[1]);
 c.strokeStyle='#b57a40';c.lineWidth=2.4;c.lineCap='round';
 c.beginPath();c.moveTo(px,py-h*.82);c.lineTo(qx,qy-h*.82);c.stroke();c.beginPath();c.moveTo(px,py-h*.42);c.lineTo(qx,qy-h*.42);c.stroke();
 c.strokeStyle='rgba(255,220,160,.55)';c.lineWidth=.9;c.beginPath();c.moveTo(px,py-h*.86);c.lineTo(qx,qy-h*.86);c.stroke()}
function drawBridge(o){
 var dir=o.dir,gx0=o.gx,gy0=o.gy,n=G()*4,i,a,b;
 /* deck from island edge across the gap; width = 2 tiles (4-1 .. 4+1) */
 function P(u,v){return dir===0?[wx(gx0+u,gy0+v),wy(gx0+u,gy0+v)]:[wx(gx0+v,gy0+u),wy(gx0+v,gy0+u)]}
 var A=P(0,-1),B=P(G(),-1),C=P(G(),1),D=P(0,1);
 c.fillStyle='rgba(0,0,0,.18)';poly([A[0],A[1]+7,B[0],B[1]+7,C[0],C[1]+7,D[0],D[1]+7]);c.fill();
 poly([A[0],A[1]+3,B[0],B[1]+3,C[0],C[1]+3,D[0],D[1]+3],'#6a4020');
 for(i=0;i<n;i++){a=P(G()*i/n,-1);var b2=P(G()*(i+1)/n,-1),c2=P(G()*(i+1)/n,1),d2=P(G()*i/n,1);
  poly([a[0],a[1],b2[0],b2[1],c2[0],c2[1],d2[0],d2[1]],i%2?'#d9a35f':'#c88e48');c.strokeStyle='rgba(90,50,20,.55)';c.lineWidth=.8;c.stroke()}
 for(var sd=-1;sd<=1;sd+=2){for(i=0;i<=3;i++){var p=P(G()*i/3,sd),px=p[0],py=p[1];
   c.fillStyle='#a8683a';c.fillRect(px-2,py-14,4,14);c.fillStyle='#e8b070';c.fillRect(px-2,py-14,4,2)}
  var p0=P(0,sd),p1=P(G(),sd);c.strokeStyle='#b57a40';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(p0[0],p0[1]-11);c.quadraticCurveTo((p0[0]+p1[0])/2,(p0[1]+p1[1])/2-17,p1[0],p1[1]-11);c.stroke()}}
function drawHouse(o,t){
 var px=wx(o.gx,o.gy),py=wy(o.gx,o.gy);
 c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(px+4,py+3,34,10,0,0,6.283);c.fill();
 var wall=c.createLinearGradient(px-26,0,px+26,0);wall.addColorStop(0,'#fff4dc');wall.addColorStop(1,'#e8cfa0');
 c.fillStyle=wall;c.fillRect(px-26,py-32,52,32);c.fillStyle='#b87a3e';c.fillRect(px-26,py-32,3,32);c.fillRect(px+23,py-32,3,32);
 c.fillStyle='#7a4a24';c.fillRect(px-6,py-20,12,20);c.fillStyle='#ffd36b';c.beginPath();c.arc(px+3,py-10,1.2,0,6.283);c.fill();
 c.fillStyle='#ffe78a';c.fillRect(px-21,py-24,9,9);c.fillRect(px+12,py-24,9,9);c.strokeStyle='#a8683a';c.lineWidth=1.4;c.strokeRect(px-21,py-24,9,9);c.strokeRect(px+12,py-24,9,9);
 var rg=c.createLinearGradient(0,py-62,0,py-30);rg.addColorStop(0,'#ff6a55');rg.addColorStop(1,'#c4281e');
 c.fillStyle=rg;c.beginPath();c.moveTo(px-34,py-30);c.lineTo(px-6,py-60);c.lineTo(px+6,py-60);c.lineTo(px+34,py-30);c.closePath();c.fill();
 c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.moveTo(px-34,py-30);c.lineTo(px-6,py-60);c.lineTo(px-2,py-60);c.lineTo(px-26,py-30);c.fill();
 c.fillStyle='#e8dcc4';c.fillRect(px+10,py-66,8,14);c.fillStyle='#b87a3e';c.fillRect(px+9,py-67,10,3);
 if(Q>0){for(var i=0;i<4;i++){var u=((t*.35+i*.25)%1);c.globalAlpha=(1-u)*.55;c.fillStyle='#fff';c.beginPath();c.arc(px+14+Math.sin(u*5+i)*4+u*8,py-70-u*34,3+u*5,0,6.283);c.fill()}c.globalAlpha=1}}
function drawFall(I,face,t){
 /* face 0: front-left (Lc->B), face 1: front-right (B->R) */
 var ox=I.ox,oy=I.oy,L=[wx(ox,oy+S),wy(ox,oy+S)],B=[wx(ox+S,oy+S),wy(ox+S,oy+S)],R=[wx(ox+S,oy),wy(ox+S,oy)];
 var p=face?I.fa.pd:I.fa.pc,A=face?B:L,Z=face?R:B,u0=(p-.7)/S,u1=(p+.7)/S;
 function pt(u){return[A[0]+(Z[0]-A[0])*u,A[1]+(Z[1]-A[1])*u]}
 var a=pt(u0),b=pt(u1),H=CLH+26;
 var g=c.createLinearGradient(0,a[1],0,a[1]+H+70);g.addColorStop(0,PAL.water[0]);g.addColorStop(.7,PAL.water[1]);g.addColorStop(1,'rgba(120,190,255,0)');
 c.fillStyle=g;poly([a[0],a[1]-1,b[0],b[1]-1,b[0],b[1]+H+70,a[0],a[1]+H+70]);c.fill();
 c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.3;c.lineCap='round';
 for(var i=0;i<6;i++){var u=u0+(u1-u0)*(i+.5)/6,q=pt(u),off=((t*1.4+i*.37)%1);c.globalAlpha=.75*(1-off*.4);c.beginPath();c.moveTo(q[0],q[1]+off*(H+20));c.lineTo(q[0],q[1]+off*(H+20)+16);c.stroke()}
 c.globalAlpha=1;
 var m=pt((u0+u1)/2);c.fillStyle='rgba(255,255,255,.28)';
 if(Q>0)for(i=0;i<5;i++){var o=((t*.7+i*.2)%1);c.beginPath();c.arc(m[0]+Math.sin(i*2+t)*9,m[1]+H+60+o*14,5+o*9,0,6.283);c.globalAlpha=.35*(1-o);c.fill()}
 c.globalAlpha=1}
/* ---------- island body ---------- */
function drawIsland(I,t){
 var ox=I.ox,oy=I.oy,T=[wx(ox,oy),wy(ox,oy)],R=[wx(ox+S,oy),wy(ox+S,oy)],L=[wx(ox,oy+S),wy(ox,oy+S)],B=[wx(ox+S,oy+S),wy(ox+S,oy+S)],h=hash(I.ix,I.iy),i,j;
 /* underside taper */
 var ap=[B[0]+(h-.5)*50,B[1]+CLH+78+h*34],tg=c.createLinearGradient(0,B[1]+CLH-10,0,ap[1]);tg.addColorStop(0,PAL.cl[1]);tg.addColorStop(1,PAL.cl[2]);
 c.fillStyle=tg;c.beginPath();c.moveTo(L[0],L[1]+CLH-2);c.quadraticCurveTo(L[0]+60,B[1]+CLH+30,ap[0]-14,ap[1]-18);c.quadraticCurveTo(ap[0],ap[1]+8,ap[0]+14,ap[1]-18);c.quadraticCurveTo(R[0]-60,B[1]+CLH+30,R[0],R[1]+CLH-2);c.lineTo(B[0],B[1]+CLH);c.closePath();c.fill();
 /* cliff faces */
 var f1=c.createLinearGradient(L[0],0,B[0],0);f1.addColorStop(0,PAL.cl[0]);f1.addColorStop(1,PAL.cl[1]);
 poly([L[0],L[1],B[0],B[1],B[0],B[1]+CLH,L[0],L[1]+CLH],f1);
 var f2=c.createLinearGradient(B[0],0,R[0],0);f2.addColorStop(0,PAL.cl[1]);f2.addColorStop(1,PAL.cl[2]);
 poly([B[0],B[1],R[0],R[1],R[0],R[1]+CLH,B[0],B[1]+CLH],f2);
 c.strokeStyle='rgba(0,0,0,.14)';c.lineWidth=1.4;
 if(cam.z>.5)for(i=1;i<=3;i++){var yy=CLH*i/4;c.beginPath();c.moveTo(L[0],L[1]+yy+hash(i,I.ix)*5);c.lineTo(B[0],B[1]+yy+hash(i,I.iy)*5);c.lineTo(R[0],R[1]+yy);c.stroke()}
 if(Q>0&&cam.z>.6)for(i=0;i<9;i++){var u=hash(i,I.ix*3+I.iy)*.9+.05,fa=i%2,A=fa?B:L,Z=fa?R:B,px=A[0]+(Z[0]-A[0])*u,py=A[1]+(Z[1]-A[1])*u+8+hash(I.iy,i)*(CLH-16);
  c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.ellipse(px,py,7,3.5,0,0,6.283);c.fill()}
 if(I.fa.c)drawFall(I,0,t);if(I.fa.d)drawFall(I,1,t);
 /* grass top + overhang lip */
 var gg=c.createLinearGradient(0,T[1],0,B[1]);gg.addColorStop(0,PAL.g[0]);gg.addColorStop(.6,PAL.g[1]);gg.addColorStop(1,PAL.g[2]);
 poly([T[0],T[1],R[0],R[1],B[0],B[1],L[0],L[1]],gg);
 c.strokeStyle=PAL.ring;c.lineWidth=5;c.lineJoin='round';c.beginPath();c.moveTo(L[0],L[1]+1);c.lineTo(B[0],B[1]+1);c.lineTo(R[0],R[1]+1);c.stroke();
 c.fillStyle=PAL.ring;for(i=0;i<S*2;i++){var u2=i/(S*2),fa2=i<S;var A2=fa2?L:B,Z2=fa2?B:R,uu=fa2?u2*2:(u2-.5)*2,qx=A2[0]+(Z2[0]-A2[0])*uu,qy=A2[1]+(Z2[1]-A2[1])*uu;c.beginPath();c.arc(qx,qy+3,4.5+hash(i,I.ix)*2,0,6.283);c.fill()}
 /* stone paths at bridge landings */
 c.fillStyle=PAL.snow?'#e8d9c6':'#e8cf9a';
 [[0,3],[0,4],[3,0],[4,0],[S-1,3],[S-1,4],[3,S-1],[4,S-1]].forEach(function(q){var d=diamond(wx(ox+q[0]+.5,oy+q[1]+.5),wy(ox+q[0]+.5,oy+q[1]+.5),TW*.4,TH*.4);poly(d);c.fill()});
 /* plots: three soil tones, one path each */
 for(var tone=0;tone<3;tone++){c.beginPath();
  for(i=1;i<=S-2;i++)for(j=1;j<=S-2;j++){if(((i*3+j*5+I.ix+I.iy)%3+3)%3!==tone)continue;var d=diamond(wx(ox+i+.5,oy+j+.5),wy(ox+i+.5,oy+j+.5),TW*.43,TH*.43);c.moveTo(d[0],d[1]);c.lineTo(d[2],d[3]);c.lineTo(d[4],d[5]);c.lineTo(d[6],d[7]);c.closePath()}
  c.fillStyle=PAL.soil[tone];c.fill()}
 c.strokeStyle=PAL.hi;c.lineWidth=1.3;c.beginPath();
 for(i=1;i<=S-2;i++)for(j=1;j<=S-2;j++){var cx=wx(ox+i+.5,oy+j+.5),cy=wy(ox+i+.5,oy+j+.5);c.moveTo(cx-TW*.43,cy);c.lineTo(cx,cy-TH*.43);c.lineTo(cx+TW*.43,cy)}
 c.stroke();
 if(Q>0&&cam.z>.7){c.strokeStyle='rgba(30,90,10,.4)';c.lineWidth=1.1;c.beginPath();I.tufts.forEach(function(q){var gx=ox+q[0],gy=oy+q[1],ti=W.tileInfo(Math.floor(gx),Math.floor(gy));if(ti.plot)return;var px=wx(gx,gy),py=wy(gx,gy);c.moveTo(px-2,py);c.lineTo(px-3,py-5);c.moveTo(px,py);c.lineTo(px,py-6);c.moveTo(px+2,py);c.lineTo(px+3,py-5)});c.stroke()}
 /* marker for planned plot */
 if(store.nextPlot){var np=store.nextPlot,ti=W.tileInfo(np.gx,np.gy);if(ti.ix===I.ix&&ti.iy===I.iy)0}}
window._F={draw:{island:drawIsland,rock:drawRock,bush:drawBush,fl:drawFlowers,post:drawPost,bridge:drawBridge,house:drawHouse}};
/* ---------- trees in the world ---------- */
var CLK=0;
function tinfo(x){var m=+x.m||0,ok=x.ok;return{sp:W.spOf(x),dead:!ok,sz:ok?.82+.3*Math.min(1,m/60):.8,f:ok&&m>=15?Math.min(1,.35+(m-15)/60):0,g:ok?1:Math.max(.2,Math.min(.9,+x.p||.4)),seed:((hash(x.gx|0,x.gy|0)*4)|0)+1}}
function ring(px,py,r,a,col){c.strokeStyle=col;c.globalAlpha=a;c.lineWidth=2.2;c.beginPath();c.ellipse(px,py,r,r*.5,0,0,6.283);c.stroke();c.globalAlpha=1}
function drawTree(o,I){
 var x=o.x,px=wx(o.gx,o.gy),py=wy(o.gx,o.gy)+TH*.1,live=o.t==='live',ti,g,K=.62,isSel=sel&&sel.tree===x&&x;
 if(live){var r=window.run;ti={sp:r.sp|0,dead:false,sz:.85,f:0,g:0,seed:2};g=Math.max(.02,Math.min(1,(Date.now()-r.start)/r.dur))}
 else{ti=tinfo(x);g=ti.g}
 var fr=fresh&&fresh.x===x?fresh:null,pop=0;
 if(fr){var u=(now-fr.t0-.4)/2.4;if(u<1){g=u<=0?0.001:TT.sm(u);pop=1}else{fresh=null;fr=null}}
 var k=K*ti.sz,sw=Math.sin(now*1.5+o.gx*1.3+o.gy*.7);
 c.fillStyle='rgba(0,0,0,'+(PAL.night?.3:.2)+')';c.beginPath();c.ellipse(px+7*k,py+1,22*k*Math.max(.35,g),7*k*Math.max(.35,g),0,0,6.283);c.fill();
 if(isSel){var pu=.55+.35*Math.sin(now*4);ring(px,py,TW*.46,pu,'#ffffff');ring(px,py,TW*.5,pu*.5,'#ffe27a')}
 var useLive=live||fr||isSel||g<1;
 visTrees.push({x:x,t:o,px:px,py:py,k:k,live:live});
 if(useLive){c.save();c.translate(px,py);c.scale(k,k);TT.paint(c,ti.sp,g,ti.f,{w:winter(),dead:ti.dead,seed:ti.seed,t:now,live:true},0);c.restore();return}
 var sp=TT.bake(ti.sp,ti.f,winter(),ti.dead,ti.seed),dw=sp.w*k,dh=sp.h*k,ox=sp.ox*k,oy=sp.oy*k;
 c.drawImage(sp.t,px-ox,py-oy,dw,dh);
 if(ti.dead){c.drawImage(sp.c,px-ox,py-oy,dw,dh);return}
 var piv=45*k,ang=sw*.022*(ti.sp===3?1.7:1)+Math.sin(now*3.1+o.gx*2)*.006;
 c.save();c.translate(px,py-piv);c.rotate(ang);c.drawImage(sp.c,-ox,-oy+piv,dw,dh);c.restore();
 if(ti.sp===1&&Q>0&&parts.length<28&&Math.random()<.004)burst(px,py-60*k,'petal',1);
 if((ti.sp===0||ti.sp===4)&&Q>0&&parts.length<28&&Math.random()<.002)burst(px,py-60*k,'leaf',1)}
function burst(x,y,type,n,sp){for(var i=0;i<n&&parts.length<90;i++){var a=Math.random()*6.283,v=(sp||20)*(.4+Math.random());
 parts.push({x:x,y:y,vx:type==='spark'?Math.cos(a)*v:(Math.random()-.3)*14,vy:type==='spark'?Math.sin(a)*v-20:8+Math.random()*8,l:0,L:type==='spark'?1.3:4+Math.random()*2,ty:type,r:Math.random()*6})}}
function drawParts(dt){
 for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.l+=dt;if(p.l>p.L){parts.splice(i,1);continue}
  p.x+=p.vx*dt+(p.ty!=='spark'?Math.sin(now*2+p.r)*10*dt:0);p.y+=p.vy*dt;if(p.ty==='spark')p.vy+=40*dt;
  var a=1-p.l/p.L;c.globalAlpha=Math.max(0,a);
  if(p.ty==='spark'){c.fillStyle=p.r>3?'#fff6b0':'#ffffff';var s=2+a*3;c.beginPath();c.moveTo(p.x,p.y-s*1.6);c.lineTo(p.x+s*.4,p.y-s*.4);c.lineTo(p.x+s*1.6,p.y);c.lineTo(p.x+s*.4,p.y+s*.4);c.lineTo(p.x,p.y+s*1.6);c.lineTo(p.x-s*.4,p.y+s*.4);c.lineTo(p.x-s*1.6,p.y);c.lineTo(p.x-s*.4,p.y-s*.4);c.closePath();c.fill()}
  else{c.fillStyle=p.ty==='petal'?'#ffd0e2':(PAL.snow?'#e8f4ff':'#7fd05a');c.beginPath();c.ellipse(p.x,p.y,3,1.7,p.l*3+p.r,0,6.283);c.fill()}}
 c.globalAlpha=1}
/* ---------- sky, clouds, stars ---------- */
var CS=[];
function cloudSprite(i){if(CS[i])return CS[i];var cc=document.createElement('canvas');cc.width=260;cc.height=120;var x=cc.getContext('2d'),B=[[60,70,34],[100,54,42],[150,60,40],[190,74,30],[120,80,36]][0]&&[[50,76,30],[90,56,38],[135,50,44],[180,62,38],[215,78,28],[120,82,34]];
 B.forEach(function(b,j){var rr=b[2]*(.85+((i+j)%3)*.1),g=x.createRadialGradient(b[0]-rr*.3,b[1]-rr*.4,rr*.1,b[0],b[1],rr);g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#f4f9ff');g.addColorStop(1,'#cfe3fa');x.fillStyle=g;x.beginPath();x.arc(b[0],b[1],rr,0,6.283);x.fill()});
 return CS[i]=cc}
function initSky(){clouds=[];for(var i=0;i<9;i++)clouds.push({x:Math.random(),y:Math.random(),s:.5+Math.random()*.9,p:.15+Math.random()*.5,v:4+Math.random()*8,i:i%3});stars=[];for(var j=0;j<60;j++)stars.push([Math.random(),Math.random(),Math.random()*1.6+.4,Math.random()*6])}
function drawSky(){
 var g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,PAL.sky[0]);g.addColorStop(.55,PAL.sky[1]);g.addColorStop(1,PAL.sky[2]);c.fillStyle=g;c.fillRect(0,0,VW,VH);
 if(PAL.night){stars.forEach(function(s){c.globalAlpha=.4+.5*Math.sin(now*1.5+s[3]);c.fillStyle='#fff';c.beginPath();c.arc(s[0]*VW,s[1]*VH*.8,s[2],0,6.283);c.fill()});c.globalAlpha=1;c.fillStyle='#f4f1d4';c.beginPath();c.arc(VW*.82,VH*.14,16,0,6.283);c.fill()}
 else{var sg=c.createRadialGradient(VW*.8,VH*.05,5,VW*.8,VH*.05,VW*.7);sg.addColorStop(0,'rgba(255,250,210,.75)');sg.addColorStop(1,'rgba(255,250,210,0)');c.fillStyle=sg;c.fillRect(0,0,VW,VH)}
 var al=PAL.night?.25:PAL.snow?.85:.95;
 clouds.forEach(function(k){var sp=cloudSprite(k.i),w=260*k.s*cam.z*.7+120*k.s,h=w*120/260,span=VW+w*2;
  var sx=(((k.x*span-cam.x*k.p*cam.z+now*k.v)%span)+span)%span-w,sy=((k.y*VH*1.6-cam.y*k.p*cam.z*.6)%(VH*1.3)+VH*1.3)%(VH*1.3)-h*.4;c.globalAlpha=al*(PAL.night?1:.9);c.drawImage(sp,sx,sy,w,h)});
 c.globalAlpha=1}
/* ---------- frame ---------- */
function resize(){if(!box||!cv)return;var r=box.getBoundingClientRect();if(r.width<10||r.height<10)return;DPR=Math.min(window.devicePixelRatio||1,Q>0?2:1.3);VW=r.width;VH=r.height;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);cv.style.width=VW+'px';cv.style.height=VH+'px';dirty=true}
function s2w(sx,sy){return[cam.x+(sx-VW/2)/cam.z,cam.y+(sy-VH/2)/cam.z]}
function w2t(px,py){return[px/TW+py/TH,py/TH-px/TW]}
function visIslands(){
 var a=s2w(-40,-150),b=s2w(VW+40,VH+190),pts=[[a[0],a[1]],[b[0],a[1]],[a[0],b[1]],[b[0],b[1]]],mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;
 pts.forEach(function(p){var t=w2t(p[0],p[1]);mnx=Math.min(mnx,t[0]);mxx=Math.max(mxx,t[0]);mny=Math.min(mny,t[1]);mxy=Math.max(mxy,t[1])});
 var out=[],ix,iy,i0=Math.floor(mnx/PT)-1,i1=Math.floor(mxx/PT)+1,j0=Math.floor(mny/PT)-1,j1=Math.floor(mxy/PT)+1;
 if((i1-i0)*(j1-j0)>200)return out;
 for(ix=i0;ix<=i1;ix++)for(iy=j0;iy<=j1;iy++){
  var ox=ix*PT,oy=iy*PT,x0=wx(ox,oy+S)-70,x1=wx(ox+S,oy)+70,y0=wy(ox,oy)-120,y1=wy(ox+S,oy+S)+CLH+170;
  if(x1<a[0]||x0>b[0]||y1<a[1]||y0>b[1])continue;out.push(build(ix,iy))}
 out.sort(function(p,q){return(p.ix+p.iy)-(q.ix+q.iy)||p.ix-q.ix});return out}
function liveThing(I){var r=window.run;if(!r||r.gx==null)return null;var t=W.tileInfo(r.gx,r.gy);return t.ix===I.ix&&t.iy===I.iy?{t:'live',gx:r.gx+.5,gy:r.gy+.5,d:r.gx+r.gy+1}:null}
function draw(dt){
 PAL=pal();c.setTransform(DPR,0,0,DPR,0,0);drawSky();
 var z=cam.z;c.setTransform(DPR*z,0,0,DPR*z,DPR*(VW/2-cam.x*z),DPR*(VH/2-cam.y*z));
 visTrees.length=0;var isl=visIslands(),n,i,o;
 for(n=0;n<isl.length;n++){var I=isl[n];drawIsland(I,now);
  var list=I.all,lv=liveThing(I),ins=false;
  for(i=0;i<=list.length;i++){
   if(lv&&!ins&&(i===list.length||list[i].d>lv.d)){drawTree(lv,I);ins=true}
   if(i===list.length)break;o=list[i];
   switch(o.t){case'tree':drawTree(o,I);break;case'rock':if(z>=.45)drawRock(wx(o.gx,o.gy),wy(o.gx,o.gy),o.s);break;case'bush':if(z>=.45)drawBush(wx(o.gx,o.gy),wy(o.gx,o.gy),o.s,now,i);break;
    case'fl':if(z>.55)drawFlowers(wx(o.gx,o.gy),wy(o.gx,o.gy),o.s,o.n);break;case'post':if(z>=.5)drawPost(o,I);break;case'bridge':drawBridge(o);break;case'house':drawHouse(o,now);break}}
  if(sel&&sel.plot){var t2=W.tileInfo(sel.plot.gx,sel.plot.gy);if(t2.ix===I.ix&&t2.iy===I.iy){var cx=wx(sel.plot.gx+.5,sel.plot.gy+.5),cy=wy(sel.plot.gx+.5,sel.plot.gy+.5),pu=.6+.4*Math.sin(now*4);poly(diamond(cx,cy,TW*.46,TH*.46));c.strokeStyle='rgba(255,255,255,'+pu+')';c.lineWidth=3;c.stroke();c.fillStyle='rgba(255,255,255,.16)';c.fill()}}
  var np=store.nextPlot;if(np){var t3=W.tileInfo(np.gx,np.gy);if(t3.ix===I.ix&&t3.iy===I.iy){var fx=wx(np.gx+.5,np.gy+.5),fy=wy(np.gx+.5,np.gy+.5),bo=Math.sin(now*3)*3;c.fillStyle='#43e060';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(fx,fy-22+bo);c.lineTo(fx+9,fy-34+bo);c.lineTo(fx-9,fy-34+bo);c.closePath();c.fill();c.stroke()}}}
 drawParts(dt)}
function frame(ts){
 if(!running)return;
 var sc=document.getElementById('s-forest');if(!sc||!sc.classList.contains('on')||document.hidden){running=false;return}
 requestAnimationFrame(frame);
 var dt=Math.min(.05,(ts-last)/1000||.016);last=ts;now+=dt;
 fpsAcc+=dt;fpsN++;if(fpsN>=90){var avg=fpsAcc/fpsN;if(avg>.034&&Q>0){Q=0;resize()}fpsAcc=0;fpsN=0}
 if(tgt){var f=1-Math.pow(.0008,dt);cam.x+=(tgt.x-cam.x)*f;cam.y+=(tgt.y-cam.y)*f;if(tgt.z)cam.z+=(tgt.z-cam.z)*f;if(Math.abs(tgt.x-cam.x)<.6&&Math.abs(tgt.y-cam.y)<.6){var cb=tgt.cb;tgt=null;if(cb)cb()}}
 else if(!ptr.size&&(Math.abs(vel.x)>2||Math.abs(vel.y)>2)){cam.x+=vel.x*dt;cam.y+=vel.y*dt;var d=Math.pow(.04,dt);vel.x*=d;vel.y*=d}
 if(fresh&&!fresh.fx&&now-fresh.t0>2.2){fresh.fx=1;var px=wx(fresh.x.gx+.5,fresh.x.gy+.5),py=wy(fresh.x.gx+.5,fresh.x.gy+.5);burst(px,py-40,'spark',26,60)}
 draw(dt)}
function kick(){if(!cv)return;resize();if(!running){running=true;last=performance.now();requestAnimationFrame(frame)}}
/* ---------- camera helpers ---------- */
function fly(gx,gy,z,cb){tgt={x:wx(gx,gy),y:wy(gx,gy)-26,z:z||null,cb:cb};vel.x=vel.y=0;kick()}
function zoomAt(f,sx,sy){var z0=cam.z,z1=Math.max(.4,Math.min(2.2,z0*f));if(sx==null){sx=VW/2;sy=VH/2}var w=s2w(sx,sy);cam.z=z1;cam.x=w[0]-(sx-VW/2)/z1;cam.y=w[1]-(sy-VH/2)/z1;if(tgt&&tgt.z)tgt.z=Math.max(.4,Math.min(2.2,tgt.z))}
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
 for(i=visTrees.length-1;i>=0;i--){var v=visTrees[i];if(v.live)continue;var dx=Math.abs(w[0]-v.px),dy=w[1]-v.py;if(dx<24*v.k*1.15&&dy>-105*v.k&&dy<10){hit=v;break}}
 if(hit){sel={tree:hit.x};showCard();return}
 var t=w2t(w[0],w[1]),gx=Math.floor(t[0]),gy=Math.floor(t[1]),ti=W.tileInfo(gx,gy);
 if(ti.plot){sel={plot:{gx:gx,gy:gy},free:W.free(gx,gy)};if(!sel.free){var o=W.occ()[W.key(gx,gy)];if(o){sel={tree:o}}}showCard();return}
 sel=null;showCard()}
/* ---------- UI ---------- */
var CARD,SHEET,HINT;
function $$(i){return document.getElementById(i)}
function hideHint(){if(HINT&&!HINT.hidden){HINT.classList.add('out');setTimeout(function(){HINT.hidden=true},400);try{localStorage.setItem('rosto_fh','1')}catch(e){}}}
function persist(){try{localStorage.setItem('rosto',JSON.stringify(store))}catch(e){}}
function plotName(gx,gy){var t=W.tileInfo(gx,gy);return tx('Участок {0}',W.islandNo(t.ix,t.iy)+1)+' · '+(t.lx)+':'+(t.ly)}
function fdate(ts){try{return new Date(ts).toLocaleDateString(LANG,{day:'numeric',month:'short'})+' '+new Date(ts).toLocaleTimeString(LANG,{hour:'2-digit',minute:'2-digit'})}catch(e){return''}}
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
 if(sel.tree&&sel.tree.gx!=null)fly(sel.tree.gx+.5,sel.tree.gy+.5,Math.max(cam.z,.9))}
function openSheet(){
 var cnt={},tr=store.trees||[],max=0;tr.forEach(function(x){if(x.gx==null)return;var t=W.tileInfo(x.gx,x.gy),n=W.islandNo(t.ix,t.iy);cnt[n]=(cnt[n]||0)+1;if(n>max)max=n});
 var h='<div class="fsh-h">'+tx('Участки')+'<button class="fx" id="fsx" aria-label="Close">✕</button></div><div class="fsh-l">';
 for(var n=0;n<=max+1;n++){var c0=cnt[n]||0;h+='<button class="chip" data-n="'+n+'"><span>'+tx('Участок {0}',n+1)+' · '+c0+'/36 🌳</span></button>'}
 SHEET.innerHTML=h+'</div>';SHEET.hidden=false;$$('fsx').onclick=function(){SHEET.hidden=true};
 SHEET.querySelectorAll('[data-n]').forEach(function(b){b.onclick=function(){var p=W.islandAt(+b.dataset.n);SHEET.hidden=true;fly(p[0]*PT+S/2,p[1]*PT+S/2,.85)}})}
function homeTarget(){var tr=store.trees||[],l=null;tr.forEach(function(x){if(x.gx!=null&&(!l||x.t>l.t))l=x});return l}
function init(){
 box=$$('fmap');cv=$$('fcv');if(!box||!cv)return;c=cv.getContext('2d');CARD=$$('fcard');SHEET=$$('fsheet');HINT=$$('fhint');
 try{if(localStorage.getItem('rosto_fh')==='1')HINT.hidden=true}catch(e){}
 initSky();bind();
 $$('fzi').onclick=function(){zoomAt(1.3)};$$('fzo').onclick=function(){zoomAt(1/1.3)};
 $$('fhome').onclick=function(){var l=homeTarget();l?fly(l.gx+.5,l.gy+.5,.85):fly(S/2,S/2,.7)};
 $$('fisl').onclick=openSheet;
 if(window.ResizeObserver)new ResizeObserver(function(){resize()}).observe(box);window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)kick()});
 var l=homeTarget();if(l){cam.x=wx(l.gx+.5,l.gy+.5);cam.y=wy(l.gx+.5,l.gy+.5)-26}else{cam.x=wx(S/2,S/2);cam.y=wy(S/2,S/2)-30}
 cam.z=.7}
window.FOREST={init:init,kick:kick,fly:fly,zoom:function(z){cam.z=z;kick()},
 onPlanted:function(x){fresh={x:x,t0:now+.3,fx:0};W.bump();sel=null;if(CARD)CARD.hidden=true},
 refresh:function(){W.rebuild();dirty=true;if(fresh){var x=fresh.x;fresh.t0=now;fresh.fx=0;fly(x.gx+.5,x.gy+.5,.95)}}};
})();
