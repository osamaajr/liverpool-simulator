import {surface} from '../garden.js';
import {setts} from './myrtle-street.js';
import {rect} from './rendall-plan.js';
import {back,schoolEdge,street,bend,side,park,accessBays,eastBays,bedfordTrees,lamps,lawns,
  backSetts,backPaving,frontPaths,servicePaving,asphalt} from './bedford-plan.js';

const yellow=0xe9b848,paint=0xeee8d8,kerb=0xb5afa1,iron=0x2f3539,pi=Math.PI;

// The Mulberry entrance and the path to the west side of Rathbone share
// the same materials, parking symbols, lamps and coordinate system.
export function bedfordGround(T,m,mat,{patch,edge,run,lamp,bollard,tiles,signs:decals}){
  const {box,solid,post,local,rod,obstacle,finish}=m;
  const turf=surface(true);
  turf.vertexColors=turf.userData.uv=true;
  const course=(f,fn)=>local(...f.xy(0,0),f.angle,fn);
  function trace(points,w,col,h=.063){
    for(let i=1;i<points.length;i++)edge(points[i-1],points[i],w,col,h);
  }
  for(const p of lawns)patch(p,.032,turf,0xcfe1ae);
  for(const [i,p] of servicePaving.entries())patch(p,.035+i*.001,mat.flags,0xe4ded4);
  for(const [i,p] of backPaving.entries())patch(p,.036+i*.001,mat.flags,0xe1dacf);
  for(const [i,p] of frontPaths.entries())patch(p,.045+i*.001,mat.flags,0xe0d9cb);
  for(const [i,p] of asphalt.entries())patch(p,.047+i*.001,mat.asphalt,i<2?0xe1e0df:0xcdcccc);
  patch(backSetts,.051,setts(T,mat),0xd1bbab);
  finish('Bedford Street South · paving, red setts and lawns',320);

  const mouth=street.len;
  course(street,()=>{
    for(const d of [-1,1]){
      for(const [a,b] of d<0?[[5.53,mouth]]:[[0,mouth]]){
        m.walks.run(street.xy,a,b,d*2.87,d,{width:2.17,road:.047,base:.03});
        for(const offset of [2.49,2.69])box((a+b)/2,.06,d*offset,b-a,.011,.083,yellow);
      }
    }
    for(let x=1;x<mouth;x+=4.94)box(x,.06,1.29,1.53,.011,.116,paint);
  });
  // Leave the mouth of the red-sett lane open. At the other end the
  // eastern kerb terminates at the first white bay, not across its nose.
  for(const s of [-1,1])for(const d of [2.24,2.04,1.87]){
    const points=side(bend,d*s),rim=d===2.24;
    const mark=p=>{
      if(rim)m.walks.add(p,s,{width:1.48,road:.049,base:.033});
      else trace(p,.075,yellow);
    };
    if(s>0){
      // Terminate both lines level with the dropped kerb, before the
      // footway along the five bays and the white transverse marking.
      points[points.length-1]=park.xy(8.31-d,-1.61);
      mark(points);
    }
    else{
      mark([points[0],back.xy(back.len-d,2.42)]);
      mark([back.xy(back.len-d,-2.42),...points.slice(2,-1)]);
    }
  }
  for(let i=-2;i<=2;i++)box(.817,.062,546.12+i*.87,.14,.01,.558,paint);
  // Low wall along Mulberry Street. Small changes of direction follow
  // the back of the footway. Do not enclose the open side of the grass.
  function wall(a,b,h){
    run(a,b,L=>{
      box(0,h/2,0,L,h,.31,0x955848,mat.brick);
      box(0,h+.036,0,L+.03,.084,.39,0xbeb2a0);
      obstacle(0,0,L,.334,h+.08);
    });
  }
  wall([2.42,550.38],[-1.49,601.38],.53);
  wall([-1.49,601.38],[2.36,604.45],.53);
  wall([2.36,604.45],[21.82,605.51],.53);
  for(const [x,z] of lamps)lamp(x,z);
  for(const [x,z] of bedfordTrees)obstacle(x,z,.45,.45,4);
  finish('Mulberry Place · curved kerbs and the west lawn',208);

  course(back,()=>{
    const end=back.len-3.61;
    for(const s of [-1,1]){
      const boundary=s<0?[[0,-2.42],[end,-2.42]]:[...schoolEdge.slice(0,-1),[end,2.42]];
      trace(boundary,.139,kerb,.059);
      trace(side(boundary,-s*.21),.234,0x7c736a,.056);
      for(let u=5;u<end;u+=13.94){
        if(s>0&&u>37.82&&u<60.14)continue;
        box(u,.064,2.213*s,.572,.017,.251,iron);
        for(let j=-3;j<=3;j++)box(u+j*.073,.077,2.213*s,.022,.012,.23,0x827d74);
      }
      // Two folded iron leaves run against the sides of the opening.
      post(end,.802,s*2.38,.104,1.55,iron);
      post(end,1.59,s*2.38,.132,.071,iron);
      for(const h of [.187,1.38])box(end-1.205,h,s*2.382,2.43,.067,.064,iron);
      for(let j=1;j<=14;j++)post(end-.165*j,.81,s*2.382,.022,1.42,iron);
      rod(end,1.371,s*2.38,end-2.39,.189,s*2.38,.024,iron);
      obstacle(end-1.159,s*2.39,2.61,.218,1.61);
    }
    // The east side of the lane is the walled rear garden of Music.
    // Pier pairs leave a gap wherever a cross path meets the lane.
    for(const [a,b] of [[33.04,34.16],[36.56,44.66],[47.18,53.18],[56.22,64.96],[67.57,76.52]]){
      wall([a,-3.54],[b,-3.54],.86);
      for(const u of [a,b]){
        box(u,.68,-3.54,.425,1.31,.44,0xa45b4c,mat.brick);
        box(u,1.376,-3.54,.508,.11,.523,kerb);
        obstacle(u,-3.54,.425,.44,1.43);
      }
      for(const h of [1.011,1.282])box((a+b)/2,h,-3.54,b-a,.043,.04,iron);
      for(let u=a+.31;u<b-.26;u+=.185)box(u,1.135,-3.54,.023,.428,.023,iron);
    }
    wall([76.52,-3.54],[76.52,-18.74],.86);
  });
  finish('Back Bedford Street · drains, Music boundary and folded gates',175);

  course(park,()=>{
    const symbol=new T.PlaneGeometry().rotateX(-pi/2).rotateY(pi/2);
    const stripe=(x,z,X,Z,w=.076,col=yellow)=>edge([x,z],[X,Z],w,col,.063);
    // Clip each diagonal at the perimeter so no paint runs into a bay.
    function hatch(x,z,X,Z,step){
      trace([[x,z],[X,z],[X,Z],[x,Z],[x,z]],.081,yellow);
      for(let t=step;t<X-x+Z-z-.02;t+=step)
        stripe(x+Math.max(0,t-(Z-z)),z+Math.min(t,Z-z),x+Math.min(t,X-x),z+Math.max(0,t-(X-x)),.069);
    }
    for(const v of accessBays){
      hatch(.08,v-2.4,4.74,v-1.2,.636);
      stripe(.08,v-1.2,.08,v+1.2);
      solid(symbol,2.39,.08,v,1.5,1,1.36,0xffffff,decals,tiles.access);
    }
    hatch(.08,18,4.74,19.2,.636);
    hatch(4.74,0,5.94,19.2,.686);
    stripe(6.22,-.43,9.81,-.43,.207,paint);
    for(const v of eastBays)stripe(9.99,v-1.2,14.61,v-1.2,.073,paint);
    stripe(9.99,19.2,14.61,19.2,.073,paint);
    stripe(14.61,-4.8,14.61,19.2,.078,paint);
    for(const v of eastBays)stripe(9.99,v-1.2,9.99,v-.87,.071,paint);
    stripe(14.71,-4.78,14.71,31.98,.143,kerb);
    stripe(-1.69,-1.28,-1.69,32.08,.141,kerb);
    for(const v of [.64,18.61])local(-1.53,v,pi/2,()=>{
      post(0,1.03,0,.036,2.02,iron);
      box(0,1.767,0,.492,.612,.042,iron);
      solid(new T.PlaneGeometry(),0,1.767,.024,.467,.588,1,0xffffff,decals,tiles.permit);
      obstacle(0,0,.093,.093,2.06);
    });
    // The arm spans only the vehicle aisle. The walk at the west end
    // of the bays and the strip beside the gate both bypass it.
    for(const u of [5.83,10.13]){
      box(u,.618,20.47,.37,1.17,.462,iron);
      box(u,1.244,20.47,.39,.094,.486,0xb7b9b6);
      post(u,1.371,20.47,.075,.165,0xe6982a);
      obstacle(u,20.47,.4,.484,1.41);
    }
    local(5.93,20.47,0,()=>m.barrierArm(1.043,4.1,0,box=>{
      box(2.05,0,0,4.1,.133,.091,paint);
      for(let i=-3;i<=3;i++)box(2.05+i*.571,0,0,.286,.14,.097,0xc83538);
    }));
    for(const u of [1.14,3.05,4.56,11.56,13.51])bollard(u,20.47);
    hatch(10.36,22.32,14.39,27.92,1.29);
    patch(rect(10.31,28.25,14.66,32.12),.053,mat.flags,0xd7ccc3);
    for(const u of [5.65,10.28])stripe(u,32.14,u,42.67,.143,kerb);
  });
  finish('Mulberry Place · accessible parking, transfer aisles and barrier',208);
}
