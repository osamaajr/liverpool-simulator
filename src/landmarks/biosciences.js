import {bioDoor,roof} from './life-plan.js';

const pi=Math.PI,pale=0xd3d6d8,edge=0x929da3,steel=0x555e65,slate=0x33383f,terra=0xa05239;

// Four radial lab bays are separated by three projecting service towers.
// The courtyard has silver panels and thin strip lights. The street has
// much deeper fins across the glass and ventilated terracotta end walls.
export function biosciences(T,buildings,m){
  const {matrix,box,local,walls,face,slab,cooler,finish,mat,obstacle,door}=m;
  const {art,campus}=mat,ring=buildings.records.find(b=>b.id==='w250004870').rings[0];
  const H=roof.bio;
  matrix.identity();
  slab(ring,H-.18,.32,0xbcc0c0);
  walls(ring,(w,i)=>{
    if(i===21||i===4)return;
    const tower=[6,7,8,10,11,12,14,15,16].includes(i);
    const end=[7,11,15].includes(i),outer=[5,9,13,17].includes(i);
    const h=tower?21.42:H;
    box(w/2,(h-.48)/2,-.199,w+.038,h+.48,.405,tower?terra:pale);
    const n=Math.ceil(w/(tower?4.2:6.64)),span=w/n;
    for(let j=0;j<n;j++)for(let k=0;k<3;k++)
      face(span*(j+.5),h*(k+.5)/3,.027,span+.005,h/3,tower?art.clay:art.metal);
    box(w/2,h-.075,.011,w+.135,.211,.32,edge);
    box(w/2,.247,.045,w+.06,.51,.155,steel);
    if(tower){
      if(!end)return;
      box(w/2,18.27,.08,w-.95,3.39,.145,slate);
      face(w/2,18.27,.174,w-1.12,3.23,art.grille);
      for(let j=1;j<5;j++)box(.5+j*(w-1)/5,18.27,.213,.061,3.32,.112,terra);
      // The exposed steel cages and the bank of flues are visible above
      // both elevations. Each bay points out along its own radius.
      box(w/2,19.56,-5.43,w,3.72,10.82,terra);
      box(w/2,21.46,-5.43,w+.11,.151,10.95,edge);
      for(const s of [-1,1]){
        const x=w/2+s*(w/2-.16);
        for(const z of [-.17,-5.37,-10.61])box(x,23.64,z,.117,4.59,.151,steel);
        for(let j=0;j<11;j++)box(x,21.84+j*.35,-5.39,.088,.122,10.44,0x784236);
        for(const y of [21.88,25.84])box(x,y,-5.39,.11,.145,10.62,steel);
      }
      for(let j=0;j<11;j++)box(w/2,21.84+j*.35,-.16,w-.22,.134,.143,0x989ea1);
      for(const y of [21.8,23.28,24.8,25.83])box(w/2,y,-.15,w,.121,.162,steel);
      for(const z of [-5.8,-9.92]){
        for(const x of [w*.31,w*.69])box(x,25.2,z,.17,7.49,.16,steel);
        for(const y of [23.1,25.1,27.07,28.94])box(w/2,y,z,w*.39,.147,.153,edge);
      }
      for(const s of [-1,1])box(w*(.5+s*.19),28.94,-7.86,.175,.161,4.32,steel);
      for(let j=0;j<6;j++)box(w/2,25.024,-6.3-.6*j,.52,7.12,.29,j%2?silverPipe:edge);
      return;
    }
    if(outer){
      const n=Math.ceil(w/3.31);
      for(let k=0;k<4;k++){
        const y=2.19+4.28*k;
        for(let j=0;j<n;j++)face((j+.5)*w/n,y,.082,w/n-.045,2.97,art.light[8+(j+3*k)%4]);
        for(let j=0;j<5;j++)box(w/2,y-.895+j*.603,.286,w+.038,.094,.525,steel);
        box(w/2,y-1.806,.041,w,.452,.137,0xb0c4cb);
      }
      for(let j=0;j<=n;j++)box(j*w/n,8.74,.211,.072,17.31,.468,steel);
      box(w/2,H-.426,.108,w,.639,.226,0xaec6ce);
      // Pale roof plant is screened from the road by the parapet.
      box(w/2,H+1.83,-13.47,w*.83,3.979,6.31,0x929a9e);
      for(let j=0;j<5;j++)face((j+.5)*w*.83/5+w*.085,H+1.97,-10.283,w*.83/5-.066,3.31,art.grille);
      box(w/2,H+3.89,-13.47,w*.84,.209,6.55,0xb8bab6);
      for(let j=0;j<4;j++)cooler(w*(.18+j*.213),-18.67,H,2.6,3.3,1.45);
      return;
    }
    if(i===19){
      m.solid(new T.PlaneGeometry(),w/2,15.7,.089,8.47,2.074,1,0x333944,campus.decals,campus.art.brand);
      m.label('BIOSCIENCES',w/2,5.26,.093,6.21,.894,slate);
      m.label('BUILDING',w/2,4.12,.093,4.82,.894,slate);
    }else if(i<=3||i===20){
      const n=Math.round(w/2.09),span=w/n;
      for(let j=0;j<n;j++){
        const x=(j+.5)*span;
        for(let k=0;k<4;k++){
          const y=1.06+4.17*k;
          if(k===0&&i===1&&Math.abs(x-12.85)<2.75)continue;
          face(x,y+.108,.061,span-.086,.831,art.light[8+(j+k)%4],0xabb8b9);
          box(x,y+1.117,.064,span-.037,.855,.077,0xc3c7c8);
          if(j%3!==1)face(x,y+1.721,.067,span-.167,.488,art.light[8+(j+k+1)%4]);
          box(x,y+.879,.074,span-.04,.086,.13,edge);
        }
      }
      for(const y of [3.46,7.63,11.8,15.97])box(w/2,y,.046,w,.039,.044,edge);
      if(i===20)for(let j=0;j<6;j++)box(1.07+j*.27,9.18,.169,.074,17.92,.301,steel);
    }
    if(i<4)m.contact(w/2,.037,0,w,1.93);
  });
  finish('Biosciences · silver panels, terracotta towers and flues');
  m.orient(bioDoor);
  // The glazed lobby runs round the corner of the projecting tiled blade.
  // Its soffit follows an arc and curves back into the wall on both sides.
  box(0,1.748,.637,5.64,3.51,1.32,slate);
  for(const s of [-1,1]){
    for(const x of [1.36,2.28])face(x*s,1.34,1.309,.9,2.62,art.light[12]);
    for(const x of [.92,1.84,2.76])box(x*s,1.65,1.356,.072,3.28,.103,edge);
    local(s*2.821,.69,s*pi/2,()=>face(0,1.54,.028,1.29,3.02,art.light[12]));
    face(s*1.34,2.957,1.315,2.66,.68,art.light[12]);
  }
  local(0,1.115,0,()=>door(1.77,.046,edge));
  obstacle(0,.66,5.67,1.32,3.36);
  m.arc(0,-6.79,10,.448,3.27,3.84,3.82,edge,mat.paint,null,16);
  box(-2.955,2.383,1.951,.325,4.78,3.998,terra);
  obstacle(-2.955,1.951,.325,3.998,4.78);
  box(-2.362,.31,2.21,.62,.56,.5,0x234737);
  box(-2.362,.62,2.21,.656,.085,.54,0x33634b);
  obstacle(-2.362,2.21,.656,.54,.67);
  for(const s of [-1,1])local(-2.955+s*.178,1.967,s*pi/2,()=>{
    face(0,2.395,0,3.99,4.772,art.clay);
    if(s<0){
      m.label('BIOSCIENCES',.018,2.139,.046,3.46,.521);
      m.label('BUILDING',.018,1.611,.046,2.42,.518);
    }else{
      box(-1.26,1.361,.026,.201,.29,.046,steel);
      box(-1.26,1.393,.057,.173,.149,.026,pale);
    }
  });
  for(const x of [-1.92,0,1.92])m.post(x,3.259,2.32,.099,.058,0xf6edcf);
  m.contact(0,.065,1.32,5.7,1.84);
  m.overhang(0,3.27,1.42,5.63,1.24);
  finish('Biosciences · curved canopy and entrance blade');
}
const silverPipe=0xadb3b3;
