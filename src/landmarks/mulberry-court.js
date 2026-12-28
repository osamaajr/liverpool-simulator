import {toPts,rng} from '../geom.js';
import {exterior,line} from './exterior.js';
import {atlas} from './surfaces.js';
import {crossingArt} from './crossing-art.js';
import {northHall,eastHall,hallHeight,courtBase,garden} from './mulberry-plan.js';
import {carParks} from './mulberry-parking.js';
import {courtGarden} from './mulberry-garden.js';

const pi=Math.PI,ink=0x292b2c,bronze=0x493936,light=0xd1cab9,concrete=0xb6aa97;
function finishes(T){
  const {a,art,tile,rect,word,decals}=atlas(T);
  const rand=rng(12826),navy='#293551';
  art.wrap=tile(0,0,1536,640,(w,h)=>{
    rect(0,0,w,h,'#dee2e4');
    for(let i=0;i<19;i++){
      const x=i*w/18;
      const g=a.createLinearGradient(x-26,0,x+20,0);
      g.addColorStop(0,'#34435600');g.addColorStop(.48,'#55607231');
      g.addColorStop(.51,'#fff8');g.addColorStop(1,'#ffffff00');
      rect(x-26,0,46,h,g);
    }
    for(let y=0;y<h;y+=4)rect(0,y,w,1,'#56657115');
    for(let y=0;y<h;y+=312){
      for(let j=0;j<8;j++)rect(0,y+j*2,w,2,j%2?'#b1bac3':'#d0d4d7');
      word('UQ',121,y+161,192,219,navy,'bold @px Arial');
      word('UNIVERSITY QUARTER',370,y+124,34,336,navy);
      word('PARTNERSHIPS',370,y+175,47,328,navy);
      a.lineWidth=6;a.strokeStyle='#52657e';
      a.beginPath();a.arc(868,y+149,68,0,2*pi);a.stroke();
      word('ROOMS',813,y+149,31,110,navy);
      word('ROOMS GROUP',964,y+117,62,468,navy);
      word('LIMITED',967,y+177,43,360,navy);
    }
  });
  art.mesh=tile(1550,0,490,536,(w,h)=>{
    rect(0,0,w,h,'#328acf88');
    for(let i=0;i<w;i+=7)rect(i,0,2,h,'#3981be');
    for(let i=0;i<h;i+=7)rect(0,i,w,2,'#579bd2');
  });
  art.sign=tile(0,655,512,550,(w,h)=>{
    rect(0,0,w,h,'#f1f0ea');rect(8,10,496,172,'#aa3430');
    word('Construction site',256,97,64,453,'white','bold @px Arial','center');
    rect(9,205,494,208,'#f6d146');
    word('!',24,301,166,144,'#111');word('Keep',130,266,81,277,'#161716');
    word('clear',130,362,81,287,'#161716');
    word('Authorised access only',24,472,42,470,navy);
  });
  art.office=tile(530,663,680,288,(w,h)=>{
    rect(0,0,w,h,'#efeee9');word('Site Office',46,82,91,577,navy);
    rect(128,195,455,24,navy);
    a.beginPath();a.moveTo(72,205);a.lineTo(166,144);a.lineTo(166,266);a.fill();
  });
  art.blind=tile(1230,655,400,384,(w,h)=>{
    rect(0,0,w,h,'#b4afa3');
    for(let i=0;i<h;i+=14){
      rect(0,i,w,3,'#51504a');
      rect(0,i+3,w,2,'#ded6c8');
    }
  });
  art.rib=tile(532,966,666,440,(w,h)=>{
    rect(0,0,w,h,'#1a3c7d');
    for(let i=1;i<h;i+=9){
      rect(0,i,w,2,'#19274b');rect(0,i+2,w,2,'#485f9a');
    }
  });
  art.concrete=tile(1650,655,380,768,(w,h)=>{
    rect(0,0,w,h,'#fbf8f4');
    for(let i=0;i<520;i++)rect(rand()*w,0,rand()*6,rand()*h,'#422b1507');
    for(let i=0;i<17000;i++)rect(rand()*w,rand()*h,2,2,'#705b4527');
  });
  const materials=crossingArt(T),g=materials.canvas(512,512);
  const turf=g.createImageData(512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const j=4*(y*512+x),t=173+rand()*65+6*Math.cos(y*pi/128)+3*Math.cos(x*pi/64);
    turf.data.set([t,t-2,t-9,255],j);
  }
  g.putImageData(turf,0,0);
  const lawn=new T.MeshLambertMaterial({map:materials.texture(g),vertexColors:true});
  lawn.map.repeat.setScalar(.124);
  lawn.userData.uv=true;
  return {...materials,art,decals,lawn};
}
export function mulberryCourt(T,buildings,data,root,parts){
  const mat=finishes(T),m=exterior(T,buildings,mat);
  buildCourt(T,m,mat,data,parts);
  root.add(m.root);
}

export function buildCourt(T,m,mat,data,parts){
  const {orient,matrix,local,solid,box,slab,glass,overhang,face,label,obstacle,finish}=m;
  const {art,brick}=mat;
  function ground(points,y,c,t){
    matrix.identity();
    const path=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(path).rotateX(-pi/2),0,y,0,1,1,1,c,t);
  }
  carParks(T,m,mat,ground);
  ground(courtBase,.054,0xdfd2bf,mat.flags);
  ground(garden,.068,0xb0c771,mat.lawn);
  function pane(x,y,z,w,h,seed){
    box(x,y,z,w+.093,h+.09,.095,ink);
    box(x,y,z+.054,w,h,.021,seed%5===1?0x525255:0x2e353a);
    if(seed%4===0)face(x,y+.09,z+.071,w,h-.18,art.blind);
    glass(x,y,z+.082,w,h,[0xabc2ca,0x8eaaab,0xc7caca,0x87a9b5][seed%4]);
    box(x,y-h/2-.029,z+.088,w+.085,.062,.166,bronze);
  }
  // Each hall has a deep ground beam, four strips of glazing and two
  // recessed stair balconies on the courtyard. The end walls have nine
  // precast panels with three short louvres per storey at the centre.
  function halls(frame,id){
    const r=toPts(data.buildings.find(b=>b.id===id).rings[0]),h=hallHeight;
    matrix.identity();slab(r,h-.23,h,0x837d70);
    slab(r,h-.145,.13,0x787977);
    orient(frame);
    const w=frame.len,d=10.19;
    for(const s of [0,1])local(s*w,0,s?pi/2:-pi/2,()=>{
      const dir=s?-1:1;
      local(dir*d/2,0,0,()=>{
        box(0,1.18,.04,d,2.36,.17,0x817767);
        for(let j=-2;j<=2;j++)box(j*d/5,1.148,.119,d/5-.033,2.244,.103,0xa29887);
        box(0,2.63,.09,d+.22,1.11,.43,concrete);
        overhang(0,2.1,.214,d,1.3);
        box(0,h-.108,.169,d+.2,.452,.511,0xb1a694);
        for(let i=0;i<4;i++){
          const y=4.513+i*2.69;
          for(let j=-4;j<=4;j++){
            const x=j*1.004;
            box(x,y,.079,.989,2.67,.222,0xb5a58e);
            face(x,y,.192,.983,2.665,art.concrete,j%3===0?0xbcad97:0xb9ac99);
            if(Math.abs(j)<2)for(let k=0;k<3;k++)box(x,y+.934-k*.126,.216,.727,.072,.031,0x433c36);
          }
          for(const k of [-1,1])pane(4.814*k,y+.342,.033,.53,1.913,i+2);
        }
      });
    });
    // The two external faces look out over the trees and the sports lane.
    local(w,0,pi,()=>{
      box(w/2,1.276,.008,w,2.535,.115,0x615e57);
      for(let j=0;j<10;j++){
        const x=(j+.5)*w/10;
        box(x,1.147,.077,w/10-.04,2.335,.085,0x918778);
        if(j%4===2){
          box(x,1.092,.142,1.48,2.14,.109,bronze);
          box(x+.43,1.09,.219,.09,.44,.084,light);
        }else if(j%3!==1)pane(x,1.291,.133,2.39,1.62,j);
        box(j*w/10+.115,1.21,.204,.259,2.422,.442,concrete);
      }
      box(w/2,2.692,.149,w+.25,.994,.516,concrete);
      overhang(w/2,2.211,.303,w,1.35);
      box(w/2,h-.154,.105,w+.12,.427,.448,concrete);
      for(let i=0;i<4;i++){
        const y=4.507+i*2.685;
        box(w/2,y,.043,w,2.68,.166,i%2?0x383736:0x423f3f);
        for(let k=0;k<22;k++){
          const x=(k+.5)*w/22;
          pane(x,y+.312,.151,w/22-.105,1.897,k+3*i);
          box(x,y-.975,.184,w/22-.034,.672,.089,0x514642);
          box(x-.358,y+.307,.258,.044,1.908,.051,ink);
          box(x,y+.876,.261,w/22,.043,.074,ink);
        }
      }
      for(let j=0;j<=22;j++){
        const x=j*w/22;
        box(x,8.463,.394,.154,11.37,.576,concrete);
        face(x,8.45,.688,.148,11.338,art.concrete,light);
        if(j%3===1)box(x+.394,8.463,.342,.132,11.37,.506,light);
      }
    });
    // Stair enclosures and parapets follow the actual returns in plan.
    for(let i=0;i<r.length;i++){
      const f=line(r[(i+1)%r.length],r[i]),len=f.len;
      orient(f);
      box(len/2,h-.055,0,len+.063,.292,.163,light);
      if(len>25||len>9&&i>=9)continue;
      box(len/2,7,0,len,13.96,.132,concrete);
      if(len<3.45)continue;
      const balcony=len>4&&len<5.3;
      for(let j=0;j<4;j++){
        const y=3.18+j*2.685;
        if(balcony){
          pane(len/2,y+1.13,.101,len-.34,2.23,j+5);
          box(len/2,y,1.009,len+.046,.172,2.21,light);
          for(let k=0;k<=20;k++)box(len*k/20,y+.565,2.079,.027,1.024,.03,ink);
          box(len/2,y+1.013,2.079,len,.054,.061,ink);
        }else{
          const n=Math.round(len/1.5);
          for(let k=0;k<n;k++){
            pane((k+.5)*len/n,y+1.542,.122,len/n-.11,1.94,j+k);
            box(k*len/n,y+1.3,.31,.142,2.7,.533,light);
          }
        }
      }
      for(let k=0;k<3;k++)pane((k+.5)*len/3,1.193,.097,len/3-.12,2.212,k);
    }
    orient(frame);
    for(const [i,x] of [8.22,w-9.12].entries()){
      box(x,h+1.439,6.28,3.11,3.235,6.15,0xc6c3b9);
      box(x,h+3.074,6.28,3.267,.146,6.236,0xdbdad2);
      box(x,h+1.913,3.17,2.43,1.188,.113,ink);
      for(let k=0;k<7;k++)box(x,h+1.421+.164*k,3.083,2.396,.085,.143,0x867e72);
      box(x+(i?-2:2),h+.19,5.5,1.128,.532,1.96,0xaaa8a2);
      for(let k=0;k<2;k++)box(x+(i?-2:2),h+.48,5.03+k*.886,.851,.049,.705,0x5f696e);
    }
    for(let i=0;i<9;i++)box(2+i*3.57,h-.102,2.044,.12,.084,3.76,0x9c9993);
    box(w*.49,h+.016,2.45,w-.961,.246,.32,0xc9c7c1);
  }
  halls(northHall,'w1509755885');
  halls(eastHall,'w1509755886');
  finish('Mulberry Court · concrete halls',239);

  // Oxford Street is a continuous brick range with a recessed shop deck,
  // a pitched top storey and four projecting bays facing back into the garden.
  for(const [id,h] of [[264339715,11.17],[264339734,12.56],[1509755887,9.53],[1509755890,3.43]]){
    const r=toPts(parts[id]);
    matrix.identity();slab(r,h-.153,h+.04,0x794634);slab(r,h,.162,0x797674);
    r.forEach((a,i)=>{
      const f=line(r[(i+1)%r.length],a),w=f.len;
      orient(f);
      const shops=id===264339715&&i===1,service=id===1509755890;
      box(w/2,h/2,-.03,w+.05,h,.18,0xa4614c,brick);
      box(w/2,h-.051,0,w+.079,.152,.239,0x715249);
      if(w<2.13||shops)return;
      if(service){
        if(i<9){
          for(let j=0;j<Math.floor(w/1.393);j++)pane((j+.5)*1.393,1.48,.126,1.273,2.44,j);
          box(w/2,3.24,.156,w,.439,.504,0x99725c);
        }
        return;
      }
      if(i===0&&id===264339715)return;
      const n=Math.max(1,Math.round(w/2.43));
      for(let j=0;j<n;j++){
        const x=(j+.5)*w/n;
        for(let t=id===1509755887?0:1;t<3;t++){
          pane(x,1.995+t*3.208,.106,1.021,1.845,j+t);
          box(x,2.031+t*3.208,.217,1.105,.063,.088,bronze);
        }
      }
      for(const u of [.174,w-.186])box(u,h/2,.121,.084,h,.083,ink);
    });
  }
  const front=line([-46.34,327.5],[3.1,331.64]);
  // Local +Z faces the road.
  orient(front);
  const w=front.len;
  m.profile([[0,11.05],[w,11.05],[w,11.36],[0,11.36]],-10.7,10.7,0x935644);
  for(const x of [0,w])local(x,0,x===0?-pi/2:pi/2,()=>{
    // Both end panels run back from the street, towards local -Z.
    const a=x===0?-1:1;
    m.profile([[0,11.16],[2.092*a,14.072],[8.38*a,14.072],[10.68*a,11.16]],-.12,.21,0x804a37);
  });
  box(w/2,14.036,-5.23,w,.227,6.42,0x7c7973);
  for(const s of [-1,1]){
    const z=-5.28+s*4.234;
    for(let i=0;i<24;i++)box(w/2,13.997-i*.118,z+s*(i-11.5)*.089,w-.058,.131,.145,i%2?0x554e47:0x665f58);
  }
  for(let k=0;k<20;k++){
    const x=(k+.5)*w/20;
    for(const y of [5.25,8.66]){
      pane(x,y,.107,1.154,2.033,k);
      box(x,y,.239,1.201,.063,.077,bronze);
    }
    box(x,12.313,-.679,1.383,1.704,1.607,0x685950);
    pane(x,12.363,.154,1.094,1.365,k+1);
    box(x,13.176,-.593,1.48,.113,1.744,light);
  }
  for(let j=0;j<10;j++){
    const x=(j+.5)*w/10;
    box(x,1.794,.128,w/10-.134,3.588,.239,bronze);
    if(j<3){
      for(const s of [-1,1])pane(x+s*1.12,1.54,.277,2.139,2.631,j);
      box(x,3.15,.294,w/10,.591,.137,0x182852);
      if(j===1)label('Liverpool Student Homes',x,3.162,.38,4.494,.285,light,false);
    }else if(j%3!==0)face(x,1.593,.253,w/10-.134,3.014,art.rib);
    else box(x,1.638,.235,w/10-.249,3.054,.11,0xc4bfb5);
    box(x-w/20,1.874,.474,.368,3.75,1.086,0x9a5540,brick);
    obstacle(x-w/20,.488,.379,1.067,3.7);
  }
  box(w/2,3.746,.359,w,.29,1.419,0x874832,brick);
  overhang(w/2,3.626,.431,w,1.941);
  finish('Oxford Street · Mulberry Court and former bank',198);
  courtGarden(T,m,mat,ground);
}
