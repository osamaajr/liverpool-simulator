import {cabWindows,operatorSeat,workControls} from '../work-cab.js';

// Plant is drawn in travel position, in metres, with +X pointing forward.
// Length and width are half extents including the bucket or front drum.
const machines={
  loader:{length:2.86,width:1.12,axle:1.23,radius:.545,height:3.05,speed:6.3,turnRadius:4},
  dumper:{length:2.01,width:.96,axle:1.22,radius:.435,height:2.68,speed:5.4,turnRadius:3.4},
  roller:{length:1.63,width:.79,axle:.98,radius:.467,height:2.56,speed:3.6,turnRadius:2.85}
};
const yellow=0xe7a222,orange=0xdd6420,iron=0x33393a,black=0x1d2225,steel=0x8e9798,
  white=0xeeeade,red=0xb52c24;

export function siteVehicle(T,m,name){
  const spec=machines[name],loader=name==='loader',roller=name==='roller';
  const {length,width,axle,height,radius}=spec,paint=roller?orange:yellow;
  m.parkVehicle({name,...spec,lights:[width*.65,.98]},parts=>{
    const {box,rod,post,piece,profile,solid,root}=parts;
    const disc=new T.CylinderGeometry(1,1,1,24).rotateX(Math.PI/2);
    const axles=[];
    // Keep the rotating parts relative to each axle, not the steering pivot.
    for(const end of [-1,1]){
      const r=radius,d=r*.77;
      if(roller)solid(disc,0,0,0,r,r,1.294,0x686d6c);
      for(const s of [-1,1]){
        const outer=roller?.647:width-.077;
        if(!roller){
          solid(disc,0,0,s*(outer-d/2),r-.018,r-.018,d,black);
          for(let j=0;j<18;j++){
            const a=j*Math.PI/9;
            piece((r-.023)*Math.cos(a),(r-.023)*Math.sin(a),s*(outer-d/2),.046,r*.177,d+.017,iron,a);
          }
        }
        solid(disc,0,0,s*outer,r*.676,r*.676,.036,iron);
        solid(disc,0,0,s*(outer+.018),r*.541,r*.541,.041,paint);
        solid(disc,0,0,s*(outer+.048),r*.226,r*.226,.035,iron);
        for(let j=0;j<6;j++){
          const a=j*Math.PI/3;
          solid(disc,r*.38*Math.cos(a),r*.38*Math.sin(a),s*(outer+.04),.026,.026,.026,steel);
        }
      }
      parts.finish(roller?'Steel drum':'Treaded wheels');
      const axleMesh=root.children.at(-1);
      axleMesh.position.set(end*axle,r,0);
      axles.push(axleMesh);
    }
    const cab=loader?-.59:roller?-.04:-.84,base=loader?1.24:1.01,top=height-.24;
    const half=loader?.694:.557,depth=loader?.626:.512;
    box(0,.735,0,2*axle+.39,.394,width*.97,iron);
    box(cab,base-.118,0,half*2+.166,.249,depth*2+.26,paint);
    cabWindows(T,parts,cab,0,half,depth,base,top-.055,paint);
    const floor=base+.031;
    box(cab,floor-.013,0,half*2-.062,.026,depth*2-.062,iron);
    const seat={x:cab-.246,driver:0,hip:floor+.434,floor,reach:loader?.64:.507,
      top:top-.065,wheelX:.432,wheelY:floor+(roller?.732:.772)};
    operatorSeat(parts,seat);
    box(cab+.42,base+.309,0,.143,.58,.076,iron);
    box(cab+.423,base+.537,0,.177,.157,.329,black);
    box(cab-.069,base+.29,.364,.48,.503,.152,iron);
    rod(cab+.046,base+.527,.364,cab+.087,base+.71,.364,.018,black);
    post(cab+.087,base+.732,.364,.032,.075,orange);
    for(let i=0;i<4;i++)box(cab-.2+.05*i,base+.55,.364,.034,.023,.052,i===2?orange:black);
    box(cab,top,0,2*half+.19,.124,2*depth+.19,black);
    box(cab,top+.064,0,2*half+.1,.056,2*depth+.11,paint);
    post(cab-.23,top+.153,0,.084,.114,0xff8c14);
    for(const s of [-1,1]){
      for(const t of [-1,1])box(cab+t*half,(top+base)/2,s*depth,.087,top-base,.079,black);
      box(cab-.196,(top+base)/2,s*depth,.048,top-base,.066,black);
      box(cab,base+.36,s*depth,half*2,.06,.085,iron);
      box(cab+.16,base+.41,s*(depth+.04),.18,.048,.039,steel);
      box(cab+half+.04,top-.098,s*(depth-.112),.085,.107,.174,white);
      rod(cab+half,top-.256,s*depth,cab+half,top-.215,s*(depth+.185),.022,black);
      box(cab+half,top-.311,s*(depth+.178),.079,.193,.122,iron);
      if(roller)for(const t of [-1,1]){
        box(t*axle,.492,s*.715,.272,.293,.091,iron);
        piece(t*.905,.744,s*.715,.714,.135,.085,paint,1.57+t*.29);
        box(t*.984,1.011,s*.687,1.086,.104,.162,paint);
      }
    }
    // Counterweight, rear work lights and high-visibility chevrons.
    box(-length+.208,1.009,0,.418,.405,width*1.56,iron);
    for(let i=-3;i<=3;i++)box(-length-.007,1.105,i*.124,.02,.127,.098,i%2?yellow:red);
    for(const s of [-1,1])box(-length,.98,s*width*.65,.059,.12,.183,red);
    if(loader){
      box(-2.007,1.345,0,1.536,.739,1.41,paint);
      box(-2.779,1.397,0,.038,.49,1.012,iron);
      for(let i=0;i<6;i++)box(-2.802,1.202+.074*i,0,.019,.022,.98,steel);
      post(-1.627,1.992,-.477,.077,.677,black);
      for(const s of [-1,1]){
        const z=s*.442;
        piece(1.26,1.079,z,2.25,.221,.176,paint,-.568);
        rod(.22,.753,z,.91,.921,z,.097,iron);
        rod(.91,.921,z,1.35,1.027,z,.056,steel);
        for(const [x,y] of [[.32,1.68],[2.17,.491]])solid(disc,x,y,z,.145,.145,.227,iron);
        profile([[1.929,.236],[2.826,.144],[2.425,.793],[1.971,.912]],s*1.063-.047,.094,iron);
      }
      piece(1.96,.572,0,.769,.124,2.13,iron,1.497);
      piece(2.399,.208,0,.899,.098,2.18,iron,-.112);
      box(2.798,.141,0,.118,.069,2.23,steel);
    }else if(roller){
      box(1.054,1.12,0,.95,.297,1.214,paint);
      for(const x of [-1.531,1.531])box(x,.432,0,.061,.099,1.443,steel);
    }else{
      // Open skip, with a sloping front and a dark recessed floor.
      piece(.982,1.079,0,1.564,.127,1.512,iron,.065);
      piece(.055,1.422,0,.944,.099,1.715,yellow,1.892);
      piece(1.786,1.38,0,.703,.088,1.724,yellow,.973);
      for(const s of [-1,1]){
        profile([[-.094,1.87],[.188,1.009],[1.608,.992],[1.998,1.684]],s*.857-.051,.102,yellow);
        piece(.948,1.779,s*.862,2.106,.091,.153,0xf8b92a,-.09);
        for(const x of [.41,1.238])piece(x,1.403,s*.922,.597,.093,.043,0xf9b337,1.34);
      }
    }
    const controls=workControls(T,parts,seat,spec.speed);
    return state=>{
      controls(state);
      for(const a of axles)a.rotation.z=-state.roll;
      axles[1].rotation.y=state.steer*(roller?.21:.36);
    };
  });
}
