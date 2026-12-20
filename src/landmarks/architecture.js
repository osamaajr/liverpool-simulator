import {exterior,line} from './exterior.js';
import {rng,toPts} from '../geom.js';

// OSM way 1491017251 follows the outside of the upper studio. Return the
// ground wall behind it, leaving the route to the recessed lobby open.
const bay=line([100.9,264.9],[96.6,277.2]);
const inset=bay.xy(bay.len,-3.48);
export function architectureGround(flat){
  const lawn=line(flat.slice(10,12),flat.slice(8,10));
  return [...flat.slice(0,4),...inset,...flat.slice(6,10),
    ...lawn.xy(15.55,.83),...lawn.xy(13.7,-2.11),...lawn.xy(7.36,.18),...flat.slice(10)];
}
export const inSchoolCourt=(x,z)=>x>86&&x<108&&z>253&&z<301;
export const schoolPaving=[85,251,101,247,107,258,111,276,105,294,95,305,84,304];

function surfaces(T){
  const random=rng(2026);
  function texture(w,h,draw,repeat){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d');
    draw(g,w,h);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping;
    return map;
  }
  function finish(map,size){
    const mat=new T.MeshLambertMaterial({map,vertexColors:true});
    mat.userData.tileSize=size;return mat;
  }
  const brick=finish(texture(512,512,g=>{
    g.fillStyle='#93523b';g.fillRect(0,0,512,512);
    for(let j=0;j<64;j++)for(let i=-1;i<22;i++){
      const v=Math.floor(random()*25);
      g.fillStyle='rgb('+(151+v)+','+(58+v)+','+(36+v)+')';
      g.fillRect(i*24+(j%2)*12,j*8,23.5,7.4);
    }
  },true),[4.8,4.8]);
  const stone=finish(texture(512,512,g=>{
    g.fillStyle='#999792';g.fillRect(0,0,512,512);
    for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      const x=i*64,y=j*128,k=Math.floor(random()*12);
      g.fillStyle='rgb('+(191+k)+','+(188+k)+','+(181+k)+')';
      g.fillRect(x,y,63.4,127.2);
      for(let s=0;s<64;s++){
        g.fillStyle=random()<.5?'#ffffff0c':'#513e340b';g.fillRect(x+s,y,1,127);
      }
    }
    for(let i=0;i<11000;i++){
      g.fillStyle='#5249461b';g.fillRect(random()*512,random()*512,1,1+random()*4);
    }
  },true),[5.76,5.76]);
  const panes=new T.MeshLambertMaterial({vertexColors:true,map:texture(512,512,g=>{
    const sky=g.createLinearGradient(0,0,0,512);
    for(const [y,col] of [[0,'#324656'],[.42,'#8195a3'],[.65,'#465563'],[1,'#242b35']])sky.addColorStop(y,col);
    g.fillStyle=sky;g.fillRect(0,0,512,512);
    for(let i=0;i<8;i++){
      const y=293+random()*105;
      g.fillStyle='#131e29aa';g.fillRect(i*68,y,69,205);
      for(let j=0;j<3;j++){g.fillStyle='#c4ae8038';g.fillRect(i*68+13,y+20+j*43,24,17)}
    }
    for(let j=0;j<8;j++){
      g.fillStyle='#402d2070';g.fillRect(0,j*14,512,7);
    }
    g.fillStyle='#fff6dfb0';g.fillRect(85,110,13,9);g.fillRect(382,160,10,7);
  })});
  const decals=new T.MeshLambertMaterial({map:texture(1024,512,g=>{
    g.fillStyle='#464443';g.font='395px Arial';g.textAlign='center';g.fillText('LSA',512,398,990);
  }),alphaTest:.42,vertexColors:true});
  return {brick,stone,panes,decals,paint:new T.MeshLambertMaterial({vertexColors:true})};
}

export function architecture(T,data,buildings){
  const mats=surfaces(T),{brick,stone}=mats;
  const {root,orient,local,box,glass,face,full,post,rod,solid,slab,obstacle,finish,matrix}=exterior(T,buildings,mats);
  const plan=toPts(data.buildings.find(b=>b.id==='w1491017251').rings[0]);
  plan[2]=bay.xy(bay.len,0);
  const [A,B,C,D,E,r,q,p,F,G,H,I,J,K]=plan;
  const white=0xffffff,metal=0x504d49,ash=0xc4ae96,oak=0xb19070,shadow=0x343638;
  const random=rng(1919);
  function wall(a,b,y,h,mat,tint=white,d=.31){
    const f=line(a,b);orient(f);
    box(f.len/2,y+h/2,-d/2,f.len+.024,h,d,tint,mat);
    return f.len;
  }
  function coping(w,y){
    box(w/2,y,.004,w+.09,.112,.35,metal);
  }
  // Pale vertical fins are grouped in fours between banks of glass.
  function lights(x,w,y,h,n,group=0,depth=.18){
    const step=w/n;
    box(x+w/2,y+h/2,-.068,w,h,.13,shadow);
    for(let j=0;j<n;j++){
      const p=x+j*step;
      if(group&&j%group===group-1){
        box(p+step/2,y+h/2,.014,step,h,.09,0x766754);
        for(let k=0;k<5;k++)box(p+(k+.5)*step/5,y+h/2,.14,step*.113,h,.23,ash);
      }else glass(p+step/2,y+h/2,.013,step-.035,h-.02,random()<.45?0xc0cad0:0xe8dfd0);
      box(p,y+h/2,.066,.083,h,depth,ash);
    }
    box(x+w,y+h/2,.065,.09,h,depth,ash);
    for(const level of [y,y+h])box(x+w/2,level,.072,w,.09,depth,oak);
  }
  // The brick flanks change direction independently of the older school.
  const high=16.48,base=7.12;
  for(const [a,b] of [[E,D],[C,B],[G,F],[I,H],[J,I],[K,J]]){
    const w=wall(a,b,base,high-base,brick);
    coping(w,high);
  }
  // West, looking from the fitness centre. The cantilever is entirely
  // above head height. Its underside follows the ground-floor cutback.
  wall(E,D,0,base,stone);
  wall(D,inset,0,base,stone,0xbdbab6);
  face(line(D,inset).len*.595,2.68,.032,8.61,4.48,full);
  wall(C,B,5.38,base-5.38,stone,0xe7e5dd);
  wall(inset,B,0,5.38,stone,0xd3d0cc);
  lights(.39,3.34,.48,4.53,3);
  box(3.96,2.74,.063,.39,4.66,.18,oak);
  matrix.identity();
  slab([D,C,B,inset],5.61,.31,0x79736b);
  orient(bay);
  const w=bay.len;
  lights(0,w,5.56,3.96,12,4);
  lights(0,w,9.52,4.32,12,4);
  box(w/2,15.14,-.055,w,2.62,.19,ash);
  for(let i=0;i<=48;i++)box(i*w/48,15.16,.092,.047,2.65,.141,i%4?oak:metal);
  coping(w,high);
  // A glazed link fills the wedge between the extension and Leverhulme.
  const lobby=wall(B,A,8.74,3.33,brick);
  lights(0,lobby,.09,5.38,10,3);
  lights(0,lobby,7.04,1.72,10,4);
  box(lobby/2,6.26,.13,lobby,1.74,.5,ash);
  for(let j=0;j<52;j++)box((j+.5)*lobby/52,6.21,.404,.173,1.81,.15,j%5?ash:oak);
  const door=lobby*.5;
  box(door,1.52,.141,4.55,3.04,.25,metal);
  for(let j=0;j<4;j++){
    const x=door+(j-1.5)*1.1;
    glass(x,1.52,.281,1.02,2.84,0xb2b5ad);
    box(x,1.47,.31,1.03,.035,.055,0xddd7ce);
    box(x,.153,.31,1.07,.13,.056,ash);
  }
  for(const s of [-1,1])box(door+s*.155,1.24,.356,.05,.83,.086,ash);
  box(door,3.07,.21,4.65,.145,.51,0x67362b);
  for(const x of [1.07,lobby-1.07]){
    post(x,.52,1,.074,1.04,0x622e21);obstacle(x,1,.16,.16,1.04);
  }
  // Close the high studio behind the lower glazed link. The brick cheek
  // and the dark clerestory continue above the lobby roof.
  const returnWall=wall(B,[124,286],12,high-12,brick);
  lights(.42,returnWall-.84,12.36,3.87,14);
  wall([124,286],K,12,high-12,brick);
  wall(A,K,base,12.08-base,brick);
  // North exhibition wall and double-height terrace looking over the lawn.
  for(const [a,b] of [[F,p],[p,q],[q,r]]){
    const span=wall(a,b,0,base,stone);
    if(a===p)lights(2.25,2.07,.11,2.67,2);
    wall(a,b,base,high-base,brick);
    coping(span,high);
  }
  const north=wall(r,E,10.38,high-10.38,brick);
  coping(north,high);
  // Paired panes and groups of fins visible above the garden terrace.
  lights(.24,north-.48,6.89,1.59,20,4);
  lights(.24,north-.48,8.48,1.9,20,4);
  // The gallery is behind a deep precast parapet on the first-floor slab.
  box(north/2,5.58,1.61,north+.26,.42,3.71,white,stone);
  box(north/2,6.42,3.26,north+.26,1.68,.41,white,stone);
  for(const x of [.03,north-.03])box(x,6.42,1.64,.3,1.68,3.38,white,stone);
  for(let i=0;i<=16;i++)box(north*i/16,7.14,3.48,.033,.13,.06,metal);
  lights(.04,north-.08,.09,5.28,16);
  for(let j=0;j<=4;j++){
    const x=.23+(north-.46)*j/4;
    box(x,2.75,-.06,.38,5.51,.44,white,stone);
    for(const sign of [-1,1])rod(x,4.34,.17,x+sign*.8,5.43,.17,.138,0xbbb7ae);
  }
  matrix.identity();
  slab([r,q,p,F,[134,259],[114,260]],high-.04,.28,0x5a5a59);
  slab([r,q,p,F,[134,259],[114,260]],base,.23,0x888481);
  // East service side, with a tall studio bay in the fold.
  wall(G,F,0,base,stone);
  const east=wall(H,G,0,base,stone);
  lights(0,east,base,4.19,9,3);lights(0,east,base+4.19,5.17,9,3);
  coping(east,high);
  wall(I,H,0,base,stone);lights(1.35,8.04,.26,4.69,7,4);
  wall(J,I,0,base,stone);wall(K,J,0,base,stone);wall(A,K,0,base,stone);
  // Folded roof. A raised central seam feeds four triangular planes,
  // separated by two recessed strips of north light.
  matrix.identity();
  slab([B,C,D,E,r,q,p,F,G,H,I,J,K,[124,286]],high-.033,.27,0x66696a);
  slab([B,A,K,[124,286]],12.12,.2,0x686560);
  const roofMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  function triangle(a,b,c,col){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2));
    g.computeVertexNormals();
    if(g.attributes.normal.getY(0)<0)g.attributes.normal.array.forEach((n,i,a)=>a[i]=-n);
    solid(g,0,0,0,1,1,1,col,roofMat);
  }
  const ridge=[116.8,20.06,271.3];
  const outline=[[101,16.49,254.3],[116,16.49,260.7],[134,16.49,257],[132,16.49,268.1],
    [134,16.49,277.8],[129.6,16.49,286.1],[113.9,16.49,282.27],[97.1,16.49,277],[103,16.49,270.2]];
  const highSouth=[113.9,19.31,282.27],highNorth=[116,19.18,260.7];
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    const u=i===1?highNorth:i===6?highSouth:a,v=i===0?highNorth:i===5?highSouth:b;
    triangle(u,v,ridge,[0xa9aba8,0xf3f1ea,0x707779,0xf5f4ed,0x838686,0xe9e8e1,0x82878a,0x737a7d,0x919390][i]);
    if(a!==u||b!==v){
      triangle(a,b,a!==u?u:v,0x344855);
      for(let j=1;j<17;j++){
        const t=j/17,x=a[0]*(1-t)+b[0]*t,z=a[2]*(1-t)+b[2]*t;
        rod(x,16.46,z,x,u[1]*(1-t)+v[1]*t,z,.043,metal);
      }
    }
    rod(...u,...v,.083,metal);
  }
  for(const p of [highNorth,highSouth,outline[3],outline[8]])rod(...p,...ridge,.092,metal);
  // Leverhulme roof with paired green beds and the glazed ridge over
  // the Stirling Gallery. Leave the parapet clear around the outside.
  const existing=line([96.7,290.2],[94.4,320.3]);
  orient(existing);
  for(const z of [-8.55,-25.52]){
    box(14.8,13.904,z,27.5,.115,12.26,0x666b49);
    for(let j=0;j<400;j++){
      const x=1.7+random()*26,v=z+(random()-.5)*11.54;
      box(x,13.97+random()*.026,v,.57+random()*.8,.048,.55+random()*.64,j%3?0x737847:0x796b48);
    }
  }
  local(14.76,-17.03,Math.PI/2,()=>{
    for(const d of [-1,1]){
      for(let j=0;j<18;j++){
        const z=-13.61+j*1.6;
        rod(0,15.45,z,d*1.92,13.95,z,.061,ash);
      }
      for(let j=0;j<15;j++){
        const t=(j+.5)/15;
        box(d*1.91*t,15.41-1.48*t,0,.149,.135,27.1,0x72848a);
      }
    }
    box(0,15.49,0,.149,.155,27.43,metal);
  });
  for(const d of [-1,1])for(let j=0;j<8;j++){
    const x=3.18+j*3.28,z=-17+d*13.88;
    box(x,14.11,z,3.09,.14,2.04,0x373c40);
    for(let i=-2;i<=2;i++)box(x+i*.59,14.201,z,.557,.042,1.91,0x303e50);
  }
  // Low hedge and railings underneath the long white-framed studio windows.
  for(const x of [6.15,17.15]){
    box(x,.14,2.16,9.92,.29,1.86,0x644839);
    obstacle(x,2.16,9.91,1.83,.86);
    for(let j=0;j<32;j++)box(x+(j-15.5)*.302,.53,2.06,.37,.51+random()*.18,.85,j%3?0x53632d:0x6c7136);
    for(let j=0;j<36;j++)post(x+(j-17.5)*.27,.47,3.04,.018,.94,metal);
    box(x,.91,3.04,9.65,.057,.07,metal);
  }
  matrix.identity();
  // Sand-coloured setts and a small island of staked pines at the entrance.
  slab([[99,252.3],[99.17,248.28],[121.05,249.31],[120.83,254.2]],.028,.046,0xcabdac);
  const bed=[91.9,269.7];
  const island=Array.from({length:28},(_,i)=>[bed[0]+2.52*Math.cos(i*Math.PI/14),bed[1]+4.3*Math.sin(i*Math.PI/14)]);
  slab(island,.068,.08,0x74513a);
  const crown=new T.IcosahedronGeometry(1);
  for(let j=0;j<100;j++){
    const t=random()*Math.PI*2,r=Math.sqrt(random());
    solid(crown,bed[0]+2.28*r*Math.cos(t),.16,bed[1]+4.09*r*Math.sin(t),.34,.1+random()*.19,.32,j%3?0x516230:0x705831);
  }
  for(const [x,z,h] of [[92.42,266.9,3.16],[91.1,269.3,3.65],[92.4,272,2.93]]){
    post(x,h/2,z,.07,h,0x665035);obstacle(x,z,.61,.61,h);
    for(const d of [-1,1])post(x+d*.36,.65,z,.046,1.3,oak);
    box(x,1.14,z,.88,.091,.08,oak);
    for(let j=0;j<17;j++){
      const a=j*2.4,r=.85*(1-j/19),y=h*(.35+j*.037);
      rod(x,y,z,x+r*Math.cos(a),y+.22,z+r*Math.sin(a),.026,0x513f30);
      for(let k=0;k<3;k++){
        const X=x+r*Math.cos(a)+(random()-.5)*.56,Z=z+r*Math.sin(a)+(random()-.5)*.56;
        solid(crown,X,y+.29+random()*.23,Z,.25+random()*.18,.26,.31,k%2?0x345432:0x506631);
      }
    }
  }
  finish('Liverpool School of Architecture · extension and entrance court');
  return root;
}
