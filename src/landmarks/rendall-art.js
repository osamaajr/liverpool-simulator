import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

export function yardMaterials(T){
  const mat=campusArt(T),r=rng(432);
  // One small sign sheet for the two approaches, courtyard and museum.
  const g=mat.canvas(1024,1024),pins={},cream='#ffffef',navy='#21386a';
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const text=(s,y,size,c=cream,w=392,font='Arial')=>{
    g.font=size+'px '+font;g.fillStyle=c;g.textAlign='center';g.fillText(s,0,y,w);
  };
  function tile(key,x,y,w,h,fn){
    g.save();g.translate(x+w/2,y);g.beginPath();g.rect(-w/2,0,w,h);g.clip();fn();g.restore();
    pins[key]=[(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  }
  tile('museum',0,0,324,714,()=>{
    const d=g.createLinearGradient(0,0,120,695);
    d.addColorStop(0,'#77c9d6');d.addColorStop(.57,'#478e9c');d.addColorStop(.87,'#306977');
    fill(-162,0,324,714,d);
    text('UNIVERSITY OF',52,16);text('LIVERPOOL',79,26,cream,260,'Georgia');
    fill(-108,141,216,2,cream);text('G A R S T A N G',185,28);text('M U S E U M',228,28);
    text('OF ARCHAEOLOGY',262,17);fill(-108,283,216,2,cream);
    // A painted ceramic motif in the lower half of the hanging banner.
    g.fillStyle='#273a46';g.beginPath();g.arc(-12,623,253,0,2*Math.PI);g.fill();
    for(const radius of [192,183,167,76,62,31]){
      g.strokeStyle='#b4a681';g.lineWidth=3;g.beginPath();g.arc(-12,623,radius,0,Math.PI*2);g.stroke();
    }
    for(let j=0;j<28;j++){
      g.save();g.translate(-12,623);g.rotate(j*Math.PI/14);g.strokeStyle='#d2c497';
      g.beginPath();g.moveTo(-14,157);g.lineTo(0,90);g.lineTo(14,157);g.stroke();g.restore();
    }
    fill(-162,647,324,67,'#bdab61');text('LIVERPOOL',689,23);
  });
  tile('rendall',330,0,690,102,()=>{
    fill(-345,0,690,102,'#696861');
    text('R E N D A L L   B U I L D I N G',71,53,'#262729',657,'Georgia');
    text('R E N D A L L   B U I L D I N G',68,53,cream,657,'Georgia');
  });
  tile('canopy',330,106,690,108,()=>{
    fill(-345,0,690,108,'#b6b9bb');text('Garstang Museum of Archaeology',67,31,'#343140',637,'Georgia');
  });
  for(const [k,name,num] of [['blue','Rendall Building','432'],['gar','Garstang Museum','14']]){
    tile(k,k==='blue'?330:578,222,238,302,()=>{
      fill(-119,0,238,302,'#f4f4eb');text('LIVERPOOL',43,24,navy,218,'Georgia');
      text(name,95,23,navy,222);fill(-119,124,238,178,navy);text(num,204,52);
      text(k==='blue'?'Lecture Theatres 1–8':'Archaeology',249,18);text(k==='blue'?'Seminar Rooms 1–13':'Abercromby Square',279,17);
    });
  }
  tile('directory',6,719,312,300,()=>{
    fill(-156,0,312,300,navy);text('University of Liverpool',27,20);fill(-145,42,290,248,'#f1eed8');
    for(let i=0;i<7;i++)for(let j=0;j<6;j++)
      fill(-134+39*i,55+38*j,15+r()*20,11+r()*17,r()<.18?'#89a66d':'#697f9a');
    fill(3,105,13,15,'#b32b20');
  });
  for(let i=0;i<4;i++)tile('sash'+i,326+173*i,535,167,294,()=>{
    const d=g.createLinearGradient(0,0,16,294);d.addColorStop(0,'#39444b');d.addColorStop(.46,'#616664');d.addColorStop(1,'#272630');
    fill(-84,0,168,294,d);
    if(i<3)for(let y=6;y<55+79*i;y+=6)fill(-83,y,167,5,'#b0afa482');
    if(i===3)fill(-49,7,99,282,'#e7b68b36');
    for(let u=-1;u<=1;u++)fill(u*42-1.4,0,3,294,'#dedaca');
    for(let j=1;j<6;j++)fill(-83,j*49,167,j===3?7:3,'#ddd6c4');
  });
  tile('bay',330,836,332,180,()=>{
    fill(-166,0,332,180,'#576067');
    for(let i=0;i<25;i++)fill(-163+i*13.1,0,11.86,175,'#aeb6b3bc');
    fill(-166,0,332,16,'#30343785');fill(-165,145,332,32,'#1b272f4c');
  });
  const signs=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  function paving(name,w,h,cols,rows,joints,base,run){
    const t=mat.canvas(512,512);t.fillStyle=joints;t.fillRect(0,0,512,512);
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const a=base+(r()-.5)*25;
      const start=(x-run*(y%2))*512/cols,v=y*512/rows;
      for(const u of start<0?[start,start+512]:[start]){
        t.fillStyle='rgb('+[a+4,a+1,a-3]+')';t.fillRect(u,v,512/cols-1,512/rows-1);
        t.fillStyle='#fafaf938';t.fillRect(u,v,512/cols,1);
      }
    }
    for(let i=0;i<39000;i++){
      t.fillStyle=r()<.5?'#45363320':'#fffffa25';t.fillRect(r()*512,r()*512,1.4,1.4);
    }
    const tile=new T.MeshLambertMaterial({vertexColors:true,map:mat.texture(t)});
    tile.map.userData.paving=true;
    tile.userData.uv=true;tile.map.repeat.set(1/w,1/h);return tile;
  }
  const flags=paving('flags',5.4,4.5,9,10,'#64625e',193,0);
  const setts=paving('setts',4.8,3.2,24,32,'#71716e',180,.5);
  const rib=new T.MeshLambertMaterial({map:flags.map.clone(),vertexColors:true});
  rib.map.repeat.set(1,1);rib.userData.tileSize=[5.4,4.5];
  return {...mat,pins,signs,flags,setts,rib};
}
