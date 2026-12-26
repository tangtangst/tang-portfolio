// The toy, the cloud landing and the orbit all use the canvas's CSS pixel space.
function makeOrbit(ctx,art,skins) {
  const {shape,oval,box,navy}=art;
  const decor=makeHomeDecor(ctx,skins);
  const lift=makeRabbitLift(ctx,skins);
  let models;
  function prepareModels(){ return models??=makeToyModels(); }
  if(window.requestIdleCallback) requestIdleCallback(prepareModels,{timeout:1800});
  else setTimeout(prepareModels,100);
  const tau=2*Math.PI;
  const clamp=t=>Math.min(1,Math.max(0,t));
  const mix=(a,b,f)=>a+(b-a)*f;
  function ease(t,a,b) {
    const p=clamp((t-a)/(b-a));
    return p*p*(3-2*p);
  }
  const toys=[
    {model:'coin',tilt:-.07,size:.91},
    {model:'ticket',name:'项目介绍',tilt:-.17,size:1.03},
    {model:'scissors',tilt:.32,size:.95},
    {model:'heart',name:'自我介绍',tilt:-.09,size:1},
    {model:'triangle',tilt:.12,size:1,pop:3},
    {model:'donut',tilt:.17,size:.96,pop:2},
    {model:'robot',tilt:-.16,size:1.02,pop:0},
    {model:'star',tilt:.05,size:1.15,pop:1},
    {model:'camera',name:'设计之外',tilt:.095,size:1.14}
  ];

  // A rounded, block-cut TANG with the same pink side walls as the opening.
  const glyphs=[
    'M-46 -43H46V-17H16V43H-16V-17H-46Z',
    'M-49 43L-17 -43H17L49 43H17L13 30H-15L-19 43ZM-10 9H9L0 -21Z',
    'M-43 43V-43H-13L14 -1V-43H43V43H15L-14 0V43Z',
    'M43 -25L16 -18C7 -32 -18 -26 -18 0Q-18 28 15 22V14H-1V-4H44V32Q28 46 0 46C-61 46 -61 -46 0 -46Q31 -46 43 -25Z'
  ].map(d=>new Path2D(d));
  const letters=glyphs.map(()=>({height:0,speed:0,inverse:null}));
  function titleScale(w,h) {
    return Math.min(w/(862-312*clamp(1.42-w/h)),h/520);
  }
  function badgeBottom(w,h) {
    return .158*h+88.15*titleScale(w,h);
  }
  function title(w,h,t,s) {
    const positions=[-155,-52,52,157];
    const base=ctx.getTransform().a;
    const transforms=[];
    for(let i=0;i<4;i++) {
      const delay=i*.065,p=ease(t,11.66+delay,12.16+delay);
      if(!p) continue;
      const spring=Math.sin(Math.PI*ease(t,11.96+delay,12.43+delay));
      const lift=letters[i].height;
      const x=w/2+positions[i]*s,y=h*.158+([6,-6,-6,6][i]+spring*7-8*lift)*s-(1-p)*(h*.2+60*s);
      const angle=(i-1.5)*.079+(i%2?1:-1)*lift*.08;
      const m=new DOMMatrix().translate(x,y).rotate(angle*180/Math.PI).scale(s*(1+.042*lift),s*(1+.065*lift));
      transforms.push({i,m});
      // Use the resting outline for hit testing so a lifting glyph cannot
      // repeatedly slip out from under a stationary cursor.
      letters[i].inverse=new DOMMatrix().translate(x,y+8*lift*s).rotate((i-1.5)*.079*180/Math.PI).scale(s).inverse();
    }
    ctx.save();
    // All front faces are closer than every side wall, including the G.
    for(let j=14;j>=0;j--) {
      for(const {i,m} of transforms) {
        ctx.setTransform(base*m.a,base*m.b,base*m.c,base*m.d,base*m.e,base*m.f);
        ctx.translate((1.5-i)*j*.19,j);
        const c=j?'#c53478':'#ff8dbf';
        shape(glyphs[i],c,c,5);
        if(!j){
          ctx.translate(0,2.1);
          shape(glyphs[i],null,'#ffb1d6',2.3);
        }
      }
    }
    if(skins.current.letter) {
      for(const {i,m} of transforms) {
        ctx.setTransform(base*m.a,base*m.b,base*m.c,base*m.d,base*m.e,base*m.f);
        skins.current.letter(ctx,i);
      }
    }
    ctx.restore();
  }
  function letterMotion(dt,reduce) {
    let moving=false;
    ctx.save();
    ctx.resetTransform();
    letters.forEach((l,i)=>{
      const p=pointer&&l.inverse?.transformPoint(pointer);
      const over=p&&ctx.isPointInPath(glyphs[i],p.x,p.y);
      const goal=over?1:0;
      if(over&&!l.over)tangAudio.fx('letter',[.91,1.02,1.15,1.36][i]);
      if(reduce) {
        l.over=over;
        l.height=goal*.42;
        l.speed=0;
        return;
      }
      // A damped spring gives a short bounce even on a quick pass.
      if(over&&!l.over) l.speed=12;
      l.over=over;
      let seconds=Math.min(64,dt)/1000;
      while(seconds>0) {
        const step=Math.min(seconds,1/120);
        l.speed+=((goal-l.height)*490-25*l.speed)*step;
        l.height+=l.speed*step;
        seconds-=step;
      }
      if(Math.abs(goal-l.height)+Math.abs(l.speed)>.002) moving=true;
      else { l.height=goal; l.speed=0; }
    });
    ctx.restore();
    return moving;
  }

  // Additional SVG silhouettes sit behind the two original cloud banks.
  const cloudRim=[
    new Path2D('M0 -.30Q.09 -.38 .187 -.25Q.241 -.29 .29 -.23Q.31 -.236 .326 -.22Q.387 -.295 .482 -.24Q.59 -.29 .64 -.216Q.655 -.25 .685 -.245Q.736 -.30 .807 -.257Q.896 -.38 1 -.32V1H0Z'),
    new Path2D('M0 -.196Q.074 -.21 .122 -.139Q.207 -.21 .27 -.102Q.33 -.116 .39 -.061Q.44 -.084 .478 -.044Q.495 -.048 .513 -.036Q.55 -.079 .593 -.066Q.646 -.093 .718 -.11Q.764 -.181 .807 -.154Q.845 -.191 .88 -.17Q.94 -.246 1 -.242V1H0Z')
  ];
  function clouds(w,h,front) {
    ctx.save();
    ctx.scale(w,h);
    const {y,size}=pose(w,h);
    const depth=Math.min(1,Math.max(.5,w/h*.65));
    ctx.translate(0,front?1:(y+98*size)/h+.225*depth);
    ctx.scale(1,depth);
    shape(cloudRim[front?1:0],front?'#deefff':'#ffffff70');
    const path=front?
      'M0 -.177Q.076 -.2 .124 -.096Q.216 -.17 .276 -.044Q.39 -.104 .45 .012H.55Q.64 -.096 .722 -.053Q.76 -.151 .867 -.109Q.904 -.211 1 -.199V1H0Z':
      'M0 -.317C.056 -.353 .14 -.336 .185 -.231Q.257 -.27 .31 -.19Q.37 -.286 .492 -.225Q.585 -.27 .646 -.197Q.71 -.284 .796 -.244C.856 -.369 .954 -.364 1 -.313V1H0Z';
    const fill=ctx.createLinearGradient(0,-.3,0,0);
    fill.addColorStop(0,front?'#b7dcff':'#fff');
    fill.addColorStop(1,front?'#c6e2ff':'#f1f6ff');
    shape(path,fill);
    ctx.restore();
  }
  // One continuous silhouette keeps the ear roots and forehead the same tint.
  const bunnyBackdrop=new Path2D(
    'M0 342 C37 342 73 345 109 352 '+
    'C124 355 131 351 136 337 C171 226 208 111 263 65 '+
    'C314 22 370 55 371 136 C372 221 333 335 295 417 '+
    'C287 435 292 446 309 456 C402 509 450 618 450 805 H-450 '+
    'C-450 618 -402 509 -309 456 C-292 446 -287 435 -295 417 '+
    'C-333 335 -372 221 -371 136 C-370 55 -314 22 -263 65 '+
    'C-208 111 -171 226 -136 337 C-131 351 -124 355 -109 352 '+
    'C-73 345 -37 342 0 342Z'
  );
  function sky(w,h,t) {
    const fill=ctx.createLinearGradient(0,0,0,h);
    fill.addColorStop(0,'#86d5ff');
    fill.addColorStop(.63,'#71caff');
    fill.addColorStop(1,'#a8dfff');
    ctx.fillStyle=fill;
    ctx.fillRect(0,0,w,h);
    const reveal=ease(t,11.23,12.23);
    const s=titleScale(w,h);
    decor.edges(w,h,reveal);
    if(reveal>0) {
      const narrow=clamp(1.46-w/h);
      ctx.save();
      ctx.translate(w/2,0);
      ctx.scale(w*(1+.18*narrow)/1000,h/1000);
      ctx.globalAlpha=.17*reveal;
      shape(bunnyBackdrop,'#fff');
      ctx.restore();
    }
    decor.sky(w,h,s,reveal);
    title(w,h,t,s);
    decor.heading(w,h,s,ease(t,12.38,12.74));
  }

  function pose(w,h) {
    const size=Math.min(w/956,h/599)*(1+.72*clamp(1.36-w/h));
    // Reserve the gap above both ears without shifting the portrait layout.
    const extra=Math.max(0,badgeBottom(w,h)+.024*h+132*size-h*.535);
    return {x:w/2,y:h*.535+extra*.58,size:size-extra*.42/132};
  }
  let shake=1,softMotion=false;
  function onRabbit(px,py,w,h) {
    if(lift.lifted)return insideBunny(px,py,lift.pose(pose(w,h)));
    if(projected.some(p=>p.z>0&&Math.hypot(p.x-px,p.y-py)<p.r)) return false;
    return insideBunny(px,py,pose(w,h));
  }
  function insideBunny(px,py,{x,y,size}) {
    const u=(px-x)/size,v=(py-y)/size;
    return (u/100)**2+(v/68)**2<=1 ||
      (u/60)**2+((v-73)/47)**2<=1 ||
      ((Math.abs(u)-43)/37)**2+((v-108)/16)**2<=1 ||
      ((Math.abs(u)-46+(v+77)*.32)/22)**2+((v+77)/56)**2<=1;
  }
  function wiggle() { shake=0; }
  function land(w,h,t,gaze) {
    const {x,y,size}=lift.pose(pose(w,h));
    const drop=clamp((t-10.81)/.24);
    const bounce=Math.sin(Math.PI*ease(t,11.05,11.32))*.55+Math.sin(Math.PI*ease(t,11.32,11.51))*.16;
    const squash=Math.sin(Math.PI*ease(t,11.045,11.17))*.10+Math.sin(Math.PI*ease(t,11.32,11.42))*.035;
    const flutter=Math.sin((t-11.05)*31)*(1-ease(t,11.05,11.68))*drop*.46;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size,size);
    const landingLift=48*(1-drop*drop)+bounce*26;
    if(t<11.72) {
      const release=ease(t,10.71,11.01);
      const retract=ease(t,10.82,11.72);
      ctx.save();
      ctx.translate(0,-48-retract*y/size);
      art.claw(release,false,0,0,0,release);
      shape('M0 -188V-'+(h/size+300),null,navy,8);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(0,122-landingLift);
    // Two swings from the feet, with softer ear motion as the toy settles.
    const sway=shake<1 ? Math.sin(2*tau*shake)*(1-.42*shake)*(softMotion ? .22 : 1) : 0;
    ctx.rotate(sway*.105);
    ctx.scale(1+squash,1-squash);
    ctx.translate(0,-122);
    ctx.translate(0,-48);
    ctx.rotate(-.10*lift.kick);
    ctx.translate(0,48);
    art.rabbit(gaze.x,gaze.y,flutter+sway*.45+lift.kick,skins.current,ease(t,10.81,11.1));
    ctx.restore();
    const puff=ease(t,11.05,11.48);
    if(puff>0&&puff<1) {
      for(const side of [-1,1]) {
        ctx.save();
        ctx.scale(side,1);
        ctx.globalAlpha=1-puff*puff;
        ctx.translate(72+puff*100,117-puff*65);
        oval(0,0,21,13,'white');
        oval(7,-12,12,13,'white');
        oval(-14,-6,11,10,'white');
        ctx.restore();
      }
    }
    ctx.restore();
  }

  let rotation=0,target=0,tilt=0,tiltGoal=0,focus=-1;
  let pointer=null, projected=[];
  const step=tau/toys.length;
  const offsets=[-.22,-.16,-.34,.26,.10,-.07,-.19,.26,.12];
  function reset() {
    lift.reset();
    shake=1;
    rotation=target=tilt=tiltGoal=0;
    pointer=null;
    focus=-1;
    projected=[];
    letters.forEach(l=>{ l.height=l.speed=0; l.over=false; l.inverse=null; });
    toys.forEach(item=>{ item.hover=0; item.facing=null; });
  }
  reset();
  function turn(delta) { target+=delta; }
  const projectHit=(x,y)=>toyHit('ticket',x,y);
  const cameraHit=(x,y)=>toyHit('camera',x,y);
  const heartHit=(x,y)=>toyHit('heart',x,y);
  function toyHit(model,x,y) {
    const p=projected.find(p=>p.item.model===model&&!p.hidden);
    if(!p)return false;
    // A rear toy is visible through the space between the ears, but the
    // ears themselves and the face still belong to the rabbit.
    if(p.z<0&&insideBunny(x,y,p.bunny))return false;
    const dx=x-p.x,dy=y-p.y,h=p.item.hover;
    const button=p.tag;
    return Math.hypot(dx,dy+p.lift)<Math.max(23,p.r*(1.1+.25*h))||
      (button&&h>.15&&Math.abs(x-button.x)<button.w/2&&y>p.y&&y<button.y+button.h/2);
  }
  // Keep the target under a direct pointer approach. Sideways
  // passes still rotate the orbit, and touch swipes always drive the ring.
  function approaching(model,x,y) {
    const p=projected.find(p=>p.item.model===model&&!p.hidden);
    if(!p)return false;
    const vx=x-pointer.x,vy=y-pointer.y,dx=p.x-x,dy=p.y-y;
    const speed=Math.hypot(vx,vy);
    return vx*dx+vy*dy>0&&Math.abs(dx*vy-dy*vx)<speed*(p.r*1.25+8);
  }
  function move(x,y,w,h,start,touch) {
    const now=performance.now();
    if(!start&&pointer) {
      const dx=(x-pointer.x)/w;
      // A slow approach can settle on a toy. A quick sweep turns the ring.
      const speed=Math.abs(dx)*1000/Math.max(8,now-pointer.time);
      const gain=touch ? 5.7 : mix(focus<0 ? 1.35 : .48,5.85,ease(speed,.15,1.2));
      if(!touch&&(projectHit(x,y)||cameraHit(x,y)||heartHit(x,y)))target=rotation;
      else turn(dx*gain*(!touch&&['ticket','camera','heart'].some(name=>approaching(name,x,y)) ? .06 : 1));
    }
    tiltGoal=clamp(y/h)-.5;
    pointer={x,y,time:now};
  }
  function leave() {
    pointer=null;
    focus=-1;
    tiltGoal=0;
  }
  function advance(dt,reduce,w,h) {
    const lifting=lift.advance(dt,reduce,pose(w,h));
    softMotion=reduce;
    shake=Math.min(1,shake+dt/570);
    const blend=reduce?1:1-Math.exp(-dt/104);
    const before=Math.round(rotation/step);
    rotation=mix(rotation,target,blend);
    if(before!==Math.round(rotation/step))tangAudio.fx('tick');
    tilt=mix(tilt,tiltGoal,blend);
    let moving=Math.abs(target-rotation)+Math.abs(tiltGoal-tilt)>.00015;
    if(!moving) { rotation=target; tilt=tiltGoal; }
    const oldFocus=focus;
    focus=-1;
    if(pointer) {
      for(const p of projected) {
        if(!p.item.name||p.hidden||Math.abs(target-rotation)>.13) continue;
        if(toyHit(p.item.model,pointer.x,pointer.y))focus=p.i;
      }
    }
    if(focus>=0&&focus!==oldFocus)tangAudio.fx('hover',.94+focus*.04);
    toys.forEach((item,i)=>{
      const goal=i===focus?1:0;
      item.hover=mix(item.hover,goal,blend);
      if(Math.abs(item.hover-goal)>.002) moving=true;
      else item.hover=goal;
    });
    return letterMotion(dt,reduce)||moving||shake<1||lifting;
  }
  function tag(p,w,h) {
    const {x,y,r,item}=p;
    const s=Math.max(12,Math.min(w/48,h/29,29)*(.85+.15*Math.max(0,p.z)));
    ctx.save();
    ctx.font='bold '+s+'px "Microsoft YaHei",sans-serif';
    const tw=ctx.measureText(item.name).width+s*1.65;
    const tx=Math.max(tw*.5+4,Math.min(w-tw*.5-4,x));
    const ty=Math.min(h-s*1.15,y+r*1.09+s*.84);
    p.tag={x:tx,y:ty,w:tw,h:s*1.7};
    ctx.globalAlpha=item.hover;
    ctx.translate(tx,ty);
    box(-tw/2,-s*.84+3,tw,1.66*s,s,'#415ca345');
    box(-tw/2,-s*.84,tw,1.66*s,s,'white');
    ctx.fillStyle=navy;
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(item.name,0,.5);
    ctx.restore();
  }
  function drawToy(p) {
    const {item,x,y,r,a,intro}=p;
    const hover=item.hover;
    ctx.save();
    ctx.translate(x,y-p.lift);
    const s=r/49*(1+hover*.19);
    ctx.scale(s,s);
    ctx.rotate(item.tilt+.09*Math.sin(2*a)-.17*hover+intro*.24);
    models.draw(ctx,p.i);
    ctx.restore();
    if(hover>.01||intro>0) {
      ctx.save();
      ctx.translate(x,y-p.lift);
      ctx.globalAlpha=Math.max(hover,Math.sin(intro*Math.PI));
      ctx.scale(s,s);
      ctx.rotate(hover>0?-.15:Math.PI*.86);
      shape('M43 -44L50 -54M53 -35L64 -40M31 -50L33 -61',null,'white',5);
      ctx.restore();
    }
  }

  function camera() {
    const p=projected.find(p=>p.item.model==='camera');
    const {i,item,x,y,r,a,pitch,yaw,lift}=p;
    return {
      x,y:y-lift,scale:r/49*(1+item.hover*.19),
      roll:item.tilt+.09*Math.sin(2*a)-.17*item.hover,pitch,yaw:yaw-Math.round(yaw/tau)*tau,
      draw(c,yaw,pitch,size) {
        models.render([{i,item,yaw,pitch}],size,1,false);
        models.draw(c,i);
      }
    };
  }
  function draw(w,h,t,gaze,omitCamera=false) {
    sky(w,h,t);
    const bunny=pose(w,h);
    const {x,y,size}=bunny;
    const narrow=clamp((1.45-w/h)*1.12);
    const radiusX=w*(.399-.02*narrow);
    const radiusY=(.213+.013*narrow+.035*tilt)*h;
    const cy=h*(.546-.025*narrow);
    const lens=.255+.05*narrow;
    const focal=Math.sqrt(1-lens*lens);
    const settle=ease(t,11.91,12.94);
    const unit=Math.min(w*.051,h*.085)*(1+.27*narrow);
    const badgeEdge=badgeBottom(w,h);
    const rearClearance=Math.max(0,badgeEdge+1.055*unit-(cy-radiusY/(1+lens)));
    // Project a circle in a tilted plane. Divide x, y and size by the same
    // camera distance and paint the rear half before drawing the rabbit.
    function project(a) {
      const z=Math.cos(a), k=1/(1-lens*z);
      return {x:x+Math.sin(a)*radiusX*focal*k,y:cy+radiusY*z*k+rearClearance*Math.max(0,-z)**3,k,z};
    }
    projected=[];
    toys.forEach((item,i)=>{
      if(omitCamera&&item.model==='camera')return;
      // Start the ring with the star and camera in front and the heart between the ears.
      const phase=i*step+rotation+Math.PI/3+.018;
      // Leave breathing room at both tangents, where the spacing compresses.
      const a=phase-.107*Math.sin(3*phase)+.085*narrow*Math.sin(2*phase);
      const p=project(a);
      const prize=item.pop!==undefined;
      const start=prize?11.24+item.pop*.061:11.98+((i+1)%4)*.075;
      if(t<=start) return;
      const jump=ease(t,start,start+.55);
      const spin=prize?settle:ease(t,start,start+.73);
      const travel=1-spin;
      const initialX=prize?[.154,.313,.69,.847][item.pop]*w:p.x;
      const initialY=h*(prize?[.524,.447,.443,.538][item.pop]:1.19);
      const px=mix(initialX,p.x,spin);
      const py=mix(initialY,p.y,spin)+h*.52*(1-jump)*(prize?1:0)-.05*h*Math.sin(Math.PI*jump)
        -(item.pop===0 ? .108*h*Math.sin(Math.PI*spin) : 0);
      const r=mix(unit*(prize?1.4:1),unit*item.size*p.k,spin);
      const hidden=p.z<0&&Math.abs(px-x)<size*88&&py>y-66*size;
      const lift=Math.min(.35*r*item.hover,Math.max(0,py-badgeEdge-1.24*r));
      projected.push({item,i,x:px,y:py,z:p.z,r,a,intro:travel,bunny,lift,hidden,behindCloud:prize&&jump<1});
    });
    const twist=.34*Math.tanh((target-rotation)*2);
    for(const p of projected) {
      const {i,a,item,intro}=p;
      // Orbit and local rotation share an angle, including when slowing
      // down at a tangent. Hover brings the nearest face toward the viewer.
      const yaw=(a+offsets[i]+twist)*(1-intro);
      // Hold the chosen turn direction through the hover, even at +/- pi.
      if(!item.hover || item.facing===null) item.facing=Math.round(yaw/tau)*tau;
      p.yaw=mix(yaw,item.facing,item.hover*.93);
      p.pitch=.18+.13*Math.sin(a*2+i)+tilt*.23-.12*item.hover;
    }
    if(projected.length) {
      const moving=settle<1||Math.abs(target-rotation)>.003||Math.abs(tiltGoal-tilt)>.009;
      prepareModels().render(projected,unit,ctx.getTransform().a,moving);
    }
    projected.sort((a,b)=>a.z-b.z);
    for(const p of projected) if(p.behindCloud) drawToy(p);
    if(skins.current.clouds)skins.current.clouds(ctx,w,h,bunny);
    else {
      clouds(w,h,false);
      clouds(w,h,true);
    }
    for(const p of projected) {
      if(p.behindCloud) continue;
      const {r,x,y,z}=p;
      oval(x,Math.min(h-r*.23,y+r*(.97+Math.max(0,z)*.22)),r*.88,r*.16,'rgba(39,92,180,'+(.22*settle)+')');
      if(z<0) drawToy(p);
    }
    oval(x,y+119*size,(77+15*ease(t,10.81,11.05))*size*lift.shadow,13*size*lift.shadow,'#335fb34d');
    if(t>=10.71&&!lift.lifted) land(w,h,t,gaze);
    for(const p of projected) if(p.z>=0&&!p.behindCloud) drawToy(p);
    lift.drawDrops(w,h,size);
    if(t>=10.71&&lift.lifted) land(w,h,t,gaze);
    for(const p of projected) if(p.item.name&&p.item.hover>.01&&!p.hidden) tag(p,w,h);
  }
  return {lift,pose,draw,advance,reset,move,leave,turn,onRabbit,wiggle,projectHit,cameraHit,heartHit,camera,bunnyBackdrop};
}
