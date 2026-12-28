import {courtTrees} from './chadwick-tower-plan.js';
import {at} from './chatham-plan.js';
import {rng} from '../geom.js';
import {bark} from './ashton-planting.js';

// Offsets from the track centre and distances south along the 100 m straight.
// Keep the surveyed rows slightly asymmetric and leave the cross paths open.
export const track={start:6.76,length:100,lane:1.22,half:1.68,from:3,to:111.6};
export const treeBeds=[
  [-5.04,3.8,20.96],[-4.74,24.1,42.17],[-4.26,44.75,51.15],[-4.12,54.46,68.66],
  [-3.95,73.1,78.58],[-4.37,81.46,91.54],[-4.74,95.74,109.31],
  [5.12,3.8,20.96],[5.12,24.1,42.17],[5.33,44.75,57.1],[5.47,59.1,69.34],
  [5.76,74.48,91.54],[5.63,95.74,109.31]
];
const rows=[
  [-2.85,8.87],[-2.64,17.8],[-2.8,25.02],[-2.76,30.44],[-2.59,39.16],
  [-2.6,48.09],[-2.71,55.73],[-2.53,64.05],[-2.61,77.47],[-2.65,87.47],[-2.6,96.74],
  [2.83,8.09],[3.19,17.59],[3.34,24.9],[3.71,30.19],[3.99,38.9],[3.64,48.37],
  [3.91,55.87],[4.36,63.93],[4.41,68.24],[4.71,79.15],[4.74,87.4]
];
export const towerTrees=courtTrees.map(([u,t,,,kind,width,height])=>[...at(u,t),kind,width,height]);
export const trackTrees=rows.map(([x,t],i)=>[...at(x,t),2,1.36+.15*Math.sin(6.7*i),1.67+.14*Math.cos(3.9*i)]);

// Paint the three lane edges and each 10 m split into a single repeat of
// rubber. This avoids stacked strips flashing at a shallow camera angle.
function runningSurface(T,m,mat){
  const {half,lane,from,to,start,length}=track;
  const w=512,h=1536,g=mat.canvas(w,h),r=rng(511),px=w/(2*half);
  g.fillStyle='#808386';g.fillRect(0,0,w,h);
  g.fillStyle='#ce995c';g.fillRect(w/2-px*lane,0,2*px*lane,h);
  g.fillStyle='#f8f6ec';
  for(const x of [-lane,0,lane])g.fillRect(w/2+px*(x-.029),0,px*.058,h);
  g.fillRect(w/2-px*lane,h/2-4,2*px*lane,8);
  const im=g.getImageData(0,0,w,h);
  for(let i=0;i<im.data.length;i+=4){
    const noise=(r()+r()-1)*23;
    for(let j=0;j<3;j++)im.data[i+j]+=noise;
  }
  g.putImageData(im,0,0);
  const rubber=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  rubber.map.userData.paving=true;
  rubber.map.userData.footing='rubber';
  rubber.userData.uv=true;
  const strip=new T.PlaneGeometry(half*2,to-from).rotateX(-Math.PI/2);
  const {position:p,uv}=strip.attributes;
  for(let i=0;i<p.count;i++)uv.setY(i,.5+(p.getZ(i)+(from+to)/2-start)/10);
  m.solid(strip,0,.023,(from+to)/2,1,1,1,0xffffff,rubber);
  for(const t of [start+1.91,start+length-1.91])m.box(0,.027,t,half*2,.005,.051,0xf6bb2b);
  for(const t of [from,to])m.box(0,.022,t,half*2,.017,.063,0x8d8b81);
}

export function runningTrack(T,m,mat){
  runningSurface(T,m,mat);
  const {solid,box}=m,soil=bark(T,mat),r=rng(528);
  const leaf=new T.IcosahedronGeometry(1,1);
  const grass=new T.BufferGeometry();
  const points=[],colors=[],c=new T.Color();
  // A small, asymmetric rosette on the mulch. Build the blades in one batch.
  function rosette(x,z,h,tint,base=.023){
    for(let j=0;j<13;j++){
      const a=j*2.4+x,k=h*(.26+r()*.7),y=h*(1.13-.56*k/h);
      const dx=Math.cos(a),dz=Math.sin(a),w=.022+h*.021;
      c.set(tint).multiplyScalar(.74+r()*.63);
      function v(t,b,f,l){
        points.push(x+dx*t*k+dz*b*w,base+y*f,z+dz*t*k-dx*b*w);
        colors.push(l*c.r,l*c.g,l*c.b);
      }
      v(0,0,0,.36);v(.64,-1,.8,1);v(.64,1,.8,.8);
      v(.64,-1,.8,1);v(1,0,1,1.25);v(.64,1,.8,.8);
    }
  }
  for(const [edge,a,b] of treeBeds){
    const side=Math.sign(edge),inner=side*track.half,w=Math.abs(edge-inner);
    const g=new T.PlaneGeometry(w,b-a).rotateX(-Math.PI/2);
    const {position:p,uv}=g.attributes;
    for(let i=0;i<4;i++)uv.setXY(i,p.getX(i)/2,p.getZ(i)/2);
    solid(g,(edge+inner)/2,.026,(a+b)/2,1,1,1,0xf4efec,soil);
    box(edge,.026,(a+b)/2,.058,.038,b-a,0x989388);
    for(const z of [a,b])box((edge+inner)/2,.025,z,w,.032,.06,0xa7a197);
    for(let j=0;j<(b-a)*w*.96;j++){
      const x=inner+side*(.35+(w-.7)*r()),z=a+.39+(b-a-.78)*r();
      if(rows.some(([u,t])=>Math.hypot(u-x,t-z)<.5))continue;
      const tint=[0x71944c,0x9bae4b,0x63804c,0x5c8a4c,0x9eac7a][j%5];
      if(j%3!==1)rosette(x,z,.14+r()*.247,tint);
      if(j%3!==0){
        const h=.071+r()*.146;
        solid(leaf,x,h*.64,z,.18+r()*.16,h,.17+r()*.2,0xc5dc93,mat.shrub,[r(),r(),.61,.4]);
        rosette(x-.09,z+.09,h*1.23,0x90b852);
      }
    }
  }
  for(const [u,t,w,d] of courtTrees){
    const g=new T.PlaneGeometry(w,d).rotateX(-Math.PI/2);
    const {position:p,uv}=g.attributes;
    for(let i=0;i<4;i++)uv.setXY(i,p.getX(i)/2,p.getZ(i)/2);
    const y=u<-8?.086:.061;
    solid(g,u,y,t,1,1,1,0xf4efec,soil);
    for(const s of [-1,1]){
      const height=u<-8?.111:.021;
      box(u+s*w/2,y,t,.092,height,d,0x908c83);
      box(u,y,t+s*d/2,w+.085,height,.093,0x98958e);
    }
    for(let j=0;j<w*d*1.36;j++){
      const x=u+(r()-.5)*(w-.35),z=t+(r()-.5)*(d-.37);
      if(Math.hypot(x-u,z-t)>.39)rosette(x,z,.17+r()*.18,0xa2ae64,y);
    }
  }
  grass.setAttribute('position',new T.Float32BufferAttribute(points,3));
  grass.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  grass.computeVertexNormals();grass.applyMatrix4(m.matrix);
  const blades=new T.Mesh(grass,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  blades.name='Chatham Street · ground cover';blades.userData.limit=95;m.root.add(blades);
  m.finish('Chatham Street · 100 metre running track and tree beds',189);
}
