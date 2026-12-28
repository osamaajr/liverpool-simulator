import {collegeRoofs} from './kaplan-roof.js';
import {collegeApproach} from './kaplan-approach.js';
import {collegeSign} from './college-sign.js';
import {collegeCourt} from './college-court.js';
import {line} from './exterior.js';
import {collegePlan,heights,collegeId} from './paddington-plan.js';
import {rng} from '../geom.js';

const sand=0xfff1d4,bronze=0x504638,edge=0x342f29,aluminium=0x8a8172,ink=0x262931;
const pi=Math.PI,top=heights[collegeId],base=10.37,attic=38.67,world=line([0,0],[1,0]);

// Three narrow lights share a single reveal. The sill, dark return and
// projecting course over the teaching floors give the tower its depth.
export function kaplan(m,p,materials,entrance,T){
  const {brick,art}=materials,{orient,local,box,slab,overhang,contact,face,finish,arc,obstacle,glass}=m;
  const {high,low,inset,join,end}=collegePlan(p),rand=rng(7933);
  const sign=collegeSign(T,m,art);
  const masonry=(x,y,z,w,h,d,col=sand)=>box(x,y,z,w,h,d,col,brick);
  function across(a,b,draw){
    const f=line(a,b);orient(f);draw(f.len);
  }
  function emblem(tile,x,y,z,w,h){
    face(x+.028,y-.041,z,w,h,tile,0x443824);
    face(x,y,z+.027,w,h,tile);
  }
  function panes(u,y,z,w,h,tint=0xffffff){
    face(u,y,z,w,h,art.window[Math.floor(rand()*8)],tint);
  }
  function reveal(u,y,h,w,flip){
    box(u,y,.031,w+.114,h+.1,.07,edge);
    panes(u,y,.077,w,h);
    // A three-storey reveal contains three independent lights. Project the
    // two transoms, opaque spandrels and vents ahead of the glass.
    for(const side of [-1,1]){
      const v=y+side*h/6;
      box(u,v-.187,.087,w,.428,.036,0x463e35);
      box(u,v+.051,.139,w,.075,.129,bronze);
      box(u,v-.409,.116,w,.043,.079,aluminium);
    }
    box(u+(flip?1:-1)*(w*.5-.1),y,.117,.19,h,.104,bronze);
    for(const sign of [-1,1])box(u+sign*(w/2+.025),y,.155,.056,h+.05,.318,0x9d835f,brick);
    box(u,y-h/2,.132,w+.12,.065,.31,0xb29a7d);
    box(u,y+h/2,.132,w+.12,.077,.31,0x604f42);
  }
  function glazing(u,w,z,h){
    box(u,h/2,z-.091,w,h,.18,bronze);
    const cols=Math.max(1,Math.round(w/1.46));
    for(let i=0;i<cols;i++){
      const x=u-w/2+(i+.5)*w/cols;
      panes(x,h/2,z+.01,w/cols-.12,h-.22,0xabaea2);
      box(x-w/cols*.5,h/2,z+.044,.115,h,.135,edge);
    }
    for(const y of [3.37,6.8]){
      box(u,y-.16,z+.05,w,.316,.044,bronze);
      box(u,y,z+.079,w,.089,.127,edge);
    }
    for(const y of [.224,1.64,2.89,4.5,7.97])box(u,y,z+.035,w,.047,.083,edge);
  }
  function tower(w,count,from,to,strip=0){
    const h=attic-base;
    // Masonry between openings is built out to the front face, leaving
    // a continuous void for each column of windows.
    const pitch=(to-from)/count,win=Math.min(1.54,pitch*.536),row=(h-1.13)/3;
    masonry(w/2,(attic+base)/2,-.16,w,h,.31);
    masonry(w/2,base+.32,.146,w,.64,.324);
    masonry(w/2,attic-.346,.146,w,.697,.324);
    for(let j=1;j<3;j++)masonry(w/2,base+.61+j*row,.146,w,.79,.324);
    for(let i=0;i<=count;i++){
      const a=i===0?0:from+pitch*(i-.5)+win/2+.017;
      const b=i===count?w:from+pitch*(i+.5)-win/2-.017;
      masonry((a+b)/2,(base+attic)/2,.137,b-a,h,.313);
      if(i===count)continue;
      const u=from+pitch*(i+.5);
      for(let j=0;j<3;j++)reveal(u,base+.61+(j+.5)*row,row-.77,win,i%2);
    }
    box(w/2,(top+attic)/2,-.06,w,top-attic,.48,bronze);
    const n=Math.round((to-from)/1.26);
    for(let j=0;j<n;j++){
      const x=from+(j+.5)*(to-from)/n;
      // One studio level beneath the projecting cap.
      const [u,v,du,dv]=art.window[j%7];
      face(x,attic+.87,.19,(to-from)/n-.082,1.497,[u,v,du,dv/3]);
      box(x-(to-from)/n*.5,attic+.875,.234,.073,1.589,.106,edge);
    }
    if(strip){
      box(strip,top/2,.327,1.33,top,.117,edge);
      for(let j=0;j<13;j++){
        const h=(top-.18)/13;
        const [u,v,du,dv]=art.window[j%7];
        face(strip,(j+.5)*h,.392,1.16,h-.054,[u,v,du,dv/3],0xd8e1fa);
        box(strip,j*h,.412,1.308,.082,.095,edge);
      }
    }
    box(w/2,top-.08,.087,w+.31,.206,1.02,edge);
    box(w/2,top-.206,.138,w+.11,.065,.882,0xa38f78);
  }
  // Upper block seen from the end of Brownlow Hill. Three structural
  // bays on each long section, with a single narrow bay at the core.
  function streetBay(a,b,count,from,to,strip,north=false){
    across(a,b,w=>{
      tower(w,count,from,to,strip);
      const pitch=(to-from)/count;
      const left=north?6.42:0;
      glazing((w+left)/2,w-left,-1.535,base);
      box((left+w)/2,base-.063,-.63,w-left,.115,1.9,0x473d32);
      box((left+w)/2,.06,-.62,w-left,.08,1.91,0x938b81);
      for(let i=0;i<count;i+=2){
        const u=from+i*pitch;
        const width=Math.min(2,count-i)*pitch;
        overhang(u+width/2,base-.03,-1.44,width,3.3);
        contact(u+width/2,.105,-1.5,width,1.69);
        box(u+width/2,base-.138,-.58,.22,.057,.22,0xfff4cd);
      }
      for(let i=0;i<=count;i+=2){
        const mid=from+pitch*i;
        let a=mid-.54,b=mid+.54;
        if(i===0)a=left;
        if(i===count)b=w;
        const x=(a+b)/2,d=b-a;
        masonry(x,base/2,-.674,d,base,1.946);
        obstacle(x,-.554,d,1.72,base);
      }
      if(count%2){
        masonry(w-.55,base/2,-.69,1.1,base,1.98);
        obstacle(w-.55,-.5,1.1,1.71,base);
      }
      if(north){
        sign(3.62,35.46,.2935,4.95);
        emblem(art.kaplan,3.504,13.61,.42,4.92,2.52);
        face(strip,1.64,.477,1.29,3.17,art.welcome);
        for(const x of [8.83,9.58,10.33,11.08]){
          m.post(x,.542,.532,.06,1.038,aluminium);
          m.post(x,1.039,.532,.064,.047,0xd4d1c6);
          obstacle(x,.532,.111,.111,1.071);
        }
      }
    });
  }
  streetBay(p[28],p[24],7,8.61,27.48,7.89,true);
  streetBay(p[24],p[20],7,4.45,24.41,25.19);
  streetBay(p[20],p[15],3,1.88,11.75,0);
  // South end, the wide bronze window spine above Elm Grove.
  across(p[15],p[14],w=>{
    masonry(w/2,(top+base)/2,-.059,w,top-base,.52);
    box(w/2,base/2,-.05,w,base,.44,bronze);
    box(w*.746,24.79,.308,w*.45,28.14,.61,bronze);
    for(let j=0;j<4;j++){
      const x=w*.6+j*1.245;
      panes(x,5.16,.189,1.03,10.12);
      for(let k=0;k<3;k++)panes(x,15.68+k*9.11,.626,1.071,9.13);
      box(x-.573,24.86,.69,.11,27.57,.42,edge);
    }
    for(let j=0;j<8;j++)box(.048+j*.88,5.18,.183,.021,10.32,.03,edge);
    face(2.72,1.4,.21,3.03,2.58,art.fins);
    sign(3.44,35.9,.201,5.16);
    box(w/2,top-.05,.04,w+.39,.23,1,edge);
  });
  // Glazed recess below the projecting brick blade at the tip.
  across(p[29],p[28],w=>{
    tower(w,4,1.13,11.41);

    for(let j=0;j<4;j++){
      const x=1.19+j*2.412;
      masonry(x,base/2,-.39,.88,base,1.36);
      obstacle(x,-.32,.85,1.23,base);
    }
    glazing(5.52,10.87,-1.117,base);
    masonry(10.68,base/2,-.593,.51,base,1.25);
  });
  across(inset,[407.72,34.73],w=>{
    glazing(w/2,w,.021,base);
    for(let j=0;j<4;j++)box((j+.5)*w/4,1.48,.058,w/4-.09,2.93,.085,0x192963);
    face(w*.5,1.55,.126,1.74,.35,art.text('K A P L A N'),0xf4f4fa);
  });

  // The square elevation (CPMG / LDG) has brick down to pavement,
  // with studio lights continuing past the canopy and a blank end pier.
  across(join,p[29],w=>{
    const from=1.57,to=w-3.65,pitch=(to-from)/7;
    tower(w,7,from,to);
    masonry(w-4,base/2,-.176,8,base,.306);
    for(let j=5;j<7;j++){
      const u=from+pitch*(j+.5);
      reveal(u,5.38,9.36,1.43,false);
      for(const sign of [-1,1])masonry(u+sign*(pitch/4+.361),base/2,.09,
        pitch/2-.722,base,.4);
    }
    masonry(w-1.83,base/2,.09,3.67,base,.4);
    masonry(w-4.93,.34,.09,2.61,.68,.4);
    masonry(w-4.93,10.18,.09,2.61,.38,.4);
    emblem(art.kaplan,w-1.86,4.55,.343,2.99,1.41);
  });
  orient(world);
  slab(high,base,.32,edge);slab(high,top,.21,0xb4a58e);
  across(p[14],end,w=>tower(w,3,3.22,w-1.06));
  across(end,join,w=>tower(w,7,1.08,w-1.63));
  // Both halves of the stair glazing meet at the fold. Full-width
  // spandrels would interrupt the visible half-landings here.
  for(const [a,b,left] of [[end,join,false],[join,p[29],true]]){
    across(a,b,w=>{
      const u=left ? .79 : w-.79,h=(top-base)/20;
      box(u,(top+base)/2,.34,1.58,top-base,.079,edge);
      for(let j=0;j<20;j++){
        const y=base+(j+.5)*h;
        glass(u,y,.391,1.49,h-.053,0x6d889d);
        box(u,y,.384,1.5,h-.05,.011,0x406480);
        box(u,y-h/2,.408,1.58,.07,.069,bronze);
      }
    });
  }
  finish('Kaplan Living · three folded bays and bronze stair tower');

  const roof=11.63;
  // The Elm Grove service court follows three chords. The middle bay
  // has full-height glass above the transom, flanked by bronze panels.
  function courtWall(i,w){
    const openings=[
      [[.29,3.58,3]],
      [[.47,6.95,5],[8.03,9.33,1]],
      [[3.92,7.47,3],[8.38,9.64,1]]
    ][i];
    const head=10.2,sill=1.52;
    const pier=(left,right)=>masonry((left+right)/2,roof/2,-.14,right-left,roof,.3);
    let last=-.022;
    for(const [left,right,count] of openings){
      const centre=(left+right)/2,span=right-left,pitch=span/count;
      pier(last,left);last=right;
      masonry(centre,sill/2,-.14,span,sill,.3);
      masonry(centre,(roof+head)/2,-.14,span,roof-head,.3);
      box(centre,(head+sill)/2,-.225,span,head-sill,.13,0x413a33);
      for(let j=0;j<count;j++){
        const u=left+pitch*(j+.5);
        const tall=count===1||(count===5&&j>0&&j<4);
        const windows=[[6.18,tall?10.13:8.94]];
        if(count!==5||j%2===1)windows.push([1.64,4.63]);
        for(const [lo,hi] of windows){
          const [a,b,c,d]=art.window[j%2?2:0];
          const h=hi-lo,y=(hi+lo)/2;
          face(u,y,-.148,pitch-.13,h,[a+c*.17,b+d*.735,c*.65,d*.253],0xcbd3d9);
          for(const side of [-1,1])box(u+side*(pitch/2-.053),y,-.119,.058,h,.064,edge);
          for(const v of [lo,hi])box(u,v,-.115,pitch-.06,.065,.069,edge);
        }
        if(count===1){
          box(u,9.05,-.101,pitch,.055,.083,bronze);
          box(u,2.54,-.044,pitch-.22,.053,.074,0xbbbcbb);
          box(u,3.29,-.107,.52,.19,.03,0x174970);
          box(u,3.31,-.086,.405,.035,.014,0xf2f7ff);
          box(u,1.51,-.053,pitch,.059,.212,0x94918c);
        }
      }
      for(let j=0;j<=count;j++){
        box(left+pitch*j,(head+sill)/2,-.115,.052,head-sill,.096,bronze);
      }
      for(const y of [4.72,6.08,9.04]){
        if(y>9&&count!==3)continue;
        box(centre,y,-.105,span,.055,.091,bronze);
      }
      box(centre,sill+.03,-.058,span,.061,.202,bronze);
      overhang(centre,head,-.044,span,.34);
    }
    pier(last,w+.022);
    if(i===0)sign((last+w)/2,head-.71,.01,3.48);
    const x=[6.18,7.48,7.92][i];
    box(x,5.54,.053,.22,.14,.107,edge);
    m.post(x,5.58,.129,.116,.111,0x60615d);
    m.post(x,5.51,.129,.102,.032,0xe1ded4);
  }
  orient(world);slab(low,roof+.025,.285,0xaa8c72);
  for(let i=0;i<low.length;i++){
    const a=low[i],b=low[(i+1)%low.length];
    if(i===13||i===14||i===15||i===16)continue;
    across(b,a,w=>{
      // The teaching wing faces the pedestrian spine with four deep,
      // two-storey recesses. The heavy piers carry the continuous fascia.
      if(i===23){
        const pitch=w/4;
        masonry(w*.5,roof-.721,-.83,w,1.442,1.94);
        box(w*.5,roof+.063,0,w+.086,.159,.473,bronze);
        for(let j=0;j<=4;j++){
          const u=j*pitch;
          // Stop at the short return behind the sign. A full pier here
          // sticks through the end wall just below the parapet.
          if(j===0)masonry(.298,5.096,-.81,.594,10.192,1.91);
          else masonry(u,5.096,-.81,1.19,10.192,1.91);
          if(j===4)break;
          const bay=u+pitch/2;
          box(bay,5.07,-1.71,pitch,10.14,.18,bronze);
          for(let k=-1;k<=1;k++){
            const x=bay+k*(pitch-1.21)/3;
            for(const y of [2.66,7.42]){
              const [a,b,c,d]=art.window[2];
              face(x,y,-1.606,(pitch-1.5)/3,3.73,[a,b,c,d/3],0xbcc9ca);
            }
            box(x,10.171,-.83,.17,.055,.17,0xfff7db);
          }
          overhang(bay,10.16,-1.57,pitch-1.15,2.18);
          contact(bay,.043,-1.62,pitch-1.19,1.79);
        }
        return;
      }
      box(w/2,roof+.064,0,w+.086,.159,.473,bronze);
      if(i<=2)return courtWall(i,w);
      masonry(w*.5,roof*.5,-.14,w+.055,roof,.3);
      if(i===7)sign(w/2,8.69,.01,w*.73);
      if(i===5){
        const n=2;
        for(let j=0;j<n;j++)reveal((j+.5)*w/n,5.72,9.17,w/n*.64,true);
      }
    });
  }
  // Bullnose escape stairs at the two ends of the low block.
  orient(world);
  for(const [x,z,a] of [[445.58,90.21,.17],[450.03,49.79,pi+.41]]){
    local(x,z,a,()=>{
      arc(0,0,2.366,pi*.54,.01,roof+.18,.37,sand,brick,null,14);
      arc(0,0,2.41,pi*.54,roof+.18,roof+.33,.52,bronze,undefined,null,14);
      box(0,roof-.05,0,3.38,.31,3.49,0xa08e78);
    });
  }
  // The shared entrance faces the Spine, under a long tapered canopy.
  across(p[31],p[30],w=>{
    const n=18;
    face(w/2,5.13,-.06,w,10.37,art.lobby);
    box(w/2,10.83,-.12,w,1.67,.29,bronze);
    for(let j=0;j<=n;j++){
      const u=w*j/n;
      box(u,5.25,.042,.075,10.5,.18,ink);
      if(j<n)glass(u+w/n*.5,5.15,.055,w/n-.068,10.24,0xabc3cc);
    }
    for(const y of [.25,2.95,3.43,5.81,8.89])box(w/2,y,.076,w,y===3.43?.38:.103,.19,edge);
    for(const u of [w*.17,w*.66])entrance(u,.211,4.09);
    face(w*.17,3.404,.249,4.58,.4,art.text('INTERNATIONAL COLLEGE'),0xfff8e7);
    face(w*.66,3.404,.249,3.32,.392,art.text('KAPLAN LIVING'),0xfff8e7);
    // The two deep bronze supports touch the sloped underside.
    for(const u of [w*.346,w*.83]){
      const h=10.16+(w*.5-u)*.046;
      box(u,h/2,3.894,.73,h,.73,bronze);obstacle(u,3.894,.76,.76,h);
    }
    for(const k of [.17,.66]){
      const u=w*k;
      box(u,3.074,.292,4.28,.153,.17,0x787575);
      box(u,3.091,.384,.256,.085,.059,edge);
      for(const s of [-1,1]){
        box(u+s*2.134,1.554,.177,.171,3.031,.288,0x34393a);
        box(u+s*2.136,1.102,.341,.083,.194,.045,0x252b30);
        box(u+s*2.136,1.152,.366,.053,.027,.019,0x9fbb78);
        for(const y of [1.036,1.526]){
          for(let j=0;j<10;j++)box(u+s*(.208+.18*j),y,.286,.037,.035,.028,0xbcb9b6);
        }
      }
    }
    // The aerial shows a pale metal upper surface above a dark bronze
    // soffit dropping towards the tower, with two rows of recessed lights.
    const depth=4.59;
    m.piece(w*.5,10.41,2.19,w+.97,.529,depth,edge,-.046);
    m.piece(w*.5,10.73,2.19,w+1,.125,depth+.077,0xb0aba5,-.046);
    for(let j=0;j<=15;j++){
      const u=w*j/15;
      box(u,10.804+(w*.5-u)*.046,2.19,.033,.052,depth,0x999281);
    }
    for(let i=0;i<14;i++){
      const u=(i+.48)*w/14;
      for(const d of [1.29,3.626])box(u,10.14+(w*.5-u)*.046,d,.259,.05,.286,0xfff2c4);
    }
    overhang(w/2,10.13,.19,w,2.57);
    contact(w/2,.059,.01,w,2.52);
  });
  finish('International College · shared entrance and curved staircores');
  collegeCourt(T,m);
  collegeRoofs(m,p,high,low,top,roof);
  collegeApproach(T,m,p);
}
