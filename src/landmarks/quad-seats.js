import {court,columns,seatArcs,treeRows} from '../quad-plan.js';
import {fixture} from '../fixtures.js';
import {rng} from '../geom.js';

// Build in the same radial frame as the trees and stone courses. Local
// +z is outwards from the centre, so the seats face along local -z.
export function quadSeats(m){
  const {local,arc,box,post,rod,obstacle,sit}=m;
  const {cx,cz,level,paving,inner,outer}=court;
  const deck=level+paving,seatY=.488,seatR=3.64,steel=0xa4a29a,iron=0x323336;
  const r=rng(1371);
  local(cx,cz,0,()=>{
    m.matrix.elements[13]=deck;
    function radial(angle,draw){local(0,0,Math.PI/2-angle,draw)}
    for(const {from,to,backs} of seatArcs){
      const extent=to-from,mid=(from+to)/2;
      const span=extent*seatR,modules=Math.ceil(span/1.79);
      radial(mid,()=>{
        // Pale curved fascias, shadow gap, and a low steel rail underneath.
        arc(0,0,4.108,extent/2,.264,.435,.964,0xd3ccbd);
        arc(0,0,4.083,extent/2,.438,.455,.912,iron);
        arc(0,0,3.819,extent/2,.223,.265,.351,steel);
      });
      for(let j=0;j<=modules;j++)radial(from+extent*(.032+.936*j/modules),()=>{
        for(const u of [3.27,3.98]){
          box(0,.142,u,.077,.284,.069,steel);
          box(0,.021,u,.109,.035,.116,iron);
        }
        box(0,.044,seatR,.074,.073,.78,steel);
      });
      for(let j=1;j<modules;j++)radial(from+extent*j/modules,()=>{
        for(const u of [3.142,4.11])box(0,.356,u,.011,.155,.009,0x665f55);
      });
      // Individual radial timber boards taper towards the centre.
      const boards=Math.round(span/.104);
      for(let i=0;i<boards;i++)radial(from+extent*(i+.5)/boards,()=>{
        arc(0,0,4.07,.455*extent/boards,.453,seatY,.889,
          [0xb67243,0xb07a51,0xb5764c,0xc58554,0xb46a3f][Math.floor(r()*5)],undefined,null,1);
      });
      for(const [u,v] of backs){
        const centre=from+(u+v)*extent/2;
        radial(centre,()=>{
          for(let k=0;k<6;k++){
            const z=4.001+k*.021;
            arc(0,0,z,extent*(v-u)/2,.503+.071*k,.566+.071*k,.042,k%2?0xaf6941:0xb97645);
          }
        });
        for(const t of [.09,.5,.91])radial(from+(u+t*(v-u))*extent,()=>{
          rod(0,.38,4.002,0,.903,4.159,.026,steel);
          box(0,.402,4.118,.059,.105,.039,steel);
        });
      }
      // Subdivide the collision and sitting positions along the arc so
      // that each avatar is aligned with the board beneath them.
      const seats=Math.floor(span/.694);
      for(let i=0;i<seats;i++)radial(from+extent*(i+.5)/seats,()=>{
        const width=2*4.09*Math.tan(extent/(2*seats));
        obstacle(0,seatR,width,.959,deck+seatY,level);
        const t=(i+.5)/seats;
        if(backs.some(([a,b])=>a<=t&&t<=b))
          obstacle(0,4.07,width,.165,deck+.921,deck+seatY);
        sit(0,seatY,seatR,.6,0);
      });
    }
    // Three cylindrical light columns around the seating, each with
    // a caged diffuser. A flush uplight sits between adjacent trunks.
    for(const [x,z] of columns){
      post(x,.058,z,.167,.117,steel);
      post(x,2.136,z,.124,4.27,0x999c98);
      post(x,4.869,z,.104,1.19,0xefe7d1);
      for(const h of [4.164,4.27,5.481])post(x,h,z,.137,.051,steel);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        post(x+.123*Math.cos(a),4.872,z+.123*Math.sin(a),.01,1.174,0x666865);
      }
      obstacle(x,z,.253,.253,deck+5.52);
    }
    for(const [from,to,n] of treeRows)for(let i=0;i<n-1;i++){
      radial(from+(to-from)*(i+.5)/(n-1),()=>{
        const d=(inner+outer)/2;
        post(0,.002,d,.124,.005,0x645e53);
        post(0,.005,d,.106,.004,0xbcbab0);
        post(0,.007,d,.079,.004,0xe3e4dc);
        fixture(m.root,m.matrix,0,.017,d,'uplight');
      });
    }
    const bx=-2.85,bz=4.34;
    post(bx,.462,bz,.286,.924,0x29292b);
    for(const h of [.045,.13,.808,.971])post(bx,h,bz,.302,.043,iron);
    post(bx,.888,bz,.25,.116,0x121315);
    post(bx,1.002,bz,.296,.083,0x414142);
    obstacle(bx,bz,.565,.565,deck+1.05);
  });
}
