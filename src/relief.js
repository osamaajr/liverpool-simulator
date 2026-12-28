import {grid,samples} from './campus-survey.js';

// Match PlaneGeometry and the grass shader. Bilinear interpolation would
// put tyres above or below the mesh along the diagonal of a sloping cell.
export function sampler({x0,z0,nx,nz,step},values){
  return (x,z)=>{
    const s=Math.max(0,Math.min(nx-1,(x-x0)/step));
    const t=Math.max(0,Math.min(nz-1,(z-z0)/step));
    const i=Math.min(nx-2,Math.floor(s)),j=Math.min(nz-2,Math.floor(t));
    const k=i+j*nx,u=s-i,v=t-j;
    // Interpolate differences so a flat landing is exactly level even
    // when a foot is within collision distance of the deck edge.
    const a=values[k],b=values[k+1],c=values[k+nx],d=values[k+nx+1];
    return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
  };
}

// The survey includes the rise of the Hope Street steps. Continue the
// cathedral's -3.15 m base (tools/bake-relief.py) under its modelled
// flights and garage. Keep the separate three street steps at the local
// pavement height. Constrain the lattice itself, so foot contact, risers,
// road markings and the terrain shader all use the same triangles.
function cathedralGrade(x,z,height){
  if(x< -200||x>0||z<160||z>335)return height;
  const distance=(l,r,n,s)=>Math.hypot(Math.max(l-x,0,x-r),Math.max(n-z,0,z-s));
  // Ease into the first cell and allow the survey's 60 cm per 5 m
  // beyond it. Samples already within this range stay untouched.
  function level(y,d){
    const change=.12*(Math.hypot(d,2)-2);
    height=Math.max(y-change,Math.min(height,y+change));
  }
  level(-3.15,Math.min(distance(-150,-110,225,285), // Hope Street
                       distance(-130,-75,220,250),  // upper deck
                       distance(-75,-55,205,225))); // east stair
  level(-1.68,distance(-40,-35,210,220));           // Mount Pleasant
  return height;
}

export function campusRelief(hill){
  const {nx,nz,step,x0,z0}=grid,bytes=atob(samples);
  if(bytes.length!==2*nx*nz)throw Error('Incomplete campus survey');
  const delta=new Float32Array(nx*nz),h=new Float32Array(nx*nz);
  for(let i=0;i<delta.length;i++){
    const cm=bytes.charCodeAt(i*2)+256*bytes.charCodeAt(i*2+1);
    const x=x0+i%nx*step,z=z0+Math.floor(i/nx)*step;
    delta[i]=cathedralGrade(x,z,(cm>=32768?cm-65536:cm)/100);
    h[i]=delta[i]+hill.heightAt(x,z);
  }
  return {...grid,h,shift:sampler(grid,delta),heightAt:sampler(grid,h),original:hill.heightAt};
}

// Preserve split levels. Pick a tunnel, bridge, step or kerb in the same
// coordinate system as its author, then return the surveyed world height.
export function liftSurface(shift,model){
  return (x,z,feet)=>{
    const dy=shift(x,z);
    return dy+model(x,z,feet==null?feet:feet-dy);
  };
}

// Parked vehicles and their shadows share one transform. Sample the grade
// along both local axes including any slope already in the parking bay.
export function seatFrame(frame,shift,length=1,width=1){
  if(!shift)return;
  const m=frame.elements,x=m[12],z=m[14];
  m[13]+=shift(x,z);
  function tilt(i,d){
    const dx=m[i]*d,dz=m[i+2]*d;
    m[i+1]+=(shift(x+dx,z+dz)-shift(x-dx,z-dz))/(2*d);
  }
  tilt(0,length);
  tilt(8,width);
}

// Re-parked bodies are already in world coordinates. Ordinary buildings
// have one level pad. Walls and hand-made obstacles follow the local grade.
export function bodyLift(buildings,body,x,z){
  return body.absolute?0:body.lift??buildings.shift?.(x,z)??0;
}

export function bodyTop(buildings,body,x,z){
  return body.top+(body.roofLift??bodyLift(buildings,body,x,z));
}
