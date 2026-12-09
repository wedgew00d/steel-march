// 1フレームの描画（480x270）、画面への拡大とポスプロ、HUD
'use strict';
/* ---------- frame ---------- */
function drawSprite(fr,fx_,fy,hit,g,t,ph){
 const X=fx_-fr.ox,Y=fy-fr.oy;
 px.save();px.globalAlpha=.3;px.translate(0,2*fy+1);px.scale(1,-1);px.drawImage(fr.c,X,Y);px.restore();
 px.drawImage(hit?whiteOf(fr):fr.c,X,Y);
 let ld=1e9,lx=0;for(const L of LAMPS){const d=Math.abs(L.x-fx_);if(d<ld){ld=d;lx=L.x;}}
 const la=clamp(1-ld/44,0,1);
 if(la>.05){px.globalAlpha=la;px.drawImage(rimOf(fr,'T','#ffc070'),X,Y);if(ld>6){px.globalAlpha=la*.55;px.drawImage(rimOf(fr,lx<fx_?'L':'R','#ffc070'),X,Y);}}
 if(g)for(const l of g.lights){const dx=l.x*PS-fx_,ad=Math.abs(dx),R=l.r*PS;if(ad<R){px.globalAlpha=Math.min(1,(1-ad/R)*(l.l/l.m)*1.6);px.drawImage(rimOf(fr,dx<0?'L':'R',l.col),X,Y);px.drawImage(rimOf(fr,'T',l.col),X,Y);}}
 px.globalAlpha=1;
 for(const e of fr.em)glow(X+e.x,Y+e.y,e.r*(1+.12*Math.sin(t*9+ph)),e.col,.7);
}
function drawUnit(e,g,t){
 const S=SPR[e.type],fi=e.wind>.09?6:e.wind>0?7:((Math.floor(e.ph/TAU*6)%6)+6)%6,fr=S[fi],fx_=Math.round(e.x*PS),fy=Math.round((GY+e.ly)*PS),sc=fr.sc;
 EMIT=false;pool(fx_,fy+1,Math.round(14*sc)+6,e.side>0?CP:CE,.14);EMIT=true;   // 足もとの陣営色の光（暗い機体を路面から起こす。にじみには足さない）
 px.fillStyle='rgba(0,0,0,.5)';px.fillRect(fx_-Math.round(13*sc),fy,Math.round(26*sc),1);
 drawSprite(fr,fx_,fy,e.hit>0,g,t,e.ph);
 if(e.d.hero){const k=1-Math.max(0,e.sk)/8;if(k>.5)glow(fx_+Math.round(30*sc),fy-Math.round(29.4*sc),2+5*k,CP,(k-.5)*.9);}
 if(e.hp<e.max){const bw=Math.round(20*sc),y=fy-Math.round((e.type==='drone'?30:e.d.boss?52:e.d.hero?54:44)*sc)-3;px.fillStyle='#04050c';px.fillRect(fx_-(bw>>1)-1,y-1,bw+2,3);px.fillStyle=e.side>0?CP:CE;px.fillRect(fx_-(bw>>1),y,Math.max(1,Math.round(bw*Math.max(0,e.hp/e.max))),1);}
}
function scene(t){
 const g=G;ctx=px;px.setTransform(1,0,0,1,0,0);px.globalAlpha=1;px.globalCompositeOperation='source-over';
 emReset();emx.globalCompositeOperation='source-over';emx.clearRect(0,0,PW,PH);emx.globalCompositeOperation='lighter';EMIT=true;
 px.drawImage(BG.sky,0,0);
 // sky: two drifting cloud layers, distant lightning, searchlights and far flyers (all behind the skyline)
 for(let k=0;k<2;k++){const off=(t*(k?6:2.5)+k*300)%640,cy=k?-6:10;px.globalAlpha=k?1:.7;px.drawImage(CLOUD,-off,cy);px.drawImage(CLOUD,640-off,cy);}px.globalAlpha=1;
 px.globalCompositeOperation='lighter';
 if(AMB.lt.k>0){const k2=AMB.lt.k,off=(t*6+300)%640;px.globalAlpha=k2*.28;px.drawImage(CLOUD,-off,-6);px.drawImage(CLOUD,640-off,-6);px.globalAlpha=1;glow(AMB.lt.x,58,110,'#8a7cff',k2*.16);}
 for(let i=0;i<3;i++){const ox=90+i*150,a=-1.57+Math.sin(t*(.19+i*.05)+i*2.1)*.6,L=178,oy=RY-40,gx=ox+Math.cos(a)*L,gy=oy+Math.sin(a)*L,w=11+i*4,gr=px.createLinearGradient(ox,oy,gx,gy);gr.addColorStop(0,'rgba(150,190,255,.2)');gr.addColorStop(1,'rgba(150,190,255,0)');px.fillStyle=gr;px.beginPath();px.moveTo(ox,oy);px.lineTo(gx+Math.sin(a)*w,gy-Math.cos(a)*w);px.lineTo(gx-Math.sin(a)*w,gy+Math.cos(a)*w);px.fill();glow(gx,gy,22,'#9ab8ff',.16);}
 px.globalCompositeOperation='source-over';
 const fly=f=>{const X=f.x|0,Y=(f.y+Math.sin(t*.8+f.p)*2)|0,n=f.z>.5?1:0;px.fillStyle='rgba(140,200,255,.16)';px.fillRect(f.d>0?X-10-n*4:X+4+n,Y,8+n*4,1);px.fillStyle='#090b1a';px.fillRect(X-2-n,Y,5+n*2,1+n);px.fillRect(X-1,Y-1,3,1);
  if(((t*2+f.p)|0)%2){px.fillStyle='#ff4050';px.fillRect(X-f.d*(2+n),Y,1,1);}px.fillStyle='#d8ecff';px.fillRect(X+f.d*(2+n),Y,1,1);glow(X+f.d*(2+n)+.5,Y+.5,4+n*2,'#9ab8ff',.6);};
 for(const f of AMB.fly)if(f.z<=.5)fly(f);
 px.drawImage(BG.city,0,0);emReset();emx.drawImage(BGE,0,0);
 // city life: windows switching, billboards, beacon, train, traffic, near flyers
 emx.fillStyle='#ffffff';for(const w of WINS){const on=hash2(Math.floor((t+w.p)/w.per),w.x+w.y*7)>.45;px.fillStyle=on?w.s:'#111534';px.fillRect(w.x,w.y,2,2);if(on){emx.fillStyle=w.s;emx.fillRect(w.x,w.y,2,2);}}
 for(const b of BILL){px.fillStyle='#04040c';px.fillRect(b.x-1,b.y-1,b.w+2,b.h+2);px.fillStyle='#0d1030';px.fillRect(b.x,b.y,b.w,b.h);
  for(let i=0;i<b.w;i+=2){const hg=Math.min(b.h-1,1+Math.floor((b.h-2)*(.25+.45*(.5+.5*Math.sin(t*.5+i*.9+b.x))+.3*(.5+.5*Math.sin(t*.9-i*.6)))));px.fillStyle=(i>>1)&1?'#8a2c66':'#2a7c96';px.fillRect(b.x+i,b.y+b.h-hg,1,hg);}
  glow(b.x+b.w/2,b.y+b.h/2,b.w*1.1,'#b05cff',.12);}
 {const c=Math.cos(t*1.3),ac=Math.abs(c),len=ac*64,sx=c<0?-1:1;if(len>4){px.globalCompositeOperation='lighter';const gr=px.createLinearGradient(BEACON.x,0,BEACON.x+sx*len,0);gr.addColorStop(0,'rgba(255,240,220,'+(.5*ac)+')');gr.addColorStop(1,'rgba(255,240,220,0)');px.fillStyle=gr;px.beginPath();px.moveTo(BEACON.x,BEACON.y);px.lineTo(BEACON.x+sx*len,BEACON.y-4);px.lineTo(BEACON.x+sx*len,BEACON.y+4);px.fill();px.globalCompositeOperation='source-over';}glow(BEACON.x+.5,BEACON.y+.5,5+5*ac,'#fff0dc',.9);}
 {const T=AMB.train,X=T.x|0;if(X>-60&&X<PW+10){px.fillStyle='#0b0d22';px.fillRect(X,142,48,3);px.fillStyle='#262c5a';px.fillRect(X,142,48,1);px.fillStyle='#ffd890';for(let i=0;i<11;i++)if(i%4!==3)px.fillRect(X+3+i*4,143,2,1);glow(X+49,143.5,7,'#ffe9a8',.8);px.fillStyle='#ff4050';px.fillRect(X,144,1,1);}}
 for(const c of AMB.cars){const X=c.x|0,Y=c.d>0?146:147,hc=c.d>0?'#fff4d0':'#ff5060';px.fillStyle=c.d>0?'rgba(255,244,208,.3)':'rgba(255,80,96,.3)';px.fillRect(c.d>0?X-6:X+2,Y,6,1);px.fillStyle=hc;px.fillRect(X,Y,2,1);glow(X+1,Y,5,c.d>0?'#ffe9a8':'#ff4d6d',.5);}
 for(const b of BLINK)if(b!==BEACON&&((t+b.p)%2.2)<.35){px.fillStyle='#ff4050';px.fillRect(b.x,b.y,1,1);glow(b.x+.5,b.y+.5,6,'#ff4d6d',.8);}
 for(const f of AMB.fly)if(f.z>.5)fly(f);
 for(const n of NEON)glow(n.x,n.y,n.h*1.15,css(n.c),.16+.13*Math.sin(t*1.7+n.x));
 px.globalCompositeOperation='lighter';px.globalAlpha=.86+.05*Math.sin(t*17)+.03*Math.sin(t*5.3);px.drawImage(LIGHT,0,0);px.globalAlpha=1;px.globalCompositeOperation='source-over';emReset();emx.globalAlpha=.35;emx.drawImage(LIGHT,0,0);
 for(const n of NEON)if(n.f&&hash2(t*14|0,n.x)>.7){px.fillStyle='rgba(4,4,12,.75)';px.fillRect(n.x-3,n.y-n.h/2-1,7,n.h+2);}
 // --- wet road: wobbling mirror of everything above, then asphalt with puddle holes
 reflx.drawImage(pxc,0,0,PW,RY,0,0,PW,RY);
 for(let r=0;r<PH-RY-2;r++){const sy=RY-1-((r*1.5)|0);if(sy<30)break;px.globalAlpha=.78*(1-r/(PH-RY))+.04;px.drawImage(reflc,0,sy,PW,1,Math.round(Math.sin(r*.7+t*2.2)*(.5+r*.035)),RY+2+r,PW,1);}
 px.globalAlpha=1;px.drawImage(ROAD,0,RY);
 for(const L of LAMPS)pool(L.x,RY+13,46,'#ffa64d',.34);
 if(g){
  for(const l of g.lights)pool(l.x*PS,RY+16,l.r*PS*.8,l.col,.6*l.l/l.m);
  const pb=BASE[1],bx=Math.round(PBX*PS)-4,by=Math.round((GY+14)*PS);drawSprite(pb,bx,by,g.pb.hit>0,g,t,0);pool(bx+6,by+3,40,CP,.3);
  if(g.mode==='stage'){drawSprite(BASE[-1],Math.round(EBX*PS)+4,by,g.eb.hit>0,g,t,1);pool(EBX*PS,by+3,40,CE,.3);}
  else{const X=EBX*PS+2,Y=(GY-58)*PS;px.save();px.globalCompositeOperation='lighter';for(let i=0;i<3;i++){px.strokeStyle=CE;px.globalAlpha=.7-.18*i;px.lineWidth=1;px.beginPath();px.ellipse(X,Y,9+i*4+Math.sin(t*3+i),36+i*3,0,0,TAU);px.stroke();}px.restore();glow(X,Y,40,CE,.55+.15*Math.sin(t*5));glow(X,Y,13,'#ffffff',.5);pool(X,by+2,44,CE,.5);}
  const es=g.ents.slice().sort((a,b)=>a.ly-b.ly);for(const e of es)drawUnit(e,g,t);
  for(const s of g.shots){const p=s.t/s.dur,x=(s.x0+(s.tx-s.x0)*p)*PS,y=(s.y0+(GY-6-s.y0)*p-Math.sin(p*Math.PI)*110)*PS;px.fillStyle='#fff';px.fillRect(x|0,y|0,2,2);glow(x+1,y+1,7,s.col);if(Math.random()<.8)g.parts.push({x:x/PS,y:y/PS,vx:0,vy:0,l:.3,m:.3,col:s.col,sz:2,g:0});}
  for(const q of g.smokes){const a=q.l/q.m;px.globalAlpha=.34*a;px.fillStyle=a>.7?'#3a3040':'#1a1826';px.beginPath();px.arc(q.x*PS|0,q.y*PS|0,q.r*PS,0,TAU);px.fill();}px.globalAlpha=1;
  for(const f of g.flashes){const a=1-f.l/f.m;px.fillStyle=a<.3?'#ffffff':a<.6?'#ffe9a8':'#ff9a3d';px.globalAlpha=a<.6?1:1-(a-.6)/.4;px.beginPath();px.arc(f.x*PS|0,f.y*PS|0,f.r*PS*(.55+.6*a),0,TAU);px.fill();emReset();emx.globalAlpha=px.globalAlpha;emx.fillStyle=px.fillStyle;emx.beginPath();emx.arc(f.x*PS|0,f.y*PS|0,f.r*PS*(.55+.6*a),0,TAU);emx.fill();px.globalAlpha=1;glow(f.x*PS,f.y*PS,f.r*PS*3,'#ffb45a',1-a);}
  const u=g.ultFx;if(u&&!u.done){const p=u.t/.55;px.fillStyle='rgba(0,0,6,'+.5*p+')';px.fillRect(0,0,PW,PH);px.fillStyle='rgba(255,210,77,'+p+')';for(const o of g.ents)if(o.side<0){const X=Math.round(o.x*PS),Y=Math.round((GY+o.ly)*PS);px.fillRect(X,0,1,Y);px.fillRect(X-6,Y+1,13,1);glow(X,Y-8,16*(1.5-p),'#ffd24d',p);}}
  for(const c of [px,emx]){c.save();c.setTransform(PS,0,0,PS,0,0);c.globalCompositeOperation='lighter';c.lineCap='round';
   for(const b of g.beams){const a=b.l/b.m;c.globalAlpha=a;c.strokeStyle=b.col;c.lineWidth=Math.max(2,b.w*(.3+.7*a));c.beginPath();c.moveTo(b.x1,b.y1);c.lineTo(b.x2,b.y2);c.stroke();if(b.w>8){c.strokeStyle='#ffffff';c.lineWidth=Math.max(2,b.w*.3*a);c.stroke();}}
   for(const r of g.rings){const a=r.l/r.m;c.globalAlpha=a;c.strokeStyle=r.col;c.lineWidth=Math.max(2,r.w*a+.5);c.beginPath();c.ellipse(r.x,r.y,r.r,r.r*.5,0,0,TAU);c.stroke();}
   c.restore();}
  px.globalCompositeOperation='lighter';emReset();
  for(const p of g.parts)if(!p.k){const a=p.l/p.m,z=p.sz*(.4+.6*a)>2.4?2:1,X=Math.round(p.x*PS),Y=Math.round(p.y*PS);px.globalAlpha=a;px.fillStyle=p.col;px.fillRect(X,Y,z,z);emx.globalAlpha=a;emx.fillStyle=p.col;emx.fillRect(X,Y,z,z);}
  px.globalAlpha=1;px.globalCompositeOperation='source-over';
  for(const p of g.parts)if(p.k){px.fillStyle=p.l>p.m*.6?'#ffb45a':p.col;px.fillRect(Math.round(p.x*PS),Math.round(p.y*PS),p.sz>3?2:1,p.sz>3?2:1);}
 }
 EMIT=false;
 // --- air: steam, light-coloured fog, rain
 for(const q of AMB.steam){const a=q.l/q.m,la=lampA(q.x,q.y);px.globalAlpha=(.1+.16*la)*Math.min(1,a*2);px.fillStyle=la>.2?'#c9a078':'#7c86b4';px.beginPath();px.arc(q.x|0,q.y|0,q.r,0,TAU);px.fill();}px.globalAlpha=1;
 fogx.globalCompositeOperation='source-over';fogx.clearRect(0,0,PW,PH);
 for(let k=0;k<2;k++){const off=(t*(k?9:5))%256,y=k?112:98;fogx.globalAlpha=k?.8:.6;for(let x=-off-(k?90:0);x<PW;x+=256)fogx.drawImage(FOG,x|0,y);}
 px.globalCompositeOperation='lighter';px.globalAlpha=.07;px.drawImage(fogc,0,0);
 fogx.globalAlpha=1;fogx.globalCompositeOperation='source-in';fogx.drawImage(LIGHT,0,0);
 px.globalAlpha=.4;px.drawImage(fogc,0,0);px.globalAlpha=1;px.globalCompositeOperation='source-over';
 for(const d of AMB.rain){const la=lampA(d.x,d.y);px.fillStyle=la>.6?'rgba(255,214,150,.7)':la>.25?'rgba(255,214,150,.42)':d.z>.6?'rgba(150,180,255,.3)':'rgba(120,150,230,.16)';const X=d.x|0,Y=d.y|0;px.fillRect(X,Y,1,2);px.fillRect(X-1,Y+2,1,2);if(d.z>.75)px.fillRect(X-1,Y+4,1,1);}
 for(const s of AMB.spl){const la=lampA(s.x,RY+4),X=s.x|0,Y=s.y|0;px.fillStyle=la>.2?'rgba(255,220,160,.8)':'rgba(150,180,255,.5)';if(s.l>.09)px.fillRect(X,Y-1,1,1);else{px.fillRect(X-1,Y-2,1,1);px.fillRect(X+1,Y-2,1,1);}}
 // foreground rail (silhouette, no blur)
 px.fillStyle='#020308';px.fillRect(0,PH-5,PW,5);px.fillRect(0,PH-11,PW,1);for(let x=10;x<PW;x+=46)px.fillRect(x,PH-11,2,6);px.fillStyle='#1a2040';px.fillRect(0,PH-12,PW,1);
}
function present(t){
 const g=G,m=mainCtx,cw=cv.width,ch=cv.height,k=cw/PW;m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.globalCompositeOperation='source-over';m.imageSmoothingEnabled=false;
 const sh=g?g.shake:0;
 if(sh>.6){const ox=Math.round(rnd(-1,1)*sh*.5)*k,oy=Math.round(rnd(-1,1)*sh*.5)*k,mg=Math.ceil(sh*.5+1)*k;m.drawImage(pxc,ox-mg,oy-mg*9/16,cw+mg*2,ch+mg*2*9/16);}else m.drawImage(pxc,0,0,cw,ch);
 if(FX){
  // にじみ：光る物だけの絵（emc）を、半分・半分・半分と縮めてから、なめらかに拡大して加算する
  b0x.clearRect(0,0,240,135);b0x.drawImage(emc,0,0,240,135);b2x.clearRect(0,0,120,68);b2x.drawImage(b0,0,0,120,68);b3x.clearRect(0,0,60,34);b3x.drawImage(b2,0,0,60,34);
  m.imageSmoothingEnabled=true;m.globalCompositeOperation='lighter';
  if(FX>1){m.globalAlpha=.14;m.drawImage(b0,0,0,cw,ch);m.globalAlpha=.24;m.drawImage(b2,0,0,120,67.5,0,0,cw,ch);m.globalAlpha=.3;m.drawImage(b3,0,0,60,33.75,0,0,cw,ch);
   if(!gradeG||gradeG.h!==ch){gradeG=m.createLinearGradient(0,0,0,ch);gradeG.addColorStop(0,'#1a6f96');gradeG.addColorStop(.6,'#5a4a9a');gradeG.addColorStop(1,'#a8427a');gradeG.h=ch;grainPat=m.createPattern(GRAIN,'repeat');}
   m.globalCompositeOperation='soft-light';m.globalAlpha=.3;m.fillStyle=gradeG;m.fillRect(0,0,cw,ch);
   m.globalCompositeOperation='source-over';m.globalAlpha=1;m.drawImage(VIG,0,0,cw,ch);
   if(grainPat){m.globalCompositeOperation='overlay';m.globalAlpha=.09;m.save();m.scale(2,2);m.translate(-(Math.random()*128|0),-(Math.random()*128|0));m.fillStyle=grainPat;m.fillRect(0,0,cw/2+128,ch/2+128);m.restore();}
  }else{m.globalAlpha=.42;m.drawImage(b3,0,0,60,33.75,0,0,cw,ch);m.globalCompositeOperation='source-over';m.globalAlpha=1;m.drawImage(VIG,0,0,cw,ch);}
  m.globalCompositeOperation='source-over';m.globalAlpha=1;
 }
 if(g&&g.flash>0){m.fillStyle='rgba(255,255,255,'+Math.min(.8,g.flash)+')';m.fillRect(0,0,cw,ch);}
}
/* ---------- HUD (crisp, drawn at screen resolution) ---------- */
const hudc=$('hudc'),hm=hudc.getContext('2d');let HW=960,HH=540;
const ls=v=>{if('letterSpacing' in hm)hm.letterSpacing=v+'px';};
function T(s,x,y,col){hm.fillStyle='rgba(0,0,8,.8)';hm.fillText(s,x+1,y+1);hm.fillStyle=col;hm.fillText(s,x,y);}
const LAB='rgba(210,238,255,.92)';
const HINT={s:'',until:0};function hint(s){HINT.s=s;HINT.until=Date.now()+1900;}   // ボタンが使えない理由などを、画面の下に一言出す
function segBar(x,n,r,col,rtl,label,val){const m=hm,y=22,sw=8,gap=2,on=Math.ceil(r*n),w=n*(sw+gap);
 m.fillStyle='rgba(0,0,8,.4)';m.fillRect(x-2,y-2,w+8,13);
 for(let i=0;i<n;i++){const lit=(rtl?n-1-i:i)<on,X=x+i*(sw+gap);m.fillStyle=lit?col:'rgba(140,170,210,.22)';m.beginPath();m.moveTo(X+3,y);m.lineTo(X+3+sw,y);m.lineTo(X+sw,y+9);m.lineTo(X,y+9);m.fill();}
 m.strokeStyle='rgba(200,235,255,.6)';m.lineWidth=1;m.beginPath();m.moveTo(x,y+13.5);m.lineTo(x+w+3,y+13.5);m.moveTo(rtl?x:x+w+3,y+10);m.lineTo(rtl?x:x+w+3,y+17);m.stroke();
 m.font='600 9px '+FONT;ls(2);m.textAlign=rtl?'right':'left';T(label,rtl?x+w+3:x,y-6,LAB);
 m.font='700 13px '+FONT;ls(1);T(val,rtl?x+w+3:x,y+29,'#fff');}
function hud(){
 const g=G,m=hm,k=hudc.width/HW,sm=HW<640,q=HW/W,pad=sm?10:18,cx=HW/2;m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,hudc.width,hudc.height);m.setTransform(k,0,0,k,0,0);
 m.strokeStyle='rgba(200,235,255,.4)';m.lineWidth=1;const c0=sm?4.5:8.5;for(const [x,y,dx,dy] of [[c0,c0,1,1],[HW-c0,c0,-1,1],[c0,HH-c0,1,-1],[HW-c0,HH-c0,-1,-1]]){m.beginPath();m.moveTo(x+14*dx,y);m.lineTo(x,y);m.lineTo(x,y+14*dy);m.stroke();}
 m.font='600 9px '+FONT;ls(2);m.textAlign='left';T((sm?'':'STEEL MARCH ')+VER+'  //  '+fps+' FPS  //  FX '+['OFF','LITE','HIGH'][FX],pad,HH-(SIDE?24:sm?10:16),'rgba(200,235,255,.7)');
 if(g){
  const n=clamp(Math.floor(HW*.27/10),8,26),bw=n*10,z4=v=>String(Math.max(0,Math.ceil(v))).padStart(4,'0');
  const pr=Math.max(0,g.pb.hp/g.pb.max),low=pr<.3,al=Math.max(Math.min(1,g.alert||0),low?.45+.25*Math.sin(Date.now()/160):0);
  if(al>0&&!g.over){for(const [x0,y0,x1,y1,rx,ry,rw,rh] of [[0,0,HW*.06,0,0,0,HW*.06,HH],[HW,0,HW*.94,0,HW*.94,0,HW*.06,HH],[0,0,0,HH*.09,0,0,HW,HH*.09],[0,HH,0,HH*.91,0,HH*.91,HW,HH*.09]]){const gr=m.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(255,40,70,'+(.3*al)+')');gr.addColorStop(1,'rgba(255,40,70,0)');m.fillStyle=gr;m.fillRect(rx,ry,rw,rh);}}
  segBar(pad,n,pr,low?'#ff4d6d':CP,false,sm?'ALLIED BASE':'ALLIED BASE  //  HQ-01',z4(g.pb.hp));
  if(!sm){m.strokeStyle='rgba(200,235,255,.45)';m.beginPath();m.moveTo(cx-150,30.5);m.lineTo(cx-62,30.5);m.lineTo(cx-54,38.5);m.lineTo(cx+54,38.5);m.lineTo(cx+62,30.5);m.lineTo(cx+150,30.5);m.stroke();}
  if(g.mode==='stage'){segBar(HW-pad-bw-3,n,Math.max(0,g.eb.hp/g.eb.max),CE,true,sm?'HOSTILE SPIRE':'HOSTILE SPIRE  //  TGT-A',z4(g.eb.hp));
   m.textAlign='center';m.font='600 9px '+FONT;ls(sm?1:3);T(sm?'STAGE 01':'STAGE 01  //  ELAPSED',cx,14,LAB);m.font='700 17px '+FONT;ls(2);T(String(Math.floor(g.t/60)).padStart(2,'0')+':'+String(Math.floor(g.t%60)).padStart(2,'0'),cx,32,'#fff');}
  else{m.textAlign='center';m.font='600 9px '+FONT;ls(sm?1:3);T((sm?'WAVE ':'ENDLESS  //  WAVE ')+String(g.wave).padStart(2,'0'),cx,14,LAB);m.font='700 17px '+FONT;ls(2);T(String(g.score).padStart(6,'0'),cx,32,'#fff');
   m.textAlign='right';m.font='600 9px '+FONT;ls(2);T(sm?'BEST':'BEST RECORD',HW-pad,16,LAB);m.font='700 13px '+FONT;T(String(Math.max(save.best,g.score)).padStart(6,'0'),HW-pad,33,'#fff');}
  let boss=null;for(const o of g.ents)if(o.d.boss)boss=o;
  if(boss){const r=Math.max(0,boss.hp/boss.max),w2=Math.min(240,HW*.36);m.textAlign='center';m.font='600 9px '+FONT;ls(sm?2:4);T('▼ TYRANT CLASS ▼',cx,56,CE);m.fillStyle='rgba(255,77,109,.25)';m.fillRect(cx-w2/2,61,w2,4);m.fillStyle=CE;m.fillRect(cx-w2/2,61,w2*r,4);}
  if(g.hero){const kk=1-Math.max(0,g.hero.sk)/8,w2=Math.min(130,bw);m.textAlign='left';m.font='600 9px '+FONT;ls(sm?1:2);T(sm?'ARGUS // RAIL':'ARGUS  //  RAIL BLAST',pad,72,LAB);m.fillStyle='rgba(140,170,210,.28)';m.fillRect(pad,77,w2,3);m.fillStyle=kk>=1?'#fff':CP;m.fillRect(pad,77,w2*kk,3);}
  if((g.alert>0||low)&&!g.over&&Math.sin(Date.now()/110)>-.3){m.textAlign='left';m.font='700 10px '+FONT;ls(sm?1:3);T(low?'▲ BASE CRITICAL':'▲ BASE UNDER ATTACK',pad,g.hero?96:72,'#ff5a78');}
  m.textAlign='center';const sf=sm?.62:1;for(const x of g.texts){const big=x.size>=24,fs=Math.max(9,Math.round(x.size*sf)),X=x.x*q,Y=x.y*q;m.globalAlpha=Math.min(1,x.l*2);m.font=(big?'800 ':'700 ')+fs+'px '+FONT;ls(big&&!sm?6:2);T(x.s,X,Y,x.col);
   if(big&&!sm){const tw=m.measureText(x.s).width/2+14;m.strokeStyle=x.col;m.beginPath();m.moveTo(X-tw-90,Y-fs*.35);m.lineTo(X-tw,Y-fs*.35);m.moveTo(X+tw,Y-fs*.35);m.lineTo(X+tw+90,Y-fs*.35);m.stroke();}}
  m.globalAlpha=1;
  if(HINT.until>Date.now()&&!g.over){m.font='600 '+(sm?11:12)+'px '+FONT;ls(0);m.textAlign='center';const tw=m.measureText(HINT.s).width,hy=HH-(SIDE?40:sm?26:34);m.fillStyle='rgba(2,4,12,.82)';m.fillRect(cx-tw/2-12,hy-15,tw+24,22);m.strokeStyle='rgba(200,235,255,.5)';m.strokeRect(cx-tw/2-12+.5,hy-15+.5,tw+24,22);T(HINT.s,cx,hy,'#fff');}
 }
 ls(0);
}
function render(t){scene(t);present(t);hud();}
