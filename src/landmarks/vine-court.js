import {rng} from '../geom.js';
import {exterior,line} from './exterior.js';
import {vineArt} from './vine-art.js';
import {crownArt} from './crown-art.js';
import {bertieAndBella,cafeCorner,cafeEnd,cafeHeight} from './vine-bellas.js';
import {vineMyrtle,receptionPlan,splay} from './vine-myrtle.js';

export {bertieDoor,cafeName} from './vine-bellas.js';
export const vineFront=line([193.1,551],[188.3,616.6]);
const wall=0xc67960,rib=0xb66c57,red=0xaf6553,grey=0x747578,coal=0x38393d,
  frame=0x1d252c,steel=0x949694,ivory=0xfff8e4,pi=Math.PI;
const pitch=3.062,low=15.93,roof=low+pitch,crest=24.92,corner=4.67,lowerWing=17.68;
const zero=line([0,0],[1,0]);

// Cadastral corners are square. Keep the true tangencies on both sides of
// every rounded bay. West has the reception drum. East has two drums.
export function vinePlan(points,east){
  const radius=points.map((_,i)=>(east?i===2||i===3:i===1)?corner:0);
  const ring=[],curves=[],n=points.length;
  const sides=points.map((p,i)=>{
    const q=(i+1)%n,r=radius[i],front=line(points[q],p);
    if(r){
      const prev=line(p,points[(i+n-1)%n]),next=line(p,points[q]);
      const arc=Array.from({length:11},(_,k)=>{
        const a=k*pi/20,u=prev.xy(r*(1-Math.sin(a)),0),v=next.xy(r*(1-Math.cos(a)),0);
        return [u[0]+v[0]-p[0],u[1]+v[1]-p[1]];
      });
      ring.push(...arc);curves.push({i,arc});
    }else ring.push(p);
    return {front,a:radius[q],b:front.len-r};
  });
  // The northwest restaurant wing has one fewer residential storey.
  function split(distance){
    const a=sides[2].front.xy(distance,0),b=sides[4].front.xy(sides[4].b-distance,0);
    const j=ring.indexOf(points[3]);
    return {cap:[a,points[3],points[4],b],body:[...ring.slice(0,j),a,b,...ring.slice(j+2)]};
  }
  if(!east){
    const side=sides[2].front;
    ring.splice(ring.indexOf(points[2]),1,sides[1].front.xy(splay,0),side.xy(side.len-splay,0));
  }
  // The café arcade and the foyer both step in below the upper floors.
  const ground=ring.slice();
  if(!east){
    ground.splice(ground.indexOf(points[3]),2,...cafeCorner(sides[2].front));
    const arc=curves[0].arc;
    ground.splice(ground.indexOf(arc[0]),arc.length,...receptionPlan(sides));
  }
  return {ring,ground,curves,sides,split};
}

export function vineCourt(T,buildings,points,east){
  const mats=vineArt(T),m=exterior(T,buildings,mats),{art,brick}=mats;
  const {box,solid,face,orient,local,obstacle,label,overhang,finish}=m;
  const {ring,ground,curves,sides,split}=vinePlan(points,east);
  const sheet=new T.PlaneGeometry(),shops=crownArt(T),rand=rng(east?193370512:193370513);
  const street=vineMyrtle(T,m,mats,shops,sides);
  const id=east?'w193370512':'w193370513',name=east?'Vine Court East':'Vine Court West';
  const record=buildings.records.find(b=>b.id===id);
  // Both blocks are closed. Preserve the recessed glass line below the overhang.
  const collision=(r,base,top)=>buildings.grid.add({rings:[r],base,top},...record.box);
  record.rings=[ring];record.top=east?roof:low;
  orient(zero);
  if(east)m.slab(ring,roof-.28,.245,0x767271);
  else{
    record.base=cafeHeight-.03;
    const main=split(lowerWing);
    collision(main.body,low,roof);
    collision(ground,0,cafeHeight);
    m.slab(main.cap,low-.28,.236,0x6a675f);
    m.slab(main.body,roof-.28,.236,0x746e66);
    const cut=line(main.cap[3],main.cap[0]);
    orient(cut);
    box(cut.len/2,(low+roof)/2-.144,0,cut.len,roof-low+.309,.19,wall,brick);
    orient(vineFront);
    bertieAndBella(T,m,mats);
  }
  // Brick elevations are assembled in viewer coordinates along each mapped
  // wall. Tall glazed cores continue above the parapet and across the roof.
  const trim=(x,y,z,w,h,c=frame)=>solid(sheet,x,y,z,w,h,1,c);
  const up=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2);
  const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.27);
  function masonry(a,b,y=0,h=roof,d=0,c=wall){
    box((a+b)/2,(y+h)/2,d-.103,b-a,h-y,.206,c,brick);
  }
  function top(a,b,h){
    box((a+b)/2,h,-.093,b-a+.02,.083,.296,coal);
    box((a+b)/2,h-.21,-.201,b-a,.336,.091,grey);
  }
  function window(x,y,w,h,z=.043,k=Math.floor(rand()*8)){
    face(x,y,z,w,h,art.room[k]);
    trim(x,y-h/2,z+.073,w+.06,.071);
    solid(sheet,x,y-h/2+.035,z+.023,w+.06,.103,1,frame,mats.paint,null,up);
    if(k===7){
      trim(x,y+h*.17,z+.074,w,.044);
      solid(sheet,x,y+h*.332,z+h*.055,w,h*.337,1,0xc5cfdc,mats.decals,art.room[3],tilt);
    }
  }
  function pairBays(a,b,rows=4,fins=false){
    const width=b-a,count=Math.max(1,Math.round(width/(fins?4.51:5.61))),step=width/count;
    const w=Math.min(step/(fins?3.4:4.1),1.314);
    for(let i=0;i<count;i++){
      const x=a+step*(i+.5);
      for(const s of [-1,1]){
        const u=x+s*(w*.527+.066);
        for(let k=0;k<rows;k++){
          const y=7.45+pitch*k;
          window(u,y,w,k===rows-1&&fins?2.036:1.329);
          if((i+k)%4===0&&s===1&&!(k===rows-1&&fins))trim(u,y+.829,.042,.31,.146,coal);
        }
      }
      if(fins){
        const X=x-step*.451;
        box(X,12.394,.139,.189,13.118,.356,rib,brick);
        if(i%2===0)box(x,12.394,.121,.118,13.118,.282,rib,brick);
      }
    }
  }
  function stair(a,b,metal=false){
    const w=b-a,x=(a+b)/2;
    box(x,11.076,.098,w,22.174,.646,grey);
    for(let j=0;j<8;j++)trim(a+w*j/8,11.076,.452,.048,22.174,coal);
    for(let k=0;k<6;k++){
      face(metal?x+w*.314:x,4.48+pitch*k,.482,w*(metal?.124:.453),2.792,art.long[0]);
      if(metal)trim(x-w*.156,3.253+pitch*k,.462,w*.544,.055,coal);
    }
    box(x,20.396,-2.034,w,3.65,4.664,grey);
    box(x,22.217,-2.02,w+.105,.105,4.938,frame);
    obstacle(x,-2.02,w,4.93,22.24,roof-.506);
    obstacle(x,.208,w,.465,2.45);
  }
  function shield(x,y,z){
    const shape=[[0,0],[.415,0],[.354,-.511],[0,-.79],[-.354,-.511],[-.415,0]];
    local(x,z,0,()=>{
      m.profile(shape.map(([u,v])=>[u,v+y]),0,.07,ivory);
      for(const [u,v] of [[-.157,-.166],[.157,-.166],[0,-.473]])box(u,y+v,.079,.165,.122,.028,coal);
      label('LIVERPOOL',0,y-1.146,.096,2.047,.355,ivory);
    });
  }
  function tower(a,b){
    const x=(a+b)/2,w=b-a,n=8,d=w/n;
    box(x,(crest+roof)/2-.784,-5.709,w-.173,crest-roof+.624,9.675,red,brick);
    box(x,crest-.488,-5.711,w-.131,.128,9.73,coal);
    obstacle(x,-5.709,w-.133,9.742,crest-.416,roof-.4);
    // Superimposed two-floor glazing with a staggered bond at each pier.
    for(let j=0;j<n;j++){
      const u=a+(j+.5)*d,odd=j%4===1||j%4===2;
      const cut=odd?14.527:17.519;
      face(u,(cut+23.812)/2,.091,d-.249,23.812-cut,art.long[0],0x899baa);
      for(let k=0;k<3;k++)trim(u,cut+(.5+k)*(23.81-cut)/3,.119,d-.249,.074);
      for(let k=0;k<(odd?1:2);k++){
        const y=odd?10.353:7.326+6.128*k;
        face(u,y,.096,d-.27,4.517,art.long[3],0x9ba6b1);
        trim(u,y,.134,d-.267,.083);
      }
      if(odd)face(u,5.269,.064,d-.28,3.429,art.long[3]);
    }
    for(let i=0;i<=n;i++){
      const u=a+i*d,h=i%4===0?crest:crest-.081;
      box(u,h*.5,-.385,i===0||i===n?.47:.297,h,1.735,rib,brick);
      box(u,crest-.155,-.684,.251,.273,1.771,rib,brick);
      obstacle(u,.214,.319,.502,cafeHeight);
    }
    box(x,crest-.108,.075,w,.134,.115,frame);
  }
  // Stepped metal lofts on Myrtle Street. The end box has a blank panel
  // carrying the University crest. The shorter cassettes stop at the glass.
  function lofts(a,b){
    const n=4,d=(b-a)/n;
    for(let i=0;i<n;i++){
      const x=a+d*(i+.5),w=d*(i===3?.974:.716),h=i===3?5.483:4.916;
      const y=roof-1.116+h/2;
      box(x,y,-3.38,w,h,7.71,grey);
      box(x,y+h/2,-3.38,w+.089,.123,7.764,coal);
      obstacle(x,-3.38,w,7.703,y+h/2,roof-.39);
      for(let j=0;j<9;j++)trim(x+w*(j-4)/9,y,.511,.038,h,coal);
      const c=i===3?x-w*.208:x,W=i===3?w*.512:w*.815;
      face(c,y+.146,.545,W,h-.713,art.long[1]);
      for(const k of [-1,0,1])box(c,y+k*1.183,.579,W,.071,.115,frame);
      if(i===3)shield(x+w*.264,y+1.136,.53);
    }
  }
  function ribbon(a,b,k=3,z=.057,h=cafeHeight){
    const n=Math.max(1,Math.round((b-a)/1.56)),w=(b-a)/n;
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*w;
      face(x,h/2,z,w,h,art.long[k],k===3?0x979faa:0xf1eddf);
      box(x-w/2,h/2,z+.025,.083,h,.139,frame);
    }
    box((a+b)/2,h*.528,z+.03,b-a,.15,.116,frame);
    box((a+b)/2,.111,z+.052,b-a,.127,.133,coal);
  }
  function entrance(x,title,display=2){
    box(x,1.67,.241,3.427,3.355,.57,frame);
    face(x,1.453,.545,3.126,2.664,art.long[display]);
    for(const u of [x-1.139,x,x+1.139])box(u,1.477,.575,.075,2.741,.095,frame);
    for(const u of [x-.146,x+.146])box(u,1.144,.65,.035,.657,.076,steel);
    box(x,1.071,.612,3.119,.058,.044,ivory);
    box(x,2.992,.569,3.337,.473,.195,title?coal:0x823964);
    // Both courts share nine text slots. Pack the pair of equal-sized
    // entrance titles together, leaving the shop artwork below intact.
    if(title?.startsWith('VINE COURT ')){
      const [u,v,w,h]=art.text('VINE COURT EAST   VINE COURT WEST');
      face(x,2.994,.705,2.88,.261,[u+(east?0:.519)*w,v,(east?.464:.481)*w,h],ivory);
    }else if(title)label(title,x,2.994,.705,2.88,.261,ivory,false);
    box(x-1.425,1.3,.661,.151,.254,.045,frame);
    obstacle(x,.284,3.497,.598,3.33);
    overhang(x,2.754,.56,3.179,.415);
  }
  function plinth(a,b){
    masonry(a,b,0,cafeHeight,0,red);
    const n=Math.max(1,Math.round((b-a)/4.87)),w=(b-a)/n;
    for(let j=0;j<n;j++){
      const u=a+w*(j+.5);
      window(u,4.333,w*.79,1.482,.057,j%4);
      if(j%3===0)face(u,1.342,.04,w*.65,2.593,art.long[3]);
      else window(u,1.554,w*.646,1.527);
      if(j%3===2)box(u,2.794,.075,.346,.146,.135,steel);
    }
  }
  function vine(x){
    label('VINE COURT',x,6.482,.166,3.512,.619);
  }
  for(let i=0;i<sides.length;i++){
    const {front,a,b}=sides[i],w=b-a;
    orient(front);
    const myrtle=i===(east?2:1),flank=i===(east?1:2);
    // Cut both walls at the same plane across the lower northern wing.
    const tip=!east&&i===3,left=!east&&i===2,right=!east&&i===4;
    const l=left?lowerWing:myrtle&&!east?splay:a,r=right?b-lowerWing:left?b-splay:b;
    if(!tip){masonry(l,r,cafeHeight,roof);top(l,r,roof)}
    if(tip||left||right){
      const start=right?r:a,end=left?l:b;
      masonry(start,end,cafeHeight,low);top(start,end,low);
      if(tip){
        pairBays(start,5.18,3);pairBays(10.57,end,3);
        for(const x of [5.226,6.865,8.467,10.118]){
          box(x,10.885,.164,.331,10.07,.51,red,brick);
          if(x<10)face(x+.788,10.89,.047,1.147,9.21,art.long[0]);
        }
      }else if(right){
        // Hanging screens and the two brick piers over the double-height
        // lounge. The columns continue down to the edge of the colonnade.
        pairBays(end-5.218,end,3);
        for(let i=0;i<9;i++){
          const x=start+(i+.5)*1.384;
          face(x,10.842,.068,1.379,9.9,art.long[0]);
          trim(x-.681,10.842,.12,.046,9.884);
        }
        for(const d of [6.438,11.62]){
          const x=end-d;
          box(x,8.518,.078,.642,17.036,.723,wall,brick);
          box(x,17.024,-.035,.667,.069,.751,coal);
          obstacle(x,.024,.635,.643,16.974);
          box(x-2.582,11.334,.213,2.654,10.765,.264,0xffffff,mats.screen);
        }
      }else{
        // On Chatham Street the perforated brick panel above the sign
        // is flanked by two narrow vertical strips of glass.
        pairBays(start,8.76,3);pairBays(13.84,end,3);
        const y=(low+cafeHeight)/2,height=low-cafeHeight;
        face(11.3,y,.042,4.237,height,art.long[0]);
        for(const x of [9.15,13.45]){
          box(x,y,.061,.593,height,.624,red,brick);
          box(x,y+height/2,.072,.604,.076,.639,coal);
        }
        box(11.3,y,.124,2.56,height,.259,0xffffff,mats.screen);
        for(const x of [10.02,12.58])box(x,y,.145,.099,height,.266,red,brick);
        box(11.3,5.865,.114,3.74,.095,.43,frame);
      }
    }
    if(tip)continue;
    if(myrtle){
      if(east){
        pairBays(a,27.52);pairBays(27.52,b-4.338,4,true);pairBays(b-4.338,b);
        street.eastWall(a,b);
      }else{
        pairBays(splay,4.398);tower(4.398,17.17);
        pairBays(17.17,24.516);pairBays(24.516,b,4,true);
        box(2.678,21.037,-6.375,3.352,5.054,9.135,wall,brick);
        obstacle(2.678,-6.375,3.352,9.135,23.564,roof-.373);
        shield(2.678,22.504,-1.732);
        street.subway();
        street.westWall(b);
      }
      lofts(east?21.58:24.467,b+.91);
    }else if(flank){
      if(east){
        tower(a,a+12.711);pairBays(a+12.711,35.26);pairBays(35.26,b,4,true);
        ribbon(a,a+12.711);plinth(a+12.711,b);
        const [u,v,s,t]=art.wrap;
        face(a+3.17,2.91,.191,6.331,5.675,[u+s*.682,v,s*.318,t]);
        vine(a+2.26);
        stair(34.412,37.017);
      }else{
        pairBays(lowerWing,34.855,4,true);pairBays(34.855,b-17.72);
        pairBays(b-4.341,b-splay);plinth(cafeEnd,b-17.72);
        tower(b-17.72,b-4.341);
      }
    }else{
      const isLane=i===(east?3:0),court=i===(east?6:5),side=i===(east?5:6);
      if(isLane){
        if(east){
          pairBays(a,b-14.58,4,true);tower(b-14.58,b-1.426);
        }else{
          tower(a+1.225,a+14.58);pairBays(a+14.58,b,4,true);
        }
        const cut=east?b-20.72:a+20.72;
        street.lane(east,a,b);
        entrance(east?b-18.27:a+18.27,east?'VINE COURT EAST':'VINE COURT WEST');
        plinth(east?a:cut,east?cut:b);
      }else{
        const end=right?b-cafeEnd:b;
        pairBays(l,r,4,w>18&&!court);
        if(end>a+2.2)plinth(a,end);
        if(side||court||east&&i===7){
          const x=court?(east?5.672:b-6.236):w*.526;
          ribbon(x-2.349,x+2.349,2,.117);
          entrance(x,east?(court?'BLOCK E':side?'BLOCK D':'BLOCK F'):(court?'BLOCK B':'BLOCK C'));
          if(side)stair(x+2.512,x+5.411);
        }else if(east&&i===0)stair(7.492,10.473);
        else if(right)stair(r-4.692,r,true);
      }
    }
  }
  // Curve each strip of glass with the brickwork, including the tall centre
  // lights and the smaller opening window at either end of each ribbon.
  for(const {i,arc} of curves){
    for(let j=0;j<arc.length-1;j++){
      const chord=line(arc[j+1],arc[j]),w=chord.len;
      orient(chord);
      masonry(-.022,w+.022,cafeHeight,roof);
      trim(w/2,roof-.041,.051,w+.032,.085);
      if(east&&i===2){
        const [u,v,s,t]=art.wrap;
        face(w/2,2.932,.159,w+.019,5.798,[u+s*(.255+.427*(9-j)/10),v,.427*s/10,t]);
      }else street.roundedBay(j,w,east);
      if(j===0||j===9)continue;
      for(let row=0;row<4;row++){
        const y=7.638+pitch*row,high=(row>0||i===2)&&j>2&&j<7,h=high?2.451:1.285,Y=y-(high?.581:0);
        face(w/2,Y,.042,w+.016,h,art.room[row%2?3:0]);
        trim(0,Y,.078,.042,h);
        trim(w/2,Y-h/2,.111,w+.023,.063);
        if(high)trim(w/2,y-.651,.093,w+.012,.048);
      }
    }
  }
  finish(name+' · brick ranges and glazed pavilions');
  // Sedum fields, service bays, solar-thermal collectors and paired fan
  // grilles are laid out in the long axis of each wing, clear of the cores.
  function plant(a,b,h,d=13.14){
    const x=(a+b)/2,w=b-a,z=-d/2;
    box(x,h-.24,z,w,.11,d,0x736e65);
    box(x,h-.166,z,w-.946,.093,d-1.032,0x65704c);
    for(let i=0;i<29;i++){
      const X=x+(rand()-.5)*(w-3.268),Z=z+(rand()-.5)*(d-3.064);
      solid(sheet,X,h-.108+i*.00047,Z,1.7+rand(),.9+rand(),1,i%2?0x69784c:0x747545,mats.paint,null,up);
    }
    box(x,h-.071,z,w-.217,.106,1.09,0xa19b8a);
    if(w<10.28)return;
    const n=Math.floor((w-1.15)/2.976);
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)*.5)*2.976;
      m.piece(u,h+.296,z+2.551,2.518,.105,3.247,0x383b43,.22);
      m.piece(u-.024,h+.394,z+2.551,2.358,.082,3.112,0x243541,.22);
      for(const k of [-1,0,1])m.piece(u-.045,h+.442,z+2.551+k*.756,2.37,.027,.039,steel,.22);
    }
    for(const u of [x-1.376,x+1.38]){
      box(u,h+.328,z-2.337,2.051,.899,2.43,steel);
      obstacle(u,z-2.337,2.051,2.43,h+.797,h-.363);
      for(const s of [-1,1]){
        m.rod(u,h+.761,z-2.337+s*.562,u,h+.849,z-2.337+s*.562,.451,coal);
        for(let j=-2;j<=2;j++)box(u,h+.87,z-2.337+s*.562+j*.143,.723,.037,.041,grey);
      }
    }
  }
  if(east){
    orient(sides[1].front);plant(18.72,42.996,roof,13.357);
    orient(sides[0].front);plant(.44,31.942,roof);
    orient(sides[3].front);plant(1.26,25.153,roof);
    orient(sides[2].front);plant(5.173,20.702,roof,11.861);
  }else{
    orient(vineFront);plant(.816,lowerWing-.6,low);plant(15.629,45.258,roof,13.945);
    orient(sides[0].front);plant(15.454,42.937,roof);
    orient(sides[1].front);plant(17.672,23.249,roof,10.846);
  }
  finish(name+' · sedum, solar collectors and ventilation',165);
  return m.root;
}
