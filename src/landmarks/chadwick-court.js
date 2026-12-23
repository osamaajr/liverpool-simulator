import {crossingArt} from './crossing-art.js';
import {towerCourt,badgeRows,towerBays,storeRoof,courtLevel as ground} from './chadwick-tower-plan.js';
import {bicycle} from './bicycle.js';

const pi=Math.PI,ink=0x30353b,zinc=0x9da3a4,chalk=0xece9dc,traffic=0xd9b85d,
  iron=0x5c6366,grey=0x9e9b91,blue=0x364d71;

function surfacing(T,m,decals,art){
  const {box,local,solid,face,finish,obstacle,contact}=m;
  const {asphalt,flags}=crossingArt(T);
  const flat=new T.PlaneGeometry().rotateX(-pi/2);
  function patch(points,y,mat,tint){
    const g=new T.ShapeGeometry(new T.Shape(points.map(([u,t])=>new T.Vector2(u,-t)))).rotateX(-pi/2);
    solid(g,0,y,0,1,1,1,tint,mat);
  }
  patch(towerCourt,ground,asphalt,0xeae9e5);
  patch([[-59.5,104.2],[-55.04,104.2],[-54.91,127.05],[-59.49,127.19]],.047,asphalt,0xcac9cb);
  patch([[-55.08,111.88],[-7.9,111.6],[-6.9,112.14],[-6.9,115.43],
    [-7.89,115.78],[-55.1,116.25]],.048,asphalt,0xd2d3d5);
  patch([[-35,110.41],[-21.15,110.41],[-21.15,116.41],[-35,116.41]],.052,flags,0xc0bbb4);
  patch([[-7.98,110.1],[-1.8,110.1],[-1.8,115.73],[-7.98,115.73]],.051,flags,0xfbf8f1);
  // Keep the second mapped aisle under the canopy and the narrow footway
  // clear along the north wall of Oliver Lodge.
  patch([[-57.2,124.93],[-21.29,124.43],[-20.15,125.19],[-20.15,128.97],
    [-53.19,129.42],[-53.19,127.32],[-57.2,127.32]],.05,asphalt,0xd3d0ce);
  patch([[-61.8,131.67],[-23.58,131.43],[-7.74,131.17],[-7.74,132.88],
    [-23.58,133.08],[-61.8,133.31]],.057,flags,0xe4dfd6);
  const stripe=(x,t,w,d,c=chalk)=>box(x,.064,t,w,.009,d,c);
  function hatch(x,z,w,d){
    for(const s of [-1,1])stripe(x+s*w/2,z,.086,d);
    for(let j=0;j<5;j++){
      const t=z+d*((j+.5)/5-.5),step=d/5;
      for(const side of [-1,1])local(x,t,side*Math.atan2(step,w),()=>{
        stripe(0,0,Math.hypot(w,step),.079);
      });
    }
  }
  for(const {u,t,width,depth,badge,car} of towerBays){
    for(const s of [-1,1]){
      if(!badge)stripe(u+width*.5*s,t,.075,depth);
      stripe(u,t+s*depth/2,width,.081);
    }
    if(car!=null){
      box(u,.058,t,1.696,.004,3.581,0x404041);
      contact(u,.061,t+1.799,1.781,.811);
    }
    if(!badge)continue;
    solid(flat,u,.071,t+.22,1.32,1,1.39,0xffffff,decals,art.badge);
    const behind=u>-16?106.69:106.159;
    if(u>-16)m.post(u,.832,behind-.05,.033,1.608,iron);
    else box(u,1.413,106.089,.119,.248,.145,iron);
    box(u,1.594,behind,.38,.514,.042,blue);
    face(u,1.594,behind+.028,.352,.472,art.blueBay);
  }
  for(const start of badgeRows){
    for(let j=0;j<3;j++)hatch(start+.5+j*3.5,108.8,1,5.2);
    for(const z of [111.4,112.4])stripe(start+4,z,8,.079);
  }
  // Hatched buffer between the outer ramp rail and the east bays.
  for(let j=0;j<4;j++){
    for(const sign of [-1,1])local(-17.461,108.454+j*.984,sign*pi/4,()=>stripe(0,0,1.38,.073,0xe2d2a8));
  }
  for(const x of [-17.956,-16.968])stripe(x,109.93,.075,3.936,0xe2d2a8);
  stripe(-45.37,112.4,5,.079);
  stripe(-43.44,116.34,16,.084);
  for(const z of [110.892,111.071])stripe(-28.21,z,12.91,.089,traffic);
  stripe(-28.21,116.26,13.02,.08,traffic);
  for(const t of [111.12,115.74]){
    for(let j=0;j<6;j++)box(-6.61+j*.803,.06,t,.798,.027,.188,0xada79a);
  }
  // Narrow sett courses and two lines of rainwater gullies cross the apron.
  for(const x of [-51.09,-35.46,-21.09,-15.97,-8.21]){
    const start=x>-16?112.5:111.65;
    patch([[x-.209,start],[x+.209,start],[x+.209,116.37],[x-.209,116.37]],.055,flags,0xbbbcb9);
    for(const z of [112.67,115.81]){
      box(x,.067,z,.405,.009,.538,ink);
      for(let i=0;i<9;i++)box(x,.076,z-.243+i*.06,.376,.012,.026,iron);
    }
  }
  // Frame the court at Peach Street without closing its junction.
  local(-51.72,109.07,-pi/2,()=>{
    box(0,1.22,0,.1,2.44,.094,iron);
    box(0,2.16,0,1.394,.507,.097,blue);
    face(0,2.16,.054,1.357,.459,art.carPark);
    obstacle(0,0,.138,.131,2.436);
  });
  finish('Chesnut Street · Car Park 13.5 and crossing');
}

function stores(m,art){
  const {box,piece,local,face,rod,obstacle,finish,contact}=m;
  const {west:a,east:b,north:l,south:h}=storeRoof;
  const mid=(a+b)/2,t=(h+l)/2,width=b-a,depth=h-l;
  // The satellite view shows a five-bay pale roof across the front of
  // Oliver Lodge. Keep both ends open and retain the path behind the frame.
  const slope=.115;
  for(const s of [-1,1]){
    piece(mid+s*width/4,3.414,t,Math.hypot(width/2,width*slope/2)+.14,.112,depth+.18,0xc9cfd1,-s*slope);
    box(mid+s*(width/2+.026),2.96,t,.157,.218,depth+.29,zinc);
    for(let i=1;i<20;i++){
      const d=i*width/40;
      box(mid+s*d,3.958-d*slope,t,.043,.059,depth+.2,0xa2abae);
    }
  }
  box(mid,3.971,t,.253,.118,depth+.24,chalk);
  for(let j=0;j<=5;j++){
    const x=a+width*j/5;
    const head=3.822-Math.abs(x-mid)*slope;
    for(const z of [l,h]){
      box(x,head/2,z,.131,head,.134,iron);
      box(x,.239,z,.236,.459,.242,grey);
      box(x,1.22,z,.144,.148,.152,traffic);
      obstacle(x,z,.24,.25,head);
    }
    box(x,head-.041,t,.141,.183,depth,iron);
  }
  for(const z of [l,h]){
    for(const s of [-1,1]){
      piece(mid+s*width/4,3.318,z,Math.hypot(width/2,width*slope/2)+.14,.172,.155,iron,-s*slope);
    }
    box(mid,2.734,z,width,.172,.16,zinc);
    for(let j=0;j<10;j++){
      const x=a+width*(j+.5)/10;
      rod(x-.78,2.729,z,x+.78,3.806-Math.abs(x+.78-mid)*slope,z,.036,iron);
    }
  }
  obstacle(mid,t,width,depth,4.02,2.637);
  box(mid,.055,t,width+.24,.007,depth+.31,0x565557);
  for(const z of [l,h])for(const x of [a,b])rod(x,.086,z,x,2.86,z,.057,zinc);
  // Modest service enclosures below the canopy and on its eastern flank.
  function store(x,z,w,d,height,c){
    box(x,height/2,z,w,height,d,c);
    box(x,height-.032,z,w+.121,.129,d+.143,0xb6b6af);
    box(x,.157,z,w+.074,.185,d+.104,iron);
    for(let j=0;j<w/.224;j++)box(x-w/2+j*.224+.05,height+.043,z,.04,.039,d+.103,zinc);
    for(const s of [-1,1]){
      for(const v of [-1,1])box(x+s*w*.5,height/2,z+v*d*.5,.092,height,.084,zinc);
      local(x+s*w/2,z,s*pi/2,()=>{
        const n=Math.round(d/.224);
        for(let j=1;j<n;j++){
          const u=d*(j/n-.5);
          box(u,height/2,.021,.072,height-.268,.052,j%2?0x848b8e:0x8a9294);
          box(u+.039,height/2,.047,.015,height-.278,.012,0xd8d6d0);
        }
        for(const y of [.227,height-.176])box(0,y,.048,d,.089,.07,iron);
        if(d<6)return;
        for(const i of [-1,1]){
          const u=i*d*.321;
          box(u,1.963,.067,1.31,.587,.132,iron);
          face(u,1.967,.141,1.243,.517,art.grille);
          box(u,1.633,.146,1.376,.062,.213,zinc);
        }
        box(-.147,1.464,.089,.814,1.031,.139,zinc);
        box(-.147,1.463,.167,.741,.956,.059,0xbdbeb9);
        box(-.394,1.422,.217,.056,.182,.057,ink);
        for(const side of [-1,1])rod(.13*side-.14,.218,.119,.13*side-.14,1.16,.119,.039,iron);
      });
    }
    for(let j=1;j<w/.243;j++)box(x-w*.5+j*.243,height/2,z+d*.5+.014,.047,height-.221,.063,zinc);
    local(x,z-d/2,pi,()=>{
      for(const s of [-1,1]){
        const u=s*w*.238;
        box(u,height*.505,.032,w*.456,height-.36,.069,iron);
        face(u,height*.507,.071,w*.42,height-.48,art.grille);
        box(s*.121,height*.48,.114,.054,.418,.06,silver);
      }
      contact(0,.061,.123,w,.889);
    });
    obstacle(x,z,w+.07,d+.11,height+.072);
  }
  const silver=0xb3b9ba;
  store(-33.36,121.82,5.57,3.59,2.284,0x6f777a);
  store(-25.54,121.83,5.13,3.62,2.28,0x7c8386);
  store(-17.99,126.24,3.21,6.33,2.665,0x909b9d);
  store(-9.57,121.97,2.532,9.73,2.86,0xb1b3ad);
  for(let j=0;j<3;j++){
    const z=118.43+j*1.23;
    box(-17.89,.625,z,5.342,1.16,1.012,0x67574a);
    box(-17.89,1.226,z,5.449,.077,1.06,zinc);
    for(let i=0;i<13;i++)box(-20.422+i*.418,.645,z+.529,.069,1.143,.049,0x8b8073);
    obstacle(-17.89,z,5.46,1.09,1.275);
  }
  finish('Oliver Lodge · covered service court');
}

function furniture(T,m){
  const {post,rod,box,obstacle,local,finish,contact}=m;
  const cycle=bicycle(T,m);
  for(const [x,z] of [[-7.34,112.11],[-7.34,114.95],[-10.1,116.37],[-14.15,116.4],
    [-18.27,116.4],[-22.21,116.39],[-28.24,116.39],[-34.21,116.39]]){
    post(x,.478,z,.089,.878,ink);
    post(x,.771,z,.092,.112,traffic);
    post(x,.916,z,.097,.05,0x4a4e4f);
    post(x,.101,z,.114,.088,iron);
    obstacle(x,z,.188,.188,.945);
    contact(x,.072,z+.082,.36,.28);
  }
  // The gap between the service blocks carries the bicycle stands.
  for(let i=0;i<4;i++){
    const u=-15.16+i*1.057,z=124.03;
    for(const s of [-1,1])post(u,.456,z+s*.403,.031,.813,zinc);
    rod(u,.86,z-.403,u,.86,z+.403,.031,zinc);
    if(i!==2)local(u+.181,z,pi/2+.028*i,()=>cycle([0x31526b,0x343333,0,0x985232][i]));
  }
  obstacle(-13.56,124.03,3.812,1.88,1.144);
  for(const x of [-51.37,-49.97,-48.57]){
    box(x,.621,107.05,1.284,.939,.935,0x505658);
    box(x,1.134,107.04,1.332,.131,1.022,x< -50?0xe1b949:0xc97442);
    for(const s of [-1,1]){
      box(x+.494*s,.127,107.32,.104,.19,.132,ink);
      box(x+.479*s,.638,107.526,.045,.833,.044,iron);
    }
    box(x,.724,107.529,.39,.246,.048,0xefe6d1);
    obstacle(x,107.05,1.302,1.014,1.22);
  }
  finish('Chadwick · cycle stands, bins and reflective bollards',122);
}

export function chadwickCourt(T,m,decals,art){
  surfacing(T,m,decals,art);
  stores(m,art);
  furniture(T,m);
}
