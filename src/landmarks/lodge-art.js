import {atlas} from './surfaces.js';
import {reflectPanes} from './glazing.js';
import {rng} from '../geom.js';

// The video-game signs, laboratory windows and door interiors are all
// painted here. Only the two upper rows of tiles take a glass reflection.
export function lodgeArt(T,common){
  const {a,art,tile,rect,word,decals}=atlas(T,6),random=rng(208),navy='#153879';
  const grad=(y,h,sky,base)=>{
    const g=a.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,sky);g.addColorStop(1,base);
    return g;
  };
  const crest=(x,y,w)=>{
    const [u,v,W,H]=common.art.brand;
    a.drawImage(common.decals.map.image,u*2048,(1-v-H)*2048,W*2048,H*2048,x,y,w,w*H/W);
  };
  art.office=Array.from({length:10},(_,i)=>tile(i*204,0,202,324,(w,h)=>{
    rect(0,0,w,h,grad(0,h,'#8da4b0','#314146'));
    rect(0,0,w,16,'#16263199');
    if(i%3===0)rect(32,41,126,5,'#fff6dbab');
    rect(10,259,183,60,'#405258');
    for(let j=0;j<3;j++){
      const x=random()*124,y=222+random()*63;
      rect(x,y,53,29,'#1f2f39');rect(x+5,y+4,44,20,'#55707b');
      rect(x+21,y+29,6,11,'#1b242d');
    }
    if(i>2){
      const to=[0,0,0,78,142,185,203,203,203,203][i];
      for(let j=-5;j<to;j+=13){
        rect(j,0,13,h-3,i===6?'#90a6a2e0':'#d0cdc0d4');
        rect(j,0,2,h-3,'#48545655');rect(j+2,0,3,h-3,'#f3efdf40');
      }
    }
    if(i===1||i===4||i===9){
      rect(89,0,5,h,'#516371');rect(0,89,w,6,'#2a3a45');
      rect(96,96,106,222,'#d6d1c7a0');
    }
    rect(0,0,5,h,'#15252f66');rect(0,0,w,23,'#1b242839');
  }));
  art.lab=Array.from({length:6},(_,i)=>tile(i*340,330,338,434,(w,h)=>{
    rect(0,0,w,h,grad(0,h,'#1c2b32','#697a83'));
    rect(17,23,295,311,'#364953');
    for(let j=0;j<3;j++){
      rect(23+j*101,83,90,233,grad(83,233,'#91b5bf','#465569'));
      rect(23+j*101,205,90,11,'#435358');
      rect(14+j*119,315,91,55,'#2d4149');
      rect(14+j*119,313,91,8,'#81908e');
    }
    if(i%3!==0){
      rect(31,75,173,6,'#f7f4d1');
      rect(24,55,181,50,'#ffba4816');
      rect(189,118,87,5,'#faedc0');
    }
    if(i%2===1)for(let j=0;j<22;j++)rect(8,j*12,320,11,'#d0cdc98f');
    rect(4,0,w,5,'#252932');
    if(i===0||i===3){a.fillStyle='#1e2328';a.beginPath();a.arc(62,48,19,0,7);a.fill()}
  }));
  const stripe=(w,h,col)=>{rect(0,0,w,h,col);rect(0,0,w,12,'#1014194f');rect(0,h-8,w,8,'#0002')};
  art.lobby=tile(0,772,924,718,(w,h)=>{
    stripe(w,h,grad(0,h,'#606b64','#ebdfbf'));
    rect(0,67,920,201,'#677674');rect(0,56,495,73,'#c3cab7');
    rect(0,273,920,385,grad(274,379,'#fff3cf','#c5b897'));
    rect(0,535,w,183,grad(535,183,'#c2bba4','#918e86'));
    rect(553,303,147,236,'#a29b77');rect(562,312,130,226,'#478280');
    rect(577,366,17,35,'#dbd6bf');rect(575,460,16,6,'#eeeaca');
    rect(466,308,41,235,'#7f7c67');rect(714,301,21,240,'#bcb396');
    for(let j=0;j<5;j++){
      rect(758+j*33,345,30,126,'#cdbfad');rect(762+j*33,356,24,94,'#fbf7e1');
      rect(254+105*j,288,47,4,'#ffffff');
    }
    for(let j=0;j<11;j++){
      rect(j*24,396+13*j,31,150-13*j,'#93856e');
      rect(j*24,395+13*j,31,6,'#635852');
      rect(j*24,326+13*j,3,73,'#58483d');
    }
    a.beginPath();a.moveTo(0,325);a.lineTo(257,461);a.strokeStyle='#84543d';a.lineWidth=10;a.stroke();
    for(let i=0;i<14;i++){
      rect(12+i*19,91+9*i,4,124-6*i,'#404c4d');
      rect(15+i*19,85+9*i,23,10,'#46392e');
    }
    rect(481,112,223,153,'#354442');rect(689,111,10,155,'#948b75');
    rect(0,0,w,h,'#7696a213');
  });
  art.surface=tile(930,772,531,706,(w,h)=>{
    rect(0,0,w,h,grad(0,h,'#556f76','#94a49b'));rect(0,564,531,142,'#8e9391');
    rect(31,46,476,78,'#32464a');rect(65,131,311,414,'#2d445e');
    rect(347,175,102,370,'#225842');rect(164,202,109,112,'#bbbfaf');
    for(let i=0;i<3;i++){
      rect(9,517+i*60,524,1,'#5d726d');
      rect(62+i*149,114,19,406,'#506360');
    }
    rect(63,148,393,45,'#122e42');
    rect(174,176,164,36,'#284663');
    for(let j=0;j<4;j++)rect(38+j*129,29,61,10,'#fffed9');
    rect(0,0,531,706,'#99b3ba3e');
  });
  for(const [i,key,main,sub,number,lines] of [
    [0,'physics','Oliver Lodge','Laboratory','208',['School of Physical Sciences','Department of Physics','Geomagnetism']],
    [1,'research','Surface Science','Research Centre','210',['School of Physical Sciences','Surface Science','Research Centre']]]){
    art[key]=tile(1466+i*290,772,286,392,(w,h)=>{
      rect(0,0,w,h,'#f7f6f2');crest(14,12,125);rect(0,198,w,194,navy);
      for(const [s,y] of [[main,87],[sub,124]])word(s,14,y,30,256,navy,'@px Arial');
      word(number,14,166,23,138,'#aa864e');
      lines.forEach((t,j)=>word(t,12,219+23*j,18,261));
      word('CENTRAL CAMPUS',w/2,364,16,244,'white','bold @px Arial','center');
    });
  }
  art.banner=tile(1466,1168,191,323,(w,h)=>{
    rect(0,0,w,h,'#294b49');
    for(let i=0;i<75;i++)rect(random()*w,random()*93,4+random()*16,92*random(),['#eed9be','#14324c','#92aaa3','#583d30'][i%4]);
    rect(0,0,w,28,'#172949bc');word('LIVERPOOL',62,18,19,122,'white','bold @px Georgia');
    for(const [i,t] of ['EDUCATING WITH','CHARACTER','AND','CHARACTERS.'].entries())word(t,12,213+i*19,16,168);
    rect(12,300,145,2,'#fcfbef');
  });
  art.louvres=tile(1661,1168,378,129,(w,h)=>{
    rect(0,0,w,h,'#141c22');
    for(let i=0;i<15;i++)rect(0,9*i,w,3,'#475058');
  });
  art.stair=tile(1661,1301,203,185,(w,h)=>{
    rect(0,0,w,h,grad(0,h,'#afbec7','#303e48'));
    for(let i=0;i<10;i++){
      rect(i*20,86+i*9,27,12,'#444d51');rect(i*20,36+i*9,5,54,'#515e63');
      rect(i*20,34+i*9,24,6,'#424f57');
    }
    rect(0,0,w,22,'#0e223029');
  });
  art.dot=tile(1872,1301,168,177,()=>{
    rect(0,0,168,177,'#fbfaf4');a.fillStyle='#197bbb';a.beginPath();a.arc(84,69,61,0,7);a.fill();
    word('!',68,73,83,32);word('Automatic door',11,151,19,146,'#10294c');
  });
  // Leaf sprays on the young trees retain gaps between the branches.
  // Keep the two sign rows above these tiles free for the door lettering.
  art.sprays=Array.from({length:4},(_,index)=>tile(6+index*509,1726,504,316,()=>{
    const r=rng(473+index),greens=['#335128','#68843e','#abc05e','#869a48','#53733a'];
    function stem(x,y,X,Y,d){
      a.lineWidth=d;a.strokeStyle='#574c33';a.beginPath();a.moveTo(x,y);a.lineTo(X,Y);a.stroke();
    }
    for(let j=0;j<15;j++){
      const v=j/15,x=254+Math.sin(j)*16,y=311-237*v;
      const X=x+(j%2===0?1:-1)*(70+133*r())*(1-.61*v),Y=y-36-64*r();
      stem(x,y,X,Y,4);
      for(let k=0;k<8;k++){
        const t=.16+r()*.84,u=x+(X-x)*t,z=y+(Y-y)*t;
        const U=u+72*(r()-.5),Z=z-37*r();
        stem(u,z,U,Z,1.9);
        for(let m=0;m<9;m++){
          a.fillStyle=greens[Math.floor(r()*greens.length)];
          a.beginPath();a.ellipse(U+48*(r()-.5),Z+38*(r()-.5),5+r()*6,7+r()*12,r()*3.1,0,7);a.fill();
        }
      }
    }
  }));
  reflectPanes(decals,[[0,0,2040,764],[0,772,1460,717,.48]],.31,2.8);
  // Long thin courses of red-brown facing brick with occasional darker headers.
  const g=common.canvas(768,512);
  g.fillStyle='#92796d';g.fillRect(0,0,768,512);
  for(let j=0;j<48;j++)for(let i=-1;i<24;i++){
    const x=32*(i+(j%2)*.5),y=j*512/48,v=92+random()*48,b=random()*34;
    g.fillStyle='rgb('+[v+b,.66*v+b*.36,.65*v+b*.18]+')';g.fillRect(x,y,30.8,9.56);
    g.fillStyle='#48282141';g.fillRect(x,y+8.85,31,1);
    for(let k=0;k<6;k++){
      g.fillStyle=k%2?'#ffe5c01c':'#1c161625';g.fillRect(x+random()*27,y+random()*8,1+random()*4,1.32);
    }
  }
  const brick=new T.MeshLambertMaterial({map:common.texture(g),vertexColors:true});
  brick.userData.tileSize=[5.4,3.6];
  return {...common,art,decals,brick};
}
