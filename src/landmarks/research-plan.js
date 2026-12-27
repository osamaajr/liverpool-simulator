import {line} from './exterior.js';

// Street-facing edges, metres in the campus survey grid. The left leg of
// the flight turns back to the glass. Each successive nosing shares its
// mitre with the corresponding step on the short flight.
export const front=line([220.95,-159.53],[235.96,-153.80]);
export const steps=7, rise=.14, going=.34, run=(steps-1)*going;
export const railStations=[2.61,6.78,10.97,15.28];
export function nose(d){
  const join=front.xy(.278*d,d);
  return [[216.22,-158.67+1.016*d],join,front.xy(front.len,d)];
}
export const ramp=line([239.90,-150.70],[269,-139.8]);
export const rampWidth=1.47, rampEnd=20.6, wall=-(rampWidth+.42);
export const formA=[227.74,-141.65];
export const plazaStop=['West Derby Street · research plaza',...front.xy(8.58,-1.56),
  front.angle+Math.PI,.085,'Form A sculpture steps laboratory ramp'];
export const plazaOutline=[...nose(run),ramp.xy(0,wall),[241,-137.2],[236,-102.6],
  [220.23,-104.9],[231,-113.83],[217.75,-133.61]];
// Keep generated street furniture off the stair and both approaches.
export const forecourt=[[210,-169.2],[251,-154.62],[269,-147.36],
  [267,-136],[236,-111],[221,-120],[210,-134]];
export const approachMap=[
  [plazaOutline,'#ebe9e0'],
  [[ramp.xy(0,wall),ramp.xy(rampEnd,wall),ramp.xy(rampEnd,0),ramp.xy(0,0)],'#fbfaf4'],
  ...Array.from({length:steps},(_,i)=>[[...nose(i*going),...nose(i*going+.108).reverse()],'#aca79f'])
];

// The local terrain falls across the site. Preserve a small crossfall
// through the treads, then blend to a level court and the south path.
export function plazaLevel(base,x,z){
  const blend=Math.max(0,Math.min(1,(z+150)/15));
  const landing=(-.33+.0198*(x-220.95))*(1-blend)-.225*blend;
  const t=Math.max(0,Math.min(1,(z+111)/8));
  return landing*(1-t)+(base(x,z)+.036)*t;
}
