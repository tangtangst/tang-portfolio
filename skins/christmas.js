homeSkins.register('christmas','圣诞',function christmas(redraw) {
  // Vector artwork is cached once. Each stamp inherits its host's transform.
  function sprite(w,h,body) {
    const image=new Image();
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w*3}" height="${h*3}" viewBox="0 0 ${w} ${h}">
      <defs>
        <linearGradient id="red" x2=".85" y2="1">
          <stop stop-color="#fd4561"/><stop offset="1" stop-color="#e73153"/>
        </linearGradient>
        <linearGradient id="cream" x2=".35" y2="1">
          <stop stop-color="#fffcf3"/><stop offset="1" stop-color="#faf2e6"/>
        </linearGradient>
      </defs>${body}</svg>`;
    image.onload=redraw;
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    return (ctx,x,y,width,alpha=1,rotation=0)=>{
      if(!image.naturalWidth||!alpha)return;
      ctx.save();
      ctx.globalAlpha*=alpha;
      if(rotation)ctx.rotate(rotation);
      ctx.drawImage(image,x,y,width,width*h/w);
      ctx.restore();
    };
  }
  function icing(d) {
    return `<path d="${d}" transform="translate(1 4)" fill="#dd3975" opacity=".32"/>
      <path d="${d}" fill="url(#cream)" stroke="#fffdf6" stroke-width="1.2"/>`;
  }
  const cap=sprite(122,90,`
    <path d="M12 40 Q44 -34 103 27 L48 70 Q40 56 34 39 L21 41Z" fill="url(#red)"/>
    <circle cx="13" cy="42" r="11.6" fill="url(#cream)" stroke="#fffdf6"/>
    ${icing('M56 51 Q66 34 84 33 C96 17 121 22 118 39 Q117 51 96 55 Q90 63 71 71 C55 94 33 82 37 66 Q39 56 56 51Z')}`);
  const snowA=sprite(94,48,icing('M2 30 C1 12 6 6 24 5 C65 2 84 -4 90 19 C95 33 84 35 77 30 Q66 21 58 33 Q50 46 39 38 Q31 31 25 39 C17 48 3 44 2 30Z'));
  const snowG=sprite(120,65,icing('M3 22 C6 -5 72 -6 111 36 C128 55 106 66 94 53 C88 47 88 40 75 45 Q62 50 53 36 Q44 26 32 33 C19 41 1 36 3 22Z'));
  const holly=sprite(82,65,`
    <g fill="#65bf9d" stroke="#fffaf1" stroke-width="1.9" stroke-linejoin="round">
      <path d="M25 39 Q26 30 14 26 Q22 21 18 11 Q26 12 30 2 Q32 11 40 14 Q35 20 38 26 Q31 28 25 39Z"/>
      <path d="M32 43 Q42 35 45 24 Q56 27 62 18 Q68 27 80 28 Q69 35 72 46 Q61 42 54 53 Q47 44 32 43Z"/>
      <circle fill="url(#red)" cx="21" cy="35" r="9.5"/>
      <circle fill="url(#red)" cx="33" cy="49" r="10"/>
      <circle fill="url(#red)" cx="13" cy="52" r="10"/>
    </g>
    <path d="M18 31l-1 1M10 48l-1 1M30 45l-1 1" stroke="#ffb2be" stroke-width="3" stroke-linecap="round"/>`);
  const hat=sprite(108,70,`
    <path d="M13 26 C32 -8 66 -6 93 24 L88 30 L76 29 L72 50Z" fill="url(#red)"/>
    <circle cx="94" cy="30" r="10.5" fill="url(#cream)" stroke="#fffdf6"/>
    ${icing('M5 27 Q12 13 32 27 Q46 27 58 38 Q83 41 78 56 Q74 69 50 58 Q36 55 24 48 Q-3 41 5 27Z')}`);
  const scarf=sprite(206,101,`
    <defs>
      <path id="tail" d="M133 39 L180 27 L202 74 Q206 85 193 89 L171 96 Q155 100 151 89Z"/>
      <path id="wrap" d="M10 1 H194 Q206 21 201 39 C195 56 36 69 6 45 Q-2 37 10 1Z"/>
      <clipPath id="end"><use href="#tail"/></clipPath>
      <clipPath id="neck"><use href="#wrap"/></clipPath>
    </defs>
    <use href="#tail" transform="translate(-3 4)" fill="#df3c75" opacity=".25"/>
    <use href="#tail" fill="url(#red)"/>
    <g clip-path="url(#end)">
      <path d="M136 65 Q167 64 198 46 L204 62 Q176 79 140 82Z" fill="url(#cream)"/>
      <path d="M135 62 Q174 56 201 43 L186 21 H134Z" fill="#b01648" opacity=".35"/>
    </g>
    <path d="M12 40 Q81 61 140 45 L145 62 Q73 82 17 60Z" fill="#d93272" opacity=".24"/>
    <use href="#wrap" fill="url(#red)"/>
    <g clip-path="url(#neck)" fill="url(#cream)">
      <path d="M27 9 Q18 39 20 55 L40 58 Q39 38 47 12Z M69 12 Q63 40 64 62 H88 L90 14Z M112 16 L115 60 L138 57 L134 14Z M156 10 L163 55 L184 49 L177 8Z"/>
    </g>`);

  // Keep the snow independent of the 3D scene's idle redraw loop.
  const layer=document.createElement('div');
  layer.className='christmas-sky';
  layer.setAttribute('aria-hidden','true');
  const arm='M20 2V20 M15 5L20 9L25 5';
  const crystal='<svg viewBox="0 0 40 40" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+
    Array.from({length:6},(_,i)=>`<path transform="rotate(${60*i} 20 20)" d="${arm}"/>`).join('')+'</svg>';
  // position in the sky, diameter in design pixels, seconds per drift
  const particles=[
    ['flake',17.2,18.1,38,11],['flake',78.3,29,38,16],
    ['flake',64.6,44,34,8],['flake',23.8,60,38,13],
    ['dot',8.4,40.4,12,6.8],['dot',22.7,31,10,12.5],['dot',34.3,39,10,8.4],
    ['dot',62,65,10,9],['dot',78.3,52,10,6],['dot',91.9,20.3,12,14.8],
    ['ring',11.2,26.5,18,0],['ring',91.1,32.7,18,0],['ring',30.6,59.7,18,0]
  ];
  for(const [kind,x,y,size,period] of particles) {
    const node=document.createElement('span');
    node.className=kind;
    if(kind==='flake')node.innerHTML=crystal;
    node.style.cssText=`--x:${x}%;top:${y}%;--size:${size};animation-duration:${period}s;animation-delay:${-period/2}s`;
    layer.append(node);
  }
  const gift=new Image();
  gift.src='skins/gift.svg';
  return {
    event:makeHolidaySky('christmas'),
    layer,
    gift,
    music:'skins/christmas.mp3?v=25',
    restartMusic:true,
    // Counter the resting angle only. The animated lift and tilt pass through.
    letter(ctx,i) {
      if(i===0)cap(ctx,-81.5,-62,65.5,1,.1185);
      if(i===1)snowA(ctx,-25,-48,50.5,1,.0395);
      if(i===3)snowG(ctx,-18.7,-50,64.5,1,-.1185);
    },
    badge(ctx,x,y,s) { holly(ctx,x+58*s,y-16.5*s,44*s); },
    head(ctx,alpha) { hat(ctx,15,-81,68,alpha); },
    body(ctx,alpha) { scarf(ctx,-66,47,132,alpha); }
  };
});
