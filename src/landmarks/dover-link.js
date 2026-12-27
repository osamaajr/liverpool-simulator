import {surface} from '../garden.js';
import {line} from './exterior.js';
import {northKerb,southKerb,eastKerb,junction,walkNorth,walkSouth,path,
  gardenCorner,frontage,farFront} from './dover-link-plan.js';

const black=0x252c2e,grey=0x58636b,white=0xede9dc;
export function doverLink(m,p,{place,span,hedge}){
  const {box,post,rod,obstacle,matrix}=m;
  const {fill,strip,mark,edge,tar,flags,stone,pavers,setts}=p;
  const turf=surface(true);
  turf.userData.uv=turf.vertexColors=true;
  // Pave right to the masonry, including the entrance recessed between
  // the two long planted strips. Stop on the east kerb of Great Newton.
  const west=[[-212.54,-199.1],[-204.16,-122.5],northKerb[0]];
  const east=[southKerb[0],[-189.94,-33.01]];
  fill([...west,[-198.54,-94],[-180.7,-96.48],[-175.54,-153.18],[-186,-154],
    [-191.12,-128],[-197.6,-100.9],[-211.8,-199.2]],flags,.024,0xeeeae3,.137);
  fill([...east,[-167.58,-35],[-175,-95],[-182,-97],[-198.52,-94.32]],flags,.026,0xdfddd9,.132);
  fill([[-176,-153.4],[-171.38,-153],[-175.85,-106.3],[-159.78,-104.81],
    [-154.04,-104.46],[-152.2,-94.2],[-176.85,-94.41],[-179.68,-98.39]],stone,.027,0xdeddd8);
  fill([[-177.58,-100.71],[-171.45,-99.84],[-164.75,-39.99],[-171.21,-40.62]],setts,.028,0xd8cfbd);
  for(const ring of [frontage,farFront,gardenCorner])fill(ring,turf,.034,0xd2d5ab);
  // The annexe's short ramp lands on a brick apron. The two planted
  // returns leave a clear way out to the path beside the gates.
  fill([[-175.97,-106.5],[-159.94,-105],[-160.1,-102.54],[-176.17,-103.52]],pavers,.036);
  for(const [a,b] of [[[-175.58,-102.67],[-169.81,-102.27]],[[-166.35,-102.34],[-162.64,-103.58]]]){
    strip(a,b,1.37,turf,.035,0xd2d7a5);
  }
  fill(junction,tar,.041,0xdddad9);
  // Continue the top surface through the four-way junction. The generated
  // road layer ends with square corners underneath this intersection.
  fill([[-207.92,-97.87],northKerb[0],southKerb[0],[-206.18,-86.41]],tar,.053,0xd5d5d6);
  edge([[-207.79,-97.86],[-207.62,-97.13],[-207.78,-96.51],[-208.6,-95.87],[-209.57,-95.62]],.15,.064);
  edge([[-208.47,-87.88],[-207.43,-87.83],[-206.81,-87.56],[-206.42,-87.03],[-206.2,-86.38]],.15,.064);
  for(let s=0;s<2;s++)for(let i=0;i<5;i++){
    const x=-208.35-.52*s+.086*i,z=-91.31+.63*i;
    mark([x,z],[x+.059,z+.44],.117,white,.064);
  }
  fill(path,tar,.046,0xb6b7b7);
  for(const pts of [west,east,northKerb,southKerb,eastKerb.slice(0,2),eastKerb.slice(3),walkNorth.slice(0,6),walkSouth.slice(0,7)])
    edge(pts,.163,.056);
  edge([...gardenCorner,gardenCorner[0]],.14,.051);
  // The lane becomes shared surface where the two buildings pinch in.
  // The bend into the yard has a flush channel rather than a raised kerb.
  strip([-177.49,-101.4],[-177.34,-97.19],.39,setts,.056);
  for(let j=0;j<2;j++){
    const x=-198.56+j*.57;
    for(let i=0;i<5;i++){
      const z=-95.16+i*.66;
      mark([x+.15*i,z],[x+.15*i+.087,z+.43],.13,white,.048);
    }
  }
  for(let i=0;i<7;i++){
    const x=-197.44+i*1.61,z=-93.02-i*.206;
    mark([x,z],[x+.92,z-.118],.09,0xd9d6cd,.048);
  }
  for(const [a,b] of [[northKerb[6],northKerb[5]],[southKerb[4],southKerb[5]],
    [northKerb[11],northKerb[12]],[eastKerb[0],eastKerb[1]]]){
    const f=line(a,b);
    for(const d of [-.26,-.425])mark(f.xy(.08,d),f.xy(f.len-.08,d),.076,0xdfbb54,.049);
  }

  // The open corner at the bottom of Block D sits behind a low brick
  // plinth and dark vertical bars. Follow the changing grade in short runs.
  function fence(a,b){
    span(a,b,(w,y,i)=>{
      box(w/2,.16,0,w+.01,.412,.258,0x874937);
      box(w/2,.38,0,w+.01,.062,.31,0xae8871);
      for(const h of [.47,1.26])box(w/2,h,0,w,.037,.044,black);
      const count=Math.ceil(w/.142);
      for(let j=0;j<count;j++)box((j+.5)*w/count,.891,0,.021,.965,.025,black);
      for(const u of i?[w]:[0,w])box(u,.9,0,.068,1.08,.069,black);
      obstacle(w/2,0,w,.27,y+1.39,y-.2);
    });
  }
  const [corner,end,,,A,B]=frontage;
  for(const [a,b] of [[corner,end],[B,corner],[A,B],[farFront[0],farFront[1]],[farFront[0],farFront[3]]])fence(a,b);
  for(const [a,b] of [[[-199.62,-109.53],[-208.28,-172.17]],[[-199.58,-109.33],[-198.3,-101.18]],
    [[-197.38,-100.41],[-184.66,-101.86]],[[-209.53,-181.07],[-212.05,-198.19]],
    [[-175.58,-102.67],[-169.81,-102.27]],[[-166.35,-102.34],[-162.64,-103.58]]])hedge(a,b,.69,.761);
  // The tree and small service enclosure opposite the common room.
  const [a,b,c,d,e,f]=gardenCorner;
  for(const [u,v] of [[a,b],[b,c],[c,d],[d,e],[e,f],[f,a]])fence(u,v);
  const base=place([-185.67,-83.31],.137);
  box(0,.176,0,4.32,.35,5.16,0xaaa095);
  box(0,1.45,0,3.68,2.52,4.37,0x834937);
  box(0,2.76,0,3.93,.167,4.58,grey);
  box(0,2.87,0,3.74,.08,4.42,0x989991);
  for(const x of [-.61,.61]){
    box(x,1.31,-2.196,1.19,2.14,.093,black);
    for(let k=0;k<11;k++)box(x,.57+k*.061,-2.25,.975,.028,.031,grey);
    box(x,1.72,-2.251,.2,.17,.021,0xf5bb36);
  }
  obstacle(0,0,3.84,4.48,base+2.91,base-.1);
  // Narrow columns and reflective collars leave the centre of the walk clear.
  for(const pt of [[-176.84,-101.02],[-176.85,-99.21],[-176.86,-97.48],[-155.34,-101.28],[-155.34,-98.98]]){
    const y=place(pt);
    post(0,.55,0,.076,1.074,black);
    post(0,.928,0,.079,.086,white);
    post(0,.109,0,.102,.172,grey);
    obstacle(0,0,.155,.155,y+1.1,y-.08);
  }
  for(const [x,z,r] of [[-195.22,-96.47,0],[-181.5,-125.63,1.57],[-181.88,-86.34,Math.PI],
    [-158.83,-103.07,0],[-173.33,-73.88,-Math.PI/2]]){
    const y=place([x,z],r);
    post(0,2.96,0,.073,5.94,grey);
    post(0,.64,0,.109,1.31,grey);
    rod(0,5.91,0,0,6.11,.79,.045,grey);
    box(0,6.09,.99,.309,.123,.681,black);
    box(0,6.02,.99,.273,.042,.587,0xf9edcd);
    obstacle(0,0,.18,.18,y+6,y-.18);
  }
  for(const [x,z,angle] of [[-191,-96.27,.13],[-186.4,-90.75,.13],[-179,-96.4,0],[-168,-98.32,-.09],[-177.1,-82.6,.14]]){
    place([x,z],angle);
    box(0,.046,0,.543,.028,.402,black);
    for(let k=-4;k<=4;k++)box(k*.054,.064,0,.021,.012,.37,grey);
  }
  matrix.identity();
}
