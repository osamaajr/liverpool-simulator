import {surface} from '../garden.js';
import {rng,inside} from '../geom.js';
import {bicycle} from './bicycle.js';
import {parkAxis,path,rect,bays,saplings} from './lennon-plan.js';

const pi=Math.PI,steel=0xb1b6b2,iron=0x28353b,edgeStone=0xd2c9b7;
export function linearPark(T,m,mat,{edge,patch}){
  const {solid,box,post,rod,local,contact,obstacle,face,sit}=m;
  const {pavers,art,shrub,timber}=mat,r=rng(7995);
  const grass=surface(true),ball=new T.IcosahedronGeometry(1,0);
  grass.vertexColors=grass.userData.uv=true;grass.map.repeat.set(.14,.07);
  const lawn=(p,h=.056)=>patch(p,h,grass,0xd3e5bf);
  const bike=bicycle(T,m),shade=new T.CircleGeometry(1,12).rotateX(-pi/2);
  const conical=new T.CylinderGeometry(1,.42,1,12);
  function lantern(x,z,y=.05){
    post(x,y+2.39,z,.052,4.78,iron);post(x,y+.66,z,.092,1.32,iron);
    post(x,y+1.32,z,.099,.051,steel);
    solid(conical,x,y+4.76,z,.126,.363,.126,iron);
    solid(conical,x,y+5.017,z,.212,.239,.212,0xfff6db);
    post(x,y+5.16,z,.232,.089,iron);
    for(const dx of [-1,1])rod(x+dx*.116,y+4.9,z,x+dx*.222,y+5.13,z,.017,iron);
    obstacle(x,z,.167,.167,y+5.19);
  }
  function bin(x,z,a=0){
    local(x,z,a,()=>{
      box(0,.499,0,.622,.936,.541,0x50555a);
      box(0,1.01,0,.653,.192,.586,0x72797a);
      for(const s of [-1,1])box(0,1.02,.297*s,.467,.119,.014,0x181b22);
      box(0,.647,.279,.183,.22,.013,0x183361);
      box(0,.662,.287,.079,.105,.007,0xe6e3ce);
      obstacle(0,0,.64,.56,1.1);
    });
  }
  // Rounded leaf masses, low herbaceous drifts, seed heads and grasses.
  // Give each bank a different size mix and follow its retaining slope.
  function bush(x,z,b,h,tint=0xd6e5ad){
    const d=h*.615;
    solid(ball,x,b+h*.441,z,d,h*.52,d*.91,tint,shrub);
    for(let j=0;j<5;j++){
      const u=x+.65*d*Math.sin(j*2.51),v=z+.59*d*Math.cos(j*2.51);
      solid(ball,u,b+h*(.361+r()*.35),v,d*.63,h*.363,d*.582,tint,shrub);
    }
  }
  const blades=[];
  for(let i=0;i<26;i++){
    const t=i*2.4,b=.27+r()*.63,h=(1.29-b)*(.5+r()*.61);
    const dx=Math.sin(t)*b,dz=Math.cos(t)*b;
    blades.push(dx*.21-.061,0,dz*.21-.026,dx*.21+.061,0,dz*.21+.026,dx,h,dz,
      dx*.21+.061,0,dz*.21+.026,dx*.21-.061,0,dz*.21-.026,dx,h,dz);
  }
  const tuft=new T.BufferGeometry();
  tuft.setAttribute('position',new T.Float32BufferAttribute(blades,3));tuft.computeVertexNormals();
  function bed(p,h=.108,size=.87,density=2.18){
    const y=typeof h==='number'?()=>h:h;
    patch(p,h,mat.chip,0x866353);
    const xx=p.map(v=>v[0]),zz=p.map(v=>v[1]),x0=Math.min(...xx),x1=Math.max(...xx),z0=Math.min(...zz),z1=Math.max(...zz);
    const rings=[p];
    for(let i=0;i<(x1-x0)*(z1-z0)*density;i++){
      const x=x0+r()*(x1-x0),z=z0+r()*(z1-z0);
      if(!inside(rings,x,z))continue;
      const b=y(x,z),s=(.31+r()*.62)*size,wave=Math.sin(x*1.41+z)*Math.cos(z*1.83);
      if(i%3===0){
        solid(tuft,x,b-.047,z,s*.75,s*1.42,s*.8,wave>.21?0xbc9b63:0x79934a);
      }else if(i%4===1){
        bush(x,z,b-.071,s*1.26,wave>.26?0xe0eea6:0x9bbdb3);
      }else{
        solid(ball,x,b+s*.28,z,s*.688,s*.443,s*.675,wave<-.46?0xd9a786:0xd9daa1,shrub);
        if(wave>.13)for(let j=0;j<5;j++)
          solid(ball,x+(r()-.5)*s*.64,b+s*(.63+r()*.14),z+(r()-.5)*s*.65,.042,.071,.043,
            wave>.57?0xe88047:i%2?0xe8d8c4:0xc291bd);
      }
    }
  }
  // The path is slightly oblique to the hall. Kerbs return around every
  // bench recess, with a wider opening at the lower ground entrance.
  lawn(rect(30.57,-6.4,45.78,64.54));
  patch(path(-6.68,65),.075,pavers);
  patch([[28.73,16.3],[parkAxis(16.3)-1.49,16.3],[parkAxis(21.35)-1.49,21.35],[30.55,21.35],
    [30.55,19.4],[28.73,19.4]],.075,pavers);
  for(const s of [-1,1]){
    const X=z=>parkAxis(z)+1.49*s;
    let start=s===1?-5.13:2.7;
    for(const [z,side] of [[18.825,-1],...bays].sort((a,b)=>a[0]-b[0])){
      if(side!==s)continue;
      const court=z===18.825,w=court?2.525:1.42,a=z-w,b=z+w;
      edge([[X(start),start],[X(a),a]],.149,.129,edgeStone);
      const d=court?0:1.525*s;
      if(court){
        edge([[31,a],[X(a),a]]);edge([[30.63,b],[X(b),b]]);
      }else{
        const bay=[[X(a),a],[X(a)+d,a],[X(b)+d,b],[X(b),b]];
        edge(bay,.149,.129,edgeStone);
        patch(bay,.075,pavers);
        local(X(z)+s*.908,z,-s*pi/2-.015,bench);
      }
      start=b;
    }
    edge([[X(start),start],[X(64.54),64.54]],.149,.129,edgeStone);
  }
  function bench(){
    // Generation 50 cantilever frame, timber slats and two loop arms.
    contact(0,.08,-.397,2.11,.984);
    for(const s of [-1,1]){
      const x=.768*s;
      box(x,.112,-.036,.198,.068,.477,iron);
      box(x,.268,0,.106,.324,.184,iron);
      rod(x,.123,-.084,x,.455,-.216,.067,iron);
      rod(x,.408,.3,x,.408,-.211,.048,iron);
      rod(x,.415,-.206,x,.991,-.373,.046,iron);
      let last=[x,.482,.127];
      for(let i=0;i<=11;i++){
        const t=i*pi/11,p=[x,.595-.131*Math.cos(t),.126+.151*Math.sin(t)];
        rod(...last,...p,.021,iron);last=p;
      }
      rod(...last,x,.726,-.29,.021,iron);
    }
    for(let k=0;k<6;k++){
      box(0,.466+Math.abs(2-k)*.006,-.18+k*.09,1.954,.057,.083,0xd1aa8b,timber);
      box(0,.537+.083*k,-.231-.022*k,1.954,.075,.054,0xd1aa8b,timber);
    }
    sit(0,.501,.03,1.954);
    obstacle(0,-.052,1.94,.562,1.02);
  }
  // Three low links to the grass grids along the translucent base.
  for(const z of [33.2,51.1]){
    const end=parkAxis(z)-1.57;
    for(let x=30.85;x<end;x+=.29)for(let j=0;j<9;j++)
      box(x,.067,z-1.23+j*.29,.227,.025,.216,0xaaa58e);
  }
  for(const [x,z,k] of saplings){
    solid(shade,x,.071,z,.89,1,.88,0x674c3a);
    if(z>21&&z<60&&Math.floor(z)%3===0){
      bed(rect(x-.99,z-1.22,x+.99,z+1.22),.073,.56,4.3);
    }
    for(const s of [-1,1]){
      post(x+.461*s,.814,z,.042,1.55,0x92704e);
      rod(x+.461*s,1.348,z,x,1.28,z,.027,iron);
    }
    if(k!==1)for(let i=0;i<5;i++)solid(tuft,x+.66*Math.cos(i*1.26),.077,z+.66*Math.sin(i*1.26),.26,.34,.26,0x879947);
  }
  for(const z of [-3.6,11.51,23.27,35.56,49.82,61.31])lantern(parkAxis(z)+1.943,z);
  // The timber knee rail sits between a deep hedge and the street flags.
  for(let z=-4.54;z<64;z+=.64)bush(44.75,z,.044,1.14+r()*.368,0x9cbc91);
  for(let z=-4;z<=64;z+=2)box(45.42,.55,z,.096,1.04,.096,0x926b43);
  for(const h of [.443,.979])box(45.42,h,30,.086,.098,68,0xa98259);
  obstacle(45.04,29.7,1.126,68.77,1.16);
  for(const [a,b] of [[30.78,36.66],[39.86,45.42]]){
    for(let x=a;x<b;x+=.671)bush(x,63.96,.056,1.044,0x9da96d);
    obstacle((a+b)/2,64,b-a,.86,1.12);
  }
  bed([[40.83,-5.13],[44.31,-5.13],[45.47,-4.47],[45.43,-.36],[40.79,1.18]],.108,.92);
  edge([[40.83,-5.13],[44.31,-5.13],[45.47,-4.47]],.336,.38,0xd8d1c2);
  local(45.66,-1.85,pi/2,()=>{
    for(const x of [-.416,.416])post(x,.675,0,.037,1.27,steel);
    box(0,1.278,0,1.034,.521,.062,steel);face(0,1.278,.038,1.014,.5,art.grove);
  });
  // Four inverted U stands / eight spaces, opening onto the lower doors.
  for(let j=0;j<4;j++)local(32.415+j*1.03,20.177,pi/2,()=>{
    for(const s of [-1,1]){
      rod(.416*s,.056,0,.416*s,.769,0,.03,steel);
      rod(.416*s,.769,0,.347*s,.842,0,.03,steel);
    }
    rod(-.347,.842,0,.347,.842,0,.03,steel);
    if(j!==1)local(0,.112,j%2?pi:0,()=>bike([0xb85537,0,0x395d7e,0x36554d][j]));
    obstacle(0,0,1.516,.41,1.07);
  });
  bin(31.273,20.46,pi);bin(44.39,-5.914,pi);
  return {lantern,bed,bin,lawn};
}
