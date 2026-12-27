// East end of the Dental School, the projecting glazed corner and the
// taller Edwards Building. Heights measured from the hospital datum.
const pi=Math.PI,ink=0x252d32,white=0xe2e2dd,zinc=0xa4abad,trim=0x737c80,grey=0xaca9a5;
export function clinicalWing(T,m,wall,block,materials){
  const {box,local,post,rod,glass,face,overhang,solid}=m;
  function windowBay(x,y,z,w,h,n,seed){
    box(x,y,z,w,h,.19,ink);
    const pitch=w/n;
    for(let i=0;i<n;i++){
      const u=x-w/2+pitch*(i+.5);
      if((seed+i)%5===0)face(u,y-.135,z+.104,pitch-.091,h-.41,materials.art.blinds[i%4],0x9fabad);
      glass(u,y,z+.116,pitch-.088,h-.102,[0x81949e,0x8d9c9f,0x6e8290,0xbbcad2][(seed+i)%4]);
      box(u,y+h*.158,z+.132,pitch-.064,.057,.068,ink);
      if((seed+i)%9===2&&h>1.1){
        // Hopper sash propped open, top edge still at the transom.
        const t=h*.61;
        solid(new T.BoxGeometry(),u,y-h*.14,z+.244,pitch-.101,t,.047,0x7e949d,
          materials.paint,null,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.21));
      }
    }
    box(x,y-h*.5,z+.073,w+.09,.077,.31,ink);
    overhang(x,y-h*.5,z+.132,w,.28);
  }
  // The two halves of the grey extension meet at a full-height glazed
  // corner. A horizontal slot on the return sits above the exit.
  box(48.61,7.817,-21.38,23.85,5.064,9.63,0x787e81);
  box(42.1,7.817,-23.63,10.61,5.064,4.76,0x777d7f);
  for(const [x,z,w,a] of [[48.65,-16.535,23.85,0],[60.57,-21.38,9.73,pi/2],
    [48.63,-26.225,23.86,pi],[36.68,-21.37,9.68,-pi/2]]){
    local(x,z,a,()=>{
      const n=Math.ceil(w/2.52),pw=w/n;
      box(0,5.589,.018,w,9.36,.126,0xd5d2c9);
      box(0,6.939,.085,w,6.83,.148,0x3a424d);
      for(let i=0;i<n;i++)for(let j=0;j<7;j++)
        box((i+.5-n/2)*pw,4.036+j*.978,.163,pw-.032,.946,.058,
          (i+2*j)%5?0xa3aaaf:0x9ca5ab);
      box(0,10.403,.038,w+.428,.104,.454,zinc);
      if(a===pi/2)windowBay(2.873,6.684,.224,3.51,.536,2,5);
      else if(a===0||a===pi)for(let i=-2;i<=1;i++)windowBay(i*3.8,7.316,.223,3.37,1.91,3,i+3);
    });
  }
  // Wrap both sides of the corner, with horizontal rails continuing
  // unbroken around the landing.
  for(const [x,z,a] of [[58.816,-16.161,0],[60.99,-18.337,pi/2]])local(x,z,a,()=>{
    box(0,5.81,0,4.379,7.36,.197,ink);
    for(let j=0;j<9;j++){
      const y=2.61+j*.799;
      glass(0,y,.111,4.29,.762,j%3?0x728d93:0x586d76);
      box(0,y-.397,.157,4.36,.05,.074,trim);
    }
    for(const u of [-2.14,2.14])box(u,5.821,.167,.104,7.345,.141,zinc);
    for(const h of [2.148,9.477])box(0,h,0,4.53,.158,.604,zinc);
    box(0,1.56,-.116,4.387,1.189,.402,white);
  });
  block(59,-18.3,4.46,4.75,9.64);
  box(48.66,10.329,-21.32,23.763,.103,9.502,0xc1c3bc);
  box(41.83,10.411,-24.67,10.03,.106,3.56,0xb7bbb7);
  for(let i=0;i<9;i++)box(37.48+i*2.644,10.398,-21.38,.052,.04,9.13,zinc);
  // Narrow side route and metal fire escape behind the street tree.
  local(58.89,-8.74,pi/2,()=>{
    wall(0,2.65,-.18,14.85,3.45,.382,0xafa391);
    box(3.69,2.15,.058,1.672,2.32,.144,ink);
    box(3.69,2.15,.151,1.53,2.23,.076,0x484c4e);
    box(3.69,2.2,.21,1.44,.06,.08,white);
    box(3.69,3.49,.13,1.113,.212,.084,0x398c7a);
    box(3.69,3.837,.22,.476,.141,.342,white);
    for(let i=0;i<13;i++){
      box(.941-i*.277,1.181+i*.248,1.16,.307,.062,1.7,trim);
      for(const s of [-1,1])box(.94-i*.277,1.141+i*.248,1.16+s*.824,.321,.144,.049,ink);
    }
    for(const z of [.313,2.013]){
      for(const h of [.02,.63,1.074])rod(1.067,1.16+h,z,-2.53,4.274+h,z,.046,ink);
      for(let j=0;j<=4;j++)post(1.066-j*.9,1.697+.781*j,z,.034,1.099,ink);
      for(const y of [4.85,5.33])box(-3.365,y,z,1.73,.056,.056,ink);
      for(const x of [-4.14,-2.55])box(x,3.17,z,.073,4.41,.073,ink);
    }
    box(-3.389,4.18,1.16,1.729,.17,1.852,trim);
    box(-3.388,5.34,.077,1.476,2.213,.141,0x3e464a);
    block(-1.54,1.16,5.633,1.827,5.36);
  });
  // South face has three groups of three lites. No continuous ribbon
  // on the east elevation, only a slit to the stair and two small vents.
  wall(57.26,9.472,-37.91,10.43,18.02,18.88,grey);
  wall(45.02,9.46,-41.37,14.1,18.02,12.03,grey);
  for(const [x,z,w,a] of [[57.26,-28.46,10.43,0],[45,-35.33,14.04,0],
    [50.21,-47.43,24.52,pi],[37.95,-41.34,12.13,-pi/2],[52.03,-31.91,6.87,-pi/2]]){
    local(x,z,a,()=>{
      const n=Math.max(2,Math.round(w/3.47)),pw=(w-.742)/n;
      for(const s of [-1,1])wall(s*(w/2-.185),9.812,.129,.361,17.629,.346,0xa6a39d);
      for(let i=0;i<n;i++){
        const u=(i+.5-n/2)*pw;
        for(const [k,y] of [4.67,7.824,11.08,14.33].entries())
          windowBay(u,y,.083,pw-.377,k?1.594:.756,3,k*7+i*5);
        if(a===pi)windowBay(u,2.24,.085,pw-.489,1.392,3,i);
      }
      box(0,3.226,.132,w,.102,.171,trim);
      box(0,18.49,.022,w+.071,.156,.271,trim);
    });
  }
  local(62.507,-37.94,pi/2,()=>{
    wall(-5.97,9.64,.27,2.908,17.792,.714,0xa7a49f);
    for(let i=0;i<5;i++)windowBay(-6.028,2.89+i*3.232,.608,.966,2.63,1,i);
    wall(.699,9.13,.098,9.98,16.987,.225,0xa5a39e);
    for(const h of [8.92,12.174])windowBay(4.32,h,.195,1.334,.559,2,3);
    for(const x of [6.162,8.92])box(x,9.38,.124,.129,17.75,.212,0x55585c);
    box(1.066,2.37,.193,2.913,2.71,.156,ink);
    for(let k=0;k<21;k++)box(1.06,1.142+k*.124,.297,2.769,.109,.072,trim);
  });
  for(const [x,z,w,d] of [[50.26,-41.34,24.43,11.9],[57.25,-31.93,10.25,6.95]]){
    box(x,18.48,z,w,.116,d,0x66686a);
    for(const s of [-1,1]){
      box(x+s*(w/2-.36),18.974,z,.062,.065,d-.67,zinc);
      for(let j=0;j<5;j++)post(x+s*(w/2-.36),18.755,z+(d-.69)*(j/4-.5),.023,.484,zinc);
      for(const h of [18.777,19.017])box(x,h,z+s*(d/2-.34),w-.67,.044,.046,trim);
      for(let j=0;j<=w/2;j++)post(x-w/2+.33+j*2,18.761,z+s*(d/2-.34),.022,.497,trim);
    }
  }
  box(55.6,19.93,-40.84,9.5,3.08,5.06,0x93999c);
  box(55.6,21.51,-40.84,9.84,.156,5.42,trim);
  for(let i=0;i<8;i++)box(55.6,18.91+i*.302,-38.24,9.58,.138,.28,0x494f4e);
  for(const [x,z,w,d] of [[45,-45.4,11.7,1.29],[41.68,-40.57,1.49,9.64],[51.6,-31.3,1.25,4.65],
    [56.95,-34.19,10.01,1.068],[48.7,-41.76,2.79,4.53],[61.1,-39.86,1.061,11.63]]){
    box(x,19,z,w,.84,d,zinc);
    for(let t=0;t<Math.max(w,d);t+=1.38){
      if(w>d)box(x-w/2+t,19,z,.057,.886,d+.058,trim);
      else box(x,19,z-d/2+t,w+.063,.877,.066,trim);
    }
  }
  for(const [x,z] of [[39.99,-38.17],[44.46,-39.46],[46.47,-39.46],[53.76,-31.34],[59.87,-31.42],[56.58,-36.17],[46.88,-44.13]]){
    box(x,18.85,z,1.823,.629,1.712,zinc);
    post(x,19.21,z,.759,.113,ink);
    for(let j=-3;j<=3;j++)box(x,19.28,z+.189*j,1.178,.04,.039,trim);
  }
}
