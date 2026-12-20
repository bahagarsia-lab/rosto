/* Sprout world: infinite archipelago of photo islands. Every island = the same picture with 142 real plots.
   Tree = {gx,gy,...}; gx=ix*GP+u, gy=iy*GP+v (u,v = plot column/row on that island). */
(function(){
'use strict';
var TT=window.TREES,GP=16,IW=1000,IH=684,PX=1220,PY=900;
var PLOTS=[[104.1,232.5,0,3],[147.1,252.0,0,4],[223.3,291.9,0,6],[262.4,315.2,0,7],[308.6,340.6,0,8],[369.1,361.0,0,9],[54.9,166.4,1,0],[84.8,183.4,1,1],[117.5,200.9,1,2],[151.7,219.1,1,3],[188.9,237.6,1,4],[230.4,256.2,1,5],[269.0,277.7,1,6],[314.4,299.3,1,7],[359.9,321.7,1,8],[413.6,343.6,1,9],[100.2,153.7,2,0],[132.3,169.9,2,1],[164.8,186.9,2,2],[200.8,204.2,2,3],[238.1,222.0,2,4],[277.6,240.8,2,5],[320.5,260.6,2,6],[365.5,280.9,2,7],[414.2,301.8,2,8],[465.0,323.3,2,9],[519.5,345.9,2,10],[576.8,369.1,2,11],[143.5,142.2,3,0],[176.3,157.8,3,1],[210.5,173.8,3,2],[247.2,190.3,3,3],[285.1,207.6,3,4],[325.3,225.5,3,5],[368.4,244.3,3,6],[414.5,263.4,3,7],[462.7,283.4,3,8],[514.3,304.4,3,9],[568.5,326.2,3,10],[625.7,348.3,3,11],[687.0,372.1,3,12],[185.3,131.2,4,0],[219.1,146.0,4,1],[254.0,161.5,4,2],[290.8,177.4,4,3],[329.9,193.9,4,4],[371.2,211.2,4,5],[413.9,229.1,4,6],[459.9,247.6,4,7],[508.0,266.8,4,8],[559.3,287.1,4,9],[613.5,307.7,4,10],[670.8,329.2,4,11],[730.8,351.8,4,12],[221.9,121.7,5,0],[258.6,135.4,5,1],[295.8,149.6,5,2],[333.5,165.2,5,3],[372.2,181.1,5,4],[414.0,197.6,5,5],[457.4,214.9,5,6],[502.8,232.7,5,7],[551.2,251.4,5,8],[601.8,270.8,5,9],[655.2,290.5,5,10],[711.6,310.7,5,11],[770.4,332.5,5,12],[252.7,106.6,6,0],[295.5,125.6,6,1],[336.0,139.0,6,2],[373.1,153.7,6,3],[413.5,168.7,6,4],[454.7,184.7,6,5],[498.0,201.4,6,6],[543.4,218.5,6,7],[591.2,236.3,6,8],[641.6,254.8,6,9],[694.7,273.7,6,10],[750.2,293.4,6,11],[807.5,313.3,6,12],[306.7,102.8,7,0],[374.0,128.4,7,2],[412.7,142.3,7,3],[452.4,157.0,7,4],[493.7,172.5,7,5],[537.1,188.5,7,6],[581.7,205.0,7,7],[629.6,221.7,7,8],[679.6,239.5,7,9],[731.7,257.6,7,10],[785.6,276.1,7,11],[841.7,295.2,7,12],[378.6,105.3,8,1],[410.7,118.6,8,2],[445.7,132.3,8,3],[489.6,146.0,8,4],[531.0,161.0,8,5],[574.2,176.3,8,6],[619.0,191.7,8,7],[665.8,207.8,8,8],[715.1,224.4,8,9],[766.1,241.6,8,10],[819.3,259.3,8,11],[874.0,277.4,8,12],[487.9,120.6,9,3],[567.1,149.8,9,5],[609.8,164.1,9,6],[654.4,179.1,9,7],[700.4,194.3,9,8],[749.0,210.1,9,9],[799.9,226.1,9,10],[852.6,242.9,9,11],[901.7,258.9,9,12],[562.7,126.3,10,4],[602.5,138.7,10,5],[644.0,152.3,10,6],[687.9,166.5,10,7],[733.7,181.2,10,8],[782.0,195.9,10,9],[832.1,211.4,10,10],[884.5,227.4,10,11],[596.1,116.2,11,4],[636.3,127.8,11,5],[677.8,140.7,11,6],[720.5,154.1,11,7],[766.4,168.0,11,8],[814.3,182.0,11,9],[863.7,196.8,11,10],[915.5,212.1,11,11],[632.9,105.5,12,4],[667.0,115.5,12,5],[709.7,129.3,12,6],[752.7,141.9,12,7],[797.7,154.9,12,8],[845.6,168.5,12,9],[894.3,182.7,12,10],[945.4,197.6,12,11],[657.6,93.6,13,4],[784.1,129.9,13,7],[829.0,142.4,13,8],[875.8,155.4,13,9],[924.0,169.0,13,10]];
var W={GP:GP,IW:IW,IH:IH,PX:PX,PY:PY,PLOTS:PLOTS,N:GP*GP};window.WORLD=W;
function fl(a,b){return Math.floor(a/b)}
function key(x,y){return x+','+y}
var PM={};PLOTS.forEach(function(p,i){PM[p[2]+','+p[3]]=i});
/* island position in world pixels (top-left of the picture); rows are staggered */
var TW=104,TH=60;
/* continuous field: every tile (gx,gy) is a diamond, centre at tpos */
function tpos(gx,gy){return[(gx-gy)*TW/2,(gx+gy)*TH/2]}
function tinv(x,y){var a=y/(TH/2),b=x/(TW/2);return[(a+b)/2,(a-b)/2]}
function ipos(ix,iy){var p=tpos(ix*GP+7,iy*GP+7);return[p[0]-0,p[1]-0]}
/* ---- island spiral numbering (home island = 0) ---- */
var SPI=[[0,0]],SPN={'0,0':0},ring=0,seg=[];
function growSpiral(n){
 while(SPI.length<=n){
  if(!seg.length){ring++;var r=ring,i;
   for(i=-r+1;i<=r;i++)seg.push([r,i]);for(i=r-1;i>=-r;i--)seg.push([i,r]);
   for(i=r-1;i>=-r;i--)seg.push([-r,i]);for(i=-r+1;i<=r;i++)seg.push([i,-r])}
  var p=seg.shift();SPN[key(p[0],p[1])]=SPI.length;SPI.push(p)}}
function islandNo(ix,iy){var k=key(ix,iy);if(SPN[k]!==undefined)return SPN[k];
 var m=Math.max(Math.abs(ix),Math.abs(iy)),lim=(2*m+1)*(2*m+1);growSpiral(lim);return SPN[k]}
function islandAt(n){growSpiral(n);return SPI[n]}
/* ---- fill order: from the middle of the island outwards (front first) ---- */
var PLORD=[];(function(){var l=[];for(var u=0;u<GP;u++)for(var v=0;v<GP;v++){var dx=u-7.5,dy=v-7.5;l.push([u,v,dx*dx+dy*dy+TT.hash(u,v)*3])}l.sort(function(a,b){return a[2]-b[2]});PLORD=l.filter(function(a){return !(a[0]>=2&&a[0]<=3&&a[1]>=2&&a[1]<=3)}).map(function(a){return[a[0],a[1]]})})();
function tileInfo(gx,gy){var ix=fl(gx,GP),iy=fl(gy,GP),u=gx-ix*GP,v=gy-iy*GP;
 return{ix:ix,iy:iy,lx:u,ly:v,id:v*GP+u,plot:!(u>=2&&u<=3&&v>=2&&v<=3),on:true}}
function plotXY(gx,gy){return tpos(gx,gy)}
/* ---- data ---- */
var occ={},ver=0;
function spOf(x){return(x.v>=0&&x.v<9)?(x.v|0):Math.abs((+x.t||0)|0)%9}
function rebuild(){occ={};(store.trees||[]).forEach(function(x){if(x.gx!=null)occ[key(x.gx,x.gy)]=x});ver++}
function free(gx,gy){return tileInfo(gx,gy).plot&&!occ[key(gx,gy)]}
function firstFree(){
 for(var n=0;n<100000;n++){var p=islandAt(n),bx=p[0]*GP,by=p[1]*GP;
  for(var i=0;i<PLORD.length;i++){var q=PLORD[i],gx=bx+q[0],gy=by+q[1];if(!occ[key(gx,gy)])return[gx,gy]}}
 return[0,0]}
function pick(){var np=store.nextPlot;if(np&&free(np.gx,np.gy))return[np.gx,np.gy];return firstFree()}
/* Gives every tree a place. Old layouts (v19/v20) are laid out once on the photo islands (store.wv=3), after that coordinates are kept forever. */
function placeAll(){
 var tr=store.trees||[],seen={},need=[],ch=false,fresh=(store.wv!==3);
 if(fresh){tr.forEach(function(x){x.gx=null;x.gy=null});store.nextPlot=null;store.wv=3;ch=true}
 tr.slice().sort(function(a,b){return(a.t||0)-(b.t||0)}).forEach(function(x){
  if(x.gx!=null&&tileInfo(x.gx,x.gy).plot&&!seen[key(x.gx,x.gy)]){seen[key(x.gx,x.gy)]=1}else need.push(x)});
 var tmp={};for(var k in seen)tmp[k]=1;occ=tmp;
 need.forEach(function(x){var p=firstFree();x.gx=p[0];x.gy=p[1];occ[key(p[0],p[1])]=x;ch=true});
 tr.forEach(function(x){var s=spOf(x);if(x.s!==s){x.s=s;ch=true}});
 rebuild();return ch}
function placeNew(x){var p=pick();x.gx=p[0];x.gy=p[1];x.s=spOf(x);occ[key(p[0],p[1])]=x;store.nextPlot=null;ver++;return p}
W.placeAll=placeAll;W.placeNew=placeNew;W.pick=pick;W.spOf=spOf;W.rebuild=rebuild;W.islandNo=islandNo;W.islandAt=islandAt;W.tileInfo=tileInfo;W.free=free;W.key=key;W.ipos=ipos;W.plotXY=plotXY;W.tpos=tpos;W.tinv=tinv;W.TW=TW;W.TH=TH;
W.occ=function(){return occ};W.ver=function(){return ver};W.bump=function(){ver++};
})();
