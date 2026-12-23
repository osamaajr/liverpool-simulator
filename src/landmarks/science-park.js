// Liverpool Science Park iC2 and the facing corner of the John Lennon
// building. All three elevations use the same footprints as the map.
import {exterior,line} from './exterior.js';
import {ic2,ic2Roof,ic2Lower,ic2Height,artSchoolId} from './precinct-plan.js';
import {cryptGarden,kerbstone,plantBank} from './crypt-garden.js';
import {precinctArt} from './precinct-art.js';
import {vehicle} from '../parking.js';
import {toPts} from '../geom.js';
import {hillFront,kerbAt} from './brownlow-plan.js';

const iron=0x283438,aluminium=0x949e9b,sage=0x668a81,glass=0x354e52,stone=0xd7cdbd;
const pi=Math.PI;

export function sciencePark(T,data,buildings){
  const mat=precinctArt(T),m=exterior(T,buildings,mat);
  architecture(T,m,mat,data);
  cryptGarden(T,m,mat);
  const bush=plantBank(T,m,mat);
  forecourt(T,m,mat,bush);
  m.finish('Lutyens Crypt · west garden and Science Park approach');
  return m.root;
}

function architecture(T,m,mat,data){
  const {box,face,local,obstacle,slab,glass:clear,post}=m;
  const {art}=mat;
  const wall=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,0xffffff,mat.stone);
  // Align the visible face to an edge in the parent plan.
  function edge(a,b,draw){
    const f=line(a,b);local(...a,f.angle,()=>draw(f.len));
  }
  function panes(left,right,y,Y,z,count,light=false,tint=0xffffff){
    const width=(right-left)/count;
    for(let i=0;i<count;i++){
      const x=left+width*(i+.5);
      if(light)clear(x,(y+Y)/2,z,width,Y-y,0x8dcab0);
      else face(x,(y+Y)/2,z,width,Y-y,art.window[(i+Math.floor(Y*3))%8],tint);
    }
    for(let j=0;j<=count;j++)box(left+j*width,(y+Y)/2,z+.035,.051,Y-y,.093,aluminium);
    for(const h of [y,Y])box((left+right)/2,h,z+.035,right-left,.055,.086,iron);
  }
  function stories(width,n,base=0,z=.063){
    for(let j=base;j<4;j++){
      const y=[.12,3.78,7.58,11.38][j];
      panes(0,width,y,y+2.99,z,n,false,0xc9ebdf);
      box(width/2,y+3.39,z-.017,width,.78,.05,sage);
      box(width/2,y+3.01,z+.042,width,.044,.059,aluminium);
    }
  }
  m.orient(ic2);
  // Recess the glazed reception from the building line. The three upper
  // storeys bridge the lobby and the east colonnade.
  slab([[.13,-4.76],[.13,-5.84],...ic2Lower.slice(2,-1),[10.02,-.16],[8.89,-.16],[8.89,-4.76]],3.76,4.02,glass);
  slab(ic2Lower,7.47,3.72,stone);
  slab(ic2Roof,15.29,7.83,stone);
  slab(ic2Roof,15.36,.10,0x848787);
  slab([[.41,-.37],[.36,-5.84],[-8.95,-13.46],[-8.95,-59.12],[.02,-54.87],[.02,-51.28],
    [10.44,-51.28],[10.44,-10.72],[9.64,-10.72],[9.64,-.37]],15.39,.045,0x999996);
  for(let j=0;j<ic2Roof.length;j++)edge(ic2Roof[j],ic2Roof[(j+1)%ic2Roof.length],w=>{
    box(w/2,15.45,0,w,.276,.19,stone);
    box(w/2,ic2Height-.023,0,w+.04,.046,.226,0x8b8c89);
  });
  // Street end. The glass stair tower returns down the eastern flank.
  wall(5.695,10.56,.094,8.74,9.89,.265);
  for(const y of [8.42,13.12])box(5.695,y,.228,8.74,.024,.015,0x978d80);
  face(5.69,9.86,.244,5.81,.76,art.lsp);
  for(const x of [3.75,7.47]){box(x,7.19,.32,.19,.31,.22,0x686d6b);box(x,7.09,.43,.16,.073,.032,0xfff6df)}
  box(5.71,5.6,.212,8.78,.08,.121,iron);
  panes(.01,1.34,3.76,15.37,.104,1,false,0xdeffed);
  edge([0,-5.73],[0,0],w=>{
    panes(0,w,.061,3.76,.078,5,true);
    for(let j=0;j<3;j++){
      const y=3.77+j*3.829;
      panes(0,w,y,y+3.813,.09,5,false,0xc4eadb);
      box(w/2,y+.435,.129,w,.077,.073,aluminium);
    }
    // Cylindrical entrance, radial leaves, threshold and reader.
    const x=3.54;
    for(const y of [.081,2.58])post(x,y,.21,1.137,y>1?.274:.09,aluminium);
    for(const s of [-1,1]){
      box(x+1.103*s,1.26,.328,.089,2.54,.09,aluminium);
      local(x,.21,s*.47,()=>{
        clear(.53*s,1.26,.115,1.064,2.37);
        box(1.024*s,1.272,.16,.047,2.44,.044,aluminium);
        for(const h of [.19,2.41])box(.53*s,h,.136,1.02,.062,.086,aluminium);
        box(.34*s,1.153,.182,.027,.37,.034,aluminium);
      });
      for(let j=0;j<4;j++){
        const a=s*(.648+j*.243);
        local(x+Math.sin(a)*1.111,.21+Math.cos(a)*1.111,a,()=>{
          clear(0,1.29,0,.288,2.46);
          box(.141*s,1.29,.012,.024,2.48,.03,aluminium);
        });
      }
    }
    box(x,1.24,.333,.07,2.48,.081,aluminium);
    for(let k=0;k<13;k++)box(x-.913+.154*k,1.36,1.018,.057,.056,.012,0xd8ded9);
    box(1.994,1.13,.186,.158,.25,.108,iron);
    obstacle(x,.521,2.16,1.23,2.71);
  });
  wall(9.41,2.77,-.49,1.21,5.61,.99);
  box(4.445,4.69,.01,8.83,1.9,.051,sage);
  panes(.014,8.94,.083,3.76,.151,7,true);
  panes(1.34,8.94,3.76,5.55,.154,6,false,0xcbf3de);
  box(4.54,.05,-1.84,8.96,.104,4.11,0x878178);
  box(4.45,3.67,-1.96,8.88,.081,4.04,0x9d9d94);
  for(const x of [1.62,3.94,6.45]){
    box(x,3.608,-2.03,.282,.048,1.57,0xfff4d4);
    box(x,3.608,-.84,.27,.049,.36,0xeceee6);
  }
  box(3.54,2.24,-4.7,5.22,1.15,.129,0xaaa396);
  face(3.54,2.24,-4.622,4.34,.55,art.lsp);
  box(2.48,.54,-2.91,3.42,1.08,.721,0x594839);
  box(2.48,1.101,-2.91,3.65,.05,.861,0xb0a391);
  for(const x of [1.14,4.42,7.73])post(x,1.93,-1.35,.161,3.76,0xb5bcb1);
  for(let j=0;j<13;j++)box(7.92-j*.327,.15+j*.278,-3.31,.337,.135,1.37,0x958b7b);
  for(const y of [1.05,1.43])for(let j=0;j<55;j++)box(.17+j*.16,y,.218,.042,.048,.01,0xc4d3c7);
  face(3.23,2.367,.24,5.71,2.24,art.lease,0xb6d7c0);
  obstacle(4.49,0,9,.28,5.58);obstacle(.03,-2.87,.183,5.74,15.4);
  // Large oblique stone face, two horizontal slot windows and a vertical
  // strip of glazing next to the full-height glass stair.
  edge(ic2Roof[2],ic2Roof[1],w=>{
    wall(w/2,9.60,.04,w,11.83,.18);
    for(const y of [7.59,11.4])box(w/2,y,.137,w,.021,.017,0xaaa399);
    for(const y of [8.68,12.48])panes(.98,2.78,y,y+.652,.144,2);
    for(const x of [2.29,4.15])box(x,5.01,.226,.184,.217,.142,aluminium);
    panes(0,6.14,.108,3.09,.055,6);
    box(3.06,3.407,.058,6.13,.564,.136,sage);
    wall((6.14+w)*.5,1.86,.021,w-6.14,3.75,.246);
    for(let j=0;j<4;j++){
      const y=.67+j*3.724;
      panes(w-4.17,w-2.51,y,y+2.91,.257,2);
      if(j<3)box(w-3.34,y+3.31,.227,1.65,.779,.136,sage);
    }
  });
  // Cathedral-facing projection on exposed round columns.
  edge([-9.36,-59.83],[-9.36,-13.36],w=>{
    wall(2.87,9.621,.027,5.74,11.82,.199);
    wall(w-2.32,9.614,.035,4.64,11.84,.184);
    for(const [a,b] of [[5.68,10.06],[10.06,36.79],[36.79,41.84]]){
      local(a,a===10.06?.31:.056,0,()=>{
        const upper=a===10.06;
        box((b-a)/2,upper?11.42:9.53,-.158,b-a,upper?7.66:11.5,.39,iron);
        stories(b-a,Math.round((b-a)/1.42),upper?2:1);
        if(upper){
          box((b-a)/2,7.47,-.819,b-a,.209,1.94,aluminium);
          box((b-a)/2,7.354,-.819,b-a,.029,1.93,iron);
          for(let x=1.17;x<b-a;x+=6.14){
            post(x,5.31,-.841,.198,4.24,aluminium);
            obstacle(x,-.84,.39,.39,7.5,2.63);
          }
          for(const x of [0,b-a])box(x,11.42,-.092,.093,7.81,.395,aluminium);
        }
      });
    }
    panes(5.72,41.81,.183,3.36,-1.988,28);
    panes(10.06,36.79,3.93,7.39,-1.982,21);
    box(23.77,3.593,-.955,36.07,.37,2.32,0x526256);
    box(23.77,3.80,.089,36.07,.09,.198,aluminium);
    wall(2.83,1.85,.007,5.69,3.78,.21);
    panes(41.78,w,.23,3.39,.127,4);
    obstacle(w/2,-.93,w,2.1,15.68,3.48);
    face(2.84,6.03,.139,4.1,.6,art.lsp);
  });
  // Shallow sawtooth bays along Duckinfield Street, flat glass below.
  edge([10.75,-10.38],[10.75,-51.74],w=>{
    panes(.07,w-3.82,.22,3.59,.126,26);
    wall(w-2.14,9.58,.074,4.32,11.94,.32);
    const count=13,pitch=(w-4.26)/count;
    for(let i=0;i<count;i++){
      const x=pitch*i;
      edge([x,.08],[x+pitch,.839],len=>stories(len,2,1));
      box(x+pitch,9.62,.456,.05,11.72,.783,0x45595d);
      box(x+pitch,9.62,.833,.07,11.72,.071,aluminium);
    }
    box((w-4.2)/2,3.73,.483,w-4.2,.163,.979,0x71746f);
    box((w-4.2)/2,15.41,.452,w-4.2,.14,.91,aluminium);
  });
  wall(10.013,2.07,-5.19,.116,4.16,10.39);
  box(10.394,9.36,-5.6,.807,11,9.355,0x49505a);
  for(let j=0;j<=6;j++)box(10.83,4.11+j*1.751,-5.6,.047,.041,9.37,iron);
  edge(ic2Roof[5],ic2Roof[6],w=>{panes(.01,1.72,.173,15.29,.171,2);panes(1.72,w,12.01,15.24,.169,7);panes(1.98,5.21,3.86,4.58,.17,2)});
  edge(ic2Roof[3],ic2Roof[4],w=>{for(let j=0;j<3;j++)panes(w*.27,w*.74,4.11+j*3.63,7.16+j*3.63,.079,3)});
  m.finish('Liverpool Science Park · Innovation Centre 2');

  const outline=toPts(data.buildings.find(b=>b.id===artSchoolId).rings[0]);
  m.orient(line([0,0],[1,0]));
  slab(outline,14.78,15.03,stone);
  slab(outline,14.865,.09,0x999794);
  // Tall corner light and hanging glazed bay opposite the concertina wall.
  edge(outline[0],outline.at(-1),w=>{
    wall(w/2,7.47,.01,w,14.96,.21);
    panes(.13,8.42,.061,3.73,.141,5,false,0xa7cdc9);
    panes(.13,8.42,3.73,12.96,.14,5,false,0xd8ecff);
    for(const y of [6.74,9.86])box(4.29,y,.197,8.36,.066,.123,iron);
    box(3.48,13.905,.177,6.15,1.52,.13,iron);face(3.48,13.905,.247,6.06,1.47,art.ljmu);
    for(const x of [1,2.61,4.22,5.83])box(x,14.994,.4,.18,.133,.584,iron);
  });
  edge(outline[1],outline[0],w=>{
    wall(w/2,7.42,.012,w,14.9,.168);
    panes(w-7.3,w-.017,.08,3.4,.12,5,false,0xb3d7c5);
    panes(w-5.11,w-2.66,.07,2.5,.201,2,false,0x576677);
    for(const x of [w-4.06,w-3.76])box(x,1.04,.292,.029,.455,.044,aluminium);
    for(const x of [w-6.15,w-1.45])box(x,1.69,.188,1.656,3.21,.05,0x879d91);
    box(w-3.72,3.519,.57,7.46,.128,1.19,iron);
    m.label('The John Lennon',w-4.18,5.39,.219,5.41,.46,iron,false);
    m.label('Art and Design Building',w-4.18,4.774,.218,6.53,.44,iron,false);
    for(let k=0;k<5;k++)box(w-1.55-k*1.37,6.39,.436,.127,.091,.761,iron);
  });
  edge(outline[2],outline[1],w=>{
    box(w/2,9.58,.137,w,11.49,1.4,iron);
    panes(.146,w-.146,4.09,15.163,.849,1);
    for(let j=1;j<7;j++)box(w/2,4.09+1.57*j,.887,w,.066,.1,iron);
  });
  for(const j of [2,3,4]){
    edge(outline[j+1],outline[j],w=>{
      if(j===2){wall(w/2,2.18,.016,w,4.44,.193);panes(0,w,4.45,15.25,.121,6);return}
      panes(0,w,.22,3.99,.082,Math.ceil(w/1.5));
      const n=Math.ceil(w/3.46);
      for(let k=0;k<n;k++){
        const x=k*w/n;panes(x,x+w/n,4.44,13.27,.09,2);
        box(x,8.83,.273,.247,9.11,.81,stone);
      }
      for(const y of [4.25,7.41,10.39,13.41])box(w/2,y,.161,w,.157,.269,aluminium);
      wall(w/2,14.23,.079,w,1.61,.21);
    });
  }
  m.finish('John Lennon Art and Design Building · Duckinfield Street');
}

function forecourt(T,m,mat,bush){
  const {box,post,face,obstacle,rod}=m;
  const world=line([0,0],[1,0]);
  // The planted island ends before the walk to the revolving door.
  function bed(a,b,depth,h){
    kerbstone(m,b,a,.232);
    const w=line(a,b).len;
    box(w/2,.095,-depth/2,w,.185,depth,0x5b4c38);
    for(let i=.35;i<w;i+=.49)bush(i,-.46,.46,h+.056*Math.sin(i*5),.223,0x91ac69);
    obstacle(w/2,-depth/2,w,depth,.54);
  }
  bed([-177.72,88.58],[-169.68,87.56],5.47,.475);
  bed([-169.68,87.56],[-169.22,92.97],.86,.38);
  bed([-169.22,92.97],[-177.38,93.89],.66,.43);
  bed([-192.12,90.27],[-181.62,88.91],1.75,.583);
  bed([-191.44,100.94],[-192.12,90.27],1.48,.62);
  m.orient(world);
  for(let i=0;i<12;i++)bush(-177.08+(i%6)*1.13,89.27+Math.floor(i/6)*3.21,.8,.39,.168,0x91a85d);
  m.orient(ic2);
  for(const x of [-5.31,-3.37]){
    const main=x===-3.37,y=main?1.83:1.35;
    const w=main?1.235:1.29;
    box(x,y,2.48,w,main?1.82:1.08,.082,0x1c3550);
    if(main)face(x,y,2.528,w,1.815,mat.art.sign);
    else face(x,y,2.55,1.19,.88,mat.art.parking);
    for(const side of [-1,1])post(x+.51*w*side,y*.71,2.48,.032,y*1.42,aluminium);
  }
  // A short run of sett paving from the pavement into Duckinfield Street.
  const walk=line([-198.18,89.31],[-193.56,140.46]);
  m.orient(walk);
  box(25.8,.009,0,53,.046,8.74,0xc0b5a3);
  box(25.8,.027,-4.29,53,.036,1.61,0x766f68);
  for(const d of [-3.32,-3.114])box(25.9,.036,d,52.9,.008,.083,0xe3c274);
  for(let i=1;i<104;i++)box(i*.5,.034,.32,.012,.005,7.31,0x8c857b);
  for(let i=-8;i<=9;i++)box(25.8,.033,.37*i,52.9,.004,.012,0x8c857b);
  for(let i=-2;i<=2;i++){
    post(1.28,.471,i*1.43,.056,.92,aluminium);post(1.28,.932,i*1.43,.062,.045,iron);
    obstacle(1.28,i*1.43,.126,.126,.975);
  }
  m.local(4.58,3.13,-pi/2,()=>{
    box(0,1.012,0,.831,2.024,.158,0x205069);
    box(0,1.47,.091,.789,1.03,.039,0x17334a);
    face(0,1.784,.117,.65,.225,mat.art.ljmu);
    m.label('CAMPUS MAP',0,1.49,.121,.64,.083,0xf0f3f2,false);
    box(0,1.198,.121,.66,.355,.019,0xdbd8ce);
    obstacle(0,0,.85,.16,2.06);
  });
  for(const u of [8.63,28.65,48.67]){
    post(u,2.89,-3.96,.077,5.78,iron);
    rod(u,5.73,-3.96,u,5.97,-2.89,.054,iron);
    box(u,5.966,-2.83,.312,.102,.671,iron);box(u,5.903,-2.83,.266,.033,.575,0xffedc5);
    obstacle(u,-3.96,.18,.18,5.79);
  }
  m.orient(hillFront);
  const z=kerbAt(-32.11,-1)+.89;
  post(-32.11,3.71,z,.109,7.42,iron);
  box(-32.11,.68,z,.547,1.36,.544,iron);
  rod(-32.11,7.39,z,-31.91,7.63,z,.046,iron);
  rod(-31.91,7.63,z,-31.62,7.63,z,.046,iron);
  post(-31.62,7.57,z,.165,.139,aluminium);
  m.solid(new T.SphereGeometry(.128,8,6),-31.62,7.509,z,1,1,1,iron);
  obstacle(-32.11,z,.55,.55,7.5);
  m.orient(world);
  const car=new T.Mesh(vehicle(T,mat.paint,0xd5d6d2,0),mat.paint);
  car.name='IC2 · visitor bay';car.position.set(-171.97,.034,98.96);car.rotation.y=pi+.075;
  m.root.add(car);
  m.local(-171.97,98.96,pi+.075,()=>obstacle(0,0,3.91,1.82,1.54));
}
