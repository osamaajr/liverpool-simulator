import {hash,inside} from './geom.js';

const personHeight=1.8;
const scooterRadius=.57;
const clamp=(n,r)=>Math.max(-r,Math.min(r,n));

// Circle against an oriented footprint. A zero-size footprint is another
// pedestrian, with its radius already included in r. The optional normal
// points out of the footprint, including when we spawn inside a long bus.
function disc(dx,dz,c,s,w,l,r,normal){
  const u=dx*c-dz*s,v=dx*s+dz*c;
  const x=u-clamp(u,w),z=v-clamp(v,l);
  const d=Math.sqrt(x*x+z*z);
  if(d>0){
    if(normal){normal.x=(x*c+z*s)/d;normal.z=(z*c-x*s)/d}
    return r-d;
  }
  if(w-Math.abs(u)<l-Math.abs(v)){
    const side=u<0?-1:1;
    if(normal){normal.x=c*side;normal.z=-s*side}
    return r+w-Math.abs(u);
  }
  const side=v<0?-1:1;
  if(normal){normal.x=s*side;normal.z=c*side}
  return r+l-Math.abs(v);
}

// Separating axes of both vehicles. Dimensions are half extents, as in
// driving.clear(). Using centre distance alone misses the ends of a bus.
function penetration(peer,x,z,c,s,w,l,radius,normal){
  const dx=peer.x-x,dz=peer.z-z;
  if(!peer.ride)return disc(dx,dz,c,s,w,l,radius);
  const along=Math.abs(c*peer.c+s*peer.s),across=Math.abs(c*peer.s-s*peer.c);
  const u=dx*c-dz*s,v=dx*s+dz*c;
  const a=dx*peer.c-dz*peer.s,b=dx*peer.s+dz*peer.c;
  const right=w+peer.w*along+peer.l*across-Math.abs(u);
  const front=l+peer.w*across+peer.l*along-Math.abs(v);
  const acrossPeer=peer.w+w*along+l*across-Math.abs(a);
  const alongPeer=peer.l+w*across+l*along-Math.abs(b);
  const depth=Math.min(right,front,acrossPeer,alongPeer);
  if(normal&&depth>0){
    if(depth===right){normal.x=c;normal.z=-s}
    else if(depth===front){normal.x=s;normal.z=c}
    else if(depth===acrossPeer){normal.x=peer.c;normal.z=-peer.s}
    else {normal.x=peer.s;normal.z=peer.c}
    // In a head-on collision the narrow axis can have no centre offset.
    // Back up along the line between the drivers rather than moving sideways.
    const approach=dx*normal.x+dz*normal.z;
    if(Math.abs(approach)<.01){
      const distance=Math.hypot(dx,dz);
      if(distance){normal.x=-dx/distance;normal.z=-dz/distance}
    }else if(approach>0){normal.x*=-1;normal.z*=-1}
  }
  return depth;
}

function near(p,x,y,z,extent,height){
  const reach=p.reach+extent;
  return Math.abs(x-p.x)<reach&&Math.abs(z-p.z)<reach&&
    y<p.y+p.height&&p.y<y+height;
}

// At most 19 peers. Keep their interpolated bodies outside the static
// building grid, which should never own a live player or a moving car.
export function playerContacts(radius=.35){
  const peers=new Map(),normal={x:0,z:0};
  let self='';
  // Give the two clients opposite directions at an identical spawn.
  function spawnDirection(id){
    const side=self<id?1:-1;
    const a=hash(side>0?self+id:id+self)*2*Math.PI;
    normal.x=side*Math.cos(a);normal.z=side*Math.sin(a);
  }
  function set(id,position,rotation,ride){
    let p=peers.get(id);
    if(!p){p={id};peers.set(id,p)}
    p.x=position.x;p.y=position.y;p.z=position.z;
    p.ride=!!ride;
    p.height=ride?Math.max(ride.height??0,ride.kind==='car'&&!ride.motorcycle?1.5:1.95):personHeight;
    p.w=ride?Math.max(radius,ride.width):0;
    p.l=ride?ride.length:0;
    p.reach=ride?p.w+p.l:radius;
    p.c=ride?Math.cos(rotation.y):1;
    p.s=ride?Math.sin(rotation.y):0;
  }
  function free(x,y,z,ignore){
    for(const p of peers.values()){
      if(p.id===ignore||!near(p,x,y,z,radius,personHeight))continue;
      if(disc(x-p.x,z-p.z,p.c,p.s,p.w,p.l,p.ride?radius:2*radius)>0)return false;
    }
    return true;
  }
  function walk(pos,x0,z0,collide,edge,scooter){
    if(!peers.size)return;
    const r=scooter?scooterRadius:radius;
    // Each correction is shorter than a player's radius. Re-test walls
    // between pushes so a passing vehicle cannot push us through a fence.
    for(let pass=0;pass<4;pass++){
      let moved=false;
      for(const p of peers.values()){
        if(!near(p,pos.x,pos.y,pos.z,r,personHeight))continue;
        const dx=pos.x-p.x,dz=pos.z-p.z;
        const depth=disc(dx,dz,p.c,p.s,p.w,p.l,p.ride?r:r+radius,normal);
        if(depth<=1e-6)continue;
        if(!p.ride){
          const u=x0-p.x,v=z0-p.z;
          if(!pass&&(u||v)&&dx*u+dz*v<=0){
            // A late movement packet put us on top of an approaching
            // player. Hold the original side instead of crossing centres.
            pos.x=x0;pos.z=z0;
            moved=true;
            continue;
          }
          if(!dx&&!dz)spawnDirection(p.id);
        }
        const step=Math.min(depth+.005,radius*.8);
        const x=pos.x,z=pos.z;
        pos.x+=normal.x*step;
        pos.z+=normal.z*step;
        collide();
        if(edge&&!inside(edge,pos.x,pos.z)){pos.x=x;pos.z=z}
        if(pos.x!==x||pos.z!==z)moved=true;
        else if(free(x0,pos.y,z0)){pos.x=x0;pos.z=z0;return}
      }
      if(!moved)break;
    }
  }
  // When both clients stopped against an older pose, the latest packet
  // can leave two stationary vehicles overlapping. Ease the bumpers apart.
  // The driving controller validates every increment against walls and peers.
  function separate(ride,pos,yaw,dt){
    if(!peers.size||ride.temporary||!dt)return;
    const w=ride.kind==='car'?ride.width:.25,l=ride.length;
    const height=ride.motorcycle?1.91:ride.height??(ride.kind==='car'?1.62:1.89);
    for(const p of peers.values()){
      if(!p.ride||!near(p,pos.x,pos.y,pos.z,w+l,height))continue;
      const depth=penetration(p,pos.x,pos.z,Math.cos(yaw),Math.sin(yaw),w,l,radius,normal);
      if(depth<=0)continue;
      if(pos.x===p.x&&pos.z===p.z)spawnDirection(p.id);
      const step=Math.min(2*dt,.25*depth+.002);
      normal.x*=step;normal.z*=step;
      return normal;
    }
  }
  function canDrive(x,y,z,c,s,w,l,height,previous,yaw){
    if(!peers.size)return true;
    for(const p of peers.values()){
      if(!near(p,x,y,z,w+l,height))continue;
      const depth=penetration(p,x,z,c,s,w,l,radius);
      if(depth<=0)continue;
      // A delayed packet can put two bumpers inside one another. A driver
      // must be able to reverse out, but must never drive further through.
      if(!previous)return false;
      const old=penetration(p,previous.x,previous.z,Math.cos(yaw),Math.sin(yaw),w,l,radius);
      if(depth>old)return false;
      // Along a long bus the side overlap remains constant until the
      // bumpers clear. Allow an already trapped car to back out that way.
      if(depth===old&&(p.x-x)**2+(p.z-z)**2<=(p.x-previous.x)**2+(p.z-previous.z)**2)return false;
    }
    return true;
  }
  return {set,free,walk,canDrive,separate,self(id){self=id},remove(id){peers.delete(id)},clear(){peers.clear();self=''}};
}
