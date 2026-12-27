function makeDetails(onReturn) {
  const projects=[
    {name:'菜鸟国货节运营活动',folder:'cainiao',height:36426,version:'?v=2'},
    {name:'超甜 APP 改版',folder:'chaotian',height:69677}
  ];
  const view=document.querySelector('.case-view');
  const scroll=view.querySelector('.case-scroll');
  const flip=document.querySelector('.case-flip');
  const front=flip.querySelector('.ticket-front');
  const back=flip.querySelector('.ticket-reverse');
  const marquee=back.querySelector('.marquee');
  const rainbow=document.querySelector('.case-rainbow');
  const arcs=[...rainbow.children];
  let frame=0,session=0,loaded=false,running=false;
  const ease=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)));
  const slider=view.querySelector('.case-zoom input');
  const smaller=view.querySelector('.smaller');
  const bigger=view.querySelector('.bigger');
  const reset=view.querySelector('.zoom-reset');
  const initial=()=>innerWidth<=820?100:Math.max(25,Math.round(Math.min(76,116000/innerWidth)));
  let percent=100,drag=null,pinch=null,custom=false;

  function setWidth(value) {
    percent=Math.min(300,Math.max(25,Math.round(value)));
    scroll.style.setProperty('--case-width',percent+'%');
    slider.value=percent;
    slider.setAttribute('aria-valuetext',percent+'%');
    reset.querySelector('span').textContent=percent+'%';
    smaller.disabled=percent===25;
    bigger.disabled=percent===300;
  }
  // Preserve the point being read, including when the image crosses full width.
  function anchor(x,y) {
    const rect=scroll.firstElementChild.getBoundingClientRect();
    return {u:Math.min(1,Math.max(0,(x-rect.left)/rect.width)),v:(y-rect.top)/rect.width};
  }
  function scale(value,x=scroll.clientWidth/2,y=scroll.clientHeight/2,point=anchor(x,y),audible=true){
    const old=percent;
    const atTop=scroll.scrollTop===0&&y===scroll.clientHeight/2&&!pinch;
    setWidth(value);
    if(audible&&old!==percent)tangAudio.fx('zoom',percent>old?1.14:.88);
    const rect=scroll.firstElementChild.getBoundingClientRect();
    scroll.scrollLeft+=rect.left+point.u*rect.width-x;
    scroll.scrollTop=atTop?0:scroll.scrollTop+rect.top+point.v*rect.width-y;
    custom=percent!==initial();
  }
  smaller.onclick=()=>scale(percent-10);
  bigger.onclick=()=>scale(percent+10);
  reset.onclick=()=>{
    if(percent===initial())tangAudio.fx('tick');
    scale(initial());scroll.scrollLeft=0;
  };
  slider.oninput=()=>scale(Number(slider.value));
  scroll.addEventListener('wheel',e=>{
    if(!(e.ctrlKey||e.metaKey)||!e.deltaY)return;
    e.preventDefault();
    const delta=e.deltaMode?e.deltaY*20:e.deltaY;
    scale(percent*Math.exp(-Math.sign(delta)*Math.min(.23,Math.max(.025,Math.abs(delta)*.003))),e.clientX,e.clientY);
  },{passive:false});
  view.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='+'||e.key==='=')scale(percent+10);
    else if(e.key==='-')scale(percent-10);
    else if(e.key==='0')reset.click();
    else return;
    e.preventDefault();
  });
  scroll.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||percent<=100||e.clientX>=scroll.clientWidth||e.clientY>=scroll.clientHeight)return;
    tangAudio.fx('tick');
    scroll.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX+scroll.scrollLeft,y:e.clientY+scroll.scrollTop};
  });
  scroll.addEventListener('pointermove',e=>{
    if(drag?.id===e.pointerId)scroll.scrollTo(drag.x-e.clientX,drag.y-e.clientY);
  });
  scroll.addEventListener('lostpointercapture',()=>drag=null);
  function fingers(e){
    const [a,b]=e.touches;
    return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,
      d:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))};
  }
  scroll.addEventListener('touchstart',e=>{
    if(e.touches.length!==2)return;
    if(e.cancelable)e.preventDefault();
    const {x,y,d}=fingers(e);
    pinch={d,percent,point:anchor(x,y)};
  },{passive:false});
  scroll.addEventListener('touchmove',e=>{
    if(e.touches.length!==2||!pinch)return;
    if(e.cancelable)e.preventDefault();
    const {x,y,d}=fingers(e);
    scale(pinch.percent*d/pinch.d,x,y,pinch.point);
  },{passive:false});
  for(const type of ['touchend','touchcancel'])scroll.addEventListener(type,()=>pinch=null);
  window.addEventListener('resize',()=>{
    if(view.hidden||custom)return;
    const x=scroll.clientWidth/2,y=scroll.clientHeight/2;
    scale(initial(),x,y,anchor(x,y),false);
  });

  function prepare(i) {
    const project=projects[i], token=++session;
    front.src=back.querySelector('img').src=ticketArt[i];
    back.classList.toggle('sweet',i===1);
    marquee.textContent=(i?'PROJECT TWO ✱ ':'PROJECT ONE ✱ ').repeat(4);
    view.setAttribute('aria-label',project.name);
    scroll.replaceChildren();
    const first=[];
    loaded=false;
    // Keep the original pixel grid. Only decode the opening viewport up front.
    custom=false;
    setWidth(initial());
    const count=Math.ceil(innerHeight/(innerWidth*percent/100)*1920/1600);
    for(let y=0;y<project.height;y+=1600){
      const n=y/1600;
      const image=new Image(1920,Math.min(1600,project.height-y));
      image.alt=n===0?project.name+' · 作品详情':'';
      image.loading=n<count?'eager':'lazy';
      image.decoding='async';
      image.src='works/'+project.folder+'/'+n+'.png'+(project.version||'');
      scroll.append(image);
      if(n<count)first.push(image.decode());
    }
    Promise.allSettled(first).then(()=>{if(session===token)loaded=true});
  }

  function turn(t) {
    const w=innerWidth,h=innerHeight;
    const base=Math.min(w*.9,h*.95);
    const u=ease((t-45)/380);
    const reverse=u>=.5;
    front.hidden=reverse;
    back.hidden=!reverse;
    // Keep the front in its printed proportions, even on tall screens.
    const cardWidth=base+(w-base)*u;
    const spread=ease((u-.5)*2);
    flip.style.width=cardWidth+'px';
    flip.style.height=cardWidth*.592*(1-spread)+h*spread+'px';
    flip.style.top=49+u+'%';
    const angle=180*((reverse?1:0)-u);
    flip.style.transform='translate(-50%,-50%) perspective('+w*1.02+'px) rotateY('+angle+'deg)';
    marquee.style.transform='translate('+(-10-(t-310)*.025)+'vw,-50%)';
  }
  function wipe(t) {
    const rising=t<1060;
    arcs.forEach((path,i)=>{
      const a=rising?ease((t-575-i*65)/435):ease((t-1020-(2-i)*65)/460);
      const center=rising?1010-1380*a:1400-1440*a;
      const sag=rising?370-240*a:-330+60*a;
      const edge=center+sag,base=rising?1000:0;
      path.setAttribute('d','M0 '+edge+'Q500 '+(center-sag)+' 1000 '+edge+'V'+base+'H0Z');
    });
  }
  function start(reduced) {
    if(running)return;
    running=true;
    const startTime=performance.now();
    let revealed=0,sounded=false;
    function update(now){
      let t=Math.max(0,now-startTime);
      if(!reduced&&!revealed){
        flip.hidden=false;
        turn(t);
        if(t>=575){
          if(!sounded){tangAudio.fx('reveal');sounded=true}
          rainbow.removeAttribute('hidden');
          wipe(Math.min(t,1059));
        }
      }
      // Exchange the underlying views while all three arcs cover the screen.
      if(!revealed&&(reduced||t>=1060)&&(loaded||t>=4500)){
        revealed=now;
        flip.hidden=true;
        view.hidden=false;
        scroll.scrollTo(0,0);
        scroll.focus({preventScroll:true});
      }
      if(revealed){
        t=1060+now-revealed;
        if(reduced||t>=1610){
          rainbow.setAttribute('hidden','');
          frame=0;
          return;
        }
        wipe(t);
      }
      frame=requestAnimationFrame(update);
    }
    update(startTime);
  }
  function hide() {
    ++session;
    cancelAnimationFrame(frame);
    running=false;
    drag=pinch=null;
    flip.hidden=view.hidden=true;
    rainbow.setAttribute('hidden','');
    scroll.replaceChildren();
  }
  view.querySelector('.case-back').addEventListener('click',onReturn);
  return {prepare,start,hide};
}
