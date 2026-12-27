// Three lanes, with all chart times in milliseconds on the song's media clock.
function makeTangBeat(onExit){
 const root=document.createElement('section');
 root.className='tang-beat';
 root.setAttribute('aria-label','TANG BEAT! 音游');
 root.tabIndex=-1;
 root.hidden=true;
 root.innerHTML='<div class="beat-frame"><canvas width="1920" height="1080"></canvas><div class="beat-ui"></div></div>';
 document.body.append(root);
 const canvas=root.querySelector('canvas'),ui=root.querySelector('.beat-ui');
 const c=canvas.getContext('2d');
 // Clear the entire backing store, even when a browser reset the canvas state.
 // Each frame uses the same 1600 x 900 coordinates as the button hit areas.
 function beginFrame(minWidth=1600){
   const ratio=window.devicePixelRatio||1;
   const width=canvas.clientWidth,height=canvas.clientHeight;
   const scale=Math.min(Math.max(ratio,minWidth/width),4096/width,2560/height);
   const w=Math.round(width*scale),h=Math.round(height*scale);
   if(w&&h&&(canvas.width!==w||canvas.height!==h)){
     canvas.width=w;canvas.height=h;
   }
   c.resetTransform();
   c.imageSmoothingQuality='high';
   c.clearRect(0,0,canvas.width,canvas.height);
   c.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
   c.lineJoin=c.lineCap='round';
 }
 const songs=['dB doll','小埋体操'],keys=['ArrowLeft','ArrowDown','ArrowRight'];
 const levels=['简单','普通','困难'];
 const music=new Audio();
 music.preload='auto';
 music.volume=.6;
 const art={},inputs=new Map(),down=keys.map(()=>false);
 let mode='off',song=0,level=0,frame=0,session=0;
 let notes,score,combo,maxCombo,perfect,good,miss,feedback,flashes,first,pausedHolds;
 const mutedButton=document.querySelector('.intro-sound');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const now=()=>music.currentTime*1000;
 const hit=734,startY=362;
 const pt=(i,y)=>800+(i-1.5)*(78+(y-startY)*.483)*4/3;
 const laneX=i=>pt(i+.5,826);
 const sprite=makeArtwork(c);
 const N='#20245e',V='#6854d9',M='#58f4ed',Y='#ffdc57',P='#ff559e',F='#fffcf1',W='#fff',pi=Math.PI;
 const C='#37ccee',B='#479cf2',L='#9283ec',S='#ff8bc1',R='#e5579c';
 function at(x,y,a,s,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
function ink(p,f,l,b){if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=b;c.strokeStyle=l;c.stroke(p)}}
function rec(x,y,w,h,f,r=0,l,b=4){let p=new Path2D();p.roundRect(x,y,w,h,r);ink(p,f,l,b);return p}
function el(x,y,r,f,l,b=4,h=r){let p=new Path2D();p.ellipse(x,y,r,h,0,0,2*pi);ink(p,f,l,b);return p}
function path(d,f,l,b=4){ink(new Path2D(d),f,l,b)}

 function grd(y,h,...stops){let g=c.createLinearGradient(0,y,0,y+h);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
 function spark(x,y,s,f=F,b=0){at(x,y,0,s/25,()=>path('M0-29 Q4-4 25 0 Q4 4 0 29 Q-4 4 -25 0 Q-4-4 0-29Z',f,b?N:null,b))}
 function heart(x,y,size,col,edge,width=3){
 at(x,y,0,size/25,()=>path('M0 22C-5 18 -28 3 -25 -10C-23 -24 -9 -25 0 -14C9 -25 23 -24 25 -10C28 3 5 18 0 22Z',col,edge,width))
}
function pix(x,y,k,color,shine=false){
 const map=['0110110','1111111','1111111','0111110','0011100','0001000'];
 map.forEach((row,j)=>[...row].forEach((m,i)=>{if(m==='1')rec(x+(i-3.5)*k,y+(j-3)*k,k+.45,k+.45,shine&&i===1&&j===1?'#fff9ed':color)}))
}

 function txt(t,x,y,size,col,face='',align='center',outline,b=3){
   c.font=(face==='it'?'italic ':'')+'900 '+size+'px "Arial Black","Microsoft YaHei",sans-serif';
   c.textAlign=align;c.textBaseline='middle';
   if(outline){c.lineWidth=b;c.strokeStyle=outline;c.strokeText(t,x,y)}
   c.fillStyle=col;c.fillText(t,x,y)
 }
 function star(x,y,r,a,tone=0){
   at(x,y,a,r/200,()=>{
     const d='M-16 -177 Q0 -204 16 -177 L67 -98 Q75 -84 89 -81 L181 -61 Q211 -55 190 -32 L125 39 Q115 50 116 66 L126 157 Q129 187 101 175 L15 137 Q0 130 -15 137 L-101 175 Q-129 187 -126 157 L-116 66 Q-115 50 -125 39 L-190 -32 Q-211 -55 -181 -61 L-89 -81 Q-75 -84 -67 -98Z';
     c.shadowColor='#7771ba38';c.shadowBlur=8;c.shadowOffsetY=7;
     path(d,W,W,15);c.shadowColor='transparent';
     path(d,tone?'#ffbf69':'#ffac42');
     at(0,-8,0,.975,()=>{
       path(d,grd(-190,365,...(tone?['#fffdec','#fff8c8','#ffdb83']:['#fff6af','#ffe56b','#ffc554'])),'#fff3a1',3);
       path('M-169 -44L-94 -60Q-72 -64 -59 -82L-12 -155',null,'#fffef1be',10);
       path('M-105 126L-107 148',null,'#fffef1b8',8)
       spark(80,87,22,'#fffff6bc')
     });
   })
 }

const ramp=x=>Math.max(0,Math.min(x,1));
const smooth=x=>{let v=ramp(x);return v*v*(3-2*v)};
function wipe(t,second){
 const colors=['#ff9cc7','#ffcc8c','#fff2a3','#8cebd6','#81d9ff','#baaaff'];
 at(800,450,.305,1,()=>{
 const q=ramp(t/.54),lock=smooth((t-.15)/.30);
 const front=1260-2600*q;
 const back=1050-2100*smooth((t-.45)/.60);
 const ranks=[0,1,2,3].map(i=>({
   x:front+(1-lock)*[-235,42,-94,124][i]*(second?.45:1),
   y:(i-1.5)*344,r:208+(1-lock)*[-24,18,-15,24][i]
 }));
 for(let {x,y,r} of ranks){
   const span=back-x;
   rec(x,y-173,span,346,W,72);
   colors.forEach((col,j)=>rec(x,y-166+j*55.33,span-[46,16,7,7,16,46][j],56,col,24));
   for(let j=0;j<3;j++){
     const u=x+245+395*j;
     if(u>back-180)break;
     rec(u,y-128,156,5,'#fff9',2);
     rec(u+10,y-114,77,3,'#fff9',1);
   }
 }
 if(back<1000){
   for(let i=0;i<4;i++){
     const y=(i-1.5)*344;
     star(back-20,y,86,i%2?.19:-.19,1);
     star(back+46,y-103,31,-.21);
     spark(back+103,y-50,22,W);
     spark(back-26,y+116,25,W);
     star(back+85,y+74,21,.1);
     spark(back+30,y+151,12,W);
   }
 }
 for(const [i,{x,y,r}] of ranks.entries()){
   for(let j=0;j<5;j++){
    let u=x+276+j*455+130*(i%2);
    if(u>back-60)continue;
    const v=y+(j%2?-82:76),size=22+7*Math.cos(j+t*12+i);
    spark(u,v,size,W);spark(u+40,v-17,size*.41,F)
   }
 }
 for(const [i,{x,y,r}] of ranks.entries()){
   if(x<-1180||x>1160)continue;
   star(x,y,r,-.36+(1-lock)*[.21,-.11,.35,-.16][i],i%2);
   spark(x-r*.87,y-r*.65,21,W);
 }
 });
}

 function button(label,x,y,w,h,action,show=false){
   const b=document.createElement('button');
   b.type='button';b.setAttribute('aria-label',label);
   b.style.cssText='left:'+x/16+'%;top:'+y/9+'%;width:'+w/16+'%;height:'+h/9+'%';
   if(show){b.className='beat-pill';b.textContent=label}
   b.onclick=action;ui.append(b);return b;
 }
 let resultScene;
 function setMode(next){
   cancelAnimationFrame(frame);
   resultScene?.stop();
   resultScene=null;
   mode=root.dataset.mode=next;
   if(art.stage)art.stage.hidden=!['play','pause'].includes(next);
   if(art.select24)art.select24.hidden=true;
   if(art.select25)art.select25.hidden=true;
   ui.replaceChildren();
   inputs.clear();down.fill(false);
   if(next!=='off')root.focus({preventScroll:true});
 }
 async function enter(){
   const id=++session;
   root.hidden=false;setMode('entry');
   beginFrame();
   try{
     await Promise.all(['select24','select25','stage','stickers'].map(key=>{
       if(!art[key]){art[key]=new Image();art[key].src='beat/'+key+'.png'+(key.startsWith('select')?'?v=33':'')}
       return art[key].decode();
     }));
   }catch{
     if(session===id)button('图片加载失败，返回首页',510,397,580,106,exit,true);
     return;
   }
   if(session!==id)return;
   for(const bg of [art.select24,art.select25]){
     bg.hidden=true;bg.alt='';canvas.before(bg);
   }
   art.stage.hidden=true;
   art.stage.alt='';
   canvas.before(art.stage);
   if(reduced.matches)return menu();
   tangAudio.fx('rainbow');
   const initial=performance.now();
   let second=false,titleFrame;
   function entryTick(time){
     const sec=(time-initial)/1000;
     if(sec>=2.8)return menu();
     if(sec>=1.75&&!second){second=true;tangAudio.fx('rainbow',1.13)}
     const t=second?sec-1.75:sec;
     if(second&&t>=.455)drawMenu();
     else if(second||t>=.455){
       // Resolve the supersampled title to the display grid once, so CSS
       // scaling cannot turn the long, slightly sloped outlines into steps.
       beginFrame(0);
       if(!titleFrame||titleFrame.width!==canvas.width||titleFrame.height!==canvas.height){
         titleFrame=document.createElement('canvas');
         titleFrame.width=canvas.width;titleFrame.height=canvas.height;
         beginFrame(2*titleFrame.width);
         drawBeatTitle(c,{W,F,N,pi,at,rec,el,path,heart,spark,grd,ink});
         const dest=titleFrame.getContext('2d');
         dest.imageSmoothingQuality='high';
         dest.drawImage(canvas,0,0,titleFrame.width,titleFrame.height);
         beginFrame(0);
       }
       c.drawImage(titleFrame,0,0,1600,900);
     }
     else beginFrame();
     if(t>=0&&t<1.05)wipe(t,second);
     frame=requestAnimationFrame(entryTick)
   }
   frame=requestAnimationFrame(entryTick)
 }
 function exit(){
   session++;music.pause();setMode('off');root.hidden=true;onExit();
 }
 // All positions are in the same logical space as the 4K background.
 const panelX=x=>1210+(x-1237)*.93,panelY=y=>450+(y-450)*.93;
 const toys=[
   [195,468,1.0,-.22], [768,331,.97,.22], [686,616,.65,.23],
   [240,193,.72,-.26], [744,530,.63,.26]
 ];
 const gaze={x:0,y:0,tx:0,ty:0};
 let over='',lastMenu=0;
 const jumps={};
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

 function sweetNote(x,y,a,k,col){
 at(x,y,a,k,()=>{
 path('M-6 24V-33L44-43V12',null,W,21);el(-17,23,18,W,W,8,14);el(33,12,18,W,W,8,14)
 path('M-6 24V-33L44-43V12',null,col,12);el(-17,23,18,col,null,0,14);el(33,12,18,col,null,0,14)
 })
}

 const menuStroke=5.5;
 function nav(id,x,y,kind){
   const active=over===id,pressed=active&&ui.querySelector('button:active');
   const side=song?'#7560ce':'#e74f95',edge=song?L:'#f672b1';
   const radius=36,w=kind==='back'?170:2*radius;
   at(x,y,0,1,()=>{
     rec(-w/2,-radius,w,2*radius,pressed?'#ffeaa1':active?'#fff7cc':W,radius,edge,menuStroke);
     if(kind==='back'){
       el(-50,0,23,edge);
       path('M-39 0H-60M-51 -9L-60 0 -51 9',null,W,5);
       txt('返回',20,2,27,N);
     }else if(kind==='sound'){
       path('M-17 -6H-11L-2 -14V14L-11 6H-17Z',side,side,2);
       path(tangAudio.muted?'M6 -5L16 5M6 5L16 -5':'M5 -6Q11 0 5 6 M11 -12Q24 0 11 12',null,side,4)
     }else{
       c.scale(kind,1);
       path('M-5 -13L9 0 -5 13',null,side,8);
     }
   })
 }
 function menuRabbit(beat,nowMs){
   const cycle=((beat%12)+12)%12;
   const phrase=cycle<4?Math.sin(cycle*pi/4)**2:0;
   const wiggle=Math.sin(beat*pi)*phrase;
   const bounce=Math.sin(beat*pi)**2*phrase;
   const age=ramp((nowMs-(jumps.rabbit??-2000))/820);
   const touch=Math.sin(age*pi*4)*(1-age);
   const sway=reduced.matches?0:wiggle+.95*touch;
   const turn=gaze.x*.79+.075*sway, pitch=gaze.y*.78;
   const kick=(song?-.38:.38)+sway*.47;
   at(470,655,0,2.01,()=>{
     c.rotate((song?.058:-.058)+sway*.084);
     c.translate(0,-114-(reduced.matches?0:5*bounce+12*Math.abs(touch)));
     rabbitSticker(turn,pitch,kick,{head(){bandPhones();bow(63,-51,.46,.39)}})
   })
 }
 function rabbitSticker(turn,pitch,kick,pose){
     // The outline and the articulated rabbit share the same pose.
     at(0,0,-.15*kick,1,()=>{
       el(0,72,62,W,null,0,49);
       for(const d of [-1,1])at(d*42,(pose.footY?.(d)??(108+d*kick*9))-1,d*.1+kick*.2,1,()=>el(0,0,40,W,null,0,19))
     });
     at(0,-65,.07*turn+.06*kick,1,()=>{
       c.translate(0,65+pitch*3);
       for(const d of [-1,1])at(d*46-turn*14,-77,d*(.31+(pose.earSpread??0))+turn*.09+kick*.18,1,()=>el(0,0,25,W,null,0,61));
       path('M-100 5 C-100 -41 -61 -66 0 -66 C61 -66 100 -41 100 5 C100 44 60 68 0 68 C-60 68 -100 44 -100 5',W,W,8);
       for(const k of [-1,1])at(99*k,12,.16*k,1,()=>rec(-21,-35,48,71,W,19))
     });
     sprite.rabbit(turn,pitch,kick,pose)
 }
 function drawMenu(){
   beginFrame();
   if(mode==='entry')c.drawImage(song?art.select25:art.select24,0,0,1600,900);
   const ms=performance.now(),beat=(45000+now()-[1467,2083][song])*[128,170][song]/60000;
   const follow=reduced.matches?1:1-Math.exp(-Math.min(100,ms-lastMenu)/92);
   for(const k of ['x','y'])gaze[k]+=(gaze['t'+k]-gaze[k])*follow;
   lastMenu=ms;
   menuRabbit(beat,ms);
   toys.forEach(([x,y,scale,angle],i)=>{
     const age=ramp((ms-(jumps[i]??-999))/620);
     const lift=reduced.matches?0:Math.sin(pi*age)*(1-age)*1.65;
     const hover=over===String(i);
     const index=(song?[2,0,1]:[0,1,3])[i];
     at(x,y-lift*41-(hover?6:0),angle+lift*.28,scale*(1+lift*.1+(hover?.08:0)),()=>{
       if(i<3)c.drawImage(art.stickers,index*600,0,600,600,-125,-125,250,250);
       else sweetNote(0,0,0,1,song?(i===3?P:L):B)
     });
     if(lift>0)for(let j=0;j<5;j++){
       const a=j*2*pi/5,r=(75+age*74)*scale;
       spark(x+r*Math.cos(a),y-29+r*Math.sin(a),13*lift,j%2?Y:W)
     }
   });
   c.drawImage(art.stickers,0,600,2400,760,-30,568,1000,760/2.4);
   nav('back',129,78,'back');
   nav('prev',panelX(961),panelY(288),-1);
   nav('next',panelX(1513),panelY(288),1);
   nav('mute',panelX(1484),panelY(68),'sound');
   c.save();c.translate(1210,450);c.scale(.93,.93);c.translate(-1237,-450);
   const edge=song?L:'#f672b1',lv=[3,5,7][level];
   txt('LV. 0'+lv,1494,591,42,song?V:R,'it','right');
   for(let i=0;i<9;i++)rec(1320+i*20,621,14,13,i<lv?edge:'#e9e5fb',4);
   levels.forEach((t,i)=>{
     const sel=i===level,x=978+i*179,col=[B,L,R][i];
     rec(x,660,161,49,sel?['#64d7ff','#b194ff','#ff80be'][i]:'#f3efff',24,sel?col:'#e7e1ff',menuStroke*.5);
     txt(t,x+80,685,26,sel?N:'#8582ac');
     if(sel){spark(x+26,684,10,F);spark(x+135,684,10,F)}
   });
   c.restore()
 }
 function menu(){
   setMode('menu');
   over='';gaze.tx=gaze.ty=gaze.x=gaze.y=0;
   function region(id,label,x,y,w,h,action){
     const target=button(label,x-w/2,y-h/2,w,h,action);
     target.className='beat-hotspot';
     target.onpointerenter=()=>{over=id};
     target.onpointerleave=()=>{if(over===id)over=''};
     return target
   }
   region('back','返回首页',129,78,178,84,exit);
   region('prev','上一首',panelX(961),panelY(288),98,106,changeSong);
   region('next','下一首',panelX(1513),panelY(288),98,106,changeSong);
   region('mute','切换声音',panelX(1484),panelY(68),90,90,()=>{mutedButton.click();sample()});
   for(let i=0;i<2;i++)region('track'+i,songs[i],panelX(1214+46*i),panelY(467),42,56,()=>{if(song!==i)changeSong()});
   levels.forEach((t,i)=>region('level'+i,t,panelX(1058+i*179),panelY(685),159,65,()=>difficulty(i)));
   button('开始演奏',panelX(952),panelY(765),530,100,play);
   region('rabbit','小兔子扭一扭',470,421,402,498,()=>{
     jumps.rabbit=performance.now();tangAudio.fx('earFlick')
   });
   toys.forEach(([x,y,s],i)=>{
     const name=(song?['甜甜圈','星星','机器人']:['星星','机器人','爱心'])[i]||'音符';
     const b=region(String(i),name,x,y,166*s,166*s,()=>{
       jumps[i]=performance.now();
       tangAudio.fx(['prizes','grab','heart','letter','on'][i],[1.1,1.16,1,.92,1.24][i])
     });
     b.style.borderRadius='50%';
   });
   sample();
   function animateMenu(){
     if(mode!=='menu')return;
     drawMenu();frame=requestAnimationFrame(animateMenu)
   }
   frame=requestAnimationFrame(animateMenu)
 }
 function point(e){
   const box=canvas.getBoundingClientRect();
   const sideways=matchMedia('(orientation:portrait)').matches;
   return {
     x:1600*(sideways?(e.clientY-box.top)/box.height:(e.clientX-box.left)/box.width),
     y:900*(sideways?(box.right-e.clientX)/box.width:(e.clientY-box.top)/box.height)
   }
 }
 function lookAt(e){
   if(mode!=='menu')return;
   const {x,y}=point(e),dx=x-470,dy=y-448,d=Math.hypot(dx,dy,210);
   gaze.tx=dx/d;gaze.ty=dy/d
 }
 root.addEventListener('pointermove',lookAt);
 root.addEventListener('pointerdown',lookAt);
 root.addEventListener('pointerleave',()=>{gaze.tx=gaze.ty=0});
 function difficulty(i){
   level=i;tangAudio.fx('tick');drawMenu();
   ui.querySelectorAll('button').forEach(b=>{
     const ix=levels.indexOf(b.getAttribute('aria-label'));
     if(ix>=0)b.setAttribute('aria-pressed',String(ix===level));
   })
 }
 function sample(){
   drawMenu();
   root.setAttribute('aria-label','选曲 · '+songs[song]);
   art.select24.hidden=song!==0;
   art.select25.hidden=song!==1;
   playPreview();
 }
 // Results and song select share one quiet preview, including its playhead.
 function playPreview(){
   music.muted=tangAudio.muted;
   // Separate loudness-matched previews also work on devices with fixed media volume.
   const url='beat/preview'+(24+song)+'.mp3';
   if(music.getAttribute('src')!==url)music.src=url;
   music.loop=true;music.volume=1;
   if(music.muted||document.hidden){music.pause();return}
   if(music.paused)music.play().catch(()=>{});
 }
 function changeSong(){
   song=1-song;tangAudio.fx('slide');sample()
 }
 function play(){
   music.pause();music.loop=false;music.volume=1;
   const src='beat/song'+(24+song)+'.mp3';
   if(music.getAttribute('src')!==src)music.src=src;
   music.currentTime=0;
   strikes.fill(-500);
   notes=beatCharts[song][level].map(([time,lane,end])=>({time,lane,end,state:'ready'}));
   score=combo=maxCombo=perfect=good=miss=first=0;
   feedback=null;flashes=keys.map(()=>-500);pausedHolds=[];
   resume()
 }
 function resume(){
   setMode('play');
   root.setAttribute('aria-label',songs[song]+' · '+levels[level]+' · ← ↓ →，Esc 暂停');
   button('暂停',1460,18,115,111,pause);
   for(const n of pausedHolds)n.regrab=now()+320;
   pausedHolds=[];
   music.play().catch(e=>{
     if(mode==='play'&&e.name!=='AbortError')pause(true)
   });
   tick()
 }
 function evaluate(n,grade,t){
   n.state='done';
   if(grade==='MISS'){
     miss++;combo=0
   }else{
     if(grade==='PERFECT!')perfect++;else good++;
     maxCombo=Math.max(maxCombo,++combo);
     score=Math.round((perfect+.65*good)*1000000/notes.length);
     flashes[n.lane]=t;
     if(!n.end)tangAudio.fx('beatHit')
   }
   feedback={grade,t}
 }
 // Allow a little more time after the line. Use the input timestamp so a
 // delayed browser frame doesn't consume the player's timing window.
 const earlyMs=165,lateMs=185,perfectMs=90,releaseMs=125;
 const strikes=keys.map(()=>-500);
 function inputTime(stamp){
   return now()-Math.max(0,Math.min(55,performance.now()-stamp))
 }
 function press(lane,id,stamp){
   if(mode!=='play'||inputs.has(id)||down[lane])return;
   inputs.set(id,lane);down[lane]=true;
   const t=inputTime(stamp);
   strikes[lane]=t;
   let n=null;
   for(let i=first;i<notes.length;i++){
     const candidate=notes[i];
     if(candidate.time>t+earlyMs)break;
     if(candidate.lane!==lane||candidate.state==='done')continue;
     if(candidate.state==='held')return;
     if(t-candidate.time>lateMs)continue;
     if(!n||Math.abs(candidate.time-t)<Math.abs(n.time-t))n=candidate;
   }
   if(!n)return;
   n.grade=Math.abs(n.time-t)<=perfectMs?'PERFECT!':'GOOD';
   if(n.end){
     n.state='held';n.regrab=0;flashes[lane]=t;tangAudio.fx('beatHit')
   }else evaluate(n,n.grade,t)
 }
 function release(id){
   if(!inputs.has(id))return;
   const lane=inputs.get(id);inputs.delete(id);down[lane]=false;
   const n=notes.find(n=>n.state==='held'&&n.lane===lane);
   const t=now();
   if(n)evaluate(n,t>=n.end-releaseMs?n.grade:'MISS',t)
 }
 function judge(t){
   for(let i=first;i<notes.length;i++){
     const n=notes[i];
     if(n.time>t+earlyMs)break;
     if(n.state==='ready'&&t>n.time+lateMs+35)evaluate(n,'MISS',t);
     if(n.state==='held'){
       if(!down[n.lane]&&t>=n.regrab)evaluate(n,'MISS',t);
       else if(t>=n.end)evaluate(n,down[n.lane]?n.grade:'MISS',t)
     }
   }
   while(first<notes.length&&notes[first].state==='done')first++
 }

  const line=(i,y)=>pt(i,y)+' '+y;
 function quad(i,j,a,b,f){path('M'+line(i,a)+'L'+line(j,a)+' '+line(j,b)+' '+line(i,b)+'Z',f)}

  function chip(i,y,col,dark,kind){
  at(pt(i+.5,y),y,0,(pt(i+1,y)-pt(i,y))*.0033,()=>{
    rec(-101,-11,202,42,'#3837815c',19);
    rec(-100,-20,200,42,dark,18,W,4);
    rec(-99,-21,198,35,col,17);
    rec(-84,-16,152,4,'#ffffff73',2);
    if(kind===1)heart(0,-2,12.4,W);else if(kind===2)spark(0,-2,12,W);else sprite.star(0,-1,15,W)
  })
 }

 function drawNote(n,t,look){
   const lane=n.lane;
   // Keep the head pinned to the judgement line while the remaining tail shrinks.
   const y=ms=>startY+(hit-startY)*Math.pow(Math.max(0,1+(t-ms)/look),1.38);
   const head=n.state==='held'?hit:y(n.time);
   if(!n.end){
     if(lane%2)chip(lane,head,'#63dbff','#1483e9',2);
     else chip(lane,head,'#ff84bc','#dc508f',1);
     return
   }
   const tail=y(n.end),lit=n.state==='held'&&down[lane];
   const pulse=reduced.matches?0:Math.sin(t*.016);
   c.save();
   if(lit){
     c.shadowColor='#fff775';c.shadowBlur=34+pulse*8;
     quad(lane+.04,lane+.96,tail,hit,'#ffed7890');
   }
   quad(lane+.15,lane+.85,tail,head,grd(tail,Math.max(1,head-tail),lit?'#ffd944':'#ffad58',lit?'#ffffbc':'#ffd764'));
   for(let v of [.18,.79])quad(lane+v,lane+v+.03,tail,head,lit?W:'#fff1b6');
   if(n.end<=t+look)chip(lane,tail,Y,'#ed8d20',0);
   if(lit){
     const x=pt(lane+.5,hit);
     el(x,hit,150,'#fff29db0',null,0,43);
     el(x,hit,139+pulse*6,null,Y,6,38);el(x,hit,133,null,F,4,33);
     for(let j=0;j<7;j++){
       const u=(j/7+(reduced.matches?0:t/620))%1;
       spark(x+Math.sin(19*j)*120,hit-u*118,6+10*Math.sin(pi*u),F);
     }
   }
   chip(lane,head,lit?'#ffef80':Y,'#e89b12',0);c.restore();
 }
 function bandPhones(){
 for(const [col,w] of [['#7465d4',18],[W,14],['#69ddfc',8],['#c3f8ff',3]])path('M-101 8C-117-104 117-104 101 8',null,col,w);
 for(let k of [-1,1])at(95*k,12,.16*k,1,()=>{
  c.scale(k,1);
  rec(-14,-30,29,63,'#8471d8',13);rec(-10,-29,27,57,'#a993f1',13);
  rec(-4,-25,28,50,grd(-25,52,'#a3edff','#52c4f8','#38a4ed'),13,W,3);
  rec(0,-19,20,37,'#45c0fa',10,'#a4f4ff',1.7);
  heart(10,0,7.6,W);rec(4,-17,9,2.5,'#dcfbff',2)
 });

}


 function dance(beat){
   const swing=reduced.matches?0:Math.sin(pi*beat);
   const bounce=reduced.matches?0:.5-.5*Math.cos(2*pi*beat);
   // Pivot at the feet. The head and headphones share the ear motion.
   at(800,344-7*bounce,.075*swing,1.145,()=>{
     c.translate(0,-117);
     sprite.rabbit(.18*swing,-.06+.12*bounce,-.31*swing,{head:bandPhones})
   })
 }
 function drawSpeedLines(beat){
   if(reduced.matches)return;
   for(const side of [-1,1]){
     for(let j=0;j<12;j++){
       const u=(beat*.46+j*.381+(side===1?.3:0)+20)%1;
       const r=u*u;
       const slope=.205+.047*((j*7)%12);
       const x=800+side*(220+r*695),y=323+slope*(220+r*695);
       const dx=side*(12+164*r),dy=Math.abs(dx)*slope;
       const line=c.createLinearGradient(x-dx,y-dy,x,y);
       line.addColorStop(0,'#ad7bff00');
       line.addColorStop(.55,j%2?'#bc7eff':'#67c7ff');
       line.addColorStop(.9,'#68e8ff');line.addColorStop(1,W);
       c.globalAlpha=.73*Math.sin(u*pi);
       path('M'+(x-dx)+' '+(y-dy)+'L'+x+' '+y,null,line,1.2+3*r)
     }
     c.globalAlpha=1;
     const y=362+455*((beat*.5+8)%1)**1.65;
     const x=pt(side<0?0:3,y);
     const light=c.createRadialGradient(x,y,1,x,y,28);
     light.addColorStop(0,W);light.addColorStop(.28,'#ffe48a');light.addColorStop(1,'#ffd65700');
     el(x,y,28,light);spark(x,y,14,W)
   }
 }
 function hitBurst(i,u){
   const size=reduced.matches?1:.66+.55*(1-(1-u)**3);
   at(pt(i+.5,hit),hit,0,size,()=>{
     c.globalAlpha=(1-u*u)*.96;
     at(0,0,0,1,()=>{
       c.scale(1,.35);
       const glow=c.createRadialGradient(0,0,0,0,0,186);
       for(const [k,f] of [[0,'#ffffff'],[.28,'#62faff'],[.53,'#247affd8'],[.66,'#4aefffef'],[.81,'#316aff90'],[1,'#327cff00']])glow.addColorStop(k,f);
       el(0,0,186,glow);el(0,0,116,null,'#d5ffff',4);
       el(0,0,136+u*44,null,'#79bdff9c',3)
     });
     if(!reduced.matches)for(let j=0;j<17;j++){
       const a=j*2.4;
       const x=Math.cos(a)*(52+u*90),y=Math.sin(a)*22-(24+j%6*23)*Math.sin(1.95*u);
       spark(x,y,3+(j%4)*1.5,[W,'#79ffff','#ffe2ff'][j%3])
     }
     for(const [x,y,r] of [[-81,11,14],[7,-8,28],[75,5,17]])at(x,y,.69,1,()=>spark(0,0,r,W));
   })
 }
 function paintStage(t){
   beginFrame();
   const beat=(t-[1467,2083][song])*[128,170][song]/60000;
   drawSpeedLines(beat);
   dance(beat);
   txt(String(score).padStart(7,'0'),220,72,42,N);
   for(let i=0;i<6;i++)pix(1244+i*36.5,70,4.3,i<6-miss?'#ff70ac':'#dee6fc');
   if(combo){
     txt(combo,350,508,64,W,'it','center','#7266ba',9);
     txt('COMBO',350,551,22,V);
   }
   const look=[1450,1250,1060][level];
   let last=first;
   while(last<notes.length&&notes[last].time<=t+look)last++;
   for(let j=last-1;j>=first;j--)if(notes[j].state!=='done')drawNote(notes[j],t,look);
   for(let i=0;i<keys.length;i++){
     const elapsed=t-flashes[i];
     if(elapsed>=0&&elapsed<340)hitBurst(i,elapsed/340);
     const lit=down[i]||t-strikes[i]<105,w=199,edge=lit?'#ff9d28':i%2?'#48a0ea':R;
     at(laneX(i),826+(lit?6:0),0,1,()=>{
       rec(-w/2,-34,w,80,'#5645ac75',30);
       rec(-w/2,-39,w,76,edge,29,W,5);
       rec(1-w/2,-44,w-2,71,lit?'#ffdd67':i%2?'#9aeaff':'#ffadd9',28);
       rec(12-w/2,-36,w-24,52,lit?'#fff5b1':'#ffffffcd',23);
       at(0,-9,[0,-pi/2,pi][i],1,()=>{
         path('M18 0H-17M-3 -14L-17 0 -3 14',null,lit?'#d87719':N,8);
       });
       for(let j of [-1,1])spark(64*j,-9,9,edge);
     })
   }
   if(feedback&&t-feedback.t<315){
     const g=feedback.grade;
     at(1280,524,-.047,.82,()=>{
       c.globalAlpha=ramp((315-t+feedback.t)/110);
       txt(g,0,5,55,'#844eb0','it','center','#644494',15);
       txt(g,0,0,55,g==='MISS'?V:g==='GOOD'?B:'#fb569e','it','center',W,11)
     })
   }
 }
 function tick(){
   if(mode!=='play')return;
   const t=now();judge(t);paintStage(t);
   frame=requestAnimationFrame(tick)
 }
 function pause(failed=false){
   if(mode!=='play')return;
   music.pause();
   pausedHolds=notes.filter(n=>n.state==='held');
   setMode('pause');overlay(failed===true?'音频加载失败':'暂停演奏',failed===true)
 }
 let lastOverlay;
 function overlay(title,failed,redraw=false){
   lastOverlay={title,failed};
   paintStage(now());
   rec(0,0,1600,900,'#4036837a');
   rec(407,240,786,442,'#725dba',55);
   rec(407,225,786,442,'#fff6fb',55,'#ff9dc9',9);
   txt(title,800,314,62,R,'it');
   txt(songs[song]+'   ·   '+levels[level],800,391,35,N);
   if(!failed){
     txt('←      ↓      →',800,460,39,V);
     txt('金色长条按住到尾端',800,513,25,N)
   }
   if(redraw)return;
   button('返回选曲',459,563,209,72,menu,true);
   button('重新演奏',696,563,209,72,play,true);
   if(!failed)button('继续演奏',933,563,209,72,resume,true);
   else button('返回首页',933,563,209,72,exit,true)
 }
 new ResizeObserver(redrawStatic).observe(canvas);
 window.addEventListener('resize',redrawStatic);
 canvas.addEventListener('contextrestored',redrawStatic);
 function redrawStatic(){
   // Entry and play already redraw on the next frame. Restore idle screens too.
   if(mode==='menu')drawMenu();
   if(mode==='pause')overlay(lastOverlay.title,lastOverlay.failed,true);
   if(mode==='result')resultScene?.redraw();
 }
 music.addEventListener('ended',()=>{
   if(mode!=='play')return;
   judge(now());
   for(const n of notes)if(n.state!=='done')evaluate(n,'MISS',now());
   setMode('result');
   playPreview();
   resultScene=makeBeatResult(
     {song:songs[song],difficulty:levels[level],level,score,maxCombo,perfect,good,miss},
     {c,beginFrame,art,at,rec,el,path,grd,spark,pix,heart,sweetNote,bandPhones,rabbitSticker},
     {root,button,menu,play,exit,reduced}
   );
   resultScene.start()
 });
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){music.pause();pause()}
   else if(mode==='menu'||mode==='result')playPreview()
 });
 window.addEventListener('blur',()=>pause());
 window.addEventListener('keydown',e=>{
   if(mode==='off'||e.ctrlKey||e.metaKey||e.altKey)return;
   const lane=keys.indexOf(e.code);
   if(e.code==='Escape'){
     if(e.repeat)return;
     if(mode==='play')pause();
     else if(mode==='pause'||mode==='result')menu();
     else exit();
   }else if(mode==='play'&&lane!==-1){
     e.preventDefault();
     if(!e.repeat)press(lane,e.code,e.timeStamp)
   }else if(mode==='menu'){
     if(e.key==='ArrowLeft'||e.key==='ArrowRight')changeSong();
     else if(e.key==='ArrowUp'||e.key==='ArrowDown')difficulty((level+(e.key==='ArrowUp'?2:1))%3);
     else if(e.key==='Enter'&&e.target===root)play();
     else return;
     e.preventDefault()
   }
 });
 window.addEventListener('keyup',e=>release(e.code));
 canvas.addEventListener('pointerdown',e=>{
   if(mode!=='play'||e.button!==0)return;
   const {x,y}=point(e);
   if(y<startY)return;
   const lane=Math.floor((x-800)/(pt(2,Math.min(y,826))-pt(1,Math.min(y,826)))+1.5);
   if(lane<0||lane>=keys.length)return;
   canvas.setPointerCapture(e.pointerId);
   press(lane,e.pointerId,e.timeStamp)
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])
   canvas.addEventListener(name,e=>release(e.pointerId));
 return {enter}
}
