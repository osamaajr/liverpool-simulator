const iron=0x24272c,lead=0x48505b,steel=0xb8bfc0,clay=0xa34930,soot=0x764333;
const pi=Math.PI;

// The outer two bays are full depth. The middle folds stop short of
// the rooftop plant deck, leaving the cooling fans visible from above.
export function foldedRoof(m,L,D){
  const {box,piece,profile,post,rod}=m,p=L/5;
  const slope=Math.atan2(2.62,p/2),span=Math.hypot(p/2,2.62);
  for(let i=0;i<5;i++){
    const x=(i+.5)*p;
    const spans=i===0||i===4?[[-D,0]]:[[-D,-D+3.83],[-4.05,0]];
    for(const [a,b] of spans){
      const z=(a+b)/2,d=b-a;
      profile([[x-p/2,8.21],[x+p/2,8.21],[x,10.94]],a+.02,d-.04,iron);
      box(x,10.99,z,.168,.144,d+.27,steel);
      for(const s of [-1,1]){
        piece(x+s*.25*p,9.64,z,span+.07,.119,d+.26,0x839194,-s*slope);
        for(let j=0;j<6;j++){
          const u=(j+.5)/6;
          box(x+s*p*u/2,11.024-2.62*u,z,.042,.068,d+.21,0xbac2bf);
        }
        for(const end of [a-.126,b+.126])piece(x+s*.25*p,9.62,end,span+.116,.194,.096,lead,-s*slope);
      }
    }
  }
  box(L/2,8.81,-D/2,3*p,.22,D-7.74,0x525960);
  for(const d of [-4.41,-D+4.17]){
    for(let j=0;j<=12;j++)box(p+j*p/4,9.43,d,.055,1.04,.054,steel);
    for(const y of [9.44,9.92])box(L/2,y,d,p*3,.052,.048,steel);
  }
  // Twin banks of axial fans, with a narrow walkway and return pipes.
  for(const s of [-1,1]){
    const z=-D/2+1.63*s;
    for(const offset of [-.21,.21])rod(p+.2,9.17,z+s*1.81+offset,4*p-.12,9.17,z+s*1.81+offset,.13,steel);
    for(let j=0;j<5;j++){
      const x=L/2+(j-2)*3.81;
      box(x,9.4,z,3.65,1.23,2.63,0x959d9b);
      for(const y of [9.05,9.45,9.85])box(x,y,z+s*1.323,3.51,.155,.05,lead);
      post(x,10.05,z,1.09,.15,steel);
      post(x,10.14,z,.942,.06,iron);
      post(x,10.22,z,.146,.11,steel);
      for(let k=0;k<6;k++){
        const a=k*pi/3;
        rod(x,10.188,z,x+.905*Math.sin(a),10.188,z+.905*Math.cos(a),.058,0x767e83);
      }
    }
    // Screened vents above the north gable facing the old engine room.
    const x=L-p/2,zBox=-D/2+4.54*s;
    box(x,11.26,zBox,2.55,1.81,2.55,iron);
    box(x,12.23,zBox,2.73,.15,2.73,0x858c91);
    for(let k=0;k<7;k++)for(const v of [-1,1]){
      box(x+v*1.29,11.1+.143*k,zBox,.105,.067,2.56,lead);
      box(x,11.1+.143*k,zBox+v*1.29,2.56,.067,.105,lead);
    }
  }
}

// Two loading openings in the gable facing the new plant. The wall
// supports a shallow fenced platform above the Ashton Street apron.
export function loadingBay(m,mat,datum){
  const {box,post,local,obstacle,rod,piece}=m;
  const brick=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,mat.brick);
  const width=11.72;
  local(0,-width,-pi/2,()=>{
    for(const x of [3.59,8.13]){
      box(x,2.246,.113,3.54,3.79,.24,iron);
      box(x,2.28,.243,3.16,3.41,.062,0x434749);
      for(let j=0;j<20;j++)box(x,.648+j*.165,.281,3.166,.035,.038,0x747676);
      for(const s of [-1,1])box(x+s*1.67,2.275,.265,.121,3.63,.153,steel);
      box(x,4.097,.246,3.58,.219,.32,0x878f90);
      box(x,4.29,.216,.51,.13,.29,iron);
      box(x,4.25,.373,.414,.063,.037,0xf4dbc0);
      for(let k=-4;k<=4;k++){
        const a=k*.203;
        piece(x+Math.sin(a)*.977,4.151+Math.cos(a)*.63,.1,.204,.196,.18,clay,-a);
      }
    }
    for(const [x,w] of [[.94,1.81],[5.86,1.09],[10.78,1.81]]){
      brick(x,1.968,.117,w,3.002,.275,soot);
      box(x,.536,.176,w,.28,.326,0x514a45);
    }
    // Recessed ironwork at the ends, stone cappings and rail sockets.
    box(5.86,.143,1.865,11.61,.82,3.75,0x726155);
    box(5.86,.56,1.895,11.71,.13,3.79,0xada597);
    obstacle(5.86,1.902,11.72,3.84,datum+1.93,datum-.32);
    function rail(w){
      for(const y of [.79,1.51,1.64])box(w/2,y,0,w,.049,.056,iron);
      const n=Math.ceil(w/.159);
      for(let j=1;j<n;j++){
        const x=w*j/n;
        box(x,1.237,0,.031,1.22,.031,iron);
        post(x,1.84,0,.045,.064,iron);
      }
    }
    for(const x of [.29,5.86,width-.29]){
      brick(x,1.005,3.62,.468,1.49,.454,clay);
      box(x,1.78,3.62,.54,.116,.544,0xa79a8b);
      if(x<7)local(x,3.62,0,()=>rail(5.57));
    }
    for(const x of [.25,width-.25])local(x,0,-pi/2,()=>rail(3.64));
    for(const x of [.48,11.25]){
      rod(x,.47,.36,x,9.81,.36,.061,iron);
      for(const y of [1.1,4.94,8.6])post(x,y,.36,.092,.085,lead);
    }
  });
}

export function engineStacks(T,m,mat,datum){
  const {solid,box,post,rod,local,obstacle}=m;
  const shape=new T.CylinderGeometry(1,1,1,8);
  local(1.26,-1.13,0,()=>{
    const collar=(y,r,h,c)=>solid(shape,0,y,0,r,h,r,c,mat.brick,[0,0,2.05,h/2.56]);
    solid(new T.CylinderGeometry(.77,1,1,8),0,11.52,0,1.58,24.77,1.58,soot,mat.brick,[0,0,1.92,9.68]);
    for(const [y,r] of [[4.71,1.61],[9.95,1.53],[10.37,1.53],[18.93,1.37],[23.53,1.39],[23.8,1.44]])
      collar(y,r,.185,clay);
    // Tall recessed panels alternating with terracotta ribs on each face.
    for(let i=0;i<8;i++)local(0,0,(i+.5)*pi/4,()=>{
      box(0,21.28,1.188,.629,4.23,.063,0x4a3432);
      for(let j=0;j<5;j++)box(0,19.55+j*.801,1.23,.627,.129,.07,clay);
      for(const s of [-1,1])box(.401*s,21.28,1.205,.122,4.22,.16,clay,mat.brick);
    });
    collar(24,1.43,.244,0x62544e);
    collar(24.16,1.29,.144,lead);
    collar(24.234,1.05,.028,0x181719);
  });
  // The boxed ridge ventilator has louvres on both sides.
  box(5.96,15.035,-5.86,7.2,2.44,2.49,0x282e35);
  box(5.96,16.29,-5.86,7.46,.17,2.67,lead);
  for(const s of [-1,1]){
    for(let j=0;j<10;j++)box(5.96,14.69+j*.143,-5.86+s*1.263,7.12,.074,.137,0x535c64);
    for(let j=0;j<=4;j++)box(2.4+j*1.786,15.37,-5.86+s*1.29,.084,1.76,.15,iron);
  }
  // Four stainless flues in a compact braced frame at the rear corner.
  // The return ties connect to the masonry below the chimney's neck.
  const u=13.29,d=-13.8;
  box(u,1.69,d,2.06,3.75,2.09,lead);
  obstacle(u,d,2.09,2.09,datum+29.6,datum-.32);
  for(const i of [-1,1])for(const j of [-1,1]){
    const x=u+i*.465,z=d+j*.46,h=29.48+(j+i)*.16;
    post(x,h/2,z,.291,h,j>0?0xb4bdc2:0xc3cccd);
    post(x,h+.013,z,.257,.029,iron);
    for(let y=4.2;y<h;y+=3.05)post(x,y,z,.315,.066,lead);
  }
  for(let k=0;k<7;k++){
    const y=4.08+k*3.57;
    for(const s of [-1,1]){
      box(u,y,d+s*.767,1.66,.109,.099,steel);
      box(u+s*.766,y,d,.106,.109,1.64,steel);
      if(k<6)rod(u-.66*s,y,d,u+.66*s,y+3.57,d,.053,lead);
    }
  }
  for(const y of [16.6,18.26]){
    rod(u,y,d,1.26,y,-1.13,.095,steel);
    rod(u,y,d,10.11,y,-5.82,.093,steel);
  }
  rod(u,16.6,d,1.26,18.26,-1.13,.077,steel);
  rod(10.11,12.53,-5.82,10.11,18.29,-5.82,.115,steel);
}
