import {groveLevel} from './grove-grade.js';

// Street-centre medians from the Environment Agency 1 m LiDAR composite
// DTM (2022), in metres above ODN. Dover Street is the local datum.
// Keep kerbs and interpolation under roofs out of the walking profile.
const levels=[
  [75,50.79],[80,50.69],[85,50.60],[90,50.44],[100,50.08],
  [110,49.74],[120,49.43],[130,49.05],[140,48.73],[150,48.38],
  [160,48.07],[170,47.72],[180,47.36],[190,47.04],[200,46.68],
  [210,46.33],[215,46.16],[220,45.89],[225,45.72],[230,45.75]
];
function blend(a,b,v){
  const t=Math.min(1,Math.max(0,(v-a)/(b-a)));
  return t*t*(3-2*t);
}
function level(x,n){
  let h=levels.at(-1)[1];
  for(let i=1;i<levels.length;i++){
    const [b,B]=levels[i];
    if(n>b)continue;
    const [a,A]=levels[i-1];
    h=A+(B-A)*(n-a)/(b-a);
    break;
  }
  // Pembroke Place falls west by about 1.6 m per 100 m. Reduce
  // this crossfall towards the top of Ashton and the hospital corner.
  const cross=.016*Math.max(-120,Math.min(70,x-46))*blend(160,225,n);
  const campus=(h-levels[0][1]+cross)*blend(-270,-75,x)*blend(325,130,x)*blend(540,315,n);
  // Across Daulby the former blend turned the downhill view into a hill.
  // Centreline samples at 70, 100, 150 and 210 m west are 43.67, 43.20,
  // 42.50 and 41.71 m ODN. Fade outside the block and the western map edge.
  // Blend out beyond the backdrop. An early return to zero made an
  // artificial uphill ramp directly behind the Anson Street lights.
  const north=blend(-155,-214,x);
  const weight=blend(-44,-77,x)*blend(-655,-590,x)*blend(156,231,n)*blend(383+90*north,297+34*north,n);
  // The fall steepens at Moor Place. Median DSM heights in the road
  // are 40.30 m at the box, 39.20 at Windsor Court and 37.80 at the statue.
  const dx=Math.max(-148,x+317.6);
  const london=40.3+Math.max(dx,0)*.012+Math.min(dx,0)*.0275+Math.min(dx+40,0)*.008;
  const west=(x< -237?london:43.67+.01425*(x+69.7))-levels[0][1];
  const grade=campus+(west-campus)*weight;
  // Distribute the descent to Pembroke Place over the full street. The
  // southern campus pad stays level. The previous blend concentrated all
  // the fall at the door of Dover Court. Match the existing ends exactly.
  const newton=blend(-154,-185,x)*blend(-308,-261,x)*blend(75,102,n)*blend(227,207,n);
  return grade+newton*(-.0613*(n-75)-grade);
}

export function ashtonGrade(){
  const x0=-655,z0=-540,step=5,nx=295,nz=115;
  const h=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const x=x0+i*step,z=z0+j*step;
    h[j*nx+i]=groveLevel(x,z,z> -75?0:level(x,-z));
  }
  const x1=x0+(nx-1)*step,z1=z0+(nz-1)*step;
  // Only extend the eastern end beyond the north campus. The rest
  // of this row contains other cut-outs, including sunken entrances.
  const bendX=280,bendZ=-75;
  const ring=[[x0,z0],[x1,z0],[x1,z1],[bendX,z1],[bendX,bendZ],[x0,bendZ]];
  // Match PlaneGeometry's diagonal. One surface for physics, trees,
  // kerbs and the mesh inset into the campus floor.
  function heightAt(x,z){
    if(x<=x0||x>=x1||z<=z0||z>=z1)return 0;
    const s=(x-x0)/step,t=(z-z0)/step,i=Math.floor(s),j=Math.floor(t);
    const k=i+j*nx,u=s-i,v=t-j;
    return u+v<=1?h[k]*(1-u-v)+h[k+1]*u+h[k+nx]*v:
      h[k+nx+1]*(u+v-1)+h[k+nx]*(1-u)+h[k+1]*(1-v);
  }
  return {x0,z0,x1,z1,step,nx,nz,h,ring,bendX,bendZ,heightAt};
}

// Retain level rooflines and floors in the neighbouring older models.
// Extend the foot of the wall to cover the lowest part of the site.
export function seatFoundation(geometry,record,pad=record.pad){
  if(!pad&&!record.base)return;
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i);
    p.setY(i,y+pad+(y<.001?Math.min(0,record.base-pad-.15):0));
  }
}
