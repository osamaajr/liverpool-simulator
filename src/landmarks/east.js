import {exterior,line} from './exterior.js';
import crownPlace,{crownIds} from './crown-place.js';
import {villageIds,heights,garage,spineId,hotelId,parkingId,collegeId,nmrId,clinicId,hotelPlan} from './paddington-plan.js';
import {villageArt,spineSkin,parkingScreen} from './paddington-art.js';
import {kaplan} from './kaplan.js';
import {paddingtonStreet} from './paddington-street.js';
import {rng} from '../geom.js';

export const ids=[...villageIds,...crownIds];
const world=line([0,0],[1,0]);
const ink=0x22272d,steel=0x626e77,white=0xfffdfa,bronze=0x483835,rust=0xa24934;

export default function east(T,data,buildings){
  const materials=villageArt(T),{art}=materials,m=exterior(T,buildings,materials);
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
  kaplan(m,ring(collegeId),materials,entrance);

  const spine=ring(spineId),cap=heights[spineId],skin=spineSkin(T);
  orient(world);slab(spine,cap,.41,0x586067);
  around(spine,(w,i)=>{
    const n=i%2?19:30;
    const band=(y,h,d,col)=>box(w/2,y,0,w+.06,h,d,col);
    box(w/2,cap/2,-.21,w,cap,.38,ink);
    solid(sheet,w/2,30.21,.01,w,42.43,1,i===2?0xf7f9ff:0xb8c8d5,skin,[0,0,n/30,1]);
    for(let j=0;j<=n;j++)box(j*w/n,30.15,.088,j===0||j===n?.218:.066,42.33,.132,0x20313a);
    for(let j=1;j<12;j++)box(w/2,9+3.535*j,.063,w,.086,.103,0x1c2b33);
    band(51.92,1.86,.27,ink);band(cap-.55,1.23,.19,0x2a363e);
    band(cap-.08,.16,1.42,0x222932);band(9,.36,.38,ink);
    if(i!==0)label('The Spine',w-5.22,52.42,.257,7.47,1.86,white,true);
    if(i===3)label('Royal College of Physicians',6.89,52.26,.252,11.66,1.11,white,false);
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
    if(i===2||i===3){
      const u=i===2?w*.543:w*.809;
      box(u,4.72,.299,7.68,.264,1.87,ink);
      box(u,3.774,.18,6.12,1.5,.287,ink);
      label(i===2?'THE SPINE':'The Base café',u,3.746,.357,4.59,.71,white,false);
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
        for(const s of [-1,1])m.piece(x,y+s*.94,.781,5.51,.247,.13,0xc6cacf,s*.36);
        box(x,y+1.86,.86,5.99,.21,.19,steel);
      }
      for(let j=-2;j<=2;j++){
        box(x+j*1.47,26.32,.97,.086,50.68,.181,ink);
        if(j<2)glass(x+(j+.5)*1.47,26.32,.978,1.4,50.68);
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
    const narrow=i%2,columns=narrow?5:11;
    const height=h-deck;
    box(w*.5,deck+height/2,-.22,w,height,.42,0x672f24);
    for(let k=0;k<2*columns+3;k++){
      const d=w/(2*columns+3);
      box(d*(k+.5),deck+height/2,.042,d-.015,height-.03,.121,
        [rust,0x9b412d,0x95412d,0xa14832][Math.floor(random()*4)]);
    }
    const spacing=(w-3.81)/columns;
    for(let j=0;j<columns;j++){
      const x=1.905+(j+.5)*spacing-(narrow?0:.42);
      const w1=narrow?1.21:1.486;
      box(x,deck+height*.464,.124,w1+.21,height*.926,.064,0x3d201d);
      for(let k=0;k<13;k++){
        const y=deck+1.566+2.935*k;
        const uv=art.window[Math.floor(random()*8)];
        face(x,y,.166,w1,2.665,[uv[0],uv[1]+uv[3]/3,uv[2],uv[3]/3],0xdadddf);
        if(j===0)box(w/2,y+1.468,.104,w,.028,.013,0x5e271d);
      }
      for(const s of [-1,1])box(x+s*(w1/2+.108),deck+height*.462,.184,.118,height*.927,.198,rust);
    }
    if(narrow)face(i===3?w-3.76:3.67,h-2,.235,2.64,3.66,art.stacked);
    else label('N O V O T E L',w-7.98,h-1.67,.257,12.61,1.67,white,false);
    box(w/2,h,.06,w+.28,.23,.67,0x5e3025);
  });
  around(ground,(w,i)=>{
    box(w/2,deck/2,-.29,w,deck,.56,i===5?bronze:rust);
    const n=Math.max(1,Math.round(w/1.63));
    if(i!==4)for(let j=0;j<n;j++){
      const u=(j+.5)*w/n;
      if((i===5&&j<n*.45)||(i===0&&j>=n-5)){
        box(u,5.43,.034,w/n-.015,10.78,.099,bronze);
        continue;
      }
      face(u,deck*.5,.014,w/n-.075,deck-.22,art.window[j%7],0x9eb3bb);
      box(u-w/n/2,deck/2,.11,i===2?.224:.088,deck,.187,i===2?rust:ink);
    }
    if(i===5||i===2){
      const u=i===5?w*.687:w*.43;
      box(u,3.58,.169,6.39,.97,.404,ink);
      label(i===5?'NOVOTEL':'KENSINGTON',u,3.57,.409,5.23,.78,white,false);
      entrance(u,.29,4.82);
    }
  });
  orient(axis);
  box(l/2,h+1.07,8.76,27.67,2.14,8.73,0x666663);
  for(let i=0;i<8;i++)box(9+3.53*i,h+2.32,8.76,3.22,.43,8.05,0x96948d);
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
  root.add(paddingtonStreet(T,buildings,materials),crownPlace(T,data,buildings));
  return root;
}
