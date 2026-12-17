import {line,exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {west, passage, bridge} from './alsop-passage.js';

// Only the first floor joins the two wings across the covered footway.
const L=west.len,back=[[-1.94,-16.4],[-5.46,-46.28],[32.45,-45.28],
  [31.12,-36.3],[27.7,-36.52],[26.64,-15.13]];
const south=[[47.59,-14.64],[L,0],[bridge.right,0],[bridge.right,-14.8]];
const north=[[bridge.left,-15.13],[bridge.left,0],[3.36,0],[3.36,-16.4],...back];
export const alsopGround=[north,south].map(r=>r.flatMap(p=>west.xy(...p)));

export default function alsop(T,buildings){
  const materials=campusArt(T),{art,brick}=materials;
  const model=exterior(T,buildings,materials);
  const {root,orient,local,box,face,overhang,contact,slab,label,rod,glass,obstacle,finish,profile,solid}=model;
  const pi=Math.PI,white=0xf8f5ee,wall=0xf3f3ef,trim=0x29292a,
    navy=0x1a3180,base=0x403f40,alum=0x969b9b,soot=0x202529;
  orient(west);
  const sash=new T.PlaneGeometry(),tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.48);
  // The high blank parapet and a single continuous corner oriel sit over
  // the sheltered shopping frontage. The glass crosses the pier line.
  function upper(w,from,to,corner){
    const end=corner?w-1.5:w;
    for(const [y,h] of [[3.825,1.01],[7.785,1.51]]){
      box(w/2,y,-.13,w,h,.274,wall);
      box(w/2,y+h/2,-.035,w,.032,.078,0xbab6ac);
    }
    box(w/2,8.565,-.12,w+.024,.09,.303,base);
    const n=corner?5:8,span=end/n;
    for(let i=0;i<n;i++){
      const x=(i+.5)*span+(corner?w-end:0),width=span-.29;
      for(const y of [4.585,6.765]){
        box(x,y,-.104,width,.546,.109,trim);
        const open=y>6&&(corner?i===3:i===4);
        for(const sign of [-1,1]){
          const mid=x+sign*width*.247;
          if(!open)face(mid,y,-.04,width*.476,.441,art.blinds[(i+1)%4],0xd0dedc);
          else{
            solid(sash,mid,y+.016,.095,width*.476,.47,1,0xbccdc8,materials.decals,art.blinds[3],tilt);
            for(const s of [-1,1]){
              const edge=mid+s*width*.24;
              rod(edge,y+.23,-.016,edge,y-.197,.206,.023,trim);
            }
            box(mid,y-.19,.207,width*.49,.052,.046,trim);
          }
        }
      }
      if(x>to){
        box(x,5.675,-.08,width,1.721,.08,trim);
        for(const t of [-1,1])face(x+width*t*.245,5.675,-.028,width*.47,1.604,art.blinds[1]);
      }
      for(const s of [-1,1]){
        const xx=x+s*(width+.146)/2;
        box(xx,5.68,-.115,.147,2.72,.23,wall);
      }
    }
    if(corner)box((w-end)/2,5.68,-.115,w-end,2.72,.23,wall);
    // Only close the free end of each projecting window. Both runs meet
    // at one slender corner mullion, clear of the backing and side reveals.
    const len=to-from,centre=(from+to)/2,count=corner?10:12;
    const panels=corner?[3,2,1,0,4,0,2,1,2,0]:[0,1,2,3,1,0,2,0,1,4,0,1];
    box(centre+(corner?-.16:.16),5.63,.009,len-.32,1.624,.162,trim);
    for(let j=0;j<count;j++){
      const x=from+(j+.5)*len/count;
      face(x,5.63,.304,len/count-.026,1.532,art.blinds[panels[j]]);
      if(j)box(x-len/count/2,5.63,.238,.033,1.54,.17,trim);
    }
    box(corner?from:to,5.63,.137,.052,1.53,.36,trim);
    for(const y of [4.814,6.446]){
      box(centre,y,.109,len+.078,.133,.498,trim);
      box(centre,y+.063,.345,len+.09,.016,.05,0x888481);
    }
    overhang(centre,6.38,.326,len,.185);
    overhang(centre,4.747,.011,len,.28);
    face(corner?w-2.36:2.36,7.784,.019,4.06,1.06,art.alsopBrand,wall);
  }
  const roof=[[0,0],[L,0],[47.59,-14.64],[26.64,-15.13],[26.64,-16.4],[0,-16.4]];
  slab(roof,8.54,.34,0xa5a19d);slab(roof,3.68,.352,0xe4dcd1);
  // Inset core leaves room for reveals around the top and bottom lights.
  box(23.18,5.92,-7.27,45.65,4.55,13.98,0x635f56);
  box(13.45,5.96,-15.1,26.21,4.52,2.59,wall);
  upper(26.64,-.304,19.82,false);
  local(0,-16.4,-pi/2,()=>upper(16.4,.26,16.704,true));
  box(-.304,5.63,.304,.072,1.561,.072,trim);
  label('ALSOP BUILDING',2.575,3.837,.066,3.986,.573,navy);
  box(2.82,3.503,.053,.11,.115,.101,base);
  box(2.82,3.5,.11,.068,.07,.023,white);
  // Solid pier behind each vinyl. Raised black glazing beads and deep cills.
  function poster(x,w,tile){
    box(x,1.688,.026,w,2.527,.093,trim);
    face(x,1.683,.079,w-.107,2.385,tile);
    for(const s of [-1,1]){
      box(x,1.687+s*1.228,.084,w,.065,.132,trim);
      box(x+s*(w-.046)/2,1.689,.073,.052,2.46,.109,trim);
    }
    overhang(x,2.905,.094,w,.225);
  }
  box(14.18,1.67,-8.2,21.64,3.34,16.4,wall);
  overhang(14.18,3.322,.096,21.64,.468);
  box(14.18,.099,.018,21.64,.205,.063,trim);
  for(let i=0;i<5;i++)poster(5.244+i*3.711,3.414,art.vinyls[i+1]);
  poster(23.26,3.41,art.career);
  local(3.36,-8.01,-pi/2,()=>{
    box(4,.092,.042,8,.193,.1,base);poster(5.777,4.079,art.vinyls[0]);
    overhang(4,3.312,.095,8,2.56);contact(4,.058,0,8,2.62);
  });
  function alarm(x){
    box(x,3.72,.073,.22,.236,.124,0xf7bb23);
    box(x,3.842,.069,.25,.047,.137,0xa49470);
    box(x,3.622,.144,.122,.024,.061,0x7f5834);
  }
  local(0,-16.4,-pi/2,()=>alarm(9.09));
  for(const x of [17.1,24.5])alarm(x);
  // Glazed arcade, suspended lights, an inner pair of doors and a floor mat.
  function foyer(x,z,w){
    local(x,z,0,()=>{
      box(0,1.65,-.285,w,3.355,.33,0x262c32);
      for(let i=0;i<4;i++){
        const u=(i-1.5)*w/4;
        const [s,t,du,dv]=art.lobby;
        face(u,1.62,-.108,w/4-.049,3.14,[s+du*i/4,t,du/4,dv],0xc2bdb5);
        if(i===0||i===3)glass(u,1.62,.056,w/4-.042,3.142);

        box(u-w/8,1.662,.029,.074,3.324,.186,soot);
      }
      box(w/2,1.662,.029,.074,3.324,.186,soot);
      box(0,2.527,.071,w,.146,.17,soot);
      box(0,3.181,.032,w,.128,.255,trim);
      box(0,2.374,.15,.479,.123,.141,trim);
      for(const s of [-1,1]){
        const u=s*w/8;
        glass(u,1.253,.097,w/4-.033,2.45);
        box(u,1.29,.11,w/4-.031,.042,.032,white);
        box(u,.113,.104,w/4-.06,.157,.069,trim);
        box(s*.096,1.116,.166,.032,.518,.061,alum);
        for(let i=-4;i<=4;i++)box(u+i*.079,1.493,.124,.039,.034,.031,white);
      }
      box(0,.058,.635,w*.63,.021,1.064,0x46414a);
      box(0,3.293,1,w*.56,.063,.154,0xfff6d1);
      contact(0,.072,0,w,2.67);
    });
  }
  local(3.36,-16.4,-pi/2,()=>foyer(4.197,.168,8.39));
  box(1.76,.012,-8.22,3.6,.061,16.44,0xaaa49c);
  for(const z of [-8.25,-15.85]){
    box(.64,1.66,z,.235,3.34,.251,wall);
    box(.64,.13,z,.26,.27,.26,trim);obstacle(.64,z,.25,.25,3.36);
  }
  passage(T,buildings,model,materials,poster,foyer);
  contact(14.16,.055,0,21.64,1.76);
  box(43.982,1.668,-7.163,6.364,3.34,14.3,wall);
  foyer(43.95,.176,3.86);face(46.485,1.573,.026,.493,.649,art.plaque);
  // Control joints and wall-mounted floodlights along the square.
  for(const x of [24.123,28.69,40.482,45.49]){
    box(x,8.248,.298,.046,.043,.667,base);
    box(x,8.241,.657,.326,.079,.164,trim);
    box(x,8.195,.654,.266,.022,.118,white);
  }
  // The southern end changes from ribbon glazing to bays with deep reveals.
  box((L+26.64)/2,5.91,-.44,L-26.64,5.248,.61,wall);
  for(let i=0;i<8;i++){
    const x=26.642+(i+.5)*(L-26.64)/8;
    box(x,5.82,-.082,2.132,2.863,.132,soot);
    for(const s of [-1,1]){
      face(x+s*.51,5.85,-.005,.974,2.734,art.blinds[(i+3)%5],0xa8b6bc);
      face(x+s*.51,6.996,.008,.971,.225,art.serviceStrips[(2*i+(s+1)/2)%4]);
      box(x+s*.823,5.82,.046,.077,2.805,.104,trim);
      box(x,5.81+s*.881,.046,2.12,.066,.102,trim);
    }
    box(x-1.284,5.85,-.036,.449,3.051,.38,wall);
  }
  box(36.92,7.916,-.033,20.54,1.333,.35,wall);
  box(36.92,3.872,-.033,20.54,1.107,.35,wall);
  box(36.92,8.55,-.064,20.57,.104,.426,base);
  // Older brick range along Brownlow Hill and the quieter service court.
  slab(back,9.42,.36,0x777675);
  function wallFace(a,b,h,masonry){
    const f=line(a,b),w=f.len;
    local(...a,f.angle,()=>{
      box(w/2,h/2,-.139,w+.052,h,.28,masonry?0x966658:wall,masonry?brick:undefined);
      box(w/2,h,.018,w+.088,.142,.198,base);
      const count=Math.round(w/3.28);
      for(let i=0;i<count;i++){
        const x=(i+.5)*w/count;
        for(const y of [1.681,5.189,7.681]){
          if(!masonry&&y>7)continue;
          const width=masonry?1.74:2.27,ht=masonry?1.513:2.257;
          box(x,y,.026,width+.16,ht+.138,.09,white);
          face(x,y,.081,width,ht,art.glass,i%3?0xb4b3af:0xffffff);
          box(x,y+.28,.11,width,.065,.058,white);
          box(x,y,.115,.061,ht,.079,white);
          box(x,y-ht/2-.06,.107,width+.23,.102,.238,0xbfbab1);
        }
      }
    });
  }
  for(let j=0;j<back.length;j++)if(j!==4)wallFace(back[(j+1)%back.length],back[j],9.41,true);
  wallFace([L,0],south[0],8.49,false);
  local(-1.94,-16.4,line(back[1],back[0]).angle,()=>{
    box(-14.97,3.4,1.12,29.99,.445,2.643,0xc6c2b7);
    box(-14.97,3.698,1.13,29.98,.123,2.78,0x696669);
    for(let i=0;i<10;i++){
      const x=-1.5-3*i;
      box(x,1.55,.169,2.982,3.193,.329,trim);face(x,1.586,.342,2.85,2.947,art.glass);
      box(x,1.544,.366,.057,3.039,.097,alum);
      if(i%2===1){
        box(x,1.612,2.03,.216,3.246,.223,white);obstacle(x,2.03,.216,.223,3.2);
      }
    }
    label('BARCLAYS',-5.11,3.395,2.499,3.61,.46,0x175782,false);
  });
  // Plant deck, guard rails and folded metal weather hood.
  box(16.6,9.59,-6.02,9.62,2.11,5.27,0xafa895);
  for(let i=0;i<5;i++){
    const x=11.79+1.924*i;
    profile([[x,10.622],[x+.962,10.951],[x+1.924,10.622]],-8.76,5.5,0xd5cdc0);
    box(x+.962,9.717,-3.349,1.762,1.529,.15,0x544f48);
    for(let j=0;j<11;j++)box(x+.962,9.039+j*.131,-3.228,1.733,.051,.135,alum);
  }
  for(const y of [8.97,9.4])rod(7,y,-1.19,31,y,-1.19,.029,base);
  for(let x=7;x<=31;x+=2)rod(x,8.51,-1.19,x,9.41,-1.19,.032,base);
  finish('Alsop Building · University Square & Brownlow Hill');
  return root;
}
