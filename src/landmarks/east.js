import {exterior,line} from './exterior.js';
import crownPlace,{crownIds} from './crown-place.js';
import {villageIds,heights,garage,spineId,hotelId,parkingId,collegeId,nmrId,clinicId,hotelPlan} from './paddington-plan.js';
import {villageArt,spineSkin,parkingScreen} from './paddington-art.js';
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

  const spine=ring(spineId),cap=heights[spineId],skin=spineSkin(T);
  orient(world);slab(spine,cap,.41,0x586067);
  around(spine,(w,i)=>{
    const n=i%2?19:30;
    const band=(y,h,d,col)=>box(w/2,y,0,w+.06,h,d,col);
    box(w/2,cap/2,-.21,w,cap,.38,ink);
    solid(sheet,w/2,30.21,.01,w,42.43,1,i===0?0xe0edf5:0xf3f9ff,skin,[0,0,n/30,1]);
    for(let j=0;j<=n;j++)box(j*w/n,30.15,.088,j===0||j===n?.218:.066,42.33,.132,0x20313a);
    for(let j=1;j<12;j++)box(w/2,9+3.535*j,.063,w,.086,.103,0x1c2b33);
    band(51.92,1.86,.27,ink);band(cap-.55,1.23,.19,0x2a363e);
    band(cap-.08,.16,1.42,0x222932);band(9,.36,.38,ink);
    if(i!==0)label('Spine',w-4.85,52.39,.257,6.01,1.94,white,false);
    if(i%2===1){
      label('Royal College',5.82,52.78,.252,7.62,.92,white,true);
      label('of Physicians',5.82,51.81,.252,7.62,.92,white,true);
    }
    for(let j=0;j<n;j++){
      const q=w/n,u=(j+.5)*q;
      if((i===3&&j<5)||(i===0&&j<7)){
        face(u,4.43,.04,q,8.88,art.fins);
        for(let k=0;k<5;k++)face(u,k*1.76+.9,.058,q,1.752,art.fins);
      }else{
        face(u,4.49,.032,q,8.92,art.window[(j%3===0)?0:3],0x82c6b7);
        glass(u,4.49,.075,q-.068,8.93,0x83cfcc);
        box(u-q/2,4.5,.13,.064,9,.149,ink);
      }
    }
    for(const y of [3.22,4.51,7.83])band(y,.125,.33,ink);
    if(i===2){
      // Revolving entrance to the square, with a stainless threshold,
      // green inner screen and dot manifestations along the side lights.
      const u=w*.543;
      for(const s of [-1,1])entrance(u+s*2.47,.287,1.72);
      box(u,3.91,.18,4.83,1.25,.135,0x184333);
      label('Spine',u,3.89,.28,2.28,.69,white,false);
      m.post(u,3.083,.117,1.438,.263,ink);
      m.post(u,2.94,.117,1.423,.047,steel);
      m.post(u,.071,.117,1.462,.092,steel);
      for(let j=-6;j<6;j++){
        const a=(j+.5)*Math.PI/12;
        m.local(u+1.37*Math.sin(a),.117+1.37*Math.cos(a),a,()=>{
          glass(0,1.528,0,.367,2.807,Math.abs(j+.5)<2?0x516b75:0x78999b);
          box(-.18,1.527,0,.034,2.795,.039,steel);
          for(let k=-1;k<=1;k++)box(k*.113,1.37,.017,.046,.046,.01,white);
        });
      }
      m.obstacle(u,.731,2.61,1.473,3.23);
      contact(u,.078,.51,5.56,2.86);
    }
    if(i===3){
      const u=w*.809;
      box(u,4.72,.299,7.68,.264,1.87,ink);
      box(u,3.774,.18,6.12,1.5,.287,ink);
      label('The Base café',u,3.746,.357,4.59,.71,white,false);
      entrance(u,.36,5.67);
      for(const s of [-1,1])box(u+s*2.96,2.32,.3,.214,4.65,.519,0x273a3c);
      overhang(u,4.59,.39,7.64,1.09);
    }
    if(i===0){
      // Glazed switchback stair above the lane to the hotel.
      const x=w*.39;
      box(x,26.36,.33,6.2,50.47,.74,ink);
      for(let j=0;j<13;j++){
        const y=j*3.78+1.92;
        for(const s of [-1,1]){
          m.piece(x,y+s*.94,.792,5.51,.247,.084,0xb7c6ca,s*.36);
          m.piece(x,y+s*.94+.83,.792,5.51,.054,.064,0x9eacb5,s*.36);
        }
        box(x,y+1.86,.86,5.99,.21,.19,steel);
      }
      for(let j=-2;j<=2;j++){
        box(x+j*1.47,26.32,.97,.086,50.68,.181,ink);
        if(j<2)glass(x+(j+.5)*1.47,26.32,.735,1.45,50.68,0x558194);
      }
    }
  });
  orient(line(spine[3],spine[2]));
  box(21.68,cap+1.221,-13.7,16.2,2.442,10.1,0xa2a19b);
  box(21.68,cap+2.5,-13.7,16.42,.17,10.42,0xc9c7c0);
  for(const x of [6.15,34.28])for(let i=0;i<6;i++){
    box(x,cap+.794,-6-i*3.03,5.43,1.588,2.91,steel);
    box(x,cap+1.621,-6-i*3.03,5.17,.081,2.72,ink);
    for(let j=0;j<4;j++)box(x-1.98+j*1.32,cap+1.69,-6-i*3.03,.114,.081,2.72,steel);
  }
  finish('The Spine · fourteen floors, glass stair and café');

  const {axis,tower,ground,l}=hotelPlan(ring(hotelId)),h=heights[hotelId],deck=11.06;
  orient(world);slab(ground,deck,.34,0x727472);slab(tower,deck,.42,0x3a302f);slab(tower,h,.2,0x5b5451);
  around(tower,(w,i)=>{
    // The two broad elevations differ. From Mount Vernon Road the nine
    // vertical reveals end in an offset, isolated window above the canopy.
    const narrow=i%2,height=h-deck;
    const centres=i===0?[.111,.198,.287,.371,.458,.545,.632,.739,.894]:
      narrow?[.152,.304,.5,.692,.845]:Array.from({length:11},(_,j)=>.078+.0834*j);
    box(w*.5,deck+height/2,-.22,w,height,.42,0x763a23);
    const count=narrow?10:26,step=w/count;
    for(let k=0;k<count;k++){
      box(step*(k+.5),deck+height/2,.037,step-.022,height-.03,.117,
        [rust,0xbf703f,0xb56b3e,0xc47643][Math.floor(random()*4)]);
    }
    for(let k=0;k<=13;k++)box(w/2,deck+k*2.935,.101,w,.029,.017,0x643c2c);
    centres.forEach((centre,j)=>{
      const x=w*centre,w1=narrow?1.362:1.437,lower=i===0&&j===8?3:0;
      const tall=(13-lower)*2.935,mid=deck+2.935*lower+tall/2;
      box(x,mid,.125,w1+.123,tall,.051,0x302625);
      for(let k=lower;k<13;k++){
        const y=deck+1.464+2.935*k,uv=art.window[Math.floor(random()*8)];
        face(x,y,.163,w1,2.878,[uv[0],uv[1]+uv[3]/3,uv[2],uv[3]/3],0xe9f3fc);
        box(x,y-1.365,.192,w1,.137,.09,0x483631);
      }
      for(const side of [-1,1])box(x+side*(w1/2+.061),mid,.183,.098,tall,.224,rust);
    });
    if(narrow)face(i===3?w-3.76:3.67,h-2,.235,2.64,3.66,art.stacked);
    else label('N O V O T E L',w-7.98,h-1.67,.257,12.61,1.67,white,false);
    box(w/2,h,.06,w+.28,.23,.67,0x5e3025);
  });
  around(ground,(w,i)=>{
    box(w/2,deck/2,-.29,w,deck,.56,i===5?bronze:rust);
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
          glass(q,8.691,.171,1.424,4.437,0x9cadaf);
          for(const y of [3.03,6.41])box(q,y,.205,1.54,.102,.096,bronze);
        }
      }
      return;
    }
    if(i===3){
      const pitch=w/7;
      for(let j=0;j<7;j++)box((j+.5)*pitch,deck/2,.064,pitch-.026,deck,.143,j%3?rust:0xb96c39);
      for(let j=0;j<3;j++){
        const x=(1.5+j*2)*pitch;
        for(const [y,h] of [[2.688,5.096],[7.774,3.51]]){
          box(x,y,.17,pitch-.03,h,.114,ink);
          glass(x,y,.241,pitch-.179,h-.119,0x7b94a9);
        }
        box(x,5.635,.211,.092,.244,.108,ink);
      }
      for(const y of [5.267,6.02,9.574])box(w/2,y,.146,w,.029,.031,bronze);
      return;
    }
    // Beneath the overhanging hotel rooms, a three-panel aluminium
    // return meets the tall glazed bay and its freestanding entrance box.
    if(i===5){
      const u=w*.687;
      for(let j=0;j<6;j++)box((j+.5)*1.38,deck/2,.045,1.358,deck,.113,j%2?0x513f3b:0x534440);
      for(let j=1;j<5;j++)box(4.14,2.211*j,.109,8.23,.027,.023,0x302423);
      box(5.51,1.361,.129,2.758,2.654,.037,ink);
      for(const side of [-1,1]){
        box(5.51+side*.686,1.362,.171,1.341,2.593,.067,0x503e3c);
        box(5.51+side*.134,1.213,.224,.035,.318,.064,steel);
      }
      for(let j=0;j<5;j++){
        const x=8.28+(j+.5)*(w-8.28)/5;
        face(x,deck/2,.025,(w-8.28)/5-.04,deck-.016,art.window[j],0x879ea9);
        glass(x,deck/2,.054,(w-8.28)/5-.096,deck-.12,0x829dae);
        box(8.28+j*(w-8.28)/5,deck/2,.106,.071,deck,.116,ink);
      }
      for(const y of [3.14,4.96,7.13,9.08])box((8.28+w)/2,y,.129,w-8.28,.068,.102,ink);
      label('NOVOTEL',u,4.061,.274,4.887,.674,white,false);
      box(u,3.187,.51,4.76,.106,1.044,ink);
      for(const s of [-1,1]){
        m.local(u+s*2.357,.59,s*Math.PI/2,()=>glass(0,1.548,0,1,3.096,0xa1b8be));
        box(u+s*2.317,1.567,.995,.089,3.128,.079,ink);
        const d=u+s*1.9;
        m.post(d,.521,1.921,.087,1.026,0xb2b5b1);
        m.obstacle(d,1.921,.161,.161,1.05);
      }
      entrance(u,.81,4.52);
      m.obstacle(u,.465,4.75,.93,3.2);
      box(u+3.87,.912,1.914,1.219,1.86,.192,white);
      face(u+3.847,1.38,2.016,.57,.74,art.stacked,0x252c63);
      m.obstacle(u+3.87,1.914,1.219,.192,1.86);
      return;
    }
    const n=Math.max(1,Math.round(w/1.63));
    if(i!==4)for(let j=0;j<n;j++){
      const u=(j+.5)*w/n;
      face(u,deck*.5,.014,w/n-.075,deck-.22,art.window[j%7],0x9eb3bb);
      box(u-w/n/2,deck/2,.11,i===2?.224:.088,deck,.187,i===2?rust:ink);
    }
    if(i===2){
      const u=w*.43;
      box(u,3.58,.169,6.39,.97,.404,ink);
      label('KENSINGTON',u,3.57,.409,5.23,.78,white,false);
      entrance(u,.29,4.82);
    }
  });
  orient(axis);
  for(let i=0;i<15;i++)box(2.52,deck-.435,.611+1.14*i,5.04,.063,1.111,0x5c3b30);
  for(const x of [1.22,3.87])for(const z of [2,5.5,9,12.5,16])
    box(x,deck-.479,z,.214,.042,.214,0xe8dcbc);
  // Gravel border, screened plant bays and exposed duct runs.
  for(const z of [.23,17.07])box(l/2,h+.311,z,l,.632,.225,0x9b5637);
  for(const x of [.154,l-.154])box(x,h+.311,8.65,.221,.632,17.3,0x9b5637);
  for(const [x,z,w,d] of [[6.08,4.86,5.03,4.1],[20.29,4.14,15.1,3.97],[36.7,4.5,8.76,4.42],[12.47,12.6,17.5,3.39],[31.53,12.3,14.19,4.15]]){
    box(x,h+1.17,z,w,2.34,d,0x838480);
    box(x,h+2.33,z,w+.129,.208,d+.129,0xb6b7b4);
    for(let k=0;k<w-1;k+=1.64)box(x+k-w/2+.62,h+2.484,z,.982,.096,d-.461,0xa4a7a6);
  }
  box(22.83,h+.77,8.28,33.8,1.168,1.72,0xcac8be);
  for(const x of [6.24,10.49,27.19,31.28,38.1])box(x,h+.742,8.98,1.44,1.116,6.82,0xb5b8b9);
  // The planted roof of the three-storey restaurant sits forward of the rooms.
  box(22.37,deck+.097,23.98,40.53,.188,9.52,0x6a753e);
  for(let j=0;j<3;j++)box(10.7+j*10.7,deck+.317,24.1,9.14,.46,8.22,0x385069);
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
  const health=ring(clinicId),height=heights[clinicId];
  orient(world);slab(health,height,.14,steel);
  around(health,(w,i)=>{
    box(w/2,height/2,-.1,w,height,.18,i===13||i===12?0xd2c9b8:0xa3a59f);
    box(w/2,height,.013,w,.312,.5,0x606564);
    if(w>11){
      const n=Math.round(w/2.63);
      for(let j=0;j<n;j++)face((j+.5)*w/n,6.071,.02,w/n-.125,8.71,art.window[j%6],0x889699);
      if(i===13||i===14)label('Diagnostic Centre',w/2,11.082,.105,11.68,1.21,ink,false);
    }
  });
  finish('Paddington Community Diagnostic Centre');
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
