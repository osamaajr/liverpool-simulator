import {rng} from '../geom.js';
import {tower,towerEntry as e,courtLevel,platform,stepEdge,stepTop,halfLevel,rampTop} from './chadwick-tower-plan.js';
import {chadwickCourt} from './chadwick-court.js';

const {west,east,north,south,soffit,roof,plant,first,last}=tower;
const cx=(west+east)/2,cz=(north+south)/2,width=east-west,depth=south-north;
const pi=Math.PI,ink=0x2b3137,silver=0xbac1c5,pale=0xe6e2d7,steel=0x7b858c,
  white=0xf5f2e9,blue=0x62728a,brick=0x916e5b,red=0x9b5141;

// The stair turns the north-east corner. The Peach Street view shows a
// full ribbon on the west face. Start and end each face with a half panel.
function upperFloors(m,art){
  const {box,local,face,finish}=m,r=rng(20753);
  const floors=8,cap=.456,rise=(roof-soffit-cap)/floors,skirt=rise*.481;
  box(cx,(roof+soffit)/2,cz,width-.06,roof-soffit,depth-.06,ink);
  for(const [x,z,yaw,panels,span] of [[cx,south,0,9,width],[east,cz,pi/2,13,depth],
    [cx,north,pi,9,width],[west,cz,-pi/2,13,depth]]){
    const eastFace=yaw===pi/2,bay=span/panels;
    local(x,z,yaw,()=>{
      for(let j=0;j<floors;j++){
        const y=soffit+j*rise,h=rise-skirt,centre=y+skirt+h/2;
        for(let k=0;k<=panels;k++){
          const pitch=(k===0||k===panels)?bay/2:bay;
          const u=k===0?(pitch-span)/2:k===panels?(span-pitch)/2:k*bay-span/2;
          const stair=eastFace?k>=12:yaw===pi&&k<=2;
          const core=eastFace&&(k===10||k===11),slot=eastFace&&k===9;
          box(u-pitch/2,y+rise/2,.021,.037,rise,.071,0x323439);
          if(j===floors-1)face(u,roof-cap/2,.052,pitch+.004,cap,art.aggregate);
          if(stair||slot){
            for(let i=0;i<2;i++)face(u,y+(i+.5)*rise/2,.018,pitch,rise/2,art.stair[slot?2:i]);
            box(u,y+rise/2,.045,pitch,.073,.081,ink);
            if(stair)box(u,y+rise/2+.317,.043,pitch,.029,.073,0x676c6e);
          }else{
            face(u,y+skirt/2,.052,pitch+.004,skirt,art.aggregate,k%4?0xffffff:0xf7f7f8);
            if(core){
              face(u,centre,.052,pitch+.004,h,art.aggregate);
              continue;
            }
            const i=r()>.92?5:Math.floor(r()*5);
            face(u,centre,.013,pitch,h,art.ribbon[i],j<2?0xdfdfdd:0xffffff);
            // The inset silver lights occur in every other bay.
            if(k>0&&k<panels&&k%2===0){
              const raised=i===1&&(j+k)%3===0;
              for(const s of [-1,1]){
                box(u+s*pitch*.446,centre+.042,.051,.041,h*.568,.061,0xe9e6dc);
                box(u,centre+.042+s*h*.279,.055,pitch*.91,.047,.066,0xe9e6dc);
              }
              if(raised)box(u,centre-h*.25,.119,pitch*.89,.034,.161,pale);
              box(u,centre-h*.278,.048,pitch*.922,.039,.069,ink);
            }
          }
          if(!stair&&!slot)box(u,y+skirt,.044,pitch,.051,.077,ink);
        }
        box(0,y+.005,.037,span+.064,.052,.088,ink);
      }
      box(0,roof,.018,span+.19,.117,.27,0x434346);
      box(0,roof+.092,.016,span+.16,.074,.234,silver);
    });
  }
  finish('Chadwick Tower · panel grid and stair glazing');
}

function roofPlant(m){
  const {box,local,rod,post,finish,obstacle}=m;
  box(cx,roof-.02,cz,width,.12,depth,0x686862);
  box(-26.82,(roof+plant)/2,106.64,7.85,plant-roof,10.23,0x806356);
  box(-26.82,plant,106.64,8.14,.21,10.48,0xaaa89d);
  obstacle(-26.82,106.64,8.14,10.48,plant+.11,roof);
  // Horizontal perimeter louvres, a maintenance rail and the projecting track.
  for(const [x,z,a,w] of [[cx,south,0,width],[cx,north,pi,width],[east,cz,pi/2,depth],[west,cz,-pi/2,depth]]){
    local(x,z,a,()=>{
      for(let j=0;j<8;j++)box(0,roof+.39+.309*j,-.615,w-1.15,.196,.195,j%3?0xaba18d:0xb6aa97);
      const n=Math.round((w-1.15)/2.69);
      for(let i=0;i<=n;i++){
        const u=(i/n-.5)*(w-1.15);
        box(u,roof+1.47,-.604,.124,2.94,.208,0x6d655c);
        box(u,roof+.3,.028,.093,.109,1.36,ink);
        box(u,roof+.409,.63,.077,.365,.073,ink);
      }
      box(0,roof+.462,.624,w+.36,.076,.064,ink);
      box(0,roof+2.904,-.611,w-1.04,.123,.247,steel);
    });
  }
  for(const [u,z,h] of [[-29.6,102.14,3.34],[-24.1,110.27,2.41]]){
    post(u,plant+.21,z,.24,.34,ink);
    rod(u,plant,z,u,plant+h,z,.043,steel);
    for(const y of [.19,.48])rod(u-.35,plant+h-y,z,u+.35,plant+h-y,z,.025,steel);
  }
  for(const [u,z,y,r] of [[-27.71,109.23,plant,.94],[-31.62,113.53,roof,.67]]){
    post(u,y+.35,z,r,.65,silver);
    post(u,y+.705,z,r*.91,.064,ink);
    for(let i=-5;i<=5;i++)box(u+i*r*.16,y+.76,z,.041,.038,2*r*Math.sqrt(.8-(i*.16)**2),steel);
  }
  for(let j=0;j<4;j++)box(-29.16+1.41*j,roof+.53,115.26,1.23,.98,1.64,0x959994);
  finish('Chadwick Tower · plant room, screen and aerials');
}

function structure(m){
  const {box,rod,post,finish,obstacle,contact}=m;
  const cols=[e.left,cx,e.right];
  box(cx,soffit+.03,cz,width,.075,depth,0x353336);
  // Deep, painted cross beams sit below the dark corrugated deck.
  for(const z of [first,last]){
    box(cx,3.954,z,e.right-e.left,.321,.348,0xb7b2a8);
    obstacle(cx,z,e.right-e.left,.35,4.12,3.79);
    for(const u of cols){
      const start=z===last?courtLevel:platform;
      box(u,(soffit+start)/2,z,.639,soffit-start,.683,pale);
      box(u,start+.102,z,.649,.204,.693,0xbfb9ad);
      box(u,4.85,z,.67,.18,.706,0xc8c5bd);
      obstacle(u,z,.655,.692,soffit);
      contact(u,start+.008,z+.36,.96,.56);
      if(z===last){
        box(u,.112,z,.98,.139,1.07,0xaca79b);
        box(u,.188,z,.99,.022,1.09,0xd4d1c7);
      }
    }
  }
  for(const u of cols){
    box(u,3.954,111.56,.342,.32,11.34,0xc1bcb1);
    obstacle(u,111.56,.342,11.34,4.12,3.79);
  }
  for(let j=0;j<90;j++)box(cx,soffit-.029,105.86+j*.134,width,.041,.053,0x191d22);
  for(const u of [cx-3,cx+3]){
    for(const z of [107.75,110.47,113.53,116.28]){
      box(u,4.785,z,1.63,.197,.274,ink);
      box(u,4.686,z,1.53,.117,.215,0xfff8e6);
      for(const s of [-1,1])box(u+s*.758,4.668,z,.047,.122,.231,steel);
    }
  }
  for(const u of [e.left+.41,e.right-.41]){
    rod(u,.43,first,u,4.79,first,.053,steel);
    for(const y of [.65,2.5,4.21])post(u,y,first,.068,.082,ink);
  }
  finish('Chadwick Tower · open steel frame');
  for(const u of [-31.2,-25.2])contact(u,.059,110.51,6.37,7.36);
  finish('Chadwick Tower · shade below the deck',103);
}


function wing(m,mat,art){
  const {box,face,local,rod,finish,contact,overhang,obstacle}=m;
  // South end of the lab sheds. The west portion has a blind brick face.
  // On the track side a short group of windows ends in a louvred return.
  local(-30,e.wall,0,()=>{
    box(0,2.34,-.162,43.81,4.74,.311,brick,mat.brick);
    box(0,.152,.021,43.81,.272,.09,0x68564d);
    box(0,4.57,.047,43.89,.311,.406,0x555353);
    box(0,4.794,.028,44.06,.141,.523,0x9ea0a4);
    box(-13.46,4.195,.094,16.99,.51,.217,blue);
    box(-13.46,3.91,.153,16.99,.08,.22,ink);
    contact(0,.052,.021,43.86,.74);
    overhang(0,4.44,.136,43.74,.67);
    for(const u of [-20.96,-12.44,-4.79,8.31,13.78,21.72]){
      box(u,2.614,-.26,.212,5.231,.932,red);
      box(u,5.224,-.26,.234,.07,.965,0x554840);
      rod(u-.153,.242,.125,u-.153,4.53,.125,.068,0x524a43);
      for(const y of [.59,2.24,3.73])box(u-.151,y,.133,.173,.047,.126,steel);
    }
    for(const [u,w] of [[11.65,2.99],[16.52,2.27]]){
      const n=Math.round(w/1.1);
      box(u,2.35,.024,w+.15,2.441,.118,ink);
      for(let i=0;i<n;i++){
        const x=u+w*((i+.5)/n-.5);
        face(x,2.362,.091,w/n,2.407,art.blinds[(i+2)%5],0xcacac5);
        box(x-w/(2*n),2.352,.121,.056,2.493,.103,pale);
      }
      box(u+w/2,2.35,.115,.059,2.492,.106,pale);
      for(const y of [1.142,1.583,3.18,3.552])box(u,y,.121,w+.124,.069,.161,pale);
      box(u,1.057,.121,w+.2,.115,.256,0x8f8276);
    }
    box(19.99,2.137,.227,2.24,4.26,.468,0x504440);
    for(const y of [1.12,3.127])face(19.98,y,.465,2.092,1.936,art.grille,0x99948c);
    for(const x of [18.91,19.982,21.06])box(x,2.122,.469,.068,4.112,.065,ink);
    obstacle(19.99,.233,2.24,.49,4.26);
    for(const x of [-17.2,-7.55,8.96,14.53,18.16]){
      box(x,2.838,.147,.342,.179,.22,0x423e3e);
      box(x,2.79,.217,.263,.098,.113,0xe2d7bf);
    }
    obstacle(0,-.25,43.8,.77,4.78);
  });
  finish('Chadwick · south wall');
}

function entrance(m,art){
  const {box,face,local,rod,post,obstacle,finish,overhang}=m;
  const y=platform;
  local(e.door,e.wall+.039,0,()=>{
    box(1.46,y+1.78,.019,9.324,3.59,.169,0x414646);
    face(0,y+1.29,.113,6.21,2.56,art.towerLobby);
    for(let i=-2;i<=2;i++){
      const u=i*1.232;
      face(u,y+3.014,.114,1.224,1.069,art.ribbon[i+2],0xc9c9c6);
      box(u-.616,y+1.801,.157,.071,3.545,.09,blue);
    }
    for(let i=0;i<3;i++){
      const u=3.116+i*.998;
      box(u+.501,y+1.78,.119,.965,3.491,.067,blue);
      face(u+.5,y+2.907,.161,.916,1.021,art.grille);
      face(u+.5,y+1.165,.159,.915,2.221,i===2?art.grille:art.ribbon[3],0xadb5c0);
      box(u,y+1.791,.17,.061,3.582,.103,ink);
    }
    for(const h of [.065,.9,2.364,3.24,3.545])box(1.446,y+h,.155,9.327,.099,.112,blue);
    // Blue-grey double sliding leaves, break-out rails and the motion sensor.
    const half=e.opening/2;
    for(const s of [-1,1]){
      for(const x of [.029,half+.039,half*2+.079])box(s*x,y+1.157,.223,.075,2.331,.077,blue);
      for(const h of [.112,.93,2.24])box(s*half/2,y+h,.215,half,.12,.081,blue);
      for(let j=0;j<4;j++)box(s*(.14+j*.107),y+1.355,.267,.036,.04,.014,white);
      face(s*.277,y+1.489,.257,.331,.101,art.automatic);
      const x=s*(e.railGap/2+.054);
      for(const z of [.464,1.574]){
        post(x,y+.47,z,.051,.94,white);
        post(x,y+.021,z,.125,.044,0x948778);
      }
      rod(x,y+.94,.464,x,y+.94,1.574,.051,white);
      obstacle(x,1.018,.102,1.214,y+1);
    }
    box(0,y+2.347,.257,2.688,.193,.159,blue);
    box(0,y+2.43,.343,.302,.129,.127,ink);
    box(0,y+.023,.246,1.366,.046,.185,silver);
    box(0,y+.008,.904,2.248,.016,1.112,0x39383a);
    for(let j=-3;j<=3;j++)box(0,y+.019,.94+j*.136,2.174,.006,.019,0x4b4a4a);
    box(-3.841,2.025,.076,.682,.879,.08,ink);
    face(-3.841,2.025,.123,.669,.864,art.entrySign);
    face(-1.921,y+1.483,.21,.532,.147,art.automatic);
    face(1.99,y+1.574,.21,.182,.24,art.keepClear);
    box(1.46,4.073,.089,9.603,.204,.55,0x464548);
    overhang(1.46,3.96,.21,9.31,.52);
    obstacle(1.46,.102,9.377,.38,4.21);
  });
  finish('Chadwick Tower · Muspratt entrance and glazed lobby',144);
}

function approaches(m){
  const {box,rod,obstacle,post,finish}=m;
  const mid=(e.left+e.right)/2,w=e.right-e.left,y=platform,t=e.nose;
  box(mid,y/2,(e.wall+t)/2,w,y,t-e.wall,0xa29e94);
  for(const x of [e.left-.165,e.right+.165])box(x,y/2,first,.334,y,.814,0xa29e94);
  for(let i=1;i<e.steps;i++)box(mid,stepTop(i)/2,stepEdge(i)-e.tread/2,w,stepTop(i),e.tread,0xa19d94);
  for(let i=0;i<e.steps;i++){
    box(mid,stepTop(i)-.012,stepEdge(i)-.02,w,.029,.073,white);
    box(mid,stepTop(i)-.093,stepEdge(i)+.002,w,.034,.009,0x756f67);
  }
  for(let i=1;i<8;i++)box(e.left+w*i/8,y+.002,(e.wall+t)/2,.019,.005,t-e.wall-.103,0x777771);
  for(let i=1;i<=3;i++)box(mid,y+.002,t-i*.938,w,.005,.018,0x777771);
  for(const x of [e.left+.47,e.right-.47]){
    const start=t-.61,end=stepEdge(e.steps-1)+.349;
    rod(x,y+.935,start,x,y+.935,t-.212,.035,steel);
    rod(x,y+.935,t-.212,x,courtLevel+.935,end-.327,.035,steel);
    rod(x,courtLevel+.935,end-.327,x,courtLevel+.935,end,.035,steel);
    for(const [z,h] of [[start,y],[end,courtLevel]])post(x,h+.466,z,.036,.94,steel);
    obstacle(x,(start+end)/2,.081,end-start,y+.98);
  }
  for(const z of [106.66,107.73,108.82])post(e.left,y+.471,z,.036,.946,steel);
  for(const h of [.52,.95])rod(e.left,y+h,106.66,e.left,y+h,108.82,.036,steel);
  obstacle(e.left,107.74,.085,2.16,y+.99);
  returnRamp(m);
  finish('Chadwick Tower · landing, three steps and east ramp',169);
}

export function chadwickTower(T,m,mat,{art,decals}){
  upperFloors(m,art);
  roofPlant(m);
  wing(m,mat,art);
  structure(m);
  entrance(m,art);
  approaches(m);
  chadwickCourt(T,m,decals,art);
}

// Looking towards the entrance from the lane, the two flights are to the
// right of the steps. The high landing opens left, behind the row of piers.
function returnRamp(m){
  const {box,local,rod,profile,obstacle}=m;
  const {rampLeft:a,divider:b,rampRight:c,wall,head,turn,end}=e;
  const rail=0x485665;
  function strip(left,right,start,stop,low,high,tint){
    local(right,0,-pi/2,()=>{
      profile([[start,.006],[stop,.006],[stop,high],[start,low]],0,right-left,tint);
    });
  }
  function balustrade(x,t,height,X,T,Y){
    const n=Math.ceil(Math.hypot(x-X,t-T)/.142);
    for(let i=0;i<=n;i++){
      const k=i/n,w=i%8&&i<n?.019:.05;
      box(x+(X-x)*k,height+(Y-height)*k+.504,t+(T-t)*k,w,.958,w,rail);
    }
    for(const dy of [.126,.97])rod(x,height+dy,t,X,Y+dy,T,.033,rail);
    obstacle((x+X)/2,(t+T)/2,Math.abs(x-X)+.087,Math.abs(t-T)+.087,Math.max(height,Y)+1);
  }
  strip(e.right,b,wall,head,platform,platform,0xa49e91);
  strip(a,c,turn,end,halfLevel,halfLevel,0xa09c8e);
  for(const [left,right] of [[a,b],[b,c]]){
    const start=rampTop((left+right)/2,head);
    strip(left,right,head,turn,start,halfLevel,0xa7a397);
    for(let j=1;j<16;j++){
      const t=head+(turn-head)*j/16;
      box((left+right)/2,rampTop((left+right)/2,t)+.002,t,right-left-.092,.005,.014,0x8c8b7f);
    }
    const edge=left===a?a:c;
    strip(edge-.047,edge+.047,head,turn,start+.082,halfLevel+.082,0x807d6f);
    balustrade(edge,head,start,edge,turn,halfLevel);
    balustrade(edge,turn,halfLevel,edge,end,halfLevel);
  }
  strip(b-.061,b+.061,wall,head,platform+.073,platform+.073,0x787968);
  strip(b-.061,b+.061,head,turn,platform+.073,halfLevel+.073,0x787968);
  balustrade(e.right,head,platform,a,head,platform);
  balustrade(b,wall+.21,platform,b,head,platform);
  balustrade(b,head,platform,b,turn,halfLevel);
  balustrade(a,end,halfLevel,c,end,halfLevel);
  box((a+c)/2,halfLevel+.033,end,c-a,.09,.098,0x7a766d);
  rod(a-.17,platform+.78,wall+.289,b-.079,platform+.78,wall+.289,.038,white);
  rod(a-.17,platform,wall+.289,a-.17,platform+.78,wall+.289,.038,white);
}
