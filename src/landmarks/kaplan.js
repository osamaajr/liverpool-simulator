import {collegeRoofs} from './kaplan-roof.js';
import {collegeApproach} from './kaplan-approach.js';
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
        emblem(art.college,3.65,35.46,.416,5.74,2.42);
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
    emblem(art.college,3.51,35.9,.302,5.77,2.4);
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
  orient(world);slab(low,roof,.26,0xaa8c72);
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
          masonry(u,5.096,-.81,1.19,10.192,1.91);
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
      masonry(w*.5,roof*.5,-.14,w+.055,roof,.3);
      box(w/2,roof+.064,0,w+.086,.159,.473,bronze);
      if(i===7)emblem(art.college,w/2,8.69,.107,w*.83,2.48);
      if(i===5){
        const n=2;
        for(let j=0;j<n;j++)reveal((j+.5)*w/n,5.72,9.17,w/n*.64,true);
      }else if(i===0){
        const u=w*.235;
        emblem(art.college,w*.746,9.27,.112,3.99,1.66);
        box(u,5.85,.044,3.51,8.7,.084,bronze);
        for(const y of [3.68,7.72])for(const x of [-1.11,0,1.11]){
          const [a,b,c,d]=art.window[1];
          face(u+x,y,.1,1.02,2.8,[a,b,c,d/3]);
        }
      }else if(i<=2&&w>6){
        glazing(w/2,w-1.05,.042,9.83);
        if(i===1)entrance(w*.5,.21,3.66);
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
  collegeRoofs(m,p,high,low,top,roof);
  collegeApproach(T,m,p);
}
