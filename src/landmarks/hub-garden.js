import {rng} from '../geom.js';
import {surface} from '../garden.js';
import {line} from './exterior.js';

// The entry walk is deliberately kept clear between the tapered lawn islands.
export function hubGarden(T,model,{art,shrub}){
  const {sit,local,solid,box,rod,profile,face,post,finish,obstacle,contact}=model;
  const pi=Math.PI,rand=rng(221),steel=0x344041,coal=0x283334,stone=0xd5d1c8,ivory=0xf0ece1;
  const flag=surface(false),turf=surface(true);
  for(const mat of [flag,turf]){mat.vertexColors=true;mat.userData.uv=true}
  function patch(r,material,y,c){
    const s=new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(s).rotateX(-pi/2),0,y,0,1,1,1,c,material);
  }
  function island(r){
    patch(r,turf,.039,0xe1f5d2);
    for(let i=0;i<r.length;i++){
      const edge=line(r[i],r[(i+1)%r.length]);
      local(...r[i],edge.angle,()=>{
        box(edge.len/2,.049,0,edge.len+.042,.086,.159,stone);
        for(let k=1;k<edge.len;k++)box(k,.092,0,.013,.005,.165,0x928978);
      });
    }
  }
  patch([[-3,-5],[9.21,-5],[9.21,-8.62],[12.61,-8.62],[12.61,-6.08],[27.46,-6.08],
    [27.46,-12.97],[29.52,-12.97],[29.52,-15.93],[35,-15.93],[35,7.41],[23,9.91],[6,9.87],[-3,9.87]],flag,.023,0xd4ddea);
  patch([[7.63,-5],[9.21,-5],[9.21,-8.6],[12.61,-8.6],[12.61,-6.08],[13.61,-6.08],
    [13.02,4.42],[11.55,10.11],[6.27,10.13],[8.72,4.4]],flag,.031,0xf0e9de);
  patch([[-3,9.8],[23.03,9.84],[35,7.36],[35,10.82],[23.28,13.63],[-3,13.63]],flag,.027,0xfff7ea);
  island([[13.66,-4.87],[27.64,-4.87],[29.24,-2.81],[30.02,2.13],[27.44,2.28],[19.64,3.66],[13.05,4.424]]);
  island([[-2.88,3.15],[4.34,2.65],[8.51,4.72],[6.32,9.58],[-2.84,9.58]]);
  island([[14.55,6.257],[26.44,4.32],[28.04,6.93],[24.87,9.29],[16.44,9.53],[12.39,9.53]]);
  // Stone seats have a recessed plinth, slatted back and tapered end cheeks.
  function seat(x,z,yaw,w,back){
    local(x,z,yaw,()=>{
      box(0,.093,0,w-.31,.183,.544,0x615e58);
      box(0,.279,0,w,.335,.757,stone);
      box(0,.46,0,w+.026,.063,.775,ivory);
      for(const s of [-1,1]){
        box(s*(w*.5-.329),.3,.381,.012,.391,.016,0x9d9c98);
        if(back){
          const u=s*(w/2-.101);
          local(u,0,pi/2,()=>profile([[-.213,.49],[.313,.49],[.313,.799],[.026,.799]],-.09,.18,stone));
        }
      }
      if(back)for(let j=0;j<3;j++)box(0,.559+.116*j,-.155-j*.049,w-.229,.098,.083,0xe5e2dc);
      obstacle(0,0,w,.762,.496);
      sit(0,.492,.14,w-.32);
      if(back)obstacle(0,-.213,w,.17,.847);
      contact(0,.049,-.41,w+.12,1.34);
    });
  }
  seat(17.22,4.19,.119,3.933,true);
  seat(23.85,3.364,.182,3.521,false);
  seat(30.252,.178,1.412,2.785,false);
  seat(5.686,2.601,-.456,3.429,false);
  seat(22.731,8.83,.016,3.984,true);
  local(15.94,1.785,.133,()=>{
    for(const s of [-1,1]){
      const x=s*.848;
      for(const t of [-1,1])rod(x,.048,.273*t,x,.464,.2*t,.038,steel);
      rod(x,.422,-.21,x,.974,-.38,.039,steel);
      rod(x,.451,.232,x,.717,.167,.032,steel);
      rod(x,.717,.167,x,.705,-.286,.032,steel);
    }
    for(let i=0;i<5;i++)box(0,.488,-.236+i*.103,2.146,.069,.096,0x936345);
    for(let i=0;i<4;i++)box(0,.591+i*.104,-.244-i*.038,2.146,.096,.054,0x976847);
    obstacle(0,0,2.149,.622,.921);
    sit(0,.522,.02,2.12);
  });
  // Twin perforations are cut through the solid rather than painted discs.
  local(31.305,2.12,-.21,()=>{
    box(0,.155,0,1.884,.308,1.066,0x868477);
    box(0,.342,0,1.696,.103,.906,0xa4a391);
    profile([[-.716,.388],[.052,.388],[.052,.843],[.806,.843],[.806,3.515],[-.716,3.515]],
      -.153,.306,0x67817a,[[-.231,2.765,.372],[.361,1.573,.334]]);
    box(-.321,.531,.161,.372,.168,.016,0x363c35);
    obstacle(0,0,1.508,.417,3.52);obstacle(0,0,1.88,1.071,.382);
  });
  const lantern=new T.CylinderGeometry(.239,.137,.369,12);
  for(const [x,z,h] of [[2.68,2.742,5.43],[12.79,2.268,5.53],[22.944,1.5,5.73],[31.885,-.715,5.263],[-3.77,8.82,5.21]]){
    post(x,.39,z,.103,.763,steel);post(x,h/2,z,.056,h,coal);
    post(x,h-.04,z,.163,.213,steel);
    solid(lantern,x,h+.209,z,1,1,1,0xe3e5d9);
    post(x,h+.418,z,.263,.084,steel);
    post(x,h+.479,z,.19,.073,0x495252);
    for(let j=0;j<4;j++){
      const c=Math.cos(j*pi/2),s=Math.sin(j*pi/2);
      rod(x+.138*c,h+.008,z+.138*s,x+.239*c,h+.401,z+.239*s,.012,steel);
    }
    obstacle(x,z,.16,.16,h);
  }
  local(12.918,-2.928,-.127,()=>{
    box(0,1.32,0,1.127,2.606,.171,0x46536b);
    face(0,1.335,.094,1.105,2.538,art.pylon);
    box(0,.097,0,1.256,.184,.289,steel);
    contact(0,.05,0,1.31,.73);
    obstacle(0,0,1.122,.187,2.59);
  });
  finish('Teaching Hub · paved walks, lighting and seating',184);
  const leaf=new T.IcosahedronGeometry(1),petal=new T.OctahedronGeometry(1);
  function bed(x,z,l,d,h,angle,flowers){
    local(x,z,angle,()=>{
      box(0,.047,0,l,.051,d,0x493a29);
      for(let i=0;i<Math.ceil(l*d*10);i++){
        const u=(rand()-.5)*l,v=(rand()-.5)*d,k=h*(.38+.67*rand())*(1-.24*Math.abs(2*v/d));
        const tint=[0xc3c397,0x93b88b,0xc4d68a,0xafc6a1,0x9caa76][i%5];
        solid(leaf,u,.091+k*.255,v,.256+rand()*.19,k*.586,.239+rand()*.171,tint,shrub);
        if(!flowers||rand()<.58)continue;
        const a=k*.894+.19;
        rod(u,.071,v,u+.041,a,v,.008,0x546924);
        for(let j=0;j<3;j++)solid(petal,u+.041+rand()*.092,a+rand()*.087,v+rand()*.083,.047,.038,.054,
          [0xffeda2,0xfcf9df,0xa481bf,0xe6bc55][i%4]);
      }
    });
  }
  bed(20.67,-4.38,13.408,.826,.513,0,true);
  bed(14.782,-1.647,2.45,1.662,1.19,.122,true);
  bed(17.16,.353,3.86,1.077,.676,.174,true);
  bed(24.46,1.757,4.3,.702,.353,.21,true);
  bed(14.279,6.901,1.88,.863,.451,.15,true);
  bed(5.806,3.844,3.328,.864,.498,-.455,true);
  bed(1.685,-2.889,1.324,2.867,.621,.082,false);
  finish('Teaching Hub · planted borders',105);
}
