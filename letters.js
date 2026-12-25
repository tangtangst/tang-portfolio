// Measure each outline once. The faces and side walls share the same vertices.
function makeLetters(ctx) {
  const glyphs = [
    [123, 'M-78 58 Q-5 41 79 48 C117 50 117 111 77 107 L33 105 Q24 247 31 406 C32 447 -28 448 -29 410 Q-34 239 -27 110 L-72 117 C-114 121 -120 68 -78 58Z'],
    [336, 'M-115 403 Q-80 206 -30 74 C-22 44 16 42 26 72 Q68 197 112 402 C122 442 63 455 54 415 L32 321 L-34 324 L-57 416 C-66 457 -124 443 -115 403Z',
      'M-2 186 L-21 264 L18 262Z'],
    [564, 'M-104 409 Q-110 221 -107 85 C-106 54 -67 45 -51 72 L46 272 Q42 180 45 79 C47 38 106 42 104 81 Q101 230 110 406 C111 440 68 450 53 420 L-49 212 L-45 409 C-44 449 -104 449 -104 409Z'],
    [801, 'M92 131 C45 20 -72 39 -97 166 C-130 301 -88 438 -6 440 C77 443 110 364 106 271 Q105 240 77 242 L11 245 C-28 247 -27 305 13 303 L46 302 C42 352 22 383 -5 382 C-46 380 -68 274 -41 181 C-22 115 13 104 38 157 C55 194 110 168 92 131Z']
  ];
  const measure = document.createElementNS('http://www.w3.org/2000/svg','path');
  function vertices(d,index) {
    measure.setAttribute('d',d);
    const length=measure.getTotalLength();
    const count=Math.ceil(length/3);
    const loop=Array.from({length:count},(_,i)=>measure.getPointAtLength(length*i/count));
    // Outer contours wind clockwise in screen coordinates, counters in reverse.
    const area=loop.reduce((sum,a,i)=>{
      const b=loop[(i+1)%count];
      return sum+a.x*b.y-b.x*a.y;
    },0);
    return (area>0)===(index===0) ? loop : loop.reverse();
  }
  const shapes=glyphs.map(([x,...paths])=>({x,loops:paths.map(vertices)}));

  function face(loops, color) {
    ctx.beginPath();
    for (const points of loops) {
      ctx.moveTo(points[0].x,points[0].y);
      for(const p of points) ctx.lineTo(p.x,p.y);
      ctx.closePath();
    }
    ctx.fillStyle=color;
    ctx.fill('evenodd');
  }

  function drawLetter(letter,angle) {
    const sine=Math.sin(angle), cosine=Math.cos(angle);
    const center=472+(letter.x-472)*(1-.095*sine);
    // Rotate around the rear bottom edge while the camera pulls back.
    function project(point,depth) {
      const up=438-point.y;
      const z=60+up*sine-depth*cosine;
      const perspective=1100/(1100+z);
      return {
        x:472+(center+point.x*(1-.23*sine)-472)*perspective,
        y:213+(225-up*cosine-depth*sine)*perspective,
        z
      };
    }
    const front=letter.loops.map(loop=>loop.map(p=>project(p,60)));
    const back=letter.loops.map(loop=>loop.map(p=>project(p,0)));
    face(back,'#cc428b');
    const walls=[];
    for(const [index,loop] of front.entries()) {
      const rear=back[index];
      let strip;
      loop.forEach((a,i)=>{
        const j=(i+1)%loop.length;
        const b=loop[j], c=rear[j], d=rear[i];
        const dx=b.x-a.x, dy=b.y-a.y;
        if(dx*(d.y-a.y)-dy*(d.x-a.x)>=0) {
          strip=null;
          return;
        }
        const normal=dy/Math.max(.001,Math.hypot(dx,dy));
        const light=Math.round(61-7*normal);
        // Group adjacent facets under the same light to avoid hairline seams.
        if (!strip || strip.light!==light) {
          strip={light,near:[a],far:[d],depth:a.z+c.z};
          walls.push(strip);
        }
        strip.near.push(b);
        strip.far.push(c);
      });
    }
    walls.sort((a,b)=>b.depth-a.depth);
    for (const {near,far,light} of walls) {
      ctx.beginPath();
      for(const point of near) ctx.lineTo(point.x,point.y);
      for(let i=far.length-1;i>=0;i--) ctx.lineTo(far[i].x,far[i].y);
      ctx.closePath();
      ctx.fillStyle=ctx.strokeStyle='hsl(328 68% '+light+'%)';
      ctx.lineWidth=.83;
      ctx.fill();
      ctx.stroke();
    }
    face(front,'#ee79af');
  }

  return function drawTitle(time,ease,entry,travel) {
    // From left to right, launch from below the viewport, coast past the
    // baseline and settle. The rigid face and all its side walls move together.
    const arrivals=shapes.map((_,i)=>{
      const age=entry-.055-i*.061;
      const rise=Math.min(1,Math.max(0,age/.118));
      const settle=Math.min(1,Math.max(0,(age-.118)/.22));
      const bounce=settle===1?0:Math.cos(settle*Math.PI*2)*(1-settle)**2;
      const y=travel*(1-rise)**2-32*rise*bounce;
      const angle=(i%2?1:-1)*(.14*(1-rise)+.045*rise*bounce);
      return {y,angle,rise};
    });
    const fall=shapes.map((_,i)=>{
      const start=1.25+(3-i)*.075;
      const contact=start+.42;
      const hit=ease(start,contact);
      const bounce=Math.sin(Math.PI*ease(contact,contact+.27));
      return hit*hit*Math.PI/2-.16*bounce;
    });
    ctx.save();
    ctx.fillStyle='#e7effb';
    for (const [i,letter] of shapes.entries()) {
      ctx.globalAlpha=arrivals[i].rise;
      const tilt=Math.sin(fall[i]);
      const x=486+(letter.x-472)*(1-.23*tilt);
      ctx.beginPath();
      ctx.ellipse(x,431-21*tilt,87,12+16*tilt,-.11,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
    shapes.forEach((letter,i)=>{
      const {y,angle,rise}=arrivals[i];
      if(!rise)return;
      ctx.save();
      ctx.translate(letter.x,245+y);
      ctx.rotate(angle);
      ctx.translate(-letter.x,-245);
      drawLetter(letter,fall[i]);
      ctx.restore();
    });
  };
}
