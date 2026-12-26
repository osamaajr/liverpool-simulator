import {line} from './exterior.js';
import {pembroke,road,cedar,railDepth,practice} from './pembroke-plan.js';
import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

const pi=Math.PI,iron=0x212629,clay=0xad5b44,sand=0x968f79,slate=0x4d5156;
export function infirmary(T,m,mat,heightAt){
  const {art}=mat,{box,face,solid,obstacle,orient,local,matrix,finish,rod,post}=m;
  const {shrub}=campusArt(T);
  const r=rng(1890),crown=new T.IcosahedronGeometry(1,1);
  const mid=cedar.len/2,rail=(x,d=0)=>cedar.xy(mid+x,railDepth-d);
  // The pavement runs outside a stone plinth. Grade each bay separately,
  // including the curved return on the corner at Ashton Street.
  function along(a,b){
    const f=line(a,b);
    orient(f);matrix.elements[13]=heightAt(...a);
    matrix.elements[1]=(heightAt(...b)-matrix.elements[13])/f.len;
    return f.len;
  }
  function fence(a,b,bed=0){
    const w=along(a,b),n=Math.ceil(w/2.31),h=matrix.elements[13];
    box(w/2,.143,0,w+.034,.526,.357,0x777564);
    box(w/2,.376,0,w+.035,.126,.435,sand);
    box(w/2,.293,.181,w,.022,.013,0x47473b);
    for(let i=0;i<n;i++){
      const x=(i+.5)*w/n;
      if(w<1.9){
        const count=Math.ceil(w/.149);
        for(let k=0;k<count;k++)box((k+.5)*w/count,1.17,0,.024,1.53,.031,iron);
      }else face(x,1.147,0,w/n,1.486,art.fence);
      box(i*w/n,1.138,0,.057,1.539,.056,iron);
      box(i*w/n,1.956,0,.084,.08,.085,iron);
      if(i)box(i*w/n,.143,.182,.022,.416,.016,0x524e41);
    }
    for(const y of [.55,1.625])box(w/2,y,0,w,.039,.044,iron);
    obstacle(w/2,0,w,.418,h+2.6,h-1.36);
    if(bed){
      box(w/2,.011,-bed/2,w,.147,bed,0x504539);
      for(let k=.32;k<w-.24;k+=.277+r()*.28){
        const y=.18+.39*r(),d=-.29-r()*(bed-.49);
        solid(crown,k,y*.91,d,.278+r()*.24,y,.33,0xb8cea1,shrub,[r(),r(),1.1,.69]);
        for(let j=0;j<3;j++){
          const t=.3*r();
          rod(k,.08,d,k+t-.13,y*2.02,d+.21*r(),.016,0x6a773d);
        }
      }
    }
  }
  fence(rail(-22.99),rail(-1.497),1.65);
  fence(rail(1.497),rail(21.84),1.63);
  for(let j=0;j<8;j++){
    const corner=k=>rail(-22.99-1.2*Math.sin(k*pi/16),1.2*(1-Math.cos(k*pi/16)));
    fence(corner(j),corner(j+1));
  }
  fence(rail(-24.19,12.98),rail(-24.19,1.2),1.04);
  // Narrow verge on the west side of Ashton Street, with a clear walkway
  // between the planted kerb edge and the railings.
  for(let i=0;i<12;i++){
    const a=[41.996-.027*i,-219.37+.777*i],b=[a[0]-.027,a[1]+.777];
    const w=along(a,b);
    box(w/2,.048,0,w+.012,.104,.834,0x635447);
    box(w/2,.094,.428,w,.157,.094,0x989788);
    for(let j=0;j<4;j++){
      const x=.18*j+.074,d=r()*.51-.28,h=.068+r()*.137;
      solid(crown,x,h+.068,d,.174,h,.167,0x92ae6c,shrub,[r(),r(),.813,.51]);
    }
  }
  const y=heightAt(42.04,-219.82);
  matrix.identity().setPosition(42.04,y,-219.82);
  post(0,.486,0,.087,1.026,iron);post(0,.864,0,.089,.094,0xc2c4bc);
  obstacle(0,0,.186,.186,y+1.03,y-.21);
  // Stone gateposts line the service lane and the two breaks in the
  // infirmary railings. Leave both the driveway and the entrance walk open.
  const end=rail(21.84);
  fence(end,rail(21.84,9.96));
  const p=u=>pembroke.xy(u,9.39);
  fence(p(-10.51),p(-16.9));fence(p(-25.87),p(-30.56),.96);fence(p(-37.86),p(-58.38),1.21);
  fence(p(-58.38),pembroke.xy(-58.38,14.87));
  // The second drive separates the high carriage porch from the turrets.
  // Roll the ironwork back along Brownlow Street, inside the crossing rails.
  fence(road(-62.63,7.812),road(-93.53,7.812),1.071);
  for(let i=0;i<6;i++){
    const turn=j=>road(-93.53-1.766*Math.sin(j*pi/12),9.578-1.766*Math.cos(j*pi/12));
    fence(turn(i),turn(i+1));
  }
  fence(road(-95.296,9.578),road(-95.08,17.42));
  fence(road(-94.59,40.22),road(-94.36,44.29));
  for(const u of [-9.57,-6.063]){
    const y=heightAt(...road(u,7.89));
    along(road(u,7.89),road(u+1,7.89));
    post(0,.506,0,.084,1.061,iron);post(0,.897,0,.086,.087,0xf1ebd6);
    obstacle(0,0,.178,.177,y+1.12,y-.17);
  }
  for(const A of [end,p(-10.51),p(-16.9),p(-25.87),p(-58.38),road(-62.63,7.812)]){
    const y=heightAt(...A);
    matrix.makeRotationY(pembroke.angle).setPosition(A[0],y,A[1]);
    box(0,1.081,0,.557,2.324,.537,0x857d6a);
    for(const h of [.23,1.86,2.12])box(0,h,0,.611,.125,.621,sand);
    solid(new T.CylinderGeometry(.187,.459,.295,4).rotateY(pi/4),0,2.349,0,1,1,1,0x75715c);
    obstacle(0,0,.601,.596,y+2.43,y-.15);
  }
  // Beds by the theatre and the two mature trees in front of the practice.
  for(const [a,b,v,d,at] of [[-16.63,-11,12.2,4.83,pembroke.xy],[-58.18,-52,12.1,4.84,pembroke.xy],
    [58,76.77,11.41,6.08,road],[84.31,101,11.45,5.7,road],[44.42,48.17,-17.74,6.77,pembroke.xy]]){
    for(let u=a;u<b;u+=.8){
      const w=Math.min(.8,b-u);
      along(at(u,v),at(u+w,v));
      box(w/2,-.038,0,w+.041,.224,d,v<0?0x625340:0x727a49);
      for(let j=0;j<2;j++){
        const z=r()*(d-.96)-d/2+.48,h=.24+r()*.325;
        solid(crown,w/2,h*.82,z,.55,h,.539,j?0xb3ce98:0x949c67,shrub,[r(),r(),1.11,.59]);
      }
    }
  }
  finish('Pembroke Place · iron railings and gardens',157);
  brownlow(T,m,mat,heightAt);
}

function brownlow(T,m,{brick,art},heightAt){
  const {box,local,solid,profile,face,piece,rod,matrix,obstacle,finish}=m;
  const f=practice,w=f.len,base=heightAt(...f.xy(w/2,3));
  m.orient(f);matrix.elements[13]=base;
  const wall=(x,y,z,b,h,d,c=0x785e51)=>box(x,y,z,b,h,d,c,brick);
  const arch=(x,y,z,r,b,t)=>solid(new T.TorusGeometry(r,b,7,26,pi),x,y,z,1,1,1,t);
  function lights(x,y,z,n,b,h,round=false,vinyl=-1){
    const step=b/n;
    box(x,y,z,b+.273,h+.323,.213,clay);
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*step;
      box(u,y,z+.115,step-.124,h+.041,.061,0x412f29);
      face(u,y,z+.151,step-.183,h-.026,vinyl<0?art.bay[(Math.round(17*x+y)+j+100)%5]:art.vinyl[vinyl+j]);
      box(u,y,z+.162,.029,h-.033,.022,0xe1dbcc);
      if(round){
        const r=(step-.15)/2;
        solid(new T.CircleGeometry(r,14,0,pi),u,y+h*.5,z+.138,1,1,1,0x52606a);
        arch(u,y+h*.5,z+.146,r,.102,clay);
      }
    }
    box(x,y-h/2-.155,z+.116,b+.43,.161,.255,0x9c523f);
    if(!round)box(x,y+h/2+.136,z+.089,b+.417,.131,.169,0x9c523f);
    for(const s of [-1,1])box(x+s*(b/2+.041),y,z+.091,.122,h+.194,.108,0x884635);
  }
  // Four tiers, two large end gables and the smaller alternating gables
  // beneath the row of brick chimneys. The ridge is about 20 m above the road.
  const bay=w/11;
  wall(w/2,7.24,.072,w,16.9,.191);
  for(const y of [.67,4.81,8.94,12.47,15.59])box(w/2,y,.201,w,.183,.258,clay);
  profile([[0,15.58],[0,15.91],[w,15.91],[w,15.58]],-.27,.5,slate);
  local(0,0,-pi/2,()=>profile([[-13.74,15.62],[-7.25,20.41],[.12,15.62]],-w,w,slate));
  // Two paired bays beneath each broad end gable, then seven single
  // bays, with only the second, fourth and sixth of those breaking forward.
  const groups=[[0,2],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[9,2]];
  for(const [j,count] of groups){
    const x=bay*(j+count/2),end=count===2,peak=end||j%2===1,z=end?1.176:peak?.539:.20;
    const half=bay*(count/2-.027),eave=15.423;
    if(peak){
      const y=end?21.116:18.316;
      wall(x,7.359,z/2,half*2,16.38,z);
      profile([[x-half,eave],[x,y],[x+half,eave]],z-.287,.288,0x704137);
      const pitch=Math.atan2(y-eave,half),slope=Math.hypot(half,y-eave);
      for(const s of [-1,1]){
        piece(x+s*half/2,(y+eave)/2,(z-7.41)/2,slope+.223,.18,z+7.39,slate,-s*pitch);
        for(const h of [0,-.299])
          piece(x+s*half/2,(y+eave)/2+h,z+.044,slope+.31,h?.063:.176,.245,clay,-s*pitch);
        box(x+s*half,10.31,z,.181,11.261,.187,0xa65340);
        rod(x+s*half,15.39,z,x+s*half,16.38,z,.076,clay);
        m.post(x+s*half,16.217,z,.122,.169,clay);
      }
      lights(x,end?16.887:16.247,z+.045,end?3:2,end?3.661:1.579,end?1.97:1.089);
      if(end){
        lights(x,18.857,z+.047,2,1.409,.872);
        for(const s of [-1,1]){
          box(x+s*2.163,15.877,z+.151,.201,4.601,.191,clay);
          rod(x+s*2.163,18.01,z+.151,x+s*2.163,18.861,z+.151,.079,clay);
        }
      }
      rod(x,y-.15,z,x,y+.662,z,.097,clay);
      m.post(x,y+.466,z,.159,.167,clay);
    }else{
      // Four small timber dormers project out of the slate slope.
      for(const s of [-1,1])
        piece(x+s*.497,17.278,-2.413,1.487,.131,2.128,slate,-s*.792);
      profile([[x-1,15.821],[x-1,16.831],[x,17.792],[x+1,16.831],[x+1,15.821]],-3.45,2.189,0xbab2a3);
      lights(x,16.47,-1.208,2,1.198,.716);
    }
    for(const y of [.67,4.81,8.94,12.47,15.39]){
      box(x,y,z+.088,half*2+.251,.148,.248,0x98533f);
      box(x,y+.134,z+.077,half*2+.269,.067,.226,0x743e30);
    }
    for(let j=0;j<Math.ceil(half*4);j++)box(x-half+.14+j*.494,15.108,z+.125,.17,.329,.203,0xa55c44);
    for(let i=0;i<count;i++){
      const u=(j+i+.5)*bay;
      for(const [k,y] of [2.681,6.788,10.691,13.872].entries()){
        if(k===0&&Math.abs(u-24.24)<3.1)continue;
        const posters=k===0&&j===6;
        const n=posters?3:k===3&&!peak?4:2;
        lights(u,y,z+.077,n,n===4?3.412:n===3?3.113:2.258,k===3?1.402:k===2?2.641:3.038,k===3&&peak,posters?0:-1);
      }
    }
    if(j){
      const depth=j===2||j===9?1.287:.654;
      rod(j*bay,.381,depth,j*bay,15.583,depth,.058,iron);
      for(let k=0;k<6;k++)box(j*bay,k*2.62+1.44,depth-.054,.156,.098,.211,iron);
    }
  }
  for(const x of [bay*2.76,bay*5.27,bay*8.22]){
    wall(x,19.25,-5.683,1.397,6.747,1.934,0x675049);
    for(const k of [21.564,22.061,22.622])box(x,k,-5.683,1.596,.225,2.15,0x67463e);
    for(const k of [-.59,0,.59])m.post(x,22.934,-5.683+k,.16,.44,0x584239);
  }
  const turret=w*.457;
  m.post(turret,20.784,-7.32,.823,2.79,0xbab9ae);
  for(let i=0;i<7;i++)m.post(turret,20.657+i*.186,-7.32,.894,.095,0x576065);
  solid(new T.ConeGeometry(1.011,4.22,8),turret,24.257,-7.32,1,1,1,slate);
  rod(turret,26.22,-7.32,turret,27.417,-7.32,.052,iron);
  finish('Brownlow Group Practice · former Royal Infirmary');
  // The double-sided carriage arch runs parallel to the street. Its long
  // face is a low wall with paired round-headed openings.
  const cx=24.24,depth=3.43;
  local(cx,depth,0,()=>{
    box(0,4.147,0,6.99,.293,5.497,0x51322b);
    for(const s of [-1,1])local(s*3.308,0,s*pi/2,()=>{
      const z=.237;
      for(const k of [-1,1]){
        wall(k*2.185,1.035,0,1.142,2.88,.521);
        box(k*1.812,.897,z,.443,2.311,.43,clay);
        for(let j=0;j<9;j++)box(k*1.812,.12+j*.219,.462,.426,.202,.058,j%3?0xa6553e:0xb15c42);
        for(const y of [1.974,2.099])box(k*1.81,y,.449,.552,.097,.155,0x874531);
        rod(k*2.64,.11,.392,k*2.64,4.399,.392,.051,iron);
        piece(k*1.408,5.559,.318,3.854,.087,.148,clay,-k*.75);
        box(k*2.18,.379,z,1.224,.519,.64,0x776b5c);
        obstacle(k*2.18,0,1.243,.877,base+3.02,base-1);
      }
      const arc=Array.from({length:25},(_,i)=>[1.612*Math.cos(i*pi/24),2.034+1.612*Math.sin(i*pi/24)]);
      profile([[-2.747,2.03],[-2.747,4.32],[0,6.822],[2.747,4.32],[2.747,2.03],...arc],-.285,.591,0x68483a);
      for(const [r,b] of [[1.623,.055],[1.816,.192],[2.057,.067]])arch(0,2.033,z+.097,r,b,clay);
      for(let j=0;j<25;j++){
        const t=(j+.5)*pi/25;
        piece(1.815*Math.cos(t),2.034+1.815*Math.sin(t),.517,.391,.212,.084,j%2?0xa8543f:0xb66044,t);
      }
      for(const y of [4.399,4.536])box(0,y,.33,5.48,.098,.131,clay);
      face(0,3.937,.584,4.319,1.402,art.archName);
      for(let i=-1;i<=1;i++){
        const h=i?.46:1.007;
        box(i*.696,4.931+h/2,.303,.471,h,.087,0x512f27);
        arch(i*.696,4.931+h,.345,.249,.07,clay);
        for(const k of [-1,1])box(i*.696+k*.257,4.931+h/2,.345,.089,h,.108,clay);
        for(let j=0;j<3;j++)box(i*.696,5.039+j*.142,.354,.386,.103,.044,0x6c483c);
      }
      m.post(0,6.95,0,.078,.584,clay);
    });
    for(const k of [-1,1]){
      const roof=new T.BoxGeometry(7.414,.161,3.849).rotateX(k*.743);
      solid(roof,0,5.582,k*1.399,1,1,1,slate);
      wall(k*2.298,1.861,2.561,1.91,4.772,.49);
      box(k*1.263,2.473,2.63,.313,3.663,.451,clay);
      arch(k*.608,2.261,2.842,.553,.137,clay);
      m.post(k*2.564,3.607,2.81,.243,2.934,clay);
      solid(new T.ConeGeometry(.317,.971,8),k*2.564,5.51,2.81,1,1,1,clay);
    }
    wall(0,.139,2.589,6.751,1.48,.578,0x77544b);
    box(0,.883,2.62,6.91,.165,.713,sand);
    box(0,3.718,2.607,6.818,1.383,.511,clay);
    for(const [r,b] of [[1.495,.144],[1.713,.053]])arch(0,2.203,2.942,r,b,clay);
    for(const s of [-1,1]){
      for(let j=0;j<5;j++)box(s*.61+j*.172-.345,1.632,2.796,.025,1.262,.028,iron);
      for(const h of [3.834,4.226,4.452])m.post(s*2.565,h,2.801,.293,.121,clay);
    }
    solid(new T.CircleGeometry(.285,20),0,3.226,2.916,1,1,1,0x663828);
    solid(new T.CircleGeometry(.228,20),1.921,1.852,2.846,1,1,1,0x294888);
    for(let i=0;i<6;i++)box(1.92,1.936-i*.031,2.854,.204,.011,.008,0xdbe0e1);
    box(0,1.797,2.628,.208,2.01,.313,clay);
    obstacle(0,2.632,6.926,.743,base+4.3,base-1);
    box(0,1.59,-2.74,2.371,3.545,.116,0x263a3d);
    for(const k of [-1,1]){
      box(k*.595,1.971,-2.667,1.044,1.982,.04,0x32464c);
      m.post(k*.136,1.57,-2.574,.025,.457,0xbaa273);
      box(k*1.577,1.384,-2.636,.297,.503,.079,0x313436);
      box(k*1.577,1.44,-2.58,.211,.163,.044,0x8ca2a3);
    }
    for(const k of [-1,0,1])box(k*1.143,1.59,-2.63,.069,3.38,.079,iron);
  });
  finish('Brownlow Group Practice · arched carriage porch',181);
}
