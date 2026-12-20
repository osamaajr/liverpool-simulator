// Printed vinyl, gallery posters and wayfinding share one atlas. The white
// university lockup uses exactly the same outlines as the campus map.
import {reflectPanes} from './glazing.js';
import {atlas,surfaces} from './surfaces.js';
import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

export function ashtonArt(T){
  const base=campusArt(T),{a,art,tile,rect,word,decals}=atlas(T,9),rand=rng(1892);
  const {canvas,texture}=surfaces(T),mark=canvas(1160,303),cream='#fffbee',navy='#212e55',red='#cb393f';
  mark.drawImage(base.decals.map.image,0,0,1160,303,0,0,1160,303);
  mark.globalCompositeOperation='source-in';mark.fillStyle='white';mark.fillRect(0,0,1160,303);
  const brand=(x,y,w)=>a.drawImage(mark.canvas,x,y,w,w*303/1160);
  const text=(s,x,y,h,w,c=cream,font='bold @px Arial')=>word(s,x,y,h,w,c,font,'center');
  const dot=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,Math.PI*2);a.fill()};
  const stroke=(d,c,l=2)=>{a.strokeStyle=c;a.lineWidth=l;a.stroke(new Path2D(d))};
  function gradient(w,h,c,d){
    const g=a.createLinearGradient(0,h,w,0);g.addColorStop(0,c);g.addColorStop(1,d);rect(0,0,w,h,g);
  }
  const slogans=[
    [],['WELCOME TO','THE DEPARTMENT','OF ELECTRICAL','ENGINEERING AND','ELECTRONICS'],
    ['WE’RE OPTIMISING','HEALTHCARE'],['WE’RE OUT OF','THIS WORLD'],['WE DESIGN','INCLUSIVE TECH']
  ];
  art.vinyl=slogans.map((lines,i)=>tile(i*409,0,406,322,(w,h)=>{
    const colours=[['#112654','#243875'],['#0b498e','#1889cc'],['#319042','#76bd39'],
      ['#d94a35','#f2905f'],['#00877c','#48caba']];
    gradient(w,h,...colours[i]);
    if(!i){brand(46,117,314);return}
    a.save();a.globalAlpha=.43;
    if(i===1){
      for(let n=0;n<32;n++){
        const x=rand()*w,y=rand()*h,l=23+rand()*55;
        stroke('M'+x+' '+y+' h'+l+' l38 -38 h100','#102f55',2.2);
        dot(x,y,6,navy);dot(x,y,3,'#5ca9d5');
      }
    }else if(i===2){
      // Iris, lashes and catch lights on the healthcare wrap.
      a.translate(303,133);dot(0,0,92,'#112c2a');
      for(let j=0;j<260;j++){
        a.rotate(Math.PI/130);rect(0,43,1+2*rand(),31+rand()*14,'#9abf70');
      }
      dot(0,0,44,'#091124');dot(-16,-23,12,cream);dot(9,-35,7,'#acd8ac');
      for(let j=-10;j<=10;j++)stroke('M-145 0 Q-40 '+(-166+j)+' 145 -10','#12272e',4);
      for(let j=-9;j<=9;j++)stroke('M'+(j*13)+' '+(-83+j*j*.67)+' l'+(j*2)+' -21','#172b23');
      stroke('M-142 0 Q-18 150 132 -5','#172e20',6);
    }else if(i===3){
      dot(335,316,174,'#813534');dot(300,270,30,'#572c37');dot(368,191,22,'#572c37');
      a.translate(94,67);a.rotate(-.41);rect(-25,-25,50,50,'#4d343a');
      for(const s of [-1,1])for(let j=0;j<6;j++)rect(s*(27+16*j),-17,14*s,34,'#54323a');
      stroke('M0 -22 V-53 M-29 -56 Q0 -22 29 -56','#42232a',5);
    }else{
      for(let j=0;j<9;j++)stroke('M398 '+(25+j*25)+' Q180 -48 271 284 T421 91','#175766',4);
      dot(310,83,22,'#164e55');stroke('M310 82 l-16 122 M217 112 L289 140 L377 94 M221 275 L293 202 L346 283','#135962',19);
    }
    a.restore();
    const tall=i===1,H=tall?217:148;
    rect(31,147-H/2,344,H,'#13385938');
    a.strokeStyle='#f2f7edc9';a.lineWidth=2.4;a.strokeRect(31,147-H/2,344,H);
    lines.forEach((s,j)=>word(s,49,148+(j-(lines.length-1)/2)*(tall?38:56),tall?35:i===2?58:51,307,cream));
    word('Electrical Engineering and Electronics',32,282,14,317);rect(32,299,103,2,cream);
  }));
  art.flag=tile(0,330,212,669,(w,h)=>{
    gradient(w,h,'#393766','#262858');rect(5,6,w-10,4,'#827da8');rect(5,h-13,w-10,4,'#827da8');
    a.translate(w,0);a.rotate(Math.PI/2);brand(22,25,623);
  });
  function initials(x,y,w,c=cream){
    for(const [i,s] of ['VG','&M'].entries())text(s,x,y+i*w*.52,w*.61,w,c,'@px Georgia');
  }
  art.totem=[0,1,2].map(i=>tile(220+i*214,330,208,668,(w,h)=>{
    gradient(w,h,'#ada9a5','#d6d4d3');
    if(i===1)['VICTORIA','GALLERY','& MUSEUM'].forEach((s,j)=>{
      text(s,104,56+71*j,29,183,'#767377','@px Georgia');
      text(s,103,54+71*j,29,183,cream,'@px Georgia');
    });
    else {initials(108,85,157,'#74737a');initials(104,81,157)}
    rect(0,253,w,197,'#827c7a');rect(8,258,w-16,185,'#d7dad7');
    rect(14,263,w-28,174,i===2?'#182a33':'#19234a');
    if(i===2){
      for(let j=0;j<34;j++)stroke('M18 430 L'+(18+j*5)+' 336 L186 421','hsl('+(j*7)+',82%,64%)',1.9);
      text('PLAY OF',104,289,28,156);text('LIGHT',104,318,32,167);
    }else{
      for(let j=0;j<9;j++){
        const x=23+rand()*150,y=278+rand()*111;
        dot(x,y,9,'#d21e72');dot(x,y,6,navy);stroke('M'+x+' '+y+' l12 23','#77beba',2);
      }
      rect(30,303,148,73,'#10182c');text('Lightbulb',94,322,27,134,'#ffdb6f');
      text('moments',110,355,28,125,'#ffdb6f');text('Science • Art • Discovery',104,410,12,167);
    }
    rect(0,450,w,218,red);
    ['CAFÉ','— & —','SHOP'].forEach((s,j)=>text(s,104,486+j*44,31,155));brand(45,613,118);
  }));
  // Coloured panels over the two glazed doors and three display windows.
  art.gallery=['VICTORIA','GALLERIES','MUSEUM','CAFÉ','SHOP'].map((s,i)=>tile(870+i*234,330,230,419,(w,h)=>{
    const tone=['#337e9e','#bf3741','#d98125','#327d77','#ae3547'][i];
    gradient(w,h,tone,['#6fbaca','#da5250','#feb448','#91c5b8','#d96360'][i]);
    if(i===2||i===3){
      rect(100,0,130,370,i===2?'#f4edda':'#a7d9c7');
      a.save();a.translate(164,191);a.scale(.82,.82);
      if(i===2){
        a.fillStyle='#bd8346';a.fill(new Path2D('M-18 -137 H18 L11 -62 Q80 20 14 107 L30 120 H-30 L-14 107 Q-80 20 -11 -62Z'));
        for(let j=-2;j<=2;j++)stroke('M-36 '+(j*15+12)+' q18 -14 36 0 t36 0','#5d3b27',6);
        rect(-22,-113,44,8,'#7b4633');rect(-44,122,88,16,'#543630');
      }else{
        for(let j=0;j<16;j++){a.rotate(Math.PI/8);rect(0,25,4,92,'#427879')}
        dot(0,0,62,'#227777');dot(0,0,45,'#f6dfaf');dot(0,0,30,'#ab5531');
      }
      a.restore();
    }
    if(i===0||i===4){initials(114,91,185);text('VICTORIA',115,268,31,195,cream,'@px Georgia');text('GALLERY & MUSEUM',115,307,19,212)}
    else s.split('').forEach((v,j)=>text(v,47,183+(j-(s.length-1)/2)*36,31,60,cream,'@px Georgia'));
    rect(0,370,w,49,tone);text(['ASHTON STREET','WELCOME','FREE ENTRY','WATERHOUSE','VG&M'][i],115,395,21,205);
  }));
  art.menu=tile(875,758,226,240,(w,h)=>{
    rect(0,0,w,h,'#203234');text('Waterhouse',113,43,33,202,cream,'italic @px Georgia');
    text('C A F É',113,79,21,190);rect(42,107,142,2,'#e8ab5f');
    text('Coffee • Cake',113,141,21,202);text('Lunch',113,173,23,201);text('←  OPEN',113,213,23,202,'#e9bf8c');
  });
  art.plaque=tile(1110,758,294,179,()=>{
    rect(0,0,294,179,'#f1eee2');text('ASHTON',147,57,57,274,'#282e41');text('STREET',147,124,57,270,'#282e41');
  });
  art.solar=tile(1412,758,352,236,(w,h)=>{
    rect(0,0,w,h,'#e1eaee');
    for(let i=0;i<6;i++)for(let j=0;j<10;j++)rect(4+i*57.7,4+j*23,55,21,j%2?'#1e3249':'#233954');
  });
  art.hire=tile(1772,758,266,238,(w,h)=>{
    gradient(w,h,'#108453','#67c766');text('P',133,71,103,223);text('E-SCOOTERS',133,159,33,231);
    text('PARK HERE',133,202,25,220);
  });
  art.lights=[0,1,2,3].map(i=>tile(i*264,1008,260,486,(w,h)=>{
    gradient(w,h,['#324953','#253d44','#435b63','#375857'][i],['#7cb0b4','#739595','#88aca8','#639192'][i]);
    rect(0,0,w,58,'#18293154');rect(0,443,w,43,'#2226344a');
    if(i===2)for(let j=0;j<20;j++)rect(13*j,0,6,h,'#e3f0df38');
    if(i===1)rect(0,0,w,304,'#dcddd139');
    rect(0,0,15,h,'#162b3459');rect(0,0,w,14,'#1728375f');
    rect(18,103,99,5,'#f9f3cc70');rect(154,104,68,4,'#faf7db52');
  }));
  art.lancet=tile(1060,1008,328,485,(w,h)=>{
    const shape=new Path2D('M14 482 V137 Q14 59 164 4 Q314 59 314 137 V482Z');
    a.clip(shape);gradient(w,h,'#414750','#a3b6bd');rect(0,159,w,300,'#fff0c52b');
    for(let j=0;j<9;j++)rect(0,159+j*36,w,2,'#463a342a');
    a.strokeStyle='#532d29';a.lineWidth=43;a.stroke(shape);a.strokeStyle='#c47251';a.lineWidth=24;a.stroke(shape);
    rect(159,32,10,h,'#60352c');rect(0,157,w,9,'#432b23');
    for(const x of [91,237])stroke('M'+(x-67)+' 156 V115 q0 -29 67 -56 q67 27 67 56 V156','#572f22',11);
    dot(164,42,26,'#6b3a2c');dot(164,42,16,'#31373c');
  });
  art.stem=tile(1396,1008,260,486,(w,h)=>{
    const shape=new Path2D('M10 480 V102 Q10 47 130 3 Q250 47 250 102 V480Z');
    a.clip(shape);gradient(w,h,'#22222d','#677a81');rect(0,211,w,8,'#221918');
    a.strokeStyle='#462522';a.lineWidth=49;a.stroke(shape);a.strokeStyle='#c27350';a.lineWidth=25;a.stroke(shape);
  });
  art.tactile=tile(1662,1010,372,370,(w,h)=>{
    rect(0,0,w,h,'#57595b');
    for(let i=0;i<9;i++)for(let j=0;j<9;j++){
      const x=21+i*41,y=21+j*41;
      dot(x,y,12,'#303438');dot(x,y-3,11,'#878784');dot(x,y-1,9,'#6c6d6b');
    }
  });
  art.university=tile(5,1844,670,178,()=>a.drawImage(base.decals.map.image,0,0,1160,303,0,0,670,178));
  art.cohen=tile(692,1850,1180,110,()=>word('HAROLD COHEN LIBRARY',590,58,88,1166,'#272a33','@px Georgia','center'));
  // The EEE spandrels are grid bonded white ceramic, distinct from the
  // large limestone courses on the neighbouring library.
  const g=canvas(512,512);
  g.fillStyle='#8e8984';g.fillRect(0,0,512,512);
  for(let i=0;i<16;i++)for(let j=0;j<40;j++){
    const v=231+Math.floor(21*rand());
    g.fillStyle='rgb('+v+','+(v-2)+','+(v-5)+')';g.fillRect(i*32,j*12.8,30.65,11.6);
  }
  const ceramic=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  ceramic.userData.tileSize=[3.2,3.2];
  // Brownlow Hill return of Electrical Engineering. Keep the printed
  // ground-floor wraps and terracotta tracery on the same sheet matte.
  reflectPanes(decals,[[0,1008,1052,486]],.36,1.44);
  return {...base,decals,art,ceramic};
}
