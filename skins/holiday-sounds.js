// Generate the sleigh bells once and reuse through tangAudio.
function sleighSample(context) {
  const rate=24000, tau=2*Math.PI;
  const duration=1.15;
  const buffer=context.createBuffer(1,Math.ceil(duration*rate),rate);
  const samples=buffer.getChannelData(0);
  function add(at,length,fn){
    const offset=Math.round(at*rate), count=Math.min(samples.length-offset,Math.round(length*rate));
    for(let i=0;i<count;i++){
      const t=i/rate;
      samples[offset+i]+=fn(t)*Math.min(1,i/32,(count-i)/100);
    }
  }
  // Paired clappers excite slightly different inharmonic modes of each bell.
  for(const [at,level] of [[0,1],[.121,.68],[.344,.83],[.483,.54]]){
    for(const [delay,freq] of [[0,1440],[.018,1960],[.037,2280]]){
      for(const [ratio,gain,decay] of [[1,.26,11],[1.012,.135,14],[1.51,.086,21],[2.33,.06,28],[3.07,.046,44]]){
        const hz=freq*ratio*(1+Math.random()*.009);
        add(at+delay,.61,t=>level*gain*Math.exp(-decay*t)*Math.sin(tau*hz*t));
      }
      add(at+delay,.032,t=>level*.09*Math.exp(-140*t)*(Math.random()*2-1));
    }
  }
  return buffer;
}
