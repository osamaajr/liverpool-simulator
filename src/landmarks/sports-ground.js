import {aisle} from './mulberry-plan.js';
import {fixture} from '../fixtures.js';
import {oxfordPaving,inOxford} from './oxford-plan.js';
import {netMaterial} from './sports-art.js';
import {clearGlass} from './glazing.js';
import {courtRise,padelAxis,padelCourts} from './padel-plan.js';
import {exterior} from './exterior.js';
import {calisthenics,gymTrees} from './calisthenics.js';

const dark=0x243139,white=0xf4f1df,steel=0x94a0a2;
const pi=Math.PI;
export const sportsPaving=[...oxfordPaving,...[
 [81,186,105,188,93,339,65,337,72,253,81,253],
 [103,201,146,204.5,145,220,102,217]
].map(r=>({k:'paving',rings:[r]}))];
export const sportsTrees=[
  ...gymTrees,100.2,226.7,99.5,237.1,
  // Trees on the verges, outside the pedestrian aisle and angled bays.
  ...[[56.1,-6.34],[56.45,9.78],[45.08,-11.89],[27.86,-11.98],[18.6,-11.93],[10.54,-11.82]]
    .flatMap(p=>aisle.xy(...p)),
  106.8,239.4,115.2,238.8,122.6,238.9
];
export const inSport=(x,z)=>inOxford(x,z)||(z>181&&z<220&&x>83&&x<147)||(z>=220&&z<225&&x>89&&x<102)||(z>251&&z<344&&x>65&&x<87);
export function sportsGround(T,buildings){
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  const model=exterior(T,buildings,{paint});
  const {root,matrix,box,post,rod,orient,local,solid,finish,obstacle}=model;
  const pane=clearGlass(T,.245,1.55),mesh=netMaterial(T,false,6);
  // Keep the mesh visible at match distance when several wires share a pixel.
  Object.assign(mesh,{alphaTest:0,transparent:true,depthWrite:false,forceSinglePass:true});
  const sheet=new T.PlaneGeometry();
  // Mapped pair of padel pitches. Keep a full 20 by 10 m inside each enclosure.
  orient(padelAxis);
  matrix.elements[13]=courtRise;
  function fence(x,y,z,w,h,glass=false,draw=solid){
    draw(sheet,x,y,z,w,h,1,white,glass?pane:mesh,[0,0,w*13,h*13]);
  }
  // The two adjoining ends share a sightline. Hide just the enclosure
  // between the lens and the baseline during a match, retaining collisions.
  const ends=Array.from({length:3},()=>exterior(T,buildings,{paint}));
  for(const {mid,number} of padelCourts)local(mid,6.72,0,()=>{
    box(0,.004,0,20.45,.021,12.94,0x395e68);
    box(0,.015,0,20,.018,10,0x1c77af);
    box(0,.027,0,14.4,.006,.057,white);
    // The white tape sags towards the middle. A clear gap on either
    // side of each post lets players walk in from the raised landing.
    local(0,0,pi/2,()=>{
      for(let j=-5;j<5;j++){
        const height=x=>.902+.04*(x/5)**2;
        fence(j+.5,(height(j+.5)+.047)*.5,0,1,height(j+.5)-.047);
        rod(j,height(j),0,j+1,height(j+1),0,.022,white);
      }
      for(const x of [-5,5]){
        post(x,.524,0,.057,1.01,dark);post(x,.068,0,.131,.093,0x879299);
        post(x,1.032,0,.059,.052,white);
      }
      obstacle(0,0,10,.103,1.02+courtRise);
    });
    for(const s of [-1,1]){
      box(s*6.95,.027,0,.055,.006,10,white);
      local(s*10,0,pi/2,()=>{
        const end=ends[s<0?number-1:number];
        end.matrix.copy(matrix);
        fence(0,1.55,0,10,3,true,end.solid);fence(0,3.55,0,10,1,false,end.solid);
        for(let j=-3;j<=3;j+=2){
          end.box(j,2.05,0,.084,4.1,.087,dark);
          end.box(j,.103,0,.177,.171,.179,steel);
          for(const y of [.41,2.69])end.box(j,y,0,.175,.073,.136,steel);
        }
        for(const y of [.072,3.05,4.05])end.box(0,y,0,10,.07,.07,dark);
        obstacle(0,0,10,.08,4+courtRise);
      });
      for(const t of [-1,1]){
        const z=t*5;
        // Corner uprights also support the side rails when the back wall
        // is hidden for the match camera.
        box(s*10,2.05,z,.087,4.1,.084,dark);
        box(s*10,.103,z,.179,.171,.177,steel);
        for(const y of [.41,2.69])box(s*10,y,z,.136,.073,.175,steel);
        fence(s*8,1.55,z,4,3,true);fence(s*3.56,1.55,z,4.88,3);
        box(s*5.56,3.05,z,8.88,.068,.08,dark);
        obstacle(s*5.56,z,8.88,.083,3.1+courtRise);
        for(const y of [.075,1.55,2.96])box(s*3.56,y,z,4.88,.044,.058,dark);
        box(s*8,.065,z,4,.071,.072,dark);
        for(const a of [1.12,3.55,6,8]){
          box(a*s,1.56,z,.093,3.1,.101,dark);
          box(a*s,.086,z,.177,.116,.177,steel);
        }
        box(s*1.12,1.148,z,.129,2.217,.153,0x214867);
        box(s*1.12,1.877,z,.131,.113,.155,white);
        box(s*4.6,.136,z+.17*t,.226,.228,.208,steel);
        post(4.6*s,3,z+.17*t,.079,6,dark);
        rod(s*4.6,5.66,z+.17*t,s*4.6,6,z-.32*t,.067,dark);
        fixture(root,matrix,s*4.6,5.96,z-.517*t,'court',-3.6*t);
        for(const offset of [-.296,.296]){
          const x=4.6*s+offset;
          box(x,6,z-.331*t,.55,.366,.251,dark);
          box(x,5.96,z-.472*t,.463,.263,.046,white);
          for(let j=-1;j<=1;j++)box(x+j*.112,5.96,z-.501*t,.016,.265,.015,steel);
        }
      }
    }
  });
  finish('Padel courts · University Place',190);
  buildings.padelEnds=ends.map(end=>{
    end.finish('Padel end wall',190);
    root.add(end.root);
    return end.root;
  });
  calisthenics(T,model);
  finish('Outdoor gym',125);
  return root;
}
