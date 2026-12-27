// Start before the large artwork scripts, then hand off to the original entry once.
const finishWelcome=(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(['#home','#works','#gallery','#about','#beat'].includes(location.hash))return next=>next();
  tangAudio.play('title');
  if(reduced.matches)return next=>next();

  const canvas=document.createElement('canvas');
  canvas.className='welcome';
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','正在加载 TANG 的个人作品集');
  document.body.append(canvas);
  const ctx=canvas.getContext('2d');
  let elapsed=0,last=null,ready=null;

  const pink='#ef78ae',pale='#ffdbed',blue='#3197e4',paper='#fcfcfc';
  const clamp=v=>Math.min(1,Math.max(0,v));
  function ease(t,a,b){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
  // The slab lettering uses one continuous, level fill across all seven letters.
  const word=new Path2D();
  function glyph(x,d){word.addPath(new Path2D(d),new DOMMatrix().translate(x,0))}
  const E='M0 2H87V36H66V34Q66 25 57 25H46V42H66V53H46V71H57Q66 71 66 62V60H87V94H0V71Q10 71 10 65V31Q10 25 0 25Z';
  glyph(0,'M0 2H51V25Q44 25 46 33L55 62L63 35Q64 25 56 25V2H104V25Q96 25 98 33L106 62L115 32Q118 25 108 25V2H144V25Q135 25 132 37L112 94H84L72 61L61 94H33L12 35Q9 25 0 25Z');
  glyph(146,E);
  glyph(237,'M0 2H56V25Q46 25 46 32V71H56Q67 71 67 61V56H89V94H0V71Q10 71 10 65V31Q10 25 0 25Z');
  glyph(330,'M89 2V36H67Q66 21 54 21C44 21 41 30 41 48S44 75 55 75Q68 75 69 57H91Q91 96 47 96C16 96 0 79 0 48Q0 0 46 0Q59 0 69 7V2Z');
  glyph(427,'M53.5 0C88 0 107 18 107 48S88 96 53.5 96S0 78 0 48S19 0 53.5 0ZM53.5 21C43 21 41 30 41 48S43 75 53.5 75S66 66 66 48S64 21 53.5 21Z');
  glyph(538,'M0 2H58L72 44L85 2H142V25Q132 25 132 31V65Q132 71 142 71V94H88V71Q97 71 97 65V29L76 94H52L31 30V65Q31 71 40 71V94H0V71Q10 71 10 65V31Q10 25 0 25Z');
  glyph(684,E);
  const keyframes=[[0,0],[.04,1],[.29,19],[.54,60],[.79,84],[1.04,100]];
  function progress(t){
    for(let i=1;i<keyframes.length;i++){
      const [a,x]=keyframes[i-1],[b,y]=keyframes[i];
      if(t<=b)return Math.round(x+(y-x)*clamp((t-a)/(b-a)));
    }
    return 100;
  }
  function loader(c,t,w,h){
    const size=Math.min(w/960,h/370);
    const corners=Math.min(size*1.55,Math.max(size,Math.min(h/560,w/630)));
    const p=progress(t);
    c.save();c.translate(w/2,h/2);c.scale(size*888/771,size*888/771);c.translate(-385.5,-48);
    c.globalAlpha=ease(t,0,.14);
    c.fillStyle=pale;c.fill(word,'evenodd');
    c.clip(word,'evenodd');c.fillStyle=pink;c.fillRect(-1,96*(1-p/100),774,98);c.restore();
    c.save();
    c.translate(w-35*size,h-34*corners);
    c.scale(corners,corners);
    c.fillStyle=pink;c.textAlign='right';c.textBaseline='alphabetic';
    c.font='900 98px "Arial Black","Segoe UI",Arial,sans-serif';c.fillText(String(p),-39,0);
    c.font='900 36px "Arial Black","Segoe UI",Arial,sans-serif';c.fillText('%',0,-48);c.restore();
    const labelScale=Math.min(w/390,Math.max(corners,1));
    c.save();c.translate(39*size,h-34*corners-4*labelScale);c.scale(labelScale,labelScale);c.fillStyle=blue;
    c.textAlign='left';c.font='bold 9px Arial,sans-serif';c.letterSpacing='1.45px';
    c.fillText('TANG  —  PORTFOLIO',12,4);
    c.fillStyle='#ffc43d';c.beginPath();
    for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,r=i%2?3:6.5;c.lineTo(r*Math.cos(a),r*Math.sin(a))}
    c.fill();c.restore();
  }
  // Measured per-cell lightness at 30 fps in the supplied recording, starting at 4.03s.
  // Each row of samples is one frame in scan order, with 13 columns and 7 rows.
  const mosaic=[
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,0,4,0,0,0,0,0,0,0,0,7,0,0,10,0,4,0,0,0,0,0,0,0,0,5,4,7,4,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,0,4,0,0,0,0,0,0,0,0,7,0,0,10,0,4,0,0,0,0,0,0,0,0,5,4,7,4,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,0,0,0,0,0,0,0,4,4,2,0,0,19,8,15,0,0,0,0,0,0,0,4,23,7,8,34,7,15,8,0,0,0,0,0,0,4,21,18,24,16,13,0,4,0,0,0,0,0,0,0,0,6,9,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,4,0,0,0,0,7,0,0,0,0,0,0,0,0,0,5,2,14,0,2,0,0,4,0,0,16,16,11,0,8,55,30,45,5,0,0,0,0,0,0,14,61,23,30,74,23,46,26,5,5,0,0,5,0,16,58,51,63,48,40,0,15,5,2,0,5,4,9,10,7,23,31,11,0,4,0,0,0,0,0,7,2,9,0,0,0,0,0,0],
    [7,0,14,0,8,7,2,22,8,0,0,0,2,0,0,8,0,21,11,43,6,11,5,8,15,2,2,49,49,35,5,29,85,71,80,19,0,0,2,0,5,0,44,88,60,69,93,60,81,65,20,21,0,5,21,5,47,87,84,90,82,78,2,46,19,11,0,18,16,31,35,22,61,72,37,4,15,0,0,9,0,4,24,13,32,9,4,5,0,0,0],
    [22,0,44,8,25,22,11,58,30,8,0,0,10,0,2,26,5,56,37,80,23,38,18,29,47,13,11,82,82,74,21,69,96,92,95,53,6,2,13,4,20,9,80,98,88,92,100,88,96,90,55,56,0,19,56,19,82,97,96,98,96,95,11,81,53,35,8,54,50,72,74,60,89,93,76,15,45,0,10,31,0,15,65,44,73,31,16,21,9,0,0],
    [59,0,81,29,64,59,37,87,70,30,2,4,34,0,11,66,20,86,76,95,60,77,52,69,83,42,37,96,96,93,58,92,100,100,100,85,21,13,40,16,56,34,95,100,98,100,100,98,100,98,85,86,10,53,86,53,95,100,100,100,100,100,39,95,84,74,26,85,82,91,93,86,98,98,93,45,80,9,34,70,9,45,88,80,91,70,48,56,31,0,0],
    [87,9,95,69,90,87,75,98,92,71,11,14,74,9,35,91,56,97,93,100,88,95,85,92,96,78,75,100,100,100,87,100,100,100,100,96,58,41,78,47,85,73,100,100,100,100,100,100,100,100,97,97,33,84,96,85,100,100,100,100,100,100,77,100,96,93,65,96,96,98,98,97,100,100,100,80,95,31,73,91,31,81,98,95,100,91,83,86,72,9,8],
    [98,30,100,91,98,98,93,100,100,92,38,44,92,31,74,98,86,100,100,100,98,100,96,100,100,95,93,100,100,100,97,100,100,100,100,100,87,79,95,81,97,93,100,100,100,100,100,100,100,100,100,100,73,96,100,96,100,100,100,100,100,100,94,100,100,100,90,100,100,100,100,100,100,100,100,95,100,71,92,100,72,96,100,100,100,100,96,97,91,30,28],
    [100,70,100,100,100,100,100,100,100,100,77,81,100,72,93,100,97,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,98,95,100,96,100,100,100,100,100,100,100,100,100,100,100,100,92,100,100,100,100,100,100,100,100,100,100,100,100,100,98,100,100,100,100,100,100,100,100,100,100,91,100,100,91,100,100,100,100,100,100,100,100,70,69],
    [100,92,100,100,100,100,100,100,100,100,93,95,100,93,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,98,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,98,100,100,100,100,100,100,100,100,100,100,100,92,92],
    [100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]
  ];
  function wipe(c,t){
    const phase=Math.max(0,t*30+1),f=Math.floor(phase);
    if(f>=mosaic.length)return;
    c.save();c.resetTransform();
    const w=c.canvas.width,h=c.canvas.height;
    // Rotate the same grid on portrait screens to keep the pixels nearly square.
    if(h>w)c.setTransform(0,1,-1,0,w,0);
    const width=Math.max(w,h),height=Math.min(w,h);
    const opacity=i=>1-((mosaic[f-1]?.[i]||0)*(1-phase+f)+mosaic[f][i]*(phase-f))/100;
    c.fillStyle=pink;
    for(let i=0;i<91;i++){
      const row=Math.floor(i/13),col=i%13;
      const x=Math.round(col*width/13),y=Math.round(row*height/7);
      const dx=Math.round((col+1)*width/13)-x,dy=Math.round((row+1)*height/7)-y;
      const a=opacity(i);
      c.globalAlpha=a;
      c.fillRect(x,y,dx,dy);
      // A fine lip only while adjoining tiles are clearing.
      if(col){c.globalAlpha=.37*a*opacity(i-1);c.fillRect(x,y,Math.round(dx*.044),dy)}
      if(row){c.globalAlpha=.37*a*opacity(i-13);c.fillRect(x,y,dx,Math.round(dy*.038))}
    }
    c.restore();
  }

  function paint(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio||1,Math.sqrt(16000000/(w*h)));
    const pw=Math.round(w*ratio),ph=Math.round(h*ratio);
    if(canvas.width!==pw||canvas.height!==ph){
      canvas.width=pw;
      canvas.height=ph;
    }
    ctx.setTransform(pw/w,0,0,ph/h,0,0);
    ctx.fillStyle=paper;
    ctx.fillRect(0,0,w,h);
    if(elapsed<1.5)loader(ctx,elapsed,w,h);
    else wipe(ctx,elapsed-1.57);
  }
  function visibility(){last=null}
  function frame(now){
    const before=elapsed;
    if(last!==null&&!document.hidden)elapsed+=Math.min(.05,(now-last)/1000);
    last=now;
    // Do not signal completion until the opening scene is ready.
    if(!ready)elapsed=Math.min(elapsed,1);
    // Discard a blocked loading cue when the WELCOME screen wipes away.
    if(before<1.57&&elapsed>=1.57)tangAudio.stopAccent();
    if(ready&&(elapsed>=2||reduced.matches)){
      tangAudio.stopAccent();
      canvas.remove();
      ready();
      return;
    }
    paint();
    requestAnimationFrame(frame);
  }
  function begin(){
    elapsed=0;
    last=null;
    paint();
    tangAudio.accent('fill');
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange',visibility);
  begin();
  return next=>{ready=next};
})();
