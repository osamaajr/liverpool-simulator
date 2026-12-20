import {passageHeight,reception,retail} from './mount-pleasant.js';

// West frame, in metres. The venue specification gives an 18 x 35.5 m
// hall and a 16.3 x 6 m stage, one metre above the stalls floor.
export const hall={rear:19.5,front:55,near:32.8,far:50.8,axis:41.8,
  entry:34.4,stage:49,level:passageHeight(34.4)};
export function roomFloor(x,d){
  if(x>=hall.rear&&x<=hall.front&&d>=hall.near&&d<=hall.far)return hall.level;
  if(x>5.2&&d>=19.9&&d<=52.1&&(x<19.6||(x<retail.side&&d<hall.near)))
    return passageHeight(d);
  return 0;
}
const metal=0xbfc3c4,white=0xffffff,black=0x25262a,iron=0x535762,cream=0xece6d9,oak=0xc99664,blue=0x23384b;
const pi=Math.PI;

export function guildRooms(T,m,materials,pair){
  const {box,rod,local,face,solid,obstacle,finish}=m;
  const {art,timber,lights}=materials;
  const {rear,front,near,far,axis,entry,stage,level:h}=hall;
  const length=front-rear,mid=(front+rear)/2;
  const beam=(x,y,z,w,b,d,c)=>solid(cube,x,y,z,w,b,d,c,lights);
  const cube=new T.BoxGeometry();
  // Continue the approach from the timber portals to a double fire door.
  box(17.2,h-.155,-entry,4.62,.28,3.2,0xbfb7a8);
  box(17.2,h+3.37,-entry,4.62,.2,3.2,cream);
  box(17.2,h+1.57,-36,4.62,3.56,.15,oak,timber);
  for(const [a,b] of [[near,entry-1.15],[entry+1.15,far]]){
    box(rear,h+4,-(a+b)/2,.18,8.4,b-a,cream);
    obstacle(rear,-(a+b)/2,.18,b-a,h+8,h-.24);
  }
  box(rear,h+5.28,-entry,.18,5.93,2.3,cream);
  for(const d of [entry-1.14,entry+1.14])box(rear,h+1.16,-d,.31,2.32,.095,black);
  local(rear,-entry,-pi/2,()=>{
    box(0,h+2.63,.105,2.92,.48,.105,black);
    face(0,h+2.63,.167,2.41,.276,art.text('Mountford Hall'));
    beam(0,h+2.29,.12,2.37,.058,.12,0xffedbf);
  });
  pair({xy:(x,z)=>reception.xy(rear-z,-entry+x),angle:reception.angle-pi/2},0,0,h,2.17,2.27,true);
  box(mid,h-.09,-axis,length,.18,18,0x856748);
  for(let j=0;j<72;j++){
    const z=-near-(j+.5)*.25;
    for(let k=0;k<8;k++){
      const a=k===0?rear:rear+k*4.4+(j%3)*.86;
      const b=k===7?front:rear+(k+1)*4.4+(j%3)*.86;
      box((a+b)/2,h+.003,z,b-a-.009,.006,.246,[0xd3b188,0xcdad85,0xcaa880,0xd0af82][(k*7+j*3+j*k)%4]);
    }
  }
  for(const d of [near,far]){
    box(mid,h+3.83,-d,length,8.12,.19,cream);
    box(mid,h+.16,-d,.01+length,.3,.25,iron);
    obstacle(mid,-d,length,.19,h+8,h-.3);
    const s=d===near?-1:1;
    for(const x of [22,30.7,44.65]){
      box(x,h+1.12,-d+s*.121,2.17,2.24,.15,iron);
      for(const k of [-1,1]){
        box(x+k*.514,h+1.106,-d+s*.21,.988,2.168,.06,black);
        box(x+k*.514,h+.998,-d+s*.27,.876,.065,.079,0xbab9ae);
      }
      beam(x,h+2.423,-d+s*.135,.58,.19,.11,0x69dd97);
    }
  }
  // High-level acoustic panels, ventilation grilles and wall washers.
  for(const d of [near,far]){
    const s=d===near?-1:1;
    box(mid,h+5.14,-d+s*.085,length,.14,.24,iron);
    for(let j=0;j<11;j++){
      const x=21.11+j*3.18;
      box(x,h+6.34,-d+s*.13,3.08,2.12,.11,0x373945);
      if(j%2===0){
        box(x,h+5.22,-d+s*.25,.52,.2,.33,iron);
        beam(x,h+5.09,-d+s*.25,.455,.065,.241,0xfff7d9);
      }
      if(s===1){
        box(x,h+3.21,-d+.114,1.24,.38,.084,metal);
        for(let i=0;i<4;i++)box(x,h+3.093+i*.083,-d+.16,1.17,.029,.029,iron);
      }
    }
  }
  box(front,h+4,-axis,.23,8.36,18,black);
  box(mid,h+7.83,-axis,length,.25,18,0x171921);
  // Standing configuration. Slatted stage skirt, soft masking legs and
  // folded backdrop behind the projection screen.
  box(stage+3,h+.5,-axis,6,1,16.3,black);
  obstacle(stage+3,-axis,6,16.3,h+1,h);
  for(let j=0;j<66;j++)box(stage-.014,h+.49,-axis+(j-32.5)*.246,.046,.914,.031,iron);
  box(stage+3,h+1,-axis,6.06,.072,16.38,iron);
  for(let i=0;i<92;i++)box(front-.29,h+3.39,-axis+(i-45.5)*.18,.19+.09*Math.cos(i*1.7),5.53,.19,i%2?0x242231:0x302f43);
  for(const s of [-1,1])for(let i=0;i<12;i++)
    box(stage+.21+.07*Math.sin(i*2),h+3.58,-axis+s*(6.54+i*.165),.23,5.19,.178,i%2?0x211f2e:0x191722);
  local(front-.59,-axis,-pi/2,()=>{
    box(0,h+3.64,0,7.31,3.87,.16,black);
    box(0,h+3.64,.1,7.11,3.66,.06,0x283954);
    face(0,h+3.69,.14,5.18,.68,art.text('Mountford Hall'));
    beam(0,h+3.07,.15,2.74,.034,.021,0x95cd6b);
  });
  // Side balcony, geometric wall panels and railings.
  box(33,h+3.77,-34.06,26.9,.48,2.49,iron);
  box(33,h+3.13,-35.03,26.95,1.09,.32,cream);
  box(33,h+4.39,-35.28,26.94,.59,.134,black);
  for(let i=0;i<=32;i++){
    const x=19.66+i*.83;
    box(x,h+4.48,-35.28,.044,1.03,.044,black);
    const tint=[0x425688,0x9cb74e,0xb04f66,0x7b5e96,0x429695][i%5];
    m.piece(x,h+3.08,-35.21,.63,1.11,.061,tint,i%2?.44:-.44);
  }
  rod(rear,h+4.99,-35.28,46.48,h+4.99,-35.28,.041,black);
  for(const x of [23.15,28.65,34.15,39.65,45.15,48.72]){
    truss(m,x,h+6.88,axis,17.7);
    for(const z of [-35.8,-47.8])rod(x,h+6.52,z,x,h+7.81,z,.03,iron);
    for(const d of [36.1,39.9,43.7,47.5]){
      box(x,h+6.36,-d,.43,.49,.39,black);
      beam(x,h+6.1,-d,.346,.041,.32,x>46?0xaca7ff:0xfff4db);
    }
  }
  for(const s of [-1,1]){
    const z=-axis+s*6.71;
    rod(48.27,h+7.8,z,48.27,h+5.87,z,.039,black);
    for(let j=0;j<7;j++){
      const x=48.27+.01*j*j,y=h+5.87-j*.31;
      box(x,y,z,.68,.297,.91,0x14161a);
      box(x-.348,y,z,.037,.228,.83,0x303238);
    }
    for(let i=0;i<3;i++)box(stage-.56,h+.304,z-s*i*1.12,1.07,.61,1.05,black);
    obstacle(stage-.56,z-s*1.12,1.07,3.31,h+.62,h);
  }
  for(const d of [36.3,39,41.8,44.6,47.3]){
    box(49.63,h+1.19,-d,.65,.32,.73,black);
    beam(49.29,h+1.23,-d,.024,.061,.59,0x736bed);
    box(51.54,h+1.67,-d,.029,1.25,.029,iron);
    rod(51.54,h+2.29,-d,51.1,h+2.44,-d,.022,black);
    m.post(51.54,h+1.065,-d,.24,.055,black);
  }

  finish('Mountford Hall · stalls, stage and balcony',100);
  courtyard(T,m,materials,beam);
}

function truss({rod},x,y,d,w){
  for(const offset of [-.18,.18])rod(x+offset,y,-d-w/2,x+offset,y,-d+w/2,.05,iron);
  rod(x,y-.36,-d-w/2,x,y-.36,-d+w/2,.048,iron);
  const n=Math.ceil(w/.95);
  for(let i=0;i<n;i++){
    const z=-d-w/2+i*w/n;
    for(const k of [-1,1]){
      rod(x+k*.18,y,z,x,y-.36,z+.5*w/n,.026,iron);
      rod(x,y-.36,z+.5*w/n,x+k*.18,y,z+w/n,.026,iron);
    }
  }
}

function courtyard(T,m,materials,beam){
  const {box,local,piece,post,face,solid,rod,obstacle,sit,finish}=m;
  const {timber,lights,canvas,texture}=materials;
  const y=passageHeight;
  const slope=Math.atan2(y(32.8)-y(22),10.8);
  local(31.7,-27.4,pi/2,()=>piece(0,y(27.4)-.07,0,10.83,.15,26.1,0xbfa98d,slope));
  for(let j=0;j<6;j++){
    const x=21.7+j*4.2;
    box(x,2.26,-32.615,3.93,2.8,.112,oak,timber);
    box(x,2.26,-32.536,3.68,2.54,.058,cream);
    box(x,2.26,-32.495,1.81,2.28,.032,black);
    face(x,2.26,-32.47,1.73,2.21,materials.art.banners[j%2]);
    beam(x,3.71,-32.51,2.89,.036,.156,0xffe0b4);
  }
  box(44.75,4,-27.4,.21,8.5,10.8,cream);
  obstacle(44.75,-27.4,.21,10.8,8);
  // Roof lantern, exposed trusses and oak fins over the dining bays.
  box(32,8.06,-24.4,25.8,.21,16.92,cream);
  box(31.62,5.28,-16,26.25,5.84,.18,cream);
  box(19.26,5.53,-24.32,.16,5.26,16.8,cream);
  box(44.74,5.53,-19,.21,5.29,6.1,cream);
  for(let i=0;i<10;i++){
    const x=20.72+i*2.49;
    beam(x,7.92,-24.35,2.33,.058,8.65,0xc3e3ed);
    box(x,6.25,-16.12,2.37,2.77,.06,0x8aaebe);
    for(const d of [18.2,30.4])for(let j=-3;j<=3;j++)
      box(x+j*.351,5.91,-d,.159,.37,4.16,oak,timber);
  }
  for(const x of [21,25.18,31.8,37.5,42.6]){
    truss(m,x,6.91,24.4,16.6);
    for(const d of [19.4,29.6])rod(x,6.55,-d,x,8,-d,.032,iron);
    for(const d of [18,30.3]){
      box(x,2.88,-d,.41,6.52,.46,cream);
      obstacle(x,-d,.41,.46,6.2,-.32);
    }
  }
  for(const d of [18,30.3])box(32,5.58,-d,25.5,.51,.61,oak,timber);
  for(const x of [23.6,29.1,34.4,39.83])for(const d of [20.7,26.2]){
    rod(x,7.92,-d,x,4.74,-d,.016,iron);
    solid(new T.CylinderGeometry(.69,.83,.42,24),x,4.64,-d,1,1,1,0xfff4cd,lights);
  }
  // Five colour-coded serving bays with faceted surrounds, hot cases,
  // bottled drinks and illuminated menu boards.
  const g=canvas(1600,320);
  const colours=['#287192','#d37322','#c13760','#77a831','#397264'];
  for(let i=0;i<5;i++){
    g.fillStyle=colours[i];g.fillRect(i*320,0,320,320);
    for(let j=0;j<36;j++){
      const x=i*320+(j%6)*54,z=Math.floor(j/6)*54;
      g.fillStyle=['#fff6','#12142b66','#fff2'][j%3];
      g.beginPath();g.moveTo(x,z);g.lineTo(x+54,z+54);g.lineTo(x+(j%2)*54,z+54-(j%2)*54);g.fill();
    }
    g.fillStyle='#20232a';g.fillRect(i*320+24,9,272,63);
    g.font='bold 24px Arial';g.textAlign='center';g.fillStyle='#fff';
    g.fillText(['SALADS & SARNIES','HOT FOOD','PIZZA','PICK & MIX','DRINKS'][i],i*320+160,49,254);
  }
  const graphic=new T.MeshBasicMaterial({map:texture(g)}),quad=new T.PlaneGeometry();
  for(let i=0;i<5;i++){
    const d=30.25-i*2.85,h=y(d);
    local(42.14,-d,-pi/2,()=>{
      for(const x of [-1.25,1.25])box(x,h+2.79,-.67,.086,1.47,.116,iron);
      box(0,h+1.57,-1.6,2.86,3.51,2.04,black);
      solid(quad,0,h+1.73,-.563,2.85,3.22,1,0xffffff,graphic,[i*.2,0,.2,1]);
      box(0,h+1.565,-.52,2.33,1.79,.121,0x3b4143);
      box(0,h+.396,0,2.847,1.24,.88,0x48372f);
      for(let j=-9;j<=9;j++)box(j*.148,h+.396,.47,.126,1.22,.054,[0x246087,0x973e27,0x923954,0x5c7c35,0x29705c][i]);
      box(0,h+1.03,0,2.852,.103,1.13,iron);
      beam(0,h+2.432,-.25,2.31,.044,.4,0xffefc0);
      if(i===1||i===2){
        box(0,h+1.61,-.27,2.25,1.62,.063,0xe9d3a0);
        beam(0,h+1.96,-.02,2.17,.044,.4,0xffd080);
        for(const a of [-.73,0,.73]){
          box(a,h+1.14,.11,.66,.12,.62,metal);
          box(a,h+1.208,.11,.566,.028,.53,[0xc97031,0x8ba34c,0xe5b646][Math.round(a)+1]);
          box(a,h+1.43,.38,.23,.114,.035,white);
        }
        for(const s of [-1,1])box(s*1.086,h+1.51,.115,.044,.902,.05,metal);
        m.glass(0,h+1.55,.243,2.18,.76);
      }else for(const k of [0,1,2]){
        box(0,h+1.12+.4*k,-.23,2.26,.039,.43,metal);
        for(let j=0;j<9;j++){
          const x=(j-4)*.232,b=h+1.263+.4*k;
          post(x,b,-.22,.082,.244,[0x8db339,0xe3b04a,0xac423b,0x369497][(j+k+i)%4]);
          post(x,b+.142,-.22,.039,.063,white);
        }
      }
      if(i!==1&&i!==2)m.glass(0,h+1.72,.009,2.25,1.25);
    });
  }
  obstacle(43.19,-24.55,3.29,14.26,3.72,-.38);
  box(43.1,3.87,-24.55,3.51,.32,14.4,black);

  // Keep a clear cross aisle from The Street to the serving counter.
  for(const x of [23.1,29.05,35.62,39.3])for(const d of [20.74,26.54]){
    const h=y(d);
    post(x,h+.377,-d,.088,.775,iron);
    post(x,h+.044,-d,.385,.079,black);
    post(x,h+.783,-d,.781,.072,cream);
    obstacle(x,-d,1.42,1.42,h+.82,h-.08);
    for(let j=0;j<4;j++){
      const a=j*pi/2,u=x+Math.sin(a)*1.14,v=-d+Math.cos(a)*1.14,b=y(-v);
      local(u,v,a,()=>{
        const shade=d<24?[0xb83a33,0xe6ac39,0xa13332,0x81aa38][j]:blue;
        const lounge=d>24;
        const w=lounge?1.16:.524;
        if(lounge)box(0,b+.238,0,w,.435,.68,shade);
        else for(const s of [-1,1])for(const k of [-1,1])
          rod(s*.235,b,k*.24,s*.173,b+.43,k*.181,.024,oak);
        box(0,b+.449,0,w,.087,.556,shade);
        box(0,b+.687,.26,w,.496,.113,shade);
        sit(0,b+.493,0,w,0,'chair');
        obstacle(0,0,w,.63,b+.94,b-.07);
      });
    }
  }
  // Slatted seat backs and fluted timber pillars below the roof beams.
  for(const x of [21,25.18,31.8,37.5])for(const d of [18,30.3]){
    for(const s of [-1,1])for(let i=-2;i<=2;i++)
      box(x+i*.083,2.87,-d+s*.256,.055,5.7,.057,oak,timber);
  }
  for(const x of [23.62,29,34.45,39.51]){
    const h=y(30.27);
    box(x,h+.23,-30.27,3.25,.43,.83,0x97bb35);
    for(let j=-2;j<=2;j++)box(x+j*.642,h+.45,-30.27,.623,.065,.81,0xa9cd45);
    obstacle(x,-30.27,3.25,.82,h+.49,h-.1);
    sit(x,h+.482,-30.27,3.23,pi);
  }
  finish('The Courtyard · dining, food counter and roof lantern',110);
}
