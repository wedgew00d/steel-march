// ボタン、メニュー、強化画面、入力、画面サイズ、メインループ
'use strict';
/* ---------- UI ---------- */
const btns={};
(function(){const bar=$('bar'),mk=(key,name,cost)=>{const b=document.createElement('button');b.innerHTML='<i class="ug"></i><canvas width="128" height="88"></canvas><b>'+name+'</b><span>'+cost+'</span><em></em>';bar.appendChild(b);btns[key]={b,em:b.querySelector('em'),sp:b.querySelector('span'),ug:b.querySelector('.ug'),c:'',h:'',s:''};return b;};
 Object.keys(UD).forEach((k,i)=>{const b=mk(k,UD[k].name,UD[k].cost);b.addEventListener('pointerdown',ev=>{ev.preventDefault();deploy(k);});
  const ic=b.querySelector('canvas').getContext('2d'),fr=SPR[k][0],bb=fr.bb,z=Math.max(1,Math.min(4,Math.floor(Math.min(120/bb[2],80/bb[3]))));ic.imageSmoothingEnabled=false;ic.drawImage(fr.c,bb[0],bb[1],bb[2],bb[3],Math.round(64-bb[2]*z/2),86-bb[3]*z,bb[2]*z,bb[3]*z);});
 mk('gen','GENERATOR','').addEventListener('pointerdown',ev=>{ev.preventDefault();upGen();});
 mk('ult','ORBITAL RAY','').addEventListener('pointerdown',ev=>{ev.preventDefault();fireUlt();});
 for(const k of ['gen','ult']){const c=btns[k].b.querySelector('canvas').getContext('2d');ctx=c;c.setTransform(2,0,0,2,0,0);if(k==='gen'){glow(32,22,20,'#ffd24d');c.strokeStyle='#ffd24d';c.lineWidth=2;c.beginPath();c.moveTo(35,8);c.lineTo(26,24);c.lineTo(33,24);c.lineTo(29,38);c.lineTo(40,19);c.lineTo(33,19);c.closePath();c.stroke();}else{glow(32,34,16,'#ffb300');c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(32,0);c.lineTo(32,34);c.stroke();c.strokeStyle='#ffd24d';c.lineWidth=1.5;c.beginPath();c.ellipse(32,36,18,5,0,0,TAU);c.stroke();}ctx=px;}
})();
function setB(o,cls,h,s,ug){if(o.c!==cls){o.c=cls;o.b.className=cls;}if(o.h!==h){o.h=h;o.em.style.height=h;}if(s!=null&&o.s!==s){o.s=s;o.sp.textContent=s;}if(ug!=null&&o.u!==ug){o.u=ug;o.ug.style.width=ug;}}
let lastEn='';
function updateUI(){
 const g=G;if(!g)return;
 for(const k in UD){const d=UD[k],cd=g.cds[k]||0,alive=d.hero&&g.hero;setB(btns[k],(g.en<d.cost||cd>0||alive)?'off':'',alive?'100%':Math.round(Math.max(0,cd/d.cdn)*20)*5+'%',alive?'出撃中':String(d.cost));}
 setB(btns.gen,(g.gen>=5||g.en<genCost())?'off':'','0%',g.gen>=5?'MAX':'Lv'+(g.gen+1)+' ▸ '+genCost());
 setB(btns.ult,g.ult>=100?'rdy':'off','0%',g.ult>=100?'READY':Math.floor(g.ult)+'%',Math.round(g.ult)+'%');
 const s=Math.floor(g.en)+' / '+cap();if(s!==lastEn){lastEn=s;$('enb').lastElementChild.textContent=s+'   (+'+rate().toFixed(0)+'/s)';$('enb').firstElementChild.style.width=(g.en/cap()*100).toFixed(1)+'%';}
}
const ov=$('ov');
function showMenu(){G=null;ov.className='on';ov.innerHTML='<h1>鋼 STEEL MARCH<small>LINE DEFENSE PROTOTYPE '+VER+'</small></h1><p>コア <span class="cores">◆ '+save.cores+'</span>'+(save.best?'　／　ENDLESS BEST '+save.best:'')+'</p><div class="row"><button class="pri" data-a="stage">STAGE 01'+(save.cleared?' ✓':'')+'</button><button data-a="endless">ENDLESS</button><button data-a="upg">強化</button></div><p>ユニットを召喚して敵拠点を破壊。キー: 1–5 召喚 ／ Q ジェネレーター ／ Space 必殺 ／ P 演出の切替</p>';}
function showUpg(){let h='<h2>強化</h2><p>コア <span class="cores">◆ '+save.cores+'</span></p><table>';for(const [k,n,ef] of UPG){const lv=save.lv[k],c=upCost(lv);h+='<tr><td>'+n+'</td><td>Lv '+lv+'</td><td>'+ef+'</td><td>'+(lv>=MAXLV?'MAX':'<button data-a="buy" data-k="'+k+'"'+(save.cores<c?' disabled':'')+'>◆ '+c+'</button>')+'</td></tr>';}ov.className='on';ov.innerHTML=h+'</table><div class="row"><button data-a="menu">戻る</button></div>';}
function showResult(){const g=G,win=g.over==='win';ov.className='on';ov.innerHTML='<h2 style="color:'+(win?'#ffd24d':g.mode==='stage'?CE:'#fff')+'">'+(g.mode==='stage'?(win?'MISSION COMPLETE':'BASE DESTROYED'):'RESULT')+'</h2><p>'+(g.mode==='stage'?'撃破 '+g.kills+'　／　TIME '+Math.floor(g.t)+'s':'WAVE '+g.wave+'　／　SCORE '+g.score+(g.newBest?'　NEW BEST!':''))+'</p><p>獲得コア <span class="cores">◆ +'+g.reward+'</span>（所持 '+save.cores+'）</p><div class="row"><button class="pri" data-a="'+g.mode+'">もう一度</button><button data-a="upg">強化</button><button data-a="menu">メニュー</button></div>';}
ov.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;
 if(a==='stage'||a==='endless')start(a);else if(a==='upg'){G=null;showUpg();}else if(a==='menu')showMenu();
 else if(a==='buy'){const k=b.dataset.k,c=upCost(save.lv[k]);if(save.cores>=c&&save.lv[k]<MAXLV){save.cores-=c;save.lv[k]++;store();showUpg();}}});
$('spd').addEventListener('click',()=>{speed=speed===1?2:1;$('spd').textContent='×'+speed;});
$('quit').addEventListener('click',()=>{if(G&&!G.over)end('lose');});
function setFX(v,keep){FX=v;$('fxb').textContent='演出：'+['OFF','軽','高'][FX];if(!keep)try{localStorage.setItem(SK+'_fx2',String(FX));}catch(e){}}
$('fxb').addEventListener('click',()=>{fxUser=true;setFX((FX+2)%3);});
let fxUser=false,slow=0,warm=0;
$('fsb').addEventListener('click',()=>{try{const d=document,el=d.documentElement;if(d.fullscreenElement)d.exitFullscreen();else if(el.requestFullscreen)el.requestFullscreen().catch(()=>{});}catch(e){}});
if(!document.documentElement.requestFullscreen)$('fsb').style.display='none';
window.addEventListener('keydown',ev=>{const i='12345'.indexOf(ev.key);if(i>=0)deploy(Object.keys(UD)[i]);else if(ev.key==='q'||ev.key==='Q')upGen();else if(ev.key===' '){ev.preventDefault();fireUlt();}else if(ev.key==='p'||ev.key==='P'){fxUser=true;setFX((FX+2)%3);}});
let MOB=false,SIDE=false;
function resize(){const d=Math.min(window.devicePixelRatio||1,2),w=cv.clientWidth||W;MOB=(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches===true)||w<700;
 const k=MOB?2:clamp(Math.ceil(w*d/PW),2,4);if(cv.width!==PW*k){cv.width=PW*k;cv.height=PH*k;}cv.style.imageRendering=PW*k<w*d-1?'pixelated':'auto';
 const hw=Math.round(w*d),hh=Math.round(w*9/16*d);if(hudc.width!==hw||hudc.height!==hh){hudc.width=hw;hudc.height=hh;}HW=clamp(w,360,960);HH=HW*9/16;SIDE=!!(window.matchMedia&&window.matchMedia('(max-height:480px) and (orientation:landscape)').matches===true);}
window.addEventListener('resize',resize);resize();
{let sv=null;try{sv=localStorage.getItem(SK+'_fx2');}catch(e){}if(sv==='0'||sv==='1'||sv==='2'){fxUser=true;setFX(+sv,true);}else setFX(MOB?1:2,true);}
let last=0,fc=0,ft=0;
function frame(ts){const raw=(ts-last)/1000||0,dt=Math.min(.05,raw);last=ts;fc++;ft+=raw;if(ft>=.5){fps=Math.round(fc/ft);fc=0;ft=0;warm++;if(warm>6&&!fxUser&&FX>0){slow=fps<(FX>1?42:26)?slow+1:0;if(slow>=4){slow=0;setFX(FX-1,true);}}}for(let i=0;i<speed;i++)update(dt);ambUpdate(dt);render(ts/1000);updateUI();requestAnimationFrame(frame);}
showMenu();requestAnimationFrame(frame);
