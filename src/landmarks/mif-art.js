import {rng} from '../geom.js';
import {reflectPanes} from './glazing.js';

// One local sheet for the weathering steel, expanded mesh, lab windows and signs.
export function factoryArt(T,campus){
  const g=campus.canvas(1024,1024),r=rng(807),art={};
  function tile(x,y,w,h,draw){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore();
    return [(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  }
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function word(text,x,y,h,w,c){
    g.fillStyle=c;g.textBaseline='middle';g.font=h+'px Arial';g.fillText(text,x,y,w);
  }
  function mark(x,y,w){
    const [u,v,s,t]=campus.art.brand;
    g.drawImage(campus.decals.map.image,u*2048,(1-v-t)*2048,s*2048,t*2048,x,y,w,w*t/s);
  }
  function title(x,y,h){
    for(const [i,text] of ['MATERIALS','INNOVATION','FACTORY'].entries())
      word(text,x,y+1.24*h*i,h,6.7*h,'#232325');
    rect(x-.59*h,y-.54*h,.058*h,h*3.59,'#191f25');
  }
  art.wall=tile(0,0,1024,214,()=>{
    // Bake the lettering against its stone background so the thinnest
    // strokes survive downsampling from across the two lawns.
    mark(190,60,359);title(584,67,31);
    g.globalCompositeOperation='source-in';rect(0,0,1024,214,'#60594f');
    g.globalCompositeOperation='destination-over';rect(0,0,1024,214,'#ded2ba');
    g.globalCompositeOperation='source-over';
    for(let i=1;i<11;i++)rect(1024*i/11,0,1.15,214,'#a79b844d');
  });
  art.direction=tile(4,224,226,508,(w,h)=>{
    rect(0,0,w,h,'#edece7');mark(29,22,119);title(71,104,21);
    g.strokeStyle='#3e403d';g.lineWidth=6;g.lineCap='round';g.beginPath();
    g.moveTo(144,325);g.lineTo(65,325);g.lineTo(91,299);g.moveTo(65,325);g.lineTo(91,351);g.stroke();
    g.strokeStyle='#34373b';g.lineWidth=19;g.beginPath();g.moveTo(-10,441);g.lineTo(68,519);g.stroke();
  });
  art.steel=tile(240,224,246,508,(w,h)=>{
    const light=g.createLinearGradient(0,0,w,0);
    for(const [p,c] of [[0,'#914626'],[.05,'#af603c'],[.42,'#bb7149'],[.94,'#b56640'],[1,'#a65231']])
      light.addColorStop(p,c);
    rect(0,0,w,h,light);
    for(let i=0;i<2400;i++)rect(w*r(),h*(r()-.31),.25+r()*6,24+310*r(),r()>.5?'#5822170b':'#ffd3a20a');
    for(let j=0;j<9500;j++)rect(w*r(),h*r(),1,1.3,r()>.52?'#32130824':'#ffdab52a');
    rect(0,0,w,4,'#320f0c30');rect(0,h-3,w,2,'#ffb67b66');
    rect(0,0,4,h,'#ffb87b55');rect(w-4,0,4,h,'#46191254');
  });
  art.mesh=tile(494,224,216,508,(w,h)=>{
    rect(0,0,w,h,'#362629');
    for(let j=0;j<86;j++)for(let i=-1;i<19;i++){
      const x=i*12+(j%2)*6,y=j*6;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+6,y+3);g.lineTo(x+12,y);
      g.lineWidth=2.3;g.strokeStyle='#9b654c';g.stroke();
    }
  });
  art.solar=tile(718,224,296,192,(w,h)=>{
    rect(0,0,w,h,'#bdcad1');
    for(let j=0;j<6;j++)for(let i=0;i<10;i++){
      const x=2+i*29.2,y=2+j*31.4;
      rect(x,y,28.4,30.5,j%2?'#213249':'#273a50');
      for(let k=0;k<3;k++)rect(x+5+9*k,y,1,30,'#7796ae99');
    }
  });
  art.reception=tile(718,430,296,136,(w,h)=>{
    rect(0,0,w,h,'#f9f7ef');mark(17,12,198);rect(0,78,w,58,'#172b54');
    word('RECEPTION',22,108,31,254,'white');
  });
  art.display=tile(718,574,296,158,(w,h)=>{
    rect(0,0,w,h,'#122957');mark(7,7,106);
    g.globalCompositeOperation='source-atop';
    for(let j=0;j<32;j++){
      g.beginPath();g.ellipse(238,86,33,27+j*1.6,j*.089,0,7);g.strokeStyle='#61c9cb';g.stroke();
    }
    word('MATERIALS',12,62,23,136,'white');word('INNOVATION',12,88,23,136,'white');word('FACTORY',12,114,23,136,'white');
  });
  art.office=Array.from({length:8},(_,i)=>tile(i*128,740,126,284,(w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#29343f');sky.addColorStop(.57,'#7592a2');sky.addColorStop(1,'#24313b');
    rect(0,0,w,h,sky);
    rect(0,0,w,75,'#1e2b35a0');rect(0,67,w,11,'#162331');rect(0,76,w,2,'#91a6b2');
    if(i%3)rect(22,98,76,3,'#fff7d6');
    for(let k=0;k<16;k++)rect(w*r(),168+51*r(),3+r()*17,83,'#15242d7d');
    rect(0,222,w,7,'#151e29');rect(0,229,w,54,'#2a3444');
    if(i>=4){
      const drop=[113,169,228,203][i-4];rect(0,79,w,drop-79,'#c7c5bdbc');
      for(let k=81;k<drop;k+=5)rect(0,k,w,1,'#313b4759');
    }
  }));
  const decals=new T.MeshLambertMaterial({vertexColors:true,map:campus.texture(g),alphaTest:.3});
  reflectPanes(decals,[[0,739,1024,285]],.43,2.5);
  return {art,decals};
}
