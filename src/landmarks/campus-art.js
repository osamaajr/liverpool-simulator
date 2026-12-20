import {reflectPanes} from './glazing.js';
import {broadleafTexture} from '../planting.js';
// Printed glass, blinds, campus signs and individually cut lettering.
// Shared atlas, painted once when the two modernist buildings are created.
import {surfaces,atlas} from './surfaces.js';
import {rng} from '../geom.js';

let materials;
export function campusArt(T){
  if(materials)return materials;
  const {a,art,tile,rect,word,decals}=atlas(T,6),r=rng(1971);
  const navy='#142662',red='#d32146',teal='#009bb5',ink='#23433d';
  const circle=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,Math.PI*2);a.fill()};
  const poly=(p,c)=>{a.fillStyle=c;a.beginPath();for(const [x,y] of p)a.lineTo(x,y);a.closePath();a.fill()};
  const text=(s,x,y,h,w,c,heavy=true)=>word(s,x,y,h,w,c,(heavy?'bold ':'')+'@px Arial','center');
  // Re-use the masthead's vector contours, including both repeated letters.
  function logo(x,y,w,weight=0){
    const draw=(path,x=0,y=0,k=1)=>{
      const shape=new Path2D(path.getAttribute('d'));
      a.save();a.translate(x,y);a.scale(k,k);a.fill(shape);
      if(weight&&a.globalCompositeOperation==='source-over'){
        a.strokeStyle=a.fillStyle;a.lineWidth=weight;a.lineJoin='round';a.stroke(shape);
      }
      a.restore();
    };
    a.save();a.translate(x,y);a.scale(w/567.2,w/567.2);
    a.fillStyle=navy;draw(document.querySelector('#rb-a path'));
    a.globalCompositeOperation='destination-out';draw(document.querySelector('#rb-a path:nth-child(2)'));
    const bird=document.querySelector('#rb-b');
    draw(bird);draw(bird,45);draw(bird,17,67.5,1.2575);
    a.globalCompositeOperation='source-over';
    const paths=[...document.querySelectorAll('header svg > path:not([mask])')];
    draw(paths[0]);draw(paths[1]);
    for(const p of paths.slice(2,-1))draw(p);
    draw(document.querySelector('#rb-c'),63.5);draw(document.querySelector('#rb-d'),392.5);
    a.fillStyle='#997633';draw(paths.at(-1));a.restore();
  }
  art.brand=tile(0,0,1160,303,()=>logo(10,6,1138));
  // The fine letters on Alsop are seen at a grazing angle from the road.
  // Composite them onto the render so mipmaps retain even the thin strokes.
  art.alsopBrand=tile(0,310,1152,182,(w,h)=>{
    a.save();a.scale(1,.59);logo(14,7,1120,1.65);a.restore();
    a.globalCompositeOperation='destination-over';
    a.globalAlpha=.27;
    a.drawImage(a.canvas,0,310,w,h,3,4,w,h);
    a.globalAlpha=1;rect(0,0,w,h,'white');
  });
  const services=['STUDENT LIFE','WELLBEING','STUDENT SERVICES','MONEY ADVICE'];
  art.serviceStrips=services.map((s,i)=>tile(1676,1730+76*i,366,70,(w,h)=>{
    rect(0,0,w,h,[navy,'#008871','#c23f62','#2c3765'][i]);
    text(s,w/2,h/2+2,27,w-22,'white');
  }));
  art.plaque=tile(1168,0,234,306,(w,h)=>{
    rect(0,0,w,h,'#fcfaf2');logo(12,15,178);rect(0,132,w,174,navy);
    text('Alsop Building',91,96,21,166,navy,false);
    text('Student Services',97,165,19,170,'white');text('UNIVERSITY SQUARE',117,283,13,211,'white');
  });
  art.pylon=tile(1408,0,260,486,(w,h)=>{
    rect(0,0,w,h,'#f8f8f2');logo(12,16,207);
    word('Central Teaching',12,116,24,229,navy);word('Hub',12,145,24,180,navy);
    word('221',12,189,24,100,'#a18252');rect(0,213,w,6,'#d3a64b');rect(0,219,w,h,navy);
    for(const [i,s] of ['Lecture Theatres','A, B & C','Seminar Rooms','Laboratories'].entries())
      word(s,12,252+32*i,22,225);
    text('CENTRAL CAMPUS',130,457,17,232,'white',false);
  });
  function badge(x,y,s,stretch=1.5){
    // Compensate for the different window proportions when the vinyl is fitted.
    a.save();a.translate(x,y);a.scale(stretch,1);
    circle(0,0,s,ink);text('Student',0,-s*.18,s*.39,s*1.7,'#f1f4ec');
    text('Services',0,s*.18,s*.39,s*1.7,'#f1f4ec');
    a.restore();
  }
  function hexes(x,y,rows,cols,size,colour){
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const u=x+size*i*1.5,v=y+size*1.732*(j+(i%2)*.5);
      poly(Array.from({length:6},(_,k)=>[u+Math.cos(k*Math.PI/3)*size,v+Math.sin(k*Math.PI/3)*size]),colour(i,j));
      a.strokeStyle='#fbffffa6';a.lineWidth=2.2;a.stroke();
    }
  }
  art.vinyls=Array.from({length:6},(_,i)=>tile((i%3)*680,502+Math.floor(i/3)*329,674,324,(w,h)=>{
    const grad=a.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'#c5dfde');grad.addColorStop(.6,'#f1f3ea');grad.addColorStop(1,'#a5ccd3');
    rect(0,0,w,h,grad);logo(14,14,162);
    if(i===5){
      rect(0,0,w,h,'#13343d');hexes(0,0,6,14,37,(u,v)=>u>5&&r()>.69?[red,teal,'#7db140','#70377d'][v%4]:'transparent');
      return;
    }
    if(i===0){
      for(const [x,c] of [[345,teal],[468,red]]){
        circle(x,119,34,c);rect(x-32,155,64,103,c);circle(x,172,32,c);
        poly([[x,150],[428,180],[415,198],[x,188]],c);
      }
      badge(589,77,62,1.24);
      text('Support and',158,135,39,248,navy);text('guidance…',158,179,37,229,navy);
    }else if(i===1)badge(w/2,134,117);
    else{
      badge(511,197,46);
      const lines=[['Need a little','extra help?'],['Have questions','about support?'],['Need some','advice?']][i-2];
      lines.forEach((s,j)=>text(s,412,104+j*47,42,341,navy));
      if(i===2){
        for(const [x,c,d] of [[131,teal,-1],[138,red,1]]){
          a.beginPath();a.moveTo(x,239);a.bezierCurveTo(x+d*38,174,x+d*118,189,x+d*64,62);
          a.bezierCurveTo(x+d*73,146,x,136,x,239);a.fillStyle=c;a.fill();
        }
      }else if(i===3){
        for(const [x,y,s,c] of [[60,118,38,teal],[148,106,45,red],[205,183,32,teal],[107,189,56,red]]){
          circle(x,y,s,c);poly([[x,y+s*.7],[x-s*.7,y+s*1.26],[x-s*.57,y]],c);
          text('?',x,y,1.45*s,s,'white');
        }
      }else{
        circle(113,149,87,red);circle(113,149,68,'#d4eeee');text('i',113,151,126,90,navy);
      }
    }
    const end=i===1?w+100:i===0?568:611;
    for(const [k,c] of [navy,teal].entries()){
      a.strokeStyle=c;a.lineWidth=28;a.beginPath();a.moveTo(-10,265+k*28);a.lineTo(end-36,265+k*28);
      a.quadraticCurveTo(end+k*28,265+k*28,end+k*28,208);a.lineTo(end+k*28,175);a.stroke();
      poly([[end-26+k*28,189],[end+k*28,153],[end+26+k*28,189]],c);
    }
    word(['JUST AROUND THE CORNER','STUDENT WELFARE ADVICE & GUIDANCE','POP IN FOR A CHAT','COME IN AND ASK','FIND OUT HOW WE CAN HELP'][i],23,266,21,527);
  }));
  art.career=tile(0,1163,978,332,(w,h)=>{
    rect(0,0,w,h,'#243940');poly([[0,26],[550,h],[0,h]],'#db136e');
    poly([[0,120],[676,225],[w,148],[w,h],[440,h]],'#a61e76');
    hexes(12,0,6,21,35.4,(i,j)=>r()>.94?['#29a887','#704574','#149eb7'][j%3]:'transparent');
    rect(164,0,631,216,'#20363fdf');
    text('CAREER',480,63,107,610,'white',false);text('STUDIO',480,159,106,610,'white',false);
  });
  // Floor-to-ceiling office panes with blinds at different draw lengths.
  art.blinds=Array.from({length:5},(_,i)=>tile(984+i*212,1164,208,330,(w,h)=>{
    const light=a.createLinearGradient(0,0,0,h);
    for(const [t,c] of [[0,'#8ea39d'],[.14,'#cfdfdb'],[.61,'#f3faf1'],[1,'#c1d6cf']])light.addColorStop(t,c);
    rect(0,0,w,h,light);
    const open=[0,0,46,117,208][i];
    rect(0,0,open,h,'#3869645e');
    for(let j=open;j<w;j+=13){
      rect(j,0,3,h,'#2f433c36');rect(j+3,0,3,h,'#fffffa51');
      rect(j,0,13,h,r()>.55?'#fffde61a':'#0c283211');
    }
    poly([[0,0],[148,0],[0,277]],'#e2ffff27');
    if(i>2){
      rect(0,h-36,open,36,'#50626394');
      rect(0,h-48,open*.6,12,'#6886889a');
    }
  }));
  art.glass=tile(1680,0,360,492,(w,h)=>{
    const light=a.createLinearGradient(0,0,0,h);
    light.addColorStop(0,'#20303c');light.addColorStop(.24,'#56747b');light.addColorStop(1,'#233644');
    rect(0,0,w,h,light);
    rect(0,0,w,16,'#111d2852');
    rect(66,54,142,5,'#fff5d76b');
  });
  // View through the sliding doors. A darker second set of doors sits
  // behind the reflective pane, with floor lines and ceiling strips.
  art.lobby=tile(0,1730,984,315,(w,h)=>{
    const shade=a.createLinearGradient(0,0,0,h);
    for(const [t,c] of [[0,'#283638'],[.29,'#8d8370'],[.7,'#4c5d61'],[1,'#836f66']])shade.addColorStop(t,c);
    rect(0,0,w,h,shade);
    for(let i=0;i<9;i++){
      const x=i*121;
      poly([[x,0],[x+34,0],[w*.5+(x+34-w*.5)*.412,86],[w*.5+(x-w*.5)*.412,86]],'#fff7db3a');
      poly([[x,315],[x+3,315],[w*.5+(x-w*.5)*.412,218]],'#21313499');
      rect(x+26,121,80,89,i%3?'#294459':'#b5c6be');
    }
    for(let i=0;i<5;i++)rect(i*242,26,100,5,'#fffade');
    rect(277,78,430,160,'#193746');
    for(let i=0;i<4;i++){
      const x=283+i*106;
      rect(x,83,97,147,'#627a80');rect(x,132,97,54,'#243d49');rect(x,98,97,5,'#cdd1ba');
      rect(x,164,97,4,'#deebde');rect(x,217,97,14,'#414746');
    }
    rect(0,236,w,3,'#152630');rect(361,254,271,34,'#343339');
    poly([[0,0],[375,0],[211,h],[0,h]],'#a5d9ef22');
  });
  // A warm counter and pendant lights behind the pub's reflective glazing.
  art.pub=tile(996,1730,670,315,(w,h)=>{
    const light=a.createLinearGradient(0,0,0,h);
    for(const [y,c] of [[0,'#17242b'],[.45,'#88664b'],[.8,'#493629'],[1,'#252122']])light.addColorStop(y,c);
    rect(0,0,w,h,light);
    for(let i=0;i<5;i++){
      const x=137*i;
      rect(x,96,131,87,'#283438');rect(x,137,131,4,'#a98657');
      for(let j=0;j<10;j++)rect(x+j*13,152+7*Math.sin(j*9+i),8,30,j%3?'#6c5033':'#365343');
    }
    for(const x of [107,324,563]){
      rect(x,0,4,59,'#1e2324');circle(x,78,12,'#ffe7a6');
      poly([[x-29,78],[x-7,51],[x+7,51],[x+29,78]],'#2c3336');
    }
    rect(0,177,w,7,'#bf975f');rect(0,184,w,14,'#472f28');
    for(let x=20;x<w;x+=97){
      rect(x,226,62,13,'#201d1c');rect(x+26,238,8,68,'#252222');
    }
  });
  const shrub=new T.MeshLambertMaterial({map:broadleafTexture(r),vertexColors:true});
  shrub.userData.uv=true;
  // Strongest on the full-height lights. Leave the vertical blinds,
  // recessed lobby and warm pub fittings readable through the glass.
  reflectPanes(decals,[[1680,0,360,492],[984,1164,1056,330,.46],
    [0,1730,984,315,.67],[996,1730,670,315,.52]],.42,1.54);
  return materials={...surfaces(T),decals,art,shrub};
}
