// Each strand represents 100,000 won. Four routes carry ten strands in total.
(() => {
  const svg = document.getElementById('flow');
  const amounts = [...document.querySelectorAll('.amounts span')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const routes = [4, 3, 2, 1];
  const height = 140;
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
      const group = element(layer, 'g', {class:'transfer'});
      groups.push(group);
      const y = (i + .5) * height / routes.length;
      const span = cx - gap;
      function route(offset) {
        const reach = span * (.5 + offset * .012);
        const row = y + offset;
        return 'M 0 70 C '+reach+' 70 '+(span - reach)+' '+row+' '+span+' '+row+
          ' H '+(width-span)+' C '+(width-span+reach)+' '+row+' '+(width-reach)+' 70 '+width+' 70';
      }
      for (let j=0;j<count;j++) {
        element(group,'path',{d:route((j - (count-1)*.5)*3.35),class:'strand'});
      }
      const path = route(0);
      if (!reduced.matches) {
        const traveler = element(group,'circle',{r:2.8,class:'traveler',opacity:0});
        const start = (i * .16 + .15)+'s';
        const when = {begin:start,dur:'3.5s',fill:'freeze'};
        element(traveler,'animateMotion',{...when,path});
        element(traveler,'animate',{...when,attributeName:'opacity',values:'0;1;1;0',keyTimes:'0;.06;.94;1'});
      }
      for(const x of [span,width-span]) {
        element(group,'circle',{cx:x,cy:y,r:3.85,class:'junction'});
      }
      const hit = element(group,'path',{d:path,fill:'none',stroke:'transparent','stroke-width':26,'pointer-events':'stroke'});
      hit.addEventListener('pointerenter', () => emphasize(i));
      hit.addEventListener('pointerleave', () => emphasize(null));
      hit.addEventListener('pointercancel', () => emphasize(null));
    });
    for(const x of [0,width]) {
      element(layer,'circle',{cx:x,cy:mid,r:10,class:'halo'});
      element(layer,'circle',{cx:x,cy:mid,r:6,class:'junction'});
    }
    emphasize(null);
  }
  new ResizeObserver(draw).observe(svg);
  reduced.addEventListener('change',()=>{lastWidth=0;draw()});
  draw();
})();
