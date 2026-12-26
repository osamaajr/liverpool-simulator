import {line} from './exterior.js';
import {ansonIds} from './pembroke-plan.js';

const frame=0x373834,stone=0xd3c1a2,slate=0x575654,navy=0x20374c;
export function ansonShops(T,m,{art,brick},buildings,heightAt){
  const {box,glass,post,slab,face,solid,matrix,orient,finish}=m;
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
  // Mitre the roof slopes by intersecting neighbouring offsets. This
  // keeps a single hip at each end of the splayed shopfront.
  const edge=[r[2],r[1],r[0],r[11]],ridge=edge.map(([x,z],i)=>{
    const before=line(edge[Math.max(i-1,0)],edge[Math.max(i,1)]);
    const after=line(edge[Math.min(i,2)],edge[Math.min(i+1,3)]);
    const t=(before.angle+after.angle)/2,d=5.43/Math.cos((before.angle-after.angle)/2);
    return [x-d*Math.sin(t),z-d*Math.cos(t)];
  });
  const faces=[];
  for(let j=0;j<3;j++){
    const p=(i,k)=>[(k?ridge:edge)[i][0],k?12.05:10.116,(k?ridge:edge)[i][1]];
    faces.push(...p(j,0),...p(j+1,0),...p(j,1),...p(j,1),...p(j+1,0),...p(j+1,1));
  }
  const hip=new T.BufferGeometry();
  hip.setAttribute('position',new T.Float32BufferAttribute(faces,3));hip.computeVertexNormals();
  solid(hip,0,0,0,1,1,1,slate);
  slab([...ridge,...r.slice(4,11).reverse()],12.046,1.984,slate);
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
          box(x,1.958,.247,w/n-.334,2.41,.088,0x434649);
          glass(x,1.952,.302,w/n-.426,2.266);
          if(j<3)for(let k=0;k<4;k++)box(x-.89+k*.521,1.372,.319,.439,.451,.014,[0xb25545,0x497ea7,0xd5ba5b,0xe1d7c7][k]);
        }
        const x=a===1?.98:w-.98;
        box(x,1.398,.339,1.74,3.079,.188,0xacaeaa);
        glass(x,1.48,.441,1.584,2.721);
        box(x,1.454,.466,.066,2.84,.027,frame);
        box(w/2,3.874,.285,w+.06,.971,.453,0x222428);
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
