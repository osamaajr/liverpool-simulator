import {line} from './exterior.js';
import {smith,driveNorth,driveSouth} from './smithdown-plan.js';

const steel=0x8d9290,dark=0x353b3e,green=0x215547,cream=0xebe9d8;
const world=line([0,0],[1,0]);
export function smithdownSigns(T,m,mat,art){
  const {box,post,local,orient,rod,solid,obstacle,finish}=m;
  const card=new T.PlaneGeometry();
  function plate(x,z,a,w,h,base,tile,col=steel){
    local(x,z,a,()=>{
      for(const dir of [-1,1]){
        const u=dir*.34*w,r=w>2?.063:.039;
        post(u,(base+h)/2,0,r,base+h-.04,col);
        obstacle(u,0,r*2,r*2,base+h);
      }
      box(0,base+h/2,.078,w,h,.08,col);
      solid(card,0,base+h/2,.122,w,h,1,0xffffff,art.material,tile);
      for(const v of [.18,.75])box(0,base+v*h,.017,w-.06,.06,.054,col);
      if(base<1.9)obstacle(0,.078,w,.08,base+h,base);
    });
  }
  // Sign faces approach traffic. The low street name sits inside the
  // rounded grass verge, with the direction board across the road.
  plate(377.82,45.07,-2.78,1.49,.56,.47,art.lane,dark);
  plate(395.25,36.84,.494,3.78,2.89,2.37,art.kaplan);
  plate(347.22,74.6,.045,3.18,2.09,2.43,art.grove);
  plate(347.71,126.44,.038,2.79,1.82,2.29,art.grove);
  plate(430.49,137.91,2.01,1.97,1.18,.79,art.practice,0x273957);
  // Two open swing leaves against the splayed approach, leaving the
  // entire central route through the mouth and into the car park clear.
  for(const [p,end] of [[driveNorth[0],[427.31,141.47]],[driveSouth[0],[430.46,146.62]]]){
    const axis=line(p,end);
    orient(axis);
    box(0,.95,0,.163,1.9,.163,green);
    box(0,1.921,0,.189,.054,.184,steel);
    for(const h of [.18,1.47])box(axis.len/2,h,0,axis.len,.077,.077,green);
    for(let i=1;i<=21;i++)box(i*axis.len/21,.89,0,.031,1.49,.035,green);
    rod(.08,.21,0,axis.len,1.44,0,.032,green);
    obstacle(axis.len/2,0,axis.len+.16,.15,1.86);
  }
  orient(world);
  finish('Smithdown Lane · directions, street plate and practice gates',210);
  // Retained boundary at Paddington South. Behind it the former police
  // station site has been cleared. Follow the bend after the car park.
  const boundary=[[422.42,178.64],smith.xy(131.98,6.39),smith.xy(136.07,6.39),
    smith.xy(144.22,6.39),smith.xy(154,6.39),smith.xy(205,4.19)];
  for(let j=1;j<boundary.length;j++){
    const axis=line(boundary[j],boundary[j-1]),w=axis.len;
    orient(axis);
    if(j===3){
      const blue=0x155596;
      for(const x of [0,w/2,w])box(x,1.522,0,.187,3.044,.181,dark);
      for(const x of [w*.25,w*.75]){
        box(x,1.302,0,w/2-.063,2.54,.121,blue);
        for(let k=0;k<22;k++){
          const u=x+w*((k+.5)/44-.25);
          box(u,1.46,.076,.046,2.83,.045,0x2e6eac);
          box(u,2.921,.076,.036,.119,.036,steel);
        }
        box(x,2.53,.101,w/2,.13,.064,blue);
      }
      solid(card,w*.25,1.54,.152,1.52,1.13,1,0xffffff,art.material,art.gate);
      for(let i=0;i<3;i++){
        const x=w*.625+i*.661;
        box(x,1.5,.167,.61,.88,.031,cream);
        box(x,1.775,.184,.584,.269,.015,i===1?0xba4126:0xe5b846);
        for(let k=0;k<4;k++)box(x,1.553-k*.117,.188,.429,.024,.012,dark);
      }
      obstacle(w/2,0,w,.24,3.09);
    }else{
      box(w/2,1.001,0,w+.06,2.002,.325,0x856154,mat.brick);
      box(w/2,2.06,0,w+.09,.137,.392,0xbba58c);
      const n=Math.ceil(w/2.67);
      for(let i=0;i<=n;i++){
        box(i*w/n,2.83,0,.084,1.58,.094,green);
        if(i%2===0)box(i*w/n,1.02,0,.454,2.04,.45,0x916e5f,mat.brick);
      }
      for(let k=0;k<4;k++)box(w/2,2.18+k*.442,0,w,.028,.044,green);
      for(let i=0;i<n*13;i++)box((i+.5)*w/(n*13),2.868,0,.026,1.487,.035,green);
      obstacle(w/2,0,w,.417,3.56);
    }
  }
  orient(world);
  m.slab([boundary[0],...boundary.slice(1),[454,233],[420.4,219]],.04,.07,0x9a9486);
  finish('Paddington South · Gate 3 and retained site boundary',263);
}
