// A shared 960 x 540 wipe. Only the introduction pauses for its greeting.
function drawRainbow(c,w,h,t,pause=0){
    function ease(a,b){const p=Math.min(1,Math.max(0,(t-a)/(b-a)));return p*p*(3-2*p)}
    c.save();c.scale(w/960,h/540);
    for(const [start,end,color] of [[.12,.74,'#ff924e'],[.218,.65,'#fd79ad'],[.316,.56,'#ffcd38']]){
      const exit=end+pause;
      if(t<start||t>exit+.36)continue;
      const enter=ease(start,start+.44),out=ease(exit,exit+.36);
      const y=780*(1-enter)-60-820*out;
      const curve=220*Math.sin(Math.PI*enter);
      const depth=290*Math.sin(Math.PI*out);
      c.fillStyle=color;c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(480,y-curve*2,960,y);c.lineTo(960,y+665);c.quadraticCurveTo(480,y+665+depth*2,0,y+665);c.closePath();c.fill();
    }
    c.restore();
}
