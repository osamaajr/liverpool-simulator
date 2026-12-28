import {surfaces} from './surfaces.js';
import {crossingArt} from './crossing-art.js';
import {reflectPanes} from './glazing.js';
import {rng} from '../geom.js';

// Separate textures for the horizontal stone joints and the vertical
// ward panels. Only the darker glass reflects the rest of the street.
export function royalArt(T){
  const mat=surfaces(T),r=rng(724);
  const wall=mat.canvas(512,256);
  wall.fillStyle='#adacaa';wall.fillRect(0,0,512,256);
  for(let j=0;j<6;j++)for(let i=-1;i<4;i++){
    const x=128*i+(j%2)*64,y=j*256/6;
    const a=230+Math.floor(24*r());
    wall.fillStyle='rgb('+[a,a-1,a-3]+')';wall.fillRect(x,y,127.1,41.7);
    for(let k=0;k<320;k++){
      wall.fillStyle=k%3?'#726b5c26':'#ffffff4a';
      wall.fillRect(x+127*r(),y+41*r(),2,1);
    }
  }
  const stone=new T.MeshLambertMaterial({map:mat.texture(wall),vertexColors:true});
  stone.userData.tileSize=[4.86,2.36];
  const g=mat.canvas(768,512);
  for(let k=0;k<6;k++){
    const u=k*128,t=g.createLinearGradient(0,0,45,512);
    const colours=k===5?['#94bcbc','#568d98','#477e82','#499699']:
      k===4?['#667e82','#19313c','#293232','#36555d']:
      ['#839ba7','#688495','#3f535e','#618597'];
    colours.forEach((col,i)=>t.addColorStop(i/3,col));
    g.fillStyle=t;g.fillRect(u,0,128,512);
    if(k<4){
      g.fillStyle='#cddad845';g.fillRect(u,67,127,43*k);
      for(let j=0;j<k*6;j++){
        g.fillStyle='#2c343e48';g.fillRect(u,72+j*7,127,1.6);
      }
      for(const y of [0,432]){
        g.fillStyle='#384451';g.fillRect(u,y,128,81);
        g.fillStyle='#707b885f';g.fillRect(u,y+2,128,75);
      }
    }
    for(const x of [u,u+63]){
      g.fillStyle='#1a2832';g.fillRect(x,0,2,512);
      g.fillStyle='#deecec4a';g.fillRect(x+2,0,1,512);
    }
    for(const y of [0,263,507]){g.fillStyle='#1f2d34';g.fillRect(u,y,128,6)}
    if(k===4){g.fillStyle='#f4fcce8c';g.fillRect(u+12,102,33,5)}
  }
  const facade=reflectPanes(new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true}),[],.21,1.35);
  const a=mat.canvas(1024,768);
  const ink='#0764a8',cream='#f5f7fa',white='#ffffff';
  const tiles={};
  function tile(name,x,y,w,h,fn){
    a.save();a.translate(x,y);a.beginPath();a.rect(0,0,w,h);a.clip();fn();a.restore();
    tiles[name]=[(x+1)/1024,1-(y+h-1)/768,(w-2)/1024,(h-2)/768];
  }
  function rect(x,y,w,h,c){a.fillStyle=c;a.fillRect(x,y,w,h)}
  function write(s,x,y,w,size,c,style='bold '){
    a.font=style+size+'px Arial';a.fillStyle=c;a.textAlign='left';a.fillText(s,x,y,w);
  }
  tile('entry',0,0,1024,82,()=>{
    rect(0,0,1024,82,ink);write('Royal Liverpool University Hospital',26,57,862,50,white);
    rect(896,10,113,62,white);write('NHS',900,60,105,52,ink,'italic 900 ');
  });
  tile('sign',0,86,320,291,()=>{
    rect(0,0,320,291,cream);rect(215,13,93,48,ink);
    write('NHS',218,53,87,43,white,'italic 900 ');
    write('Liverpool University Hospitals',10,87,299,21,'#242b33');
    write('NHS Foundation Trust',127,112,178,17,ink,'');
    rect(0,134,320,157,ink);write('↖ Accessible Parking   P',10,193,298,27,white);
    write('← Drop Off Only',10,249,281,28,white);
  });
  tile('taxi',332,96,289,97,()=>write('TAXIS',6,89,277,107,'#ffcb4a'));
  tile('door',332,204,289,92,()=>{
    rect(0,0,289,92,ink);write('Main Entrance',16,60,258,36,white);
  });
  tile('art',639,92,384,669,()=>{
    // Coloured linework across the tall entrance screen.
    const pal=['#e15148','#f9c536','#059b99','#2253a1','#69b3b6','#e89129','#c24578','#96c43e'];
    for(let k=0;k<99;k++){
      const x=k%2?19:365,y=14+r()*642,c=pal[Math.floor(r()*pal.length)];
      a.lineWidth=3+r()*11;a.strokeStyle=c;a.beginPath();a.moveTo(x,y);
      const X=x+(k%2?1:-1)*(10+r()*135),Y=y+r()*35-18;
      a.lineTo(X,Y);a.stroke();a.fillStyle=c;a.beginPath();a.arc(X,Y,7,0,Math.PI*2);a.fill();
    }
  });
  const decals=new T.MeshLambertMaterial({map:mat.texture(a),alphaTest:.37,vertexColors:true,side:T.DoubleSide});
  return {...mat,stone,facade,tiles,decals,asphalt:crossingArt(T).asphalt};
}
