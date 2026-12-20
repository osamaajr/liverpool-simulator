import {rng} from '../geom.js';
import {campusArt} from './campus-art.js';
import {exterior} from './exterior.js';
import {reception} from './mount-pleasant.js';

// Tree centres on the grass between Mount Pleasant and the beer garden.
export const sphinxTrees=[23.6,153.2,21.7,163.1,11.5,172.9,12.2,182.2,17.6,191.1];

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
  box(56.9,.012,14.72,19.4,.026,9.08,0x877d70);
  for(let i=0;i<18;i++)for(let j=0;j<9;j++)
    box(47.72+i*1.08,.023,10.74+j,1.069,.008,.99,[0xc9bdac,0xcec1b0,0xc5baa9][Math.floor(random()*3)]);
  const crown=new T.IcosahedronGeometry(1,0);
  function hedge(x,z,len,turn=0){
    local(x,z,turn,()=>{
      box(0,.09,0,len,.17,.71,0x493c30);
      const n=Math.ceil(len/.68),d=len/n;
      for(let i=0;i<n;i++){
        const u=(i+.5)*d-len/2,h=1.05+.07*random();
        box(u,h/2+.1,0,d+.006,h,.61,0x759854,shrub);
        for(const side of [-1,1]){
          solid(crown,u+.09*side,1.09+.05*random(),.16*side,.48,.21,.31,0x95ad69,shrub);
          solid(crown,u,.52+.3*random(),.29*side,.45,.46,.16,0x749855,shrub);
        }
      }
      contact(0,.031,-.63,len,.61);
      contact(0,.031,.31,len,.46);
      obstacle(0,0,len,.7,1.25);
    });
  }
  for(const x of [47.46,66.34])hedge(x,14.93,8.52,pi/2);
  hedge(56.9,19.11,18.45);
  hedge(51.48,10.78,7.5);
  hedge(61.35,10.78,9.43);
  // Open iron leaves fold back into the garden. The dark screen sits on
  // the hinge side of the entrance in the view from the Sphinx steps.
  // Two 100 mm posts on 1.30 m centres give a 1.20 m clear opening.
  for(const side of [-1,1])local(55.93+side*.65,10.76,0,()=>{
    box(0,.765,0,.1,1.51,.1,black);
    for(const y of [.17,1.26])box(0,y,.3,.042,.06,.6,black);
    for(let i=1;i<=5;i++)box(0,.72,i*.12,.022,1.14,.022,black);
    obstacle(0,.28,.1,.66,1.52);
  });
  box(57.26,.84,10.34,1.15,1.64,.095,black);
  box(57.26,.84,10.282,1.04,1.53,.035,0x343633);
  local(57.26,10.26,pi,()=>{
    solid(new T.CircleGeometry(1,24),0,.67,0,.32,.32,1,0xdfad42);
    face(0,.67,.007,.53,.102,materials.art.text('THE SPHINX'),black);
  });
  obstacle(57.26,10.34,1.15,.14,1.68);
  finish('Sphinx Garden · paving, privet and iron gates',154);

  // The southern parasol stands over the pavement row, the other two
  // over the enclosed terrace.
  const roof=new T.ConeGeometry(1,1,4,1,true,pi/4),lining=roof.clone();
  lining.index.array.reverse();
  lining.computeVertexNormals();
  function parasol(x,z,half){
    local(x,z,0,()=>{
      const r=half*Math.SQRT2;
      post(0,1.64,0,.047,3.23,steel);
      solid(roof,0,2.82,0,r,.92,r,0xffd250);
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
  parasol(52.99,12.08,2.25);
  parasol(58.34,14.84,2.36);
  parasol(63.56,10.09,1.97);
  finish('Sphinx Garden · yellow parasols',180);

  // Weathered slatted tops and two separate timber benches per set.
  // Register the bench tops before batching, so both sides can be used.
  function picnic(x,z,angle,y){
    local(x,z,angle,()=>{
      const wood=[0xad7351,0x9e5d3c,0x9d7054,0x926042][Math.floor(random()*4)];
      for(const side of [-1,1]){
        const u=side*.764;
        for(const s of [-1,1]){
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
  // Keep the Sphinx door axis and the route to the garden gate free.
  for(const x of [47.64,49.85,54.31,58.84,61.21,63.56])
    picnic(x,9.36,pi/2,.021);
  for(const [x,z,angle] of [[49.51,12.58,0],[52.99,12.08,0],[49.67,16.85,.04],
    [53.12,16.77,0],[58.34,14.84,pi/2],[61.56,16.95,0],[64.47,16.81,0],
    [60.39,12.13,0],[63.56,12.16,0]])picnic(x,z,angle,.027);
  finish('Sphinx Garden · timber picnic tables',108);
  return root;
}
