// Outdoor study garden between Ashton Building and Harold Cohen Library.
// Local +z runs south, following the paving at the same angle as the library.
import {rng} from '../geom.js';

export function studyGarden(T,model,{shrub}){
  const {sit,matrix,local,box,post,rod,solid,contact,obstacle,finish}=model;
  const r=rng(825),steel=0x424448,aqua=0x66d4cf,edge=0x886654;
  const boards=[0xb29f90,0xbba999,0xa69588,0xb5a69c,0x9d8f86];
  const wood=()=>boards[Math.floor(r()*boards.length)];
  const leaf=new T.IcosahedronGeometry(1,1),tuft=new T.ConeGeometry(1,1,4);
  const hoop=new T.TorusGeometry(.164,.014,5,20).rotateX(Math.PI/2);
  const turn=new T.Quaternion();
  finish('Ashton Street · museum signs and lamps',157);
  matrix.identity();

  function shelter(){
    // A dark steel frame carries the slatted roof. Groups of fins wrap
    // down opposite corners so both ends and the central aisle stay open.
    for(const s of [-1,1]){
      box(s*1.425,2.694,0,.12,.18,3.62,steel);
      box(0,2.694,s*1.76,2.96,.18,.109,steel);
      for(const t of [-1,1]){
        const x=s*1.415,z=t*1.708;
        box(x,1.33,z,.099,2.66,.099,steel);
        box(x,.072,z,.151,.144,.151,0x737670);
        obstacle(x,z,.149,.149,2.69);
      }
      for(let j=0;j<8;j++){
        const x=s*(1.411-.096*j),z=-s*1.707;
        box(x,1.339,z,.063,2.61,.122,wood());
        box(x,1.57,z-s*.063,.063,.679,.013,aqua);
      }
      box(s*1.08,.08,-s*1.704,.734,.098,.129,steel);
      obstacle(s*1.08,-s*1.704,.735,.135,2.68);
      for(let j=1;j<=5;j++){
        const z=-s*(1.688-j*.106);
        box(s*1.426,1.345,z,.092,2.61,.066,wood());
        box(s*1.426,1.57,z,.099,.68,.069,aqua);
      }
      box(s*1.427,.083,-s*1.403,.111,.1,.65,steel);
      // Continuous counters with brackets and a turquoise return under the edge.
      box(s*1.251,1.036,0,.514,.093,3.35,steel);
      for(let j=0;j<5;j++)box(s*(1.045+j*.1),1.101,0,.096,.051,3.34,wood());
      box(s*1.003,1.027,0,.021,.03,3.31,aqua);
      for(const t of [-1,1])rod(s*1.41,.645,t*1.67,s*1.062,1.015,t*1.64,.028,steel);
      obstacle(s*1.25,0,.512,3.36,1.126);
      for(const z of [-.64,.64]){
        const x=s*.705;
        post(x,.037,z*s,.113,.068,steel);
        post(x,.386,z*s,.036,.736,aqua);
        solid(hoop,x,.295,z*s,1,1,1,0x969c98);
        rod(x-.16,.292,z*s,x+.16,.292,z*s,.015,steel);
        post(x,.751,z*s,.168,.05,aqua);
        post(x,.791,z*s,.185,.043,0xd1ccc1);
        contact(x,.037,z*s-.205,.41,.41);
        obstacle(x,z*s,.363,.363,.813);
        sit(x,.813,z*s,0,-s*Math.PI/2,'stool');
      }
    }
    for(let i=0;i<22;i++)box(0,2.678,(i-10.5)*.157,2.772,.133,.086,wood());
    obstacle(0,0,2.96,3.62,2.79,2.6);
  }

  function bed(w,d){
    box(0,.054,0,w,.099,d,edge);
    box(0,.103,0,w-.124,.055,d-.124,0x514739);
    obstacle(0,0,w,d,.48);
    // Fine rushes soften the edge of the low planting pockets.
    for(let j=0;j<9;j++){
      const x=(r()-.5)*(w-.45),z=(r()-.5)*(d-.45);
      for(let k=0;k<11;k++){
        const a=k*2.4,h=.28+r()*.29;
        turn.setFromEuler(new T.Euler(.7*Math.cos(a),0,.7*Math.sin(a)));
        solid(tuft,x-.122*Math.sin(a),.13+h*.37,z+.122*Math.cos(a),.023,h,.023,
          k%2?0x90b54b:0x67903b,undefined,null,turn);
      }
    }
    const greens=[0x9fc884,0xd4ec9e,0xc0da8c,0x98ce78,0xc4d794];
    for(let i=0;i<w*d*4;i++){
      const x=(r()-.5)*(w-.51),z=(r()-.5)*(d-.52),h=.16+r()*.27;
      if(i%3===0){
        for(let j=0;j<8;j++){
          const a=j*2.4;
          turn.setFromEuler(new T.Euler(.47*Math.cos(a),0,.47*Math.sin(a)));
          solid(tuft,x-.092*Math.sin(a),.303,z+.092*Math.cos(a),.048,h+.21,.044,
            j%2?0xa4bf61:0x699641,undefined,null,turn);
        }
      }else solid(leaf,x,.14+h*.41,z,.32,h,.31,greens[i%5],shrub);
    }
    // Upright clipped shrubs and small flowering perennials among the grasses.
    for(const s of [-1,1]){
      solid(leaf,s*w*.22,.475,-s*d*.28,.231,.514,.226,0x7ca466,shrub);
      for(let j=0;j<8;j++){
        const x=(r()-.5)*(w-.4),z=(r()-.5)*(d-.4),y=.46+r()*.22;
        rod(x,.14,z,x,y,z,.01,0x669349);
        solid(leaf,x,y,z,.041,.069,.04,j%3?0xaca5dc:0xfff3d3);
      }
    }
  }
  // Young trees stand in the library-side beds, clear of the seating.
  function sapling(height){
    const crown=rng(Math.round(height*100));
    post(0,height*.4,0,.066,height*.8,0x74624d);
    for(let i=0;i<12;i++){
      const a=2.4*i,y=height*(.56+.033*i),d=.9-.049*i;
      const x=d*Math.cos(a),z=d*Math.sin(a);
      rod(0,y-.8,0,x,y,z,.023,0x74624d);
      solid(leaf,x,y,z,d*.59+.18,.45+crown()*.38,d*.56+.21,
        i%2?0x9fca70:0xb3d47a,shrub);
    }
  }
  function seat(){
    for(const s of [-1,1]){
      box(s*.848,.229,0,.139,.458,.507,aqua);
      box(s*.848,.061,0,.18,.108,.54,steel);
    }
    box(0,.393,0,2.21,.111,.51,steel);
    for(let j=0;j<6;j++)box(0,.475,(j-2.5)*.097,2.26,.062,.09,j%2?0xc4b49e:0xb8aa96);
    contact(0,.035,-.355,2.4,.71);
    obstacle(0,0,2.26,.571,.506);
    sit(0,.506,0,2.26);
  }
  // Align to the library's west wall (2.8 m east over 35.6 m south).
  // In each pair the southern shelter is on the gallery side. Looking
  // north, the near screen is on the left and the next roof is to the right.
  const yaw=Math.atan2(2.8,35.6);
  for(const [x,z,gap] of [[62.13,-15.16,7.24],[60.22,-39.48,8.72]]){
    local(x,z,yaw,()=>{
      shelter();
      local(3.04,0,0,()=>{bed(2.48,3.72);sapling(5.4)});
      local(3.04,3.42,0,()=>bed(2.48,2.42));
      local(3.04,5.01,0,seat);
      // Face the second bench out of the planting strip. The gap between
      // the desks stays open for pedestrians, including when seats are used.
      local(3.04,-gap,0,shelter);
      local(0,-gap,0,()=>bed(2.48,3.72));
      local(0,-gap-2.24,Math.PI,seat);
      // Offset the shallow bed to keep the exit from the near counter open.
      local(-1.18,-gap+3.05,0,()=>bed(1.92,1.86));
    });
  }
  finish('Ashton Street · outdoor study shelters',154);
}
