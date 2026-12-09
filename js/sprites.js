// 描画の土台と、メカ・拠点のドット絵スプライト生成（コードで描いた形 → 減色・陰影・輪郭）
'use strict';
/* ---------- pixel pipeline (480x270 → nearest upscale) ---------- */
const PW=480,PH=270,PS=.5,RY=200,SCL=.56,FONT='"Avenir Next Condensed","Roboto Condensed","Arial Narrow",system-ui,sans-serif';
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const css=c=>'rgb('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+')';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash2(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+1442695|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;}
function pn(x,y,P){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy),w=v=>P?((v%P)+P)%P:v;
 const a=hash2(w(ix),iy),b=hash2(w(ix+1),iy),c=hash2(w(ix),iy+1),d=hash2(w(ix+1),iy+1);return(a*(1-ux)+b*ux)*(1-uy)+(c*(1-ux)+d*ux)*uy;}
function fbm(x,y,P){return pn(x,y,P)*.55+pn(x*2,y*2+9,P*2)*.3+pn(x*4,y*4+31,P*4)*.15;}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay=(x,y)=>BAYER[((y&3)<<2)|(x&3)];
class Img{constructor(w,h){this.w=w;this.h=h;this.d=new Uint8ClampedArray(w*h*4);}
 set(x,y,c,a){x|=0;y|=0;if(x<0||y<0||x>=this.w||y>=this.h)return;const i=(y*this.w+x)*4,d=this.d;
  if(a==null||a>=1||d[i+3]===0){d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a==null?255:Math.min(255,a*255);}
  else{d[i]+=(c[0]-d[i])*a;d[i+1]+=(c[1]-d[i+1])*a;d[i+2]+=(c[2]-d[i+2])*a;}}
 rect(x,y,w,h,c,a){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c,a);}
 canvas(){const c=mkc(this.w,this.h),x=c.getContext('2d'),id=x.createImageData(this.w,this.h);id.data.set(this.d);x.putImageData(id,0,0);return c;}}
const pxc=mkc(PW,PH),px=pxc.getContext('2d');px.imageSmoothingEnabled=false;
const fogc=mkc(PW,PH),fogx=fogc.getContext('2d');
// emc：光る物だけを描くもう1枚の絵（にじみの元。glow() と、加算で描く物がここにも描かれる）
const emc=mkc(PW,PH),emx=emc.getContext('2d');let EMIT=false;
const emReset=()=>{emx.setTransform(1,0,0,1,0,0);emx.globalAlpha=1;};
const reflc=mkc(PW,RY),reflx=reflc.getContext('2d'),b0=mkc(240,135),b0x=b0.getContext('2d');
const b1=mkc(240,135),b1x=b1.getContext('2d'),b2=mkc(120,68),b2x=b2.getContext('2d'),b3=mkc(60,34),b3x=b3.getContext('2d');
let FX=2,fps=60;

/* glow sprite / vector helpers (ctx = current target) */
const GL={};
function glow(x,y,r,col,a){
 let s=GL[col];if(!s){s=mkc(64,64);const c=s.getContext('2d'),gr=c.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#ffffff');gr.addColorStop(.18,col);gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(0,0,64,64);GL[col]=s;}
 const o=ctx.globalCompositeOperation,ga=ctx.globalAlpha;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=ga*(a==null?1:a);ctx.drawImage(s,x-r,y-r,r*2,r*2);ctx.globalAlpha=ga;ctx.globalCompositeOperation=o;
 if(EMIT&&ctx===px){emx.setTransform(px.getTransform());emx.globalAlpha=ga*(a==null?1:a);emx.drawImage(s,x-r,y-r,r*2,r*2);}
}
function pool(x,y,r,col,a){ctx.save();ctx.translate(x,y);ctx.scale(1,.26);glow(0,0,r,col,a);ctx.restore();}
function poly(p,f){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fillStyle=f;ctx.fill();}
function line(x1,y1,x2,y2,s,w){ctx.lineWidth=w||2.4;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=s;ctx.stroke();}

/* ---------- sprite baking: vector shapes → quantized, shaded, outlined pixel sprites ---------- */
const mixh=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+[0,1,2].map(i=>Math.round(A[i]+(B[i]-A[i])*t).toString(16).padStart(2,'0')).join('');};
const TEAM={1:{ink:'#070b18',ramp:['#0f1729','#1f304e','#3d5f82','#9ccfe8'],C:CP},[-1]:{ink:'#10070c',ramp:['#27121d','#502536','#86424e','#e6a88a'],C:CE}};
for(const k of [1,-1]){const T=TEAM[k];T.A=T.ramp[1];T.B=T.ramp[2];T.S=mixh(T.C,T.ramp[1],.45);}
let BK=null,EM=[];
function em(x,y,r,col){const m=ctx.getTransform();EM.push({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f,r:r*Math.abs(m.d)*1.5,col});}
function mechShape(type,ph,w){
 const f=BK.A,f2=BK.B,c=BK.C,S=BK.S,lg=Math.sin(ph)*4,bob=Math.abs(Math.cos(ph))*1.6;
 const legs=(sp,h)=>{poly([-sp+lg-1,0,-sp+lg+6,0,-sp+4,-h,-sp-2,-h],f);poly([sp-lg-1,0,sp-lg+6,0,sp+3,-h,sp-3,-h],f);};
 switch(type){
 case 'guard':legs(5,11);ctx.translate(w*3,-bob);
  poly([-9,-10,8,-10,10,-27,-8,-30],f2);poly([-9,-15,8,-15,8,-19,-9,-19],f);poly([-4,-30,5,-29,5,-37,-3,-38],f);em(4,-33,5,c);
  poly([10,-2,16,-7,16,-32,10,-37],S);poly([12,-9,14.5,-11,14.5,-28,12,-30],c);break;
 case 'striker':legs(4,12);ctx.translate(w*7,-bob);ctx.rotate(.18);
  poly([-9,-22,-20,-33,-11,-17],f);poly([-6,-11,5,-11,9,-24,-2,-29,-9,-22],f2);poly([2,-27,9,-25,8,-32,1,-34],f);em(7,-29,4,c);
  ctx.save();ctx.translate(6,-20);ctx.rotate(-1.1+w*1.9);line(0,0,25,0,'#ffffff',2.6);em(13,0,9,c);em(23,0,6,c);ctx.restore();break;
 case 'gunner':legs(5,10);ctx.translate(-w*3,-bob);
  poly([-8,-15,-15,-28,-9,-29],f);poly([-7,-9,6,-9,7,-24,-6,-25],f2);poly([-3,-25,5,-25,6,-33,-2,-34],f);em(4,-29,4,c);
  poly([2,-17,27,-18,27,-22,2,-23],f);if(w>.6)em(28,-20,10,'#ffffff');break;
 case 'bomber':{const l2=Math.sin(ph)*3;poly([-14+l2,0,-7+l2,0,-7,-8,-12,-8],f);poly([6-l2,0,13-l2,0,11,-8,6,-8],f);poly([-3-l2,0,4-l2,0,3,-8,-2,-8],f);ctx.translate(0,-bob);
  poly([-16,-8,15,-8,17,-18,-12,-20],f2);poly([-16,-8,15,-8,15,-11.5,-16,-11.5],f);ctx.save();ctx.translate(-2,-18);ctx.rotate(-.75);poly([0,-4.5,22-w*5,-4.5,22-w*5,4.5,0,4.5],f);ctx.restore();em(10,-14.5,5,c);if(w>.6)em(13,-36,13,'#ffe9a8');break;}
 case 'hero':{const sw=Math.sin(ph)*2.5,bz=Math.sin(ph*2+.9)*.9,HR='#cddaee',HRd='#809cc6',SU='#9fb3d2',SUd='#5d789f',SKN='#e4c0b0',disc=(x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill();};
  const leg=(hx,fx,boot,ac)=>{const kx=(hx+fx)/2+.8;poly([hx-2.7,-25,hx+2.8,-25,kx+2.3,-12.5,kx-2,-12.5],SKN);poly([kx-2.2,-13.5,kx+2.5,-13.5,fx+1.8,-2,fx+4.2,0,fx-1.5,0,fx-1.3,-3],boot);if(ac)poly([kx-2.2,-14.2,kx+2.5,-14.2,kx+2.4,-12.8,kx-2.1,-12.8],c);};
  poly([-1,-50,-7,-48,-15-sw,-41,-20-sw*1.6,-29,-14-sw,-33,-9,-41,-3,-44],HRd);poly([-1,-51,-6,-49.5,-13-sw,-43,-17-sw*1.4,-33,-12-sw,-37,-7,-44,-2,-46],HR);
  poly([-2.6,-28.6,-3.4,-27,-11-sw*1.2,-19,-14.5-sw*1.8,-11.5,-10-sw*1.2,-17.5,-3,-25.4],S);
  poly([-3,-39,-6.5,-31,-4,-30,-1,-38],f);
  leg(-1.4,-2-lg*1.1,f,0);leg(1.4,2.5+lg*1.1,f2,1);
  ctx.translate(w*2,-bob*.6);
  poly([-4,-28,4.6,-28,4.4,-25,1.6,-21.6,-.8,-21.6,-3.8,-25],SU);
  poly([-2.8,-27,3.3,-27,2.8,-32,4.8,-41,-4.4,-41,-2.6,-32],SU);poly([-4.4,-41,-2.4,-41,-1.2,-32,-1.4,-27,-2.8,-27,-2.6,-32],SUd);poly([-2.9,-29.2,3.2,-29.2,3.3,-27.8,-2.9,-27.8],c);
  poly([-.6,-41,2.6,-41,2.6,-44.5,-.6,-44.5],SKN);
  disc(1.8,-35.4+bz*.6,4.3,SUd);disc(5.9,-34.8+bz,5.2,SUd);disc(1.5,-36.6+bz*.6,3.9,SU);disc(5.6,-36.1+bz,5,SU);
  disc(1.4,-47.2,4.1,SKN);
  poly([-3.4,-47.5,-2.6,-51.6,1.5,-52.6,5,-51,5.9,-48.4,3.6,-49.6,.6,-49.2,-1.2,-45.5,-2.8,-44.5],HR);poly([-2.8,-48.5,-1.4,-55,-.2,-48.8],f2);
  poly([3.4,-47.9,4.9,-47.9,4.9,-46.5,3.4,-46.5],c);
  poly([3,-31.2,31,-31,31,-27.8,13,-27.2,11.5,-23.6,7.5,-23.6,7,-27.2,3,-27.4],f);poly([14,-30.2,27,-30.1,27,-29.2,14,-29.2],c);if(w>0)em(31.5,-29.4,3+6*w,c);
  disc(-.6,-39.8,2.3,SKN);poly([-2.4,-40,.9,-40.6,2.2,-33,-.8,-32.4],SKN);poly([-.9,-33.4,2.2,-34,9.4,-30,8.4,-27.4],f2);break;}
 case 'drone':ctx.translate(w*5,Math.sin(ph)*2-15);poly([-9,0,-18,-7,-12,3],f);poly([6,4,16,10,9,1],f);poly([-10,0,0,-9,11,0,0,9],f2);poly([-2,-3,5,-3,5,3,-2,3],f);em(2,0,6,c);em(-13,0,4,'#ff9a3d');break;
 case 'brute':legs(7,9);ctx.translate(w*5,-bob);
  poly([-10,-28,-15,-41,-4,-29],f);poly([-2,-29,1,-42,6,-30],f);
  poly([-12,-8,11,-8,14,-22,6,-31,-10,-29,-14,-18],f2);poly([-12,-8,11,-8,11,-12.5,-13,-12.5],f);poly([10,-23,22,-19,23,-9,12,-10],f);em(8,-22,5,c);break;
 case 'spitter':line(-8+lg,0,-2,-14,f);line(8-lg,0,2,-14,f);line(0,0,0,-14,f);ctx.translate(-w*2,-bob);
  poly([-6,-14,6,-14,4,-21,-4,-21],f2);ctx.beginPath();ctx.arc(1,-28,7.5,0,TAU);ctx.fillStyle=f;ctx.fill();poly([2,-30,6,-30,6,-26,2,-26],c);em(4,-28,6+5*w,c);break;
 case 'boss':for(let i=0;i<3;i++){const a=Math.sin(ph+i*2)*3;line(-10+i*3,-12,-22+i*2+a,-3,f,2.8);line(-22+i*2+a,-3,-24+i*3+a,0,f,2.2);line(4+i*3,-12,16+i*3-a,-3,f,2.8);line(16+i*3-a,-3,19+i*3-a,0,f,2.2);}
  ctx.translate(w*3,-bob);poly([-10,-34,-17,-47,-3,-35],f);poly([2,-34,6,-48,11,-32],f);
  poly([-16,-10,14,-10,20,-20,12,-32,-10,-34,-20,-22],f2);poly([-17,-10,14,-10,16.5,-14.5,-18.5,-14.5],f);
  ctx.beginPath();ctx.arc(4,-22,5.5,0,TAU);ctx.fillStyle=BK.ink;ctx.fill();poly([2.5,-23.5,5.5,-23.5,5.5,-20.5,2.5,-20.5],c);em(4,-22,10,c);
  poly([16,-21,29+w*4,-17,27+w*4,-8,15,-12],f);break;
 }
}
function baseShape(side){const f=BK.A,f2=BK.B,c=BK.C;
 if(side>0){poly([-46,0,-56,-74,-38,-38],f);poly([-46,0,30,0,26,-38,12,-50,12,-118,-4,-140,-22,-118,-22,-50,-38,-38],f2);
  poly([-22,-50,12,-50,12,-57,-22,-57],f);poly([-22,-84,12,-84,12,-88,-22,-88],f);poly([12,-72,38,-64,38,-52,12,-54],f);poly([-46,0,30,0,29,-8,-45,-8],f);
  poly([-10,0,18,0,18,-26,-10,-26],BK.ink);poly([-10,-26,18,-26,18,-29,-10,-29],c);line(-4,-140,-4,-164,f,1.8);
  for(let y=-64;y>-80;y-=8)poly([-9,y,1,y,1,y-3.6,-9,y-3.6],c);for(let y=-96;y>-112;y-=8)poly([-9,y,1,y,1,y-3.6,-9,y-3.6],c);
  em(-4,-86,24,c);em(34,-58,9,c);em(4,-14,12,c);}
 else{poly([24,-30,46,-42,30,-62],f);poly([-34,-44,-54,-62,-20,-72],f);
  poly([-40,0,34,0,24,-30,30,-62,14,-92,10,-152,-2,-112,-16,-128,-20,-72,-34,-44],f2);poly([-40,0,34,0,30,-9,-39,-9],f);
  poly([-14,-36,16,-36,20,-54,-12,-58],f);poly([-18,-96,12,-96,13,-100,-18,-101],f);
  ctx.beginPath();ctx.arc(2,-76,9,0,TAU);ctx.fillStyle=BK.ink;ctx.fill();poly([-1.5,-79.5,5.5,-79.5,5.5,-72.5,-1.5,-72.5],c);em(2,-76,26,c);
  poly([-8,-22,-3,-22,-3,-17,-8,-17],c);poly([9,-22,14,-22,14,-17,9,-17],c);em(-6,-20,7,c);em(12,-20,7,c);}
}
function bake(shape,side,sc,hw,ht,big){
 const cw=Math.ceil(hw*2*sc)+4,ch=Math.ceil(ht*sc)+5,ox=cw>>1,oy=ch-3,c=mkc(cw,ch),x=c.getContext('2d');
 ctx=x;BK=TEAM[side];EM=[];x.translate(ox,oy);x.scale(side*sc,sc);x.lineJoin='round';x.lineCap='round';shape();x.setTransform(1,0,0,1,0,0);
 const d=x.getImageData(0,0,cw,ch).data,idx=new Int8Array(cw*ch).fill(-1),pal=[BK.A,BK.B,BK.C,'#ffffff',BK.S,BK.ink,'#cddaee','#809cc6','#e4c0b0','#9fb3d2','#5d789f'].map(hex);
 for(let i=0;i<cw*ch;i++){if(!(d[i*4+3]>=120))continue;let b=0,bd=1e9;for(let k=0;k<pal.length;k++){const p=pal[k],q=(d[i*4]-p[0])**2+(d[i*4+1]-p[1])**2+(d[i*4+2]-p[2])**2;if(q<bd){bd=q;b=k;}}idx[i]=b;}
 const at=(X,Y)=>X<0||Y<0||X>=cw||Y>=ch?-1:idx[Y*cw+X],out=new Img(cw,ch),ramp=BK.ramp.map(hex),ink=hex(BK.ink),rimT=[],rimL=[],rimR=[];
 for(let Y=0;Y<ch;Y++)for(let X=0;X<cw;X++){const k=at(X,Y);
  if(k<0){const u=at(X,Y+1)>=0,l=at(X+1,Y)>=0,r=at(X-1,Y)>=0;if(u||l||r||at(X,Y-1)>=0){out.set(X,Y,ink);if(u)rimT.push(X,Y);if(l)rimL.push(X,Y);if(r)rimR.push(X,Y);}continue;}
  if(k>=2){out.set(X,Y,pal[k]);continue;}
  const up=at(X,Y-1),dn=at(X,Y+1);let t=k+1;
  if(up!==k&&up<2)t++;else if(dn!==k||(big&&hash2(X>>1,Y>>1)>.84)||(big&&(Y%9===0)&&hash2(X>>2,Y)>.35))t--;
  out.set(X,Y,ramp[t]);}
 for(const e of EM){const X=Math.floor(e.x),Y=Math.floor(e.y);if(at(X,Y)>=0&&e.r<9)out.set(X,Y,hex(e.col==='#ffffff'?'#ffffff':mixh(e.col,'#ffffff',.35)));}
 let x0=cw,x1=0,y0=ch,y1=0;for(let Y=0;Y<ch;Y++)for(let X=0;X<cw;X++)if(out.d[(Y*cw+X)*4+3]){if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y;}
 ctx=px;return{c:out.canvas(),w:cw,h:ch,ox,oy,em:EM,rimT,rimL,rimR,tint:{},sc,bb:[x0,y0,x1-x0+1,y1-y0+1]};
}
function whiteOf(fr){if(!fr.wh){const c=mkc(fr.w,fr.h),x=c.getContext('2d');x.drawImage(fr.c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,fr.w,fr.h);fr.wh=c;}return fr.wh;}
function rimOf(fr,dir,col){const k=dir+col;let c=fr.tint[k];if(!c){c=mkc(fr.w,fr.h);const x=c.getContext('2d'),a=fr['rim'+dir];x.fillStyle=col;for(let i=0;i<a.length;i+=2)x.fillRect(a[i],a[i+1],1,1);fr.tint[k]=c;}return c;}
const SPR={};
for(const [D,side] of [[UD,1],[ED,-1]])for(const type in D){const s=D[type].size||1,fr=[];
 for(let i=0;i<6;i++)fr.push(bake(()=>mechShape(type,i/6*TAU,0),side,SCL*s,38,58,s>2));
 fr.push(bake(()=>mechShape(type,0,1),side,SCL*s,38,58,s>2),bake(()=>mechShape(type,0,.45),side,SCL*s,38,58,s>2));fr.s=s;SPR[type]=fr;}
const BASE={1:bake(()=>baseShape(1),1,.56,62,170,true),[-1]:bake(()=>baseShape(-1),-1,.56,62,170,true)};

