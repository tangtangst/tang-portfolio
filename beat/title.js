// Original title paths are rasterized directly at the current display resolution.
function drawBeatTitle(c,{W,F,N,pi,at,rec,el,path,heart,spark,grd,ink}){
 function dots(x,y,w,h,col,k=13,r=2){for(let i=x;i<x+w;i+=k)for(let j=y;j<y+h;j+=k)el(i,j,r,col)}
 function bow(x,y,s,a){
 at(x,y,a,s,()=>{
 for(let d of [-1,1])at(0,0,0,1,()=>{c.scale(d,1);
 path('M2 7 L17 2 Q30 23 45 34L25 34 19 48Z','#f86fac',W,5);
 const shape='M4 -5Q47 -54 57 -25Q75 46 5 13Z';
 path(shape,grd(-34,62,'#ffccea','#fc6caf'),W,6);
 path('M18 0 Q26 -7 37 -7 M16 5L29 10',null,'#de559a',4);
 el(44,-18,4,W);el(52,6,3,W)
 });
 el(0,2,15,'#ff76b3',W,5);spark(0,1,8,F)
 })
}

 const jam='#dc4b8f',rasp='#f573aa',soda='#61c9f0',cream='#fff8df';
 function sprinkle(x,y,r,a,f,outline=W){
   at(x,y,a,r/100,()=>path('M-12 -87Q0 -107 12 -87L38 -48 85 -37Q110 -31 93 -12L61 23 65 69Q68 95 45 84L0 64 -45 84Q-68 95 -65 69L-61 23 -93 -12Q-110 -31 -85 -37L-38 -48Z',f,outline,8))
 }
 const puff='M-14 -88Q0 -108 14 -88L39 -53L84 -40Q111 -34 92 -12L64 20L66 65Q68 91 44 82L0 67L-44 82Q-68 91 -66 65L-64 20L-92 -12Q-111 -34 -84 -40L-39 -53Z';
 function token(x,y,r,a,f,stroke,weight=6){at(x,y,a,r/100,()=>path(puff,f,stroke,weight))}
 rec(0,0,1600,900,grd(0,900,'#ffb3d6','#ffcde3','#ffe0f2'));
 for(let i=0;i<40;i++)for(let j=0;j<23;j++)if((i+j)%2){
  c.globalAlpha=.095*Math.min(1,Math.abs(i-19.5)/12);
  rec(i*40,j*40,40,40,W)
 }
 c.globalAlpha=1;
 for(let i of [-130,176,474,854,1170,1473,1810]){
  at(i,460,pi*-.25,1,()=>{
    rec(-840,-40,1680,80,'#ffffff1c',40);
    rec(-590,-65,350,11,'#ffffff50',9);rec(214,51,496,10,'#ffffff4d',9)
  })
 }
 token(-16,773,249,-.22,'#ffa3cc');token(1585,146,238,.26,'#ffa8d4');
 for(const x of [0,1360])dots(x,0,240,900,'#ffffff41',12,1.55)
 for(const [x,y,r] of [[126,300,23],[162,335,10],[372,133,14],[565,199,20],[1433,176,25],[1481,670,23],[1444,642,10],[984,723,23],[745,804,10],[316,775,15],[113,574,10]])spark(x,y,r,F);
  at(800,435,-.096,.985,()=>{
   const glyphs=[
    'M-46 -43H46V-17H16V43H-16V-17H-46Z',
    'M-49 43L-17 -43H17L49 43H17L13 30H-15L-19 43ZM-10 9H9L0 -21Z',
    'M-43 43V-43H-13L14 -1V-43H43V43H15L-14 0V43Z',
    'M43 -25L16 -18C7 -32 -18 -26 -18 0Q-18 28 15 22V14H-1V-4H44V32Q28 46 0 46C-61 46 -61 -46 0 -46Q31 -46 43 -25Z'
,
 'M-43 -43H6Q39 -43 39 -21Q39 -6 25 -2Q46 0 46 19Q46 43 11 43H-43ZM-13 -25V-9H0Q11 -9 11 -17Q11 -25 0 -25ZM-13 9V25H3Q16 25 16 17Q16 9 3 9Z',
 'M-39 -43H39V-20H-9V-10H31V9H-9V20H40V43H-39Z',
 'M-17 -44H17L12 9H-12ZM-15 30A15 15 0 1 1 15 30A15 15 0 1 1 -15 30Z'
 ].map(d=>new Path2D(d));
 const rows=[
 [0,-394,-111,-.118,1.9],[1,-204,-131,-.025,1.94],[2,1,-135,.04,1.96],[3,204,-128,.106,1.96],
 [4,-359,104,-.095,2.18],[5,-147,88,-.04,2.14],[1,69,86,.00,2.16],[0,285,99,.068,2.17],[6,452,101,.136,2.15]];
 const mark=(j,f,b,shift=0)=>{
 for(let i=0;i<rows.length;i++){
    const [g,x,y,rot,mag]=rows[i];
    at(x,y+shift,rot,mag,()=>{
      c.translate(-x*.00057*j,j);
      const col=typeof f==='function'?f(i):f;
      c.fillStyle=c.strokeStyle=col;
      c.lineWidth=b;c.fill(glyphs[g],'evenodd');c.stroke(glyphs[g])
    })
 }
 };
 at(423,-68,.205,.98,()=>{
  const pink='#ff9ed0';
  for(const k of [-1,1])at(46*k,-77,k*.30,1,()=>{
   el(0,0,21,pink,W,6,56);el(0,-5,10,'#ffdaeb',null,0,37)
  });
  el(0,0,99,pink,W,7,67);
  for(const k of [-1,1])rec(k*34-10,-14,20,48,N,10);
  for(const [col,w] of [[W,17],[soda,9]])path('M-101 8C-117-104 117-104 101 8',null,col,w);
  for(const k of [-1,1])at(96*k,12,.15*k,1,()=>{
   rec(-17,-27,34,54,soda,13,W,5);heart(0,1,10,W)
  });
 });
 mark(11,'#e596bb',22,7);mark(11,W,23);mark(0,W,23);
 // Draw the extrusion once. Repeated shifted strokes harden subpixel edges,
 // particularly on the almost vertical sides of the N.
 const depth=10;
 const nWall=new Path2D('M-43 53V-43H-13L14 -1V-43H43V53H15L-14 10V53Z');
 // Connect the exposed corners of the back face to the front face.
 const corners=[
   [[-46,-17],[46,-17],[-16,43],[16,43]],
   [[-49,43],[-19,43],[17,43],[49,43]],[],
   [[43,-25],[16,-18],[44,32]],
   [[-43,43],[39,-21],[46,19]],
   [[-39,43],[39,-20],[31,9],[40,43]],
   [[-12,9],[12,9]]
 ];
 for(const [g,x,y,rot,mag] of rows)at(x,y,rot,mag,()=>{
   const dx=-x*.00057*depth;
   c.fillStyle=c.strokeStyle='#c53478';c.lineWidth=6.3;
   if(g===2){c.fill(nWall);c.stroke(nWall);return}
   c.beginPath();
   for(const [u,v] of corners[g]){c.moveTo(u,v);c.lineTo(u+dx,v+depth)}
   c.stroke();
   c.translate(dx,depth);
   c.fill(glyphs[g],'evenodd');c.stroke(glyphs[g]);
 });
 mark(0,'#ff8dbf',6.3);
 for(let [g,x,y,rot,mag] of rows)at(x,y,rot,mag,()=>{
  c.translate(0,1.7);c.strokeStyle='#ffbdd8';c.lineWidth=2.4;c.stroke(glyphs[g])
 });
 // Cream ribbon
 at(0,21,0,.965,()=>{
 for(let d of [-1,1])at(0,0,0,1,()=>{
  c.scale(d,1);
  path('M311 234 L462 211 431 249 472 278 334 300Z','#ffe7a2',jam,5);
  path('M332 278L369 231 339 299Z','#ffb499',jam,4)
 });
 path('M-367 201 Q-12 246 367 201L347 279Q0 321 -347 279Z',cream,jam,6);
 path('M-346 218 Q0 260 346 218',null,W,7);
 for(let d of [-1,1])at(0,0,0,1,()=>{
  c.scale(d,1);
  for(let i=0;i<12;i++){
    const h=[8,16,23,15,26,12,16,9,14,7,12,6][i];
    rec(60+i*17,259-(60+i*17)**2*.000255-h/2,9,h,'#f499b7',5)
  }
  spark(293,238,14,'#ffb654')
 })
 heart(0,262,25,'#ff83b8');
 });
 at(-522,59,-.23,1,()=>{
  const ring=(radius,waves,color,edge,b)=>{
    const body=new Path2D();
    for(let i=0;i<=180;i++){
     const t=i*pi/90,r=radius+waves*Math.sin(9*t);
     body.lineTo(r*Math.cos(t),r*Math.sin(t))
    }
    body.closePath();body.moveTo(24,0);body.arc(0,0,24,0,-2*pi,true);body.closePath();
    ink(body,color,edge,b);
  };
  ring(75,0,'#ffda91',W,8);
  ring(63,4,'#ff92bd','#ed659c',3);
  for(let i=0;i<14;i++){
   let t=i*pi/7,r=i%2?49:38;
   at(r*Math.cos(t),r*Math.sin(t),t+(i%2?1.12:-.6),1,()=>rec(-7,-3,14,6,[W,soda,'#fff69e',jam][i%4],3))
  }
 });
 bow(-424,-198,1.04,-.30);
 sprinkle(264,-229,43,.16,'#ffe471');
 sprinkle(535,-12,28,.25,'#ffdb5a');
 spark(-226,10,22,soda);spark(188,5,14,'#ffd752');
 for(let [x,y,z] of [[-571,-95,24],[563,-84,16],[189,-265,13],[-329,347,14]])spark(x,y,z,W);
 })
}
