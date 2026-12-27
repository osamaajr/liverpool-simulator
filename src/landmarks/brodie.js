import {entryCentre,brodieEast,canopyReach} from './engineering-plan.js';
// Brodie Tower, viewed from the Quadrangle. The end wall has individual
// projecting cast letters and four interlocked devices, including the
// deliberate REN / NIE line break in John Rennie's name.
const strokes={
 A:'09 40 89/26 66', B:'09 00 60 81 83 64 04/64 85 88 69 09',
 C:'81 60 20 01 08 29 69 88', D:'09 00 50 71 82 87 78 59 09',
 E:'80 00 09 89/04 64', F:'80 00 09/04 64', G:'81 60 20 01 08 29 69 88 85 55',
 H:'00 09/80 89/04 84', I:'40 49', J:'80 87 78 59 29 08',
 K:'00 09/80 05/34 89', L:'00 09 89', M:'09 00 46 80 89',
 N:'09 00 89 80',O:'20 60 81 82 87 78 69 29 18 07 02 11 20',
 P:'09 00 60 81 84 65 05', R:'09 00 60 81 84 65 05/45 89',
 S:'81 60 20 01 03 24 65 86 88 69 29 08',T:'00 80/40 49',
 U:'00 07 18 29 69 78 87 80',V:'00 49 80',W:'00 29 44 69 80',
 '#':'10 70 81 88 79 19 08 01 10/40 49'
};
const rows=['ARCHIMEDES','LEONARDO DA','VINCI  VAUBAN','JAMES WATT','TELFORD REN',
 'NIE  SMEATON','# MACADAM','G STEPHENSON','BESSEMER  #','# COULOMB','I K BRUNEL  #','W M RANKINE','PARSONS'];
function inscription(T,add,c){
  // Colour the returns separately. Otherwise the full depth of a letter
  // reads as a solid tan rectangle at the oblique view from the arch.
  const relief=new T.BoxGeometry(),face=new T.PlaneGeometry();
  const size=l=>l===' '? .43:l==='I'?.23:l==='#'?1.68:'MW'.includes(l)?1.08:.83;
  rows.forEach((str,i)=>{
    const y=23.45-i*1.155,w=i===12?5.14:7.99,unit=w/([...str].reduce((n,l)=>n+size(l)+.19,0)-.19);
    let x=c-w/2;
    for(const l of str){
      const width=unit*size(l);
      for(const part of (strokes[l]||'').split('/')){
        const p=part.split(' ');
        for(let j=1;j<p.length;j++){
          const [a,b]=[p[j-1],p[j]].map(s=>[x+width*s[0]/8,y+.445-.89*s[1]/9]);
          const dx=b[0]-a[0],dy=b[1]-a[1];
          const u=(a[0]+b[0])/2,v=(a[1]+b[1])/2,len=Math.hypot(dx,dy)+.063,angle=Math.atan2(dy,dx);
          add(relief,u,v,.218,len,.129,.155,0x594135,'color',0,0,angle);
          add(face,u,v,.301,len,.128,1,0xd0b9a0,'color',0,0,angle);
        }
      }
      x+=width+.19*unit;
    }
  });
}

export function brodieTower(T,{main,sides,edge,groundBand,avoids,box,wall,add,light,sign,blocker,finish,basis,width,building}){
  const id='w42733258',c=entryCentre,h=4.8,stone=0xa09380,pale=0xd8d4c9,silver=0xaaaead,
    charcoal=0x363a3d,lead=0x666c70,brick=0x854d3f,black=0x24282b;
  const ring=main(id,h,brick,true,{i:7,w:5,k:3.4,x:c});
  // The upper floors occupy only part of the mapped podium. Keep the
  // entrance recess walkable and land the player on the correct roof.
  const record=building();
  record.top=record.pad+h;
  record.rings[0]=[...ring,brodieEast.xy(c+2.5,0),brodieEast.xy(c+2.5,-3.3),
    brodieEast.xy(c-2.5,-3.3),brodieEast.xy(c-2.5,0)];
  const deck=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
  add(new T.ShapeGeometry(deck).rotateX(-Math.PI/2),0,h+.015,0,1,1,1,0x686667);
  sides(i=>{
    const W=width(),n=Math.round(W/2.98),w=W/n;
    groundBand(i,1.46,.12,.13,stone);
    groundBand(i,4.27,.31,.15,pale);
    groundBand(i,4.89,.27,.14,lead);
    for(let j=0;j<n;j++){
      const x=(j+.5)*w;
      if(avoids(i,x,w-.15))continue;
      // Interrupted glazing along the workshop and bin-store returns.
      if((i===0&&j===3)||(i===6&&j===2)){
        box(x,1.51,.137,2.35,2.99,.195,charcoal);
        for(const s of [-1,1]){
          box(x+s*.561,1.476,.245,1.069,2.803,.062,lead);
          light(x+s*.561,1.854,.287,.734,1.272,8);
          box(x+s*.165,1.128,.329,.043,.518,.083,pale);
          box(x+s*.551,.184,.299,1.034,.168,.035,silver);
        }
        box(x,3.132,.351,2.67,.147,.91,lead);
        box(x,3.027,.528,.82,.076,.122,pale);
        continue;
      }
      if(i===2||i===3||i===0&&j===4){
        box(x,2.786,.064,w-.167,2.514,.16,charcoal);
        for(let k=0;k<22;k++)box(x,1.606+k*.112,.147,w-.201,.051,.139,lead);
        continue;
      }
      light(x,2.85,.044,w-.13,2.6,8,0xababab);
      for(const y of [1.55,3.53,4.13])box(x,y,.106,w-.12,.079,.13,silver);
      box(x,3.84,.119,.046,.57,.078,pale);
      box(x-w/2,2.85,.073,.145,2.76,.21,pale);
      if(i===7 && x<c-3){
        // Top-hung vents above the uninterrupted podium windows.
        const open=j===2||j===3,angle=open?.43:0;
        const z=.165+.289*Math.sin(angle);
        box(x,3.84,z,w-.19,.537,.041,open?0x344449:0x637479,'color',angle);
        box(x,3.84-.273*Math.cos(angle),2*z-.142,w-.12,.049,.074,silver);
        for(const side of [-1,1])box(x+side*(w/2-.098),3.84,z,.049,.573,.067,pale,'color',angle);
      }
      if(i!==7)wall(x-w/2,2.24,-.01,.27,4.48,.51,brick);
    }
  });
  edge(7);
  const origin=basis.clone();
  function frame(x=0,z=0,a=0){basis.copy(origin).multiply(new T.Matrix4().makeRotationY(a).setPosition(x,0,z))}
  // Dark lobby under the broad, thin canopy. A 1.78 m pair of doors is
  // recessed behind the side screens, below a continuous fanlight.
  box(c,1.74,-3.24,5,3.48,.13,black);
  for(const [dx,w] of [[-1.69,1.54],[-.445,.89],[.445,.89],[1.69,1.54]]){
    const x=c+dx;
    light(x,1.27,-3.155,w-.05,2.47,8,0x9a9390);
    light(x,2.96,-3.155,w-.05,.82,8);
    for(const y of [.16,1.03,2.52])box(x,y,-3.09,w,y<.3?.28:.093,.103,silver);
    box(x-w/2,1.7,-3.09,.076,3.4,.128,silver);
  }
  for(const j of [-1,1]){
    box(c+j*.133,1.19,-2.998,.046,.6,.09,pale);
    wall(c+j*2.51,1.69,-1.55,.22,3.38,3.49,brick);
  }
  blocker(c,-3.21,5,.26);
  box(c,.023,-1.35,4.9,.046,3.8,0x625f59);
  // The entrance roof belongs to the podium only. Keep the
  // Whelan railings and the lane beyond the drip edge open to the sky.
  const roofDepth=canopyReach+.68,mid=canopyReach-roofDepth/2,pier=canopyReach-.34;
  blocker(c,mid,15.26,roofDepth,3.98,3.46);
  blocker(c,-1.65,5,3.3,h,3.4);
  box(c,3.67,mid,15.1,.39,roofDepth-.11,charcoal);
  box(c,3.91,mid,15.26,.128,roofDepth,0x898985);
  box(c,3.68,canopyReach-.07,15.19,.41,.14,pale);
  for(const dx of [-6.99,6.99]){
    box(c+dx,1.75,pier,.27,3.5,.32,stone);
    blocker(c+dx,pier,.27,.32,3.5);
    box(c+dx,3.69,mid,1.21,.4,roofDepth,pale);
  }
  for(let j=-2;j<=2;j++)box(c+2.72*j,3.462,canopyReach/2,1.14,.057,.27,0xffefd7);
  box(6.418,1.116,.115,.594,.398,.075,0x243f76);
  box(6.418,1.249,.165,.583,.104,.031,pale);
  sign('Permit holders',6.418,1.12,.166,.509,.072);
  sign('only',6.418,1.023,.166,.154,.058);
  // A pale fascia continues behind the blue panel to the canopy.
  box(14.03,4.48,.146,7.76,.79,.127,0xcac6b8);
  box(8.99,1.492,.149,17.74,.098,.177,pale);
  box(5.14,4.48,.197,10,.79,.22,0x193976);
  sign('B R O D I E   T O W E R',5.14,4.47,.321,5.72,.45,'#f3f0e0',null,'46px Georgia');
  box(c-2.94,1.79,.127,.78,1.17,.22,0x263d56);
  sign('233',c-2.94,2.11,.253,.39,.27);
  sign('Brodie Tower',c-2.94,1.88,.253,.69,.135);
  for(let j=0;j<4;j++)box(c-2.97,1.67-j*.089,.259,.492,.019,.019,pale);
  for(const dx of [-1.62,0,1.62])box(c+dx,1.43,-3.04,1.52,.045,.068,0xe7e7dd);
  // Two intersecting unequal blocks on the teaching podium.
  function curtain(len,levels,n,base){
    const w=len/n;
    for(let j=0;j<levels;j++){
      const b=base+3.24*j;
      box(len/2,b+.47,.055,len,.94,.13,0x57585a);
      box(len/2,b+.918,.132,len,.068,.17,silver);
      box(len/2,b+.018,.169,len,.089,.21,charcoal);
      for(let i=0;i<n;i++){
        const x=(i+.5)*w;
        for(const side of [-1,1]){
          const u=x+side*w*.25;
          light(u,b+2.06,.07,w*.49,2.18,8,(i+j)%5===1?0xdfded6:0xb7b9b8);
          // Blind depths differ from office to office behind the white frames.
          const drop=[0,.31,0,1.32,.62,0,.16,0,.97][(i*5+j*2+side+1)%9];
          if(drop)box(u,b+2.56-drop/2,.104,w*.46,drop,.022,0xb3b4ad);
        }
        box(x,b+2.07,.121,.071,2.2,.1,pale);
        for(const side of [-1,1])box(x+side*(w/2-.117),b+2.07,.137,.059,2.2,.112,pale);
        box(x,b+3.104,.139,w,.059,.112,pale);
        box(x,b+2.59,.126,w,.058,.092,silver);
      }
    }
    for(let i=0;i<=n;i++)box(i*w,base+levels*1.62,.14,.144,levels*3.24,.31,0x777571);
  }
  const a=c-5.17,b=c+5.17,depth=22.77,top=25.66;
  blocker(c,-depth/2,10.34,depth,top,h);
  blocker(25.33,-26.2,30.55,11.86,21.63,h);
  box(c,15.12,-depth/2,10.34,20.65,depth,black);
  frame(a,-depth,-Math.PI/2);curtain(depth,6,9,6);
  frame(b,0,Math.PI/2);curtain(depth,6,9,6);
  frame();
  wall(c,15.87,-.09,9.48,19.32,.47,0x8d513e);
  for(const s of [-1,1]){
    box(c+s*4.65,15.88,.209,.238,19.48,.402,stone);
    box(c+s*5.19,15.35,.036,.245,20.52,.48,stone);
    for(let i=0;i<7;i++)box(c+s*4.926,6.26+i*3.21,.083,.48,.196,.39,stone);
  }
  for(let i=-3;i<=3;i++)light(c+i*1.32,5.47,.045,1.15,1.04,4);
  box(c,6.135,.066,9.61,.22,.49,stone);
  box(c,top-.184,-11.36,10.87,.31,23.51,stone);
  box(c,top,-11.36,10.92,.1,23.57,lead);
  // Projecting service ladder on the return beside the inscription.
  for(const side of [-1,1])box(b+.788,10.94,-1.3+side*.32,.046,11.7,.046,lead);
  for(let j=0;j<36;j++)box(b+.788,5.26+j*.32,-1.3,.044,.039,.69,lead);
  for(const y of [5.34,8.44,11.62,14.86,16.76])
    for(const side of [-1,1])box(b+.43,y,-1.3+side*.32,.77,.056,.056,charcoal);
  // Staining below the last row is concentrated under the uprights.
  for(let i=0;i<17;i++){
    const h=.46+.58*Math.sin(1.28*i)**2;
    wall(c-2.55+i*.317,9.12-h/2,.149,.047+.039*(i%3),h,.013,0x754639);
  }
  inscription(T,add,c);
  const L=30.55;
  wall(25.33,13.13,-26.2,L,16.59,11.86,brick);
  box(25.33,21.5,-26.2,L+.38,.27,12.2,lead);
  frame(10.055,-20.27);curtain(5.56,5,2,5.13);
  frame(26.09,-20.27);curtain(14.52,5,6,5.13);
  frame(40.605,-32.13,Math.PI);curtain(L,5,12,5.13);
  frame();
  for(const x of [14.38,38.69]){
    box(x,13.7,-19.46,2.57,17.68,2,pale);
    box(x,13.57,-18.44,1.98,16,.067,lead);
    for(let i=0;i<5;i++)light(x,6.86+3.17*i,-18.392,1.9,2.87,4);
    box(x,22.58,-19.46,2.69,.14,2.13,silver);
  }
  // Roof of the low teaching wing. Folded supply runs with straps and
  // pedestals, then two rows of rooflights on the opposite return.
  for(let i=0;i<3;i++){
    const x=2.42+i*3.18,z=-12.53-i*1.54;
    box(x,5.52,(z-25)/2,1.07,.82,25+z,silver);
    box((x+a)/2,5.52,z,a-x+1.08,.82,1.08,0xb4b8b8);
    for(let j=0;j<5;j++){
      const t=-24.52+j*2.13;if(t>z)break;
      box(x,5.03,t,1.32,.38,.36,charcoal);box(x,5.52,t,1.116,.875,.08,lead);
    }
    for(let u=x+1.49;u<a;u+=2.11)box(u,5.52,z,.08,.875,1.116,lead);
    box(x,5.51,-25.5,1.87,1.31,2.49,lead);
    for(let k=0;k<6;k++)box(x,6.18,-26.4+k*.342,1.56,.07,.134,charcoal);
  }
  for(const x of [27.55,30.42])for(let j=0;j<4;j++){
    const z=-2.12-j*3.22;
    box(x,4.998,z,2.1,.32,2.09,charcoal);
    box(x,5.19,z,1.97,.14,1.92,silver);
    box(x,5.29,z,1.74,.11,1.66,0xa2b6be);
    box(x,5.36,z,.063,.07,1.68,pale);
  }
  // The two rear branches discharge above non-glazed casings.
  for(const z of [-25.06,-28.41]){
    box(36.04,21.76,z,6.49,.32,2.38,charcoal);
    box(36.04,22.04,z,6.12,.44,1.36,silver);
    for(let i=0;i<5;i++)box(33.17+i*1.38,22.04,z,.085,.51,1.41,lead);
  }
  for(let i=0;i<3;i++){
    const x=14.31+i*2.59;
    box(x,21.89,-27.11,2.13,.66,3.84,0x858789);
    for(let j=0;j<9;j++)box(x,22.27,-28.6+j*.37,1.89,.12,.128,charcoal);
  }
  box(c,26.22,-18,6.3,1.17,6.54,0x7b7c79);
  for(let i=0;i<3;i++){
    box(c-1.84+i*1.84,26.92,-17,1.64,.26,2.1,0xb4b6b5);
    box(c-1.84+i*1.84,27.08,-17,1.3,.07,1.74,0x474e53);
  }
  for(let i=0;i<4;i++){
    const x=c-3.7+1.93*i;
    box(x,27.1,-1.49,.08,3.02,.08,lead);
    box(x,25.81,-1.49,.42,.31,1.27,stone);
    box(x,27.77,-1.31,.21,1.04,.13,pale);
  }
  for(const y of [26.12,27.62])box(c-.8,y,-1.49,6.2,.091,.1,lead);
  finish(id);
}
