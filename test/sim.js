// 画面なしの自動操作：ルール（js/*.js）を、偽の DOM と canvas の上で読みこんで、STAGE 01 と ENDLESS を通す。
// 使い方：node test/sim.js   （例外が出たら終了コード 1）
// 見るもの：例外が出ないこと、STAGE 01 の勝ち負けと所要時間、ENDLESS の到達ウェーブが、前の版と同じ水準にあること。
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..'),files=['logic','sprites','city','render','ui'];
const PX=new Proxy(function(){}, {get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='disabled'?false:PX, apply:()=>PX, set:()=>true, construct:()=>PX});
const c=vm.createContext({document:PX,window:PX,localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame(){},console});
for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),c,{filename:f+'.js'});
function run(mode,lv,order,maxT){
 return vm.runInContext(`(function(){
  for(const k in save.lv)save.lv[k]=${lv};
  start('${mode}');let n=0;const order=${JSON.stringify(order)};let i=0;
  while(!G.over&&G.t<${maxT}){update(1/30);if(n++%10===0)render(G.t);updateUI();
   if(G.gen<3&&G.t>4&&G.en>=genCost())upGen();
   if(!G.hero&&G.en>=UD.hero.cost&&!(G.cds.hero>0))deploy('hero');
   if(G.ult>=100)fireUlt();
   const k=order[i%order.length];if(G.en>=UD[k].cost&&!(G.cds[k]>0)){deploy(k);i++;}
  }
  return {mode:'${mode}',lv:${lv},over:G.over,t:Math.round(G.t),kills:G.kills,wave:G.wave,score:G.score,base:Math.round(G.pb.hp)};
 })()`,c);
}
const mix=['guard','gunner','guard','striker','gunner','bomber'];
const out=[];
for(let r=0;r<4;r++)out.push(run('stage',0,mix,900));
out.push(run('stage',0,['guard'],900),run('stage',3,mix,900));
for(const lv of [0,3,6])out.push(run('endless',lv,mix,3000));
console.table(out);
if(out.some(o=>!o.over)){console.error('終わらなかった回がある');process.exit(1);}
