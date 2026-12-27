// The home canvas draws these between the sky and the title. A single clock
// drives the poses and their audio cues, even when the pointer is stationary.
function makeHolidaySky(theme){
  const spring=theme==='spring';
  // Align the bloom with the first pop, then let the falling sparks follow the reverb.
  const liftTime=.67, fadeTime=1.68;
  const duration=spring ? liftTime+fadeTime : 4.14;
  const cues=spring?[[0,'firework']]:[[.39,'sleigh'],[2.88,'sleighExit']];
  const voices=new Set();
  let timer,origin=0,t=-1,cue=0,side=1,altitude=0;
  const santa=new Image(),deer=new Image();
  if(!spring){
    santa.src='skins/santa.svg';
    deer.src='skins/deer.svg';
  }
  function start(wake){
    function launch(){
      if(document.hidden)return;
      if(!spring && !(santa.naturalWidth && deer.naturalWidth)){
        timer=setTimeout(launch,500);
        return;
      }
      t=cue=0;
      origin=performance.now();
      altitude=Math.random();
      wake();
      timer=setTimeout(launch,spring?5000+Math.random()*5000:14000+Math.random()*6000);
    }
    side=1;
    timer=setTimeout(launch,spring?660:900);
  }
  function stop(){
    clearTimeout(timer);
    t=-1;
    for(const source of voices)source.stop();
    voices.clear();
  }
  function advance(now){
    if(t<0)return false;
    t=Math.max(0,(now-origin)/1000);
    while(cue<cues.length && t>=cues[cue][0]){
      const [at,name]=cues[cue++];
      if(t-at<.15)tangAudio.fx(name,1,voices);
    }
    if(t>=duration){
      t=-1;
      side=Math.random()<.75?-side:side;
    }
    return true;
  }
  const cream='#fff9e9',gold='#ffdc60',red='#ff4f69';
  const clamp=x=>Math.max(0,Math.min(1,x));
  function smooth(x){
    const u=clamp(x);
    return u*u*(3-2*u);
  }
  const ray=new Path2D('M0-12 Q1-2 10 0 Q1 1 0 12 Q-1 1-10 0 Q-1-2 0-12Z');
  function shine(c,x,y,r,color){
    if(r<=0)return;
    c.save();
    c.translate(x,y);
    c.rotate(.12);
    c.scale(r/10,r/10);
    c.fillStyle=color;
    c.fill(ray);
    c.restore();
  }
  function curve(c,x,y,cx,cy,ex,ey,color,weight){
    c.beginPath();
    c.moveTo(x,y);
    c.quadraticCurveTo(cx,cy,ex,ey);
    c.lineWidth=weight;
    c.strokeStyle=color;
    c.stroke();
  }
  function firework(c,w,h,s){
    // Bound the burst by the outside edge of the nearest swaying lantern.
    const anchor=Math.min(.188*w,w/2-s*244);
    const room=anchor-65*Math.min(s*.54,anchor/66);
    const u=Math.min(w/1600,h/960,room/227);
    const cx=room*(.49+.12*altitude);
    const cy=Math.max((h<=520?39:64)+96*u,h*(.145+.04*altitude));
    c.translate(side===1?cx:w-cx,cy);
    c.scale(side*u,u);
    const opacity=c.globalAlpha;
    if(t<liftTime+.21){
      const trail=1-smooth((t-liftTime)/.21);
      c.globalAlpha=opacity*trail;
      const x=p=>-39+77*p-38*p*p;
      const y=p=>231*(1-p)*(1-.27*p);
      const head=clamp(t/liftTime);
      for(let n=0;n<21;n++){
        const p=clamp(head-n*.034*trail);
        if(!p)break;
        const q=clamp(p-.04);
        curve(c,x(q),y(q),x((p+q)/2),y((p+q)/2),x(p),y(p),n<8?gold:cream,4.2-.18*n);
      }
      for(let n=1;n<=5;n++){
        const p=t/liftTime-n*.117;
        if(p>0 && p<1)shine(c,x(p)+(n%2?1:-1)*12,y(p),7-n*.7,n%2?cream:gold);
      }
      shine(c,x(head),y(head),14,cream);
      shine(c,x(head),y(head),9,gold);
    }
    if(t<liftTime)return;
    const age=t-liftTime, open=1-(1-clamp(age/.39))**3;
    const fall=clamp((age-.25)/(fadeTime-.25));
    shine(c,0,0,15*(1-smooth(age/.48)),cream);
    shine(c,0,0,9*(1-smooth(age/.48)),gold);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8+.11, dx=Math.cos(a),dy=Math.sin(a);
      const long=j%2===0;
      const radius=((long?76:57)+5*Math.cos(a*5))*open+17*fall;
      const length=(long?32:21)*open*(1-.93*fall);
      const color=long?(j%4===0?gold:cream):red;
      const fade=1-smooth((age-.60-.14*Math.sin(a*3))/(fadeTime-.74));
      c.globalAlpha=opacity*fade;
      const x=dx*radius,y=dy*radius+14*open+43*fall*fall;
      const sx=x-dx*length,sy=y-dy*length-(10+4*fall)*open;
      curve(c,sx,sy,(sx+x)/2,(sy+y)/2-4*open,x,y,color,(long?5.6:4.8)*(1-.69*fall));
      if(long)shine(c,x+dx*12,y+dy*12+5,(5.4+1.5*Math.sin(17*age+j))*open,j%4===0?cream:gold);
      c.globalAlpha*=1-smooth((age-.21)/.27);
      curve(c,dx*17*open,dy*17*open,dx*21*open,dy*21*open,
        dx*(long?32:25)*open,dy*(long?32:25)*open+1,long?red:cream,3.6);
    }
  }

  const streak=new Path2D('M-222 142Q-102 141 10 127Q-80 145-222 142M-118 121Q-57 120 16 111Q-45 124-118 121');
  const dust=[[-13,108,9],[-39,145,6],[-70,129,8],[-116,152,8],[-139,120,6],[-196,144,4],[-241,128,5],[-39,88,4]];
  function flight(c,w,h){
    const phase=t*10.7;
    const u=Math.min(w/1600,h/960);
    const x=w*(.3125*t-.18);
    const top=Math.max(.086*h,h<=520?46:Math.max(64,.02*h+44));
    const y=top+(.289*h-top)*(1-smooth((t-.2)/2.65))+u*5*Math.sin(phase-.8);
    const scale=u*(.79+.07*smooth(t/.9));
    c.translate(x,y);
    c.rotate(-.075-.133*Math.sin(Math.min(Math.PI,t*1.28))+.106*smooth((t-2.1)/1.05)+.018*Math.sin(phase-.7));
    c.scale(scale,scale);
    c.fillStyle='#fff8d9';
    c.fill(streak);
    dust.forEach(([x,y,r],i)=>{
      const life=(t*1.48+i*.319)%1;
      shine(c,x-35*life,y+6*Math.sin(phase+i),r*Math.sin(life*Math.PI),i%3?cream:gold);
    });
    const bob=6*Math.sin(phase);
    const stride=Math.cos(phase);
    curve(c,133,76,183,80+bob*.65,252,55+bob,'#fffdf4',7);
    curve(c,133,76,183,80+bob*.65,252,55+bob,'#d62c53',3);
    c.drawImage(santa,-7,-9,173,150);
    c.translate(0,bob);
    function leg(x,y,px,py,hx,hy,outline,far){
      curve(c,x,y,px,py,hx,hy,outline?'white':far?'#af6146':'#ee9956',outline?18:12);
      if(!outline)curve(c,hx,hy,hx,hy,hx+(hx>x?2:-2),hy+1,far?'#66414a':'#774649',12);
    }
    function legs(outline,far){
      const extension=(far?1-stride:1+stride)*.5;
      const offset=far?-4:3;
      leg(222+offset,82,208+offset,94-7*extension,204+offset-18*extension,106-21*extension,outline,far);
      leg(252+offset,82,267+offset,86+5*(1-extension),260+offset+21*extension,104-27*extension,outline,far);
    }
    legs(true,true);
    legs(true,false);
    legs(false,true);
    c.drawImage(deer,187,-7,128,113);
    legs(false,false);
  }
  function draw(ctx,w,h,s){
    if(t<0)return;
    ctx.save();
    ctx.lineCap='round';
    if(spring)firework(ctx,w,h,s);
    else flight(ctx,w,h);
    ctx.restore();
  }
  return {start,stop,advance,draw,get playing(){return t>=0}};
}
