const tangAudio=(()=>{
  const button=document.querySelector('.intro-sound');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clips={fill:new Audio('jelly-fill.wav'),title:new Audio('arcade-idle.mp3'),action:new Audio('arcade-play.mp3')};
  const bgm=new Audio('ambient.mp3');
  bgm.loop=true;
  const key='tang-muted';
  let muted=false,blocked=false,track=null,clock=null,resume=false,request=0;
  try{muted=localStorage.getItem(key)==='1'}catch{}

  // Reuse short decoded samples. A change of selection, not every movement
  // of the pointer, earns a sound. Each group has its own minimum interval.
  const cues={
    hover:[130,['pop',.072,1.3]],
    letter:[55,['bloop',.115,1.15]],
    tick:[128,['tap',.092,1.16]],
    back:[120,['pop',.125,1.18],['pop',.09,.89,.07]],
    wiggle:[370,['squeak',.165,1.18],['squeak',.13,1.46,.26]],
    heart:[400,['land',.16,1.3],['pop',.14,1.45,.115]],
    toss:[195,['pop',.105,1]],
    grab:[90,['bloop',.15,1.1]],
    drop:[120,['land',.12,.96]],
    split:[200,['squeak',.16,1.35],['bonus',.14,1.28,.06]],
    work:[400,['swish',.11,1.04],['bell',.078,1.22,.15]],
    slide:[125,['tap',.115,1.1],['swish',.054,2.1]],
    ticket:[235,['swoosh',.122,.86]],
    flip:[220,['snap',.105,1.4],['swish',.115,1.45,.14]],
    reveal:[500,['bonus',.115,1.18]],
    zoom:[100,['pop',.10,1.18]],
    camera:[300,['squeak',.10,.95]],
    flash:[300,['tap',.21,1.15],['snap',.125,1.68,.036]],
    fan:[300,['swish',.092,1.12],['tap',.085,1.15,.15],['tap',.06,1.3,.24]],
    photo:[100,['bloop',.12,1.25]],
    on:[100,['pop',.13,1.2]]
  };
  const last=new Map(),buffers=new Map(),voices=new Set();
  let context;
  function unlock(){
    if(muted||document.hidden)return;
    try{
      context??=new (window.AudioContext||window.webkitAudioContext)();
      if(context.state==='suspended'||context.state==='interrupted')context.resume().catch(()=>{});
    }catch{}
  }
  function sample(name){
    if(!buffers.has(name)){
      const bytes=atob(toySamples[name]);
      const buffer=context.createBuffer(1,bytes.length/2,24000);
      const channel=buffer.getChannelData(0);
      for(let i=0;i<channel.length;i++){
        const raw=bytes.charCodeAt(i*2)|(bytes.charCodeAt(i*2+1)<<8);
        channel[i]=(raw<<16>>16)/32768;
      }
      buffers.set(name,buffer);
    }
    return buffers.get(name);
  }
  function fx(name,pitch=1){
    if(muted||document.hidden||!context||context.state==='closed')return;
    if(context.state!=='running'&&name==='hover')return;
    const [gap,...layers]=cues[name],now=performance.now();
    if(now-(last.get(name)??-Infinity)<gap||voices.size>=8)return;
    last.set(name,now);
    for(const [id,level,rate,delay=0] of layers){
      const source=context.createBufferSource(),gain=context.createGain();
      source.buffer=sample(id);
      source.playbackRate.value=rate*pitch;
      gain.gain.value=level;
      source.connect(gain).connect(context.destination);
      voices.add(source);
      source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect()};
      source.start(context.currentTime+delay);
    }
  }
  function quiet(){
    for(const v of voices)v.stop();
    voices.clear();
  }
  function update(){
    button.hidden=false;
    button.classList.toggle('silent',muted||blocked);
    button.title=muted||blocked?'开启声音':'静音';
    button.setAttribute('aria-label',button.title);
  }
  function stop(){
    request++;
    track?.pause();
    track=clock=null;
    resume=blocked=false;
    update();
  }
  function attempt(){
    if(!track||track.ended)return;
    if(document.hidden){resume=true;return}
    // When sound becomes available late, join the current frame.
    if(clock&&track.paused){
      const at=clock();
      if(track===clips.fill&&at>=1.05)return;
      track.currentTime=at;
    }
    const token=++request;
    track.muted=muted;
    track.play().then(()=>{
      if(token!==request)return;
      blocked=false;
      if(!muted&&!context&&(track===clips.title||track===bgm))unlock();
      update();
    }).catch(error=>{
      if(token!==request||error.name==='AbortError')return;
      blocked=error.name==='NotAllowedError';
      update();
    });
  }
  function play(name,position=null){
    stop();
    if(reduced.matches)return;
    track=clips[name];
    clock=position;
    track.currentTime=0;
    attempt();
  }
  // Keep one loop and its playhead across the gallery, tickets and detail views.
  function background(){
    if(track===bgm)return;
    stop();
    track=bgm;
    attempt();
  }
  clips.action.addEventListener('ended',()=>{
    if(track===clips.action)background();
  });
  function activate(e){
    if(!e.isTrusted||button.contains(e.target)||muted)return;
    if(e.type==='keydown'&&(e.repeat||e.metaKey||e.altKey||e.ctrlKey))return;
    if(!context||context.state!=='running')unlock();
    if(blocked&&!e.target.closest('.coin-button,.replay'))attempt();
  }
  for(const ev of ['pointerdown','pointerup','click','keydown'])
    document.addEventListener(ev,activate,true);
  document.addEventListener('pointerover',e=>{
    const target=e.target.closest('button:enabled');
    if(target&&target!==button&&!target.contains(e.relatedTarget)&&e.pointerType==='mouse')
      fx('hover',.93);
  });
  button.addEventListener('click',()=>{
    muted=!(blocked||muted);
    try{localStorage.setItem(key,muted?'1':'0')}catch{}
    if(track)track.muted=muted;
    if(muted)quiet();
    else{
      blocked=false;
      unlock();
      if(track?.paused&&!track.ended)attempt();
      else fx('on');
    }
    update();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      quiet();
      resume=!!track&&!track.paused;
      track?.pause();
    }else if(resume){
      resume=false;
      attempt();
    }
  });
  update();
  const actionTime=()=>track===clips.action&&!track.paused&&track.readyState>=2?track.currentTime:null;
  return {play,stop,background,actionTime,fx};
})();
