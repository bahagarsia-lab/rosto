/* Sprout trees: 5 procedurally painted species (no bitmaps). Origin = trunk base, y grows downward, full tree ~110 units tall. */
(function(){
'use strict';
var SP=[
 {id:'apple',name:'Яблоня',emo:'🍎'},
 {id:'sakura',name:'Сакура',emo:'🌸'},
 {id:'spruce',name:'Ель',emo:'🌲'},
 {id:'palm',name:'Пальма',emo:'🥥'},
 {id:'oak',name:'Дуб',emo:'🌳'}
];
var OLDMAP=[0,3,0,1,4,0,3,4,2];
function hash(a,b){var h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function sm(x){x=clamp(x,0,1);return x*x*(3-2*x)}
function back(x){x=clamp(x,0,1);var c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function mix(a,b,t){var x=rgb(a),y=rgb(b);return'rgb('+Math.round(x[0]+(y[0]-x[0])*t)+','+Math.round(x[1]+(y[1]-x[1])*t)+','+Math.round(x[2]+(y[2]-x[2])*t)+')'}
/* shaded sphere-like blob: light from upper-left */
function blob(c,x,y,r,hi,mid,lo,a){
 if(r<.3)return;
 var g=c.createRadialGradient(x-r*.38,y-r*.42,r*.08,x,y,r*1.05);
 g.addColorStop(0,hi);g.addColorStop(.5,mid);g.addColorStop(1,lo);
 c.globalAlpha=a==null?1:a;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.2832);c.fill();c.globalAlpha=1}
function dots(c,seed,cx,cy,rad,n,col,sz){
 c.fillStyle=col;
 for(var i=0;i<n;i++){var a=hash(seed,i)*6.283,d=Math.sqrt(hash(seed+7,i))*rad;
  c.beginPath();c.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.9,sz*(.6+hash(seed+3,i)*.8),0,6.2832);c.fill()}}
function trunk(c,x0,y0,x1,y1,w0,w1,col1,col2){
 var g=c.createLinearGradient(x0-w0,0,x0+w0,0);g.addColorStop(0,col1);g.addColorStop(1,col2);
 c.fillStyle=g;c.beginPath();c.moveTo(x0-w0/2,y0);
 c.quadraticCurveTo((x0+x1)/2-w0*.4,(y0+y1)/2,x1-w1/2,y1);c.lineTo(x1+w1/2,y1);
 c.quadraticCurveTo((x0+x1)/2+w0*.4,(y0+y1)/2,x0+w0/2,y0);c.closePath();c.fill()}
function branch(c,x0,y0,x1,y1,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,Math.min(y0,y1)-3,x1,y1);c.stroke()}
var PAL={
 s:{apple:['#b6f27a','#5cbf48','#2c7d3c'],sakura:['#ffe3ee','#ffa8c8','#e0689a'],spruce:['#58b57e','#2c8159','#16503a'],palm:['#9be86a','#44b13e','#1f7a35'],oak:['#8fdc6a','#3d9a3f','#1d6330']},
 w:{apple:['#f3fbff','#a9cfc2','#5c8a87'],sakura:['#ffffff','#e8d3e4','#a98aa8'],spruce:['#e9f6ff','#7fb3a0','#2f6a60'],palm:['#e6f7e4','#78b08a','#33705a'],oak:['#eef7ff','#8fb8a5','#3f7468']}
};
/* layer: 0 all, 1 trunk only, 2 crown only. g growth 0..1, f fruit 0..1, o:{w:winter,dead,t:time,live,seed}. */
function paint(c,sp,g,f,o,layer){
 o=o||{};var seed=o.seed||1,W=o.w?'w':'s',P=PAL[W][SP[sp].id],T=o.t||0,L=!!o.live;
 var drT=layer!==2,drC=layer!==1;
 var tcol1=o.dead?'#8a7d70':'#a56a3a',tcol2=o.dead?'#5c5249':'#6b4125';
 function tw(i,k){return L?Math.sin(T*2.1+i*1.7+seed)*k:0}
 if(g<.16){ /* seed mound + two tiny leaves */
  if(!drT)return;var k=g/.16;
  blob(c,0,-2,7,'#a1733f','#6b4526','#3e2814');
  if(o.dead){c.strokeStyle='#8a7560';c.lineWidth=2;c.beginPath();c.moveTo(0,-6);c.lineTo(2,-12);c.stroke();return}
  var s=back(k)*1;c.save();c.translate(0,-6);c.scale(s,s);
  c.strokeStyle='#4aa83d';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(0,-8);c.stroke();
  c.fillStyle='#7fe27a';c.beginPath();c.ellipse(-5,-9,5.5,2.8,-.5,0,6.283);c.fill();
  c.beginPath();c.ellipse(5,-10,5.5,2.8,.5,0,6.283);c.fill();c.restore();return}
 var gg=(g-.16)/.84,H=18+92*sm(gg)*(sp===2?1:1);
 if(o.dead){gg=Math.min(gg,.8)}
 var cs=sm((gg-.22)/.7);                     /* crown scale */
 if(sp===0||sp===4){ /* apple (0) and oak (4): round crowns */
  var oak=sp===4,tw0=oak?11:7,th=H*(oak?.5:.46),tk=sm(gg*1.6);
  if(drT){
   trunk(c,0,0,0,-th*tk,tw0*(.5+.5*tk),tw0*.6,tcol1,tcol2);
   if(oak){c.fillStyle=tcol2;c.beginPath();c.moveTo(-tw0*.8,0);c.quadraticCurveTo(-3,-6,-2,-12);c.lineTo(2,-12);c.quadraticCurveTo(3,-6,tw0*.8,0);c.fill()}
   if(cs>.3){branch(c,0,-th*.8,-13*cs,-th-8*cs,4,tcol2);branch(c,0,-th*.75,13*cs,-th-6*cs,4,tcol2)}
   if(o.dead){branch(c,0,-th*.9,-16,-th-18,3,tcol2);branch(c,0,-th*.9,15,-th-14,3,tcol2);branch(c,-10,-th-9,-18,-th-6,2,tcol2);return}
  }
  if(drC&&!o.dead&&cs>0){
   var R=(oak?34:28)*cs,cy=-th-R*.45;
   c.save();c.translate(0,-th*.8);c.rotate(tw(0,.018));c.translate(0,th*.8);
   var B=oak?[[-.62,.38,.62],[.62,.34,.62],[0,.5,.7],[-.5,-.2,.66],[.52,-.25,.66],[0,-.5,.74],[-.2,-.05,.7]]:[[-.55,.35,.6],[.55,.3,.6],[0,.42,.64],[-.42,-.18,.62],[.45,-.22,.62],[0,-.48,.7],[0,-.05,.66]];
   for(var i=0;i<B.length;i++){var ap=back((cs*1.2-i*.07)*1.4);if(ap<=0)continue;
    var bx=B[i][0]*R+tw(i,.9),by=B[i][1]*R+tw(i+3,.7);blob(c,bx,cy+by,B[i][2]*R*ap,P[0],P[1],P[2])}
   dots(c,seed,0,cy,R*.95,oak?26:20,'rgba(255,255,255,.22)',1.6);dots(c,seed+5,2,cy+R*.2,R*.9,14,'rgba(0,40,10,.18)',1.8);
   if(f>0){var n=Math.round(f*(oak?9:8));for(var j=0;j<n;j++){
     var a=hash(seed,j+40)*6.283,d=.35+hash(seed,j+80)*.55,fx=Math.cos(a)*R*d*1.05,fy=cy+Math.sin(a)*R*d*.8+R*.15,fr=oak?2.1:3.3;
     if(o.live){fr*=back((f*1.4)-j*.06)}
     if(oak)blob(c,fx,fy,fr,'#e8c27a','#b27a34','#6b4120');else{blob(c,fx,fy,fr,'#ffb0a0','#e0332b','#8e1212');c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(fx-fr*.35,fy-fr*.4,fr*.3,0,6.283);c.fill()}}}
   if(o.w){blob(c,0,cy-R*.62,R*.55,'#ffffff','#f3fbff','#cfe4f5',.95);blob(c,-R*.5,cy-R*.3,R*.3,'#ffffff','#f3fbff','#cfe4f5',.9);blob(c,R*.5,cy-R*.33,R*.3,'#ffffff','#f3fbff','#cfe4f5',.9)}
   c.restore()}
  return}
 if(sp===1){ /* sakura: curved trunk, airy pink crown, hanging petals */
  var th2=H*.5,tk2=sm(gg*1.6);
  if(drT){trunk(c,0,0,-3,-th2*tk2,8*(.5+.5*tk2),4,tcol1,tcol2);
   if(cs>.25){branch(c,-2,-th2*.7,-18*cs,-th2-6*cs,3.4,tcol2);branch(c,-2,-th2*.8,16*cs,-th2-9*cs,3.4,tcol2)}
   if(o.dead){branch(c,-3,-th2,-17,-th2-16,2.6,tcol2);branch(c,-3,-th2,15,-th2-12,2.6,tcol2);return}}
  if(drC&&!o.dead&&cs>0){var R2=31*cs,cy2=-th2-R2*.42;
   c.save();c.translate(0,-th2*.8);c.rotate(tw(1,.022));c.translate(0,th2*.8);
   var B2=[[-.7,.3,.55],[.7,.25,.55],[0,.45,.6],[-.5,-.25,.6],[.55,-.28,.58],[0,-.52,.64],[-.2,.0,.62],[.25,.05,.6]];
   for(var k=0;k<B2.length;k++){var ap2=back((cs*1.2-k*.06)*1.4);if(ap2<=0)continue;
    blob(c,B2[k][0]*R2+tw(k,1.1),cy2+B2[k][1]*R2+tw(k+2,.8),B2[k][2]*R2*ap2,P[0],P[1],P[2],.96)}
   dots(c,seed,0,cy2,R2,28,'rgba(255,255,255,.55)',1.5);dots(c,seed+9,0,cy2+4,R2*.95,18,'rgba(190,60,110,.28)',1.6);
   var np=Math.round(6+f*10);c.fillStyle='rgba(255,240,246,.9)';
   for(var q=0;q<np;q++){var px=(hash(seed,q+11)-.5)*R2*2.1,py=cy2+R2*.55+hash(seed,q+21)*R2*.5+(L?((T*14+q*9)%30)*.35:0);c.beginPath();c.ellipse(px,py,2.2,1.3,q,0,6.283);c.fill()}
   if(o.w){blob(c,0,cy2-R2*.6,R2*.5,'#ffffff','#f7fbff','#d6e6f2',.95)}
   c.restore()}
  return}
 if(sp===2){ /* spruce: stacked tiers */
  var tk3=sm(gg*1.5),tiers=5;
  if(drT){trunk(c,0,0,0,-14*tk3,8,6,tcol1,tcol2);if(o.dead){branch(c,0,-14,-12,-34,2.6,tcol2);branch(c,0,-20,11,-44,2.6,tcol2);branch(c,0,-30,-9,-58,2.4,tcol2);return}}
  if(drC&&!o.dead&&cs>0){
   c.save();c.translate(0,-14);c.rotate(tw(2,.03));c.translate(0,14);
   for(var t=0;t<tiers;t++){var ap3=back((cs*1.25-t*.1)*1.6);if(ap3<=0)continue;
    var yb=-14-t*17*cs,wd=(34-t*5.6)*cs*ap3,hh=26*cs*ap3,sw=tw(t,1.6);
    var gr=c.createLinearGradient(-wd,0,wd,0);gr.addColorStop(0,P[1]);gr.addColorStop(.45,P[0]);gr.addColorStop(1,P[2]);
    c.fillStyle=gr;c.beginPath();c.moveTo(sw*.6,yb-hh);c.lineTo(wd+sw,yb);
    c.quadraticCurveTo(wd*.5,yb+6*cs,0,yb+4*cs);c.quadraticCurveTo(-wd*.5,yb+6*cs,-wd+sw,yb);c.closePath();c.fill();
    c.fillStyle='rgba(0,30,20,.22)';c.beginPath();c.moveTo(0,yb+4*cs);c.quadraticCurveTo(wd*.5,yb+6*cs,wd+sw,yb);c.lineTo(sw*.3,yb-hh*.4);c.closePath();c.fill();
    if(o.w){c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.moveTo(sw*.6,yb-hh);c.lineTo(wd*.62+sw,yb-hh*.38);c.quadraticCurveTo(wd*.3,yb-hh*.2,0,yb-hh*.3);c.quadraticCurveTo(-wd*.3,yb-hh*.2,-wd*.62+sw,yb-hh*.38);c.closePath();c.fill()}}
   if(f>0){var nc=Math.round(f*6);for(var m=0;m<nc;m++){var ty=-24-hash(seed,m)*60*cs,tx=(hash(seed,m+9)-.5)*40*cs*(1-(-ty-24)/90);blob(c,tx,ty,2.6,'#c9965a','#8a5a2c','#4e2e14')}}
   c.restore()}
  return}
 /* palm */
 var th4=H*.82,tk4=sm(gg*1.5),cx4=9*tk4;
 if(drT){
  var gt=c.createLinearGradient(-5,0,5,0);gt.addColorStop(0,'#b98a52');gt.addColorStop(1,'#6e4a26');
  c.strokeStyle=o.dead?'#6f6254':gt;c.lineWidth=7*(.6+.4*tk4);c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-4,-th4*.5*tk4,cx4,-th4*tk4);c.stroke();
  c.strokeStyle='rgba(60,35,15,.35)';c.lineWidth=1.4;
  for(var r=1;r<9;r++){var u=r/9,xx=cx4*u*u-4*u*(1-u)*2,yy=-th4*tk4*u;c.beginPath();c.moveTo(xx-3.4,yy);c.lineTo(xx+3.4,yy-1);c.stroke()}
  if(o.dead)return}
 if(drC&&!o.dead&&cs>0){
  c.save();c.translate(cx4,-th4*tk4);c.rotate(tw(3,.03));
  var FN=7;for(var fi=0;fi<FN;fi++){var ap4=back((cs*1.25-fi*.05)*1.5);if(ap4<=0)continue;
   var ang=-1.5+(fi/(FN-1)-.5)*3.5+tw(fi,.07),len=(34+hash(seed,fi)*6)*cs*ap4;
   c.save();c.rotate(ang);var lg=c.createLinearGradient(0,0,len,0);lg.addColorStop(0,P[2]);lg.addColorStop(.5,P[1]);lg.addColorStop(1,P[0]);
   c.fillStyle=lg;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.5,-len*.34,len,len*.2);c.quadraticCurveTo(len*.5,-len*.05,0,3);c.closePath();c.fill();
   c.strokeStyle='rgba(0,50,10,.3)';c.lineWidth=1;c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(len*.5,-len*.18,len,len*.2);c.stroke();c.restore()}
  if(f>0){var nn=Math.round(2+f*3);for(var k5=0;k5<nn;k5++)blob(c,(k5-nn/2)*3.6+2,4+(k5%2)*2,4,'#c79a62','#7a5129','#3c2410')}
  if(o.w){blob(c,0,-2,6,'#fff','#f4fbff','#d6e6f2',.9)}
  c.restore()}
}
/* sprite cache: key -> {t:canvas|null(trunk), c:canvas(crown)} baked at scale 2 */
var URLC={},CACHE={},BW=150,BH=170,SC=2;
function bake(sp,f,w,dead,seed){
 var key=sp+'|'+(f>0?1:0)+'|'+(w?1:0)+'|'+(dead?1:0)+'|'+(seed%4);
 if(CACHE[key])return CACHE[key];
 function mk(layer){var cv=document.createElement('canvas');cv.width=BW*SC;cv.height=BH*SC;var c=cv.getContext('2d');c.scale(SC,SC);c.translate(BW/2,BH-8);
  paint(c,sp,1,f>0?1:0,{w:w,dead:dead,seed:seed%4+1},layer);return cv}
 return CACHE[key]={t:mk(1),c:mk(2),w:BW,h:BH,ox:BW/2,oy:BH-8}}
window.TREES={SP:SP,OLDMAP:OLDMAP,paint:paint,bake:bake,hash:hash,sm:sm,back:back,clamp:clamp,BW:BW,BH:BH,
  url:function(sp,w,dead){var uk=sp+(w?'w':'s')+(dead?'d':'');if(URLC[uk])return URLC[uk];var s=bake(sp,1,w,dead,1),cv=document.createElement('canvas');cv.width=BW*SC;cv.height=BH*SC;var c=cv.getContext('2d');c.drawImage(s.t,0,0);c.drawImage(s.c,0,0);return URLC[uk]=cv.toDataURL('image/png')}};
})();
