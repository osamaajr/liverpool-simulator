import {line} from './exterior.js';
import {road} from './pembroke-plan.js';
import {bicycle} from './bicycle.js';

const pi=Math.PI,iron=0x282b2c,ivory=0xf3efe4,stone=0xb9a48c,ashlar=0xa38f7b,brickRed=0x9c5440;
const mid=10.85,width=21.7,rise=.156,tread=.348,count=7,run=1.58+count*tread;
export function oldSchool(T,m,mat,buildings,record,heightAt){
  const {matrix,orient,slab,box,face,glass,post,profile,solid,rod,obstacle,local,piece,finish}=m;
  const {art,brick,shrub}=mat;
  const r=record.rings[0],front=line(r[2],r[1]),base=heightAt(...front.xy(mid,run));
  const place=(f,h=base)=>{orient(f);matrix.elements[13]=h};
  record.top=base+17.28;
  matrix.identity().setPosition(0,base,0);
  // The surface model shows a taller spine behind the old entrance,
  // a low court either side, then separate plant on the teaching wing.
  slab(r,6.12,7.58,0x66504a);
  slab(r,6.19,.085,0x575658);
  const brownlow=[r[3],r[4],r[5],road(-119.95,65.35)];
  slab(brownlow,11.65,5.55,0x814634);
  slab(brownlow,11.726,.097,0x895547);
  const spine=[[-123.7,25],[-139.34,25],[-138.8,54],[-143.37,54],[-143.15,61.32],
    [-123.72,60.96],[-123.6,64.88],[-120.21,64.92],[-120.39,53.58],[-123.37,53.59]].map(p=>road(...p));
  slab(spine,16.87,10.79,0x8b513c);slab(spine,17.04,.21,0x78635c);
  place(front);
  // Two pale ridged covers, separated by the exposed section of the
  // central roof. The west block has its own smaller raised enclosure.
  for(const [x,z,w,d,y] of [[8.26,-30.17,6.35,16.19,17.04],[10.51,-13.32,5.32,6.27,16.75]]){
    box(x,y+.325,z,w,.671,d,0x736e67);
    for(const k of [-1,1]){
      piece(x+k*w/4,y+.841,z,w/2+.138,.134,d+.18,0xd2cdb7,-k*.143);
      for(let j=0;j<d*2;j++)
        piece(x+k*w/4,y+.918,z-d/2+.186+j*.5,w/2+.09,.033,.035,0xb3ae9e,-k*.143);
    }
  }
  for(const x of [6.41,7.16,7.91])rod(x,17.171,-2.43,x,17.171,-7.18,.192,ivory);
  box(31.89,14.848,-20.1,6.03,1.36,13.42,0x895748);
  box(30.95,15.683,-19.23,1.79,.346,3.81,0xbeb8a5);
  for(const x of [30.12,31.78])box(x,15.88,-19.23,.09,.154,3.85,iron);
  for(let i=0;i<8;i++){
    const z=-13.2-i*3.682;
    box(4.803,13.031,z,.272,7.772,2.94,0x653829,brick);
    local(4.639,z,-pi/2,()=>{
      for(const y of [10.66,14.506]){
        box(0,y,0,1.691,2.287,.173,0x343b42);
        glass(0,y,.096,1.569,2.186);
        box(0,y,.117,.093,2.227,.076,ivory);
      }
    });
  }
  // Retain the deep Brownlow Street return behind the three rust-red bays.
  const wing=line(r[4],r[3]);
  for(const [f,n,main] of [[wing,3,true],[line(r[5],r[4]),11,false],[line(r[3],r[2]),1,false]]){
    place(f);
    const step=f.len/n;
    box(f.len/2,5.49,-.08,f.len+.01,13.05,.24,0x774334,brick);
    box(f.len/2,12.03,0,f.len+.04,.13,.4,iron);
    for(let i=0;i<n;i++){
      const x=(i+.5)*step,w=step-.53;
      box(x,5.9,.065,w,12.09,.121,main?0xa84635:0xcc705a);
      for(const y of main?[8.62]:[1.97,5.86,9.75]){
        box(x,y,.134,w-.34,2.91,.108,ivory);
        box(x,y,.191,w-.54,2.72,.004,0x52616a);
        glass(x,y,.194,w-.54,2.72,0xbdcfdb);
        box(x,y+.63,.21,w-.48,.087,.04,ivory);
        for(const j of [-1,0,1])box(x+(w-.54)*j/4,y,.211,.078,2.75,.058,ivory);
        box(x,y-1.49,.166,w-.21,.109,.19,ashlar);
      }
      if(main&&i===1)face(x,4.61,.14,3.42,1.78,art.white);
      box(x,11.82,.147,w,.23,.049,0x873a30);
    }
  }
  place(wing);
  for(const x of [4.27,11.55]){
    box(x,12.119,-9.9,2.14,.821,3.33,0xa2a4a1);
    for(const dx of [-.48,.48])post(x+dx,12.572,-10.82,.398,.118,iron);
    rod(x,12.37,-8.28,8.51,12.37,-8.28,.188,stone);
  }
  box(8.49,12.227,-10.39,1.61,1.143,17.06,0xa2a3a2);
  for(let i=0;i<9;i++)box(8.49,12.807,-2.49-i*1.984,1.69,.073,.091,ivory);
  box(1.47,.637,.669,.731,1.113,.68,0x315037);
  box(1.47,1.195,.669,.771,.141,.717,0x294230);
  obstacle(1.47,.669,.76,.73,base+1.24,base-.32);
  place(front);
  box(mid,8.37,-7.27,width,16.68,14.62,brickRed,brick);
  box(mid,16.75,-7.18,width,.18,14.64,0x6b615a);
  box(mid,2.1,.054,width,5.83,.126,ashlar);
  for(let i=0;i<12;i++)box(mid,.296+i*.39,.121,width,.015,.016,0x736255);
  for(const [y,h,z,c] of [[.44,.42,.23,0x796755],[.73,.14,.272,stone],[5.06,.23,.27,ashlar],[5.27,.12,.28,stone],
    [13.35,.67,.19,stone],[13.82,.181,.37,ashlar],[13.972,.116,.45,stone],[16.49,.19,.273,ashlar],[16.71,.199,.34,stone]]){
    box(mid,y,z/2,width+.07,h,z,c);
  }
  for(let j=0;j<70;j++)box((j+.5)*width/70,13.625,.281,.128,.257,.18,ashlar);
  for(const x of [.17,width-.17]){
    post(x,8.22,.33,.081,16.72,iron);
    for(let y=1.25;y<16;y+=2.61)post(x,y,.33,.099,.091,0x494844);
  }
  const fan=new T.CircleGeometry(1,22,0,pi);
  function arch(x,y,z,r,t,col,n){
    for(let i=0;i<n;i++){
      const p=j=>pi*(i+j)/n;
      const pt=(a,d)=>[x+Math.cos(a)*d,y+Math.sin(a)*d];
      const h=r+t+(i===(n-1)/2?t*.38:0);
      profile([pt(p(0),r),pt(p(.997),r),pt(p(.997),h),pt(p(0),h)],z,.129,i%2?col:stone);
    }
  }
  function light(x,y,z,w,h,curve=false){
    const r=w/2;
    box(x,y+h/2,z,w+.074,h+.09,.059,0x493b31);
    glass(x,y+h/2,z+.035,w,h,0xc8dbec);
    for(const v of [-r,0,r])if(w>.64||v)box(x+v,y+h/2,z+.064,.072,h+.084,.069,ivory);
    for(const v of [0,h,h-.748])if(!curve||v!==h-.748)box(x,y+v,z+.067,w+.08,.076,.067,ivory);
    if(curve){
      solid(fan,x,y+h,z+.078,r,r,1,0x7794ab);
      solid(new T.TorusGeometry(r,.049,5,22,pi),x,y+h,z+.089,1,1,1,ivory);
      for(const k of [-.47,.47])box(x+r*k,y+h+.435*r,z+.083,.067,.891*r,.065,ivory);
      arch(x,y+h,z+.012,r+.055,.176,ashlar,11);
    }else{
      box(x,y+h+.154,z,w+.286,.246,.176,ashlar);
      if(w>.68)profile([[x-.08,y+h],[x+.08,y+h],[x+.169,y+h+.486],[x-.17,y+h+.486]],z+.024,.139,stone);
    }
    box(x,y-.105,z+.015,w+.342,.159,.293,0x705e51);
  }
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const x=mid+s*(3.68+j*2.785);
      light(x,1.64,.169,1.48,2.276,true);
      for(const y of [6.39,10.03])light(x,y,.138,1.482,2.555);
      light(x,14.13,.165,1.445,1.302,true);
    }
    m.label(s<0?'LIVERPOOL   SCHOOL   OF':'TROPICAL   MEDICINE',mid+s*6.428,5.697,.188,7.41,.511,0xe1bf75);
  }
  // Rusticated portal, panelled oak leaves, fanlight and the stone balcony.
  box(mid,8.36,.212,4.53,16.74,.42,brickRed,brick);
  box(mid,2.12,.382,4.503,5.898,.174,0x796958);
  const sill=rise*count,spring=3.548;
  for(const s of [-1,1]){
    for(let i=0;i<9;i++)box(mid+s*1.702,.125+i*.399,.56,1.11,.375,.435,i<2?ashlar:stone);
    for(const y of [3.41,5.036,5.286])box(mid+s*1.72,y,.581,1.202,.104,.54,ashlar);
    const x=mid+s*.531;
    box(x,2.337,.512,1.053,2.473,.08,0x613920);
    for(let i=0;i<3;i++){
      const y=1.56+i*.775;
      box(x,y,.576,.824,.665,.074,0x9e5f39);
      box(x,y,.628,.686,.517,.048,i===1?0xb5b6ac:0x78432a);
    }
    box(mid+s*.175,2.123,.696,.094,.312,.098,0xc49c4c);
    box(mid+s*1.88,2.19,.806,.346,.447,.091,iron);
    box(mid+s*1.88,2.218,.861,.295,.32,.039,0xb6a882);
    for(const y of [6.46,10.09]){
      light(mid+.0+s*1.408,y,.516,.517,2.53);
      box(mid+s*2.1,y+1.36,.452,.28,3.62,.106,0x8d4937,brick);
    }
  }
  solid(fan,mid,spring,.542,1.138,1.138,1,0x3a4545);
  arch(mid,spring,.678,1.157,.524,ashlar,15);
  for(const y of [5.115,5.307,6.067,6.22,9.79,13.535,13.79])box(mid,y,.621,4.702,.157,.586,ashlar);
  for(const s of [-1,1])box(mid+s*1.59,5.644,.732,1.32,.678,.34,stone);
  for(let j=-3;j<=3;j++){
    const x=mid+j*.257;
    post(x,5.682,.791,.064,.661,stone);post(x,5.51,.791,.096,.213,stone);
  }
  for(const y of [6.46,10.09])light(mid,y,.521,1.17,2.53);
  for(const s of [-1,1])m.piece(mid+s*.488,9.512,.707,1.134,.181,.329,stone,-s*.45);
  light(mid,14.11,.518,1.263,1.314,true);
  for(const s of [-1,1])light(mid+s*1.122,14.09,.517,.604,.955,true);
  arch(mid,14.045,.618,1.839,.397,ashlar,21);
  arch(mid,14.045,.691,2.208,.129,stone,25);
  box(mid,16.355,.757,.456,.691,.343,ashlar);
  box(mid,16.708,.778,4.651,.192,.52,stone);
  // The treads and walking surface use exactly the same nosings and rise.
  box(mid,.49,1.024,3.37,1.204,1.124,0xc0b7a6);
  for(let i=0;i<count;i++){
    const z=run-(i+.5)*tread,y=(i+1)*rise;
    box(mid,(y-.15)/2,z,3.37,y+.15,tread+.002,0xb8b0a3);
    box(mid,y-.015,z+tread/2,3.372,.032,.041,0xd6cdbd);
  }
  for(const x of [mid-1.56,mid,mid+1.56]){
    for(const z of [run-.104,1.71])post(x,.46+(run-z)/tread*rise,z,.033,1.115,iron);
    rod(x,1.01,run+.076,x,2.038,1.63,.034,iron);
    rod(x,2.038,1.63,x,2.038,.945,.034,iron);
    obstacle(x,2.557,.055,3.082,base+2.08,base-.1);
  }
  const [ox,oz]=front.xy(mid,0),cs=Math.cos(front.angle),sn=Math.sin(front.angle);
  buildings.tropicalFloor=(x,z)=>{
    const dx=x-ox,dz=z-oz;
    if(Math.abs(dx)>2.4||Math.abs(dz)>4.45||Math.abs(dx*cs-dz*sn)>1.69)return;
    const v=dx*sn+dz*cs;
    if(v>=0&&v<=run)return base+Math.min(count,1+Math.floor((run-v)/tread))*rise;
  };
  finish('LSTM · Old School, Brownlow Street and sandstone portal');

  const bush=new T.IcosahedronGeometry(1,1);
  for(const s of [-1,1]){
    const x=mid+s*6.45;
    box(x,.16,2.393,7.979,.771,4.149,stone);
    box(x,.544,2.393,8.06,.122,4.213,0xcebfab);
    box(x,.616,2.393,7.697,.066,3.868,0x4b3828);
    obstacle(x,2.393,8.06,4.213,base+.88,base-.39);
    for(let i=0;i<45;i++){
      const X=x+(i%9-4)*.836+.13*Math.sin(i*7),Z=1.077+Math.floor(i/9)*.671;
      const h=.293+.118*Math.cos(i*23)+.241*(i<14?1:0);
      solid(bush,X,.614+h*.67,Z,.38+.12*Math.sin(i),h,.399,[0xbed179,0x78964d,0x638046,0x93a663][i%4],shrub,m.full);
      if(i%3===0)for(let j=-2;j<=2;j++)rod(X,.6,Z,X+.135*j,1.25+h-.061*j*j,Z+.131*Math.sin(j),.026,0xc8ad65);
    }
  }
  for(const x of [-.12,1.771]){
    box(x,1.33,4.37,.46,3.12,.466,ashlar);box(x,2.952,4.37,.551,.164,.579,stone);
  }
  box(.803,1.349,4.38,1.686,2.76,.08,iron);
  for(let i=0;i<19;i++)box(-.09+i*.099,1.4,4.446,.026,2.48,.087,0x4a4b47);
  face(.808,1.86,4.51,1.29,.643,art.white);
  obstacle(.808,4.38,2.25,.51,base+3,base-.2);
  // Glazed teaching wing. Recess the publicity wrap between the aluminium fins.
  const span=front.len-width,x0=width+.746,x1=front.len-.648;
  box(width+span/2,6.51,-13.68,span,15.22,27.38,0xb85c3d,brick);
  box(width+span/2,14.138,-13.61,span,.126,27.25,0x905747);
  for(let i=0;i<5;i++)box(width+span*(i+.5)/5,11.74,.066,.093,4.674,.14,0x944635);
  box(width+span/2,4.15,.417,span,10.951,.817,0xd0d2d5);
  const step=(x1-x0)/10;
  for(let i=0;i<10;i++){
    const x=x0+step*(i+.5);
    box(x,4.139,.829,step,9.416,.019,0x536672);
    glass(x,4.139,.842,step,9.416,0xb9d6e4);
    if(i===4||i===5){
      box(x,1.135,.931,step,.036,.12,ivory);
      box(x,2.596,.987,step,.217,.362,0xa1aeb5);
      post(x+(i===4?1:-1)*.624,1.064,1.032,.033,.756,ivory);
    }else{
      const [a,b,w,h]=art.lab;
      face(x,1.37,.859,step,3.504,[a+w*(i%6)/4,b,w/4,h]);
    }
    if(i%3===0)face(x,5.606,.866,1.306,3.118,art['clinic'+(i/3)%3]);
  }
  for(let i=0;i<=10;i++)box(x0+i*step,4.158,.951,.084,9.565,.259,0x9ca8af);
  for(const y of [3.126,4.512,8.786])box((x0+x1)/2,y,.968,x1-x0,.095,.269,0xbac3ca);
  for(const x of [width+.332,front.len-.277])for(let i=0;i<11;i++)box(x,i*.868,.839,.55,.018,.03,0x969a9e);
  obstacle(width+span/2,.471,span,.96,base+9.7,base-.54);
  const cycle=bicycle(T,m);
  for(const u of [-151.9,-150.84,-149.78,-158.86,-157.8,-156.74]){
    const f=line(road(u,10.76),road(u,11.76));place(f,heightAt(...f.xy(0,0)));
    for(const x of [-.454,.454])post(x,.453,0,.029,.879,0x979c9d);
    rod(-.454,.889,0,.454,.889,0,.029,0x979c9d);
    if(u===-151.9||u===-157.8)local(0,.194,.04,()=>cycle(u===-151.9?0x395469:0xb65733));
    obstacle(0,0,1.08,.191,matrix.elements[13]+.92,matrix.elements[13]-.14);
  }
  finish('LSTM · planted forecourt, display glazing and bicycle stands',171);
}
