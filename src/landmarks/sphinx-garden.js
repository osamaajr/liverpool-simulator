import {fixture} from '../fixtures.js';
import {rng} from '../geom.js';
import {campusArt} from './campus-art.js';
import {surface} from '../garden.js';
import {exterior,line} from './exterior.js';
import {sphinxTerrace,gardenBay} from './sphinx-terrace.js';
import {reception,terrace,gardenPath,gardenHeight} from './mount-pleasant.js';

// Tree centres on the grass between Mount Pleasant and the beer garden.
export const sphinxTrees=[23.6,153.2,21.7,163.1,11.5,172.9,12.2,182.2,14.8,195.3];

export function sphinxGarden(T,buildings,materials){
  const m=exterior(T,buildings,materials);
  const {root,orient,local,box,post,solid,rod,sit,face,full,contact,obstacle,finish}=m;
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
  const turf=surface(true),paving=surface(false,'clay'),patio=surface(false,'concrete');
  for(const mat of [turf,paving,patio]){mat.vertexColors=true;mat.userData.uv=true}
  function patch(ring,material,y,colour){
    const path=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(path).rotateX(-pi/2),0,y,0,1,1,1,colour,material);
  }
  // The long wedge narrows into the Mount Pleasant pavement at the
  // shop ramp. The parallel walk belongs outside the garden hedge.
  patch([[29.3,11.22],[38.6,8.85],[49.98,8.85],[49.98,17.4],[71.1,17.4],
    [71.1,8.75],[80.5,5.5],[69.45,33.88],[29.3,14.03]],turf,.036,0xd1e0b1);
  patch(gardenPath,paving,terrace.landing,0xe1d4bd);
  const {merge,south,gate}=terrace;
  for(const [a,b] of [[49.98,merge],[merge,south],[south,71.25]]){
    const x=(a+b)/2;
    gardenBay(m,x,()=>{
      box(x,.024,13.075,b-a,.052,8.65,0x887d70);
      // A shared joint grid across the lower bay, grade and upper bay.
      patch([[a,8.75],[b,8.75],[b,17.4],[a,17.4]],patio,.0565,0xfff8ea);
    });
  }
  // The kerb retains the grass just inside the line of privet.
  box(49.98,-.22,13.075,.18,.57,8.65,0x665550);
  box((49.98+south)/2,-.22,17.4,south-49.98,.57,.18,0x665550);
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
      contact(0,.062,-.63,len,.61);
      contact(0,.062,.31,len,.46);
      obstacle(0,0,len,.7,1.24*scale);
    });
  }
  for(const x of [49.97,71.1])gardenBay(m,x,()=>hedge(x,13.09,8.73,pi/2));
  for(const [a,b] of [[50,merge],[merge,south],[south,71.1]])
    gardenBay(m,(a+b)/2,()=>hedge((a+b)/2,17.39,b-a));
  // The fence is porous. Vertical timber fins alternate with privet
  // instead of a continuous clipped hedge across the garden entrance.
  function screen(a,b){
    const n=Math.round((b-a)/.224),pitch=(b-a)/n,x=(a+b)/2;
    for(const h of [.19,1.04])box(x,h,8.845,b-a,.071,.044,steel);
    for(let i=0;i<n;i++){
      const u=a+(i+.5)*pitch;
      box(u,.665,8.735,.107,1.18,.189,[0xb79a74,0xa88d69,0xc7aa83][i%3]);
      box(u-.041,.665,8.639,.012,1.18,.005,0xd4ba91);
      for(const h of [.19,1.04])box(u,h,8.636,.022,.022,.011,steel);
    }
    for(const u of [a+.06,b-.06])box(u,.58,8.89,.084,1.12,.082,steel);
    obstacle(x,8.75,b-a,.28,1.25);
  }
  for(const [a,b] of [[50,51.22],[51.9,gate-.7],[gate+.7,56.08],[60.11,61.79],[66.25,68.02]])
    gardenBay(m,(a+b)/2,()=>screen(a,b));
  for(const [a,b] of [[51.22,51.9],[56.08,60.11],[61.79,south],[south,66.25],[68.02,71.12]])
    gardenBay(m,(a+b)/2,()=>hedge((a+b)/2,8.75,b-a));
  // Roadside hedge offset by the pavement width. Its far end stops
  // short of the access drive to the 502 service court.
  const boundary=line([29.64,13.64],[69.43,33.34]);
  hedge(...boundary.xy(boundary.len/2,0),boundary.len,boundary.angle,.84);
  hedge(29.64,12.51,2.26,pi/2,.88);
  hedge(33.7,11.54,8.14,-.036,.88);
  // A narrow planted buffer follows the public walk up to the garden.
  hedge(44.77,9.08,10.43,0,.69);
  // Open iron leaves fold back into the garden. The dark screen sits on
  // the hinge side of the entrance in the view from the Sphinx steps.
  // Two 100 mm posts on 1.30 m centres give a 1.20 m clear opening.
  gardenBay(m,gate,()=>{
    for(const side of [-1,1])local(gate+side*.65,8.74,0,()=>{
      box(0,.765,0,.1,1.51,.1,black);
      for(const y of [.17,1.26])box(0,y,.3,.042,.06,.6,black);
      for(let i=1;i<=5;i++)box(0,.72,i*.12,.022,1.14,.022,black);
      obstacle(0,.28,.1,.66,1.52);
    });
    box(gate+1.33,.84,8.32,1.15,1.64,.095,black);
    box(gate+1.33,.84,8.262,1.04,1.53,.035,0x343633);
    local(gate+1.33,8.24,pi,()=>{
      solid(new T.CircleGeometry(1,24),0,.67,0,.32,.32,1,0xdfad42);
      face(0,.67,.007,.53,.102,materials.art.text('THE SPHINX'),black);
    });
    obstacle(gate+1.33,8.32,1.15,.14,1.68);
  });
  finish('Sphinx Garden · paving, privet and iron gates',154);

  // Three offset shelters inside the privet, with the centre one
  // closest to Mount Pleasant.
  // Square tensioned cloth. Each rib rises to a vent cap and the
  // fabric bows slightly between a corner and the short middle stay.
  function parasol(x,z,half){
    gardenBay(m,x,()=>local(x,z,0,()=>{
      const cloth=[],divisions=10;
      const vertex=(i,k)=>{
        const r=i/divisions,t=k/4-1;
        const sag=.073*Math.sin(Math.PI*Math.abs(t));
        return [half*t*r,3.255-.93*r-.54*r*(1-r)-sag*r,half*r];
      };
      for(let i=1;i<=divisions;i++)for(let k=0;k<8;k++){
        const a=vertex(i-1,k),b=vertex(i,k),c=vertex(i,k+1),d=vertex(i-1,k+1);
        cloth.push(...a,...b,...c,...c,...b,...a);
        if(i>1)cloth.push(...a,...c,...d,...d,...c,...a);
      }
      const panel=new T.BufferGeometry();
      panel.setAttribute('position',new T.Float32BufferAttribute(cloth,3));
      panel.computeVertexNormals();
      post(0,1.64,0,.047,3.23,steel);
      solid(new T.ConeGeometry(1,1,4,1,false,pi/4),0,3.276,0,.51,.155,.51,0xffde72);
      post(0,3.36,0,.053,.086,black);
      post(0,2.05,0,.071,.11,black);
      for(let i=0;i<4;i++)local(0,0,pi*i/2,()=>{
        solid(panel,0,0,0,1,1,1,i%2?0xffdf75:0xffe683);
        for(const k of [0,4]){
          for(let j=0;j<divisions;j+=2){
            const a=vertex(j,k),b=vertex(j+2,k);
            rod(a[0],a[1]-.025,a[2],b[0],b[1]-.025,b[2],.018,steel);
          }
          rod(0,2.05,0,...vertex(4,k),.016,steel);
        }
        for(let j=0;j<8;j++)rod(...vertex(divisions,j),...vertex(divisions,j+1),.013,0xe5b13a);
      });
      obstacle(0,0,.1,.1,3.38);
      shadow(.062,half*2.5,half*2.5);
    }),false);
  }
  parasol(57.64,11.22,2.31);
  parasol(62.34,14.26,2.36);
  parasol(68.1,11.26,2.26);
  // The winter photos show two runs of festoon lights between trees.
  const bulb=new T.SphereGeometry(1,8,6);
  const trees=[];
  const [x0,z0]=reception.xy(0,0),c=Math.cos(reception.angle),s=Math.sin(reception.angle);
  for(let j=2;j<=8;j+=2){
    const dx=sphinxTrees[j]-x0,dz=sphinxTrees[j+1]-z0;
    trees.push([dx*c-dz*s,dx*s+dz*c]);
  }
  for(let i=0;i<trees.length-1;i++){
    const [x,z]=trees[i],[u,v]=trees[i+1],n=Math.round(Math.hypot(u-x,v-z)/.85);
    const point=t=>[x+(u-x)*t,4.18-2.7*t*(1-t),z+(v-z)*t];
    for(let j=1;j<=n;j++){
      const [a,b,d]=point(j/n);
      rod(...point((j-1)/n),a,b,d,.011,black);
      post(a,b-.06,d,.022,.12,steel);
      solid(bulb,a,b-.15,d,.045,.064,.045,0xffedbf);
      fixture(root,m.matrix,a,b-.15,d,'festoon');
    }
  }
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
      obstacle(0,0,1.88,1.7,gardenHeight(x)+.716,gardenHeight(x)-.08);
      shadow(y+.008,2.69,2.52);
    });
  }
  sphinxTerrace(m,{timber,shrub},crown,random,shadow);
  finish('The Sphinx · yellow steel and hardwood terrace',110);
  for(const [x,z,angle] of [[52.06,10.41,0],[52.06,13.14,0],[52.06,15.63,0],
    [57.64,11.22,0],[55.39,15.46,pi/2],[58.12,15.46,pi/2],[62.34,14.26,pi/2],
    [61.02,10.43,pi/2],[63.81,10.43,pi/2],[68.1,11.26,0],[66.81,15.51,0],
    [69.36,15.51,0]])gardenBay(m,x,()=>picnic(x,z,angle,.057));
  finish('Sphinx Garden · timber picnic tables',108);
  return root;
}
