import {busStops,hillFront,sections,kerbAt,loadingBay} from './brownlow-plan.js';

// Share the same hard edges between the asphalt, kerb blocks and paint.
// Interpolate offsets normal to the buildings to keep the bus cages parallel.
export function engineeringRoad(T,{road,orient,box,line,add}){
  const yellow=0xe6c360;
  const strip=new T.PlaneGeometry(1,1,sections.length-1,1).rotateX(-Math.PI/2);
  const {position:p,uv}=strip.attributes;
  for(const [i,[u,n,s]] of sections.entries()){
    for(const side of [1,-1]){
      const j=i+(side===1?0:sections.length);
      const end=i===sections.length-1;
      const [x,z]=hillFront.xy(end?u-side*.092:u,side===1?n:s);
      p.setXYZ(j,x,.033,z);
      uv.setXY(j,x*.22,-z*.22);
    }
  }
  road.push(strip);
  // A single ribbon per line keeps the paint continuous around the
  // dropped kerb, with the same vertices as the edge of the roadway.
  orient(...hillFront.xy(0,0),hillFront.angle);
  for(const {from,to,side} of busStops){
    for(const offset of [.26,.47])for(const end of [-1,1]){
      const points=sections.map(([u])=>u).filter(x=>end===-1?x<from:x>to);
      if(end===-1)points.push(from);
      else points.unshift(to);
      if(side===-1&&end===1)points.push(...loadingBay);
      points.sort((a,b)=>a-b);
      const stripe=new T.PlaneGeometry(1,1,points.length-1,1).rotateX(-Math.PI/2);
      for(const [i,x] of points.entries()){
        const u=x===sections.at(-1)[0]?x-side*.092:x;
        const d=kerbAt(x,side)+offset*side;
        stripe.attributes.position.setXYZ(i,u,0,d-.042);
        stripe.attributes.position.setXYZ(i+points.length,u,0,d+.042);
      }
      // Leave the north-side turning into Great Newton Street open.
      if((side===1&&end===-1)||(side===-1&&end===1)){
        const gap=points.indexOf(side===1?-35.8:loadingBay[0]);
        const index=Array.from(stripe.index.array);
        index.splice(gap*6,6);stripe.setIndex(index);
      }
      add(stripe,yellow,0,.049,0);
    }
  }
  // White, dashed loading recess parallel with the sloping crypt kerb.
  const [a,b]=loadingBay,d=kerbAt(a,-1),slope=(kerbAt(b,-1)-d)/(b-a);
  orient(...hillFront.xy(a,d),hillFront.angle-Math.atan(slope));
  const len=(b-a)*Math.hypot(1,slope);
  for(const x of [0,len])for(const z of [-.45,-1.78])line(x,z,.097,.71);
  for(let j=0;j<15;j++)line(len*j/14,-2.19,.612,.096);
  for(const {from,to,side} of busStops){
    const mid=(from+to)*.5,span=to-from;
    orient(...hillFront.xy(mid,kerbAt(mid,side)),hillFront.angle);
    line(0,side*.274,span,.217,yellow);
    for(let i=0;i<12;i++)line(span*((i+.5)/12-.5),side*2.592,1.16,.11,yellow);
    for(const sign of [-1,1])line(sign*(span/2-.06),side*1.415,.12,2.465,yellow);
  }
  for(const {from,to,side} of busStops){
    const points=[...sections.map(row=>row[0]),from,to].sort((a,b)=>a-b);
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],z=kerbAt(a,side),dz=kerbAt(b,side)-z;
      if(side===1&&a===-35.8)continue;
      const dx=b-a-(i===points.length-1?side*.092:0);
      const w=Math.hypot(dx,dz),dropped=side===1?a>=137.61&&b<=141.49:a===-24.17||a===-57.48;
      orient(...hillFront.xy(a,z),hillFront.angle-Math.atan2(dz,dx));
      box(w/2,dropped?.025:.056,0,w+.024,dropped?.044:.084,.2,0xb7b5b2);
      for(let k=1;k<w;k+=1.21)line(k,0,.016,.198,0x7b7975,dropped?.049:.1);
      if(a>=from&&b<=to)continue;
      for(let k=8;k<w-2;k+=24){
        line(k,side*.748,.46,.36,0x252831);
        for(let j=-3;j<=3;j++)line(k+j*.06,side*.748,.027,.31,0x505c61,.052);
      }
    }
  }
  orient(...hillFront.xy(0,0),hillFront.angle);
  // Two running lanes by the labs. The additional turn lane begins on
  // the approach to the crossing beyond the arch, away from the bus stop.
  for(let x=-64;x<157;x+=6){
    const z=((x>135&&x<144?4.76:kerbAt(x,1))+kerbAt(x,-1))/2;
    if(x<143)line(x,z,2,.105);
    else for(const side of [-1,1])line(x,z+side*1.34,2,.105);
  }
}
