import {rng} from '../geom.js';

const steel=0x939d9e,ink=0x252e34,pale=0xc9c6bd,pi=Math.PI;
export function dentalDetail(T,m,materials,{wall,block,windows,grade,frame}){
  const {orient,local,box,post,rod,glass,piece,solid,overhang,finish}=m;
  const random=rng(331);
  orient(frame);
  // Weathered asphalt roof in rectangular runs. The joints on the east
  // return line through with the pale fluted panels facing the street.
  for(let i=0;i<18;i++)for(let j=0;j<7;j++){
    const x=37.528+i*1.213,z=-2.534-j*2.057;
    box(x,11.576,z,1.191,.04,2.028,[0x555455,0x58575a,0x5b5959,0x5e5d5c][Math.floor(4*random())]);
    if(random()<.49)box(x+.576,11.601,z,.066,.013,1.888,0x898683);
  }
  for(const z of [-1.392,-16.037])box(47.85,11.614,z,22.22,.177,.194,0xd7cfbb);
  for(const x of [36.864,58.857])box(x,11.606,-8.72,.212,.172,14.779,pale);
  for(let i=0;i<7;i++)box(58.903,4.262+i*1.04,-8.715,.027,.02,14.766,0xb9aa92);
  for(let i=0;i<8;i++){
    const x=38.2+i*2.751;
    box(x,4.192,-2.206,.395,.083,.63,0x8c8373);
    box(x,4.143,-2.206,.309,.031,.544,0xfff4d5);
  }
  // Recessed blue door frames and fanlights behind the projecting hall.
  for(const u of [39.43,40.195,40.95,41.706,42.483]){
    box(u,2.768,-2.947,.072,2.636,.112,0x313448);
    box(u,3.952,-2.989,.091,.409,.127,ink);
  }
  for(let j=0;j<4;j++){
    box(39.816+j*.756,3.977,-3.067,.697,.39,.111,ink);
    glass(39.816+j*.756,3.986,-2.998,.653,.338,0x93a5b2);
  }
  for(const x of [40.53,41.347]){
    box(x,3.047,-2.913,.228,.292,.032,0xf0eee8);
    box(x,3.124,-2.886,.188,.039,.012,0x225283);
    post(x,2.636,-2.832,.021,.552,steel);
  }
  for(const s of [-1,1]){
    box(40.95+s*1.781,2.774,-3.026,.088,2.969,.176,ink);
    box(40.95+s*1.094,2.448,-2.948,.553,.056,.028,0xe6e2d2);
  }
  for(let j=0;j<4;j++)box(40.95,grade(40.95,1.769)+.748-.19*j,.621+.377*j,3.569,.026,.036,0xe8e7d3);
  // Service corridor, overhead light strips and tall paving joint covers.
  for(let i=0;i<=8;i++){
    const x=18.43+i*2.288;
    box(x,2.841,-3.309,.023,4.97,.043,0x918678);
    box(x,5.016,-3.296,.04,.642,.12,0xa6997e);
    if(i%2===0)box(x+.629,4.427,-3.212,.892,.033,.061,0xe5dcb1);
  }
  // Two greenhouses flank the canopy. The light well opposite the lecture
  // theatre is open to the sky, with planting and a glazed corridor.
  function skylight(x,z,w,d,y,n){
    box(x,y+.148,z,w,.295,d,steel);
    box(x,y+.314,z,w-.152,.051,d-.15,0x35484c);
    for(let i=0;i<n;i++)box(x+(i+.5-n/2)*(w-.183)/n,y+.351,z,(w-.19)/n-.053,.047,d-.172,0x648187);
    for(const s of [-1,1])box(x,y+.373,z+s*(d/2-.043),w,.096,.08,pale);
  }
  skylight(-11.43,-8.71,4.85,3.15,5.38,7);
  skylight(-1.48,-5.881,4.654,3.093,5.38,6);
  skylight(27.62,-31.14,12.32,1.98,5.38,10);
  for(const x of [24.91,28.53])for(const z of [-18.53,-21.96])skylight(x,z,1.421,1.347,5.38,1);
  wall(28.411,6.539,-25.74,10.49,2.31,5.125);
  box(28.411,7.722,-25.74,10.32,.127,4.906,0x9c8e76);
  for(const [u,v,w] of [[27.51,-36.463,14.13],[32.683,-19.49,4.641],[-6.14,-23.22,11.47]]){
    box(u,5.726,v,w,.691,.588,steel);
    for(let j=.27;j<w;j+=1.36)box(u+j-w/2,5.737,v,.083,.741,.618,pale);
  }
  for(let j=0;j<4;j++)box(21.38+j*3.42,5.478,-6.24,.083,.228,5.18,steel);
  for(const [x,z,a,w] of [[25.94,-16.414,0,16.37],[25.94,-9.06,pi,16.37],[17.83,-12.795,pi/2,7.67],[34.05,-12.78,-pi/2,7.65]]){
    local(x,z,a,()=>{
      windows(0,2.69,.12,w-.23,2.897,Math.round(w/1.559));
      for(let i=-2;i<=2;i++)box(w*i/5,2.973,.231,.101,4.413,.137,steel);
    });
  }
  const crown=new T.IcosahedronGeometry(1,1);
  for(const [x,z,h] of [[21.11,-13.622,3.63],[25.11,-12.64,5.18],[30.34,-14,3.19],[-11.11,-5.11,1.12]]){
    const y=x<0?5.4:.66;
    post(x,y+h/2,z,.114,h,0x5b4533);
    for(let j=0;j<7;j++)solid(crown,x+1.096*Math.sin(j),y+h+random()*.941,z+.634*Math.cos(j),1.21,1.484,1.243,
      x===25.11?0xce923c:0x819657,materials.shrub,[random(),random(),.66,.554]);
  }
  finish('School of Dentistry · auditorium, recess and light well',191);

  // The Daulby Street stair is visible behind full-height channel glass.
  local(-46.35,-53.8,-pi/2,()=>{
    const cream=0xd0c4ac;
    box(4.171,9.422,.166,8.381,19.11,.478,0x699294);
    for(let i=0;i<32;i++)box(.124+i*.258,10.904,.454,.045,15.58,.094,0x345b61);
    for(let j=0;j<5;j++)box(4.163,3.157+j*3.852,.489,8.21,.118,.154,0x4c5c61);
    for(let j=0;j<4;j++){
      const y=1.052+j*3.87;
      piece(4.514,y+1.19,.411,5.651,.257,.047,0xa9c0b8,-.509);
    }
    glass(4.18,1.2,.459,8.194,3.627,0x516969);
    for(let i=0;i<6;i++)box(.222+i*1.565,1.236,.512,.068,3.693,.074,steel);
    for(let i=0;i<20;i++)box(8.073,.018+i*.932,.517,2.158,.918,.176,cream);
    for(const [x,w] of [[10.66,1.81],[13.97,3.291],[18.056,3.323]]){
      box(x,4.033,.109,w,4.86,.223,0x506e6a);
      for(let i=0;i<w/.341;i++)box(x-w/2+.131+i*.334,4.261,.253,.031,4.26,.052,0x2f4244);
      box(x,1.99,.283,w,.148,.072,ink);
      box(x,11.751,.136,w,8.889,.212,0x323941);
      for(let i=0;i<3;i++){
        const y=8.867+2.942*i;
        windows(x,y,.261,w-.047,1.795,w>2?3:2);
        box(x,y+.308,.398,w,.069,.061,ink);
      }
      overhang(x,1.58,.177,w,.337);
    }
    for(const x of [9.287,11.936,16.027,20.107])box(x,8.029,.248,.372,17.194,.642,0xc59166,materials.brick);
    block(4.16,.241,8.43,.536,18.91);
  });
  // Rear gallery, rooflight, edge rails and loading bay shutters.
  local(28.99,-41.92,0,()=>{
    skylight(0,.12,17.907,2.46,5.41,19);
    for(const s of [-1,1]){
      box(0,5.524,s*4.79,17.99,.234,.378,pale);
      for(let i=-7;i<=7;i++)rod(i*1.146,5.479,1.241*s,i*1.146,5.727,0,.051,pale);
    }
  });
  for(const [x,z,w] of [[29,-47.68,18.26],[-24.294,-33.49,10.77],[5.74,-33.41,24.44]]){
    local(x,z,pi,()=>{
      for(let j=0;j<Math.floor(w/4);j++){
        const u=-w/2+2+j*4.008;
        box(u,2.002,.117,3.717,4.779,.18,0x907d6d,materials.brick);
        windows(u,3.76,.237,3.59,1.035,3);
        if(j%3===0){
          box(u,1.483,.246,2.864,3.31,.125,ink);
          for(let k=0;k<18;k++)box(u,.027+k*.167,.326,2.766,.142,.069,steel);
        }
      }
      box(0,5.296,.163,w,.343,.581,pale);
      box(0,6.443,.181,w,.057,.057,steel);
      for(let j=.167;j<w;j+=1.55)post(j-w/2,5.899,.181,.029,1.17,steel);
    });
  }
  finish('Dental Hospital · west stair and service elevations',192);
}
