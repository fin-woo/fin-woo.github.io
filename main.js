'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const papers = [
  ['WSDM','2027','Financial AI','TRACK: Multiple Instance Learning for Anti-Money Laundering in Transaction Networks',
    'Seonkyu Lim, Inwoo Tae, Gwangui Hong, Jaehoon Lee, Jeongwhan Choi, Taehoon Kim, Min-Soo Kim, Yongjae Lee',
    'A handful of transactions can carry the evidence for an entire account. TRACK learns which transactions matter from account-level labels, so those signals can survive aggregation.',
    '2611.06035'],
  ['NeurIPS','2026','Calibration','HoTS: Homophily-Aware Temperature Scaling for Graph Neural Network Calibration',
    'Inwoo Tae, Yoontae Hwang, Yongjae Lee',
    'When should we trust a graph neural network’s prediction for a node? HoTS uses how similar the node is to its neighbors to adjust confidence while preserving the predicted class.',
    '2609.32426','https://github.com/inu0104/HoTS'],
  ['CIKM','2026','Calibration','Post-Calibration Reliability Reranking of Relevance Decisions via Label-wise Monotone Projection',
    'Inwoo Tae, Yongjae Lee',
    'Two relevance decisions can have the same calibrated confidence and different chances of being correct. We use the predicted label to improve how these decisions are ranked for review.',
    '2608.10406','https://doi.org/10.1145/3799682.3840940'],
  ['ICAIF','2025','Financial AI','Estimating Covariance for Global Minimum Variance Portfolio: A Decision-Focused Learning Approach',
    'Juchan Kim, Inwoo Tae, Yongjae Lee',
    'We train a covariance estimator using the risk of the portfolio it produces. This connects model training directly to the investor’s minimum-variance objective.',
    '2508.10776'],
  ['Preprint','2024','Financial AI','Anatomy of Machines for Markowitz: Decision-Focused Learning for Mean-Variance Portfolio Optimization',
    'Junhyeong Lee, Inwoo Tae, Yongjae Lee',
    'How does optimizing for portfolio decisions change what a model predicts? We examine which prediction errors matter most for mean-variance allocation.',
    '2409.09684']
];
for(const [venue,year,category,title,authors,description,id,link] of papers){
  const item=document.createElement('article');
  item.dataset.topic=category;
  item.innerHTML='<details><summary><span class="venue">'+venue+'<small>'+year+'</small></span><span><span class="papername">'+title+'</span><span class="authors">'+authors.replace('Inwoo Tae','<b>Inwoo Tae</b>')+'</span></span><span class="plus" aria-hidden="true">+</span></summary><div class="detail"><p>'+description+'</p><div class="links"><a href="https://arxiv.org/abs/'+id+'">arXiv</a><a href="https://arxiv.org/pdf/'+id+'">PDF</a>'+(link?'<a href="'+link+'">'+(link.includes('github')?'Code':'ACM')+'</a>':'')+'</div></div></details>';
  $('#results').append(item);
}
$$('[data-filter]').forEach(b=>b.onclick=()=>{
  $$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('article').forEach(a=>a.hidden=b.dataset.filter!=='All'&&a.dataset.topic!==b.dataset.filter);
});

const canvas=$('#graph'),ctx=canvas.getContext('2d'),stage=$('.stage'),points=$('#points');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduce.matches,mode=0,focus=-1,hover=-1,elapsed=0,frame=0,last=0,visible=true;
let palette={},w,h,base,oldValue=90,tuning=0;
const initial=performance.now();
let seed=6174;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const tau=2*Math.PI;
const networks=[
  {pos:[[105,218],[242,77],[297,158],[270,251],[354,334],[492,175]],edges:[[0,1],[0,2],[0,3],[0,4],[1,5],[2,5],[3,5],[4,5]],curve:[-.29,-.1,.18,.25,-.27,-.14,.08,.28]},
  {pos:[[117,210],[221,85],[401,78],[489,203],[389,317],[203,318]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]],curve:[-.12,-.17,-.16,-.14,-.15,-.16]}
];
const cloud=[];
for(let i=0;i<205;i++){
  const a=i*2.39996,r=Math.sqrt((i+1)/206),x=304+283*r*Math.cos(a)+random()*14,y=200+181*r*Math.sin(a)+random()*12;
  if(networks.some(n=>n.pos.some(([u,v])=>Math.hypot(x-u,y-v)<22)))continue;
  cloud.push([x,y,random()**4*4+1.15,random()]);
}
const specks=Array.from({length:680},()=>{
  const a=random()*tau,r=Math.sqrt(random());
  return [310+305*r*Math.cos(a),201+190*r*Math.sin(a),random()+.3];
});
const web=[];
cloud.forEach(([x,y],i)=>{
 for(let j=0;j<i;j++){
  const [u,v]=cloud[j],dist=Math.hypot(x-u,y-v);
  if(dist<85&&random()>.45)web.push([i,j,(random()-.5)*.55]);
 }
});
function dot(x,y,r,color,alpha=1){
 ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
}
function line(a,b,curve,color,width,alpha){
 const dx=b[0]-a[0],dy=b[1]-a[1],mx=a[0]+dx*.5-curve*dy,my=a[1]+dy*.5+curve*dx;
 ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(mx,my,b[0],b[1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 return t=>[(1-t)**2*a[0]+2*(1-t)*t*mx+t*t*b[0],(1-t)**2*a[1]+2*(1-t)*t*my+t*t*b[1]];
}
function backdrop(){
 base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;
 const b=base.getContext('2d');b.setTransform(base.width/620,0,0,base.height/400,0,0);
 const grad=b.createRadialGradient(310,200,20,310,200,300);
 grad.addColorStop(0,palette.fog);grad.addColorStop(1,palette.bg);
 b.globalAlpha=.115;b.fillStyle=grad;b.fillRect(0,0,620,400);
 for(const [x,y,r] of specks){b.globalAlpha=.27;b.fillStyle=palette.pale;b.beginPath();b.arc(x,y,r,0,tau);b.fill()}
 b.strokeStyle=palette.pale;b.lineWidth=.85;b.globalAlpha=.56;b.beginPath();
 for(const [i,j,c] of web){
  const [x,y]=cloud[i],[u,v]=cloud[j];b.moveTo(x,y);b.quadraticCurveTo((x+u)/2-(v-y)*c,(y+v)/2+(u-x)*c,u,v);
 }
 b.stroke();
 for(const [x,y,r,k] of cloud){b.globalAlpha=.37+.58*k;b.fillStyle=k>.86?palette.soft:palette.pale;b.beginPath();b.arc(x,y,r,0,tau);b.fill()}
}
function resize(){
 w=stage.clientWidth;h=stage.clientHeight;
 const scale=Math.min(window.devicePixelRatio||1,2.5);
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 ctx.setTransform(canvas.width/620,0,0,canvas.height/400,0,0);
 backdrop();draw();
}
function theme(dark){
 document.documentElement.classList.toggle('dark',dark);
 $('#theme').setAttribute('aria-label',dark?'Use light theme':'Use dark theme');
 $('#theme use').setAttribute('href',dark?'#sun':'#moon');
 const css=getComputedStyle(document.documentElement);
 for(const key of ['accent','bg','soft','ink','node','path','pale','fog','gold','line'])palette[key]=css.getPropertyValue('--'+key).trim();
 resize();
}
$('#theme').onclick=()=>theme(!document.documentElement.classList.contains('dark'));
function drawNetwork(){
 const {pos,edges,curve}=networks[mode],sel=hover>=0?hover:focus;
 const q=paused?1:Math.min(1,elapsed/1050),s=1-(1-q)**3;
 ctx.globalAlpha=.23+.77*s;ctx.drawImage(base,0,0,620,400);
 const origin=[310,200];
 const p=pos.map(([x,y],i)=>[origin[0]+(x-origin[0])*s,origin[1]+(y-origin[1])*s]);
 for(const [i,a] of p.entries()){
  for(const b of cloud){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<92)line(a,b,.07,palette.pale,1,.63*s)}
 }
 for(const [i,[l,r]] of edges.entries()){
  const on=sel<0||sel===l||sel===r,a=p[l],b=p[r],col=palette.path;
  const at=line(a,b,curve[i],col,on?2.1:1,on?.91:.18);
  if(!on)continue;
  const t=(elapsed/3100+i*.373)%1;
  const [x,y]=at(t);
  dot(x,y,8,palette.node,.14);dot(x,y,4.2,palette.node);
  const [ax,ay]=at(.6),[bx,by]=at(.61);
  ctx.save();ctx.translate(ax,ay);ctx.rotate(Math.atan2(by-ay,bx-ax));
  ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-5,-4);ctx.lineTo(-5,4);ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.restore();
 }
 for(const [i,[x,y]] of p.entries()){
  const hub=mode===0&&(i===0||i===5),hot=sel===i,lit=sel<0||hot||edges.some(e=>e.includes(i)&&e.includes(sel));
  const color=hot?palette.gold:hub?palette.accent:palette.node,r=hot?13:hub?11:8;
  const pulse=paused?0:(1+Math.sin(elapsed/670+i))*.5;
  dot(x,y,r+12+pulse*6,color,lit?.08:.02);dot(x,y,r+6,color,lit?.18:.05);
  dot(x,y,r+2.3,palette.bg);dot(x,y,r,color,lit?1:.37);dot(x,y,r*.32,palette.bg);
 }
}
function drawCalibration(){
 ctx.globalAlpha=.24;ctx.drawImage(base,0,0,620,400);
 const n=+$('.tune input').value,scale=Math.min(w/620,h/400);
 ctx.save();ctx.translate(310,200);ctx.scale(scale*620/w,scale*400/h);
 for(let i=0;i<100;i++){
  const t=(i+.5)*tau/100,r=105+(i%4)*16;
  dot(Math.sin(t)*r,-Math.cos(t)*r,5.7,i<70?palette.path:palette.pale);
 }
 for(const [end,c] of [[100,palette.line],[n,palette.accent]]){
  ctx.strokeStyle=c;ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,174,-tau/4,tau*(end/100-.25));ctx.stroke();
 }
 const a=tau*n/100;
 dot(174*Math.sin(a),-174*Math.cos(a),9,palette.accent);dot(174*Math.sin(.7*tau),-174*Math.cos(.7*tau),6,palette.gold);
 ctx.restore();
}
function draw(){
 ctx.clearRect(0,0,620,400);
 mode===2?drawCalibration():drawNetwork();
}
function tick(t){
 frame=0;
 if(paused||!visible||mode===2||document.hidden)return;
 elapsed+=last?Math.min(65,t-last):0;last=t;draw();
 frame=requestAnimationFrame(tick);
}
function play(){
 cancelAnimationFrame(frame);last=0;
 const b=$('.pause');
 b.setAttribute('aria-label',paused?'Play motion':'Pause motion');
 b.querySelector('path').setAttribute('d',paused?'M7 5l11 7-11 7Z':'M8 5v14M16 5v14');
 draw();frame=requestAnimationFrame(tick);
}
$('.pause').onclick=()=>{paused=!paused;elapsed=Math.max(elapsed,1050);play()};
document.addEventListener('visibilitychange',play);
function choose(){
 const id=hover>=0?hover:focus;
 $('.readout').hidden=id<0;
 if(id>=0){
  const e=networks[mode].edges;
  $('#account').textContent='Account '+String.fromCharCode(65+id);
  $('#amount').textContent=e.filter(x=>x[1]===id).length+' incoming · '+e.filter(x=>x[0]===id).length+' outgoing';
 }
 $$('#points button').forEach((b,i)=>b.setAttribute('aria-pressed',i===focus));
 draw();
}
function sync(n){
 $('.tune input').value=n;
 $('#confidence strong').textContent=n+'%';
 $('#apply').textContent=n===70?'Restore':'Calibrate';
 $('#hint').textContent='70 / 100 correct · '+(n===70?'Matched':Math.abs(n-70)+' pp '+(n>70?'over':'under'));
 draw();
}
$('.tune input').oninput=e=>{cancelAnimationFrame(tuning);sync(+e.target.value)};
$('#apply').onclick=()=>{
 cancelAnimationFrame(tuning);
 const from=+$('.tune input').value,to=from===70?oldValue:70,start=performance.now();
 if(from!==70)oldValue=from;
 function step(t){
  const f=reduce.matches?1:Math.min(1,Math.max(0,(t-start)/600));
  sync(Math.round(from+(to-from)*f*f*(3-2*f)));if(f<1)tuning=requestAnimationFrame(step);
 }
 tuning=requestAnimationFrame(step);
};
function change(next,first=false){
 cancelAnimationFrame(tuning);mode=next;focus=hover=-1;
 points.replaceChildren();$('.readout').hidden=true;
 $$('[data-mode]').forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
 $('.tune').hidden=$('#confidence').hidden=mode!==2;$('.pause').hidden=mode===2;
 if(mode===2){
  canvas.setAttribute('aria-label','100 synthetic predictions. 70 green dots show correct predictions. The outer arc shows confidence.');
  sync(+$('.tune input').value);
 }else{
  canvas.setAttribute('aria-label',mode?'Six accounts in a cycle.':'One account sends money through four intermediaries to a single recipient.');
  $('#hint').textContent='Select a node to trace transfers';
  networks[mode].pos.forEach(([x,y],i)=>{
   const b=document.createElement('button');b.style.left=x/6.2+'%';b.style.top=y/4+'%';
   b.setAttribute('aria-label','Account '+String.fromCharCode(65+i));b.setAttribute('aria-pressed','false');
   b.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=i;choose()}};
   b.onpointerleave=()=>{hover=-1;choose()};
   b.onclick=()=>{hover=-1;focus=focus===i?-1:i;choose()};
   points.append(b);
  });
  elapsed=first&&!paused?0:1050;
 }
 play();
}
points.onclick=e=>{if(e.target===points){focus=hover=-1;choose()}};
$$('[data-mode]').forEach((b,i)=>b.onclick=()=>change(i));
theme(false);change(0,true);
new ResizeObserver(resize).observe(stage);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;play()}).observe(stage);
reduce.addEventListener('change',()=>{paused=reduce.matches;play()});
if(!paused){
 const dash=$('.dash').getBoundingClientRect(),box=stage.getBoundingClientRect();
 const x=dash.left+dash.width/2,y=dash.top+dash.height/2,dx=box.left+box.width/2-x,dy=box.top+box.height/2-y;
 const stroke=document.createElement('div');
 Object.assign(stroke.style,{position:'absolute',top:y+scrollY+'px',left:x+scrollX+'px',height:'2px',width:Math.hypot(dx,dy)+'px',background:palette.path,transformOrigin:'left center',pointerEvents:'none',zIndex:2});
 document.body.append(stroke);
 const rot='rotate('+Math.atan2(dy,dx)+'rad) ';
 stroke.animate([{transform:rot+'scaleX(0)'},{transform:rot+'scaleX(1)',offset:.5,opacity:.85},{transform:rot+'translateX(100%) scaleX(0)',opacity:0}],{duration:780,easing:'ease-in-out'}).onfinish=()=>stroke.remove();
}
