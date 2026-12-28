import {exterior,line} from './exterior.js';
import {campusArt} from './campus-art.js';

// Great Newton Street rises towards Dover Street. Use the surveyed footprint
// for the three wings, with roof breaks estimated from the EA surface model.
export function doverResidence(T,buildings,record){
  const materials=campusArt(T),{art,brick}=materials;
  const m=exterior(T,buildings,materials),{orient,box,solid,face,post,slab,glass}=m;
  const r=record.rings[0],west=line(r[2],r[1]),south=line(r[1],r[0]),L=west.len;
  const station=(u,v=0)=>west.xy(L-u,-v);
  const sheet=new T.PlaneGeometry(),panel=(x,y,z,w,h,col)=>solid(sheet,x,y,z,w,h,1,col);
  const frame=0x353e45,silver=0x939c9e,pale=0xe4e2d9,red=0xd54530,orange=0xf08a1e,yellow=0xf5c823;
  const height=n=>n*3.08+.26;

  // The name runs down the pale return beside the common room curtain wall.
  // The much smaller reception marker belongs on the street, above the slider.
  const a=materials.canvas(512,1024);
  a.fillStyle='#30353f';a.font='bold 73px Arial';a.textAlign='center';a.textBaseline='middle';
  [...'DOVER COURT'].forEach((letter,i)=>a.fillText(letter,48,51+i*92));
  a.fillStyle='#fff';a.font='bold 57px Arial';a.fillText('Dover Court',307,82);
  a.font='bold 32px Arial';
  for(let i=0;i<4;i++){
    a.fillStyle=['#b52632','#234765','#248880','#d39a25'][i];
    a.fillRect(205+52*i,127,48,45);a.fillStyle='#fff';a.fillText('ABCD'[i],229+52*i,151);
  }
  const print=new T.MeshLambertMaterial({map:materials.texture(a),vertexColors:true,alphaTest:.38});

  // Roofs and parapets. Each wing follows its own bearings in plan.
  const b=station(36,13.36),c=station(58,9.5),d=station(69,14.5);
  // The road drops over six metres from the glazed corner to the north
  // gable. Seat each wing independently, with ground level at reception.
  const door=L-77;
  const bases=[0,0,0,0,...[8,46,63,77].map(u=>buildings.heightAt(...station(u)))];
  const level=n=>{m.matrix.elements[13]=bases[n]};
  record.top=bases[4]+height(4);
  function roof(outline,n){
    m.matrix.identity();level(n);
    slab(outline,height(n)-.17,.2,0xa09f98);
    if(n>4)buildings.grid.add({rings:[outline],base:record.top,top:bases[n]+height(n)},...record.box);
  }
  roof([r[1],station(36),b,r[10],r[11],r[0]],4);
  roof([station(36),station(58),c,station(44.57,9.5),r[9],b],5);
  roof([station(58),station(69),d,r[6],r[7],r[8],r[9],station(44.57,9.5),c],6);
  roof([station(69),r[2],r[3],r[4],r[5],d],7);
  function coping(length,n){
    box(length/2,height(n)-.12,-.07,length,.25,.19,0x595e60);
    box(length/2,height(n)+.018,-.07,length+.025,.055,.25,silver);
  }
  for(const [from,to,n] of [[station(36),b,5],[station(58),c,6],[c,station(44.57,9.5),6],
    [station(44.57,9.5),r[9],6],[station(69),d,7]]){
    const edge=line(from,to);orient(edge);level(n);
    box(edge.len/2,height(n)-1.76,-.09,edge.len,3.5,.18,0xb9b8b1);
    coping(edge.len,n);
  }

  // Narrow individual room lights, broken by small groups of enamel panels.
  function rooms(x0,x1,n,index,light=false,start=0){
    level(n);
    const w=x1-x0,count=Math.max(1,Math.round(w/2.85)),pitch=w/count;
    box((x0+x1)/2,height(n)/2-.92,-.1,w,height(n)+1.84,.2,light?pale:0xbf7053,light?materials.paint:brick);
    panel((x0+x1)/2,.16,.014,w,.28,frame);
    if(light)for(let k=1;k<n*3;k++)panel((x0+x1)/2,k*3.08/3,.011,w,.018,0x96999a);
    for(let j=0;j<count;j++){
      const x=x0+pitch*(j+.5),width=Math.min(pitch-.4,1.23);
      for(let k=start;k<n;k++){
        const y=1.61+3.08*k,seed=13*j+11*k+index;
        panel(x,y,.03,width+.13,2.16,frame);
        if(seed%4===2)face(x,y,.043,width,2.02,art.blinds[seed%5]);
        else glass(x,y,.043,width,2.02,seed%3===0?0xa9c4ca:0x91aab5);
        panel(x+.24,y,.058,.036,2.04,frame);
        box(x,y-1.08,.08,width+.2,.088,.21,frame);
        if(!light&&k>0&&(j*3+k*2+index)%7<2)
          panel(x,y-1.53,.033,width+.13,.82,[red,orange,yellow][Math.min(2,k-1)]);
      }
    }
  }

  // Soffit and columns behind the wraparound corner. The dark glazing is
  // recessed under the first floor, clear of both street elevations.
  function curtain(x0,x1,count){
    const w=x1-x0,x=(x0+x1)/2;
    box(x,7.9,-.11,w,9.64,.22,frame);
    for(let k=0;k<3;k++){
      const y=3.08*(k+1);
      box(x,y+.43,.044,w,.84,.09,[red,orange,yellow][k]);
      for(let j=0;j<count;j++)glass(x0+(j+.5)*w/count,y+1.97,.04,w/count,2.2,0xa7c0ca);
      box(x,y+.87,.092,w,.06,.09,silver);
      box(x,y,.092,w,.063,.09,silver);
    }
    for(let j=0;j<=count;j++)box(x0+j*w/count,7.85,.091,.067,9.58,.125,silver);
  }
  orient(south);level(4);
  const S=south.len;
  curtain(0,7.8,5);
  coping(S,4);
  box(3.9,3.06,-1.81,7.8,.21,3.76,0xa9a79c);
  box(3.9,1.52,-3.57,7.8,3.1,.2,0x252d31);
  for(const x of [.63,3.9,7.17])post(x,1.5,-.56,.19,3.08,0xbebeb7);
  box((S+7.8)/2,6.29,-.1,S-7.8,12.58,.2,pale);
  for(let k=1;k<12;k++)panel((S+7.8)/2,k*1.03,.008,S-7.8,.017,0xb9b8b2);
  for(const x of [9.4,11.45])panel(x,6.2,.009,.019,12.4,0xb9b8b2);
  face(10.58,11.35,.035,4.9,1.28,art.brand);
  solid(sheet,8.64,6.49,.04,.81,7.92,1,0xffffff,print,[0,0,96/512,1]);
  box(7.86,1.49,-1.81,.14,3.06,3.68,0xafaead);
  box(3.86,1.49,-3.69,7.94,3.06,.13,0x777772);

  orient(west);level(4);
  curtain(L-3.64,L,3);
  rooms(L-15,L-3.64,4,1);
  rooms(L-20,L-15,4,2,true);
  rooms(L-36,L-20,4,3);
  rooms(L-58,L-36,5,4);
  rooms(L-69,L-58,6,5,true);
  // Block A contains reception, the seven-storey lift and the common room.
  // Keep its entrance at pavement level and the shorter south end door-free.
  rooms(0,L-81,7,6);
  rooms(L-81,L-73,7,7,true,1);
  rooms(L-73,L-69,7,8,false,1);
  for(const [u,v,n] of [[0,36,4],[36,58,5],[58,69,6],[69,L,7]]){
    level(n);m.local(L-v,0,0,()=>coping(v-u,n));
  }
  level(7);
  face(door+6,1.42,.06,4,2.84,art.lobby);
  for(let j=0;j<=3;j++)box(door+4+j*4/3,1.45,.105,.075,2.9,.112,frame);
  box(door+2,2.98,.094,12,.28,.22,frame);
  box(door,1.58,.069,8,3.16,.13,frame);
  for(let i=2;i<r.length;i++){
    const segments=i===5?[[r[6],d,6],[d,r[5],7]]:i===9?[[r[10],b,4],[b,r[9],5]]:
      [[r[(i+1)%r.length],r[i],i<=4?7:i<=8?6:4]];
    for(const [from,to,n] of segments){
      const edge=line(from,to);orient(edge);
      rooms(0,edge.len,n,i,i===3||i===7);
      coping(edge.len,n);
    }
  }
  // Set the arrays out along the two different roof bearings.
  orient(line(r[3],r[2]));level(7);
  // Looking across the service lane from LSTM, the first row spans
  // the roof. The others split either side of the access strip and plant.
  for(let row=0;row<7;row++)for(let col=0;col<18;col++){
    const x=2.1+col*1.79,z=-1.53-row*2.172;
    if(row>0&&row<3&&col===8||row>=3&&(col>=9&&col<=13||col===17))continue;
    box(x,height(7)-.088,z,1.755,.157,1.471,0x3b5067);
    box(x,height(7)-.003,z,.032,.019,1.47,silver);
  }
  orient(west);level(4);
  for(let column=0;column<2;column++)for(let j=0;j<10+column*2;j++){
    const x=L-35+j*1.21,z=-5.05-4.4*column;
    box(x,height(4)-.071,z,1.12,.11,3.32,0x475e78);
    box(x,height(4)-.012,z,1.12,.018,.045,silver);
  }
  for(const [u,v,n] of [[13,12,4],[15,8,4],[41,8,5],[53,14,6],[54,17,6],[82,10,7]]){
    level(n);
    const y=height(n);
    box(L-u,y+.26,-v,1.79,.9,1.57,0xc5c4b9);
    box(L-u,y+.73,-v,1.9,.11,1.67,0xe2dfd2);
    for(let j=0;j<4;j++)panel(L-u,y+.06+j*.15,-v+.795,1.46,.078,frame);
  }
  // Louvered plant screens behind the intermediate parapets.
  for(const [u,n] of [[46,5],[63,6]]){
    level(n);
    const y=height(n);
    box(L-u,y+.47,-6.8,5.38,1.18,2.42,0x717b81);
    for(let j=0;j<6;j++)box(L-u,y+.2*j,-5.56,5.46,.055,.116,0x505a61);
  }
  m.finish('Dover Court · stepped wings on Great Newton Street');
  // Place the sliding doors at the level of the footway.
  orient(west);
  m.matrix.elements[13]=buildings.heightAt(...west.xy(door,.25));
  box(door,1.15,.107,7.44,3.13,.08,frame);
  solid(sheet,door,2.947,.162,3.43,1.06,1,0xffffff,print,[106/512,.8,400/512,.2]);
  for(const side of [-1,1]){
    for(const [dx,w] of [[.68,1.29],[2.46,2.12]]){
      const x=door+side*dx;
      glass(x,1.05,.157,w,2.7,0x95b3bc);
      panel(x,1.23,.173,w,.048,0xc4d0cc);
      panel(x,1.15,.174,w,.017,0xc4d0cc);
      for(const s of [-1,1])box(x+s*w/2,1.138,.177,.056,2.59,.048,0x6d787e);
    }
  }
  box(door,2.421,.154,7.27,.074,.078,silver);
  box(door-1.385,1.125,.219,.136,.251,.081,frame);
  panel(door-1.385,1.19,.263,.071,.028,0x71d78b);
  m.finish('Dover Court · reception');
  return m.root;
}
