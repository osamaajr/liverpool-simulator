import {line} from './exterior.js';
import {workshopCourt,workshopRow} from './engineering-plan.js';
import {hillFront,labPlan} from './brownlow-plan.js';

export function workshopYard(m,paving){
  const {box,post,rod,local,obstacle,glass,orient,finish,contact}=m;
  const {fill,strip,edge,mark,flags,stone,tar,setts}=paving;
  const steel=0x868f94,pewter=0xb4b8b8,iron=0x353839,dark=0x25272a,white=0xede7d5;
  const yellow=0xe6bb45;
  fill(workshopCourt,flags,.037,0xf4efe6,.112);
  const walk=[[-114.81,4.51],[-110.49,5.99],[-80.06,16.96],[-61.31,16.03],[-61.05,22.13],[-49.15,21.27],[-47.91,23.21]];
  fill([[-114.42,-4.95],...workshopCourt.slice(1,7),[-44.5,25],...walk.slice().reverse()],stone,.045,0xc9c9c6,.015);
  for(let i=1;i<walk.length;i++)strip(walk[i-1],walk[i],.321,setts,.051,0xa4a5a0);
  edge(walk,.147,.062);
  const lab=labPlan.map(p=>hillFront.xy(...p));
  const trench=[[-114.62,35.02],[-83.75,31.62],[-82.26,43.49],[-45.09,37.51]];
  for(let i=1;i<trench.length;i++){
    const f=line(trench[i-1],trench[i]);
    strip(trench[i-1],trench[i],.226,setts,.046);
    mark(trench[i-1],trench[i],.068,iron,.051);
    for(let j=1;j<f.len;j+=6.58){
      const [x,z]=f.xy(j,0);
      local(x,z,f.angle,()=>{
        box(0,.053,0,.423,.017,.363,dark);
        for(let k=-3;k<=3;k++)box(k*.057,.066,0,.026,.016,.356,steel);
      });
    }
  }
  // Approach from Great Newton Street. Lay the crossing and curved yellow lines
  // over the Brownlow Street mesh so there is no gap at the bend.
  const row=workshopRow.xy;
  fill([row(-1,-.18),row(-1,-10.62),row(27,-10.31),row(27,-.18)],tar,.044,0xf1ede7);
  for(let i=0;i<=10;i++)mark(row(2.64*i,-.52),row(2.64*i,-5.63),.077,white,.055);
  for(const t of [-.52,-5.63])mark(row(0,t),row(26.4,t),.078,white,.055);
  edge([row(-1,-.21),row(27,-.21)]);
  for(let i=0;i<6;i++)mark([-113.23,-12.62+i*1.397],[-112.13,-12.56+i*1.397],.596,white,.054);
  for(const u of [0,.196]){
    const path=[[-113.12+u,-18.48],[-113.55+u,-14.27],[-113.22+u,-13.65],[-112.45+u,-13.28],[-105.27,-12.67+u]];
    const back=[[-114.98+u,-4.28],[-115.46+u,4.24],[-116.36+u,19.69],[-117.04+u,24.04],
      [-118.02+u,24.98+u],[-119.49,25.43+u],row(3,-10.3+u)];
    for(const run of [path,back])for(let i=1;i<run.length;i++)mark(run[i-1],run[i],.089,yellow,.078);
  }
  for(const [x,z] of [[-117.31,31.81],[-117.23,32.96]]){
    post(x,.123,z,.202,.157,iron);
    for(let j=0;j<5;j++)post(x,.217+.124*j,z,.17-j*.027,.133,j===2?white:0xd15433);
    obstacle(x,z,.32,.32,.81);
  }
  // Escape doors and metal returns in the offset between the two wings.
  const f=line(lab[4],lab[3]);
  orient(f);
  box(f.len/2,4.87,.059,f.len,9.73,.148,0x414245);
  for(let j=0;j<37;j++)box((j+.46)*f.len/37,4.87,.146,.041,9.74,.06,0x545558);
  box(f.len/2,9.768,.134,f.len+.28,.217,.36,steel);
  box(5.45,2.13,.22,5.108,4.22,.319,iron);
  for(let j=0;j<28;j++)box(5.45,.142+j*.143,.385,4.89,.127,.071,0x3a5e83);
  box(5.45,4.29,.42,5.141,.33,.547,steel);
  box(1.52,1.24,.262,1.32,2.45,.231,steel);
  box(1.52,1.21,.388,1.19,2.39,.034,0x485762);
  box(1.09,1.21,.462,.058,.45,.143,pewter);
  box(1.51,1.79,.436,.276,.14,.038,0x297c55);
  for(const x of [2.71,8.19]){
    post(x,.53,.991,.082,.994,0xe6b72a);
    post(x,.69,.991,.085,.232,iron);
    obstacle(x,.991,.173,.173,1.09);
  }
  contact(f.len/2,.049,.11,f.len,.81);
  m.matrix.identity();
  finish('School of Engineering · paved yard, workshop doors and west approach');
  // Narrow glazed return joining the historic ranges to the lower lab.
  const link=line([-44.2,25.7],lab[5]),W=link.len;
  orient(link);
  box(W/2,5.86,1.58,W,11.72,3.18,0x3b4144);
  obstacle(W/2,1.58,W,3.18,11.84);
  box(W/2,11.76,1.58,W+.22,.22,3.53,steel);
  for(let j=0;j<=11;j++){
    const x=j*W/11;
    box(x,5.91,3.211,.078,11.67,.162,pewter);
    if(j===11)continue;
    for(let k=0;k<3;k++){
      const u=x+W/22,y=1.968+3.878*k;
      box(u,y,3.181,W/11-.08,3.514,.04,[0x42525b,0x526675,0x77888b][(j+k)%3]);
      glass(u,y,3.212,W/11-.08,3.514);
      box(u,y+.79,3.236,W/11,.074,.118,pewter);
    }
    box(x,11.892,1.58,.078,.091,3.32,pewter);
  }
  for(let j=0;j<=3;j++)box(W/2,j*3.88+.109,3.212,W+.038,.315,.27,steel);
  const screen=line([-48.93,19.83],link.xy(.04,3.18));
  orient(screen);
  const L=screen.len;
  box(L/2,2.21,.01,L,4.411,.236,iron);
  obstacle(L/2,0,L,.239,4.47);
  for(let j=0;j<23;j++)box(L/2,.143+.184*j,.169,L,.115,.14,0x61686a);
  for(let j=0;j<=4;j++)box(L*j/4,2.23,.211,.086,4.446,.108,pewter);
  box(L/2,4.443,.014,L+.19,.168,.521,steel);
  m.matrix.identity();
  // Perimeter seating, with clear access to the return and workshop doors.
  for(const [x,z] of [[-59.85,24.78],[-55.74,24.42],[-51.66,23.99]]){
    local(x,z,.093,()=>{
      post(0,.802,0,.645,.076,steel);
      post(0,.428,0,.108,.743,iron);
      obstacle(0,0,1.09,1.09,.841);
      for(let i=0;i<4;i++)local(0,0,i*Math.PI/2,()=>{
        rod(0,.171,.051,0,.171,.933,.043,iron);
        post(0,.316,.93,.056,.286,iron);
        post(0,.49,.93,.246,.067,steel);
        m.sit(0,.523,.93,0,0);
        obstacle(0,.93,.406,.406,.511);
      });
      for(let j=-3;j<=3;j++){
        const r=Math.sqrt(.591**2-(j*.16)**2);
        box(0,.842,j*.16,2*r,.013,.019,iron);
      }
    });
  }
  for(const x of [-74.14,-68.61])local(x,16.89-(x+80)*.05,.05,()=>{
    for(const u of [-.81,.81])box(u,.259,0,.115,.46,.47,iron);
    for(let j=-2;j<=2;j++)box(0,.513,j*.094,2.19,.087,.082,0x91603f);
    m.sit(0,.556,0,1.91);
    obstacle(0,0,2.19,.465,.556);
  });
  finish('Workshop yard · link and seating',166);
}
