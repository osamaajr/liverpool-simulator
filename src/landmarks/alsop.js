import {line,exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

// Origin at the first-floor corner. +x runs along University Square.
// The two recessed doors are at the original mapped chainages on the west.
const west=line([115.6,51.5],[113.1,98.6]),L=west.len;
const outline=[[47.59,-14.64],[L,0],[40.8,0],[40.8,-1.92],[25,-1.92],
  [25,0],[3.36,0],[3.36,-16.4],[-1.94,-16.4],[-5.46,-46.28],[32.45,-45.28],
  [31.12,-36.3],[27.7,-36.52],[26.64,-15.13]];
export const alsopGround=outline.flatMap(p=>west.xy(...p));

export default function alsop(T,buildings){
  const materials=campusArt(T),{art,brick}=materials;
  const {root,orient,local,box,face,overhang,contact,slab,label,rod,glass,obstacle,finish,profile}=exterior(T,buildings,materials);
  const rand=rng(123),pi=Math.PI,white=0xf8f5ee,wall=0xeee9df,trim=0x302f31,
    navy=0x17265c,base=0x403f40,alum=0x969b9b,soot=0x202529;
  orient(west);
  // The high blank parapet and a single continuous corner oriel sit over
  // the sheltered shopping frontage. The glass crosses the pier line.
  function upper(w,from,to,corner){
    const end=corner?w-1.5:w-3.86;
    for(const [y,h] of [[3.878,1.116],[7.88,1.32]]){
      box(w/2,y,-.13,w,h,.274,wall);
      box(w/2,y+h/2,-.035,w,.032,.078,0xbab6ac);
    }
    box(w/2,8.565,-.12,w+.024,.09,.303,base);
    const n=corner?5:7,span=end/n;
    for(let i=0;i<n;i++){
      const x=(i+.5)*span+(corner?w-end:0),width=span-.29;
      for(const y of [4.686,6.975]){
        box(x,y,-.104,width,.546,.109,trim);
        for(const sign of [-1,1])face(x+sign*width*.247,y,-.04,width*.476,.425,art.blinds[(i+1)%4],0xb6bfbe);
        if(i===n-2&&y>6){
          box(x,y,-.036,width*.98,.4,.028,soot);
          for(const t of [-1,1]){
            const mid=x+width*t*.247;
            rod(mid-width*.246,y+.21,0,mid-width*.246,y-.166,.25,.027,trim);
            box(mid,y-.166,.25,width*.49,.065,.062,trim);
            rod(mid+width*.246,y+.21,0,mid+width*.246,y-.166,.25,.027,trim);
          }
        }
      }
      if(x>to){
        box(x,5.835,-.08,width,1.912,.08,trim);
        for(const t of [-1,1])face(x+width*t*.245,5.835,-.028,width*.47,1.815,art.blinds[1]);
      }
      for(const s of [-1,1]){
        const xx=x+s*(width+.146)/2;
        box(xx,5.83,-.115,.147,2.785,.23,wall);
      }
    }
    if(corner)box((w-end)/2,5.83,-.115,w-end,2.785,.23,wall);
    else box((w+end)/2,5.83,-.115,w-end,2.785,.23,wall);
    const len=to-from,centre=(from+to)/2,count=Math.round(len/1.51);
    box(centre,5.835,.007,len,1.811,.18,trim);
    for(let j=0;j<count;j++){
      const x=from+(j+.5)*len/count;
      face(x,5.835,.304,len/count-.037,1.642,art.blinds[Math.floor(rand()*5)],j%5===0?0xd9dfe0:0xffffff);
      box(x-len/count/2,5.835,.238,.041,1.72,.173,trim);
    }
    box(to,5.835,.239,.061,1.7,.186,trim);
    for(const x of [from,to])box(x,5.835,.137,.048,1.69,.346,trim);
    for(const y of [4.932,6.737]){
      box(centre,y,.109,len+.078,.177,.498,trim);
      box(centre,y+.086,.345,len+.09,.025,.05,0x888481);
    }
    overhang(centre,6.65,.326,len,.281);
    overhang(centre,4.84,.011,len,.28);
    const u=corner?w-2.23:2.23;
    face(u+.035,7.859,.011,3.73,.97,art.brand,0x78736e);
    face(u,7.9,.068,3.73,.97,art.brand);
  }
  const roof=[[0,0],[L,0],[47.59,-14.64],[26.64,-15.13],[26.64,-16.4],[0,-16.4]];
  slab(roof,8.54,.34,0xa5a19d);slab(roof,3.68,.352,0xe4dcd1);
  // Inset core leaves room for reveals around the top and bottom lights.
  box(23.18,5.92,-7.27,45.65,4.55,13.98,0x635f56);
  box(13.45,5.96,-15.1,26.21,4.52,2.59,wall);
  upper(26.64,-.31,19.48,false);
  local(0,-16.4,-pi/2,()=>upper(16.4,.26,16.71,true));
  label('ALSOP BUILDING',2.34,3.858,.089,3.61,.541,navy);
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
  for(const x of [5.6,17.1,24.5]){
    box(x,3.206,.073,.22,.236,.124,0xf7bb23);
    box(x,3.328,.069,.25,.047,.137,0xa49470);
    box(x,3.108,.144,.122,.024,.061,0x7f5834);
  }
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
  box(32.9,1.655,-8,15.8,3.333,12.16,0xdbd7cf);
  box(32.9,.131,-1.9,15.83,.254,.101,trim);
  box(32.89,.007,-.97,15.83,.068,2.04,0xb9afa3);
  local(0,-1.92,0,()=>{
    poster(26.18,2.372,art.welcome);foyer(29.25,.16,3.69);
    face(31.65,1.559,.032,.56,.735,art.plaque);
    box(31.65,1.559,.016,.578,.751,.028,alum);
    box(32.256,1.363,.045,.146,.269,.085,trim);
    box(32.256,1.375,.092,.106,.032,.012,0x5ebd8a);
    for(const x of [33.28,36.4,39.39]){
      poster(x,2.93,art.glass);
      box(x,1.698,.124,.059,2.443,.07,trim);
      box(x,2.381,.124,2.865,.069,.071,trim);
    }
    overhang(32.87,3.32,.185,15.8,2.79);
  });
  for(const x of [32.86,40.44]){
    box(x,1.659,-.385,.269,3.33,.254,white);obstacle(x,-.385,.27,.254,3.4);
  }
  contact(14.16,.055,0,21.64,1.76);
  box(43.982,1.668,-7.163,6.364,3.34,14.3,wall);
  foyer(43.95,.176,3.86);face(46.485,1.573,.026,.493,.649,art.plaque);
  // Control joints and wall-mounted floodlights along the square.
  for(const x of [24.123,28.69,40.482,45.49]){
    box(x,8.248,.298,.046,.043,.667,base);
    box(x,8.241,.657,.326,.079,.164,trim);
    box(x,8.195,.654,.266,.022,.118,white);
  }
  for(let x=27.174;x<40.51;x+=1.048){
    box(x,3.301,-.942,.022,.047,1.89,0x938d81);
  }
  // The southern end changes from ribbon glazing to bays with deep reveals.
  box((L+26.64)/2,5.91,-.44,L-26.64,5.248,.61,wall);
  for(let i=0;i<8;i++){
    const x=26.642+(i+.5)*(L-26.64)/8;
    box(x,5.82,-.082,2.132,2.863,.132,soot);
    for(const s of [-1,1]){
      face(x+s*.51,5.85,-.005,.974,2.734,art.blinds[(i+3)%5],0xa8b6bc);
      box(x+s*.823,5.82,.046,.077,2.805,.104,trim);
      box(x,5.81+s*.881,.046,2.12,.066,.102,trim);
    }
    box(x-1.284,5.85,-.036,.449,3.051,.38,wall);
  }
  box(36.92,7.916,-.033,20.54,1.333,.35,wall);
  box(36.92,3.872,-.033,20.54,1.107,.35,wall);
  box(36.92,8.55,-.064,20.57,.104,.426,base);
  // Older brick range along Brownlow Hill and the quieter service court.
  const back=outline.slice(8);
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
  for(let j=0;j<back.length;j++)wallFace(back[(j+1)%back.length],back[j],9.41,true);
  wallFace([L,0],outline[0],8.49,false);wallFace(outline[0],back.at(-1),8.5,false);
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
