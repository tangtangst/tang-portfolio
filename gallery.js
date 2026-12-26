function makeGallery(onClose) {
  const root=document.querySelector('.album');
  const canvas=root.querySelector('canvas'),c=canvas.getContext('2d');
  const content=root.querySelector('.album-content'),photos=root.querySelector('.album-photos');
  const back=root.querySelector('.album-back'),count=root.querySelector('.album-count');
  const controls=root.querySelector('.album-controls span');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // A single sequence. Focal points apply only to the 3:4 cards.
  const items=[
    ['01.jpg','粉色发夹自拍'],['02.jpg','窗边留影'],['03.jpg','车窗边的自拍','50% 42%'],
    ['04.jpg','蓝色灯光下的演唱会现场','50% 55%'],
    ['05.jpg','手缝布袋'],['06.jpg','手作星星和音符挂件'],['07.jpg','草莓雪花酥','47% 50%'],
    ['08.jpg','粉色毛绒娃娃合影','48% 50%'],['09.jpg','红色蝴蝶结娃娃','62% 50%'],
    ['10.jpg','白色蕾丝裙娃娃','50% 42%'],
    ['11.png','一吻定情海报','50% 15%'],['12.png','重启人生海报'],['13.png','情书海报','50% 36%']
  ];
  const n=items.length;
  const mod=x=>((x%n)+n)%n;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const mix=(a,b,v)=>a+(b-a)*v;
  function ease(t,a,b){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
  const out=t=>1-(1-clamp(t))**3;
  const cards=[];
  const flight=[0,2,3,4,5,6,7,8,9,10,11,12,1];
  const stack=[[-3,1,.52,-.23],[0,0,.52,.13],[-6,-3,.49,-.06],[3,0,.52,.21],[-5,0,.5,-.09],[1,3,.47,.16],[-4,-2,.5,-.15],[1,2,.49,.11],[-1,1,.49,-.16],[2,1,.49,.12],[-3,0,.49,-.18],[2,2,.51,.19],[3,1,.51,-.14]];
  const silhouette=new Path2D(
   'M0 140 C31 140 58 142 82 146 C96 148 102 142 106 129 '+
   'C127 62 162 17 202 17 C246 17 261 64 250 119 '+
   'C246 139 238 160 228 180 C223 190 225 199 235 206 '+
   'C302 251 345 314 345 392 C345 526 205 613 0 613 '+
   'C-205 613 -345 526 -345 392 C-345 314 -302 251 -235 206 '+
   'C-225 199 -223 190 -228 180 C-238 160 -246 139 -250 119 '+
   'C-261 64 -246 17 -202 17 C-162 17 -127 62 -106 129 '+
   'C-102 142 -96 148 -82 146 C-58 142 -31 140 0 140Z');
  const glints=[[102,137,20,'#ffc3dc'],[127,118,8,'#ffdc8d'],[358,78,14,'#ffdb97'],[605,65,9,'#ffbedc'],[829,105,24,'#ffe0a0'],[860,122,10,'#ffc3dc'],[234,206,13,'#ffffff'],[707,210,18,'#ffffff'],[345,433,17,'#ffbddb'],[630,440,15,'#ffd991']];
  let w,h,s,gap,base,frame=0,elapsed,previous,position,target,drag,snap,full=false;
  function star(x,y,r,color) {
    c.save();c.translate(x,y);c.scale(r,r);
    c.fillStyle=color;
    c.fill(new Path2D('M0 -1Q.08 -.08 1 0Q.08 .08 0 1Q-.08 .08 -1 0Q-.08 -.08 0 -1'));
    c.restore();
  }
  function backdrop() {
    const bg=c.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#fffafd');bg.addColorStop(1,'#faf6fc');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    c.save();
    const scale=Math.min(h/540,w/570);
    c.translate(w/2,Math.max(0,h-540*scale)*.38);
    c.scale(scale,scale);
    const blush=c.createLinearGradient(0,0,0,540);
    blush.addColorStop(0,'#ffe2f0');blush.addColorStop(.58,'#ffeaf3');blush.addColorStop(1,'#f9eefb');
    c.fillStyle=blush;c.fill(silhouette);c.restore();
    c.fillStyle='rgba(201,128,165,.17)';
    const grid=Math.max(14,18*s);
    c.beginPath();
    for(let y=grid/2;y<h;y+=grid)for(let x=grid/2;x<w;x+=grid){
      c.moveTo(x+grid*.04,y);c.arc(x,y,grid*.04,0,Math.PI*2);
    }
    c.fill();
    for(const [x,y,r,col] of glints)star(w*x/960,h*y/540,r*s,col);
  }
  function camera(t) {
    const press=ease(t,0,.09)-ease(t,.09,.22);
    const pop=ease(t,.105,.66),near=ease(t,.36,.775),arc=Math.sin(Math.PI*pop);
    const unit=Math.min(w/960,h/540)*.65+Math.min(w/560,h/540)*.35;
    c.clearRect(0,0,w,h);
    c.fillStyle='rgba(114,198,253,'+pop*.85+')';c.fillRect(0,0,w,h);
    const x=mix(base.x,w/2-22*unit,pop)-42*unit*arc;
    const y=mix(base.y,h/2+3*unit,pop)-161*unit*arc+press*5;
    const z=base.scale*(1-.2*press)+unit*2.45*(pop+near);
    c.save();c.translate(x,y);c.scale(z,z);c.rotate(base.roll*(1-pop)-.23*arc);
    base.draw(c,base.yaw*(1-pop)-.36*arc,base.pitch*(1-pop),Math.min(96,32+z*10));
    c.restore();
    if(t>.22&&t<.58){
      star(x-54*z,y+5,21*unit,'white');star(x+45*z,y-34*z,30*unit,'#ffd667');
    }
    if(t>.59){
      const a=ease(t,.59,.8);
      star(w/2,h/2,330*unit*a,'white');
      c.fillStyle='white';c.beginPath();c.arc(w/2,h/2,108*unit*a,0,2*Math.PI);c.fill();
    }
  }
  function resize() {
    if(root.hidden)return;
    w=root.clientWidth;h=root.clientHeight;
    s=Math.min(w/390,h/540,Math.max(w/960,h/660));
    gap=Math.min(305*s,Math.max(250*s,w*.315));
    const ratio=Math.min(devicePixelRatio||1,2.5);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    c.setTransform(ratio,0,0,ratio,0,0);
    delete canvas.dataset.ready;
    render();
  }
  function place(card,x,y,z,angle,layer) {
    const width=225*s,height=300*s;
    card.hidden=false;
    card.style.width=width+'px';card.style.height=height+'px';
    card.style.transform='translate3d('+(x-width/2)+'px,'+(y-height/2)+'px,0) rotate('+angle+'rad) scale('+z+')';
    card.style.zIndex=layer;
  }
  function arrange() {
    const t=base?elapsed:elapsed-.12*(1-ease(elapsed,1.1,2.3)),center=h*(w<h?.52:.56);
    const current=mod(Math.round(position));
    const label=String(current+1).padStart(2,'0')+'  /  '+n;
    if(count.textContent!==label)count.textContent=label;
    const opening=t-2.375,zoom=out(opening/.12);
    const spread=gap*(.32*out(opening/.105)+.68*ease(opening,.02,.62));
    flight.forEach((i,j)=>{
      const card=cards[i],[x,y,size,r]=stack[i];
      if(full) {
        card.hidden=i!==current;
        if(card.hidden)return;
        const img=card.firstElementChild;
        const factor=Math.min(w*.94/(img.naturalWidth||1),(h-130)/(img.naturalHeight||1));
        card.style.width=img.naturalWidth*factor+'px';
        card.style.height=img.naturalHeight*factor+'px';
        card.style.transform='translate('+w/2+'px,'+h/2+'px) translate(-50%,-50%)';
      } else if(opening<0) {
        const age=t-.986-Math.floor(j/2)*.102;
        if(age<0){card.hidden=true;return}
        const u=clamp(age/.43),d=(1-u)**2,k=d**1.23;
        const side=j%2?1:-1;
        place(card,w/2+side*(w/2+186*s)*d+x*(1-d)*s,
          center+s*(224*k+y*(1-d)-13*Math.sin(Math.PI*u)),mix(size,1.62,k),side*.95*d+r*(1-d),j);
      } else {
        const offset=mod(i-position+n/2)-n/2;
        const radius=Math.max(914*s,w*.96),phi=offset*spread/radius;
        if(Math.abs(phi)>1.05){card.hidden=true;return}
        const px=w/2+radius*Math.sin(phi)+x*s*(1-zoom);
        const py=center+radius*(1-Math.cos(phi))+s*(y*(1-zoom)-7*Math.sin(Math.PI*ease(opening,.01,.37)));
        place(card,px,py,mix(size,1,zoom)+.017*Math.sin(Math.PI*ease(opening,.08,.35)),
          phi+r*(1-zoom),opening>.42?Math.round(100-10*Math.abs(offset)):j);
      }
    });
  }
  function render() {
    if(!base&&elapsed<1.1){
      content.hidden=true;
      c.clearRect(0,0,w,h);
      if(elapsed>=.56)backdrop();
      drawRainbow(c,w,h,elapsed);
      return;
    }
    if(elapsed<.785){camera(elapsed);content.hidden=true}
    else {
      content.hidden=false;
      if(!canvas.dataset.ready){
        backdrop();if(elapsed>=.985)canvas.dataset.ready='yes';
      }
      arrange();
    }
    const flash=ease(elapsed,.695,.78)*(1-ease(elapsed,.8,.985));
    if(flash){c.fillStyle='rgba(255,255,255,'+flash+')';c.fillRect(0,0,w,h)}
  }
  const ready=()=>!root.hidden&&elapsed>=3;
  let glossy=null;
  function clearGloss(){
    glossy?.classList.remove('gloss');
    glossy=null;
  }
  function reflect(e){
    if(e.pointerType!=='mouse'||e.buttons||drag||full||!ready()||position!==target)return;
    const card=e.target;
    if(!card.classList.contains('album-card'))return;
    if(glossy!==card){
      clearGloss();
      tangAudio.fx('hover');
      glossy=card;
      card.classList.add('gloss');
    }
    // Offsets are in the rotated card's own coordinates.
    if(!reduced.matches){
      card.style.setProperty('--glint-x',clamp(e.offsetX/(225*s))*100+'%');
      card.style.setProperty('--glint-y',clamp(e.offsetY/(300*s))*100+'%');
    }else{
      card.style.removeProperty('--glint-x');
      card.style.removeProperty('--glint-y');
    }
  }
  photos.addEventListener('pointerover',reflect);
  photos.addEventListener('pointermove',reflect);
  photos.addEventListener('pointerout',clearGloss);
  window.addEventListener('blur',clearGloss);
  function update(now) {
    frame=0;
    if(root.hidden)return;
    const dt=Math.min(70,Math.max(0,now-previous));
    previous=now;
    const before=elapsed,oldPhoto=Math.round(position);
    elapsed=reduced.matches?3.1:Math.min(3.1,elapsed+dt/1000);
    if(base&&before<.76&&elapsed>=.76)tangAudio.fx('flash');
    if(!base&&before<.32&&elapsed>=.32)tangAudio.fx('rainbow');
    if(before<1.92&&elapsed>=1.92)tangAudio.fx('fan');
    position=mix(position,target,reduced.matches?1:1-Math.exp(-dt/(drag?32:85)));
    if(ready()&&Math.round(position)!==oldPhoto)tangAudio.fx('slide',position>oldPhoto?1.12:.94);
    if(Math.abs(position-target)<.001)position=target;
    render();
    if(elapsed<3.1||position!==target)frame=requestAnimationFrame(update);
  }
  function move() {
    clearGloss();
    clearTimeout(snap);
    if(!frame){previous=performance.now();frame=requestAnimationFrame(update)}
  }
  function step(dir){target=Math.round(target)+dir;move()}
  function toggleFull(value){
    if(full!==value&&ready())tangAudio.fx('photo',value?1.15:.82);
    full=value;
    photos.classList.toggle('full',value);
    controls.textContent=value?'点击照片收起':'滚动或拖动浏览';
    position=target=Math.round(position);
    move();
  }
  function close() {
    clearGloss();
    clearTimeout(snap);cancelAnimationFrame(frame);
    drag=null;frame=0;root.hidden=true;
    onClose();
  }
  function enter(cameraPose) {
    tangAudio.fx(cameraPose?(reduced.matches?'flash':'camera'):'heart');
    if(!cards.length) {
      for(const [file,alt,focus] of items){
        const card=document.createElement('div'),img=new Image();
        card.className='album-card';
        img.draggable=false;img.alt=alt;img.src='gallery/'+file;
        card.hidden=true;
        if(focus)img.style.objectPosition=focus;
        img.onload=()=>{if(ready()&&full)arrange()};
        card.append(img);
        cards.push(card);photos.append(card);
      }
    }
    base=cameraPose;
    elapsed=reduced.matches?3.1:0;
    position=target=1;
    root.hidden=false;content.hidden=true;
    root.focus({preventScroll:true});
    toggleFull(false);
    resize();
  }
  back.addEventListener('click',close);
  root.querySelectorAll('.album-controls button').forEach((b,i)=>{
    b.addEventListener('click',()=>{if(ready())step(i?1:-1)});
  });
  root.addEventListener('wheel',e=>{
    if(!ready()||e.ctrlKey||drag)return;
    e.preventDefault();
    const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
    if(!d)return;
    target+=Math.max(-2,Math.min(2,d*(e.deltaMode?1/3:1/115)));
    move();snap=setTimeout(()=>step(0),150);
  },{passive:false});
  photos.addEventListener('pointerdown',e=>{
    if(!ready()||!e.isPrimary||e.button!==0)return;
    clearTimeout(snap);
    photos.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,last:e.clientX,time:e.timeStamp,speed:0,start:position,index:cards.indexOf(e.target),moved:false};
    target=position;
  });
  photos.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const delta=e.clientX-drag.x;
    if(Math.abs(delta)>5)drag.moved=true;
    if(!drag.moved)return;
    drag.speed=(e.clientX-drag.last)/Math.max(8,e.timeStamp-drag.time);
    drag.last=e.clientX;drag.time=e.timeStamp;
    target=drag.start-delta/gap;
    move();
  });
  function release(e) {
    if(drag?.id!==e.pointerId)return;
    const {moved,index,time,speed}=drag;
    drag=null;
    if(e.type==='pointerup'&&!moved){
      if(full||index===mod(Math.round(position)))return toggleFull(!full);
      if(index>=0)target=position+mod(index-position+n/2)-n/2;
    }else if(e.type==='pointerup'&&e.timeStamp-time<80){
      target-=Math.max(-2,Math.min(2,speed*.45));
    }
    step(0);
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])photos.addEventListener(type,release);
  window.addEventListener('keydown',e=>{
    if(root.hidden)return;
    if(e.target.closest('button')&&e.key===' ')return;
    if(e.key==='Escape'){e.preventDefault();if(full)toggleFull(false);else close();return}
    if(!ready())return;
    if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();step(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1);
    }else if(e.key===' '){e.preventDefault();toggleFull(!full)}
  });
  window.addEventListener('resize',resize);
  window.addEventListener('pageshow',resize);
  canvas.addEventListener('contextrestored',resize);
  return {enter};
}
