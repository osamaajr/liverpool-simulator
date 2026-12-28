import {line} from './exterior.js';
import {tables} from './newton-street.js';
import {across} from './newton-plan.js';
import {along} from './dover-plan.js';

// Cross-section from the foot to the crown, in metres. Both the wheel
// probes and the triangles carrying the paint use these same breakpoints.
const rise=[0,.006,.021,.042,.063,.078,.084],steps=rise.length-1;
function hump(a,b,length,base,cushion=false){
  const f=line(a,b),w=f.len/2,l=length/2,[x,z]=f.xy(w,0);
  const c=Math.cos(f.angle),s=Math.sin(f.angle),edge=cushion?.34:.23;
  function height(X,Z){
    const dx=X-x,dz=Z-z;
    const t=Math.min((w-Math.abs(c*dx-s*dz))/edge,1-Math.abs(s*dx+c*dz)/l)*steps;
    if(t<=0)return 0;
    const i=Math.min(steps-1,Math.floor(t));
    return rise[i]+(rise[i+1]-rise[i])*(t-i);
  }
  return {x,z,w,l,edge,base,cushion,height,xy:(u,d)=>f.xy(w+u,d),angle:f.angle};
}

export const newtonBumps=tables.flatMap((section,i)=>{
  if(i===3||i===5)return [hump(section(-3.08,0),section(3.08,0),3.83,i===5?.039:.055)];
  // Leave a half-metre channel between the paired cushions.
  return [-1,1].map(side=>{
    const x=side*1.54;
    return {...hump(section(x-1.28,0),section(x+1.28,0),3.81,.055,true),side};
  });
});
for(const u of [9.25,-12])newtonBumps.push(hump(across.xy(u,-2.97),across.xy(u,2.97),3.6,.083));
export const doverBump=hump(along(33.08,-2.94),along(32.56,2.98),2.52,.021);

export function bumpRise(x,z){
  if(x>28&&x<37&&z> -85&&z< -76)return doverBump.height(x,z);
  if(x< -230||x> -176||z< -246||z>54)return 0;
  for(const b of newtonBumps){
    if(Math.abs(x-b.x)>4||Math.abs(z-b.z)>4)continue;
    const y=b.height(x,z);
    if(y)return y;
  }
  return 0;
}

// Lose speed only on upward wheel travel. Integrating distance climbed
// makes a slow crossing gentle and avoids a per-frame braking penalty.
export function crossBump(speed,x,z,yaw,X,Z,nextYaw,axle,track=0,offset=0){
  const excess=Math.abs(speed)-2.5;
  if(excess<=0||!((x> -234&&x< -173&&z> -250&&z<59)||(x>20&&x<45&&z> -93&&z< -68)))return speed;
  const c=Math.cos(yaw),s=Math.sin(yaw),C=Math.cos(nextYaw),S=Math.sin(nextYaw);
  function climb(u,v){
    return Math.max(0,bumpRise(X+C*u+S*v,Z-S*u+C*v)-bumpRise(x+c*u+s*v,z-s*u+c*v));
  }
  const side=u=>climb(u,offset-axle)+climb(u,offset+axle);
  const up=track?(side(track)+side(-track))*.25:side(0)*.5;
  return speed-Math.sign(speed)*excess*(1-Math.exp(-6*up));
}

export function drawBump(p,b){
  const {w,l,edge,xy,angle,base,height,cushion,side}=b,granite=b===doverBump;
  const top=(x,z)=>base+.004+height(x,z);
  const paint=(x,z)=>top(x,z)+.005;
  const centres=cushion?[-.476,.476]:[-2.16,-.89,.89,2.16];
  for(const k of [-1,1]){
    const pt=(x,t)=>xy(x,k*l*(1-t));
    for(let i=0;i<steps;i++){
      const a=i/steps,b=(i+1)/steps,A=w-edge*a,B=w-edge*b;
      const surface=ring=>p.fill(ring,granite?p.setts:p.tar,top,granite?0xffffff:0xbeb8b3,angle);
      surface([pt(-A,a),pt(A,a),pt(B,b),pt(-B,b)]);
      // Close the bevel at each end, leaving the surrounding gutter clear.
      const bevel=[pt(k*A,a),pt(k*B,b)];
      if(b<1)bevel.push(pt(k*B,2-b));
      surface([...bevel,pt(k*A,2-a)]);
      if(granite||i===0||i===steps-1)continue;
      for(const u of centres){
        if((cushion?side:u)*k>0)continue;
        const half=t=>.46*(steps-1-t)/(steps-2),da=half(i),db=half(i+1);
        const ring=[pt(u-da,a),pt(u+da,a),pt(u+db,b)];
        if(db>0)ring.push(pt(u-db,b));
        p.fill(ring,p.paint,paint,0xeee9da);
      }
    }
  }
}
