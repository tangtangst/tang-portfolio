function makeAbout(orbit,onClose){
  const root=document.querySelector('.about'),scene=root.querySelector('canvas');
  const nav=root.querySelector('.about-nav'),back=nav.querySelector('button');
  const c=scene.getContext('2d'),art=makeArtwork(c);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pic=new Image();
  pic.src='about.png';
  let H=540,toys,raf=0,prev=0,t=0,awake=0,remainder=0,running=false;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function ease(t,a,b){let p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
  let seed=1823;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function buffer(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
  const sprites=new Map();
  function sprite(name,view=0){
    const k=name+'_'+view;if(sprites.has(k))return sprites.get(k);
    const tile=buffer(320,320),tc=tile.getContext('2d');
    tc.translate(160,160);tc.scale(320/152,320/152);
    toys.render([{i:0,item:{model:name},yaw:view*.32,pitch:.15}],34,1,false);
    toys.draw(tc,0);sprites.set(k,tile);return tile;
  }
  const shapes=['star','marshmallow','robot','triangle','donut','lilac','peach','pearl','blue','heart','lemon','pinkstar'];
  const cast=[];
  const hz=120;
  function pieces(){
    // A quick left-to-right cascade, a second scattered pour, then the rabbit.
    const order=[4,11,2,7,0,11,1,6,5,0,4,3,2,11,6,7,0,10,8,4,5,2,9,0,11,1,3,7,4,5,0];
    const cols=[.68,.25,.9,.04,.5,.32,.86,.64,.15,.41,.93,.56,.23,.75,.04,.35,.95];
    for(let i=0;i<=order.length;i++){
      const bunny=i===order.length,name=bunny?'rabbit':shapes[order[i]];
      const u=i<14?(i+.42)/14:cols[i-14];
      const r=(bunny?38:28+random()*9)*Math.min(1,H/540);
      const start=bunny?3.08:i<14?1.68+i*.044:2.15+(i-14)*.049;
      const spin=(random()-.5)*3.7;
      const x=bunny?389:u*960;
      const vx=bunny?0:(random()-.5)*100;
      const angle=bunny?0:(random()-.5)*1.15-.38*spin;
      const size=r/(name.includes('star')||name==='pearl'?32:name==='triangle'||name==='peach'?34:40);
      cast.push({start,name,r,x,y:-r-26,vx,vy:0,angle,spin:bunny?0:spin,size,bunny,
        tile:bunny?null:sprite(name,i%3-1),level:0,mass:r*r});
    }
  }
  let clock=0,hold=null,particles=[],lastPoint=null;
  const bound=(n,min,max)=>Math.min(max,Math.max(min,n));
  function resetPile(){
    seed=1823;cast.length=0;pieces();clock=0;particles=[];hold=null;lastPoint=null;
  }
  // Each toy gets one landing, whether it meets the floor or the existing pile.
  function land(b){
    if(b.landed||reduced.matches)return;
    b.landed=true;
    if(b.bunny)tangAudio.fx('bunnyLand');
    else tangAudio.fx('impact',1.16-b.size*.24+(b.start%0.23));
  }
  function step(){
      const dt=1/hz;
      const live=cast.filter(b=>b.start<=clock/hz);
      clock++;
      const pinned=hold?.body;
      function pin(){
        if(!pinned)return;
        pinned.x=bound(hold.x,pinned.r,960-pinned.r);
        pinned.y=bound(hold.y,pinned.r,H-pinned.r*.34);
        pinned.vx=pinned.vy=pinned.spin=0;
      }
      pin();
      for(const b of live){
        b.vy+=dt*4010*Math.min(2.6,H/540);b.y+=b.vy*dt;b.x+=b.vx*dt;
        b.angle+=b.spin*dt;
        if(b.bunny){
          b.spin+=dt*(-90*b.angle-10*b.spin);
          if(clock<4.6*hz&&!b.moved)b.vx+=dt*(389-b.x)*70
        }
        if(b.moved&&b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)*.42}
      }
      for(let it=0;it<6;it++){
        pin();
        for(let i=0;i<live.length;i++){
          const b=live[i];
          const edge=Math.min(14,b.r*.4),floor=H+Math.min(23,b.r*.72);
          if(b.x<b.r-edge){b.x=b.r-edge;b.vx=Math.abs(b.vx)*.38}
          if(b.x>960+edge-b.r){b.x=960+edge-b.r;b.vx=-Math.abs(b.vx)*.38}
          if(b.y>floor-b.r){
            if(it===0&&b.vy>700)land(b);
            b.y=floor-b.r;
            b.vy=b.vy>110?-b.vy*.265:Math.min(b.vy,0);
            b.spin=.82*b.spin+.07*b.vx/b.r;b.vx*=.84;
          }
          for(let j=0;j<i;j++){
            const a=live[j],dx=b.x-a.x,dy=b.y-a.y;
            const rr=b.r+a.r,ds=dx*dx+dy*dy;
            if(ds>=rr*rr||ds<.001)continue;
            const d=Math.sqrt(ds),nx=dx/d,ny=dy/d,ma=a===pinned?0:b===pinned?1:b.mass/(b.mass+a.mass),mb=1-ma;
            const sep=rr-d;
            a.x-=nx*sep*ma;a.y-=ny*sep*ma;b.x+=nx*sep*mb;b.y+=ny*sep*mb;
            const dvx=b.vx-a.vx,dvy=b.vy-a.vy,normal=dvx*nx+dvy*ny;
            if(normal>=0)continue;
            if(it===0&&normal < -500&&Math.abs(ny)>.4){
              const upper=ny>0?a:b;
              if(upper.vy>500)land(upper);
            }
            const impulse=-normal*(normal < -140?1.2:1);
            const slip=-dvx*ny+dvy*nx-b.spin*b.r-a.spin*a.r;
            const friction=Math.max(-.31*impulse,Math.min(.31*impulse,-slip*.29));
            const fx=nx*impulse-ny*friction,fy=ny*impulse+nx*friction;
            a.vx-=fx*ma;a.vy-=fy*ma;b.vx+=fx*mb;b.vy+=fy*mb;
            a.spin-=friction*ma/a.r;b.spin-=friction*mb/b.r;
            if(it===0){
              for(const obj of [a,b]){obj.spin*=.86;obj.vx*=.93}
            }
          }
        }
      }
      for(const b of live){
        b.spin=Math.max(-4,Math.min(4,b.spin));
        if(b.y>H-150){b.vx*=.972;b.spin*=.96}
      }
      pin();
  }
  function seek(t){
    if(clock>Math.round(t*hz)+1)resetPile();
    while(clock<=Math.round(t*hz))step();
  }
  function drawPile(t){
    const now=performance.now();
    for(const b of cast){
      if(b.start>clock/hz)continue;
      const pressed=b===hold?.body&&!hold.drag;
      const amount=pressed?clamp((now-hold.began)/800):0;
      c.save();c.translate(b.x,b.y);
      if(pressed){
        c.beginPath();c.arc(0,0,b.r*1.24,-Math.PI/2,2*Math.PI*amount-Math.PI/2);
        c.lineWidth=6;c.strokeStyle='#17265755';c.stroke();c.lineWidth=3.6;c.strokeStyle='#ffdc4b';c.stroke();
        c.scale(1+.09*amount,1-.13*amount);
      }
      c.rotate(b.angle+.05*amount*Math.sin(now*.04));
      if(b.bunny){
        c.scale(.375*b.r/38,.375*b.r/38);art.rabbit(0,0,Math.sin(Math.max(0,t-3.5)*20)*(1-ease(t,3.5,4.1))*.67);
      }else{
        const r=76*b.size;
        c.drawImage(b.tile,-r,-r,2*r,2*r);
      }
      c.restore();
    }
    particles=particles.filter(q=>now-q.start<420);
    for(const q of particles){
      const v=clamp((now-q.start)/420);
      c.save();c.translate(q.x+q.vx*v,q.y+q.vy*v+60*v*v);c.rotate(q.rot+v*2);
      c.scale(1-v,1-v);c.fillStyle=q.fill;c.fill(new Path2D('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10'));c.restore();
    }
  }
  function label(txt,x,y,size,fill,align='center',weight=700){
    c.font=weight+' '+size+'px Arial,"Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=fill;c.fillText(txt,x,y)
  }

  const still=buffer(1,1);
  function backdrop(){
    const ctx=still.getContext('2d');
    ctx.setTransform(still.width/960,0,0,still.height/H,0,0);
    ctx.imageSmoothingQuality='high';
    ctx.fillStyle='#288bf1';ctx.fillRect(0,0,960,H);
    ctx.save();ctx.translate(480,-H*.033);ctx.scale(1.25,H*.88/540);
    ctx.fillStyle='#ffffff21';ctx.fill(orbit.bunnyBackdrop);ctx.restore();
    if(!pic.naturalWidth)return;
    const header=Math.max(40,44*960/scene.clientWidth);
    const room=H-header-Math.min(112,H*.206);
    const stacked=H>=1080;
    const w=stacked?Math.min(904,room*.79):Math.min(H>640?916:862,room*862/389);
    const pad=w*36/862;
    const textW=w-2*pad,textH=textW*1290/1940;
    const portraitH=Math.min(room-textH-3*pad,Math.max(300,H*.4));
    const h=stacked?portraitH+textH+3*pad:w*1411/3840+pad*2;
    const x=(960-w)*.5,y=header+Math.max(0,(room-h)*.45);
    ctx.beginPath();ctx.roundRect(x,y,w,h,18);
    ctx.fillStyle='white';ctx.shadowColor='#075bbf75';
    ctx.shadowOffsetY=still.width/192;ctx.shadowBlur=still.width/68;ctx.fill();
    ctx.shadowColor='transparent';
    ctx.save();ctx.clip();
    if(stacked){
      // Recompose the two regions from the original PNG for a narrow viewport.
      const portraitW=portraitH*1100/1440;
      ctx.drawImage(pic,230,190,1100,1440,480-portraitW/2,y+pad,portraitW,portraitH);
      ctx.drawImage(pic,1690,270,1940,1290,x+pad,y+2*pad+portraitH,textW,textH);
    }else{
      ctx.drawImage(pic,x,y+pad-210*w/3840,w,w*1888/3840);
    }
    ctx.restore();
  }
  function wave(t){
    c.save();c.scale(1,H/540);
    for(const [start,exit,color] of [[.12,1.06,'#ff924e'],[.218,.97,'#fd79ad'],[.316,.88,'#ffcd38']]){
      if(t<start||t>exit+.36)continue;
      const enter=ease(t,start,start+.44),out=ease(t,exit,exit+.36);
      const y=780*(1-enter)-60-820*out;
      const curve=220*Math.sin(Math.PI*enter);
      const depth=290*Math.sin(Math.PI*out);
      c.fillStyle=color;c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(480,y-curve*2,960,y);c.lineTo(960,y+665);c.quadraticCurveTo(480,y+665+depth*2,0,y+665);c.closePath();c.fill();
    }
    c.restore();
    if(t<1.08){
      c.save();c.globalAlpha=ease(t,.52,.695)*(1-ease(t,.91,1.06));
      label("HI, I'M TANG SI TONG",480,H/2+(1-ease(t,.5,.68))*31,Math.min(65,47*Math.max(1,H/940)),'#152253','center',900);c.restore();
    }
  }
  function paint(){
    c.setTransform(scene.width/960,0,0,scene.height/H,0,0);
    c.lineCap=c.lineJoin='round';
    c.clearRect(0,0,960,H);
    if(t>=.8){
      c.drawImage(still,0,0,960,H);
      if(pic.complete&&!pic.naturalWidth)label('介绍图片加载失败，请返回首页重试',480,H/2,20,'white');
    }
    if(t<1.48)wave(t);
    if(t>1.67)drawPile(t);
    nav.hidden=t<1.38;
  }
  function resize(){
    if(root.hidden)return;
    const w=scene.clientWidth,h=scene.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio||1,Math.sqrt(9000000/(w*h)));
    const previousH=H;
    H=960*h/w;
    scene.width=still.width=Math.round(w*ratio);
    scene.height=still.height=Math.round(h*ratio);
    for(const b of cast){
      b.y=b.y>previousH-185?Math.max(b.r,b.y+H-previousH):b.y*H/previousH;
    }
    hold=lastPoint=null;
    backdrop();paint();
    if(!running&&t>=4.6&&previousH!==H)wake();
  }
  function animate(){
    if(!raf){prev=performance.now();raf=requestAnimationFrame(tick)}
  }
  function wake(){
    awake=performance.now()+1950;
    animate();
  }
  // Time these to the wipe and the two waves of toys, even if the picture loads slowly.
  const introSounds=[[.32,'rainbow'],[1.81,'fall',1.06],[2.33,'fall',.9]];
  function tick(now){
    raf=0;
    if(root.hidden)return;
    const delta=bound(now-prev,0,55)*.001;prev=now;
    if(hold&&!hold.drag&&now-hold.began>=800)split();
    if(running){
      const before=t;
      t=Math.min(pic.complete?4.6:.87,t+delta);
      if(!reduced.matches){
        for(const [at,cue,pitch] of introSounds)if(before<at&&t>=at)tangAudio.fx(cue,pitch);
      }
      seek(t);
      if(t>=4.6)running=false;
    }else if(now<awake||hold){
      remainder+=delta*hz;
      while(remainder>=1){step();remainder--}
    }
    paint();
    if(running||hold||now<awake)raf=requestAnimationFrame(tick);
  }
  function enter(){
    tangAudio.fx('heart');
    root.hidden=false;root.focus({preventScroll:true});
    t=awake=remainder=0;running=true;
    cast.length=0;resize();
    if(!pic.naturalWidth&&pic.complete)pic.src='about.png';
    toys??=makeToyModels(true);
    resetPile();
    if(reduced.matches){
      t=4.6;seek(t);running=false;paint();
    }else animate();
  }
  function close(){
    if(root.hidden)return;
    root.hidden=true;nav.hidden=true;
    cancelAnimationFrame(raf);raf=0;hold=lastPoint=null;running=false;
    still.width=scene.width=1;
    onClose();
  }
  back.addEventListener('click',close);
  window.addEventListener('keydown',e=>{
    if(!root.hidden&&e.key==='Escape'){e.preventDefault();close()}
  });
  window.addEventListener('resize',resize);
  window.addEventListener('pageshow',resize);
  scene.addEventListener('contextrestored',resize);
  pic.onload=()=>{if(!root.hidden){backdrop();paint()}};
  scene.addEventListener('contextmenu',e=>e.preventDefault());
  function point(e){
    const r=scene.getBoundingClientRect();
    return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*H/r.height,time:e.timeStamp};
  }
  function picked(p){
    for(let i=cast.length-1;i>=0;i--){
      const b=cast[i];
      if(b.start>clock/hz)continue;
      const dx=p.x-b.x,dy=p.y-b.y;
      if(Math.abs(dx)>b.r*1.7||Math.abs(dy)>b.r*1.7)continue;
      const cos=Math.cos(b.angle),sin=Math.sin(b.angle);
      const x=dx*cos+dy*sin,y=dy*cos-dx*sin;
      if(b.bunny){
        if((x/b.r)**2+(y/(1.21*b.r))**2<=1||Math.hypot(Math.abs(x)-b.r*.52,y+b.r*.91)<b.r*.39)return b;
      }else{
        const u=Math.floor((x/b.size+76)*320/152),v=Math.floor((y/b.size+76)*320/152);
        if(!b.mask)b.mask=b.tile.getContext('2d').getImageData(0,0,320,320).data;
        if(u>=0&&u<320&&v>=0&&v<320&&b.mask[4*(v*320+u)+3]>48)return b;
      }
    }
  }
  function split(){
    const b=hold.body,i=cast.indexOf(b);hold=null;lastPoint=null;
    if(i<0)return;
    if(cast.length>=100){b.vy=-850;wake();return}
    const k=Math.max(.69,Math.min(1,14/b.r));
    const children=[-1,1].map(sign=>({...b,
      r:b.r*k,size:b.size*k,mass:b.mass*k*k,level:b.level+1,
      x:b.x+sign*b.r*.72,y:Math.max(b.r,b.y-b.r*.33),
      angle:b.angle+sign*.18,spin:sign*3.4,vx:sign*315,
      vy:-850+sign*65,moved:true,start:0
    }));
    cast.splice(i,1);cast.push(...children);
    tangAudio.fx('split');
    for(let j=0;j<10;j++){
      const a=j*Math.PI*.2;
      particles.push({start:performance.now(),x:b.x,y:b.y,vx:Math.cos(a)*100,vy:Math.sin(a)*95-52,rot:a,fill:['#ffbc31','#ff80b9','#9d6df2'][j%3]});
    }
    scene.style.cursor='default';wake();
  }
  function swipe(from,p){
    const dx=p.x-from.x,dy=p.y-from.y,length=Math.hypot(dx,dy);
    if(length<.4||p.time-from.time>115)return;
    const speed=length/Math.max(6,p.time-from.time);
    if(speed<.17)return;
    for(const b of cast){
      if(b.start>clock/hz)continue;
      const u=clamp(((b.x-from.x)*dx+(b.y-from.y)*dy)/(length*length));
      const dist=Math.hypot(from.x+u*dx-b.x,from.y+u*dy-b.y);
      const f=1-dist/(b.r*1.1+5);
      if(f<=0)continue;
      const gain=Math.min(1,speed*.82)*Math.sqrt(f)*Math.min(1,length/14);
      if(gain>.16)tangAudio.fx('toss',.87+gain*.38);
      b.vx=bound(b.vx+dx/length*gain*600,-900,900);
      b.vy=bound(b.vy+gain*(Math.min(0,dy/length)*405-485),-1090,1800);
      b.spin+=gain*dx/length*4;b.moved=true;wake();
    }
  }
  scene.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||hold)return;
    const p=point(e);
    if(t<1.68||(!running&&t<4.6))return;
    scene.setPointerCapture(e.pointerId);lastPoint=p;
    const b=picked(p);if(!b)return;
    tangAudio.fx('grab');
    b.moved=true;
    hold={body:b,id:e.pointerId,origin:p,x:b.x,y:b.y,dx:b.x-p.x,dy:b.y-p.y,
      began:performance.now(),vx:0,vy:0,drag:false};
    scene.style.cursor='grabbing';wake();
  });
  scene.addEventListener('pointermove',e=>{
    if(!e.isPrimary||t<1.68||(!running&&t<4.6))return;
    const p=point(e);
    if(hold){
      if(hold.id!==e.pointerId)return;
      if(Math.hypot(p.x-hold.origin.x,p.y-hold.origin.y)>Math.max(8,8*960/scene.clientWidth))hold.drag=true;
      if(hold.drag){
        const dt=Math.max(8,p.time-lastPoint.time);
        hold.vx=bound((p.x-lastPoint.x)*1000/dt,-1100,1100);
        hold.vy=bound((p.y-lastPoint.y)*1000/dt,-1300,900);
        hold.x=p.x+hold.dx;hold.y=p.y+hold.dy;
      }
    }else{
      if(lastPoint&&(e.pointerType==='mouse'||e.buttons))swipe(lastPoint,p);
      scene.style.cursor=picked(p)?'grab':'default';
    }
    lastPoint=p;
  });
  function release(e){
    if(hold&&(!e.pointerId||hold.id===e.pointerId)){
      const b=hold.body;
      if(hold.drag&&e.type==='pointerup')tangAudio.fx('drop');
      if(hold.drag&&e.type==='pointerup'&&lastPoint&&e.timeStamp-lastPoint.time<85){
        b.vx=hold.vx;b.vy=hold.vy;b.spin=hold.vx*.004;
      }
      hold=null;wake();
    }
    lastPoint=null;scene.style.cursor='default';
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(name,release);
  scene.addEventListener('pointerleave',()=>{if(!hold)lastPoint=null});
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release({})});
  return {enter};
}
