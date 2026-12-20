/* Sprout trees: the nine glossy tree pictures + living animation (wind bend, leaf shimmer, elastic growth).
   Species index = old tree "v" (0..8), so every old tree keeps its real kind. */
(function(){
'use strict';
var SP=[
 {id:'apple',name:'Яблоня',emo:'🍎'},{id:'banana',name:'Банан',emo:'🍌'},{id:'orange',name:'Апельсин',emo:'🍊'},
 {id:'cherry',name:'Вишня',emo:'🍒'},{id:'grape',name:'Виноград',emo:'🍇'},{id:'pear',name:'Груша',emo:'🍐'},
 {id:'coconut',name:'Кокос',emo:'🥥'},{id:'pomegranate',name:'Гранат',emo:'🍎'},{id:'watermelon',name:'Арбуз',emo:'🍉'}];
/* fraction of the picture height that is crown and bends (the rest, trunk foot + grass patch, stays planted) */
var BEND=[.68,.72,.68,.68,.62,.68,.72,.68,.55];
function hash(a,b){var h=Math.sin(a*127.1+b*311.7+7.31)*43758.5453;return h-Math.floor(h)}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function sm(u){u=clamp(u,0,1);return u*u*(3-2*u)}
function back(u){u=clamp(u,0,1)-1;var s=2.2;return u*u*((s+1)*u+s)+1}      /* easeOutBack */
var IM={},DEAD={},SPR=null;
function src(id,w){return 'tree-'+id+'-'+(w?'w':'s')+'.webp'}
function img(sp,w){var k=sp+(w?'w':'s');if(!IM[k]){var i=new Image();i.decoding='async';i.src=src(SP[sp].id,w);IM[k]=i}return IM[k]}
function ready(i){return !!i&&i.complete&&i.naturalWidth>0}
function sprout(){if(!SPR){SPR=new Image();SPR.src='spr-summer.webp'}return SPR}
function url(sp,w){sp=sp|0;if(sp<0||sp>8)sp=0;return src(SP[sp].id,w)}
/* withered copy: grey-brown, no gloss */
function dead(sp){var i=img(sp,false);if(!ready(i))return null;if(DEAD[sp])return DEAD[sp];
 var c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;var x=c.getContext('2d');
 try{x.filter='grayscale(.55) sepia(.5) brightness(.95) saturate(.8)'}catch(e){}
 x.drawImage(i,0,0);x.filter='none';
 x.globalCompositeOperation='source-atop';x.fillStyle='rgba(120,92,52,.16)';x.fillRect(0,0,c.width,c.height);
 return DEAD[sp]=c}
/* One picture bent by wind. (x,y)=ground point, k=scale, t=seconds, o={dead,seed,amp,strips} */
function draw(c,sp,x,y,k,t,o){
 o=o||{};var im=o.dead?dead(sp):img(sp,false);if(!im)return false;
 if(im.nodeName==='IMG'&&!ready(im))return false;
 var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w)return false;
 var ax=w/2,ay=h-4,dx=x-ax*k,dy=y-ay*k,ph=(o.seed||0)*6.283,amp=(o.amp==null?1:o.amp);
 var n=o.strips==null?9:o.strips;
 if(n<2||o.dead||amp<=0){c.drawImage(im,dx,dy,w*k,h*k);return true}
 var wind=Math.sin(t*1.25+ph)*.7+Math.sin(t*2.6+ph*1.9)*.3+Math.sin(t*.45+ph*.5)*.25,sk=-(wind*.022+Math.sin(t*3.3+ph)*.004)*amp;
 c.save();c.translate(x,y);c.transform(1,0,sk,1,0,0);c.translate(-x,-y);c.drawImage(im,dx,dy,w*k,h*k);c.restore();
 return true}
/* growth g 0..1: sprout unfolds, then crossfades into the tree which swells out of the ground with a soft bounce */
function grow(c,sp,x,y,k,t,g,o){
 o=o||{};g=clamp(g,0,1);
 if(g>=.999)return draw(c,sp,x,y,k,t,o);
 var s=sprout(),a1=1-sm((g-.14)/.14),a2=sm((g-.12)/.2);
 if(a1>.01&&ready(s)){var u=back(Math.min(1,g/.14)),sk=k*(.2+.8*u)*.5;
  c.save();c.globalAlpha=a1;c.translate(x,y);c.rotate(Math.sin(t*2.2)*.03);
  var w=s.naturalWidth,h=s.naturalHeight,sx=1+.06*Math.sin(t*3);
  c.drawImage(s,-w*.5*sk*sx,-h*sk*.98,w*sk*sx,h*sk);c.restore()}
 if(a2>.01){var gg=clamp((g-.12)/.88,0,1),sc=.1+.9*back(Math.pow(gg,.85));
  c.save();c.globalAlpha=a2;draw(c,sp,x,y,k*sc,t,{seed:o.seed,amp:o.amp==null?1.2:o.amp,strips:o.strips});c.restore()}
 return true}

/* ===== layered growth: every picture is split (see tree-*-L.webp) into ground patch | trunk | crown | fruits ===== */
var META=[{"w":276,"h":291,"tx":138.1,"ty":261.9,"px":134.5,"py":170.0,"f":[[130,0,36,15],[113,36,13,12],[49,34,20,20],[89,51,67,61],[0,80,17,25],[23,94,60,56],[192,96,60,55],[253,133,20,27],[109,123,64,60],[3,151,87,59],[200,164,57,50]]},{"w":291,"h":300,"tx":190.5,"ty":270.0,"px":147.9,"py":150.0,"f":[[0,48,13,19],[15,113,22,32],[88,98,97,106]]},{"w":262,"h":290,"tx":130.8,"ty":261.0,"px":131.6,"py":179.0,"f":[[53,61,21,17],[98,46,65,63],[223,90,39,46],[169,104,58,55],[0,107,91,61],[101,145,32,31],[17,176,40,28]]},{"w":292,"h":300,"tx":165.6,"ty":270.0,"px":140.3,"py":163.0,"f":[[76,52,12,14],[45,81,77,49],[139,97,79,59],[204,137,78,72],[38,157,76,65]]},{"w":300,"h":244,"tx":161.7,"ty":219.6,"px":146.3,"py":141.0,"f":[[0,28,21,18],[264,36,31,33],[99,45,28,24],[15,64,76,106],[167,73,95,88],[92,75,74,97]]},{"w":287,"h":291,"tx":140.7,"ty":261.9,"px":142.2,"py":179.0,"f":[[8,71,12,13],[99,50,59,68],[0,86,78,74],[175,95,61,73],[243,151,44,50],[55,152,55,65]]},{"w":300,"h":299,"tx":175.7,"ty":269.1,"px":144.2,"py":165.0,"f":[[20,22,27,19],[121,79,55,57],[3,120,20,26]]},{"w":263,"h":291,"tx":126.0,"ty":261.9,"px":126.6,"py":168.0,"f":[[4,65,78,64],[81,36,182,139],[0,145,74,65],[204,170,39,31]]},{"w":300,"h":227,"tx":150.0,"ty":204.3,"px":156.4,"py":159.0,"f":[[204,5,17,28],[223,22,34,16],[25,35,42,37],[73,45,17,17],[50,69,17,27],[162,79,43,41],[86,95,19,16],[185,141,89,38],[25,164,16,13]]}];
var LIM={};
function limg(sp){if(!LIM[sp]){var i=new Image();i.decoding='async';i.src='tree-'+SP[sp].id+'-L.webp';LIM[sp]=i}return LIM[sp]}
function lq(i){return i<0?0:i>1?1:i}
/* g 0..1: ground patch appears, trunk rises and thickens, crown swells out of the trunk top with a bounce, fruits pop one by one */
function growOld(c,sp,x,y,k,t,g,o){
 o=o||{};var im=limg(sp),m=META[sp];if(!ready(im))return false;
 var w=m.w,h=m.h,ox=x-w/2*k,oy=y-h*.9*k,P=function(sx,sy){return[ox+sx*k,oy+sy*k]};
 /* ground patch */
 var ba=sm(g/.1),bs=.55+.45*back(g/.14);c.save();c.globalAlpha=ba;c.translate(x,y);c.scale(bs,bs);c.translate(-x,-y);c.drawImage(im,0,0,w,h,ox,oy,w*k,h*k);c.restore();
 /* trunk */
 var gt=back(lq((g-.05)/.5)),sxk=.45+.55*sm(lq((g-.05)/.5)),piv=P(m.tx,m.ty),hasT=m.tx>0;
 var topY=piv[1]-(m.ty-m.py)*k*gt;
 if(hasT&&gt>.01){c.save();c.translate(piv[0],piv[1]);c.scale(sxk,Math.max(.02,gt));c.translate(-piv[0],-piv[1]);c.drawImage(im,w,0,w,h,ox,oy,w*k,h*k);c.restore()}
 /* crown */
 var gc=lq((g-.2)/.72),cs=hasT?back(gc):back(lq(g/.7)),ca=Math.min(1,cs*5);
 var anc=hasT?[piv[0]+(P(m.px,0)[0]-piv[0])*sxk,topY]:P(m.px,m.py);
 var wob=Math.sin(t*10)*.06*(1-gc)*(gc>0?1:0);
 if(cs>.005){c.save();c.globalAlpha=ca;c.translate(anc[0],anc[1]);c.rotate(wob);c.scale(cs,cs);c.translate(-P(m.px,m.py)[0],-P(m.px,m.py)[1]);c.drawImage(im,2*w,0,w,h,ox,oy,w*k,h*k);
  /* fruits */
  var n=m.f.length;for(var i=0;i<n;i++){var f=m.f[i],gi=.66+.3*(i/Math.max(1,n)),pp=back(lq((g-gi)/.13));if(pp<=.01)continue;
   var fx=ox+(f[0]+f[2]/2)*k,fy=oy+(f[1]+f[3]/2)*k;c.save();c.translate(fx,fy);c.scale(pp,pp);c.translate(-fx,-fy);c.drawImage(im,3*w+f[0],f[1],f[2],f[3],ox+f[0]*k,oy+f[1]*k,f[2]*k,f[3]*k);c.restore()}
  c.restore()}
 return true}

/* whole picture grows out of the ground: swells up with a soft bounce, light glows around it, no cutting */
function growL(c,sp,x,y,k,t,g,o){
 o=o||{};g=clamp(g,0,1);if(g>=.999)return draw(c,sp,x,y,k,t,o);
 var im=img(sp,false);if(!ready(im))return false;
 var al=sm(g),s0=1;
 c.save();c.globalAlpha=al;c.translate(x,y);c.scale(s0,s0);c.translate(-x,-y);draw(c,sp,x,y,k,t,{seed:o.seed,amp:o.amp,strips:o.strips});c.restore();
 return true}
/* sprout drawn in the same simple glossy style: a stem rises out of the soil and two leaves unfold, no pictures involved.
   (ax,ay)=foot, S=scale (1 = 420px-wide island), g 0..1 growth */
function leafP(c,L,W){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(L*.22,-W*1.05,L*.7,-W*.95,L,-W*.05);c.bezierCurveTo(L*.72,W*.62,L*.26,W*.5,0,0);c.closePath()}
function sproutL(c,kind,ax,ay,S,g,t,o){
 o=o||{};g=clamp(g,0,1);var e=sm(g),H=(6+74*e)*S,wd=(3.2+3.6*e)*S,sway=Math.sin(t*1.4)*.035*(.3+.7*e)+(o.drop||0),
  bend=Math.sin(t*1.1+1)*1.2*S*e,topx=bend,topy=-H;
 c.save();c.translate(ax,ay);c.rotate(sway);
 /* stem */
 var sg=c.createLinearGradient(-wd,0,wd,0);sg.addColorStop(0,'#5fc21f');sg.addColorStop(.45,'#a8ee3a');sg.addColorStop(1,'#3ea418');
 c.beginPath();c.moveTo(-wd,0);c.bezierCurveTo(-wd*.7,-H*.4,-wd*.55+bend,-H*.75,-wd*.45+bend,-H);c.lineTo(wd*.45+bend,-H);c.bezierCurveTo(wd*.55+bend,-H*.75,wd*.7,-H*.4,wd,0);c.closePath();
 c.fillStyle=sg;c.fill();c.lineWidth=Math.max(.8,1.2*S);c.strokeStyle='#2c8a12';c.stroke();
 /* leaves: start folded up and tiny, then open */
 var ls=sm(clamp((g-.03)/.55,0,1)),L=(8+60*ls)*S,W=L*.5,open=sm(clamp((g-.08)/.7,0,1)),ang=.2+.95*open;
 if(g>.005)[-1,1].forEach(function(d){
  c.save();c.translate(topx,topy+S);if(d<0)c.scale(-1,1);c.rotate(-ang+Math.sin(t*2+d)*.03*e);
  leafP(c,L,W);var lg=c.createLinearGradient(0,-W,0,W*.6);lg.addColorStop(0,'#c4f94e');lg.addColorStop(.45,'#7edc22');lg.addColorStop(1,'#3a9f17');c.fillStyle=lg;c.fill();
  c.save();leafP(c,L,W);c.clip();c.fillStyle='rgba(20,100,10,.22)';c.fillRect(0,0,L,W);c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.ellipse(L*.38,-W*.5,L*.3,W*.14,-.25,0,6.283);c.fill();
  c.strokeStyle='rgba(30,120,10,.55)';c.lineWidth=Math.max(.8,1.4*S);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.5,-W*.2,L*.92,-W*.04);c.stroke();c.restore();
  leafP(c,L,W);c.lineWidth=Math.max(.8,1.2*S);c.strokeStyle='#2c8a12';c.lineJoin='round';c.stroke();c.restore()});
 c.restore();return true}
window.TREES={growL:growL,sproutL:sproutL,limg:limg,SP:SP,hash:hash,sm:sm,back:back,clamp:clamp,img:img,ready:ready,sprout:sprout,draw:draw,grow:grow,url:url,dead:dead};
})();
