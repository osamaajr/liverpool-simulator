import {tower,towerEntry} from './chadwick-tower-plan.js';

// Chatham grid. The white-roofed Stephenson ranges end at the first red
// fin. The seven dark roofs continue to the car park beside the tower.
const wall=-51.96,first=63.54,last=towerEntry.wall-.24,bay=(last-first)/7;
const pale=0xe0d9c7,iron=0x393638,red=0xa3574a,zinc=0xa8adae,brick=0x75544b;
const pi=Math.PI;
export const researchWings=[[11.39,-9.9,12.72],[34.28,-8.95,12.9]];

function lamp(m,x,y,z){
  m.box(x,y,z,.35,.197,.18,0x28282a);
  m.box(x,y-.022,z+.091,.27,.113,.065,0xece3c5);
}

// These short elevations are pale stone screens on a recessed black
// plinth. Glazing turns the corner into the slots between the wings.
function endWall(m,mat,art,t,east,span){
  const {box,face,local,obstacle,contact}=m;
  local(wall,t,-pi/2,()=>{
    box(0,.149,.119,span,.344,.267,iron);
    box(0,2.942,.225,span,5.264,.435,0x8e8c87);
    const n=Math.round(span/.637),pitch=span/n;
    for(let i=0;i<n;i++){
      const x=(i+.5)*pitch-span/2;
      box(x,2.936,.449,pitch-.014,5.237,.083,[0xb7b5af,0xbab8b4,0xbdbbb8,0xb2b1ad][i%4]);
      for(let y=.901+.56*(i%3);y<5.5;y+=1.74)
        box(x,y,.49,pitch,.012,.013,0x908e86);
    }
    box(0,5.585,.22,span+.09,.085,.628,0x58595a);
    lamp(m,0,3.53,.578);
    contact(0,.055,.065,span,.826);
    obstacle(0,.211,span,.571,5.61);
  });
  for(const side of [-1,1]){
    if(t>50&&side===1)continue;
    local(wall+5,t+side*span/2,side<0?pi:0,()=>{
      box(0,2.109,.062,10.1,4.264,.212,brick,mat.brick);
      box(0,4.426,.114,10.1,.727,.142,iron);
      for(let i=0;i<8;i++){
        const x=(i-3.5)*1.25;
        face(x,4.425,.198,1.238,.629,art.blinds[i%3?4:2]);
        box(x-.625,4.429,.212,.057,.752,.089,pale);
      }
      for(const y of [4.067,4.785])box(0,y,.212,10.1,.066,.102,pale);
      box(0,5.134,.095,10.1,.652,.33,iron);
      const x=-side*4.375;
      box(x,2.178,.189,1.296,3.784,.11,pale);
      box(x,.886,.241,1.141,1.033,.069,0x884b46);
      face(x,2.755,.261,1.141,2.517,art.blinds[4]);
      for(let i=0;i<9;i++)box(x+.393*side,1.649+i*.248,.288,.271,.038,.056,zinc);
      box(x+.257*side,2.68,.294,.05,2.354,.066,zinc);
    });
  }
  for(const [a,b] of [[wall,-33.52],[-30.81,east]]){
    const x=(a+b)/2,w=b-a;
    box(x,5.359,t,w,.459,span,0xd7d7d0);
    for(const sign of [-1,1])box(x,5.589,t+sign*(span/2-.059),w,.14,.126,zinc);
    for(let j=1;j<w/2.54;j++)box(a+j*2.54,5.599,t,.034,.025,span,0xbdbeba);
  }
  box(-32.165,5.391,t,2.71,.328,span,0x767777);
  for(const u of [-33.32,-31.12])box(u,5.639,t,.119,.204,span,0xb2b6b4);
}

function serviceBay(m,mat,art){
  const {box,local,face,obstacle,contact}=m;
  local(-42.96,45.91,-pi/2,()=>{
    box(0,2.471,.03,10.35,5.04,.14,brick,mat.brick);
    box(0,4.976,.136,10.47,.466,.245,iron);
    box(-2.59,1.27,.142,2.454,2.56,.202,iron);
    for(const s of [-1,1]){
      box(-2.59+s*.578,1.245,.231,1.103,2.39,.077,0x5d6469);
      face(-2.59+s*.578,1.605,.28,.619,.88,art.grille);
      box(-2.59+s*.098,1.131,.317,.047,.376,.103,zinc);
    }
    lamp(m,-2.59,2.825,.234);
    face(-2.011,1.004,.279,.39,.085,art.officeExit);
    face(2.126,2.171,.117,3.432,2.854,art.grille);
    obstacle(0,.119,10.362,.288,5.19);
    contact(0,.053,.066,10.4,.83);
  });
  // Small screened equipment enclosure in the southern recess.
  box(-48.87,1.179,47.25,3.78,2.339,6.14,0x626363);
  box(-48.87,2.364,47.25,3.914,.133,6.283,0x8a8d8c);
  for(let i=0;i<4;i++){
    const t=44.964+i*1.524;
    local(-50.76,t,-pi/2,()=>{
      face(0,1.221,.014,1.439,2.121,art.grille,0xb0aa9b);
      box(-.74,1.198,.025,.091,2.276,.087,iron);
    });
  }
  obstacle(-48.87,47.25,3.9,6.23,2.44);
}

// Warwick's west elevation shows deeply projecting red blades, a brown
// brick sill and cream frames with a narrow light above and below the sash.
function windows(m,mat,art){
  const {box,face,obstacle,overhang,contact}=m;
  const span=bay-.26,pitch=span/5;
  const shades=['22214','01333','44120','22222','20432','01102','33341'];
  for(let i=0;i<=7;i++){
    const edge=first+i*bay;
    box(edge,2.663,.307,.258,5.364,1.01,red);
    box(edge,5.361,.307,.28,.053,1.023,0x604846);
    obstacle(edge,.39,.258,.85,5.39);
    if(i===7)break;
    const x=edge+bay/2;
    box(x,.622,.018,span,1.29,.177,brick,mat.brick);
    box(x,.139,.112,span,.239,.042,0x463934);
    box(x,1.283,.085,span,.081,.254,0xa69d91);
    box(x,2.707,.006,span,2.82,.113,0x2d2928);
    for(let j=0;j<5;j++){
      const u=x+(j-2)*pitch;
      face(u,2.548,.082,pitch,2.396,art.blinds[+shades[i][j]],0xe7e4db);
      box(u,3.915,.079,pitch-.04,.255,.06,0x4c5556);
      box(u-pitch/2,2.694,.133,.064,2.766,.108,pale);
      if((i*5+j)%9===2){
        for(let k=0;k<4;k++)box(u,1.422+.089*k,.137,pitch-.069,.026,.065,0xafa795);
      }
    }
    box(x+span/2,2.694,.133,.061,2.766,.108,pale);
    for(const h of [1.364,1.771,3.748,4.073])box(x,h,.131,span,.069,.147,pale);
    box(x,4.314,.041,span,.438,.366,iron);
    box(x,4.527,.056,span,.069,.413,0x5f5957);
    if(i%2===1)lamp(m,x,4.316,.31);
    overhang(x,4.085,.21,span,.465);
    contact(x,.058,.005,bay,.624);
  }
  obstacle((first+last)/2,.065,last-first,.21,4.52);
}

// Three higher sheets followed by four lower ones. Keep the last roof
// clear of the tower footprint and turn the flashings up at its base.
function labRoof(m){
  const {box,post}=m,end=-8.535;
  for(let i=0;i<7;i++){
    const start=first+i*bay,mid=start+bay/2,top=i<3?4.979:4.554;
    function sheet(a,b,t,d){
      box((a+b)/2,top-.364,t,b-a,.728,d,i<3?0x555659:0x5c5c5d);
    }
    if(start+bay<=tower.north)sheet(wall,end,mid,bay);
    else{
      sheet(wall,tower.west,mid,bay);
      sheet(tower.east,end,mid,bay);
      if(start<tower.north)sheet(tower.west,tower.east,(start+tower.north)/2,tower.north-start);
    }
    const extent=i<3?19.6:i===6?16.9:29.9;
    box(wall+extent/2,top+.091,start,extent,.185,.264,0x423e3d);
    box(wall+extent/2,top+.2,start,extent,.046,.304,i<3?0x777878:0xb7b4aa);
    box(wall+.089,top+.029,mid,.209,.114,bay,iron);
    if(i<3)box(wall+.12,4.753,mid,.27,.443,bay,0x515153);
    if(i>=2&&i<=5)for(const j of [-1,0,1]){
      const t=mid+j*1.775;
      box(-41,top+.072,t,1.806,.15,1.19,0x393938);
      box(-41,top+.178,t,1.743,.1,1.132,zinc);
      box(-41,top+.246,t,1.524,.055,.93,0x74858c);
      box(-41,top+.278,t,.05,.044,.94,0xd5d6cf);
    }
  }
  box((tower.west+tower.east)/2,4.756,tower.north-.084,tower.east-tower.west,.429,.185,iron);
  for(const u of [tower.west-.089,tower.east+.089])
    box(u,4.756,(tower.north+last)/2,.193,.429,last-tower.north,iron);
  // Ducts and extract plant clustered on the track side of the roof.
  for(const [u,t,w,d,h] of [[-13.92,92.19,4.75,1.17,1.97],[-23.84,95.65,3.23,1.41,1.57],
    [-13.58,81.1,1.92,.974,1.98],[-20.89,89.99,1.36,7.97,1.54]]){
    box(u,4.54+h/2,t,w,h,d,0x858787);
    box(u,4.55+h,t,w+.119,.097,d+.115,zinc);
    for(let j=0;j<=Math.floor(w);j++)box(u-w/2+j,4.54+h/2,t,.054,h,d+.082,0x6e7477);
  }
  for(const t of [86.91,89.33,91.66]){
    post(-20.86,6.94,t,.272,2,zinc);
    post(-20.86,7.925,t,.341,.142,iron);
  }
}

export function chadwickLabs(m,mat,art){
  const {box,local,finish}=m;
  const north=51.43;
  box(-30.86,2.16,(last+north)/2,42.19,4.41,last-north,brick,mat.brick);
  box(-26.29,2.16,50.67,33.04,4.39,1.54,brick,mat.brick);
  box(-9.025,4.54,77.86,1.53,.335,55.55,brick,mat.brick);
  box(-30.86,4.765,(north+first)/2,42.18,.86,first-north,iron);
  box(-26.29,4.488,50.67,33.04,.327,1.54,iron);
  for(const wing of researchWings)endWall(m,mat,art,...wing);
  endWall(m,mat,art,(north+first)/2,-8.59,first-north);
  serviceBay(m,mat,art);
  local(wall,0,-pi/2,()=>windows(m,mat,art));
  labRoof(m);
  finish('Chadwick · Peach Street laboratories');
}
