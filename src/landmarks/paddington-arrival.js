import {pavingMaterial} from '../paving-stone.js';
import {line} from './exterior.js';
import {grassClump} from './paddington-gardens.js';
import {rng} from '../geom.js';

// Use the recessed lobby as the origin. The return wing projects about
// five metres and its planter carries the line of the forecourt bollards.
export function hotelArrival(T,m,ground,{patch,flags,flat,shrub}){
  const {box,post,rod,local,solid,obstacle,contact,sit}=m;
  const front=line(ground[0],ground.at(-1));
  const granite=pavingMaterial('granite');
  granite.vertexColors=true;
  const metal=0xbabdbb,base=0x686969;
  const rand=rng(618);
  local(...ground[0],front.angle,()=>{
    // Pale slabs under the cantilever, with darker blocks running down
    // the vehicle approach and a pair of narrow drainage channels.
    patch([[-.9,-.1],[17.33,-.1],[17.33,4.5],[31.84,4.5],[31.84,9.45],[-.9,9.45]],
      .032,granite,0xf4f6f7);
    patch([[-.9,9.45],[31.84,9.45],[37.74,9.45],[37.74,14.46],
      [3.25,14.46],[-.9,12.64]],.048,flags,0xb6b5b9);
    patch([[17.34,5],[31.84,4.65],[31.84,9.44],[17.34,9.44]],.039,flags,0xbebdc0);
    for(let i=0;i<6;i++){
      const u=.9+i*3;
      solid(flat,u,.038,4.71,.6,1,9.42,0xd3cecd,granite,[u-.3,-9.42,.6,9.42]);
    }
    for(const d of [7.89,8.09])box(8.25,.046,d,18.2,.013,.043,base);
    for(const u of [1.43,8.44,15.45]){
      box(u,.049,7.99,.381,.017,.32,0x404342);
      for(let j=-3;j<=3;j++)box(u+.046*j,.059,7.99,.019,.009,.27,metal);
    }
    for(const u of [1.3,3.04,4.78,6.52,8.26,10,11.74,13.84,15.58,17.32,19.06]){
      const d=7.46;
      post(u,.066,d,.112,.054,base);
      post(u,.575,d,.084,1.01,metal);
      post(u,1.036,d,.086,.018,base);
      post(u,1.075,d,.082,.024,0xdee1dc);
      contact(u,.052,d-.07,.218,.23);
      obstacle(u,d,.17,.17,1.088);
    }
    // Sloping masonry joints along the drive. The planting rises from a
    // low bed behind the timber-topped recess at the lobby end.
    const start=20.29,end=31.84,w=end-start,mid=(start+end)/2;
    box(mid,.212,6.405,w,.353,2.19,0x7e7d76);
    box(mid,.392,6.378,w-.38,.03,1.55,0x514338);
    obstacle(mid,6.405,w,2.19,.51);
    for(let i=0;i<8;i++){
      const x=start+w*(i+.5)/8;
      box(x,.263,7.325,w/8-.014,.442,.39,i%3?0x989892:0xa19e96);
    }
    for(const u of [start+.24,end-.24])box(u,.265,6.235,.466,.438,1.78,0xa29d92);
    contact(mid,.057,7.5,w,.53);
    for(let i=-2;i<=2;i++)box(start+.249,.502,6.278+i*.31,.45,.042,.299,0xc79d71);
    for(const d of [5.74,6.82]){
      for(const x of [start+.08,start+.41])rod(x,.51,d,x,.684,d,.019,metal);
      rod(start+.08,.684,d,start+.41,.684,d,.019,metal);
    }
    local(start+.25,6.278,-Math.PI/2,()=>sit(0,.526,0,1));
    const bush=new T.IcosahedronGeometry(1,0),grass=grassClump(T);
    for(let j=0;j<22;j++)for(let i=0;i<3;i++){
      const x=start+.7+j*.48+rand()*.12,d=5.82+.46*i+rand()*.19;
      solid(bush,x,.49,d,.32,.13+.18*rand(),.28,[0x6c843c,0x7f964b,0x526c38][j%3],shrub);
      if(rand()<.57)solid(grass,x,.43,d,.31,.29+rand()*.46,.33,rand()<.7?0x98af56:0xbca95f);
    }
  });
}
