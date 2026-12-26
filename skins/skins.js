// Register a skin before opening.js. All drawing hooks are optional.
// The home scene supplies local coordinates, motion and depth order.
const homeSkins = (() => {
  const registry=new Map();
  function register(id,label,create) {
    registry.set(id,{label,create});
  }
  register('classic','普通',()=>({}));
  function mount(home,refresh,repaintDecor) {
    const stage=home.querySelector('.stage');
    const controls=document.createElement('div');
    controls.className='skin-controls';
    stage.append(controls);
    const cache=new Map();
    let current;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,last=0;
    function animate(now) {
      if(now-last>=1000/24) {
        last=now;
        repaintDecor();
      }
      frame=requestAnimationFrame(animate);
    }
    function syncMotion() {
      cancelAnimationFrame(frame);
      if(current.animated && home.dataset.state==='done' && !reduce.matches && !document.hidden)
        frame=requestAnimationFrame(animate);
    }
    new MutationObserver(syncMotion).observe(home,{attributeFilter:['data-state']});
    reduce.addEventListener('change',()=>{
      syncMotion();
      if(current.animated && home.dataset.state==='done')refresh();
    });
    document.addEventListener('visibilitychange',syncMotion);
    function select(id) {
      const entry=registry.get(id);
      if(!cache.has(id))cache.set(id,entry.create(()=>{
        if(home.dataset.state==='done')refresh();
      }));
      current?.layer?.remove();
      current=cache.get(id);
      home.dataset.skin=id;
      syncMotion();
      if(current.layer)stage.insertBefore(current.layer,controls);
      for(const button of controls.children) {
        const theme=button.dataset.theme;
        button.dataset.target=theme===id?'classic':theme;
        button.textContent=theme===id?'恢复普通版':registry.get(theme).label+'主题';
      }
    }
    for(const id of registry.keys()) {
      if(id==='classic')continue;
      const button=document.createElement('button');
      button.type='button';
      button.className='skin-switch';
      button.dataset.theme=id;
      button.addEventListener('click',()=>{
        select(button.dataset.target);
        tangAudio.setThemeMusic(current.music,current.restartMusic);
        refresh();
      });
      controls.append(button);
    }
    // Only keep a choice while this page is open, including trips to a project.
    select('classic');
    return {get current(){return current}};
  }
  return {register,mount};
})();
