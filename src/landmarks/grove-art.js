import {atlas} from './surfaces.js';
import {crossingArt} from './crossing-art.js';
import {rng} from '../geom.js';

// Draw the notices, site diagram, woven willow screens and road markings
// offline. The campus map on the pedestrian totem faces the same way as north.
let cache;
export function groveArt(T){
  if(cache)return cache;
  const shared=crossingArt(T),{a,art,word,rect,tile,decals}=atlas(T,9),rand=rng(3706);
  const blue='#1a3972',white='#f1f1ed',gold='#f5cd60',ink='#253542';
  function shield(x,y){
    a.save();a.translate(x,y);a.fillStyle=blue;
    a.beginPath();a.moveTo(0,0);a.lineTo(59,0);a.quadraticCurveTo(60,58,29,73);
    a.quadraticCurveTo(0,58,0,0);a.fill();
    rect(25,3,8,58,white);rect(4,28,50,7,white);
    for(const u of [13,46])for(const v of [15,45])word('✦',u,v,18,17,white,'@px Arial','center');
    a.restore();
  }
  for(const [i,title] of ['Melville Grove','Grove Street','South Campus','ADHD Foundation'].entries()){
    art[i]=tile(i*432,0,422,646,(w,h)=>{
      rect(0,0,w,h,white);shield(24,27);
      word('UNIVERSITY OF',98,42,22,266,blue,'@px Georgia');word('LIVERPOOL',96,78,45,300,blue,'@px Georgia');
      word(title,30,163,45,369,blue,'@px Georgia');
      if(i===3)word('Garden',30,221,46,359,blue,'@px Georgia');
      rect(0,265,w,381,blue);rect(0,259,w,7,gold);
      if(i===0){
        word('Halls of Residence',30,324,30,280);word('Reception',30,366,30,283);word('↰',340,354,61,60);
      }else if(i===1){
        rect(20,287,100,102,white);rect(25,292,90,92,'#254f9c');
        word('P',44,343,83,73);word('Car Park 2',143,342,44,265);
        word('Visitors and',27,453,38,373);word('permit holders',27,497,38,373);
        rect(24,545,371,3,white);word('Grove Street Car Park',26,592,28,369);
      }else if(i===2){
        rect(12,283,w-24,257,'#d2dfbc');rect(19,396,380,19,white);rect(328,288,17,248,white);
        for(const [x,y,l,d] of [[30,295,59,94],[106,299,32,84],[145,343,70,43],[151,301,40,32],
          [242,293,51,53],[268,418,52,90],[211,455,51,36],[41,420,113,58],[166,418,35,56],
          [31,491,149,40],[199,504,94,23],[358,289,29,220]])rect(x,y,l,d,blue);
        rect(268,381,12,12,'#c53629');word('Sydney Jones Library  ←',24,578,24,366);word('Management School  ↓',24,611,24,366);
      }else{
        word('A space to pause',29,330,32,364);
        for(let j=0;j<5;j++){
          const x=62+j*74,y=471+Math.cos(4*j)*40;
          a.beginPath();a.arc(x,y,32,Math.PI,2*Math.PI);a.fillStyle=['#d28b57',gold,'#91b4b2'][j%3];a.fill();
          rect(x-1,y,3,550-y,white);
        }
      }
    });
  }
  art.bus=tile(1736,0,303,457,(w,h)=>{
    rect(0,0,w,h,'#f7cb29');rect(16,17,w-32,196,ink);rect(38,47,222,117,gold);
    for(let j=0;j<5;j++)rect(49+j*40,57,34,47,ink);
    for(const u of [84,214]){rect(u-17,143,34,36,gold);rect(u-9,151,18,20,ink)}
    word('Bus Stop',21,271,68,262,ink);rect(0,337,w,120,white);
    word('Grove Street',13,391,43,277,blue);
  });
  art.schedule=tile(1736,471,301,575,(w,h)=>{
    rect(0,0,w,h,white);rect(4,8,w-8,59,'#f7ce33');word('Bus times',18,37,39,254,ink);
    for(let i=0;i<4;i++){
      const y=79+121*i;rect(12,y,w-23,23,blue);
      for(let k=0;k<6;k++)for(let j=0;j<10;j++)rect(16+j*27,y+33+k*13,11+rand()*12,4,ink);
    }
  });
  art.wheel=tile(0,660,410,410,()=>{
    a.lineWidth=29;a.strokeStyle=a.fillStyle=gold;
    a.beginPath();a.arc(155,251,103,.21,Math.PI*1.42);a.stroke();
    a.beginPath();a.arc(133,51,36,0,7);a.fill();
    a.beginPath();a.moveTo(135,94);a.lineTo(159,212);a.lineTo(272,212);a.lineTo(324,323);
    a.lineTo(371,306);a.moveTo(153,148);a.lineTo(250,148);a.stroke();
  });
  art.hatch=tile(419,660,752,234,(w,h)=>{
    a.lineWidth=15;a.strokeStyle=gold;a.beginPath();
    for(let i=-248;i<=w;i+=104){a.moveTo(i,h);a.lineTo(i+h,0)}
    a.stroke();
    rect(0,0,w,13,gold);rect(0,h-13,w,13,gold);
  });
  art.monitor=tile(425,904,250,331,(w,h)=>{
    rect(0,0,w,h,'#242a30');rect(17,20,216,109,'#a4c4a2');
    word('PRESENT',31,53,36,187,ink);word('CARD',31,92,35,186,ink);
    rect(70,191,114,89,'#3c434b');word(')))',91,230,48,80);
    rect(96,290,60,10,'#53e883');
  });
  art.willow=tile(697,907,994,565,(w,h)=>{
    rect(0,0,w,h,'#523628');
    for(let j=0;j<83;j++)for(let i=0;i<16;i++){
      const v=103+rand()*56+9*((i+j)%2);
      rect(i*w/16,j*6.8,63,4+rand()*2,'rgb('+[v,v*.73,v*.51]+')');
      if((j+i)%2)rect(i*w/16,j*6.8,7,7,'#946449');
    }
    for(let j=0;j<35000;j++)rect(rand()*w,rand()*h,7,1,j%2?'#fff2':'#18090030');
  });
  // Thin, partially open copper gauze under the curved umbrella ribs.
  art.mesh=tile(1180,660,508,236,(w,h)=>{
    for(let j=0;j<w;j+=4)rect(j,0,1.7,h,'#d88a60');
    for(let i=0;i<h;i+=4)rect(0,i,w,1.7,'#c57253');
  });
  return cache={...shared,art,decals,shared};
}
