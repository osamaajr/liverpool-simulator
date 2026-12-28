import {robinson} from './robinson.js';
import {donnan} from './donnan.js';
import {serviceId} from './grove-court-plan.js';
import {rng,toPts} from '../geom.js';
import {exterior,line} from './exterior.js';
import {campusArt} from './campus-art.js';
import {crownArt} from './crown-art.js';
import {crownGardens} from './crown-gardens.js';
import {groveFacade} from './crown-corner.js';
import {crownGlass} from './crown-glass.js';
import {cafeTable,menuBoard} from './alsop-arcade.js';

export const crownIds=['w310720820','w310720821','w310720824','w310720829'];
const plinth=4.83,pitch=3.025,roof=n=>plinth+n*pitch+1.31;
const ink=0x232633,stone=0xebeae6,metal=0x999ea4,coal=0x36363b,masonry=0x574f53;
const world=line([0,0],[1,0]);

// The ring follows the wall clockwise in plan. Face stations increase
// in the opposite direction so local +z always points towards the viewer.
// A rise starts on one wall and continues round the corner to the opposite
// one. Both the closing wall and the roof use those same two cut points.
const blocks=[
  {name:'Peach Street and reception',plant:[0,5,12],low:6,high:8,from:[12,29.42],to:[16,14.06]},
  {name:'Chatham Street',plant:[1,13,14],low:6,high:7,from:[13,15.28],to:[1,25.6]},
  {name:'Grove Street',plant:[0,7,12],low:6,high:9,from:[0,17.38],to:[3,9.18]},
  {name:'Garden wing',plant:[1],low:8}
];
// The eight-storey screen only occupies the eastern end of the
// reception elevation. The brick portion steps down to six rows.
const shoulder=[[13,14.18],[15,2.46]];
export function crownPlan(index,ring){
  const {low,high,from,to}=blocks[index],walls=[],upper=[];
  for(let i=0;i<ring.length;i++){
    const start=ring[(i+1)%ring.length],frame=line(start,ring[i]),w=frame.len;
    const wall=(x,d,rows)=>walls.push({i,frame:line(frame.xy(x,0),frame.xy(x+d,0)),rows});
    if(!from){wall(0,w,low);continue}
    if(index===0&&i===13){
      wall(0,shoulder[0][1],low);wall(shoulder[0][1],w-shoulder[0][1],high);
    }else if(index===0&&i===14)wall(0,w,low);
    else if(index===0&&i===15){
      wall(0,shoulder[1][1],high);wall(shoulder[1][1],w-shoulder[1][1],low);
    }else if(i===from[0]){
      wall(0,from[1],high);wall(from[1],w-from[1],low);
    }else if(i===to[0]){
      wall(0,to[1],low);wall(to[1],w-to[1],high);
    }else{
      const raised=from[0]<to[0]?i>from[0]&&i<to[0]:i>from[0]||i<to[0];
      wall(0,w,raised?high:low);
    }
  }
  if(from){
    const cut=([i,d])=>line(ring[(i+1)%ring.length],ring[i]).xy(d,0);
    upper.push(cut(from));
    for(let j=from[0];j!==to[0];){
      j=(j+1)%ring.length;
      if(index===0&&(j===14||j===15))upper.push(cut(shoulder[j-14]));
      else upper.push(ring[j]);
    }
    upper.push(cut(to));
  }
  // The Grove Street roof turns back twice above the inner elbow of the
  // L. Closing it diagonally would lose half of the tall corner block.
  const returns=[];
  if(index===2){
    for(const p of [[329.56,64.28],[329.67,60.34],[326.24,60.05]]){
      returns.push([upper.at(-1),p]);
      upper.push(p);
    }
  }
  if(upper.length)returns.push([upper.at(-1),upper[0]]);
  if(index===0)returns.push([upper[2],upper[3]]);
  return {walls,upper,returns,top:roof(high??low),base:roof(low)};
}

export default function crownPlace(T,data,buildings){
  const mats=crownArt(T),{art,brick,paint}=mats,model=exterior(T,buildings,mats);
  const {root,orient,box,solid,glass,face,overhang,contact,finish,label,rod,post,local,slab,obstacle}=model;
  const uni=campusArt(T),sheet=new T.PlaneGeometry(),rand=rng(2014);
  const plane=(x,y,z,w,h,c)=>solid(sheet,x,y,z,w,h,1,c,paint);
  const crest=(x,H)=>solid(sheet,x,H-.842,.368,4.21,.944,1,stone,uni.decals,uni.art.alsopBrand);
  const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.34);
  const roomY=k=>plinth+pitch*(k+.52);
  const tower=crownGlass(T,model,mats,{plinth,pitch,roof,roomY,windowBay});
  const east=groveFacade(T,model,art,uni,sheet,{plinth,pitch,roof,windowBay,plane});
  function windowBay(x,y,w,h,z,type,open=false){
    face(x,y,z,w,h,art.windows[type]);
    box(x,y-h/2,z+.037,w+.066,.071,.163,ink);
    if(open){
      const [u,v,s,t]=art.windows[type];
      solid(sheet,x,y+h*.288,z+.165,w,h*.42,1,0xd8e1e7,mats.decals,[u,v+t*.57,s,t*.43],tilt);
      box(x,y+h*.089,z+.321,w,.041,.049,ink);
      for(const sign of [-1,1]){
        const X=x+sign*(w/2-.021);
        rod(X,y+h*.49,z,X,y+h*.093,z+.321,.021,coal);
      }
    }
  }
  // Recessed lights, fine joints between the pale precast panels and
  // occasional solid ochre inserts alongside the bedroom windows.
  function panels(a,b,n,centres,grey=false){
    const w=b-a,x=(a+b)/2,h=roof(n)-plinth;
    const count=Math.max(1,Math.round(w/3.21));
    const bays=centres??Array.from({length:count},(_,i)=>a+(i+.52)*w/count);
    const light=grey?0xc1c4c6:stone;
    box(x,plinth+h/2,.036,w,h,.123,0x74787a);
    // The joints expose a continuous dark back panel. Each cassette
    // returns to the window plane at the jambs, head and sill.
    const skin=.344;
    const clad=(x,y,w,h,tint)=>box(x,y,(skin+.083)/2,w,h,skin-.083,tint);
    clad(x,plinth+h-.655,w,1.31,light);
    box(x,plinth+h,.18,w,.081,.429,coal);
    box(x,plinth-.095,.151,w,.192,.383,light);
    overhang(x,plinth-.19,.038,w,.64);
    for(let k=0;k<n;k++){
      const y=roomY(k),mid=plinth+pitch*(k+.5);
      let left=a;
      for(let j=0;j<bays.length;j++){
        const c=bays[j],right=j===bays.length-1?b:(c+bays[j+1])/2;
        const accent=rand(),side=(j+k)%3===1?-1:1;
        const color=rand()>.8?(grey?0xb2b9bd:0xe4e4e2):light;
        const panel=(l,r,tint)=>clad((l+r)/2,mid,r-l-.025,pitch-.028,tint);
        for(const s of [-1,1]){
          const end=c+s*.547;
          const L=s<0?left:end,R=s<0?end:right;
          if(s===side&&accent<.38&&R-L>.67){
            const split=end+s*Math.min(R-L,.892);
            panel(Math.min(split,end),Math.max(split,end),accent<.174?0xe69130:0xb3b6b7);
            if(R-L>.93)panel(s<0?L:split,s<0?split:R,color);
          }else panel(L,R,color);
          box(end,y,.193,.038,2.321,.206,0x45464b);
        }
        clad(c,mid+1.364,1.092,.265,color);
        clad(c,mid-1.31,1.092,.376,color);
        windowBay(c,y,1.074,2.302,.114,Math.floor(rand()*8),rand()<.086);
        box(c,y-1.154,.241,1.098,.068,.254,ink);
        if((j+3*k)%4===1)plane(c-.816,y+.873,skin+.009,.155,.093,coal);
        left=right;
      }
    }
  }
  function commons(a,b,n,wide=true){
    const count=Math.max(1,Math.floor((b-a)/(wide?4.48:3.23))),step=(b-a)/count;
    if(step<1.79)return;
    for(let j=0;j<count;j++){
      const x=a+step*(j+.5),w=Math.min(step-.71,wide?3.41:1.588);
      for(let k=0;k<n;k++){
        const y=roomY(k);
        if(wide){
          windowBay(x-w*.159,y,w*.69,2.277,.042,10+k%2);
          windowBay(x+w*.338,y,w*.3,2.277,.042,(k+j)%7);
        }else windowBay(x,y,w,2.14,.045,8+(k+j)%4);
      }
    }
  }

  // The narrower stair screens are framed in pale GRC. They have
  // continuous vertical mullions and a glass strip between each pair.
  function lantern(a,b,n){
    const count=b-a>5.62?7:4,d=(b-a)/count;
    const colours=[0xd84028,0xe66323,0xf59021,0xf5b337,0xe5bd63,0xe4d5ad,0xe2e1d8];
    const h=pitch*n;
    box((a+b)/2,plinth+h/2,.094,b-a,h,.185,ink);
    for(let i=0;i<count;i++){
      const u=a+(i+.5)*d;
      if(i===0||i===count-1||i===3&&count===7){
        for(let k=0;k<n;k++){
          const y=plinth+pitch*(k+.5);
          plane(u,y,.194,d-.052,pitch-.071,0x7c95a1);
          windowBay(u,y+.28,d-.063,1.084,.214,8+k%2);
          glass(u,y,.245,d-.044,pitch-.042);
        }
      }else for(let k=0;k<n;k++){
        const light=Math.min(6,Math.max(0,Math.floor(k*6.7/n+(i%3-1)*.78)));
        plane(u,plinth+pitch*(k+.5),.192,d-.047,pitch-.046,colours[light]);
      }
      box(u-d*.5,plinth+h/2,.203,.046,h,.083,coal);
    }
    box((a+b)/2,plinth+h+.655,.092,b-a,1.31,.19,stone);
  }
  function courtPanels(a,b,n){
    // Stagger the white-to-grey change at each recess in the courtyards.
    const cols=Math.max(1,Math.round((b-a)/3.075)),d=(b-a)/cols;
    const shades=[0x6a666d,0x837f83,0x9e9a9f,0xbab8bc,0xcecbcd,0xe5e5e4,0xf1f0ee];
    for(let i=0;i<cols;i++){
      const x=a+d*(i+.5);
      for(let k=0;k<n;k++){
        const y=plinth+pitch*(k+.5),v=Math.round(k*6/n);
        for(const s of [-1,1]){
          const j=Math.max(0,Math.min(6,v+((i*7+s+1)%3)-k%2));
          plane(x+d*.25*s,y,.105,d*.5-.019,pitch-.016,shades[j]);
        }
        const wide=i%6===3;
        windowBay(x,y+.069,wide?2.237:.925,wide?1.321:1.495,.122,(i+k)%7,(i+3*k)%17===0);
        if(wide)box(x,y-.061,.215,.06,1.414,.058,ink);
        else plane(x+d*.353,y+.873,.119,.165,.107,coal);
      }
    }
    box((a+b)/2,roof(n)-.664,.083,b-a,1.329,.19,stone);
  }
  function canopy(x,w){
    box(x,3.917,.949,w,.11,2.12,ink);
    box(x,3.978,.93,w-.097,.041,2.021,0xa5b7bb);
    overhang(x,3.844,.196,w,1.25);
    for(const u of [x-w*.404,x+w*.404]){
      rod(u,5.054,.196,u,3.977,1.733,.03,ink);
      box(u,4.974,.164,.096,.391,.173,ink);
    }
  }
  function louvres(a,b,y,h){
    const x=(a+b)/2,w=b-a;
    box(x,y,.137,w,h,.207,0x11141b);
    const n=Math.round(h/.097);
    for(let i=0;i<n;i++)box(x,y-h/2+(i+.5)*h/n,.239,w,.041,.118,coal);
    for(let i=1;i<w/1.7;i++)box(a+i*1.7,y,.295,.046,h,.046,ink);
  }
  function shop(a,b,tile,doors=[],tall=false){
    const w=b-a,x=(a+b)/2,h=tall?4.164:3.176;
    const count=Math.max(2,Math.round(w/1.502)),d=w/count;
    box(x,h/2,.03,w,h,.064,ink);
    if(tile){
      const copies=Math.max(1,Math.round(w/8.4));
      for(let i=0;i<copies;i++)face(a+w*(i+.5)/copies,h*.48,.069,w/copies,h*.926,tile,0xd9d4c9);
    }else{
      solid(sheet,x,h*.48,.072,w,h*.917,1,0x928e89,uni.decals,uni.art.lobby);
    }
    glass(x,h/2,.132,w,h,0x97afbc);
    if(tall){
      plane(x,3.66,.137,w,.941,0x75838f);
      glass(x,3.659,.143,w,.938);
    }
    for(let i=0;i<=count;i++){
      const u=a+i*d;
      box(u,h/2,.171,.064,h,.148,ink);
      if(i===count)break;
      const door=doors.includes(i);
      if(door){
        box(u+d/2,1.32,.164,.065,2.62,.148,ink);
        for(const s of [-1,1])rod(u+d/2+s*.129,.768,.317,u+d/2+s*.129,1.614,.317,.022,metal);
      }
      for(let j=0;j<7;j++)plane(u+d*(j+.5)/7,1.426,.154,.05,.053,0xb6b6af);
    }
    for(const y of [.113,2.643,3.158,...(tall?[h-.017]:[])])box(x,y,.169,w,.078,.148,ink);
    contact(x,.053,0,w,.98);
  }
  function service(w){
    box(w/2,.291,.02,w,.579,.072,coal);
    for(const x of [w*.25,w*.7]){
      windowBay(x,2.16,Math.min(w*.316,3.622),.698,.032,9);
      box(x,2.56,.237,Math.min(w*.316,3.622)+.19,.093,.479,coal);
    }
    if(w<11)return;
    const x=w*.462;
    box(x,1.478,.097,2.441,2.965,.239,ink);
    for(const s of [-1,1]){
      box(x+s*.592,1.458,.241,1.144,2.813,.057,0x46444a);
      box(x+s*.124,1.188,.284,.059,.443,.044,metal);
    }
    box(x-1.749,1.213,.073,.483,.642,.139,0xbb3834);
    louvres(x-1.2,x+1.2,3.386,.72);
  }

  function peach(w,n){
    commons(0,4.36,n);
    panels(4.36,27.57,n,[7.9,12.8,16.15,19.3,22.52,26]);
    lantern(27.57,31.09,n);
    crest(7.006,roof(n));
    for(const x of [2.224,w-2.379])label('CROWN PLACE',x,4.675,.077,3.975,.529);
    windowBay(w-2.35,1.863,3.1,.53,.041,9);
    shop(0,18.71,null,[4,9],true);
    face(3.736,2.121,.248,1.142,1.179,art.let);
    shop(18.71,31.04,art.display[2],[5]);
    louvres(18.66,31.14,3.952,1.542);
    box(23.408,3.858,.324,9.198,.942,.126,0x191b24);
    label('CAFFÈ  NERO',23.349,3.879,.412,5.637,.742,0xf2e9d4,false);
    canopy(29.269,3.64);
    local(19.17,.994,Math.PI/2,()=>{
      box(0,3.213,0,1.022,1.016,.152,ink);
      for(const s of [-1,1])local(0,0,s<0?Math.PI:0,()=>face(0,3.213,.084,.995,.99,art.nero));
      for(const y of [2.933,3.54])box(.596,y,0,.447,.049,.053,ink);
    });
    for(const x of [19.87,22.34,24.81,30.03])cafeTable(model,x,1.144,0,true);
    menuBoard(model,26.37,1.132,-.64,art.nero);
    face(26.876,1.832,.214,.638,.75,art.nero);
  }
  function subway(w,n){
    panels(0,w-4.61,n);
    commons(w-4.61,w,n);
    shop(18.836,w,null,[],true);
    shop(0,18.836,art.display[3],[3,9]);
    face(w-3.327,1.883,.244,1.122,1.18,art.let);
    louvres(0,18.836,4.328,.759);
    box(9.378,3.588,.253,18.873,.893,.192,0x056443);
    for(const x of [3.191,9.442,15.628])face(x,3.59,.361,3.923,.86,art.subway);
    for(const [i,x] of [1.628,10.274,17.23].entries()){
      box(x,1.68,.231,1.181,1.856,.041,0x15533c);
      face(x,1.981,.267,1.13,.277,art.subway);
      face(x,1.456,.268,1.096,.686,art.foods[i]);
    }
    for(let j=0;j<2;j++)local(17.85,1.014,j?Math.PI/2:-Math.PI/2,()=>{
      if(!j)box(0,3.65,0,1.467,.424,.134,0x005731);
      face(0,3.65,.073,1.41,.322,art.subway);
    });
  }
  // Open space between the columns and the back wall is visible through
  // the thin security grille, especially when walking in from Peach Street.
  function recessedBay(w){
    box(w/2,2.259,-2.136,w,4.51,.217,0x333234,brick);
    box(w/2,4.477,-.86,w,.154,2.766,0x6f6b69);
    box(w/2,.014,-1.05,w,.073,2.119,0x918e87);
    for(const x of [.235,w*.5,w-.235]){
      box(x,2.271,.239,.47,4.541,.672,0xdbd9d2);
      box(x,2.214,-1.925,.466,4.427,.419,0x757371);
      obstacle(x,.239,.47,.672,4.546);
    }
    for(let j=0;j<w;j+=.137)box(j,1.871,.073,.022,3.714,.058,0x54565b);
    for(let j=0;j<4;j++)box(w/2,.261+j*1.137,.082,w,.034,.049,metal);
    for(let j=0;j<2;j++){
      const x=(.25+j*.5)*w;
      box(x,4.381,-.61,1.59,.042,.256,0xebebe4);
      box(x,1.714,-1.975,3.49,2.231,.116,0x21272b);
      for(let i=0;i<5;i++)box(x+i*.706-1.412,1.679,-1.881,.038,2.223,.08,metal);
    }
    box(w/2,4.525,.121,w,.105,.439,metal);
    overhang(w/2,4.447,-1.675,w,3.925);
  }
  function brickReturn(w,n){
    for(let i=0;i<4;i++){
      const x=w*[.134,.388,.629,.902][i];
      for(let k=0;k<n;k++){
        const y=roomY(k),pair=i%2===0;
        if(pair)for(const s of [-1,1])windowBay(x+s*.489,y,.941,2.277,.059,(k+i)%6);
        else windowBay(x,y,1.02,2.277,.058,(k+2)%6);
        for(const s of [-1,1])plane(x+s*.258,y+1.335,.104,.167,.074,ink);
      }
    }
    box(w/2,4.675,.09,w,.196,.318,coal);
    recessedBay(w);
  }
  // The same cut letters and blue plaque mark both sides of the drive.
  // The right-hand name faces the lane, the left one faces Brownlow Hill.
  function arrivalName(x,y,w){
    face(x+.03,y-.041,.026,w,w*.48,art.crownName,0x151619);
    face(x,y,.061,w,w*.48,art.crownName,0xf4f3ec);
    box(x,y-.783,.036,.825,.51,.065,metal);
    face(x,y-.783,.071,.814,.498,art.crownNotice);
  }
  function camera(x,y){
    box(x,y,.096,.166,.19,.174,stone);
    post(x,y-.037,.174,.101,.111,stone);
    post(x,y-.096,.174,.072,.062,ink);
    box(x,y-.063,.268,.061,.071,.018,ink);
  }
  function ribbon(x,w,count){
    box(x,1.85,.032,w,.688,.116,ink);
    const d=(w-.068)/count;
    for(let i=0;i<count;i++){
      const u=x+(i-(count-1)/2)*d;
      face(u,1.85,.097,d-.051,.558,art.windows[2],0xa7afb5);
      glass(u,1.85,.102,d-.052,.554,0x93abb6);
    }
    box(x,1.504,.095,w+.048,.067,.183,ink);
  }
  function eastRooms(x,n){
    for(let j=0;j<n;j++){
      const y=3.551+j*pitch;
      for(const s of [-1,1])windowBay(x+s*.505,y,.973,1.98,.055,2+(j%2),j===0||j===3);
      windowBay(x+1.415,y,.781,1.98,.055,j%3);
      box(x+.393,y-1.004,.088,2.86,.081,.213,ink);
    }
  }
  function eastParkingWall(w,n){
    eastRooms(2.08,n+1);
    // Exposed brick plinth below Brownlow Hill pavement level.
    box(w/2,-.474,-.137,w,.97,.269,0x484550,brick);
    // Grey service core and staggered top-hung vents above the cycle doors.
    const a=4.32,b=10.64;
    box((a+b)/2,roof(n)/2,.046,b-a,roof(n),.121,0x53565b);
    for(let k=0;k<=n;k++)for(let j=0;j<5;j++){
      const d=(b-a)/5,x=a+(j+.5)*d;
      const y=k?roomY(k-1):2.408;
      plane(x,y,.118,d-.027,k?pitch-.027:4.812,k>2?0xd6d7d7:j%2?0x989ca2:0x85878d);
      if(k&&j===(k%2?1:3))windowBay(x,y,.98,1.73,.145,k%6,k%2===1);
    }
    for(const [x,h] of [[1.36,1.52],[6.21,2.36]]){
      louvres(x-.85,x+.85,h/2-.42,h+.84);
      box(x,h/2-.42,.317,.051,h+.84,.069,ink);
      box(x,h+.223,.249,.4,.097,.143,stone);
      for(const s of [-1,1])box(x+s*.085,h*.43,.338,.026,.296,.057,metal);
    }
    for(let j=0;j<9;j++){
      const x=12.07+j*2.79;
      for(let k=0;k<n;k++)windowBay(x,roomY(k),1.12,2.15,.046,(j+3*k)%8,(j+k*3)%7===1);
      windowBay(x,3.577,1.12,1.934,.046,2+j%5,j%4===2);
    }
    louvres(10.68,29.36,.689,3.061);
    box(30.86,.76,.14,2.67,3.217,.23,ink);
    louvres(32.29,36.63,.689,3.061);
    panels(36.7,57.013,n,null,true);
    lantern(57.013,w,n);chathamLobby(w);
    for(let j=0;j<4;j++)windowBay(39.2+4.76*j,2.16,3.48,.694,.05,9);
  }
  function west(i,w,n){
    if(i===0)return peach(w,n);
    if(i===1)return subway(w,n);
    if(i===3){
      lantern(0,w,n);shop(0,w,null,[1]);canopy(w/2,w);return;
    }
    if(i===5){
      // Long frosted windows wrap the corner above the parked scooters.
      commons(0,2.51,n,false);panels(2.51,w-3.527,n);commons(w-3.527,w,n,false);
      ribbon(2.191,4.38,3);ribbon(5.871,1.212,1);ribbon(11.68,4.353,3);
      for(const x of [4.821,6.939,8.421])louvres(x-.144,x+.144,1.936,.291);
      camera(.498,3.686);
      shop(w*.534,w,art.display[2],[4],true);
      crest(4.82,roof(n));return;
    }
    if(i===6){
      ribbon(w-1.83,3.66,2);
      arrivalName(w-1.73,3.43,2.62);
      const x=1.26;
      box(x,(roof(n)+plinth)/2,.028,1.06,roof(n)-plinth,.112,ink);
      for(let k=0;k<n;k++)windowBay(x,roomY(k),.985,2.83,.099,k%5);
      box(w-1.46,4.135,.16,.461,.135,.32,ink);
      return;
    }
    if(i===12&&n===6){
      panels(0,w,n);shop(0,w,art.foyer,[2],true);
      for(let j=0;j<6;j++)box(w/2,4.392,.29+j*.25,w,.072,.133,ink);
      for(let i=0;i<=8;i++){
        const x=.09+i*(w-.18)/8;
        rod(x,5.127,.162,x,4.427,1.589,.025,ink);
        box(x,4.347,.826,.064,.088,1.62,ink);
      }
      return;
    }
    if(i===12&&n===8)return tower.east(w,n);
    if(i===13)return n===8?tower.front(w,n):brickReturn(w,n);
    if(i===14){
      // The end wall beside the Peach Street gate is mainly dark brick.
      // One vertical strip of glazing runs up the stair core.
      const u=w*.628,H=roof(n);
      box(u,(plinth+H)/2,.042,1.089,H-plinth,.099,ink);
      for(let k=0;k<n;k++)windowBay(u,roomY(k),.937,2.259,.106,8+k%4);
      recessedBay(w);
      return;
    }
    if(i===16){
      if(n===8){
        tower.screen(w,n,'court');
        box(.566,(roof(n)+plinth)/2,.208,1.127,roof(n)-plinth,.144,ink);
        for(let k=0;k<n;k++)windowBay(.568,roomY(k),.974,1.548,.288,k%6);
        shop(1.98,w,null,[2],true);
        louvres(2.03,4.692,1.791,2.032);
      }else{
        courtPanels(0,w,n);
        louvres(w-4.355,w-.81,1.125,2.16);
        windowBay(4.88,2.13,3.485,.711,.065,9);
      }
      return;
    }
    if(i===17||i===18){
      courtPanels(0,w,n);service(w);
      if(i===17){
        shop(2.3,12.6,art.foyer,[2],true);
        const x=w*.682;
        for(let k=0;k<n;k++){
          const y=roomY(k);
          box(x,y,.225,3.043,2.314,.355,coal);
          for(const s of [-1,1])windowBay(x+s*.713,y,1.354,2.097,.411,k%3+1);
          box(x,y-1.077,.489,3.256,.147,.83,ink);
          for(const sign of [-1,1])box(x+sign*1.481,y-.689,.763,.058,.86,.061,ink);
          box(x,y-.251,.762,3.063,.051,.063,ink);
        }
      }
      return;
    }
    if(i===19){
      lantern(0,4.113,n);panels(4.113,w,n);
      canopy(2.03,4.18);shop(0,4.139,null,[1]);return;
    }
    if(w<2.98)return;
    if(i===12||i===15)panels(0,w,n);
    else commons(0,w,n);
    if(w>4.76)service(w);
  }
  // At the end of the east block, put the door at the open end of
  // the canopy. The southern lights look out over the angled flower bed.
  function chathamLobby(w){
    const x=w-6.38;
    canopy(w-4.33,8.47);
    box(w-4.4,1.901,.047,8.8,3.803,.12,ink);
    for(const u of [w-6.55,w-2.25])face(u,1.823,.119,4.292,3.485,art.foyer,0x9dabb9);
    glass(w-4.4,1.856,.164,8.67,3.514,0x88a3af);
    for(const u of [-2.34,-1.04,0,1.04,2.36,3.68,5,6.32])
      box(x+u,1.886,.206,.079,3.737,.148,ink);
    for(const y of [.13,2.513,3.661])box(w-4.4,y,.219,8.748,.105,.124,ink);
    for(let i=0;i<61;i++)box(w-8.7+i*.143,1.391,.191,.046,.052,.014,stone);
    for(const sign of [-1,1]){
      const u=x+sign*.145;
      rod(u,.829,.352,u,1.532,.352,.023,metal);
      for(const y of [.882,1.479])rod(u,y,.181,u,y,.352,.016,metal);
      box(x+sign*.528,.261,.23,.96,.168,.048,coal);
    }
    box(x,2.591,.299,.753,.128,.105,coal);
    box(x-1.048,1.17,.326,.148,.229,.092,ink);
    box(x-1.048,1.239,.374,.094,.043,.012,0x88c3ac);
    box(x,.058,.96,2.36,.025,1.447,coal);
    for(let j=0;j<=6;j++){
      const u=w-8.48+j*1.38;
      box(u,4.014,.951,.055,.079,2.092,coal);
      if(j%2===1)post(u,3.852,1.176,.121,.031,0xffefcd);
    }
    contact(w-4.4,.073,.19,8.871,1.697);
  }
  function middle(i,w,n){
    if(i===1&&n===6){
      panels(0,4.96,n);lantern(4.96,10.87,n);
      for(let k=0;k<n;k++)windowBay(14.217,roomY(k),2.588,.884,.046,9);
      lantern(17.525,w,n);service(w);return;
    }
    if(i===13){
      if(n===7){
        commons(0,3.9,n,false);
        lantern(5.74,11.932,n);
        panels(11.932,w,n);
        box(4.82,(plinth+roof(n))/2,.158,1.87,roof(n)-plinth,.137,stone);
        box(8.54,plinth-.13,.116,9.58,.243,.252,stone);
        windowBay(2.25,1.564,1.186,1.796,.074,9);
        for(let j=0;j<4;j++)windowBay(4.91+2.884*j,.86,1.844,.696,.055,8);
      }else{
        courtPanels(0,w-3.62,n);commons(w-3.62,w,n,false);
        shop(0,w-3.61,art.foyer,[],true);
      }
      return;
    }
    if(i===14){
      eastParkingWall(w,n);return;
    }
    if(i===15){
      arrivalName(w-1.33,3.487,1.814);
      for(let k=0;k<=n;k++)windowBay(.799,3.551+k*pitch,1.366,2.057,.051,k%4,k===2);
      return;
    }
    if(w<3)return;
    if([5,6,7].includes(i)){
      courtPanels(0,w,n);
      if(i===7){
        const count=Math.round(w/3.075);
        for(let j=0;j<count;j++){
          const d=w/count,x=(j+.5)*d;
          for(const s of [-1,1]){
            const c=[0x787578,0x696569,0x868388][(j+s+1)%3];
            plane(x+d*.25*s,2.402,.111,d*.5-.019,4.815,c);
          }
          if(j!==0)windowBay(x,2.356,.932,1.513,.137,j%6);
        }
        return;
      }
    }else commons(0,w,n);
    if(w>6.21)service(w);
  }
  function loadingScreen(w){
    // The long screened opening beside the loading bay is framed
    // separately from the dark brick return at the corner.
    box(w/2,2.321,.034,w,4.638,.099,ink);
    const edge=.48,span=w-2*edge,bays=Math.round(span/1.61);
    for(let i=0;i<bays;i++){
      const x=edge+span*(i+.5)/bays;
      windowBay(x,2.499,span/bays-.049,3.41,.102,1+i%5);
      box(x-span/bays*.5,2.481,.293,.069,3.524,.118,coal);
    }
    // Fine vertical outer screen over recessed louvres. Deep silver
    // jambs and the dark projecting head frame the whole opening.
    for(let j=0;j<22;j++)box(w/2,.873+j*.153,.277,span,.046,.107,0x373b40);
    const fins=Math.floor(span/.128);
    for(let j=1;j<fins;j++){
      const x=edge+span*j/fins;
      box(x,2.416,.409,.043,3.651,.109,0x72797d);
    }
    for(let i=1;i<bays;i++)box(edge+i*span/bays,2.419,.459,.061,3.674,.147,0x34383c);
    for(const x of [edge-.099,w-edge+.099])box(x,2.389,.329,.206,4.041,.654,metal);
    for(const y of [.55,4.372])box(w/2,y,.324,span,.194,.658,0xb3b5b3);
    box(w/2,4.535,.348,w,.259,.762,0x48484b);
    box(w/2,4.671,.632,w,.053,.286,0x878a8b);
    box(w/2,2.18,.492,span,.053,.067,0x444a4b);
  }
  function grove(i,w,n){
    // Build the two faces of the high corner together once both wall
    // directions are available. Leave the brick plinth continuous below.
    if((i===0||i===1)&&n===9)return;
    if(i===0){
      const end=w-4.32;
      panels(0,end,n);
      loadingScreen(end);
      commons(end,w,n);
      louvres(end+.92,w-.92,2.067,2.861);
      return;
    }
    if(w<2.63)return;
    if(i===8){
      // The white south wing folds back to the pavement. Its narrower
      // stair screen repeats the glazing detail from the tall corner.
      panels(0,3.988,n);east.stair(3.988,9.944,n);panels(9.944,w,n);
      box(6.966,roof(n)-.655,.154,5.956,1.31,.38,stone);
      service(w);return;
    }
    if(i===5)commons(0,w,n);
    else if(i===7||i===3)panels(0,w,n);
    else if(i===14||i===9)lantern(0,w,n);
    else if(i===17||i===10||i===11||i===12)courtPanels(0,w,n);
    else commons(0,w,n,false);
    if(w>6.74)service(w);
  }
  // Low plant screens and paired ventilation boxes sit behind the parapets.
  // The height of each run follows the roof directly under it.
  function plant(w,h){
    const x=w/2,z=-4.24;
    box(x,h+.089,z,5.52,.177,2.96,0x737274);
    box(x-.77,h+.621,z,3.59,1.042,1.944,0x969795);
    box(x-.77,h+1.171,z,3.765,.097,2.107,0xdad9d3);
    for(const s of [-1,1]){
      for(let j=0;j<8;j++)box(x-.77,h+.236+j*.116,z+s*.994,3.311,.064,.062,0x686768);
      post(x+s*.82-.77,h+1.254,z,.603,.106,coal);
      post(x+s*.82-.77,h+1.283,z,.499,.104,metal);
      for(let j=-2;j<=2;j++)box(x+s*.82-.77,h+1.347,z+j*.139,.764,.026,.046,coal);
      box(x+1.837,h+.563,z+.611*s,1.309,.778,.956,0xc4c5c1);
      box(x+1.837,h+.974,z+.611*s,1.364,.061,1.018,0xededeb);
    }
    box(x,h+.157,z-1.895,w-3.42,.301,.413,0x878c8d);
  }
  for(const [index,id] of crownIds.entries()){
    const b=data.buildings.find(b=>b.id===id),ring=toPts(b.rings[0]);
    const {top,base,upper,walls,returns}=crownPlan(index,ring);
    buildings.records.find(k=>k.id===id).top=top;
    orient(world);
    slab(ring,base,.183,0xa6a6a3);
    if(upper.length){
      slab(upper,top,.189,0xb0b0a9);
      for(const [a,b] of returns){
        const close=line(a,b);
        orient(close);
        box(close.len/2,(base+top)/2,0,close.len,top-base,.146,masonry,brick);
        box(close.len/2,top,0,close.len,.102,.346,coal);
      }
    }
    for(const {frame,i,rows:n} of walls){
      const w=frame.len,h=roof(n);
      orient(frame);
      const sill=index===0&&n===6&&(i===13||i===14)?4.46:0;
      const entrance=index===0&&(i===5||i===6||i===7||i===8)||index===1&&(i===14||i===15);
      const wallTone=index===2?0x48454c:entrance?0x484550:masonry;
      box(w/2,(h+sill)/2,-.114,w+.008,h-sill,.228,wallTone,brick);
      box(w/2,h,-.015,w+.056,.116,.466,metal);
      box(w/2,.118,.016,w,.225,.069,coal);
      if(blocks[index].plant.includes(i)&&w>13.5)plant(w,h);
      if(index===0)west(i,w,n);
      if(index===1)middle(i,w,n);
      if(index===2)grove(i,w,n);
      if(index===3){
        tower.screen(w,n,'garden');
        if(i===0){
          box(w/2,2.33,.08,w,4.66,.159,ink);
          overhang(w/2,4.61,.182,w,1.45);
        }else if(i===1||i===2)shop(0,w,art.foyer,[2],true);
        else service(w);
      }
    }
    if(index===2){
      const high=i=>walls.find(w=>w.i===i&&w.rows===blocks[index].high).frame;
      east.corner(high(0),high(1),blocks[index].high);
    }
    finish('Crown Place · '+blocks[index].name);
  }
  const stencil=crownGardens(T,model,mats,uni,roof);
  robinson(T,model,mats,stencil,toPts(data.buildings.find(b=>b.id===serviceId).rings[0]));
  donnan(T,model,mats);
  return root;
}
