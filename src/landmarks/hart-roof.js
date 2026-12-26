import {hart} from './mount-pleasant.js';

// The central step and the two banks of equipment follow the aerial
// footprint. Individual vents and service runs are indicative.
export function hartRoof(m){
  const {box,local,slab,post,rod}=m;
  const lead=0x717775,zinc=0xabb0ac,metal=0xcecec6,dark=0x434a4d;
  m.orient(hart);
  for(let i=1;i<23;i++)box(i*1.49,8.154,-11.31,.022,.006,21.54,0xa7a8a0);
  for(let i=1;i<5;i++)box(17.18,8.155,-4.47*i,33.56,.006,.028,0xa4a49f);
  const core=[[6,-5],[14.6,-5],[14.6,-13.5],[22.5,-13.5],[22.5,-17],[6,-17]];
  slab(core,8.94,.79,lead);
  slab(core,9.03,.092,0xc6c6bd);
  for(let i=0;i<core.length;i++){
    const [x,z]=core[i],[u,v]=core[(i+1)%core.length];
    box((x+u)/2,9.047,(z+v)/2,Math.abs(x-u)+.129,.139,Math.abs(z-v)+.129,zinc);
  }
  for(let j=1;j<8;j++)box(6+j*1.072,9.031,-11,.019,.005,11.83,0xb3b3ab);
  for(const [x,z] of [[7.6,-7],[8.89,-7],[7.6,-14.52],[9.97,-14.52],[12.34,-14.52],[20.89,-15.97]]){
    post(x,9.146,z,.139,.239,lead);
    post(x,9.289,z,.205,.083,metal);
  }
  function cooler(x,z,angle,n){
    local(x,z,angle,()=>{
      for(const s of [-1,1])box(0,8.26,s*.436,n*1.27+.11,.218,.144,dark);
      box(0,8.81,0,n*1.27,.94,1.29,zinc);
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*1.27;
        box(u,9.302,0,1.244,.066,1.32,metal);
        post(u,9.355,0,.487,.053,dark);
        post(u,9.395,0,.121,.046,zinc);
        for(let j=-3;j<=3;j++)box(u,9.39,j*.131,2*Math.sqrt(.235-(j*.131)**2),.026,.023,lead);
        for(const s of [-1,1]){
          box(u,8.81,s*.65,1.139,.716,.028,lead);
          for(let j=-3;j<=3;j++)box(u,8.81+j*.09,s*.674,1.139,.032,.039,zinc);
        }
      }
    });
  }
  cooler(4.67,-9.91,Math.PI/2,4);
  cooler(16.12,-9.88,Math.PI/2,4);
  cooler(20.46,-6.32,0,3);
  cooler(20.46,-11.61,0,3);
  for(const x of [17.52,18.27]){
    box(x,8.55,-9.89,.626,.565,7.32,metal);
    for(let j=0;j<6;j++)box(x,8.55,-6.57-j*1.242,.664,.603,.061,lead);
    box(x,8.45,-10.04,.289,.63,.245,lead);
  }
  for(const z of [-10.09,-9.52,-8.95]){
    rod(18.55,8.49,z,22.39,8.49,z,.115,lead);
    rod(22.39,8.49,z,22.39,8.16,z,.115,lead);
  }
  local(27.45,-18.74,.63,()=>{
    box(0,8.25,0,5.43,.19,.59,lead);
    box(0,8.39,0,5.31,.16,.487,0xe4e2d8);
  });
  for(const x of [2.49,8.4,26.51,31.74])for(const z of [-2.6,-13.35,-19.64]){
    if(x===8.4&&z===-13.35)continue;
    post(x,8.224,z,.201,.149,dark);
    post(x,8.346,z,.119,.175,zinc);
    post(x,8.449,z,.189,.055,metal);
  }
}
