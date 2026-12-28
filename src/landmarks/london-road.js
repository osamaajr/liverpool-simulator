import {road} from './pembroke-plan.js';
import {gill,moor,market,londonStops} from './london-plan.js';

const gold=0xdab25b,white=0xe9e7e0,granite=0xb2aba0;
export function londonRoad(m,mat,{patch,pave,stripe,run,mouth,ribbon},join){
  const roadbed=(fn,a,b,c,d,h=.047)=>patch(fn,a,b,c,d,h,0xd8dbe5,mat.asphalt);
  roadbed(road,-447.12,join,-5.58,5.58,.018);
  pave(-447.12,join,5.5,12.46);
  pave(-447.12,join,-5.5,-13.4);
  // Hardstanding behind Monument Buildings. End the exposed access
  // lane at the loading bays and carry the flags up to the walls.
  patch(road,-302.5,-263.92,-21.77,-42.16,.04,0xbeb9b0,mat.flags);
  patch(road,-263.92,-255.51,-21.77,-36.77,.04,0xbeb9b0,mat.flags);
  roadbed(road,-275.18,-263.24,-23.58,-38.32,.044);
  for(const u of [-270.83,-268.29,-265.75]){
    stripe(road(u,-23.93),road(u,-28.99),.078,white,.058);
  }
  // Service aprons and narrow cuts between the shops. Keep the double
  // stair and Pembroke Studios clear of the adjacent carriageways.
  for(const [a,b,c,d] of [[-381,-325,18,36.43],[-314,-283,31.5,39.06],[-271,-257.07,18.81,31.8]])
    patch(road,a,b,c,d,.033,0xb6b5b3,mat.flags);
  // The market is a broad paved triangle, with an access lane along the
  // shops. Fan the courses out to the opposite arm of London Road.
  const top=u=>u< -370.3?-39.8-.26*(u+370.3):-39.8-.396*(u+370.3);
  for(let u=-434;u< -310;u+=2){
    const edge=j=>t=>road(u+t*2,-13.4+(top(u+t*2)+13.4)*j/36);
    for(let j=0;j<36;j++)ribbon(edge(j),edge(j+1),3,.031,0xe9e6de,mat.flags);
  }
  for(let u=-440;u< -328;u+=2)
    patch((x,d)=>road(x,top(x)+d),u,u+2,-14,.11,.034,0xdcd7cc,mat.flags);
  for(const x of [-404,-391.5,-379,-366.5,-354,-341.5,-329]){
    const n=top(x)+3;
    patch(road,x,x+.43,-11,n,.043,0xc7c0b4,mat.flags);
  }
  for(const d of [-13,-19,-25,-31])pave(d===-31?-391:-413,-322,d,d-.57,0xc3bdaf,.044);
  for(const [s,segments] of [
    [-1,[[-447.12,-407],[-407,-341.92],[-341.92,-332.4],[-328.4,-324.12],[-315.1,-307.8],[-303.8,join]]],
    [1,[[-447.12,-419.35],[-406.96,-400.13],[-400.13,-341.92],[-341.92,-332.4],[-328.4,-325.07],[-313.51,-307.8],[-303.8,-287.29],[-275.88,join]]]
  ]){
    for(const [a,b] of segments){
      run(a,b,5.54*s,.43,0x5b5955,.047);
      m.walks?.run(road,a,b,5.46*s,s,{road:.018,width:2.89,base:.025,rise:.117});
      if(b===-341.92)continue;
      for(const d of [5.26,5.09])run(a,b,d*s,.084,gold,.043);
    }
    for(const u of [-305.8,-330.4]){
      patch(road,u-1.99,u+1.99,s*5.45,s*6.82,.062,0xd49b8b,mat.crossDecals,mat.crossArt.tactile);
      for(let j=0;j<20;j++)stripe(road(u+s*1.794,-5.3+j*.55),road(u+s*1.794,-5.16+j*.55),.101,white,.063);
    }
    for(const u of [-267.42,-291.64,-311.89,-326.18,-339,-373.11,-402.65]){
      run(u-.29,u+.29,s*5.17,.382,0x2c2d2d,.056);
      for(let j=0;j<7;j++)run(u-.243+j*.08,u-.21+j*.08,s*5.17,.29,0x797876,.063);
    }
  }
  // The Lower Gill corner sweeps back much further on the old house side.
  mouth(1,-287.29,-275.88,-284.17,-277.38,8.79,8.79);
  mouth(1,-325.07,-313.51,-323.07,-315.29,8.54,8.54,true);
  mouth(-1,-324.12,-315.1,-323.64,-318.6,8.36,8.36,true);
  mouth(1,-419.35,-406.96,-414.51,-408.19,8.45,8.45);
  const greek=(x,d)=>road(x-413.7+.283*d,d);
  for(const [fn,r,start,end] of [[gill,3.4,8.76,48.7],[moor,3.89,8.52,58.42],[market,2.52,-8.34,-55.41],[greek,3.16,8.42,19.4]]){
    roadbed(fn,-r,r,start,end,.048);
    for(const k of [-1,1]){
      const w=k*r;
      if(fn!==market)patch(fn,w,w+k*(fn===gill?5.45:3.4),start,end,.035,0xe2dfd9,mat.flags);
      stripe(fn(w,start),fn(w,end),.194,granite,.061);
      for(const offset of [.25,.414])stripe(fn(w-offset*k,start),fn(w-offset*k,end),.078,gold,.057);
      if(fn===moor||fn===market){
        patch(fn,w,w+k*.88,start,start+Math.sign(start)*2.85,.063,0xd99e8e,mat.crossDecals,mat.crossArt.tactile);
        for(let i=-r+.19;i<r;i+=.54){
          const d=start+Math.sign(start)*1.51+k*1.27;
          stripe(fn(i,d),fn(i+.14,d),.101,white,.062);
        }
      }
    }
    if(fn===moor||fn===market){
      const sign=fn===market?-1:1,stop=fn===market?-16:19.5;
      stripe(fn(-r+.2,stop),fn(r-.22,stop),.24,white,.061);
      stripe(fn(1.64*sign,start+sign*3.1),fn(1.64*sign,end),.126,white,.061);
    }
  }
  for(const k of [-1,1])for(const j of [14,19.6,25.2,30.8,36.4]){
    stripe(gill(k*1.42,j),gill(k*3.16,j),.085,white,.058);
    stripe(gill(k*1.42,j),gill(k*1.42,j+4.92),.085,white,.058);
  }
  // Marquis Street passes behind the terrace and meets Moor Place on the other side.
  roadbed((u,d)=>road(u,38.3-.037*(u+317.6)+d),-379,-321.27,-2.62,2.62,.051);
  for(const s of [-1,1]){
    for(let i=-295;i<join-1;i+=3.01)run(i,Math.min(i+1.31,join),s*2.93,.102,white,.05);
    for(let i=-445;i< -341;i+=3.08)run(i,i+1.32,s*2.86,.108,white,.045);
  }
  for(const [a,b] of [[-446,-337.36],[-300.3,join]]){
    for(let i=a;i<b;i+=5.92)run(i,Math.min(i+3.11,b),.12,.113,white,.05);
  }
  // Box junction between the two separate signal crossings. Clip the
  // diagonals in local metres so none of the hatch overruns the outline.
  const l=-325.7,r=-310.83;
  for(const k of [-1,1]){
    run(l,r,k*5.26,.113,gold,.057);
    const x=k<0?l:r;
    stripe(road(x,-5.26),road(x,5.26),.12,gold,.058);
    for(let u=l-9.14;u<r;u+=3.16){
      const point=t=>road(u+t,k*(t-5.26));
      stripe(point(Math.max(0,l-u)),point(Math.min(10.52,r-u)),.095,gold,.056);
    }
  }
  // Advanced cycle stop lines on both approaches, oriented for UK traffic.
  for(const [a,b,s] of [[-341.4,-337.4,-1],[-296.4,-300.3,1]]){
    for(const u of [a,b])stripe(road(u,0),road(u,s*5.33),.207,white,.058);
    run(Math.min(a,b),Math.max(a,b),0,.128,white,.056);
    const wheel=(x,y,X,Y)=>stripe(road((a+b)/2+x*s,s*(2.67+y)),road((a+b)/2+X*s,s*(2.67+Y)),.083,white,.059);
    for(const k of [-1,1])for(let j=0;j<16;j++){
      const pt=i=>[.26+.34*Math.sin(i*Math.PI/8),k*.63+.344*Math.cos(i*Math.PI/8)];
      wheel(...pt(j),...pt(j+1));
    }
    for(const p of [[.26,-.63,.26,0],[.26,0,-.26,-.27],[-.26,-.27,.26,-.63],
      [-.26,-.27,-.26,.39],[-.26,.39,.26,0],[.26,.63,-.55,.31],[-.55,.31,-.62,.55],[-.37,-.46,-.37,-.19]])wheel(...p);
  }
  for(const {u,side:s,from:a,to:b} of londonStops){
    run(a,b,s*5.19,.247,gold,.057);
    for(let x=a;x<b-.47;x+=2.81)run(x,Math.min(b,x+1.17),s*2.68,.103,gold,.058);
    for(const x of [a,b])stripe(road(x,s*2.63),road(x,s*5.26),.11,gold,.059);
    patch(road,u+3.31*s,u-3.31*s,4.98*s,3.02*s,.051,gold,mat.decals,mat.art.bus);
  }
  for(const [x,s] of [[-353.41,-1],[-393.33,-1],[-290.3,1],[-270.61,1]]){
    const p=(v,d)=>road(x-s*v,s*(1.45+d));
    stripe(p(-2.15,0),p(1.42,0),.165);
    for(const j of [-1,1]){
      stripe(p(1.61,0),p(.154,.512*j),.18);
      stripe(p(.154,.512*j),p(.58,0),.131);
    }
  }
  m.finish('Lower Gill Street to London Road · market paving, junction and bus bays',244);
}
