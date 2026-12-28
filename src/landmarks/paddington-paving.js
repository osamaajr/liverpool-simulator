import {line} from './exterior.js';
import {rng} from '../geom.js';

// The runs of charcoal setts cross the square on one grid. A repeat is
// 28 courses across, including the three courses of darker stone.
const skew=.439,repeat=8.37,origin=411.22;
const span=repeat*Math.hypot(1,skew);

export function squarePaving(T,{canvas,texture}){
  const n=28,tile=32,size=n*tile,g=canvas(size,size),random=rng(19754);
  const flags=['#d3c7b3','#c7c0b2','#d6cbbb','#d6c4a9','#cabca9','#c4bdb0','#c5b6a2',
    '#cebb9e','#bfbcb7','#c8bfb1','#c8c2b8','#d5cec1','#d7c7b0','#c6b199'];
  const setts=['#888782','#837e79','#8d8988','#8e8b85','#95918b','#7e7f80'];
  g.fillStyle='#797571';
  g.fillRect(0,0,size,size);
  for(let j=0;j<n;j++){
    const dark=j>=13&&j<=15,palette=dark?setts:flags;
    const x=j*tile,offset=j%2*tile;
    for(let i=0;i<n/2;i++){
      const col=palette[Math.floor(random()*palette.length)];
      const y=2*i*tile+offset;
      // Repeat the half slab at the other edge of the texture.
      for(const z of y+2*tile>size?[y,y-size]:[y]){
        g.fillStyle=col;g.fillRect(x+.39,z+.39,tile-.78,2*tile-.78);
        g.fillStyle='#fff9e73b';g.fillRect(x+1,z+1,tile-2,1);
        g.fillRect(x+1,z+1,.7,2*tile-2);
        g.fillStyle='#463d3624';g.fillRect(x+tile-1,z+1,.7,2*tile-2);
      }
    }
  }
  // A finer stipple over broad, seamless variations in the granite.
  // Hairline borders define both edges of the grey bands from eye level.
  for(const x of [13*tile,16*tile]){
    g.fillStyle='#514e49';g.fillRect(x-.75,0,1.5,size);
    g.fillStyle='#e1d9c9';g.fillRect(x+1,0,.85,size);
  }
  const im=g.getImageData(0,0,size,size);
  const wave=Float32Array.from({length:size},(_,j)=>Math.sin(j*2*Math.PI/size));
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i+=4){
    const mineral=wave[(x*7+y*4)%size]*2.8+wave[(x*17+y*23)%size]*1.7;
    const grain=mineral+19*(random()+random()-1)+(random()<.017?-26:0);
    for(let c=0;c<3;c++)im.data[i+c]+=grain;
  }
  g.putImageData(im,0,0);
  const map=texture(g);
  map.userData.paving=true;
  // ShapeGeometry supplies (world X, -world Z). Apply the rotation once,
  // before terrain clipping, so there are no strip ends or floating decals.
  map.matrixAutoUpdate=false;
  map.matrix.set(1/span,skew/span,.518-origin/span,-skew/span,1/span,0,0,0,1);
  const stone=new T.MeshLambertMaterial({map,vertexColors:true});
  stone.userData.uv=true;
  return stone;
}

// Align the flush threshold trim and surface drainage with the south
// glass grid. The return panels pass on either side of each revolving door.
export function spineApproach(m,ground){
  const f=line(ground[3],ground[2]),pitch=f.len/28;
  const {local,arc,box}=m,steel=0x737672,slot=0x454744;
  local(...ground[3],f.angle,()=>{
    for(const j of [13,17]){
      arc(j*pitch,0,pitch+.065,Math.PI/2,.027,.043,.09,steel);
      arc(j*pitch,0,pitch+.095,Math.PI/2,.027,.041,.03,slot);
    }
    const depth=2.16;
    box(15*pitch,.034,depth,12*pitch,.013,.085,steel);
    box(15*pitch,.042,depth,12*pitch,.008,.037,slot);
    for(const j of [9,12,15,18,21]){
      box(j*pitch,.041,depth,.312,.017,.249,slot);
      for(let k=-3;k<=3;k++)
        box(j*pitch+.041*k,.052,depth,.021,.009,.216,steel);
    }
  });
}
