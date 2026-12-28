import {passage,passageHeight} from './mount-pleasant.js';
import {rng} from '../geom.js';

// The connecting corridor is continuous through the changes of slope.
// Use one fine-grained finish from the entrance to the far landing.
function passageFloor(T,m,{texture,canvas}){
  const g=canvas(512,512),r=rng(7012);
  g.fillStyle='#f6f5f4';g.fillRect(0,0,512,512);
  for(let i=0;i<28800;i++){
    g.fillStyle=i%3?'#786e612c':'#ffffffaa';
    g.fillRect(r()*512,r()*512,1+r()*1.6,1+r());
  }
  const mat=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  mat.userData.uv=true;
  const panel=new T.PlaneGeometry(),{position,uv}=panel.attributes;
  return (a,b,left,right,tint)=>{
    // The change of width is independent of the change of level.
    const corners=[[left[1],b],[right[1],b],[left[0],a],[right[0],a]];
    for(const [i,[x,d]] of corners.entries()){
      position.setXYZ(i,x,passageHeight(d),-d);
      uv.setXY(i,x/2.4,d/2.4);
    }
    panel.computeVertexNormals();
    m.solid(panel,0,0,0,1,1,1,tint,mat);
  };
}

// The Street, from the Mount Pleasant lobby through to Guild Walk.
// Each station is shared with both Guild collision rings. The bow in the
// middle opens out to the seating bays along the Courtyard glazing.
export function guildPassage(T,m,materials){
  const {art,timber,paint,lights}=materials;
  const floor=passageFloor(T,m,materials);
  const {local,solid,box,face,piece,glass,post,sit,obstacle,finish}=m;
  const steel=0x979991,ink=0x293038,wood=0xd7a766,warm=0xffefd2,cream=0xe6e0d5;
  const pi=Math.PI,roundel=new T.CircleGeometry(1,40).rotateX(-pi/2);
  const directory=(x,y,z)=>{
    box(x,y,z,.899,1.157,.061,0x191e24);
    box(x,y+.017,z+.041,1.021,.621,.026,0x50a52b);
    for(const [i,s] of ['Guild Walk','Guild Shop','The Courtyard','Mountford Hall'].entries()){
      face(x-.058,y+.212-i*.121,z+.059,[.336,.353,.512,.514][i],.091,art.text(s));
      for(const sign of [-1,1])piece(x+.373,y+.21-i*.121+sign*.011,z+.064,.048,.01,.01,cream,sign*.56);
    }
  };
  // Public doors opening off the spine. The adjoining rooms terminate
  // behind the glass, without a collision wall across the main route.
  function sideDoors(w,y,name){
    const count=Math.floor(w/1.02);
    for(let j=0;j<count;j++)box((j+.5-count/2)*w/count,y+1.62,0,w/count-.007,3.37,.136,wood,timber);
    box(0,y+1.166,.081,2.163,2.365,.112,ink);
    for(const s of [-1,1]){
      box(s*.506,y+1.159,.153,.978,2.281,.074,0x3c3c43);
      box(s*.083,y+1.105,.206,.032,.37,.062,cream);
      for(let j=0;j<5;j++){
        box(s*.388,y+.47+j*.343,.205,.23,.289,.044,0x8c8980);
        face(s*.388,y+.47+j*.343,.231,.194,.257,art.glass);
      }
    }
    face(0,y+2.591,.092,1.77,.242,art[name]??art.text(name),ink);
  }
  const lamp=new T.CylinderGeometry(1,1,1,16);
  for(let i=1;i<passage.length;i++){
    const [a,l,r]=passage[i-1],[b,L,R]=passage[i];
    const y=passageHeight(a),Y=passageHeight(b),z=(a+b)/2,f=(y+Y)/2;
    const len=Math.hypot(b-a,Y-y),angle=Math.atan2(Y-y,b-a);
    const left=Math.min(l,L),right=Math.max(r,R),width=right-left,mid=(left+right)/2;
    // The floor follows the actual longitudinal section, including both
    // level landings. Keep the underside of the soffit clear of the camera.
    if(i>2&&i<8){
      const start=[11.045,11.045],end=[11.315,11.315],band=[11.615,11.615];
      const edge=[Math.min(15.365,r),Math.min(15.365,R)];
      floor(a,b,[l,L],start,0xb4b2b2);
      floor(a,b,start,end,0xc7d393);
      floor(a,b,end,band,0xb4b2b2);
      floor(a,b,band,edge,0xc4c2bf);
      if(edge[0]<r||edge[1]<R)floor(a,b,edge,[r,R],0xb4b2b2);
    }else floor(a,b,[l,L],[r,R],0xb4b2b2);
    local(mid,-z,pi/2,()=>{
      piece(0,f-.105,0,len+.013,.188,width+.06,0xaba8a8,angle);
      piece(0,f+3.42,0,len+.11,.21,width+.1,cream,angle);
      for(const k of [-1,1])piece(0,f+3.247,k*(width/2-.51),len+.03,.078,.91,wood,angle);
    });
    const lamps=Math.ceil(len/2.5);
    for(let j=0;j<lamps;j++){
      const t=(j+.5)/lamps,d=a+t*(b-a),h=passageHeight(d);
      for(const side of [-1,1])solid(lamp,(l+r+(L+R-l-r)*t)/2+side*1.24,h+3.302,-d,.101,.04,.101,0xffeed0,lights);
    }
    // Continuous opaque returns on the inside of the perimeter.
    for(const side of [1,-1]){
      const [u,U]=side===1?[l,L]:[r,R],w=Math.hypot(U-u,b-a);
      local((u+U)/2,-z,Math.atan2(b-a,U-u)+(side<0?pi:0),()=>{
        if(side===-1&&i>=4&&i<=6)return; // public rooms open off The Street
        box(0,f+1.55,-.111,w+.136,4.29,.221,side===1?0xe4e0d6:0xb89979);
        box(0,f+3.118,.067,w+.022,.231,.122,wood,timber);
        const doors=side===1?{3:'Union Brew',5:'Reception',7:'Stanley Theatre'}:{};
        if(side===-1&&i===3){
          // Point around the corner to the open gates, away from the lobby wall.
          box(0,f+1.71,.064,3.18,.64,.12,ink);
          face(.16,f+1.71,.132,2.33,.36,art.text('Guild Shop'));
          for(const s of [-1,1])piece(-1.29,f+1.71+s*.078,.138,.23,.045,.02,cream,s*.76);
        }else if(doors[i])sideDoors(w,f,doors[i]);
        else{
          for(let k=0;k<w-.5;k+=1.13)box(k-w/2,f+1.603,.014,.013,3.163,.017,0xb0a99b);
          if(w>4.7)directory(w*.17,f+1.55,.047);
          else if(w>2.6){
            box(0,f+1.527,.029,1.16,1.747,.055,ink);
            face(0,f+1.527,.067,1.08,1.681,art.banners[i%2]);
          }
        }
      });
    }
  }
  // Seven charcoal portals outboard of the through route. Lime inlays,
  // low upholstered benches, occasional tables and loose chairs alternate.
  const grade=Math.atan2(1.77,33.5);
  for(let i=0;i<7;i++){
    const d=13.31+3.16*i,h=passageHeight(d),x=15.63+.45*Math.sin(i*.55);
    for(const [u,col] of [[x,ink],[x+2.784,cream]]){
      box(u,h+1.621,-d,.209,3.275,.347,col);
      obstacle(u,-d,.209,.347,h+3.3,h-.17);
    }
    box(x+1.397,h+3.113,-d,3,.242,.347,ink);
    box(x+1.405,h+3.142,-d+.206,2.725,.06,.067,warm,lights);
    solid(roundel,x-.18,h+.013,-d,1.45,1,1.45,0xcbd79d,paint,null,
      new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),grade));
    if(i===0||i===3||i===6)continue;
    const z=-d-1.53,y=passageHeight(-z);
    if(i%2===0){
      local(x+2.11,z,-pi/2,()=>{
        box(0,y+.225,0,2.44,.411,.67,wood,timber);
        box(0,y+.448,0,2.317,.113,.664,ink);
        box(0,y+.572,-.292,2.429,.495,.102,ink);
        sit(0,y+.505,0,2.31,pi);
        obstacle(0,0,2.45,.695,y+.84,y-.13);
      });
      post(x+.863,y+.285,z,.042,.553,ink);
      post(x+.863,y+.565,z,.382,.067,0xe4c189);
      obstacle(x+.863,z,.673,.673,y+.6,y-.14);
    }else{
      for(const s of [-1,1]){
        const u=x+1.215+s*.43,v=z+s*.631,c=i===3?0x168b97:0x99b645;
        box(u,y+.384,v,.75,.21,.703,c);
        box(u,y+.651,v+s*.308,.772,.621,.117,c);
        for(const j of [-1,1])for(const k of [-1,1])post(u+j*.291,y+.181,v+k*.272,.028,.392,wood);
        obstacle(u,v,.775,.757,y+.985,y-.144);
        sit(u,y+.489,v,0,s>0?0:pi,'chair');
      }
    }
  }
  for(const [d,x,s,a] of [[7,9.628,'Guild Walk',0],[45.62,9.194,'Mount Pleasant',pi]]){
    const h=passageHeight(d);
    local(x,-d,a,()=>{
      box(0,h+2.876,0,2.177,.421,.096,ink);
      face(0,h+2.88,.057,1.611,.232,art.text(s));
      box(-.998,h+2.876,.057,.101,.397,.045,0x72b63e);
      local(0,-.056,pi,()=>face(0,h+2.88,.005,1.56,.232,art.text(a?'Guild Walk':'Mount Pleasant')));
      for(const side of [-1,1])box(side*.766,h+3.19,0,.028,.322,.028,steel);
    });
  }
  finish('Liverpool Guild · The Street and Courtyard seating',130);
}
