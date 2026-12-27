// All rendering paths share geometry, materials, and the camera.
function makeToyModels(withExtras=false,{faces=true}={}) {
  const {vertices,indices,models}=buildToys(withExtras,faces);
  let gpu,software,current;
  try { gpu=makeGpuToys(vertices,indices,models); }
  catch(error){console.warn('Switching to software 3D',error)}
  return {
    render(items,unit,ratio,moving) {
      if(gpu&&gpu.render(items,unit,ratio)) {
        current=gpu;
      } else {
        gpu=null;
        current=software??=makeSoftwareToys(vertices,indices,models);
        current.render(items,unit,ratio,moving);
      }
    },
    draw(ctx,i) {current.draw(ctx,i)}
  };
}

function buildToys(withExtras,faces=true) {
  const vertices=[], indices=[], models={};
  const pi=Math.PI, tau=pi*2, sin=Math.sin, cos=Math.cos;
  const navy=0x172258;
  function point(x,y,z,nx,ny,nz,c) {
    vertices.push(x,y,z,nx,ny,nz,(c>>16)/255,((c>>8)&255)/255,(c&255)/255);
    return vertices.length/9-1;
  }
  function strip(a,b) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      indices.push(a[i],a[j],b[i],b[i],a[j],b[j]);
    }
  }
  function model(name,build) {
    const offset=indices.length,first=vertices.length/9;
    build();
    models[name]={first,end:vertices.length/9,offset:offset*4,count:indices.length-offset};
  }
  function circle(x,y,r,n=64) {
    return Array.from({length:n},(_,i)=>[x+r*cos(i*tau/n),y+r*sin(i*tau/n)]);
  }
  function contour(d,n=128) {
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',d);
    const len=path.getTotalLength();
    return Array.from({length:n},(_,i)=>{
      const p=path.getPointAtLength(len*i/n);
      return [p.x,p.y];
    });
  }
  // Sweep a rounded bevel along an outline, with a matching inner wall
  // for hollow parts. All points are in the same local XYZ coordinates.
  function body(path,z,depth,b,c,inner=null) {
    const pts=typeof path==='string'?contour(path):path;
    const count=pts.length;
    const mean=pts.reduce(([x,y],[u,v])=>[x+u/count,y+v/count],[0,0]);
    function wall(loop,sign) {
      let area=0;
      loop.forEach(([x,y],i)=>{const q=loop[(i+1)%count];area+=x*q[1]-y*q[0]});
      const dir=sign*Math.sign(area);
      const normals=loop.map((p,i)=>{
        const a=loop[(i+count-1)%count],d=loop[(i+1)%count];
        const dx=d[0]-a[0],dy=d[1]-a[1],k=dir/Math.hypot(dx,dy);
        return [dy*k,-dx*k];
      });
      let previous;
      const ends=[];
      for(const face of [-1,1]) {
        for(let j=0;j<=5;j++) {
          const t=(face<0?5-j:j)*pi/10;
          const inset=b*(1-cos(t));
          const level=z+face*(depth/2-b+b*sin(t));
          const ring=loop.map(([x,y],i)=>{
            const [nx,ny]=normals[i];
            return point(x-inset*nx,y-inset*ny,level,nx*cos(t),ny*cos(t),face*sin(t),c);
          });
          if(previous) strip(previous,ring);
          if(j===(face===1?5:0)) ends.push(ring);
          previous=ring;
        }
      }
      return ends;
    }
    const rim=wall(pts,1),hole=inner&&wall(inner,-1);
    for(let j=0;j<2;j++) {
      if(hole) strip(rim[j],hole[j]);
      else {
        const sign=j?1:-1;
        const center=point(...mean,z+sign*depth/2,0,0,sign,c);
        rim[j].forEach((id,i)=>indices.push(id,center,rim[j][(i+1)%count]));
      }
    }
  }
  function ball(x,y,z,rx,ry,rz,c) {
    let prev;
    for(let j=0;j<=14;j++) {
      const t=pi*(j/14-.5);
      const row=circle(0,0,cos(t),24).map(([u,v])=>
        point(x+rx*u,y+ry*v,z+rz*sin(t),u/rx,v/ry,sin(t)/rz,c));
      if(prev) strip(prev,row);
      prev=row;
    }
  }
  function eyes(y,z,k) {
    if(!faces)return;
    for(const side of [-1,1]) {
      for(const s of [-1,1]) {
        const x=s*13*k;
        ball(x,y,z*side,4.8*k,6*k,2.7,navy);
        ball(x+s*1.5*k,y-2.5*k,(z+2.45)*side,1.55,1.55,.72,0xffffff);
        ball(x+s*6*k,y+6*k,z*side,4*k,2.3*k,1,0xffd5ce);
      }
      for(let j=-4;j<=4;j++){
        ball(j*k,y+(7-j*j*.2)*k,z*side,1.35*k,1.45*k,1.45,navy);
      }
    }
  }
  function star(r,z,depth,c) {
    const pts=[];
    for(let i=0;i<10;i++) {
      const a=i*pi/5,R=i%2?r*.56:r;
      pts.push([R*sin(a),-R*cos(a)]);
    }
    const round=(i,dir)=>pts[i].map((p,k)=>p*.83+.17*pts[(i+dir+10)%10][k]);
    const d=pts.map((p,i)=>(i?'L':'M')+round(i,-1)+'Q'+p+' '+round(i,1)).join('')+'Z';
    body(d,z,depth,Math.min(depth*.38,r*.072),c);
  }
  model('coin',()=>{
    body(circle(0,0,43),0,20,4,0xffaf23);
    body(circle(0,0,39),0,21.5,2,0xffbf2c);
    for(const side of [-1,1]) star(27,side*12,4,0xfff3bb);
  });
  model('ticket',()=>{
    body('M-40 -33H40Q48 -33 48 -25V-11C34 -7 34 7 48 11V25Q48 33 40 33H-40Q-48 33 -48 25V11C-34 7 -34 -7 -48 -11V-25Q-48 -33 -40 -33Z',0,23,4,0x53b7ff);
    for(const side of [-1,1]){
      star(21,side*12.8,3.6,0xe2f6ff);
      for(let y=-23;y<24;y+=8) ball(-29,y,11.6*side,1.3,2.45,.85,0xb3e7ff);
    }
  });
  model('scissors',()=>{
    for(const s of [-1,1]){
      body(circle(20*s,21,21),0,17,4.5,0xcd9bff,circle(20*s,21,10));
      body(s===1?'M-6 7Q0 -51 15 -49Q29 -42 6 9Z':'M6 7Q0 -51 -15 -49Q-29 -42 -6 9Z',s*3,10,3,0xe9caff);
    }
    body(circle(0,0,6),0,21,2,0xffedff);
  });
  model('heart',()=>{
    body('M0 41C-8 40 -51 6 -45 -18C-40 -43 -13 -46 0 -28C14 -46 41 -43 46 -18C52 7 9 41 0 41Z',0,35,10,0xff80b4);
  });
  const triangleModel=(name,color)=>model(name,()=>{
    body('M-44 28L-6 -40Q0 -50 6 -40L44 28Q49 38 38 38H-38Q-49 38 -44 28Z',0,32,5,color);
    eyes(10,16,1.03);
  });
  triangleModel('triangle',0xc295fa);
  model('donut',()=>{
    body(circle(0,0,44),0,29,13,0xf8769e,circle(0,0,14));
    body(circle(0,0,41),0,31,10,0xffb99e,circle(0,0,17));
    for(let i=0;i<18;i++) {
      const a=tau*i/18;
      const c=[0xa576cd,0xff706e,0xfff7d2,0x5893dc,0xfff7cc][i%5];
      for(const s of [-1,1])ball(29*cos(a),29*sin(a),s*15.6,i%2?3.5:1.45,i%2?1.45:3.5,1.5,c);
    }
  });
  const robotModel=(name,color)=>model(name,()=>{
    body('M-43 25V-10Q-43 -28 -25 -28H25Q43 -28 43 -10V25Q43 39 29 39H-29Q-43 39 -43 25Z',0,43,9,color);
    eyes(0,21.5,1.25);
    ball(0,-34,0,2.8,15,2.8,navy);
    ball(0,-48,0,10,10,10,0xbb8df2);
    for(const s of [-1,1])ball(42*s,6,0,5,11,10,0xe65593);
  });
  // The about page keeps its original smiley toys. The orbit uses the beat display.
  if(withExtras)robotModel('robot',0xff80b7);
  else model('robot',()=>{
    const pink=0xff80b7,berry=0xe75492,cream=0xfff9ee,grape=0xb585f5,blue=0x55c9ff;
    function pad(x,y,w,h,r,z,depth,bevel,color){
      const l=x-w/2,t=y-h/2,b=y+h/2,right=x+w/2;
      const points=[];
      for(let j=0;j<4;j++)for(let i=0;i<=14;i++){
        const a=(j-1+i/14)*pi/2;
        points.push([(j===0||j===1?right-r:l+r)+r*cos(a),(j===0||j===3?t+r:b-r)+r*sin(a)]);
      }
      body(points,z,depth,bevel,color);
    }
    // Turn a rounded ear pad onto each side.
    function ear(side){
      const base=vertices.length;
      pad(0,5,32,35,13,43,9,4,0x976ddd);
      pad(0,5,30,33,12,46,8,3.7,grape);
      pad(0,5,25,28,10,49,6,2.9,cream);
      pad(0,5,21,24,8,51,6,2.9,blue);
      for(let i=base;i<vertices.length;i+=9)for(let j=i;j<=i+3;j+=3){
        const x=vertices[j];vertices[j]=side*vertices[j+2];vertices[j+2]=-side*x;
      }
    }
    pad(0,5.5,84,65,17,0,40,9,pink);
    ball(0,-27,0,7,3.5,6,berry);
    ball(0,-36,0,2.8,12,2.8,navy);
    ball(0,-49,0,9.7,9.7,9.7,grape);
    for(const side of [-1,1]){
      ear(side);
      pad(0,6,66,43,12,20*side,4.5,2.1,0xec619d);
      pad(0,5,65,43,12,21*side,5,2.3,0xffdbea);
      pad(0,5,59.7,37.7,9.5,22.5*side,5,2.3,0x252c66);
      for(let i=0;i<5;i++){
        const h=[10,19,26,15,21][i];
        pad(side*(i-2)*9.2,5,5.45,h,2.69,25*side,2.5,1.1,[0x52dbff,0x77edff,0xffdd63,0xff85bb,0xffa6cf][i]);
      }
    }
  });
  const starModel=(name,color)=>model(name,()=>{
    star(50,0,26,color);
    eyes(-2,13,1.04);
  });
  starModel('star',0xffbd3b);
  if(withExtras){
    robotModel('lilac',0xab80ff);
    robotModel('blue',0x67cbff);
    triangleModel('peach',0xff994c);
    starModel('pinkstar',0xffb2d2);
    starModel('pearl',0xffedcd);
    for(const [name,color] of [['marshmallow',0xfff7ff],['lemon',0xffdb4c]]){
      model(name,()=>{
        body('M-42 25V-23Q-42 -39 -26 -39H26Q42 -39 42 -23V25Q42 40 26 40H-26Q-42 40 -42 25Z',0,33,8,color);
        eyes(0,16.5,1.15);
      });
    }
  }
  model('camera',()=>{
    body('M-10 -23L-6 -40Q-4 -45 3 -45H19Q25 -45 26 -40L30 -23Z',0,24,3,0xf773ac);
    body('M-47 22V-18Q-47 -32 -33 -32H33Q47 -32 47 -18V22Q47 35 34 35H-34Q-47 35 -47 22Z',0,37,7,0xff85bd);
    body('M-36 -17Q-36 -23 -30 -23H14Q19 -23 19 -17V17Q19 23 14 23H-30Q-36 23 -36 17Z',-18.6,3,1,navy);
    for(const y of [-11,3,14])ball(30,y,-19,4,4,2,0xffdded);
    body(circle(4,3,24),21,14,3,0xe3528a);
    body(circle(4,3,23),28,8,2,0xffd9f1);
    ball(4,3,32,18.5,18.5,4,navy);
    ball(-3,-3,35.4,5,4,1,0x879ee1);
    ball(-27,-20,19,9,4.4,2,0xffedfb);
  });

  return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices),models};
}

function makeGpuToys(vertices,indices,models) {
  const sheet=document.createElement('canvas');
  const gl=sheet.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  if(!gl) return null;
  const program=gl.createProgram();
  function shader(type,source) {
    const part=gl.createShader(type);
    gl.shaderSource(part,'#version 300 es\n'+source);
    gl.compileShader(part);
    if(!gl.getShaderParameter(part,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part));
    gl.attachShader(program,part);
    gl.deleteShader(part);
  }
  shader(gl.VERTEX_SHADER,`
    layout(location=0) in vec3 vertex;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec3 paint;
    uniform vec2 angle;
    out vec3 n, rgb, position;
    void main(){
      vec2 c=cos(angle), s=sin(angle);
      mat3 yaw=mat3(c.x,0.,-s.x, 0.,1.,0., s.x,0.,c.x);
      mat3 pitch=mat3(1.,0.,0., 0.,c.y,s.y, 0.,-s.y,c.y);
      position=pitch*yaw*vertex;
      n=pitch*yaw*normal;
      rgb=paint;
      gl_Position=vec4(position.x/76.,-position.y/76.,-position.z/100.,1.-position.z/480.);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    in vec3 n,rgb,position;
    out vec4 color;
    void main(){
      vec3 N=normalize(n);
      vec3 light=normalize(vec3(-0.46,-0.86,0.66));
      vec3 eye=normalize(vec3(0.,0.,480.)-position);
      float diffuse=dot(N,light);
      float gloss=max(0.,dot(N,normalize(eye+light)));
      float fill=0.5+0.5*diffuse;
      float edge=pow(1.-clamp(dot(N,eye),0.,1.),3.);
      vec3 lit=rgb*mix(vec3(.66,.53,.7),vec3(1.12,1.13,1.12),fill);
      lit+=(vec3(1.)-min(lit,vec3(1.)))*(.46*pow(gloss,42.)+.058*pow(gloss,7.));
      lit+=vec3(.23,.24,.31)*edge;
      color=vec4(lit,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const angle=gl.getUniformLocation(program,'angle');
  const vb=gl.createBuffer(),ib=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i);
  }
  gl.enable(gl.DEPTH_TEST);
  // Render the nine slots in a single pass before compositing each one at
  // its projected depth, so the rabbit and the clouds can occlude the toys.
  let cell=0;
  function render(items,unit,ratio) {
    if(gl.isContextLost()) return false;
    const pixels=Math.min(768,Math.max(128,Math.ceil(unit*ratio*6.7/16)*16));
    if(cell!==pixels) {
      cell=pixels;
      sheet.width=sheet.height=cell*3;
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    for(const p of items) {
      const part=models[p.item.model];
      gl.viewport((p.i%3)*cell,(2-Math.floor(p.i/3))*cell,cell,cell);
      gl.uniform2f(angle,p.yaw,p.pitch);
      gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_INT,part.offset);
    }
    return !gl.isContextLost();
  }
  function draw(ctx,i) {
    ctx.drawImage(sheet,(i%3)*cell,Math.floor(i/3)*cell,cell,cell,-76,-76,152,152);
  }
  return {render,draw};
}

// Software path for browsers without WebGL, or after a GPU context loss.
// Project the same indexed meshes, including the bevels and lens. Interpolate
// their normals in screen space, then light the nearest surface of each pixel.
function makeSoftwareToys(vertices,indices,models) {
  const slots=[];
  const screen=new Float32Array(vertices.length/9*6);
  let depth=new Float32Array(0);
  const lightLength=Math.sqrt(.46*.46+.86*.86+.66*.66);
  const lx=-.46/lightLength,ly=-.86/lightLength,lz=.66/lightLength;
  function raster(part,yaw,pitch,image) {
    const n=image.width,half=n/2;
    const pixels=image.data;
    if(depth.length<n*n)depth=new Float32Array(n*n);
    depth.fill(-Infinity,0,n*n);
    pixels.fill(0);
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
    const v=vertices,s=screen;
    for(let i=part.first;i<part.end;i++) {
      const j=i*9,k=i*6;
      const x=cy*v[j]+sy*v[j+2],z=cy*v[j+2]-sy*v[j];
      const y=cx*v[j+1]-sx*z,d=sx*v[j+1]+cx*z;
      const q=1/(1-d/480);
      s[k]=half-.5+x*q*half/76;
      s[k+1]=half-.5+y*q*half/76;
      s[k+2]=d*q;
      const nz=cy*v[j+5]-sy*v[j+3];
      s[k+3]=(cy*v[j+3]+sy*v[j+5])*q;
      s[k+4]=(cx*v[j+4]-sx*nz)*q;
      s[k+5]=(sx*v[j+4]+cx*nz)*q;
    }
    const start=part.offset/4;
    for(let t=start;t<start+part.count;t+=3) {
      const a=6*indices[t],b=6*indices[t+1],c=6*indices[t+2];
      const ax=s[a],ay=s[a+1],bx=s[b],by=s[b+1],cx=s[c],cy=s[c+1];
      const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));
      const right=Math.min(n-1,Math.floor(Math.max(ax,bx,cx)));
      const top=Math.max(0,Math.ceil(Math.min(ay,by,cy)));
      const bottom=Math.min(n-1,Math.floor(Math.max(ay,by,cy)));
      if(left>right||top>bottom) continue;
      const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
      if(Math.abs(det)<1e-7)continue;
      const ux=(cy-ay)/det,uy=(ax-cx)/det,vx=(ay-by)/det,vy=(bx-ax)/det;
      const color=indices[t]*9+6;
      for(let y=top;y<=bottom;y++) {
        let u=(left-ax)*ux+(y-ay)*uy,w=(left-ax)*vx+(y-ay)*vy;
        for(let x=left;x<=right;x++,u+=ux,w+=vx) {
          const r=1-u-w;
          if(u<-.000001||w<-.000001||r<-.000001)continue;
          const i=y*n+x;
          const z=r*s[a+2]+u*s[b+2]+w*s[c+2];
          if(z<=depth[i])continue;
          depth[i]=z;
          let nx=r*s[a+3]+u*s[b+3]+w*s[c+3];
          let ny=r*s[a+4]+u*s[b+4]+w*s[c+4];
          let nz=r*s[a+5]+u*s[b+5]+w*s[c+5];
          const norm=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
          nx*=norm;ny*=norm;nz*=norm;
          const ex=(half-.5-x)*76/half,ey=(half-.5-y)*76/half;
          const eye=1/Math.sqrt(ex*ex+ey*ey+480*480);
          const view=(ex*nx+ey*ny+480*nz)*eye;
          const diffuse=nx*lx+ny*ly+nz*lz,fill=.5+.5*diffuse;
          const h=Math.max(0,(view+diffuse)/Math.sqrt(2+2*eye*(ex*lx+ey*ly+480*lz)));
          const h2=h*h,h7=h2*h2*h2*h,h14=h7*h7;
          const spec=.46*h14*h14*h14+.058*h7;
          const edge=(1-Math.max(0,view))**3;
          const k=i*4;
          pixels[k]=255*(v[color]*(.66+.46*fill)*(1-spec)+spec+.23*edge);
          pixels[k+1]=255*(v[color+1]*(.53+.60*fill)*(1-spec)+spec+.24*edge);
          pixels[k+2]=255*(v[color+2]*(.70+.42*fill)*(1-spec)+spec+.31*edge);
          pixels[k+3]=255;
        }
      }
    }
  }
  function render(items,unit,ratio,moving) {
    // Reuse the same tile size throughout a sweep. Supersample the final
    // frame at rest so the curved outlines stay clean on large displays.
    const n=moving
      ? Math.min(288,Math.max(128,Math.ceil(unit*ratio*3.6/32)*32))
      : Math.min(896,Math.max(256,Math.ceil(unit*ratio*9.6/32)*32));
    for(const p of items) {
      const slot=slots[p.i]??={canvas:document.createElement('canvas')};
      if(!slot.image||slot.canvas.width!==n){
        slot.canvas.width=slot.canvas.height=n;
        slot.ctx=slot.canvas.getContext('2d');
        slot.image=slot.ctx.createImageData(n,n);
      } else if(Math.abs(p.yaw-slot.yaw)<.002&&Math.abs(p.pitch-slot.pitch)<.002)continue;
      raster(models[p.item.model],p.yaw,p.pitch,slot.image);
      slot.ctx.putImageData(slot.image,0,0);
      slot.yaw=p.yaw;slot.pitch=p.pitch;
    }
    return true;
  }
  function draw(ctx,i) {
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(slots[i].canvas,-76,-76,152,152);
  }
  return {render,draw};
}
