import {exterior,line} from './exterior.js';
import crownPlace,{crownIds} from './crown-place.js';
import {villageIds,heights,garage,spineId,hotelId,parkingId,collegeId,nmrId,clinicId,hotelPlan} from './paddington-plan.js';
import {spineTower} from './spine.js';
import {villageArt,parkingScreen} from './paddington-art.js';
import {kaplan} from './kaplan.js';
import {paddingtonStreet} from './paddington-street.js';
import {mountGrounds,mountIds,terraceLift} from './paddington-mount.js';
import {fitStreet,fitBlock} from './fit-street.js';
import {rng} from '../geom.js';

export const ids=[...villageIds,...crownIds,...mountIds];
const world=line([0,0],[1,0]);
const ink=0x22272d,steel=0x626e77,white=0xfffdfa,bronze=0x483835,rust=0xc77a42;

export default function east(T,data,buildings,heightAt=buildings.heightAt??(()=>0)){
  const materials=villageArt(T),{art}=materials,m=exterior(T,buildings,materials,heightAt);
  const {root,orient,slab,solid,finish,box,glass,face,label,overhang,contact}=m;
  const sheet=new T.PlaneGeometry(),random=rng(819);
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

  const {axis,tower,ground,l}=hotelPlan(ring(hotelId)),h=heights[hotelId],deck=11.06;
  // The low restaurant wing steps down from the cantilever. Its east
  // end follows the survey footprint, slightly skew to the tower.
  const podium=8.84;
  orient(world);
  slab([ground[4],tower[2],ground[2],ground[3]],podium,.34,0x85857f);
  slab(tower,deck,.42,0x3a302f);slab(tower,h,.2,0x5b5451);
  around(tower,(w,i)=>{
    // The two broad elevations differ. From Mount Vernon Road the nine
    // vertical reveals end in an offset, isolated window above the canopy.
    const narrow=i%2,height=h-deck;
    const centres=i===0?[.111,.198,.287,.371,.458,.545,.632,.739,.894]:
      i===1?[.57]:i===3?[.154,.308,.5,.692,.846]:
      Array.from({length:11},(_,j)=>.1+.084*j);
    box(w*.5,deck+height/2,-.22,w,height,.42,0x763a23);
    const count=narrow?13:32,step=w/count;
    for(let k=0;k<count;k++){
      box(step*(k+.5),deck+height/2,.037,step-.022,height-.03,.117,
        [0xb16135,0xad5831,0xb25932,0xb95f31][Math.floor(random()*4)]);
    }
    for(let k=0;k<=13;k++)box(w/2,deck+k*2.935,.101,w,.029,.017,0x643c2c);
    centres.forEach((centre,j)=>{
      const x=w*centre,w1=narrow?1.362:1.437,lower=i===0&&j===8?3:0;
      const tall=(13-lower)*2.935,mid=deck+2.935*lower+tall/2;
      box(x,mid,.125,w1+.123,tall,.051,0x302625);
      for(let k=lower;k<13;k++){
        const y=deck+1.464+2.935*k,uv=art.window[Math.floor(random()*8)];
        face(x,y,.163,w1,2.878,[uv[0],uv[1]+uv[3]/3,uv[2],uv[3]/3],0xe9f3fc);
        box(x,y-1.349,.222,w1,.201,.162,0xa9532c);
      }
      for(const side of [-1,1])box(x+side*(w1/2+.061),mid,.183,.098,tall,.224,rust);
    });
    if(i===3)face(w-3.74,h-1.75,.235,3.37,3.13,art.stacked);
    if(i===0)label('NOVOTEL',w-9.51,h-1.67,.257,14.73,2.34,white,false);
    box(w/2,h,.06,w+.28,.23,.67,0x5e3025);
  });
  around(ground,(w,i)=>{
    // A single stair slit above a solid weathering-steel gable on the
    // east, with lower service windows on the projecting wing only.
    if(i===1){
      const split=17.3;
      box(split/2,deck/2,-.29,split,deck,.56,0xad5a34);
      for(let j=1;j<13;j++)box(j*split/13,deck/2,.012,.025,deck,.052,bronze);
      for(let j=1;j<4;j++)box(split/2,deck*j/4,.012,split,.024,.052,bronze);
      const bay=(w-split)/7;
      box((w+split)/2,podium/2,-.29,w-split,podium,.56,rust);
      box((w+split)/2,podium+.216,-.09,w-split,.483,.206,0xad5a34);
      for(let j=1;j<=5;j+=2){
        const x=split+(j+.5)*bay;
        box(x,5.21,.04,bay,3.46,.11,ink);
        glass(x,5.21,.109,bay-.17,3.27,0x7f96a3);
      }
      return;
    }
    const top=i===2||i===3?podium:deck;
    if(i===2||i===3)box(w/2,podium+.216,-.09,w,.483,.206,0xad5a34);
    box(w/2,top/2,-.29,w,top,.56,i===5?bronze:rust);
    if(i===0){
      const pitch=w/23;
      for(let j=0;j<23;j++)box((j+.5)*pitch,deck/2,.048,pitch-.026,deck-.051,.121,
        j%3?rust:0xbc7040);
      for(let j=0;j<3;j++)box(w/2,deck*(j+1)/4,.117,w,.031,.026,bronze);
      for(const [j,x] of [.111,.198,.287,.371,.458,.545,.632,.739].entries()){
        const q=(w+5.1)*x,side=j===0||j===7;
        box(q,5.52,.139,1.535,11,.049,ink);
        if(side)face(q,5.52,.181,1.411,10.98,art.window[(j+3)%8]);
        else{
          glass(q,3.203,.171,1.424,6.233,0x92afbd);
          const wide=j>1&&j<6?3.22:1.64;
          box(q,8.677,.167,wide,3.57,.11,ink);
          glass(q,8.677,.24,wide-.1,3.44,0x9cadaf);
          box(q,8.677,.263,.067,3.51,.058,ink);
          for(const y of [3.03,6.41])box(q,y,.205,1.54,.102,.096,bronze);
        }
      }
      return;
    }
    if(i===3){
      const pitch=w/7;
      for(let j=0;j<7;j++)box((j+.5)*pitch,podium/2,.064,pitch-.026,podium,.143,j%3?rust:0xb96c39);
      for(let j=0;j<3;j++){
        const x=(1.5+j*2)*pitch;
        for(const [y,h] of [[1.978,3.75],[5.89,2.84]]){
          box(x,y,.17,pitch-.03,h,.114,ink);
          glass(x,y,.241,pitch-.179,h-.119,0x7b94a9);
        }
        box(x,2.05,.269,pitch,.058,.135,ink);
      }
      for(const y of [3.916,4.412,7.32])box(w/2,y,.146,w,.029,.031,bronze);
      return;
    }
    // Beneath the overhanging hotel rooms, a three-panel aluminium
    // return meets the tall glazed bay and its freestanding entrance box.
    if(i===5){
      const u=(w+8.28)/2;
      for(let j=0;j<6;j++)box((j+.5)*1.38,deck/2,.045,1.358,deck,.113,j%2?0x513f3b:0x534440);
      for(let j=1;j<5;j++)box(4.14,2.211*j,.109,8.23,.027,.023,0x302423);
      box(5.51,1.361,.129,2.758,2.654,.037,ink);
      for(const side of [-1,1]){
        box(5.51+side*.686,1.362,.171,1.341,2.593,.067,0x503e3c);
        box(5.51+side*.134,1.213,.224,.035,.318,.064,steel);
      }
      const pane=(w-8.28)/4;
      for(let j=0;j<4;j++){
        const x=8.28+(j+.5)*pane;
        face(x,deck/2,.025,pane-.04,deck-.016,art.window[j],0x9db8c8);
        glass(x,deck/2,.054,pane-.096,deck-.12,0x95b6cd);
        box(x-pane/2,deck/2,.106,.071,deck,.116,ink);
      }
      for(const y of [3.87,5.03,7.46,9.22])box(u,y,.129,w-8.28,.068,.102,ink);
      label('NOVOTEL',u,4.221,.274,4.887,.93,white,false);
      // Fixed sidelights around the central pair of sliding glass panels.
      box(u,3.187,.591,4.76,.106,1.12,ink);
      box(u,2.892,1.069,4.61,.218,.15,0xb5bdbb);
      for(const s of [-1,1]){
        m.local(u+s*2.357,.59,s*Math.PI/2,()=>glass(0,1.548,0,1,3.096,0xa1b8be));
        box(u+s*2.317,1.567,1.083,.089,3.128,.079,ink);
        box(u+s*1.098,1.434,1.096,.049,2.831,.061,steel);
        for(const d of [.55,1.68]){
          const x=u+s*d;
          glass(x,1.421,1.087,1.074,2.787,0x9ab3b6);
          for(const y of [.93,1.47])box(x,y,1.098,.147,.038,.011,white);
        }
      }
      box(u,1.435,1.11,.059,2.85,.07,steel);
      box(u,.051,.638,4.69,.059,1.31,0x393d40);
      m.obstacle(u,.575,4.75,1.15,3.2);
      const sign=8.28+pane*.55;
      box(sign,.93,1.501,.823,1.86,.174,white);
      face(sign,.93,1.596,.821,1.849,art.directory);
      m.obstacle(sign,1.501,.823,.174,1.86);
      // Keep two lines of movement clear under the projection.
      for(const x of [1.3,3.04,4.78,6.52,8.26,10,11.74,13.84,15.58,17.32]){
        m.post(x,.512,2.46,.071,1.024,0xb4b9b7);
        m.post(x,1.026,2.46,.074,.034,0xd3d6d3);
        m.obstacle(x,2.46,.151,.151,1.06);
      }
      return;
    }
    const n=Math.max(1,Math.round(w/1.63));
    if(i!==4)for(let j=0;j<n;j++){
      const u=(j+.5)*w/n;
      face(u,top*.5,.014,w/n-.075,top-.22,art.window[j%7],0x9eb3bb);
      box(u-w/n/2,top/2,.11,.224,top,.187,rust);
    }
    if(i===2){
      const u=w*.43;
      box(u,3.58,.169,6.39,.97,.404,ink);
      label('KENSINGTON',u,3.57,.409,5.23,.78,white,false);
      entrance(u,.29,4.82);
    }
  });
  orient(axis);
  // Close the exposed south return between the two roof levels.
  box((5.1+l)/2,(deck+podium)/2,17.07,l-5.1,deck-podium+.16,.46,0xa7532d);
  for(let i=1;i<26;i++)box(5.1+i*(l-5.1)/26,(deck+podium)/2,17.308,.024,deck-podium,.027,bronze);
  // Recessed grid folded around the underside of the projection.
  for(let i=0;i<13;i++)for(let j=0;j<4;j++)
    box((j+.5)*1.275,deck-.435,(i+.5)*17.3/13,1.25,.063,17.3/13-.024,0xc27441);
  for(const x of [1.22,3.87])for(const z of [2,5.5,9,12.5,16])
    box(x,deck-.479,z,.214,.042,.214,0xe8dcbc);
  // Roof plant follows the long central duct visible from above. The
  // pale access hatch, fan banks and branch runs leave a perimeter walk.
  for(const z of [.23,17.07])box(l/2,h+.311,z,l,.632,.225,0x9b5637);
  for(const x of [.154,l-.154])box(x,h+.311,8.65,.221,.632,17.3,0x9b5637);
  for(const [x,z,w,d] of [[7.14,6.55,3.79,4.3],[22.68,4.36,11.44,3.4],[34.23,4.65,6.82,3.82],
    [8.14,12.92,10.27,3.02],[22.17,13.5,11.36,2.43],[36.48,13.4,7.42,2.42]]){
    box(x,h+.91,z,w,1.82,d,0x686d72);
    box(x,h+1.86,z,w+.129,.108,d+.129,0xb6b7b4);
    for(let k=1;k<w-.8;k+=1.91){
      m.post(x+k-w/2,h+1.924,z,.771,.066,0x343d45);
      m.post(x+k-w/2,h+1.967,z,.241,.042,0x888e91);
    }
  }
  box(24.77,h+.77,8.28,32.8,1.168,1.72,0xcac8be);
  for(const x of [11.11,14.36,29.72,31.28,40.1])box(x,h+.742,8.98,1.44,1.116,6.82,0xb5b8b9);

  // Three dark inset bays, light maintenance strips and an uncovered
  // sedum bed at the eastern end of the lower roof.
  box(23.48,podium+.042,23.69,38.31,.084,10.68,0xaca99d);
  for(const [x,width] of [[10.46,8.18],[19.18,7.26],[28.39,9.22],[37.48,7.51]]){
    box(x,podium+.14,23.98,width,.145,8.67,x>35?0x748741:0x1f3043);
    if(x>35)continue;
    for(let j=1;j<5;j++)box(x,podium+.22,19.65+j*1.732,width,.029,.038,0x667380);
    for(let j=1;j<7;j++)box(x+(j/7-.5)*width,podium+.22,23.98,.033,.029,8.67,0x667380);
  }
  orient(line(ground[4],ground[3]));
  m.local(3.99,.09,0,()=>{
    glass(0,podium+.999,0,7.96,1.248,0x9cb7c9);
    box(0,podium+1.635,0,7.994,.052,.065,steel);
  });
  finish('Novotel · projecting weathering steel tower and restaurant');

  const mesh=parkingScreen(T),H=heights[parkingId];
  orient(world);slab(garage,H,.32,0x999ea1);
  around(garage,(w,i)=>{
    const t=i===7?5.06:4.3;
    box(w*.5,t/2,-.16,w,t,.294,ink);
    box(w/2,H*.5,-.41,w,H,.33,steel);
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
      for(const u of [w*.49-3,w*.49+3])box(u,1.1,.33,3.64,.153,.17,0xf3e9d1);
    }
  });
  orient(line(garage[7],garage[6]));
  for(let i=0;i<10;i++)box(4+i*4.4,H+.133,-22,4.19,.258,39.28,0xb3b9be);
  finish('Paddington Village · screened car park and energy centre');

  // The low green laboratory is tucked into the trees opposite the Spine.
  const nmr=ring(nmrId),lab=heights[nmrId];
  orient(world);slab(nmr,lab,.31,0x73aeae);
  around(nmr,w=>{
    box(w/2,lab/2,-.22,w,lab,.423,0xc2c5bd);
    box(w/2,lab-.079,.087,w+.44,.24,.83,0x6caaaa);
    const n=Math.ceil(w/1.59);
    for(let j=0;j<n;j++){
      const u=(j+.5)*w/n;
      face(u,lab-1.47,.04,w/n-.088,1.863,art.window[0],0x81c4bc);
      box(u+w/n*.5,lab/2,.03,.061,lab,.169,0x95a6a3);
    }
  });
  finish('Magnetic Resonance Centre · clerestory and copper roof');
  // The two-level entrance block faces the drop-off lane. The recessed
  // service court and the blind plant enclosures are separate elevations.
  const health=ring(clinicId),height=heights[clinicId];
  orient(world);slab(health,height,.19,0x8e8d83);
  around(health,(w,i)=>{
    const front=i===11||i===13,publicSide=front||i===14;
    box(w/2,height/2,-.175,w,height,.35,0xb79a7d,materials.brick);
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
    else if(name.startsWith('The Spine'))fitBlock(geometry,heightAt,.68);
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
