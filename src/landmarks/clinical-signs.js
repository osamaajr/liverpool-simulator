import {rng} from '../geom.js';

// Warm sandstone flags on the perimeter of the older charcoal cycle pad.
export function elizabethPaving(T,mat){
  const g=mat.canvas(512,512),random=rng(1928);
  g.fillStyle='#827c72';g.fillRect(0,0,512,512);
  for(let j=0;j<8;j++)for(let i=-1;i<8;i++){
    const x=i*64+32*(j%2),y=j*64,light=187+random()*28;
    g.fillStyle='rgb('+[light+4,light,light-10]+')';
    g.fillRect(x+.5,y+.5,63.1,63.2);
    g.fillStyle='#fff7ef66';g.fillRect(x+1,y+1,62,1);
    g.fillStyle='#46423529';g.fillRect(x+1,y+62,62,1.5);
    if(random()<.14){
      g.fillStyle='#7464532c';g.fillRect(x+51,y+1,12,2.5);
    }
  }
  const pixels=g.getImageData(0,0,512,512);
  for(let j=0;j<pixels.data.length;j+=4){
    const n=random()*24-12;
    for(let k=0;k<3;k++)pixels.data[j+k]+=n;
  }
  g.putImageData(pixels,0,0);
  const flags=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  flags.userData.uv=true;
  flags.map.repeat.set(1/6.4,1/4.8);
  return flags;
}

export function waySigns(T,m,mat){
  const g=mat.canvas(1024,1024),tiles={},sheet=new T.PlaneGeometry();
  const blue='#1b3967',paper='#f4f4ed';
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const text=(t,x,y,size,w,c=paper)=>{
    g.font='bold '+size+'px Arial';g.fillStyle=c;g.fillText(t,x,y,w);
  };
  function panel(id,x,y,w,h,title,lines){
    tiles[id]=[(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
    rect(x,y,w,h,paper);
    g.drawImage(mat.decals.map.image,0,0,1160,303,x+13,y+18,w*.776,w*.202);
    text(title,x+14,y+h*.355,26,w-28,blue);
    rect(x,y+h*.404,w,h*.596,blue);
    rect(x,y+h*.403,w,4,'#d6ae61');
    for(const [i,t] of lines.entries())text(t,x+15,y+h*.51+i*h*.099,i?18:22,w-29);
  }
  panel('park',0,0,310,467,'Staff Parking',['Permit holders only','Car Park 20','Sherrington Buildings','Elizabeth Street','University of Liverpool']);
  panel('research',318,0,304,469,'Research Technology',['Building','Magnetic Resonance','Research Centre','←  Main entrance','Elizabeth Street']);
  panel('direction',632,0,316,466,'Crown Street',['Sherrington Buildings','←  Lecture Theatres','←  Nuffield Wing','Research Technology','Building  ↑']);
  tiles.board=[.002,1-962/1024,347/1024,478/1024];
  rect(0,480,352,489,paper);
  rect(5,485,342,479,'#cdcac1');rect(10,490,332,469,paper);
  text('Welcome to the',50,539,29,283,blue);
  text('University of Liverpool',20,578,30,310,blue);
  rect(22,603,303,4,'#9e3536');
  text('Permit holders only',24,639,24,287,'#a52d23');
  for(const [i,label] of ['Please present your permit','at the card reader.','Please wait for the barrier','to rise before proceeding.','One vehicle at a time.'].entries())
    text(label,24,697+38*i,19,301,blue);
  rect(17,915,317,13,blue);
  tiles.mapHead=[.359,1-650/1024,645/1024,152/1024];
  rect(365,492,654,162,paper);
  g.drawImage(mat.decals.map.image,0,0,1160,303,392,523,366,96);
  text('CAMPUS',812,570,34,174,blue);text('MAP',812,606,34,174,blue);
  tiles.rules=[.358,1-1010/1024,344/1024,339/1024];
  rect(365,669,349,345,'#a63230');
  text('WARNING',399,739,54,292);
  text('PARKING ENFORCEMENT',380,785,25,319);
  for(const [i,t] of ['Permit holders only','Keep this area clear','Do not obstruct access'].entries())text(t,382,836+i*41,23,310);
  const paint=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  const sign=(id,x,y,z,w,h)=>m.solid(sheet,x,y,z,w,h,1,0xffffff,paint,tiles[id]);
  function standing(id,base,w=1.07,h=1.32){
    const top=h+.93;
    for(const s of [-1,1]){
      m.post(s*(w/2+.044),top/2,0,.047,top,0xadb2ac);
      m.post(s*(w/2+.044),top,0,.051,.066,0x747c80);
    }
    m.box(0,top-h/2,0,w,h,.09,0xcccfc6);
    sign(id,0,top-h/2,.05,w,h);
    m.obstacle(0,0,w+.184,.118,base+top,base);
  }
  return {sign,standing};
}
