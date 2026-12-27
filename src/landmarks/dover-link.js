import {surface} from '../garden.js';
import {southKerb,eastKerb,walkNorth,walkSouth,path} from './dover-link-plan.js';

const black=0x252c2e,grey=0x58636b,white=0xede9dc;
export function doverLink(m,p,{place,hedge}){
  const {box,post,rod,obstacle,matrix}=m;
  const {fill,strip,edge,tar,flags,stone,pavers,setts}=p;
  const turf=surface(true);
  turf.userData.uv=turf.vertexColors=true;
  // The Great Newton Street model supplies the crossroads, reception,
  // garden and Veterinary forecourt. Join it at the service lane.
  fill([...eastKerb.slice(4),...southKerb.slice(5).reverse()],tar,.047,0xdddad9);
  fill([[-181,-90],[-178,-90],[-172,-36],[-188,-38]],flags,.026,0xdfddd9,.132);
  fill([[-176,-153.4],[-171.38,-153],[-175.85,-106.3],[-159.78,-104.81],
    [-154.04,-104.46],[-152.2,-94.2],[-176.85,-94.41],[-179.68,-98.39]],stone,.027,0xdeddd8);
  fill([[-177.58,-100.71],[-171.45,-99.84],[-164.75,-39.99],[-171.21,-40.62]],setts,.028,0xd8cfbd);

  // The annexe's short ramp lands on a brick apron. The two planted
  // returns leave a clear way out to the path beside the gates.
  fill([[-175.97,-106.5],[-159.94,-105],[-160.1,-102.54],[-176.17,-103.52]],pavers,.036);
  for(const [a,b] of [[[-175.58,-102.67],[-169.81,-102.27]],[[-166.35,-102.34],[-162.64,-103.58]]]){
    strip(a,b,1.37,turf,.035,0xd2d7a5);
  }
  fill(path,tar,.046,0xb6b7b7);
  for(const pts of [southKerb.slice(6),eastKerb.slice(4),walkNorth.slice(0,6),walkSouth.slice(0,7)])
    edge(pts,.163,.063);
  strip([-177.49,-101.4],[-177.34,-97.19],.39,setts,.074);
  for(const [a,b] of [
    [[-175.58,-102.67],[-169.81,-102.27]],[[-166.35,-102.34],[-162.64,-103.58]]])hedge(a,b,.69,.761);
  // Narrow columns and reflective collars leave the centre of the walk clear.
  for(const pt of [[-176.84,-101.02],[-176.85,-99.21],[-176.86,-97.48],[-155.34,-101.28],[-155.34,-98.98]]){
    const y=place(pt);
    post(0,.55,0,.076,1.074,black);
    post(0,.928,0,.079,.086,white);
    post(0,.109,0,.102,.172,grey);
    obstacle(0,0,.155,.155,y+1.1,y-.08);
  }
  for(const [x,z,r] of [
    [-158.83,-103.07,0],[-173.33,-73.88,-Math.PI/2]]){
    const y=place([x,z],r);
    post(0,2.96,0,.073,5.94,grey);
    post(0,.64,0,.109,1.31,grey);
    rod(0,5.91,0,0,6.11,.79,.045,grey);
    box(0,6.09,.99,.309,.123,.681,black);
    box(0,6.02,.99,.273,.042,.587,0xf9edcd);
    obstacle(0,0,.18,.18,y+6,y-.18);
  }
  for(const [x,z,angle] of [[-179,-96.4,0],[-168,-98.32,-.09],[-177.1,-82.6,.14]]){
    place([x,z],angle);
    box(0,.046,0,.543,.028,.402,black);
    for(let k=-4;k<=4;k++)box(k*.054,.064,0,.021,.012,.37,grey);
  }
  matrix.identity();
}
