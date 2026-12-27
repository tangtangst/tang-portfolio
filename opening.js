(() => {
  const home = document.querySelector('.home');
  const canvas = home.querySelector('canvas');
  const ctx = canvas.getContext('2d',{alpha:false});
  const art = makeArtwork(ctx);
  const skins = homeSkins.mount(home,refresh,()=>{
    if(!gazeFrame && !active)paint();
  });
  const orbit = makeOrbit(ctx,art,skins);
  const {lift}=orbit;
  new MutationObserver(()=>lift.reset()).observe(home,{attributeFilter:['data-state','data-skin']});
  const coin = home.querySelector('.coin-button');
  const replay = home.querySelector('.replay');
  const arrival = home.querySelector('.arrival');
  const status = home.querySelector('[role="status"]');
  const pointer = document.querySelector('.pointer');
  const trail=makePointerTrail(document.querySelector('.pointer-trail'));
  const enterWork=home.querySelector('.enter-work');
  function restoreHome(){
    tangAudio.quiet();
    tangAudio.fx('back');
    home.inert=false;
    home.dataset.state='done';
    replay.hidden=false;
    mousePosition=null;
    orbit.leave();
    aim(0,0);
    replay.focus({preventScroll:true});
  }
  const projects=makeProjects(home,orbit,restoreHome);
  const gallery=makeGallery(restoreHome);
  const about=makeAbout(orbit,restoreHome);
  const beat=makeTangBeat(()=>{
    restoreHome();
    tangAudio.background();
  });
  function openBeat(){
    if(home.dataset.state!=='done')return;
    cancelAnimationFrame(gazeFrame);
    gazeFrame=0;
    home.dataset.state='beat';
    home.inert=true;
    replay.hidden=true;
    tangAudio.stop();
    beat.enter();
  }
  home.querySelector('.enter-beat').addEventListener('click',openBeat);
  function openAbout() {
    if(home.dataset.state!=='done')return;
    tangAudio.background();
    cancelAnimationFrame(gazeFrame);
    gazeFrame=0;
    home.dataset.state='about';
    home.inert=true;
    replay.hidden=true;
    about.enter();
  }
  home.querySelector('.enter-about').addEventListener('click',openAbout);
  function openGallery(rainbow=false) {
    if(home.dataset.state!=='done')return;
    tangAudio.background();
    const camera=rainbow?null:orbit.camera();
    cancelAnimationFrame(gazeFrame);
    gazeFrame=0;
    home.dataset.state=rainbow?'rainbow-gallery':'gallery';
    home.inert=true;
    replay.hidden=true;
    paint();
    gallery.enter(camera);
  }
  home.querySelector('.enter-gallery').addEventListener('click',()=>openGallery());
  function openProjects() {
    if(home.dataset.state!=='done')return;
    tangAudio.background();
    cancelAnimationFrame(gazeFrame);
    gazeFrame=0;
    home.dataset.state='work';
    replay.hidden=true;
    projects.enter();
  }
  enterWork.addEventListener('click',openProjects);
  const destinations={beat:openBeat,projects:openProjects,about:openAbout,
    gallery:openGallery,rainbowGallery:()=>openGallery(true)};
  let pressPoint=null;
  canvas.addEventListener('pointerdown',event=>{
    pressPoint=event.button===0&&home.dataset.state==='done'?event:null;
  });
  canvas.addEventListener('pointercancel',()=>pressPoint=null);
  canvas.addEventListener('click',event=>{
    if(!pressPoint||Math.hypot(pressPoint.clientX-event.clientX,pressPoint.clientY-event.clientY)>10)return;
    pressPoint=null;
    const route=orbit.routeAt(event.clientX,event.clientY);
    destinations[route]?.();
  });
  let tapStart=null, lastTap=null;
  function hitsBunny(e) {
    return home.dataset.state==='done'&&orbit.onRabbit(e.clientX,e.clientY,width,height);
  }
  function shakeRabbit() {
    orbit.wiggle();
    tangAudio.fx('wiggle');
    aim(gaze.targetX,gaze.targetY);
  }
  canvas.addEventListener('dblclick',e=>{
    if(hitsBunny(e)&&!e.sourceCapabilities?.firesTouchEvents) shakeRabbit();
  });
  canvas.addEventListener('pointerdown',e=>{
    const grab=e.isPrimary&&e.button===0&&hitsBunny(e);
    if(grab){
      lift.begin(e);
      canvas.setPointerCapture(e.pointerId);
      orbit.leave();
    }
    tapStart=e.pointerType==='touch'&&grab?e:null;
    if(!tapStart) lastTap=null;
  });
  canvas.addEventListener('pointerup',e=>{
    const start=tapStart;
    tapStart=null;
    if(!start||start.pointerId!==e.pointerId||!hitsBunny(e)||
      Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)>12) return;
    if(lastTap&&e.timeStamp-lastTap.timeStamp<360&&
       Math.hypot(lastTap.clientX-e.clientX,lastTap.clientY-e.clientY)<30) {
      lastTap=null;
      shakeRabbit();
    } else lastTap=e;
  });
  let mousePosition=null;
  canvas.addEventListener('lostpointercapture',e=>{
    if(e.pointerId===lift.id){
      lift.end();
      if(home.dataset.state==='done')aim(0,0);
    }
  });
  function hidePointer() {
    if(lift.id!=null){
      lift.end();
      tapStart=pressPoint=null;
    }
    mousePosition=null;
    pointer.hidden=true;
    trail.clear();
    orbit.leave();
    if (home.dataset.state==='done') aim(0,0);
    document.body.classList.remove('using-mouse');
  }
  function trackPointer(event) {
    if(home.dataset.state==='done'&&event.pointerId===lift.id){
      if(event.type==='pointermove'&&lift.move(event,orbit.pose(width,height),width,height)){
        pressPoint=tapStart=lastTap=null;
      }
      if(event.type==='pointerup')lift.end();
      aim(0,lift.held?-.35:0);
    }else if(home.dataset.state==='done'&&lift.id==null){
      const {x,y,size}=orbit.pose(width,height);
      orbit.move(event.clientX,event.clientY,width,height,
        event.type==='pointerdown',event.pointerType!=='mouse');
      const dx=event.clientX-x, dy=event.clientY-y-14*size;
      const distance=Math.hypot(dx,dy,110*size);
      aim(dx/distance,dy/distance);
    }
    if(event.pointerType!=='mouse'){
      if(!pointer.hidden){
        pointer.hidden=true;
        mousePosition=null;
        document.body.classList.remove('using-mouse');
        trail.clear();
      }
      return;
    }
    if(event.type==='pointermove')trail.move(event.clientX,event.clientY);
    mousePosition={x:event.clientX,y:event.clientY};
    pointer.hidden=false;
    document.body.classList.add('using-mouse');
    pointer.classList.toggle('closed', Boolean(event.buttons & 1));
    pointer.style.transform='translate3d('+event.clientX+'px,'+event.clientY+'px,0)';
  }
  for(const type of ['pointermove','pointerdown','pointerup']) {
    window.addEventListener(type,trackPointer);
  }
  document.documentElement.addEventListener('pointerleave',hidePointer);
  window.addEventListener('blur',hidePointer);
  window.addEventListener('pointercancel',hidePointer);
  window.addEventListener('keydown',event=>{
    hidePointer();
    if(home.dataset.state!=='done') return;
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      orbit.turn((event.key==='ArrowRight'?1:-1)*Math.PI*2/9);
      event.preventDefault();
    }
  });
  home.querySelector('.stage').addEventListener('wheel',event=>{
    if(home.dataset.state!=='done'||event.ctrlKey||lift.held) return;
    const delta=Math.abs(event.deltaY)>Math.abs(event.deltaX)?event.deltaY:event.deltaX;
    if(!delta)return;
    // Share the orbit's tick cooldown so tiny scrolls respond without double hits.
    tangAudio.fx('tick',delta>0?1.07:.93);
    orbit.turn(Math.max(-.65,Math.min(.65,delta*(event.deltaMode===1 ? .095 : .004))));
    aim(gaze.targetX,gaze.targetY);
  },{passive:true});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 13.08;
  const entryDuration=.94;
  const preview=['#home','#works','#gallery','#about','#beat'].includes(location.hash);
  let entry=reduced.matches||preview?entryDuration:0;
  let queued=false,wasWiping=false;
  const drawTitle=makeLetters(ctx);
  const gaze={x:0,y:0,targetX:0,targetY:0};
  let gazeFrame=0, gazeTime=0;
  let width, height, scale, ratio;
  let time=0, previous=0, active=false;
  const clamp = t => Math.max(0, Math.min(1,t));
  const mix = (a,b,t) => a+(b-a)*t;
  function ease(start,end) {
    const t=clamp((time-start)/(end-start));
    return t*t*(3-2*t);
  }
  function syncSize() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return false;
    const dpr=Math.max(1,Math.min(devicePixelRatio||1,Math.sqrt(16000000/(w*h))));
    if(w===width&&h===height&&dpr===ratio)return true;
    width=w;height=h;ratio=dpr;
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
    scale=Math.min(width/944,height/555);
    coin.style.left='50%';
    coin.style.top=height/2-19*scale+'px';
    coin.style.width=198*scale+'px';
    coin.style.height=188*scale+'px';
    return true;
  }
  // Stop requesting frames once both the gaze and orbit have settled.
  function aim(x,y) {
    gaze.targetX=x;
    gaze.targetY=y;
    if (!gazeFrame) {
      gazeTime=performance.now();
      gazeFrame=requestAnimationFrame(follow);
    }
  }
  function follow(now) {
    const blend=reduced.matches ? 1 : 1-Math.exp(-Math.max(0,now-gazeTime)/92);
    const spinning=orbit.advance(Math.max(1,now-gazeTime),reduced.matches,width,height);
    gazeTime=now;
    gaze.x=mix(gaze.x,gaze.targetX,blend);
    gaze.y=mix(gaze.y,gaze.targetY,blend);
    const settled=Math.hypot(gaze.targetX-gaze.x,gaze.targetY-gaze.y)<.001;
    if (settled) {
      gaze.x=gaze.targetX;
      gaze.y=gaze.targetY;
    }
    paint();
    gazeFrame=settled&&!spinning ? 0 : requestAnimationFrame(follow);
  }
  function lettering() {
    ctx.save();
    // Keep the type behind the moving marquee until it is occluded.
    const exit=ease(3.66,3.83);
    ctx.globalAlpha=(1-exit)*ease(2.11,2.23);
    ctx.translate(0,-30*exit);
    art.type('J',355,312,124,art.blue,1.24);
    art.type('Y',614,312,124,art.blue,1.34);
    ctx.globalAlpha*=ease(2.13,2.36);
    ctx.translate(0,52*(1-ease(2.13,2.43)));
    art.type('(BY)',248,412,116,'#badaf6',1.22);
    ctx.globalAlpha*=ease(2.21,2.53);
    ctx.translate(0,48*(1-ease(2.21,2.52)));
    art.type('&',221,520,119,'#badaf6',1.37);
    art.type('DESIGN',621,520,119,art.pink,1.30);
    ctx.restore();
  }

  function coinBurst() {
    const burst=ease(2.015,2.33);
    ctx.save();
    ctx.translate(477,272);
    ctx.globalAlpha=1-ease(2.04,2.21);
    ctx.strokeStyle='#ffc7e8';
    ctx.lineWidth=12;
    ctx.beginPath();
    ctx.arc(0,0,82+395*burst,0,Math.PI*2);
    ctx.stroke();
    const spread=ease(2.02,2.58);
    ctx.globalAlpha=1-ease(2.19,2.8);
    for(let i=0;i<13;i++) {
      const angle=i*Math.PI*2/13+.09;
      const radius=115+spread*(184+(i%3)*54);
      const color=['#f1a448','#b288de','#ec71a6'][i%3];
      ctx.save();
      ctx.rotate(angle);
      ctx.translate(radius,0);
      ctx.scale(1-spread*.72,1-spread*.72);
      if(i%3===2) {
        art.sparkle(0,0,26,color,.5);
      } else {
        ctx.strokeStyle=color;
        ctx.lineWidth=6;
        ctx.beginPath();
        ctx.moveTo(-44,-10);
        for(let j=1;j<7;j++) ctx.lineTo(-44+j*15,j%2 ? 10 : -10);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function sparks(progress) {
    ctx.save();
    ctx.globalAlpha=Math.sin(progress*Math.PI);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5+.15;
      const r=120+170*progress;
      art.sparkle(472+r*Math.cos(a),253+r*Math.sin(a),11+(i%3)*7,
        ['#f4ab45','#aa85de','#ef74ad'][i%3],a+progress);
    }
    ctx.restore();
  }

  // Camera track: time, projected marquee base (x, y), zoom, yaw, pitch, roll.
  // The same lens and geometry are used from the first star to the claw lift.
  const views=[
    [3.18,  35,1450,1.94,.62,.02,.14],
    [3.42,  82, 921,1.94,.62,.02,.14],
    [3.50, 113, 751,1.96,.62,.02,.14],
    [3.54, 132, 655,1.97,.62,.02,.14],
    [3.58, 189, 494,2.03,.51,.02,.19],
    [3.63, 275, 420,2.04,.50,.02,.20],
    [3.67, 350, 370,2.04,.49,.02,.21],
    [3.71, 389, 317,2.02,.48,.03,.19],
    [3.75, 403, 241,1.98,.49,.04,.16],
    [3.80, 405, 154,1.94,.51,.07,.12],
    [3.87, 390,  68,1.91,.55,.09,.09],
    [3.94, 368,  48,1.91,.57,.09,.07],
    [4.12, 335,  14,2.02,.58,.01,.02],
    [4.36, 315,  18,2.10,.57,.015,-.04],
    [4.91, 315,  18,2.10,.57,.015,-.04],
    [5.46, 448, 217,2.06,.47,-.29,-.24],
    [5.72, 448, 206,2.09,.47,-.29,-.24],
    [5.96, 412, -14,2.02,.31,.03,-.085],
    [6.22, 412, -14,2.02,.31,.03,-.085],
    [6.77, 439, 135,.97,.31,.02,-.045],
    [7.60, 451,  63,1.62,.22,.06,.045],
    [8.52, 547, -90,2.74,.26,.03,.025],
    [9.37, 653,-243,3.25,.24,0,0],
    [10.23,664,-182,3.31,.23,0,0]
  ];
  // Shared smooth interpolation for the camera and the hand carrying the coin.
  function sample(keys) {
    let i=0;
    while(i<keys.length-2 && keys[i+1][0]<time) i++;
    const a=keys[i], b=keys[i+1], d=b[0]-a[0];
    const prev=keys[i-1] || a, next=keys[i+2] || b;
    const u=clamp((time-a[0])/d);
    return a.slice(1).map((value,j)=>{
      const k=j+1;
      const left=(b[k]-prev[k])/(b[0]-prev[0]);
      const right=(next[k]-a[k])/(next[0]-a[0]);
      return mix(value,b[k],u*u*(3-2*u))+d*u*(1-u)*((1-u)*left-u*right);
    });
  }
  function cabinet() {
    const view=sample(views);
    const meet=ease(7.08,8.05);
    const drop=ease(7.91,8.68);
    const lift=ease(8.86,9.85);
    const grip={
      x:mix(475,392,meet),
      y:206+100*drop-99*lift,
      gap:1-ease(8.44,8.83)
    };
    const press=ease(5.94,5.99)*(1-ease(6.05,6.21));
    const shake=Math.sin((time-5.96)*62)*Math.exp(-12*Math.max(0,time-5.96));
    const recoil=time>5.96 ? 8*shake : 0;
    view[1]+=recoil;
    const inside=time<9.19;
    return art.machine(view,time,grip,press,time>=8.86,inside ? arrivalToy : null);
  }
  // The star coin stays in the O position while the marquee crosses behind it.
  const carry=[
    [2.1,477,272,75,.19],
    [3.16,477,272,75,.19],
    [3.46,476,270,75,.32],
    [3.64,481,273,68,.29],
    [3.71,480,266,65,.23],
    [3.88,444,211,65,.02],
    [4.12,467,248,79,.01],
    [4.35,474,279,82,.03],
    [4.54,474,281,82,.03],
    [4.76,472,285,82,.02]
  ];
  function pickup(scene) {
    const grasp=ease(1.38,2.06);
    const approach=ease(1,1.69);
    const pinch=ease(1.87,2.14)*(1-ease(4.82,5.13));
    const insert=clamp((time-4.77)/.12)**2;
    const curl=ease(4.88,5.35);
    const windup=ease(4.89,5.47);
    const punch=clamp((time-5.72)/.24)**2;
    const rebound=ease(6.03,6.43);
    const destination=scene ? scene.slot : {x:472,y:264};
    const [carryX,carryY,carryRadius,wrist]=sample(carry);
    const x=mix(472,carryX,grasp);
    const startY=245-16*Math.sin(2*Math.PI*ease(0,1.48));
    const y=mix(startY,carryY,grasp)-19*Math.sin(Math.PI*ease(4.56,4.8));
    const spin=Math.PI*2*ease(0,1.44)+1.28*ease(4.46,4.66);
    const tilt=.22*Math.sin(ease(0,1.52)*Math.PI*2)-.1*ease(4.46,4.66);
    const radius=mix(96,carryRadius,grasp);
    const gripY=y-radius-3-(1-approach)*465-36*pinch;
    const button=scene ? scene.button : destination;
    const fistX=mix(mix(x-44*pinch,411,windup),button.x+14,punch);
    const fistY=mix(mix(gripY,302-22*ease(5.45,5.72),windup),button.y,punch)-535*rebound;
    const roll=mix(.29-.23*grasp,wrist,pinch);
    ctx.save();
    const fistRoll=mix(roll,.27,windup)-.34*punch;
    function drawHand(front) {
      // Sweep in from the upper right, then close around the coin.
      if(time<=1.966){
        const sweep=1-ease(1.43,1.785);
        const moveX=520*sweep*sweep+16*sweep;
        const moveY=-409*sweep+33-67*ease(1.79,1.982);
        return art.openGlove(x+moveX,y+moveY,1+.13*sweep,front);
      }
      if(time<2.14){
        const open=1-ease(1.966,2.14);
        const px=x-63;
        const py=y-100+33-67*ease(1.79,1.982);
        return art.glove(mix(fistX,px,open),mix(fistY,py,open),mix(1+.09*pinch,1.12,open),
          mix(fistRoll,.18,open),grasp,front,curl,pinch*(1-open),open);
      }
      art.glove(fistX,fistY,1+.08*windup+.09*pinch,fistRoll,grasp,front,curl,pinch);
    }
    if(approach>0) drawHand(false);
    if(time<4.89) {
      ctx.save();
      if(insert>0){
        ctx.beginPath();
        const {slotFront,slotBack}=scene;
        const slope=(slotBack.y-slotFront.y)/(slotBack.x-slotFront.x);
        ctx.moveTo(0,0);
        ctx.lineTo(944,0);
        ctx.lineTo(944,destination.y+(944-destination.x)*slope);
        ctx.lineTo(0,destination.y-destination.x*slope);
        ctx.closePath();
        ctx.clip();
      }
      const shade=ease(3.85,4.36)*(1-ease(4.46,4.69));
      art.coin(mix(x,destination.x,insert),mix(y,destination.y+radius+15,insert),radius,spin,tilt,shade);
      ctx.restore();
    }
    if(approach>0) drawHand(true);
    ctx.restore();
  }
  function impact(scene) {
    const progress=ease(5.96,6.39);
    const button=scene.button;
    const radius=46+progress*Math.hypot(width,height)/scale;
    ctx.save();
    ctx.translate(button.x,button.y);
    ctx.beginPath();
    ctx.arc(0,0,radius,0,Math.PI*2);
    ctx.fillStyle='#fbd847';
    ctx.fill();
    ctx.lineWidth=6;
    ctx.strokeStyle='white';
    ctx.stroke();
    ctx.globalAlpha=1-ease(6.21,6.48);
    for(let i=0;i<9;i++){
      ctx.rotate(Math.PI*2/9);
      const distance=90+progress*224;
      if(i%2){
        art.sparkle(distance,0,28,'white',.3);
      } else {
        ctx.beginPath();
        ctx.moveTo(distance,-24);
        for(let j=1;j<=5;j++) ctx.lineTo(distance+(j%2)*14,j*10-24);
        ctx.lineWidth=5;
        ctx.strokeStyle='#ef80a6';
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function yellowScene() {
    ctx.save();
    ctx.fillStyle='#fbd847';
    ctx.fillRect(0,0,width,height);
    ctx.globalAlpha=ease(6.44,6.77);
    ctx.translate(width*.02,height/2-150*scale);
    ctx.scale(scale,scale);
    const topics=['BRANDING','WEB','3D','MOTION','APPS','GAMES','PRINT'];
    topics.forEach((s,i)=>{
      ctx.fillStyle=i===Math.floor((time-6.48)*2.1) ? 'white':'#ffffff55';
      ctx.font='900 64px Arial';
      ctx.fillText(s,0,i*62);
    });
    ctx.restore();
  }
  function rainbow() {
    const radius=Math.max(width*1.11,height);
    const sag=radius-Math.sqrt(radius*radius-width*width/4);
    const band=height*.078;
    const crest=mix(height+1,-sag-3*band-2,ease(9.19,10.28));
    for (const [i,color] of ['#ff9141','#ff7eb9','#ffe36d','#80d1ff'].entries()) {
      const y=crest+radius+i*band;
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.arc(width/2,y,radius,0,2*Math.PI);
      if(i===3) {
        ctx.save();
        ctx.clip();
        orbit.draw(width,height,time,gaze);
        ctx.restore();
      } else ctx.fill();
    }
  }
  function arrivalToy(scene) {
    const inside=time<9.19;
    const move=ease(9.47,10.6);
    const rest=orbit.pose(width,height);
    const x=inside ? scene.target.x : mix(width/2+(scene.target.x-472)*scale,rest.x,move);
    const y=inside ? scene.target.y : mix(height/2+(scene.target.y-264)*scale,rest.y-48*rest.size,move);
    const size=.343*scene.target.scale;
    const toyScale=inside ? size : mix(size*scale,rest.size,move);
    const swing=ease(8.86,10.71);
    const angle=scene.roll*(1-move)+.23*Math.sin(3.7*Math.PI*swing)*Math.sin(Math.PI*swing);
    const turn=-.25+1.08*ease(8.86,9.86)-.83*ease(9.94,10.71);
    const cableTop=mix((scene.rail.y-scene.target.y)/(.343*scene.target.scale)+170,-1800,ease(9.1,9.85));
    // Two short jolts as the cable takes the weight, with a smaller second kick.
    const phase=clamp((time-8.93)/.64);
    const kick=Math.sin(4*Math.PI*phase)*(1-.45*phase);
    const hop=Math.sin(2*Math.PI*phase)**2*(1-.45*phase);
    art.hanging(x,y-16*toyScale*hop,toyScale,angle+.066*kick,turn,cableTop,0,kick);
  }

  function paint() {
    if(!syncSize())return;
    if(wasWiping&&time>=10.28)ctx.reset?.();
    wasWiping=time>9.19&&time<10.28;
    // Redraw the entire backing store after zoom, resize or tab restoration.
    ctx.resetTransform();
    ctx.globalAlpha=1;
    ctx.fillStyle='#fcfcfc';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    ctx.lineCap=ctx.lineJoin='round';
    // As soon as the wipe covers the screen, retire the clipped yellow scene.
    if(time>=10.71) {
      orbit.draw(width,height,time,gaze,home.dataset.state==='gallery');
      return;
    }
    if(time>=6.44&&time<10.28) yellowScene();
    ctx.save();
    ctx.translate(width/2,height/2);
    ctx.scale(scale,scale);
    ctx.translate(-472,-264);
    if(time<2.10) {
      drawTitle(time,ease,entry,264+height/(2*scale));
      ctx.fillStyle='rgba(252,252,252,'+ease(2.015,2.1)+')';
      ctx.fillRect(-width/scale,-height/scale,3*width/scale,3*height/scale);
    }
    if(time>=2.1 && time<4.09) lettering();
    const scene=time>=3.18 ? cabinet() : null;
    if(time>0 && time<1.23) sparks(ease(0,1.23));
    if(time>2.015 && time<2.8) coinBurst();
    if(time>=5.96 && time<6.44) impact(scene);
    if(time>=6.44 && time<6.75) {
      ctx.fillStyle='rgba(251,216,71,'+(1-ease(6.44,6.75))+')';
      ctx.fillRect(-width/scale,-height/scale,3*width/scale,3*height/scale);
    }
    if(entry<entryDuration){
      if(entry>.48){
        const p=clamp((entry-.48)/.33),q=clamp((entry-.81)/.13);
        const lift=(245+height/(2*scale)+105)*(1-p*p);
        const y=245-lift-15*Math.sin(q*Math.PI);
        ctx.save();
        ctx.translate(472,y);
        ctx.scale(1,.16+.84*(1-(1-p)**2));
        art.coin(0,0,96,.85*(1-p),-.15*(1-p),0);
        ctx.restore();
      }
    }else if(time<6.44) pickup(scene);
    ctx.restore();
    if(time>=10.28)orbit.draw(width,height,time,gaze);
    else if(time>9.19)rainbow();
    if(time>=9.19) arrivalToy(scene);
  }

  function tick(now) {
    if(entry<entryDuration){
      if(previous&&!document.hidden)entry+=Math.min(.05,(now-previous)/1000);
      previous=now;
      if(reduced.matches||entry>=entryDuration)entry=entryDuration;
      paint();
      if(entry<entryDuration)requestAnimationFrame(tick);
      else{
        home.classList.remove('introducing');
        if(active){
          tangAudio.play('action',()=>time);
          previous=0;
          requestAnimationFrame(tick);
        }
        else if(queued){queued=false;start()}
        else tangAudio.accent('coin');
      }
      return;
    }
    const before=time;
    // Follow the mixed track through slow frames. Silent/blocked browsers
    // still advance the original animation independently.
    if(!document.hidden){
      const clock=tangAudio.actionTime();
      if(clock!=null)time=Math.max(time,Math.min(duration,clock));
      else if(previous)time+=Math.min(.08,(now-previous)/1000);
    }
    previous=now;
    if(reduced.matches) time=duration;
    if(active&&!reduced.matches){
      if(before<9.62&&time>=9.62&&time<10.28)tangAudio.fx('rainbow',.96);
      if(before<11.39&&time>=11.39&&time<11.98)tangAudio.fx('prizes');
      if(before<12.07&&time>=12.07&&time<12.83)tangAudio.fx('icons');
    }
    paint();
    if(time<duration) {
      requestAnimationFrame(tick);
      return;
    }
    active=false;
    home.dataset.state='done';
    if(tangAudio.actionTime()===null)tangAudio.background();
    if(mousePosition) orbit.move(mousePosition.x,mousePosition.y,width,height,true,false);
    arrival.hidden=replay.hidden=false;
    replay.focus({preventScroll:true});
    status.textContent='欢迎来到 TANG 的个人作品集。滚动鼠标滚轮、滑动屏幕或按左右方向键转动图标。拖动可以拎起小兔子，双击它会抖两下。';
  }
  function start() {
    if(active) return;
    if(entry<entryDuration){queued=true;return}
    if(home.dataset.state==='done'&&!reduced.matches){
      tangAudio.stop();
      entry=0;
    }
    active=true;
    cancelAnimationFrame(gazeFrame);
    gazeFrame=0;
    orbit.reset();
    gaze.x=gaze.y=gaze.targetX=gaze.targetY=0;
    time=previous=0;
    coin.hidden=replay.hidden=arrival.hidden=true;
    home.dataset.state='playing';
    if(entry>=entryDuration)tangAudio.play('action',()=>time);
    status.textContent='开场动画播放中。';
    requestAnimationFrame(tick);
  }
  coin.addEventListener('click',start);
  replay.addEventListener('click',start);
  function refresh() {
    if(!document.hidden)paint();
  }
  document.addEventListener('visibilitychange',()=>{ previous=0;refresh() });
  window.addEventListener('pageshow',refresh);
  window.addEventListener('resize',refresh);
  canvas.addEventListener('contextrestored',()=>{width=0;refresh()});
  new ResizeObserver(refresh).observe(canvas);
  paint();
  finishWelcome(()=>{
    entry=reduced.matches||preview?entryDuration:0;
    previous=0;
    home.dataset.state='idle';
    coin.disabled=false;
    if(entry<entryDuration){
      home.classList.add('introducing');
      requestAnimationFrame(tick);
    }
    if(preview){
      coin.hidden=true;
      time=duration;
      tick(performance.now());
      if(location.hash==='#beat')openBeat();
      else if(location.hash==='#gallery')openGallery();
      else if(location.hash==='#about')openAbout();
      else if(location.hash==='#works')openProjects();
    }
  });
})();
