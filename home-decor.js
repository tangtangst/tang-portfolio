// Small, self-contained SVG layers. Composite them inside the existing canvas
// so the rainbow, the claw and the rotating toys keep their original stacking.
function makeHomeDecor(ctx,skins) {
  function svg(w,h,body) {
    const image=new Image();
    const markup=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup);
    return image;
  }
  const checks=svg(320,1680,`
    <defs>
      <pattern id="checks" patternUnits="userSpaceOnUse" width="56" height="56">
        <path d="M0 0h28v28H0zM28 28h28v28H28z" fill="#d6f3ff" fill-opacity=".10"/>
        <path d="M28 0h28v28H28zM0 28h28v28H0z" fill="#48acff" fill-opacity=".045"/>
      </pattern>
      <linearGradient id="fade">
        <stop stop-color="white"/>
        <stop offset=".44" stop-color="white" stop-opacity=".82"/>
        <stop offset="1" stop-color="white" stop-opacity="0"/>
      </linearGradient>
      <mask id="edge"><rect width="320" height="1680" fill="url(#fade)"/></mask>
    </defs>
    <rect width="320" height="1680" fill="url(#checks)" mask="url(#edge)"/>`);
  const glint=svg(32,32,'<path fill="#fffef7" d="M16 0C20 12 20 12 32 16C20 20 20 20 16 32C12 20 12 20 0 16C12 12 12 12 16 0"/>');
  const star=svg(64,69,`
    <path d="M32 0L40 24L64 32L40 40L32 64L24 40L0 32L24 24Z" fill="#8e6ba6" opacity=".35" transform="translate(0 4)"/>
    <path d="M32 0L40 24L64 32L40 40L32 64L24 40L0 32L24 24Z" fill="#fffcf5"/>`);
  const arc=svg(96,27,'<path d="M2 23Q48 -10 94 21" stroke="white" stroke-width="3.6" stroke-dasharray="11 6" fill="none"/>');
  // Outline lettering keeps the same weight and spacing without a font download.
  const badge=svg(250,45,`
    <rect y="6" width="250" height="39" rx="19.5" fill="#e4558d"/>
    <rect width="250" height="38.5" rx="19.25" fill="#fffaf1"/>
    <g transform="translate(32 8)" fill="#f05289" fill-rule="evenodd">
      <path d="M0 0H10C23 0 23 16 10 16H6V23H0ZM6 5V11H9.5C14 11 14 5 9.5 5Z"/>
      <path id="o" transform="translate(20)" d="M12 -.4A12 11.9 0 1 1 12 23.4A12 11.9 0 1 1 12 -.4ZM12 5.3A5.8 6.2 0 1 0 12 17.7A5.8 6.2 0 1 0 12 5.3Z"/>
      <path transform="translate(46)" d="M0 0H11C22 0 24 11 16 15L21 23H13.6L9.4 16H6.3V23H0ZM6.3 5V11H10C14.5 11 14.5 5 10 5Z"/>
      <path transform="translate(67)" d="M0 0H20V5.5H13.2V23H6.8V5.5H0Z"/>
      <path transform="translate(89)" d="M0 0H17V5.4H6.4V9.2H16V14.6H6.4V23H0Z"/>
      <use href="#o" x="88"/>
      <path transform="translate(134)" d="M0 0H6.4V17.5H17V23H0Z"/>
      <path d="M153 0H159.5V23H153Z"/>
      <use href="#o" x="142"/>
    </g>`);

  function stamp(img,x,y,width,angle=0) {
    if(!img.naturalWidth)return;
    const height=width*img.naturalHeight/img.naturalWidth;
    ctx.save();
    ctx.translate(x,y);
    if(angle)ctx.rotate(angle);
    ctx.drawImage(img,-width/2,-height/2,width,height);
    ctx.restore();
  }
  function edges(w,h,alpha) {
    if(!alpha||!checks.naturalWidth)return;
    const width=Math.max(.2*w,.15*h);
    ctx.save();
    ctx.globalAlpha*=alpha;
    ctx.drawImage(checks,0,0,width,width*5.25);
    ctx.translate(w,0);
    ctx.scale(-1,1);
    ctx.drawImage(checks,0,0,width,width*5.25);
    ctx.restore();
  }
  function sky(w,h,s,alpha) {
    if(!alpha)return;
    const u=s*.54;
    ctx.save();
    ctx.globalAlpha*=alpha;
    skins.current.event?.draw(ctx,w,h,s);
    if(skins.current.sky)skins.current.sky(ctx,w,h,s);
    else {
      stamp(glint,Math.max(.05*w,w/2-255*s),.168*h,30*u);
      stamp(glint,Math.min(.95*w,w/2+267*s),.23*h,30*u);
      stamp(glint,.076*w,.509*h,29*u);
      stamp(glint,.673*w,.592*h,29*u);
      stamp(arc,.196*w,.414*h,95*u);
      stamp(arc,.781*w,.402*h,91*u,-.27);
      stamp(arc,.8*w,.625*h,93*u,-.14);
    }
    ctx.restore();
  }
  function heading(w,h,s,alpha) {
    if(!alpha)return;
    const x=w/2,y=h*.158;
    ctx.save();
    ctx.globalAlpha*=alpha;
    if(!skins.current.sky){
      stamp(star,x-96*s,y-47*s,34*s);
      stamp(star,x-80*s,y-28*s,20*s);
      stamp(star,x+203*s,y-34*s,28*s);
    }
    stamp(badge,x,y+76*s,135*s);
    skins.current.badge?.(ctx,x,y+76*s,s);
    ctx.restore();
  }
  return {edges,sky,heading};
}
