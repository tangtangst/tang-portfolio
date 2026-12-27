// Tang Beat results, in the same 1600 x 900 coordinates as gameplay.
const makeBeatResult=(()=>{
  const scores=new Map();
  const grades=[[980000,'SSS'],[950000,'SS'],[900000,'S'],[800000,'A'],[700000,'B'],[600000,'C'],[0,'D']];
  function previousBest(song,level,score){
    const key='tang-beat.best.v1.'+song+'.'+level;
    let best=scores.get(key)||0;
    try{
      const saved=Number(localStorage.getItem(key));
      if(Number.isInteger(saved)&&saved<=1000000)best=Math.max(best,saved);
      if(score>best)localStorage.setItem(key,String(score));
    }catch{} // Private browsing can restrict storage. Keep this session's best.
    scores.set(key,Math.max(score,best));
    return best;
  }

  return function result(stats,tools,controls){
    const {song,difficulty,level,score,maxCombo,perfect,good,miss}=stats;
    const {c,beginFrame,art,at,rec,el,path,grd,spark,pix,heart,sweetNote,bandPhones,rabbitSticker}=tools;
    const {root,button,menu,play,exit,reduced}=controls;
    const best=previousBest(song,level,score);
    const grade=grades.find(([min])=>score>=min)[1];
    const champion=grade==='SSS', high=grade.startsWith('S'), close=grade==='A'||grade==='B';
    const digits=n=>String(n).padStart(7,'0');
    const W='#fff',N='#20245e',Y='#ffdc57',C='#37ccee',P='#ff559e',pi=Math.PI;
    const clamp=x=>Math.min(1,Math.max(0,x));
    const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)};
    function pop(u){
      const x=clamp(u)-1;
      return 1+2.35*x*x*x+1.35*x*x;
    }
    const voices=new Set();
    const cues=[
      [0,'resultSlide',1],[.46,'impact',.93],
      [.61,'resultChip',.84],[.71,'resultChip',1],[.81,'resultChip',1.17],
      [1.08,high?'resultRank':close?'reveal':'back',champion?1.08:.95]
    ];
    if(high)cues.push([1.42,'resultHop',1.12]);
    if(champion)cues.push([1.79,'resultHop',1.33]);
    let frame=0,started,cue=0,cache;
    const end=3.25;
    function start(){
      root.setAttribute('aria-label',song+' · '+difficulty+' · '+grade+' · 得分 '+score+
        ' · 最高连击 '+maxCombo+' · PERFECT '+perfect+' · GOOD '+good+' · MISS '+miss);
      button('首页',49,779,165,74,exit);
      button('返回选曲',949,779,246,74,menu);
      button('重新演奏',1223,779,324,74,play);
      started=performance.now();
      if(reduced.matches)tangAudio.fx('reveal',1,voices);
      animate(started);
    }
    function stop(){
      cancelAnimationFrame(frame);
      for(const sound of voices)sound.stop();
      voices.clear();
      cache=null;
    }
    function animate(now){
      const t=reduced.matches?end:Math.max(0,(now-started)/1000);
      while(cue<cues.length&&t>=cues[cue][0]){
        const [when,id,pitch]=cues[cue++];
        if(t-when<.2)tangAudio.fx(id,pitch,voices);
      }
      draw(t);
      if(t<end)frame=requestAnimationFrame(animate);
      else cache=null;
    }
    function redraw(){
      cache=null;
      const t=reduced.matches?end:(performance.now()-started)/1000;
      draw(t);
      if(t>=end)cache=null;
    }
    const faces={
      black:'900 SIZEpx "Geometr415 Blk BT","Arial Black",Arial,sans-serif',
      futura:'bold SIZEpx "Futura Md BT","Arial Black","Microsoft YaHei",sans-serif',
      it:'italic 900 SIZEpx "Humnst777 Blk BT","Arial Black",Arial,sans-serif',
      al:'900 SIZEpx "Alibaba PuHuiTi 3.0 105 Heavy","Microsoft YaHei","PingFang SC",sans-serif'
    };
    function txt(text,x,y,h,color,font,align='center',stroke,b=3,max=1600){
      c.font=faces[font].replace('SIZE',h);
      c.textAlign=align;c.textBaseline='middle';
      if(stroke){c.strokeStyle=stroke;c.lineWidth=b;c.strokeText(text,x,y,max)}
      c.fillStyle=color;c.fillText(text,x,y,max);
    }
    function dots(x,y,w,h,color,pitch,r){
      c.beginPath();
      for(let u=x;u<x+w;u+=pitch)for(let v=y;v<y+h;v+=pitch){
        c.moveTo(u+r,v);c.arc(u,v,r,0,pi*2);
      }
      c.fillStyle=color;c.fill();
    }

    function grad(x,y,a,b,colors){const g=c.createLinearGradient(x,y,a,b);for(const [stop,col] of colors)g.addColorStop(stop,col);return g}
    function soft(f,offset=10,blur=25){c.shadowColor=f;c.shadowOffsetY=offset*c.canvas.width/1600;c.shadowBlur=blur*c.canvas.width/1600}
    function off(){c.shadowColor='transparent';c.shadowOffsetY=0;c.shadowBlur=0}
    function gleam(x,y,r){at(x,y,.075,r/20,()=>{
     const glow=c.createRadialGradient(0,0,1,0,0,48);glow.addColorStop(0,'#fffef7');glow.addColorStop(.3,'#fffbc386');glow.addColorStop(1,'#fff4a500');el(0,0,49,glow);
     at(0,0,pi/4,.64,()=>spark(0,0,23,'#fffcdf'));
     spark(0,0,27,W)
    })}
    function backdrop(){
      if(cache){c.drawImage(cache,0,0,1600,900);return}
      rec(0,0,1600,900,grad(0,20,1500,830,[[0,'#c8efff'],[.31,'#ffe1ef'],[.68,'#ffd6ec'],[1,'#d5ddff']]));
      for(let i=-2;i<10;i++)for(let j=-2;j<8;j++)at(183*i+27*j,211*j,-.13,1,()=>path('M0 -106L92 0 0 106 -92 0Z','#ffffff3e'));
      for(const [x,y,scale,color] of [[100,670,1,'#ffd0e9'],[1280,190,1.3,'#ffffff32'],[880,891,1.1,'#ffbade51']])at(x,y,.27,scale,()=>path('M-420 0L0-240 220 0 0 240Z',color));
      dots(2,0,1600,900,'#ffffff60',14,1.65);
      for(const i of [0,1])at(i?1564:0,i?523:30,-.72,1,()=>{rec(-550,0,1260,48,'#ffffff38');rec(-550,58,1220,6,'#ffffff92')});
      // Translucent record behind the mascot
      at(398,452,-.27,1,()=>{
      el(0,0,385,'#ffffff34','#ffffff8a',5);
      el(0,0,363,'#ffacd647','#fffdffbf',3);
      for(let i=245;i<350;i+=13)el(0,0,i,null,'#ffffff4f',2);
      for(let i=0;i<120;i++)at(0,0,pi*i/60,1,()=>rec(-1,351,3,i%5?7:16,'#ffffffbc'));
      });
      for(const [x,y,r] of [[87,323,16],[199,173,13],[650,128,22],[681,139,9],[1484,69,24],[1509,55,9],[1338,96,11],[800,814,19],[832,801,9],[73,641,19],[1521,583,14],[260,767,19],[1252,735,11]])spark(x,y,r,W);
      for(const [x,y,k,col] of [[108,215,4,W],[1412,101,3,W],[921,79,4,W],[709,834,4,W],[1572,457,4,W],[938,781,3,W]])pix(x,y,k,col,true);
      cache=document.createElement('canvas');
      cache.width=c.canvas.width;cache.height=c.canvas.height;
      cache.getContext('2d').drawImage(c.canvas,0,0);
    }
    function panel(t){
      const slide=1350*(1-smooth(t/.49))-15*Math.sin(pi*clamp((t-.49)/.16));
      const progress=1-(1-clamp((t-.47)/.65))**3;
      // Main result panel
      c.save();c.translate(750+slide,247);c.rotate(-.132);c.transform(1,0,-.18,1,0,0);
      soft('#ac67b44a',19,26);rec(-393,-24,1163,558,'#ffffff75',79,W,4);off();
      rec(-375,-6,1127,522,grad(-375,0,750,520,[[0,'#8cd6ff'],[.49,'#aba0fa'],[1,'#b989ed']]),63,'#ffffffdc',7);
      c.save();c.clip(rec(-366,3,1109,504,'#ffffff03',54));
      rec(-365,3,1110,505,grad(170,0,526,500,[[0,'#858fef'],[1,'#956bdd']]));
      path('M-380 0H280L-188 530H-380Z','#c9e9ff4f');path('M-40 0H156L-314 530H-366V360Z','#dbf7ff28');
      path('M530 0H830L457 520H298Z','#dbabff30');
      dots(-366,0,48,520,'#ffffff2e',9,1.25);dots(653,0,95,520,'#ffffff2b',9,1.35);
      for(let x=4;x<76;x++){
       const k=9+Math.abs(Math.sin(x*1.72)*Math.cos(x*.36))*66;
       rec(-311+14*x,503-k,8,k,'#fff4ff14',4)
      }
      c.restore();
      // Raised CLEAR tag
      soft('#7256ad7a',6,6);rec(-76,-29,195,62,W,31);off();
      txt(high||close?'CLEAR!':'FINISH!',33,4,34,'#8551b8','it');spark(-49,1,10,'#ff88bd');
      // The grade and record appear once the score has settled.
      const scale=pop((t-1.03)/.41);
      if(scale>0){
      const metal=grad(0,-86,0,85,[[0,'#fffbc3'],[.16,'#ffe87d'],[.40,'#ffcc34'],[.49,'#fff4a6'],[.53,'#fff8c0'],[.58,'#ffdf54'],[.95,'#ffbb28'],[1,'#fff8a2']]);
      at(413,-4,0,scale,()=>{
      c.transform(1.05,0,.045,.91,0,0);
      function rank(y,col,b=0,stroke=col){for(let i=0;i<grade.length;i++)txt(grade[i],(i-(grade.length-1)/2)*113,y,222,col,'black','center',b?stroke:null,b,148)}
      soft('#76498788',14,8);rank(16,'#e59735',7);off();
      rank(15,'#ffbd33',5,'#ffe88c');rank(12,'#f69f28',5);rank(6,'#ffb425',6);rank(0,metal,8,'#fff3af');rank(0,metal,3,'#fffdea');
      const edge=grade.length*51+4;
      const glint=1+.43*Math.sin(10*t)*clamp((2.8-t)/.9);
      gleam(-edge,-50,21*glint);gleam(edge,19,20/glint);
      if(champion){gleam(-55,51,15/glint);gleam(48,-72,12*glint)}
      });
      spark(644,-20,26,W);spark(676,-40,10,W);spark(174,35,12,'#fff7b1');
      }
      // Header uses the same baseline for the title and both tags.
      sweetNote(16,125,-.12,.36,W);
      txt(song,52,126,38,W,'futura','left',null,0,145);
      rec(213,105,151,40,'#6852c6ae',20,'#ffffffae',2);
      txt(difficulty+'   LV. 0'+[3,5,7][level],288.5,126,20,W,'al');
      if(score>best&&t>1.12)at(601,125,0,pop((t-1.12)/.3),()=>{
        rec(-89,-20,178,40,'#e84c95',20,W,2);
        txt('NEW RECORD',0,1,20,W,'it');
      });
      // One coordinate system for both rows and the combo box.
      const top=173, bottom=314, skew=.205, divider=478, gap=14;
      const rail=(x,y)=>x-skew*(y-top);
      function strip(l,r,y,h,col){
        c.save(); c.translate(rail(l,y),y);c.transform(1,0,-skew,1,0,0);
        rec(0,0,r-l,h,Array.isArray(col)?grad(0,0,r-l,0,col):col);
        c.restore();
      }
      strip(-12,divider,top,72,[[0,'#d4ecff00'],[.07,'#d4ecff52'],[.25,'#dbefffbd'],[.45,'#e1f8ffed'],[.63,'#e4fbff'],[1,'#97ecff']]);
      strip(-12,divider,245+gap,55,[[0,'#dedbff00'],[.07,'#dedbff40'],[.25,'#dadfff92'],[.45,'#d6e3ffd6'],[1,'#cceeff']]);
      strip(divider+gap,690,top,bottom-top,grd(0,141,'#e1c3fb','#ffcfeb'));
      for(const [y,key,value,size] of [[209,'SCORE',digits(Math.round(score*progress)),55],[286.5,'PREV. BEST',digits(best),34]]){
        txt(key,rail(26,y),y+2,size===55?25:21,'#4a3e86','it','left');
        txt(value,rail(divider-26,y),y+2,size,size===55?'#422d83':'#604b9b','it','right');
      }
      txt('MAX COMBO',rail(591,209),211,22,'#70458d','it');
      txt(String(Math.round(maxCombo*progress)),rail(591,265),267,61,'#ea468d','it','center',W,5);
      // Centre the text stack inside equal, unsheared circles.
      for(let i=0;i<3;i++){
        const x=71+245*i;
        const size=pop((t-.58-i*.1)/.31);
        if(size<=0)continue;
        at(x,414,0,size,()=>{
          c.transform(1,0,.18,1,0,0);
          soft('#583b932e',7,7);
          el(0,0,76,grd(-76,152,W,'#fffaff'),W,3);off();
          el(0,0,69,null,['#ff79af','#56cefc','#b89aed'][i],4);
          txt(['PERFECT','GOOD','MISS'][i],0,-21,21,['#d93b83','#1e89c7','#7a59c5'][i],'it');
          txt(String([perfect,good,miss][i]),0,21,45,'#3c316d','black');
        });
      }
      c.restore();
    }

    function character(t){
      const pulse=(start,duration)=>Math.sin(pi*clamp((t-start)/duration));
      const react=smooth((t-1.04)/.28);
      const first=pulse(1.37,.36),second=pulse(1.76,.45);
      const sway=Math.sin(2*pi*clamp((t-1.06)/1.32))*pulse(1.06,1.32);
      const nod=pulse(1.16,.36)+.74*pulse(1.65,.39);
      let dy=26,angle=0,turn=.19,pitch=0,kick=0,earSpread=0;
      if(champion){
        dy=26*(1-react)-36*first-51*second;
        angle=-.102*react+.056*sway;
        kick=-.52*react+.7*first-.18*second;
        pitch=-.117*react;
      }else if(high){
        angle=.16*sway+.062*react;
        dy=26-22*react-13*(first+second);
        turn+=.22*sway;
        kick=.59*sway+.25*react;
      }else if(close){
        dy=26+13*nod;
        angle=-.042*react-.052*nod;
        pitch=.71*nod-.1*react;
        earSpread=.13*nod;
      }
      function eye(side,x,y,w,h,navy){
        const smile=high&&t>1.31&&(!champion||side===1);
        if(smile){
          c.beginPath();c.moveTo(x-14,y+3);c.quadraticCurveTo(x,y-20,x+15,y+1);
          c.strokeStyle=navy;c.lineWidth=10;c.stroke();
        }else{
          const blink=high?pulse(.78,.14):nod;
          const height=Math.max(5,h*(1-.94*blink));
          rec(x-w/2,y-height/2,w,height,navy,11);
        }
        el(x+side*24,y+16,9.5,'#ff86ad',null,0,4.6);
      }
      const appear=smooth((t-1.02)/.27),drift=pulse(1.04,1.99);
      if(high&&appear>0){
        // Jump accent marks and ribbon confetti
        for(const [x,y,a,col] of [[126,185,-.51,Y],[606,93,.63,'#ff8cbc'],[628,210,-.4,C],[616,671,.36,Y],[151,748,-.83,'#9e8ef4'],[536,768,.57,'#ff85b0'],[75,592,-.62,C],[71,383,.33,'#ff80af'],[249,104,.52,'#fff']]){
          at(x+18*Math.sin(x+5*t)*drift,y-65*drift,a+drift*3,appear,()=>rec(-5,-12,10,24,col,3));
        }
      }
      el(355,769,177+dy*.5,'#aa84ca39',null,0,25);
      for(const [color,weight] of [[W,23],['#9580e1',16],['#cebdff',5]])path('M133 504C50 652 213 735 414 647C511 606 667 718 667 485Q665 401 682 353',null,color,weight);
      at(357,419+dy,angle,1.13,()=>{
        at(0,228,-.058,2.01,()=>{
          c.translate(0,-114);
          // C and D keep the standard open eyes and upright ears throughout.
          rabbitSticker(turn,pitch,kick,{head:bandPhones,eye:high||close?eye:null,footY:side=>106+side*kick*17,earSpread});
        });
        if(champion&&t>1.23)at(-26.5,-220-48*(1-smooth((t-1.23)/.34)),-.033,.902*pop((t-1.23)/.34),()=>{
          const crown='M-57 -21L-28 -2L0 -39L28 -2L57 -21L43 25Q0 15 -43 25Z';
          path(crown,'#ffce3d',W,12);path(crown,grd(-32,58,'#fff392','#ffca3d'),'#ffa535',3);
          for(const [x,y] of [[-57,-21],[0,-39],[57,-21]])el(x,y,8,Y,W,4);
          path('M-42 25Q0 15 42 25',null,W,17);path('M-42 25Q0 15 42 25',null,'#ffa733',10);
          heart(0,-2,12,P,W,4);
          });
      });
      at(682,353,.21,.49,()=>c.drawImage(art.stickers,0,0,600,600,-125,-125,250,250));
      sweetNote(79,276,-.29,.72,'#7990f4');
      sweetNote(539,159,.24,.56,'#fa74af');
      spark(632,282,17,W);spark(595,263,9,W);spark(202,751,15,W);
    }
    function draw(t){
      beginFrame();
      backdrop();
      panel(t);
      character(t);
      // Quiet navigation
      at(140,70,-.07,1,()=>{txt('TANG BEAT!',0,0,31,'#fb6fa9','futura','center',W,8);spark(112,-12,12,'#ffbd33')});

      const purple='#8367d6',pink='#eb5298';
      rec(49,779,165,74,'#fffdff',37,purple,5);
      at(89,816,0,1.13,()=>{
        path('M-16 0L-2 -13Q0-15 2-13L16 0M-12 -2V10Q-12 13-9 13H-4V4H4V13H9Q12 13 12 10V-2',null,purple,4);
      });
      txt('首页',152,817,27,N,'al');
      rec(949,779,246,74,W,37,purple,5);
      at(995,815,0,1,()=>{
       path('M-14 -11H10 M-14 -1H3 M-14 9H-4',null,purple,4.5);
       el(10,10,6,purple,null,0,5);path('M15 10V-6L22 -3',null,purple,4);
      });
      txt('返回选曲',1098,818,29,N,'al');
      rec(1223,779,324,74,'#ff78b3',37,pink,5);
      at(1272,816,0,1,()=>path('M-14-4A15 15 0 1 1-13 7 M-15 -16V-3H-2',null,W,5));
      txt('重新演奏',1369,818,30,W,'al');txt('RETRY',1482,818,23,'#fffab1','it');
    }
    return {start,stop,redraw};
  };
})();
