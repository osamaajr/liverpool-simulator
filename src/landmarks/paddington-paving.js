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
  const im=g.getImageData(0,0,size,size);
  for(let i=0;i<im.data.length;i+=4){
    const grain=24*(random()-.5);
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
