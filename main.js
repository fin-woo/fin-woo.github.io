// Each bundle of three strands represents 100,000 won.
(() => {
  const view = document.documentElement.dataset.layout;
  if (view === 'folio') {
    document.querySelector('#papers li').append(document.querySelector('figure'));
  } else if (view === 'night') {
    const heading = document.createElement('h2');
    heading.textContent = 'Research';
    document.querySelector('.bio').prepend(heading);
  }
  const svg = document.getElementById('flow');
  const amounts = [...document.querySelectorAll('.amounts span')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const routes = [4, 3, 2, 1];
  const height = 128;
  const mid = height / 2;
  let lastWidth = 0;
  function element(parent, type, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', type);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    parent.appendChild(node);
    return node;
  }
  function draw() {
    const width = Math.round(svg.getBoundingClientRect().width);
    if (!width || width === lastWidth) return;
    lastWidth = width;
    const cx = width / 2;
    const gap = Math.max(40, Math.ceil(amounts[0].getBoundingClientRect().width / 2) + 5);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    svg.querySelector('g')?.remove();
    const layer = element(svg, 'g', {});
    const groups = [];
    function emphasize(chosen) {
      groups.forEach((group, i) => {
        const fade = chosen !== null && chosen !== i;
        group.classList.toggle('faded', fade);
        amounts[i].classList.toggle('faded', fade);
      });
    }
    routes.forEach((count, i) => {
      const group = element(layer, 'g', {class:'transfer',style:'--route:var(--r'+(i+1)+')'});
      groups.push(group);
      const y = (i + .5) * height / routes.length;
      const span = cx - gap;
      // Bend the strands into two shallow fans, closing at each account.
      function route(offset) {
        const x1 = span * .31, x2 = span * .56, flare = offset * 2.15;
        return 'M0 '+mid+' C'+x1+' '+(mid+flare)+' '+x2+' '+(y+flare)+' '+span+' '+y+
          ' H'+(width-span)+' C'+(width-x2)+' '+(y+flare)+' '+(width-x1)+' '+(mid+flare)+' '+width+' '+mid;
      }
      const strands = 3 * count;
      for (let j=0;j<strands;j++) {
        element(group,'path',{d:route((j - (strands-1)*.5)*1.06),class:'strand'});
      }
      const path = route(0);
      if (!reduced.matches) {
        const traveler = element(group,'circle',{r:3.5,class:'traveler',opacity:0});
        const start = (i * .16 + .15)+'s';
        const when = {begin:start,dur:'3.5s',fill:'freeze'};
        element(traveler,'animateMotion',{...when,path});
        element(traveler,'animate',{...when,attributeName:'opacity',values:'0;1;1;0',keyTimes:'0;.06;.94;1'});
      }
      for(const x of [span,width-span]) {
        element(group,'circle',{cx:x,cy:y,r:4.25,class:'junction'});
      }
      const hit = element(group,'path',{d:path,fill:'none',stroke:'transparent','stroke-width':26,'pointer-events':'stroke'});
      hit.addEventListener('pointerenter', () => emphasize(i));
      hit.addEventListener('pointerleave', () => emphasize(null));
      hit.addEventListener('pointercancel', () => emphasize(null));
    });
    for(const x of [0,width]) {
      element(layer,'circle',{cx:x,cy:mid,r:9,class:'halo'});
      element(layer,'circle',{cx:x,cy:mid,r:5.4,class:'junction'});
    }
    emphasize(null);
  }
  new ResizeObserver(draw).observe(svg);
  reduced.addEventListener('change',()=>{lastWidth=0;draw()});
  draw();
})();
