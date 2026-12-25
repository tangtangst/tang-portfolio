// One transparent layer under the claw, independent of the active scene.
function makePointerTrail(canvas) {
  const ctx=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const stars=[];
  const glint=new Path2D('M0 -1 C.09 -.23 .17 -.1 .8 0 C.17 .1 .09 .23 0 1 C-.09 .23 -.17 .1 -.8 0 C-.17 -.1 -.09 -.23 0 -1Z');
  let frame=0, last=null, spacing=0, unit=1, accent=false;

  function clear() {
    cancelAnimationFrame(frame);
    frame=spacing=stars.length=0;
    last=null;
    canvas.hidden=true;
  }
  function begin() {
    accent=false;
    const w=innerWidth,h=innerHeight;
    const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(4800000/(w*h)));
    unit=Math.max(.8,Math.min(1.25,w/1500));
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;
      canvas.height=height;
    }
    ctx.setTransform(width/w,0,0,height/h,0,0);
    ctx.clearRect(0,0,w,h);
    canvas.hidden=false;
  }
  function move(x,y) {
    if(reduced.matches||document.hidden)return;
    const t=performance.now();
    const prev=last;
    last={x,y,t};
    if(!prev)return;
    const dx=x-prev.x,dy=y-prev.y,d=Math.hypot(dx,dy);
    if(!d)return;
    if(!frame)begin();
    // Space the sparkles along the path, including between fast mouse events.
    const dt=Math.min(45,t-prev.t);
    while(spacing<d){
      const k=spacing/d;
      // Short-lived, offset stars fill in the gaps just behind the claw.
      const jitter=(Math.random()-.5)*(accent?23:13)*unit;
      stars.push({
        x:prev.x+dx*k-dy/d*jitter, y:prev.y+dy*k+dx/d*jitter,
        born:t-dt*(1-k), life:accent?205+Math.random()*85:480+Math.random()*290,
        radius:unit*(accent?3.6+Math.random()*2.6:4.9+Math.random()*4.8),
        drift:(Math.random()-.5)*26*unit, fall:(7+Math.random()*17)*unit,
        angle:(Math.random()-.5)*.48
      });
      accent=!accent;
      spacing+=(12+Math.random()*10)*unit;
    }
    spacing-=d;
    if(stars.length>56)stars.splice(0,stars.length-56);
    if(!frame)frame=requestAnimationFrame(draw);
  }

  function draw(now) {
    frame=0;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    ctx.fillStyle='#fff';
    ctx.shadowColor='rgba(131,171,232,.32)';
    ctx.shadowBlur=3*unit;
    for(let i=stars.length-1;i>=0;i--){
      const p=stars[i],age=Math.max(0,(now-p.born)/p.life);
      if(age>=1){stars.splice(i,1);continue}
      // A quick soft bloom, then a longer drift and fade.
      const rise=Math.min(1,age/.08);
      const fade=Math.max(0,(age-.16)/.84);
      const light=rise*(2-rise)*(1-fade*fade);
      const r=p.radius*light*(1-.52*fade);
      ctx.save();
      ctx.globalAlpha=light;
      ctx.translate(p.x+p.drift*age,p.y+p.fall*age*age);
      ctx.rotate(p.angle*(.5+age));
      const head=Math.max(0,1-age/.43);
      ctx.scale(r*(1+.23*head),r*(1+.1*head));
      ctx.fill(glint);
      ctx.restore();
    }
    if(stars.length)frame=requestAnimationFrame(draw);
    else{
      spacing=0;
      canvas.hidden=true;
    }
  }
  window.addEventListener('resize',clear);
  document.addEventListener('visibilitychange',clear);
  reduced.addEventListener('change',clear);
  return {move,clear};
}
