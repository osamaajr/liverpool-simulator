import {inNewton} from './landmarks/newton-plan.js';
import {linkReserve} from './landmarks/dental-plan.js';
import {inHartCourt} from './landmarks/hart-plan.js';
import {inLondonStreet} from './landmarks/london-plan.js';
import {inNewtonJunction} from './landmarks/brownlow-plan.js';
import {crossing,westEnd,eastEnd} from './landmarks/oxford-plan.js';
import {inBeach} from './landmarks/beach-plan.js';
import {nearLennon} from './landmarks/lennon-plan.js';
import {inGrove} from './landmarks/grove-plan.js';
import {onApproach} from './landmarks/west-derby-plan.js';
import {inCrown} from './landmarks/life-plan.js';
import {inVillage} from './landmarks/paddington-plan.js';
import {seating} from './interactions.js';
import {inGarden} from './landmarks/xjtlu.js';
import {inSchoolCourt} from './landmarks/architecture.js';
import {inSport} from './landmarks/sports-ground.js';
import {inWalk} from './landmarks/chatham-plan.js';
import {recessTheatreWalk} from './landmarks/sherrington-plan.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {inside,toPts,closest,rng} from './geom.js';

// Road and path detail is drawn in metres before lighting. A small repeated
// grain texture avoids a huge bitmap for the 1.5 km length of the map.
export function campusFloor(texture,field,cuts=[]) {
  const r=rng(1950),noise=new Uint8Array(256*256);
  for(let i=0;i<noise.length;i++)noise[i]=Math.floor(256*r());
  const grain=new T.DataTexture(noise,256,256,T.RedFormat);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;
  grain.generateMipmaps=true;grain.needsUpdate=true;
  const mat=new T.MeshLambertMaterial({map:texture});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:grain};
    shader.fragmentShader='uniform sampler2D grain;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=vMapUv*vec2(${field.W.toFixed(1)},${field.D.toFixed(1)});
      float n=texture2D(grain,p*.18).r-.5;
      bool grass=diffuseColor.g>diffuseColor.r*1.08;
      float value=diffuseColor.r;
      float amt=grass?.50:(value<.18?.35:.155);
      diffuseColor.rgb*=1.+n*amt+(texture2D(grain,p*.006).r-.5)*.102;
      if(!grass && value>.28){
        vec2 uv=p*vec2(1.1,2.2);
        uv.x+=.5*mod(floor(uv.y),2.);
        vec2 dx=max(fwidth(uv),vec2(.0001));
        vec2 cuts=smoothstep(vec2(0.),dx+.013,abs(fract(uv+.5)-.5));
        diffuseColor.rgb*=1.-.36*(1.-cuts.x*cuts.y)*(1.-smoothstep(.03,.29,max(dx.x,dx.y)));
      }
    `);
  };
  const {x0,z0,W,D}=field;
  const points=r=>r.map(([x,z])=>new T.Vector2(x,-z));
  const hill=field.hill;
  // Carry the western apron past the end of the downhill road profile.
  const left=Math.min(x0,hill.x0-hill.step);
  const sheet=new T.Shape(points([[left,z0],[x0+W,z0],[x0+W,z0+D],[left,z0+D]]));
  for(const {ring} of [...cuts,hill])sheet.holes.push(new T.Path(points(ring)));
  const plain=new T.ShapeGeometry(sheet).rotateX(-Math.PI/2);
  const {x1,z1,nx,nz,h}=hill;
  const slope=new T.PlaneGeometry(x1-hill.x0,z1-hill.z0,nx-1,nz-1)
    .rotateX(-Math.PI/2).translate((x1+hill.x0)/2,0,(z1+hill.z0)/2);
  for(let i=0;i<h.length;i++)slope.attributes.position.setY(i,h[i]);
  recessTheatreWalk(slope,hill);
  // Omit whole grid cells behind the inside corner. Keep the same
  // rectangular sample lattice in the grass shader and walking surface.
  const {position:vertices}=slope.attributes;
  const indices=slope.index.array,faces=[];
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2];
    if(vertices.getX(a)+vertices.getX(b)+vertices.getX(c)<3*hill.bendX&&
       vertices.getZ(a)+vertices.getZ(b)+vertices.getZ(c)>3*hill.bendZ)continue;
    faces.push(a,b,c);
  }
  slope.setIndex(faces);
  slope.computeVertexNormals();
  const geometry=mergeGeometries([plain,slope]);
  const {position,uv}=geometry.attributes;
  for(let i=0;i<position.count;i++)
    uv.setXY(i,(position.getX(i)-x0)/W,1-(position.getZ(i)-z0)/D);
  const floor=new T.Mesh(geometry,mat);
  floor.receiveShadow=true;
  return floor;
}

// Historic and modern entrances are placed on an outward-facing wall facing
// a mapped street or path. Reject walls blocked by the adjoining building.
export function frontage(b,buildings,data){
  const ring=b.rings[0];let best;
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length],w=Math.hypot(X-x,Z-z);
    if(w<4)continue;
    const u=(Z-z)/w,v=(x-X)/w,mx=(X+x)/2,mz=(Z+z)/2;
    if([.5,2,4].some(d=>buildings.grid.at(mx+d*u,mz+d*v).some(o=>inside(o.rings,mx+d*u,mz+d*v))))continue;
    let distance=25;
    for(const path of data.paths){
      const p=path.p;
      for(let j=0;j<p.length-2;j+=2){
        if(Math.max(p[j],p[j+2])<mx-30||Math.min(p[j],p[j+2])>mx+30||Math.max(p[j+1],p[j+3])<mz-30||Math.min(p[j+1],p[j+3])>mz+30)continue;
        const [px,pz,d]=closest(mx,mz,p[j],p[j+1],p[j+2],p[j+3]);
        if((px-mx)*u+(pz-mz)*v>0)distance=Math.min(distance,Math.sqrt(d));
      }
    }
    const score=Math.min(w,24)-1.44*distance;
    if(!best||score>best.score)best={x:mx,z:mz,w,u,v,a:Math.atan2(u,v),score};
  }
  return best;
}

export function details(data,buildings,custom,lowerCourts=[]){
  const r=rng(1903),clusters=new Map(),matrix=new T.Matrix4();
  const tx=document.createElement('canvas');tx.width=2048;tx.height=2048;
  const ctx=tx.getContext('2d');
  const stone=0xd8c7ae,charcoal=0x283640,light=0xe9e5d8,blue=0x223452;
  let cell,labels=0;
  const set=(x,z,a,y=buildings.heightAt(x,z))=>{
    const k=Math.floor(x/100)+','+Math.floor(z/100);
    if(!clusters.has(k))clusters.set(k,{p:[],n:[],c:[],s:[],uv:[]});
    cell=clusters.get(k);matrix.makeRotationY(a).setPosition(x,y,z);
  };
  const cube=new T.BoxGeometry().toNonIndexed(),v=new T.Vector3();
  // Bake identical little reliefs into a single array per block, skipping
  // the back face of the trim where it is embedded in the masonry.
  function box(x,y,z,w,h,d,color,trim=false,drape=false){
    const p=cube.attributes.position,n=cube.attributes.normal,c=new T.Color(color);
    for(let i=0;i<(trim?30:36);i++){
      v.set(x+p.getX(i)*w,y+p.getY(i)*h,z+p.getZ(i)*d).applyMatrix4(matrix);
      cell.p.push(v.x,v.y+(drape?buildings.heightAt(v.x,v.z):0),v.z);
      v.fromBufferAttribute(n,i).transformDirection(matrix);cell.n.push(v.x,v.y,v.z);
      cell.c.push(c.r,c.g,c.b);
    }
  }
  function sign(name,y,z,width){
    if(labels>=128)return;
    const u=labels%2*1024,t=Math.floor(labels/2)*32;labels++;
    ctx.fillStyle='#152c49';ctx.fillRect(u,t,1024,32);
    ctx.fillStyle='#fff8df';ctx.font='bold 24px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
    const size=Math.min(1010,width*89),text=name.replace(/ \(.+\)/,'').toUpperCase();
    ctx.save();ctx.translate(u+512,t+16);ctx.scale(1024/size,1);ctx.fillText(text,0,0,size-20);ctx.restore();
    for(const [a,b]of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      v.set((a-.5)*width,y+(b-.5)*.36,z).applyMatrix4(matrix);
      cell.s.push(v.x,v.y,v.z);cell.uv.push((u+2+a*1020)/2048,1-(t+2+(1-b)*28)/2048);
    }
  }
  const occupied=(x,z,margin=0)=>buildings.grid.at(x,z).some(b=>inside(b.rings,x,z)||margin&&[[margin,0],[-margin,0],[0,margin],[0,-margin]].some(([u,v])=>inside(b.rings,x+u,z+v)));
  const markers=[];
  const valid=new Set(data.buildings.filter(b=>!b.backdrop&&!custom.has(b.id)).map(b=>b.id));
  for(const b of buildings.records){
    if(!valid.has(b.id)||!b.name||b.h<5)continue;
    const front=frontage(b,buildings,data);
    if(!front)continue;
    const {x,z,w,u,v,a}=front;
    const classic=/Abercromby|Music|House|Studies|Bedford|School of the Arts|Gillian|Oxford|Archive|Geography and Planning/.test(b.name);
    const trim=classic?light:r()>.55?stone:0xb1b4b2;
    set(x,z,a);
    const span=Math.min(w*.87,classic?3.1:5.2);
    box(0,1.7,.07,span,3.4,.16,trim,true);
    box(0,1.48,.165,span-.48,2.96,.09,charcoal,true);
    for(const s of [-1,1]){
      box(.51*s,1.37,.23,.97,2.74,.125,classic?0x303843:0x20303b,true);
      for(let j=0;j<2;j++)box(.51*s,.88+j*1.24,.3,.82,1.08,.06,classic?0x384852:0x536d77,true);
      box(.124*s,1.32,.38,.052,.68,.081,0xe1ce98);
      box(s*(span/2-.12),1.5,.23,.32,3.01,.46,trim);
      for(const h of [.22,2.86])box(s*(span/2-.12),h,.23,.43,.19,.59,light);
    }
    box(0,3.53,.61,span+.4,.17,1.5,charcoal);
    box(0,3.66,.62,span+.52,.13,1.6,trim);
    if(classic)for(let k=0;k<7;k++)box(0,3.8+k*.112,.29,(span+.31)*(1-k/7),.116,.6,light);
    sign(b.name,3.17,.471,span);
    markers.push({x:x+u*3,z:z+v*3,a,name:b.name});
    const ring=b.rings[0];
    for(let i=0;i<ring.length;i++){
      const [X,Z]=ring[i],[X1,Z1]=ring[(i+1)%ring.length];
      const L=Math.hypot(X1-X,Z1-Z);
      if(L<6.2)continue;
      set((X+X1)/2,(Z+Z1)/2,Math.atan2(Z1-Z,X-X1),b.pad);
      box(0,b.h-.04,.09,L+.22,.28,.35,trim,true);
      box(0,.32,.064,L,.64,.15,0x726a64,true);
      const count=Math.ceil(L/(classic?8.2:12));
      for(let k=0;k<=count;k++){
        if(k===count/2&&Math.abs((X+X1)/2-x)+Math.abs((Z+Z1)/2-z)<1)continue;
        const pos=(k/count-.5)*(L-.39);
        box(pos,b.h/2,.093,.32,b.h,.176,trim,true);
        box(pos,b.h-.41,.14,.59,.38,.32,trim,true);
        if(classic){
          box(pos,b.h+1.25,-1.2,.77,2.44,1.1,0x804736);
          box(pos,b.h+2.42,-1.2,.94,.24,1.34,0xaf886d);
        }
      }
    }
  }
  const outsideCore=(x,z)=>!(x>-156&&x<120&&z>-56&&z<88);
  // Low street furniture. Keep a clear corridor around entrances, paths and junctions.
  const planted=[],roads=[];
  for(const p of data.paths){
    const pts=toPts(p.p);
    for(let j=1;j<pts.length;j++){
      const [x,z]=pts[j-1],[X,Z]=pts[j],len=Math.hypot(X-x,Z-z);
      if(len<8)continue;
      const a=Math.atan2(z-Z,X-x),dx=(X-x)/len,dz=(Z-z)/len;
      // Mount Vernon has surveyed signs, lighting and planting on both sides.
      if(x>390&&X>390&&z< -55&&Z< -55&&z> -139&&Z> -139)continue;
      const main=p.k==='road'&&p.w>=7;
      const pleasant=p.name==='Mount Pleasant'&&x>=-99.9;
      const customHill=(p.name==='Brownlow Hill'&&((x>=112&&x<350)||x===-176.5))||(p.name==='Crown Street'&&z>=-174.5&&Z<31);
      const pembroke=(p.name==='Pembroke Place'&&x>=-317.6)||p.name==='West Derby Street'||onApproach((x+X)/2,(z+Z)/2)
        ||(p.name==='London Road'&&x===-443.3)||p.name==='Moor Place'||p.name==='Lower Gill Street'||(p.name==='Daulby Street'&&Z===-244.5)
        ||(p.name==='Anson Street'&&z> -284.9)||['Great Newton Street','Newton Way','Dansie Street'].includes(p.name);
      // The Chatham junction and parade use individual kerb returns.
      const myrtle=p.name==='Myrtle Street'||p.name==='Chatham Street'&&Math.min(z,Z)>600||p.name==='Bedford Close';
      if(main&&!(data.northMask&&inside([data.northMask],(x+X)/2,(z+Z)/2))&&!myrtle&&!pembroke&&!inVillage(x,z)&&!customHill&&!pleasant&&outsideCore((x+X)/2,(z+Z)/2)){
        // Short kerb sections follow the grade, even around the bend on Pembroke Place.
        set(x,z,a,0);
        const graded=Math.min(z,Z)<-70 && Math.max(z,Z)>-545 && Math.max(x,X)>-655 && Math.min(x,X)<330;
        // Stop the generated yellow lines, kerbs and centre dashes exactly
        // where the surveyed crossing takes over, including the short tapers.
        const gap=p.name==='Oxford Street'&&x===-99.9?
          [westEnd,eastEnd].map(t=>{
            const [u,v]=crossing.xy(t,0);return (u-x)*dx+(v-z)*dz;
          }):null;
        function stripe(start,end,offset,y,h,w,col){
          if(gap&&start<gap[1]&&end>gap[0]){
            if(start<gap[0])stripe(start,gap[0],offset,y,h,w,col);
            if(end>gap[1])stripe(gap[1],end,offset,y,h,w,col);
            return;
          }
          const n=graded?Math.ceil((end-start)/2):1,span=(end-start)/n;
          for(let i=0;i<n;i++)box(start+(i+.5)*span,y,offset,span,h,w,col,false,graded);
        }
        // Keep generic kerbs out of the detailed Brownlow Hill junction.
        const end=p.name==='Brownlow Hill'&&x===-273.2?len-35.27:len;
        for(let k=4;k<end-3;k+=6)stripe(k-1,k+1,0,.023,.007,.115,light);
        for(const s of [-1,1]){
          stripe(.3,end-.3,s*p.w/2,.025,.047,.16,0xaca697);
          stripe(.3,end-.3,s*(p.w/2-.21),.023,.007,.083,0xd6b555);
        }
      }
      if(len<18)continue;
      for(let q=9;q<len-5;q+=main?21:28){
        const side=r()>.5?1:-1,offset=(p.w/2+.82)*side;
        const Xp=x+q*dx-dz*offset,Zp=z+q*dz+dx*offset;
        if((Xp>83&&Xp<192&&Zp>364&&Zp<446)||!outsideCore(Xp,Zp)||!inside([data.edge],Xp,Zp)||occupied(Xp,Zp,4.8)||roads.some(([u,v])=>(Xp-u)**2+(Zp-v)**2<9**2))continue;
        // Keep the Guild forecourt clear for the actual steps, shelter and planting.
        const guildStreet=pleasant||(Zp>=149&&Zp<333&&Xp<32&&Xp>Math.max(-110,74-Zp*.68))
          ||(Zp>92&&Zp<149&&Math.abs(Xp-48.7+.6*(Zp-94.2))<15)
          ||(Xp>13&&Xp<36&&Zp>=149&&Zp<192);
        // The Teaching Hub forecourt has bespoke lights, seats and planting.
        const peach=(Xp>112&&Xp<351&&Zp>19&&Zp<50)||(Xp>158&&Xp<174&&Zp>=50&&Zp<104)
          ||(Xp>234&&Xp<251&&Zp>=50&&Zp<106);
        const hubCourt=Xp>230&&Xp<269&&Zp>111&&Zp<143;
        // The sculpture court has its own seating and planting. Keep
        // the path scatter out of the stone pad and its two approaches.
        const dover=(Xp> -104&&Xp<14&&Zp> -143&&Zp< -69)
          ||(Xp> -54&&Xp< -34&&Zp>= -69&&Zp< -56);
        const brownlow=p.name==='Brownlow Street'||(Xp> -178&&Xp< -104&&Zp> -190&&Zp< -81)||inNewton(Xp,Zp)||inNewtonJunction(Xp,Zp);
        const medical=dover||brownlow||inLondonStreet(Xp,Zp)||(Xp> -241&&Xp< -122&&Zp> -286&&Zp< -236)||(Xp> -126&&Xp< -58&&Zp< -231&&Zp> -313)||(Xp>-69&&Xp<113&&Zp<-201&&Zp>-259)||(Xp> -41&&Xp<14&&Zp> -93&&Zp< -61)||Zp<-58&&Zp>-252&&Xp>(Zp<-219?-65:13)&&Xp<139;
        if(onApproach(Xp,Zp)||inHartCourt(Xp,Zp)||inBeach(Xp,Zp)||nearLennon(Xp,Zp)||inGrove(Xp,Zp)||inCrown(Xp,Zp)||inVillage(Xp,Zp)||(Xp>186&&Xp<225&&Zp>367&&Zp<458)||inGarden(Xp,Zp)||inSchoolCourt(Xp,Zp)||inSport(Xp,Zp)||medical||inWalk(Xp,Zp)||guildStreet||peach||hubCourt||lowerCourts.some(footprint=>inside([footprint],Xp,Zp))||(Xp>89&&Xp<111&&Zp>92&&Zp<181)){
          if(!occupied(Xp+dx*5-dz*1.6*side,Zp+dz*5+dx*1.6*side,3))r();
          continue;
        }
        roads.push([Xp,Zp]);
        // Preserve the random sequence for subsequent streets when the
        // hospital's own lamps replace the automatically placed furniture.
        const withBench=!main&&r()<.55;
        if(inside([linkReserve],Xp,Zp)){
          if(!occupied(Xp+dx*5-dz*1.6*side,Zp+dz*5+dx*1.6*side,3))r();
          continue;
        }
        set(Xp,Zp,a);
        const height=main?6.8:4.3,base=buildings.heightAt(Xp,Zp);
        const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[Xp+u*.076,Zp+v*.076]);
        buildings.grid.add({rings:[ring],base,top:base+height},Xp-.08,Zp-.08,Xp+.08,Zp+.08);
        box(0,height/2,0,.103,height,.103,charcoal);
        box(0,.48,0,.165,.96,.165,0x394656);
        box(0,height,-side*.22,.29,.14,.72,0x36434a);
        box(0,height-.09,-side*.22,.255,.05,.64,0xfffbd7);
        if(withBench){
          for(const s of [-.81,.81])box(2.3+s,.25,0,.12,.5,.52,charcoal);
          for(let j=0;j<5;j++)box(2.3,.5,j*.11-.22,2.22,.088,.094,0xa46e49);
          seating(buildings,matrix,2.3,.544,0,2.2,side>0?0:Math.PI);
          for(let j=0;j<3;j++)box(2.3,.64+j*.12,.26*side,2.22,.1,.073,0xb37748);
          for(const s of [-.81,.81])box(2.3+s,.668,.263*side,.064,.46,.074,charcoal);
          const corners=[[-1.1,-.32],[1.1,-.32],[1.1,.32],[-1.1,.32]].map(([u,v])=>[Xp+dx*(2.3+u)-dz*v,Zp+dz*(2.3+u)+dx*v]);
          buildings.grid.add({rings:[corners],base,top:base+.9},Xp-4,Zp-4,Xp+4,Zp+4);
        }
        const tx=Xp+dx*5-dz*1.6*side,tz=Zp+dz*5+dx*1.6*side;
        if(!occupied(tx,tz,3)&&r()<.62&&Math.hypot(tx-206,tz-125)>6&&!(tx>230&&tx<269&&tz>111&&tz<143))planted.push(tx,tz);
      }
    }
  }
  const atlas=new T.CanvasTexture(tx);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  const type=new T.MeshBasicMaterial({map:atlas});
  const group=new T.Group();
  for(const b of clusters.values()){
    for(const txt of [false,true]){
      const positions=txt?b.s:b.p;
      if(!positions.length)continue;
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      if(txt)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
      else{geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3))}
      geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,txt?type:paint);
      mesh.userData.limit=txt?63:145;
      group.add(mesh);
    }
  }
  return {group,markers,planted};
}

// A small patch follows the camera in whole tiles. Sample the land-cover
// map in the vertex shader so no blades grow through paths and crossings.
export function grassPatch(texture,field){
  const r=rng(394),pos=[],roots=[],colors=[],size=32;
  for(let j=0;j<9200;j++){
    const x=r()*size,z=r()*size,h=.031+r()*.056;
    const c=new T.Color([0x94aa49,0xadc85a,0xa1bb56,0xcacc67][j%4]).multiplyScalar(.77+r()*.33);
    for(let i=0;i<3;i++){
      const a=j*1.3+i*2.08,dx=Math.cos(a)*.018,dz=Math.sin(a)*.018;
      pos.push(x-dx,0,z-dz,x+.022+dz,h,z+dx*1.8,x+dx,0,z+dz);
      roots.push(x,z,x,z,x,z);
      colors.push(c.r*.41,c.g*.41,c.b*.41,c.r,c.g,c.b,c.r*.55,c.g*.55,c.b*.55);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('root',new T.Float32BufferAttribute(roots,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const {h,nx,nz,x0,z0,step}=field.hill;
  const hills=new T.DataTexture(h,nx,nz,T.RedFormat,T.FloatType);
  hills.needsUpdate=true;
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,
    uniforms:{hills:{value:hills},ground:{value:texture},rect:{value:new T.Vector4(field.x0,field.z0,field.W,field.D)}},
    vertexShader:`
      uniform sampler2D ground, hills;
      float terrain(vec2 p){
        vec2 q=(p-vec2(${x0}.0,${z0}.0))/${step}.0;
        if(any(lessThan(q,vec2(0.)))||any(greaterThanEqual(q,vec2(${nx-1}.0,${nz-1}.0))))return 0.;
        ivec2 i=ivec2(q);
        vec2 f=fract(q);
        float b=texelFetch(hills,i+ivec2(1,0),0).r, c=texelFetch(hills,i+ivec2(0,1),0).r;
        float w=1.-f.x-f.y;
        return w>=0.?w*texelFetch(hills,i,0).r+b*f.x+c*f.y :
          -w*texelFetch(hills,i+ivec2(1,1),0).r+b*(1.-f.y)+c*(1.-f.x);
      }
      uniform vec4 rect;
      attribute vec2 root;
      varying vec3 rgb;
      void main(){
        const float patchSize=${size.toFixed(1)};
        // Wrap a whole blade together. Collapse masked blades to a point
        // so they cannot form a sheet over sunken steps or courtyards.
        vec2 p=root+patchSize*floor((cameraPosition.xz-root)/patchSize+0.5);
        vec2 uv=(p-rect.xy)/rect.zw;
        vec3 s=texture2D(ground,vec2(uv.x,1.-uv.y)).rgb;
        float lawn=step(s.r*1.12,s.g)*step(s.b*1.6,s.g);
        float growth=lawn*(1.-smoothstep(6.,15.,distance(p,cameraPosition.xz)));
        p+=(position.xz-root)*growth;
        float y=terrain(p)+position.y*growth;
        rgb=color*mix(.83,1.06,s.g);
        gl_Position=projectionMatrix*viewMatrix*vec4(p.x,y-.001,p.y,1.);
      }
    `,
    fragmentShader:`
      varying vec3 rgb;
      void main(){
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }
    `
  });
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.name='Meadow grass';
  return mesh;
}
