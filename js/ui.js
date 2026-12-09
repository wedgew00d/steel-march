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
const INAPP=typeof navigator!=='undefined'&&/Line\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(navigator.userAgent||'');
let helpBack='menu';
function showMenu(){G=null;ov.className='on';ov.innerHTML='<h1>鋼 STEEL MARCH<small>LINE DEFENSE PROTOTYPE '+VER+'</small></h1><p>コア <span class="cores">◆ '+save.cores+'</span>'+(save.best?'　／　ENDLESS BEST '+save.best:'')+'</p><div class="row"><button class="pri" data-a="stage">STAGE 01'+(save.cleared?' ✓':'')+'</button><button data-a="endless">ENDLESS</button><button data-a="upg">強化</button><button data-a="help">説明</button></div><p>ユニットを召喚して敵拠点を破壊。キー: 1–5 召喚 ／ Q ジェネレーター ／ Space 必殺 ／ Esc メニュー ／ P 演出</p>'+(INAPP?'<p>アプリ内ブラウザでは重くなることがあります。重いときは、右上のメニューから Chrome や Safari で開いてください。</p>':'');}
function showPause(){const g=G;if(!g||g.over)return;g.paused=true;HINT.until=0;ov.className='on';ov.innerHTML='<h2>PAUSE</h2><p>'+(g.mode==='stage'?'STAGE 01':'ENDLESS　WAVE '+g.wave+'　SCORE '+g.score)+'</p><div class="row"><button class="pri" data-a="resume">再開</button><button data-a="'+g.mode+'">最初から</button><button data-a="help">説明</button></div><div class="row"><button data-a="giveup">撤退して結果へ</button><button data-a="title">タイトルに戻る</button></div><p>「撤退して結果へ」は負け扱いで、ここまでのコアを受け取ります。「タイトルに戻る」は何も受け取りません。</p>';}
function resume(){if(G){G.paused=false;ov.className='';}}
function showHelp(){const u=k=>'<canvas data-ic="'+k+'" width="88" height="72"></canvas>',R=(k,n,t)=>u(k)+'<div><b>'+n+'</b>　'+t+'</div>';
 ov.className='on top';ov.scrollTop=0;ov.innerHTML='<div class="row"><button class="pri" data-a="back">戻る</button></div><div class="help"><h3>基本</h3>EN（エネルギー）は時間で貯まります。ボタンでユニットを召喚すると、自動で右へ進んで戦います。敵拠点を壊せば勝ち、自分の拠点を壊されると負けです。使えないボタンを押すと、理由が画面の下に出ます。'
 +'<h3>ユニット</h3><div class="u">'+R('guard','ガード（'+UD.guard.cost+'）','硬い盾役。前に置いて、後ろの味方を守る。')+R('striker','ストライカー（'+UD.striker.cost+'）','足が速く、手数の多い近接。打たれ弱い。')+R('gunner','ガンナー（'+UD.gunner.cost+'）','離れた所から1体ずつ撃つ。盾の後ろで働く。')+R('bomber','ボンバー（'+UD.bomber.cost+'）','遠くへ砲弾を落とし、着弾点のまわりをまとめて削る。遅い。')+R('hero','ARGUS（'+UD.hero.cost+'）','ヒーロー。出せるのは1体だけ。8秒ごとに、前方を貫くレールブラストを自動で撃つ。倒されると '+UD.hero.cdn+' 秒は出せない。')+'</div>'
 +'<h3>自分で使う2つ</h3><b>GENERATOR</b>　EN を払って、この戦闘の間だけ EN の貯まる速さと上限を上げる（Lv5 まで）。早めに上げるほど得。<br><b>ORBITAL RAY</b>　ゲージが 100% になると撃てる必殺。画面上の敵すべてに軌道砲が落ちる。ゲージは時間と敵の撃破で溜まる。'
 +'<h3>敵</h3><div class="u">'+R('drone','ドローン','弱い近接。数で来る。')+R('brute','ブルート','硬くて重い近接。ガードだけでは押し負ける。')+R('spitter','スピッター','離れた所から撃ってくる。ストライカーやボンバーで早めに落とす。')+R('boss','ボス','範囲攻撃を持つ大型。STAGE 01 では敵拠点の HP が半分になると出る。ENDLESS では5ウェーブごと。')+'</div>'
 +'<h3>コツ</h3>ガードを切らさず、その後ろにガンナーとボンバーを溜める。ORBITAL RAY は、ボスが出た時か、敵が固まった時に。負けてもコアは貰えるので、「強化」で底上げしてから再挑戦できます。</div><div class="row"><button class="pri" data-a="back">戻る</button></div>';
 ov.querySelectorAll('canvas[data-ic]').forEach(c=>{const fr=SPR[c.dataset.ic][0],bb=fr.bb,z=Math.max(1,Math.floor(Math.min(88/bb[2],72/bb[3]))),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(fr.c,bb[0],bb[1],bb[2],bb[3],Math.round(44-bb[2]*z/2),Math.round(70-bb[3]*z),bb[2]*z,bb[3]*z);});}
function showUpg(){let h='<h2>強化</h2><p>コア <span class="cores">◆ '+save.cores+'</span></p><table>';for(const [k,n,ef] of UPG){const lv=save.lv[k],c=upCost(lv);h+='<tr><td>'+n+'</td><td>Lv '+lv+'</td><td>'+ef+'</td><td>'+(lv>=MAXLV?'MAX':'<button data-a="buy" data-k="'+k+'"'+(save.cores<c?' disabled':'')+'>◆ '+c+'</button>')+'</td></tr>';}ov.className='on';ov.innerHTML=h+'</table><div class="row"><button data-a="menu">戻る</button></div>';}
function showResult(){const g=G,win=g.over==='win';ov.className='on';ov.innerHTML='<h2 style="color:'+(win?'#ffd24d':g.mode==='stage'?CE:'#fff')+'">'+(g.mode==='stage'?(win?'MISSION COMPLETE':'BASE DESTROYED'):'RESULT')+'</h2><p>'+(g.mode==='stage'?'撃破 '+g.kills+'　／　TIME '+Math.floor(g.t)+'s':'WAVE '+g.wave+'　／　SCORE '+g.score+(g.newBest?'　NEW BEST!':''))+'</p><p>獲得コア <span class="cores">◆ +'+g.reward+'</span>（所持 '+save.cores+'）</p><div class="row"><button class="pri" data-a="'+g.mode+'">もう一度</button><button data-a="upg">強化</button><button data-a="menu">メニュー</button></div>';}
ov.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;
 if(a==='stage'||a==='endless')start(a);else if(a==='upg'){G=null;showUpg();}else if(a==='menu'||a==='title')showMenu();
 else if(a==='resume')resume();else if(a==='giveup'){resume();end('lose');}
 else if(a==='help'){helpBack=G&&G.paused?'pause':'menu';showHelp();}else if(a==='back'){if(helpBack==='pause'&&G)showPause();else showMenu();}
 else if(a==='buy'){const k=b.dataset.k,c=upCost(save.lv[k]);if(save.cores>=c&&save.lv[k]<MAXLV){save.cores-=c;save.lv[k]++;store();showUpg();}}});
$('spd').addEventListener('click',()=>{speed=speed===1?2:1;$('spd').textContent='×'+speed;});
$('quit').addEventListener('click',()=>{if(G&&!G.over){if(G.paused)resume();else showPause();}});
function setFX(v,keep){FX=v;$('fxb').textContent='演出：'+['OFF','軽','高'][FX];if(!keep)try{localStorage.setItem(SK+'.fx',String(FX));}catch(e){}}
$('fxb').addEventListener('click',()=>{fxUser=true;setFX((FX+2)%3);});
let fxUser=false,slow=0,warm=0;
// 全画面：使えない環境（iPhone の Safari、アーティファクトの中など）ではボタンを出さない。入ったら横向きに固定を試す
$('fsb').addEventListener('click',()=>{try{const d=document,el=d.documentElement;if(d.fullscreenElement)d.exitFullscreen();else el.requestFullscreen({navigationUI:'hide'}).then(()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}).catch(()=>{hint('この環境では全画面にできません');});}catch(e){}});
if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen)$('fsb').style.display='none';
window.addEventListener('keydown',ev=>{const i='12345'.indexOf(ev.key);if(i>=0)deploy(Object.keys(UD)[i]);else if(ev.key==='q'||ev.key==='Q')upGen();else if(ev.key===' '){ev.preventDefault();fireUlt();}else if(ev.key==='p'||ev.key==='P'){fxUser=true;setFX((FX+2)%3);}else if(ev.key==='Escape'&&G&&!G.over){if(G.paused)resume();else showPause();}});
let MOB=false,SIDE=false;
function resize(){const d=Math.min(window.devicePixelRatio||1,2),w=cv.clientWidth||W;MOB=(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches===true)||w<700;
 const k=MOB?2:clamp(Math.ceil(w*d/PW),2,4);if(cv.width!==PW*k){cv.width=PW*k;cv.height=PH*k;}cv.style.imageRendering=PW*k<w*d-1?'pixelated':'auto';
 const hw=Math.round(w*d),hh=Math.round(w*9/16*d);if(hudc.width!==hw||hudc.height!==hh){hudc.width=hw;hudc.height=hh;}HW=clamp(w,360,960);HH=HW*9/16;SIDE=!!(window.matchMedia&&window.matchMedia('(max-height:480px) and (orientation:landscape)').matches===true);}
window.addEventListener('resize',resize);resize();
{let sv=null;try{sv=localStorage.getItem(SK+'.fx')||localStorage.getItem(SKO+'_fx2');}catch(e){}if(sv==='0'||sv==='1'||sv==='2'){fxUser=true;setFX(+sv,true);}else setFX(MOB?1:2,true);}
let last=0,fc=0,ft=0;
function frame(ts){const raw=(ts-last)/1000||0,dt=Math.min(.05,raw);last=ts;fc++;ft+=raw;if(ft>=.5){fps=Math.round(fc/ft);fc=0;ft=0;warm++;if(warm>6&&!fxUser&&FX>0){slow=fps<(FX>1?42:26)?slow+1:0;if(slow>=4){slow=0;setFX(FX-1,true);}}}for(let i=0;i<speed;i++)update(dt);ambUpdate(dt);render(ts/1000);updateUI();requestAnimationFrame(frame);}
showMenu();requestAnimationFrame(frame);
