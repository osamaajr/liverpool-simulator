import * as T from 'three';
import {exterior} from './landmarks/exterior.js';
import {finishCabin} from './car-cabin.js';

// The roadster uses compact spaces. The other three cars fit the same
// full-length bays as the saloons and SUVs. Dimensions are in metres.
export const models=[
  {name:'sports coupé',sport:true,colours:[0xffb309,0xf14922],length:2.21,height:1.348,
    speed:22,acceleration:8.4,turnRadius:4.18,radius:.334,spokes:5,
    belt:.81,tail:-1.5,rear:-.61,front:.39,hip:.442,leather:[0x201f25,0x8c2326,0xdb6152]},
  {name:'roadster',sport:true,open:true,colours:[0xca1836,0x127acb],length:1.94,height:1.337,
    speed:19,acceleration:7.1,turnRadius:3.9,radius:.324,spokes:7,
    belt:.794,tail:-.52,front:.48,hip:.442,leather:[0x603624,0xd49253,0xffdeb2]},
  {name:'luxury saloon',colours:[0x202b47,0xedece6],length:2.21,height:1.47,
    speed:18.5,acceleration:6.1,turnRadius:4.72,radius:.34,spokes:12,
    belt:.894,tail:-1.69,rear:-1.02,front:.48,hip:.51,leather:[0x524437,0xc4a884,0xeedbc6]},
  {name:'luxury SUV',suv:true,colours:[0xc6ab83,0x17463f],length:2.21,height:1.796,
    speed:16.5,acceleration:5,turnRadius:5.05,radius:.368,spokes:6,
    belt:1.015,tail:-2.085,rear:-1.87,front:.675,hip:.748,leather:[0x38322e,0x9e5936,0xf1b278]}
];
const black=0x11171f,grille=0x242933,chrome=0xbfcbd2,red=0xc21025,led=0xe6f8ff;
const pi=Math.PI;
const compactModel=models.find(m=>m.open);
const standardModels=models.filter(m=>!m.open);

// A stable variation per surveyed bay, independent of scene construction
// order and of which car was last driven. Keep the majority everyday cars.
export function bayFinish(x,z,compact){
  const key=Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663);
  const hash=Math.imul(key^(key>>>16),0x45d9f3b)>>>0;
  if(hash%8)return null;
  const model=compact?compactModel:standardModels[(hash>>>4)%standardModels.length];
  return {model,colour:model.colours[hash>>>31]};
}

function alloys(paint,count,sport){
  const m=exterior(T,null,{paint});
  for(let j=0;j<count;j++){
    const a=2*pi*j/count;
    const split=count===5||count===6;
    for(const k of split?[-1,1]:[0]){
      const theta=a+k*.162;
      m.piece(.131*Math.cos(theta),.131*Math.sin(theta),0,.213,split?.025:.034,.016,
        sport?0x9ba3ae:chrome,theta+k*.091);
    }
  }
  m.finish('Alloy spokes');
  return m.root.children[0].geometry;
}

// One tapered glass canopy. Keep the same surfaces in the distant mesh,
// replacing the clear glass with opaque shaded panes at the LOD change.
export function windows(m,l,far){
  const {belt,tail,cowl,rear,front,top,open,sport,suv}=l;
  const base=.79,cap=suv?.742:.676;
  const points=[],colours=[],index=[];
  function pane(a,b,c,d,alpha){
    const i=points.length/3;
    points.push(...a,...b,...c,...d);
    for(let j=0;j<4;j++)colours.push(.65,.8,.96,alpha);
    index.push(i,i+1,i+2,i,i+2,i+3);
  }
  pane([cowl,belt,base],[cowl,belt,-base],[front,top,-cap],[front,top,cap],.17);
  if(!open)pane([tail,belt,-base],[tail,belt,base],[rear,top,cap],[rear,top,-cap],.4);
  for(const s of [-1,1]){
    const a=[cowl,belt,base*s],b=[front,top,cap*s];
    m.rod(...a,...b,.043,l.roof);
    if(open)continue;
    const split=sport?-.425:-.22;
    m.rod(tail,belt,base*s,rear,top,cap*s,suv?.077:.058,l.roof);
    m.rod(split,belt,base*s,split,top,cap*s,sport?.027:.047,black);
    if(suv)m.rod(-1.19,belt,base*s,-1.23,top,cap*s,.049,black);
    for(const [x,X,u,U,tint] of [[tail,split,split,rear,suv?.69:.46],[split,cowl,front,split,.22]]){
      const corners=[[x,belt,base*s],[X,belt,base*s],[u,top,cap*s],[U,top,cap*s]];
      if(s<0)corners.reverse();
      pane(...corners,tint);
    }
    m.box((tail+cowl)/2,belt,s*.792,cowl-tail,.032,.058,sport?black:chrome);
  }
  if(open){
    m.box(front,top,0,.085,.069,1.39,black);
    // Two separate roll hoops directly behind the headrests.
    for(const z of [-l.driver,l.driver]){
      if(far)m.box(-.18,.835,z,.18,.64,.425,l.leather[1]);
      const arch=new T.TorusGeometry(.163,.024,6,12,pi).rotateY(pi/2);
      m.solid(arch,-.37,1.029,z,1,1,1,chrome);
      for(const t of [-1,1])m.post(-.37,.913,z+t*.163,.024,.235,chrome);
    }
  }else{
    const roofY=top+.065;
    m.profile([[rear-.025,top-.017],[front+.025,top-.017],[front-.091,roofY-.011],
      [front-.31,roofY],[rear+.24,roofY],[rear+.054,roofY-.015]],-cap-.026,2*cap+.052,l.roof);
    if(!sport){
      m.box((rear+front)/2,roofY,0,front-rear-.82,.009,1.11,0x24313a);
      if(suv)for(const s of [-1,1]){
        m.box(-.596,roofY+.038,s*.626,1.936,.035,.054,chrome);
        for(const x of [-1.49,.3])m.box(x,roofY+.012,s*.626,.156,.05,.056,black);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,4));
  g.setIndex(index);g.computeVertexNormals();
  if(far){
    m.solid(g,0,0,0,1,1,1,0x223341);
    g.dispose();
  }
  return g;
}

function body(m,l,paint,far){
  const {profile,box,solid}=m;
  const {length:L,axle,radius:r,belt,cowl,suv,sport,open}=l;
  const lip=sport?.146:suv?.254:.193;
  const nose=sport?.61:belt-.115,boot=belt-.052;
  const frontWall=.92,rearWall=sport?-.488:-1.13,inner=.79,outer=.89;
  // Shape the upper edge over each wheel arch and slope down to the lights.
  const bonnet=[[cowl,belt],[axle+.1,belt-.031],[L-.145,nose+.089],[L,nose]];
  const deck=[[-L,boot],[-L+.133,belt],[rearWall,belt],[rearWall,boot]];
  const side=[[-L,lip+.123],[-L+.114,lip]];
  for(const x of [-axle,axle]){
    const a=r+.035;
    side.push([x-a,lip]);
    const segments=far?6:12;
    for(let j=0;j<=segments;j++)side.push([x-a*Math.cos(j*pi/segments),r+a*Math.sin(j*pi/segments)]);
    side.push([x+a,lip]);
  }
  side.push([L-.106,lip],[L,lip+.081],...bonnet.slice().reverse(),[rearWall,belt],[rearWall,boot],[-L,boot]);
  box(0,lip+.058,0,2*L-.32,.11,1.54,black);
  // Leave an open cockpit between the bulkheads, including on the convertible.
  profile([[L,.29],...bonnet.slice().reverse(),[frontWall,belt-.11],[frontWall,lip+.06]],-inner,2*inner,paint);
  if(!l.bed){
    profile([[-L,.29],[-L,boot],[rearWall,boot],[rearWall,lip+.06]],-inner,2*inner,paint);
    // Span both wings with one boot lid so there are no seams across the paint.
    profile(deck,-outer,2*outer,paint);
  }
  const tyre=new T.CylinderGeometry(1,1,1,far?12:24).rotateX(pi/2);
  const disc=(x,z,rad,depth,colour)=>solid(tyre,x,r,z,rad,rad,depth,colour);
  for(const s of [-1,1]){
    profile(side,s>0?inner:-outer,outer-inner,paint);
    if(!far){
      // Raised contours follow the bonnet break lines down to the lamps.
      const [[u,h],[v,k],[w,y]]=bonnet;
      profile([[u,h-.009],[v,k-.012],[w,y],[v,k+.026],[u,h+.005]],s*.576-.038,.076,paint);
      const edge=new T.Color(paint).multiplyScalar(.72);
      m.piece(.167,belt-.047,s*.89,1.593,.015,.009,edge,-.012);
      const seam=sport?-.416:-.22;
      box(seam,(lip+belt)/2,s*.89,.011,belt-lip-.111,.007,edge);
      m.piece(.922,(lip+belt)/2,s*.89,.011,belt-lip-.111,.009,edge,-.081);
      const arch=new T.RingGeometry(r+.034,r+(suv?.087:.051),16,1,0,pi);
      if(s<0)arch.rotateY(pi);
      for(const x of [-axle,axle])solid(arch,x,r,s*.892,1,1,1,suv?grille:edge);
    }
    // Keep the door lining inside the cockpit and below the painted lip.
    box((rearWall+frontWall)/2,belt-.198,s*.764,frontWall-rearWall,.372,.052,black);
    box(0,lip+.041,s*.884,2*axle-2*r-.105,.084,.042,black);
    box(.16,belt-.102,s*.896,.212,.024,.015,sport?black:chrome);
    if(!sport){
      if(!l.bed)box(-.911,belt-.102,s*.896,.189,.025,.015,chrome);
      box(0,lip+.089,s*.905,2*axle-2*r-.141,.026,.009,chrome);
    }else if(!open&&!l.decorate){
      profile([[-1.172,.332],[-1.105,.725],[-.51,.643],[-.827,.519]],s*.895-.005,.01,black);
      m.piece(-.915,.665,s*.901,.363,.026,.012,grille,-.11);
    }
    // Mirror feet reach the painted shoulder on cars with the roof down.
    m.rod(.883,belt-.012,s*.828,.809,belt+.082,s*.962,.031,black);
    box(.80,belt+.096,s*.97,.135,.085,.165,sport?black:paint);
    box(.731,belt+.098,s*.97,.009,.058,.134,0x85a6b5);
    for(const x of [-axle,axle]){
      disc(x,s*.805,r,.211,black);
      disc(x,s*.916,.248,.016,sport?0x515965:chrome);
      if(!far){
        disc(x,s*.922,.226,.008,0x242931);
        disc(x,s*.925,.178,.005,0x656973);
        if(sport)box(x+.136,r,s*.928,.056,.142,.008,0xce3222);
        disc(x,s*.942,.059,.017,black);
        disc(x,s*.953,.033,.009,chrome);
      }
    }
  }
  return {bonnet,deck};
}

function trim(m,l,far){
  const {length:L,suv,sport,open,belt}=l,{box}=m;
  const light=sport?.56:belt-.192,chromeWidth=suv?1.04:.78;
  const lightY=belt-.139;
  for(const s of [-1,1]){
    // LED running lights and a black surround set into each corner.
    box(L+.004,light,.64*s,.025,.094,.398,black);
    box(L+.02,light+.016,.642*s,.014,.026,.344,led);
    box(L+.022,light-.005,.788*s,.016,.047,.041,led);
    box(-L-.01,lightY,s*.626,.034,.096,.436,0x620d18);
    box(-L-.03,lightY+.009,s*.626,.012,.042,.398,red);
    box(s*(L+.03),.473,0,.034,.121,.483,s>0?0xe9edec:0xf9bb38);
    if(!far){
      box(-L+.084,lightY,s*.891,.177,.057,.014,red);
      box(L-.075,light,s*.891,.159,.045,.012,led);
      const pipe=new T.CylinderGeometry(.055,.055,.078,12).rotateZ(pi/2);
      const py=suv?.357:.273;
      m.solid(pipe,-L-.003,py,s*.582,1,1,1,chrome);
      m.solid(pipe,-L-.012,py,s*.582,1,.733,.733,black);
    }
  }
  box(-L-.009,.473,0,.037,.172,.56,black);
  if(sport){
    box(L,.317,0,.04,.193,1.54,black);
    for(const s of [-1,1])box(L+.023,.326,.476*s,.024,.193,.044,l.colour);
    box(L-.028,.198,0,.114,.043,1.741,black);
    box(-L+.013,.221,0,.09,.088,1.576,black);
    if(!far){
      for(const s of [-1,1]){
        box(L+.023,.337,s*.648,.013,.016,.263,grille);
        box(L+.023,.284,s*.648,.013,.016,.263,grille);
      }
      box(-L-.017,.566,0,.018,.018,.744,chrome);
    }
    if(!open&&!l.decorate){
      // Fixed rear wing and a vented engine cover.
      for(const z of [-.52,.52])box(-1.929,.882,z,.078,.17,.054,black);
      box(-1.966,.977,0,.21,.043,1.693,black);
      for(let j=0;j<5;j++)box(-1.566-j*.088,belt+.004,0,.048,.013,.777,grille);
      for(let j=-2;j<=2;j++)box(-L-.023,.226,j*.163,.061,.108,.024,grille);
    }
  }else{
    box(L+.004,light-.079,0,.033,.347,chromeWidth,chrome);
    box(L+.024,light-.079,0,.011,.307,chromeWidth-.043,black);
    if(!far){
      if(suv)for(let i=-1;i<=1;i++)box(L+.032,light-.074+i*.079,0,.015,.021,.977,chrome);
      else for(let i=-6;i<=6;i++)box(L+.032,light-.079,i*.052,.012,.291,.015,chrome);
    }
    box(-L-.012,lightY,0,.025,.03,.854,suv?red:chrome);
    box(L-.017,suv?.38:.321,0,.071,.094,1.576,black);
    if(suv){
      box(-L-.012,.297,0,.064,.069,.803,chrome);
      if(!l.bed)box(-1.94,l.top+.039,0,.291,.042,1.54,black);
    }
  }
}

export function buildPerformanceCar(paint,model,colour){
  const {suv,sport}=model;
  const layout={roof:suv||sport?black:colour,top:model.height-(suv?.121:.065),
    cowl:1.256,axle:model.length-.62,driver:.385,
    wheelY:model.hip+.424,wheelX:.484,rearSeat:sport?null:-.778,...model,colour};
  function build(far){
    const m=exterior(T,null,{paint});
    const panels=body(m,layout,colour,far);
    trim(m,layout,far);
    const glass=(layout.windows??windows)(m,layout,far);
    layout.decorate?.(m,layout,colour,far,panels);
    if(far){
      m.finish(model.name);
      return m.root.children[0].geometry;
    }
    return finishCabin(m,paint,layout,model.leather,glass,alloys(paint,model.spokes,sport));
  }
  return {geometry:build(true),detail:build(false),matrices:[]};
}
