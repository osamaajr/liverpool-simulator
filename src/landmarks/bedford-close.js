import {area,rng,toPts,inside} from '../geom.js';
import {exterior,line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {reflectPanes} from './glazing.js';

// Keep all the setbacks of the mapped halls, the two listed houses and
// the smaller blocks on Bedford Walk. These were formerly backdrop meshes.
const halls=[710,728,737],terrace=[696,697,683,708,688,727,732];
const blocks=[690,734,699,698,718,719,721];
const way=n=>'w271429'+n;
export const ids=[...halls,...terrace,...blocks].map(way);
export const trees=[
  [25.6,653.7],[31.6,651.4],[27.3,674.5],[22.9,682.5],[24.2,705.6],
  [20,711.4],[26.2,715.5],[20,735.5],[24.8,742],
  [61.9,690.5],[60.3,698.3],[60.7,705.4],[68.4,711.7],[78.5,711.9],
  [86.8,711.7],[97.7,693.9],[97.8,701.8],[96.9,710.5],
  [86.7,724.1],[84.8,732.5],[82.2,739.3],[59.4,730.6],[78.6,747.2],
  [114.6,708.8],[114.7,717.2],[112.9,727.3],[113.6,734.3],
  [131.9,695.8],[132.1,702.3],[130.8,713],[138.8,721.3],[143.7,704.5]
].map(([x,z],i)=>[x,z,i%5===2?3:2,1.17+(i%4)*.173,1.54+(i%3)*.213]);

const cream=0xe4dfcf,iron=0x262328,slate=0x54555b,pi=Math.PI;

// A single small atlas for the broad bedroom windows, top lights,
// sash windows and tilt openings visible from the opposite pavement.
function glazing(T,mat){
  const g=mat.canvas(512,512);
  function fill(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  for(let k=0;k<16;k++){
    g.save();g.translate(k%4*128,Math.floor(k/4)*128);
    fill(0,0,128,128,'#d6d0bf');
    const shade=g.createLinearGradient(0,0,6,128);
    shade.addColorStop(0,'#24272c');shade.addColorStop(.55,'#556167');shade.addColorStop(1,'#1e2428');
    const bottom=k<4?87:122;
    fill(6,6,116,bottom-6,shade);
    if(k%4!==0)for(let i=0;i<28;i++)if(Math.abs(i-13)>[15,9,3,-1][k%4])
      fill(7+4*i,7,3,bottom-7,k%4===2?'#958877a8':'#dad2bba6');
    fill(5,48,118,5,'#eee8d9');
    if(k>=8&&k<12){
      for(const x of [43,83])fill(x,6,3,116,'#e9e4dc');
      for(const y of [27,84])fill(6,y,116,3,'#e9e4dc');
    }
    if(k>=12)fill(80,5,5,118,'#ede6d9');
    fill(5,4,118,4,'#28222484');g.restore();
  }
  const material=reflectPanes(new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true}),
    [[0,0,512,512]],.29,2.04);
  const tile=k=>[(k%4*128+1)/512,1-(Math.floor(k/4)*128+127)/512,126/512,126/512];
  return {material,tile};
}

export function bedfordClose(T,data,buildings){
  const mat=crossingArt(T),m=exterior(T,buildings,mat),random=rng(114118);
  const {solid,box,local,profile,post,rod,slab,overhang,obstacle,contact}=m;
  const pane=glazing(T,mat),sheet=new T.PlaneGeometry(),leaf=new T.IcosahedronGeometry(1,0);
  const plans=new Map();
  for(const b of data.buildings)if(ids.includes(b.id)){
    const p=toPts(b.rings[0]);plans.set(b.id,area(p)>0?p:p.reverse());
  }
  function frame(a,b,draw){
    const f=line(a,b);
    local(...a,f.angle,()=>draw(f.len));
  }
  function windowAt(x,y,w,h,type,tilt=false){
    const k=type*4+Math.floor(random()*4);
    box(x,y,.037,w+.092,h+.087,.098,0x4c4038);
    solid(sheet,x,y,.091,w,h,1,0xffffff,pane.material,pane.tile(k));
    box(x,y-h/2-.044,.115,w+.149,.073,.206,0xb9b5a8);
    if(tilt){
      const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.22);
      solid(sheet,x,y+h*.29,.157,w,h*.39,1,0xffffff,pane.material,pane.tile(k),rot);
    }
  }
  function door(x,y,w){
    box(x,y+1.215,.036,w,2.43,.136,0x302c2a);
    box(x,y+1.182,.121,w-.21,2.304,.047,0x203036);
    for(const d of [1.04,1.95])box(x,y+d,.155,w-.148,.057,.04,cream);
    box(x+w*.29,y+1.12,.18,.043,.36,.072,0xc1bba9);
    box(x+w*.65,y+1.73,.12,.18,.225,.08,0xe5dfc9);
  }
  function rail(a,b,z,height=1.08,base=.21){
    const n=Math.ceil((b-a)/.165),c=(a+b)/2;
    box(c,base/2,z,b-a,base,.187,0x796956);
    for(const h of [base,base+height])box(c,h,z,b-a,.044,.047,iron);
    for(let i=0;i<=n;i++)box(a+(b-a)*i/n,base+height*.5,z,.025,height+.14,.025,iron);
    obstacle(c,z,b-a,.14,base+height);
  }
  // Use the original collision rings, omit shared walls and keep the
  // street-facing elevations separate from the rear court windows.
  function shell(id,h,col,a,b,front,storeys=3){
    const p=plans.get(way(id));if(!p)return;
    slab(p,h,.162,slate);
    for(let i=0;i<p.length;i++){
      const u=p[(i+1)%p.length],v=p[i];
      frame(u,v,w=>{
        box(w/2,h/2-.07,-.076,w,h+.14,.157,col,id===696?mat.paint:mat.brick);
        const matches=a&&Math.hypot(u[0]-a[0],u[1]-a[1])<.15&&Math.hypot(v[0]-b[0],v[1]-b[1])<.15;
        if(matches){front(w);return}
        const mid=line(u,v).xy(w/2,.31);
        const shared=Array.from(plans.values()).some(r=>r!==p&&inside([r],...mid));
        if(shared||w<2)return;
        box(w/2,h-.02,.022,w+.03,.121,.126,0x747472);
        const n=halls.includes(id)&&v[1]<651?1:Math.max(1,Math.floor(w/2.69));
        for(let j=0;j<n;j++){
          const x=w*(j+.5)/n;
          if(blocks.includes(id)&&w>4&&j===0&&Math.abs(v[1]-u[1])<2)door(x,.065,1.03);
          else windowAt(x,1.59,1.14,1.32,3);
          for(let k=1;k<storeys;k++)
            windowAt(x,h*(k+.5)/storeys,1.13,1.46,halls.includes(id)?1:3);
        }
        box(.144,h*.49,.087,.078,h*.99,.081,iron);
      });
    }
  }

  // 114–118. The west side recedes in the middle. The two narrow silver
  // roofs run along the street, the taller central vault runs across it.
  function barrel(w,d,base,rise){
    const points=[];
    for(let i=0;i<=14;i++){
      const u=i/14;
      points.push([w*u,base+4*rise*u*(1-u)]);
    }
    profile([[0,base-.22],[w,base-.22],...points.slice().reverse()],-d,d,cream);
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[X,Y]=points[i];
      const span=Math.hypot(X-x,Y-y)+.014,angle=Math.atan2(Y-y,X-x);
      m.piece((x+X)/2,(y+Y)/2+.024,-d/2,span,.093,d+.24,0xbab9b3,angle);
      for(let j=0;j<=d;j+=1.11)m.piece((x+X)/2,(y+Y)/2+.091,-j,span,.047,.05,0x8d8d88,angle);
    }
  }
  function hall(id,a,b,d){
    const centre=id===728;
    shell(id,11.68,0x854837,a,b,w=>{
      const c=w/2;
      box(c,10.72,.025,w,1.91,.111,cream);
      for(const y of [.41,2.98,9.81,11.71])box(c,y,.058,w,.096,.153,0x766760);
      for(const x of [.54,w-.54])box(x,5.84,.117,.086,11.68,.09,iron);
      for(const s of [-1,1])for(const outer of [false,true]){
        const x=c+w*(outer?.345:.13)*s;
        if(outer)windowAt(x,1.77,1.53,1.99,0);
        else if(s<0)windowAt(x,1.76,.924,1.329,1);
        else door(x,.162,1.24);
        for(let j=0;j<2;j++)windowAt(x,4.62+j*3.06,outer?1.495:.972,outer?2.14:1.41,outer?0:1,!outer&&j===1&&s===-1);
        windowAt(x,10.75,outer?1.42:.887,1.32,1);
      }
      const entrance=c+w*.13;
      box(entrance,.109,.78,1.49,.207,1.55,0x999591);
      rail(0,entrance-.74,1.444);rail(entrance+.74,w,1.444);
      contact(c,.061,0,w,1.42);
      if(centre)barrel(w,d,11.72,2.4);
      else local(0,-d,-pi/2,()=>barrel(d,w,11.72,1.48));
    },4);
  }
  hall(710,[48,660.2],[49,648.6],12.01);
  hall(728,[44.2,671.4],[45.2,659.9],22.21);
  hall(737,[45.7,682.1],[46.5,671.6],11.78);

  // Historic England 1068370. The adjoining pair is six bays across,
  // each with an Ionic porch and a pediment above its middle window.
  shell(696,11.97,0xe3d7bf,[40.8,698.5],[42.2,684.2],w=>{
    for(const y of [.858,4.64,8.59,11.47,11.93])box(w/2,y,.094,w+.12,.172,.34,cream);
    for(let i=0;i<6;i++){
      const x=(i+.5)*w/6;
      if(i%3===0){
        door(x,.89,1.31);
        for(const s of [-1,1]){
          post(x+s*.89,2.524,1.414,.142,3.33,cream);
          for(const y of [.94,4.139])box(x+s*.89,y,1.414,.413,.247,.407,cream);
          for(const k of [-1,1])m.ellipse(x+s*.89+k*.157,4.118,1.643,.093,.093,0x968b7e);
        }
        box(x,4.404,.815,2.247,.431,1.74,cream);
        overhang(x,4.21,.188,2.25,1.19);
        for(let j=1;j<=5;j++)box(x,j*.09,2.55-j*.35,1.67,j*.18,.374,0x8d8881);
        box(x,.45,.396,1.7,.9,.85,0x8d8881);obstacle(x,1.21,1.7,2.46,.9);
      }else{
        windowAt(x,2.817,1.25,2.417,2);
        box(x,1.244,.067,1.42,.516,.126,cream);
      }
      windowAt(x,6.33,1.335,2.44,2);
      if(i%3===1)profile([[x-.975,7.703],[x+.975,7.703],[x,8.194]],.026,.342,cream);
      if(i!==5)windowAt(x,9.79,1.21,1.629,2);
      else box(x,9.79,.03,1.21,1.629,.074,0xb5ad9e);
    }
    for(const x of [w/4,w*.75]){
      box(x,4.596,.81,w/2,.133,1.749,iron);
      for(let i=-19;i<=19;i++)box(x+i*.176,5.093,1.656,.034,.967,.034,iron);
      box(x,5.576,1.656,w/2,.045,.057,iron);
    }
  });
  for(const id of terrace.slice(1)){
    const tall=id===683||id===688;
    shell(id,tall?11.53:9.94,0x915748,null,null,null,tall?4:3);
  }
  m.finish('Bedford Street South · halls and listed pair',246);

  // Hipped roofs over the stepped blocks. Match the OSM eaves rather
  // than stretching one long facade from the Close to Falkner Street.
  const roofs=[
    [690,[77.3,699],[89.9,700],8.2],[734,[64.3,699.7],[77.2,700.9],7.68],
    [699,[112.2,698.6],[110.9,712.7],9.66],[698,[108.9,712.5],[107.8,726.8],10.99],
    [718,[109.7,726.9],[108.6,741],10.47],[719,[78.3,719.9],[76.7,736.1],10.69],
    [721,[74.1,735.9],[72.6,751.7],10.09]
  ];
  for(const [id,a,b,d] of roofs){
    const h=8.63;
    shell(id,h,id%2?0x925342:0x8a4f41);
    frame(a,b,w=>{
      const roof=new T.BufferGeometry(),e=h+.047,H=h+1.937;
      const A=[-.17,e,-.17],B=[w+.17,e,-.17],C=[w+.17,e,d+.17],D=[-.17,e,d+.17];
      const U=[d*.34,H,d/2],V=[w-d*.34,H,d/2];
      const positions=[A,U,B,B,U,V,B,V,C,C,V,D,D,V,U,D,U,A];
      roof.setAttribute('position',new T.Float32BufferAttribute(positions.flat(),3));
      roof.computeVertexNormals();
      solid(roof,0,0,0,1,1,1,id%3?0x695348:0x51443d);
      box(w/2,H,d/2,w-d*.68,.093,.173,0x51453c);
    });
  }
  m.finish('Bedford Walk · apartments',224);

  function surface(p,y,material=mat.flags,col=0xd8d3c9){
    const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,y,0,1,1,1,col,material);
  }
  function link(a,b,w,y=.039,material=mat.flags){
    const f=line(a,b);
    surface([[0,-w/2],[f.len,-w/2],[f.len,w/2],[0,w/2]].map(p=>f.xy(...p)),y,material);
  }
  function hedge(a,b,h=.76,width=.52){
    frame(a,b,w=>{
      const n=Math.ceil(w/.73);
      for(let i=0;i<n;i++){
        const t=random()*.128;
        solid(leaf,(i+.5)*w/n,h*.49,0,.61,h*.548+t,width+t,.5<random()?0x537726:0x698832,mat.shrub);
      }
      obstacle(w/2,0,w,width*1.53,h);
    });
  }

  // Back Mulberry Street. The narrow service lane turns alongside the
  // courtyard. Keep the main gates and pedestrian return unblocked.
  const yard=[20.5,643.4],turn=[15.1,702.4];
  link([58.3,646.2],yard,4.5,.054,mat.asphalt);link(yard,turn,4.5,.053,mat.asphalt);
  surface([[18.47,641.01],[21,641.22],[20.15,645.65],[17.97,645.44]],.051,mat.asphalt);
  surface([[18,631.8],[50.2,634.5],[54.2,635.6],[53.2,644.9],[21,643.1]],.032,mat.asphalt);
  surface([[49.4,634.48],[53.27,634.8],[48.09,695.2],[40.9,694.1],[42.1,684.1],
    [45.66,682.1],[46.6,671.7],[44.23,671.4],[45,660.01],[48,660.2],[49,648.45],[36.9,647.65],[37.2,643.3],[48.6,644]],.034);
  surface([[58,647.01],[67.35,647.05],[64.65,676.35],[56.3,675.22]],.036);
  surface([[64.99,675.95],[124.2,680.57],[124,683.2],[64.62,678.59]],.024);
  surface([[17.54,674.84],[34.64,676.21],[33.74,683.57],[27.97,683.15],[26.4,697.33],[15.55,696.41]],.022,mat.asphalt);
  // The rear courtyard has a row of protective yellow posts. Leave
  // the gap between the gate posts open to the side drive.
  frame([33.92,680.62],[25.12,679.94],w=>{
    for(const x of [.48,2.24,w-.46]){
      post(x,.497,0,.071,.924,0xf1b521);
      post(x,.823,0,.074,.115,iron);
      obstacle(x,0,.16,.16,.97);
    }
    for(const x of [.23,w-.23])box(x,.036,-2.46,.09,.006,4.83,cream);
  });
  for(const z of [642.8,660.1,677.72,696.6,715.54,732.5]){
    const x=55.17-(z-619)*.084;
    post(x,.461,z,.107,.91,iron);
    post(x,2.36,z,.054,4.63,iron);
    for(const y of [.906,4.07,4.267])post(x,y,z,.125,.073,iron);
    solid(new T.CylinderGeometry(.32,.191,.533,4,1,false,pi/4),x,4.57,z,1,1,1,0xe2ddbd);
    solid(new T.ConeGeometry(.394,.225,4,1,false,pi/4),x,4.982,z,1,1,1,iron);
    for(const s of [-1,1])for(const t of [-1,1])rod(x+s*.144,4.304,z+t*.144,x+s*.236,4.852,z+t*.236,.023,iron);
    box(x,4.868,z,.593,.065,.593,iron);
    obstacle(x,z,.23,.23,4.71);
  }
  // Trees sheltering the walk and the gated service court are distinct
  // from the mature row along the front of the shops.
  link([93.96,689.2],[90.2,740.7],2.83);
  link([90.2,740.7],[127.3,744.1],2.51,.038);
  link([91.7,718.5],[54.5,715.25],2.604,.037);
  link([123,690.9],[123.7,696.1],4.57,.035,mat.asphalt);
  link([123.7,696.1],[119.9,743.4],4.57,.036,mat.asphalt);
  link([123.5,696.1],[120,741.6],13.78,.027,mat.asphalt);
  frame([121.15,695.92],[126.26,696.31],w=>{
    for(const x of [0,w])box(x,1.07,0,.16,2.1,.17,iron);
    for(let i=.14;i<w;i+=.166)box(i,.958,0,.026,1.754,.027,iron);
    for(const y of [.22,1.666])box(w/2,y,0,w,.058,.069,iron);
    obstacle(w/2,0,w,.175,1.91);
  });
  for(const [a,b] of [
    [[23.7,648.5],[34.2,649.3]],[[21.64,651.58],[21.16,657.18]],[[22.4,672.17],[33,672.92]],
    [[60.7,689.3],[68.8,690]],[[73.6,690.65],[90.3,692.01]],[[96.9,692.67],[102.7,693.1]],
    [[110.7,694.1],[119.39,694.71]],[[96.72,696.56],[95.64,709.9]],[[85.1,713.15],[66.9,711.56]],
    [[62.2,696.81],[61.12,709.45]],[[81.7,721.28],[80.5,735.87]],[[130.55,696.57],[126.87,737.14]],
    [[149.66,671.4],[147.7,693.28]],[[142.19,674.57],[140.66,694.39]]
  ])hedge(a,b);
  m.finish('Bedford Close · garden walks and service courts',211);
  return m.root;
}
