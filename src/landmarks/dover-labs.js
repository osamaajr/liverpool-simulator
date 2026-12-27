import {museum,annexe} from './dover-plan.js';

// The 1873 medical museum is a separate, much lower volume. Coordinates
// follow the survey outline in quad.js. Local +z points out of each wall.
export function doverLabs(T,{align,box,add,lights,glazed,blocker,mass,band,nameplate}){
  const lead=0x515358,iron=0x27272d,ivory=0xe5e4d7,ash=0x9d8c74,trim=0xae573b;
  const [sw,nw,ne,se]=museum;
  const width=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function rod(a,b,r,c){
    const start=new T.Vector3(...a),v=new T.Vector3(...b).sub(start);
    const g=new T.CylinderGeometry(r,r,v.length(),8);
    const mid=start.addScaledVector(v,.5);
    add(g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
      .translate(mid.x,mid.y,mid.z),c);
  }
  function pipe(x,h,z=.23){
    box(x,h/2,z,.124,h,.131,0x373335);
    for(let y=.92;y<h;y+=3.51)box(x,y,z,.198,.09,.183,lead);
  }
  // Ashlar on the two public faces. The street pediment is segmental,
  // the one overlooking the lawn has a straight triangular profile.
  function museumStone(w,north){
    const x=w/2,y=3.29;
    box(x,3.18,.031,w,6.36,.142,0x665846);
    for(let j=0;j<13;j++){
      const n=Math.round(w/1.22),off=j%2*.5;
      for(let k=0;k<n+off;k++){
        const a=Math.max(k-off,0),b=Math.min(k+1-off,n);
        const col=[0x635748,0x51463f,0x393539,0x403b3b,0x746552,0x5d5047][(j*7+k*5+j*k)%6];
        box((a+b)*x/n,.707+j*.421,.106,(b-a)*w/n-.014,.407,.048,j<2?0x9f8d72:col);
      }
    }
    for(const [h,k,z,c] of [[.23,.46,.25,0x7d705d],[.54,.17,.28,ash],[.68,.1,.22,ash],
      [5.42,.15,.25,ash],[5.83,.51,.28,0x726757],[6.11,.13,.36,ash],[6.25,.18,.43,0x786858],[6.5,.33,.23,0x5a5148]])
      box(x,h,.06,w+.26,k,z*2,c);
    for(const p of [.22,w-.22]){
      box(p,3.07,.179,.48,4.9,.192,0x857562);
      for(const h of [.81,5.15,5.32])box(p,h,.237,.616,.125,.225,ash);
      box(p,5.03,.212,.532,.095,.208,0x564c41);
    }
    box(x,y,.146,1.47,2.83,.079,0x302b29);
    lights(x,4.14,1.14,.621,.192,7,0x536778);
    for(let j=0;j<5;j++)box(x,2.14+j*.376,.199,1.13,.367,.067,j===4?ash:0xb4a389);
    for(const s of [-1,1]){
      box(x+s*.65,y,.23,.153,2.66,.23,0x9a8871);
      box(x+s*.76,y,.294,.064,2.85,.17,0x756551);
      box(x+s*.577,y,.261,.056,2.71,.093,0xc0ab8a);
      box(x+s*.63,1.76,.265,.17,.29,.277,0x655a4e);
    }
    for(const h of [1.89,4.65,4.77])box(x,h,.257,1.91,.114,.38,ash);
    const n=north?12:2;
    const crown=t=>[x+t*1.065,4.86+(north?.39*(1-t*t):.366*(1-Math.abs(t)))];
    for(let j=0;j<n;j++){
      const [a,b]=crown(j*2/n-1),[c,d]=crown((j+1)*2/n-1);
      box((a+c)/2,(b+d)/2,.3,Math.hypot(c-a,d-b)+.026,.127,.411,0x928066,0,Math.atan2(d-b,c-a));
    }
  }
  const L=width(nw,sw),D=width(nw,ne);
  mass(museum.flat(),6.19,0x87513d,nw,sw,[0,1,2,3]);
  museumStone(5.16,false);
  const plaster=L-5.16;
  box(L-plaster/2,3.06,.081,plaster,6.12,.226,0xe5e1d5);
  box(L-plaster/2,6.08,.12,plaster,.154,.291,lead);
  box(L-plaster/2,.108,.174,plaster,.25,.114,0x827e74);
  // Recessed-looking paired doors, lintel, access pad and glass windbreak
  // with a slanting top edge and stainless-steel point fixings.
  const door=10.69;
  box(door,1.28,.221,3.21,2.56,.09,iron);
  lights(door,1.3,3.05,2.36,.271,7,0x71838b);
  for(const u of [-1.52,-.756,0,.756,1.52])box(door+u,1.27,.305,.054,2.48,.085,lead);
  for(const h of [.129,2.28,2.52])box(door,h,.319,3.21,.077,.099,lead);
  for(let i=-9;i<=9;i++)box(door+i*.148,1.18,.332,.045,.045,.023,ivory);
  box(door,2.575,.646,3.34,.128,1.02,lead);
  box(door-1.709,1.122,.244,.155,.29,.095,iron);
  box(door-1.709,1.169,.298,.08,.036,.024,0x69be93);
  box(door,.036,.75,3.32,.072,1.29,0x534e4a);
  const wind=new T.Shape();
  wind.moveTo(5.22,.07);wind.lineTo(8.46,.07);wind.lineTo(8.46,3.48);wind.lineTo(5.22,.43);
  add(new T.ShapeGeometry(wind).translate(0,0,1.02),0x99d8bc,'clear');
  rod([5.22,.43,1.02],[8.46,3.48,1.02],.029,lead);
  box(6.84,.081,1.019,3.24,.081,.095,lead);
  blocker(6.84,1.019,3.24,.078,3.47);
  for(let j=0;j<3;j++){
    const x=8.465+j*1.55;
    add(new T.PlaneGeometry(1.546,3.386).translate(x+.775,1.774,1.02),0x9dcdb9,'clear');
    for(const h of [.18,2.55,3.385])box(x+.055,h,1.029,.08,.078,.066,lead);
    box(x,1.792,1.021,.03,3.413,.049,0x667770);
  }
  box(10.79,3.477,1.025,4.716,.048,.076,lead);
  for(const x of [8.46,10.02,11.57,13.1]){
    box(x,1.77,1.02,.059,3.41,.058,lead);
    rod([x,3.46,1.02],[x-.57,3.48,.18],.022,lead);
  }
  nameplate('SCHOOL OF VETERINARY SCIENCE',10.71,4.243,4.72,.213,'#20232e',.298);
  align(ne,nw);
  museumStone(D,true);
  align(se,ne);
  band(5.98,.157,.211,ash);
  pipe(1.28,6.11);

  // Four slopes share the same hip edges. Lay each course from the
  // eaves towards the ridge, with a glazed skirt over the west entrance.
  align(nw,sw);
  const a=[-.16,6.125,.22],b=[L+.11,6.125,.22],c=[L+.11,6.125,-D-.19],d=[-.16,6.125,-D-.19];
  const p=[3.82,9.48,-D/2],q=[L-3.82,9.48,-D/2];
  function slope(start,end,left,right){
    const mix=(u,v,t)=>u.map((e,i)=>e+(v[i]-e)*t);
    const vertices=left===right?[start,end,right]:[start,end,right,start,right,left];
    const g=new T.BufferGeometry().setFromPoints(vertices.map(v=>new T.Vector3(...v)));
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(vertices.length*2),2));
    g.computeVertexNormals();add(g,0x45474c);
    for(let j=1;j<29;j++)rod(mix(start,left,j/29),mix(end,right,j/29),.014,0x5a5c5e);
    rod(start,left,.077,0x77746c);
    rod(start,end,.071,lead);
  }
  slope(a,b,p,q);slope(b,c,q,q);slope(c,d,q,p);slope(d,a,p,p);
  rod(p,q,.096,0x84817a);
  const angle=Math.atan2(-D/2-.22,9.48-6.125);
  for(let j=0;j<11;j++){
    const x=5.39+j*.65;
    glazed(new T.PlaneGeometry(.638,1.38).rotateX(angle).translate(x,6.55,-.38),7,j%3?0x86abbc:0xabc1c7);
    box(x-.321,6.57,-.38,.044,1.45,.072,0xaaa9a1,angle);
  }
  box(8.62,6.931,-.957,7.18,.08,.119,lead);
  for(const x of [5.48,8.34]){
    add(new T.CylinderGeometry(.276,.297,1.51,14).translate(x,9.51,-4.51),iron);
    add(new T.CylinderGeometry(.421,.427,.217,14).translate(x,10.137,-4.51),0x19191c);
    add(new T.ConeGeometry(.448,.37,14).translate(x,10.425,-4.51),iron);
  }
  const [,,end,turn,inner,heel]=annexe;
  mass(annexe.flat(),4.32,0x86503d,heel,inner,[0,1,2,3,4,5,6]);
  box(3.81,4.343,-1.79,7.88,.121,3.62,0x6e6d69);
  for(let j=0;j<11;j++)box(.32+j*.69,4.414,-1.79,.036,.048,3.6,0x96938e);
  // Short roof leg tucked into the corner between the lab and museum.
  align(end,ne);
  box(5.59,4.36,-2.76,11.23,.116,5.64,0x6e6d69);
  for(let j=0;j<16;j++)box(.32+j*.704,4.43,-2.76,.035,.047,5.55,0x96938e);
  for(const [u,v,n] of [[end,ne,4],[turn,end,2],[inner,turn,3],[heel,inner,3]]){
    align(u,v);
    const w=width(u,v);
    band(.35,.62,.128,0x53433c);band(4.13,.221,.141,ash);band(4.46,.121,.184,lead);
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n;
      box(x,2.32,.052,1.928,2.16,.129,0x512f26);
      lights(x,2.32,1.704,1.93,.132,7,0x9dacb4);
      for(const t of [-1,0,1])box(x+t*.844,2.32,.155,.067,1.994,.071,ivory);
      for(const y of [1.35,2.79,3.29])box(x,y,.155,1.75,.067,.071,ivory);
      box(x,1.215,.157,2.05,.156,.262,ash);
    }
    pipe(.21,4.43);
  }

  // External pipes feed the screened equipment in the light well.
  // The service fittings are kept inside the edges of the equipment pad.
  align([-15.1,-61.7],[-13.71,-61.58]);
  box(.699,2.163,.028,1.462,4.371,.124,0x87503a,0,0,true);
  for(const x of [.26,.74,1.186]){
    rod([x,.09,.29],[x,3.82,.29],.078,lead);
    rod([x,3.82,.29],[x,3.82,-.26],.078,lead);
    for(const y of [.87,2.954])box(x,y,.296,.229,.088,.214,0x9f9d94);
  }
  // The laboratory has broad, three-light industrial sashes below short
  // infill panels at roof level. The rear entrance replaces the middle
  // light in the second ground-floor bay on the west side.
  function sash(x,y,w,h,{arched=false,panel=false,entry=false,columns=3}={}){
    const top=y+h/2,bottom=y-h/2;
    box(x,y,.055,w+.39,h+.32,.111,0x5f3128);
    box(x,y,.104,w+.17,h+.12,.094,0x3a2a23);
    if(arched){
      const n=10;
      for(let j=0;j<n;j++){
        const t=(j+.5)*2/n-1;
        box(x+t*(w+.3)/2,top+.112-.173*t*t,.127,(w+.3)/n+.001,.313,.119,
          j%3?trim:0x9e4a34,0,-.68*t/(w+.3));
      }
    }else box(x,top+.135,.103,w+.36,.204,.16,trim);
    lights(x,y,w,h,.166,7,panel?0xc5c7c8:0xb8c9cf);
    const unit=w/columns;
    if(panel){
      for(const s of [-1,1])box(x+s*unit,y,.171,unit-.031,h,.047,0x9a9d9c);
    }
    for(let i=0;i<=columns;i++)box(x-w/2+unit*i,y,.199,.072,h+.108,.074,ivory);
    for(const v of [bottom,top,y+(panel?-.18:h*.166)])box(x,v,.203,w+.105,.077,.081,ivory);
    if(h>3.3){
      for(let j=0;j<columns;j++){
        const u=x+unit*(j+.5-columns/2);
        box(u,y-h*.169,.193,.029,h*.66,.048,ivory);
        box(u,y-h*.166,.193,unit,.053,.051,ivory);
      }
    }
    box(x,bottom-.122,.174,w+.317,.145,.254,panel?lead:0x9f5442);
    if(entry){
      box(x,1.225,.276,unit+.16,2.427,.112,ivory);
      box(x,1.217,.339,unit,2.312,.043,0x23262d);
      lights(x,1.866,unit-.097,.877,.368,7,0x505b67);
      box(x+.36,1.064,.386,.048,.381,.048,ash);
      box(x,.071,.415,unit+.29,.118,.527,0x76736d);
    }
  }
  function lab(a,b,n,h,west=false,entry=-1){
    align(a,b);
    const w=width(a,b),step=(w-.55)/n,span=step*.736;
    box(w/2,h/2,.009,w,h,.036,west?0x754a3c:0x874837,0,0,true);
    band(.244,.48,.082,0x5f4f48);band(h-.127,.261,.218,0x79716b);
    band(h-2.94,.153,.151,0x6e392c);band(h-3.146,.128,.125,trim);
    for(let i=0;i<n;i++){
      const x=.275+(i+.5)*step;
      sash(x,west?2.08:2.42,span,west?2.16:2.76,{arched:true,entry:i===entry});
      sash(x,h-6.013,span,4.367,{arched:true});
      sash(x,h-1.528,span,1.547,{panel:true});
      if(i===entry){
        box(x-1.18,3.962,.224,.391,.28,.329,lead);
        box(x-1.18,3.962,.392,.314,.19,.022,ivory);
      }
    }
    for(const x of [.23,.274+step*Math.floor(n/2),w-.23])pipe(x,h-.18,.29);
    if(west){
      // Plinth, bin and rail around the parapet in the rear elevation.
      box(3.038,.115,.851,5.57,.221,1.478,0x7c7970);
      box(3.038,.232,1.573,5.58,.064,.133,0x9f9b90);
      box(3.19,.677,.783,.623,.875,.561,0x335e52);
      box(3.19,1.145,.783,.699,.153,.621,0x237663);
      box(3.19,1.079,1.104,.384,.091,.027,iron);
      blocker(3.038,.851,5.57,1.478,.269);
      blocker(3.19,.783,.63,.593,1.223);
      for(const y of [h+.341,h+.888])box(w/2,y,-.23,w,.048,.048,iron);
      for(let j=0;j<=11;j++)box(.18+j*(w-.36)/11,h+.397,-.23,.051,.993,.051,iron);
    }
  }
  // Extend only the flat laboratory range. Keep the ridge of the
  // quadrangle-facing pitched range and its historic gables untouched.
  const west=[-30.4,-62.9],south=[-32.1,-41.4],east=[-15.1,-61.7],back=[-16.6,-39.7];
  lab(west,south,4,15.18,true,1);
  box(10.82,13.56,-7.624,21.59,3.12,15.23,0x824333,0,0,true);
  box(10.83,15.191,-7.64,21.68,.141,15.327,0x797978);
  // Recessed flat roof behind the pale coping, with the short raised
  // return visible above the last pair of windows from the garden.
  box(10.83,15.281,-7.64,20.92,.067,14.63,0x626366);
  for(let j=1;j<7;j++)box(j*3.035,15.322,-7.649,.05,.038,14.64,0x717175);
  box(16.09,15.97,-10.34,7.29,1.42,6.32,0x71473b,0,0,true);
  box(16.09,16.71,-10.34,7.51,.129,6.5,0x55565b);
  for(let j=0;j<6;j++){
    box(13.18+j*1.148,16.022,-7.147,1.14,1.227,.107,lead);
    lights(13.18+j*1.148,16.022,1.065,1.115,-7.081,7,0xb8c3c3);
  }
  for(const x of [.095,21.557]){
    box(x,15.29,-7.64,.186,.247,15.26,0x716b66);
    for(const y of [15.521,16.068])box(x,y,-7.62,.051,.048,14.82,iron);
    for(let j=0;j<=8;j++)box(x,15.671,-.223-j*1.846,.056,.902,.056,iron);
  }
  for(const z of [-.08,-15.2])box(10.81,15.29,z,21.63,.247,.179,0x716b66);
  lab(back,east,5,15.18);
  box(17.52,.119,1.53,6.23,.196,3.13,0x888580);
  blocker(17.52,1.61,6.23,3,1.89);
  for(const x of [15.48,17.51,19.54]){
    box(x,.942,1.765,1.831,1.462,1.581,0x939a97);
    box(x,1.685,1.765,1.906,.138,1.64,0xb3b3ab);
    add(new T.CylinderGeometry(.614,.614,.069,20).translate(x,1.777,1.766),0x393f43);
    for(let j=-4;j<=4;j++)box(x,1.827,1.766+j*.12,2*Math.sqrt(.36-j*j*.0144),.036,.033,0x939697);
    for(let j=0;j<9;j++)box(x,.386+j*.14,2.569,1.658,.074,.07,lead);
    rod([x,.69,.98],[x,.69,.08],.069,lead);
  }
  for(const y of [.66,1.24])box(17.52,y,3.016,6.238,.049,.048,iron);
  for(let j=0;j<=5;j++)box(14.43+1.235*j,.731,3.016,.058,1.077,.058,iron);
  align(east,west);
  box(7.66,13.606,-.028,15.37,3.013,.121,0x813f31,0,0,true);
  band(15.125,.315,.149,lead);
  for(let i=0;i<4;i++){
    const x=1.976+i*3.786;
    sash(x,13.642,2.83,1.48,{panel:true});
    if(i===0||i===3)sash(x,9.012,1.63,3.27,{arched:true,columns:2});
  }
  // Johnston faces the service court. Paired downpipes mark the changes
  // of direction between the long sides and the shorter north end.
  lab([9.4,-63.5],[-4.6,-61.9],4,14.89,false,1);
  lab([11.9,-39],[9.4,-63.5],6,14.89,false,4);
  lab([-4.6,-61.9],[-1.3,-31.8],7,14.89,false,2);
  // The two facades meet under a continuous metal gutter at the head of the court.
  align([9.4,-63.5],[-4.6,-61.9]);
  for(const y of [4.664,4.852]){
    rod([.08,y,.374],[13.956,y,.374],.054,lead);
    for(let j=0;j<7;j++)box(.375+j*2.187,y,.269,.06,.146,.288,0x706e67);
  }
  // George Holt's west return has three full storeys, unlike Johnston.
  const start=[15.6,-61.1],stop=[18.3,-33.8],w=width(start,stop);
  align(start,stop);
  band(.28,.54,.105,0x5e4641);
  for(const y of [5.13,10.46,15.83,16.26])band(y,.159,.175,y===16.26?lead:trim);
  for(let i=0;i<8;i++){
    const x=(i+.5)*w/8;
    for(const y of [2.78,7.91,13.19])
      sash(x,y,2.022,3.61,{arched:y<4,entry:i===1&&y<4});
  }
  for(const x of [.25,w*.5,w-.25])pipe(x,16.26);
}
