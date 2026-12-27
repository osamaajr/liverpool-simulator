import {line} from './exterior.js';
import {bicycle} from './bicycle.js';
import {vehicle} from '../parking.js';
import {derby,yaw} from './west-derby-plan.js';
import {drive,verge,island,northKerb,inner,beds,streetTrees,cabins,cabinDepth} from './royal-plan.js';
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
        p.push(x,heightAt(x,z)+dy,z);uv.push((.93*x+.37*z)/5,(-.37*x+.93*z)/5);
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
  patch([[154.3,-214],[166,-241],[187.4,-243],[176,-206]],.082,0x747577);
  patch([[159.48,-213.23],[161.22,-218.32],[174.28,-213.29],[172.52,-208.3]],.091,0x868785);
  const service=line([159.82,-213.75],[172.41,-208.68]);orient(service);
  matrix.elements[13]=heightAt(165,-211);
  for(let k=0;k<9;k++){
    const x=(k+.5)*1.5;
    box(x,3.72,0,1.5,1.12,.22,0x858379);
    box(x,4.25,.08,1.493,.098,.14,white);
    post(x,.784,-.6,.091,1.51,black);
  }
  box(6.74,3.34,-2.03,13.46,.41,4.12,0x858984);
  obstacle(6.74,-.61,13.55,.13,matrix.elements[13]+1.62,matrix.elements[13]-.37);
  // September 2026. The open apron has two low prefabricated units
  // in front of the canopy and a separate silver-railed access ramp.
  patch([[32.52,-9.15],[53.12,-9.15],[53.12,-17.83],[32.52,-17.83]].map(p=>derby(...p)),.094,0x88888b);
  for(const [i,u] of cabins.entries()){
    const y=at(...derby(u,cabinDepth),yaw(u));
    box(0,.231,0,5.91,.62,3.24,0x707579);
    box(0,1.677,0,5.9,2.397,3.26,0xe3e6e2);
    box(0,2.937,0,6.01,.148,3.354,0xb8bbbc);
    for(const k of [-1,1]){
      box(2.914*k,1.64,0,.105,2.653,3.343,0xc8cccb);
      box(0,1.62,1.638*k,.046,2.26,.035,0xc4c7c7);
    }
    const w=i?-1.34:1.32;
    box(w,1.765,1.671,1.981,1.123,.106,0x61676d);
    box(w,1.765,1.735,1.862,1.009,.038,0x3c535b);
    box(w,1.596,1.765,1.862,.661,.033,0xb0c1c4);
    for(const x of [-.912,0,.912])box(w+x,1.765,1.788,.054,1.052,.052,white);
    box(w,1.955,1.79,1.877,.043,.056,white);
    box(-w,1.528,1.66,1.098,2.179,.072,0x969da0);
    box(-w,1.52,1.71,.971,2.083,.058,white);
    box(-w+.363,1.43,1.78,.179,.063,.104,black);
    box(-w,1.923,1.762,.342,.324,.04,0xa92820);
    for(let k=0;k<3;k++)box(-w,1.976-.046*k,1.786,.28,.021,.014,white);
    obstacle(0,0,5.94,3.32,y+3.02,y-.21);
  }
  const landing=at(...derby(41.15,-11.03),yaw(41));
  box(1.56,.256,0,9.16,.383,1.86,0xa6a5a0);
  obstacle(1.56,0,9.16,1.86,landing+.447,landing-.16);
  m.profile([[-6.13,.066],[-6.13,.102],[-3.02,.447],[-3.02,.066]],-.93,1.86,0xa6a5a0);
  for(let j=0;j<13;j++){
    const dy=Math.min(0,(j-3)*.101);
    post((j-6)*1.006,dy+.972,.897,.034,1.115,0xb7babd);
  }
  for(const h of [.993,1.502]){
    rod(-6.036,h-.301,.897,-3.018,h,.897,.038,0xb6b9bb);
    rod(-3.018,h,.897,6.036,h,.897,.038,0xb6b9bb);
  }
  obstacle(0,.89,12.138,.095,landing+1.53,landing-.14);
  const link=line([169.42,-231.64],[184.76,-231.72]);orient(link);
  matrix.elements[13]=heightAt(176,-231);
  box(7.67,8.88,0,15.65,4.47,5.89,0x46535a);
  for(let i=0;i<10;i++){
    m.glass((i+.5)*1.522,8.88,2.969,1.466,3.75,0x97bac2);
    box(i*1.522,8.88,2.982,.083,4.49,.123,white);
  }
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
    const y=at(x,z,a);
    const e=matrix.elements;
    const rise=(dx,dz)=>(heightAt(x+dx,z+dz)-heightAt(x-dx,z-dz))*.5;
    e[1]=rise(e[0],e[2]);e[9]=rise(e[8],e[10]);
    const geom=vehicle(T,mat.paint,col,taxi?2:1);
    // The vehicle has vertex colours. Apply the transform to a fresh
    // mesh and preserve its own paint as well as its glazing.
    geom.applyMatrix4(matrix);geom.translate(0,offset,0);
    const mesh=new T.Mesh(geom,mat.paint);mesh.name='Royal Liverpool · '+(taxi?'taxi':'parked car');
    mesh.userData.limit=172;m.root.add(mesh);
    if(taxi){
      box(-.04,1.724+offset,0,.83,.157,.26,black);
      box(-.04,1.741+offset,0,.758,.121,.293,0xf4bf3c);
      for(const s of [-1,1])box(.06,.718+offset,s*.881,1.21,.377,.022,col===0x322b45?0x78549f:0xe3d7b3);
    }
    obstacle(0,0,4.51,1.87,y+1.8,y-.16);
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
