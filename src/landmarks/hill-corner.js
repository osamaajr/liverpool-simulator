// Brownlow Hill eastbound widens on the north side. Stations use the
// same centreline as the shelter, bus cage and Crown Place loading bay.
import {hillEast} from './hill-stop.js';
import {groveX} from './paddington-plan.js';
import {offsetLine} from '../pavements.js';
import {rng} from '../geom.js';

export const approachEnd=47.62;
const join=hillEast.xy(approachEnd,-4.089);
const start=[350.45,13.66],end=[344.46,20.69];
const fromNorth=z=>[groveX(z)+(z===-94?-10:-9.95),z];
// Tangency points leave both cut-down crossings on straight sections.
const arc=Array.from({length:14},(_,i)=>{
  const t=(i+1)/14,s=1-t;
  return [s*s*start[0]+2*s*t*349.76+t*t*end[0],
    s*s*start[1]+2*s*t*20.72+t*t*end[1]];
});
export const westReturn=[fromNorth(-94),fromNorth(-42),start,...arc,[340.7,20.68],join];
const along=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
const split=along(westReturn.at(-2),join,.647);
export const hillWidth=3.32;
const crossX=westReturn[1][0]+(start[0]-westReturn[1][0])*(7.71+42)/(13.66+42);
export const westPads=[[crossX-.86,7.63,.099],[342.23,19.83,Math.PI*.5]];
export const westBack=offsetLine(westReturn,hillWidth);

// 200 x 100 mm stretcher bond. Use the same real-world course size on
// the diagonal and the shelter apron, independent of triangle length.
let blocks;
export function brickWalk(T){
  if(blocks)return blocks;
  const canvas=document.createElement('canvas'),r=rng(539);
  canvas.width=canvas.height=512;
  const g=canvas.getContext('2d');
  g.fillStyle='#746864';g.fillRect(0,0,512,512);
  for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
    const x=i*32+(j%2)*16,y=j*16,v=Math.round(r()*28);
    g.fillStyle='rgb('+[145+v,114+v,99+v]+')';
    g.fillRect(x+1,y+1,31,15);
    g.fillStyle='#ebd8ba55';g.fillRect(x+1,y+1,31,1);
  }
  const im=g.getImageData(0,0,512,512);
  for(let i=0;i<im.data.length;i+=4){
    const v=(r()+r()-1)*27;
    for(let k=0;k<3;k++)im.data[i+k]+=v;
  }
  g.putImageData(im,0,0);
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(1/3.2);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  blocks=new T.MeshLambertMaterial({map,vertexColors:true});
  blocks.userData.uv=true;
  return blocks;
}

export function hillCorner(walks,asphalt){
  const drop=walks.landings(westPads,2.51);
  const options={width:hillWidth,taper:0,base:.044,rise:.12,road:.0394,fitTerrain:true,drop};
  walks.add([...westReturn.slice(0,-1),split],1,{...options,startTaper:1.82,surface:asphalt,tint:0xe1e3e7});
  walks.add([split,join],1,{...options,tint:0xd3d1ce});
}
