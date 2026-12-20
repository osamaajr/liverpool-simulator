import {rng} from '../geom.js';
import {campusArt} from './campus-art.js';
import {surface} from '../garden.js';
import {exterior,line} from './exterior.js';
import {reception} from './mount-pleasant.js';

// Tree centres on the grass between Mount Pleasant and the beer garden.
export const sphinxTrees=[23.6,153.2,21.7,163.1,11.5,172.9,12.2,182.2,14.8,195.3];

export function sphinxGarden(T,buildings,materials){
  const {root,orient,local,box,post,solid,rod,sit,face,full,contact,obstacle,finish}=exterior(T,buildings,materials);
  const {shrub}=campusArt(T),{timber}=materials;
  const random=rng(501),pi=Math.PI,steel=0x353733,black=0x202325;
  orient(reception);
  // Remap the facade falloff texture radially under the freestanding furniture.
  const shade=new T.PlaneGeometry(1,1,8,8).rotateX(-pi/2),uv=shade.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const r=Math.hypot(uv.getX(i)-.5,uv.getY(i)-.5);
    uv.setY(i,Math.max(0,1-3.95*r*r));
  }
  function shadow(y,width,depth){
    solid(shade,0,y,0,width,1,depth,0xffffff,materials.soft,full);
  }

  // The public path runs along the east hedge. Leave the gate and the
  // aisle between the steps and the pavement tables completely open.
  const turf=surface(true),paving=surface(false);
  for(const mat of [turf,paving]){mat.vertexColors=true;mat.userData.uv=true}
  function patch(ring,material,y,colour){
    const path=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(path).rotateX(-pi/2),0,y,0,1,1,1,colour,material);
  }
  // The long wedge narrows into the Mount Pleasant pavement at the
  // shop ramp. The parallel walk belongs outside the garden hedge.
  patch([[27.04,11.37],[51,11.91],[72,11.91],[80.5,9.4],[70.4,32.21]],turf,.036,0xd1e0b1);
  patch([[35,7.16],[44.32,7.16],[44.32,8.51],[62.2,8.51],[62.2,2.45],
    [88.5,2.45],[82.23,8.88],[71.8,12.58],[49.8,12.58],[35,10.86]],paving,.041,0xe1d4bd);
  box(60.55,.024,16.96,21.39,.052,9.17,0x887d70);
  for(let i=0;i<20;i++)for(let j=0;j<9;j++)
    box(50.43+i*1.069,.051,12.94+j,1.054,.011,.989,[0xc9bdac,0xcec1b0,0xc5baa9][Math.floor(random()*3)]);
  const crown=new T.IcosahedronGeometry(1,0);
  function hedge(x,z,len,turn=0,scale=1){
    local(x,z,turn,()=>{
      box(0,.09,0,len,.17,.71,0x493c30);
      const n=Math.ceil(len/.68),d=len/n;
      for(let i=0;i<n;i++){
        const u=(i+.5)*d-len/2,h=scale*(1+.065*random());
        box(u,h/2+.1,0,d+.006,h,.61,0x759854,shrub);
        for(const side of [-1,1]){
          solid(crown,u+.09*side,h+.023*random(),.16*side,.48,.21,.31,0x95ad69,shrub);
          solid(crown,u,h*(.53+.25*random()),.29*side,.45,.46,.16,0x749855,shrub);
        }
      }
      contact(0,.031,-.63,len,.61);
      contact(0,.031,.31,len,.46);
      obstacle(0,0,len,.7,1.24*scale);
    });
  }
  for(const x of [49.97,71.1])hedge(x,16.99,8.73,pi/2);
  hedge(60.55,21.29,20.98);
  hedge(52.61,12.65,5.13);
  hedge(63.82,12.65,14.31);
  const boundary=line([26.96,11.64],[70.16,32.17]);
  hedge(...boundary.xy(boundary.len/2,0),boundary.len,boundary.angle,.84);
  hedge(32.28,11.24,10.93,-.036,.88);
  // Open iron leaves fold back into the garden. The dark screen sits on
  // the hinge side of the entrance in the view from the Sphinx steps.
  // Two 100 mm posts on 1.30 m centres give a 1.20 m clear opening.
  for(const side of [-1,1])local(55.93+side*.65,12.64,0,()=>{
    box(0,.765,0,.1,1.51,.1,black);
    for(const y of [.17,1.26])box(0,y,.3,.042,.06,.6,black);
    for(let i=1;i<=5;i++)box(0,.72,i*.12,.022,1.14,.022,black);
    obstacle(0,.28,.1,.66,1.52);
  });
  box(57.26,.84,12.22,1.15,1.64,.095,black);
  box(57.26,.84,12.162,1.04,1.53,.035,0x343633);
  local(57.26,12.14,pi,()=>{
    solid(new T.CircleGeometry(1,24),0,.67,0,.32,.32,1,0xdfad42);
    face(0,.67,.007,.53,.102,materials.art.text('THE SPHINX'),black);
  });
  obstacle(57.26,12.22,1.15,.14,1.68);
  finish('Sphinx Garden · paving, privet and iron gates',154);

  // Three offset shelters inside the privet, with the centre one
  // closest to Mount Pleasant.
  const roof=new T.ConeGeometry(1,1,4,1,true,pi/4),lining=roof.clone();
  lining.index.array.reverse();
  lining.computeVertexNormals();
  function parasol(x,z,half){
    local(x,z,0,()=>{
      const r=half*Math.SQRT2;
      post(0,1.64,0,.047,3.23,steel);
      solid(roof,0,2.82,0,r,.92,r,0xffdf75);
      solid(lining,0,2.813,0,r,.92,r,0xffdb67);
      solid(roof,0,3.276,0,.51,.155,.51,0xffde72);
      post(0,3.36,0,.053,.086,black);
      post(0,2.05,0,.071,.11,black);
      for(let i=0;i<4;i++)local(0,0,pi*i/2,()=>{
        rod(0,3.224,0,half,2.324,half,.023,steel);
        rod(0,2.05,0,half*.43,2.84,half*.43,.016,steel);
        box(0,2.336,half,2*half,.061,.02,0xe7b538);
      });
      obstacle(0,0,.1,.1,3.38);
      shadow(.033,half*2.5,half*2.5);
    });
  }
  parasol(57.64,15.12,2.31);
  parasol(62.34,18.16,2.36);
  parasol(68.1,15.16,2.26);
  finish('Sphinx Garden · yellow parasols',180);

  // Weathered slatted tops and two separate timber benches per set.
  // Register the bench tops before batching, so both sides can be used.
  function picnic(x,z,angle,y,pavement=false){
    local(x,z,angle,()=>{
      const wood=[0xad7351,0x9e5d3c,0x9d7054,0x926042][Math.floor(random()*4)];
      for(const side of [-1,1]){
        const u=side*.764;
        if(pavement){
          // Powder-coated yellow loop legs on the sets beside the pub.
          for(const s of [-1,1]){
            const gold=0xefbc27;
            rod(u,y+.62,.23*s,u,y+.044,.37*s,.039,gold);
            rod(u,y+.044,.37*s,u,y+.044,.73*s,.039,gold);
            rod(u,y+.044,.73*s,u,y+.41,.73*s,.039,gold);
            box(u,y+.406,.695*s,.092,.037,.289,gold);
          }
        }else for(const s of [-1,1]){
          box(u,y+.312,.268*s,.091,.624,.09,0x71452f);
          box(u,y+.204,.692*s,.095,.408,.235,0x75432b);
          box(u,y+.39,.692*s,.129,.056,.323,0x75432b);
        }
        box(u,y+.587,0,.091,.07,.76,0x764a31);
        for(const t of [-1,0,1])
          box(0,y+.442,.692*side+t*.109,1.88,.057,.102,wood,timber);
        sit(0,y+.471,.692*side,1.86,side>0?0:pi,'table');
      }
      for(let i=-2;i<=2;i++)box(0,y+.661,i*.151,1.88,.078,.143,wood,timber);
      for(const s of [-1,1])box(0,y+.574,s*.274,1.55,.092,.057,0x764a31);
      obstacle(0,0,1.88,1.7,y+.7);
      shadow(y+.008,2.69,2.52);
    });
  }
  // The central opening lines up with the bridge and the second gap
  // leaves an unobstructed turn from the through path into the garden.
  for(const x of [41.05,43.63,46.21,48.79,54.12,57.82,60.4,62.98,65.56,68.14,70.72])
    picnic(x,9.54,pi/2,.042,true);
  for(const [x,z,angle] of [[52.06,14.31,0],[52.06,17.04,0],[52.06,19.53,0],
    [57.64,15.12,0],[55.39,19.36,pi/2],[58.12,19.36,pi/2],[62.34,18.16,pi/2],
    [61.02,14.33,pi/2],[63.81,14.33,pi/2],[68.1,15.16,0],[66.81,19.41,0],
    [69.36,19.41,0]])picnic(x,z,angle,.057);
  finish('Sphinx Garden · timber picnic tables',108);
  return root;
}
