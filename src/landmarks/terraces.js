import {reflectPanes} from './glazing.js';
// Georgian terraces on the north, west and south sides of Abercromby Square.
// The long principal elevations are modelled separately from the service wings.
import {rng} from '../geom.js';
export const ids=['w86127522','w86127523','w86127524','w86127526','w274228064'];

function finishAtlas(T,rand){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=1024;
  const c=sheet.getContext('2d'),fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const rect=(x,y,w,h,p=2)=>[(x+p)/1024,1-(y+h-p)/1024,(x+w-p)/1024,1-(y+p)/1024];
  const brick=rect(0,0,512,512,.3),slate=rect(512,0,512,256,.25),white=rect(512,256,64,64);
  fill(0,0,512,512,'#d7c3b7');
  for(let j=0;j<44;j++)for(let i=-1;i<18;i++){
    const x=(i+j%2*.5)*512/18,y=j*512/44,t=180+rand()*75;
    fill(x,y,27.3,10.6,'rgb('+[t,t-rand()*20,t-rand()*23]+')');
    fill(x,y,27,1.25,'#4d311f50');
    for(let k=0;k<7;k++)fill(x+rand()*24,y+rand()*8,2.2,1.4,'#5728182e');
  }
  fill(512,0,512,256,'#29333f');
  for(let j=0;j<16;j++)for(let i=-1;i<16;i++){
    const x=512+(i+j%2*.5)*32,y=j*16,t=69+rand()*24;
    fill(Math.max(512,x),y,x<512?15:31,14.7,'rgb('+[t-9,t,t+8]+')');
    fill(Math.max(512,x),y+14,x<512?15:31,1,'#a1a2ad7e');
  }
  fill(512,256,64,64,'white');
  const iron=rect(640,264,384,112,1);
  for(let j=0;j<16;j++){
    const x=640+j*24;
    fill(x+9,275,5,104,'white');fill(x+7,273,9,7,'white');fill(x+10,266,3,10,'white');
  }
  fill(640,287,384,4,'white');fill(640,367,384,4,'white');
  const paving=rect(512,384,512,128,.25);
  fill(512,384,512,128,'#827d75');
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const x=512+i*128,y=384+j*64,t=174+rand()*18;
    fill(x+1,y+1,126,62,'rgb('+[t+12,t+4,t-9]+')');
    fill(x+1,y+1,126,1.4,'#ffffff60');
    for(let n=0;n<150;n++)fill(x+rand()*125,y+rand()*61,1.5,1.5,'#544b4724');
  }
  const sash=[];
  for(let j=0;j<8;j++){
    const x=j*128;
    sash.push(rect(x,512,128,256));
    c.save();c.translate(x,512);
    const g=c.createLinearGradient(0,0,25,255);
    g.addColorStop(0,'#2c4053');g.addColorStop(.52,'#7393aa');g.addColorStop(1,'#374853');
    fill(0,0,128,256,g);
    if(j===2||j===5||j===7){
      for(let k=0;k<(j===5?27:8);k++)fill(2,k*8,122,7,'#e0d8c595');
    }
    if(j===1)fill(8,12,110,233,'#ffc36e30');
    c.fillStyle='#cbdfec36';c.beginPath();c.lineTo(0,0);c.lineTo(126,0);c.lineTo(0,166);c.fill();
    const trim='#f4efdf';
    c.strokeStyle=trim;c.lineWidth=19;c.strokeRect(0,0,128,256);
    if(j<4){
      for(let k=1;k<6;k++)fill(8,k*42-1.5,112,3,trim);
      for(let k=1;k<=2;k++)fill(1+41*k,8,3,239,trim);
    }else fill(62,8,4,239,trim);
    fill(6,123,116,8,trim);fill(8,132,113,4,'#10151748');fill(8,9,113,12,'#1e242a66');
    c.restore();
  }
  const names=['Abercromby Square','European Studies','Archive Studies','Abercromby Square','School of the Arts'];
  const plaques=names.map((name,j)=>{
    const x=(j%3)*336,y=768+Math.floor(j/3)*128;
    fill(x,y,336,128,'#132c4e');fill(x+17,y+66,302,2,'#c4a97b');
    c.fillStyle='#f5eadd';c.textAlign='left';c.font='22px Georgia';
    c.fillText('University of Liverpool',x+17,y+48);
    c.font='bold 30px Arial';c.fillText(name,x+17,y+107,302);
    return rect(x,y,336,128);
  });
  // The previous plate crossed the railing and paving tiles.
  const streetName=rect(704,917,178,54);
  fill(704,917,178,54,'#ded8cb');
  c.fillStyle='#25282a';c.textAlign='center';c.font='bold 18px Arial';
  c.fillText('ABERCROMBY',793,940,161);c.fillText('SQUARE',793,963,149);
  const tex=new T.CanvasTexture(sheet);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return {brick,slate,white,iron,paving,sash,plaques,streetName,material:reflectPanes(new T.MeshLambertMaterial({map:tex,vertexColors:true,alphaTest:.34}), [[0,512,1024,256]], .15)};
}

export default function terraces(T,data,buildings){
  const rand=rng(1821),atlas=finishAtlas(T,rand),group=new T.Group();
  const stone=0xe8ddc4,trim=0xfff8e7,black=0x21292f,brass=0xc8a561,plinth=0x595957;
  const flat=new T.PlaneGeometry(),unit=new T.BoxGeometry(),column=new T.CylinderGeometry(.46,.5,1,10),
    pot=new T.CylinderGeometry(.5,.42,1,7),bush=new T.DodecahedronGeometry(.5);
  const p=[],n=[],uv=[],col=[],idx=[];
  const basis=new T.Matrix4(),mat=new T.Matrix4(),normalMatrix=new T.Matrix3(),
    v=new T.Vector3(),q=new T.Quaternion(),rot=new T.Euler(),size=new T.Vector3(),color=new T.Color();
  let L,rec;
  function side([x,z],[X,Z]){
    L=Math.hypot(x-X,z-Z);basis.makeRotationY(Math.atan2(Z-z,x-X)).setPosition(X,rec.base,Z);
  }
  function face(i){
    const ring=rec.rings[0];side(ring[i],ring[(i+1)%ring.length]);
  }
  function piece(geo,x,y,z,w,h,d,tint,region=atlas.white,ax=0,ay=0,az=0){
    const offset=p.length/3;
    mat.compose(v.set(x,y,z),q.setFromEuler(rot.set(ax,ay,az)),size.set(w,h,d)).premultiply(basis);
    normalMatrix.getNormalMatrix(mat);color.set(tint);
    const {position:P,normal:N,uv:U}=geo.attributes;
    for(let j=0;j<P.count;j++){
      v.fromBufferAttribute(P,j).applyMatrix4(mat);p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(N,j).applyNormalMatrix(normalMatrix);n.push(v.x,v.y,v.z);
      col.push(color.r,color.g,color.b);
      uv.push(region[0]+(region[2]-region[0])*U.getX(j),region[1]+(region[3]-region[1])*U.getY(j));
    }
    for(let j=0;j<(geo.index?.count??P.count);j++)idx.push(offset+(geo.index?geo.index.getX(j):j));
  }
  const box=(...args)=>piece(unit,...args);
  const plane=(x,y,z,w,h,c,t,ay=0,ax=0)=>piece(flat,x,y,z,w,h,1,c,t,ax,ay);
  function collide(x,z,w,d,top){
    const r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
      v.set(x+a*w*.5,0,z+b*d*.5).applyMatrix4(basis);return [v.x,v.z];
    });
    const X=r.map(a=>a[0]),Z=r.map(a=>a[1]);
    buildings.grid.add({rings:[r],base:0,top},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
  }
  function masonry(left,right,bottom,top,tint,z=0){
    const a=Math.max(1,Math.round((right-left)/4)),b=Math.max(1,Math.round((top-bottom)/3.45));
    const w=(right-left)/a,h=(top-bottom)/b;
    for(let j=0;j<a;j++)for(let k=0;k<b;k++)plane(left+w*(j+.5),bottom+h*(k+.5),z,w,h,tint,atlas.brick);
  }
  function sash(x,y,h,w,variant,front){
    if(front){
      // Projecting stone hood, bevel shadow, recessed jamb and a deep sill.
      box(x,y,.026,w+.14,h+.15,.08,0x553e36);
      box(x,y+h/2+.15,.129,w+.25,.23,.27,stone);
      box(x,y-h/2-.067,.13,w+.28,.13,.33,trim);
      box(x,y+.01,.11,w,.066,.094,stone);
    }
    plane(x,y,front ? .079 : .017,w,h,0xffffff,atlas.sash[variant+Math.floor(rand()*4)]);
  }
  function railing(start,end,balcony=false,projection=.71){
    const width=end-start;if(width<.15)return;
    const x=(start+end)/2,y=balcony?5.03:0,z=balcony ? projection : 2.06;
    const c=balcony?stone:black,h=balcony ? .72 : 1.13;
    const count=Math.max(1,Math.round(width/3));
    for(let j=0;j<count;j++){
      for(const a of [0,Math.PI])plane(start+(j+.5)*width/count,y+h/2,z,width/count,h,c,atlas.iron,a);
      box(start+j*width/count,y+h/2,z,.061,h+.05,.061,c);
      if(balcony)for(const f of [.125,.375,.625,.875]){
        const u=start+(j+f)*width/count;
        for(const s of [-1,1])box(u+s*.066,y+.342,z,.026,.44,.032,c,atlas.white,0,0,s*.32);
      }
    }
    box(x,y+.79*h,z,width,.055,.071,c);
    box(x,y+.066,z,width,.132,.18,balcony?stone:plinth);
    if(!balcony)collide(x,z,width,.16,h);
    else{
      box(end,y+h/2,z,.056,h+.052,.056,c);
      box(x,y+h,z,width,.041,.069,c);
    }
  }
  function portal(x,k,portico,showPlaque,step){
    const blue=k===3&&[1,5].includes(step)?0x762d29:k%3===0?0x172c3b:k%3===1?0x182520:0x25242b;
    box(x,2.43,-.34,1.74,3.75,.12,0x171819);
    box(x,2.15,-.223,1.39,2.74,.17,blue);
    for(const u of [-.31,.31])for(const [y,h] of [[1.41,.72],[2.49,1.1],[3.21,.21]]){
      box(x+u,y,-.125,.51,h,.035,0x40454a);
      box(x+u,y,-.102,.43,h-.086,.029,blue);
    }
    if(k===3&&step!==3&&step!==6){
      for(const side of [-1,1]){
        const u=x+side*.31;
        plane(u,2.718,-.061,.485,1.361,0x98a095,atlas.sash[4]);
        box(u,2.044,-.04,.512,.066,.049,trim);
      }
    }
    box(x,1.89,-.062,.37,.092,.066,brass);
    piece(bush,x+.48,2.12,-.045,.115,.115,.155,brass);
    box(x,3.87,-.104,1.43,.78,.07,trim);
    for(let j=-2;j<=2;j++)plane(x+j*.273,3.87,-.058,.245,.57,0x445766);
    for(const s of [-1,1]){
      box(x+s*.84,2.52,.01,.24,3.5,.62,trim);
      box(x+s*.85,1.01,.08,.32,.54,.63,stone);
      if(portico){
        piece(column,x+s*1.1,2.6,1.45,.37,3.56,.37,trim);
        for(const [y,w,h] of [[.95,.59,.49],[1.26,.48,.14],[4.07,.45,.14],[4.22,.57,.16]])
          box(x+s*1.1,y,1.45,w,h,w,stone);
        box(x+s*1.1,.4,1.21,.67,.8,1.83,plinth);
        collide(x+s*1.1,1.32,.63,1.52,4.35);
      }
    }
    const w=portico?3.12:2.23,d=portico?2.03:.61;
    for(const [y,h,pad,tint] of [[4.31,.13,.05,trim],[4.52,.31,0,stone],[4.75,.15,.19,trim],[4.91,.16,.12,stone]])
      box(x,y,d/2-.09,w+pad,h,d+pad,tint);
    for(let j=0;j<5;j++){
      const h=(5-j)*.16,z=j?1.03+j*.29:.3,d=j ? .29 : 1.75;
      box(x,h/2,z,1.74,h,d,0xb3a28a);
      box(x,h-.043,z,1.77,.087,d+.034,0xd4caba);
      collide(x,z,1.74,d,h);
    }
    if(showPlaque)plane(x+1.76,2.46,.09,.95,.365,0xffffff,atlas.plaques[k]);
    if(portico)for(const s of [-1,1]){
      const u=x+1.76*s;
      piece(pot,u,.32,1.03,.69,.61,.69,0x49453e);
      piece(bush,u,.94,1.03,.81,.96,.81,0x4c772f);
      for(let j=0;j<7;j++)piece(bush,u+.24*Math.sin(j),1.08+rand()*.17,1.03+.23*Math.cos(j),.36,.34,.38,j%2?0x628c39:0x547c37);
    }
  }
  function roof(h,stacks,tint,run=6.2,bothSlopes=false){
    const rise=2.37,length=Math.hypot(run,rise),angle=Math.atan2(run,rise);
    const tiles=Math.round(L/4);
    for(let j=0;j<tiles;j++){
      const x=(j+.5)*L/tiles;
      for(let k=0;k<3;k++)for(const side of [-1,1])
        plane(x,h+rise*(k+.5)/3,-run+side*run*(1-(k+.5)/3),L/tiles,length/3,0xffffff,atlas.slate,
          side===1?0:Math.PI,-angle*(bothSlopes?side:1));
    }
    box(L/2,h+rise,-run,L+.05,.18,.3,0x555856);
    for(const x of [0,L]){
      for(const a of [0,Math.PI]){
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,0,-run*2,0,rise,-run],3));
        geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));
        geo.computeVertexNormals();
        piece(geo,x,h,a===0?0:-run*2,1,1,1,tint,atlas.brick,0,a);
      }
    }
    for(const x of stacks){
      box(x,h+1.9,-5.23,.74,3.8,2.18,tint,atlas.brick);
      box(x,h+3.8,-5.23,.91,.23,2.39,plinth);
      for(let k=-2;k<=2;k++){
        const z=-5.23+k*.429;
        piece(pot,x,h+4.2,z,.299,.61,.299,k%2?0x784937:0xb07958);
        piece(pot,x,h+4.49,z,.344,.13,.344,0x774531);
      }
    }
  }
  function deck(ring,H){
    const outline=ring.map(([x,z])=>new T.Vector2(x,z));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[])){
      for(const j of [a,c,b]){
        idx.push(p.length/3);p.push(ring[j][0],rec.base+H-.015,ring[j][1]);
        n.push(0,1,0);uv.push(atlas.white[0],atlas.white[1]);col.push(.075,.081,.087);
      }
    }
  }

  // The east return of No. 19 is stepped back twice. The outer staircase
  // runs parallel to the court and the small rear wing has its own roof.
  function artsReturn(ring,H){
    const low=9.62,split=ring[18].map((v,i)=>v+(ring[19][i]-v)*.474);
    deck([...ring.slice(0,17),split,...ring.slice(19)],H);
    deck([...ring.slice(16,19),split],low);
    const brick=0x927062,buff=0xada096,paint=0xeeeae2;
    function parapet(h,c){
      masonry(0,L,-.1,h,c);
      box(L/2,h,.032,L+.03,.174,.233,stone);
      box(L/2,h-.192,.099,L,.083,.143,black);
    }
    function drain(x,h){
      piece(column,x,h/2,.135,.098,h,.098,black);
      for(let y=.612;y<h;y+=2.48)box(x,y,.131,.146,.071,.176,black);
    }
    function barred(x,y,w,h){
      sash(x,y,h,w,0,true);
      for(let j=-3;j<=3;j++)box(x+j*w/8,y,.195,.023,h,.022,paint);
      box(x,y+.073,.202,w,.042,.027,paint);
    }
    face(16);parapet(low,brick);
    for(const x of [2.11,5.99])for(const y of [2.51,6.71])sash(x,y,2.14,1.24,4,true);
    face(17);parapet(low,buff);drain(.16,low);
    side(ring[16],split);masonry(0,L,low-.08,H,brick);
    box(L/2,H,.021,L,.183,.227,stone);
    side(ring[18],split);parapet(low,buff);
    for(const x of [1.935,4.739]){
      barred(x,2.6,1.18,2.06);
      sash(x,6.51,1.97,1.14,4,true);
    }
    drain(L-.227,low);
    side(split,ring[19]);parapet(H,brick);
    for(const x of [1.78,5.46]){
      barred(x,2.61,1.23,2.03);sash(x,6.6,2.12,1.24,4,true);
    }
    drain(.25,H);
    // Recessed bin store with an iron gate and brick gate piers.
    for(const x of [.152,4.108]){
      box(x,1.086,2.28,.328,2.18,.366,brick,atlas.brick);
      box(x,2.193,2.28,.421,.097,.44,stone);
    }
    for(let j=0;j<29;j++)box(.362+j*.126,1.052,2.28,.039,1.996,.042,black);
    for(const y of [.22,1.13,1.866])box(2.13,y,2.28,3.712,.052,.067,black);
    box(2.13,1.07,2.28,.098,2.032,.087,black);
    collide(2.13,2.28,4.31,.176,2.17);
    face(19);parapet(H,brick);
    face(20);parapet(H,brick);
    for(const [y,h,d] of [[.73,.937,.19],[1.25,.124,.34],[4.505,.317,.378],[4.73,.164,.536]])
      box(L/2,y,.072,L,h,d,paint);
    box(L/2,.141,.088,L,.206,.198,plinth);
    for(const x of [3.38,6.89]){
      barred(x,2.87,1.374,2.156);
      sash(x,6.72,2.31,1.346,4,true);
      sash(x,10.07,1.58,1.274,4,true);
      box(x,.651,.188,.946,.482,.051,black);
      for(let j=-3;j<=3;j++)box(x+j*.126,.653,.22,.02,.471,.046,stone);
    }
    drain(5.201,H);drain(L-.18,H);
    // The steps run along the wall. Close the projecting porch back into
    // the brickwork, stopping short of the first barred window.
    const landing=1.096,front=1.68,back=2.36,mid=(front+back)/2,depth=back-front;
    box(mid,2.74,.719,depth,3.38,1.522,paint);
    box(mid,.515,.719,depth,1.13,1.522,plinth);
    box(mid,.158,.729,depth+.054,.24,1.558,0x494a49);
    box(mid,1.196,.731,depth+.05,.161,1.554,stone);
    // Recessed painted panels on the street face and the north return.
    for(const [y,h] of [[2.55,2.25],[3.97,.34]]){
      box(mid+.05,y,1.488,.384,h,.028,0xb7afa2);
      box(mid+.05,y,1.506,.322,h-.07,.019,paint);
      for(const z of [.417,1.055]){
        box(back+.009,y,z,.028,h,.534,0xb7afa2);
        box(back+.027,y,z,.019,h-.07,.47,paint);
      }
    }
    box(mid,4.35,.731,depth+.074,.158,1.594,trim);
    box(1.89,4.52,.755,1.269,.194,1.724,paint);
    box(1.89,4.695,.755,1.447,.192,1.819,stone);
    box(1.89,4.811,.768,1.38,.048,1.748,0x64666a);
    collide((1.387+back)/2,.75,back-1.387,1.51,4.835);

    // South-facing panelled door and a continuous stone threshold.
    box(1.7,2.815,.734,.143,3.42,1.483,0x211e20);
    for(const z of [.067,1.403])box(1.6,2.843,z,.426,3.54,.197,paint);
    for(const z of [.454,1.017])for(const y of [1.883,3.118]){
      box(1.61,y,z,.068,1.033,.492,0x403c38);
      box(1.568,y,z,.029,.954,.429,0x202329);
    }
    box(1.603,3.945,.736,.113,.127,1.166,paint);
    box(1.593,4.193,.736,.112,.36,1.163,0x405662);
    box(1.603,2.499,.735,.064,.106,.37,brass);
    box(1.569,2.499,.735,.01,.04,.304,black);
    piece(bush,1.577,2.49,1.226,.151,.113,.113,brass);
    box(1.18,.509,.723,1.1,1.134,1.446,plinth);
    box(1.18,landing-.018,.741,1.056,.078,1.496,stone);
    for(let j=0;j<7;j++){
      const y=landing-j*.15,x=.546-j*.269;
      box(x,(y-.055)/2,.732,.288,y+.055,1.46,0x716f67);
      box(x,y,.745,.31,.042,1.49,0xa1998a);
      box(x,y+.352,1.478,.078,.817,.084,paint);
    }
    for(const x of [-1.087,.71])box(x,x<0?.549:1.008,1.479,.24,x<0?1.107:2.036,.279,paint);
    box(.998,1.814,1.479,1.196,.131,.151,paint);
    box(-.186,1.362,1.479,2.072,.119,.158,paint,atlas.white,0,0,.51);
    collide(.062,.782,2.65,1.598,1.864);
    plane(.84,5.854,.079,1.367,.396,0xffffff,atlas.streetName);
    box(.94,4.08,.341,.08,.069,.681,black);
    box(.94,3.903,.589,.206,.402,.212,0xfdf0c6);
    for(const y of [3.684,4.118])box(.94,y,.589,.285,.064,.291,black);
  }

  function rearBays(i,H){
    // Local x runs west from the last vertex on the north-facing walls.
    // Don't put a sash or door behind either of the attached returns.
    const bays=Math.max(1,Math.floor(L/2.66));
    const centres=i===1?[7.96]:i===5?[1.53,4.43,11.64]:
      Array.from({length:bays},(_,j)=>(j+.5)*L/bays);
    const exit=[3,5,9,13].includes(i);
    box(L/2,.235,.019,L,.44,.112,0x685850);
    box(L/2,H-.192,.068,L,.107,.183,0x69564b);
    if(i!==1){
      piece(column,.248,H/2,.147,.116,H,.116,black);
      box(.248,H-.37,.158,.274,.246,.29,black);
      for(let y=.58;y<H;y+=2.43)box(.248,y,.145,.163,.071,.19,black);
    }
    for(const [j,x] of centres.entries()){
      for(const [y,h] of [[2.68,2.13],[6.52,2.28],[10.03,1.63]]){
        if(exit&&j===0&&y<3)continue;
        const w=1.21;
        box(x,y,-.013,w+.163,h+.14,.108,0x4b3730);
        plane(x,y,.055,w,h,0xffffff,atlas.sash[(i+j+Math.floor(y))%6]);
        box(x,y-h/2-.067,.104,w+.253,.13,.297,0xcabbaa);
        box(x,y+h/2+.124,.047,w+.16,.195,.14,0xa8886f);
        box(x,y,.074,w,.053,.075,trim);
      }
      if(exit&&j===0){
        const paint=i===3||i===13?0x284445:0x313942;
        box(x,1.53,.04,1.43,2.98,.158,0x433630);
        box(x,1.52,.131,1.167,2.36,.075,paint);
        for(const s of [-1,1]){
          box(x+s*.636,1.63,.142,.091,2.692,.158,stone);
          for(const y of [.984,2.084]){
            box(x+s*.257,y,.184,.433,.92,.044,0x19262b);
            box(x+s*.257,y,.206,.361,.855,.035,paint);
          }
        }
        plane(x,2.85,.163,1.16,.287,0xffffff,atlas.sash[4]);
        box(x,3.08,.122,1.62,.175,.303,stone);
        box(x+.417,1.44,.252,.148,.048,.097,brass);
        box(x,.123,.422,1.69,.206,.876,plinth);
        box(x,.26,.25,1.56,.196,.53,0xbcafa0);
        collide(x,.411,1.68,.835,.36);
      }else{
        plane(x,.756,.019,.82,.395,0xffffff,atlas.iron);
        box(x,.756,.005,.84,.413,.021,black);
      }
    }
  }

  function build(k){
    rec=buildings.records.find(b=>b.id===ids[k]);
    const ring=rec.rings[0],front=k===3?1:ring.length-1;
    const H=[11.83,11.72,11.72,11.88,12.12][k];
    const tint=[0xa66b56,0x995848,0x995e4d,0xa76b51,0xb36c50][k];
    if(k===4)artsReturn(ring,H);
    else deck(ring,H);
    for(let i=0;i<ring.length;i++){
      if(i===front||(k===4&&i>=16))continue;
      // Suppress internal party walls where three mapped records meet.
      if((k===0&&i===2)||(k===1&&(i===0||i===2))||(k===2&&i===0))continue;
      face(i);masonry(0,L,-.15,H,tint);
      box(L/2,H,.02,L+.05,.19,.24,stone);
      if(L<2.82)continue;
      if(k===4){rearBays(i,H);continue}
      const bays=Math.max(1,Math.floor(L/2.88));
      for(let j=0;j<bays;j++)for(const [y,h] of [[2.9,2.18],[6.6,2.38],[10.03,1.61]])sash((j+.5)*L/bays,y,h,1.3,0,false);
    }
    // The north frontage and its roof continue west across the School of Architecture.
    if(k===4)return;
    face(front);
    // Yorkstone flags laid between the cellar rails and the kerb.
    const flags=Math.round(L/4),unitLength=L/flags;
    for(let j=0;j<flags;j++)for(let k=0;k<4;k++)
      plane((j+.5)*unitLength,.014,k+.5,unitLength,1,0xffffff,atlas.paving,0,-Math.PI/2);
    // The viewer looks east on Bedford St and north on the south side.
    // Each house records bay count, entrance index, porch and balcony type.
    const houses=[
      [[3,2,0,1],[3,0,0,1],[3,1,1,1],[3,1,0,1],[4,3,0,1],[5,2,1,1]],
      [[4,3],[4,0],[3,1,1]],
      [[7,1,0,1]],
      [[2,-1,0,1],[3,2,0,1],[3,0,0,2],[3,2,0,1],[5,2,1,1],[3,2,0,2],[3,0],[5,3,0,2]],
    ][k];
    const pitch=L/houses.reduce((n,h)=>n+h[0],0),stacks=[];
    let railStart=0,start=0;
    for(const [step,[count,d,porch,balcony]] of houses.entries()){
      const span=count*pitch,end=start+span,mid=(start+end)/2,door=start+(d+.5)*pitch;
      stacks.push(start+.88);
      const stucco=k===3&&step===2;
      const hue=step%2?tint:tint-0x060707;
      function wall(a,b,y,h){
        if(stucco)plane((a+b)/2,(h+y)/2,0,b-a,h-y,0xe3dbcb);
        else masonry(a,b,y,h,hue);
      }
      wall(start,end,4.22,H);
      const spans=d<0?[[start,end]]:[[start,door-.83],[door+.83,end]];
      for(const [a,b] of spans){
        wall(a,b,-.18,4.22);
        box((a+b)/2,.975,.042,b-a,.22,.19,stone);
        if(stucco)for(let j=0;j<12;j++)box((a+b)/2,1.1+j*.32,.018,b-a,.018,.018,0xb6ac9f);
      }
      for(let j=0;j<count;j++){
        const x=start+(j+.5)*pitch,variant=k===3&&step!==4&&step!==7?4:0;
        if(j!==d){
          sash(x,2.9,2.38,1.31,variant,true);
          plane(x,.46,.03,1.26,.75,0x8b8780,atlas.sash[0]);
        }
        sash(x,6.72,2.71,1.38,variant,true);
        sash(x,10.06,1.75,1.27,variant,true);
        if(balcony===2&&j<3){
          box(x,4.96,.328,1.97,.19,.83,stone);
          railing(x-.93,x+.93,true);
        }
      }
      if(balcony===1){
        box(mid,4.96,.328,span-.29,.19,.83,stone);
        if(k===3&&porch){
          // The iron balcony of No. 4 returns over the Doric porch.
          railing(start+.22,door-1.54,true);railing(door+1.54,end-.22,true);
          railing(door-1.54,door+1.54,true,1.901);
          for(const s of [-1,1]){
            const u=door+1.54*s;
            plane(u,5.39,1.3,1.19,.72,stone,atlas.iron,s*Math.PI/2);
            box(u,5.753,1.303,.079,.05,1.19,stone);
          }
        }else railing(start+.22,end-.22,true);
      }
      if(porch&&d===Math.floor(count/2)){
        for(const side of [-1,1]){
          box(door+side*.807,6.75,.12,.16,3.1,.24,trim);
          box(door+side*.47,8.55,.156,1.12,.121,.29,trim,atlas.white,0,0,-side*.42);
        }
      }
      if(step){
        box(start,H/2,.18,.087,H,.088,black);
        for(let j=0;j<4;j++)box(start,1.9+j*2.9,.185,.14,.09,.155,plinth);
      }
      if(d>=0){
        portal(door,k,porch,step===Math.floor(houses.length/2),step);
        railing(railStart,door-.95);railStart=door+.95;
      }
      start=end;
    }
    railing(railStart,L);
    for(const [y,h,depth,c] of [[4.82,.12,.29,stone],[9.06,.13,.26,trim],[H-.43,.38,.26,stone],[H-.17,.14,.53,trim],[H,.19,.72,stone]])
      box(L/2,y,.049,L,h,depth,c);
    roof(H,stacks,tint,6.2,k===3);
    if(k===0)for(const side of [-1,1]){
      const x=L/2+side*2.3;
      box(x,H+1.22,-3,1.65,1.58,2.76,0x646a70);
      plane(x,H+1.34,-1.59,1.41,1.11,0xf4f2ec,atlas.sash[4]);
      box(x,H+2,-3,1.92,.135,3,0x424a4f);
    }
  }
  for(let k=0;k<ids.length;k++){
    build(k);
    if(k<2)continue;
    const g=new T.BufferGeometry();
    for(const [name,array,count] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',col,3]])
      g.setAttribute(name,new T.Float32BufferAttribute(array,count));
    g.setIndex(idx.slice());
    const mesh=new T.Mesh(g,atlas.material);
    mesh.name=['South terrace','Bedford Street South','School of the Arts'][k-2];
    group.add(mesh);p.length=n.length=col.length=uv.length=idx.length=0;
  }
  return group;
}
