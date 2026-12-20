import {line} from './exterior.js';

// Axis of the middle of the three mapped flights on the Hope Street
// approach. The upper landing overlaps the solid podium by half a metre.
export const approach=line([-135.9,277.5],[-128.5,254.6]);
export const approachPaving=[[-44,-11],[25,-11],[25,11],[-44,11]].map(p=>approach.xy(...p));
export function cathedralApproach(m,mat,stairs,ring,level){
  const {orient,box,obstacle,post,rod,glass}=m;
  const {granite}=mat,steel=0x505660,pale=0xc3c3bc;
  orient(approach);
  stairs.tiles(-21.94,.038,-.3,44,21.4,0xe0deda);
  // Four sections of fourteen risers. The central route is wider than
  // each flanking flight. Flat landings join the three lanes.
  const run=4.875,landing=1.4,span=run+landing;
  for(let j=0;j<4;j++){
    const x=j*span-.32,h=j*level/4,H=(j+1)*level/4;
    if(j)box(x+run/2,h/2-.02,0,run,h,20.4,0x989893,granite);
    for(const [z,width] of [[-7.67,5.06],[0,10.28],[7.67,5.06]])
      stairs.flight(x,z,0,h,H,run,width,14,false,true);
    stairs.landing(x+run+landing/2,H,0,landing,20.4,H+.05);
    for(const side of [-1,1]){
      box(x+run+.59,H+.408,side*5.14,1.17,.816,.67,0x676665,granite);
      obstacle(x+run+.59,side*5.14,1.17,.67,H+.82,H-.21);
      stairs.railing(x+run,H+.074,side*10.11,landing,0,true);
      m.piece(x+run/2,(h+H)/2+.18,side*10.24,Math.hypot(run,H-h),.552,.22,pale,Math.atan2(H-h,run));
    }
    if(j)obstacle(x+run/2,0,run,20.28,h-.36);
  }
  // Poles on rectangular stone bases, leading from the bollard line.
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const x=-4.11-j*7.17,z=side*6.61;
    box(x,.247,z,2.58,.462,1.14,0x636260,granite);
    post(x,5.51,z,.071,10.68,steel);
    for(const y of [2.28,9.36])rod(x,y,z,x,y,z+side*1.48,.03,steel);
    box(x,5.817,z+side*.754,.042,7.03,1.286,0x39466d);
    for(let i=0;i<7;i++)box(x,4.22+i*.542,z+side*.747,.053,.46,1.232,
      [0xb07648,0x922d38,0x3f5895,0x752d45,0xa5844d,0x393464,0x992932][i]);
    obstacle(x,z,2.58,1.14,10.86);
  }
  for(let i=-5;i<=5;i++){
    post(-32.19,.468,i*1.845,.083,.883,steel);
    post(-32.19,.848,i*1.845,.085,.063,pale);
    obstacle(-32.19,i*1.845,.177,.177,.92);
  }
  // Dress the east curve of the podium and the return beside the steps.
  for(let i=24;i<=29;i++){
    const wall=line(ring[i+1],ring[i]),w=wall.len;
    orient(wall);
    box(w/2,level/2,.012,w+.09,level,.11,0xb4b6af,granite);
    for(const y of [.39,4.62,7.62])box(w/2,y,.085,w+.14,.162,.198,0x96988e);
    const n=Math.ceil(w/3.2);
    for(let j=0;j<n;j++){
      const u=(j+.5)*w/n;
      box(j*w/n,4.05,.089,.026,7.2,.035,steel);
      if(i===29&&u>26&&u<48){
        box(u,1.92,.112,w/n-.061,3.84,.192,steel);
        glass(u,1.971,.215,w/n-.204,3.59,0x668180);
        box(u,2.97,.237,w/n,.086,.081,steel);
        box(u,4.01,.49,w/n+.004,.191,1.21,pale);
      }
    }
  }
  m.finish('Mount Pleasant · cathedral steps and podium return',226);
}
