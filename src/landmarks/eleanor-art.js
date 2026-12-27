import {surfaces} from './surfaces.js';
import {reflectPanes} from './glazing.js';
import {rng} from '../geom.js';

// Keep blinds, the frosted lower lights and the entrance signs on one
// sheet. Only the top row reflects the sky and trees in the glass.
export function rathboneArt(T){
  const mat=surfaces(T),g=mat.canvas(1024,512),art={},rand=rng(106);
  const navy='#1f3262',white='#f5f4ea';
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function tile(key,x,y,w,h,draw){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore();
    art[key]=[(x+1)/1024,1-(y+h-1)/512,(w-2)/1024,(h-2)/512];
  }
  function text(str,x,y,size,width,c=white,font='Arial'){
    g.font=size+'px '+font;g.textBaseline='middle';g.textAlign='center';g.fillStyle=c;
    g.fillText(str,x,y,width);
  }
  for(let i=0;i<8;i++)tile(i,i*128,0,128,216,(w,h)=>{
    const wash=g.createLinearGradient(0,0,24,h);
    wash.addColorStop(0,'#26292c');wash.addColorStop(.48,i===3?'#918778':'#575e60');wash.addColorStop(1,'#202627');
    fill(0,0,w,h,wash);
    if(i===0||i===3||i===6)fill(26,23,67,6,'#f9ecc4ab');
    for(let j=0;j<8;j++)fill(rand()*w,104+rand()*20,rand()*18,65,'#131b253d');
    const blinds=[0,6,14,3,17,1,9,15][i];
    for(let j=0;j<blinds;j++){
      const u=j*7.7;
      fill(u,0,7.2,h,i===4?'#dfdbd1c3':'#d3cebc82');
      fill(u,0,1.6,h,'#312d3448');
    }
    if(i>4){
      fill(0,123,w,93,'#899788bd');
      fill(0,134,w,4,'#a6b2a3ce');
      fill(0,141,w,1,'#a6b2a3ce');
    }
    fill(0,0,w,12,'#0c131747');fill(0,0,5,h,'#0c13174e');
  });
  tile('name',0,220,1024,76,()=>text('ELEANOR RATHBONE BUILDING',512,40,67,1002));
  tile('directory',0,300,183,212,(w,h)=>{
    fill(0,0,w,h,navy);fill(0,0,w,69,white);
    text('UNIVERSITY OF',91,16,12,160,navy);
    text('LIVERPOOL',91,39,23,161,navy,'Georgia');
    text('Eleanor Rathbone',91,96,19,162);text('Building',91,118,18,168);
    fill(12,143,159,2,'#ceb262');text('University of Liverpool',91,187,13,163);
  });
  tile('access',193,300,175,181,(w,h)=>{
    fill(0,0,w,h,white);fill(6,6,w-12,h-12,'#1f4677');
    g.strokeStyle=white;g.lineWidth=10;g.beginPath();g.arc(69,90,37,.14,4.5);g.stroke();
    g.beginPath();g.arc(57,33,10,0,2*Math.PI);g.fillStyle=white;g.fill();
    g.beginPath();g.moveTo(60,49);g.lineTo(71,86);g.lineTo(105,86);g.lineTo(127,124);g.lineTo(145,119);g.stroke();
    text('Automatic door',88,151,20,151);
  });
  tile('notice',378,300,152,202,(w,h)=>{
    fill(0,0,w,h,white);fill(9,11,134,32,navy);
    text('LIVERPOOL',76,26,20,120);
    for(let i=0;i<9;i++)fill(14,55+i*14,92+rand()*32,6,'#655e57');
  });
  const decals=reflectPanes(new T.MeshLambertMaterial({map:mat.texture(g),alphaTest:.44,vertexColors:true}),
    [[0,0,1024,216]],.47,1.46);
  return {...mat,art,decals};
}
