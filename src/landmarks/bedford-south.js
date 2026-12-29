import {staticArt} from './static-art.js';
import {exterior,line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {rng} from '../geom.js';
import {school,howie,music,studios,back,uv,rearDoors} from './bedford-plan.js';
export {bedfordTrees,bedfordPaving,bedfordExtent} from './bedford-plan.js';

// The houses face east. Increasing u runs north along their fronts.
// Coordinate origins are the two mapped main doors and the centres of
// the two music terraces. Keep the separate 2.4 m gap between the latter.
export const ids=['w214460347','w214460352','w214460357','w214460332'];
const pi=Math.PI,ink=0x252e34,ash=0xb3ab9d,cream=0xebe1cd,green=0x1a5350;
const steps=[[music,0,1.9,5],[music,-5.36,.87,5],[music,5.36,.87,5],[studios,-7.91,.72,4],[studios,7.91,.72,4]];
export function bedfordLevel(x,z){
  if(x<18||x>61||z<490||z>544)return;
  const [u,v]=uv(school,x,z);
  if(u>=-8.16&&u<=3.28&&v>=0&&v<=1.66)
    return .055+.41*Math.max(0,Math.min(1,(u+8.16)/6.8,(3.28-u)/1.45));
  if(x<51)return;
  for(const [f,a,b,n] of steps){
    const [w,d]=uv(f,x,z);
    if(Math.abs(w-a)<1.01&&d>=0&&d<b+n*.35)return .047+Math.min(n,Math.ceil((b+n*.35-d)/.35))*.18;
    // The first riser starts on the flags. Dropping straight to the
    // terrain would add 47 mm and put the player in free fall on descent.
    if(Math.abs(w-a)<1.16&&d>=0&&d<=4.5)return .047;
  }
}

// One small sheet for sash lights, contrasting blinds and door plates.
const houseSheets=staticArt(mat=>{
  const a=mat.canvas(1024,512),art={};
  for(let i=0;i<6;i++){
    const x=i*120;
    const g=a.createLinearGradient(x,0,x+27,204);
    g.addColorStop(0,'#2f424a');g.addColorStop(.44,i%2?'#718a97':'#58717c');g.addColorStop(1,'#263439');
    a.fillStyle=g;a.fillRect(x,0,120,208);
    if(i%3===1)for(let k=0;k<16;k++){a.fillStyle='#d2c4aebb';a.fillRect(x,k*7,120,6)}
    if(i%3===2)for(let k=0;k<15;k++){a.fillStyle='#d0c8b188';a.fillRect(x+8*k,0,7,208)}
    a.strokeStyle='#deddd5';a.lineWidth=12;a.strokeRect(x+2,2,116,204);
    a.fillStyle='#e4e4dc';a.fillRect(x,101,120,6);
    if(i>=3)for(let j=1;j<=2;j++){
      a.fillRect(x+39*j,0,2,208);a.fillRect(x,104*j-52,120,2);
    }
    a.fillStyle='#201e223b';a.fillRect(x,8,120,13);
    art[i]=[(x+1)/1024,305/512,118/1024,206/512];
  }
  a.fillStyle='#f2f0ea';a.fillRect(0,216,512,209);
  a.strokeStyle='#318789';a.lineWidth=2;
  for(let i=0;i<6;i++){a.beginPath();a.ellipse(103,320,77,44,i*pi/6,0,pi*2);a.stroke()}
  a.fillStyle='#242637';a.font='32px Georgia';a.fillText('UNIVERSITY OF',202,282,285);
  a.font='48px Georgia';a.fillText('LIVERPOOL',201,337,286);
  a.font='bold 33px Arial';a.fillStyle='#96354e';a.fillText('MATHS SCHOOL',201,382,284);
  art.school=[.001,88/512,.498,207/512];
  for(const [i,txt] of ['Department of Music','Gillian Howie House','Sir Alastair Pilkington'].entries()){
    const x=522+i%2*250,y=218+Math.floor(i/2)*140;
    a.fillStyle='#f4f2e9';a.fillRect(x,y,246,136);
    a.fillStyle='#172950';a.font='24px Georgia';a.fillText('LIVERPOOL',x+14,y+36);
    a.fillRect(x,y+52,246,84);a.fillStyle='#ffffff';a.font='bold 22px Arial';a.fillText(txt,x+10,y+97,225);
    art['p'+i]=[(x+1)/1024,(377-y)/512,244/1024,134/512];
  }
  const windows=mat.texture(a);
  const slate=mat.canvas(256,256),seed=rng(8082);
  slate.fillStyle='#37383b';slate.fillRect(0,0,256,256);
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
    const x=i*32+(j%2)*16,y=j*16,c=Math.round(76+seed()*20);
    slate.fillStyle='rgb('+[c,c+2,c+8]+')';slate.fillRect(x+1,y,31,15);
    slate.fillStyle='#ffffff1f';slate.fillRect(x+1,y,31,1);
  }
  return {art,windows,roof:mat.texture(slate)};
});
export function houseArt(T,mat){
  const {art:layout,windows,roof}=houseSheets(mat);
  const art=Object.fromEntries(Object.entries(layout).map(([key,uv])=>[key,uv.slice()]));
  const decals=new T.MeshLambertMaterial({map:windows.clone(),vertexColors:true});
  const tiles=new T.MeshLambertMaterial({map:roof.clone(),vertexColors:true});
  tiles.userData.uv=true;
  return {...mat,art,decals,tiles};
}

export function bedfordSouth(T,data,buildings){
  const mat=houseArt(T,crossingArt(T)),m=exterior(T,buildings,mat);
  const {box,solid,profile,local,obstacle,rod,post,face,glass,overhang,finish}=m;
  const {art,brick}=mat,leaf=new T.IcosahedronGeometry(1),r=rng(214460);
  function strip(f,fn){local(...f.xy(0,0),f.angle,fn)}
  function hedge(a,b,h=.78){
    const f=line(a,b);
    strip(f,()=>{
      box(f.len/2,.09,0,f.len,.165,.81,0x54452f);
      for(let x=.21;x<f.len;x+=.49)
        solid(leaf,x,h*.6,r()*.14-.07,.46,h*(.47+.13*r()),.45,0x4b6737,mat.shrub);
      obstacle(f.len/2,0,f.len,.7,h);
    });
  }
  function sash(x,y,w,h,i,z=.01,trim=false){
    box(x,y,z,w+.15,h+.15,.127,trim?cream:0x433936);
    face(x,y,z+.069,w,h,art[i]);
    box(x,y-h/2-.036,z+.059,w+.275,.128,.23,0xc9c1b1);
    box(x,y+h/2+.075,z+.039,w+.221,.186,.17,trim?cream:0xb9ab98);
  }
  function plaque(i,x,y,z){
    box(x,y,z,.74,.415,.072,ink);face(x,y,z+.039,.727,.402,art['p'+i]);
  }
  // Plan walls use all of the mapped returns and annexes. Rotate each
  // elevation independently to keep the glazing on the perimeter.
  const colour=[0xae6a55,0xdad0b9,0x926551,0xa96554],eaves=[9.51,8.63,12.15,9.76];
  for(const [k,id] of ids.entries()){
    const ring=data.buildings.find(b=>b.id===id)?.rings[0];
    if(!ring)continue;
    const points=[];
    for(let j=0;j<ring.length;j+=2)points.push([ring[j],ring[j+1]]);
    // The south wing on Mulberry Place is only two storeys high. Its
    // walls and roof have their own street section in college-return.
    if(k===2)points.splice(0,points.length,...points.slice(5,10),points[4]);
    const H=eaves[k],walls=points.map((p,i)=>line(p,points[(i+1)%points.length]));
    // Orient each ring so positive local depth points outdoors.
    if(points.reduce((s,[x,z],i)=>s+x*points[(i+1)%points.length][1]-z*points[(i+1)%points.length][0],0)>0)
      walls.forEach((w,i)=>walls[i]=line(points[(i+1)%points.length],points[i]));
    m.slab(points,H-.03,H+.16,colour[k]);
    m.slab(points,H+.064,.09,0x47494f);
    for(const w of walls)strip(w,()=>{
      const L=w.len;
      box(L/2,H*.5,-.064,L+.015,H,.15,colour[k],k===1?mat.paint:brick);
      box(L/2,H-.096,0,L+.171,.182,.267,k===1?cream:ink);
      box(L/2,.18,0,L,.36,.141,0x877466);
      const [wx,wz]=w.xy(L/2,0);
      if(k>=2&&wx<9&&L>20)return; // Detailed Mulberry elevations.
      if(k<2&&wx>50&&L>17||k===2&&wx>19&&L>30||k===3&&wx>17&&L>20)return;
      if(L<4.55||wz<493&&wx>21&&k===1||Math.abs(wz-492.5)<1.2&&k>1)return;
      // West-facing service doors line up with the garden paths. Use the
      // real plane of each return so trim cannot vanish into the brick.
      const entry=rearDoors.map(p=>uv(w,...back.xy(...p))).find(([u,d])=>u>1&&u<L-1&&Math.abs(d)<.16);
      if(entry){
        const [xDoor]=entry;
        door(xDoor,.068,.083,1.028,k===1?green:0x354850);
        box(xDoor,2.811,.262,1.81,.107,.756,0x505659);
        box(xDoor,.054,.38,1.44,.088,.81,ash);
        box(xDoor+.69,2.16,.171,.118,.279,.168,cream);
      }
      const n=Math.floor(L/2.87);
      for(let i=0;i<n;i++)for(let j=0;j<(k===1?2:k===2?4:3);j++){
        if(!j&&entry&&Math.abs((i+.5)*L/n-entry[0])<1.57)continue;
        const y=k===1?2.71+3.47*j:1.8+3.0*j;
        sash((i+.5)*L/n,y,1.08,1.68,(i+j)%3,.034,k===1);
      }
      post(.24,H*.49,.123,.061,H*.98,ink);
    });
  }
  function roof(f,x,X,d,h,rise,hips,stacks=true){
    strip(f,()=>{
      const A=[x,h,.18],B=[X,h,.18],C=[X,h,-d],D=[x,h,-d],E=[x+hips,h+rise,-d/2],F=[X-hips,h+rise,-d/2];
      const g=new T.BufferGeometry();
      const corners=[A,B,E,E,B,F,C,D,F,F,D,E,D,A,E,B,C,F];
      g.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3));
      // Courses run parallel to each eave, including the short hips.
      const pitch=Math.hypot(d/2,rise)/rise;
      g.setAttribute('uv',new T.Float32BufferAttribute(corners.flatMap(([u,y,v],i)=>
        [(i<12?u:v)/2.64,(y-h)*pitch/2.64]),2));
      g.computeVertexNormals();solid(g,0,0,0,1,1,1,f===school?0xdbd8d9:0xeceae6,mat.tiles);
      const ridge=0x727478;
      rod(...E,...F,.084,ridge);
      for(const [a,b] of [[A,E],[D,E],[B,F],[C,F]])rod(...a,...b,.053,ridge);
      for(const z of [.19,-d])rod(x,h-.027,z,X,h-.027,z,.073,ink);
      if(!stacks)return;
      if(f===studios){
        const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.atan2(rise,d/2));
        const block=new T.BoxGeometry();
        for(const u of [-7.93,5.31]){
          const frame=(w,t,l,y,col)=>solid(block,u,h+.49*rise+y,-d*.755,w,t,l,col,mat.paint,null,q);
          frame(1.14,.151,1.53,.046,0xa2a4a2);
          frame(.953,.155,1.32,.077,0x394c5b);
          frame(.045,.164,1.36,.087,0x9faaa7);
        }
      }
      for(const a of [x+1.55,(x+X)/2-.91,X-1.61]){
        const top=h+rise+1.07;
        // Extend down to the eaves so the end stacks also meet the hips.
        box(a,(h+top)/2,-d*.6,1.21,top-h,.75,0x935545,brick);
        box(a,top-.197,-d*.6,1.314,.122,.812,0x864e3c,brick);
        box(a,top,-d*.6,1.36,.15,.84,ash);
        for(const j of [-.403,0,.403]){
          post(a+j,top+.297,-d*.6,.126,.494,0xab5d42);
          post(a+j,top+.527,-d*.6,.144,.079,0xb86745);
          post(a+j,top+.57,-d*.6,.093,.009,0x362f2b);
        }
      }
    });
  }
  roof(studios,-15.94,15.95,11.26,9.62,2.53,5.27);
  roof(music,-11.61,11.69,13.8,8.75,2.93,4.66);
  // The Mulberry Street block has a flat parapet roof.
  // The west roof and rear rooflight sit on separate ridges.
  roof(line([34.9,536.6],[41,537]),-.07,6.68,4.91,9.61,1.19,1.68,false);
  roof(line([30.2,502.1],[42.17,503.15]),-.08,12.16,8.93,8.74,1.69,2.95,false);
  roof(line([36.8,513],[41.75,513.43]),-.08,5.78,6.01,8.74,1.24,1.87,false);
  finish('Bedford Street South · villas and Pilkington roofscape',340);

  // Pilkington. The Maths School uses the green glazed gallery on Back
  // Bedford Street, not the brick elevation facing Mulberry Street.
  strip(school,()=>{
    for(let j=0;j<4;j++)for(let i=0;i<13;i++){
      const x=-7.64+2.516*i;
      if(!j&&x<9.3)continue;
      sash(x,j*2.95+1.92,1.11,1.74,(j+i)%3,.059);
    }
    for(const x of [-8.46,9.44,17.27])post(x,6,.14,.069,12,ink);
    box(0,2.22,.17,15.97,3.72,.25,green);
    box(0,4.13,.245,16.43,.17,.81,green);
    for(const s of [-1,1]){
      box(s*4.47,.725,.285,6.95,1.41,.17,0xa45b48,brick);
      box(s*4.47,1.442,.294,6.95,.087,.2,green);
      for(let j=0;j<7;j++){
        const x=s*(1.5+j);
        glass(x,2.386,.311,.928,1.793,0x62978e);
        glass(x,3.698,.311,.928,.653,0x699e94);
      }
      glass(s*.467,1.892,.31,.88,2.804,0x43887a);
      box(s*.467,1.47,.334,.885,.09,.05,green);
      box(s*.147,1.37,.38,.03,.32,.072,ash);
    }
    face(0,3.69,.332,1.94,.683,art.school);
    plaque(2,1.65,2.29,.365);
    profile([[-8.16,.028],[3.28,.028],[3.28,.055],[1.83,.465],[-1.36,.465],[-8.16,.055]],.13,1.53,ash);
    for(const d of [.452,1.625]){
      for(const [x,y,X,Y] of [[-8.16,1,-1.36,1.41],[-1.36,1.41,1.83,1.41],[1.83,1.41,3.28,1]]){
        if(d<1&&x===-1.36)continue;
        rod(x,y,d,X,Y,d,.036,green);
        const n=Math.ceil((X-x)/1.42);
        for(let i=0;i<=n;i++)post(x+(X-x)*i/n,.69,d,.024,2*(y+(Y-y)*i/n-.69),green);
      }
    }
    obstacle(0,.174,16,.33,4.1);obstacle(-2.34,1.61,11.69,.084,1.34);
    box(-1.46,.35,2,9.79,.66,.28,0x985548,brick);
    box(-1.46,.716,2,9.95,.09,.37,ash);
    overhang(0,4.046,.366,16.29,.49);
  });
  hedge(school.xy(-6.4,2.5),school.xy(3.23,2.5),.76);
  function door(x,y,z,w,col){
    box(x,y+1.27,z,w+.26,2.62,.19,cream);
    box(x,y+1.263,z+.103,w,2.45,.044,col);
    glass(x,y+2.299,z+.138,w-.07,.306);
    for(let j=0;j<2;j++)for(const s of [-1,1])
      box(x+s*w*.223,y+.61+j*.9,z+.142,w*.37,.748,.038,col);
    box(x+w*.36,y+1.14,z+.179,.05,.27,.096,0xb7aa7d);
    box(x+w*.5+.187,y+1.39,z+.08,.119,.24,.08,ink);
  }
  strip(howie,()=>{
    for(let i=-4;i<=3;i++)for(let j=0;j<3;j++)
      if(i||j)sash(i*2.64,1.75+j*3.09,1.22,1.834,(i+j+6)%3,.045);
    door(0,.053,.056,1.47,green);plaque(1,1.65,1.66,.192);
    box(0,2.83,.423,2.63,.143,1.09,ink);
  });
  strip(studios,()=>{
    for(let i=0;i<11;i++)for(let j=0;j<3;j++){
      if(!j&&(i===2||i===8))continue;
      sash((i-5)*2.637,2.14+3.08*j,1.29,j===2?1.4:1.95,3+(i+j)%3,.041);
    }
    for(const x of [-15.49,-3.96,3.96,15.49])post(x,4.71,.132,.063,9.42,ink);
    for(const x of [-7.91,7.91]){
      door(x,.767,.026,x>0?1:.95,0x303d45);
      for(const s of [-1,1])box(x+s*.793,2.194,.398,.16,2.88,.77,cream);
      box(x,3.69,.409,2.05,.195,1.13,cream);
      plaque(0,x+1.39,2.54,.136);
      for(const sign of [-1,1])obstacle(x+sign*.793,.398,.16,.77,3.72);
      obstacle(x,.098,1.297,.237,3.72);
    }
  });

  // Historic England 1356285. The centre house advances under an open
  // pediment. The flanking houses have rectangular, panelled porches.
  strip(music,()=>{
    box(0,4.264,.202,7.75,8.47,.542,0xe0d5be);
    profile([[-4.06,8.44],[4.06,8.44],[0,10.4]],-2.07,2.57,0xe1d6c1);
    for(const s of [-1,1]){
      m.piece(2.07*s,9.456,.587,4.76,.204,.212,cream,-s*.436);
      box(s*3.765,4.43,.566,.411,8.27,.19,cream);
      box(s*3.765,4.48,.657,.243,7.65,.04,0xd7cab3);
      for(const j of [0,1]){
        sash(s*2.3,2.74+3.57*j,1.234,2.26,3+j,.534,true);
        for(const a of [5.36,7.94,10.48]){
          if(!j&&(a===5.36||s===-1))continue;
          sash(s*a,2.74+3.57*j,1.31,2.23,j,.022,true);
        }
      }
      door(5.36*s,.947,.762,s<0?1.05:1.143,0x363e41);
      for(const t of [-1,1])box(5.36*s+t*.846,2.59,.422,.203,3.46,.845,cream);
      box(5.36*s,4.384,.533,2.245,.241,1.33,cream);
      for(let i=-6;i<=6;i++)post(5.36*s+.153*i,4.915,1.131,.019,.879,ink);
      box(5.36*s,5.366,1.131,1.971,.065,.064,ink);
    }
    function bay(x,y,d,h,w,main=false){
      box(x,y,d/2,w,h,d,cream);
      if(main)door(x,.947,d-.024,1.129,green);
      else sash(x,y,w-.2,h-.61,4,d+.013,true);
      for(const s of [-1,1])local(x+s*(w*.5+.281),d-.283,s*pi/4,()=>{
        box(0,y,-.48,.86,h,.97,cream);
        sash(0,y,.59,h-.61,3,.012,true);
      });
      box(x,y+h/2,d/2,w+1.343,.17,d+.22,cream);
    }
    bay(0,2.703,1.746,3.56,1.753,true);
    bay(0,6.356,1.313,3,1.669);
    for(const x of [-7.94,-10.48])bay(x,2.71,.777,3.19,1.126);
    for(let i=-10;i<=10;i++)post(.145*i,4.984,1.799,.017,.898,ink);
    box(0,5.451,1.799,3.04,.051,.059,ink);
    for(const x of [4.28,6.45])post(x,6.17,1.09,.043,3.39,ink);
    box(5.36,7.898,.588,2.51,.101,1.38,ink);
    plaque(0,-3.434,2.46,.678);
    obstacle(0,.481,7.75,.97,8.82);
    obstacle(0,1.31,2.74,.81,4.34);
    for(const x of [-9.22,5.36,-5.36])obstacle(x,.393,x===-9.22?4.81:1.89,.811,4.32);
  });
  for(const [f,a,b,n] of steps)strip(f,()=>{
    box(a,.047+n*.09,b*.5,2.02,n*.18,b,ash);
    for(let j=0;j<n;j++){
      box(a,.047+(n-j)*.09,b+.175+j*.35,2.02,(n-j)*.18,.35,ash);
      if(f===music&&a!==-5.36)box(a,.052+(n-j)*.18,b+.301+j*.35,2.011,.011,.071,cream);
    }
    if(f===music&&a!==-5.36)for(const s of [-.93,.93]){
      rod(a+s,1.91,b,a+s,1.01,b+1.75,.031,ink);
      post(a+s,1.406,b,.03,1.01,ink);post(a+s,.549,b+1.75,.03,.935,ink);
      obstacle(a+s,b+.874,.084,1.75,1.29);
    }
  });
  finish('Back Bedford Street · school gallery, Music porches and steps',240);

  // Break the garden boundary at each door and at the service paths
  // leading to the rear additions. The long hedge sits behind the wall.
  for(const [f,a,b,d] of [
    [studios,-15.36,-9.43,3.64],[studios,-6.43,6.42,3.64],[studios,9.44,15.64,3.64],
    [music,-11.16,-6.85,4.87],[music,6.91,11.19,4.87],
    [back,36.98,44.21,-4.57],[back,47.57,52.74,-4.57],[back,56.71,64.57,-4.57],
    [back,67.94,75.81,-4.57]
  ])hedge(f.xy(a,d),f.xy(b,d),f===back?1.3:.73);
  hedge([26.72,546.4],[39.69,547.46],1.14);
  finish('Bedford Street South · Music gardens',186);
  return m.root;
}
