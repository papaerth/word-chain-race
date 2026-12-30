// Rules copied from index.html (board, scoring, tiles, cards, catch-up help). Speech is replaced by probabilities.
// options: cap (free starts move 2 at most), hint (a hint costs a point), turns (timed game: stop after this many turns)
// run: node scripts/sim.js 30   (games per line-up; A = grown-up, K = kid mode; modes choose / exact / random)
const R=Math.random;
const SP={5:'B',20:'B',12:'T',26:'T',8:'C',16:'C',24:'C',3:'S',19:'S',14:'W'};
const W0=[3,3,1,2,2,3,2,3,2,3,3,2,2,3,1,2,2,1,4];
// skill: g=share of ★/★★/★★★ words, fast=answers inside the speed bonus, miss=turn lost to the clock, quiz, toll[1..3]
const SK={A:{kid:false,g:[.35,.5,.15],fast:.4,miss:.04,quiz:.8,first:.3,toll:[0,.95,.75,.35],place:.1},
          K:{kid:true ,g:[.7,.27,.03],fast:.4,miss:.10,quiz:.6,first:.2,toll:[0,.88,.35,.08],place:.1}};
function game(seats,mode,o={}){
  const np=seats.length,N=np<=2?32:40,GOAL=np<=2?45:np===3?40:35;const sp={},used=new Set([0,N-1]);
  for(const k in SP){let i=Math.round(+k*N/32);while(used.has(i))i++;used.add(i);sp[i]=SP[k];}
  const P=seats.map(s=>({s:SK[s],pos:0,b:0,wins:0,free:false,dbl:false,chal:false,hints:SK[s].kid?3:2}));if(o.kidStart)P.forEach(p=>{if(p.s.kid)p.b+=o.kidStart;});const own={},lv={};
  const st={turns:0,trap:0,toll:0,grow:0,land:0,help:0,leads:0};
  const land=i=>{let x=0;for(const k in own)if(own[k]===i)x+=lv[k];return x;};
  const sc=i=>Math.max(0,P[i].wins*5+land(i)+P[i].b);
  const oth=i=>P.map((_,j)=>j).filter(j=>j!==i);
  const behind=i=>oth(i).some(j=>sc(j)>sc(i)-(np<=2?5:3));
  const isLast=i=>oth(i).every(j=>sc(j)>=sc(i))&&oth(i).some(j=>sc(j)>sc(i)),isLead=i=>oth(i).every(j=>sc(j)<sc(i));
  const top=i=>oth(i).sort((a,b)=>sc(b)-sc(a)||P[b].pos-P[a].pos)[0];
  const spec=i=>i<=0||i>=N-1||sp[i];
  const grade=p=>{const r=R(),g=p.s.g;return r<g[0]?1:r<g[0]+g[1]?2:3;};
  const wp=(i,a)=>a===3?2:a===2?1:(P[i].s.kid&&behind(i)?1:0);
  const flag=i=>{const e=[];for(let k=1;k<N-1;k++)if(!spec(k)&&own[k]==null)e.push(k);if(e.length){const k=e[Math.floor(R()*e.length)];own[k]=i;lv[k]=1;}};
  let turn=0,fin=false,extra=false,lapWin=null;
  const val=(i,q)=>{ // how good a tile looks to someone who may choose
    if(q>=N-1)return 5;const t=sp[q],p=P[i];if(t==='B')return 1.3;if(t==='T')return -1;if(t==='C')return .9;if(t==='S')return 1.5;if(t==='W')return 1;
    if(own[q]==null)return 1.2;if(own[q]===i)return lv[q]<3?1.25:0;const l=lv[q];return p.s.toll[l]*(l-1)-(1-p.s.toll[l])*l*.5;};
  const settle=(i,hard,pushed,fromCard,a,depth=0)=>{const p=P[i];if(p.pos>=N-1){p.wins++;lapWin=i;return;}
    if(depth>12)return;const q=p.pos,t=sp[q],again=(d,h=hard)=>{p.pos=Math.max(0,Math.min(N-1,p.pos+d));settle(i,h,true,true,a,depth+1);};
    if(t==='B')return again(2);
    if(t==='S'){const op=[2,3];if(!fromCard&&(a>=2||p.s.kid))op.push(4);let best=op[0],bv=-9;for(const d of op){const v=val(i,q+d)+d*.05;if(v>bv){bv=v;best=d;}}
      const rv=p.s.quiz*(val(i,q+6)+2.3);if(rv>bv+.3){if(R()<p.s.quiz){return again(6,false);}return;}return again(best);}
    if(t==='W'){const m=Object.keys(own).filter(c=>own[c]===i&&lv[c]<3).sort((x,y)=>lv[x]-lv[y]);if(m.length)lv[m[0]]++;else p.b++;if(hard)flag(i);return;}
    if(t==='T'){st.trap++;p.trap=true;return;}
    if(t==='C'&&!fromCard){const W=W0.slice();const G=[0,4,5,7,9,11,13,16];if(isLast(i)){G.forEach(k=>W[k]*=2);W[3]*=.3;}else if(isLead(i)){G.forEach(k=>W[k]*=.5);W[3]*=2;W[15]*=2;}
      let r=R()*W.reduce((x,y)=>x+y),k=0;while(r>=W[k]){r-=W[k];k++;}const qi=top(i),z=P[qi];const mine=()=>Object.keys(own).filter(c=>own[c]===i),by=(x,y)=>lv[x]-lv[y];
      if(k===0)extra=true;else if(k===1)again(3,false);else if(k===2){const x=p.pos;p.pos=z.pos;z.pos=x;}else if(k===3)again(-2,false);
      else if(k===4)[q-1,q+1].forEach(c=>{if(!spec(c)&&own[c]==null){own[c]=i;lv[c]=1;}});
      else if(k===5){const m=mine().filter(c=>lv[c]<3).sort(by);if(m.length)lv[m[0]]++;}
      else if(k===6){const m=Object.keys(own).filter(c=>own[c]!==i).sort((x,y)=>lv[y]-lv[x]);if(m.length){if(lv[m[0]]>1)lv[m[0]]--;else{delete own[m[0]];delete lv[m[0]];}}}
      else if(k===7)p.free=true;else if(k===8)again(5,false);else if(k===10){p.chal=true;extra=true;}else if(k===11)p.b+=2;else if(k===12)z.pos=Math.max(0,z.pos-2);else if(k===13)p.dbl=true;
      else if(k===14){const m=mine().sort(by),h=Object.keys(own).filter(c=>own[c]===qi).sort((x,y)=>lv[y]-lv[x]);if(h.length){own[h[0]]=i;if(m.length)own[m[0]]=qi;}}
      else if(k===15)again(R()<.5?4:-2,false);else if(k===16)p.b+=1+Math.floor(R()*3);else if(k===17)z.b-=2;else if(k===18){if(R()<p.s.quiz)p.b+=2;}
      return;}
    const w=own[q];
    if(w!=null&&w!==i){if(p.free){p.free=false;if(hard)flag(i);return;}const k=pushed?Math.floor(lv[q]/2):lv[q];if(!k){if(hard)flag(i);return;}st.toll++;
      if(R()<p.s.toll[lv[q]]){p.b+=lv[q]-1;const a2=lv[q]>=2?lv[q]:1;p.b+=wp(i,a2);return;}
      return again(-k,false);}
    if(w===i){if(lv[q]<3){lv[q]++;st.grow++;}if(hard)flag(i);return;}
    if(q>0){own[q]=i;lv[q]=1;st.land++;}if(hard)flag(i);};
  let lead=-1;let ord=[...Array(np).keys()],kx=0,rounds=0;
  const reorder=()=>{rounds++;const m=o.order;if(m==='rotate')ord.push(ord.shift());else if(m==='snake')ord.reverse();else if(m==='random')ord.sort(()=>R()-.5);else if(m==='low'){const rk=ord.map(j=>[sc(j),R(),j]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);ord=rk.map(x=>x[2]);}else if(m==='lowsnake'){const rk=ord.slice().reverse().map((j,q)=>[sc(j),q,j]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);ord=rk.map(x=>x[2]);}};
  while(st.turns<600){st.turns++;const i=ord[kx],p=P[i];turn=i;extra=false;lapWin=null;
    if(p.trap){p.trap=false;if(R()<p.s.quiz){if(R()<.35){if(R()<p.s.first)p.b++;}else p.b+=wp(i,1);}else{p.pos=Math.max(0,p.pos-2);settle(i,false,true,true,1);}}
    else if(R()<p.s.miss*(o.noclock?.3:1)){p.pos=Math.max(0,p.pos-1);}
    else{if(o.hint&&p.hints>0&&R()<(p.s.kid?.15:.05)){if(!isLast(i)){p.hints--;p.b--;}}
      const a0=grade(p),a=o.cap&&(st.turns===1||R()<.04)?Math.min(2,a0):a0;let n=a+(R()<p.s.fast?1:0);if(p.chal){p.chal=false;if(R()<(p.s.kid?.25:.7))n+=3;}if(p.dbl){p.dbl=false;n*=2;}
      if(o.kidPlus!=null&&p.s.kid&&Math.max(...P.map((_,j)=>sc(j)))-sc(i)>=o.kidPlus)p.b++;if(R()<p.s.place)p.b++;p.b+=wp(i,a);const far=Math.max(...P.map((_,j)=>sc(j)))-sc(i)>=6;const gapL=Math.max(...P.map((_,j)=>sc(j)))-sc(i);const ch=o.cheerN?(p.s.kid&&a>=2&&(p.cheer|0)<o.cheerN&&(o.cheerLast===0||isLast(i))&&gapL>=(o.cheerGap==null?6:o.cheerGap)):o.cheer1?(p.s.kid&&a>=2&&!p.cheer&&isLast(i)&&far):(p.s.kid&&a>=2&&behind(i));if(ch&&a<3)p.cheer=(p.cheer|0)+1;const hard=a===3||ch;let to;const max=Math.min(N-1,p.pos+n);
      if(mode==='choose'){let bv=-99;for(let q=p.pos+1;q<=max;q++){const v=val(i,q)+(q-p.pos)*.12+(q-p.pos>=3?1:0);if(v>bv){bv=v;to=q;}}}
      else if(mode==='exact')to=max;else to=p.pos+1+Math.floor(R()*(max-p.pos));
      if(to-p.pos>=3)p.b++;p.pos=to;settle(i,hard,false,false,a);}
    {const s=P.map((_,j)=>sc(j)),m=Math.max(...s),l=s.indexOf(m);if(s.filter(x=>x===m).length===1&&l!==lead){if(lead>=0)st.leads++;lead=l;}if(o.turns?st.turns>=o.turns:m>=GOAL)fin=true;}
    if(lapWin!=null){P.forEach(x=>{x.pos=0;x.trap=x.free=x.dbl=x.chal=false;});extra=false;st.laps=(st.laps||0)+1;}
    if(!extra){kx++;if(kx>=np){if(fin)break;kx=0;reorder();}}}
  const s=P.map((_,j)=>sc(j));const tb=P.map(()=>R());const w=P.map((_,j)=>j).sort((x,y)=>s[y]-s[x]||land(y)-land(x)||(o.order?tb[x]-tb[y]:x-y))[0];
  const ss=s.slice().sort((x,y)=>y-x);return{w,s,gap:ss[0]-ss[1],...st,laps:st.laps||0};}
module.exports={game,SK};
if(require.main===module){
  const all=[];for(const n of[2,3,4])for(let m=0;m<1<<n;m++)all.push([...Array(n)].map((_,i)=>m>>i&1?'K':'A').join(''));
  const M=+process.argv[2]||30;
  for(const mode of['choose','exact','random']){
    const agg={2:[],3:[],4:[]};let T={};const rows=[];
    for(const c of all){const w=Array(c.length).fill(0);const acc={};for(let g=0;g<M;g++){const r=game([...c],mode,{noclock:mode==='choose'});w[r.w]++;for(const k of['turns','trap','toll','gap','leads','laps','grow'])acc[k]=(acc[k]||0)+r[k]/M;}
      const pc=w.map(x=>x/M*100);rows.push([c,pc,acc]);}
    console.log('\n== '+mode);for(const[c,pc,a]of rows){const ka=[...c].map((x,i)=>x==='K'?pc[i]:null).filter(x=>x!=null);console.log(c.padEnd(5),pc.map(x=>x.toFixed(0).padStart(3)).join(' '),' fair',(100/c.length).toFixed(0),' kidAvg',ka.length?(ka.reduce((x,y)=>x+y)/ka.length).toFixed(0):'-');}
    for(const n of[2,3,4]){const rr=rows.filter(r=>r[0].length===n);const seat=Array(n).fill(0);rr.forEach(r=>r[1].forEach((x,i)=>seat[i]+=x/rr.length));const av=k=>(rr.reduce((s,r)=>s+r[2][k],0)/rr.length).toFixed(1);
      console.log(n+'P seat',seat.map(x=>x.toFixed(1)).join('/'),'turns',av('turns'),'trap',av('trap'),'toll',av('toll'),'gap',av('gap'),'leadchg',av('leads'),'laps',av('laps'),'grow',av('grow'));}}
}
