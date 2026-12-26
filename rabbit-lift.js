// Lift offsets are separate from the resting pose, which anchors the clouds,
// orbit and shadow. Only the existing home animation loop advances this state.
function makeRabbitLift(ctx,skins) {
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const drops=[];
  let press=null,offsetX=0,offsetY=0,age=1,beat=2,returning=null;
  let kick=0,small=false;
  function reset(){
    press=returning=null;
    kick=offsetX=offsetY=0;
    age=1;
    beat=2;
    drops.length=0;
  }
  function begin(e){
    press={id:e.pointerId,x:e.clientX,y:e.clientY,dx:offsetX,dy:offsetY,held:false};
  }
  function move(e,rest,w,h){
    if(!press||press.id!==e.pointerId)return false;
    const dx=e.clientX-press.x,dy=e.clientY-press.y;
    if(!press.held){
      if(Math.hypot(dx,dy)<(e.pointerType==='touch'?9:6))return false;
      press.held=true;
      returning=null;
      beat=age=0;
    }
    const {x,y,size}=rest;
    offsetX=clamp(press.dx+dx,106*size-x,w-x-106*size);
    offsetY=clamp(press.dy+dy-10*size,135*size-y,h-y-133*size);
    return true;
  }
  function end(){
    if(press?.held)returning={x:offsetX,y:offsetY,t:0};
    press=null;
  }
  function pose(rest){
    return {...rest,x:rest.x+offsetX,y:rest.y+offsetY};
  }
  function advance(ms,reduced,rest) {
    const dt=Math.min(ms/1000,.08);
    small=reduced;
    if(returning){
      returning.t+=dt/(small ? .18:.46);
      const t=Math.min(1,returning.t);
      const remaining=(1-t)**2*(1-(small?0:1.55)*t);
      offsetX=returning.x*remaining;
      offsetY=returning.y*remaining;
      if(t===1)returning=null;
    }
    for(let i=drops.length-1;i>=0;i--){
      const d=drops[i];
      d.age+=ms/1000;
      if(d.age>=2.65||d.img!==skins.current.gift)drops.splice(i,1);
    }
    // A short kick on each beat, never retriggered by more pointer moves.
    if(age<.58){
      if(beat<2&&age>=beat*.29){
        const side=beat===0?-1:1;
        tangAudio.fx('tug',beat===0?1.04:1.34);
        if(skins.current.gift){
          const {x,y,size}=pose(rest);
          drops.push({img:skins.current.gift,side,x:x+side*35*size,y:y+86*size,age:0});
          if(drops.length>8)drops.shift();
        }
        beat++;
      }
      age=Math.min(.58,age+dt);
      kick=Math.sin(age*Math.PI*2/.29)*(1-.38*age/.58)*(small ? .24:1);
      if(age===.58)kick=0;
    }
    return age<.58||!!returning||drops.length>0;
  }
  function drawDrops(w,h,size){
    for(const {img,side,x,y,age} of drops){
      if(!img.naturalWidth||img!==skins.current.gift)continue;
      const width=clamp(56*size,34,104);
      const floor=Math.min(h-width*.66,Math.max(h*.88,y+width*1.55));
      const travel=Math.max(0,floor-y);
      const duration=small ? .27:clamp(Math.sqrt(travel/(1.15*h)),.32,.82);
      const t=Math.min(1,age/duration),land=age-duration;
      const dx=side*width*(small ? .8:1.38)*(1-(1-t)**2);
      const px=clamp(x+dx,width*.61,w-width*.61);
      const bounce=small||land<0||land>.32?0:Math.sin(Math.PI*land/.32)*width*.32;
      const py=y+travel*t*t-(small?0:width*.5*Math.sin(Math.PI*t))-bounce;
      const fade=clamp((2.65-age)/.53,0,1);
      const scale=(.68+.32*Math.min(1,t*4))*(.82+.18*fade);
      const height=width*img.naturalHeight/img.naturalWidth;
      ctx.save();
      ctx.globalAlpha*=fade;
      ctx.fillStyle='rgba(55,89,159,.16)';
      ctx.beginPath();
      ctx.ellipse(px,floor+height*.45,width*(.26+.16*t),width*.073,0,0,Math.PI*2);
      ctx.fill();
      ctx.translate(px,py);
      ctx.rotate(side*(.19+(small?0:.64*Math.sin(Math.PI*t))));
      ctx.scale(scale,scale);
      ctx.drawImage(img,-width/2,-height/2,width,height);
      ctx.restore();
    }
  }
  return {begin,move,end,advance,pose,drawDrops,reset,
    get id(){return press?.id},
    get held(){return !!press?.held},
    get lifted(){return !!(press?.held||returning)},
    get kick(){return kick},
    get shadow(){return 1-.40*clamp(-offsetY/Math.max(1,ctx.canvas.clientHeight*.29),0,1)}
  };
}
