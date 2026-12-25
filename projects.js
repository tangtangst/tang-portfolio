// The covers are the two approved transparent ticket faces. A strip mesh
// bends each ticket on the same curve as its neighbours, including the turns.
function makeTicketRenderer(canvas,images) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  if(!gl) {
    // File previews and older phones without WebGL can still browse the ribbon.
    const ctx=canvas.getContext('2d');
    return (list,ratio)=>{
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for(const {type,points,alpha} of list) {
        const img=images[type];
        if(!img.naturalWidth) continue;
        ctx.globalAlpha=alpha;
        for(let i=0;i<points.length-1;i++) {
          const a=points[i],b=points[i+1];
          const dx=(b.x-a.x)*ratio, dy=(b.y-a.y)*ratio;
          const ax=(a.u+b.u)*ratio,ay=(a.v+b.v)*ratio;
          ctx.setTransform(dx,dy,ax,ay,a.x*ratio-ax/2,a.y*ratio-ay/2);
          ctx.drawImage(img,a.tex*img.width,0,(b.tex-a.tex)*img.width,img.height,0,0,1+.75/Math.max(1,Math.hypot(dx,dy)),1);
        }
      }
    };
  }
  const program=gl.createProgram();
  function shader(type,src) {
    const part=gl.createShader(type);
    gl.shaderSource(part,'#version 300 es\n'+src);
    gl.compileShader(part);
    if(!gl.getShaderParameter(part,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part));
    gl.attachShader(program,part);
    gl.deleteShader(part);
  }
  shader(gl.VERTEX_SHADER,`
    layout(location=0) in vec2 position;
    layout(location=1) in vec2 uv;
    layout(location=2) in float light;
    uniform vec2 resolution;
    out vec2 tex;
    out float brightness;
    void main(){
      gl_Position=vec4((position/resolution*2.-1.)*vec2(1.,-1.),0.,1.);
      tex=uv;
      brightness=light;
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    uniform sampler2D art;
    uniform float alpha;
    in vec2 tex;
    in float brightness;
    out vec4 color;
    void main(){
      vec4 c=texture(art,tex);
      color=vec4(c.rgb*brightness,c.a)*alpha;
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const resolution=gl.getUniformLocation(program,'resolution');
  const opacity=gl.getUniformLocation(program,'alpha');
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i===2?1:2,gl.FLOAT,false,20,i*8);
  }
  const textures=[];
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const anisotropic=gl.getExtension('EXT_texture_filter_anisotropic');
  const data=new Float32Array(10*100);
  return (list,ratio)=>{
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(resolution,canvas.width/ratio,canvas.height/ratio);
    for(const {type,points,alpha} of list){
      if(!images[type].naturalWidth) continue;
      if(!textures[type]) {
        textures[type]=gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,textures[type]);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[type]);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
        if(anisotropic) gl.texParameterf(gl.TEXTURE_2D,anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,4);
      }
      gl.bindTexture(gl.TEXTURE_2D,textures[type]);
      gl.uniform1f(opacity,alpha);
      let k=0;
      for(let j=0;j<points.length;j++) {
        const p=points[j];
        for(const sign of [-1,1]){
          data[k++]=p.x+sign*p.u;data[k++]=p.y+sign*p.v;
          data[k++]=p.tex;data[k++]=(sign+1)/2;
          data[k++]=p.light;
        }
      }
      gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,k),gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,points.length*2);
    }
  };
}

function makeProjects(home,orbit,onExit) {
  const page=document.querySelector('.projects');
  const sky=page.querySelector('.work-sky');
  const ctx=sky.getContext('2d');
  const canvas=page.querySelector('.ribbon');
  const details=makeDetails(collapse);
  const tabs=[...page.querySelectorAll('.choose')];
  const status=page.querySelector('[role=status]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.min(1,Math.max(0,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  const ease=(t,a,b)=>smooth(clamp((t-a)/(b-a)));
  const index=n=>((Math.round(n)%2)+2)%2;
  const blue='#2488ee';
  const pictures=ticketArt.map(src=>{const image=new Image();image.src=src;return image});
  let drawTickets;
  let width,height,ratio,sx,sy,narrow;
  let elapsed=0,last=0,frame=0,active=false,ready=false;
  let pos=0,target=0,selected=null,zoom=0,opening=false;
  let pointer=null,drag=null,items=[],current=-1,snapTimer;
  const enterEnd=4.48;
  // A cubic rail in ticket units. Each knot records the projected centre,
  // half-height vector and depth. The near arc passes above the two far arcs.
  const knots=[
    [-11,64,814,1,49,-.2],[-9.5,104,611,0,52,-.3],
    [-8.5,157,524,2,50,-.5],[-7.5,230,470,3,43,-.7],
    [-6.5,323,433,3,40,-.87],[-5.5,425,413,2,37,-1],
    [-4.5,542,399,1,36,-1],[-3.5,671,395,0,40,-.85],
    [-2.5,801,393,-1,48,-.52],[-1.9,868,389,-1,55,-.23],
    [-1.64,884,377,-1,58,0],[-1.42,875,351,-2,66,.21],
    [-1,820,318,-5,79,.47],[-.5,685,278,-10,97,.84],
    [0,500,226,-14,109,1],[.5,316,181,-10,101,.84],
    [1,178,154,-5,87,.49],[1.4,123,142,-1,72,.20],
    [1.62,116,138,0,61,0],[1.95,132,133,1,55,-.23],
    [2.5,188,131,1,47,-.52],[3.5,309,129,1,39,-.85],
    [4.5,437,115,1,37,-1],[5.5,554,90,1,37,-.94],
    [6.5,655,52,1,41,-.80],[7.5,734,-4,1,45,-.63],
    [8.5,789,-91,1,48,-.4],[10,819,-260,0,50,-.3]
  ];
  function rail(t) {
    let i=0;
    while(i<knots.length-2&&knots[i+1][0]<t) i++;
    const a=knots[i],b=knots[i+1],prev=knots[i-1]||a,next=knots[i+2]||b;
    const d=b[0]-a[0],u=clamp((t-a[0])/d);
    function get(j){
      const l=(b[j]-prev[j])/(b[0]-prev[0]),r=(next[j]-a[j])/(next[0]-a[0]);
      return mix(a[j],b[j],smooth(u))+u*(1-u)*d*((1-u)*l-u*r);
    }
    const z=get(5);
    const face=ease(z,.1,.85);
    // The phone layout uses more vertical space on the far turns. Reduce
    // the pitch under the front label so that its type stays legible.
    const pitch=mix(sy,sx,narrow*face*.8);
    return {x:width/2+(get(1)-500)*sx,y:height*(.50+.045*narrow)+(get(2)-245)*pitch,
      u:get(3)*sx*(1+.65*narrow),v:get(4)*sx,z,light:.95+.05*z};
  }
  function size() {
    width=page.clientWidth;height=page.clientHeight;
    if(!width||!height)return;
    ratio=Math.max(1,Math.min(devicePixelRatio||1,Math.sqrt(12500000/(width*height))));
    for(const c of [canvas,sky]) {
      c.width=Math.round(width*ratio);c.height=Math.round(height*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    narrow=clamp((1.35-width/height)*1.2);
    sx=Math.min(width*(1+narrow*.76)/1000,height/525);
    sy=mix(sx,height/555,.48+narrow*.33);
    if(active) schedule();
  }
  function wipe(t) {
    // The tips pop up together. The right ear flicks out and springs back
    // before the entire head rises over the current live homepage.
    const pop=1-Math.pow(1-clamp(t/.15),3);
    const lift=clamp((t-.94)/.17);
    const flick=ease(t,.28,.46)-ease(t,.71,.87);
    const rebound=Math.sin(ease(t,.82,.97)*Math.PI);
    ctx.save();
    ctx.scale(width/1000,height/565);
    ctx.translate(500,592-213*pop-960*lift*lift);
    ctx.fillStyle=blue;
    for(const side of [-1,1]) {
      ctx.save();
      ctx.scale(side,1);
      ctx.translate(177,334);
      ctx.rotate(.285+(side===1 ? .40*flick-.19*rebound:0));
      ctx.beginPath();ctx.ellipse(0,-117,90,231,0,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(-800,1300);ctx.lineTo(-800,694);
    ctx.bezierCurveTo(-648,456,-337,475,-277,318);
    ctx.lineTo(-125,303);ctx.quadraticCurveTo(-117,354,-73,354);
    ctx.lineTo(73,354);ctx.quadraticCurveTo(117,354,125,303);
    ctx.lineTo(277,318);ctx.bezierCurveTo(337,475,648,456,800,694);
    ctx.lineTo(800,1300);ctx.closePath();ctx.fill();
    ctx.restore();
  }
  function lettering(word,x,baseline,w,h,t,color) {
    ctx.save();
    ctx.font='900 120px "Arial Black",Arial,sans-serif';
    ctx.lineJoin='round';ctx.lineWidth=4;ctx.fillStyle=ctx.strokeStyle=color;
    const total=ctx.measureText(word).width;
    ctx.beginPath();ctx.rect(0,baseline-h*1.5,width,1.54*h);ctx.clip();
    ctx.translate(x,baseline);ctx.scale(w/total,h/88);
    let start=0;
    for(let i=0;i<word.length;i++){
      const p=clamp((t-i*.018)/.148);
      const span=ctx.measureText(word[i]).width;
      ctx.save();
      ctx.translate(start+span/2,110*(1-p)**2-5*Math.sin(p*Math.PI));
      ctx.rotate(.27*(1-p));
      ctx.fillText(word[i],-span/2,0);ctx.strokeText(word[i],-span/2,0);
      ctx.restore();
      start+=span;
    }
    ctx.restore();
  }
  function background(t) {
    ctx.clearRect(0,0,width,height);
    if(t<1.14){wipe(t);return}
    ctx.fillStyle=blue;ctx.fillRect(0,0,width,height);
    ctx.save();
    ctx.translate(width/2,0);
    ctx.scale(width*.92/1000,height*1.4/1000);
    ctx.globalAlpha=.118*ease(t,1.14,1.38);
    ctx.fillStyle='white';ctx.fill(orbit.bunnyBackdrop);
    ctx.restore();
    const y=height*(.202+.015*narrow),h=Math.min(width*.11,height*.109);
    const w=Math.min(width,1.96*height);
    lettering('SELECTED',.038*width,y+h,w*(.60+.19*narrow),h,t-1.135,'#63b1fc');
    lettering('WORKS',-.016*width,y+h*2.96,w*(.739+.088*narrow),h*1.62,t-1.166,'white');
    ctx.globalAlpha=ease(t,1.29,1.56);
    ctx.fillStyle='#ffffff50';ctx.font='900 '+h*(.78-.16*narrow)+'px Arial';
    ctx.fillText('(02)',w*(.73+.092*narrow),y+h*2.24);
    ctx.globalAlpha=1;
  }

  // One leading ticket feeds the ribbon from below; slow down as the
  // second turn clears the heading. Positions are measured in ticket widths.
  const feed=[[1.27,-10.7],[1.43,-5.64],[1.66,-3.08],[1.86,-2.10],
    [2,-.66],[2.11,.34],[2.24,1.14],[2.56,2.64],[2.96,4],[3.51,5.96],
    [4,7.12],[4.48,8]];
  function introPosition(t) {
    let i=0;
    while(i<feed.length-2&&feed[i+1][0]<t)i++;
    const a=feed[i],b=feed[i+1],l=feed[i-1]||a,r=feed[i+2]||b;
    const d=b[0]-a[0],u=clamp((t-a[0])/d);
    const m=(b[1]-l[1])/(b[0]-l[0]),n=b===r?0:(r[1]-a[1])/(r[0]-a[0]);
    return mix(a[1],b[1],smooth(u))+u*(1-u)*d*((1-u)*m-u*n);
  }
  function hit(x,y) {
    for(let j=items.length-1;j>=0;j--){
      const {id,points}=items[j];
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];
        const det=(b.x-a.x)*a.v-(b.y-a.y)*a.u;
        if(Math.abs(det)<.0001)continue;
        const u=((x-a.x)*a.v-(y-a.y)*a.u)/det;
        const v=((b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x))/det;
        if(u>=-.02&&u<=1.02&&Math.abs(v)<1.04)return id;
      }
    }
    return null;
  }
  let lastHovered=null;
  function mesh() {
    items=[];
    const first=ready?Math.floor(pos)-9:Math.max(0,Math.floor(pos)-9);
    for(let id=first;id<=Math.ceil(pos)+11;id++){
      const center=pos-id;
      if(center>9||center< -11.5)continue;
      const isSelected=selected===id;
      if(isSelected&&opening&&zoom===1)continue;
      const amount=isSelected?smooth(zoom):0;
      const wide=Math.min(width*.90,height*.95);
      const cuts=[0,1];
      // Split the mesh at both tangents so depth sorting remains correct
      // even while a single ticket is wrapped around an end of the ribbon.
      if(!amount) for(const tangent of [-1.64,1.62]){
        const u=center+.5-tangent;
        if(u>0&&u<1)cuts.splice(1,0,u);
      }
      for(let part=1;part<cuts.length;part++){
        const left=cuts[part-1],right=cuts[part];
        const points=[], count=Math.max(3,Math.ceil((right-left)*(Math.abs(center)<2.3?48:22)));
        const mid=rail(center+.5-(left+right)/2);
        for(let j=0;j<=count;j++){
          const u=mix(left,right,j/count);
          const p=rail(center+(.5-u)*.995);
          if(amount){
            p.x=mix(p.x,width/2+(u-.5)*wide,amount);
            p.y=mix(p.y,height*.49,amount);
            p.u*=1-amount;p.v=mix(p.v,wide*.296,amount);
            p.light=mix(p.light,1,amount);
          }
          p.tex=u;
          points.push(p);
        }
        items.push({id,points,type:index(id),z:isSelected?2:mid.z,alpha:isSelected?1:1-.53*zoom});
      }
    }
    items.sort((a,b)=>a.z-b.z);
    drawTickets(items,ratio);
    const hovered=pointer&&ready&&!drag&&selected===null ? hit(pointer.x,pointer.y):null;
    if(hovered!==null&&hovered!==lastHovered&&pos===target)tangAudio.fx('hover');
    lastHovered=hovered;
    if(hovered!==null) {
      const label='0'+(index(hovered)+1)+'   '+(index(hovered)?'超甜 APP 改版':'菜鸟双十一运营活动')+'  ↗';
      const hint=page.querySelector('.work-hint');
      hint.textContent=label;
      hint.hidden=false;
      hint.style.left=Math.max(4,Math.min(width-hint.offsetWidth-6,pointer.x+17))+'px';
      hint.style.top=Math.min(height-hint.offsetHeight-10,pointer.y+19)+'px';
    } else page.querySelector('.work-hint').hidden=true;
    const which=elapsed<2.08 ? 0 : index(selected??pos);
    if(which!==current){
      current=which;
      tabs.forEach((el,i)=>el.setAttribute('aria-current',String(i===which)));
      if(ready)status.textContent=tabs[which].innerText;
    }
  }
  function schedule() {
    if(!frame&&active) frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    const dt=last?Math.max(0,Math.min(now-last,65)):0;
    last=now;
    if(!ready){
      const before=elapsed;
      elapsed=reduced.matches?enterEnd:Math.min(enterEnd,elapsed+dt/1000);
      if(before<.3&&elapsed>=.3&&!reduced.matches)tangAudio.fx('earFlick');
      if(before<1.27&&elapsed>=1.27&&!reduced.matches)tangAudio.fx('ticketIn');
      pos=target=introPosition(elapsed);
      if(elapsed>=1.14)page.classList.add('ready');
      if(elapsed>=enterEnd)ready=true;
    }
    const blend=reduced.matches?1:1-Math.exp(-dt/(drag?40:115));
    pos=mix(pos,target,blend);
    if(Math.abs(target-pos)<.0003)pos=target;
    const goal=opening?1:0;
    if(zoom!==goal)zoom=reduced.matches?goal:clamp(zoom+(opening?1:-1)*dt/(opening?240:358));
    if(!zoom&&!opening) selected=null;
    background(elapsed);
    if(elapsed>=1.27){
      mesh();
      page.classList.add('tickets-visible');
    }
    if(opening&&zoom===1)details.start(reduced.matches);
    if(!ready||pos!==target||zoom!==goal)schedule();
    else last=0;
  }
  function interact() {
    if(!active||opening||elapsed<2.05)return false;
    if(!ready){
      ready=true;
      elapsed=enterEnd;
      target=pos;
    }
    clearTimeout(snapTimer);
    return true;
  }
  function choose(id) {
    if(!interact())return;
    if(id!==target)tangAudio.fx('ticket',id>target?1.06:.95);
    canvas.focus({preventScroll:true});
    target=id;
    schedule();
  }
  function expand(id) {
    if(id===null||!interact())return;
    tangAudio.stop();
    tangAudio.fx('flip');
    pointer=null;
    selected=id;
    opening=true;
    // Hold the clicked ticket's position while it uncurves and comes forward.
    target=pos;
    details.prepare(index(id));
    page.classList.add('expanded');
    page.inert=true;
    status.textContent='正在打开 '+tabs[index(id)].innerText;
    schedule();
  }
  function collapse() {
    tangAudio.background();
    tangAudio.fx('back');
    details.hide();
    opening=false;
    page.inert=false;
    pos=target=selected??Math.round(pos);
    zoom=0;
    selected=null;
    last=0;
    page.classList.remove('expanded');
    canvas.focus({preventScroll:true});
    schedule();
  }
  function step(dir){
    if(!interact())return;
    choose(Math.round(target)+dir);
  }
  function snap(delay) {
    clearTimeout(snapTimer);
    snapTimer=setTimeout(()=>{target=Math.round(target);schedule()},delay);
  }
  function enter() {
    if(active)return;
    tangAudio.fx('work');
    lastHovered=null;
    active=true;
    last=elapsed=zoom=0;
    pos=target=-10.7;
    selected=pointer=drag=null;
    ready=opening=false;
    items=[];
    current=-1;
    page.hidden=false;
    home.inert=true;
    if(!drawTickets)drawTickets=makeTicketRenderer(canvas,pictures);
    size();
    // Start the bunny wipe with an empty ribbon, including on repeat visits.
    drawTickets([],ratio);
    canvas.focus({preventScroll:true});
    status.textContent='进入项目介绍。上下滚动浏览，按回车打开作品，按 Esc 返回。';
    for(const img of pictures) img.decode().then(schedule).catch(()=>{status.textContent='票券图片加载失败'});
    schedule();
  }
  function exit(){
    if(!active)return;
    clearTimeout(snapTimer);
    cancelAnimationFrame(frame);frame=0;active=false;
    page.classList.remove('ready','expanded','tickets-visible');
    drawTickets([],ratio);
    ctx.clearRect(0,0,width,height);
    page.hidden=true;
    page.querySelector('.work-hint').hidden=true;
    home.inert=false;
    onExit();
  }
  tabs.forEach((tab,i)=>tab.addEventListener('click',()=>{
    const n=Math.round(pos);
    if(index(n)===i&&ready&&Math.abs(pos-n)<.05)expand(n);
    else choose(index(n)===i?n:n+1);
  }));
  page.querySelectorAll('.steps button').forEach((b,i)=>b.onclick=()=>step(i?1:-1));
  page.querySelectorAll('.back-home').forEach(b=>b.onclick=exit);
  page.addEventListener('wheel',e=>{
    if(e.ctrlKey)return;
    e.preventDefault();
    if(!interact()||drag)return;
    const delta=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;
    if(!delta)return;
    const units=e.deltaMode===1?delta/3:e.deltaMode===2?Math.sign(delta):delta/110;
    tangAudio.fx('ticket',units>0?1.06:.95);
    target+=Math.max(-2,Math.min(2,units));
    snap(155);schedule();
  },{passive:false});
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!interact())return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,base:pos,id:hit(e.clientX,e.clientY),moved:false};
    target=pos;
    schedule();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    if(drag){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(Math.hypot(dx,dy)>6)drag.moved=true;
      if(drag.moved&&!opening){
        const next=drag.base-(Math.abs(dy)>Math.abs(dx)?dy:dx)/Math.max(100,Math.min(width*.24,height*.27));
        if(Math.abs(next-target)>.002)tangAudio.fx('ticket',next>target?1.06:.95);
        target=next;
      }
    }else if(e.pointerType==='mouse')pointer={x:e.clientX,y:e.clientY};
    schedule();
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag||!e.isPrimary)return;
    const {id,moved}=drag;
    drag=null;
    if(!moved&&id!==null)expand(id);
    else snap(0);
    schedule();
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;snap(0)});
  canvas.addEventListener('pointerleave',()=>{pointer=null;schedule()});
  window.addEventListener('keydown',e=>{
    if(!active)return;
    if(opening&&e.key!=='Escape')return;
    if(e.key==='Escape')opening?collapse():exit();
    else if(['ArrowDown','ArrowRight','PageDown'].includes(e.key))step(1);
    else if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key))step(-1);
    else if(e.target===canvas&&(e.key==='Enter'||e.key===' '))expand(Math.round(pos));
    else return;
    e.preventDefault();
  });
  function refresh(){
    if(!active||document.hidden)return;
    last=0;
    size();
  }
  window.addEventListener('resize',refresh);
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);
  canvas.addEventListener('webglcontextlost',event=>event.preventDefault());
  canvas.addEventListener('webglcontextrestored',()=>{
    drawTickets=makeTicketRenderer(canvas,pictures);
    refresh();
  });
  return {enter};
}
