import {line} from './exterior.js';
import {terraces,pairs,point} from './newton-plan.js';

const slate=0x414040,iron=0x25272a,ivory=0xeeeade,clay=0xd48859,brick=0x9a573c;
const half=Math.PI/2;
export function housing({m,mat,orient,solid,windowBay,fence,hedge,p,record}){
  const {box,local,profile,piece,rod,contact,post}=m;
  function door(x,z,col){
    box(x,1.092,z+.053,1.098,2.19,.121,ivory);
    box(x,1.083,z+.124,.915,2.071,.051,col);
    for(const y of [.57,1.55])for(const dx of [-.193,.193]){
      box(x+dx,y,z+.163,.306,.717,.034,y>1?0x556064:col);
      if(y<1)box(x+dx,y,z+.186,.246,.646,.012,0xd0c6b9);
    }
    box(x,1.024,z+.18,.342,.079,.061,0x857e6a);
    box(x+.34,1.12,z+.212,.058,.148,.077,iron);
    box(x,.098,z+.279,1.326,.132,.548,0xaca699);
  }
  // Ridge running along the frontage. Extrude the triangular gable along X.
  function roof(x,w,d,h,rise,col){
    local(x-w/2,-d/2,half,()=>{
      profile([[-d/2,h-.03],[0,h+rise],[d/2,h-.03]],0,w,col);
      const alpha=Math.atan2(rise,d/2),length=Math.hypot(d/2,rise);
      for(const k of [-1,1]){
        piece(k*d/4,h+rise/2+.043,w/2,length+.315,.156,w+.274,slate,-k*alpha);
        if(rise>1)for(let j=1;j<18;j++)
          box(k*d*j/36,h+rise*(1-j/18)+.124,w/2,.054,.029,w+.29,0x373737);
      }
      box(0,h+rise+.121,w/2,.196,.153,w+.3,0x57504b);
    });
    for(const z of [.128,-d-.128])box(x,h-.031,z,w+.32,.17,.131,iron);
  }
  function porch(x,z,w,h,d){
    profile([[x-w/2,h],[x,h+w*.295],[x+w/2,h]],z,d,0x323236);
    for(const k of [-1,1]){
      piece(x+k*w/4,h+w*.147,z+d/2,w*.58+.26,.137,d+.18,slate,-k*.54);
      box(x+k*(w/2-.22),h/2,z+d-.18,.17,h,.17,iron);
      box(x+k*w*.21,h+w*.075,z+d,.069,w*.15,.08,iron);
    }
    box(x,h+w*.144,z+d,.088,w*.288,.077,iron);
    box(x,h,z+d,w+.04,.167,.144,iron);
  }
  function plot(f,w,d,h,col){
    m.matrix.identity();
    p.fill([f.xy(0,-.08),f.xy(w,-.08),f.xy(w,d),f.xy(0,d)],p.flags,.038,0xddd4c6,f.angle);
    orient(f);
    box(w/2,h/2-.246,-d*.5,w,h+.49,d,col,mat.brick);
    contact(w/2,.044,0,w,1.1);
  }
  for(const [i,[id,a,b,d,n]] of terraces.entries()){
    const f=line(a,b),w=f.len,s=w/n,depth=[2.6,2.31,2.04,2.04][i];
    plot(f,w,d,5.38,0x985744);
    roof(w/2,w,d,5.38,.496,0x88503c);
    for(const k of [-1,1])local(k<0?0:w,-d/2,k*half,()=>{
      windowBay(-k*1.6,1.49,0,1.68,1.09,ivory);
      windowBay(.22,4.16,0,.59,.963,ivory,1);
      box(-k*1.6,1.48,.012,2.45,1.29,.027,0xdec6a4);
    });
    for(let j=0;j<n;j++){
      const left=j*s,x=left+s/2,k=j%2?1:-1;
      const finish=i===0?[0xda8867,0xb5664b,0xe0ca9c,0xefebe5,0xe0d7c9,0x716763,0xe7ded1,0xf0eadc,0xe4dbcf,0xf5f2e9][j]:
        [0xe9dec8,0xf0ece2,0xe3ca9d,0xe5ded0][(i*2+j)%4];
      const panel=i===0&&(j===1||j===5)?0x5c4033:finish;
      box(x,2.69,.026,s-.047,5.35,.088,finish,mat.brick);
      box(x,2.682,.114,s-.24,1.342,.12,panel);
      for(let u=0;u<8;u++)box(x,2.085+u*.164,.177,s-.243,.026,.022,0xb6a08d);
      box(left,2.664,.129,.235,5.33,.22,finish,mat.brick);
      windowBay(x-.65*k,1.47,.12,s-2.01,1.171,ivory,3);
      windowBay(x,4.072,.113,s-.72,1.456,ivory,5);
      door(x+k*(s/2-.832),.135,j===1?0x663629:ivory);
      if(j%2===0){
        post(left+.166,2.63,.26,.048,5.28,iron);
        rod(x,5.76,-2,x,6.72,-2,.026,iron);
        rod(x-.512,6.68,-2,x+.47,6.68,-2,.015,iron);
      }
      if(j%3===2){
        box(left+.47,.538,1.03,.59,.986,.69,0x583b68);
        box(left+.47,1.054,1.03,.65,.097,.747,0x694681);
        solid(left+.47,1.03,.62,.712,1.12);
      }
      const wall=j%3===1?0xeee7d9:brick;
      fence(f.xy(left+(k<0?1.36:0),depth),f.xy(left+s-(k>0?1.36:0),depth),.49,.39,wall);
      fence(f.xy(left,.17),f.xy(left,depth),.452,.31,wall,.135);
      orient(f);
      local(x,-d,Math.PI,()=>{
        windowBay(0,4.05,0,2.43,1.24,ivory,3);
        windowBay(-.75,1.418,0,1.88,1.22,ivory,2);
        door(1.214,0,0xb79b7b);
      });
      const back=i<2?8.65:5.24;
      if(j>0)fence(f.xy(left,-d),f.xy(left,-d-back),1.43,0,0x795444,.098);
      orient(f);
    }
    const rear=-d-(i<2?8.65:5.24);
    fence(f.xy(0,rear),f.xy(w,rear),1.52,0,0x774638);
    for(const end of [0,w]){
      fence(f.xy(end,-d),f.xy(end,rear),1.55,0,brick);
      fence(f.xy(end,-d),f.xy(end,depth),.512,.402,brick);
    }
    if(i===2)fence(f.xy(w,rear),point(8.1,-5.79),1.62,0,brick);
    if(i===0)fence(f.xy(0,-d),point(-29.13,-5.79),1.81,0,brick);
    m.finish('Newton terraces · '+record(id).id);
  }
  // Service courts are behind the terraces, screened from Great Newton
  // Street by the high stone wall. Keep a narrow path along the garden backs.
  m.matrix.identity();
  const yard=[[-237,-38.2],[-216.03,-27.65],[-198.92,-28.22],[-195.52,-5.21],
    [-204,1.34],[-231.39,4.89]];
  p.fill(yard,p.setts,.047,0xc2b9b0,.146);
  p.strip([-232.82,-25.69],[-229.39,3.22],5.8,p.flags,.058,0xdbd2c7);
  p.strip([-215.2,-23.7],[-212.1,-5],6.01,p.tar,.055,0xc9c5c1);
  p.strip([-220.19,-28.82],[-227.87,-81.09],1.32,p.flags,.051,0xd7cbba);
  p.strip([-231.11,-38.33],[-229.53,-26.6],4.85,p.tar,.049);
  p.strip([-243.2,-38.7],[-218.73,-35.91],3.61,p.flags,.061,0xbdb2a6);
  for(const [a,b] of [[yard[0],yard[1]],[yard[0],yard[5]],[[-205,-27],[-201.15,-1.2]],
    [[-227.12,-29.21],[-223.09,-1.19]],[[-195.34,-4.72],[-230.86,.82]]]){
    fence(a,b,1.81,0,0x895b47,.164);
  }
  for(const z of [-23,-17,-11])fence([point(z)[0]-6.1,z],[point(z)[0]-10.15,z+.641],1.62,0,0x7b5140,.14);
  for(const [a,b] of [[[-237.94,-30.91],[-233.82,4.5]],[[-223.4,-29.47],[-217.31,-30.16]],
    [[-232.84,-58.5],[-231.29,-48.41]],[[-238.42,-138.3],[-235.3,-111]]])hedge(a,b,1.87,1.32);
  m.finish('Great Newton Street · rear service courts and garden paths',218);
  // Beyond Dansie the short runs are independent brick semis with shared
  // gabled canopies. The corner steps down to a single-storey return.
  for(const [i,[id,a,b,d,corner]] of pairs.entries()){
    const f=line(a,b),w=f.len;
    const depth=i>=4?2.07:i===0?1.16:1.52;
    plot(f,w,d,corner?2.83:5.354,clay);
    const split=corner?w*.55:0;
    if(corner){
      roof(split/2,split,d,2.83,1.99,clay);
      box(split+(w-split)/2,4.074,-d/2,w-split,2.57,d,clay,mat.brick);
      porch(split*.47,-.12,split-.16,2.59,1.14);
    }
    roof((w+split)/2,w-split,d,5.354,2.24,clay);
    for(const k of [-1,1]){
      const x=w*(.5+k*.331);
      if(!corner||k>0){
        windowBay(x,4.018,0,1.98,1.387,ivory,3,0x94a5b1,false);
        windowBay(w/2+k*.91,4.26,0,.74,.71,ivory,1);
      }
      door(w/2+k*.82,0,k<0?ivory:0x394047);
      windowBay(x,1.407,0,1.98,1.42,ivory,3);
      local(x,-d,Math.PI,()=>{
        windowBay(0,1.479,0,1.968,1.29);
        if(!corner||k>0)windowBay(0,4.017,0,1.986,1.29);
      });
      post(k<0?.055:w-.055,corner&&k<0?1.39:2.653,.1,.064,corner&&k<0?2.81:5.329,iron);
    }
    if(!corner)porch(w/2,0,3.83,2.424,1.273);
    box(w*.5,.45,.039,w,.146,.07,0x883c2a);
    const to=(u,r=depth)=>f.xy(u,r);
    for(const [l,r] of [[0,w/2-1.53],[w/2+1.53,w]])fence(to(l),to(r),1.067,0,0xb86845);
    for(const j of [-1.51,0,1.51]){
      orient(f);box(w/2+j,.603,depth,.24,1.33,.33,i===0?ivory:0xc6a581);
    }
    fence(to(w/2-1.51),to(w/2+1.51),0,1.046);
    // Rear gardens back on to the neighbouring row, with a short run
    // of flags at each kitchen door and a common dividing line.
    m.matrix.identity();
    p.strip(to(.28,-d-.83),to(w-.28,-d-.83),1.62,p.flags,.043,0xcac4bd);
    const rear=u=>{
      const [,z]=to(u,-d);
      return [-232.52+.125*(z+104),z];
    };
    for(const u of [0,w*.5,w])fence(to(u,-d),rear(u),1.56,0,0x855b43,.118);
    if(i===0)fence([-232.14,-100.96],[-239.64,-160.96],1.57,0,0x83533e,.143);
    const next=pairs[i+1];
    if(next&&i%4!==3)fence(to(w),line(next[1],next[2]).xy(0,depth),1.064,0,0xa55a41);
    if(i===0||i===4)fence(to(i?w:0),to(i?w:0,-d-1),1.426,0,0xab6044);
    m.finish('Dansie Street · '+id);
  }
}
