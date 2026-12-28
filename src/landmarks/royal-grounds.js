import {line} from './exterior.js';
import {bicycle} from './bicycle.js';
import {buildCar,rollingCabin} from '../car-cabin.js';
import {derby,yaw,serviceCourt} from './west-derby-plan.js';
import {drive,verge,island,northKerb,inner,beds,streetTrees,cabins,cabinDepth,cabinCentre} from './royal-plan.js';
import {rng} from '../geom.js';

const blue=0x0964a7,yellow=0xe0b850,white=0xe9e8df,black=0x2e343d,kerb=0xb4ada0;
export function forecourt(T,m,mat,heightAt){
  const {orient,matrix,post,box,solid,face,obstacle,rod}=m;
  const plane=new T.PlaneGeometry(),leaf=new T.IcosahedronGeometry(1,0),r=rng(327);
  const g=mat.canvas(512,512);g.fillStyle='#c8c5bd';g.fillRect(0,0,512,512);
  for(let j=0;j<12;j++)for(let k=-1;k<8;k++){
    const c=199+Math.floor(r()*29);
    g.fillStyle='rgb('+[c,c-2,c-7]+')';g.fillRect((k+.5*(j%2))*64,j*512/12,63.12,41.86);
  }
  const flags=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});flags.userData.uv=true;
  function at(x,z,angle=0){
    const y=heightAt(x,z);
    matrix.makeRotationY(angle).setPosition(x,y,z);
    return y;
  }
  function strip(a,b,w){
    const f=line(a,b),p=f.len;
    return [f.xy(0,w/2),f.xy(p,w/2),f.xy(p,-w/2),f.xy(0,-w/2)];
  }
  // Subdivide the curved taxi loop and pale flags finely enough to sit
  // on the sloping approach. Long single triangles would cut the hill.
  function patch(poly,dy,col,material=mat.paint){
    const p=[],uv=[];
    function tri(a,b,c){
      if(Math.hypot(a[0]-b[0],a[1]-b[1])>3.7||Math.hypot(b[0]-c[0],b[1]-c[1])>3.7||Math.hypot(a[0]-c[0],a[1]-c[1])>3.7){
        const [ab,bc,ca]=[[a,b],[b,c],[c,a]].map(([x,y])=>[(x[0]+y[0])/2,(x[1]+y[1])/2]);
        tri(a,ab,ca);tri(ab,b,bc);tri(ca,bc,c);tri(ab,bc,ca);return;
      }
      for(const [x,z] of [a,b,c]){
        const scale=material===mat.asphalt?1:.2;
        p.push(x,heightAt(x,z)+dy,z);uv.push((.93*x+.37*z)*scale,(-.37*x+.93*z)*scale);
      }
    }
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,-z)),[]))
      tri(poly[a],poly[b],poly[c]);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    matrix.identity();solid(geo,0,0,0,1,1,1,col,material);
  }
  function edge(poly,closed=false,colour=kerb,width=.15){
    for(let j=closed?0:1;j<poly.length;j++){
      const a=poly[j-1]??poly.at(-1),b=poly[j],f=line(a,b),n=Math.ceil(f.len/1.6);
      for(let k=0;k<n;k++){
        const w=f.len/n;at(...f.xy((k+.5)*w,0),f.angle);
        box(0,.098,0,w+.02,.105,width,colour);
      }
    }
  }
  // The pavement extends into the screened service yard at the link bridge.
  const roadSide=verge.slice(0,5);
  for(const [j,p] of roadSide.entries()){
    if(j===0)continue;
    const f=line(roadSide[j-1],p),w=f.len;
    const depth=j===2||j===3?23:13;
    patch([f.xy(-.04,.18),f.xy(w+.04,.18),f.xy(w+.27,-depth),f.xy(-.27,-depth)],.056+j*.002,0xf8f8f8,flags);
  }
  // One continuous surface from the dropped kerb to the link. The older
  // shelter and its line of posts occupied the same site as the new units.
  patch(serviceCourt,.094,0xe3e1e1,mat.asphalt);
  const paint=(a,b,w,col)=>patch(strip(derby(...a),derby(...b),w),.113,col);
  for(const u of [47.87,50.67,53.47]){
    paint([u,-10.84],[u,-16.51],.083,0xd1cdbf);
    paint([u-.31,-10.84],[u+.31,-10.84],.085,0xd1cdbf);
  }
  // Faded red cross-hatching on the old loading pad. End each diagonal
  // at the same four edges so it never spills onto the public footway.
  for(const s of [-1,1])for(let i=1;i<13;i++){
    const p=t=>[32+t,(s>0?-19.25:-27.25)-s*(i*1.6-t)];
    paint(p(Math.max(0,i*1.6-8)),p(Math.min(12.8,i*1.6)),.078,0x9e6058);
  }
  for(const d of [-19.25,-27.25])paint([32,d],[44.8,d],.083,0x9e6058);
  for(const u of [32,44.8])paint([u,-19.25],[u,-27.25],.083,0x9e6058);
  for(const u of [46.86,54.01]){
    const y=at(...derby(u,-16.66),yaw(u));
    box(0,.109,0,.27,.063,1.06,0x4b4b48);
    for(let j=-6;j<=6;j++)box(0,.147,j*.077,.245,.018,.023,0x858681);
    post(0,2.56,-.68,.057,5.14,0x999c9b);
    box(0,5.08,-.44,.23,.105,.61,0x7f8583);
    box(0,5.013,-.33,.2,.039,.32,0xfffae6);
    obstacle(0,-.68,.13,.13,y+5.14,y);
  }
  serviceUnits(m,heightAt);
  hospitalLink(m,heightAt);
  patch(drive,.091,0x53535a);
  patch(island,.114,0xf3f5f6,flags);
  edge(northKerb);edge(inner);
  for(let i=1;i<inner.length;i++){
    const f=line(inner[i-1],inner[i]);
    for(const d of [-.23,-.42])patch(strip(f.xy(0,d),f.xy(f.len,d),.081),.109,yellow);
  }
  for(const [i,p] of beds.entries()){
    patch(p,.142,0x645845);edge(p,true,0xa9a598,.169);
    const cx=p.reduce((s,a)=>s+a[0]/p.length,0),cz=p.reduce((s,a)=>s+a[1]/p.length,0);
    for(let j=0;j<p.length;j++){
      const f=line(p[j],p[(j+1)%p.length]);
      for(let x=.27;x<f.len;x+=.64){
        const [X,Z]=f.xy(x,0);
        at(.74*X+.26*cx,.74*Z+.26*cz);
        const h=.12+r()*(i===0?.4:.28);
        solid(leaf,0,.15+h*.71,0,.46,h,.38,[0x607137,0x788740,0x526934,0x8e8d46][j]);
        for(let j=0;j<3;j++)solid(leaf,.23*r(),h*1.534+.21,.18*r(),.064,.064,.064,r()<.41?0xdda991:0xd5ca96);
      }
    }
  }
  // Shared front edge for accessible parking. Two spaces, painted gables,
  // a centre island and a line of standing taxis approaching from the west.
  for(let j=0;j<3;j++)patch(strip([246.51,-179.04+j*2.51],[250.83,-177.53+j*2.51],.094),.094,white);
  function car(x,z,a,col,taxi=false,offset=.095){
    at(x,z,a);
    const e=matrix.elements;
    const rise=(dx,dz)=>(heightAt(x+dx,z+dz)-heightAt(x-dx,z-dz))*.5;
    e[1]=rise(e[0],e[2]);e[9]=rise(e[8],e[10]);
    if(!taxi)return m.parkCar(col,1,offset);
    m.parkVehicle({name:'taxi',length:2.21,width:.91,height:1.81,lift:offset,lights:[.637,.67]},parts=>{
      const {box}=parts;
      const cab=rollingCabin(parts.root,mat.paint),detail=buildCar(mat.paint,col,2,col%9);
      cab.load(detail);
      parts.root.userData.cabin=detail.layout;
      box(-.04,1.724,0,.83,.157,.26,black);
      box(-.04,1.741,0,.758,.121,.293,0xf4bf3c);
      for(const s of [-1,1])box(.06,.718,s*.881,1.21,.377,.022,col===0x322b45?0x78549f:0xe3d7b3);
      return state=>cab.steer(state.steer);
    });
  }
  car(216.8,-185.06,.55,0x36383c,true);
  car(221.9,-187.02,.27,0x252c33,true);
  car(227.08,-188.16,.127,0x36507b,true);
  car(235.17,-187.98,-.18,0xe0ac32,true);
  car(...derby(119.51,4.281),Math.PI+yaw(119.51),0x322b45,true,.024);
  car(...derby(130.11,4.252),Math.PI+yaw(130.11),0x24272b,true,.024);
  car(248.06,-177.08,-.347,0x3d5779);
  car(248.09,-174.52,-.347,0xb7b6b2);
  at(229.02,-186.55,.093);
  solid(plane,0,.123,0,3.81,.96,1,0xffffff,mat.decals,mat.tiles.taxi,
    new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2));
  for(let i=1;i<5;i++)patch(strip(northKerb[i],northKerb[i+1],.097),.106,yellow);
  for(const x of [240.8,241.03])patch(strip([x,-176.2],[x+1.1,-174.2],.108),.12,white);
  patch(strip([240.8,-176.2],[241.03,-176.2],.101),.122,white);
  for(const [x,z] of streetTrees){
    at(x,z,-.38);
    box(0,.054,0,1.21,.051,.91,0x54534d);
    for(const k of [-1,1]){
      box(0,.086,k*.424,1.205,.033,.077,0x909187);
      box(k*.568,.086,0,.078,.033,.81,0x909187);
    }
  }
  // Dark cylindrical bollards, steel planters, NHS signs and cycle stands.
  for(const [x,z] of [[225.86,-182.12],[242.84,-183.98],[204.1,-187.39],[265.1,-167.34]]){
    const y=at(x,z,-.36);
    if(x===204.1||x===265.1){
      box(0,.474,0,1.24,.79,1.24,0x605d56);
      box(0,.874,0,1.28,.087,1.28,0x8f8b7e);
      box(0,.924,0,1.18,.022,1.18,0x503d31);
      obstacle(0,0,1.28,1.28,y+.94,y-.16);
    }else{
      box(0,1.361,0,2.38,2.15,.129,blue);
      face(0,1.361,.076,2.34,2.12,mat.tiles.sign);
      for(const s of [-1,1])box(s*.97,.359,0,.11,.71,.116,0x767676);
      obstacle(0,0,2.39,.16,y+2.5,y-.11);
    }
  }
  // One pair of hoops by the western taxi entrance, then the long row
  // beyond the main doors. Keep the through path on the kerb side.
  const bike=bicycle(T,m);
  for(let j=-2;j<8;j++){
    const [x,z]=j<0?derby(91.33+1.83*j,-8.45):[263.53+1.561*j,-169.83+.63*j];
    const y=at(x,z,-.379);
    for(const s of [-1,1])post(s*.453,.506,0,.032,.879,0x929498);
    rod(-.452,.948,0,.452,.948,0,.037,0x929498);
    if(j===-2||j===1||j===5){
      m.local(0,.22,j===1?Math.PI:0,()=>bike(j===1?0x315a7d:0x353a3b));
      obstacle(0,.2,1.79,.579,y+1.09,y-.12);
    }else obstacle(0,0,.956,.083,y+.992,y-.12);
  }
  for(let i=0;i<6;i++){
    const y=at(278.61+1.956*i,-161.31+.79*i);
    post(0,.6,0,.093,1.09,black);post(0,1.056,0,.098,.058,0xccccbb);
    obstacle(0,0,.194,.194,y+1.17,y-.11);
  }
  m.finish('Royal Liverpool · taxi loop, ambulance link and approach',240);
}

// The September 2026 Crown Street view shows the short ends towards the
// kerb. Doors face one another across a single metal ramp and landing.
function serviceUnits(m,heightAt){
  const {matrix,orient,box,obstacle,post,rod,local}=m;
  const steel=0xa7adae,seam=0x9c9f9b,paint=0xe3e3db;
  const axis=line(derby(cabinCentre,-9.42),derby(cabinCentre,-17.87));
  const datum=heightAt(...derby(cabinCentre,cabinDepth)),deck=.49;
  for(const [i,u] of cabins.entries()){
    const side=i?-1:1;
    const [x,z]=derby(u,cabinDepth);
    matrix.makeRotationY(yaw(u)).setPosition(x,datum,z);
    box(0,.23,0,3.17,.54,5.87,0x535858);
    box(0,1.66,0,3.24,2.42,5.94,paint);
    box(0,2.91,0,3.38,.15,6.09,0xc3c6c4);
    box(0,3,0,3.25,.049,5.95,0xadb1ad);
    for(const s of [-1,1]){
      box(0,.434,2.982*s,3.26,.125,.069,steel);
      box(s*1.627,.434,0,.055,.125,5.96,steel);
      for(const k of [-1,1])box(s*1.606,1.643,k*2.951,.111,2.571,.12,0xbbbfbf);
      for(let j=-2;j<=2;j++)box(s*1.624,1.645,j*.971,.019,2.37,.022,seam);
      // A dark reveal and a lowered blind in the road-facing window.
      box(-.59,1.74,s*2.98,1.16,1.38,.087,0x858e8d);
      box(-.59,1.74,s*3.031,1.017,1.224,.036,0x547479);
      box(-.59,1.724,s*3.054,.95,1.123,.017,0xb3ccca);
      for(let j=0;j<9;j++)box(-.59,1.24+j*.12,s*3.066,.947,.013,.011,0x9db9ba);
      box(-.59,1.062,s*3.042,1.211,.07,.166,steel);
      box(.49,1.65,s*2.981,.024,2.36,.023,seam);
    }
    // Cabinet vents and rainwater outlet on the yard side.
    box(.973,.91,-2.988,.75,.53,.081,steel);
    for(let j=0;j<7;j++)box(.973,.725+.06*j,-3.038,.64,.026,.019,0x606965);
    post(1.438,1.54,-3.055,.052,2.71,steel);
    for(const h of [.664,2.561])box(1.438,h,-3.041,.14,.045,.17,0x747d7e);
    local(1.62*side,0,side*Math.PI/2,()=>{
      box(0,1.541,.022,1.144,2.19,.087,0x697071);
      box(0,1.537,.076,1.025,2.081,.04,white);
      box(.377,1.43,.129,.173,.049,.067,black);
      box(0,1.881,.108,.31,.331,.023,0xb32f23);
      for(let j=0;j<3;j++)box(0,1.947-j*.057,.125,.23,.019,.013,white);
    });
    obstacle(0,0,3.32,6.08,datum+3.03,datum-.22);
  }

  // Draw and walk on the same two spans. A single box across the ramp
  // would block its entrance even when the player is at ground level.
  orient(axis);matrix.elements[13]=datum;
  const foot=heightAt(...axis.xy(0,0))+.103-datum,landing=4.62;
  function span(a,b,y,Y){
    m.profile([[a,y-.093],[b,Y-.093],[b,Y],[a,y]],-.905,1.81,0x939797);
    const pt=(t,h,d)=>{
      const [x,z]=axis.xy(t,d);return [x,datum+h,z];
    };
    const l=pt(a,y,-.905),r=pt(a,y,.905),L=pt(b,Y,-.905),R=pt(b,Y,.905);
    m.walks?.triangle(l,r,L);m.walks?.triangle(r,R,L);
  }
  span(0,landing,foot,deck);
  span(landing,axis.len,deck,deck);
  for(const s of [-1,1]){
    const d=s*.864;
    for(let j=0;j<=4;j++){
      const t=j/4,h=foot+(deck-foot)*t;
      post(t*landing,h+.482,d,.032,.973,steel);
      if(j>0)box(t*landing,h/2,d,.09,h,.098,0x64696b);
    }
    for(const h of [.067,.52,.975])rod(0,foot+h,d,landing,deck+h,d,.032,steel);
    obstacle(landing/2,d,landing,.073,datum+deck+1,datum-.07);
    post(axis.len-.07,deck+.477,d,.032,.975,steel);
    for(const h of [.066,.52,.975])rod(6.54,deck+h,d,axis.len-.07,deck+h,d,.032,steel);
    obstacle((6.54+axis.len)/2,d,axis.len-6.54,.073,datum+deck+1,datum-.07);
  }
  for(const h of [.066,.52,.975])rod(axis.len-.07,deck+h,-.864,axis.len-.07,deck+h,.864,.032,steel);
  obstacle(axis.len-.07,0,.077,1.78,datum+deck+1,datum-.07);
}

// The link has two separate enclosed spans and an open level between
// them. Its ends bear on the returns of Clatterbridge and the Royal.
function hospitalLink(m,heightAt){
  const {orient,matrix,box,obstacle,local}=m;
  const frame=line([172.16,-223.54],[191.77,-225.69]),w=frame.len;
  const base=heightAt(176,-225),panel=0xa0a1a3,reveal=0x474e55;
  orient(frame);matrix.elements[13]=base;
  for(const [lo,hi,rows] of [[5.52,10.87,1],[13.41,23.7,2]]){
    const h=hi-lo,mid=(lo+hi)/2;
    box(w/2,mid,-2.81,w,h,5.62,panel);
    box(w/2,lo,-2.81,w,.18,5.67,reveal);
    box(w/2,hi,-2.81,w+.06,.126,5.74,0xbec4c4);
    obstacle(w/2,-2.81,w,5.62,base+hi+.08,base+lo-.09);
    for(const s of [-1,1])local(w/2,s<0?-5.62:0,s<0?Math.PI:0,()=>{
      for(let i=1;i<20;i++)box(w*(i/20-.5),mid,.014,.018,h,.019,0x7d8284);
      for(let i=0;i<4;i++)for(let j=0;j<rows;j++){
        const x=w*((i+.5)/4-.5),y=lo+h*(j+.5)/rows;
        box(x,y,.039,1.39,3.41,.09,reveal);
        box(x,y,.099,1.2,3.22,.044,0x375657);
        box(x,y+.74,.134,1.19,1.66,.024,0x638180);
        box(x,y-.087,.16,1.24,.074,.034,reveal);
        box(x,y-1.703,.119,1.44,.099,.273,0xbfc6c6);
      }
    });
  }
}
