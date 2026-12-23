// The service elevation of the Donnan wing. The core stands out from
// the long row of window bays, immediately east of the vehicle barrier.
export function driveElevation(m,mat){
  const {box,post,local,obstacle,glass,overhang}=m;
  const brick=0xb96b54,copper=0xae513a,frame=0x9a9a92,shadow=0x26303a,cream=0xe0d9c6;
  function lights(x,y,z,w,h,n){
    box(x,y,z,w,h,.133,shadow);
    for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5);
      glass(u,y,z+.082,w/n-.068,h-.085,0xa6b9ba);
      box(u-w/(2*n),y,z+.11,.049,h,.079,frame);
    }
    box(x+w/2,y,z+.11,.049,h,.079,frame);
    for(const t of [-.5,.246,.5])box(x,y+t*h,z+.105,w,.051,.094,frame);
  }
  function doorway(width,tint){
    box(0,1.72,0,width,3.42,.63,0x484447);
    lights(0,1.52,.345,2.33,2.9,4);
    for(const s of [-1,1]){
      box(.103*s,1.12,.495,.031,.631,.048,cream);
      box((width/2-.23)*s,1.73,1.06,.306,3.41,.315,cream);
      obstacle((width/2-.23)*s,1.06,.306,.315,3.44);
    }
    box(0,3.489,.796,width+.58,.297,2.13,tint);
    box(0,3.652,.795,width+.615,.049,2.16,frame);
    overhang(0,3.33,.475,width,1.16);
    obstacle(0,.14,width,.632,3.43);
  }
  box(41.87,9.76,-37.83,4.48,19.52,10.38,brick,mat.brick);
  box(41.87,19.59,-37.83,4.6,.185,10.49,frame);
  obstacle(41.87,-37.83,4.48,10.38,19.68);
  local(41.94,-32.64,0,()=>doorway(4.32,0x863f32));
  for(let j=0;j<4;j++){
    const y=5.39+3.77*j;
    lights(42.64,y,-32.534,2.5,2.512,2);
    box(42.64,y-1.468,-32.495,2.55,.377,.157,shadow);
    box(42.64,y+1.373,-32.53,2.56,.132,.39,cream);
  }
  box(40.35,12.04,-32.295,1.067,16.79,.76,copper);
  for(let j=0;j<=10;j++)box(40.35,3.819+j*1.648,-32.298,1.119,.055,.809,0x703c32);
  for(const x of [40.08,40.63])post(x,20.64,-32.29,.222,.58,frame);
  for(const z of [-41.42,-39.57]){
    post(39.47,9.72,z,.104,19.33,frame);
    for(let k=1;k<8;k++)box(39.54,2.43*k,z,.36,.053,.261,shadow);
  }
  local(42.67,-58.8,-Math.PI/2,()=>{
    box(0,1.706,-.45,4.91,3.47,1.068,brick,mat.brick);
    obstacle(0,-.45,4.91,1.068,3.47);
    doorway(4.84,cream);
  });
  box(41.51,.283,-16.01,.285,.481,21.46,brick,mat.brick);
  box(41.51,.55,-16.01,.356,.074,21.51,cream);
  obstacle(41.51,-16.01,.31,21.46,.59);
  m.finish('Donnan · drive stair tower and covered entrances',213);
}
