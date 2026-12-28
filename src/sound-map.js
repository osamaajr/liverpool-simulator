import {Grid,closest} from './geom.js';
import {court as quad,treeRing} from './quad-plan.js';
import {gardenPaths} from './landmarks/square.js';
import {beachLevel} from './landmarks/beach-plan.js';

// Horizontal camera right is (cos yaw, -sin yaw), including while orbiting
// a vehicle. Keep nearby events centred and attenuate more distant ones.
export function spatial(listener,yaw,point,range){
  const dx=point.x-listener.x,dz=point.z-listener.z,dy=(point.y??listener.y)-listener.y;
  const distance=Math.hypot(dx,dz,dy);
  return {pan:.86*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(2,distance),
    gain:1/(1+(distance/range)**2)};
}

export function soundMap(data,trees,ground,field,buildings){
  const streets=new Grid(32),canopy=new Grid(20),paths=new Grid(6);
  function line(grid,path,margin){
    const {p}=path;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],X=p[i],Z=p[i+1];
      grid.add({x,z,X,Z,w:path.w},Math.min(x,X)-margin,Math.min(z,Z)-margin,
        Math.max(x,X)+margin,Math.max(z,Z)+margin);
    }
  }
  // Exclude small access lanes and car parks from the passing traffic bed.
  for(const path of data.paths)if(path.k==='road'&&path.w>=6&&path.name)line(streets,path,61);
  for(const path of gardenPaths)line(paths,path,path.w/2);
  for(const [x,z] of [...trees,...treeRing.map(p=>p.point)])canopy.add({x,z},x-22,z-22,x+22,z+22);

  function road(x,z){
    let nearest,d=61*61;
    for(const s of streets.at(x,z)){
      const [X,Z,d2]=closest(x,z,s.x,s.z,s.X,s.Z);
      if(d2<d){
        d=d2;
        nearest={x:X,z:Z,width:s.w,distance:Math.max(0,Math.sqrt(d)-s.w/2)};
      }
    }
    return nearest;
  }
  function tree(x,z,random){
    let selected,n=0;
    for(const p of canopy.at(x,z)){
      const d2=(p.x-x)**2+(p.z-z)**2;
      if(d2<9||d2>=22**2)continue;
      n++;
      if(random()<1/n)selected=p;
    }
    return selected;
  }
  function surface(x,z){
    if(beachLevel(x,z)>.07)return 'sand';
    if(buildings.quadFloor(x,z,'gravel')>0)return 'gravel';
    if(buildings.quadFloor(x,z,true)>0)return 'grass';
    if(Math.hypot(x-quad.cx,z-quad.cz)<=quad.outer)return 'stone';
    // The narrow perimeter and gate walks are gravel. The two wider
    // flagstone paths take precedence where they cross the promenade.
    let gravel=false;
    for(const p of paths.at(x,z))if(closest(x,z,p.x,p.z,p.X,p.Z)[2]<p.w*p.w/4){
      if(p.w>3)return 'stone';
      gravel=true;
    }
    if(gravel)return 'gravel';
    // Read the existing CPU paving mask, never the WebGL canvas.
    const i=Math.floor(x-field.x0),j=Math.floor(z-field.z0);
    const image=ground.paving.image,k=2*(j*image.width+i);
    return ground.blocked(x,z)||image.data[k]>127||image.data[k+1]>127?'stone':'grass';
  }
  return {surface,road,tree};
}
