import {line} from './exterior.js';

// Two mapped front walls meet at the downpipe between Nos. 24 and 23.
// Use the same metres along each wall for openings, stairs and collision.
export const school=line([90.3,345.8],[133.9,349.3]);
export const arts=line([133.9,349.3],[195.1,354.3]);
export const sideWall=line([92,324.2],[90.3,345.8]);
export const flagsY=.042;
export const doors=[11.94,29.37];
const centres=(a,b,n)=>Array.from({length:n},(_,i)=>a+(i+.5)*(b-a)/n);
const between=(a,b,n)=>Array.from({length:n},(_,i)=>a+(i+1)*(b-a)/(n+1));
const [west,east]=doors;
// The 25 bays of the listed terrace finish against the distinct frontage
// of No. 19. The extra two bays at the east end have projecting windows.
export const elevations=[
  {axis:school,a:0,b:10.06,depth:.153,top:14.97,bays:[3.29,7.09]},
  {axis:school,a:10.06,b:school.len,depth:0,top:14.83,
    bays:[west,...between(west,east,5),east,...between(east,school.len+1.17,5)],
    entrances:[25,0,0,0,0,0,24]},
  {axis:arts,a:0,b:16.45,depth:.205,top:15.22,bays:[2.05,5.27,8.86,12.09,14.94],
    entrances:[0,0,23]},
  {axis:arts,a:16.45,b:33.84,depth:0,top:14.77,bays:centres(16.5,33.82,6)},
  {axis:arts,a:33.84,b:52.48,depth:.172,top:15.24,bays:centres(34.15,52.2,7),
    entrances:[0,0,0,19]},
  {axis:arts,a:52.48,b:arts.len,depth:0,top:14.95,bays:[55.34,58.86],oriel:true}
];
export const westReturn={axis:sideWall,a:0,b:sideWall.len+.15,depth:0,top:14.97,
  bays:[1.59,4.74,7.95,11.14,14.28,18.91],blind:5};
export const entrances=elevations.flatMap(({axis,entrances=[],bays,depth})=>
  entrances.flatMap((number,i)=>number?[{number,x:bays[i],axis,depth,
    half:number>23?1.12:.985,run:number>23?1.96:2.27}]:[]));
export const treads=5,stepPitch=.32,stepRise=.174;
export const stairY=n=>flagsY+stepRise*n;
export function terraceLevel(x,z){
  if(x<98||x>180||z<345||z>357)return 0;
  for(const e of entrances){
    const [X,Z]=e.axis.xy(e.x,e.depth);
    const c=Math.cos(e.axis.angle),s=Math.sin(e.axis.angle);
    const d=(x-X)*s+(z-Z)*c,u=(x-X)*c-(z-Z)*s;
    if(Math.abs(u)>e.half||d<-.1||d>e.run)continue;
    return stairY(Math.min(treads,1+Math.floor((e.run-d)/stepPitch)));
  }
  return 0;
}
// Position in the Oxford Street frame, in front of the first two bays of No. 23.
export const shelter=[59.41,-5.84];
