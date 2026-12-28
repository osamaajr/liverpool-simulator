import {line} from './exterior.js';
import {practiceReception,lobbyEnd,returnWidth} from './practice-reception.js';

const world=line([0,0],[1,0]);
const trim=0x394043,steel=0x959b9c,dark=0x212829,ivory=0xf7f5e8;
export const practiceId='w899514822';

// The high edges are on Grove Street. Split the roofs at the steps of the
// OSM outline, including the inset to the south-east of the service court.
const heights=[x=>5.16-(x-371)*.047,x=>3.88-(x-371)*.025,x=>5.43-(x-371)*.042];
const roofs=[
  [[372.32,81.55],[391.01,83.43],[390.67,94.61],[371.42,93.69]],
  [[372.36,92.72],[388.09,93.73],[387.32,111.1],[371.52,109.98]],
  [[370.32,108.43],[389.06,110.02],[388.91,115.3],[393.71,115.3],
    [393.24,130.61],[379.16,126.55],[378.93,127.38],[369.41,124.63]]
];

export function veterinaryPractice(T,m,mat,building,art){
  const p=building.rings[0];
  const {box,solid,orient,post,glass,finish,overhang}=m;
  const panel=new T.PlaneGeometry();
  function windowBank(x,y,w,h,n){
    box(x,y,.037,w+.17,h+.15,.112,dark);
    box(x,y,.096,w,h,.024,0x35484c);
    glass(x,y,.113,w,h,0xb2c4cb);
    for(let j=0;j<=n;j++)box(x+w*(j/n-.5),y,.153,.054,h+.081,.112,trim);
    for(const b of [-1,1])box(x,y+h*.5*b,.156,w,.06,.091,trim);
    box(x,y-.5*h-.063,.139,w+.221,.041,.246,steel);
    if(h>1)box(x,y+h*.17,.164,w,.062,.097,trim);
    overhang(x,y-h/2-.085,.029,w+.21,.27);
  }
  function vent(x,y,w,h){
    box(x,y,.056,w,h,.131,dark);
    const n=Math.ceil(h/.097);
    for(let i=1;i<n;i++)box(x,y-h/2+i*h/n,.126,w-.052,.033,.089,steel);
  }
  function serviceDoor(x){
    box(x,1.225,.066,1.986,2.376,.138,trim);
    for(const s of [-1,1]){
      box(x+s*.471,1.211,.147,.91,2.246,.062,0x60686a);
      box(x+s*.471,.246,.189,.892,.232,.036,steel);
      box(x+s*.126,1.064,.212,.18,.041,.076,ivory);
    }
    box(x,2.708,.221,.56,.099,.419,trim);
    box(x,2.648,.229,.424,.042,.277,ivory);
  }
  for(let i=0;i<p.length;i++){
    const a=p[(i+1)%p.length],b=p[i],axis=line(a,b),w=axis.len;
    const link=i===10||i===2,wood=!link&&i!==5&&i!==6;
    const height=heights[link?1:i<=1||i>=11?0:2];
    const top=u=>height(axis.xy(u,0)[0])-.206;
    orient(axis);
    // Cut the full-height waiting room out of both faces. The UV origin
    // is shared by the header and jambs rather than stretched to each box.
    function wall(l,r,bottom,boards){
      const span=r-l,mid=(r+l)/2;
      const skin=new T.BoxGeometry(span+.013,1,.155);
      const {position:v,uv}=skin.attributes;
      for(let j=0;j<v.count;j++){
        const u=mid+v.getX(j),y=v.getY(j)<0?bottom:top(u);
        v.setY(j,y);uv.setXY(j,(u+i*2.36)/9.92,(y-.874)/4.64);
      }
      skin.computeVertexNormals();
      solid(skin,mid,0,-.074,1,1,1,boards?(i===8?0xbdaea5:0xf0ded2):0x52595b,boards?art.cedar:mat.paint);
      if(bottom<.5){
        const h=i===7||i===8?.889:.463;
        box(mid,h/2,.001,span,h,.071,0x564f4b,mat.brick);
        box(mid,h,.033,span,.039,.104,trim);
        for(const x of [l+.037,r-.037])box(x,top(x)/2,.019,.074,top(x),.09,boards?0x654534:trim);
      }
      overhang(mid,Math.min(top(l),top(r))-.014,.085,span,.636);
    }
    if(i===7){
      wall(0,lobbyEnd,3.767,false);wall(lobbyEnd,w,-.044,true);
      for(const x of [11.11,15.04,18.98])windowBank(x,1.491,2.216,1.086,1);
      box(8.88,1.798,.068,.436,.661,.085,ivory);
      solid(panel,8.88,1.908,.114,.385,.097,1,0xffffff,art.material,art.entrance);
      for(let j=0;j<4;j++)box(8.88,1.803-.055*j,.117,.262-.02*(j%2),.016,.009,trim);
    }else if(i===8){
      wall(0,w-returnWidth,-.044,true);wall(w-returnWidth,w,3.767,false);
      windowBank(6.68,1.387,3.646,.511,1);
      for(const [dx,dy,dz,col] of [[.033,-.038,.036,0x33271f],[0,0,.085,ivory]])
        solid(panel,4.907+dx,3.318+dy,dz,7.994,2.287,1,col,art.material,art.logo);
    }else{
      wall(0,w,-.044,wood);
      if(i===10){
        const pastel=[0x8a9190,0x697373,0x948888,0xb1b5a0,0xb0aa96,0x878d76,0x64545b,0x86838b];
        const d=w/13;
        for(let x=0;x<13;x++)for(let y=0;y<4;y++){
          const k=(3*x+5*y+x*y+Math.floor(x/3))%8;
          box(d*(x+.5),.762+y*.818,.026,d-.026,.8,.059,pastel[k]);
        }
        for(const x of [2.52,9.35,12.43])vent(x,2.48,.91,.663);
        windowBank(5.34,1.85,2.08,.772,2);
      }else if(i===12||i===13||i===0){
        const n=Math.floor(w/3.51);
        for(let k=0;k<n;k++)windowBank((k+.5)*w/n,2.035,w/n-1.31,1.56,3);
      }else if(i===2||i===6){
        for(let x=1.67;x<w-1;x+=3.36){
          if(i===2)vent(x,2.832,1.929,.556);
          else if(Math.abs(x-w*.21)>1.86)windowBank(x,1.785,2.072,1.253,2);
        }
        serviceDoor(i===2?w*.41:w*.21);
        for(let x=.23;x<w;x+=1.181)box(x,top(x)/2,.043,.031,top(x),.052,0x343b3c);
      }else if(i===5)serviceDoor(w/2);
    }
    if([0,2,6,7,10,12,13].includes(i)){
      for(const x of [.195,w-.228]){
        if(i===7&&x<1)continue;
        post(x,top(x)/2,.154,.058,top(x),trim);
        for(const y of [.32,1.78,3.05])post(x,y,.154,.071,.054,steel);
      }
    }
  }
  orient(world);
  practiceRoofs(T,m,art.zinc);
  finish('University Veterinary Practice · timber wings and standing seam roofs',310);
  practiceReception(T,m,art,p);
  yard(m);
}

function practiceRoofs(T,{solid,rod},zinc){
  // Across all three roofs the standing seams follow the fall of the metal.
  for(const [j,outline] of roofs.entries()){
    const h=heights[j],shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
    function cover(depth,lift,tint,material){
      const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}).rotateX(-Math.PI/2);
      const {position:a,uv}=geo.attributes;
      for(let k=0;k<a.count;k++){
        const x=a.getX(k),z=a.getZ(k);
        a.setY(k,h(x)+a.getY(k)+lift-depth);
        uv.setXY(k,x/2,(z-(x-371)*.064)/(8*.492));
      }
      geo.computeVertexNormals();
      solid(geo,0,0,0,1,1,1,tint,material);
    }
    cover(.295,0,trim);cover(.079,.075,0xebeeef,zinc);
    outline.forEach(([x,z],k)=>{
      const [X,Z]=outline[(k+1)%outline.length];
      rod(x,h(x)+.102,z,X,h(X)+.102,Z,.055,0xc2c7c7);
      if(x>386&&X>386&&Math.abs(Z-z)>4)
        rod(x,h(x)-.132,z,X,h(X)-.132,Z,.126,0x4a5152);
    });
  }
}

function yard(m){
  const {box,post,local,obstacle,finish,slab}=m;
  // The plant sits on a long diagonal with pale covers and dark ends.
  // The fence follows the taper to the north block, not the link wall.
  const edge=[[390.16,84.07],[392.53,84.27],[392.19,91.23],[402.83,107.59],[397.72,110.67]];
  for(let i=1;i<edge.length;i++){
    const f=line(edge[i-1],edge[i]),n=Math.ceil(f.len/.163);
    local(...edge[i-1],f.angle,()=>{
      box(f.len/2,1.041,0,f.len,1.978,.097,0x443e35);
      for(const s of [-1,1])for(let k=0;k<n;k++)
        box((k+.5)*f.len/n,1.081,s*.075,f.len/n-.016,2.049,.063,[0x706352,0x665e51,0x897967,0x756857][k%4]);
      for(let u=.042;u<f.len;u+=2.06)box(u,1.12,0,.103,2.211,.256,0x514d44);
      box(f.len/2,2.11,0,f.len,.071,.267,0x524d43);
      obstacle(f.len/2,0,f.len,.219,2.17);
    });
  }
  slab([[390,84],[392.53,84.27],[392.19,91.23],[402.83,107.59],[397.72,110.67],[386.7,110.61],[387.51,94],[390,94]],.071,.065,0x98958c);
  const row=line(edge[2],edge[3]);
  local(...row.xy(0,.29),row.angle,()=>{
    for(const x of [2.23,6.12,10.01,13.9]){
      box(x,1.142,1.97,3.66,2.161,3.01,0x7f8586);
      for(let i=0;i<12;i++)box(x,.778+i*.096,3.499,3.46,.052,.053,trim);
      box(x,2.41,1.97,3.844,.169,3.55,0xd8d8cd);
      for(let j=0;j<5;j++)box(x-1.91+j*.766,2.513,1.97,.029,.038,3.56,steel);
    }
    obstacle(8.07,1.97,15.34,3.12,2.51);
    for(const u of [3.95,11.97])for(const s of [.246,3.681])post(u,1.27,s,.055,2.45,trim);
    box(16.87,1.126,2.389,1.884,2.123,4.45,0x35393c);
    for(let j=0;j<8;j++)box(17.841,1.22,.41+j*.55,.063,1.934,.047,steel);
    box(16.86,2.241,2.388,2.017,.11,4.515,trim);
    obstacle(16.87,2.389,1.91,4.49,2.3);
  });
  for(const [z,col] of [[97.25,0x317466],[102.37,0x354549],[107.81,0xc3ab46]]){
    box(388.54,.626,z,1.02,1.045,1.31,col);
    box(388.54,1.174,z,1.099,.104,1.411,trim);
    for(const d of [-.46,.46])post(388.89,.138,z+d,.084,.173,dark);
    obstacle(388.54,z,1.056,1.342,1.221);
  }
  finish('School of Veterinary Science · screen and service yard',186);
}
