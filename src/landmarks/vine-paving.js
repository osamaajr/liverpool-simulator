import {rng} from '../geom.js';
import {vineGrass,vineGravel,vineResin} from './vine-plan.js';

// Fine pale aggregate over a warm binder. One repeating surface supplies
// the gravel beds and the red resin wedge next to the chapel lawn.
function aggregate(T,art){
  const g=art.canvas(512,512),r=rng(53681);
  g.fillStyle='#d4d0c6';g.fillRect(0,0,512,512);
  const tones=['#faf7e7','#9e9f98','#e8e9e3','#b3aaa5','#f8f4eb','#a9a594','#827869'];
  for(let i=0;i<53500;i++){
    const u=r()*512,v=r()*512,w=.6+r()*2.6;
    g.fillStyle=tones[i%tones.length];
    g.fillRect(u,v,w,w*(.43+r()*.5));
  }
  const map=art.texture(g);
  map.repeat.setScalar(.33);
  const mat=new T.MeshLambertMaterial({map,vertexColors:true});
  mat.userData.uv=true;
  return mat;
}

export function vinePaving(T,art,patch,area,grass){
  const quartz=aggregate(T,art);
  const buff=0xfff7eb,grey=0xe3e3e2,clay=0xbb7967;
  // Pale pedestrian strips follow the mapped dog-leg into the narrower
  // passage across the school. Leave the existing Myrtle threshold intact.
  area(20.85,25,42.48,55.26,grey,.016,1.28);
  area(21.38,55.26,46.63,86.05,0xece9e8,.016,1.28);
  area(90.27,53.55,113.53,84.74,grey,.016,1.32);
  area(59.95,54.56,75.88,98.44,0xe7dfd9,.016,1.23);
  area(56.02,33.14,94.26,53.57,grey,.016,1.21);
  // The living wall wraps around the short return to the glass link.
  // Continue the pale flags and drainage into that recess.
  area(89.05,19.15,96.54,33.14,grey,.016,1.21);
  area(94.26,29.96,120.1,39.72,grey,.016,1.21);
  area(8,29.78,28.27,33.22,buff,.021);
  area(28.27,25,32,50.27,buff,.021);
  area(21.04,50.27,66.93,54.35,buff,.021);
  area(66.93,51.66,71.5,98.44,buff,.021);
  patch([[66.93,51.66],[72.21,47.34],[89.26,47.03],[89.26,35.62],[94.26,35.57],
    [94.26,38.27],[92.77,38.29],[92.77,50.44],[73.36,50.78],[71.5,52.04]],buff,.021);
  // The winter image shows uninterrupted modular paving across the gates.
  // Brick bands align with the sides of the planted plots and service lanes.
  area(21.73,34.16,27.42,50.27,0xf6f5f1,.021,1.52);
  area(27.19,54.35,32.17,85.61,0xf5f1eb,.021,1.49);
  area(92.05,54.2,96.84,83.9,0xf1eee9,.021,1.47);
  area(7.12,29.56,28.06,29.78,clay,.026);
  area(7.12,33.22,28.06,33.44,clay,.026);
  for(const x of [27.14,31.85])area(x,24.86,x+.205,85.61,clay,.026);
  for(const z of [37.58,47.51,57.73,67.69,77.64])area(21.78,z,z<50?41.33:46.18,z+.17,clay,.026);
  for(const x of [41.52,45.18])area(x,55.25,x+.16,85.52,clay,.026);
  for(const x of [92.81,96.77,106.77])area(x,54.11,x+.18,84.02,clay,.026);
  for(const z of [57.47,67.39,77.51])area(90.89,z,113.02,z+.17,clay,.026);
  area(32.2,50.04,66.68,50.26,clay,.026);
  area(42.23,54.35,66.69,54.56,clay,.026);
  area(66.69,54.35,66.93,98.44,clay,.026);
  for(const z of [59.44,69.37,79.34,89.37])area(60.55,z,75.42,z+.176,clay,.026);
  patch([[66.51,50.04],[72.04,47.12],[89.03,46.81],[89.03,35.4],[94.26,35.35],
    [94.26,35.57],[89.26,35.62],[89.26,47.03],[72.21,47.34],[66.68,50.26]],clay,.026);
  patch([[71.5,52.04],[73.36,50.78],[92.77,50.44],[92.77,38.29],[120.72,37.91],
    [120.72,38.13],[93,38.51],[93,50.66],[73.44,51],[71.73,52.17]],clay,.026);
  for(const p of vineGrass)patch(p,0xb7d190,.028,1,grass);
  patch(vineResin,0xa6584e,.028,1,quartz);
  for(const p of vineGravel)patch(p,0xf9faf7,.028,1,quartz);
  area(94.93,19.36,95.07,31.41,0x777778,.023,2.7);
  patch([[94.93,31.41],[120.06,31.23],[120.06,31.37],[94.93,31.55]],0x777778,.023,2.7);
  area(97.98,31.6,98.19,38.19,clay,.026);
  area(57.33,36.44,58.68,48.77,0xc9c3bb,.025,2.18);
}
