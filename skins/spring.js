homeSkins.register('spring','春节',function spring(redraw) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const start=performance.now();
  const seconds=()=>reduced.matches?0:(performance.now()-start)/1000;
  let pending=0;
  function load(name) {
    const image=new Image();
    image.onload=()=>{
      if(!pending)pending=requestAnimationFrame(()=>{pending=0;redraw()});
    };
    image.src='skins/spring/'+name+'.svg';
    return image;
  }
  const lantern=load('lantern'),packet=load('packet');
  const breeze=load('breeze'),wisp=load('wisp');
  const mist=load('mist'),ivory=load('ivory'),waves=load('waves');
  const left=load('gilt-left'),right=load('gilt-right');
  const lion=load('lion'),scarf=load('scarf');
  function stamp(ctx,img,x,y,width,alpha=1) {
    if(!img.naturalWidth||!alpha)return;
    ctx.save();
    ctx.globalAlpha*=alpha;
    ctx.drawImage(img,x,y,width,width*img.naturalHeight/img.naturalWidth);
    ctx.restore();
  }
  function sky(ctx,w,h,s) {
    const t=seconds();
    const u=s*.54, portrait=w/h<1.12;
    const cx=Math.min(.188*w,w/2-s*244);
    const k=Math.min(u,cx/66);
    const pivot=Math.max(.08*h,Math.min(.158*h-78*k,.15*h),h<=520?42:60);
    const swing=.038*Math.sin(1.35*t);
    const drift=4*u*Math.sin(t*.89);
    const lineY=pivot+(portrait?264:222)*k;
    stamp(ctx,breeze,Math.max(5,cx-128*k),lineY+drift,138*k);
    stamp(ctx,wisp,Math.min(w-97*k,w-cx+38*k),lineY-drift,92*k);
    ctx.save();
    ctx.translate(portrait ? .98*w : w*.753,h*.559+drift);
    ctx.scale(-1,1);
    stamp(ctx,breeze,0,0,Math.min(w*.16,106*u));
    ctx.restore();
    for(const x of [cx,w-cx]) {
      ctx.save();
      ctx.translate(x,pivot);
      ctx.rotate(swing);
      stamp(ctx,lantern,-55*k,-4*k,110*k);
      ctx.restore();
    }
  }

  // The three painted banks share a 1600 x 460 viewBox. Keep the curled
  // edges rounded on tall phones by stretching only the middle of the banks.
  function clouds(ctx,w,h,{y,size}) {
    const t=seconds(),sx=w/1600;
    const sy=Math.min(h/980,sx*1.28);
    const top=y+119*size-158*sy;
    const bottom=h-420*sy;
    function bank(img,shift) {
      if(!img.naturalWidth)return;
      const span=bottom-top;
      if(span<12*sy) {
        ctx.drawImage(img,0,bottom+shift,w,460*sy);
        return;
      }
      const at=top+210*sy+shift;
      const end=bottom+212*sy+shift;
      ctx.drawImage(img,0,0,3200,420,0,top+shift,w,210*sy+.7);
      ctx.drawImage(img,0,420,3200,4,0,at,w,end-at+.7);
      ctx.drawImage(img,0,424,3200,496,0,end,w,248*sy);
    }
    bank(mist,5*sy*Math.sin(t*.72));
    bank(ivory,3*sy*Math.sin(t*.83));
    if(waves.naturalWidth)ctx.drawImage(waves,0,bottom+sy*4*Math.sin(-t*.66),w,460*sy);
    const u=Math.min(sx*1.22,h/980);
    stamp(ctx,left,-5*u,h-(125+6*Math.sin(t*.91))*u,224*u);
    stamp(ctx,right,w-154*u,h-(171-6*Math.sin(t*.81))*u,150*u);
    const packetX=w/h<1.5 ? .813 : .835;
    stamp(ctx,packet,packetX*w-35*u,.709*h-38*u,70*u);
  }
  return {
    event:makeHolidaySky('spring'),
    animated:true,sky,clouds,gift:packet,music:'skins/spring.mp3',
    head(ctx,alpha){ stamp(ctx,lion,6,-100,89,alpha); },
    body(ctx,alpha){ stamp(ctx,scarf,-66,46,132,alpha); }
  };
});
