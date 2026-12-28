import {mountFront} from './mulberry-front.js';
import {mulberryCourt} from './mulberry-court.js';
import {pleasantSite} from './pleasant-site.js';
import {exterior} from './exterior.js';
import {surface} from '../garden.js';
import {surfaces} from './surfaces.js';
import {mountPleasantBank} from './mount126-house.js';

// OSM building parts within w1509755888. The lower north annex and
// rounded corner must not inherit the tall Mount Pleasant parapet.
const parts={
  42731751:[-57.13,330.26,-56.84,326.1,-59.4,325.93,-59.8,330.74,-74.69,329.34,
    -76.62,326.05,-80.57,319.72,-82.42,316.73,-81.43,305.14,-71.24,293.36,
    -56.95,294.57,-56.77,291.88,-59.91,291.58,-58.99,280.35,-47.52,281.33,
    -46.87,281.4,-47.17,284.71,-49.89,315.74,-50.95,315.69,-51.12,318.18,
    -50.11,318.24,-50.33,320.81,-50.66,325.04,-51.18,330.72],
  264339715:[4.02,320.92,3.1,331.64,-46.34,327.5,-46.17,325.5,-45.8,321.1,
    -45.43,316.76,-42.89,316.98,-42.81,315.97,-35.36,316.6,-35.44,317.59,
    -30.76,317.98,-30.67,317.0,-23.06,317.65,-23.14,318.57,-18.5,318.97,
    -18.43,318.02,-10.52,318.7,-10.61,319.67,-6.14,320.05,-6.06,319.11,
    1.52,319.75,1.44,320.7],
  264339734:[-46.17,325.5,-50.66,325.04,-50.33,320.81,-45.8,321.1],
  1509755887:[-3.88,304.28,3.99,304.99,3.05,315.35,-0.03,315.07,-5.46,314.59,
    -4.54,304.22],
  1509755889:[-51.1,270.98,-46.75,271.17,-47.52,281.33,-58.99,280.35],
  1509755890:[-47.17,284.71,-40.58,285.26,-40.01,285.31,-41.92,308.39,-40.95,308.44,
    -39.46,310.19,-39.5,311.2,-18.76,312.86,-18.51,309.46,-9.06,301.41,
    -6.5,301.65,-6.61,304.05,-4.54,304.22,-5.46,314.59,-0.03,315.07,
    -0.2,317.09,4.18,317.56,4.02,320.92,1.44,320.7,1.52,319.75,
    -6.06,319.11,-6.14,320.05,-10.61,319.67,-10.52,318.7,-18.43,318.02,
    -18.5,318.97,-23.14,318.57,-23.06,317.65,-30.67,317.0,-30.76,317.98,
    -35.44,317.59,-35.36,316.6,-42.81,315.97,-42.89,316.98,-45.43,316.76,
    -45.8,321.1,-50.33,320.81,-50.11,318.24,-51.12,318.18,-50.95,315.69,
    -49.89,315.74],
  1509755891:[-76.62,326.05,-77.85,326.15,-79.04,325.86,-80.09,325.23,-80.89,324.3,
    -81.37,323.17,-81.48,321.97,-81.2,320.78,-80.57,319.72],
};
const pi=Math.PI;

export function pleasantSouth(T,buildings,data){
  const mat=surfaces(T),ctx=mat.canvas(1024,256);
  const names=['126 Mount Pleasant','128 Mount Pleasant','UNIVERSITY OF LIVERPOOL','Oxford Street','Mount Pleasant',
    'LIVERPOOL SAVINGS BANK','126','MOUNT PLEASANT'];
  ctx.fillStyle='#fff';ctx.font='bold 44px Arial';ctx.textBaseline='middle';ctx.textAlign='center';
  names.forEach((s,i)=>ctx.fillText(s,256+i%2*512,32+Math.floor(i/2)*64,484));
  const decals=new T.MeshLambertMaterial({map:mat.texture(ctx),vertexColors:true,alphaTest:.45});
  const m=exterior(T,buildings,{...mat,decals});
  const {root,finish,solid}=m;
  // Continue the flags from the footway into the entrance recesses.
  const flags=surface(false);
  flags.vertexColors=flags.userData.uv=true;
  function pave(points,y=.039){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,y,0,1,1,1,0xedeae3,flags);
  }
  pave([[-56.26,274.32],[-66.51,286.98],[-85.61,308.17],[-89.61,319.3],[-91.47,332.5],
    [-63,335.24],[-53,336.16],[9,342.03],[9,326],[-47,324],[-76,322],[-76,303],[-52,289]]);
  pave([[-103.41,301.44],[-102.72,311.4],[-103.91,328.86],[-152.19,324.97],
    [-143.67,300.97],[-134.84,307.21],[-116.25,300.81]],.035);
  mountPleasantBank(T,m,mat,parts);
  finish('Mount Pleasant · 126 and 128');
  mulberryCourt(T,buildings,data,root,parts);
  pleasantSite(T,m,mat);

  mountFront(T,m,mat,flags);
  return root;
}
