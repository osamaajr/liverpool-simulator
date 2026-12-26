import {hart} from './mount-pleasant.js';
import {streetPoint} from './pleasant-road.js';
import {line} from './exterior.js';

// Metres along the Hart frontage, positive out towards Mount Pleasant.
// The AccessAble survey measures a shared side zone, no rear hatching.
export const bayWidth=2.5,bayDepth=4.5,transfer=1.4;
export const rowStart=2.47,rowFront=11.67,rowBack=rowFront+bayDepth;
export const hatches=Array.from({length:4},(_,i)=>rowStart+3*bayWidth+i*(bayWidth+transfer));
export const bays=Array.from({length:6},(_,i)=>
  (i<3?rowStart+i*bayWidth:hatches[i-3]+transfer)+bayWidth/2);
export const gate=[13.62,126.05];
export const apron=[[1.86,5.44],[24.86,5.44],[28.62,7.46],[24.43,12.55],
  [23.66,16.59],[1.86,16.59]].map(p=>hart.xy(...p));
export const route=[streetPoint(70.1,6.94),[-13.9,143.4],[-11.1,133.6],
  [-30.2,103.2],[-39,100],[-40.5,98.1]];
// The boundary follows the pavement, then folds back towards the crypt.
export const wall=[[-35.1,137.74],[-14.77,145.26],[-2.4,149.69],
  ...[75.2,83,92,101,108].map(d=>streetPoint(d,7.62))];
export const garden=[[-34.7,105],[-30.1,100.58],[-15.95,98],[-12.9,120.8],
  hart.xy(2,5.38),hart.xy(2,16.56),hart.xy(23.65,16.56),streetPoint(52.28,7.22),
  ...[60,70,83,93,101,108].map(d=>streetPoint(d,7.22)),
  [-18.56,186.9],[-12.95,164.26],[-23.78,160.23],[-28.31,173.46],[-40.35,169.72],[-52,165.4],[-50.8,157.65],[-36,116.46]];
// Tangent arcs soften the changes of direction without cutting across
// the railings. Derive the coping and plan from the same centreline.
function soften(points){
  const out=[points[0]];
  for(let i=1;i<points.length-1;i++){
    const b=points[i],before=line(b,points[i-1]),after=line(b,points[i+1]);
    const d=Math.min(2.08,before.len*.4,after.len*.4);
    const a=before.xy(d,0),c=after.xy(d,0);
    for(let j=0;j<=10;j++){
      const t=j/10,s=1-t;
      out.push(b.map((v,k)=>s*s*a[k]+2*s*t*v+t*t*c[k]));
    }
  }
  return [...out,points.at(-1)];
}
const spine=soften(route);
export function margin(d){
  return spine.map((p,i)=>{
    const edge=line(spine[Math.max(0,i-1)],spine[Math.min(spine.length-1,i+1)]);
    const [x,z]=edge.xy(0,d),[u,v]=edge.xy(0,0);
    return [p[0]+x-u,p[1]+z-v];
  });
}
export const walk=[...margin(1.32),...margin(-1.32).reverse()];
export const returnLane=[[-2.97,7.34],[1.91,4.99],[1.91,16.73],[-1.82,17.36]].map(p=>hart.xy(...p));
export const hartPaving=[walk,apron,returnLane].map(ring=>({k:'paving',rings:[ring.flat()]}));
export const hartMap=[[garden,'#89a77c'],[walk,'#fffdf1'],[apron,'#bcbab3'],[returnLane,'#e2dfd6'],
  ...bays.map((x,i)=>[[[x-1.2,rowFront],[x+1.2,rowFront],[x+1.2,rowBack],[x-1.2,rowBack]].map(p=>hart.xy(...p)),
    i<3?'#e2dfd6':'#8cabbf'])];

// Suppress random street furniture only along the hand-modelled drive
// and walk, where a generated tree previously occupied a marked bay.
export const inHartCourt=(x,z)=>x> -42&&x<23&&z>91&&z<154&&x<100-.603*z;
