/* Sprout world: infinite isometric archipelago. Tree = {gx,gy,s,...}; plot (gx,gy) is a global integer tile.
   Island pitch P=10 tiles: 8x8 island + 2 tile gap (bridges). Plots = inner 6x6 of every island. */
(function(){
'use strict';
var S=8,G=3,PT=S+G,TW=64,TH=32,CLH=44,TT=window.TREES;
var W={S:S,PT:PT};window.WORLD=W;
function fl(a,b){return Math.floor(a/b)}
function key(x,y){return x+','+y}
function wx(gx,gy){return(gx-gy)*TW/2}
function wy(gx,gy){return(gx+gy)*TH/2}
/* ---- island spiral numbering (home island = 0) ---- */
var SPI=[[0,0]],SPN={'0,0':0},ring=0,seg=[];
function growSpiral(n){
 while(SPI.length<=n){
  if(!seg.length){ring++;var r=ring,i;
   for(i=-r+1;i<=r;i++)seg.push([r,i]);        /* right column going down */
   for(i=r-1;i>=-r;i--)seg.push([i,r]);        /* bottom row going left */
   for(i=r-1;i>=-r;i--)seg.push([-r,i]);       /* left column going up */
   for(i=-r+1;i<=r;i++)seg.push([i,-r]);       /* top row going right */
   }
  var p=seg.shift();SPN[key(p[0],p[1])]=SPI.length;SPI.push(p)}}
function islandNo(ix,iy){var k=key(ix,iy);if(SPN[k]!==undefined)return SPN[k];
 var m=Math.max(Math.abs(ix),Math.abs(iy)),lim=(2*m+1)*(2*m+1);growSpiral(lim);return SPN[k]}
function islandAt(n){growSpiral(n);return SPI[n]}
/* ---- plots inside an island, inside-out order ---- */
var PLORD=(function(){var a=[];for(var lx=1;lx<=S-2;lx++)for(var ly=1;ly<=S-2;ly++){var dx=lx-3.5,dy=ly-3.5;a.push([lx,ly,dx*dx+dy*dy+TT.hash(lx,ly)*.9])}
 a.sort(function(p,q){return p[2]-q[2]});return a})();
function tileInfo(gx,gy){var ix=fl(gx,PT),iy=fl(gy,PT),lx=gx-ix*PT,ly=gy-iy*PT;
 return{ix:ix,iy:iy,lx:lx,ly:ly,on:lx>=0&&lx<S&&ly>=0&&ly<S,plot:lx>=1&&lx<=S-2&&ly>=1&&ly<=S-2}}
/* ---- data ---- */
var occ={},ver=0;
function spOf(x){return(x.s>=0&&x.s<5)?(x.s|0):TT.OLDMAP[(window.tv?window.tv(x):0)]}
function rebuild(){occ={};(store.trees||[]).forEach(function(x){if(x.gx!=null)occ[key(x.gx,x.gy)]=x});ver++}
function free(gx,gy){var t=tileInfo(gx,gy);return t.plot&&!occ[key(gx,gy)]}
function firstFree(){
 for(var n=0;n<100000;n++){var p=islandAt(n),ox=p[0]*PT,oy=p[1]*PT;
  for(var i=0;i<PLORD.length;i++){var gx=ox+PLORD[i][0],gy=oy+PLORD[i][1];if(!occ[key(gx,gy)])return[gx,gy]}}
 return[0,0]}
function pick(){var np=store.nextPlot;if(np&&free(np.gx,np.gy))return[np.gx,np.gy];return firstFree()}
/* assigns coordinates to every tree that has none (old v19 data) or collides; keeps existing coordinates intact */
function placeAll(){
 var tr=store.trees||[],seen={},need=[],ch=false;
 tr.slice().sort(function(a,b){return(a.t||0)-(b.t||0)}).forEach(function(x){
  if(x.gx!=null&&tileInfo(x.gx,x.gy).plot&&!seen[key(x.gx,x.gy)]){seen[key(x.gx,x.gy)]=1}else need.push(x)});
 var tmp={};for(var k in seen)tmp[k]=1;occ=tmp;
 need.forEach(function(x){var p=firstFree();x.gx=p[0];x.gy=p[1];occ[key(p[0],p[1])]=x;ch=true});
 tr.forEach(function(x){if(x.s==null||!(x.s>=0&&x.s<5)){x.s=spOf(x);ch=true}});
 rebuild();return ch}
function placeNew(x){var p=pick();x.gx=p[0];x.gy=p[1];if(x.s==null)x.s=spOf(x);occ[key(p[0],p[1])]=x;store.nextPlot=null;ver++;return p}
W.placeAll=placeAll;W.placeNew=placeNew;W.pick=pick;W.spOf=spOf;W.rebuild=rebuild;W.islandNo=islandNo;W.islandAt=islandAt;W.tileInfo=tileInfo;W.free=free;W.key=key;
W.occ=function(){return occ};W.ver=function(){return ver};W.bump=function(){ver++};
W.wx=wx;W.wy=wy;W.TW=TW;W.TH=TH;W.CLH=CLH;W.S=S;W.G=G;
})();
