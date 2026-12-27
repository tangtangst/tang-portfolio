const tangAudio=(()=>{
  const button=document.querySelector('.intro-sound');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Keep one music element across scene changes so playback permission follows it.
  const music=new Audio();
  const tracks={title:'arcade-idle.mp3?v=13',action:'arcade-play.mp3?v=15',bgm:'ambient.mp3'};
  const accents={fill:new Audio('jelly-fill.wav'),coin:new Audio('jelly-coin.wav')};
  let activeAccent=null;
  let muted=false,blocked=false,track=null,clock=null,resume=false,request=0;
  let ambientSource=tracks.bgm;
  const positions=new Map();

  // Minimum interval in ms, then layers: sample, gain, playback rate,
  // delay in seconds, optional ending rate and stereo pan [start,end].
  const cues={
    sleigh:[400,['sleigh',.21,1,0,1,[-.58,-.16]]],
    sleighExit:[400,['sleigh',.128,1.04,0,1.04,[.26,.68]]],
    firework:[400,['firework',.156,1]],
    beatHit:[20,['beatHit',.56,1]],
    resultSlide:[300,['swoosh',.106,1.3,0,.94,[.62,0]]],
    resultChip:[60,['pop',.113,1.13]],
    resultRank:[350,['bonus',.15,1.03],['sparkle',.093,1.16,.09]],
    resultHop:[150,['bounce',.119,1.11]],
    hover:[130,['pop',.072,1.3]],
    letter:[55,['bloop',.115,1.15]],
    prizes:[400,['pop',.13,.92],['pop',.12,1.09,.078],['pop',.115,1.28,.156]],
    icons:[450,['bloop',.16,.91,.04],['pop',.12,1.22,.18],['cursor',.125,1.15,.29]],
    tick:[135,['cursor',.158,1]],
    back:[120,['pop',.125,1.18],['pop',.09,.89,.07]],
    wiggle:[370,['squeak',.165,1.18],['squeak',.13,1.46,.26]],
    tug:[90,['squeak',.19,1.1],['pop',.07,.87,.022]],
    heart:[400,['land',.16,1.3],['pop',.14,1.45,.115]],
    rainbow:[450,['sparkle',.205,1.05]],
    fall:[365,['bloop',.094,1.45,0,.77]],
    impact:[148,['bubble',.128,1.24]],
    bunnyLand:[330,['bounce',.164,.94],['pop',.076,1.18,.134]],
    toss:[195,['pop',.105,1]],
    grab:[90,['bloop',.15,1.1]],
    drop:[120,['land',.12,.96]],
    split:[200,['squeak',.16,1.35],['bonus',.14,1.28,.06]],
    work:[400,['ears',.15,1]],
    earFlick:[300,['chirp',.068,1.19]],
    ticketIn:[650,['ribbon',.39,1]],
    slide:[125,['tap',.115,1.1]],
    ticket:[235,['swoosh',.122,.86]],
    flip:[220,['snap',.105,1.4],['cursor',.084,1.15,.14]],
    reveal:[500,['bonus',.115,1.18]],
    zoom:[100,['pop',.10,1.18]],
    camera:[300,['squeak',.10,.95]],
    flash:[300,['tap',.21,1.15],['snap',.125,1.68,.036]],
    fan:[300,['snap',.075,1.12],['tap',.085,1.15,.15],['tap',.06,1.3,.24]],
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
      if(name==='sleigh'){
        buffers.set(name,sleighSample(context));
        return buffers.get(name);
      }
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
  function fx(name,pitch=1,group=null){
    if(muted||document.hidden||!context||context.state==='closed')return;
    // The welcome animation can start before the interaction samples arrive.
    if(typeof toySamples==='undefined')return;
    if(context.state!=='running'&&name==='hover')return;
    const [gap,...layers]=cues[name],now=performance.now();
    if(now-(last.get(name)??-Infinity)<gap||voices.size>=8)return;
    last.set(name,now);
    for(const [id,level,rate,delay=0,endRate=rate,pan] of layers){
      if(voices.size>=8)break;
      const source=context.createBufferSource(),gain=context.createGain();
      source.buffer=sample(id);
      const start=context.currentTime+delay;
      // A linear rate sweep consumes the buffer at its mean playback rate.
      const end=start+2*source.buffer.duration/((rate+endRate)*pitch);
      source.playbackRate.setValueAtTime(rate*pitch,start);
      if(endRate!==rate)source.playbackRate.linearRampToValueAtTime(endRate*pitch,end);
      gain.gain.value=level;
      const stereo=pan&&context.createStereoPanner?.();
      if(stereo){
        stereo.pan.setValueAtTime(pan[0],start);
        stereo.pan.linearRampToValueAtTime(pan[1],end);
        gain.connect(stereo).connect(context.destination);
      }else gain.connect(context.destination);
      source.connect(gain);
      voices.add(source);
      group?.add(source);
      source.onended=()=>{voices.delete(source);group?.delete(source);source.disconnect();gain.disconnect();stereo?.disconnect()};
      source.start(start);
    }
  }
  function quiet(){
    for(const v of voices)v.stop();
    voices.clear();
  }
  function update(){
    const pending=blocked||activeAccent?.pending;
    button.hidden=false;
    button.classList.toggle('silent',muted);
    button.classList.toggle('pending',!!pending&&!muted);
    button.title=muted?'开启声音':pending?'浏览器限制自动播放，轻点页面任意处即可听到声音':'静音';
    button.setAttribute('aria-label',button.title);
  }
  function stopAccent(){
    activeAccent=null;
    for(const sound of Object.values(accents))sound.pause();
    update();
  }
  function playAccent(cue){
    if(muted||document.hidden||!cue||cue.busy)return;
    const {sound}=cue;
    cue.busy=true;
    sound.currentTime=0;
    sound.play().then(()=>{
      if(cue!==activeAccent)return;
      cue.pending=false;
      update();
    }).catch(error=>{
      if(cue!==activeAccent)return;
      cue.busy=false;
      cue.pending=error.name==='NotAllowedError';
      update();
    });
  }
  function accent(name){
    stopAccent();
    if(muted)return;
    activeAccent={sound:accents[name],pending:true,busy:false};
    playAccent(activeAccent);
  }
  function retryAccent(){
    if(activeAccent?.pending)playAccent(activeAccent);
  }
  function stop(){
    request++;
    stopAccent();
    if(track==='bgm')positions.set(music.getAttribute('src'),music.currentTime);
    music.pause();
    track=clock=null;
    resume=blocked=false;
    update();
  }
  function attempt(){
    if(!track||music.ended)return;
    if(document.hidden){resume=true;return}
    // When sound becomes available late, join the current frame.
    if(clock&&music.paused)music.currentTime=clock();
    const token=++request;
    music.muted=muted;
    music.play().then(()=>{
      if(token!==request)return;
      blocked=false;
      if(!muted&&!context)unlock();
      update();
    }).catch(error=>{
      if(token!==request||error.name==='AbortError')return;
      blocked=error.name==='NotAllowedError';
      update();
    });
  }
  function play(name,position=null){
    stop();
    if(reduced.matches&&name==='action')return;
    track=name;
    clock=position;
    music.loop=name==='bgm';
    music.src=music.loop?ambientSource:tracks[name];
    if(music.loop&&positions.has(ambientSource))music.currentTime=positions.get(ambientSource);
    attempt();
  }
  // Keep one loop and its playhead across the gallery, tickets and detail views.
  function background(){
    if(track!=='bgm')play('bgm');
  }
  function setThemeMusic(source=tracks.bgm,restart=false){
    if(source===ambientSource)return;
    if(restart)positions.delete(source);
    ambientSource=source;
    play('bgm');
  }
  music.addEventListener('ended',()=>{
    if(track==='title'||track==='action')background();
  });
  function activate(e){
    if(!e.isTrusted||button.contains(e.target)||muted)return;
    if(e.type==='keydown'&&(e.repeat||e.metaKey||e.altKey||e.ctrlKey))return;
    if(!context||context.state!=='running')unlock();
    retryAccent();
    if(track&&music.paused&&!music.ended)attempt();
  }
  for(const ev of ['pointerdown','pointerup','touchend','click','keydown'])
    document.addEventListener(ev,activate,true);
  document.addEventListener('pointerover',e=>{
    const target=e.target.closest('button:enabled');
    if(target&&target!==button&&!target.contains(e.relatedTarget)&&e.pointerType==='mouse')
      fx('hover',.93);
  });
  button.addEventListener('click',()=>{
    muted=!(blocked||activeAccent?.pending||muted);
    music.muted=muted;
    if(muted){quiet();stopAccent()}
    else{
      blocked=false;
      unlock();
      retryAccent();
      if(track&&music.paused&&!music.ended)attempt();
      else if(!activeAccent?.pending)fx('on');
    }
    update();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      quiet();
      stopAccent();
      resume=!!track&&!music.paused;
      music.pause();
    }else if(resume){
      resume=false;
      attempt();
    }
  });
  update();
  const actionTime=()=>track==='action'&&!music.paused&&music.readyState>=2?music.currentTime:null;
  return {get muted(){return muted},play,stop,background,setThemeMusic,actionTime,fx,quiet,accent,stopAccent};
})();
