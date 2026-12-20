import {line} from './exterior.js';
import {ashtonRoad,westKerb} from './ashton-plan.js';

// The junction of 311b and 311a is the bottom of the seven steps.
// x increases uphill towards the library, d increases towards the road.
export const frontage=line([58,-175.1],[66.4,-66.2]);
export const lower=-.51,tread=.35,riser=.14,topStep=7*tread,upper=lower+7*riser;
export const rail=2.78,foot=-25.75;
const cross=Math.cos(frontage.angle-ashtonRoad.angle);
const offset=x=>{
  const [X,Z]=frontage.xy(x,0),[a,b]=ashtonRoad.xy(0,westKerb);
  return (X-a)*Math.sin(ashtonRoad.angle)+(Z-b)*Math.cos(ashtonRoad.angle);
};
export const kerb=x=>offset(x)/-cross;
export const ramp=x=>lower+Math.min(0,x+11.3)*.0195;
// The street comes up past the lower landing. The top landing spreads
// out to the kerb, with a slight fall across the flagstones to the road.
export function edgeLevel(x,grade){
  const street=grade(x,rail)+.038;
  if(x<=-5||x>=13)return street;
  const blend=x<topStep?(x+5)/(topStep+5):Math.min(1,(13-x)/4);
  return street+blend*(upper-.055*Math.min(1,Math.max(0,x-topStep)/2)-street);
}

// Open just the strip under the lower approach in the five-metre LiDAR
// mesh. Keep each original row at its surveyed elevation on either side.
export function recessTheatreWalk(slope,hill){
  const {x0,z0,step,nx,heightAt}=hill;
  const pos=slope.attributes.position,indices=slope.index.array;
  const omit=new Set();
  const [a,b]=frontage.xy(0,rail),dx=Math.cos(frontage.angle)/-Math.sin(frontage.angle);
  for(let z=-200;z<=-170;z+=step){
    const i=(z-z0)/step*nx+(55-x0)/step;
    // The pavement covers the cut edges below the wall and rail.
    const outer=a+(z-b)*dx;
    pos.setXYZ(i,outer,heightAt(outer,z),z);
    if(z===-170)break;
    const j=6*((z-z0)/step*(nx-1)+(55-x0)/step);
    for(let k=j;k<j+6;k++)omit.add(k);
  }
  slope.setIndex(Array.from(indices).filter((_,i)=>!omit.has(i)));
}
