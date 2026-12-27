import {exterior} from './exterior.js';
import {reflectPanes,clearGlass} from './glazing.js';
import {sportsFront,poolFront,poolSetback,hallStart,roofHeight,door,tower} from './sports-plan.js';
import {sportsArt} from './sports-art.js';
import {courtside} from './sports-court.js';

const pi=Math.PI,white=0xf0eee5,silver=0xc5c9cc,frame=0xe0e0da,steel=0x7b8389,ink=0x303944;
const sides=[-1,1],end=sportsFront.len,depth=46.26;

function entrance(T,m,tiles){
  const {box,face,rod,local,arc,obstacle,glass,solid,post}=m;
  const sheet=new T.PlaneGeometry(),clear=clearGlass(T,.33,.79);
  // Five courses of aluminium cassettes over a glazed screen. The reveal
  // behind the vestibule stays dark enough to read the two sets of doors.
  const l=tower+1.89,r=84.91,span=r-l,unit=span/8;
  box((l+r)/2,6.164,-.053,span,6.31,.27,0x45484a);
  for(let i=0;i<8;i++)for(let j=0;j<5;j++)
    box(l+(i+.5)*unit,3.17+(j+.5)*1.237,.127,unit-.024,1.217,.168,(i+j)%4?0xdfe5ea:0xdce2e7,m.metal);
  box(73.16,3.148,.081,21.67,.067,.287,steel);
  // Behind the sliding doors, a short section of the lit foyer is visible
  // from the walk. The glazed threshold remains the building boundary.
  box(73.76,1.55,-4.29,23.56,3.24,.12,0x4a4a46);
  box(73.76,.021,-2.09,23.56,.047,4.33,0x646261);
  box(73.76,3.093,-2.1,23.56,.112,4.39,0x70706a);
  box(84.88,1.556,-2.1,.14,3.2,4.39,ink);
  for(const x of [63.93,68.91,74.12,79.46,84.43]){
    post(x,1.576,-.563,.169,3.1,0xb2afa3);
    box(x-.37,2.921,-1.99,1.716,.054,.292,0xffffe7);
    box(x+.75,2.9,-3.62,1.45,.057,.241,0xffebc8);
  }
  for(let j=0;j<3;j++){
    const x=65.37+1.16*j;
    box(x,.968,-2.56,.24,1.067,.78,steel);
    box(x,1.532,-2.56,.253,.087,.814,ink);
    box(x,1.587,-2.252,.097,.027,.081,0x2cc591);
    for(let i=0;i<6;i++)box(x+.437,.686+i*.121,-2.546,.683,.025,.074,steel);
  }
  box(70.48,1.243,-4.193,2.29,2.465,.06,0x282c32);
  for(const x of [69.39,70.48,71.57])box(x,1.218,-4.148,.076,2.436,.077,steel);
  box(74.32,.579,-2.987,4.51,1.155,1.094,0x856649);
  box(74.32,1.185,-2.987,4.67,.06,1.159,frame);
  for(const x of [73.38,75.29]){
    box(x,1.307,-2.99,.07,.26,.07,steel);box(x,1.587,-2.94,.647,.409,.066,ink);
  }
  for(let j=0;j<4;j++){
    const x=78.05+j*1.331;
    for(const s of sides)box(x+s*.589,.684,-.659,.054,1.337,.495,silver);
    for(const y of [.18,.68,1.182]){
      box(x,y,-.61,1.18,.041,.569,steel);
      for(let i=0;i<4;i++)box(x-.444+i*.29,y+.121,-.524,.248,.207,.239,[0x453d35,0x1f3857,0x768880,0x9c824a][(i+j)%4]);
    }
  }
  const glazing=clearGlass(T,.24,1.07);
  for(let i=0;i<16;i++){
    const x=l+(i+.5)*span/16;
    solid(sheet,x,1.578,.091,span/16,3.106,1,white,glazing,[0,0,1,1]);
    box(x-span/32,1.596,.18,.045,3.15,.096,silver);
    if(x>72){
      box(x,2.331,.059,span/16-.04,1.566,.027,0x103479);
      box(x,1.535,.171,span/16,.052,.084,silver);
      if(i%2===0)face(x,1.809,.183,.417,.144,tiles.poster);
    }else{
      box(x,2.64,.147,span/16,.081,.114,white);
      box(x,1.35,.141,span/16,.043,.083,frame);
      box(x,2.93,.126,.79,.029,.03,0xbab7a6);
    }
  }
  for(const x of [65,66.27,69.93,71.11]){
    box(x,1.29,.213,.074,2.565,.093,frame);
    box(x+.053,1.23,.298,.027,.73,.054,steel);
  }
  box(73.63,.112,.135,20.15,.151,.159,steel);
  local(door,0,0,()=>{
    box(0,.042,1.325,3.08,.052,2.369,steel);box(0,.076,1.268,2.79,.019,2.217,ink);
    box(0,2.991,1.326,3.16,.326,2.522,white);
    box(0,2.81,1.309,3.12,.064,2.483,steel);
    box(0,2.645,2.46,3.043,.313,.158,white);
    face(0,2.65,2.546,1.569,.237,tiles.entrance);
    box(0,3.144,2.593,.366,.073,.13,silver);
    box(0,2.458,2.54,.186,.079,.102,ink);
    for(const s of sides){
      for(const z of [.295,1.325,2.448])box(s*1.45,1.435,z,.122,2.82,.129,frame);
      for(const y of [.131,1.302,2.57])box(1.45*s,y,1.306,.12,.079,2.296,frame);
      local(1.452*s,1.365,s*pi/2,()=>solid(sheet,0,1.467,0,2.19,2.63,1,white,clear,[0,0,1,1]));
      for(const x of [s*.021,s*.946,s*1.374])box(x,1.28,2.45,.067,2.469,.09,frame);
      for(const y of [.129,2.39])box(s*.692,y,2.451,1.377,.105,.097,frame);
      solid(sheet,s*.699,1.276,2.446,1.386,2.352,1,white,clear,[0,0,1,1]);
      box(s*.685,1.268,2.489,1.329,.043,.017,frame);
      for(let j=0;j<5;j++)box((.17+j*.171)*s,1.432,2.499,.036,.036,.009,white);
      obstacle(1.441*s,1.307,.138,2.41,2.99);
    }
    face(-1.19,1.752,2.514,.297,.379,tiles.hours);
    box(-1.185,1.18,2.537,.183,.218,.089,ink);
    box(-1.185,1.23,2.586,.094,.027,.012,0x84c67e);
    obstacle(0,2.444,2.96,.136,2.99);
  });
  for(const [t,y,w,h] of [[tiles.name,6.25,6.12,1.001],[tiles.centre,3.816,5.875,.434]]){
    face(77.68+.018,y-.036,.218,w,h,t,0x717475);face(77.68,y,.251,w,h,t);
  }
  // Wrapped stair drum with a full-height strip light. Separate narrow
  // colliders follow the curve so the player can pass on the outside.
  const z=2.16,R=1.91;
  box(tower,4.76,1.04,3.79,9.58,2.29,0x848c92);
  post(tower,4.817,z,R-.055,9.634,ink);
  obstacle(tower,1.125,3.823,2.41,9.67);
  for(let j=0;j<8;j++){
    const y=.128+j*1.196;
    arc(tower,z,R,pi/2,y,y+1.173,.11,0xd4dce6,m.metal,null,40);
    for(const s of sides)box(tower+s*1.862,y+.584,1.07,.094,1.171,2.175,0xd4dce6,m.metal);
  }
  post(tower,9.696,z,R+.052,.091,frame);post(tower,9.75,z,R-.138,.055,0x858789);
  for(let i=-5;i<=5;i++){
    const t=i*pi/11;
    local(tower+Math.sin(t)*1.02,z+Math.cos(t)*1.02,t,()=>obstacle(0,0,.55,1.798,9.73));
  }
  box(tower,6.397,4.065,.579,6.363,.082,ink);
  glass(tower,6.4,4.116,.476,6.253,0x1e3346);
  for(const y of [3.25,4.9,6.46,8.02,9.53])box(tower,y,4.131,.527,.056,.041,steel);
  for(const x of [52.77,55.08,57.39,59.033]){
    const width=x===59.033?1.01:2.31;
    for(let j=0;j<5;j++)box(x,3.79+j*1.237,.146,width-.021,1.216,.16,0xdfe5ea,m.metal);
    glass(x,1.559,.139,width,3.094,0x3d5256);
    box(x-width*.5,1.593,.213,.061,3.171,.093,white);
    box(x,2.64,.204,width,.078,.079,white);
  }
  for(const x of [53.66,58.56,64.97,83.44]){
    rod(x,3.34,.21,x,3.43,.48,.019,ink);
    box(x,3.47,.475,.261,.139,.085,steel);
    box(x,3.444,.524,.213,.083,.014,0xfff7d1);
  }
}

function hall(T,m){
  const {box,piece,rod,post,profile,obstacle,local,solid}=m;
  const mid=(hallStart+end)/2,w=end-hallStart;
  const pts=Array.from({length:49},(_,i)=>{
    const x=hallStart+w*i/48;return [x,roofHeight(x)];
  });
  // On the Mulberry Court side the steel feet stand proud of the cladding.
  const recess=1.44;
  box(mid,4.57,(recess-depth-4.434)/2,w,9.46,depth-4.434-recess,0x656971);
  local(mid,-depth+recess,pi,()=>{
    for(let j=0;j<22;j++){
      const x=(j-10.5)*w/22;
      box(x,5.87,.033,w/22-.033,6.75,.084,j%2?0xb3b8b5:0xb9bdbc);
      box(x-w/44,5.88,.113,.062,6.8,.162,steel);
      box(x,1.261,.057,w/22-.019,2.53,.147,0xc0b8a7);
    }
    for(const y of [2.54,4.78,7.01,9.24])box(0,y,.103,w,.077,.118,steel);
    for(const s of sides){
      post(s*12.72,4.6,.264,.066,9.2,steel);
      box(s*7,1.128,.154,2.14,2.29,.113,ink);
      for(const t of sides){
        box(s*7+t*.504,1.116,.223,.982,2.19,.062,0x596568);
        box(s*7+t*.504,1.068,.296,.831,.052,.071,white);
      }
      box(s*7,2.44,.217,.449,.129,.164,white);
      box(s*2.43,1.48,.155,2.87,1.29,.117,ink);
      for(let j=0;j<10;j++)box(s*2.43,.919+j*.122,.24,2.78,.076,.069,steel);
    }
  });
  box(mid,6.18,-2.227,w,6.24,4.45,0xbfc4c5);
  box(57,1.421,-2.227,11.6,3.32,4.45,ink);
  box(85.57,1.421,-2.227,1.283,3.32,4.45,silver);
  box(end-.661,6.294,.065,1.332,6.28,.177,silver);
  for(let j=0;j<5;j++)box(end-.67,3.79+j*1.237,.169,1.329,1.213,.079,silver);
  // The concave suspended roof bears on two paired portal frames.
  profile([...pts,...pts.slice().reverse().map(([x,y])=>[x,y-.236])],-46.96,50.23,0xbab9b6);
  for(const z of [.012,-46.292]){
    profile([[hallStart,9.22],...pts.map(([x,y])=>[x,y-.215]),[end,9.22]],z-.054,.076,0x363e46);
    for(let i=0;i<18;i++){
      const x=hallStart+i*w/18;
      box(x,9.188+(roofHeight(x)-9.188)/2,z+.045,.063,roofHeight(x)-9.188,.07,ink);
    }
  }
  function beam(x,y,X,Y,z,h,d,col){
    piece((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+.009,h,d,col,Math.atan2(Y-y,X-x));
  }
  for(let i=0;i<48;i++){
    const [x,y]=pts[i],[X,Y]=pts[i+1];
    for(const z of [-46.99,3.27])beam(x,y-.054,X,Y-.054,z,.229,.166,frame);
    if(i%2===0)beam(x,y+.029,X,Y+.029,-21.9,.044,49.7,0xa8a8a3);
    if(i%3===0){
      const [u,v]=pts[i+3];
      rod(x,y-.283,.082,u,v-.283,3.132,.047,frame);
      rod(x,y-.283,3.132,u,v-.283,.082,.047,frame);
    }
  }
  for(let i=0;i<126;i++){
    const x=hallStart+(i+.5)*w/126;
    box(x,roofHeight(x)-.254,1.612,.075,.087,3.063,0x929395);
  }
  for(const z of [1.77,-45.65]){
    for(const y of [10.13,10.54])box(mid,y,z,5.93,.045,.045,steel);
    for(let i=-2;i<=2;i++)box(mid+i*1.46,10.093,z,.041,.912,.041,steel);
  }
  box(mid,9.709,-21.63,.178,.135,46.41,steel);
  for(const x of [hallStart,end])for(const z of [2.863,-45.32]){
    for(const s of sides){
      const a=x+s*(x===hallStart?2.898:3.253);
      for(const dz of [-.174,.174])beam(a,.169,x,12.065,z+dz,.342,.052,white);
      beam(a,.169,x,12.065,z,.082,.349,frame);
      box(a,.154,z,.489,.29,.525,ink);box(a,.459,z,.406,.46,.424,0x303339);
      obstacle(a,z,.442,.503,.84);
      obstacle(a-s*.302,z,.506,.409,2.01,.84);
    }
    for(const y of [4.74,8.07])box(x,y,z,(x===hallStart?5.79:6.45)*(1-y/12.11),.191,.349,white);
    box(x,12.08,z,.585,.21,.648,frame);
  }
  // Metal fins on the car-park side, with the ventilation grille and
  // open triangular end beyond the first inclined support.
  local(end,-depth/2,pi/2,()=>{
    const offset=y=>3.21-y*.266;
    for(let j=0;j<49;j++){
      const u=-21.7+j*.91;
      box(u,.008,2.416,.9,.027,4.826,j%4?0xa6a3a0:0xaca9a3);
    }
    for(let u=-20.9;u<20;u+=2.52){
      post(u,.429,3.65,.051,.831,steel);
      post(u,.76,3.65,.054,.059,white);
      obstacle(u,3.65,.121,.121,.844);
    }
    for(let i=0;i<57;i++){
      const y=1.46+i*.187;
      const left=y<4.42?-21.41:-26.12;
      box((left+22.89)/2,y,offset(y),22.89-left,.137,.239,i%2?0x919b9e:0x9ba3a5);
    }
    const brace=new T.BoxGeometry(),lean=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.atan(.266));
    for(let j=0;j<15;j++){
      const x=-21.17+j*3.12;
      solid(brace,x,6.626,offset(6.626)-.13,.114,10.44,.143,steel,undefined,null,lean);
    }
    box(11.46,3.07,2.56,10.42,3.31,.739,ink);
    for(let j=0;j<20;j++)box(11.46,1.58+j*.154,2.99,10.29,.107,.179,0x9ca4a6);
    for(const x of [6.28,8.87,11.46,14.05,16.64])box(x,3.079,3.026,.074,3.189,.081,steel);
    for(let j=0;j<29;j++){
      const x=-21.77+j*1.564;
      if(x<6||x>17)m.glass(x,.791,.065,1.51,1.52,0x23343d);
    }
  });
}

function pool(T,m,tiles){
  const {box,face,local,rod,post,solid,obstacle}=m;
  const H=13.73;
  const outline=[[0,0],[51.2,0],[51.2,-depth],[poolSetback,-depth]];
  m.slab(outline,H-.02,H+.24,0x968b7d);
  m.slab(outline,H+.095,.19,0x696c6c);
  for(const side of [0,-depth])local(25.6+(side?poolSetback/2:0),side,side?pi:0,()=>{
    if(side)m.matrix.scale(new T.Vector3(1-poolSetback/51.2,1,1));
    box(0,1.636,.047,51.21,3.41,.222,0xe0dacc);
    for(let j=0;j<32;j++)box((j-15.5)*1.6,8.41,.285,1.579,10.085,.823,j%2?0xb3a797:0xb7aa97);
    box(0,3.39,.39,51.2,.134,.791,0x81786e);
    box(0,13.535,.287,51.2,.294,.985,steel);
    for(let i=0;i<21;i++)post((i-10)*2.528,14.131,-.234,.029,1.126,steel);
    for(const y of [14.178,14.66])box(0,y,-.234,50.6,.043,.046,steel);
    if(side){
      face(13.43,4.55,.72,19.31,.697,tiles.question);
      box(0,.315,.168,51.2,.63,.094,0x766554);
      for(let j=0;j<16;j++){
        const x=(j-7.5)*3.2;
        box(x-1.59,1.67,.241,.108,3.34,.186,0xb1a290);
        if(j===2||j===8||j===13){
          box(x,1.24,.212,2.484,2.48,.14,ink);
          for(const s of sides){
            box(x+s*.59,1.21,.309,1.151,2.39,.082,0x514d43);
            box(x+s*.149,1.11,.381,.052,.311,.061,steel);
          }
        }else{
          box(x,1.895,.203,3.107,1.994,.127,0x685f55);
          for(let i=0;i<14;i++)box(x,1.001+i*.136,.291,3.07,.098,.063,0x8f8577);
        }
      }
    }
  });
  // Tensioned sports banners, cables, clips and wall grazers.
  for(const [i,tile] of [tiles.team,tiles.active,tiles.varsity].entries()){
    const x=8.16+i*16.06;
    box(x,8.46,.738,14.33,7.996,.054,0x434349);
    face(x,8.46,.796,14.29,7.959,tile);
    for(const s of sides){
      rod(x-7.44,8.46+4.315*s,.747,x+7.44,8.46+4.315*s,.747,.017,ink);
      rod(x+s*7.44,4.15,.747,x+s*7.44,12.77,.747,.017,ink);
      for(let k=-11;k<=11;k++)rod(x+k*.627,8.46+3.981*s,.794,x+k*.627+.214*s,8.46+4.315*s,.746,.01,ink);
      for(let k=-6;k<=6;k++)rod(x+7.135*s,8.46+k*.638,.794,x+7.44*s,8.46+k*.638+.19,.746,.011,ink);
      rod(x+s*4.91,13.21,.74,x+s*4.91,13.48,1.29,.036,steel);
      box(x+s*4.91,13.47,1.29,.478,.224,.154,ink);
    }
  }
  // Oxford Street has eight swept buttresses and three translucent bands.
  local(0,0,0,()=>{
    m.orient(poolFront);
    const depth=poolFront.len,w=depth/7,tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.atan(.203)),block=new T.BoxGeometry();
    box(w*3.5,1.732,.041,depth,3.58,.188,0xdedbd3);
    for(const edge of [0,depth])local(edge,0,pi/2,()=>{
      m.profile([[0,3.84],[-2.06,3.84],[-.244,12.53],[0,12.53]],0,.05,frame);
    });
    for(let j=0;j<8;j++){
      const x=.26+j*(depth-.52)/7;
      solid(block,x,6.38,1.455,.558,13.27,.636,frame,undefined,null,tilt);
      box(x,.255,2.68,.648,.573,.844,ink);
      obstacle(x,2.55,.665,1.131,2.256);
    }
    for(let j=0;j<3;j++){
      const y=5.318+j*2.883,z=2.764-y*.203;
      solid(block,depth/2,y,z,depth,2.941,.165,0x91a5b2,undefined,null,tilt);
      for(let i=0;i<105;i++)solid(block,(i+.5)*depth/105,y,z+.109,.026,2.91,.029,0xc9cdcf,undefined,null,tilt);
      box(depth/2,y-1.424,z+.42,depth,.154,.245,steel);
    }
    box(depth/2,3.606,.98,depth,.579,2.126,frame);
    box(depth/2,13.081,.618,depth+.25,1.472,1.731,frame);
    box(depth/2,13.863,.623,depth+.25,.113,1.81,steel);
    for(const x of [6.71,15.49,31.2,39.75]){
      box(x,1.55,.17,2.67,3.12,.091,silver);
      for(let i=0;i<22;i++)box(x,.298+i*.122,.221,2.64,.05,.069,0x7f8387);
    }
  });
  // Screen at the step in roof level. Duct runs follow the aerial image.
  box(51.2,12.3,-23.13,.445,3.087,46.32,0x878681);
  for(const y of [14.14,14.64])box(50.82,y,-23.21,.052,.059,46,steel);
  for(let i=0;i<17;i++)box(50.82,14.16,-.34-i*2.86,.047,1.04,.05,steel);
  const ducts=[[[5,-25],[10,-25],[15,-31],[24,-31],[24,-37],[32,-37]],
    [[10,-25],[17,-17],[23,-17],[23,-9],[25,-9]],[[20,-17],[20,-12],[21,-12]],
    [[28,-18],[38,-18],[38,-11],[34,-11]],[[33,-18],[33,-14]],[[38,-18],[38,-39],[45,-39]],
    [[38,-28],[44,-28]],[[45,-18],[45,-7]],[[28,-26],[32,-26],[32,-34]]];
  for(const route of ducts)for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[u,v]=route[i],len=Math.hypot(x-u,z-v);
    local((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),()=>{
      box(0,14.41,0,len+1.19,1.17,1.286,silver);
      for(let k=0;k<len;k+=1.8)box(k-len/2,14.415,0,.064,1.204,1.316,0x979ea0);
    });
  }
  for(const [x,z,w,d,h] of [[26,-21.33,11,5,2.46],[30,-10,6.98,3.4,1.78],[24,-30,4.1,4.27,1.35],[6.9,-31.6,3,2.7,1.23],[35,-23.58,3.86,3.71,1.04]]){
    box(x,H+h/2,z,w,h,d,silver);box(x,H+h,z,w+.044,.116,d+.041,steel);
    for(let j=0;j<Math.floor(w/1.8);j++){
      const X=x-w/2+1+j*1.8;
      post(X,H+h+.126,z,.721,.241,frame);post(X,H+h+.256,z,.629,.033,ink);
      for(let k=-4;k<=4;k++)box(X,H+h+.286,z+k*.124,1.27,.045,.039,steel);
    }
  }
}

export function sportsCentre(T,buildings){
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  const panes=reflectPanes(new T.MeshLambertMaterial({vertexColors:true}),[],.41,1.43);
  const {tiles,decals}=sportsArt(T);
  const m=exterior(T,buildings,{paint,decals,panes});
  m.metal=reflectPanes(new T.MeshLambertMaterial({vertexColors:true}),[],.18,4.25);
  m.orient(sportsFront);
  pool(T,m,tiles);
  hall(T,m);
  entrance(T,m,tiles);
  m.finish('Sports and Fitness Centre · pool, hall and foyer');
  courtside(T,m,tiles);
  return m.root;
}
