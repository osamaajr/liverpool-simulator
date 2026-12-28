import {practiceId} from './grove-practice.js';
import {magneticCentre} from './magnetic-centre.js';
import {exterior,line} from './exterior.js';
import crownPlace,{crownIds} from './crown-place.js';
import {villageIds,heights,garage,spineId,hotelId,parkingId,collegeId,nmrId,clinicId} from './paddington-plan.js';
import {fitSpine,spineTower} from './spine.js';
import {villageArt,parkingScreen} from './paddington-art.js';
import {kaplan} from './kaplan.js';
import {paddingtonStreet} from './paddington-street.js';
import {mountGrounds,mountIds,terraceLift} from './paddington-mount.js';
import {fitStreet,fitBlock} from './fit-street.js';
import {novotel} from './novotel.js';

export const ids=[practiceId,...villageIds,...crownIds,...mountIds];
const world=line([0,0],[1,0]);
const ink=0x22272d,steel=0x626e77,white=0xfffdfa;

export default function east(T,data,buildings,heightAt=buildings.heightAt??(()=>0)){
  const materials=villageArt(T),{art}=materials,m=exterior(T,buildings,materials,heightAt);
  const {root,orient,slab,solid,finish,box,glass,face,label,contact}=m;
  const sheet=new T.PlaneGeometry();
  const ring=id=>data.buildings.find(b=>b.id===id).footprint;
  function around(points,draw){
    points.forEach((a,i)=>{
      const f=line(points[(i+1)%points.length],a);
      orient(f);draw(f.len,i);
    });
  }
  function entrance(u,z,w){
    box(u,1.56,z-.084,w+.25,3.13,.132,ink);
    for(const s of [-1,1]){
      const x=u+s*w/4;
      face(x,1.541,z,w*.5-.108,2.861,art.lobby,0x9baaaa);
      glass(x,1.54,z+.014,w*.5-.12,2.85);
      box(x,1.64,z+.053,w*.5-.1,.044,.064,steel);
      box(u+s*.195,1.283,z+.148,.045,1.169,.076,0xbdbbb3);
      for(const y of [.75,1.815])box(u+s*.195,y,z+.079,.05,.051,.157,steel);
      for(let j=0;j<7;j++)box(u+s*(.147+w*j/15),1.451,z+.034,.043,.047,.037,white);
    }
    box(u,.079,z+.056,w+.28,.086,.436,0x747675);
    contact(u,.065,z+.152,w+.32,.74);
  }
  kaplan(m,ring(collegeId),materials,entrance,T);

  spineTower(T,m,materials,ring(spineId),heights[spineId],entrance,around);

  // The bedrooms project 5.1 m over the entrance. The roof follows the
  // outer plan while the player can still walk under the cantilever.
  const hotel=ring(hotelId);
  buildings.records.find(b=>b.id===hotelId).roofOutline=hotel;
  novotel(T,m,materials,hotel,heights[hotelId],around);

  const mesh=parkingScreen(T),H=heights[parkingId];
  orient(world);slab(garage,H,.32,0x999ea1);
  around(garage,(w,i)=>{
    const t=i===7?5.06:4.3;
    box(w*.5,t/2,-.16,w,t,.294,ink);
    box(w/2,(H-.04)/2,-.41,w,H-.04,.33,steel);
    solid(sheet,w/2,(H+t)*.5,0,w,H-t,1,0xffffff,mesh,[0,0,w/53.9,1]);
    box(w/2,H-.13,.034,w,.253,.271,0xaca084);
    if(i===0){
      face(w*.5,H-3.63,.142,13.07,3.19,art.park);
      face(3.53,14.58,.142,1.83,1.83,art.parking);
    }
    for(let j=0;j<Math.ceil(w/7);j++){
      const a=w/Math.ceil(w/7);
      face(a*(j+.5),t-.55,.04,a,.99,art.fins);
    }
    if(i===0||i===7||i===6){
      const n=Math.ceil(w/1.33);
      for(let j=0;j<n;j++){
        const u=(j+.5)*w/n;
        if(i===7&&u>13){
          if(j%6===1){
            box(u,1.5,.021,2.14,3,.082,0x3b434b);
            box(u,1.5,.082,.036,3,.07,ink);
            box(u,3.05,.109,2.343,.114,.223,ink);
            box(u,3.47,.128,.511,.082,.197,0xf7f2db);
            for(const s of [-1,1])box(u+s*.131,1.196,.12,.028,.29,.046,0xa5a6a5);
            box(u+.36,1.733,.108,.179,.217,.026,0xe5c447);
          }else if(j%7===0)face(u,1.637,.06,1.18,3.25,art.fins);
          box(u-w/n*.5,2,.046,.037,4,.081,steel);
          continue;
        }
        glass(u,1.621,.024,w/n-.045,3.19);
        box(u-w/n*.5,1.62,.067,.057,3.25,.089,steel);
      }
    }
    if(i===7){
      box(w-4.47,2.47,.158,8.916,5.04,.361,0xb49770);
      for(const x of [w-9.31,w-6.91])box(x,2.44,.377,.076,4.91,.047,0x403c35);
      face(4.82,14.66,.151,2.02,2.02,art.parking);
    }
    if(i===5){
      box(w*.49,1.74,.028,10,3.47,.22,0x15191e);
      label('P    CAR PARK',w*.49,3.81,.211,6.5,.77,white,false);
      for(const s of [-1,1]){
        const x=w*.49+s*1.18;
        box(x,.57,.33,.29,1.13,.36,steel);
        m.local(x,.33,s<0?Math.PI:0,()=>m.barrierArm(1.1,3.64,0,box=>{
          box(1.82,0,0,3.64,.153,.17,0xf3e9d1);
        }));
      }
    }
  });
  orient(line(garage[7],garage[6]));
  for(let i=0;i<10;i++)box(4+i*4.4,H+.133,-22,4.19,.258,39.28,0xb3b9be);
  finish('Paddington Village · screened car park and energy centre');

  magneticCentre(T,m,ring(nmrId),art,buildings);
  // The two-level entrance block faces the drop-off lane. The recessed
  // service court and the blind plant enclosures are separate elevations.
  const health=ring(clinicId),height=heights[clinicId];
  orient(world);slab(health,height,.19,0x8e8d83);
  around(health,(w,i)=>{
    const front=i===11||i===13,publicSide=front||i===14;
    box(w/2,(height-.04)/2,-.175,w,height-.04,.35,0xb79a7d,materials.brick);
    box(w/2,height,.025,w+.1,.37,.46,0x555b5d);
    box(w/2,.34,.014,w,.66,.09,0x5e6363);
    if(publicSide){
      const n=Math.round(w/3.61),bay=w/n;
      for(let j=0;j<n;j++){
        const x=(j+.5)*bay;
        for(const y of [2.64,8.05]){
          if(i===13&&y<5)continue;
          box(x,y,.027,bay-.32,3.45,.135,ink);
          face(x,y,.105,bay-.48,3.29,art.window[(i+j)%7],0x98adb3);
          box(x,y,.137,.072,3.34,.075,steel);
          box(x,y-1.74,.104,bay-.21,.14,.31,steel);
        }
      }
    }else if(w>8){
      face(w/2,height-2.25,.018,w-.9,2.86,art.fins);
      for(let u=2;u<w;u+=2.82)box(u,height/2,.055,.1,height,.12,steel);
    }
    if(i===13){
      box(w/2,2.38,.03,w-.56,4.76,.22,ink);
      for(let j=0;j<6;j++)face(2+j*3.04,2.38,.16,2.91,4.58,art.lobby);
      for(const side of [-1,1]){
        box(w/2+side*.83,1.53,.222,1.61,3.06,.1,steel);
        face(w/2+side*.83,1.53,.281,1.49,2.91,art.lobby);
        box(w/2+side*.81,1.29,.29,1.54,.069,.03,white);
      }
      box(w/2,5.03,1.97,w+.32,.47,4.3,steel);
      for(const x of [.61,w-.61]){
        box(x,2.41,3.73,.23,4.82,.25,steel);
        m.obstacle(x,3.73,.26,.26,4.92);
      }
      box(w/2,4.07,.29,13.62,1.1,.19,0xe7e8e4);
      label('Paddington Community Diagnostic Centre',w/2,4.08,.41,12.91,.7,0x1e4779,false);
    }
  });
  orient(world);
  m.local(560,36,-.163,()=>{
    for(const [x,z,w,d] of [[-14,4,18.5,35],[8,-5,14,12],[17,10,20,10]]){
      box(x,height+.36,z,w,.71,d,0x555b5f);
      box(x,height+.73,z,w-.45,.065,d-.45,0x393d3f);
    }
    for(let i=-3;i<=3;i++){
      box(-1.73,height+.83,i*5,4.78,1.66,3.69,0xc3c3b9);
      for(const u of [-2.74,-.74])m.post(u,height+1.73,i*5,.81,.17,ink);
    }
    for(const u of [-4.6,1.1])box(u,height+.43,0,.38,.42,36,0xd6d3c9);
  });
  finish('Paddington Community Diagnostic Centre',382);
  mountGrounds(T,m,data,materials);
  for(const mesh of root.children){
    const {name,geometry}=mesh;
    if(name.startsWith('Novotel'))fitBlock(geometry,heightAt,1.87);
    else if(name.startsWith('The Spine'))fitSpine(geometry,heightAt);
    else if(name.startsWith('Hall Lane East · retaining'))fitStreet(T,geometry,heightAt);
    else if(name.startsWith('Hall Lane East · parking'))fitStreet(T,geometry,schoolGround);
    else if(name.startsWith('Hall Lane East'))fitBlock(geometry,schoolGround,
      name.includes('Sacred Heart')?schoolGround(453,-235):schoolGround(513,-163));
    else if(name.startsWith('Paddington Village · college forecourt'))fitStreet(T,geometry,heightAt);
  }
  function schoolGround(x,z){return heightAt(x,z)+terraceLift(z)}
  const streets=paddingtonStreet(T,buildings,materials,heightAt);
  for(const {geometry} of streets.children)fitStreet(T,geometry,heightAt);
  root.add(streets,crownPlace(T,data,buildings));
  return root;
}
