import {line} from './exterior.js';
import {eastCut,westCut,cableBridge,shelf,trackBed} from './derby-plan.js';
import {rng} from '../geom.js';

// Gill Street to Brownlow Street. DTM samples in the two open sections are
// approximately 28–29 m AOD against 45–47 m on the pavements above.
const iron=0x27282a,oxide=0x674337,stone=0x887565,steel=0x868883;
const track=line([-245,-26.8],[-123,9.95]);
const bed=trackBed;
export function brownlowCutting({m,mat,fence,hedge}){
  const {orient,box,rod,finish,slab,matrix,local,obstacle}=m;
  const random=rng(293);
  // Keep the runs continuous under the road. The end tunnels are recessed
  // behind the abutments, so oblique views still show the rails under cover.
  orient(track);
  const L=track.len;
  box(L/2,bed-.34,0,L+15,.68,38,0x534944,mat.brick);
  for(const x of [-3,L+5])box(x,bed/2,0,.4,-bed,38,0x121113);
  // Return masonry into the bores. Close their sides and ceilings behind
  // the street decks as well, including the skew at the abutments.
  for(const [x,w] of [[1.7,10.4],[56.64,16.24],[L-1.11,13.68]]){
    box(x,-8.37,0,w,1.32,23.4,0x302b2b);
    for(const k of [-1,1]){
      box(x,-12.81,k*10.39,w+3.3,10.7,1.28,0x483937,mat.brick);
      box(x,-12.68,k*9.73,w+3.5,.15,.21,iron);
    }
  }
  for(const k of [-1,1])box(L/2,-11.59,k*15.56,L+10,12.51,.34,0x342d28);
  for(const d of [-6,-2,2,6]){
    box(L/2,bed+.018,d,L+.9,.09,3.17,0x665953,mat.brick);
    for(let j=-3;j<L+4;j+=.648){
      box(j,bed+.116,d, .234,.121,2.59,random()<.65?0x8c8075:0x746b62);
    }
    for(const s of [-1,1]){
      box(L/2,bed+.235,d+s*.7175,L+8,.159,.119,oxide);
      box(L/2,bed+.329,d+s*.7175,L+8,.04,.083,0xc0b7ac);
    }
    for(const h of [5.1,6.03])box(L/2,bed+h,d,L+.22,.033,.033,iron);
    for(let j=6;j<L;j+=6.16)box(j,bed+5.57,d,.027,.94,.027,iron);
  }
  for(const z of [-8.19,8.19]){
    box(L/2,bed+.105,z,L,.21,.49,0x948779);
    for(let j=1;j<L;j+=2.08)box(j,bed+.225,z,.04,.041,.49,iron);
  }
  for(const u of [20,46.5,73,100.9]){
    for(const s of [-1,1]){
      box(u,bed+3.65,s*8.65,.239,7.34,.294,steel);
      box(u,bed+.34,s*8.65,.91,.73,.91,stone);
    }
    for(const y of [6.72,7.32])for(const x of [-.28,.28])box(u+x,bed+y,0,.08,.093,19,steel);
    for(let i=0;i<24;i++){
      const z=-9.48+i*.79,sign=i%2?1:-1;
      rod(u+.28,bed+7.02+.3*sign,z,u+.28,bed+7.02-.3*sign,z+.79,.047,steel);
      if(!(i%2))box(u,bed+7.32,z,.6,.07,.084,steel);
    }
    for(const z of [-6,-2,2,6]){
      rod(u,bed+6.71,z-.62,u,bed+5.1,z,.04,steel);
      box(u,bed+6.37,z,.158,.68,.158,iron);
    }
  }
  finish('Lime Street approach · four roads, sleepers and overhead lines',234);

  // Local +Z is into the cutting. Leave the lower half of the transverse
  // walls open at the street bridges and return the soffits into the dark.
  function wall(a,b,portal=false){
    const f=line(a,b),w=f.len,low=portal?-9.51:bed-.34;
    orient(f);
    box(w/2,low*.5,-.32,w+.44,-low+.16,.68,0x895d49,mat.brick);
    box(w/2,-.17,0,w+.17,.48,.59,stone);
    box(w/2,-.473,.083,w+.14,.125,.46,0x49392f);
    if(portal){
      box(w/2,low+.19,-3.6,w+.7,.39,7.66,0x3b3331);
      for(let x=.11;x<w;x+=1.18)box(x,low-.16,-3.42,.36,.57,7.39,iron);
      for(const y of [low+.16,low+.94])box(w/2,y,.09,w,.23,.43,0x51403c);
    }else{
      box(w/2,-13.58,.048,w,8.05,.093,0x604637,mat.brick);
      for(let i=.68;i<w;i+=4.53){
        box(i,-8.94,.173,.83,16.98,.431,0x80533e,mat.brick);
        box(i,-2.31,.177,1.01,.23,.56,stone);
      }
      for(const h of [-1.04,-1.23,-9.53])box(w/2,h,.41,w+.12,.115,.14,0x383534);
      for(let u=1.27;u<w;u+=5.71){
        box(u,-8.39,.457,.105,16.1,.14,iron);
        for(let h=-2;h>bed;h-=3.14)box(u,h,.457,.193,.08,.211,steel);
      }
    }
    // Prevent landing on an invisible ground plane when dropping from flight.
    obstacle(w/2,.11,w+.08,.51,2.12,bed);
  }
  for(const r of [westCut,eastCut]){
    for(let i=0;i<r.length;i++)wall(r[i],r[(i+1)%r.length],r===westCut?i===5||i===7:i===4||i===7);
  }
  // Upper return over the recessed northern shelf east of the services.
  matrix.identity();
  slab(shelf,-6.92,.73,0x66574a);
  const lip=line(shelf[4],shelf[3]);
  orient(lip);
  box(lip.len/2,-8.16,0,lip.len,2.5,.44,0x664539,mat.brick);
  for(let u=.5;u<lip.len;u+=2.43)box(u,-7.72,-2.17,.207,.48,4.63,iron);
  // Water-stained masonry, cable pipes and the edge of the retaining bench.
  for(const z of [-.31,-.56,-.81]){
    box(lip.len*.5,-6.69,z,lip.len,.162,.174,0x453e37);
    for(let i=.82;i<lip.len;i+=3.03)box(i,-6.69,z,.129,.215,.224,steel);
  }
  for(let j=0;j<98;j++){
    const x=1+random()*(lip.len-2),z=-1.21-random()*3.58;
    box(x,-6.887,z,.18+random()*.55,.094,.13+random()*.42,[0x564939,0x857665,0x525239][j%3]);
  }
  finish('Great Newton Street · bridge soffits and sandstone retaining faces');

  // The north edge has masonry at the western terrace backs and vertical
  // iron rails beside the service apron. The street parapets and south wall
  // are built by engineeringAccess and deliberately not repeated here.
  for(const i of [0,1,2,3,4,6,7])fence(westCut[i],westCut[(i+1)%westCut.length],1.78,.58,0x794434,.309);
  for(const i of [0,1,2,3])fence(eastCut[i],eastCut[i+1],.59,1.67,0x6d463b,.33);
  fence(eastCut[4],[-127.68,-6.54],0,2.45);

  // Overgrown short span behind the terraces, with masonry edge beams.
  const westSpan=line([-214.89,-27.11],[-211.76,-7.24]);
  orient(westSpan);
  box(westSpan.len/2,-.48,0,westSpan.len,.94,4.12,0x554838);
  for(const z of [-1.99,1.99]){
    box(westSpan.len/2,.25,z,westSpan.len,.63,.28,0x744435,mat.brick);
    hedge(westSpan.xy(.71,z),westSpan.xy(westSpan.len-.66,z),.94,.83);
    orient(westSpan);
  }
  for(const [a,b] of [[[-234.64,-39.65],[-222.21,-34.99]],[[-235.12,-14.54],[-212.48,-7.14]],
    [[-178.84,-16.75],[-173.46,-15.18]],[[-162.44,-19.75],[-146.07,-14.27]]])hedge(a,b,.89,.64);
  finish('Newton terraces · brick parapets and overgrown span',238);

  // Utility gantry with dark longitudinal ducts, staggered removable covers,
  // a narrow metal walkway and a short stair down to the southern wall.
  matrix.identity();
  slab(cableBridge,.26,.76,0x343334);
  const tray=line([-169.61,-18.81],[-164.54,8.83]),w=tray.len;
  orient(tray);
  for(const z of [-1.78,-1.13,-.48,.17,.82,1.58]){
    box(w/2,-.41,z,w+.2,.54,.28,0x503930);
    box(w/2,.42,z,w,.34,.557,iron);
    for(let i=0;i<30;i++){
      box(w*(i+.5)/30,.621,z,w/30-.026,.065,.504,z===1.58?0x636362:i%6===0?0x9f9a8c:0x8a887d);
    }
  }
  for(const d of [-2.03,2.03]){
    for(let i=0;i<=17;i++)box(w*i/17,1.027,d,.073,1.56,.068,iron);
    for(const h of [1.15,1.77])box(w/2,h,d,w,.069,.071,iron);
  }
  local(w-4.36,1.44,0,()=>{
    for(let i=0;i<12;i++)box(.155+i*.302,.641+.17*i,0,.303,.127,1.014,steel);
    for(const d of [-.554,.554]){
      rod(0,1.67,d,3.71,3.74,d,.046,iron);
      for(let i=0;i<=4;i++)box(i*.91,1.19+i*.515,d,.044,1.19,.044,iron);
    }
  });
  for(const d of [-2.03,2.03])obstacle(w/2,d,w,.084,1.78,-.54);
  finish('Engineering · service ducts over the railway',226);
}
