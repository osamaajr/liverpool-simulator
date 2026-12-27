import {exterior,line} from './exterior.js';
import {houseArt} from './bedford-south.js';
import {crossingArt} from './crossing-art.js';
import {frame,fromMap,steps,rise,pavement} from './cambridge-plan.js';
import {cambridgeGround} from './cambridge-ground.js';
import {cambridgeBuildings} from './cambridge-buildings.js';
import {collegeReturn} from './college-return.js';
import {rng,toPts} from '../geom.js';

// The square, the pub and the south campus use a common set of sashes
// and slates. Street-specific signs occupy their own small texture sheet.
function signArt(T,mat){
  const a=mat.canvas(1024,1024),tiles={};
  const navy='#172c50',gold='#e9ce93',cream='#f8f3df',black='#1f2b2e';
  function plate(k,x,y,w,h,base,text,rows,font='bold Arial'){
    a.fillStyle=base;a.fillRect(x,y,w,h);a.strokeStyle=text;a.lineWidth=2;a.strokeRect(x+7,y+7,w-14,h-14);
    a.fillStyle=text;a.textAlign='center';a.textBaseline='middle';
    rows.forEach(([str,size],i)=>{
      a.font=font.replace(' ', ' '+size+'px ');a.fillText(str,x+w/2,y+h*(i+.53)/rows.length,w-27);
    });
    tiles[k]=[(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  }
  plate('pub',0,0,832,112,black,cream,[['T H E   C A M B R I D G E',76]],'bold Georgia');
  plate('barrel',832,0,192,242,black,gold,[['THE',27],['Cambridge',35],['HOTEL',24]],'bold Georgia');
  plate('press',0,112,476,136,'#30282a',gold,[['LIVERPOOL',47],['UNIVERSITY PRESS',42]],'bold Georgia');
  plate('oxford',476,112,356,136,navy,cream,[['University of Liverpool',24],['Bedford House',39]]);
  plate('parking',0,248,398,156,navy,cream,[['P   Cambridge Street',35],['Car Park',34],['Permit holders only',23]]);
  plate('gordon',398,248,626,107,navy,cream,[['GORDON STEPHENSON BUILDING',42]]);
  plate('studio',398,355,302,164,'#f2f1ed',navy,[['LIVERPOOL',24],['109   Studios',34],['Music    /    Teaching',21]]);
  plate('closed',700,355,324,164,navy,cream,[['Maths School',37],['Entrance via',24],['Back Bedford St   →',26]]);
  plate('menu',0,404,222,305,'#253538',cream,[['WELCOME',31],['To The Cambridge',22],['~ ~ ~ ~',21],['Cask Ales',28],['Food & Drink',22],['Beer Garden',22]],'italic Georgia');
  plate('cambridge',222,519,498,84,cream,'#171e2d',[['CAMBRIDGE STREET',49]]);
  plate('lane',222,603,498,84,cream,'#171e2d',[['BACK BEDFORD STREET',44]]);
  plate('cedar',720,519,304,108,'#346275',cream,[['Cedar House',40]]);
  plate('college',222,687,620,110,'#233d54',cream,[['THE CITY OF LIVERPOOL COLLEGE',37],['THE ARTS CENTRE',29]]);
  plate('blue',842,627,182,182,'#35658c',cream,[['♿',127]]);
  plate('road',0,809,515,86,cream,black,[['MULBERRY STREET',50]]);
  plate('uni',515,809,509,93,navy,cream,[['UNIVERSITY OF LIVERPOOL',36]],'bold Georgia');
  plate('no',0,895,289,120,'#8d3832',cream,[['NO PARKING',31],['KEEP CLEAR',24]]);
  const sheet=new T.MeshLambertMaterial({map:mat.texture(a),vertexColors:true});
  return {tiles,sheet};
}

export function cambridge(T,data,buildings){
  const mat=houseArt(T,crossingArt(T)),m=exterior(T,buildings,mat),random=rng(44361);
  const {solid,box,post,rod,face,local,obstacle,glass,profile}=m;
  const {brick,art}=mat,{tiles,sheet}=signArt(T,mat);
  const pi=Math.PI,iron=0x252d32,stone=0xcac1af,cream=0xece7db;
  const flat=new T.PlaneGeometry(),leaf=new T.IcosahedronGeometry(1),bud=new T.OctahedronGeometry(1);
  const ring=id=>fromMap(toPts(data.buildings.find(b=>b.id===id).rings[0]));
  function run(a,b,fn){
    const f=line(a,b);local(...a,f.angle,()=>fn(f.len));
  }
  function sides(p,fn){
    // Positive local depth always points away from the fabric.
    const forward=p.reduce((s,[x,z],i)=>s+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)<0;
    p.forEach((v,i)=>{
      const q=p[(i+1)%p.length],a=forward?v:q,b=forward?q:v;
      run(a,b,w=>fn(i,w,a,b));
    });
  }
  function sign(k,x,y,d,w,h,col=iron){
    box(x,y,d,w+.045,h+.047,.058,col);
    solid(flat,x,y,d+.031,w,h,1,0xffffff,sheet,tiles[k]);
  }
  function sash(x,y,w,h,j=0,d=.044,trim=cream){
    box(x,y,d,w+.134,h+.131,.14,0x473c39);face(x,y,d+.073,w,h,art[j%6]);
    box(x,y-h*.5-.036,d+.071,w+.261,.115,.232,stone);
    box(x,y+h*.5+.074,d+.055,w+.238,.179,.167,trim);
  }
  function panes(x,y,z,w,h,n,col=0xadb2b0,tint=0xb3c5ce,transom=.25){
    box(x,y,z,w+.06,h+.085,.102,col);
    for(let i=0;i<n;i++){
      const u=x-w/2+(i+.5)*w/n;
      // Shadowed reveals behind reflective panes keep light-coloured
      // aluminium frames from washing out the glazing.
      box(u,y,z+.052,w/n-.068,h-.08,.012,i%7===3?0x545858:i%5===1?0x39454a:0x283742);
      if(i%5===1&&h>1.34){
        const drop=h*(i%2?.39:.68);
        box(u,y+(h-drop)*.5-.06,z+.061,w/n-.082,drop,.009,0x878879);
      }
      glass(u,y,z+.069,w/n-.069,h-.081,tint);
    }
    if(transom!==null)box(x,y+h*transom,z+.061,w,.061,.065,col);
  }
  function cap(x,y,d,w=.7){
    box(x,y,d,w,.21,w+.12,stone);
    for(const s of [-1,1]){
      post(x+s*w*.23,y+.36,d,.13,.55,0xba7353);
      post(x+s*w*.23,y+.61,d,.151,.087,0x884a34);
    }
  }
  function chimney(x,z,h,top,w=.73){
    box(x,(h+top)/2,z,w,top-h,.81,0x9f6351,brick);cap(x,top,z,w+.1);
  }
  // Both slopes are actual geometry. UVs follow the slope in metres so
  // a short outrigger uses the same size slate as a long terrace.
  function pitch(x,d,w,depth,eave,rise,hip=0,col=0xa86650){
    const g=new T.BufferGeometry(),p=[],uv=[];
    const A=[x,eave,d],B=[x+w,eave,d],C=[x+w,eave,d+depth],D=[x,eave,d+depth],
      E=[x+hip,eave+rise,d+depth/2],F=[x+w-hip,eave+rise,d+depth/2];
    for(const tri of [[A,E,B],[B,E,F],[C,F,D],[D,F,E],...(hip?[[A,D,E],[B,F,C]]:[])]){
      for(const [a,h,b] of tri){
        p.push(a,h,b);uv.push((tri[0]===A&&tri[1]===D||tri[0]===B&&tri[1]===F?b:a)/3.3,h/rise*Math.hypot(depth/2,rise)/3.15);
      }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    solid(g,0,0,0,1,1,1,0xe4e5e9,mat.tiles);
    box(x+w/2,eave+rise,d+depth*.5,w-hip*2+.04,.118,.21,0x565457);
    if(!hip)for(const X of [x,x+w])local(X,d,-pi/2,()=>profile([[0,eave],[depth,eave],[depth*.5,eave+rise]],-.05,.1,col));
  }
  function fence(a,b,h=1.19,y=.04,col=iron,solid=true){
    run(a,b,L=>{
      const n=Math.ceil(L/1.85);
      for(let j=0;j<=n;j++)box(j*L/n,y+h/2,0,.071,h+.076,.071,col);
      for(const v of [y+.13,y+h-.071])box(L/2,v,0,L,.048,.064,col);
      for(let u=.136;u<L-.06;u+=.156)box(u,y+h*.521,0,.023,h*.96,.024,col);
      if(solid)obstacle(L/2,0,L,.1,y+h);
    });
  }
  function wall(a,b,h,col=0x935a47,thick=.298){
    run(a,b,L=>{
      box(L/2,h/2,0,L+.037,h,thick,col,brick);
      box(L/2,h,0,L+.076,.112,thick+.096,stone);
      obstacle(L/2,0,L,thick,h+.053);
    });
  }
  function bed(x,z,w,d,h,bloom=false){
    box(x,.078,z,w,.12,d,0x53402d);
    const nx=Math.ceil(w/.56),nz=Math.ceil(d/.56);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=x+w*((i+.5)/nx-.5),v=z+d*((j+.5)/nz-.5),r=h*(.53+random()*.16);
      solid(leaf,u,r+.08,v,.43+w/nx*.06,r,.42,random()>.5?0x647e42:0x496a38,mat.shrub);
      if(bloom)for(let k=0;k<5;k++)solid(bud,u+.49*(random()-.5),r*1.93+.055*random(),v+.5*(random()-.5),.09,.09,.075,
        [0xf4b1bd,0xe7dfc4,0xc07085][k%3]);
    }
    if(h>.44)obstacle(x,z,w,d,h+.1);
  }
  function stair([u,d,w,landing,n,b]){
    const top=pavement+n*rise,len=landing+n*b;
    box(u,top*.5,d-landing*.5,w,top,landing+.03,0xaba398);
    for(let j=0;j<n;j++){
      const h=top-j*rise,v=d-landing-b*(j+.5);
      box(u,h/2,v,w,h,b+.005,0xbab1a5);
      box(u,h-.011,v-b/2+.029,w,.031,.059,0xe8deca);
    }
    for(const s of [-1,1]){
      const x=u+s*(w/2+.029),ink=n===9?0x604538:iron;
      for(const [v,y] of [[d-.09,top],[d-landing-b*.5,top],[d-len,pavement]]){
        post(x,y+.454,v,.034,.93,ink);
      }
      for(const y of [.59,.92]){
        rod(x,y+top,d-.09,x,y+top,d-landing-b*.5,.03,ink);
        rod(x,y+top,d-landing-b*.5,x,y+pavement,d-len,.03,ink);
      }
      obstacle(x,d-len/2,.087,len,top+.95);
    }
  }
  m.orient(frame);
  const kit={...m,T,mat,ring,sides,run,sign,sash,panes,chimney,pitch,bed,wall,fence,tiles,sheet};
  cambridgeGround(kit);
  steps.forEach(stair);
  cambridgeBuildings(kit);
  collegeReturn(kit);
  m.root.name='Cambridge Street, Bedford House and Mulberry Street';
  return m.root;
}
