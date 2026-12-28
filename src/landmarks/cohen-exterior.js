import {reflectPanes} from './glazing.js';
// Harold Cohen Library. The high reading room and the two projecting wings
// have different window grids, cornices and roofs. All dimensions in metres.
import {line} from './exterior.js';
import {rng} from '../geom.js';

const coping=10.82, parapet=14.42;
const cream=0xede6d8, ashlar=0xdcd4c5, reveal=0xada598, frame=0xe4e5df;
const metal=0x424d59, dark=0x212935, lead=0x939ba0;

function finishes(T,{canvas,texture}){
  const rand=rng(1938),stone=canvas(768,768);
  stone.fillStyle='#bab4aa';stone.fillRect(0,0,768,768);
  for(let j=0;j<12;j++)for(let i=-1;i<6;i++){
    const v=221+Math.floor(16*rand());
    stone.fillStyle='rgb('+v+','+(v-6)+','+(v-16)+')';
    stone.fillRect(128*i+64*(j%2),64*j,127.2,63.1);
  }
  for(let i=0;i<58000;i++){
    stone.fillStyle=i%4?'#62523b17':'#fffffd4a';
    stone.fillRect(rand()*768,rand()*768,.6+rand()*2,.5+rand()*1.6);
  }
  // Different reflections and partly drawn blinds behind the metal sashes.
  const g=canvas(1024,512);
  for(let i=0;i<8;i++){
    g.save();g.translate(i*128,0);
    const sky=g.createLinearGradient(0,0,0,512);
    for(const [y,c] of [[0,'#647b94'],[.33,'#8eacbd'],[.68,'#4d6879'],[1,'#263542']])sky.addColorStop(y,c);
    g.fillStyle=sky;g.fillRect(0,0,128,512);
    if(i%3!==0){
      const h=50+rand()*230;
      g.fillStyle='#ddd9b688';g.fillRect(0,0,128,h);
      g.fillStyle='#fff5d73f';for(let j=0;j<h;j+=8)g.fillRect(0,j,128,3);
      g.fillStyle='#393d47';g.fillRect(0,h,128,4);
    }
    for(let j=0;j<3;j++){
      g.fillStyle='#fff6ce79';g.fillRect(rand()*85,54+rand()*287,20+rand()*18,4);
    }
    g.restore();
  }
  const finish=ctx=>new T.MeshLambertMaterial({map:texture(ctx),vertexColors:true});
  const windows=reflectPanes(finish(g),[],.29,1.65);
  // The Harold Cohen's 24-hour study areas stay in use after teaching ends.
  windows.userData.overnight=.56;
  return {stone:finish(stone),windows};
}

export function cohenExterior(T,model,materials,ring,shape){
  const {matrix,slab,orient,box,face,local,solid,rod,overhang,contact}=model;
  const {stone,windows}=finishes(T,materials);
  const rand=rng(431),sheet=new T.PlaneGeometry(),front=line(ring[3],ring[2]);
  const elevation=i=>line(ring[(i+1)%ring.length],ring[i]);
  const mid=front.len/2;
  matrix.identity();
  // The cut in the lower shell leaves room for the walk-up glazed lobby.
  slab(shape.map(p=>[p.x,-p.y]),coping,coping+.03,reveal);
  const hall=[ring[2],ring[3],front.xy(0,-30.12),ring[7],ring[8],ring[9],ring[10],front.xy(front.len,-30.02)];
  slab(hall,parapet,parapet-coping,ashlar);
  slab(hall,parapet+.025,.052,0x858786);
  orient(front);
  box(mid,(coping+5.14)/2,-1.25,6.01,coping-5.14,2.5,ashlar);
  function glazing(x,y,z,w,h,tint){
    const u=Math.floor(rand()*8);
    solid(sheet,x,y,z,w,h,1,tint,windows,[(u+.012)/8,.005,.976/8,.99]);
  }

  // Cut each bank of windows into one continuous, coursed stone facing.
  // The return at each jamb casts a real shadow across the inset frame.
  for(let i=0;i<ring.length;i++){
    const side=elevation(i),w=side.len,m=w/2;
    const main=i===2,rear=i>=7&&i<=9,high=main||rear;
    const top=high?parapet:coping;
    orient(side);
    const points=[[0,0],[w,0],[w,top],[0,top]];
    if(main)points.splice(1,0,[m-3,0],[m-3,5.15],[m+3,5.15],[m+3,0]);
    const outline=new T.Shape(points.map(p=>new T.Vector2(...p)));
    function sash(x,b,width,height,tall=false){
      const y=b+height/2;
      const path=new T.Path();
      path.moveTo(x-width/2,b);path.lineTo(x-width/2,b+height);
      path.lineTo(x+width/2,b+height);path.lineTo(x+width/2,b);path.closePath();
      outline.holes.push(path);
      box(x,y,.031,width,height,.05,dark);
      glazing(x,y,.067,width-.09,height-.1,tall?0xe4eef2:0xc5cccc);
      for(const s of [-1,1]){
        box(x+s*(width/2-.044),y,.11,.085,height,.096,frame);
        if(tall)box(x+s*(width/2+.082),y,.233,.16,height+.32,.088,cream);
      }
      if(tall)box(x,y,.124,.059,height,.081,frame);
      const bars=tall?6:b<4?5:4;
      for(let n=0;n<=bars;n++)
        box(x,b+.047+(height-.094)*n/bars,.127,width,n===0||n===bars?.093:.048,.075,frame);
      box(x,b-.062,.207,width+(tall?.4:.14),.118,.274,cream);
      box(x,b+height+.069,.203,width+(tall?.4:.09),.139,.103,tall?cream:ashlar);
      overhang(x,b+height,.178,width,.24);
      overhang(x,b-.12,.227,width+.12,.19);
    }
    function triplet(x,b,width,h,spacing){
      for(const s of [-1,0,1])sash(x+s*spacing,b,width,h);
      box(x,b-.198,.217,2*spacing+width+.23,.098,.109,ashlar);
      overhang(x,b-.248,.228,2*spacing+width+.24,.134);
    }
    function flute(x){
      for(const offset of [-.12,0,.12])box(x+offset,5.6,.226,.053,7.91,.056,0xc1b7a6);
    }
    if(main){
      for(let j=-3;j<=3;j++){
        const x=m+j*w*.137;
        sash(x,6.1,2.06,5.32,true);
        // Keep a stone pier either side of the six-metre entrance opening.
        if(j)triplet(x+Math.sign(j)*.34,2.045,1.026,2.614,1.385);
      }
      box(m,5.163,.244,w,.177,.365,cream);
      box(m,5.052,.246,w,.057,.305,reveal);
      overhang(m,5.023,.235,w,.344);
      local(m,0,0,()=>learning(T,model));
    }else if(i===0||i===4){
      // Short street ends have one isolated sash beside a pair.
      const s=i===0?1:-1;
      for(const y of [2.07,7.076]){
        for(const f of [-.32,.013,.276])sash(m+s*w*f,y,1.237,y<4?2.366:2.026);
        box(m+s*w*.145,y-.182,.208,w*.264+1.47,.102,.116,ashlar);
      }
      flute(m-s*w*.149);
    }else if(i===11||i===5){
      // The university crest occupies the blank stone pier at Ashton Street.
      const u=x=>i===11?x:w-x;
      const sign=u(3.58);
      face(sign,8.61,.244,5.21,1.36,materials.art.university);
      face(sign,2.879,.241,5.196,.487,materials.art.cohen);
      for(const b of [2.061,7.073]){
        const h=b<4?2.44:2.05;
        for(const x of [8.21,w-2.63])sash(u(x),b,1.32,h);
        for(const x of [13.28,20.12,26.96])triplet(u(x),b,1.35,h,1.84);
      }
      for(const x of [9.28,w-3.745])flute(u(x));
      box(u(20.12),4.78,.227,18.99,.188,.245,cream);
      overhang(u(20.12),4.687,.231,18.99,.36);
    }else{
      const n=Math.max(1,Math.floor(w/3.022));
      for(let j=0;j<n;j++){
        const x=(j+.5)*w/n;
        if(i===9&&j===1)continue;
        sash(x,2.05,1.211,2.56);
        sash(x,high?6.28:7.07,high?1.71:1.22,high?5.06:2.04,high);
      }
      if(i===1||i===3){
        const x=i===1?.43:w-.43;
        rod(x,.12,.323,x,10.64,.323,.065,metal);
        for(let k=0;k<5;k++)box(x,.54+2.32*k,.273,.201,.063,.237,dark);
      }
    }
    if(i===8){
      // The loading door opens onto the low landing between the lightwells.
      const x=w*2/3;
      box(x,1.681,.256,1.821,2.743,.131,metal);
      for(const side of [-1,1]){
        const u=x+side*.432;
        box(u,1.644,.335,.802,2.474,.076,0x4f626b);
        glazing(u,2.079,.382,.61,1.286,0xc2d4d5);
        box(x+side*.104,1.462,.433,.039,.526,.063,cream);
      }
      box(x,3.171,.419,2.093,.183,.746,ashlar);
      box(x,3.039,.429,.611,.072,.197,0xffeed0);
      overhang(x,3.09,.427,2.06,.46);
      for(const t of [.47,12.79,28.8,w-.47]){
        rod(t,.09,.354,t,14.22,.354,.065,metal);
        for(let j=0;j<6;j++)box(t,.53+2.52*j,.311,.166,.089,.27,dark);
        box(t,14.04,.349,.251,.318,.282,lead);
      }
      for(const y of [5.14,12.8])box(m,y,.221,w,.158,.263,ashlar);
    }
    if(i===9){
      // The pointed projection on the lawn has two angled faces.
      const points=[[m-1.294,.207],[m,1.398],[m+1.294,.207]];
      slab(points,14.28,14.31,reveal);
      for(const y of [.79,4.81,5.16,11.94,14.39])slab([[m-1.444,.18],[m,1.527],[m+1.444,.18]],y,.158,cream);
      for(let j=0;j<2;j++){
        const a=points[j],v=line(a,points[j+1]);
        local(...a,v.angle,()=>{
          const u=v.len/2;
          box(u,7.368,.016,v.len,13.727,.08,ashlar);
          for(const [y,h] of [[3.31,2.64],[8.861,5.28]]){
            box(u,y,.082,1.352,h+.201,.093,metal);
            glazing(u,y,.138,1.211,h,0xd8e1df);
            box(u,y,.179,.052,h,.047,frame);
            for(let k=0;k<=h/.66;k++)box(u,y-h/2+k*.66,.172,1.302,.052,.073,frame);
          }
        });
      }
      model.obstacle(m,.745,1.802,1.24,14.43);
    }
    const wall=new T.ExtrudeGeometry(outline,{depth:.215,bevelEnabled:false});
    solid(wall,0,0,0,1,1,1,0xffffff,stone,[0,0,1/5.76,1/5.76]);
    const base=main?(w-6)/2:w;
    for(const x of main?[base/2,w-base/2]:[m]){
      box(x,.433,.099,base+.013,.879,.308,0x938e8a);
      box(x,.79,.147,base+.01,.127,.239,0xb7b2a9);
    }
    // Continuous pale cornice and drip mould, with no glazing over the hall.
    box(m,top-.206,.114,w+.58,.196,.424,ashlar);
    box(m,top-.054,.145,w+.91,.181,.752,cream);
    box(m,top+.069,.107,w+.89,.071,.816,high?0xd1c8b9:metal);
    overhang(m,top-.287,.234,w,.47);
    contact(m,.029,.214,w,.328);
  }
  // End faces 4 and 0 define the two parallel wings down to the back wall.
  for(const [i,flank] of [[4,5],[0,11]]){
    const end=elevation(i);
    orient(end);
    readingWing(model,end.len,elevation(flank).len,glazing);
  }
  model.finish('Harold Cohen Library · reading room and side wings');
}

// Each addition has a shallow barrel roof running the length of its wing.
// The lighter posts divide the ribbon windows into three-light groups.
function readingWing(model,w,d,glazing){
  const {box,rod,local,overhang,profile}=model;
  const crown=x=>13.20+.65*(1-((x-w/2)/(w/2+.55))**2);
  const arc=Array.from({length:25},(_,i)=>{
    const x=-.56+i*(w+1.12)/24;
    return [x,crown(x)];
  });
  const strip=(lo,hi)=>arc.map(([x,y])=>[x,y+hi]).concat(arc.slice().reverse().map(([x,y])=>[x,y+lo]));
  profile(strip(-.156,.052),-d-.52,d+1.15,dark);
  profile(strip(.052,.126),-d-.54,d+1.19,lead);
  for(let j=1;j<24;j++){
    const [x,y]=arc[j];
    box(x,y+.147,-d/2,.031,.056,d+1.151,metal);
  }
  const inset=.32;
  const cap=arc.slice(2,-2);
  profile([[inset,10.87],[inset,crown(inset)],...cap,[w-inset,crown(w-inset)],[w-inset,10.87]],
    -d+inset,d-2*inset,0x777e80);
  function ribbon(len,counts){
    const width=len-2*inset,unit=(width-.174*(counts.length+1))/counts.reduce((a,b)=>a+b);
    let x=-width/2;
    box(0,11.91,.026,width,1.834,.069,dark);
    for(const n of [0,...counts]){
      for(let i=0;i<n;i++){
        glazing(x+unit*.5,11.883,.075,unit-.047,1.642,0x7993b3);
        if(i)box(x,11.89,.092,.058,1.719,.093,metal);
        x+=unit;
      }
      box(x+.087,12.037,.072,.174,2.16,.198,0x99a1a6);
      rod(x+.082,12.785,.143,x+.082,13.052,.707,.036,metal);
      x+=.174;
    }
    for(const y of [11.043,11.614,12.164,12.736])
      box(0,y,.104,width,.058,.085,metal);
    box(0,10.983,.093,width+.099,.071,.331,dark);
    overhang(0,13.029,.18,width,.74);
    for(const s of [-1,1]){
      const x=s*(len/2-1.033);
      box(x,12.973,.154,.13,.117,.313,metal);
      box(x,12.921,.331,.249,.089,.155,cream);
    }
  }
  local(w/2,-inset,0,()=>ribbon(w,[3,1,3]));
  local(w/2,-d+inset,Math.PI,()=>ribbon(w,[3,1,3]));
  for(const s of [-1,1]){
    local(s<0?inset:w-inset,-d/2,s*Math.PI/2,()=>ribbon(d,Array(9).fill(3)));
  }
}

// Low relief above the central window. An open book frames the robed figure,
// with a lantern and key picked out in the same pale stone.
function learning(T,{profile,box,rod,solid}){
  const rounded=new T.SphereGeometry(1,10,7);
  const cut=0xc4b8a4,light=0xf1e8d6;
  for(const s of [-1,1]){
    profile([[0,11.87],[s*.34,11.71],[s*1.068,11.81],[s*1.068,13.29],[s*.43,13.17],[0,13.29]],.207,.091,cut);
    profile([[0,11.91],[s*.38,11.827],[s*.993,11.91],[s*.993,13.247],[s*.373,13.136],[0,13.213]],.289,.063,cream);
    for(let j=0;j<5;j++)rod(s*.46,12.33+.131*j,.353,s*.87,12.398+.131*j,.353,.011,ashlar);
  }
  box(0,11.742,.364,2.574,.129,.338,ashlar);
  box(0,11.818,.437,2.42,.051,.384,light);
  profile([[-.385,11.85],[-.21,12.89],[-.325,13.25],[-.07,13.36],[.31,13.227],[.182,12.83],[.345,11.85]],.354,.236,ashlar);
  for(let j=-2;j<=2;j++)rod(.063*j,12.886,.599,.142*j,11.88,.609,.035,light);
  solid(rounded,0,13.458,.512,.18,.235,.131,cut);
  solid(rounded,.026,13.439,.585,.151,.193,.143,light);
  for(const s of [-1,1]){
    rod(.198*s,13.167,.544,.397*s,12.862,.585,.085,cream);
    rod(.397*s,12.862,.585,.596*s,13.039,.586,.066,light);
  }
  box(-.619,12.858,.55,.224,.287,.203,cut);
  for(const s of [-1,1])box(-.619+s*.088,12.864,.671,.032,.293,.063,light);
  box(-.619,13.026,.58,.292,.04,.234,cream);
  solid(new T.TorusGeometry(.108,.034,5,14),.627,13.161,.583,1,1,1,cream);
  rod(.627,13.089,.582,.627,12.613,.582,.033,cream);
  box(.689,12.656,.57,.147,.079,.071,cream);
}
