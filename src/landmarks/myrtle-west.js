import {exterior,line} from './exterior.js';
import {surfaces} from './surfaces.js';
import {westArt} from './myrtle-west-art.js';
import {toPts,rng} from '../geom.js';

const white=0xeee8db,black=0x212228,metal=0x52535a,silver=0x999894,blue=0x54677a;
const red=0x975844,tile=0xc2694b,stone=0xc9b091,slate=0x4b4645,cream=0xe4d1aa;
const pi=Math.PI,green=0x114736;
export const ids=['w60980308','w386249591','w214818623','w214818630','w269395831','w269395832','w596647468','w53264903'];

export function myrtleWest(T,data,buildings){
  const mat={...surfaces(T),...westArt(T)},m=exterior(T,buildings,mat);
  const {box,post,face,solid,rod,label,overhang,profile,local,obstacle,finish}=m;
  const {art,brick}=mat,r=rng(92);
  const sections=[hall,hope,infirmary,bank,restaurant,lofts,maple,college];
  const names=['Philharmonic Hall','Hope Street Apartments','Former Eye and Ear Infirmary',
    'Former Bank of Liverpool','Art School Restaurant','Art School Lofts','Maple House','The Arts Centre'];
  const heights=[17.9,19.6,12.6,10.65,10.89,13.54,17.95,15.31];
  const colors=[0x9b7f78,0xa86654,0xe0845d,0xcc8562,0x926550,0x995d52,0xcd6f4d,0xc98156];

  // All frontages run left to right as seen from the pavement. Their ground
  // outlines double as collision boundaries in the main building system.
  for(const [id,key] of ids.entries()){
    const rec=data.buildings.find(b=>b.id===key);
    if(!rec)continue;
    const pts=toPts(rec.rings[0]),h=heights[id];
    if(id===0){
      m.slab([...pts.slice(0,16),...pts.slice(20)],h,.2,slate);
      m.slab(pts.slice(15,21),10.18,.2,silver);
      const cut=line(pts[20],pts[15]);
      local(...pts[20],cut.angle,()=>box(cut.len/2,13.89,0,cut.len,7.95,.211,colors[id],brick));
    }else m.slab(pts,h,.2,slate);
    for(let i=0;i<pts.length;i++){
      const p=pts[(i+1)%pts.length],e=line(p,pts[i]),w=e.len;
      local(...p,e.angle,()=>{
        const H=id===0&&i>=15&&i<=19?10.18:h;
        box(w/2,H/2-.045,-.07,w+.093,H+.096,.15,colors[id],brick);
        box(w/2,H-.06,.031,w+.16,.152,.198,slate);
        if(w>2.7)box(w/2,.19,.045,w,.45,.126,id===2?red:metal);
        sections[id](i,w,H);
      });
    }
    finish('Myrtle Street · '+names[id]);
  }
  return m.root;

  function window(x,y,w,h,t=0,trim=black,z=.071){
    box(x,y,z,w+.127,h+.136,.11,trim);
    face(x,y,z+.061,w,h,art.sashes[t]);
    box(x,y-h/2-.048,z+.053,w+.213,.087,.247,trim===white?stone:trim);
  }
  function rows(w,n,base,interval,count,width,height,kind=8,trim=metal){
    for(let j=0;j<count;j++)for(let k=0;k<n;k++)
      window((k+.5)*w/n,base+interval*j,width,height,kind+Math.floor(r()*2),trim);
  }
  function sign(x,y,z,w,h,tile,color){
    box(x,y,z,w,h,.086,color);
    face(x,y,z+.047,w-.012,h-.016,tile);
  }
  function shop(x,w,t,trim=metal,h=3.04,z=.091){
    const n=Math.round(w/1.331);
    box(x,h/2,z,w,h,.11,trim);
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5);
      face(u,h*.506,z+.061,w/n-.055,h-.212,art.shops[t]);
      box(u-w/(n*2),h*.5,z+.086,.052,h,.092,trim);
    }
    box(x,h*.8,z+.086,w,.069,.09,trim);
    box(x,.135,z+.086,w,.18,.11,trim);
  }
  function door(x,w,h,trim=black,t=4,z=.237){
    box(x,h/2+.053,z,w,h,.111,trim);
    for(const a of [-1,1]){
      face(x+a*w*.25,h/2+.109,z+.058,w*.5-.081,h-.247,art.shops[t]);
      post(x+a*.088,1.231,z+.129,.021,.614,silver);
      box(x+a*.088,1.05,z+.079,.03,.041,.137,silver);
    }
    box(x,h+.022,z+.075,w+.085,.087,.17,trim);
  }
  function rail(a,b,z){
    if(a>b)[a,b]=[b,a];
    const n=Math.ceil((b-a)/.142);
    box((a+b)/2,.139,z,b-a,.256,.176,stone);
    for(let j=0;j<=n;j++){
      const u=a+(b-a)*j/n;
      box(u,.747,z,j%11?.024:.052,1.113,j%11?.024:.052,black);
      if(j%11===0)box(u,1.31,z,.087,.132,.087,black);
    }
    for(const y of [.433,1.081,1.197])box((a+b)/2,y,z,b-a,.039,.038,black);
    obstacle((a+b)/2,z,b-a,.154,1.27);
  }
  function gable(x,y,w,h,col,trim,depth=1){
    profile([[x-w/2,y],[x+w/2,y],[x,y+h]],-depth,depth+.132,col);
    for(const a of [-1,1]){
      m.piece(x+a*w/4,y+h/2,.143,Math.hypot(w/2,h)+.29,.178,.228,trim,-a*Math.atan2(h,w/2));
      rod(x+a*w/2,y,.121,x,y+h,.121,.076,trim);
    }
    box(x,y,.123,w,.173,.17,trim);
  }
  function arch(x,y,r,d,col,rise=r){
    for(let j=0;j<16;j++){
      const p=k=>[x+r*Math.cos(k*pi/16),y+rise*Math.sin(k*pi/16)];
      const [u,v]=p(j),[U,V]=p(j+1);
      m.piece((u+U)/2,(v+V)/2,d,Math.hypot(U-u,V-v)+.041,.163,.196,col,Math.atan2(V-v,U-u));
    }
  }
  function roof(w,y,h,depth){
    // Settle the low pitched front slopes just inside the parapet.
    const slope=new T.PlaneGeometry(w,Math.hypot(h,depth));
    slope.rotateX(-Math.atan2(depth,h));
    solid(slope,w/2,y+h/2,-depth/2,1,1,1,0x554843);
    const reverse=slope.clone().rotateY(pi);
    solid(reverse,w/2,y+h/2,-1.5*depth,1,1,1,0x493b36);
    box(w/2,y+h,-depth,w,.164,.155,0x87543a);
  }
  function stack(x,y,z){
    box(x,y+1.14,z,.894,2.42,.692,tile,brick);
    for(const v of [1.82,2.24])box(x,y+v,z,1.024,.123,.8,red);
    for(const d of [-.292,0,.292])post(x+d,y+2.61,z,.107,.617,0xa2553f);
  }

  function hope(i,w,H){
    if(i===0){
      // Fifteen piers, with the top two storeys linked by a pale louvre.
      const span=w/15;
      for(let k=0;k<15;k++){
        const x=(k+.5)*span;
        for(let j=0;j<5;j++)window(x,5.33+3.063*j,2.17,2.27,4+(j+k)%4,0x564842,.143);
        box(x,16.05,.156,2.293,.838,.143,0x4c4543);
        if(k===0||k===14)for(const sign of [-1,1])box(x+1.144*sign,12.41,.217,.087,13.08,.357,silver);
      }
      box(w/2,H+.194,-.128,w+.303,.242,1.064,metal);
      box(w/2,H-.254,.064,w,.594,.099,0x79868b);
      // The pub retains the silver doors in the first bay.
      const width=9.53*span;
      box(width/2,1.796,.079,width,3.591,.158,green);
      door(span*.53,2.308,2.665,silver);
      for(let j=1;j<9;j++){
        const x=(j+.5)*span;
        shop(x,span-.37,0,green,2.915,.205);
        if(j===4||j===8){door(x,1.895,2.585,green,0,.361);continue}
        sign(x,1.602,.347,3.211,.573,art.queenPane[j%3],0x252624);
        box(x,.463,.321,span-.342,.66,.211,green);
        for(const sign of [-1,1])box(x+sign*1.39,1.391,.407,.052,2.618,.105,cream);
      }
      for(let k=0;k<2;k++)sign(7.37+19.86*k,3.215,.241,14.28,.794,art.queen,green);
      for(let k=0;k<23;k++){
        const x=.61+1.538*k;
        rod(x,3.651,.216,x,3.79,.51,.026,stone);rod(x,3.79,.51,x,3.638,.646,.023,stone);
        post(x,3.596,.647,.093,.099,cream);
      }
      box((width+w)/2,1.94,.091,w-width,3.85,.172,0xc4b5a1);
      for(const x of [width+2.16,width+6.32])shop(x,3.67,4,silver);
      const u=w-5.89;
      shop(u,10.66,2,black,3.32);door(u-2.49,2.096,2.573,black,2);
      box(u,3.053,.217,10.48,.772,.128,black);
      label('STARBUCKS',u,3.063,.298,5.56,.535,white,false);
      return;
    }
    if(i===14){
      box(2.42,1.962,.071,4.91,3.88,.463,red,brick);
      const circle=new T.CylinderGeometry(1,1,.12,30).rotateX(pi/2);
      solid(circle,2.07,2.03,.341,1,1,1,0x18684d);
      m.ellipse(2.07,2.03,.417,.923,.923,white);
      label('★',2.07,2.01,.499,1.34,1.26,white);
      shop(6.95,3.62,2,black,2.638);
      window(6.71,11.134,.879,14.786,1,black);
      for(let j=0;j<5;j++)box(6.71,6.092+3.046*j,.189,1.013,.241,.101,black);
      for(let k=0;k<10;k++)
        for(let j=0;j<5;j++)window(13.94+3.318*k,5.31+3.06*j,1.18,1.97,4+(j+k)%4,metal);
      return;
    }
    if(i>=1&&i<=4){
      window(w*.5,11.47,w-.359,15.92,5,metal);
      for(let j=1;j<=5;j++)box(w/2,3.74+j*3.16,.161,w,.11,.132,metal);
      shop(w*.5,w-.13,0,green,3.1);
    }else if(w>6)rows(w,Math.floor(w/3.19),5.31,3.06,5,1.18,1.97,4);
  }

  function hall(i,w,H){
    const brown=0x826e67,maroon=0x753338;
    if(i===6){
      // The marquee and foyer span the straight chord between the drums.
      const x=w/2;
      for(let j=-3;j<=3;j++)window(x+j*2.32,13.755,.664,.89,8,stone);
      for(let j=0;j<6;j++){
        const u=x+(j-2.5)*2.391;
        window(u,8.046,1.928,5.036,8,metal);
        box(u,5.072,.18,1.989,.89,.162,maroon);
        if(j<5)box(u+1.208,7.986,.258,.124,6.145,.247,0xb5a999);
      }
      for(let j=-2;j<=2;j++)door(x+j*2.21,1.487,2.811,0x463b36,2,.214);
      box(x,3.713,.858,15.61,.283,2.24,maroon);
      sign(x,4.167,2.009,14.966,.847,art.phil,maroon);
      for(let k=-17;k<=17;k++)post(x+k*.421,3.551,1.677,.077,.054,0xffe0a4);
      for(const u of [-4.61,w+4.61]){
        m.arc(u,-1.824,2.198,pi,0,16.759,.18,0x9b7f78,brick,null,52);
        post(u,16.748,-1.824,2.218,.137,brown);
        box(u,8.48,.418,.483,12.176,.194,0x96a7ad);
        for(let j=0;j<20;j++)box(u,2.49+j*.604,.523,.491,.042,.031,silver);
        post(u,18.036,-1.824,.037,3.982,white);
        sign(u,1.78,.682,1.21,1.871,art.poster[0],maroon);
      }
    }else if(i===14||i===20){
      const rev=i===14,p=u=>rev?w-u:u;
      box(p(7.197),7.121,.258,14.187,14.265,.492,brown,brick);
      for(let k=0;k<4;k++)window(p(2.87+2.881*k),11.18,.728,1.027,8,stone,.538);
      for(let j=0;j<10;j++)window(p(2.82+j*1.073),4.77,.856,1.21,8,silver,.532);
      box(p(8.22),3.815,1,13.297,.177,1.867,maroon);
      box(p(8.22),3.739,1,13.334,.092,1.892,stone);
      shop(p(8.483),7.43,4,metal,3.42,.576);
      for(let j=0;j<12;j++)box(p(5.24+.589*j),1.809,.801,.036,2.97,.051,silver);
      for(let j=0;j<5;j++)box(p(8.484),.641+j*.505,.801,7.41,.035,.05,silver);
      const x=p(18.83);
      box(x,7.6,.195,5.627,15.19,.432,brown,brick);
      for(let k=-1;k<=1;k++)window(x+k*1.04,8.4,.596,7.59,0,0x71524a,.442);
      door(x,2.363,3.04,maroon,4,.518);
      box(x,3.326,.738,3.59,.211,1.572,maroon);
      for(let j=0;j<3;j++)box(x,.128+j*.116,1.032-j*.173,3.25,.17,1.027-j*.274,stone);
      for(let j=0;j<8;j++)window(p(24.2+3.09*j),4.04,1.21,1.99,8,silver);
      for(let j=0;j<4;j++)sign(p(26.6+5.892*j),1.601,.175,1.269,1.921,art.poster[j],maroon);
      box(p(42.21),6.04,.218,34.12,.19,.48,brown);
    }else if(i===16||i===17||i===18){
      box(w/2,H+.247,-.18,w,.403,.784,silver);
      for(let j=0;j<Math.floor(w/1.18);j++)box(j*1.18+.491,H*.615,.046,1.129,H*.726,.106,0x8a8b89);
      if(i===17){
        shop(w*.66,8.14,2,maroon,3.497);door(w*.66,2.6,2.716,maroon,2);
        box(w*.66,3.8,.487,9.11,.266,1.537,maroon);
        label('Music Room',w*.66,4.48,.183,6.7,.833,white,false);
      }
      for(let j=0;j<4;j++)sign(2.17+j*2.71,1.811,.162,1.377,2.019,art.poster[j],black);
    }
  }

  function infirmary(i,w,H){
    const redstone=0xb55a41,wood=0x332827;
    if(i===0||i===8){
      rows(w,Math.floor(w/3.49),2.71,4.21,3,1.64,2.536,10,redstone);
      return;
    }
    if(i!==9)return;
    // Nine bays of terracotta and sandstone, a low link, then the black
    // timber and white render of the two-bay addition at the bank end.
    const end=w-12.13,pitch=end/9;
    roof(w,H,3.03,5.48);
    for(const y of [1.014,4.106,5.45,8.672,12.232])
      box(end/2,y,.098,end,.173,.231,redstone);
    for(let j=0;j<9;j++){
      const x=(j+.5)*pitch,f=j===4,major=f||j===0||j===8;
      const d=f?.713:j===3||j===5?.346:.09;
      if(d>.1)box(x,6.224,d/2,pitch-.053,12.512,d,0xde7c55,brick);
      if(major){
        gable(x,H,pitch+.57,2.83,white,wood,2.57);
        for(const side of [-1,1]){
          m.piece(x+.739*side,H+.797,.287,.084,1.589,.081,wood,side*.081);
          m.piece(x+1.399*side,H+.618,.292,.081,1.637,.088,wood,-side*.618);
        }
        for(let k=-4;k<=4;k++)box(x+k*.446,H-.232,.44,.112,.383,.62,wood);
        stack(x+1.98,H+1.79,-3.193);
      }else if(j%2){
        gable(x,H+.41,1.649,1.003,wood,slate,1.77);
        window(x,H+.206,1.123,.779,8,wood);
      }
      for(let k=0;k<3;k++){
        if(f&&!k)continue;
        const n=f?5:major?3:2,pane=f?.687:major?.843:.77;
        const y=[2.54,6.398,10.36][k],h=[2.408,2.817,2.687][k];
        for(let j=0;j<n;j++){
          const u=x+(j-(n-1)*.5)*pane;
          window(u,y,pane-.083,h,10,0x8a7464,d+.071);
          box(u,y+h*.169,d+.159,pane,.069,.061,stone);
        }
        for(const side of [-1,1])box(x,y+side*(h*.5+.122),d+.139,n*pane+.229,.16,.248,redstone);
      }
      if(j===3||j===8){
        box(x,2.29,.521,2.633,3.671,1.032,tile,brick);
        for(let s=-1;s<=1;s++)window(x+s*.779,2.414,.683,2.673,10,redstone,1.073);
        m.solid(new T.ConeGeometry(1,1,4).rotateY(pi/4),x,4.456,.399,2.05,.919,1.361,slate);
      }
      if(f){
        const g=new T.CircleGeometry(1.582,24,0,pi);
        solid(g,x,2.946,.728,1,1,1,0x382928);
        box(x,1.515,.753,3.11,3.016,.079,0x402c20);
        door(x,2.56,2.843,wood,0,.835);
        for(const R of [1.631,1.794,1.957]){
          arch(x,2.946,R,.891,redstone);
          for(const side of [-1,1])box(x+side*R,1.468,.899,.161,2.982,.208,redstone);
        }
        box(x,5.064,.922,4.199,.164,.681,stone);
        for(const y of [5.26,5.74])box(x,y,1.143,3.375,.037,.046,wood);
        for(let k=-10;k<=10;k++)box(x+.168*k,5.43,1.143,.024,.61,.024,wood);
      }
    }
    rail(.21,4.5*pitch-2.13,1.073);
    rail(4.5*pitch+2.13,end-.12,1.074);
    const x=w-4.899;
    box(x,5.39,.125,9.706,10.762,.227,stone);
    for(let j=0;j<8;j++)window(x-4.12+j*1.178,2.456,.937,2.825,10,stone,.278);
    box(x,7.201,.337,9.521,4.786,.606,wood);
    for(let j=0;j<9;j++)window(x-4+j,7.048,.848,3.72,10,white,.684);
    for(const d of [-2.432,2.432]){
      gable(x+d,9.592,4.511,3.38,white,wood,2.6);
      window(x+d,10.331,1.878,1.447,8,wood,.246);
      for(const side of [-1,1])box(x+d+side*1.327,10.213,.26,.11,1.25,.114,wood);
    }
    door(x+2.76,2.038,3.376,stone,0,.519);
    box(x+2.76,3.614,.628,2.524,.181,.782,white);
  }

  function bank(i,w,H){
    if(i!==9&&i!==8&&i!==7)return;
    const x=w/2;
    for(const y of [.291,3.837,7.855])box(x,y,.17,w+.117,.232,.36,stone);
    if(i===8){
      gable(x,H,w-.32,2.634,stone,cream,2.817);
      door(x,3.18,3.061,black,2);
      window(x,5.71,3.484,3.571,10,stone);
      window(x,8.97,3.173,1.749,1,stone);
      for(const side of [-1,1]){
        box(x+side*2.28,4.519,.196,.248,9.234,.37,stone);
        for(const y of [1.49,4.567,8.46]){
          solid(new T.CircleGeometry(.354,20),x+side*3.032,y,.141,1,1,1,y>7?stone:0x2d2826);
          m.ellipse(x+side*3.032,y,.169,.35,.35,white);
        }
      }
      box(x,3.521,.223,4.194,.731,.297,0x253932);
      label('KISHKINDA',x,3.53,.381,3.451,.426,cream);
      arch(x,9.747,1.976,.193,stone,.84);
    }else{
      const n=i===9?5:7;
      for(let k=0;k<n;k++){
        const u=(k+.5)*w/n;
        window(u,4.783,w/n-.568,5.173,10,stone);
        box(u,6.34,.203,w/n-.43,.144,.15,stone);
        if(k%2===0)window(u,9.079,1.041,1.458,1,stone);
      }
      roof(w,H,2.364,3.76);
      if(i===9)gable(x,H,w*.506,1.997,stone,cream,2.93);
    }
    if(i===7)shop(w*.51,w*.76,2,black,3.35,.24);
  }

  function restaurant(i,w,H){
    if(i!==1&&i!==2)return;
    rows(w,Math.floor(w/2.46),5.737,3.228,2,1.292,2.167,8,white);
    if(i===1){
      for(const u of [2.191,5.171,10.894,14.07,17.131])window(u,2.02,1.356,2.139,9,white);
      door(w*.406,1.448,2.51,black);
      box(w*.406,2.91,.268,3.468,.553,.316,black);
      label('THE ART SCHOOL',w*.406,2.94,.438,2.981,.283,white);
    }else{
      window(w/2,2.279,2.922,2.617,8,white);
      box(w/2,H-.258,.14,w,.317,.352,white);
    }
  }
  function lofts(i,w,H){
    if(i!==0){
      if(w>=6)rows(w,Math.floor(w/2.882),2.34,4.454,3,1.35,2.69,8,white);
      return;
    }
    const mid=w/2;
    roof(w,H,2.982,5.88);
    box(mid,2.5,.045,w,5.088,.149,0xd3785e,brick);
    for(const y of [1.04,4.215,5.021,8.583,12.872])box(mid,y,.171,w,.168,.216,red);
    for(let j=-5;j<=5;j++){
      const x=mid+j*2.579;
      for(let k=0;k<3;k++){
        if(j===0)continue;
        window(x,2.65+k*4.184,1.413,3.081,8,white,.17);
        box(x,4.315+k*4.184,.204,1.764,.259,.212,red);
      }
      if(j%2===0)gable(x,H-.544,3.08,.981,red,slate,2);
    }
    box(mid,H/2,.2,6.129,H,.355,tile,brick);
    for(let j=0;j<15;j++)box(mid,1.846+.41*j,.413,6.133,.059,.067,0x954b3a);
    gable(mid,H,6.679,1.921,red,slate,3.699);
    box(mid,1.766,.441,3.051,3.378,.071,0x422c21);
    door(mid,1.961,2.957,0x684b36,2,.507);
    for(const R of [1.522,1.725,1.91]){
      arch(mid,3.372,R,.559,red,R*.45);
      for(const d of [-1,1])box(mid+d*R,1.72,.557,.198,3.417,.206,tile);
    }
    for(const s of [-1,1]){
      box(mid+s*2.45,2.302,.465,.938,2.743,.118,0xe6d5b9);
      for(let j=0;j<16;j++)box(mid+s*2.45,3.478-j*.154,.529,.786,.016,.01,0x968374);
      window(mid+s*.997,11.182,1.419,2.231,8,white,.443);
      label(s<0?'SHELTERING   HOME   FOR':'DESTITUTE    CHILDREN',mid+s*8.761,4.694,.222,9.236,.339,cream);
      rail(mid+s*13.968,mid+s*1.926,1.15);
      post(mid+s*1.934,.761,1.149,.157,1.506,stone);
      post(mid+s*1.934,1.521,1.149,.183,.141,stone);
    }
    box(mid,6.958,.672,4.321,3.482,.937,slate);
    for(let j=-1;j<=1;j++)window(mid+j*1.394,6.983,1.228,3.154,8,white,1.152);
    box(mid,8.82,.765,4.71,.189,1.198,white);
    sign(mid-4.014,.769,1.228,3.423,.93,art.lofts,black);
  }

  function maple(i,w,H){
    // Continuous brick piers and recessed vertical strips over the shops.
    if(i===2||i===3||i===5||i===6){
      const n=Math.max(2,Math.round(w/3.41));
      for(let k=0;k<n;k++){
        const x=(k+.5)*w/n,span=(k%3===1?1.83:1.42);
        box(x,10.29,.025,span+.19,13.34,.072,0x473938);
        for(let j=0;j<4;j++){
          const y=5.361+3.253*j;
          window(x,y,span,2.719,(j+k)%4,black,.109);
          box(x,y+.381,.187,span,.064,.074,black);
          if(span>1.5)box(x+.32,y,.191,.068,2.692,.067,black);
        }
      }
      box(w/2,H+.09,-.11,w+.16,.176,.61,metal);
    }else if(w>6){
      box(w/2,H*.579,.068,w,H*.822,.143,0xdbd4c9);
      const n=Math.floor(w/3.21);
      for(let j=0;j<n;j++){
        const x=(j+.5)*w/n;
        box(x,10.331,.148,1.265,13.881,.069,metal);
        for(let k=0;k<4;k++)window(x,5.061+3.48*k,1.15,2.271,k%3,metal,.222);
      }
      if(i===0){
        door(w*.38,1.647,2.63);label('Maple House',w*.38,3.092,.243,4.023,.424,white,false);
        for(let k=0;k<4;k++){
          box(w-2.19,3.811+k*3.4,.616,4.216,.182,1.672,metal);
          for(let j=-10;j<=10;j++)box(w-2.19+.192*j,4.362+k*3.4,1.35,.042,1.05,.045,black);
          box(w-2.19,4.85+k*3.4,1.35,4.12,.067,.068,black);
        }
      }
    }
    if(i===2||i===3){
      const cafe=i===2?10.49:w;
      shop(cafe/2,cafe-.167,2,black,3.309);
      sign(cafe/2,2.933,.203,4.9,.562,art.nero,black);
      if(i===2){
        door(8.381,1.86,2.594,black,2);
        const cyan=0x00afcf;
        for(let j=0;j<5;j++){
          const x=13.63+j*5.185;
          shop(x,4.748,1,metal,3.134);
          box(x,3.213,.163,4.764,.581,.216,metal);
          box(x,.499,.198,4.702,.784,.138,0x354750);
        }
        door(18.814,2.92,2.636,metal,1,.312);
        for(const x of [12.261,18.814,34.673])sign(x,3.174,.418,1.156,1.156,art.coop,cyan);
        box(15.961,1.242,.391,1.067,2.364,.373,silver);
        box(15.961,1.81,.598,.873,.937,.091,0x245574);
        box(15.961,1.483,.635,.574,.389,.082,black);
        box(15.961,1.193,.702,.67,.153,.241,metal);
        box(15.961,.971,.618,.53,.052,.087,black);
        label('cash',15.961,2.042,.677,.628,.254,white,false);
        door(w-.868,1.498,2.71);
      }
    }else if(i===5){
      shop(w-5.163,9.814,3,black,3.136);
      door(w-7.692,1.94,2.58,black,3);
      sign(w-5.163,3.11,.262,4.045,.892,art.greggs,0x15588f);
      shop(4.064,7.606,4,metal);
    }
  }

  function college(i,w,H){
    if(i!==4){
      if(w>20)for(let j=0;j<Math.floor(w/18);j++){
        const u=(j+.5)*w/Math.floor(w/18);
        for(let k=-2;k<=2;k++)window(u+k*1.892,9.875,1.754,2.317,0,metal);
      }
      return;
    }
    // Recessed entrance arcade beneath the brick auditorium. A separate
    // glazed storey sits in shadow just behind the projecting roof.
    const start=11.211,end=w-5.46,c=(start+end)/2;
    box(c,1.769,.071,end-start+.461,3.588,.13,0x3e3833);
    for(let j=0;j<6;j++){
      const span=(end-start)/6,x=start+(j+.5)*span;
      shop(x,span-.16,4,silver,3.296,.161);
      if(j===0||j===2||j===5)door(x,2.261,2.68,silver,4,.357);
      box(x-span*.5,1.679,.282,.166,3.423,.51,white);
    }
    overhang(c,3.472,.451,end-start,1.15);
    for(let j=0;j<3;j++)for(let k=0;k<5;k++)
      window(7.161+j*1.257,2.086+k*3.278,1.154,3.154,1,metal);
    for(const [x,n,h] of [[14.094,4,1.452],[34.417,8,3.641]]){
      for(let j=0;j<n;j++){
        const u=x+(j-(n-1)*.5)*1.953;
        window(u,10.958,1.828,h,j%3,metal);
        if(n===8)box(u,10.903,.201,1.942,.096,.141,metal);
      }
    }
    face(20.973,4.66,.08,15.672,.93,art.college);
    label('THE   ARTS   CENTRE',37.851,4.663,.081,9.575,.791,black,false);
    label('n',w-2.025,10.738,.116,2.191,2.667,white,false);
    for(let k=0;k<21;k++)window(6.489+2.026*k,H+1.608,1.934,3.147,k%3,metal);
    box(27.11,H+3.315,-3.607,43.815,.212,11.847,0xb6b7b2);
    for(let k=0;k<=7;k++)box(5.663+6.12*k,H+3.147,.347,.169,.222,4.248,silver);
    box(27.118,H+3.319,2.281,43.824,.331,.156,white);
    post(w-.335,9.296,1.137,.112,18.593,white);
    obstacle(w-.335,1.137,.244,.244,18.593);
  }
}
