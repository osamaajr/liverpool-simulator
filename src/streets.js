import {paving as doverPaving} from './landmarks/dover-plan.js';
import {ashtonPaths} from './landmarks/ashton-plan.js';
import {seating} from './interactions.js';
import {engineeringGround} from './landmarks/quad.js';
import {gardenPaths} from './landmarks/square.js';
import {oxfordLink} from './landmarks/library-bridges.js';
import {plaza} from './landmarks/library-walk.js';
import {libraryPaving} from './landmarks/sydney-jones.js';
import {world,kiosk,westWing,eastWing,walkPaving,station,offset} from './landmarks/chatham-plan.js';
import {mathsGround,mathsPaving} from './landmarks/maths.js';
import {placeBeds} from './landmarks/university-place.js';
// Street-level outlines for walkable arches, arcades and projecting upper floors.
import {victoriaGround,victoriaPiers} from './landmarks/gallery.js';
import {hubGround,hubPaving} from './landmarks/teaching-hub.js';
import {alsopGround} from './landmarks/alsop.js';
import {alsopPaving} from './landmarks/alsop-passage.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from './geom.js';
import {squareGreen} from './landmarks/university-square.js';
import {guildId,guildFootprint} from './landmarks/guild.js';
import {court,reception,guildLocation,shop,studio,well,foundation,foundationGround} from './landmarks/mount-pleasant.js';
import {roadPoint,busExtra,pleasantPath,start,end} from './landmarks/pleasant-road.js';
import {pleasantArt} from './landmarks/pleasant-art.js';
import {surface} from './garden.js';

// Hardstanding under the clinical wings, in the service yards and around
// both bends in Ashton Street. The road paint is drawn over these areas.
const medicalPaving=[
  [-67,-261,50,-250,58,-240,78,-231,101,-207,56,-195,33,-204,-64,-240],
  [28,-216,60,-201,71,-76,77,-59,49,-50,46,-68,17,-79,22,-129,27,-135],
  [65,-92,173,-101,171,-65,126,-60,66,-59],
  [70,-167,117,-175,122,-99,72,-91],
  [9,-124,34,-128,27,-170,12,-168],
  [-113,-71,-111,-93,-53,-90,-51,-71],
  [13,-122,30,-121,27,-84,9,-83],
  [27,-186,40,-188,45,-159,31,-158],
  [-85,-280,52,-266,52,-246,-85,-253]
].map(ring=>({k:'paving',rings:[ring]}));

import {gardenBeds,gardenPaths as pavilionPaths} from './landmarks/xjtlu.js';
import {architectureGround,schoolPaving} from './landmarks/architecture.js';
import {sportsPaving} from './landmarks/sports-ground.js';
export function openPassages(data){
  const wings={
    w1491017251:[architectureGround(data.buildings.find(b=>b.id==='w1491017251').rings[0])],
    w264210365:[engineeringGround],
    w42729055:[westWing,eastWing].map(r=>world(r).flat()),
    w1422149746:[world(kiosk).flat()],
    w193390738:[foundationGround],w42729397:alsopGround,w42729264:mathsGround,
    w42729162:[hubGround],
    [guildId]:guildFootprint(),
    w264213447:[
      victoriaGround,
      ...victoriaPiers
    ],
    w264213450:[
      [38.5,-32.15,37.9,-37.6,29.3,-36.8,29.5,-34.9,18.3,-33.8,15.6,-61.1,36.5,-63.1,36.6,-60.7,49.8,-61.9,52,-33.45],
      [39.2,-23.2,38.85,-27.25,52.35,-28.55,52.6,-24.2]
    ]
  };
  const heights={w1491017251:16.48,w364433130:13.85,w1589268239:10.65,w42729313:15.77,w1422149746:3.1,w249599302:7.4,w218755380:5.7,w218755384:10.2,w193390737:8.27,w193390738:22.56};
  return {...data,buildings:data.buildings.flatMap(b=>{
    const model=heights[b.id]?{...b,h:heights[b.id]}:b;
    // The enclosed link over Oxford Street clears the carriageway below.
    if(b.id==='w47123111'){
      const {outline,h,minHeight}=oxfordLink;
      return [{...model,h,minHeight,rings:[outline.flatMap(p=>plaza.xy(...p))]}];
    }
    // Sydney Jones has a recessed ground floor and solid upper floors.
    if(b.id==='w44724259')return [{...model,minHeight:5.72}];
    return wings[b.id]?.map(r=>({...model,rings:[r]}))??[model];
  }),
    // Mask the camera-following grass across paved entrances and courts.
    areas:[doverPaving,{k:'paving',rings:[[14,145,63,116,94,133,91,149,52,152,48,191,15,190]]},...gardenBeds,...medicalPaving,...sportsPaving,{k:'paving',rings:[schoolPaving]},...data.areas.map(a=>a.k==='park'&&a.rings[0][0]===89.6&&a.rings[0][1]===363.8?{...a,k:'grass'}:a),{k:'paving',rings:[libraryPaving]},{k:'paving',rings:[walkPaving]},...placeBeds.map(r=>({k:'grass',rings:[r]})),{k:'grass',rings:[squareGreen]},{k:'paving',rings:[[25,57,61,55,82,110,42,157,12,148,3,118,18,91]]},{k:'paving',rings:[hubPaving]},{k:'paving',rings:[alsopPaving]},{k:'paving',rings:[mathsPaving]},{k:'paving',rings:[[114,51,133,48,133,56,114,57]]}],
    paths:[...data.paths.flatMap(ashtonPaths).map(pleasantPath),...gardenPaths,...pavilionPaths,{k:'path',w:4,p:[30,-29,38.5,-29.7,52.2,-31,64,-32]}]};
}
export function streetName(x,z){
  const guild=guildLocation(x,z);
  if(guild)return guild;
  if(x>180&&x<260&&z>111&&z<380){
    const t=station(x,z),u=offset(x,z);
    if(t>192&&t<205)return 'Oxford Street';
    if(Math.abs(u)<5&&t>131&&t<151)return 'Oliver Lodge Building';
    if(u>-27&&u<-9&&Math.abs(t)<3)return 'Chadwick Lecture Theatres';
    if(u>-10&&u<9&&t>-41&&t<192)return 'Chatham Street';
  }
  const dx=x+76.6,dz=z-93.5,west=Math.abs(dx*.9414+dz*.3373),south=dz*.9414-dx*.3373;
  if(west<41 && south>0 && south<68)return 'Cathedral Piazza';
  if(west<18 && south<=0 && south>-12)return 'Lutyens Crypt';
  if(x>109&&x<143&&Math.abs(z-139.37-(x-109)*.077)<5.4)return 'Mathematical Sciences Building';
  if (x>37 && x<54 && Math.abs(z+30)<4) return 'Ashton Arch';
  if (x>54 && x<61 && z>26 && z<38) return 'Victoria Gallery & Museum';
  if (x>78 && x<124 && z>30 && z<44) return 'Brownlow Hill';
  if (z<-60){
    if (z<-238&&z>-251&&x>19&&x<47) return 'School of Dentistry';
    if (z<-242&&z>-255&&x>-32&&x<1) return 'Liverpool University Dental Hospital';
    if (x>29&&x<43&&z<-183&&z>-204) return 'Cedar House · School of Medicine';
    if (x>51.8&&x<58&&z<-175&&z>-196) return 'Sherrington Lecture Theatres';
    if (x>53&&x<60&&z<-155&&z>=-175) return 'Sherrington · Medical School';
    if (x>115&&x<135&&z>-78) return 'Nuffield Wing';
    if (x>146&&x<165&&z>-70) return 'Sherrington · Physiology';
    if (x>-78&&x<100&&Math.abs(z+235.6-.117*x)<8) return 'Pembroke Place';
    if (x>-113&&x<48&&Math.abs(z+83.36-.087*x)<4.4) return 'Dover Street';
    if (z>-225&&Math.abs(x-63.47-z*.084)<9.6) return 'Ashton Street';
  }
  if (x>52 && x<78 && z<43 && z>-68) return 'Ashton Street';
  if (x>-14 && x<-4 && z>32 && z<49) return 'Victoria Building';
  if (z>45 && z<90 && Math.abs(z-57+x*.116)<13) return 'Brownlow Hill';
  if (x>57 && x<119 && z>49 && z<109) return 'University Square';
  if ((Math.abs(x-51)<13 && z>56 && z<102) || (Math.abs(x-48.7+.60*(z-94))<12 && z>=94 && z<150)) return 'Mount Pleasant';
  return '';
}

// Draw the asphalt, stone paving and painted lines from sections of the OSM street centrelines.
export function streets(buildings){
  const group=new T.Group(), parts=[], road=[], paving=[], random=rng(53);
  const stone=surface(false);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const g=canvas.getContext('2d'),d=g.createImageData(512,512);
  for(let i=0;i<d.data.length;i+=4){
    const v=73+38*(random()-.5)+12*random()**18;
    d.data.set([v,v+2,v+6,255],i);
  }
  g.putImageData(d,0,0);
  const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const ash=new T.MeshLambertMaterial({map});
  const iron=0x292f36,metal=0x505c61,cream=0xdedccf,gold=0xe5b23c;
  const face=new T.Matrix4();
  const orient=(x,z,a)=>face.makeRotationY(a).setPosition(x,0,z);
  function add(geo,hex,x,y,z,ay=0){
    const pos=geo.attributes.position,c=new T.Color(hex),rgb=new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++)c.toArray(rgb,3*i);
    geo.setAttribute('color',new T.BufferAttribute(rgb,3));
    parts.push(geo.rotateY(ay).translate(x,y,z).applyMatrix4(face));
  }
  const box=(x,y,z,w,h,b,c,a=0)=>add(new T.BoxGeometry(w,h,b),c,x,y,z,a);
  const pole=(x,z,h,r,c)=>add(new T.CylinderGeometry(r*.75,r,h,8),c,x,h/2,z);
  function slab(x,z,w,l,y,asphalt=false){
    const geo=new T.PlaneGeometry(w,l).rotateX(-Math.PI/2).translate(x,y,z).applyMatrix4(face);
    const {position:p,uv}=geo.attributes,scale=asphalt?.22:1;
    for(let i=0;i<4;i++)uv.setXY(i,p.getX(i)*scale,-p.getZ(i)*scale);
    (asphalt?road:paving).push(geo);
  }
  function barrier(x,z,w,b,h){
    const r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      const p=new T.Vector3(x+i*w/2,0,z+j*b/2).applyMatrix4(face);return [p.x,p.z];
    });
    const X=r.map(v=>v[0]),Z=r.map(v=>v[1]);
    buildings.grid.add({rings:[r],base:0,top:h},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
  }
  const line=(x,z,w,b,c=cream,y=.049)=>add(new T.PlaneGeometry(w,b).rotateX(-Math.PI/2),c,x,y,z);
  const roadPath=[[-158.6,76.9],[-46.7,62.2],[-9.7,58.3],[30.4,52.8],[50.8,50.9],[112.9,45.7],[193,37.5]];
  function brownlow(path){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[ex,ez]=path[i],w=Math.hypot(ex-x,ez-z);
      orient(x,z,Math.atan2(z-ez,ex-x));
      slab(w/2,0,w+2,22,.014+i*.0005);
      slab(w/2,0,w+.8,8.25,.031+i*.00065,true);
      // Three lanes past Foundation, narrowing to two beyond the crossing.
      if(i===2||i===3){
        for(let k=3;k<w-4;k+=6){
          line(k,1.34,2,.105);
          line(k,-1.34,2,.105);
        }
        if(i===3){
          line(w-5,-1.81,.28,4.3);
          for(const z of [-2.65,0]){
            line(w-12,z,3.5,.144);
            for(const sign of [-1,1])box(w-10.72,.05,z+sign*.22,1.18,.005,.155,cream,sign*.406);
          }
          line(w-12.7,.418,.147,.886);
          for(const sign of [-1,1])box(w-12.7+sign*.16,.05,.63,.718,.005,.15,cream,sign*1.05);
        }
      }else for(let k=3;k<w-2;k+=6)line(k,0,2,.105);
      for(const s of [-1,1]){
        let left=0,right=w;
        if(s===1){if(i===4)right-=5;if(i===5)left+=10.68}
        const mid=(left+right)/2;
        box(mid,.037,s*4.18,right-left,.068,.2,0xb7b5b2);
        for(const r of [3.71,3.92])line(mid,s*r,right-left,.084,0xe4bf51);
        for(let k=left+1;k<right;k+=1.22)line(k,s*4.18,.018,.2,0x757475,.074);
        for(let k=left+10;k<right;k+=24){
          line(k,s*3.44,.48,.38,0x252831);
          for(let j=-3;j<4;j++)line(k+j*.06,s*3.44,.027,.34,metal,.052);
        }
      }
    }
  }
  brownlow(roadPath);
  // Quarter circle where Brownlow Hill turns into Mount Pleasant. Both
  // kerbs share the same tangent frame at this junction.
  const corner=Math.atan2(5.2,62.1),pivot=10.68;
  orient(50.8,50.9,corner);
  function bendPoint(r,i){
    const a=i*Math.PI/64;
    return [pivot-r*Math.cos(a),pivot-r*Math.sin(a)];
  }
  const turn=[[4,4],...Array.from({length:33},(_,i)=>bendPoint(6.5,i))];
  const asphalt=new T.ShapeGeometry(new T.Shape(turn.map(([x,z])=>new T.Vector2(x,-z))))
    .rotateX(-Math.PI/2).translate(0,.036,0).applyMatrix4(face);
  const {position:ap,uv:au}=asphalt.attributes;
  for(let i=0;i<ap.count;i++)au.setXY(i,ap.getX(i)*.22,-ap.getZ(i)*.22);
  road.push(asphalt);
  const pivotPoint=new T.Vector3(pivot,0,pivot).applyMatrix4(face);
  for(let i=0;i<32;i++){
    orient(pivotPoint.x,pivotPoint.z,corner-(i+.5)*Math.PI/64);
    box(-6.5,.05,0,.203,.095,.323,0xb7b5b2);
    for(const r of [6.76,6.97])line(-r,0,.083,r*Math.PI/64+.006,0xe4bf51);
  }
  // Mount Pleasant. Bend the whole cross-section, including the kerbs and
  // road markings. Independent rectangles used to leave gaps at the joins.
  orient(0,0,0);
  function ribbon(a,b,offset,width,y,height=0){
    const n=Math.ceil((b-a)*2);
    const geo=height?new T.BoxGeometry(b-a,height,width,n):
      new T.PlaneGeometry(b-a,width,n).rotateX(-Math.PI/2);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const d=(a+b)/2+p.getX(i),r=offset+p.getZ(i);
      // Keep both edges of the centre dashes on the original centreline.
      const [x,z]=roadPoint(d,r-(r< -1?busExtra(d):0));
      p.setXYZ(i,x,p.getY(i)+y,z);
    }
    if(height)geo.computeVertexNormals();
    return geo;
  }
  const strip=(a,b,r,w,y,color,h)=>add(ribbon(a,b,r,w,y,h),color,0,0,0);
  const carriageway=ribbon(start-.4,end+.4,0,8.25,.027);
  const {position:roadPos,uv:roadUV}=carriageway.attributes;
  for(let i=0;i<roadPos.count;i++)roadUV.setXY(i,roadPos.getX(i)*.22,-roadPos.getZ(i)*.22);
  road.push(carriageway);
  for(let k=start+9;k<end-2;k+=6)strip(k-1,k+1,0,.105,.049,cream);
  for(const side of [-1,1]){
    const left=start+(side<0?10.68:4.32);
    // Leave the west kerb open across the Hart driveway.
    for(const [a,b] of side<0?[[left,end]]:[[left,42.4],[48.5,end]]){
      strip(a,b,side*4.18,.2,.064,0xb7b5b2,.12);
      for(const r of [3.71,3.92])strip(a,b,side*r,.084,.049,0xe4bf51);
      for(let k=a+1;k<b;k+=1.22)strip(k-.009,k+.009,side*4.18,.2,.127,0x757475);
      for(let k=a+10;k<b-1;k+=24){
        strip(k-.24,k+.24,side*3.44,.38,.049,0x252831);
        for(let j=-3;j<=3;j++)strip(k+j*.06-.0135,k+j*.06+.0135,side*3.44,.34,.052,metal);
      }
    }
  }
  // Painted bus cage outside the café. The offsets exclude the bay flare.
  const yellow=0xe8c770;
  strip(1.85,20.292,-2.731,2.58,.036,0x904c42);
  for(let i=0;i<11;i++)strip(2.156+1.65*i,3.126+1.65*i,-1.54,.112,.044,yellow);
  for(const x of [1.94,20.186])strip(x-.055,x+.055,-2.738,2.421,.044,yellow);
  const {art,decals}=pleasantArt(T);
  const mark=ribbon(5.878,10.858,-2.635,1.587,.049);
  const {uv}=mark.attributes,[u,v,uw,vh]=art.stop;
  for(let j=0;j<uv.count;j++)uv.setXY(j,u+(1-uv.getY(j))*uw,v+uv.getX(j)*vh);
  const inkColor=new T.Color(yellow),rgb=new Float32Array(uv.count*3);
  for(let j=0;j<uv.count;j++)inkColor.toArray(rgb,j*3);
  mark.setAttribute('color',new T.BufferAttribute(rgb,3));
  group.add(new T.Mesh(mark,decals));
  orient(47.31,70.93,1.487);
  for(const z of [-1.12,-.49]){
    line(0,z,6.087,.613,0x625f5e,.035);
    for(let i=0;i<51;i++)line(i*.118-2.956,z,.034,.606,0x888482,.037);
  }
  orient(48.7,94.2,Math.atan2(-53.8,-32.7));
  slab(45.45,9.84,6.104,11.67,.041,true);
  for(const sign of [-1,1]){
    const x=45.45+sign*3.052;
    box(x,.064,8.4,.178,.12,8.354,0xb7b5b2);
    for(const k of [.21,.422])line(x-sign*k,8.45,.077,8.89,yellow,.057);
    line(x+sign*.571,6.31,1.005,4.06,0x858481,.037);
    for(let j=0;j<17;j++)for(let i=0;i<4;i++)line(x+sign*(.241+i*.211),4.48+j*.229,.051,.061,0xa5a59a,.041);
  }
  line(45.451,4.414,5.941,.25,iron,.061);
  for(let j=0;j<71;j++)line(42.53+j*.083,4.414,.022,.224,metal,.067);
  for(let j=0;j<15;j++)line(23.54+j*1.672,-2.015,.98,.094);
  for(const x of [23,48.174])for(let j=0;j<3;j++)line(x,-2.217-j*.553,.095,.344);
  // Short spurs, oval lanterns and tapered posts beyond the crossing.
  for(const [x,z,angle] of [[45.72,65.09,1.5],[...roadPoint(-17,4.33),1.43],[...roadPoint(11,4.33),1.15],[32.598,110.69,.976],[21.44,127.69,.989],[29.23,136.56,-2.164]]){
    orient(x,z,angle);
    pole(0,0,7.711,.092,metal);
    pole(0,0,1.273,.125,metal);
    box(0,6.991,.576,.086,.079,1.204,metal);
    add(new T.SphereGeometry(1,14,8).scale(.199,.099,.436),iron,0,7.029,1.36);
    add(new T.SphereGeometry(1,12,6).scale(.16,.054,.36),0xffedb7,0,6.952,1.369);
    barrier(0,0,.204,.204,7.71);
  }
  orient(0,0,0);
  slab(85,78,58,49,.011);slab(63,-9,27,108,.009);
  orient(83.9,33.4,.089);slab(18.5,5.32,54,12,.02);
  orient(82.85,21.75,-1.481);slab(0,6.01,24.22,12.6,.018);
  function apron(outline,holes){
    const pts=r=>r.map(([x,z])=>new T.Vector2(x,-z));
    const shape=new T.Shape(pts(outline));
    for(const {ring} of holes)shape.holes.push(new T.Path(pts(ring)));
    const geo=new T.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,.021,0);
    const {position:p,uv}=geo.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i),-p.getZ(i));
    paving.push(geo);
  }
  // The west wing diverges from the road. Loop around the recessed path
  // and through-lobby cut, then follow the edge of the Sphinx Garden.
  apron([court.xy(-5,-16),[75,113],[68,151],[41,155],
    reception.xy(67,-1),reception.xy(67,10.34),reception.xy(40,10.34),
    [12,155],court.xy(-5,10.8)],[shop]);
  apron([[29,60],[54,57],[58,79],[52,96],[33,123],[23,117],[17,92]],[well,studio]);
  apron([[21,114],[34,114],[15,148],[11,147],[13,125]],[]);
  orient(50.8,50.9,-1.487);slab(16,0,23,19,.019);
  orient(44,-30,.095);slab(1,0,32,5,.021);
  // Pave the service corner under the scooter row and the cycle stands.
  orient(-46.7,72.5,Math.atan2(8.5,78.3));slab(-5.48,5.75,12.2,14.12,.022);
  orient(-35.4,-22.8,Math.atan2(3.1,34.8));slab(17.4,2.85,34.8,6.33,.016);
  orient(-12.9,49,Math.atan2(7.7,67));
  slab(4.55,-8.5,8.34,21.6,.027);
  // Open pavement outside Victoria, with pale stone seats on inset bases.
  for(const x of [13.9,22.2,36.31,53.9]){
    box(x,.163,3.11,3.53,.28,.47,0x76645b);
    box(x,.402,3.11,3.91,.31,.66,0xd2c0aa);
    barrier(x,3.11,3.91,.66,.557);
    seating(buildings,face,x,.557,3.11,3.9);
  }
  for(const [a,b] of [[9.58,37.73],[45.81,66.92]]){
    box((a+b)/2,.676,.192,b-a,1.349,.407,0x69584f);
    box((a+b)/2,1.38,.21,b-a,.13,.53,0x9a7864);
    for(let i=0;i<4;i++){
      const y=i*.317;
      box((a+b)/2,y+.094,.404,b-a,.016,.016,0x483c36);
      for(let u=a+.57*(i%2);u<b;u+=1.14)box(u,y+.25,.405,.013,.31,.015,0x483c36);
    }
  }
  for(const x of [.13,9.06]){
    pole(x,3,1.83,.052,iron);
    add(new T.CircleGeometry(.305,24),0xb81625,x,1.81,3.06);
    box(x,1.81,3.075,.42,.09,.02,0xffffff);
  }
  // Tactile paving and marked pedestrian crossing.
  orient(30.4,52.8,.11);
  for(const s of [-1,1]){
    for(let j=0;j<18;j++)line(s*1.72,j*.45-3.8,.15,.21);
    line(0,s*4.79,3.56,1.11,0xc98967,.047);
    for(let j=-10;j<=10;j++)for(let k=0;k<5;k++)line(j*.16,s*(4.43+k*.17),.06,.06,0xae7459,.052);
    for(let i=0;i<4;i++)box(s*(2.5+i*2),.058,(s<0?1.34:0)+(-1)**i*.32,2.14,.012,.09,cream,(-1)**i*s*.31);
  }
  // Lanterns, traffic signals and bus stop.
  for(const x of [-116,-88,-61,-33,-3,24,48,133]){
    const side=x===48||x===-3||x===-61 ? 1:-1;
    orient(x,57-.118*x+5*side,.118);
    pole(0,0,7.3,.109,metal);pole(0,0,1.14,.155,iron);
    box(0,7.25,-.4*side,.12,.09,.91,metal);
    box(0,7.19,-.94*side,.36,.12,.8,iron);box(0,7.116,-.94*side,.3,.04,.72,0xfff4cf);
    barrier(0,0,.21,.21,7.2);
  }
  for(const [x,z,a] of [[28.1,48.47,1.69],[33.16,57.36,-1.45],[46,46,1.69],[60.7,55.05,-1.45],[46,58,0],[71.9,54.26,-1.45]]){
    orient(x,z,a);
    if(x>50||x<40)barrier(0,0,.174,.174,3.9);
    pole(0,0,3.9,.077,iron);box(0,3.31,0,.54,1.52,.19,iron);
    for(let j=0;j<3;j++)add(new T.CircleGeometry(.173,14),j===((x===46)?0:2)?(j?0x22df92:0xff3025):0x13191c,0,3.74-j*.43,.11);
    box(0,1.1,.06,.19,.37,.18,gold);
  }
  orient(-42.6,56.52,.11);
  for(const x of [-2.24,0,2.24])pole(x,-.59,2.6,.052,metal);
  box(0,2.64,0,4.86,.16,1.68,iron);box(0,2.53,.81,4.85,.12,.06,0xffce34);
  box(0,.56,-.29,3.65,.14,.39,0xbf4735);box(0,.32,-.41,3.5,.55,.09,metal);
  barrier(0,-.46,4.5,.39,2.6);
  pole(2.77,.5,3.22,.048,metal);box(2.77,2.89,.5,.57,.7,.13,gold);
  box(2.77,2.91,.58,.42,.22,.044,0x254467);
  box(-1.1,1.57,-.59,1.57,1.44,.09,cream);
  for(let j=0;j<13;j++)box(-1.1,2.17-j*.095,-.531,1.38,j?.03:.14,.02,j?metal:0x1c487e);
  // Second shelter panel and the yellow bus cage on the approach.
  box(1.14,1.58,-.59,1.41,1.94,.12,iron);
  box(1.14,1.58,-.517,1.28,1.8,.034,0x00727d);
  add(new T.CircleGeometry(.49,32),gold,1.14,1.45,-.487);
  for(let j=0;j<3;j++)box(1.14,2.29-j*.088,-.485,.92-j*.12,.05,.014,cream);
  for(let j=-4;j<=4;j++)line(j*1.54,3.59,.91,.1,gold);
  for(const side of [-1,1])line(side*6.73,2.36,.11,2.56,gold);
  // Small-scale cues along both ends of the route.
  const labels=document.createElement('canvas');labels.width=1024;labels.height=512;
  const ink=labels.getContext('2d'),panels=[];
  function panel(name,row,x,y,z,w,h){
    ink.fillStyle=row===0?'#faf9e7':'#1d3553';ink.fillRect(0,row*128,1024,128);
    ink.fillStyle=row===0?'#171925':'#fffcf2';ink.textBaseline='middle';ink.textAlign='center';ink.font='bold 85px Arial';
    ink.fillText(name,512,row*128+68,964);
    const geo=new T.PlaneGeometry(w,h).translate(x,y,z).applyMatrix4(face),uv=geo.attributes.uv;
    for(let j=0;j<4;j++)uv.setY(j,(3.02-row+.96*uv.getY(j))/4);
    panels.push(geo);
  }
  orient(-2.65,48.73,.114);
  panel('BROWNLOW HILL   L3',0,0,1.68,0,2.66,.37);
  orient(-4.6,30.57,Math.PI+.124);
  box(0,1.25,0,1.88,2.5,.16,0x18304a);barrier(0,0,1.88,.16,2.5);
  box(0,2.4,.084,1.87,.057,.02,gold);
  panel('Brownlow Hill   ↗',1,0,2.09,.091,1.84,.31);
  panel('←   Victoria Building',2,0,1.65,.091,1.84,.27);
  panel('Harrison Hughes   →',3,0,1.21,.091,1.84,.27);
  const atlas=new T.CanvasTexture(labels);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  group.add(new T.Mesh(mergeGeometries(panels),new T.MeshLambertMaterial({map:atlas})));

  // Litter bins, bench on Ashton Street and the Brownlow Hill bike stands.
  for(const [x,z] of [foundation.xy(8.07,-4.62),foundation.xy(73.32,-4.11),[-29.5,55.5],[59.35,18.14]]){
    orient(x,z,.115);pole(0,0,1.06,.324,iron);
    add(new T.CylinderGeometry(.26,.34,.12,12),metal,0,1.11,0);
    for(const y of [.2,.73,1.02])add(new T.CylinderGeometry(.35-y*.08,.35-y*.08,.02,12),gold,0,y,0);
    box(0,.88,0,.39,.17,.536,0x070a10);barrier(0,0,.56,.56,1.15);
  }
  for(const [x,z,a] of [[61,20,1.5]]){
    orient(x,z,a);
    for(const side of [-1,1])box(side*.99,.29,0,.23,.56,.66,0xbab5ab);
    for(let j=-3;j<=3;j++)box(0,.56,j*.1,2.45,.09,.085,0xa46f47);
    barrier(0,0,2.45,.68,.61);
    seating(buildings,face,0,.605,0,2.45);
  }
  orient(...foundation.xy(5.62,-4.29),foundation.angle);
  for(let i=-2;i<=2;i++){
    for(const s of [-1,1])pole(i*1.01,.372*s,.75,.033,metal);
    add(new T.TorusGeometry(.37,.033,5,10,Math.PI).rotateY(1.57),metal,i*1.01,.75,0);
    barrier(i*1.01,0,.084,.83,1.12);
  }
  for(const [batch,material] of [[paving,stone],[road,ash],[parts,new T.MeshLambertMaterial({vertexColors:true})]]){
    const mesh=new T.Mesh(mergeGeometries(batch),material);mesh.name='Brownlow Hill';group.add(mesh);
    batch.forEach(g=>g.dispose());
  }
  return group;
}
