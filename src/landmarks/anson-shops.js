import {line} from './exterior.js';
import {ansonIds} from './pembroke-plan.js';

const frame=0x373834,stone=0xd3c1a2,slate=0x575654,navy=0x20374c;

// One ridge across both shop parades with hipped returns on Riding
// and Anson Streets. The lower roof over the rear infill meets the
// courtyard eaves.
function monumentRoof(T,m,r){
  const eave=p=>[p[0],10.13,p[1]],ridge=(x,z)=>[x,12.05,z];
  const west=ridge(-300.91,-288.25),east=ridge(-244.61,-281.92);
  const riding=ridge(-303.93,-319.8),anson=ridge(-246.58,-288.84);
  // The hip at Anson Street stops short of the three shallower
  // sections running towards Riding Street.
  const along=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const joint=along(r[0],r[11],.361),end=along(r[9],r[10],.164);
  const p=[-293.15,-292.3],corner=eave(p),e=r.map(eave);
  function slope(c,a,...edge){
    const points=[];
    for(let i=1;i<edge.length;i++){
      const b=edge[i-1],d=edge[i];
      const up=(b[2]-a[2])*(d[0]-a[0])>(b[0]-a[0])*(d[2]-a[2]);
      points.push(...a,...(up?b:d),...(up?d:b));
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.computeVertexNormals();
    m.solid(g,0,0,0,1,1,1,c);
  }
  const tile=0x685d55,back=0x584f4a;
  slope(tile,west,e[2],e[1],east);
  slope(tile,east,e[1],e[0]);
  slope(back,east,e[0],eave(joint),anson);
  slope(tile,anson,eave(joint),eave(end));
  slope(tile,east,anson,eave(end),e[9]);
  for(let i=0;i<3;i++){
    const a=along(joint,r[11],i/3),b=along(end,r[10],i/3);
    const c=along(joint,r[11],(i+1)/3),d=along(end,r[10],(i+1)/3);
    m.slab([a,b,d,c],10.264,.153,i===1?0x736d6a:0x696460);
    m.rod(a[0],10.28,a[1],b[0],10.28,b[1],.088,frame);
  }
  slope(back,west,east,e[9],e[8],corner);
  slope(tile,west,e[3],e[2]);
  slope(tile,west,riding,e[4],e[3]);
  slope(back,riding,e[5],e[4]);
  slope(back,riding,west,corner,e[6],e[5]);
  for(const [a,b] of [[west,east],[west,riding],[east,anson],[west,e[2]],[west,e[3]],
    [east,e[1]],[east,e[0]],[riding,e[4]],[riding,e[5]],[anson,eave(end)],[anson,eave(joint)]])
    m.rod(...a,...b,.091,0x877061);
  // The narrow ribbed link has a dark flat apron on either side.
  const a=along(r[6],p,.231),b=along(r[7],r[8],.231);
  const c=along(r[6],p,.694),d=along(r[7],r[8],.694);
  m.slab([a,b,d,c],10.456,.341,0xaba8a1);
  for(let j=1;j<20;j++){
    const at=(u,v)=>[u[0]+(v[0]-u[0])*j/20,10.471,u[1]+(v[1]-u[1])*j/20];
    m.rod(...at(a,b),...at(c,d),.033,0x888881);
  }
  // Small projecting hip above the paired cream bays on Pembroke Place.
  const f=line(r[2],r[1]),x=f.len*9/19;
  const head=(u,z,y)=>{const [X,Z]=f.xy(x+u,z);return [X,y,Z]};
  const ends=[-1,1].map(s=>head(s*5.27,.326,10.86));
  const peak=head(0,-2.56,11.65),tip=head(0,.438,11.31);
  slope(tile,peak,ends[0],tip,ends[1]);
  for(const [i,s] of [-1,1].entries()){
    slope(back,peak,ends[i],head(s*5.27,-2.9,10.13));
    m.rod(...peak,...ends[i],.055,0x998573);
  }
  m.rod(...peak,...tip,.071,0x998573);
}

export function ansonShops(T,m,{art,brick},buildings,heightAt){
  const {box,glass,post,slab,face,matrix,orient,finish}=m;
  const [prams,...terrace]=ansonIds.map(id=>buildings.records.find(b=>b.id===id));
  function pad(b,p,h){
    const base=heightAt(...p);
    b.top=base+h;
    matrix.identity().setPosition(0,base,0);
    slab(b.rings[0],h-.16,h+1.56,0x7e5345);
    slab(b.rings[0],h,.21,slate);
    return f=>{orient(f);matrix.elements[13]=base;return f.len};
  }
  function sash(x,y,w,h,c){
    box(x,y,.126,w+.14,h+.136,.104,c);
    box(x,y,.185,w,h,.03,0x403f38);glass(x,y,.206,w,h);
    box(x,y+.236,.221,w,.046,.04,c);
    box(x,y-h/2-.125,.208,w+.33,.152,.348,c);
  }
  // The north row turns twice, first across the corner and then north.
  const r=prams.rings[0],row=pad(prams,r[1],10.13);
  prams.top=heightAt(...r[1])+12.05;
  monumentRoof(T,m,r);
  // Inside faces of the service court, behind the shuttered bays.
  for(const [a,b] of [[7,6],[8,7],[9,8],[10,9],[11,10]]){
    const w=row(line(r[a],r[b])),count=Math.max(2,Math.round(w/3.47));
    box(w/2,4.21,-.06,w,11.73,.19,0x8e513f,brick);
    box(w/2,10.04,.074,w,.129,.327,frame);
    for(let i=0;i<count;i++){
      const x=w*(i+.5)/count;
      if(a!==8&&a!==11)for(const y of [5.96,8.71])sash(x,y,1.03,1.37,0x806e60);
      if(i%3===0){
        const door=a===9&&i===3?x-3.48:x;
        post(x-w/(2*count)+.23,4.51,.162,.078,11.07,frame);
        box(door,1.16,.116,1.64,3.97,.108,frame);
        box(door,1.14,.187,1.44,3.76,.071,0x595b56);
        box(door,3.39,.218,1.96,.192,.413,stone);
      }
    }
  }
  for(const [a,b,n] of [[2,1,19],[1,0,2],[0,11,12]]){
    const w=row(line(r[a],r[b])),bay=w/n;
    const start=a===2?10*bay:0;
    box((w+start)/2,4.772,-.044,w-start+.097,10.654,.274,0xa65c44,brick);
    box((w+start)/2,9.977,.164,w-start+.12,.169,.37,stone);
    box((w+start)/2,4.341,.163,w-start+.073,1.134,.451,0xe6dbc5);
    for(let i=0;i<n;i++){
      const x=bay*(i+.5);
      // The shuttered Monument Place end has its own bays, entrance
      // and roof return. The blue awnings only run up to that seam.
      if(a===2&&i<10)continue;
      sash(x,6.41,1.105,1.794,0x9b7756);
      sash(x,9.027,1.047,1.065,0xa88160);
      if(!(i%3))post(x-bay/2,7.41,.187,.061,5.35,frame);
      box(x,1.378,.117,bay,4.92,.143,0x273037);
      glass(x,1.824,.201,bay-.81,3.524);
      for(const [y,h,c] of [[.181,1.431,navy],[1.884,2.051,0xa3c2bd],[3.334,.935,0xe9dfc7]])
        box(x-bay/2,y,.301,.866,h,.508,c);
      box(x,3.612,.633,bay-.612,.247,.95,navy);
      box(x,3.412,1.063,bay-.612,.318,.133,navy);
      for(const k of [-1,1])m.rod(x+k*(bay/2-.41),3.01,.269,x+k*(bay/2-.41),3.42,1.05,.023,stone);
    }
    if(a===2){
      face(w-19.28,4.33,.401,7.815,.74,art.text('PRIME PRAMS'),navy);
    }
  }
  finish('Anson Street · Prime Prams and awnings');
  // Four distinct plots on the Great Newton corner. Both faces of the
  // convenience shop share the dark fascia, grey quoins and deep sills.
  for(const [i,b] of terrace.entries()){
    const r=b.rings[0],h=[12.83,12.05,12.59,12.72][i];
    const ends=[[1,0],[1,0],[3,2],[4,3]][i],row=pad(b,r[ends[0]],h);
    const c=[0xc8c7c1,0xd9c59f,0xab503c,0x9c4733][i];
    if(i===0){
      // Follow both party walls all the way to the back of the corner.
      slab(r,h+.086,.104,0x999a9b);
      const left=line(r[1],r[2]),right=line(r[0],r[3]);
      for(const t of [.36,.71]){
        const [x,z]=left.xy(t*left.len,0),[X,Z]=right.xy(t*right.len,0);
        m.rod(x,h+.103,z,X,h+.103,Z,.052,frame);
      }
    }else{
      const span=row(line(r[ends[0]],r[ends[1]]));
      shopRoof(T,m,span,h,[0,10.8,10.88,8.23][i],i===3?0x746961:0x857566,i===3?[2.57,5.5]:[1.58,span-1.62]);
      b.top+=1.27;
      // Glazed ridge over the rear extension of the middle unit.
      if(i===2){
        box(-.33,h+.182,-15.14,4.43,.383,4.61,0x637177);
        for(let j=0;j<=6;j++)box(-.33,h+.394,-13.04-j*.698,4.56,.084,.06,stone);
        box(-.33,h+.426,-15.14,.133,.142,4.65,stone);
      }
    }
    for(const [a,d] of i===0?[ends,[2,1]]:[ends]){
      const w=row(line(r[a],r[d])),n=Math.round(w/3.17);
      box(w/2,h/2-.43,-.035,w,h+.83,.259,c,i<2?undefined:brick);
      for(const v of [4.068,8.626,h-.398,h-.09])box(w/2,v,.144,w+.09,.194,.362,i===0?frame:i>1?0x814132:stone);
      for(let j=0;j<n;j++){
        const x=(j+.5)*w/n;
        for(const y of [6.478,10.248]){
          sash(x,y,1.429,2.089,i===0?0x535757:stone);
          box(x,y+1.229,.164,1.893,.162,.412,i===0?frame:i===1?stone:0x76352a);
        }
        if(i===1){
          box(x,6.436,.407,1.96,2.664,.647,0xe6ddd2);
          box(x,6.493,.742,1.637,2.307,.082,frame);glass(x,6.493,.789,1.601,2.222);
          for(const k of [-1,1])box(x+k*.369,6.493,.814,.064,2.352,.067,stone);
        }
      }
      box(w/2,1.591,.103,w,4.604,.235,i===1?0x9b4628:0x262a2d);
      if(i===0){
        for(const k of [0,w])for(let j=0;j<17;j++)
          box(k+(k?-.227:.227),4.526+.463*j,.14,j%2?.351:.572,.369,.19,0x505552);
        for(let j=0;j<n;j++){
          const x=(j+.5)*w/n;
          // The shop only wraps the corner. Leave a service elevation
          // along the back of the plot, facing the school.
          if(a===2&&j<n-4){
            box(x,1.633,.243,w/n,4.64,.087,j<3?0x894938:0xc0bdb5,j<3?brick:undefined);
            box(x,.202,.315,w/n,.67,.111,frame);
            if(j===1||j===4){
              box(x,1.38,.334,1.61,2.87,.126,frame);
              for(let k=0;k<16;k++)box(x,1.82+k*.046,.407,1.29,.021,.047,0x828680);
              box(x+.55,1.21,.416,.051,.364,.047,stone);
            }
            if(j===2||j===n-5)box(x+w/n/2,5.921,.386,.112,12.51,.117,frame);
            continue;
          }
          box(x,1.958,.247,w/n-.334,2.41,.088,0x434649);
          glass(x,1.952,.302,w/n-.426,2.266);
          if(j<3)for(let k=0;k<4;k++)box(x-.89+k*.521,1.372,.319,.439,.451,.014,[0xb25545,0x497ea7,0xd5ba5b,0xe1d7c7][k]);
        }
        const x=a===1?.98:w-.98;
        box(x,1.398,.339,1.74,3.079,.188,0xacaeaa);
        glass(x,1.48,.441,1.584,2.721);
        box(x,1.454,.466,.066,2.84,.027,frame);
        const fascia=a===2?4*w/n:w;
        box(w-fascia/2,3.874,.285,fascia+.06,.971,.453,0x222428);
        face(a===1?w/2:w-3.08,3.88,.526,4.72,.686,art.text('R local express'),0xec6048);
        if(a===1){
          box(2.47,1.46,.321,.947,2.853,.139,0xb1afab);
          box(2.47,1.351,.417,.748,1.234,.173,frame);
          box(2.47,1.541,.517,.427,.326,.067,0x6b8992);
        }
      }else{
        for(let j=0;j<n;j++){
          const x=(j+.5)*w/n;
          if(i===1)glass(x,1.742,.235,w/n-.149,3.049);
          else for(let k=0;k<25;k++)box(x,.099+k*.135,.243,w/n-.147,.129,.189,0x646263);
        }
        box(w/2,3.811,.289,w,.954,.313,i===3?frame:0xe0decb);
        face(w/2,3.84,.463,w*.831,.638,art.text(['','CAFE OPEN','UNI-JUICE BAR','THE BULLRING BAR'][i]),
          i===3?0xe1966c:0x385448);
      }
    }
  }
  finish('Great Newton Street · shops and the Bullring Bar');
}

// Work across a roof section so the flashing and the glazing sit at
// the pitch of the rear slope, clear of the shop below.
export function shopRoof(T,m,w,h,depth,tile,lights){
  const half=depth/2,rise=1.27,angle=Math.atan2(rise,half),run=Math.hypot(half,rise);
  m.local(w,0,-Math.PI/2,()=>{
    // The party walls run obliquely back from the street, moving
    // sideways by about 23 cm per metre of depth.
    m.matrix.multiply(new T.Matrix4().makeShear(0,-.23,0,0,0,0));
    m.profile([[-depth,h-.02],[-half,h+rise],[0,h-.02]],0,w,tile);
    m.rod(-half,h+rise,0,-half,h+rise,w,.092,0x74665c);
    for(const side of [-1,1])for(let j=1;j<9;j++){
      const t=j/9;
      m.piece(-half+side*half*t,h+rise*(1-t),w/2,.044,.044,w,0x615b55,-side*angle);
    }
    for(const x of lights){
      m.piece(-1.51*half,h+rise*.49+.035,x,run*.364,.122,1.12,0xc7c4b9,angle);
      m.piece(-1.51*half,h+rise*.49+.112,x,run*.307,.048,.919,0x526271,angle);
    }
  });
}
