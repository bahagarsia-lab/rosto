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
 var ax=w/2,ay=h*.9,dx=x-ax*k,dy=y-ay*k,ph=(o.seed||0)*6.283,amp=(o.amp==null?1:o.amp);
 var n=o.strips==null?9:o.strips;
 if(n<2||o.dead||amp<=0){c.drawImage(im,dx,dy,w*k,h*k);return true}
 var yb=h*BEND[sp];
 c.drawImage(im,0,yb,w,h-yb,dx,dy+yb*k,w*k,(h-yb)*k);
 var sh=yb/n,wind=Math.sin(t*1.25+ph)*.7+Math.sin(t*2.6+ph*1.9)*.3+Math.sin(t*.45+ph*.5)*.25;
 for(var i=n-1;i>=0;i--){
  var y0=i*sh,f=1-(y0+sh*.5)/yb;
  var off=(wind*7*f*f+Math.sin(t*3.3+ph+f*5)*1.1*f)*amp;
  var sw=w*(1+Math.sin(t*1.9+ph+i*.7)*.012*f*amp);
  c.drawImage(im,0,y0,w,sh+1.2,dx+(w-sw)/2*k+off*k,dy+y0*k,sw*k,(sh+1.2)*k)}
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
window.TREES={SP:SP,hash:hash,sm:sm,back:back,clamp:clamp,img:img,ready:ready,sprout:sprout,draw:draw,grow:grow,url:url,dead:dead};
})();
