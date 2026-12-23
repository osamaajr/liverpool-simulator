import {line} from './exterior.js';

const pi=Math.PI,terra=0xa34f38,clay=0x8d4536,dark=0x67372c,iron=0x282b29,stone=0xb47056,slate=0x474e53;
export function veterinarySchool(T,m,mat,buildings,heightAt){
  const {face,box,matrix,local,solid,profile,piece,rod,finish}=m;
  const {brick,art}=mat;
  const record=buildings.records.find(b=>b.id==='w42737216'),r=record.rings[0];
  const f=line(r[1],r[0]),w=f.len,mid=w/2;
  // The higher practice returns behind the two-storey corner block.
  matrix.identity().setPosition(0,record.pad,0);
  m.slab(r.slice(2,8),15.658,5.142,slate);
  m.orient(f);matrix.elements[13]=heightAt(...f.xy(mid,1));
  const top=matrix.elements[13];
  record.top=top+22.57;
  box(mid,4.89,.042,w,12.122,.244,0x765049,brick);
  box(mid,.357,.163,w,1.553,.344,0x66423b,brick);
  for(const [h,b,d] of [[1.12,.175,.427],[5.183,.141,.312],[5.476,.305,.52],[6.202,.171,.39],
    [9.988,.148,.335],[10.267,.326,.402],[10.652,.137,.445],[10.881,.259,.545]]){
    box(mid,h,.173,w+.121,b,d,clay);
    box(mid,h+b/2,.186,w+.146,.043,d+.059,terra);
  }
  const head=new T.CircleGeometry(1,16,0,pi);
  function sash(x,y,z,b,h,k,arch=false){
    const v=y+h/2;
    box(x,y,z,b+.347,h+.347,.151,terra);
    box(x,y,z+.08,b+.115,h+.093,.098,0x442d26);
    face(x,y,z+.135,b,h,art.grid[k]);
    box(x,y-h/2-.113,z+.114,b+.447,.152,.231,clay);
    box(x,y-h/2-.049,z+.135,b+.483,.078,.256,stone);
    for(const s of [-1,1]){
      box(x+s*(b/2+.124),y,z+.079,.076,h+.066,.136,clay);
      box(x+s*(b/2+.093),y,z+.146,.044,h+.056,.033,stone);
    }
    if(!arch){
      box(x,v+.13,z+.052,b+.462,.192,.247,terra);
      for(const s of [-1,1])box(x+s*(b/2+.096),v+.084,z+.14,.231,.25,.109,clay);
      return;
    }
    const radius=b/2;
    solid(head,x,v,z+.125,radius,radius,1,0x465564);
    for(const [off,t,c] of [[.095,.128,terra],[.218,.041,clay],[-.019,.026,0xeeeae0]]){
      solid(new T.TorusGeometry(radius+off,t,5,18,pi),x,v,z+.13,1,1,.727,c);
    }
    for(let j=1;j<=5;j++){
      const a=j*pi/6;
      rod(x,v,z+.146,x+radius*Math.cos(a),v+radius*Math.sin(a),z+.145,.016,0xeae6da);
    }
    box(x,v+radius+.115,z+.207,.135,.337,.117,stone);
  }
  // Eleven regularly spaced windows, with low basement lights behind
  // the railings. The central three rise again into the cross gable.
  const step=(w-4.43)/11;
  for(let i=-5;i<=5;i++){
    const x=mid+step*i;
    for(const y of [3.148,8.069]){
      sash(x,y,.233,1.487,3.047,(Math.abs(i*7+(y>6?0:1)))%3);
      box(x,y,.383,.041,3.004,.033,0xe9e4dc);
    }
    box(x,.526,.343,1.46,.728,.091,iron);
    face(x,.529,.395,1.363,.641,art.grid[0],0x968677);
    if(i<5){
      const u=x+step/2;
      for(const h of [1.23,5.534,10.568])box(u,h,.278,.268,.292,.308,terra);
      if(i===-4||i===2)rod(u,.2,.446,u,10.862,.446,.053,iron);
    }
  }
  for(let j=0;j<63;j++)box((j+.5)*w/63,10.46,.356,.207,.299,.213,terra);
  // Hipped cross roof behind the street gable. The long central ridge
  // is higher and continues south to the rear of the wing.
  const A=[-.04,10.881,.276],B=[w+.04,10.881,.276],C=[w,10.881,-12.42],D=[0,10.881,-12.42];
  const L=[5.212,15.28,-6.05],R=[w-5.212,15.28,-6.05];
  for(const points of [[A,B,L],[B,R,L],[B,C,R],[C,D,R],[D,L,R],[D,A,L]]){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
    g.computeVertexNormals();solid(g,0,0,0,1,1,1,slate);
  }
  box(mid,10.565,-18.28,w-.37,1.448,35.911,slate);
  for(const s of [-1,1]){
    local(mid+s*8.842,-22.766,0,()=>{
      profile([[-5.94,11.173],[0,14.41],[5.94,11.173]],-12.94,24.7,slate);
    });
    const pitch=Math.atan2(6.49,5.38);
    piece(mid+s*2.697,14.038,-17.836,8.546,.187,36.463,slate,-s*pitch);
    for(let j=0;j<6;j++)piece(mid+s*2.568,14.4,-12.47-j*3.417,2.293,.112,1.61,0x738596,-s*pitch);
  }
  box(mid,17.331,-17.88,.268,.244,36.323,iron);
  profile([[mid-5.38,10.699],[mid,17.343],[mid+5.38,10.699]],-35.947,36.234,0x714238);
  const peak=17.349;
  for(const s of [-1,1]){
    for(const h of [0,-.486])piece(mid+2.773*s,peak-3.349+h,.384,8.814,h?.088:.244,.253,terra,-s*.882);
    for(let j=1;j<16;j++)box(mid+s*j*.31,peak-j*.375-.123,.532,.209,.241,.122,clay);
  }
  for(const i of [-1,0,1]){
    const h=i?1.655:3.234;
    sash(mid+i*step,11.22+h*.5,.358,1.455,h,0,true);
  }
  const shaft=new T.CylinderGeometry(1,1,1,8).rotateY(pi/8);
  const cap=new T.ConeGeometry(1,1,8).rotateY(pi/8);
  for(const i of [-2,-1,0,1,2]){
    // Pinnacles stand between the lancets, leaving each fanlight clear.
    const offset=i===0?0:Math.sign(i)*(Math.abs(i)===1?1.196:5.127);
    const x=mid+offset,h=peak-Math.abs(offset)*1.217;
    if(i)box(x,(9.91+h)/2,.411,.273,h-9.86,.374,terra);
    solid(shaft,x,h+.256,.427,.191,.829,.191,terra);
    solid(shaft,x,h+.607,.427,.223,.143,.223,clay);
    solid(cap,x,h+.999,.427,.219,.683,.219,clay);
  }
  // Octagonal oriels start on stepped corbels. Rotate the windows onto
  // the facets, with a ring of terracotta panels beneath the cone.
  for(const s of [-1,1]){
    const x=s<0?.449:w-.449;
    local(x,-.288,0,()=>{
      const band=(h,radius,depth,c)=>solid(shaft,0,h,0,radius,depth,radius,c);
      band(9.782,1.754,8.372,0x914737);
      for(const [j,radius] of [.684,1.027,1.264,1.495,1.723,1.827].entries())band(4.626+j*.212,radius,.236,j%2?terra:clay);
      for(const y of [5.961,6.266,9.981,10.364,13.128,13.732,14.023])band(y,1.846,.17,terra);
      for(let i=-3;i<=3;i++)local(0,0,i*pi/4,()=>{
        sash(0,8.077,1.659,.819,2.858,Math.abs(i)%3);
        sash(0,11.547,1.659,.789,1.482,0,true);
        for(let j=-2;j<=2;j++)box(j*.242,13.472,1.649,.169,.295,.124,0xaf6044);
        box(.665,9.617,1.628,.118,7.08,.116,clay);
      });
      solid(cap,0,16.248,0,1.981,4.409,1.981,slate);
      for(let j=0;j<8;j++){
        const t=(j+.5)*pi/4;
        rod(1.978*Math.sin(t),14.065,1.978*Math.cos(t),0,18.475,0,.027,0x384442);
      }
      band(14.151,2.009,.167,0x454b48);
      band(18.584,.086,.831,iron);
      band(18.917,.126,.121,iron);
      solid(cap,0,19.448,0,.097,1.006,.097,iron);
    });
    if(s>0)face(w-1.05,2.816,.473,1.913,1.676,art.vet);
  }
  finish('School of Veterinary Science · gable and corbelled turrets');
}
