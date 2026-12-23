import {exterior} from './exterior.js';
import {terraceArt} from './terrace-art.js';
import {elevations,westReturn,entrances,doors,school,arts,stairY,treads,stepPitch,flagsY} from './terrace-plan.js';
import {terraceRoofs} from './terrace-roofs.js';
import {terraceShelter} from './terrace-shelter.js';

const cream=0xefe7d4,stone=0xd6cbb5,white=0xf4f1e7,iron=0x24252a,shale=0x494847;
const bronze=0xb29359,black=0x18191c,pi=Math.PI;
export function northTerrace(T,buildings){
  const mat=terraceArt(T),m=exterior(T,buildings,mat);
  const {brick,art,fret}=mat;
  const {orient,local,overhang,contact,box,rod,post,face,solid,profile,obstacle,finish}=m;
  const wall=new T.PlaneGeometry(),horizontal=wall.clone().rotateX(-pi/2);
  const button=new T.SphereGeometry(1,10,7),column=new T.CylinderGeometry(.81,1,1,28);
  function brickwork(a,b,low,high,z=0,tint=0xffffff){
    const w=b-a,h=high-low;
    solid(wall,(a+b)*.5,(high+low)*.5,z,w,h,1,tint,brick,[a/5.42,low/4.89,w/5.42,h/4.89]);
  }
  // Split the wall around every reveal. The brick courses keep their
  // original coordinates across the openings, including the blind bay.
  function elevation({axis,a,b,top,depth,bays,entrances:nums=[],blind,oriel},index){
    orient(axis);
    const tint=[0xf1e9de,0xfff8ee,0xf4ebe6,0xece9df,0xfff4ed,0xf6ece9,0xf3ecdd][index];
    local(0,depth,0,()=>{
      const wallAt=(p,q,l,h)=>brickwork(p,q,l,h,0,tint);
      for(const [j,x] of bays.entries()){
        const l=j?(x+bays[j-1])/2:a,r=j+1<bays.length?(x+bays[j+1])/2:b;
        const num=nums[j],blank=j===blind,wide=num===19;
        let base=0;
        for(const [k,[lo,hi,width]] of [[.07,1.06,1.19],[2.19,5.04,1.31],
          [5.98,9.16,wide?1.73:1.377],[10.67,12.69,1.274]].entries()){
          if(num&&k===0)continue;
          const door=num&&k===1,w=door?(num===19?2.11:1.62):width;
          const y=door?0:lo;
          wallAt(l,r,base,y);
          wallAt(l,x-w/2,y,hi);wallAt(x+w/2,r,y,hi);
          if(blank)brickwork(x-w/2,x+w/2,y,hi,-.105,0xb6b3af);
          else if(!door){
            const variant=index===1&&k===1?[0,0,1,0,2,11,0,6,5,13,15,1][j]:
              (j*7+index*5+k*3)%15;
            window(x,y,hi,w,k,variant,wide,oriel);
          }
          if(!door){
            for(const s of [-1,1])box(x+s*(w/2-.011),(y+hi)/2,-.114,.024,hi-y,.23,0x6b5043);
            box(x,hi-.008,-.115,w,.026,.24,0x746555);
          }
          if(k>0&&!door){
            const h=k===3?.316:.376;
            profile([[x-w/2-.013,hi],[x+w/2+.013,hi],[x+w/2+.167,hi+h],[x-w/2-.167,hi+h]],-.01,.073,cream);
            box(x,hi-.016,.014,w+.047,.041,.115,stone);
            box(x,y-.079,.008,w+.169,.156,.372,cream);
            box(x,y-.163,.102,w+.109,.024,.09,0x837260);
            overhang(x,y-.144,.009,w+.161,.27);
            if(k===1)face(x,1.823,.012,.303,.147,art.air);
            if(k===3)face(x-.79,10.078,.013,.232,.109,art.air);
          }
          base=hi;
        }
        wallAt(l,r,base,top-.65);
        if(!num)box((l+r)/2,1.306,.041,r-l,.489,.132,cream);
      }
      const len=b-a,mid=(a+b)/2;
      for(const [y,h,d,col] of [[5.866,.161,.289,cream],[5.765,.046,.214,stone],[10.592,.143,.238,cream],
        [top-1.35,.062,.234,stone],[top-1.145,.356,.248,cream],[top-.949,.067,.343,stone],
        [top-.858,.131,.582,cream],[top-.777,.042,.667,stone]])
        box(mid,y,.002,len+.021,h,d,col);
      for(const [y,h] of [[top-1.36,.53],[10.537,.198],[5.81,.429],[1.108,.43]])overhang(mid,y,.008,len,h);
      // Standing-seam metal coping over the masonry blocking course.
      box(mid,top-.406,-.096,len,.785,.413,0x757b80);
      for(let j=0;j<=len/.644;j++)box(a+j*.644,top-.382,.122,.023,.712,.045,0x565e65);
      box(mid,top-.013,-.082,len+.03,.069,.506,0x555e67);
      if(depth>0)for(const x of [a,b])box(x,top/2,-depth*.58,.021,top,depth*1.22,0x745342);
      if(index===0||index===6){
        const x=index===0?.963:b-1.397;
        box(x,5.427,.043,1.47,.477,.101,0xaca496);
        face(x,5.427,.097,1.451,.46,art.street);
      }
    });
  }
  function window(x,lo,hi,w,k,v,wide,oriel){
    const h=hi-lo,y=(hi+lo)/2;
    if(!k){
      face(x,y,-.19,w,h,art.pane2,0x455065);
      for(let i=-4;i<=4;i++)box(x+i*w/10,y,-.047,.025,h,.035,0xbdb9ab);
      box(x,y,-.048,w,.04,.055,stone);
      box(x,lo,-.1,w,.063,.246,shale);
      return;
    }
    // Two separately seated sashes with a thicker meeting rail.
    overhang(x,hi-.053,-.064,w-.116,.37);
    // From the street up, the lower sashes have two, three and two rows.
    const count=k===3?3:k===1?4:5;
    const split=lo+(k===2?3:2)*h/count;
    for(const s of [-1,1]){
      box(x+s*(w/2-.042),y,-.133,.084,h,.121,white);
      box(x+s*(w/2-.039),y,-.069,.03,h,.016,stone);
    }
    for(const t of [lo+.04,hi-.04])box(x,t,-.148,w,.08,.149,cream);
    for(const upper of [false,true]){
      const p=upper?split:lo+.064,q=upper?hi-.049:split;
      const z=upper?-.125:-.177;
      const tile=art['pane'+v];
      const region=[tile[0],tile[1]+tile[3]*(p-lo)/h,tile[2],tile[3]*(q-p)/h];
      solid(wall,x,(p+q)/2,z,w-.113,q-p,1,0xffffff,mat.decals,region);
      const n=wide||oriel?2:3;
      for(let i=1;i<n;i++)box(x+(i/n-.5)*(w-.147),(p+q)/2,z+.023,.023,q-p,.036,white);
    }
    for(let i=1;i<count;i++){
      const a=lo+i*h/count,meet=Math.abs(a-split)<.01;
      box(x,a,meet?-.112:a>split?-.103:-.154,w-.14,meet?.068:.023,meet?.12:.032,white);
    }
    if(wide&&k===2){
      for(const s of [-1,1]){
        box(x+s*1.035,y,.12,.275,h+.12,.386,cream);
        box(x+s*1.038,hi,.203,.435,.41,.493,stone);
        post(x+s*1.031,hi-.216,.209,.239,.128,cream);
        m.piece(x+s*.65,hi+.985,.282,1.419,.136,.39,cream,-s*.36);
      }
      box(x,hi+.447,.141,2.682,.389,.727,cream);
    }
  }

  function downpipe(x,y,z){
    post(x,y/2,z,.064,y,iron);
    for(let j=.589;j<y;j+=2.49){
      box(x,j,z*.49,.24,.06,z,iron);
      post(x,j,z,.084,.086,black);
    }
    post(x,.57,z,.088,1.07,iron);
    box(x,y-.17,z,.323,.278,.315,iron);
    box(x,y-.019,z,.384,.061,.354,shale);
  }
  for(const [i,section] of [...elevations,westReturn].entries())elevation(section,i);
  orient(school);downpipe(9.98,13.654,.31);
  orient(arts);
  for(const x of [.072,16.457,33.816,52.43])downpipe(x,13.749,.349);
  orient(westReturn.axis);downpipe(18.48,13.65,.172);
  finish('Abercromby Square · recessed sashes and stone dressings',210);

  // Continuous white balconies with openwork borders. Model the bars and
  // their collars in relief and cut the fine fret out of a repeating strip.
  function balcony(a,b,z,y,extension=.917){
    const w=b-a,x=(a+b)/2;
    solid(horizontal,x,y-.008,z+extension/2,w,1,extension,0xded4bc,mat.grating,[0,0,w/.768,1]);
    const beam=0xe2dac6;
    box(x,y-.118,z+.18,w+.08,.176,.43,stone);
    box(x,y-.014,z+extension,w,.062,.084,beam);
    for(let i=0;i<w/.92;i++){
      const u=a+.12+.92*i;
      box(u,y-.036,z+extension/2,.04,.089,extension,stone);
      rod(u,y-.176,z+.297,u,y-.049,z+extension-.071,.022,stone);
    }
    const edge=(w)=>{
      for(const h of [.105,.969])solid(wall,0,y+h,0,w,.152,1,cream,fret,[0,0,w/2.432,1]);
      for(const h of [.023,.185, .886,1.06])box(0,y+h,0,w,.029,.042,cream);
      const n=Math.ceil(w/.121);
      for(let j=0;j<=n;j++){
        const u=w*(j/n-.5),thick=j%14===0||j===n;
        box(u,y+.531,0,thick?.045:.019,thick?1.06:.716,.029,cream);
        box(u,y+.535,0,.034,.059,.039,cream);
      }
    };
    local(x,z+extension,0,()=>edge(w));
    for(const u of [a,b])local(u,z+extension/2,pi/2,()=>edge(extension));
    for(let u=a+.81;u<b;u+=2.65)rod(u,y+.186,z+extension-.426,u,y+.78,z+extension-.02,.016,cream);
  }
  orient(school);balcony(10.36,school.len-.28,0,6.024);
  orient(arts);
  balcony(.97,7.37,.205,6.281);balcony(10.36,15.64,.205,6.281);
  balcony(7.38,10.35,1.08,6.281,1.15);
  balcony(16.99,33.35,0,6.024);
  balcony(34.8,41.61,.172,6.141);balcony(44.81,52.1,.172,6.141);
  // The final pair of bays projects from the east end of the row.
  for(const y of [3.62,7.51]){
    for(const x of [54.12,57.1,60.12])box(x,y,.552,.359,3.5,1.144,cream);
    for(const x of [55.62,58.59])local(x,1.02,0,()=>window(0,y-1.572,y+1.57,1.93,1,4,false,true));
    box(57.13,y+1.708,.591,6.729,.263,1.44,cream);
    box(57.13,y-1.732,.577,6.62,.195,1.34,stone);
  }
  box(57.13,9.575,.618,6.84,.184,1.521,stone);
  finish('Abercromby Square · Greek-key balconies',147);

  function doorcase({number,half,run}){
    const porch=number<24,y=stairY(treads),w=number===19?1.78:1.497;
    const lintel=porch?4.091:3.723;
    // Stone flights darkened towards the ground. The top flag extends
    // inside the reveals, up to the bottom of the timber door.
    for(let j=0;j<treads;j++){
      const end=run-j*stepPitch,h=stairY(j+1),start=j===treads-1?-.15:end-stepPitch;
      box(0,h/2-.031,(start+end)/2,2*half,h-.062,end-start,0x655f53);
      box(0,h-.033,(start+end)/2,2*half+.02,.066,end-start+.021,j===4?stone:0x9e9685);
      box(0,h-.067,end+.012,2*half,.029,.031,j===4?cream:0x777267);
    }
    box(0,(lintel+y)/2,-.082,w,lintel-y,.168,black);
    for(const s of [-1,1]){
      const x=w*.227*s;
      for(const [p,q] of [[.15,.375],[.47,.755],[.803,.943]]){
        const h=(q-p)*(lintel-y),cy=y+(p+q)/2*(lintel-y);
        box(x,cy,.016,w*.375,h,.051,0x393738);
        box(x,cy,.047,w*.345,h-.052,.044,0x111316);
        box(x,cy,.063,w*.307,h-.117,.041,0x212225);
        box(x,cy,.092,w*.27,h-.16,.025,0x19191b);
      }
      box(x,y+.193,.011,.412,.038,.029,iron);
      box(s*(w/2+.046),2.58,.031,.123,3.55,.222,white);
    }
    const mid=y+(lintel-y)*.419;
    box(.339,mid,.023,.374,.146,.052,bronze);
    box(.339,mid,.054,.31,.085,.025,0x776442);
    box(.339,mid+.014,.066,.254,.027,.019,black);
    for(const x of [-.526,-.314]){
      solid(button,x,mid,.053,.067,.071,.072,x<-.4?0xada692:bronze);
      solid(button,x,mid,.108,.044,.047,.053,x<-.4?0xc5c1bb:0xa8814d);
    }
    const transom=porch?4.831:4.532;
    box(0,lintel,.05,w+.25,.142,.242,cream);
    box(0,lintel+.077,.098,w+.21,.061,.159,white);
    face(0,(transom+lintel)/2+.031,-.049,w+.012,transom-lintel,number===25?art.transom:art.pane2);
    overhang(0,transom,.011,w,.18);
    overhang(0,lintel,.129,w,.272);
    contact(0,y+.009,.012,w,.448);
    for(const s of [-1,1]){
      box(s*(w/2+.059),transom-.38,.016,.131,.88,.15,white);
      if(number===19){
        box(s*1.091,2.84,.099,.266,3.91,.137,white);
        face(s*1.071,2.85,.178,.198,3.72,art.pane4);
      }
    }
    box(0,transom,.128,w+.317,.146,.491,stone);
    box(0,4.98,.004,2.194,.236,.151,cream);
    if(number===25){
      box(1.742,2.449,.06,.636,1.177,.108,0x36393f);
      face(1.742,2.449,.119,.621,1.164,art.plaque);
      box(-1.04,2.196,.615,.093,.123,.048,0x373332);
    }
    if(porch){
      box(-1.319,2.368,.39,.419,.763,.054,shale);
      face(-1.319,2.368,.421,.41,.752,art.artsPlaque);
    }
    if(!porch){
      for(const s of [-1,1]){
        const x=1.076*s;
        box(x,2.615,.265,.428,3.79,.621,cream);
        box(x,1.014,.273,.472,.488,.673,stone);
        for(const [h,r] of [[4.32,.48],[4.402,.534],[4.493,.586]])box(x,h,.269,r,.083,r+.218,cream);
        face(x,5.021,.614,.284,.281,art.rosette);
      }
      box(0,4.832,.249,2.638,.648,.662,cream);
      overhang(0,5.134,.589,2.627,.222);
      for(const [h,w,d] of [[4.818,2.733,.727],[5.183,2.813,.848],[5.274,2.994,.979],[5.373,3.092,1.067]])
        box(0,h,d*.34,w,.091,d,cream);
      overhang(0,5.364,.853,2.875,.134);
    }else{
      // Fluted Greek Doric porch at 23 and smooth columns at 19.
      const doric=number===23;
      for(const s of [-1,1]){
        const x=s*(doric?1.201:1.286);
        box(x,2.767,.111,.544,4.304,.517,cream);
        box(x,.558,1.895,.693,1.102,.686,0x323237);
        solid(column,x,3.042,1.892,.286,3.909,.286,cream);
        if(doric)for(let j=0;j<20;j++){
          const a=j*pi/10;
          rod(x+.287*Math.cos(a),1.124,1.892+.287*Math.sin(a),
            x+.234*Math.cos(a),4.96,1.892+.234*Math.sin(a),.02,cream);
        }
        for(const [h,r] of [[1.149,.335],[1.231,.309],[4.862,.274],[4.973,.31]])post(x,h,1.892,r,.103,stone);
        box(x,5.038,1.892,.692,.115,.713,cream);
        obstacle(x,1.89,.68,.704,5.1);
      }
      box(0,5.517,1.052,3.118,.914,2.349,cream);
      overhang(0,5.864,2.234,3.118,.432);
      for(const [h,w,d] of [[5.386,3.166,2.271],[5.932,3.247,2.336],[6.019,3.434,2.431],[6.131,3.598,2.522]])
        box(0,h,d*.461,w,.138,d,cream);
      if(doric)for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)box(.626*i+.077*j,5.682,2.248,.047,.436,.061,stone);
    }
    contact(0,flagsY+.01,run,2*half,.273);
    obstacle(0,.066,w+.167,.156,4.24);
    // Raking handrails and their returns to the iron area railings.
    for(const s of [-1,1]){
      const u=s*(half-.047);
      for(const d of [.117,.676])post(u,1.36,d,.026,.987,iron);
      rod(u,1.836,.091,u,1.836,.68,.032,iron);
      rod(u,1.836,.68,u,1.144,run,.032,iron);
      for(let j=0;j<11;j++){
        const t=j/10,z=run+t*(.68-run),top=1.144+.692*t;
        post(u,top/2,z,.018,top+.168,iron);post(u,top+.07,z,.027,.077,iron);
      }
      obstacle(u,run*.5,.083,run,1.836);
    }
  }
  for(const e of entrances){
    orient(e.axis);local(e.x,e.depth,0,()=>doorcase(e));
  }
  function rail(a,b,d,height=1.29,base=.204){
    const len=b-a,x=(a+b)/2,n=Math.round(len/.151);
    if(base){
      box(x,base*.5+.025,d,len,base,.194,0x424144);
      contact(x,flagsY+.014,d+.091,len,.23);
    }
    for(const h of [height-.161,base+.064])box(x,h,d,len,.042,.041,iron);
    for(let i=0;i<=n;i++){
      const u=a+i*len/n,r=i%12&&i<n?.022:.043;
      box(u,(height+base)/2,d,r,height-base,r,iron);
      box(u,height-.024,d,r*1.6,.049,r*1.6,iron);
    }
    obstacle(x,d,len,.159,height);
  }
  function areas(a,b,d,gates){
    // A dark floor below the bars, basement gates and the first visible
    // treads of the descending stairs. Gate leaves stay closed.
    box((a+b)/2,.046,d/2,b-a,.02,d,0x4d4a46);
    contact((a+b)/2,.065,0,b-a,d);
    let u=a;
    for(const x of gates){
      rail(u,x-1.11,d);
      rail(x-1.11,x+1.11,d,1.219,0);
      for(const s of [-1,1]){
        const t=x+s*1.086;
        post(t,.712,d,.056,1.371,black);
        post(t,1.422,d,.073,.064,iron);
        box(t,.485,d/2,.079,.931,d,shale);
        rod(t,1.167,d,t,.393,.215,.027,iron);
      }
      for(let i=0;i<6;i++)box(x,.072,d-.169-i*.204,2,.039,.114,0x272628);
      box(x,.77,d,.06,.701,.068,iron);box(x-.095,1.04,d+.037,.202,.052,.073,iron);
      u=x+1.11;
    }
    rail(u,b,d);
  }
  orient(school);
  areas(0,doors[0]-1.13,1.73,[]);
  areas(doors[0]+1.13,doors[1]-1.13,1.73,[19.32]);
  areas(doors[1]+1.13,school.len,1.73,[36.19]);
  orient(arts);
  areas(0,7.354,1.73,[2.18]);areas(10.37,41.59,1.73,[26.86]);
  areas(44.75,arts.len,1.73,[49.77]);
  // The University Place return includes the small set-back lawn.
  orient(westReturn.axis);
  const end=westReturn.b+1.58;
  areas(westReturn.b-2.94,end,1.79,[]);
  local(end,1.79,pi/2,()=>rail(0,1.79,0));
  finish('Abercromby Square · doorcases, steps and area railings',140);
  terraceRoofs(T,m,mat);
  terraceShelter(T,m,mat);
  return m.root;
}
