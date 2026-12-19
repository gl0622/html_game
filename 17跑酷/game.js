"use strict";
(function(){
var NSVG="http://www.w3.org/2000/svg";
var VIEW_W=960,VIEW_H=540,WORLD_W=7200,GOAL_X=6100,GY=470;
var GRAV=2300,MOVE=330,JUMP_V=-800,DJ_V=-720,DASH_SPD=820,DASH_T=.16,DASH_CD=.9,BSPD=640;

var AudioFX=(function(){
 var ctx=null,enabled=true,masterGain=null;
 function ensure(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();masterGain=ctx.createGain();masterGain.gain.value=.35;masterGain.connect(ctx.destination);}}
 function tone(freq,type,dur,vol,slide){ensure();if(!enabled)return;var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;if(slide){o.frequency.exponentialRampToValueAtTime(freq*slide,ctx.currentTime+dur);}g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+dur);o.connect(g);g.connect(masterGain);o.start();o.stop(ctx.currentTime+dur);}
 function noise(dur,vol,filter){ensure();if(!enabled)return;var buf=ctx.createBuffer(1,ctx.sampleRate*dur,ctx.sampleRate),d=buf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;var src=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();src.buffer=buf;f.type=filter||"lowpass";f.frequency.value=2000;f.Q.value=1;g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+dur);src.connect(f);f.connect(g);g.connect(masterGain);src.start();src.stop(ctx.currentTime+dur);}
 return{
  jump:function(){tone(420,"square",.09,.12,.6);tone(280,"sine",.06,.06,1.3);},
  doubleJump:function(){tone(560,"square",.07,.1,.55);tone(380,"sine",.05,.05,1.4);},
  dash:function(){tone(180,"sawtooth",.04,.15,.3);noise(.07,.06,"highpass");},
  shoot:function(){tone(880,"square",.04,.08,.45);tone(1400,"sine",.03,.04,1.8);},
  hit:function(){tone(160,"sawtooth",.1,.18,.25);noise(.08,.1,"bandpass");},
  enemyHit:function(){tone(320,"square",.06,.1,.4);},
  enemyKill:function(){tone(220,"triangle",.12,.15,.5);tone(120,"sine",.08,.08,.4);},
  bossHit:function(){tone(110,"sawtooth",.15,.2,.35);noise(.1,.08,"lowpass");},
  bossDeath:function(){for(var i=0;i<6;i++)setTimeout(function(o){tone(90+o*40,"triangle",.35,.12,.6);},i*60,i);noise(.8,.12,"lowpass");},
  pickupGem:function(){tone(1040,"sine",.08,.1,1.6);tone(1320,"sine",.06,.06,1.8);},
  pickupHeart:function(){tone(520,"sine",.12,.14,1.5);tone(780,"sine",.08,.08,1.7);},
  pickupPower:function(){tone(660,"triangle",.1,.12,1.4);tone(990,"sine",.07,.07,1.9);},
  gameOver:function(){tone(200,"sawtooth",.4,.18,.3);tone(100,"sawtooth",.6,.1,.25);},
  victory:function(){[660,880,990,1320,1520].forEach(function(f,i){setTimeout(function(){tone(f,"sine",.3,.12,1);},i*110);});noise(.3,.04,"lowpass");},
  land:function(){tone(140,"sine",.05,.08,1.2);},
  setEnabled:function(v){enabled=v;if(ctx&&ctx.state==="suspended")ctx.resume();}
 };
})();

function el(tag,attrs,parent){var n=document.createElementNS(NSVG,tag);if(attrs)for(var k in attrs)n.setAttribute(k,attrs[k]);if(parent)parent.appendChild(n);return n;}
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function rnd(a,b){return a+Math.random()*(b-a);}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)];}
function aabb(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}

var $=function(id){return document.getElementById(id);};
var sky=$("sky"),far=$("layerFar"),mid=$("layerMid");
var world=$("world"),gPlat=$("gPlat"),gObs=$("gObs"),gItems=$("gItems"),gEnemies=$("gEnemies"),gBullets=$("gBullets"),gBoss=$("gBoss"),gPlayer=$("gPlayer"),gFx=$("gFx");
var ovMenu=$("ovMenu"),ovPause=$("ovPause"),ovOver=$("ovOver"),ovWin=$("ovWin");

var STAGE1_ENEMIES=[];
[[520,900],[1620,2120],[2760,3230],[3650],[4230,4720,5120],[5600,5920]].forEach(function(g){
 g.forEach(function(x){STAGE1_ENEMIES.push(["walker",x]);});
});
[[760,300],[1470,280],[2320,300],[3060,270],[3560,300],[4420,280],[4970,300],[5770,270]].forEach(function(d){
 STAGE1_ENEMIES.push(["drone",d[0],d[1]]);
});
[2870,3790,4650,5570,6060].forEach(function(x){STAGE1_ENEMIES.push(["turret",x]);});

var STAGE2_ENEMIES=[];
[450,820,1420,1900,2620,3100,3900,4400,5150,5520,5980].forEach(function(x){STAGE2_ENEMIES.push(["roller",x]);});
[[750,225],[1200,215],[2150,235],[2850,215],[3450,235],[4120,215],[4750,225],[5320,215],[5760,230]].forEach(function(d){
 STAGE2_ENEMIES.push(["bat",d[0],d[1]]);
});
[2520,3380,4540,5380,6020].forEach(function(x){STAGE2_ENEMIES.push(["mortar",x]);});

var STAGE3_ENEMIES=[];
[530,1300,2420,2960,3720,4940,5220,6010].forEach(function(x){STAGE3_ENEMIES.push(["hopper",x]);});
[[860,235],[1560,220],[2200,210],[3180,225],[4020,215],[4680,210],[5460,225]].forEach(function(d){
 STAGE3_ENEMIES.push(["prism",d[0],d[1]]);
});
[1940,3210,4410,5640].forEach(function(x){STAGE3_ENEMIES.push(["cryo_spire",x]);});

var STAGE3_OBSTACLES=[
 ["ice_wall",420,74,true],["ice_wall",1640,82,false],["ice_wall",2860,78,true],["ice_wall",4120,86,false],["ice_wall",5360,76,true],
 ["ice_spike",650,76],["ice_spike",1420,80],["ice_spike",2540,84],["ice_spike",3860,84],["ice_spike",5060,84],
 ["cryo_gate",1840,0],["cryo_gate",3080,1.1],["cryo_gate",4320,.5],["cryo_gate",5540,1.7],
 ["move_plat",1005,385,110,65,0,1.4],["move_plat",2720,330,105,0,55,1.7],["move_plat",3440,335,110,75,0,1.6],["move_plat",5770,375,110,55,0,1.5]
];

var STAGES=[
 {
  id:0,theme:"neon",name:"STAGE 1 — 霓虹都市",
  accent:"#3fe0ff",hudColor:"#9fb4ff",
  bossName:"守衛者 MK-II",bossKind:"mech",bossHp:46,bossColor:"#ff2e88",bossLabelColor:"#ff7ba9",
  segs:[[0,1250],[1390,1080],[2630,1300],[4110,1150],[5440,1760]],
  floats:[[1265,380,110],[2495,390,110],[3945,400,80],[4040,350,80],[5285,385,130],
   [700,360,120],[950,300,110],[1700,370,130],[1950,310,120],[2200,370,130],
   [2900,360,120],[3150,300,120],[3400,365,130],[4300,370,120],[4560,315,110],
   [4800,370,120],[5700,360,120],[5950,305,120]],
  items:[
   ["gem",760,320],["gem",990,262],["power",1980,272],["gem",1760,332],["gem",2260,332],
   ["heart",2690,428],["gem",2960,322],["gem",3210,262],["heart",3430,327],["gem",3660,430],
   ["power",4590,277],["gem",4360,332],["gem",4860,332],["heart",4830,430],["gem",5760,322],
   ["gem",6010,267],["heart",6520,428]
  ],
  enemies:STAGE1_ENEMIES
 },
 {
  id:1,theme:"magma",name:"STAGE 2 — 熔岩要塞",
  accent:"#ff6a2b",hudColor:"#ffab73",
  bossName:"赤焰飛龍 Ω",bossKind:"dragon",bossHp:60,bossColor:"#ff5522",bossLabelColor:"#ffab73",
  segs:[[0,1080],[1260,960],[2410,1120],[3720,980],[4900,820],[5900,1300]],
  floats:[[1115,390,110],[2260,380,115],[3555,395,85],[3645,345,85],[4745,385,115],[5755,380,110],
   [620,365,120],[850,300,115],[1480,370,120],[1740,305,120],[2010,365,115],
   [2660,365,120],[2930,295,125],[3220,360,120],[3930,370,120],[4200,305,115],[4460,365,120],
   [5120,360,125],[5400,300,120],[6330,360,130],[6600,285,130],[6870,360,130]],
  items:[
   ["gem",680,325],["gem",905,260],["power",1800,265],["gem",1540,330],["gem",2065,325],
   ["heart",2480,428],["gem",2720,325],["gem",2990,255],["heart",3280,320],["gem",3685,305],
   ["power",4255,265],["gem",3990,330],["gem",4520,325],["heart",5000,428],["gem",5180,320],
   ["gem",5460,260],["heart",6050,428]
  ],
  enemies:STAGE2_ENEMIES
 },
 {
  id:2,theme:"cryo",name:"STAGE 3 — 極光凍原",
  accent:"#3dffca",hudColor:"#7ef9ff",
  bossName:"極光晶核 Σ",bossKind:"matrix",bossHp:74,bossColor:"#3dffca",bossLabelColor:"#a8ffea",
  segs:[[0,960],[1220,820],[2340,940],[3620,880],[4860,860],[5960,1240]],
  floats:[[820,355,110],[1400,355,120],[1680,290,115],[2070,370,95],[2210,315,95],
   [2940,315,115],[3310,380,90],[3920,340,120],[4180,285,115],[4520,385,95],
   [4655,325,100],[4785,380,90],[5160,345,120],[6300,345,125],[6610,385,130],[6925,345,125]],
  items:[
   ["gem",480,390],["gem",875,315],["gem",1460,315],["power",1730,250],["gem",2115,330],["gem",2255,275],
   ["heart",2470,428],["gem",2995,275],["gem",3355,340],["heart",3690,428],["gem",3980,300],["power",4235,245],
   ["gem",4565,345],["gem",4705,285],["heart",4910,428],["gem",5220,305],["gem",5415,390],["heart",6060,428]
  ],
  enemies:STAGE3_ENEMIES,
  obstacles:STAGE3_OBSTACLES
 }
];

var PLATS=[],obstacles=[];
var bgAnim={t:0,beams:[],cars:[],signs:[],beacons:[],embers:[],windows:[],flames:[],rotors:[]};
var G={
 state:"MENU",prev:"MENU",stage:0,score:0,time:0,camX:0,shakeT:0,
 keys:{},jumpQ:false,dashQ:false,bossOn:false,winT:-1,sweep:false
};
var player=null,enemies=[],bullets=[],items=[],parts=[],boss=null;

function curStage(){return STAGES[G.stage];}

function buildSky(theme){
 if(theme==="cryo"){
  el("rect",{x:0,y:0,width:VIEW_W,height:VIEW_H,fill:"url(#skyGrad3)"},sky);
  el("rect",{x:0,y:270,width:VIEW_W,height:270,fill:"url(#iceGlow3)"},sky);
  el("path",{d:"M-40 160 Q180 85 380 140 T760 110 T1000 155 L1000 220 Q760 175 380 205 T-40 225 Z",fill:"url(#auroraGrad3)",opacity:.32},sky);
  el("path",{d:"M-20 95 Q240 165 480 95 T980 120 L980 168 Q480 140 240 205 T-20 145 Z",fill:"url(#auroraGrad3)",opacity:.24},sky);
  el("path",{d:"M60 225 Q320 185 590 230 T980 190 L980 230 Q590 265 320 220 T60 260 Z",fill:"url(#auroraGrad3)",opacity:.16},sky);
  el("circle",{cx:185,cy:120,r:56,fill:"#a8ffea",opacity:.12},sky);
  el("circle",{cx:185,cy:120,r:34,fill:"#e8ffff",opacity:.88},sky);
  el("circle",{cx:199,cy:112,r:30,fill:"#051a24"},sky);
  for(var c=0;c<78;c++){
   el("circle",{cx:rnd(0,VIEW_W),cy:rnd(12,440),r:rnd(.7,2.1),fill:pick(["#e0ffff","#7ef9ff","#a8ffea","#ffffff"]),opacity:rnd(.25,.85)},sky);
  }
  return;
 }
 if(theme==="magma"){
  el("rect",{x:0,y:0,width:VIEW_W,height:VIEW_H,fill:"url(#skyGrad2)"},sky);
  el("path",{d:"M-30 92 Q190 54 410 105 T820 82 T990 112 L990 160 Q820 135 410 155 T-30 142 Z",fill:"#2a0810",opacity:.46},sky);
  el("path",{d:"M10 168 Q270 130 510 176 T980 150 L980 202 Q510 218 270 185 T10 208 Z",fill:"#3b0b14",opacity:.38},sky);
  el("path",{d:"M-20 142 Q260 185 520 155 T990 182",fill:"none",stroke:"#ff5a1f","stroke-width":1.6,opacity:.26},sky);
  el("circle",{cx:735,cy:245,r:185,fill:"url(#eclipseHalo2)"},sky);
  var corona=el("g",null,sky);
  for(var cr=0;cr<12;cr++){
   var ca=cr*Math.PI/6,c1=ca-.08,c2=ca+.08;
   el("polygon",{points:(735+Math.cos(c1)*98).toFixed(1)+","+(245+Math.sin(c1)*98).toFixed(1)+" "+(735+Math.cos(ca)*146).toFixed(1)+","+(245+Math.sin(ca)*146).toFixed(1)+" "+(735+Math.cos(c2)*98).toFixed(1)+","+(245+Math.sin(c2)*98).toFixed(1),fill:"#ff8a24",opacity:.48},corona);
  }
  bgAnim.rotors.push({node:corona,cx:735,cy:245,spd:9});
  el("circle",{cx:735,cy:245,r:108,fill:"url(#coreGrad2)",opacity:.94},sky);
  el("circle",{cx:735,cy:245,r:66,fill:"#24070d",opacity:.9},sky);
  for(var s=0;s<4;s++){
   el("rect",{x:580,y:198+s*28,width:310,height:7+s*2,rx:3.5,fill:"#360a13",opacity:.78},sky);
  }
  [[190,530,-11,.42,0,7],[520,530,9,.36,2.1,8],[810,530,-13,.48,4.1,6]].forEach(function(bm){
   var px=bm[0],py=bm[1];
   var bn=el("polygon",{points:(px-12)+","+py+" "+(px-64)+",40 "+(px+64)+",40 "+(px+12)+","+py,fill:"url(#heatHaze2)",opacity:.42,transform:"rotate("+bm[2]+" "+px+" "+py+")"},sky);
   bgAnim.beams.push({node:bn,px:px,py:py,base:bm[2],spd:bm[3],ph:bm[4],amp:bm[5]});
  });
  for(var i=0;i<35;i++){
   el("circle",{cx:rnd(0,VIEW_W),cy:rnd(30,450),r:rnd(.7,1.8),fill:pick(["#ffb347","#ff6a2b","#ff3b1f"]),opacity:rnd(.22,.62)},sky);
  }
  for(var em=0;em<28;em++){
   var ex=rnd(10,VIEW_W-10),ey=rnd(20,520),er=rnd(1.1,2.6);
   var ec=el("circle",{cx:0,cy:0,r:er,fill:pick(["#fff6b3","#ffd23f","#ff7a2b","#ff3b1f"]),opacity:rnd(.55,.95),transform:"translate("+ex.toFixed(1)+","+ey.toFixed(1)+")"},sky);
   bgAnim.embers.push({node:ec,ox:ex,y:ey,vy:rnd(26,64),wob:rnd(1.4,3.6),amp:rnd(8,22),ph:rnd(0,6.28)});
  }
  el("rect",{x:0,y:310,width:VIEW_W,height:230,fill:"url(#lavaGlow2)"},sky);
  el("rect",{x:0,y:340,width:VIEW_W,height:200,fill:"url(#heatHaze2)"},sky);
  return;
 }
 el("rect",{x:0,y:0,width:VIEW_W,height:VIEW_H,fill:"url(#skyGrad)"},sky);
 el("path",{d:"M-30 120 Q160 80 340 125 T720 105 T990 135 L990 165 Q720 140 340 160 T-30 155 Z",fill:"#46206b",opacity:.24},sky);
 el("path",{d:"M40 215 Q260 185 490 220 T980 195 L980 232 Q490 250 260 218 T40 245 Z",fill:"#5c236e",opacity:.18},sky);
 for(var j=0;j<70;j++){el("circle",{cx:rnd(0,VIEW_W),cy:rnd(0,300),r:rnd(.5,1.6),fill:"#cfe6ff",opacity:rnd(.25,.9)},sky);}
 for(var st=0;st<8;st++){
  var sx=rnd(40,VIEW_W-40),sy=rnd(28,220),sr=rnd(3.5,6.5);
  el("line",{x1:sx-sr,y1:sy,x2:sx+sr,y2:sy,stroke:"#dff4ff","stroke-width":1,opacity:.65},sky);
  el("line",{x1:sx,y1:sy-sr,x2:sx,y2:sy+sr,stroke:"#dff4ff","stroke-width":1,opacity:.65},sky);
 }
 el("circle",{cx:730,cy:300,r:178,fill:"url(#sunHalo1)"},sky);
 el("circle",{cx:730,cy:300,r:110,fill:"url(#sunGrad)"},sky);
 for(var k=0;k<5;k++){el("rect",{x:730-120,y:300+8+k*16,width:240,height:5+k*1.5,fill:"#2a1a52",opacity:.9},sky);}
 [[175,510,-16,.45,0,10],[480,510,12,.38,1.9,11],[845,510,-18,.5,3.7,9]].forEach(function(bm){
  var px=bm[0],py=bm[1];
  var bn=el("polygon",{points:(px-9)+","+py+" "+(px-60)+",20 "+(px+60)+",20 "+(px+9)+","+py,fill:"url(#beamGrad1)",transform:"rotate("+bm[2]+" "+px+" "+py+")"},sky);
  bgAnim.beams.push({node:bn,px:px,py:py,base:bm[2],spd:bm[3],ph:bm[4],amp:bm[5]});
 });
 el("rect",{x:0,y:320,width:VIEW_W,height:220,fill:"url(#cityFog1)"},sky);
}

function buildFar(theme){
 var x=-120;
 if(theme==="cryo"){
  while(x<2900){
   var w=rnd(170,310),h=rnd(155,295),stepW=w*.28;
   el("polygon",{points:x+",512 "+(x+stepW)+","+(512-h*.65)+" "+(x+w*.52)+","+(512-h)+" "+(x+w*.76)+","+(512-h*.72)+" "+(x+w)+",512",fill:"#092735"},far);
   el("polygon",{points:(x+w*.52)+","+(512-h)+" "+(x+w*.64)+","+(512-h*.55)+" "+(x+w*.42)+",512 "+(x+w*.24)+",512",fill:"#5de8ff",opacity:.18},far);
   x+=w*rnd(.68,.88);
  }
  return;
 }
 if(theme==="magma"){
  var fi2=0;
  while(x<2900){
   var w=rnd(190,340),h=rnd(140,285),kind=fi2%4;
   if(kind===0){
    var px=x+w*rnd(.42,.58),py=512-h,vCol=Math.floor(fi2/4)%2===0?"#172233":"#24090e";
    el("polygon",{points:x+",512 "+(x+w*.22)+","+(512-h*.56)+" "+(px-14)+","+py+" "+(px+14)+","+py+" "+(x+w*.8)+","+(512-h*.52)+" "+(x+w)+",512",fill:vCol},far);
    el("rect",{x:px-14,y:py-2,width:28,height:5,fill:"#ff4a1c",opacity:.85},far);
    el("polygon",{points:(px-12)+","+py+" "+(px-36)+","+(py-130)+" "+(px+36)+","+(py-130)+" "+(px+12)+","+py,fill:"url(#smokePlume2)"},far);
    el("polyline",{points:px+","+(py+5)+" "+(px-12)+","+(py+42)+" "+(px+6)+","+(py+85)+" "+(px-18)+","+(py+128),fill:"none",stroke:"#ff5e1f","stroke-width":2,opacity:.82},far);
    el("polyline",{points:(px+6)+","+(py+12)+" "+(px+22)+","+(py+52)+" "+(px+14)+","+(py+95),fill:"none",stroke:"#ffaa33","stroke-width":1.4,opacity:.68},far);
   }else if(kind===1){
    for(var ct=0;ct<2;ct++){
     var tx=x+45+ct*76,th=rnd(115,175);
     el("polygon",{points:(tx-26)+",512 "+(tx-14)+","+(512-th)+" "+(tx+14)+","+(512-th)+" "+(tx+26)+",512",fill:"#18313d"},far);
     el("rect",{x:tx-14,y:512-th-3,width:28,height:4.5,fill:"#4ef2e0",opacity:.8},far);
     el("polygon",{points:(tx-12)+","+(512-th-3)+" "+(tx-26)+","+(512-th-95)+" "+(tx+26)+","+(512-th-95)+" "+(tx+12)+","+(512-th-3),fill:"url(#coolPlume2)"},far);
    }
   }else if(kind===2){
    var fx=x+16,fw=rnd(125,180),fh=rnd(145,235),ft=512-fh;
    el("rect",{x:fx,y:ft+28,width:fw,height:fh-28,fill:"#1d070c"},far);
    el("rect",{x:fx+18,y:ft,width:fw-36,height:28,fill:"#260a10"},far);
    el("line",{x1:fx,y1:ft+28,x2:fx+fw,y2:512,stroke:"#24344a","stroke-width":3},far);
    el("line",{x1:fx+fw,y1:ft+28,x2:fx,y2:512,stroke:"#24344a","stroke-width":2,opacity:.75},far);
    var chx=fx+fw*.75,chy=ft-32;
    el("rect",{x:chx-7,y:chy,width:14,height:32,fill:"#1a060a"},far);
    var ffl=el("polygon",{points:(chx-6)+","+chy+" "+chx+","+(chy-26)+" "+(chx+6)+","+chy,fill:"#ff7a2b",opacity:.88},far);
    bgAnim.flames.push({node:ffl,px:chx,py:chy,spd:rnd(9,14),ph:rnd(0,6.28)});
   }else{
    var bx=x,bw=rnd(170,240),by=378;
    el("rect",{x:bx,y:by,width:bw,height:9,fill:"#1b2a3d"},far);
    el("rect",{x:bx,y:by+16,width:bw,height:4,fill:"#263952"},far);
    el("rect",{x:bx+14,y:by+9,width:10,height:125,fill:"#14202e"},far);
    el("rect",{x:bx+bw-24,y:by+9,width:10,height:125,fill:"#14202e"},far);
    for(var xb=bx+24;xb<bx+bw-34;xb+=24){
     el("line",{x1:xb,y1:by+9,x2:xb+24,y2:by+20,stroke:"#2a405c","stroke-width":1.5},far);
     el("line",{x1:xb+24,y1:by+9,x2:xb,y2:by+20,stroke:"#2a405c","stroke-width":1.5},far);
     if((xb-bx)%48===24)el("circle",{cx:xb+12,cy:by+4,r:1.8,fill:"#5ceeff",opacity:.85},far);
    }
   }
   x+=w*rnd(.7,.88);fi2++;
  }
  var carPal=[["#5ceeff","#0088cc"],["#3dff9a","#0d8a55"],["#ffaa33","#ff2a00"],["#ff4518","#8a1100"]];
  for(var mc=0;mc<10;mc++){
   var dir=mc%2===0?1:-1,cy=rnd(200,395),cx=rnd(-80,2850),pal=carPal[mc%4],len=rnd(16,28);
   var mcg=el("g",{transform:"translate("+cx.toFixed(1)+","+cy.toFixed(0)+")"},far);
   el("rect",{x:dir>0?-len:2,y:0,width:len,height:2.4,rx:1.2,fill:pal[0],opacity:.82},mcg);
   el("rect",{x:dir>0?-len*.6:2,y:2.6,width:len*.6,height:1.4,fill:pal[1],opacity:.6},mcg);
   el("circle",{cx:dir>0?2:0,cy:1.2,r:2,fill:"#ffffff",opacity:.95},mcg);
   bgAnim.cars.push({node:mcg,x:cx,y:Math.round(cy),vx:dir*rnd(40,78)});
  }
  return;
 }
 var fi=0;
 while(x<2900){
  var w2=rnd(160,310),h2=rnd(120,275),kind=fi%4;
  if(kind===0){
   var px=x+w2*.5,py=512-h2;
   el("polygon",{points:x+",512 "+px+","+py+" "+(x+w2)+",512",fill:"#141b3d"},far);
   el("line",{x1:px,y1:py,x2:x+w2,y2:512,stroke:"#ff7eb6","stroke-width":1.3,opacity:.26},far);
  }else if(kind===1){
   var tw=rnd(55,95),th=rnd(170,295),tx=x+w2*.25,tt=512-th;
   el("rect",{x:tx,y:tt,width:tw,height:th,fill:"#161f47"},far);
   el("polygon",{points:(tx+tw*.2)+","+tt+" "+(tx+tw*.5)+","+(tt-36)+" "+(tx+tw*.8)+","+tt,fill:"#1b2554"},far);
   el("line",{x1:tx+tw*.5,y1:tt-36,x2:tx+tw*.5,y2:tt-64,stroke:"#ff7eb6","stroke-width":1.4,opacity:.35},far);
   el("line",{x1:tx+tw,y1:tt,x2:tx+tw,y2:512,stroke:"#ff9e3d","stroke-width":1.2,opacity:.24},far);
  }else if(kind===2){
   var sw=rnd(110,165),sh=rnd(140,240),sx=x+20;
   el("rect",{x:sx,y:512-sh,width:sw,height:sh,fill:"#131a3a"},far);
   el("rect",{x:sx+18,y:512-sh-34,width:sw-36,height:34,fill:"#18214a"},far);
   el("line",{x1:sx+18,y1:512-sh-34,x2:sx+sw-18,y2:512-sh-34,stroke:"#3fe0ff","stroke-width":1.2,opacity:.25},far);
  }else{
   var dw=rnd(130,200),dh=rnd(95,150);
   el("path",{d:"M"+x+" 512 L"+x+" "+(512-dh*.55)+" Q"+(x+dw*.5)+" "+(512-dh*1.25)+" "+(x+dw)+" "+(512-dh*.55)+" L"+(x+dw)+" 512 Z",fill:"#151c40"},far);
  }
  x+=w2*rnd(.68,.88);fi++;
 }
 el("rect",{x:-160,y:432,width:3160,height:5,fill:"#111738"},far);
 for(var px2=-80;px2<2900;px2+=220)el("rect",{x:px2,y:437,width:8,height:75,fill:"#111738"},far);
 for(var c=0;c<10;c++){
  var dir=c%2===0?1:-1,cy=rnd(215,395),cx=rnd(-80,2850),col=pick(["#3fe0ff","#ff4fa3"]),len=rnd(14,26);
  var cg=el("g",{transform:"translate("+cx.toFixed(1)+","+cy.toFixed(0)+")"},far);
  el("rect",{x:dir>0?-len:2,y:0,width:len,height:2,rx:1,fill:col,opacity:.72},cg);
  el("circle",{cx:dir>0?2:0,cy:1,r:1.8,fill:"#ffffff",opacity:.9},cg);
  bgAnim.cars.push({node:cg,x:cx,y:Math.round(cy),vx:dir*rnd(38,76)});
 }
}

function buildMid(theme){
 var x=-80;
 if(theme==="cryo"){
  while(x<4800){
   var w=rnd(55,125),h=rnd(130,300),top=514-h;
   if(Math.random()<.42){
    el("polygon",{points:x+",514 "+(x+w*.18)+","+(top+35)+" "+(x+w*.5)+","+top+" "+(x+w*.82)+","+(top+35)+" "+(x+w)+",514",fill:"#123c4e"},mid);
    el("line",{x1:x+w*.5,y1:top+8,x2:x+w*.5,y2:510,stroke:"#47ffe0","stroke-width":2,opacity:.45},mid);
   }else{
    el("rect",{x:x,y:top+28,width:w,height:h-28,fill:"#103647"},mid);
    el("polygon",{points:(x-4)+","+(top+28)+" "+(x+w*.5)+","+top+" "+(x+w+4)+","+(top+28),fill:"#184f63"},mid);
    el("rect",{x:x+w*.22,y:top+60,width:w*.56,height:h-75,rx:w*.28,fill:"#071e29",opacity:.8},mid);
    el("circle",{cx:x+w*.5,cy:top+42,r:4,fill:"#3dffca",opacity:.85},mid);
   }
   x+=w+rnd(18,56);
  }
  return;
 }
 if(theme==="magma"){
  var mi2=0,prevR2=null,prevT2=null;
  var hotLbl=["HEAT","980°","CORE"],coolLbl=["COOL","V-09","LAB4"],bioLbl=["SYNC","SAFE"];
  while(x<4800){
   var w=rnd(84,165),h=rnd(145,325),top=514-h,style=mi2%5;
   if(style===1){
    el("polygon",{points:x+",514 "+x+","+(top+28)+" "+(x+w)+","+top+" "+(x+w)+",514",fill:"#1b2638"},mid);
    el("line",{x1:x,y1:top+28,x2:x+w,y2:top,stroke:"#3de0ff","stroke-width":2,opacity:.75},mid);
    el("rect",{x:x+4,y:top+32,width:4,height:h-40,fill:"#b37a2e",opacity:.5},mid);
    el("line",{x1:x+w*.75,y1:top+7,x2:x+w*.75,y2:top-24,stroke:"#2d415c","stroke-width":2.5},mid);
    bgAnim.beacons.push({node:el("circle",{cx:x+w*.75,cy:top-24,r:3,fill:"#3de0ff"},mid),ph:rnd(0,6.28)});
   }else if(style===4){
    el("path",{d:"M"+x+" 514 L"+x+" "+(top+36)+" Q"+(x+w*.5)+" "+(top-10)+" "+(x+w)+" "+(top+36)+" L"+(x+w)+" 514 Z",fill:"#122b2e"},mid);
    for(var rb=0;rb<3;rb++)el("rect",{x:x-2,y:top+56+rb*54,width:w+4,height:6,rx:2,fill:"#1d4247"},mid);
    el("rect",{x:x+w*.5-11,y:top+42,width:22,height:94,rx:6,fill:"#09191b",stroke:"#1f5954","stroke-width":1.6},mid);
    el("rect",{x:x+w*.5-8,y:top+46,width:16,height:86,rx:4,fill:"url(#coolantTank2)",opacity:.92},mid);
    bgAnim.beacons.push({node:el("circle",{cx:x+w*.5,cy:top+12,r:3.2,fill:"#3dff9a"},mid),ph:rnd(0,6.28)});
   }else{
    el("rect",{x:x,y:top,width:w,height:h,fill:style===3?"#212e42":style===2?"#270b11":"#2f1016"},mid);
    if(style===0){
     el("rect",{x:x+10,y:top-16,width:w-20,height:16,fill:"#22080d"},mid);
     [x+20,x+w-22].forEach(function(cx2){
      el("rect",{x:cx2-6,y:top-38,width:12,height:22,fill:"#1d060a"},mid);
      var fl2=el("polygon",{points:(cx2-5)+","+(top-38)+" "+cx2+","+(top-64)+" "+(cx2+5)+","+(top-38),fill:"#ff8a24",opacity:.9},mid);
      bgAnim.flames.push({node:fl2,px:cx2,py:top-38,spd:rnd(10,16),ph:rnd(0,6.28)});
     });
     el("rect",{x:x+w-10,y:top+14,width:4,height:h-26,fill:"#ff5518",opacity:.65},mid);
    }else if(style===2){
     var lcx=x+w*.5;
     el("rect",{x:x+4,y:top+10,width:4,height:h-16,fill:"#223247"},mid);
     el("rect",{x:x+w-8,y:top+10,width:4,height:h-16,fill:"#223247"},mid);
     el("rect",{x:lcx-9,y:top+16,width:18,height:h-16,fill:"#150408"},mid);
     el("rect",{x:lcx-6,y:top+20,width:12,height:h-20,fill:"url(#lavaFall2)",opacity:.92},mid);
     el("ellipse",{cx:lcx,cy:510,rx:18,ry:6,fill:"#ff7a2b",opacity:.75},mid);
    }else if(style===3){
     el("line",{x1:x+6,y1:top+16,x2:x+w-6,y2:top+88,stroke:"#152030","stroke-width":3},mid);
     el("line",{x1:x+w-6,y1:top+16,x2:x+6,y2:top+88,stroke:"#152030","stroke-width":3},mid);
     el("polyline",{points:(x+18)+","+top+" "+(x+w*.75)+","+(top-36)+" "+(x+w+18)+","+(top-28),fill:"none",stroke:"#2d415c","stroke-width":4},mid);
     el("line",{x1:x+w+14,y1:top-28,x2:x+w+14,y2:top+26,stroke:"#182433","stroke-width":1.6},mid);
     el("rect",{x:x+w+8,y:top+26,width:12,height:9,rx:1.5,fill:"#2ef2c8",opacity:.82},mid);
    }
   }
   var cols=Math.floor((w-14)/22),rows=Math.floor((h-54)/32);
   for(var c=0;c<cols;c++)for(var r=0;r<rows;r++){
    var wx=x+10+c*22,wy=top+34+r*32;
    if(style===2&&Math.abs((wx+4)-(x+w*.5))<16)continue;
    if(style===4&&Math.abs((wx+4)-(x+w*.5))<17&&wy>top+38&&wy<top+145)continue;
    if(style===1&&wy<top+38)continue;
    if(Math.random()<.6){
     var wCol,wHalo,wStroke;
     if(style===0||style===2){
      wCol=pick(["#fffbe0","#ffe46b","#ff9b38"]);wHalo="url(#winGlow2)";wStroke="#2b0b10";
     }else if(style===4){
      var bio=(c+r)%2===0;
      wCol=bio?pick(["#d8ffea","#5effb5"]):pick(["#d9ffff","#9ef8ff"]);
      wHalo=bio?"url(#winGlowGreen2)":"url(#winGlowCyan2)";wStroke="#0a2420";
     }else{
      var cy=(c+r)%2===0;
      wCol=cy?pick(["#d9ffff","#7ef4ff"]):pick(["#e2d6ff","#a78bfa"]);
      wHalo=cy?"url(#winGlowCyan2)":"url(#winGlowViolet2)";wStroke="#121a2b";
     }
     var halo=el("circle",{cx:wx+4,cy:wy+5.5,r:10,fill:wHalo,opacity:.68},mid);
     var wn=el("rect",{x:wx,y:wy,width:8,height:11,rx:1.5,fill:wCol,stroke:wStroke,"stroke-width":.9,opacity:.92},mid);
     el("line",{x1:wx+1,y1:wy+5.5,x2:wx+7,y2:wy+5.5,stroke:wStroke,"stroke-width":.8,opacity:.7},mid);
     if(bgAnim.windows.length<120&&Math.random()<.76){
      bgAnim.windows.push({node:wn,halo:halo,kind:(mi2+c+r)%2,spd:rnd(3.2,8.5),ph:rnd(0,6.28)});
     }
    }
   }
   if(Math.random()<.45){
    var isg=el("g",null,mid),isw=42,ish=18;
    var icol=(style===4)?pick(["#5effb5","#2ef2c8"]):(style===1||style===3)?pick(["#3de0ff","#a78bfa"]):pick(["#ffaa33","#ff5518","#ffe066"]);
    var itxt=(style===4)?pick(bioLbl):(style===1||style===3)?pick(coolLbl):pick(hotLbl);
    var isx=x+rnd(6,Math.max(8,w-isw-6)),isy=top+rnd(12,Math.min(54,h*.28));
    if((style!==2&&style!==4)||Math.abs((isx+isw/2)-(x+w*.5))>18){
     el("rect",{x:isx,y:isy,width:isw,height:ish,rx:3,fill:"#0f131f",stroke:icol,"stroke-width":1.6},isg);
     var ilb=el("text",{x:isx+isw/2,y:isy+13,"font-size":10,"font-family":"Consolas,monospace","text-anchor":"middle",fill:icol},isg);
     ilb.textContent=itxt;
     bgAnim.signs.push({node:isg,ph:rnd(0,6.28)});
    }
   }
   if(prevR2!==null){
    var gap2=x-prevR2,py2=Math.max(prevT2,top)+rnd(32,68);
    if(gap2<58&&py2<450){
     if(Math.random()<.6){
      el("rect",{x:prevR2,y:py2-1,width:gap2,height:5,fill:"#16202e"},mid);
      el("rect",{x:prevR2,y:py2,width:gap2,height:3,fill:"#ff5e1f",opacity:.78},mid);
      el("rect",{x:prevR2,y:py2+9,width:gap2,height:5,fill:"#16202e"},mid);
      el("rect",{x:prevR2,y:py2+10,width:gap2,height:3,fill:"#3de0ff",opacity:.78},mid);
     }else{
      el("path",{d:"M"+prevR2+" "+py2+" Q"+(prevR2+gap2/2)+" "+(py2+24)+" "+x+" "+(py2+4),fill:"none",stroke:"#1d2b3b","stroke-width":2,"stroke-dasharray":"4 2"},mid);
     }
    }
   }
   prevR2=x+w;prevT2=top;
   x+=w+rnd(16,46);mi2++;
  }
  return;
 }
 var mi=0,prevRight=null,prevTop=null;
 var labels=["NEO","01","77","CYB",">>"];
 while(x<4800){
  var w2=rnd(64,148),h2=rnd(130,315),top2=514-h2,style=mi%4;
  if(style===1){
   el("polygon",{points:x+",514 "+x+","+(top2+26)+" "+(x+w2)+","+top2+" "+(x+w2)+",514",fill:"#1c2448"},mid);
   el("line",{x1:x,y1:top2+26,x2:x+w2,y2:top2,stroke:"#3fe0ff","stroke-width":1.6,opacity:.45},mid);
  }else if(style===2){
   el("rect",{x:x,y:top2+32,width:w2,height:h2-32,fill:"#1b2347"},mid);
   el("rect",{x:x+10,y:top2,width:w2-20,height:32,fill:"#212b54"},mid);
  }else{
   el("rect",{x:x,y:top2,width:w2,height:h2,fill:style===3?"#202952":"#1c2448"},mid);
   if(style===0&&Math.random()<.65)el("rect",{x:x+10,y:top2-14,width:22,height:14,fill:"#171f40"},mid);
  }
  if(Math.random()<.55){
   var ax=x+w2*(style===3?.35:.5),ay=top2-rnd(18,44);
   el("line",{x1:ax,y1:top2,x2:ax,y2:ay,stroke:"#283363","stroke-width":2.5},mid);
   var bc=el("circle",{cx:ax,cy:ay,r:2.6,fill:"#ff385c"},mid);
   bgAnim.beacons.push({node:bc,ph:rnd(0,6.28)});
  }
  if(Math.random()<.5){
   var sc=pick(["#3fe0ff","#ff4fa3"]);
   el("rect",{x:x+(Math.random()<.5?3:w2-6),y:top2+14,width:2.5,height:h2-34,fill:sc,opacity:.55},mid);
  }
  var cols2=Math.floor(w2/20),rows2=Math.floor((h2-36)/30);
  if(style===2){
   for(var wr=0;wr<rows2;wr++){
    if(Math.random()<.6)el("rect",{x:x+8,y:top2+42+wr*24,width:w2-16,height:3,fill:pick(["#39d7ff","#ff4fa3"]),opacity:.42},mid);
   }
  }else{
   for(var c2=0;c2<cols2;c2++)for(var r2=0;r2<rows2;r2++){
    if(Math.random()<.3)el("rect",{x:x+7+c2*20,y:top2+34+r2*30,width:5,height:8,fill:pick(["#39d7ff","#ff4fa3","#ffd23f"]),opacity:.72},mid);
   }
  }
  if(Math.random()<.44){
   var sg=el("g",null,mid),scol=pick(["#3fe0ff","#ff4fa3","#ffd23f"]),sw=38,sh=18;
   var sx=x+rnd(6,Math.max(8,w2-sw-6)),sy=top2+rnd(14,Math.min(70,h2*.35));
   el("rect",{x:sx,y:sy,width:sw,height:sh,rx:3,fill:"#0c122b",stroke:scol,"stroke-width":1.6},sg);
   var lb=el("text",{x:sx+sw/2,y:sy+13,"font-size":10,"font-family":"Consolas,monospace","text-anchor":"middle",fill:scol},sg);
   lb.textContent=pick(labels);
   if(Math.random()<.65)bgAnim.signs.push({node:sg,ph:rnd(0,6.28)});
  }
  if(prevRight!==null){
   var gap=x-prevRight,by=Math.max(prevTop,top2)+rnd(26,56);
   if(gap<46&&by<460){
    if(Math.random()<.45)el("rect",{x:prevRight,y:by,width:gap,height:5,fill:"#161d3b"},mid);
    else el("path",{d:"M"+prevRight+" "+by+" Q"+(prevRight+gap/2)+" "+(by+22)+" "+x+" "+(by+4),fill:"none",stroke:"#131936","stroke-width":1.5},mid);
   }
  }
  prevRight=x+w2;prevTop=top2;
  x+=w2+rnd(16,48);mi++;
 }
}

function buildPlats(stage){
 PLATS.length=0;
 var magma=stage.theme==="magma",cryo=stage.theme==="cryo";
 var gFill=cryo?"url(#groundGrad3)":magma?"url(#groundGrad2)":"url(#groundGrad)";
 var gEdge=cryo?"#8cf7ff":magma?"#ff6a2b":"#3fe0ff";
 var gRib=cryo?"#2b7a94":magma?"#6b252a":"#3a477e";
 var fFill=cryo?"#164b5e":magma?"#3a181c":"#26315e";
 var fStroke=cryo?"#7ef9ff":magma?"#ff7b2b":"#3fe0ff";
 var fGlow=cryo?"#3dffca":magma?"#ff4518":"#3fe0ff";

 stage.segs.forEach(function(s){
  var p={x:s[0],y:GY,w:s[1],h:90,ground:true};
  PLATS.push(p);
  if(!cryo&&!magma){
   el("line",{x1:p.x+10,y1:p.y-10,x2:p.x+p.w-10,y2:p.y-10,stroke:"#2d3b70","stroke-width":1.5,opacity:.55},gPlat);
   for(var lx=p.x+90;lx<p.x+p.w-80;lx+=260){
    var lc=lx%520<260?"#3fe0ff":"#ff4fa3";
    el("rect",{x:lx,y:p.y-68,width:3,height:68,fill:"#1b244a"},gPlat);
    el("rect",{x:lx-4,y:p.y-70,width:12,height:4,rx:1.5,fill:lc,opacity:.8},gPlat);
    el("polygon",{points:(lx-3)+","+(p.y-66)+" "+(lx+7)+","+(p.y-66)+" "+(lx+18)+","+p.y+" "+(lx-14)+","+p.y,fill:lc,opacity:.09},gPlat);
   }
  }else if(magma){
   el("line",{x1:p.x+12,y1:p.y-11,x2:p.x+p.w-12,y2:p.y-11,stroke:"#5a2220","stroke-width":1.8,opacity:.65},gPlat);
   for(var bx=p.x+100;bx<p.x+p.w-90;bx+=240){
    el("rect",{x:bx-4,y:p.y-50,width:8,height:50,fill:"#240a0e"},gPlat);
    el("rect",{x:bx-7,y:p.y-54,width:14,height:6,rx:1.5,fill:"#4a1419",stroke:"#ff6a2b","stroke-width":1},gPlat);
    var bfl=el("polygon",{points:(bx-4)+","+(p.y-54)+" "+bx+","+(p.y-72)+" "+(bx+4)+","+(p.y-54),fill:"#ff8a24",opacity:.88},gPlat);
    bgAnim.flames.push({node:bfl,px:bx,py:p.y-54,spd:rnd(10,16),ph:rnd(0,6.28)});
    el("polygon",{points:(bx-6)+","+(p.y-52)+" "+(bx+6)+","+(p.y-52)+" "+(bx+20)+","+p.y+" "+(bx-20)+","+p.y,fill:"#ff6a2b",opacity:.12},gPlat);
   }
  }
  el("rect",{x:p.x,y:p.y,width:p.w,height:p.h,fill:gFill},gPlat);
  el("rect",{x:p.x,y:p.y,width:p.w,height:4,fill:gEdge,opacity:.9},gPlat);
  if(cryo){
   for(var ix=p.x+16;ix<p.x+p.w-18;ix+=54){
    el("polygon",{points:ix+","+p.y+" "+(ix+10)+","+(p.y+12)+" "+(ix+20)+","+p.y,fill:"#7ef9ff",opacity:.5},gPlat);
   }
  }else if(magma){
   el("line",{x1:p.x+8,y1:p.y+34,x2:p.x+p.w-8,y2:p.y+34,stroke:"#ff4518","stroke-width":2,opacity:.45},gPlat);
   for(var mx=p.x+70;mx<p.x+p.w-40;mx+=160){
    el("rect",{x:mx,y:p.y+8,width:10,height:82,fill:"#160609",opacity:.75},gPlat);
    el("rect",{x:mx+14,y:p.y+10,width:14,height:6,fill:"#ffaa2b",opacity:.45},gPlat);
   }
  }else{
   for(var px=p.x+80;px<p.x+p.w-40;px+=180){
    el("rect",{x:px,y:p.y+10,width:10,height:80,fill:"#141a38",opacity:.65},gPlat);
   }
  }
  for(var gx=p.x+18;gx<p.x+p.w-14;gx+=rnd(60,120)){
   el("rect",{x:gx,y:p.y+16,width:rnd(18,42),height:3,rx:1.5,fill:gRib},gPlat);
  }
 });
 stage.floats.forEach(function(f){
  var p={x:f[0],y:f[1],w:f[2],h:16,ground:false};
  PLATS.push(p);
  if(cryo){
   el("polygon",{points:(p.x+8)+","+p.y+" "+(p.x+p.w-8)+","+p.y+" "+(p.x+p.w)+","+(p.y+8)+" "+(p.x+p.w-6)+","+(p.y+p.h)+" "+(p.x+6)+","+(p.y+p.h)+" "+p.x+","+(p.y+8),fill:fFill,stroke:fStroke,"stroke-width":1.5},gPlat);
   for(var ic=0;ic<3;ic++){
    var cx=p.x+p.w*(.22+ic*.28);
    el("polygon",{points:(cx-5)+","+(p.y+p.h)+" "+cx+","+(p.y+p.h+11)+" "+(cx+5)+","+(p.y+p.h),fill:"#5ef4ff",opacity:.55},gPlat);
   }
  }else{
   el("rect",{x:p.x,y:p.y,width:p.w,height:p.h,rx:6,fill:fFill,stroke:fStroke,"stroke-width":1.4},gPlat);
   el("rect",{x:p.x+8,y:p.y+p.h+4,width:p.w-16,height:2.5,fill:fGlow,opacity:.4},gPlat);
   if(magma){
    el("rect",{x:p.x+p.w/2-16,y:p.y+5,width:32,height:3,rx:1.5,fill:"#ff8a24",opacity:.65},gPlat);
    [p.x+10,p.x+p.w-16].forEach(function(nx2){
     el("rect",{x:nx2,y:p.y+p.h,width:6,height:3.5,fill:"#240a0e",stroke:"#ff6a2b","stroke-width":.8},gPlat);
     el("polygon",{points:nx2+","+(p.y+p.h+3)+" "+(nx2+6)+","+(p.y+p.h+3)+" "+(nx2+3)+","+(p.y+p.h+15),fill:"#ff5518",opacity:.75},gPlat);
     el("polygon",{points:(nx2+1.5)+","+(p.y+p.h+3)+" "+(nx2+4.5)+","+(p.y+p.h+3)+" "+(nx2+3)+","+(p.y+p.h+10),fill:"#ffe066",opacity:.9},gPlat);
    });
   }else{
    el("rect",{x:p.x+p.w/2-14,y:p.y+5,width:28,height:2.5,rx:1,fill:"#57e7ff",opacity:.5},gPlat);
    [p.x+12,p.x+p.w-18].forEach(function(tx){
     el("rect",{x:tx,y:p.y+p.h,width:6,height:3,fill:"#3fe0ff",opacity:.75},gPlat);
     el("polygon",{points:tx+","+(p.y+p.h+3)+" "+(tx+6)+","+(p.y+p.h+3)+" "+(tx+9)+","+(p.y+p.h+12)+" "+(tx-3)+","+(p.y+p.h+12),fill:"#3fe0ff",opacity:.22},gPlat);
    });
   }
  }
 });
}

function buildStageScene(stage){
 bgAnim={t:0,beams:[],cars:[],signs:[],beacons:[],embers:[],windows:[],flames:[],rotors:[]};
 clearGroup(sky);clearGroup(far);clearGroup(mid);clearGroup(gPlat);
 buildSky(stage.theme);
 buildFar(stage.theme);
 buildMid(stage.theme);
 buildPlats(stage);
}

function segBoundsFor(x){
 var segs=curStage().segs;
 for(var i=0;i<segs.length;i++){var s=segs[i];if(x>=s[0]&&x<=s[0]+s[1])return[s[0]+30,s[0]+s[1]-30];}
 return[x-120,x+120];
}

function makePlayerNode(){
 var g=el("g",null,gPlayer);
 var flip=el("g",null,g);
 el("polygon",{points:"-4,10 -30,16 -4,22",fill:"#ff2e88",opacity:.9},flip);
 el("circle",{cx:19,cy:9,r:8,fill:"#e8f4ff",stroke:"#22335f","stroke-width":1.5},flip);
 el("rect",{x:16,y:6,width:10,height:4,rx:2,fill:"#12244a"},flip);
 var body=el("rect",{x:4,y:15,width:22,height:18,rx:5,fill:"#29e6ff",stroke:"#0e5f78","stroke-width":1.5},flip);
 el("rect",{x:9,y:20,width:12,height:4,rx:2,fill:"#0e5f78"},flip);
 var gun=el("rect",{x:22,y:20,width:12,height:6,rx:2,fill:"#22335f"},flip);
 var muzzle=el("circle",{cx:36,cy:23,r:5,fill:"#ffe95c",opacity:0},flip);
 var legL=el("rect",{x:7,y:33,width:6,height:13,rx:2.5,fill:"#22335f"},flip);
 var legR=el("rect",{x:17,y:33,width:6,height:13,rx:2.5,fill:"#22335f"},flip);
 return{node:g,flip:flip,legL:legL,legR:legR,muzzle:muzzle,gun:gun,body:body};
}
function resetPlayer(){
 clearGroup(gPlayer);
 var v=makePlayerNode();
 player={x:120,y:GY-46-60,w:30,h:46,vx:0,vy:0,facing:1,hp:100,maxHp:100,
  grounded:false,jumpsUsed:0,coyote:0,invuln:0,dashT:0,dashCd:0,power:1,fireCd:0,
  mzT:0,lastSafeX:120,plat:null,animT:0,maxFall:1100,
  node:v.node,flip:v.flip,legL:v.legL,legR:v.legR,muzzle:v.muzzle};
}

function makeWalker(x){
 var g=el("g",null,gEnemies);
 el("rect",{x:0,y:8,width:42,height:28,rx:7,fill:"#ff5a3c",stroke:"#5f1408","stroke-width":1.5},g);
 el("rect",{x:6,y:14,width:30,height:6,rx:3,fill:"#ffd23f"},g);
 var l1=el("rect",{x:8,y:36,width:7,height:12,rx:3,fill:"#5f1408"},g);
 var l2=el("rect",{x:27,y:36,width:7,height:12,rx:3,fill:"#5f1408"},g);
 var b=segBoundsFor(x);
 enemies.push({type:"walker",x:x,y:GY-48,w:42,h:48,vx:70,dir:1,x0:b[0],x1:b[1],hp:3,maxHp:3,val:100,t:rnd(0,6),legs:[l1,l2],node:g});
}
function makeDrone(x,y){
 var g=el("g",null,gEnemies);
 var rotor=el("rect",{x:-6,y:-4,width:52,height:3,rx:1.5,fill:"#8fa2ff"},g);
 el("ellipse",{cx:20,cy:10,rx:20,ry:12,fill:"#b44cff",stroke:"#3c1466","stroke-width":1.5},g);
 el("circle",{cx:30,cy:10,r:4,fill:"#ff4b5c"},g);
 enemies.push({type:"drone",x:x,y:y,w:40,h:24,vx:60,dir:1,x0:x-140,x1:x+140,y0:y,t:rnd(0,6),rotor:rotor,hp:2,maxHp:2,val:150,node:g});
}
function makeTurret(x){
 var g=el("g",null,gEnemies);
 el("path",{d:"M2 44 L8 20 L44 20 L50 44 Z",fill:"#3a477e",stroke:"#101736","stroke-width":1.5},g);
 el("circle",{cx:26,cy:18,r:11,fill:"#57d7ff",stroke:"#101736","stroke-width":1.5},g);
 var bar=el("rect",{x:24,y:4,width:8,height:14,rx:2,fill:"#101736"},g);
 enemies.push({type:"turret",x:x,y:GY-46,w:52,h:46,vx:0,dir:-1,ft:rnd(1,2.2),barrel:bar,hp:4,maxHp:4,val:200,t:0,node:g});
}
function makeRoller(x){
 var g=el("g",null,gEnemies);
 var body=el("g",null,g);
 var wheel=el("g",null,body);
 var pts=[];
 for(var i=0;i<16;i++){
  var a=i*Math.PI/8,rr=(i%2===0)?22:15;
  pts.push((22+Math.cos(a)*rr).toFixed(1)+","+(22+Math.sin(a)*rr).toFixed(1));
 }
 el("polygon",{points:pts.join(" "),fill:"#4d181e",stroke:"#ff6a2b","stroke-width":1.6},wheel);
 el("circle",{cx:22,cy:22,r:12.5,fill:"#d9262e",stroke:"#2a060a","stroke-width":1.4},wheel);
 el("rect",{x:11,y:20,width:22,height:4,rx:1.5,fill:"#2a060a"},wheel);
 el("rect",{x:20,y:11,width:4,height:22,rx:1.5,fill:"#2a060a"},wheel);
 el("circle",{cx:22,cy:22,r:6.5,fill:"#1e0608",stroke:"#ff8a24","stroke-width":1.2},body);
 var core=el("circle",{cx:22,cy:22,r:3.8,fill:"#ffe066"},body);
 var b=segBoundsFor(x);
 enemies.push({type:"roller",x:x,y:GY-44,w:44,h:44,vx:85,dir:1,x0:b[0],x1:b[1],hp:3,maxHp:3,val:130,
  t:rnd(0,6),rot:0,mode:"patrol",stateT:0,cd:rnd(.6,1.4),rushDir:1,node:g,body:body,wheel:wheel,core:core});
}
function makeBat(x,y){
 var g=el("g",null,gEnemies);
 var flip=el("g",null,g);
 var wingR=el("g",null,flip);
 el("polygon",{points:"24,14 8,0 16,12 4,14 14,22",fill:"#3b0b12",stroke:"#c82a18","stroke-width":1.4},wingR);
 el("polygon",{points:"12,17 0,21 10,14",fill:"#ff7a2b"},flip);
 el("polygon",{points:"10,16 24,8 38,14 26,24",fill:"#2b090e",stroke:"#ff551f","stroke-width":1.6},flip);
 el("polygon",{points:"28,10 34,2 35,11",fill:"#4a1219",stroke:"#ff551f","stroke-width":1.2},flip);
 el("polygon",{points:"33,11 41,4 38,14",fill:"#4a1219",stroke:"#ff551f","stroke-width":1.2},flip);
 var eyes=el("path",{d:"M30 13 L35 14 L31 16 Z M36 14 L40 15 L36 17 Z",fill:"#ffe066"},flip);
 var wingL=el("g",null,flip);
 el("polygon",{points:"22,15 4,-4 15,10 0,14 15,24",fill:"#ff551f",stroke:"#3b0b12","stroke-width":1.5},wingL);
 enemies.push({type:"bat",x:x,y:y,w:48,h:30,vx:68,vy:0,dir:1,x0:Math.max(40,x-130),x1:Math.min(GOAL_X-60,x+130),y0:y,
  hp:2,maxHp:2,val:170,t:rnd(0,6),mode:"cruise",stateT:0,cd:rnd(.5,1.3),diveVx:0,diveVy:0,
  node:g,flip:flip,wings:[wingL,wingR],eyes:eyes});
}
function makeMortar(x){
 var g=el("g",null,gEnemies);
 var dirG=el("g",null,g);
 var barrel=el("g",null,dirG);
 el("polygon",{points:"16,32 30,6 44,12 30,38",fill:"#5c191f",stroke:"#1e0608","stroke-width":1.8},barrel);
 el("polygon",{points:"23,20 34,11 38,14 27,23",fill:"#ff7a2b"},barrel);
 el("polygon",{points:"28,5 46,12 43,16 25,9",fill:"#360d12",stroke:"#1e0608","stroke-width":1.2},barrel);
 var glow=el("circle",{cx:37,cy:9,r:6.5,fill:"#ffe066",opacity:0},barrel);
 el("path",{d:"M4 46 L10 28 L20 34 L28 24 L38 34 L46 28 L52 46 Z",fill:"#260b10",stroke:"#ff5522","stroke-width":1.5},g);
 el("line",{x1:16,y1:43,x2:23,y2:33,stroke:"#ff6a2b","stroke-width":1.6},g);
 el("line",{x1:34,y1:44,x2:38,y2:35,stroke:"#ff6a2b","stroke-width":1.6},g);
 el("rect",{x:3,y:40,width:10,height:8,rx:2,fill:"#4a1219",stroke:"#1e0608","stroke-width":1.2},g);
 el("rect",{x:41,y:40,width:10,height:8,rx:2,fill:"#4a1219",stroke:"#1e0608","stroke-width":1.2},g);
 enemies.push({type:"mortar",x:x,y:GY-48,w:54,h:48,vx:0,dir:-1,hp:4,maxHp:4,val:230,
  t:rnd(0,6),ft:rnd(1.2,2.4),recoil:0,node:g,dirG:dirG,barrel:barrel,glow:glow});
}
function makeHopper(x){
 var g=el("g",null,gEnemies),body=el("g",null,g);
 var legL=el("g",null,body),legR=el("g",null,body);
 el("polyline",{points:"10,22 2,26 4,36",fill:"none",stroke:"#7ef9ff","stroke-width":2.4},legL);
 el("polyline",{points:"14,24 9,28 11,36",fill:"none",stroke:"#3dffca","stroke-width":2},legL);
 el("polyline",{points:"34,22 42,26 40,36",fill:"none",stroke:"#7ef9ff","stroke-width":2.4},legR);
 el("polyline",{points:"30,24 35,28 33,36",fill:"none",stroke:"#3dffca","stroke-width":2},legR);
 el("polygon",{points:"10,12 22,2 34,12 38,23 22,28 6,23",fill:"#0e3c4c",stroke:"#7ef9ff","stroke-width":1.8},body);
 el("polygon",{points:"14,12 22,6 30,12 22,20",fill:"#1a667d"},body);
 el("circle",{cx:17,cy:17,r:2.6,fill:"#3dffca"},body);
 el("circle",{cx:27,cy:17,r:2.6,fill:"#3dffca"},body);
 var b=segBoundsFor(x);
 enemies.push({type:"hopper",x:x,y:GY-36,w:44,h:36,vx:0,vy:0,dir:1,x0:b[0],x1:b[1],hp:3,maxHp:3,val:160,
  t:rnd(0,6),mode:"idle",stateT:rnd(.35,.85),node:g,body:body,legs:[legL,legR]});
}
function makePrism(x,y){
 var g=el("g",null,gEnemies);
 var chargeRing=el("circle",{cx:19,cy:23,r:22,fill:"none",stroke:"#ffffff","stroke-width":2,"stroke-dasharray":"6 4",opacity:0},g);
 var orbRing=el("g",null,g);
 for(var i=0;i<3;i++){
  var a=i*Math.PI*2/3;
  el("polygon",{points:"0,-5 4,0 0,5 -4,0",fill:"#3dffca",transform:"translate("+(19+Math.cos(a)*20).toFixed(1)+","+(23+Math.sin(a)*20).toFixed(1)+")"},orbRing);
 }
 var core=el("g",null,g);
 el("polygon",{points:"19,3 33,23 19,43 5,23",fill:"#124c5c",stroke:"#7ef9ff","stroke-width":1.8},core);
 el("polygon",{points:"19,10 27,23 19,36 11,23",fill:"#3dffca",opacity:.75},core);
 el("circle",{cx:19,cy:23,r:4,fill:"#ffffff"},core);
 enemies.push({type:"prism",x:x,y:y,w:38,h:46,vx:0,dir:1,x0:Math.max(40,x-140),x1:Math.min(GOAL_X-60,x+140),y0:y,
  hp:2,maxHp:2,val:190,t:rnd(0,6),mode:"hover",stateT:0,cd:rnd(.8,1.6),node:g,core:core,orbRing:orbRing,chargeRing:chargeRing});
}
function makeCryoSpire(x){
 var g=el("g",null,gEnemies);
 el("polygon",{points:"6,66 12,38 28,38 34,66",fill:"#0c313f",stroke:"#5ef4ff","stroke-width":1.6},g);
 var beamCore=el("rect",{x:17,y:18,width:6,height:26,rx:3,fill:"#3dffca",opacity:.3},g);
 var crown=el("g",null,g);
 el("polygon",{points:"20,2 34,18 20,34 6,18",fill:"#175b70",stroke:"#a8ffea","stroke-width":1.8},crown);
 el("circle",{cx:20,cy:18,r:5,fill:"#ffffff"},crown);
 enemies.push({type:"cryo_spire",x:x,y:GY-66,w:40,h:66,vx:0,dir:-1,hp:4,maxHp:4,val:240,
  t:rnd(0,6),ft:rnd(1.3,2.5),recoil:0,node:g,crown:crown,beamCore:beamCore});
}
function buildObstacles(st){
 clearGroup(gObs);obstacles=[];
 PLATS=PLATS.filter(function(p){return !p.obstacle;});
 if(!st.obstacles)return;
 st.obstacles.forEach(function(o){
  var kind=o[0],g=el("g",null,gObs);
  if(kind==="ice_wall"){
   var x=o[1],h=o[2],fragile=o[3],y=GY-h;
   el("polygon",{points:"0,"+h+" 3,8 16,0 29,8 32,"+h,fill:fragile?"#26728a":"#113a4a",stroke:fragile?"#a8ffea":"#5ef4ff","stroke-width":1.8},g);
   if(fragile){
    el("polyline",{points:"7,16 18,28 11,42 22,56",fill:"none",stroke:"#ffffff","stroke-width":1.6,opacity:.85},g);
   }else{
    el("line",{x1:16,y1:6,x2:16,y2:h-6,stroke:"#5ef4ff","stroke-width":1.5,opacity:.45},g);
   }
   g.setAttribute("transform","translate("+x+","+y+")");
   var pl={x:x,y:y,w:32,h:h,ground:false,obstacle:true};
   PLATS.push(pl);
   obstacles.push({kind:"ice_wall",x:x,y:y,w:32,h:h,fragile:fragile,hp:fragile?3:999,plat:pl,node:g});
  }else if(kind==="ice_spike"){
   var sx=o[1],sw=o[2],sy=GY-26;
   for(var k=0;k<sw-8;k+=16){
    el("polygon",{points:k+",26 "+(k+8)+",0 "+(k+16)+",26",fill:"#9af9ff",stroke:"#155063","stroke-width":1.2},g);
   }
   g.setAttribute("transform","translate("+sx+","+sy+")");
   obstacles.push({kind:"ice_spike",x:sx,y:sy,w:sw,h:26,node:g});
  }else if(kind==="cryo_gate"){
   var gx=o[1],phase=o[2],gy=GY-112;
   var warn=el("line",{x1:11,y1:10,x2:11,y2:102,stroke:"#a8ffea","stroke-width":2,"stroke-dasharray":"6 5",opacity:0},g);
   var beam=el("rect",{x:5,y:10,width:12,height:92,rx:4,fill:"#3dffca",opacity:0},g);
   el("rect",{x:0,y:0,width:22,height:12,rx:3,fill:"#124454",stroke:"#7ef9ff","stroke-width":1.4},g);
   el("rect",{x:0,y:100,width:22,height:12,rx:3,fill:"#124454",stroke:"#7ef9ff","stroke-width":1.4},g);
   g.setAttribute("transform","translate("+gx+","+gy+")");
   obstacles.push({kind:"cryo_gate",x:gx,y:gy,w:22,h:112,phase:phase,active:false,warn:warn,beam:beam,node:g});
  }else if(kind==="move_plat"){
   var ox=o[1],oy=o[2],mw=o[3],rx=o[4],ry=o[5],spd=o[6];
   el("polygon",{points:"8,0 "+(mw-8)+",0 "+mw+",8 "+(mw-6)+",16 6,16 0,8",fill:"#1a5c70",stroke:"#a8ffea","stroke-width":1.6},g);
   el("circle",{cx:mw/2,cy:8,r:4,fill:"#3dffca"},g);
   g.setAttribute("transform","translate("+ox+","+oy+")");
   var mpl={x:ox,y:oy,w:mw,h:16,ground:false,obstacle:true,dx:0,dy:0};
   PLATS.push(mpl);
   obstacles.push({kind:"move_plat",ox:ox,oy:oy,w:mw,rx:rx,ry:ry,spd:spd,t:0,plat:mpl,node:g});
  }
 });
}
function makeItem(kind,x,y){
 var g=el("g",null,gItems);
 if(kind==="gem")el("polygon",{points:"0,-11 9,0 0,11 -9,0",fill:"#3fe0ff",stroke:"#0e5f78","stroke-width":1.5},g);
 else if(kind==="heart")el("path",{d:"M0 8 C -12 -2 -8 -12 0 -5 C 8 -12 12 -2 0 8 Z",fill:"#ff4fa3",stroke:"#5f0837","stroke-width":1.5},g);
 else el("polygon",{points:"0,-12 3.5,-4 12,-4 5.5,1.5 8,10 0,5 -8,10 -5.5,1.5 -12,-4 -3.5,-4",fill:"#ffd23f",stroke:"#7a5a00","stroke-width":1.2},g);
 items.push({kind:kind,x:x-14,y:y-14,w:28,h:28,t:rnd(0,6),taken:false,node:g});
}

function clearGroup(gr){while(gr.firstChild)gr.removeChild(gr.firstChild);}
function resetEntities(){
 clearGroup(gEnemies);clearGroup(gItems);clearGroup(gBullets);clearGroup(gFx);clearGroup(gBoss);
 enemies=[];bullets=[];items=[];parts=[];
 var st=curStage();
 buildObstacles(st);
 st.enemies.forEach(function(d){
  if(d[0]==="walker")makeWalker(d[1]);
  else if(d[0]==="drone")makeDrone(d[1],d[2]);
  else if(d[0]==="turret")makeTurret(d[1]);
  else if(d[0]==="roller")makeRoller(d[1]);
  else if(d[0]==="bat")makeBat(d[1],d[2]);
  else if(d[0]==="mortar")makeMortar(d[1]);
  else if(d[0]==="hopper")makeHopper(d[1]);
  else if(d[0]==="prism")makePrism(d[1],d[2]);
  else if(d[0]==="cryo_spire")makeCryoSpire(d[1]);
 });
 st.items.forEach(function(d){makeItem(d[0],d[1],d[2]);});
 if(st.bossKind==="matrix"){
  boss={kind:"matrix",x:6680,y:195,w:136,h:136,vx:0,vy:0,hp:st.bossHp,maxHp:st.bossHp,
   active:false,dead:false,mode:"hover",tpT:4.2,volT:1.8,orbT:3.4,stateT:0,spiralAng:0,spiralTick:0,
   tpIdx:1,nextPos:null,t:0,deadT:0,node:null,outerRing:null,innerRing:null,core:null,eye:null,funnels:[]};
 }else if(st.bossKind==="dragon"){
  boss={kind:"dragon",x:6680,y:210,w:156,h:108,vx:0,vy:0,hp:st.bossHp,maxHp:st.bossHp,
   active:false,dead:false,mode:"hover",volT:1.8,diveT:4.2,rainT:2.4,chargeT:0,diveTimer:0,
   diveVx:0,diveVy:0,t:0,deadT:0,node:null,flip:null,wings:[],eye:null,thruster:null,face:-1};
 }else{
  boss={kind:"mech",x:6640,y:GY-152,w:132,h:152,vx:0,vy:0,hp:st.bossHp,maxHp:st.bossHp,
   active:false,dead:false,volT:2.2,leapT:5.5,t:0,deadT:0,grounded:false,maxFall:1300,
   node:null,legs:[],face:-1};
 }
 buildBossNode(st.bossKind);
 $("bossName").textContent=st.bossName;
 $("bossName").setAttribute("fill",st.bossLabelColor);
 $("bossBarFrame").setAttribute("stroke",st.bossColor);
 $("bossHp").setAttribute("fill",st.bossColor);
 $("bossHp").setAttribute("width",436);
 $("bossBar").setAttribute("visibility","hidden");
}

function buildBossNode(kind){
 var g=el("g",null,gBoss);
 if(kind==="matrix"){
  var outerRing=el("g",null,g);
  el("polygon",{points:"68,4 123,36 123,100 68,132 13,100 13,36",fill:"none",stroke:"#5ef4ff","stroke-width":2.4,opacity:.85},outerRing);
  for(var i=0;i<6;i++){
   var a=i*Math.PI/3;
   el("line",{x1:(68+Math.cos(a)*54).toFixed(1),y1:(68+Math.sin(a)*54).toFixed(1),x2:(68+Math.cos(a)*68).toFixed(1),y2:(68+Math.sin(a)*68).toFixed(1),stroke:"#a8ffea","stroke-width":3},outerRing);
  }
  var innerRing=el("g",null,g);
  el("polygon",{points:"68,24 112,68 68,112 24,68",fill:"none",stroke:"#3dffca","stroke-width":2,opacity:.9},innerRing);
  var core=el("g",null,g);
  el("polygon",{points:"68,36 92,46 100,68 92,90 68,100 44,90 36,68 44,46",fill:"#0b3442",stroke:"#3dffca","stroke-width":2.4},core);
  el("polygon",{points:"68,46 86,68 68,90 50,68",fill:"#187b8f"},core);
  var eye=el("circle",{cx:68,cy:68,r:10,fill:"#ffffff"},core);
  var funnels=[];
  for(var f=0;f<4;f++){
   var fg=el("g",null,g);
   el("polygon",{points:"0,-13 9,0 0,13 -9,0",fill:"#16606d",stroke:"#7ef9ff","stroke-width":1.6},fg);
   el("circle",{cx:0,cy:0,r:3.2,fill:"#3dffca"},fg);
   funnels.push(fg);
  }
  boss.node=g;boss.outerRing=outerRing;boss.innerRing=innerRing;boss.core=core;boss.eye=eye;boss.funnels=funnels;
  return;
 }
 if(kind==="dragon"){
  var flip=el("g",null,g);
  var wingR=el("g",null,flip);
  el("polygon",{points:"66,46 18,4 44,44 10,32 54,60",fill:"#9e1d26",stroke:"#3a070c","stroke-width":2},wingR);
  var thruster=el("g",null,flip);
  el("polygon",{points:"22,46 -18,36 -6,52 -22,64 22,58",fill:"#ff5e1f",opacity:.88},thruster);
  el("polygon",{points:"22,49 -4,44 4,53 -6,60 22,56",fill:"#ffe066"},thruster);
  el("polygon",{points:"18,44 54,36 52,66 18,60",fill:"#4a1219",stroke:"#1e0407","stroke-width":2},flip);
  el("polygon",{points:"44,32 104,26 122,54 96,76 44,70",fill:"#2d0f16",stroke:"#ff5522","stroke-width":2.2},flip);
  el("polygon",{points:"52,40 100,36 110,54 92,66 52,62",fill:"#d4262e"},flip);
  el("circle",{cx:80,cy:52,r:10,fill:"#ff8a24",stroke:"#3a070c","stroke-width":1.8},flip);
  el("circle",{cx:80,cy:52,r:4.5,fill:"#fff3a8"},flip);
  el("polygon",{points:"104,28 152,38 140,58 106,56",fill:"#d4262e",stroke:"#2d0f16","stroke-width":2},flip);
  el("polygon",{points:"112,56 144,58 128,70 104,66",fill:"#4a1219",stroke:"#1e0407","stroke-width":1.8},flip);
  el("polygon",{points:"104,28 84,12 114,24",fill:"#ffaa33",stroke:"#3a070c","stroke-width":1.5},flip);
  var eye=el("polygon",{points:"122,38 136,42 124,47",fill:"#fff3a8"},flip);
  var wingL=el("g",null,flip);
  el("polygon",{points:"72,44 22,-6 48,40 6,24 58,58",fill:"#ff4a1f",stroke:"#5e1118","stroke-width":2},wingL);
  el("polygon",{points:"22,-6 48,18 38,26",fill:"#ffb347"},wingL);
  boss.node=g;boss.flip=flip;boss.wings=[wingL,wingR];boss.eye=eye;boss.thruster=thruster;
  return;
 }
 el("rect",{x:14,y:30,width:104,height:80,rx:12,fill:"#7b2bd6",stroke:"#2a0a4d","stroke-width":2.5},g);
 el("path",{d:"M30 30 Q66 -8 102 30 Z",fill:"#9b4dff",stroke:"#2a0a4d","stroke-width":2.5},g);
 el("circle",{cx:66,cy:18,r:9,fill:"#ff2e88"},g);
 el("rect",{x:34,y:52,width:64,height:14,rx:4,fill:"#2a0a4d"},g);
 el("circle",{cx:44,cy:59,r:4,fill:"#ffd23f"},g);
 el("circle",{cx:66,cy:59,r:4,fill:"#ffd23f"},g);
 el("circle",{cx:88,cy:59,r:4,fill:"#ff4b5c"},g);
 el("rect",{x:-8,y:36,width:22,height:16,rx:5,fill:"#5a1aa6",stroke:"#2a0a4d","stroke-width":2},g);
 el("rect",{x:118,y:36,width:22,height:16,rx:5,fill:"#5a1aa6",stroke:"#2a0a4d","stroke-width":2},g);
 var l1=el("rect",{x:30,y:108,width:20,height:44,rx:6,fill:"#3c1466",stroke:"#2a0a4d","stroke-width":2},g);
 var l2=el("rect",{x:82,y:108,width:20,height:44,rx:6,fill:"#3c1466",stroke:"#2a0a4d","stroke-width":2},g);
 el("rect",{x:18,y:148,width:44,height:8,rx:4,fill:"#2a0a4d"},g);
 el("rect",{x:70,y:148,width:44,height:8,rx:4,fill:"#2a0a4d"},g);
 boss.node=g;boss.legs=[l1,l2];
}

function makeBulletNode(kind){
 var g=el("g",null,gBullets);
 if(kind==="ice"){
  el("polygon",{points:"-10,0 0,-4.5 10,0 0,4.5",fill:"#8cf7ff",stroke:"#114d63","stroke-width":1.2},g);
  el("circle",{cx:0,cy:0,r:2.4,fill:"#ffffff"},g);
 }else if(kind==="ice_wave"){
  el("polygon",{points:"-11,4 0,-8 11,4",fill:"#3dffca",stroke:"#a8ffea","stroke-width":1.2},g);
 }else if(kind==="split_orb"){
  el("circle",{cx:0,cy:0,r:11,fill:"#3dffca",opacity:.35},g);
  el("polygon",{points:"0,-8 8,0 0,8 -8,0",fill:"#7ef9ff",stroke:"#ffffff","stroke-width":1.4},g);
 }else if(kind==="mortar"){
  el("circle",{cx:0,cy:0,r:9,fill:"#ff5500",opacity:.45},g);
  el("circle",{cx:0,cy:0,r:5.5,fill:"#a8191e",stroke:"#ffb347","stroke-width":1.5},g);
 }else if(kind==="fire"){
  el("circle",{cx:0,cy:0,r:8.5,fill:"#ff5500",opacity:.48},g);
  el("circle",{cx:0,cy:0,r:5,fill:"#ffe066"},g);
 }else if(kind){
  el("circle",{cx:0,cy:0,r:8,fill:"#ff2e88",opacity:.35},g);
  el("circle",{cx:0,cy:0,r:4.5,fill:"#ff7ba9"},g);
 }else{
  el("rect",{x:-3,y:-4,width:22,height:8,rx:4,fill:"#3fe0ff",opacity:.35},g);
  el("rect",{x:0,y:-2.5,width:16,height:5,rx:2.5,fill:"#bff4ff"},g);
 }
 return g;
}
function shoot(){
 var p=player,n=p.power>=3?3:1;
 var bx=p.facing>0?p.x+p.w:p.x-14,by=p.y+18;
 for(var i=0;i<n;i++){
  var ang=n===3?(i-1)*.16:0;
  bullets.push({x:bx,y:by,vx:p.facing*Math.cos(ang)*BSPD,vy:Math.sin(ang)*BSPD,
   w:16,h:8,from:"p",dmg:1,ttl:1.2,node:makeBulletNode(false)});
 }
 p.fireCd=p.power>=2?.21:.32;p.mzT=.07;AudioFX.shoot();
}
function enemyShot(x,y,tx,ty,spd,kind){
 var dx=tx-x,dy=ty-y,L=Math.sqrt(dx*dx+dy*dy)||1;
 bullets.push({x:x,y:y,vx:dx/L*spd,vy:dy/L*spd,w:12,h:12,from:"e",dmg:14,ttl:3.2,node:makeBulletNode(kind||true)});
}
function spawnParts(x,y,color,n,spd){
 for(var i=0;i<n;i++){
  if(parts.length>220)break;
  var a=rnd(0,Math.PI*2),v=rnd(spd*.3,spd);
  parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,r:rnd(2,5),
   life:rnd(.35,.7),max:.7,color:color,node:null});
  var q=parts[parts.length-1];
  q.node=el("circle",{cx:q.x,cy:q.y,r:q.r,fill:color},gFx);
 }
}
function scoreAdd(v){G.score+=v;}

function setState(s){
 G.prev=G.state;G.state=s;
 ovMenu.setAttribute("visibility",s==="MENU"?"visible":"hidden");
 ovPause.setAttribute("visibility",s==="PAUSED"?"visible":"hidden");
 ovOver.setAttribute("visibility",s==="GAMEOVER"?"visible":"hidden");
 ovWin.setAttribute("visibility",s==="VICTORY"?"visible":"hidden");
}
function selectStage(idx){
 G.stage=clamp(idx,0,STAGES.length-1);
 var st=curStage();
 var cardStyles=[
  {onFill:"#101a3d",offFill:"#0c1126",offStroke:"#3d4a73",offTag:"#6f84b8"},
  {onFill:"#281016",offFill:"#180b12",offStroke:"#57414b",offTag:"#8b6b63"},
  {onFill:"#0a2a33",offFill:"#071820",offStroke:"#2b5663",offTag:"#5f8c96"}
 ];
 for(var i=0;i<STAGES.length;i++){
  var on=i===G.stage,cfg=STAGES[i],cs=cardStyles[i];
  $("stageCard"+i).setAttribute("fill",on?cs.onFill:cs.offFill);
  $("stageCard"+i).setAttribute("stroke",on?cfg.accent:cs.offStroke);
  $("stageCard"+i).setAttribute("stroke-width",on?"2.5":"1.5");
  $("stageTag"+i).textContent=on?"▶ 已選擇":"點擊選擇";
  $("stageTag"+i).setAttribute("fill",on?cfg.accent:cs.offTag);
 }
 $("btnStartLabel").textContent="開始 STAGE "+(G.stage+1);
 $("btnStartLabel").setAttribute("fill",st.accent);
 $("btnStart").querySelector("rect").setAttribute("stroke",st.accent);
 $("hudStage").textContent=st.name;
 $("hudStage").setAttribute("fill",st.hudColor);
 if(G.state==="MENU"){
  G.camX=0;
  buildStageScene(st);
  resetPlayer();
  resetEntities();
 }
}
function startGame(stageIdx){
 if(typeof stageIdx==="number")G.stage=clamp(stageIdx,0,STAGES.length-1);
 var st=curStage();
 buildStageScene(st);
 resetPlayer();
 resetEntities();
 G.score=0;G.time=0;G.camX=0;G.bossOn=false;G.winT=-1;G.sweep=false;
 $("hudStage").textContent=st.name;
 $("hudStage").setAttribute("fill",st.hudColor);
 AudioFX.setEnabled(true);
 setState("PLAYING");
 updateHud();
}
function returnToMenu(){
 G.bossOn=false;G.winT=-1;G.camX=0;
 $("bossBar").setAttribute("visibility","hidden");
 setState("MENU");
 selectStage(G.stage);
}
function onWinPrimary(){
 if(G.stage<STAGES.length-1)startGame(G.stage+1);
 else startGame(G.stage);
}
function hurtPlayer(d,dir){
 var p=player;
 if(p.invuln>0||p.dashT>0)return;
 p.hp-=d;p.invuln=1.1;p.vx=dir*260;p.vy=-280;G.shakeT=.25;
 spawnParts(p.x+p.w/2,p.y+p.h/2,"#ff4b5c",10,260);AudioFX.hit();
 if(p.hp<=0){p.hp=0;$("overScore").textContent="SCORE "+G.score;setState("GAMEOVER");AudioFX.gameOver();}
}
function killEnemy(e,idx){
 spawnParts(e.x+e.w/2,e.y+e.h/2,"#ffd23f",14,300);
 spawnParts(e.x+e.w/2,e.y+e.h/2,"#ff5a3c",10,220);AudioFX.enemyKill();
 scoreAdd(e.val);
 e.node.remove();enemies.splice(idx,1);
 if(Math.random()<.12)makeItem("heart",e.x+e.w/2,e.y);
}

function physics(e,dt){
 e.vy=Math.min(e.vy+GRAV*dt,e.maxFall);
 e.x+=e.vx*dt;resolveAxis(e,"x");
 var wasAir=!e.grounded;
 e.y+=e.vy*dt;e.grounded=false;resolveAxis(e,"y");
 if(wasAir&&e.grounded)return true;
 return false;
}
function resolveAxis(e,axis){
 for(var i=0;i<PLATS.length;i++){
  var pl=PLATS[i];
  if(!aabb(e,pl))continue;
  if(axis==="x"){
   if(e.vx>0)e.x=pl.x-e.w;else if(e.vx<0)e.x=pl.x+pl.w;
  }else{
   if(e.vy>0){e.y=pl.y-e.h;e.vy=0;e.grounded=true;e.plat=pl;}
   else if(e.vy<0){e.y=pl.y+pl.h;e.vy=0;}
  }
 }
}

function updatePlayer(dt){
 var p=player,K=G.keys;
 var mv=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0);
 if(p.dashT>0){
  p.dashT-=dt;p.vx=p.facing*DASH_SPD;p.vy=0;
 }else{
  var tgt=mv*MOVE,k=p.grounded?14:7;
  p.vx+=(tgt-p.vx)*Math.min(1,k*dt);
  if(mv!==0)p.facing=mv;
 }
 p.dashCd-=dt;
 if(G.dashQ){G.dashQ=false;if(p.dashCd<=0&&p.dashT<=0){p.dashT=DASH_T;p.dashCd=DASH_CD;p.invuln=Math.max(p.invuln,DASH_T+.08);spawnParts(p.x+p.w/2,p.y+p.h/2,"#3fe0ff",8,180);AudioFX.dash();}}
 if(p.grounded){p.coyote=.09;p.jumpsUsed=0;}else p.coyote-=dt;
 if(G.jumpQ){
  G.jumpQ=false;
  if(p.coyote>0){p.vy=JUMP_V;p.jumpsUsed=1;p.coyote=0;AudioFX.jump();}
  else if(p.jumpsUsed<2){p.vy=DJ_V;p.jumpsUsed=2;spawnParts(p.x+p.w/2,p.y+p.h,"#3fe0ff",6,140);AudioFX.doubleJump();}
 }
 if(!(K.Space||K.KeyW||K.ArrowUp)&&p.vy<-260)p.vy=-260;
 var landed=physics(p,dt);
 if(landed){spawnParts(p.x+p.w/2,p.y+p.h,"#8fa2ff",5,120);AudioFX.land();}
 if(p.fireCd>0)p.fireCd-=dt;
 if(p.mzT>0)p.mzT-=dt;
 if((K.KeyZ||K.KeyJ)&&p.fireCd<=0)shoot();
 p.invuln-=dt;
 if(G.bossOn)p.x=clamp(p.x,6200,WORLD_W-p.w);
 else p.x=clamp(p.x,0,WORLD_W-p.w);
 if(p.grounded&&p.plat&&p.plat.ground)p.lastSafeX=p.x;
 if(p.y>640){
  p.hp-=20;G.shakeT=.3;
  if(p.hp<=0){p.hp=0;$("overScore").textContent="SCORE "+G.score;setState("GAMEOVER");AudioFX.gameOver();return;}
  p.x=p.lastSafeX;p.y=GY-260;p.vx=0;p.vy=0;p.invuln=1.4;
 }
 p.animT+=dt;
}
function updateRoller(e,p,dt){
 var dx=(p.x+p.w/2)-(e.x+e.w/2),dy=Math.abs((p.y+p.h)-(e.y+e.h));
 if(e.mode==="patrol"){
  e.cd-=dt;
  e.x+=e.dir*e.vx*dt;
  if(e.x<e.x0){e.x=e.x0;e.dir=1;}
  if(e.x+e.w>e.x1){e.x=e.x1-e.w;e.dir=-1;}
  e.rot=(e.rot+e.dir*e.vx*dt*3.2)%360;
  if(G.state!=="MENU"&&e.cd<=0&&Math.abs(dx)<290&&dy<110){
   e.mode="charge";e.stateT=.45;e.rushDir=dx>=0?1:-1;e.core.setAttribute("fill","#ffffff");
  }
 }else if(e.mode==="charge"){
  e.stateT-=dt;
  e.rot=(e.rot+e.rushDir*720*dt)%360;
  var jit=Math.sin(e.t*60)*2.5;
  e.body.setAttribute("transform","translate("+jit.toFixed(1)+",5) scale(1.12,0.88)");
  if(Math.floor(e.t*20)!==Math.floor((e.t-dt)*20))spawnParts(e.x+22,e.y+40,"#ff7a2b",2,110);
  if(e.stateT<=0){e.mode="rush";e.stateT=.9;e.body.setAttribute("transform","");}
 }else{
  e.stateT-=dt;
  e.x+=e.rushDir*290*dt;
  e.rot=(e.rot+e.rushDir*860*dt)%360;
  if(Math.floor(e.t*24)!==Math.floor((e.t-dt)*24))spawnParts(e.x+22,e.y+42,"#ff5500",2,120);
  var hitEdge=false;
  if(e.x<=e.x0){e.x=e.x0;hitEdge=true;}
  if(e.x+e.w>=e.x1){e.x=e.x1-e.w;hitEdge=true;}
  if(hitEdge||e.stateT<=0){e.mode="patrol";e.dir=e.rushDir;e.cd=2.0;e.core.setAttribute("fill","#ffe066");}
 }
 e.wheel.setAttribute("transform","rotate("+e.rot.toFixed(1)+" 22 22)");
}
function updateBat(e,p,dt){
 var dx=(p.x+p.w/2)-(e.x+e.w/2);
 if(e.mode==="cruise"){
  e.cd-=dt;
  e.x+=e.dir*e.vx*dt;
  if(e.x<e.x0){e.x=e.x0;e.dir=1;}
  if(e.x+e.w>e.x1){e.x=e.x1-e.w;e.dir=-1;}
  e.y=e.y0+Math.sin(e.t*3.8)*14;
  if(G.state!=="MENU"&&e.cd<=0&&Math.abs(dx)<250&&p.y>e.y-10){
   e.mode="lock";e.stateT=.35;e.dir=dx>=0?1:-1;e.eyes.setAttribute("fill","#ff2e4c");
  }
 }else if(e.mode==="lock"){
  e.stateT-=dt;
  e.y+=(e.y0-16-e.y)*Math.min(1,dt*8);
  e.dir=dx>=0?1:-1;
  if(e.stateT<=0){
   var tx=clamp(p.x+p.w/2+e.dir*40,e.x0-80,e.x1+80),ty=Math.min(GY-52,p.y+16);
   var vx=(tx-e.x)/.5;
   e.diveVx=Math.abs(vx)<160?e.dir*180:clamp(vx,-340,340);
   e.diveVy=(ty-e.y)/.36+.5*420*.36;
   e.mode="swoop";e.stateT=.72;
  }
 }else if(e.mode==="swoop"){
  e.stateT-=dt;
  e.x=clamp(e.x+e.diveVx*dt,30,GOAL_X-60);
  e.y+=e.diveVy*dt;
  e.diveVy-=420*dt;
  if(e.y>GY-50){e.y=GY-50;if(e.diveVy>0)e.diveVy=-140;}
  if(e.stateT<=0||(e.diveVy<0&&e.y<=e.y0+10))e.mode="climb";
 }else{
  e.y+=(e.y0-e.y)*Math.min(1,dt*5);
  if(Math.abs(e.y-e.y0)<6){e.y=e.y0;e.mode="cruise";e.cd=2.2;e.eyes.setAttribute("fill","#ffe066");}
 }
 var flap=e.mode==="swoop"?-24:Math.sin(e.t*(e.mode==="lock"?28:14))*26;
 e.wings[0].setAttribute("transform","rotate("+flap.toFixed(1)+" 24 14)");
 e.wings[1].setAttribute("transform","rotate("+(-flap*.7).toFixed(1)+" 24 14)");
 e.flip.setAttribute("transform",e.dir<0?"translate(48,0) scale(-1,1)":"");
}
function updateMortar(e,p,dt){
 var dx=(p.x+p.w/2)-(e.x+e.w/2);
 e.dir=dx>=0?1:-1;
 e.dirG.setAttribute("transform",e.dir<0?"translate(54,0) scale(-1,1)":"");
 if(G.state!=="MENU"&&Math.abs(dx)<560){
  e.ft-=dt;
  if(e.ft<=.5&&e.ft>0){
   e.glow.setAttribute("opacity",clamp((.5-e.ft)/.5,0,1).toFixed(2));
  }
  if(e.ft<=0){
   e.ft=2.5;e.recoil=1;e.glow.setAttribute("opacity",0);
   var mx=e.x+(e.dir>0?40:14),my=e.y+8;
   spawnParts(mx,my,"#ffe066",6,180);
   var vys=[-470,-540],scales=[.78,1.12];
   for(var s=0;s<2;s++){
    var vy0=vys[s],tf=(-vy0+Math.sqrt(vy0*vy0+2*820*(GY-my)))/820;
    var rawVx=(dx*scales[s])/tf;
    var vx=Math.abs(rawVx)<75?e.dir*(85+s*80):clamp(rawVx,-360,360);
    bullets.push({x:mx,y:my,vx:vx,vy:vy0,w:13,h:13,from:"e",dmg:15,ttl:3.5,grav:820,node:makeBulletNode("mortar")});
   }
  }
 }else e.glow.setAttribute("opacity",0);
 e.recoil=Math.max(0,e.recoil-dt*4.5);
 e.barrel.setAttribute("transform","translate(0,"+(e.recoil*7).toFixed(1)+")");
}
function updateObstacles(dt){
 var p=player;
 for(var i=0;i<obstacles.length;i++){
  var o=obstacles[i];
  if(o.kind==="move_plat"){
   o.t+=dt;
   var nx=o.ox+Math.sin(o.t*o.spd)*o.rx,ny=o.oy+Math.sin(o.t*o.spd)*o.ry;
   o.plat.dx=nx-o.plat.x;o.plat.dy=ny-o.plat.y;
   o.plat.x=nx;o.plat.y=ny;
   o.node.setAttribute("transform","translate("+nx.toFixed(1)+","+ny.toFixed(1)+")");
   if(p&&p.grounded&&p.plat===o.plat){p.x+=o.plat.dx;p.y+=o.plat.dy;}
  }else if(o.kind==="ice_spike"){
   if(p&&aabb(o,p))hurtPlayer(16,(p.x<o.x?-1:1));
  }else if(o.kind==="cryo_gate"){
   var cyc=(G.time+o.phase)%3.0;
   if(cyc<1.4){
    o.active=false;o.warn.setAttribute("opacity",0);o.beam.setAttribute("opacity",0);
   }else if(cyc<1.9){
    o.active=false;o.warn.setAttribute("opacity",(Math.floor(cyc*20)%2===0?.85:.25));o.beam.setAttribute("opacity",0);
   }else{
    o.active=true;o.warn.setAttribute("opacity",0);o.beam.setAttribute("opacity",.88);
    if(p&&aabb(o,p))hurtPlayer(18,(p.x<o.x?-1:1));
   }
  }
 }
}
function updateHopper(e,p,dt){
 var dx=(p.x+p.w/2)-(e.x+e.w/2);
 if(e.mode==="idle"){
  e.stateT-=dt;
  if(e.stateT<.25)e.body.setAttribute("transform","translate(0,5) scale(1.08,0.86)");
  if(e.stateT<=0){
   e.mode="jump";e.vy=-560;e.dir=dx>=0?1:-1;e.vx=e.dir*165;
   e.body.setAttribute("transform","");
   e.legs[0].setAttribute("transform","rotate(18 14 24)");
   e.legs[1].setAttribute("transform","rotate(-18 30 24)");
  }
 }else{
  e.vy+=GRAV*.72*dt;
  e.x=clamp(e.x+e.vx*dt,e.x0,e.x1-e.w);
  e.y+=e.vy*dt;
  if(e.y>=GY-e.h){
   e.y=GY-e.h;e.vy=0;e.vx=0;e.mode="idle";e.stateT=.75;
   e.legs[0].setAttribute("transform","");e.legs[1].setAttribute("transform","");
   if(G.state!=="MENU"&&Math.abs(dx)<580){
    spawnParts(e.x+e.w/2,GY-4,"#7ef9ff",6,150);
    bullets.push({x:e.x+6,y:GY-12,vx:-220,vy:0,w:18,h:10,from:"e",dmg:13,ttl:1.1,node:makeBulletNode("ice_wave")});
    bullets.push({x:e.x+e.w-24,y:GY-12,vx:220,vy:0,w:18,h:10,from:"e",dmg:13,ttl:1.1,node:makeBulletNode("ice_wave")});
   }
  }
 }
}
function updatePrism(e,p,dt){
 e.orbRing.setAttribute("transform","rotate("+((e.t*140)%360).toFixed(1)+" 19 23)");
 var dx=(p.x+p.w/2)-(e.x+19);
 if(e.mode==="hover"){
  e.cd-=dt;
  e.y=e.y0+Math.sin(e.t*2.8)*14;
  if(G.state!=="MENU"&&Math.abs(dx)<540&&e.cd<=0){e.mode="blink";e.stateT=.25;}
 }else if(e.mode==="blink"){
  e.stateT-=dt;
  var sc=clamp(e.stateT/.25,.15,1);
  e.core.setAttribute("transform","translate(19,23) scale("+sc.toFixed(2)+") translate(-19,-23)");
  if(e.stateT<=0){
   spawnParts(e.x+19,e.y+23,"#3dffca",6,160);
   var nx=clamp(e.x+(e.x<(e.x0+e.x1)/2?rnd(90,150):-rnd(90,150)),e.x0,e.x1-e.w);
   e.x=nx;e.y=clamp(e.y0+(e.y>e.y0?-36:36),150,310);
   e.core.setAttribute("transform","");
   spawnParts(e.x+19,e.y+23,"#7ef9ff",6,160);
   e.mode="charge";e.stateT=.55;
  }
 }else{
  e.stateT-=dt;
  e.chargeRing.setAttribute("opacity",clamp((.55-e.stateT)/.55,0,1).toFixed(2));
  if(e.stateT<=0){
   e.chargeRing.setAttribute("opacity",0);
   for(var k=0;k<4;k++){
    var ang=Math.PI/4+k*Math.PI/2;
    bullets.push({x:e.x+19,y:e.y+23,vx:Math.cos(ang)*240,vy:Math.sin(ang)*240,w:12,h:12,from:"e",dmg:13,ttl:2.6,node:makeBulletNode("ice")});
   }
   e.mode="hover";e.cd=1.6;
  }
 }
}
function updateCryoSpire(e,p,dt){
 e.recoil=Math.max(0,e.recoil-dt*3.5);
 var bob=Math.sin(e.t*3.2)*5-e.recoil*6;
 e.crown.setAttribute("transform","translate(0,"+bob.toFixed(1)+")");
 var dx=(p.x+p.w/2)-(e.x+20);
 if(G.state!=="MENU"&&Math.abs(dx)<560){
  e.ft-=dt;
  if(e.ft<=.5&&e.ft>0)e.beamCore.setAttribute("opacity",(.3+clamp((.5-e.ft)/.5,0,1)*.65).toFixed(2));
  if(e.ft<=0){
   e.ft=2.9;e.recoil=1;e.beamCore.setAttribute("opacity",.3);
   var sx=e.x+20,sy=e.y+18,tx=p.x+p.w/2,ty=p.y+p.h/2,L=Math.sqrt((tx-sx)*(tx-sx)+(ty-sy)*(ty-sy))||1;
   spawnParts(sx,sy,"#a8ffea",6,160);
   bullets.push({x:sx,y:sy,vx:(tx-sx)/L*175,vy:(ty-sy)/L*175,w:16,h:16,from:"e",dmg:16,ttl:2.2,splitT:.72,isSplitOrb:true,node:makeBulletNode("split_orb")});
  }
 }else e.beamCore.setAttribute("opacity",.3);
}
function updateEnemies(dt){
 var p=player;
 for(var i=enemies.length-1;i>=0;i--){
  var e=enemies[i];e.t+=dt;
  if(e.type==="walker"){
   e.x+=e.dir*e.vx*dt;
   if(e.x<e.x0){e.x=e.x0;e.dir=1;}if(e.x+e.w>e.x1){e.x=e.x1-e.w;e.dir=-1;}
   var sw=Math.sin(e.t*10)*22;
   e.legs[0].setAttribute("transform","rotate("+sw+" 11 36)");
   e.legs[1].setAttribute("transform","rotate("+(-sw)+" 30 36)");
  }else if(e.type==="drone"){
   e.x+=e.dir*e.vx*dt;
   if(e.x<e.x0){e.x=e.x0;e.dir=1;}if(e.x+e.w>e.x1){e.x=e.x1-e.w;e.dir=-1;}
   e.rotor.setAttribute("transform","rotate("+(e.t*720)%360+" 20 -2)");
   e.y=e.y0+Math.sin(e.t*3)*24;
  }else if(e.type==="turret"){
   var dx=(p.x+p.w/2)-(e.x+26);
   e.barrel.setAttribute("transform",dx<0?"translate(52,0) scale(-1,1)":"");
   e.ft-=dt;
   if(e.ft<=0&&Math.abs(dx)<520&&G.state!=="MENU"){
    e.ft=2.1;
    enemyShot(e.x+26,e.y+8,p.x+p.w/2,p.y+p.h/2,270);
   }
  }else if(e.type==="roller")updateRoller(e,p,dt);
  else if(e.type==="bat")updateBat(e,p,dt);
  else if(e.type==="mortar")updateMortar(e,p,dt);
  else if(e.type==="hopper")updateHopper(e,p,dt);
  else if(e.type==="prism")updatePrism(e,p,dt);
  else if(e.type==="cryo_spire")updateCryoSpire(e,p,dt);
  if(aabb(e,p)){
   var dmg=(e.type==="roller"&&e.mode==="rush")?16:(e.type==="bat"&&e.mode==="swoop")?14:12;
   hurtPlayer(dmg,(p.x<e.x?-1:1));
  }
 }
}
function updateDragonBoss(b,p,dt){
 if(!b.active){
  if(Math.abs(p.x-b.x)<620){b.active=true;$("bossBar").setAttribute("visibility","visible");}
  b.t+=dt;
  var idleY=b.y+Math.sin(b.t*2.5)*6;
  b.node.setAttribute("transform","translate("+b.x+","+idleY+")");
  b.flip.setAttribute("transform","translate(156,0) scale(-1,1)");
  return;
 }
 b.t+=dt;
 if(b.mode!=="dive")b.face=(p.x+p.w/2>b.x+b.w/2)?1:-1;
 var enr=b.hp<b.maxHp*.45,shakeDx=0;
 if(b.mode==="hover"){
  var desiredX=clamp(p.x+(p.x<6680?220:-340),6310,7020);
  b.vx+=(clamp((desiredX-b.x)*2.2,-210,210)-b.vx)*Math.min(1,dt*3);
  b.x=clamp(b.x+b.vx*dt,6310,7020);
  var targetY=(enr?175:200)+Math.sin(b.t*2.3)*48;
  b.vy=(targetY-b.y)*3.5;
  b.y=clamp(b.y+b.vy*dt,100,320);
  b.volT-=dt;
  if(b.volT<=0){
   b.volT=enr?1.55:2.15;
   var cx=b.x+(b.face>0?b.w-22:22),cy=b.y+46;
   var baseAng=Math.atan2((p.y+p.h/2)-cy,(p.x+p.w/2)-cx);
   var cnt=enr?5:4,spread=.18;
   for(var k=0;k<cnt;k++){
    var a=baseAng+(k-(cnt-1)/2)*spread;
    bullets.push({x:cx,y:cy,vx:Math.cos(a)*310,vy:Math.sin(a)*310,w:14,h:14,from:"e",dmg:15,ttl:3.4,node:makeBulletNode("fire")});
   }
  }
  if(enr){
   b.rainT-=dt;
   if(b.rainT<=0){
    b.rainT=2.4;
    for(var r=-1;r<=1;r++){
     var rx=clamp(b.x+b.w/2+r*95,6320,7100);
     bullets.push({x:rx,y:b.y+b.h-10,vx:r*40,vy:250,w:14,h:14,from:"e",dmg:14,ttl:3.0,node:makeBulletNode("fire")});
    }
   }
  }
  b.diveT-=dt;
  if(b.diveT<=0){
   b.mode="charge";b.chargeT=.65;
   b.diveTx=clamp(p.x+p.w/2,6340,7060);b.diveTy=GY-b.h-8;
   b.eye.setAttribute("fill","#ffffff");
  }
 }else if(b.mode==="charge"){
  b.chargeT-=dt;
  b.y+=(160-b.y)*Math.min(1,dt*6);
  shakeDx=Math.sin(b.t*45)*3;
  if(Math.floor(b.t*18)!==Math.floor((b.t-dt)*18))spawnParts(b.x+b.w/2,b.y+b.h/2,"#ffb347",3,160);
  if(b.chargeT<=0){
   b.mode="dive";b.diveTimer=1.05;
   var dx=b.diveTx-(b.x+b.w/2),dy=b.diveTy-b.y,L=Math.sqrt(dx*dx+dy*dy)||1;
   var spd=enr?620:540;
   b.diveVx=dx/L*spd;b.diveVy=dy/L*spd;
   b.face=b.diveVx>=0?1:-1;
  }
 }else if(b.mode==="dive"){
  b.diveTimer-=dt;
  b.x+=b.diveVx*dt;b.y+=b.diveVy*dt;
  if(Math.floor(b.t*24)!==Math.floor((b.t-dt)*24))spawnParts(b.x+b.w/2,b.y+b.h/2,"#ff5e1f",4,180);
  if(b.x<=6300||b.x>=7030||b.y>=GY-b.h-6||b.diveTimer<=0){
   b.x=clamp(b.x,6300,7030);
   b.y=clamp(b.y,90,GY-b.h-6);
   b.mode="recover";b.diveT=enr?3.8:4.8;
   b.eye.setAttribute("fill","#fff3a8");
  }
 }else{
  b.vx*=1-Math.min(1,dt*4);
  b.y+=(205-b.y)*Math.min(1,dt*4.5);
  if(b.y<=225)b.mode="hover";
 }
 var flap=b.mode==="dive"?-28:Math.sin(b.t*(b.mode==="charge"?18:9))*22;
 b.wings[0].setAttribute("transform","rotate("+flap+" 72 44)");
 b.wings[1].setAttribute("transform","rotate("+(-flap*.7)+" 66 48)");
 b.thruster.setAttribute("transform","translate(22,52) scale("+(0.85+Math.sin(b.t*28)*.25)+" 1) translate(-22,-52)");
 b.node.setAttribute("transform","translate("+Math.round(b.x+shakeDx)+","+Math.round(b.y)+")");
 b.flip.setAttribute("transform",b.face<0?"translate(156,0) scale(-1,1)":"");
 $("bossHp").setAttribute("width",436*clamp(b.hp/b.maxHp,0,1));
 if(aabb(b,p))hurtPlayer(b.mode==="dive"?24:18,(p.x<b.x?-1:1));
}
function updateMatrixBoss(b,p,dt){
 if(!b.active){
  if(Math.abs(p.x-b.x)<620){b.active=true;$("bossBar").setAttribute("visibility","visible");}
  b.t+=dt;
  b.node.setAttribute("transform","translate("+b.x+","+Math.round(b.y+Math.sin(b.t*2)*6)+")");
  b.outerRing.setAttribute("transform","rotate("+((b.t*36)%360).toFixed(1)+" 68 68)");
  b.innerRing.setAttribute("transform","rotate("+((-b.t*60)%360).toFixed(1)+" 68 68)");
  return;
 }
 b.t+=dt;
 var enr=b.hp<b.maxHp*.45,rad=(b.mode==="spiral"?96:(b.mode==="teleport_out"||b.mode==="teleport_in")?30:78)+Math.sin(b.t*3)*6;
 var fPos=[];
 for(var fi=0;fi<4;fi++){
  var fa=b.t*1.4+fi*Math.PI/2,fx=68+Math.cos(fa)*rad,fy=68+Math.sin(fa)*rad;
  b.funnels[fi].setAttribute("transform","translate("+fx.toFixed(1)+","+fy.toFixed(1)+") rotate("+((fa*180/Math.PI+90)%360).toFixed(1)+")");
  fPos.push([b.x+fx,b.y+fy]);
 }
 if(b.mode==="hover"){
  b.y=195+Math.sin(b.t*2)*28;
  b.volT-=dt;
  if(b.volT<=0){
   b.volT=enr?1.45:2.0;
   for(var k=0;k<4;k++){
    var dx=(p.x+p.w/2)-fPos[k][0],dy=(p.y+p.h/2)-fPos[k][1],L=Math.sqrt(dx*dx+dy*dy)||1;
    bullets.push({x:fPos[k][0],y:fPos[k][1],vx:dx/L*285,vy:dy/L*285,w:12,h:12,from:"e",dmg:14,ttl:3.0,node:makeBulletNode("ice")});
   }
  }
  b.orbT-=dt;
  if(b.orbT<=0){b.orbT=enr?3.4:4.6;b.mode="orb_cast";b.stateT=.45;b.eye.setAttribute("fill","#3dffca");}
  b.tpT-=dt;
  if(b.tpT<=0){b.tpT=enr?3.2:4.4;b.mode="teleport_out";b.stateT=.35;}
 }else if(b.mode==="teleport_out"){
  b.stateT-=dt;
  var sc=clamp(b.stateT/.35,.1,1);
  b.core.setAttribute("transform","translate(68,68) scale("+sc.toFixed(2)+") translate(-68,-68)");
  if(b.stateT<=0){
   spawnParts(b.x+68,b.y+68,"#3dffca",14,260);
   var tpSpots=[[6370,185],[6660,165],[6910,185],[6430,260],[6860,260]];
   b.tpIdx=(b.tpIdx+1+Math.floor(Math.random()*2))%tpSpots.length;
   b.x=tpSpots[b.tpIdx][0];b.y=tpSpots[b.tpIdx][1];
   b.mode="teleport_in";b.stateT=.3;
   spawnParts(b.x+68,b.y+68,"#a8ffea",14,260);
  }
 }else if(b.mode==="teleport_in"){
  b.stateT-=dt;
  var sci=clamp(1-b.stateT/.3,.1,1);
  b.core.setAttribute("transform","translate(68,68) scale("+sci.toFixed(2)+") translate(-68,-68)");
  if(b.stateT<=0){b.core.setAttribute("transform","");b.mode="spiral";b.stateT=1.2;b.spiralTick=0;}
 }else if(b.mode==="spiral"){
  b.stateT-=dt;b.spiralTick-=dt;
  if(b.spiralTick<=0){
   b.spiralTick=enr?.11:.15;b.spiralAng+=.42;
   var arms=enr?4:2;
   for(var m=0;m<arms;m++){
    var sa=b.spiralAng+m*(Math.PI*2/arms);
    bullets.push({x:b.x+68,y:b.y+68,vx:Math.cos(sa)*260,vy:Math.sin(sa)*260,w:12,h:12,from:"e",dmg:14,ttl:3.2,node:makeBulletNode("ice")});
   }
  }
  if(b.stateT<=0)b.mode="hover";
 }else if(b.mode==="orb_cast"){
  b.stateT-=dt;
  if(b.stateT<=0){
   b.eye.setAttribute("fill","#ffffff");
   var cnt=enr?4:3,cx=b.x+68,cy=b.y+68,baseA=Math.atan2((p.y+p.h/2)-cy,(p.x+p.w/2)-cx);
   for(var q=0;q<cnt;q++){
    var oa=baseA+(q-(cnt-1)/2)*.34;
    bullets.push({x:cx,y:cy,vx:Math.cos(oa)*195,vy:Math.sin(oa)*195,w:16,h:16,from:"e",dmg:16,ttl:2.4,splitT:.75,isSplitOrb:true,node:makeBulletNode("split_orb")});
   }
   b.mode="hover";
  }
 }
 b.outerRing.setAttribute("transform","rotate("+((b.t*(b.mode==="spiral"?160:48))%360).toFixed(1)+" 68 68)");
 b.innerRing.setAttribute("transform","rotate("+((-b.t*(b.mode==="spiral"?220:80))%360).toFixed(1)+" 68 68)");
 b.node.setAttribute("transform","translate("+Math.round(b.x)+","+Math.round(b.y)+")");
 $("bossHp").setAttribute("width",436*clamp(b.hp/b.maxHp,0,1));
 if(aabb(b,p))hurtPlayer(18,(p.x<b.x?-1:1));
}
function updateBoss(dt){
 var b=boss,p=player;
 if(!b||b.dead){
  if(b&&b.dead){
   b.deadT+=dt;
   if(b.deadT<.8&&Math.floor(b.deadT/.16)!==Math.floor((b.deadT-dt)/.16))
    spawnParts(b.x+rnd(10,b.w-10),b.y+rnd(10,b.h-10),pick(["#ffd23f","#ff5a3c","#ff2e88"]),12,340);
   if(b.deadT>1.3&&G.winT<0){$("winScore").textContent="SCORE "+G.score+"  TIME "+Math.floor(G.time)+"s";G.winT=0;}
   if(b.deadT>1.5&&(G.state==="BOSS"||G.state==="PLAYING")){
    $("winSub").textContent="VICTORY — "+curStage().bossName+" 已摧毀";
    $("btnWinPrimaryLabel").textContent=G.stage<STAGES.length-1?"下一關 STAGE "+(G.stage+2):"再玩一次 AGAIN";
    setState("VICTORY");AudioFX.victory();
   }
  }
  return;
 }
 if(b.kind==="matrix"){updateMatrixBoss(b,p,dt);return;}
 if(b.kind==="dragon"){updateDragonBoss(b,p,dt);return;}
 if(!b.active){
  if(Math.abs(p.x-b.x)<620){b.active=true;$("bossBar").setAttribute("visibility","visible");}
  b.node.setAttribute("transform","translate("+b.x+","+b.y+")");
  return;
 }
 b.t+=dt;b.face=(p.x>b.x)?1:-1;
 var enr=b.hp<b.maxHp*.4;
 if(b.grounded){
  b.vx=b.face*(enr?130:85);
  b.volT-=dt;
  if(b.volT<=0){
   b.volT=enr?1.4:2.2;
   var cx=b.x+b.w/2,cy=b.y+30;
   for(var k=-1;k<=1;k++){
    var dx=(p.x+p.w/2)-cx,dy=(p.y+p.h/2)-cy,a=Math.atan2(dy,dx)+k*.2;
    bullets.push({x:cx,y:cy,vx:Math.cos(a)*300,vy:Math.sin(a)*300,w:12,h:12,from:"e",dmg:16,ttl:3.4,node:makeBulletNode(true)});
   }
  }
  b.leapT-=dt;
  if(b.leapT<=0){b.leapT=5.5;b.vy=-760;b.vx=((p.x>b.x)?320:-320);}
 }else b.vx*=1-Math.min(1,dt*1.5);
 var landed=physics(b,dt);
 b.x=clamp(b.x,6300,7080);
 if(landed){G.shakeT=.3;spawnParts(b.x+b.w/2,b.y+b.h,"#b44cff",12,260);}
 var stomp=Math.sin(b.t*9)*(b.grounded&&Math.abs(b.vx)>10?14:0);
 b.legs[0].setAttribute("transform","translate(0,"+Math.max(0,stomp)+")");
 b.legs[1].setAttribute("transform","translate(0,"+Math.max(0,-stomp)+")");
 b.node.setAttribute("transform","translate("+b.x+","+b.y+")");
 $("bossHp").setAttribute("width",436*clamp(b.hp/b.maxHp,0,1));
 if(aabb(b,p))hurtPlayer(20,(p.x<b.x?-1:1));
}
function damageBoss(d){
 var b=boss;
 if(!b||b.dead||!b.active)return;
 b.hp-=d;
 spawnParts(b.x+rnd(15,b.w-15),b.y+rnd(15,b.h-15),"#ffd23f",5,200);AudioFX.bossHit();
 if(b.hp<=0){
  b.hp=0;b.dead=true;scoreAdd(1000);G.shakeT=.5;
  G.sweep=true;
  for(var i=enemies.length-1;i>=0;i--){killEnemy(enemies[i],i);}
  if(player)player.invuln=Math.max(player.invuln,2.5);
  spawnParts(b.x+b.w/2,b.y+b.h/2,"#ffffff",20,420);AudioFX.bossDeath();
 }
}
function updateBullets(dt){
 var p=player,i,j;
 if(G.sweep){
  for(i=bullets.length-1;i>=0;i--){
   if(bullets[i].from==="e"){bullets[i].node.remove();bullets.splice(i,1);}
  }
  G.sweep=false;
 }
 for(i=bullets.length-1;i>=0;i--){
  var bl=bullets[i];
  if(bl.grav)bl.vy+=bl.grav*dt;
  bl.ttl-=dt;bl.x+=bl.vx*dt;bl.y+=bl.vy*dt;
  var hitFloor=bl.grav&&bl.y>=GY-4;
  if(hitFloor)spawnParts(bl.x,GY-4,"#ff7a2b",5,160);
  var dead=bl.ttl<=0||bl.y>600||bl.y<-60||hitFloor;
  if(!dead&&bl.splitT>0){
   bl.splitT-=dt;
   if(bl.splitT<=0){
    spawnParts(bl.x,bl.y,"#7ef9ff",8,200);
    var baseA=Math.atan2((p.y+p.h/2)-bl.y,(p.x+p.w/2)-bl.x);
    for(var s=-1;s<=1;s++){
     var sa=baseA+s*.35;
     bullets.push({x:bl.x,y:bl.y,vx:Math.cos(sa)*320,vy:Math.sin(sa)*320,w:12,h:12,from:"e",dmg:13,ttl:2.6,fromSplit:true,node:makeBulletNode("ice")});
    }
    dead=true;
   }
  }
  if(!dead&&bl.from==="p"){
   for(j=enemies.length-1;j>=0;j--){
    var e=enemies[j];
    if(bl.x>e.x-4&&bl.x<e.x+e.w+4&&bl.y>e.y-4&&bl.y<e.y+e.h+4){
     e.hp-=bl.dmg;dead=true;
     spawnParts(bl.x,bl.y,"#bff4ff",4,160);AudioFX.enemyHit();
     if(e.hp<=0)killEnemy(e,j);
     break;
    }
   }
   if(!dead){
    for(var oi=obstacles.length-1;oi>=0;oi--){
     var ob=obstacles[oi];
     if(ob.kind==="ice_wall"&&bl.x>ob.x&&bl.x<ob.x+ob.w&&bl.y>ob.y&&bl.y<ob.y+ob.h){
      dead=true;
      if(ob.fragile){
       ob.hp-=bl.dmg;spawnParts(bl.x,bl.y,"#bff4ff",5,170);AudioFX.enemyHit();
       if(ob.hp<=0){
        var pi=PLATS.indexOf(ob.plat);if(pi>=0)PLATS.splice(pi,1);
        ob.node.remove();obstacles.splice(oi,1);scoreAdd(40);
        spawnParts(ob.x+16,ob.y+ob.h/2,"#8cf7ff",16,260);AudioFX.enemyKill();
       }
      }else spawnParts(bl.x,bl.y,"#7ef9ff",3,120);
      break;
     }
    }
   }
   if(!dead&&boss&&!boss.dead&&boss.active&&bl.x>boss.x&&bl.x<boss.x+boss.w&&bl.y>boss.y&&bl.y<boss.y+boss.h){damageBoss(bl.dmg);dead=true;}
  }else if(!dead){
   if(p.invuln<=0&&p.dashT<=0&&bl.x>p.x&&bl.x<p.x+p.w&&bl.y>p.y&&bl.y<p.y+p.h){hurtPlayer(bl.dmg,bl.vx>0?1:-1);dead=true;}
  }
  if(dead){bl.node.remove();bullets.splice(i,1);}
  else{
   var angStr=bl.isSplitOrb?" rotate("+((G.time*240)%360).toFixed(0)+")":(bl.from==="e"&&!bl.grav?" rotate("+(Math.atan2(bl.vy,bl.vx)*180/Math.PI).toFixed(1)+")":"");
   bl.node.setAttribute("transform","translate("+bl.x+","+bl.y+")"+angStr);
  }
 }
}
function updateItems(dt){
 var p=player;
 for(var i=items.length-1;i>=0;i--){
  var it=items[i];it.t+=dt;
  if(!it.taken&&aabb(it,p)){
   it.taken=true;
   if(it.kind==="heart"){p.hp=Math.min(p.maxHp,p.hp+30);spawnParts(it.x+14,it.y+14,"#ff4fa3",8,180);AudioFX.pickupHeart();}
   else if(it.kind==="gem"){scoreAdd(50);spawnParts(it.x+14,it.y+14,"#3fe0ff",8,180);AudioFX.pickupGem();}
   else{p.power=Math.min(3,p.power+1);spawnParts(it.x+14,it.y+14,"#ffd23f",10,220);AudioFX.pickupPower();}
   it.node.remove();items.splice(i,1);
  }
 }
}
function updateParts(dt){
 for(var i=parts.length-1;i>=0;i--){
  var q=parts[i];
  q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=700*dt;
  if(q.life<=0){q.node.remove();parts.splice(i,1);}
  else q.node.setAttribute("transform","translate("+q.x+","+q.y+") scale("+(q.life/q.max)+")");
 }
}
function updateCamera(dt){
 var p=player;
 var target=clamp(p.x-VIEW_W*.42+p.facing*40,G.bossOn?6240:0,WORLD_W-VIEW_W);
 G.camX+=(target-G.camX)*Math.min(1,dt*6);
}
function updateHud(){
 var p=player,pct=clamp(p.hp/p.maxHp,0,1);
 var f=$("hudHp");
 f.setAttribute("width",206*pct);
 f.setAttribute("fill",pct>.5?"#3dff8f":pct>.25?"#ffd23f":"#ff4b5c");
 $("hudScore").textContent="SCORE "+String(G.score).padStart(6,"0");
 for(var i=0;i<3;i++)$("pip"+i).setAttribute("fill",p.power>i?"#ffd23f":"#20304f");
 var pr=clamp(p.x/GOAL_X,0,1);
 $("progFill").setAttribute("width",318*pr);
 $("progMark").setAttribute("transform","translate("+(70+318*pr)+",517)");
}
function sim(dt){
 G.time+=dt;
 updateObstacles(dt);
 updatePlayer(dt);
 if(G.state==="GAMEOVER")return;
 updateEnemies(dt);
 updateBoss(dt);
 updateBullets(dt);
 updateItems(dt);
 if(!G.bossOn&&player.x>=GOAL_X){G.bossOn=true;G.shakeT=.35;if(boss&&!boss.dead){boss.active=true;$("bossBar").setAttribute("visibility","visible");setState("BOSS");}}
 updateCamera(dt);
 updateHud();
}
function render(){
 var shx=0,shy=0;
 if(G.shakeT>0){G.shakeT-=1/60;shx=rnd(-4,4);shy=rnd(-4,4);}
 world.setAttribute("transform","translate("+(-Math.round(G.camX)+shx)+","+shy+")");
 far.setAttribute("transform","translate("+(-G.camX*.25+shx*.4)+","+shy*.4+")");
 mid.setAttribute("transform","translate("+(-G.camX*.55+shx*.7)+","+shy*.7+")");
 var p=player;
 if(p){
  p.node.setAttribute("transform","translate("+Math.round(p.x)+","+Math.round(p.y)+")");
  p.flip.setAttribute("transform",p.facing<0?"translate(30,0) scale(-1,1)":"");
  var moving=Math.abs(p.vx)>30&&p.grounded;
  var a=moving?Math.sin(p.animT*16)*26:(p.grounded?0:(p.vy<0?-18:14));
  p.legL.setAttribute("transform","rotate("+a+" 10 33)");
  p.legR.setAttribute("transform","rotate("+(-a)+" 20 33)");
  p.muzzle.setAttribute("opacity",p.mzT>0?.95:0);
  p.node.setAttribute("opacity",(p.invuln>0&&Math.floor(p.animT*10)%2===0)?.35:1);
 }
 for(var i=0;i<enemies.length;i++){
  var e=enemies[i];
  e.node.setAttribute("transform","translate("+Math.round(e.x)+","+Math.round(e.y)+")");
 }
 for(var j=0;j<items.length;j++){
  var it=items[j];
  var bob=Math.sin(it.t*3)*5;
  if(it.kind==="power")it.node.setAttribute("transform","translate("+(it.x+14)+","+(it.y+14+bob)+") rotate("+(it.t*80)%360+") translate(-14,-14)");
  else it.node.setAttribute("transform","translate("+(it.x+14)+","+(it.y+14+bob)+") translate(-14,-14)");
 }
}
function updateBgAnim(dt){
 bgAnim.t+=dt;
 var t=bgAnim.t,i;
 for(i=0;i<bgAnim.beams.length;i++){
  var b=bgAnim.beams[i];
  b.node.setAttribute("transform","rotate("+(b.base+Math.sin(t*b.spd+b.ph)*b.amp).toFixed(2)+" "+b.px+" "+b.py+")");
 }
 for(i=0;i<bgAnim.cars.length;i++){
  var c=bgAnim.cars[i];
  c.x+=c.vx*dt;
  if(c.vx>0&&c.x>2950)c.x=-160;
  else if(c.vx<0&&c.x<-160)c.x=2950;
  c.node.setAttribute("transform","translate("+c.x.toFixed(1)+","+c.y+")");
 }
 for(i=0;i<bgAnim.beacons.length;i++){
  var bc=bgAnim.beacons[i];
  bc.node.setAttribute("opacity",(.2+.75*(.5+.5*Math.sin(t*3.4+bc.ph))).toFixed(2));
 }
 for(i=0;i<bgAnim.signs.length;i++){
  var sg=bgAnim.signs[i];
  var fl=(Math.sin(t*7+sg.ph)>.92&&Math.sin(t*29+sg.ph)<0)?.64:(.82+.18*Math.sin(t*2.4+sg.ph));
  sg.node.setAttribute("opacity",fl.toFixed(2));
 }
 for(i=0;i<bgAnim.embers.length;i++){
  var em=bgAnim.embers[i];
  em.y-=em.vy*dt;
  if(em.y<-10)em.y=530;
  var ex=em.ox+Math.sin(t*em.wob+em.ph)*em.amp;
  em.node.setAttribute("transform","translate("+ex.toFixed(1)+","+em.y.toFixed(1)+")");
 }
 for(i=0;i<bgAnim.windows.length;i++){
  var wv=bgAnim.windows[i],op,ho;
  if(wv.kind===0){
   op=.38+.62*(.5+.5*Math.sin(t*wv.spd+wv.ph));
   ho=.22+.73*Math.pow((op-.38)/.62,1.4);
  }else{
   var s1=Math.sin(t*wv.spd+wv.ph),s2=Math.sin(t*(wv.spd*2.7)+wv.ph*1.3);
   op=(s1>.35&&s2>0)?1:(.22+.45*(.5+.5*s1));
   ho=op>.9?.96:op*.55;
  }
  wv.node.setAttribute("opacity",op.toFixed(2));
  wv.halo.setAttribute("opacity",ho.toFixed(2));
 }
 for(i=0;i<bgAnim.flames.length;i++){
  var flm=bgAnim.flames[i];
  var sy=.72+.52*(.5+.5*Math.sin(t*flm.spd+flm.ph)),sx=.9+.2*Math.sin(t*(flm.spd*.7)+flm.ph);
  flm.node.setAttribute("transform","translate("+flm.px+","+flm.py+") scale("+sx.toFixed(2)+","+sy.toFixed(2)+") translate("+(-flm.px)+","+(-flm.py)+")");
 }
 for(i=0;i<bgAnim.rotors.length;i++){
  var rt=bgAnim.rotors[i];
  rt.node.setAttribute("transform","rotate("+((t*rt.spd)%360).toFixed(2)+" "+rt.cx+" "+rt.cy+")");
 }
}
function frame(now){
 var dt=Math.min(.033,(now-(frame.last||now))/1000)||0;
 frame.last=now;
 if(G.state==="PLAYING"||G.state==="BOSS")sim(dt);
 if(G.state!=="PAUSED")updateBgAnim(dt);
 updateParts(dt);
 render();
 requestAnimationFrame(frame);
}
function bindInput(){
 addEventListener("keydown",function(e){
  if(["ArrowLeft","ArrowRight","Space","ArrowUp"].indexOf(e.code)>=0)e.preventDefault();
  G.keys[e.code]=true;
  var act=G.state==="PLAYING"||G.state==="BOSS";
  if(G.state==="MENU"){
   if(e.code==="ArrowLeft")selectStage((G.stage+STAGES.length-1)%STAGES.length);
   else if(e.code==="ArrowRight")selectStage((G.stage+1)%STAGES.length);
   else if(e.code==="Digit1")selectStage(0);
   else if(e.code==="Digit2")selectStage(1);
   else if(e.code==="Digit3")selectStage(2);
   else if(e.code==="Enter")startGame();
   return;
  }
  if(act&&(e.code==="Space"||e.code==="KeyW"||e.code==="ArrowUp"))G.jumpQ=true;
  if(act&&(e.code==="ShiftLeft"||e.code==="ShiftRight"))G.dashQ=true;
  if(e.code==="Enter"){
   if(G.state==="GAMEOVER")startGame();
   else if(G.state==="VICTORY")onWinPrimary();
  }
  if(e.code==="KeyP"){if(act)setState("PAUSED");else if(G.state==="PAUSED")setState(G.prev==="PAUSED"?"PLAYING":G.prev);}
  if((e.code==="KeyM"||e.code==="Escape")&&(G.state==="PAUSED"||G.state==="GAMEOVER"||G.state==="VICTORY"))returnToMenu();
 });
 addEventListener("keyup",function(e){G.keys[e.code]=false;});
 addEventListener("blur",function(){G.keys={};});
 $("stageBtn0").addEventListener("click",function(){selectStage(0);});
 $("stageBtn1").addEventListener("click",function(){selectStage(1);});
 $("stageBtn2").addEventListener("click",function(){selectStage(2);});
 $("btnStart").addEventListener("click",function(){startGame();});
 $("btnPauseMenu").addEventListener("click",returnToMenu);
 $("btnMenu1").addEventListener("click",returnToMenu);
 $("btnMenu2").addEventListener("click",returnToMenu);
 $("btnRetry1").addEventListener("click",function(){startGame();});
 $("btnRetry2").addEventListener("click",onWinPrimary);
}
function init(){
 selectStage(0);
 bindInput();
 setState("MENU");
 requestAnimationFrame(frame);
}
window.__game={G:G,STAGES:STAGES,get stage(){return G.stage;},get player(){return player;},get enemies(){return enemies;},
 get bullets(){return bullets;},get items(){return items;},get obstacles(){return obstacles;},get bgAnim(){return bgAnim;},get boss(){return boss;},
 get PLATS(){return PLATS;},selectStage:selectStage,start:startGame,returnToMenu:returnToMenu,state:function(){return G.state;},
 step:function(dt){if(G.state==="PLAYING"||G.state==="BOSS")sim(dt);if(G.state!=="PAUSED")updateBgAnim(dt);updateParts(dt);render();}};
init();
})();
