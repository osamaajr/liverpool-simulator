import {aisle,apron,front,back,bridge,ramp,peach,kioskCourt,kioskKerb,kioskDrive,kioskTrees,
  kioskParking,kioskRow,kioskEnd} from './peach-plan.js';
import {axis} from './chatham-plan.js';
import {campusArt} from './campus-art.js';

// Keep the cladding in the same coordinate frame as the two extrusions
// in science-buildings. The north elevation follows the theatre rake.
function cladding(T,m,mat){
  m.orient(axis);
  const profile=[[0,4.04],[13.33,-.05],[15.33,-.05],[15.33,9.88],[0,9.88]];
  const shape=new T.Shape(profile.map(p=>new T.Vector2(...p)));
  const g=new T.ShapeGeometry(shape),{position:p,uv}=g.attributes;
  for(let j=0;j<p.count;j++)uv.setXY(j,p.getX(j)/15.33,(p.getY(j)+.05)/9.93);
  m.solid(g,-50.71,0,-31.824,1,1,1,0xffffff,mat.decals,mat.art.stone);
  m.local(-50.724,-31.66,-Math.PI/2,()=>{
    for(let i=0;i<2;i++)m.face(5.215+i*10.43,6.95,0,10.43,5.82,mat.art.stone);
    for(let j=0;j<8;j++){
      const u=1.304+2.607*j;
      m.box(u,3.817,-.521,1.07,.127,.194,0x55545a);
      m.box(u,3.751,-.521,.915,.019,.168,0xfff9de);
    }
  });
  m.orient(peach);
}

// The lane under the bridge stops at a dropped kerb. A strip of granite
// setts runs around the corner between the theatre and the parked cars.
function kioskApproach(m,mat,{patch,print,bollard}){
  const {box,post,face,local,obstacle}=m;
  const {west,east,start,pitch,count}=kioskRow;
  const {flags,asphalt,art}=mat;
  const kerb=0xbdb8ac,ochre=0xdab95c;
  const strip=(a,b,z,Z,h,tint)=>patch([[a,z],[b,z],[b,Z],[a,Z]],h,flags,tint);
  patch(kioskCourt,.026,flags,0xd9d7ce);
  patch([[kioskKerb,front],[west,front],[west,apron.z],[kioskKerb,apron.z]],.032,flags,0xb3b3af);
  strip(50.37,west,apron.z,kioskEnd,.034,0xebe1cb);
  for(let i=0;i<=count;i++){
    const z=start+i*pitch;
    strip(50.4,west,z-.098,z+.098,.041,0xaaa396);
  }
  // Carry the single yellow lines through the change in surfacing.
  for(const [x,z,X,Z] of [[apron.end,front+.24,west-.21,front+.24],
    [apron.end,apron.z-.24,kioskKerb,apron.z-.24],[west-.21,front+.24,west-.21,kioskEnd]]){
    box((x+X)/2,.049,(z+Z)/2,X-x+.071,.008,Z-z+.071,ochre);
  }
  box(kioskKerb,.026,(front+apron.z)/2,.22,.027,apron.z-front,kerb);
  box((west+apron.end)/2,.031,front,west-apron.end,.116,.164,kerb);
  box((50.37+apron.end)/2,.026,apron.z,50.37-apron.end,.057,.18,kerb);
  print(49.54,28.53,.33,.54,art.drain,.037);
  print(52.86,33.12,.31,.49,art.drain,.048);

  // Keep a full-width passing lane on the Chatham side of the row.
  patch(kioskDrive,.035,asphalt,0xf6f3eb);
  patch(kioskParking,.043,asphalt,0xd0ced0);
  const width=east-west,depth=kioskEnd-start;
  box(west,.049,start+depth/2,.128,.057,depth,kerb);
  for(let i=0;i<=count;i++)
    box((west+east)/2,.051,start+i*pitch,width-.19,.008,.075,0xe3dfce);
  for(const z of [start+.42,kioskEnd-.42])print(east+.24,z,.3,.46,art.drain,.05);
  // Flush drainage courses and the keep-clear hatch by the Hub ramp.
  strip(64.37,64.64,34.06,47.66,.04,0xb3b4ae);
  strip(east,64.64,47.46,47.68,.041,0xb3b4ae);
  box(69.11,.04,38.47,7.88,.012,.076,ochre);
  box(69.11,.04,40.55,7.88,.012,.076,ochre);
  for(const x of [65.17,73.05])box(x,.04,39.51,.076,.012,2.15,ochre);
  for(let i=0;i<4;i++)for(const side of [-1,1])
    local(66.155+i*1.97,39.51,side*Math.atan2(2.08,1.97),()=>box(0,.04,0,2.86,.012,.074,ochre));
  for(const [x,z] of kioskTrees){
    strip(x-.71,x+.71,z-.82,z+.82,.044,0xaaa797);
    box(x,.048,z,1.25,.027,1.43,0x494846);
    for(const s of [-1,1]){
      for(let i=-8;i<=8;i++)box(x+i*.069,.066,z+s*.405,.036,.018,.53,0x292d2e);
      box(x+s*.366,.066,z,.44,.018,.277,0x292d2e);
    }
  }
  // Low stainless posts at the cycle stands, clear of the kiosk shutter.
  for(const x of [50.94,52.69])bollard(x,47.06);
  local(56.44,31.66,Math.PI/2,()=>{
    post(0,1.085,0,.045,2.105,0x666d70);
    box(0,1.8,.065,.79,.68,.069,0x61696c);
    face(0,1.8,.103,.765,.656,art.permit);
    obstacle(0,0,.15,.15,2.14);
  });
}

export function northEntrance(T,m,mat,helpers){
  const {rail,bollard}=helpers;
  const {box,face,glass,post,obstacle,profile,local,rod,solid,overhang,label}=m;
  const iron=0x292f36,silver=0x9ea6a6,white=0xe2e3df,blue=0x162b62;
  const {x,half,start,landing,end}=bridge,uni=campusArt(T);
  cladding(T,m,mat);
  // The vehicle lane runs under the north footbridge. Keep the UV
  // coordinates in ground metres so paving and paint meet at each join.
  function plane(a,b,z,Z,y,Y,across,paint,tint){
    const g=new T.PlaneGeometry(b-a,Z-z).rotateX(-Math.PI/2).translate((a+b)/2,0,(z+Z)/2);
    const {position:p,uv}=g.attributes;
    for(let j=0;j<4;j++){
      const u=p.getX(j),v=p.getZ(j);
      p.setY(j,y+(Y-y)*(across?(u-a)/(b-a):(v-z)/(Z-z)));
      uv.setXY(j,u,-v);
    }
    g.computeVertexNormals();solid(g,0,0,0,1,1,1,tint,paint);
  }
  for(let i=1;i<aisle.length;i++){
    const [a,y]=aisle[i-1],[b,Y]=aisle[i];
    plane(a,b,front,back,y+.01,Y+.01,true,mat.asphalt,0xbec0c3);
    rod(a,y+.021,front+.24,b,Y+.021,front+.24,.028,0xdab95c);
    const curb=apron.z-.24;
    if(i===1){
      rod(a,y+.021,back-.26,b,Y+.021,back-.26,.028,0xdab95c);
      rod(b,Y+.021,back-.26,b,Y+.021,curb,.028,0xdab95c);
    }else rod(a,y+.021,curb,b,Y+.021,curb,.028,0xdab95c);
  }
  // The cycle shelter stays at pavement level.
  plane(apron.x,50.63,apron.z,36.01,.016,.016,true,mat.flags,0xd6d6d3);
  plane(apron.end,kioskKerb,front,apron.z,.017,.017,true,mat.asphalt,0xbec0c3);
  kioskApproach(m,mat,helpers);
  for(const [a,b,z] of [[7,apron.end,front],[7,apron.x,back],[apron.x,apron.end,apron.z]]){
    box((a+b)/2,-1.44,z,b-a,2.94,.16,0x67544c,mat.brick);
    box((a+b)/2,.043,z,b-a,.116,.212,0xaaa99e);
    obstacle((a+b)/2,z,b-a,.18,.096,-2.84);
  }
  box(apron.x,-1.395,(apron.z+back)/2,.17,2.85,back-apron.z,0x5d514c,mat.brick);
  obstacle(apron.x,(apron.z+back)/2,.17,back-apron.z,.049,-2.84);
  rail([apron.x,apron.z],[apron.end,apron.z],true);
  for(const [a,b] of [[7,x-half],[x+half,apron.end]]){
    rail([a,front],[b,front],true);
    box((a+b)/2,.078,front,b-a,.148,.237,silver);
    obstacle((a+b)/2,front,b-a,.23,1.19,-2.8);
  }
  const h=ramp(landing);
  plane(x-half,x+half,start,landing,ramp(start),h,false,mat.flags,0xc6cbd1);
  plane(x-half,x+half,landing,end,h,h,false,mat.flags,0xe9e8df);
  local(x,start,-Math.PI/2,()=>{
    profile([[0,-.19],[landing-start,h-.235],[end-start,h-.235],[end-start,h-.012],
      [landing-start,h-.012],[0,.01]],-half,2*half,0x92959a);
    obstacle((end-start)/2,0,end-start,2*half,0,-.21);
  });
  for(const s of [-1,1]){
    const u=x+s*half;
    for(const [a,b] of [[start,landing],[landing,end]]){
      const n=Math.ceil((b-a)/.14);
      for(let j=0;j<=n;j++){
        const z=a+(b-a)*j/n;
        box(u,ramp(z)+.565,z,.044,1.096,j%10?.021:.072,silver);
      }
      for(const y of [.114,1.096])rod(u,y+ramp(a),a,u,y+ramp(b),b,.036,silver);
      rod(u,.09+ramp(a),a,u,.09+ramp(b),b,.083,white);
    }
    obstacle(u,(start+end)/2,.094,end-start,1.48,-.12);
    bollard(u+s*.49,start+.05);
  }
  // Recessed service doors and lights below the projecting lobby.
  for(const u of [25.52,28.07,30.62,33.17]){
    box(u,-1.346,35.603,2.31,2.56,.15,iron);
    for(let i=0;i<16;i++)box(u,-2.47+.142*i,35.518,2.229,.133,.051,0x535960);
    box(u,-.139,35.44,.91,.074,.134,0xfff9d7);
    box(u,-.128,32.87,1.02,.061,.245,0xece0b8);
  }
  // White projecting entrance with clerestory, sidelights and a cobalt canopy.
  box(29.51,6.97,35.82,9.52,6.07,.37,0xbdbcb5);
  local(29.51,35.625,Math.PI,()=>face(0,7.18,0,9.51,5.43,mat.art.stone));
  box(29.51,2.102,33.32,9.48,4.397,4.62,white);
  box(29.51,4.403,33.33,9.72,.178,4.89,iron);
  obstacle(29.51,33.41,9.53,4.77,4.47,-.15);
  local(x,31.02,Math.PI,()=>{
    box(0,h+1.563,.034,5.09,3.168,.128,iron);
    solid(new T.PlaneGeometry(),0,h+1.54,.103,4.93,2.986,1,0xe2ebe5,uni.decals,uni.art.lobby);
    for(const s of [-1,1]){
      for(const [a,w] of [[.75,1.45],[1.99,.89]])glass(a*s,h+1.48,.132,w,2.918);
      for(const a of [1.52,2.49])box(a*s,h+1.54,.161,.071,3.081,.099,iron);
      for(const k of [.45,1.37,2.01])for(let j=0;j<4;j++)
        box((k-.34+j*.19)*s,h+1.36,.197,.051,.062,.018,white);
      box(s*2.28,3.74,.108,.237,.168,.215,iron);
      box(s*2.28,3.689,.206,.186,.041,.093,0xfff5cf);
      post(2.282*s,1.938,1.297,.062,3.26,blue);
      box(2.29*s,3.52,.67,.108,.13,1.37,blue);
    }
    box(0,1.664,.158,.061,2.73,.088,iron);
    box(0,3.097,.16,5.09,.121,.102,iron);
    box(0,3.601,.675,4.72,.111,1.355,0x305891);
    box(0,3.583,1.352,4.76,.149,.095,blue);
    for(let j=-2;j<=2;j++)box(j*.767,3.52,.662,.045,.06,1.28,blue);
    overhang(0,3.5,.203,4.7,.77);
    label('CHADWICK',-4.29,2.877,.052,2.02,.321,blue,false);
    label('BUILDING',-4.29,2.476,.052,1.893,.324,blue,false);
  });
  local(x-3.65,24.66,Math.PI,()=>{
    for(const s of [-1,1])post(.58*s,1.074,0,.041,2.15,silver);
    box(0,1.63,0,1.32,1.942,.093,silver);
    face(0,1.63,.057,1.28,1.89,mat.art.chad);
    obstacle(0,0,1.32,.13,2.59);
  });
}
