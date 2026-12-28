import {rng} from '../geom.js';
import {line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {front,kerb,ribbon,nursery,nurseryFence,nurseryDrive,groveBank} from './donnan-plan.js';
import {donnanYard} from './donnan-yard.js';

const pi=Math.PI,iron=0x232927,metal=0x999d99,white=0xeeeae0,mark=0xdad8ce,amber=0xdeb446;
const at=front.xy;
export function donnanStreet(T,m,mat,uni,paving){
  const {local,box,post,solid,rod,finish,obstacle,walks,label}=m;
  const {asphalt,chip}=crossingArt(T);
  const {patch,court,grey,turf,bed}=paving;
  const random=rng(21534);
  patch(ribbon(0,3),grey,.042);
  patch(ribbon(1,2),asphalt,.062,0xe1e0e0);

  // Drop the west flags to the service entrance. Both ends taper to
  // the Oxford Street and Smithdown surfaces that meet these kerbs.
  for(const i of [1,2]){
    const west=i===1;
    const drop=(x,z)=>west?Math.min(1,Math.max(0,(Math.abs(z-327.82)-4.54)/1.36)):1;
    walks.add(kerb(i),west?-1:1,{width:west?2.778:2.69,tint:west?0xd4cec6:0xe1dbd1,road:.065,
      rise:.094,base:.086,taper:1.62,drop,surface:west?court.map:null});
  }
  local(...at(0,0),front.angle,()=>{
    function dash(a,b,d,len,step,w,colour=mark){
      for(let x=a;x<b-.04;x+=step){
        const l=Math.min(b-x,len);
        box(x+l/2,.075,d,l,.009,w,colour);
      }
    }
    dash(-27.15,105.1,7.982,2.057,6,.098);
    for(const [s,x,z] of [[1,12.08,2.76],[-1,-26.946,13.18]]){
      // White parking limits and a double yellow return at each end.
      const a=99.86,d=z+s*2.1;
      dash(x,a,d,.623,1.356,.078);
      for(const u of [x,a])box(u,.075,z+1.05*s,.081,.009,2.12,mark);
      for(const n of [.201,.395]){
        const end=s>0?-28.49:-28.61;
        if(x>end)dash(end,x,z+s*n,60,60,.072,amber);
        dash(a,105.5,z+s*n,7,7,.072,amber);
      }
      for(let u=-21.4;u<104;u+=21.8){
        box(u,.076,z+s*.25,.535,.018,.388,iron);
        for(let j=-3;j<=3;j++)box(u+j*.066,.088,z+s*.25,.024,.011,.36,0x60605d);
      }
    }
    for(const [u,d] of [[-17.9,2.28],[4.91,13.61],[26.56,2.298],[51.82,13.67],[74.52,2.27],[98.87,13.65]]){
      const s=d<8?1:-1;
      post(u,4.398,d,.082,8.647,metal);post(u,.706,d,.125,1.222,0x787e7e);
      rod(u,8.669,d,u,8.976,d+s*.944,.057,metal);
      box(u,8.99,d+s*1.22,.332,.132,.925,0x656963);
      box(u,8.918,d+s*1.248,.27,.039,.74,white);
      obstacle(u,d,.24,.24,8.84);
    }
    for(const [x,d] of [[-10.6,13.577],[17.3,2.19],[41.15,13.629],[62.34,2.19],[91.47,13.663]]){
      local(x,d,d>8?pi:0,()=>{
        post(0,1.53,0,.042,2.875,metal);
        box(0,2.777,.059,.535,.742,.06,iron);
        box(0,2.777,.093,.502,.707,.016,white);
        box(-.12,2.994,.103,.185,.199,.012,0x184ca1);
        label('P',-.12,2.991,.124,.123,.167,white,false);
        for(let j=0;j<5;j++)box(0,2.789-j*.069,.106,.328+j%2*.064,.022,.009,iron);
        obstacle(0,0,.095,.094,2.948);
      });
    }
    for(const [x,d] of [[-15.24,6.07],[3.92,9.73],[53.281,9.72],[69.48,6.12],[88.66,9.81]]){
      box(x,.071,d,.701,.012,.689,0x555558);
      for(let i=-2;i<=2;i++)box(x+.111*i,.083,d,.021,.009,.6,0x414349);
    }
  });
  finish('Grove Street · parallel bays, signs and paving',258);
  donnanYard(T,m,mat,{...paving,asphalt,chip,uni});

  // The broad green rises away from the footway. Use metre coordinates
  // for the grass grain and the same surface for the player and tree roots.
  const nx=42,nz=86,land=new T.PlaneGeometry(1,1,nx,nz),{position,uv}=land.attributes;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const z=217+j*150/nz,x0=334.7+(322.5-z)*.07852+15.821;
    const x=x0+(418-x0)*i/nx,k=i+j*(nx+1);
    position.setXYZ(k,x,groveBank(x,z)+.013,z);uv.setXY(k,x,-z);
  }
  land.computeVertexNormals();
  solid(land,0,0,0,1,1,1,0xc4d1a1,turf);
  // Continue the access lane across the bank, sampling its two edges
  // separately. Level strips would disappear as the grass rises.
  const end=nurseryDrive.len;
  function surface(u0,u1,d0,d1,h,material,colour){
    const rows=Math.ceil((u1-u0)*2),g=new T.PlaneGeometry(1,1,3,rows);
    for(let j=0;j<=rows;j++)for(let i=0;i<=3;i++){
      const [x,z]=nurseryDrive.xy(u0+(u1-u0)*j/rows,d1-(d1-d0)*i/3);
      g.attributes.position.setXYZ(4*j+i,x,groveBank(x,z)+h,z);
      g.attributes.uv.setXY(4*j+i,x,-z);
    }
    g.computeVertexNormals();
    solid(g,0,0,0,1,1,1,colour,material);
  }
  surface(10,end,-2.25,2.25,.098,asphalt,0xd7d7d6);
  surface(11,end,2.25,3.73,.114,court,0xdfdddb);
  surface(11,end,-2.41,-2.25,.115,court,white);
  surface(11,end,2.25,2.41,.124,court,white);
  surface(end-3.34,end,3.73,7.33,.116,court,0xdfdddb);
  surface(end,end+1.53,-2.41,7.33,.113,court,0xdfdddb);
  const leaf=new T.IcosahedronGeometry(1,0);
  function scrub(u,d,w,h){
    const [x,z]=at(u,d),y=groveBank(x,z);
    for(let j=0;j<4;j++){
      solid(leaf,x+(random()-.5)*w*.915,y+h*(.197+.257*random()),z+(random()-.5)*w,
        w*(.29+.29*random()),h*(.33+.32*random()),w*(.36+.29*random()),
        [0x728242,0x899859,0x9ea863,0x6a7e3f][j],uni.shrub);
    }
  }
  for(const [x,z,s] of [[392.8,217.1,.87],[397.8,226.1,1.26],[400.2,233.1,.74]]){
    const [u,d]=[(x-334.7)*.07828-(z-322.5)*.99693,(x-334.7)*.99693+(z-322.5)*.07828];
    scrub(u,d,2.4*s,3.1*s);
  }
  for(const [a,b,d] of [[-42.59,-12.4,17.794],[12.64,56.77,17.913],[58.49,72.43,18.94],[90.9,102.17,18.97],
    [-36.17,-17,26.512],[29.22,55.23,26.77]]){
    for(let u=a;u<b;u+=.778+random())scrub(u,d+random()*.947,1.12+random()*1.085,.66+random()*1.789);
  }
  for(let i=0;i<124;i++){
    const u=-42.4+98.6*random();
    if(u>-10.93&&u<12.377)continue;
    const [x,z]=at(u,16.33+random()*1.52),y=groveBank(x,z);
    for(let j=0;j<5;j++)solid(leaf,x+random()*.32,y+.104,z+random()*.372,.091,.114+random()*.324,.13,
      j%2?0xb3a757:0x99a156,uni.shrub);
  }
  for(const u of [19.06,24.01,36.72,43.55,66.08,76.03,85.01])bed(at(u,-.753),at(u+2.57,-.753),.788,.551);
  finish('Grove Street · wooded bank and clearing',263);
  kidsInBloom(m,mat);
}

function kidsInBloom(m,mat){
  const {local,box,profile,slab,piece,glass,finish,obstacle,label,overhang}=m;
  const red=0xaf523f,blue=0x225884,roof=0xcac9bc,green=0x2b5944;
  const along=(a,b,fn)=>{const f=line(a,b);local(...a,f.angle,()=>fn(f.len))};
  const [a,b,c,d,,f,g,h,i]=nursery;
  // Angled wings with a third, higher barrel over the projecting room.
  slab(nursery,4.046,.236,roof);
  nursery.forEach((to,k)=>along(nursery[(k+1)%nursery.length],to,w=>{
    box(w*.5,2.061,-.108,w+.044,3.972,.244,red,mat.brick);
    box(w*.5,3.977,.108,w+.29,.176,.658,roof);
    box(w*.5,3.845,.368,w+.285,.088,.119,0x626264);
    if(k===5||w<6)return;
    const n=Math.floor(w/3.01);
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n;
      // The path from the turning head meets this bay. The entrance
      // joinery is inferred from the street-facing blue window frames.
      if(k===1&&j===2){
        box(x,2.037,.071,2.47,2.817,.156,blue);
        for(const s of [-1,1]){
          box(x+s*.573,2.116,.165,1.02,2.267,.047,0x344951);
          glass(x+s*.573,2.116,.197,1.017,2.26);
          box(x+s*.573,1.702,.235,1.064,.114,.074,blue);
          box(x+s*.119,1.782,.304,.037,.515,.06,metal);
        }
        box(x,.691,.206,2.58,.118,.45,metal);
        box(x,3.582,.805,3.114,.173,1.718,blue);
        overhang(x,3.483,.289,2.79,1.04);
        continue;
      }
      box(x,2.411,.033,2.326,2.117,.157,blue);
      glass(x,2.437,.117,2.161,1.959,0xbcd2d3);
      for(const s of [-1,1])box(x+.341*s,2.432,.138,.057,1.96,.058,blue);
      box(x,2.621,.142,2.24,.059,.068,blue);
    }
  }));
  for(const [u,v,w,y] of [[i,[369.9,243.1],b,a],[h,d,c,b]]){
    const p=[u,v,w,y],mid=(a,b)=>a.map((x,j)=>(x+b[j])/2);
    const ridge=[mid(u,y),mid(v,w)];
    along(...ridge,l=>{
      const r=line(u,y).len*.5+.344,t=Math.atan2(1.241,r);
      for(const s of [-1,1])local(0,0,s===1?0:pi,()=>{
        // Lay each long sheet up to the ridge.
        local(s*l*.5,0,pi/2,()=>{
          piece(r/2,4.646,0,Math.hypot(r,1.241),.133,l+.27,roof,-t);
          for(let j=-l/2;j<l/2;j+=.421)piece(r/2,4.717,j,Math.hypot(r,1.241),.047,.04,0xaaa99e,-t);
        });
      });
    });
    for(const [a,b] of [[p[0],p[3]],[p[2],p[1]]])along(a,b,r=>profile([[0,3.96],[r,3.96],[r/2,5.26]],-.16,.154,red));
  }
  along(g,f,w=>{
    const r=w/2+.37,curve=Array.from({length:17},(_,j)=>[w/2+(j/8-1)*r,6.399-.873*(j/8-1)**2]);
    profile([[-.36,3.7],[w+.36,3.7],...curve.slice().reverse()],-6.077,6.078,red);
    for(let j=1;j<curve.length;j++){
      const [x,y]=curve[j-1],[u,v]=curve[j];
      piece((x+u)/2,(y+v)/2,-2.63,Math.hypot(x-u,y-v)+.03,.177,7.05,0xa44538,Math.atan2(v-y,u-x));
      piece((x+u)/2,(y+v)/2-.106,.878,Math.hypot(x-u,y-v)+.04,.122,.109,iron,Math.atan2(v-y,u-x));
    }
    box(w/2,3.274,.082,w-.59,4.403,.154,blue);
    for(let j=0;j<6;j++)for(let k=0;k<4;k++){
      const x=.393+(j+.5)*(w-.79)/6,y=1.702+k*1.022;
      box(x,y,.166,(w-.79)/6-.076,.951,.043,0x425767);
      glass(x,y,.192,(w-.79)/6-.078,.948);
    }
    overhang(w/2,5.55,.219,w-.52,1.09);
  });
  for(let k=1;k<nurseryFence.length;k++)along(nurseryFence[k-1],nurseryFence[k],w=>{
    const n=Math.ceil(w/2.53);
    for(let j=0;j<=n;j++)box(j*w/n,1.487,0,.064,2.705,.066,green);
    box(w/2,1.156,0,w,1.971,.061,0xa3825d);
    for(let j=.048;j<w;j+=.106)box(j,1.191,.038,.052,1.917,.03,0x896644);
    for(let j=0;j<w;j+=.166)box(j,1.457,-.046,.019,2.576,.024,green);
    for(let j=0;j<6;j++)box(w/2,1.831+.179*j,-.051,w,.023,.038,green);
    obstacle(w/2,0,w,.18,2.83);
  });
  local(...front.xy(0,0),front.angle,()=>{
    for(const [u,w] of [[65.76,2.87],[84.09,4.498]])local(u,16.446,pi,()=>{
      box(0,1.816,0,w,1.184,.079,white);
      box(0,1.816,.048,w-.12,1.078,.022,0x574384);
      label('KIDS IN BLOOM',0,1.858,.083,w*.889,.492,white,false);
      for(let k=0;k<7;k++)box((k-3)*w*.122,1.459,.066,.119*w,.072,.014,[0x669ac1,0x97bd5a,0xe6b04b,0xd56d92][k%4]);
    });
  });
  finish('Grove Street · Kids in Bloom nursery');
}
