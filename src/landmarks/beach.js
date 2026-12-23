import {exterior,line} from './exterior.js';
import {surface} from '../garden.js';
import {beach,pathZ} from './beach-plan.js';
import {rect} from './lennon-plan.js';
import {beachArt} from './beach-art.js';
import {sandCourt} from './beach-court.js';
import {lodgeGarden} from './beach-garden.js';
import {driveElevation} from './beach-labs.js';
import {worksEntrance} from './beach-approach.js';

export function beachVolleyball(T,buildings){
  const mat=beachArt(T),m=exterior(T,buildings,mat);
  m.orient(beach);
  function along(a,b,draw){
    const f=line(a,b);
    m.local(...a,f.angle,()=>draw(f.len));
  }
  function ground(points,y,material,col=0xffffff){
    const g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2);
    m.solid(g,0,y,0,1,1,1,col,material);
  }
  function kerb(points){
    for(let i=1;i<points.length;i++)along(points[i-1],points[i],w=>{
      m.box(w/2,.076,0,w+.009,.118,.141,0xa59f96);
    });
  }
  const grass=surface(true);
  grass.vertexColors=grass.userData.uv=true;grass.map.repeat.set(.078,.161);
  // Cut the drive and parking apron out of the turf. Nearly coplanar
  // layers can otherwise show through one another at flight altitude.
  const lawn=(x,z,X,Z)=>ground(rect(x,z,X,Z),.038,grass,0xc6dcad);
  lawn(1.4,pathZ+1.36,28.91,.392);
  lawn(1.4,-47.8,28.91,pathZ-1.36);
  lawn(1.4,-58.32,16.03,-47.8);
  lawn(6.18,-65.6,16.03,-58.32);
  lawn(34.38,-45.45,36.42,-.29);
  ground(rect(-.2,-58.61,1.41,.42),.053,mat.flags,0xd9d1c8);
  ground(rect(1.4,pathZ-1.36,19.14,pathZ+1.36),.059,mat.flags,0xf7c9b3);
  const kit={along,ground,kerb};
  worksEntrance(T,m,mat,kit);
  driveElevation(m,mat);
  sandCourt(T,m,mat,kit);
  lodgeGarden(T,m,mat,kit);
  return m.root;
}
