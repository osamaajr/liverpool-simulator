import {tropicalArt} from './tropical-art.js';
import {tropicalCampus} from './tropical-campus.js';
import {line} from './exterior.js';
import {pembrokeWestIds,road} from './pembroke-plan.js';
import {campusArt} from './campus-art.js';

const pi=Math.PI,iron=0x303537,cream=0xe5e2d8,trim=0xa6a29a,roof=0x5b5e61;
export function westFrontages(T,m,mat,buildings,heightAt){
  const house=buildings.records.find(b=>b.id===pembrokeWestIds[0]);
  pembrokeHouse(T,m,mat,house,heightAt);
  const west={...mat,...tropicalArt(T),shrub:campusArt(T).shrub};
  m.root.add(tropicalCampus(T,west,buildings,heightAt));
}

function pembrokeHouse(T,m,{brick,art,timber},record,heightAt){
  const {box,solid,post,face,glass,profile,rod,piece,matrix,obstacle,finish}=m;
  const r=record.rings[0],main=line(r[3],r[2]),y=heightAt(...main.xy(4.7,.42));
  const red=0xb46548,lintel=0x9a533e;
  record.top=y+9.36;
  matrix.identity().setPosition(0,y,0);
  m.slab(r,9.06,10.3,0x575858);
  m.slab(r,9.116,.12,roof);
  // The array follows the long Daulby return, clear of the dogleg and
  // the parapet over the original brick building.
  m.orient(line(r[8],r[9]));matrix.elements[13]=y;
  for(let j=0;j<13;j++)for(let i=0;i<4;i++){
    const x=1.87+i*1.7,z=3.93+j*1.893;
    box(x,9.219,z,1.658,.165,1.844,trim);
    for(const k of [-1,1])box(x+k*.404,9.314,z,.772,.04,1.778,0x34485c);
  }
  const fan=new T.CircleGeometry(1,20,0,pi);
  function bay(x,w,entry,j){
    for(const high of [true,false]){
      const bottom=high?5.034:entry?.069:.94,top=high?7.682:3.166,h=top-bottom;
      box(x,(top+bottom)/2,.096,w+.114,h+.072,.097,0x594137);
      face(x,(top+bottom)/2,.152,w,h,art.grid[entry?0:(j*5+(high?2:4))%3]);
      box(x,bottom-.067,.13,w+.212,.114,.296,0xb9a891);
      if(high){
        box(x,top+.154,.085,w+.252,.254,.11,lintel);
        for(let i=0;i<17;i++)box(x+(i-8)*(w+.208)/17,top+.157,.144,.013,.251,.009,0xc38467);
        continue;
      }
      const radius=w/2;
      solid(fan,x,top,.151,radius,radius,1,0x54616a);
      for(const [v,t,c] of [[1.19,.136,lintel],[1.39,.027,red],[.988,.031,cream],[.58,.021,cream],[.237,.024,cream]]){
        solid(new T.TorusGeometry(v*radius,t,5,24,pi),x,top,.163,1,1,.622,c);
      }
      for(let k=0;k<23;k++){
        const a=(k+.5)*pi/23;
        piece(x+1.19*radius*Math.cos(a),top+1.19*radius*Math.sin(a),.249,.247,.015,.011,0xc4836b,a);
      }
      for(let k=1;k<6;k++){
        const t=k*pi/6;
        rod(x+.24*radius*Math.cos(t),top+.24*radius*Math.sin(t),.179,
          x+radius*Math.cos(t),top+radius*Math.sin(t),.179,.018,cream);
      }
      box(x,top,.17,w,.061,.067,cream);
      if(entry){
        for(const s of [-1,1]){
          box(x+s*(w/2+.027),top/2,.192,.12,top,.174,cream);
          box(x+s*.061,1.315,.224,.031,.879,.064,trim);
          box(x+s*.532,1.11,.177,.041,1.33,.019,cream);
          rod(x+s*.816,3.833,.122,x+s*.816,2.823,.944,.013,iron);
        }
        box(x,2.911,.218,w+.151,.404,.238,cream);
        box(x,2.806,.605,w+.479,.044,.941,trim);
        box(x,.061,.514,w+.154,.051,.664,iron);
        box(x+1.007,1.146,.132,.162,.268,.08,iron);
      }
    }
  }
  // The shorter elevation faces Pembroke Place. The two storeys share
  // their brick reveals, with a stone sill under each upper opening.
  for(const [f,n] of [[main,4],[line(r[2],r[1]),10],[line(r[4],r[3]),7]]){
    const w=f.len,front=f===main;
    m.orient(f);matrix.elements[13]=y;
    box(w/2,4.145,-.091,w+.031,10.183,.321,red,brick);
    for(const v of [.128,7.982,8.209,9.135])box(w/2,v,.069,w+.067,.074,.092,0x8d4b38);
    box(w/2,9.258,0,w+.088,.122,.48,iron);
    const step=(w-(front?1.558:.87))/n;
    for(let i=0;i<n;i++){
      const x=w/2+(i-(n-1)/2)*step;
      bay(x,front?1.532:1.12,front&&i===1,i);
      if(i<n-1){
        box(x+step/2,2.77,.123,.084,.214,.157,iron);
        box(x+step/2,2.77,.203,.038,.126,.013,cream);
      }
    }
    if(front){
      face(1.974,8.669,.166,2.846,.996,art.sails);
      face(4.392,8.468,.163,2.97,.411,art.pembrokeName);
      face(w-1.951,8.688,.163,2.48,.883,art.iicon);
      box(w-.25,4.363,.187,.184,.162,.375,cream);
    }else{
      for(const x of [.55,w*.681]){
        post(x,4.474,.176,.071,9.05,iron);
        for(let k=0;k<5;k++)box(x,.603+k*1.972,.159,.19,.069,.202,iron);
      }
      if(n===10){
        box(1.33,4.397,.09,1.153,.404,.066,cream);
        m.label('DAULBY STREET',1.33,4.401,.145,1.057,.17,iron,false);
      }
    }
  }
  finish('Pembroke House · brick elevations and fanlights',221);
  // The rear building steps in at the dogleg and wraps round the back.
  // Alternate the reflective upper wall with narrow steel mullions.
  for(const i of [4,5,6,7,8,9,0]){
    const f=line(r[(i+1)%r.length],r[i]),w=f.len;
    m.orient(f);matrix.elements[13]=y;
    box(w/2,2.097,-.09,w+.04,6.212,.298,0x676568,brick);
    box(w/2,7.149,0,w+.013,3.963,.099,iron);
    const n=Math.ceil(w/1.184);
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n;
      glass(x,7.151,.065,w/n-.046,3.876,j%5?0x869eab:0xb3c7cd);
      if(i===9&&[1,3,5].includes(j))glass(x,3.69,.072,.617,2.947,0x728591);
    }
    for(const h of [5.213,8.216,9.112])box(w/2,h,.057,w+.028,.057,.073,iron);
    if(i===9){
      const x=w*.737;
      profile([[x-1.1,1.758],[x+2.93,5.143],[x+.56,5.143]],.078,.011,0xba3540);
      profile([[x-2.358,3.687],[x-1.79,5.143],[x-.42,5.143]],.081,.01,0x7e3541);
      face(x-.67,3.574,.13,2.4,.752,art.sails);
      face(x-.68,3.09,.129,2.016,.253,art.pembrokeName);
      face(w*.21,6.83,.123,3.554,1.152,art.iicon);
    }
    if(i===8){
      box(1.93,1.289,.071,1.42,2.553,.072,0x693b2e);
      box(1.91,1.59,.122,.223,.806,.036,0xcca944);
    }
  }
  const bush=new T.IcosahedronGeometry(1,1),{shrub}=campusArt(T);
  for(const x of [-89.04,-87.51,-85.98,-84.45]){
    const f=line(road(x,-11.761),road(x+1,-11.761));
    m.orient(f);const h=heightAt(...f.xy(0,0));matrix.elements[13]=h;
    box(0,.32,0,1.332,.621,1.298,0x4c3c31,timber);
    for(const v of [.1,.59])box(0,v,0,1.36,.061,1.34,iron);
    solid(bush,0,.898,0,.684,.661,.649,0xadc48d,shrub,[0,0,1,1]);
    obstacle(0,0,1.335,1.3,h+1.4,h-.14);
  }
  const wall=line(road(-75.4,-15.95),road(-75.39,-9.29));
  m.orient(wall);matrix.elements[13]=y;
  box(wall.len/2,.531,0,wall.len,1.18,.284,red,brick);
  box(wall.len/2,1.142,0,wall.len,.079,.307,0x824331);
  obstacle(wall.len/2,0,wall.len,.308,y+1.19,y-.18);
  finish('Pembroke House · Daulby Street glass wing and forecourt',187);
}
