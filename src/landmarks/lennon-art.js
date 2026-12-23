import {atlas} from './surfaces.js';
import {campusArt} from './campus-art.js';
import {crossingArt} from './crossing-art.js';
import {rng} from '../geom.js';

export function lennonArt(T){
  const shared=crossingArt(T),{a,art,rect,tile,word,decals}=atlas(T),rand=rng(7842);
  const {canvas,texture}=shared;
  function surface(g,gain,scale){
    const pixels=g.getImageData(0,0,g.canvas.width,g.canvas.height);
    for(let i=0;i<pixels.data.length;i+=4){
      const v=(rand()-.5)*gain;
      for(let k=0;k<3;k++)pixels.data[i+k]+=v;
    }
    g.putImageData(pixels,0,0);
    const m=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
    if(scale){m.userData.uv=true;m.map.repeat.setScalar(scale)}
    else m.userData.tileSize=[4.72,2.56];
    return m;
  }

  // Dark, occasionally vitrified stretchers mixed through warm red courses.
  const g=canvas(1024,512);
  g.fillStyle='#b0846c';g.fillRect(0,0,1024,512);
  for(let j=0;j<32;j++)for(let i=-1;i<20;i++){
    const x=51.2*(i+j%2*.5),y=16*j,k=rand()*30-(rand()>.9?43:0);
    g.fillStyle='rgb('+[160+k,79+k*.83,54+k*.78]+')';g.fillRect(x+.68,y+.78,49.9,14.51);
    g.fillStyle='#582d265c';g.fillRect(x+.8,y+13,49.6,2.5);
    g.fillStyle='#ffe1cb37';g.fillRect(x+1,y+.5,49.6,1.08);
    for(let q=0;q<19;q++){
      g.fillStyle=rand()>.5?'#36172532':'#ffcc9e24';
      g.fillRect(x+rand()*43,y+rand()*13,rand()*7,1+rand()*2);
    }
  }
  const faceBrick=surface(g,39);
  const p=canvas(512,512);
  p.fillStyle='#765249';p.fillRect(0,0,512,512);
  for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
    const v=rand()*31,x=(i+j%2*.5)*32,y=j*16;
    p.fillStyle='rgb('+[136+v,86+v,70+v]+')';p.fillRect(x+.58,y+.54,31,14.95);
    p.fillStyle='#efc8ae5b';p.fillRect(x+.72,y+.5,30.4,.93);
    p.fillStyle='#4c362953';p.fillRect(x+1,y+14,30.6,1.2);
  }
  const pavers=surface(p,31,1/3.48);
  const u=canvas(512,256);
  for(let j=0;j<16;j++){
    const x=j*32,t=u.createLinearGradient(x,0,x+32,0);
    for(const [k,col] of [[0,'#838988'],[.065,'#b1b9b4'],[.18,'#d6d9d4'],[.63,'#e6e7e1'],[.94,'#d2d6d2'],[1,'#a0a8a8']])
      t.addColorStop(k,col);
    u.fillStyle=t;u.fillRect(x,0,32,256);
  }
  const flutes=surface(u,7);

  // Knock out the university's own crest on the projecting pier.
  const campus=campusArt(T);
  art.brand=tile(0,0,1160,303,(w,h)=>{
    for(const x of [-3,0,3])for(const y of [-2,0,2])
      a.drawImage(campus.decals.map.image,0,0,w,h,x,y,w,h);
    a.globalCompositeOperation='source-in';rect(0,0,w,h,'white');
  });
  art.legend=tile(0,316,2040,292,(w,h)=>{
    const letters=(s,y,size)=>{
      a.font='bold '+size+'px Arial';a.textBaseline='middle';
      const gap=(w-44-a.measureText(s).width)/(s.length-1);
      let x=22;
      for(const l of s){
        a.fillStyle='#211c1c';a.fillText(l,x+8,y+11);
        a.fillStyle='white';a.fillText(l,x,y);x+=a.measureText(l).width+gap;
      }
    };
    rect(10,143,w-20,8,'white');
    letters('YOKO ONO LENNON CENTRE',71,140);
    letters('HOME OF THE TUNG AUDITORIUM',223,116);
  });
  for(const [i,col] of ['#151e2b','#96462f','#304242'].entries()){
    art[i]=tile(i*354,622,344,548,(w,h)=>{
      rect(0,0,w,h,col);word('The Tung',26,52,53,275,'#fffcf4','@px Georgia');
      word('AUDITORIUM',30,96,20,265);
      for(let j=0;j<50;j++){
        const x=28+j*5.76,v=11+Math.abs(Math.cos(j*.092+i)*Math.sin(j*.171+.7))*98;
        rect(x,246-v,3,2*v,j%2?'#e7a568':'#ffe9c0');
      }
      word(['Lunchtime concerts','Live at The Tung','What’s on'][i],22,403,33,300);
      word('Yoko Ono Lennon Centre',22,458,21,299);
      word('thetungauditorium.com',22,499,19,235,'#fac481');
    });
  }
  art.grove=tile(1172,0,532,256,(w,h)=>{
    rect(0,0,w,h,'#413c3b');rect(6,6,w-12,h-12,'#fcfaf2');
    for(const y of [74,185])word(y===74?'GROVE':'STREET',w/2,y,109,391,'#223143','bold @px Arial','center');
    word('L7',454,55,42,68,'#b33223');
  });
  art.auto=tile(1719,0,310,131,(w,h)=>{
    rect(0,0,w,h,'#eee');rect(7,8,106,115,'#276598');
    word('↔',12,67,86,96);word('Automatic',121,44,32,183,'#1d3656');
    word('door',125,86,33,165,'#1d3656');
  });
  art.studs=tile(1077,622,720,357,(w,h)=>{
    rect(0,0,w,h,'#be7061');
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      rect(i*120,j*119,118,117,'#d48571');
      for(let b=0;b<6;b++)for(let k=0;k<6;k++)for(const [d,col] of [[2,'#925949'],[-2,'#efb696'],[0,'#cb806c']]){
        a.beginPath();a.arc(10+i*120+k*20+d,9+j*119+b*19.7+d,5,0,7);a.fillStyle=col;a.fill();
      }
    }
  });
  art.cycle=tile(1166,1000,612,464,()=>{
    a.strokeStyle='white';a.lineWidth=20;a.lineJoin=a.lineCap='round';
    for(const x of [140,470]){a.beginPath();a.arc(x,316,110,0,7);a.stroke()}
    for(const pts of [[[140,316],[249,151],[355,175],[270,316],[140,316]],
      [[470,316],[355,175],[334,63],[424,63]],[[270,316],[232,98]],[[179,98],[276,98]]]){
      a.beginPath();for(const p of pts)a.lineTo(...p);a.stroke();
    }
  });
  return {...shared,shared,art,decals,faceBrick,pavers,flutes};
}
