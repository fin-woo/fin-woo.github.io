// Keep the existing comparison page and the two alternate layout URLs working.
if (document.documentElement.dataset.layout === "folio") {
  document.querySelector("#papers li").append(document.querySelector(".experiment"));
}

// Use the same section links for the desktop sidebar and the narrow-screen bar.
(() => {
  const root = document.documentElement;
  if (root.hasAttribute('data-layout')) return;

  const header = document.querySelector('header');
  const profile = document.querySelector('.profile');
  const nav = profile.querySelector('.section-nav');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const narrow = matchMedia('(max-width: 780px)');
  let pinned = 0, current = -1, frame = 0;

  function update() {
    frame = 0;
    // Highlight the last section to enter the upper part of the reading area.
    const line = pinned + Math.min(160, (innerHeight - pinned) * 0.27);
    let index = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top > line) break;
      index = i;
    }
    if (scrollY > 0 && scrollY + innerHeight >= root.scrollHeight - 2) index = links.length - 1;

    header.classList.toggle('scrolled', scrollY > 1);
    if (index === current) return;
    if (current >= 0) links[current].removeAttribute('aria-current');
    links[index].setAttribute('aria-current', 'location');
    current = index;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function measure() {
    const bar = header.getBoundingClientRect().height;
    const bio = narrow.matches ? profile.getBoundingClientRect().height : 0;
    // On short phones let the photo scroll out, leaving the section links pinned.
    const slide = narrow.matches && bar + bio > innerHeight * 0.34
      ? bio - nav.getBoundingClientRect().height : 0;
    pinned = bar + bio - slide;
    root.style.setProperty('--bar-height', bar + 'px');
    root.style.setProperty('--profile-slide', slide + 'px');
    root.style.setProperty('--pinned', pinned + 'px');
    schedule();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    for (const el of [header, profile, nav, ...sections]) observer.observe(el);
  }
  measure();
})();

// Transaction network and calibration with simulated data.
(()=>{
function emitOp(type,hex,...args){
 const ink='#'+hex.substring(2)+hex.substring(0,2);
 if(type==='T'){
   let [x,y,align,fam,size,bold,str]=args;
   pen.font=(bold?'590 ':'400 ')+size+'px "'+fam+'",'+(fam==='DM Sans'?'Arial,sans-serif':'Georgia,serif');
   pen.fillStyle=ink;pen.textAlign=align;pen.textBaseline='middle';
   pen.fillText(str,x,y);
   return;
 }
 pen.beginPath();
 if(type==='C'||type==='F'){
   pen.arc(args[1],args[2],args[3],0,2*Math.PI);
 }else{
   const start=type==='P'?0:2;
   pen.moveTo(args[start],args[start+1]);
   for(let i=start+2;i<args.length;i+=2)pen.lineTo(args[i],args[i+1]);
 }
 if(type==='P'||type==='F'){pen.fillStyle=ink;pen.fill()}
 else{
   pen.lineJoin='round';pen.strokeStyle=ink;pen.lineWidth=args[0];
   pen.setLineDash(type==='L'&&args[1]?args[1].split(',').map(Number):[]);
   pen.stroke();
 }
}
const ctx={globalAlpha:1};
const layout={"points":[[153.68247,63.46],[198.60618000000002,53.82],[246.98556000000002,70.69],[122.58144,89.97],[170.96082,92.38],[208.97319,80.33],[219.3402,116.48],[274.63092,99.61],[164.04948000000002,123.71],[91.48041,68.28],[278.08659,126.12],[309.18762,97.2],[343.74432,126.12],[236.61855,142.99],[291.90927000000005,157.45],[333.37731,171.91],[257.35257,181.55],[212.42886,167.09],[305.73195,196.01],[354.11133,212.88000000000002],[84.56907,118.89],[122.58144,142.99],[177.87216,157.45],[136.40411999999998,176.73000000000002],[174.41648999999998,196.01],[74.20205999999999,164.68],[108.75876000000001,205.65],[29.27835,150.22],[53.46804,99.61],[25.82268,196.01],[153.68247,234.57],[195.15051000000003,222.51999999999998],[233.16288,208.06],[212.42886,256.26],[271.17525,236.98000000000002],[305.73195,251.44],[250.44123,277.95],[329.92164,224.93],[164.04948000000002,277.95],[281.54226,290],[43.101029999999994,227.34],[88.02474000000001,239.39000000000001],[126.03711000000001,265.9],[63.83505,270.72],[36.18969,73.1],[12,121.3],[63.83505,193.6],[132.94844999999998,215.29],[98.39175,287.59000000000003],[191.69484,135.76]],"edges":[[0,4],[0,3],[0,1],[0,5],[1,5],[1,2],[2,5],[2,7],[3,9],[3,4],[4,8],[4,5],[5,6],[6,13],[6,49],[7,10],[7,11],[8,49],[8,22],[9,28],[9,44],[10,14],[10,11],[10,13],[11,12],[12,15],[12,14],[13,17],[13,49],[14,16],[14,15],[15,18],[15,19],[16,32],[16,17],[17,22],[17,49],[18,37],[18,14],[19,37],[19,18],[20,28],[20,21],[20,3],[20,25],[21,23],[21,8],[22,49],[23,26],[23,24],[24,31],[24,22],[25,46],[25,27],[25,21],[26,47],[26,41],[27,45],[27,29],[28,44],[28,45],[29,46],[29,40],[30,47],[30,31],[30,42],[30,24],[31,32],[31,33],[32,34],[33,36],[33,38],[34,35],[34,36],[35,37],[35,39],[35,36],[36,39],[38,42],[38,30],[39,34],[40,46],[40,41],[40,43],[41,43],[42,48],[43,48],[44,45],[45,20],[47,23],[48,41]],"routes":[[44,8,6,10,12,15],[29,23,22,17,14,15],[48,41,47,24,16,18,19],[27,20,3,4,5,7,11]]};
const width=792,height=342,pad=28,head=65,totalHeight=474,totalWidth=888;

function color(s){
 let alpha=ctx.globalAlpha;
 let rgb=s;
 if(s.startsWith('rgba(')){
  const a=s.slice(5,-1).split(',').map(Number);
  rgb='#'+a.slice(0,3).map(x=>x.toString(16).padStart(2,'0')).join('');
  alpha*=a[3];
 }else if(s.length===4)rgb='#'+s.slice(1).replace(/./g,c=>c+c);
 if(!/^#[0-9a-f]{6}$/i.test(rgb))throw new Error('Color '+rgb);
 return Math.round(alpha*255).toString(16).padStart(2,'0')+rgb.slice(1);
}

function line(x,y,xx,yy,hex,thickness=1,stipple=[]){add('L',color(hex),thickness,stipple.join(','),x,y,xx,yy)}
function text(t,x,y,font,size,bold,hex,align='left'){add('T',color(hex),x,y,align,font,size,bold?1:0,t)}
function dot(x,y,r,hex){add('F',color(hex),0,x,y,r)}
const dark='#191b28',wine='#932e50',quiet='#5b5967';

const clip=v=>Math.min(1,Math.max(0,v));
const smooth=v=>{v=clip(v);return v*v*(3-2*v)};
const mix=(a,b,f)=>(1-f)*a+f*b;
const mod=(x,m)=>((x%m)+m)%m;
const mag=([x,y])=>Math.hypot(x,y);
const diff=([x,y],[u,v])=>[x-u,y-v];
const interp=([x,y],[u,v],a)=>[mix(x,u,a),mix(y,v,a)];
const turn=([x,y])=>[-y,x];
const shift=([x,y],[u,v],a)=>[x+a*u,y+a*v];
const unit=v=>v.map(c=>c/mag(v));
const white='#ffffff', rose='#ad5977', ruby='#872544', mist='#e8cbd5';
const danger='#eb2f14',darkRed='#bb250f',lightRed='#ffdcd6';
function shape(pts,ink,opacity){
 const saved=ctx.globalAlpha;
 ctx.globalAlpha*=clip(opacity);add('P',color(ink),...pts.flat());ctx.globalAlpha=saved;
}
function pathLine(pts,tint,width=1,alpha=1){
 if(pts.length<2||alpha<.001)return;
 let backup=ctx.globalAlpha;ctx.globalAlpha*=clip(alpha);
 add('L',color(tint),width,'',...pts.flat());ctx.globalAlpha=backup;
}
function circle(x,y,r,col,alpha=1,outline=0){
 if(r<=0||alpha<.001)return;
 let backup=ctx.globalAlpha;ctx.globalAlpha*=clip(alpha);
 add(outline?'C':'F',color(col),outline,x,y,r);ctx.globalAlpha=backup;
}
function bez(a,b,bend=0){
 const n=turn(unit(diff(b,a)));
 return t=>shift(interp(a,b,t),n,4*t*(1-t)*bend);
}
function arcPts(f,lo=0,hi=1,n=22){
 return Array.from({length:n+1},(_,i)=>f(mix(lo,hi,i/n)));
}
function arrow(f,u,size,col,alpha){
 const p=f(u),tangent=unit(diff(p,f(u-.01))),normal=turn(tangent),back=shift(p,tangent,-size);
 pathLine([shift(back,normal,-size*.52),p,shift(back,normal,size*.52)],col,1.28,alpha);
}
function coins(x,y,r){
 const s=r/10;
 const back=[x-3.4*s,y-2.6*s],face=[x+2.7*s,y+1.75*s];
 circle(...back,8.55*s,white);
 circle(...back,7.18*s,rose);
 circle(...back,5.05*s,white,1,1.06*s);
 circle(...face,9.42*s,white);
 circle(...face,8.03*s,ruby);
 circle(...face,5.76*s,white,1,.94*s);
 const ray=(a,b)=>[face[0]+a*s,face[1]+b*s];
 for(const w of [[0,3.7,3.3],[.43,2.6,2.5],[.9,1.76,1.6],[1.4,1.03,.93]]){
  for(const m of [-1,1]){
   pathLine([ray(m*w[0],-w[1]),ray(m*w[0],w[1])],white,.87*s);
   pathLine([ray(-w[2],m*w[0]),ray(w[2],m*w[0])],white,.87*s);
  }
 }
}
const slate='#53505f';
function statusMark(x,y,r,fraud){
 circle(x,y,r+1.45,white);
 if(fraud){
   circle(x,y,r,darkRed);
   pathLine([[x,y-.63*r],[x,y+.13*r]],white,.27*r);
   circle(x,y+.49*r,r*.145,white);
 }else{
   circle(x,y,r-.57,slate,1,1.16);
   pathLine([[x-r*.52,y],[x+r*.52,y]],slate,.245*r);
 }
}
function account(x,y,type,gain,fraud,quadrant,pending,verified=null){
 const major=type==='bank',size=major?12.65:11.85;
 const radius=size*(1+gain*.093),s=radius/11;
 const tint=fraud?white:slate;
 const p=(a,b)=>[x+a*s,y+b*s];
 const str=(pts,w=1.02)=>pathLine(pts.map(q=>p(...q)),tint,w*s);
 circle(x,y,radius+3.5,white);
 circle(x,y,radius+3.5,fraud?danger:slate,(fraud?.15:.072)+gain*.13);
 circle(x,y,radius+1.2,white);
 circle(x,y,radius,fraud?danger:white);
 if(!fraud)circle(x,y,radius,slate,1,1.22);
 if(major){
  str([[-6.2,-2.05],[0,-5.8],[6.2,-2.05],[-6.2,-2.05]],1.15);
  for(let u of [-4,0,4])str([[u,-.9],[u,3.5]],1.27);
  str([[-6.1,4.75],[6.1,4.75]],1.3);
 }else if(type==='user'){
  circle(x,y-2.8*s,2.65*s,tint,1,1.32*s);
  str([[-5.3,5.4],[-5.3,4.7],[-4.8,3.3],[-3.55,2.1],[-1.8,1.48],[1.8,1.48],[3.55,2.1],[4.8,3.3],[5.3,4.7],[5.3,5.4],[-5.3,5.4]],1.25);
 }else{
  str([[-5.8,-2.6],[-5.8,-3.85],[-5.2,-4.65],[2.7,-5.85],[2.7,-3.1]],1.2);
  str([[5.6,-.15],[5.6,-2.5],[5,-3.05],[-5.8,-3.05],[-5.8,4.5],[-5.2,5],[5.1,5],[5.6,4.4],[5.6,2.8]],1.2);
  str([[5.9,-.25],[1.85,-.25],[1,.6],[1,1.9],[1.85,2.7],[5.9,2.7],[5.9,-.25]],1.13);
 }
 const [ex,ey]=quadrant;
 if(verified!==null)resultMark(x+ex*radius*.96,y+ey*radius*.96,7.8,verified);
 else if(!pending)statusMark(x+ex*radius*.91,y+ey*radius*.91,7.05,fraud);
}
// Each journey has its own origin, timing, path and amounts.
const duration=12;
const journeys=[
 // From, to, arc bend, time, duration, KRW, label offset.
 [
  [44,8,-8,0,.92,320000,0,-20],
  [29,24,8,.10,.96,180000,0,-19],
  [8,14,-10,1.02,.89,320000,0,-19],
  [24,14,10,1.16,.87,180000,1,19],
  [14,34,-12,2.24,.64,500000,47,0],
  [34,41,-18,3.00,1.16,500000,0,-19]
 ],
 [
  [11,8,21,4.48,1.04,740000,0,-20],
  [8,29,12,5.64,1.01,740000,0,-19]
 ],
 [
  [41,24,14,6.96,.79,360000,0,20],
  [24,29,-8,7.92,1.12,120000,0,-19],
  [24,34,-9,7.96,.91,240000,0,-20]
 ],
 [
  [14,11,14,9.36,.64,89600,46,0],
  [11,44,26,10.12,1.56,89600,0,-18]
 ]
];
const windows=journeys.map(rows=>[rows[0][3],Math.max(...rows.map(row=>row[3]+row[4]))]);
const events=journeys.flatMap((rows,k)=>rows.map(row=>[...row,k]));
const received=i=>events[i][3]+events[i][4];
const sent=i=>events[i][3];
const logit=p=>Math.log(p/(1-p));
const sigmoid=z=>1/(1+Math.exp(-z));
// Illustration only. Sender count selects a fixed intercept. Labels are
// reserved for evaluating the result, never for selecting a correction.
const slope=u=>1-.5*u, offset=(u,senders)=>(senders>=2?1.6:-1.2)*u;
const scale=(p,u,senders)=>sigmoid(slope(u)*logit(p)+offset(u,senders));
function crossingAt(p,senders){
 const z=logit(p),dz=offset(1,senders)-.5*z;
 if(!dz)return -1;
 const k=(logit(threshold)-z)/dz;
 return k>0&&k<1?k:-1;
}
const pct=p=>Math.round(100*p)+'%';
const threshold=.65;
const scenarios=[
 {node:14,at:0,end:4.4,prior:.04,steps:[[received(0),.60,.14],[received(2),.32,.28],[sent(4),.66,.40]]},
 {node:8,at:4.4,end:6.86,prior:.18,steps:[[sent(6),.84,.48],[received(6),.54,.70]]},
 {node:24,at:6.86,end:9.27,prior:.16,steps:[[sent(8),.75,.45],[sent(10),.5,.99]]},
 {node:11,at:9.27,end:12,prior:.09,steps:[[sent(11),.61,.42],[sent(12),.60,.70]]}
];
const validation=[{p:.99,n:7,senders:1},{p:.40,n:8,senders:2},{p:.70,n:3,senders:1},{p:.10,n:1,senders:1},{p:.01,n:0,senders:1}];
const review=3.48,period=duration+4*review;
const reading=(s,time)=>{
 let z=logit(s.prior);
 for(const [start,span,target] of s.steps)z=mix(z,logit(target),smooth((time-start)/span));
 return sigmoid(z);
};
for(const [i,s] of scenarios.entries()){
 const [ts,span,raw]=s.steps.at(-1);
 s.raw=raw;s.done=ts+span;s.order=i;
 s.incoming=journeys[i].filter(([from,to,bend,start,dt])=>to===s.node&&start+dt<=s.done);
 s.senders=new Set(s.incoming.map(row=>row[0])).size;
 s.final=scale(raw,1,s.senders);
 s.cohort=validation.find(g=>g.p===s.raw&&g.senders===s.senders);
 s.crossing=crossingAt(raw,s.senders);
 s.start=s.at+i*review;s.stop=s.end+(i+1)*review;
 s.arrive=s.done+i*review;
 s.launch=s.arrive+.42;s.land=s.launch+1.23;
 s.reveal=s.land+.24;
 if(s.crossing>0){
   let lo=0,hi=1;
   for(let k=0;k<28;k++){
      const x=(hi+lo)/2;
      if(.33*x+.67*smooth(x)<s.crossing)lo=x;else hi=x;
   }
   s.crossTime=mix(s.launch,s.land,hi);
 }
 s.id='A'+String(s.node+1).padStart(2,'0');
 for(let now=s.at;now<s.end;now+=.002)if(reading(s,now)>=threshold){s.alertTime=now;break}
}
const icons=new Map([[44,'bank'],[29,'user'],[8,'user'],[24,'wallet'],[14,'bank'],[34,'wallet'],[41,'bank'],[11,'user']]);
// Place the status outside the bearing of each incoming/outgoing transfer.
const badgeAnchor={44:[-1,-1],29:[-1,-1],8:[1,1],24:[-.82,-1.15],14:[1.36,.35],34:[1,1],41:[-1,1],11:[1,-1]};
const subtleRoutes=[[45,20,3,4,5,7,11,12],[40,43,48,42,38,36,39,35],[19,18,15,12,11,2,1,0],[27,25,26,47,30,31,32,16]];

function network(t,points,edges,routes,truth,active,p,endAlpha,clock){

 const coords=points.map(([x,y])=>[x+pad,y+head]);
 // Leave a lane clear on each active edge for the moving coin.
 const shifts={3:[3,-9],9:[1,-6],6:[1,-5],13:[-2,8],16:[-5,-13],18:[9,2],
   26:[0,15],33:[-2,15],46:[-2,-8],47:[3,6],49:[-1,6],42:[0,5]};
 for(const [i,[dx,dy]] of Object.entries(shifts)){coords[i][0]+=dx;coords[i][1]+=dy}
 const time=t*duration;
 const trackOn=windows.map(([s,e])=>{
   const elapsed=mod(time-s+.13,duration);
   return smooth(elapsed/.20)*(1-smooth((elapsed-(e-s)-.18)/.22));
 });
 const tracks=events.map(([a,b,bow,start,len,amt,dx,dy,k])=>{
   const f=bez(coords[a],coords[b],bow),phase=(time-start)/len,progress=clip(phase)*.82+smooth(phase)*.18;
   const L=mag(diff(coords[a],coords[b]));
   const trim=(i)=>(icons.get(i)==='bank'?19:18)/L;
   const u=mix(trim(a),1-trim(b),progress);
   return {a,b,phase,u,f,L,amt,dx,dy,start,len,k,lit:trackOn[k]};
 });
 // Background is the original local graph and its four cross-community routes.
 const seen=new Set();
 function faintEdge(a,b,c,w,alpha){
   const k=[a,b].sort().join(' ');
   if(seen.has(k))return;
   seen.add(k);pathLine([coords[a],coords[b]],c,w,alpha);
 }
 for(const chain of routes)for(let j=1;j<chain.length;j++)
  faintEdge(chain[j-1],chain[j],'#bc889e',1.12,.63);
 for(const {a,b,f} of tracks){
   const pair=[a,b].sort().join(' ');
   if(seen.has(pair))continue;
   seen.add(pair);
   pathLine(arcPts(f),'#b9b3bf',.85,.66);
 }
 for(const [a,b] of edges)faintEdge(a,b,'#b9b3bf',.88,.56);
 for(const chain of subtleRoutes)for(let j=1;j<chain.length;j++)
   faintEdge(chain[j-1],chain[j],'#b9b3bf',.86,.77);
 for(const [i,route] of subtleRoutes.entries()){
   const cl=route.slice(1).map((j,k)=>mag(diff(coords[j],coords[route[k]])));
   const length=cl.reduce((a,b)=>a+b,0);
   const per=(clock/period*(i%2?3:2)+.27*i+.2)%1;
   let d=length*per;
   for(let j=0;j<cl.length;j++){
     if(d>cl[j]){d-=cl[j];continue}
     const f=v=>interp(coords[route[j]],coords[route[j+1]],v);
     const u=d/cl[j],opacity=.54*smooth(per*16)*smooth((1-per)*16);
     pathLine([f(clip(u-15/cl[j])),f(u)],rose,1.55,opacity);
     circle(...f(u),3,white,opacity);circle(...f(u),2.45,wine,opacity);
     break;
   }
 }
 const clearance=Array(coords.length).fill(1);
 for(const tr of tracks){
   const {f,L,phase,u,lit}=tr;
   if(lit<=.001)continue;
   const fire=smooth((phase+.05)/.19)*(1-.54*smooth((phase-.99)/.48))*lit;
   const pts=arcPts(f);
   // Fade an incidental background dot when a longer edge passes over it.
   for(let j=0;j<coords.length;j++){
      if(icons.has(j))continue;
      const d=Math.min(...pts.map(p=>mag(diff(p,coords[j]))));
      clearance[j]=Math.min(clearance[j],1-.94*lit*(1-smooth((d-4)/9)));
   }
   pathLine(pts,white,4.5,.96*lit);
   pathLine(pts,rose,1.66,.84*lit);
   if(fire>0){
      const track=arcPts(f,0,phase>=1?1:u);
      pathLine(track,wine,6.3,.10*fire);
      pathLine(track,wine,2.37,.98*fire);
      for(let i=1;i<=6;i++){
        const tail=Math.max(0,u-i*4/L);
        pathLine(arcPts(f,tail,u,5),ruby,2.65,.19*fire*(1-smooth((phase-.92)/.12)));
      }
   }
   arrow(f,1-19/L,5.5,fire>.32?wine:rose,.96*lit);
   if(active.senders>=2&&tr.b===active.node&&tr.phase>=1&&tr.start>=active.at){
     const light=smooth((clock-active.arrive+.82)/.55)*(1-smooth((clock-active.reveal+.10)/.48));
     if(light>0){
       const v=clip(.15+.61*clip((clock-active.launch+.22)/1.16));
       const [px,py]=coords[tr.a];
       circle(px,py,17.5,wine,light*.58,1.3);
       pathLine(arcPts(f,.14,1-22/L,24),wine,3.1,light*.52);
       circle(...f(v),4.7,white,light);
       circle(...f(v),3.2,wine,light);
     }
   }
 }
 for(let i=0;i<coords.length;i++){
   const [x,y]=coords[i];
   if(icons.has(i))continue;
   ctx.globalAlpha=clearance[i];
   const focus=i>=10&&i<20,r=3.15+(i*13%6)*.18;
   circle(x,y,r+.8,white);
   if(truth[i])circle(x,y,r,'#e48884',.71);
   else circle(x,y,r-.55,'#aca5b2',.88,1.05);
   ctx.globalAlpha=1;
 }
 for(const [i,type] of icons){
   const [x,y]=coords[i];
   const s=scenarios.find(v=>v.node===i);
   const watching=i===active.node;
   const reviewed=s&&(clock>=s.land||(watching&&clock>=s.arrive));
   const flagged=Boolean(s&&(watching?p>=threshold:reviewed&&scale(s.raw,manualStrength??1,s.senders)>=threshold));
   const pending=!flagged&&!reviewed;
   const elapsed=s?(watching&&manualStrength!==null?1:clock-s.reveal):-1;
   const verified=elapsed>=0?result(truth[i],flagged):null;
   const signal=verified?verified.mark:flagged?danger:reviewed?slate:wine;
   if(watching){
     circle(x,y,23,signal,.082*endAlpha);
     circle(x,y,20.8,white,.91*endAlpha,4.1);
     circle(x,y,20.8,'#dbd4dc',endAlpha,1.4);
     const arc=arcPts(u=>[x+20.8*Math.sin(2*Math.PI*u),y-20.8*Math.cos(2*Math.PI*u)],0,p,55);
     pathLine(arc,signal,2.45,endAlpha);
     circle(...arc.at(-1),2.1,signal,endAlpha);
     const dt=verified?elapsed:manualStrength!==null?2:(s.crossing>0&&clock>=s.crossTime)?clock-s.crossTime:time-(s.alertTime??Infinity);
     if(dt>=0&&dt<1){
        circle(x,y,21+14*smooth(dt),signal,.62*(1-dt),1.55);
     }
   }
   let gain=0;
   for(const {a,b,start,len} of tracks){
    if(i!==a&&i!==b)continue;
    const dt=mod(time-start-(b===i?len:0),duration);
    if(dt>.54)continue;
    const amount=b===i?1:.30;
    const h=dt/.54;gain=Math.max(gain,amount*Math.sin(Math.PI*Math.min(1,h*1.8)));
    if(!watching)circle(x,y,14+14*(1-(1-h)**2),flagged?danger:slate,amount*.72*(1-h)**1.6,1.35);
   }
   if(verified&&clock>period-.25){
     account(x,y,type,gain,false,badgeAnchor[i],true);
     ctx.globalAlpha=1-smooth((clock-period+.25)/.25);
   }
   if(verified&&watching){
     const f=clip(elapsed/.90);
     circle(x,y,22+9*smooth(f),signal,.115*(1-f));
     circle(x,y,20.9,signal,.91,1.9);
     if(!verified.ok)for(let k=0;k<4;k++){
       const r=24+4*(1-f),cx=x+r*(k%2?1:-1),cy=y+r*(k>1?1:-1);
       pathLine([[mix(cx,x,.26),cy],[cx,cy],[cx,mix(cy,y,.26)]],signal,1.65,.96*endAlpha);
     }
   }
   account(x,y,type,gain,verified?truth[i]:flagged,badgeAnchor[i],pending,verified);
   ctx.globalAlpha=1;
   if(watching){
     const [dx,dy]=({14:[39,-14],8:[1,30],24:[39,-25],11:[24,-23]})[i];
     ctx.globalAlpha=endAlpha;
     line(x+dx-15,y+dy,x+dx+15,y+dy,white,15);
     text('A'+String(i+1).padStart(2,'0'),x+dx,y+dy,'DM Sans',13.1,true,verified?signal:flagged?darkRed:wine,'center');
     ctx.globalAlpha=1;
   }
 }
 for(const {phase,f,u} of tracks){
  if(phase<=0||phase>=1)continue;
  const [x,y]=f(u),s=smooth(phase/.145)*smooth((1-phase)/.145);
  const r=10.25*s;
  if(s>.045)coins(x,y,r);
 }
 return coords.map(([x,y])=>[x-pad,y-head]);
}

function label(value,x,y,size=14,bold=false,tint=dark,align='center',alpha=1){
 const backup=ctx.globalAlpha;ctx.globalAlpha*=clip(alpha);
 if(ctx.globalAlpha>.01)text(value,x,y,'Segoe UI',size,bold,tint,align);
 ctx.globalAlpha=backup;
}
function drawArrow(x1,x2,y,col,alpha=1){
 pathLine([[x1,y],[x2,y]],col,1.4,alpha);
 pathLine([[x2-5,y-4],[x2,y],[x2-5,y+4]],col,1.4,alpha);
}

const percent1=p=>(100*p).toFixed(1)+'%';
// A fixed simulated population. Each account stays in the same score
// group and keeps its own binary label throughout the calibration.
const population=Array.from({length:50},(_,i)=>{
 const j=({8:28,28:8,11:21,21:11,24:9,9:24})[i]??i;
 const group=validation[Math.floor(j/10)];
 return {raw:group.p,senders:group.senders,fraud:j%10<group.n};
});
const groundTruth=population.map(d=>d.fraud);

const teal='#137573', successText='#08782e', successMark='#16a34a', successBg='#e6f9e9';
function result(fraud,alarm){
 const ok=fraud===alarm;
 return {ok,ink:ok?successText:darkRed,mark:ok?successMark:darkRed,
   name:fraud?(alarm?'Fraud detected':'Fraud missed'):(alarm?'False alarm':'Correctly cleared')};
}
function resultMark(x,y,r,res){
 circle(x,y,r+1.6,white);circle(x,y,r,res.mark);
 if(res.ok)pathLine([[x-r*.56,y-.04*r],[x-r*.16,y+.38*r],[x+r*.55,y-.40*r]],white,r*.23);
 else for(const m of [-1,1])pathLine([[x-r*.42,y-m*r*.42],[x+r*.42,y+m*r*.42]],white,r*.23);
}

let manualStrength=null,current;
function study(t,points,edges,routes){
 const clock=t*period;
 const s=scenarios.find(q=>clock<q.stop)||scenarios.at(-1);
 // The original route clock runs at its previous speed up to the scored event.
 // The final leg then leaves time for the calibration result to be seen.
 const delta=clock-s.arrive;
 const time=delta<=0?clock-s.order*review:mix(s.done,s.end,clip(delta/(s.stop-s.arrive)));
 const a=smooth((clock-s.start)/.18)*smooth((s.stop-clock)/.22);
 const raw=reading(s,time);
 const senders=new Set(s.incoming.filter(row=>row[3]+row[4]<=time).map(row=>row[0])).size;
 const multi=senders>=2;
 const u=clip((clock-s.launch)/(s.land-s.launch));
 const motion=manualStrength===null?u*.33+smooth(u)*.67:manualStrength,strength=motion;
 const p=scale(raw,strength,senders);
 const flagged=p>=threshold, settled=manualStrength===null?clock>=s.land:true;
 const cleared=s.raw>=threshold&&clock>=s.launch&&!flagged;
 const raised=s.raw<threshold&&clock>=s.launch&&flagged;
 const highlight=flagged?danger:clock>=s.arrive?slate:wine;
 const curveColor=flagged?danger:wine;
 const onset=smooth((clock-s.arrive+.13)/.26);
 const positions=network(time/duration,points,edges,routes,groundTruth,s,p,a,clock);
 const reveal=manualStrength===null?smooth((clock-s.reveal)/.21):1;
 const verdict=result(groundTruth[s.node],flagged);
 current={s,positions,p,strength,flagged,clock,reveal,verdict,assigned:clock>=s.arrive,alpha:a};
 current.raw=raw;current.senders=senders;
}
// Shared drawing code for the two compact research layouts.
let px=0,py=0,k=1, zoom=1, origin=0, chartStart=0,chartEnd=0,chartTop=0,chartBottom=0;
function add(kind,ink,...v) {
  if(kind==='L'||kind==='P'){
    const skip=kind==='P'?0:2;
    if(skip)v[0]=Math.max(.7,v[0]*k*zoom);
    for(let i=skip;i<v.length;i+=2){v[i]=px+k*v[i];v[i+1]=py+k*v[i+1]}
  } else if(kind==='T'){
    v[0]=px+k*v[0];v[1]=py+k*v[1];v[4]=Math.max(11,v[4]*k);
  } else {
    v[1]=px+k*v[1];v[2]=py+k*v[2];v[3]*=k;
    if(v[0])v[0]=Math.max(.77,v[0]*k*zoom);
  }
  emitOp(kind,ink,...v);
}

function splitPanel(w){
 const stacked=w<455;
 const space=stacked?0:Math.min(40,Math.round(w*.055));
 const span=w-space;
 const left=stacked?w:span*.60;
 const right=stacked?w:span*.40;
 // Use the 660:192 reference ratio while leaving room for labels at narrower widths.
 const graphH=stacked ? Math.min(192,Math.round(w*.52))
                      : Math.max(179,Math.min(192,Math.round(w*192/660)));
 const height=stacked?graphH+190:graphH;
 return {stacked,space,left,right,graphH,height};
}
function chartView(clock,ww,hh){
 const {stacked,space,left,right,graphH}=splitPanel(ww);
 // Refit the node coordinates to the available space before deriving the
 // transfer curves. The two axes move independently. The glyphs stay round.
 const nodeSize= Math.max(.75,Math.min(1.04,left/355,graphH/189));
 const dx=(left-28)/342.2,dy=(graphH-26)/236.18;
 k=nodeSize;px=0;py=0;zoom=1;
 const points=layout.points.map(([x,y])=>[(14+(x-12)*dx)/k-pad,(13+(y-53.82)*dy)/k-head]);
 study(clock/period,points,layout.edges,layout.routes);
 px=0;py=0;k=zoom=1;
 const {s,p,strength,assigned,flagged,reveal,verdict,raw,senders}=current;
 const L=stacked?0:left+space, W=right, tiny=W<200;
 const top=stacked?graphH+29:8, X=L+(tiny?34:39), R=ww-10;
 const T=top+34,base=hh-(stacked?26:32);
 chartStart=X;chartEnd=R;chartTop=T;chartBottom=base;
 const x=q=>mix(X,R,q),y=q=>mix(base,T,q);
 const label=(v,u,z,size=12.5,c='#656b78',align='left',bold=false)=>text(v,u,z,'DM Sans',size,bold,c,align);
 const proj=(value,parameter)=>[x(parameter),y(scale(value,parameter,senders))];
 const a0=slope(strength).toFixed(2),b0=offset(strength,senders);
 const formula='pᵢ = σ('+a0+'zᵢ '+(b0<-.005?'−':'+')+' '+Math.abs(b0).toFixed(2)+')';
 const numeric='λ = '+strength.toFixed(2);
 text(formula,L+2,top+10,'Cambria Math',tiny?14:15.4,false,'#3d4251');
 if(!tiny)label(numeric,ww-2,top+10,12.7,wine,'right',true);
 else label(numeric,L+W/2,base+19,12.3,wine,'center',true);
 for(const q of [0,1]){
   line(X,y(q),R,y(q),'#dcdee3',.9);
   label(pct(q),X-8,y(q),12,quiet,'right');
 }
 const notice=y(threshold);
 line(X,notice,R,notice,'#c46f68',1.05,[3,4]);
 label('65%',X-8,notice,12,darkRed,'right',true);
 for(const q of [.2,.47,.72,.9]){
   if(Math.abs(q-raw)<.11)continue;
   pathLine(arcPts(t=>proj(q,t),0,1,24),'#c0bac5',.84,.57);
 }
 const curve=t=>proj(raw,t);
 if(assigned){
   const rate=s.cohort.n/10,Y=y(rate);
   shape([...arcPts(curve,0,1,42),[R,Y],[X,Y]],wine,.052);
   line(X,Y,R,Y,teal,1.48);
   const cap=(tiny?'Obs. ':'Observed ')+pct(rate),cy=Y+(rate>.5?-9.7:10);
   const cx=X+2;
   line(cx-1,cy,cx+(tiny?56:88),cy,white,14.1);
   label(cap,cx,cy,12,teal,'left',true);
 }
 pathLine(arcPts(curve,0,1,48),wine,1.5,.52);
 if(strength>0)pathLine(arcPts(curve,0,strength,50),wine,2.15);
 const cross=crossingAt(raw,senders);
 if(cross>0&&strength>cross&&p>threshold)pathLine(arcPts(curve,cross,strength,24),'#e5321e',2.25);
 for(const j of [0,1]){
   const [cx,cy]=curve(j);
   circle(cx,cy,3.5,white);circle(cx,cy,3.6,wine,1,1.3);
 }
 const ink=flagged?'#e5321e':wine;
 circle(x(strength),y(p),8,ink,.12);
 circle(x(strength),y(p),5.6,white);
 circle(x(strength),y(p),4.1,ink);
 label('Raw',tiny?L:X,base+19,12.5,quiet,tiny?'left':'center');
 label(tiny?'After':'Calibrated',ww-1,base+19,12.5,quiet,'right');
 return {name:s.id,rawText:assigned?pct(raw):'—',endText:assigned?percent1(p):'—',flagged,
         correct:reveal>.5?verdict.ok:null,stage:assigned?(reveal>.5?verdict.name:flagged?'Alert':'No alert'):'Scoring',assigned,senders};
}

const canvas=document.querySelector('#scene'), pen=canvas.getContext('2d',{alpha:false});
const figure=canvas.closest('figure'),motionButton=document.querySelector('#motion');

const status=document.querySelector('.decision');
const statusLabel=status.querySelector('.verdict');
const pair=document.querySelector('.case');
const code=document.querySelector('[data-code]'),rawValue=document.querySelector('[data-before]'),newValue=document.querySelector('[data-after]');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const preview = window.self !== window.top && new URLSearchParams(location.search).has('preview');
let ww=0,hh,dpr,raf=0,last=0,drag=null,until=0,inView=true,pause=preview||reduced.matches;
let timer=scenarios[0].reveal+.42;
function resize(){
  let width=canvas.getBoundingClientRect().width;
  if(!width)return;
  ww=width;hh=splitPanel(ww).height;
  dpr=Math.min(3,Math.max(2,window.devicePixelRatio||1));
  canvas.style.height=hh+'px';canvas.width=Math.round(ww*dpr);canvas.height=Math.round(hh*dpr);
  pen.setTransform(canvas.width/ww,0,0,canvas.height/hh,0,0);
  paint();
}
function paint(){
  if(!ww)return;
  pen.fillStyle='white';pen.fillRect(0,0,ww,hh);
  const d=chartView(timer,ww,hh);
  const put=(el,value)=>{if(el.textContent!==value)el.textContent=value};
  put(code,d.name);put(rawValue,d.rawText);put(newValue,d.endText);
  const swapped=statusLabel.textContent!==d.stage;
  put(statusLabel,d.stage);
  const pending=String(!d.assigned);
  if(pair.dataset.pending!==pending)pair.dataset.pending=pending;
  if(swapped && !pause && drag===null && !reduced.matches && statusLabel.animate){
    statusLabel.animate([{opacity:.5},{opacity:1}],{duration:145,easing:'ease-out'});
  }
  status.dataset.quality=d.correct===null?'pending':(d.correct?'good':'bad');
  newValue.classList.toggle('alert',d.flagged&&d.assigned);
  const {s,strength,p,reveal,verdict}=current;
  canvas.setAttribute('aria-valuenow',strength.toFixed(2));
  canvas.setAttribute('aria-valuetext',s.id+', calibration strength '+strength.toFixed(2)+', fraud risk '+percent1(p)+(p>=threshold?', at or above alert threshold':', below alert threshold')+(reveal>.5?', '+result(groundTruth[s.node],s.raw>=threshold).name+' before, '+verdict.name+' after':''));
}
function locate(e){
 const r=canvas.getBoundingClientRect();
 const x=(e.clientX-r.left)*ww/r.width, y=(e.clientY-r.top)*hh/r.height;
 return {over:x>=chartStart-18&&x<=chartEnd+18&&y>=chartTop-15&&y<=chartBottom+18,t:clip((x-chartStart)/(chartEnd-chartStart))};
}

function loop(now){
 raf=0;
 if(!inView||document.hidden||pause||drag!==null)return;
 const advance=last?Math.min(60,Math.max(0,now-last)):0;
 last=now;
 if(now>=until){
   if(manualStrength!==null)releaseManual();
   timer=mod(timer+advance/800,period);
   paint();
 }
 raf=requestAnimationFrame(loop);
}
function play(){
 if(raf)cancelAnimationFrame(raf);
 last=0;raf=0;
 motionButton.textContent=pause?'Play':'Pause';
 motionButton.dataset.running=String(!pause);
 if(inView&&!pause&&!document.hidden&&drag===null)raf=requestAnimationFrame(loop);
}
function releaseManual(){
 if(manualStrength===null)return;
 const {s}=current;
 let lo=0,hi=1;
 for(let k=0;k<24;k++){
   const z=(lo+hi)/2;
   if(z*.33+smooth(z)*.67<manualStrength)lo=z;else hi=z;
 }
 timer=manualStrength===1?s.reveal+.42:mix(s.launch,s.land,hi);manualStrength=null;
}
function adjust(value,s=current.s){
 timer=s.launch+.6;manualStrength=clip(value);
 until=performance.now()+3200;paint();
}
canvas.addEventListener('pointerdown',e=>{
 const {over,t}=locate(e);
 if(!over||e.button!==0||drag!==null)return;
 canvas.focus({preventScroll:true});
 drag=e.pointerId;canvas.setPointerCapture(drag);canvas.style.cursor='ew-resize';
 adjust(t);play();
});
canvas.addEventListener('pointermove',e=>{
 const {over,t}=locate(e);
 if(e.pointerId===drag)adjust(t);
 else canvas.style.cursor=over?'ew-resize':'default';
});
function endDrag(e){
 if(drag!==e.pointerId)return;
 drag=null;until=performance.now()+3200;play();
}
['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,endDrag));
function toggle(){
 pause=!pause;
 if(!pause)until=0;
 play();
}
canvas.addEventListener('keydown',e=>{
 const {s,strength}=current;
 switch(e.key){
 case 'ArrowLeft':adjust(strength-.02);break;
 case 'ArrowRight':adjust(strength+.02);break;
 case 'ArrowDown':case 'ArrowUp':adjust(strength,scenarios[mod(s.order+(e.key==='ArrowDown'?1:-1),scenarios.length)]);break;
 case 'Home':adjust(0);break;
 case 'End':adjust(1);break;
 case ' ':toggle();break;
 default:return;
 }
 e.preventDefault();
});
motionButton.addEventListener('click',toggle);
window.addEventListener('resize',resize);
if('ResizeObserver' in window)new ResizeObserver(resize).observe(figure);
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    play();
  }).observe(canvas);
}
document.addEventListener('visibilitychange',play);
reduced.addEventListener('change',()=>{pause=preview||reduced.matches;play()});
resize();play();
if(document.fonts)document.fonts.ready.then(paint);
})();
