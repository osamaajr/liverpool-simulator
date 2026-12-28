import {line} from './exterior.js';
import {spineSkin} from './paddington-art.js';

const ink=0x20282e,steel=0x697781,white=0xfffdfa;

export function spineTower(T,m,{art},spine,cap,entrance,around){
  const {orient,slab,solid,finish,box,glass,face,label,overhang,contact}=m;
  const world=line([0,0],[1,0]),sheet=new T.PlaneGeometry(),skin=spineSkin(T);
  orient(world);slab(spine,cap,.41,0x586067);
  around(spine,(w,i)=>{
    const n=i%2?19:30;
    const band=(y,h,d,col)=>box(w/2,y,0,w+.06,h,d,col);
    box(w/2,cap/2,-.21,w,cap,.38,ink);
    // Offset the short elevations by whole panes so that the frit does
    // not start at the same cell on all four corners.
    const start=i===1?11:i===3?4:0;
    solid(sheet,w/2,30.21,.01,w,42.42,1,i===0?0xd3dfea:0xf3f9ff,skin,[start/30,321/1856,n/30,1534/1856]);
    for(let j=0;j<=n;j++)box(j*w/n,30.15,.088,j===0||j===n?.218:.052,42.33,.114,0x20313a);
    for(let j=1;j<12;j++)box(w/2,9+3.535*j,.063,w,.069,.103,0x1c2b33);
    band(51.92,1.86,.27,ink);band(cap-.55,1.23,.19,0x2a363e);
    band(cap-.08,.16,1.42,0x222932);band(9,.36,.38,ink);
    // Crown lettering and small branching mark.
    if(i!==0){
      label('Spine',w-4.75,52.32,.257,5.74,2.05,white,false);
      const x=w-8.43;
      for(const [a,b,c,d] of [[0,-.68,-.49,.26],[-.49,.26,.12,.73],[.12,.73,.53,-.13],
        [.53,-.13,0,-.68],[-.49,.26,.53,-.13],[0,-.68,.12,.73]]){
        m.rod(x+a,52.36+b,.26,x+c,52.36+d,.26,.048,white);
      }
    }
    if(i%2===1){
      label('Royal College',5.82,52.78,.252,7.62,.92,white,true);
      label('of Physicians',5.82,51.81,.252,7.62,.92,white,true);
    }
    for(let j=0;j<n;j++){
      const q=w/n,u=(j+.5)*q;
      if((i===3&&j<4)||(i===0&&(j<7||j>24))||(i===1&&j>15)){
        for(let k=0;k<5;k++)face(u,k*1.76+.9,.058,q,1.752,art.fins,0x76848b);
        for(let k=0;k<4;k++)box(u+q*(k/4-.5),4.44,.122,.055,8.84,.192,ink);
      }else{
        solid(sheet,u,4.49,.038,q,8.92,1,white,skin,[(start+j)/30,1/1856,1/30,318/1856]);
        box(u-q/2,4.5,.13,.064,9,.149,ink);
      }
    }
    for(const y of [.14,3.22,4.51,7.83])band(y,.125,.33,ink);
    // Recessed paired service doors in the louvred returns.
    if(i===0||i===1){
      const x=i===0?4.6:w-2.5;
      box(x,1.68,.24,2.95,3.36,.17,ink);
      for(const side of [-1,1]){
        box(x+side*.695,1.65,.346,1.35,3.12,.084,0x414c51);
        box(x+side*.136,1.23,.439,.046,.64,.079,steel);
      }
      box(x,3.48,.303,1.19,.095,.264,white);
    }
    if(i===2){
      // Revolving entrance to the square, with a stainless threshold,
      // green inner screen and dot manifestations along the side lights.
      const u=w*.543;
      for(const s of [-1,1])entrance(u+s*2.47,.287,1.72);
      box(u,3.91,.18,4.83,1.25,.135,0x184333);
      label('Spine',u,3.89,.28,2.28,.69,white,false);
      m.post(u,3.083,.117,1.438,.263,ink);
      m.post(u,2.94,.117,1.423,.047,steel);
      m.post(u,.071,.117,1.462,.092,steel);
      m.post(u,1.52,.239,.073,2.84,steel);
      for(const side of [-1,1])m.local(u,.239,-side*Math.PI/4,()=>{
        glass(side*.62,1.52,0,1.24,2.79,0x709198);
        box(side*.62,1.04,0,1.24,.064,.046,steel);
        box(side*1.24,1.52,0,.037,2.8,.037,steel);
      });
      for(let j=-6;j<6;j++){
        if(Math.abs(j+.5)<2)continue;
        const a=(j+.5)*Math.PI/12;
        m.local(u+1.37*Math.sin(a),.117+1.37*Math.cos(a),a,()=>{
          glass(0,1.528,0,.367,2.807,0x78999b);
          box(-.18,1.527,0,.034,2.795,.039,steel);
          for(let k=-1;k<=1;k++)box(k*.113,1.37,.017,.046,.046,.01,white);
        });
      }
      m.obstacle(u,.731,2.61,1.473,3.23);
      contact(u,.078,.51,5.56,2.86);
    }
    if(i===3){
      const u=w*.809;
      box(u,4.72,.299,7.68,.264,1.87,ink);
      box(u,3.774,.18,6.12,1.5,.287,ink);
      label('The Base café',u,3.746,.357,4.59,.71,white,false);
      entrance(u,.36,5.67);
      for(const s of [-1,1])box(u+s*2.96,2.32,.3,.214,4.65,.519,0x273a3c);
      overhang(u,4.59,.39,7.64,1.09);
    }
    if(i===0){
      // The stair is on the north face, opposite the Novotel. The first
      // two flights span the deeper public floors. Upper landings coincide
      // with the transoms of the twelve office floors.
      const x=w/2;
      box(x,25.72,.26,15.83,51.44,.52,0x27373e);
      for(const side of [-1,1]){
        box(x+side*7.86,25.83,.76,.67,51.66,1.59,0x454d51);
        box(x+side*7.86,25.83,1.58,.64,51.66,.082,0x919697);
        for(let k=0;k<3;k++)box(x+side*(4.53+k*1.11),25.72,.85,.093,51.44,.65,ink);
      }
      const levels=[0,4.5,...Array.from({length:12},(_,j)=>9+j*3.535)];
      for(let j=1;j<levels.length;j++){
        const y=levels[j-1],rise=(levels[j]-y)/2,run=4.66;
        const length=Math.hypot(run,rise),angle=Math.atan2(rise,run);
        for(const side of [-1,1]){
          const mid=y+(side===1?.5:1.5)*rise,z=side===1?1.18:.74;
          m.piece(x,mid,z,length,.218,.29,0xb7c6ca,side*angle);
          m.piece(x,mid+.94,z,length,.077,.074,0xa8b8bf,side*angle);
          for(let k=-2;k<=2;k++)box(x+k*run/4,mid+.47+side*k*rise/4,z,.05,.94,.05,steel);
          box(x+side*2.97,mid+rise/2,.959,1.36,.23,.88,0x9eaab2);
        }
        box(x,levels[j],1.496,15.36,.12,.108,steel);
      }
      for(let j=-5;j<=5;j++){
        box(x+j*1.494,25.72,1.55,.084,51.44,.124,ink);
        if(j<5)glass(x+(j+.5)*1.494,25.72,1.46,1.49,51.44,0x66828d);
      }
      box(x,51.62,.8,16.37,.41,1.66,ink);
      box(x,.16,.82,16.36,.32,1.64,steel);
      m.obstacle(x,.8,16.39,1.6,51.84);
    }
  });
  // Roof plant arrangement traced from the aerial. The plant room sits
  // against the stair core, with two fan banks and a lower southern duct run.
  orient(line(spine[3],spine[2]));
  const metal=0xb2b9b9;
  box(21.55,cap+1.221,-19.55,16.87,2.442,13.17,steel);
  box(21.55,cap+2.48,-19.55,17.07,.18,13.36,0xd3cbb9);
  box(22.05,cap+2.72,-20.66,1.36,.29,3.49,metal);
  for(const x of [13.18,29.94])box(x,cap+2.68,-19.55,.224,.26,13.26,ink);
  for(const x of [9.78,35.68]){
    box(x,cap+1.14,-19.94,2.86,2.28,10.78,steel);
    for(let j=0;j<5;j++){
      const z=-24.12+j*2.08;
      m.post(x,cap+2.31,z,.94,.072,ink);
      m.post(x,cap+2.38,z,.19,.106,metal);
      for(let k=0;k<3;k++)m.local(x,z,k*Math.PI/3,()=>box(0,cap+2.36,0,1.82,.034,.056,steel));
    }
  }
  for(const x of [5.88,32.21]){
    box(x,cap+1.01,-19.92,3.11,2.02,9.8,metal);
    for(let j=0;j<10;j++)box(x,cap+2.04,-24.44+j,3.208,.064,.058,steel);
    box(x,cap+.86,-12.91,1.98,1.72,4.34,0xbfc9ca);
  }
  for(const z of [-10,-5.26]){
    box(21.8,cap+.71,z,32,1.42,1.65,metal);
    for(const x of [6.96,16.32,26.06,35.61]){
      box(x,cap+1.13,z,4.93,2.26,3.16,0xcbd1d1);
      for(let j=-2;j<=2;j++)box(x+j*.95,cap+2.28,z,.052,.057,3.16,0x9ea9ac);
    }
  }
  finish('The Spine · fourteen floors, glass stair and café');
}
