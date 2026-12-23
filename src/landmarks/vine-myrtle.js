import {line} from './exterior.js';
import {cafeHeight as height} from './vine-bellas.js';

// Distances run east along each Myrtle Street frontage. The west block
// has a splayed shop corner, then a recessed foyer under the round bay.
export const splay=2.32;
const reveal=1.73,returnDepth=5.93,foyerWidth=4.31;
const frame=0x25292e,aluminium=0xb1b2ac,berry=0x9c2462,white=0xfffcec;
const band=3.08,bandH=.78,head=band+bandH/2;
const doorRadius=1.33,doorInset=1.31;

export function receptionPlan(sides){
  const {front,b}=sides[1],side=sides[0].front,x=b-foyerWidth;
  // Order follows the footprint from the avenue to Myrtle Street.
  return [side.xy(returnDepth,0),side.xy(returnDepth,-reveal),
    side.xy(3.67,-reveal),front.xy(b+.44,-reveal),
    front.xy(x,-reveal),front.xy(x,0)];
}

export function vineMyrtle(T,m,mats,shops,sides){
  const {face,box,solid,arc,orient,local,obstacle,rod,overhang}=m;
  const {art,brick}=mats;
  const sheet=new T.PlaneGeometry();
  const flat=(x,y,z,w,h,c)=>solid(sheet,x,y,z,w,h,1,c);
  function strip([u,v,s,t],i,n){
    return [u+s*i/n,v,s/n,t];
  }
  function panel(a,b,k,z,film){
    const x=(a+b)/2,w=b-a;
    const glass=k==='glass'||k==='door';
    const vent=k==='vent';
    if(glass)face(x,1.4,z,w,2.71,k==='door'?art.door:film);
    else if(vent){
      for(let j=0;j<4;j++)face(x,.375+j*.66,z,w,.664,art.louvre);
    }else flat(x,1.39,z,w,2.69,k==='dark'?0x373f47:0x73777b);
    if(vent||k==='door'){
      for(const y of [.87,1.21])box(b-.15,y,z+.083,.034,.031,.13,aluminium);
      box(b-.15,1.04,z+.14,.032,.39,.035,aluminium);
      if(!vent)face(x,1.52,z+.012,.218,.168,art.automatic);
    }
  }
  // The top lights run independently of the doors and ventilation cabinets.
  function curtain(a,b,kinds,z=0,lights='gggd',start=0){
    const w=b-a,x=(a+b)/2,step=w/kinds.length,h=height-head;
    for(let j=0;j<kinds.length;j++){
      const u=a+step*j,c=u+step/2;
      // One continuous reflection across adjacent panes, including the
      // ten facets of the mail room, instead of one building in each pane.
      const film=strip(art.storefront,(start+j)%5,5);
      panel(u,u+step,kinds[j],z,film);
      const type=lights[j%lights.length];
      if(type==='g')face(c,head+h/2,z,step,h,film,0xd9e3e8);
      else if(type==='v')for(let y=0;y<3;y++)face(c,head+(y+.5)*h/3,z,step,h/3+.003,art.louvre);
      else flat(c,head+h/2,z,step,h,type==='d'?0x34383d:0x828587);
      box(u,height/2,z+.031,.064,height,.123,frame);
    }
    box(b,height/2,z+.031,.064,height,.123,frame);
    for(const [y,t] of [[.092,.164],[band-bandH/2,.073],[head,.076],[height-.048,.096]])
      box(x,y,z+.046,w,t,.119,frame);
    box(x,band,z+.057,w,bandH-.04,.059,berry);
    overhang(x,height-.107,z+.028,w,.38);
  }
  function lamp(x,z=.25){
    box(x,3.03,z,.322,.217,.236,frame);
    box(x,2.967,z+.098,.271,.12,.113,white);
  }
  function cross(x){
    // Green cases and brighter inset acrylic faces.
    for(const [w,h] of [[.705,.223],[.223,.705]]){
      box(x,band,.232,w,h,.203,0x0f5a35);
      flat(x,band,.337,w-.044,h-.044,0x1fdb4e);
      flat(x,band,.343,w-.086,h-.086,0x63ff67);
    }
  }
  function chemist(){
    // Two dark bays, a purple full-height film, then the narrow glazed entry.
    const left=19.97,right=27.52,w=right-left,x=(left+right)/2;
    curtain(left,right,['glass','glass','glass','glass','glass','door'],0,'gggggg');
    box(x,band,.136,w,.869,.153,0xccced2);
    face(x,band,.219,w-.023,.835,art.chemist);
    for(const u of [left+1.24,right-1.24])cross(u);
    face(left+.634,1.408,.115,1.16,2.437,art.services);
    face(left+2.513,2.168,.125,2.393,.45,art.first);
    face(left+3.323,1.453,.128,.504,.67,art.services);
    face(left+4.696,1.399,.118,1.787,2.426,art.emergency);
    // Shelves visible at the foot of the front windows behind the vinyl.
    for(const [u,length] of [[left+1.315,2.337],[left+5.64,.569]]){
      for(let j=0;j<3;j++){
        const y=.31+j*.242;
        flat(u+length/2,y,.039,length,.035,0xc4c6b6);
        for(let i=0;i<Math.floor(length/.117);i++){
          const colour=[0x9faca2,0x69989a,0xad9386,0x93a165,0xc4baa4][(i*3+j)%5];
          flat(u+.06+i*.117,y+.101,.037,.099,.174,colour);
        }
      }
    }
    box(right-.636,2.592,.117,1.26,.167,.133,frame);
    face(right-.69,1.077,.09,1.086,.176,art.first);
    box(right-.618,.069,.227,1.32,.098,.501,0x65625c);
    box(right-1.173,1.39,.055,.046,2.47,.097,aluminium);
    overhang(x,2.642,.16,w,.197);
    // Slim parking plate at the right jamb, near the outer edge of the flags.
    local(27.78,2.756,-.21,()=>{
      rod(0,.019,0,0,2.96,0,.037,0x63676c);
      box(0,2.563,.04,.439,.467,.036,frame);
      face(0,2.563,.063,.418,.444,art.parking);
      obstacle(0,0,.081,.083,2.96);
    });
  }
  function eastWall(a,b){
    curtain(a,19.97,['glass','glass','door','door','plain','plain','vent','vent','plain','plain'],0,'ggvgppvdpg');
    lamp(11.44,.147);lamp(18.96,.147);
    chemist();
    // Beyond the pharmacy three sets of narrow brick piers frame a
    // vent above pierced masonry, a short light and a full-height bay.
    const pitch=(b-4.338-27.52)/9;
    for(let i=0;i<9;i++){
      const lo=27.52+i*pitch,mid=lo+pitch/2,width=pitch-.33;
      box(lo,height/2,.023,.326,height,.432,0xbb6e54,brick);
      if(i%3===0){
        box(mid,height/2,-.13,pitch,height,.256,0xc67960,brick);
        face(mid,4.965,.018,width,1.363,art.louvre);
        flat(mid,1.374,.023,width,2.553,frame);
        box(mid,1.374,.073,width,2.553,.084,0xffffff,mats.screen);
        lamp(mid,.148);
      }else{
        curtain(lo,lo+pitch,[i===5||i===8?'door':'glass'],0,'v');
        if(i%3===1)box(mid,.648,.024,pitch,1.296,.241,0xc67960,brick);
      }
    }
    curtain(b-4.338,b,['glass','glass','glass']);
    const [u,v,s,t]=art.wrap;
    face(b-2.164,2.916,.186,4.331,5.664,[u,v,s*.255,t]);
  }
  function shopPoster(x,y,z,i,w,h){
    solid(sheet,x,y,z,w,h,1,0xffffff,shops.decals,shops.art.foods[i]);
  }
  function subway(){
    const front=sides[1].front,side=sides[2].front;
    const diagonal=line(side.xy(side.len-splay,0),front.xy(splay,0));
    orient(diagonal);
    const w=diagonal.len,x=w/2;
    box(x,(height+18.99)/2,-.105,w+.047,18.99-height,.214,0xc67960,brick);
    box(x,18.972,-.089,w+.06,.121,.294,frame);
    for(let j=0;j<4;j++)face(x,7.58+j*3.062,.048,1.42,1.343,art.room[j+1]);
    m.label('VINE COURT',x,6.401,.114,2.908,.522,white);
    curtain(0,w,['glass','glass','glass']);
    face(x,4.63,.127,1.612,2.307,art.subwayFilm);
    for(const dx of [-.825,.825])box(x+dx,4.63,.119,.071,2.35,.116,frame);
    box(x,band,.189,2.95,.731,.235,berry);
    face(x,band,.315,2.88,.67,art.subway);
    shopPoster(x,1.568,.133,1,1.147,.818);
    lamp(.294,.13);
    orient(side);
    curtain(side.len-17.72,side.len-4.341,['plain','dark','dark','glass','glass','glass','glass','glass'],0,'gggd');
    curtain(side.len-4.341,side.len-splay,['door','glass']);
    box(side.len-3.333,2.527,.132,1.964,.114,.172,aluminium);
    orient(front);
    curtain(splay,4.398,['glass','glass']);
    face(splay+.523,2.39,.124,.692,.294,art.open);
    curtain(4.398,17.17,['glass','glass','glass','glass','dark','plain','plain','dark'],0,'ggggddvv');
    const length=10.27,mid=splay+length/2;
    box(mid,.109,.57,length,.207,1.212,0xa09689);
    box(mid,.211,.57,length+.031,.04,1.257,0xbeb2a2);
    for(const y of [.352,1.18])rod(splay,y,1.114,splay+length,y,1.114,.031,aluminium);
    for(let j=0;j<=7;j++){
      const u=splay+j*length/7;
      rod(u,.154,1.114,u,1.177,1.114,.036,aluminium);
      if(j<7)for(let i=1;i<=8;i++)box(u+i*length/63,.764,1.114,.016,.807,.019,aluminium);
    }
    for(const [i,u] of [splay+1.52,splay+4.494].entries()){
      box(u,.755,1.154,2.73,.736,.017,0xf0efdf);
      face(u-.655,.746,1.179,1.29,.504,i?art.subway:art.breakfast);
      shopPoster(u+.696,.755,1.176,i,1.298,.72);
    }
    obstacle(mid,.569,length,1.18,1.233);
  }
  function westWall(b){
    curtain(17.17,24.516,['vent','vent','plain','dark','vent','vent'],0,'pvdppv');
    lamp(20.75,.175);
    const end=b-foyerWidth,n=4,step=(end-24.516)/n;
    for(let j=0;j<n;j++){
      const x=24.516+j*step,mid=x+step*.5;
      // Brick screens in front of recessed backing alternate with doors.
      box(x+step*.242,height/2,-.109,step*.484,height,.218,0xbb6950,brick);
      for(const [y,h] of [[1.309,2.462],[4.392,2.651]]){
        if(j%2===0&&y<2){
          const center=x+step*.24;
          face(center,y,.071,1.269,h,art.door);
          face(center,y+.223,.087,.218,.168,art.automatic);
          box(center+.48,1.113,.122,.039,.429,.09,aluminium);
        }
        else{
          flat(x+step*.24,y,.017,1.431,h,frame);
          box(x+step*.24,y,.083,1.403,h,.095,0xffffff,mats.screen);
        }
      }
      lamp(x+step*.24,.126);
      curtain(mid,x+step,['glass','glass'],0,'gg');
      for(const u of [x,mid])box(u,height/2,.086,.216,height,.354,0xb36b56,brick);
    }
    reception();
  }
  function reception(){
    const {front,b}=sides[1],plan=receptionPlan(sides);
    const {front:side}=sides[0];
    orient(line([0,0],[1,0]));
    const soffit=[...plan,front.xy(b,0)];
    for(let j=1;j<=10;j++){
      const a=j*Math.PI/20,corner=side.xy(sides[0].a*(1-Math.cos(a)),0);
      const p=front.xy(b+sides[0].a*Math.sin(a),0),end=side.xy(0,0);
      soffit.push([corner[0]+p[0]-end[0],corner[1]+p[1]-end[1]]);
    }
    m.slab(soffit,height,.127,0xc1b7a6);
    for(let i=0;i<plan.length-1;i++){
      const span=line(plan[i+1],plan[i]);
      orient(span);
      const count=Math.max(1,Math.round(span.len/1.38));
      curtain(0,span.len,Array(count).fill(i===1?'door':'glass'),0,'ggggg');
      if(i===2)face(span.len/2,1.37,.108,span.len*.908,2.41,art.long[2]);
    }
    orient(front);
    for(const [x,d] of [[-.36,-.656],[1.31,-1.057],[2.694,-2.016],[3.527,-3.615]]){
      m.post(b+x,height-.148,d,.142,.043,frame);
      m.post(b+x,height-.175,d,.112,.023,white);
    }
    // The revolving door and the glazed cylinder share a centre. Keep
    // the floor collision rounded so the remaining soffit stays walkable.
    const x=b-1.768,r=doorRadius,z=-doorInset;
    const drum=(radius,y,h,c,t=null,a=Math.PI/2)=>arc(x,z,radius,a,y-h/2,y+h/2,.045,c,t?mats.decals:mats.paint,t,18);
    drum(r,1.366,2.725,0xf3f5f7,art.door);
    drum(r,(head+height)/2,height-head,0xb3c2ca,art.storefront);
    drum(r+.015,band,bandH,berry);
    drum(r+.026,band,.405,white,art.text('Reception'),.774);
    drum(r+.032,1.228,.142,berry);
    drum(r+.047,1.228,.12,white,art.vine,.279);
    for(const [y,h] of [[.105,.14],[2.649,.16],[head,.085],[height-.156,.202]])drum(r+.047,y,h,frame);
    for(let i=-3;i<=3;i++){
      const angle=i*Math.PI/6,u=x+r*Math.sin(angle),d=z+r*Math.cos(angle);
      rod(u,head,d,u,height-.142,d,.029,frame);
      if(i===0)continue;
      rod(u,.11,d,u,2.609,d,.039,aluminium);
      obstacle(u,d,.103,.141,height);
    }
    for(let j=0;j<4;j++){
      const angle=(j-1.5)*.685;
      local(x,z,angle,()=>obstacle(0,.63,.89,1.414,height));
    }
    face(x-.329,1.585,z+r,.175,.147,art.automatic);
    m.contact(x,.083,z+.71,2.794,1.302);
  }
  function lane(east,a,b){
    const lo=east?b-20.72:returnDepth,hi=east?b:a+20.72;
    if(east){
      curtain(lo,hi-4.67,['glass','glass','door','door','plain','glass','glass','plain','glass','glass'],0,'ggpgddgg');
      curtain(hi-4.67,hi,['glass','glass','glass'],0,'ggg');
      face(hi-2.36,1.269,.123,3.702,.887,art.mail);
    }else curtain(lo,hi,['glass','glass','glass','glass','glass','glass','glass','glass','glass','glass','glass'],0,'ggggg');
  }
  function roundedBay(j,w,east){
    if(east){
      curtain(0,w,['glass'],0,'g',9-j);
      if(j>=4&&j<=6)face(w/2,4.623,.135,w+.021,1.929,strip(art.envelope,6-j,3));
    }
    // Slice one inscription across the chords so the baseline follows the brick.
    if(j>=2&&j<=7){
      const letter=strip(art.text('VINE COURT',true),7-j,6);
      face(w/2+.011,6.401,.062,w+.017,.727,letter,0x422f27);
      face(w/2,6.439,.101,w+.017,.727,letter,0xf4eee1);
    }
  }
  return {westWall,eastWall,subway,lane,roundedBay};
}
