// Geometry uses the opening's 944 × 528 design space. The canvas backing store
// follows the viewport, including browser zoom and high density screens.
function makeArtwork(ctx) {
  const navy = '#141f58', pink = '#ee79af', blue = '#3197e4';
  const tau = Math.PI * 2;
  const mix = (a, b, t) => a + (b-a)*t;
  function shape(d, fill, stroke, size=1) {
    const path = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
    if (stroke) { ctx.lineWidth = size; ctx.strokeStyle = stroke; ctx.stroke(path); }
  }
  function oval(x,y,w,h,color,angle=0) {
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,angle,0,tau);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function box(x,y,w,h,r,color) {
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function type(word,x,y,size,color,stretch=1) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(stretch,1);
    ctx.font='900 '+size+'px Arial, sans-serif';
    ctx.textAlign='center';
    ctx.fillStyle = color;
    ctx.fillText(word,0,0);
    ctx.restore();
  }
  function star(x,y,r,fill,rotation=0) {
    const path=new Path2D();
    for (let i=0;i<10;i++) {
      const a=i*tau/10+rotation, length=i%2 ? r*.51 : r;
      path.lineTo(x+Math.sin(a)*length,y-Math.cos(a)*length);
    }
    path.closePath();
    shape(path,fill,fill,r*.06);
  }
  function sparkle(x,y,size,color,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(size,size);
    shape('M0 -1 Q.1 -.08 .86 0 Q.1 .08 0 1 Q-.1 .08 -.86 0 Q-.1 -.08 0 -1',color);
    ctx.restore();
  }

  function coin(x,y,r,spin,turn,shade) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(turn);
    ctx.scale(r/96,r/96);
    const face=Math.abs(Math.cos(spin));
    const depth=Math.sin(spin)*14;
    for (let i=9;i>=1;i--) {
      oval(depth*i/9,5*i/9,Math.max(2,face*96),91,i>6?'#e99823':'#ffbd2d');
    }
    ctx.scale(Math.max(.012,face),1);
    oval(0,0,96,91,'#ffe641');
    shape('M-89 -9 C-86 -54 -45 -84 -9 -84',null,'#fff595',6);
    shape('M56 65 Q80 47 85 20',null,'#fff377',4);
    star(0,1,42,'#f09319');
    star(0,-1,41,'#ffb42c');
    if (shade>0) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0,0,96,91,0,0,tau);
      ctx.clip();
      ctx.globalAlpha*=shade;
      shape('M-72 -117 H114 V-21 Q97 -40 59 -33 Q43 -54 4 -38 Q-18 -52 -72 -46Z','#d28026a0');
      ctx.restore();
    }
    ctx.restore();
  }

  // The fingertip and the coin share an anchor throughout the camera move.
  function glove(x,y,scale,roll,grip,front,fist=0,pinch=0,open=0) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(roll);
    ctx.scale(scale,scale);
    const light='#9bd9fb', shade='#62ade5';
    if (!front) {
      ctx.save();
      ctx.translate(0,-33*pinch);
      box(-72,-1050,172,927,38,'#254c9c');
      box(-96,-225,209,68,22,'#bed6ef');
      box(-96,-225,77,57,17,'#fffcf4');
      oval(8,-161,91,17,'#20428e');
      ctx.restore();
      box(-77,-168-22*pinch,156,90,30,shade);
      shape('M-92 -118 Q-82 -167 -31 -167 L50 -165 Q107 -163 105 -96 L96 -32 Q64 -10 -68 -37 Q-118 -65 -92 -118',shade);
      shape('M-91 -118 Q-79 -157 -42 -158 C-15 -140 18 -111 65 -112 L33 -39 L-85 -46Z',light);
      for(let i=0;i<4;i++){
        ctx.save();
        ctx.translate(mix(-77+i*42,[-62,-33,9,54][i],open),mix(-80+i*5-8*fist-7*pinch,-67,open));
        ctx.rotate(mix(.32+(.12*(2-i))*(1-grip)-.25*fist+.04*pinch,[.295,.075,-.025,-.15][i],open));
        const length=mix(mix(131,93,grip)-Math.abs(1-i)*9,[146,173,179,164][i],open);
        box(-24-3*open,0,51+6*open,length,25+3*open,shade);
        box(-24-3*open,-6,44+4*open,length-6,22+2*open,light);
        if (pinch>0) {
          ctx.globalAlpha*=pinch;
          shape('M-20 44 Q-9 29 20 16 Q-2 37 -6 64 L-15 66Z',shade);
        }
        ctx.restore();
      }
      if(open>0){
        ctx.save();ctx.globalAlpha=open;
        box(-94,-118,174,70,25,light);
        shape('M-91 -48 Q-70 -58 -45 -53 L36 -51 Q60 -51 78 -69 L89 -50 Q64 -44 44 -31 Q9 -43 -8 -35 Q-42 -48 -67 -38Z',shade);
        ctx.restore();
      }
    } else {
      ctx.save();
      ctx.translate(74+13*open,-80-10*fist-9*open);
      ctx.rotate(mix(mix(-.67,.56,grip)+.75*fist-.31*pinch,-.77,open));
      const length=84-16*fist+30*pinch;
      box(-31,-18,66,length+51,31,shade);
      box(-31,-18,59,length+34,29,light);
      oval(-1,length,29,21,light,-.25);
      if (pinch>0) {
        ctx.globalAlpha*=pinch;
        shape('M-30 76 Q-5 105 29 88 L25 103 Q-16 98 -30 114Z',shade);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // The open hand is projected relative to the centre of the coin.
  // Each row describes root, bend, fingertip and radius.
  const fingers=[
    [-126,-151,-151,-103,-175,-55,28],
    [-86,-132,-102,-75,-117,-18,32],
    [-30,-119,-42,-62,-51,-7,33],
    [25,-121,25,-65,25,-11,32],
    [84,-130,102,-102,123,-75,36],
    [63,-174,83,-146,97,-119,36]
  ];
  function openGlove(x,y,scale,front) {
    const light='#9bd9fb',shade='#62ade5',turn=.02;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    function stroke(a,b,m,n,u,v,r,col){
      ctx.strokeStyle=col;
      ctx.lineWidth=2*r;
      ctx.lineCap='round';
      ctx.beginPath();
      ctx.moveTo(a,b);
      ctx.quadraticCurveTo(2*m-(a+u)/2,2*n-(b+v)/2,u,v);
      ctx.stroke();
    }
    function finger(i,layer='both'){
      const [a,b,m,n,u,v,r]=fingers[i];
      if(layer!=='face')stroke(a,b,m,n,u,v,r,shade);
      if(layer==='base')return;
      const shrink=r*(.165+.23*turn*(i===5?.77:1));
      const ox=-shrink*.94,oy=-shrink*.91,foreshorten=i<3?turn*.66:0;
      stroke(a+ox,b+oy,m+ox,n+oy,u+ox+(m-u)*foreshorten,v+oy+(n-v)*foreshorten,r-shrink,light);
    }
    if(front){
      finger(4);
      finger(5,'base');
      finger(4,'face');
      finger(5,'face');
    }else{
      ctx.save();
      ctx.translate(-31,-277);
      ctx.rotate(.19);
      const w=223;
      box(-.38*w,-1200,.76*w,1211,29,'#234b9c');
      box(-w/2,-57,w,65,21,'#bed6ef');
      box(-w/2,-57,.36*w,51,15,'#fffcf4');
      oval(0,3,.4*w,17,'#20428e');
      ctx.restore();

      ctx.save();
      ctx.translate(-42,-183);
      ctx.rotate(.18);
      ctx.scale(119,79);
      box(-1,-1,2,2,.54,shade);
      ctx.clip();
      ctx.fillStyle=light;
      ctx.beginPath();
      ctx.moveTo(-1.1,-1.2);
      ctx.bezierCurveTo(-.42,-.78,.64-turn*.78,-.68,.84-turn*.79,-.17);
      ctx.quadraticCurveTo(.71-turn*.68,.92-turn*.43,-.06,.82-turn*.49);
      ctx.lineTo(-1.1,.86-turn*.22);
      ctx.fill();
      ctx.restore();
      finger(3);
      for(let i=0;i<3;i++)finger(i);
      ctx.save();
      ctx.translate(-42,-183);
      ctx.rotate(.18);
      ctx.save();
      ctx.scale(119,79);
      ctx.fillStyle=light;
      ctx.beginPath();
      ctx.moveTo(-.97,-.3);
      ctx.lineTo(.29-turn*.35,-.19);
      ctx.quadraticCurveTo(.56-turn*.22,.69-turn*.26,.08,.64-turn*.39);
      ctx.lineTo(-.96,.51);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha=.93;
      shape('M-96 49 Q-79 39 -46 44 L42 46 Q66 43 83 26 L93 47 Q64 56 46 68 Q7 55 -10 64 Q-44 50 -69 61Z',shade);
      ctx.restore();
    }
    ctx.restore();
  }

  // Rabbit origin is the centre of the head. Turn is the amount of visible
  // three-quarter profile. A zero value gives a symmetric frontal pose.
  function rabbit(turn,pitch=0,kick=0,skin=null,reveal=1) {
    const blush='#ff9ed0', shadow='#ed76af', light='#ffbcdc';
    ctx.save();
    ctx.rotate(-.15*kick);
    for (const side of [-1,1]) {
      const foot=skin?.footY?.(side)??(108+side*kick*9);
      oval(42*side,foot,36,14,shadow,side*.1+kick*.2);
      oval(42*side,foot-3,35,13,blush,side*.1+kick*.2);
    }
    oval(0,72,58,45,shadow);
    oval(-3,66,55,39,blush);
    oval(-19,48,28,9,light,-.22);
    skin?.body?.(ctx,reveal);
    ctx.restore();
    ctx.save();
    ctx.translate(0,-65);
    ctx.rotate(.07*turn+.06*kick);
    ctx.translate(0,65+pitch*3);
    for (const side of [-1,1]) {
      ctx.save();
      ctx.translate(46*side-turn*14,-77);
        ctx.rotate(side*(.31+(skin?.earSpread??0))+turn*.09+kick*.18);
      oval(0,0,21,57,shadow);
      oval(-3,-5,18,52,blush);
      oval(-8,-24,6,22,light);
      ctx.restore();
    }
    const head=new Path2D('M-100 5 C-100 -41 -61 -66 0 -66 C61 -66 100 -41 100 5 C100 44 60 68 0 68 C-60 68 -100 44 -100 5');
    shape(head,blush);
    ctx.save();
    ctx.clip(head);
    shape('M-104 9 C-74 58 58 48 102 -9 L106 84 H-108Z',shadow);
    oval(-44-turn*6,-42,39,12,light,-.33);
    for (const side of [-1,1]) {
      const eyeWidth=21-4*Math.max(0,turn*side);
      const x=side*(34-5*turn*turn)+turn*36;
      const height=51-6*Math.abs(pitch);
        if(skin?.eye)skin.eye(side,x,14+pitch*19,eyeWidth,height,navy);
        else box(x-eyeWidth/2,14+pitch*19-height/2,eyeWidth,height,11,navy);
    }
    ctx.restore();
      skin?.head?.(ctx,reveal);
    ctx.restore();
  }
  function claw(gap,loaded,turn=0,pitch=0,kick=0,release=0) {
    shape('M-42 -154 Q-34 -195 -16 -194 H16 Q34 -195 42 -154 Q46 -143 34 -143 H-34 Q-46 -143 -42 -154','#f7d3e7');
    for (const sign of [-1,1]) {
      ctx.save();
      ctx.scale(sign,1);
      const reach=40+gap*42;
      shape('M17 -147 Q'+reach+' -112 '+(22+gap*50)+' -67',null,navy,14);
      oval(22+gap*50,-67,9,11,navy);
      ctx.restore();
    }
    if(loaded) rabbit(turn,pitch,kick);
    shape('M0 -148 Q'+(turn*18)+' '+(-111-release*12)+' 0 '+(-68-release*47),null,navy,16);
  }
  function hanging(x,y,scale,angle,turn,cableTop,pitch=0,kick=0) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    ctx.translate(0,-170);
    ctx.rotate(angle);
    ctx.translate(0,170);
    // Keep the cable vertical above the joint.
    claw(0,true,turn,pitch,kick);
    ctx.translate(0,-170);
    ctx.rotate(-angle);
    shape('M0 '+cableTop+' V-18',null,navy,8);
    ctx.restore();
  }

  function face(x,y,spacing) {
    for(const side of [-1,1]){
      const ex=x+side*spacing;
      oval(ex,y,4.2,5.3,navy);
      oval(ex+1.7,y-2.5,1.45,1.5,'white');
      oval(ex+side*5,y+6,4,2.4,'#ffd4c9');
    }
    shape('M'+(x-3.5)+' '+(y+4)+' q3.5 7 7 0',null,navy,2);
  }
  function backPrizes() {
    star(452,293,46,'#f5a541',.13);
    face(452,289,10);
    ctx.save();
    ctx.translate(551,291);
    for (const [radius,stroke,color] of [[25,24,'#c8598b'],[25,19,'#ffbcac']]) {
      const ring=new Path2D();
      ring.arc(0,0,radius,0,tau);
      shape(ring,null,color,stroke);
    }
    for(let j=0;j<15;j++){
      ctx.rotate(tau/15);
      shape(j%2?'M-2 -28 L0 -23':'M-2 -24 L2 -27',null,['#8560ad','#fc816f','#fff1c9','#3c7cce'][j%4],2);
    }
    ctx.restore();
  }
  function frontPrizes() {
    shape('M538 341 L582 267 L621 344Z','#7857bb');
    shape('M535 341 L582 267 L596 344Z','#bd96ee');
    face(574,313,10);
    shape('M477 299 L476 274',null,navy,3);
    oval(476,272,6,6,'#926bcc');
    oval(474,270,4,4,'#d9b3ff');
    box(439,294,79,69,16,'#d65290');
    box(439,294,70,66,16,'#ef80b3');
    face(478,315,15);
  }
  function balls(row) {
    const colors=['#fff4f3','#b9def8','#f9e0eb','#9381c4','#ffe4ca','#fef9f8','#e0cbee'];
    for(let i=0;i<15;i++){
      const x=326+i*21+Math.sin(i*12+row)*6;
      const y=330+row*18+Math.cos(i*4+row)*7;
      oval(x,y,15,16,colors[(i*5+row)%colors.length]);
    }
  }
  // All parts share a fixed coordinate system. z=0 is the glass front,
  // positive z goes into the cabinet, negative z towards the player.
  function makeCamera([screenX,screenY,zoom,yaw,pitch,roll]) {
    const sinYaw=Math.sin(yaw), cosYaw=Math.cos(yaw);
    const sinPitch=Math.sin(pitch), cosPitch=Math.cos(pitch);
    const sinRoll=Math.sin(roll), cosRoll=Math.cos(roll);
    const focal=1180;
    function project(x,y,z=0) {
      const across=(x-472)*cosYaw+z*sinYaw;
      const depth=z*cosYaw-(x-472)*sinYaw;
      const vertical=(y-127)*cosPitch-depth*sinPitch;
      const distance=(y-127)*sinPitch+depth*cosPitch;
      const w=1+distance*zoom/focal;
      return {
        x:472+(screenX-472+zoom*(across*cosRoll-vertical*sinRoll))/w,
        y:264+(screenY-264+zoom*(across*sinRoll+vertical*cosRoll))/w,
        scale:zoom/w
      };
    }
    return project;
  }

  function machine(view,time,grip,press,lifted,drawLift) {
    const project=makeCamera(view);
    const yaw=view[3], roll=view[5];
    function panel(points,fill) {
      const path=new Path2D();
      for(const vertex of points) {
        const p=project(...vertex);
        path.lineTo(p.x,p.y);
      }
      path.closePath();
      shape(path,fill,fill,.55);
    }
    function front(x,y,w,h,z,color) {
      panel([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],color);
    }
    function horizontal(x,y,z,w,d,color) {
      panel([[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]],color);
    }
    function beam(x,y,z,w,h,d,top,side,fill) {
      const end=x+w;
      panel([[end,y,z],[end,y,z+d],[end,y+h,z+d],[end,y+h,z]],side);
      if(project(x,y,z+d).y<project(x,y,z).y) horizontal(x,y,z,w,d,top);
      else horizontal(x,y+h,z,w,d,side);
      front(x,y,w,h,z,fill);
    }
    // Small graphics use the local tangent plane. Round toys face the
    // camera so that a change of viewing angle never stretches a face.
    function plane(x,y,z,draw,flat=false) {
      const p=project(x,y,z);
      const u=project(x+1,y,z);
      const v=flat ? project(x,y,z-1) : project(x,y+1,z);
      ctx.save();
      ctx.transform(u.x-p.x,u.y-p.y,v.x-p.x,v.y-p.y,p.x,p.y);
      draw();
      ctx.restore();
    }
    function toy(x,y,z,draw) {
      const p=project(x,y,z);
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(roll);
      ctx.scale(p.scale,p.scale);
      ctx.translate(-x,-y);
      draw();
      ctx.restore();
    }
    function line(a,b,size,color) {
      const start=project(...a), end=project(...b);
      const path=new Path2D();
      path.moveTo(start.x,start.y);
      path.lineTo(end.x,end.y);
      shape(path,null,color,size*(start.scale+end.scale)/2);
    }
    function post(x,z) {
      beam(x,116,z,18,229,17,'#b3ebff','#58a5db','#8dd6f9');
      front(x+1,118,4,225,z,'#b1e5ff');
    }

    // Enclosure, ceiling, and the rail across the middle of the cabinet.
    front(296,116,352,230,185,'#f2b5d4');
    for(let x=319;x<642;x+=23) {
      for(let y=131;y<342;y+=23) {
        plane(x,y,185,()=>oval(0,0,3,3,'#dd6398'));
      }
    }
    panel([[314,117,184],[391,117,184],[537,345,184],[459,345,184]],'#ffffff35');
    beam(296,375,-67,352,244,252,'#8fcff7','#5199d4','#66aee4');
    beam(284,345,0,376,39,185,'#a8c6ef','#f5b4d0','#fcd8ea');
    horizontal(296,116,0,352,185,'#78bde9');
    post(296,168);
    post(630,168);
    line([313,123,81],[631,123,81],6,navy);
    const prizeDepth=81;
    const target=project(grip.x,grip.y,prizeDepth);
    const rail=project(grip.x,123,prizeDepth);

    // Keep the layers of prizes separated in depth, including the near
    // edge of the ball pit which hides the rabbit's feet before pickup.
    toy(522,302,131,backPrizes);
    toy(472,335,122,()=>balls(0));
    toy(477,311,70,frontPrizes);
    if (lifted) {
      if (drawLift) drawLift({target,rail,roll});
    } else {
      toy(392,306,prizeDepth,()=>{
        ctx.translate(392,306);
        ctx.scale(.343,.343);
        rabbit(-yaw);
      });
      const hub=project(grip.x,grip.y-63,prizeDepth);
      line([grip.x,123,prizeDepth],[grip.x,grip.y-63,prizeDepth],2.8,navy);
      ctx.save();
      ctx.translate(target.x,target.y);
      ctx.rotate(Math.atan2(hub.x-target.x,target.y-hub.y));
      ctx.scale(.343*target.scale,.343*target.scale);
      claw(grip.gap,false);
      ctx.restore();
    }
    toy(472,345,36,()=>balls(1));
    panel([[320,320,13],[404,320,13],[404,345,13],[320,345,13]],'#ffcee17a');
    line([320,320,13],[404,320,13],3,pink);
    line([404,320,13],[404,345,13],3,pink);
    panel([[648,116,0],[648,116,185],[648,345,185],[648,345,0]],'#9cddfc35');
    panel([[342,218,0],[410,116,0],[421,116,0],[353,218,0]],'#ffffff82');
    panel([[366,211,0],[434,116,0],[438,116,0],[371,211,0]],'#ffffff82');
    post(296,0);
    post(630,0);
    // Fixed-volume arched marquee, with the same curve on both sides.
    beam(296,102,0,352,15,186,'#a9ddfb','#62afe3','#89ccf2');
    const rim=[];
    for(let i=0;i<=40;i++) {
      const a=i*Math.PI/40;
      rim.push([472-189*Math.cos(a),58-86*Math.sin(a)]);
    }
    const outer=[[283,127],...rim,[661,127]];
    for(let i=1;i<outer.length;i++) {
      const a=outer[i-1], b=outer[i];
      panel([[...a,-12],[...b,-12],[...b,20],[...a,20]],i<22?'#ff97c2':'#cb488c');
    }
    horizontal(283,127,-12,378,32,'#c9488e');
    panel(outer.map(p=>[...p,-12]),pink);
    front(283,116,378,11,-12,'#d95697');
    const inset=rim.map(([x,y])=>[472+(x-472)*.88,60+(y-58)*.78,-12]);
    panel([[305,98,-12],...inset,[639,98,-12]],'#fff0f6');
    for(let i=0;i<4;i++) {
      plane(400+i*48,51,-12,()=>type('TANG'[i],0,20,55,blue,1.05));
    }
    for(let i=0;i<=20;i++) {
      const a=Math.PI*i/20;
      plane(472+177*Math.cos(a),60-76*Math.sin(a),-13,()=>{
        oval(0,0,10,10,'#ffabd2');
        oval(0,0,6,6,Math.sin(time*12+i*.7)>.32?'#ffdd9b':'#fff9f9');
      });
    }
    for(const x of [294,650]) plane(x,86,-13,()=>oval(0,0,6,6,'white'));
    for(let z=1;z>-12;z-=2) plane(472,-44,z,()=>star(0,0,35,'#ee982e'));
    plane(472,-44,-12,()=>star(0,0,35,'#ffdf46'));

    // The joystick, button and slot sit on one horizontal control deck.
    front(316,424,312,177,-67,'#9ad8f8');
    front(329,434,108,108,-67,'#ffe5f0');
    front(340,448,86,78,-67,navy);
    front(340,462,86,18,-67,'#293479');
    plane(548,479,-67,()=>{
      oval(0,0,34,34,'#da5795');
      oval(-2,-4,33,33,pink);
      star(-2,-5,22,'#fff6f8');
    });
    beam(284,345,-90,376,39,90,'#fffafb','#f5b4d0','#fcd8ea');
    front(284,377,376,7,-90,pink);
    plane(352,345,-45,()=>oval(0,0,27,24,navy),true);
    line([352,344,-45],[343,298,-45],7,'#788fb0');
    toy(343,298,-45,()=>{
      oval(343,298,17,17,'#da478b');
      oval(340,295,14,14,pink);
      oval(336,291,7,4,'#ffb1cf',-.6);
    });
    const buttonY=333+press*8;
    plane(478,345,-44,()=>oval(0,0,31,31,'#f0dbea'),true);
    for(let y=344;y>buttonY;y-=.5) {
      plane(478,y,-44,()=>oval(0,0,24,24,'#d95193'),true);
    }
    plane(478,buttonY,-44,()=>{
      oval(0,0,24,24,pink);
      oval(-9,-6,9,6,'#ffb9da');
    },true);
    plane(478,345,-80,()=>type('START',0,0,7,navy,1.2),true);
    horizontal(564,344,-80,52,70,'#f9e9f1');
    horizontal(584,343,-63,12,42,navy);
    plane(590,343,-75,()=>type('COIN',0,0,7,navy,1.2),true);
    return {
      button:project(478,buttonY,-44),
      slot:project(590,343,-42),
      slotBack:project(590,343,-21),
      slotFront:project(590,343,-63),
      target,rail,roll
    };
  }
  return {type, coin, glove, openGlove, sparkle, hanging, machine, blue, pink,
    rabbit, claw, shape, oval, box, star, face, navy};
}
