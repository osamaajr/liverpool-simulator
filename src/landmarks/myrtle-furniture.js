import {section,myrtleTrees} from './myrtle-plan.js';

const dark=0x272d31,steel=0x899093,pale=0xd0cfc9,white=0xf3eedf,pi=Math.PI;
// OSM ways 1012909424–34 and 1012909437. Do not bridge the short
// breaks here. They are the four dropped-kerb approaches.
const rails=[
  [[320.0,647.4],[320.2,645.2],[320.5,644.2],[321.0,643.4],[321.8,642.7],[322.6,642.2],[323.4,641.9]],
  [[305.1,640.2],[306.0,640.4],[306.8,640.8],[307.6,641.4],[308.3,642.3],[308.8,643.2],[309.0,644.0],[309.1,645.2],[309.0,647.0]],
  [[308.1,659.1],[308.8,650.6]],
  [[318.8,659.4],[319.5,651.5]],
  [[291.8,639.2],[301.6,639.8]],
  [[291.9,630.6],[302.0,631.0]],
  [[305.7,630.9],[306.8,630.6],[307.9,630.0],[308.8,629.2],[309.5,628.4],[310.1,627.5]],
  [[310.9,623.1],[311.5,616.9]],
  [[321.7,623.3],[322.6,614.8]],
  [[324.0,629.7],[323.2,629.3],[322.6,628.7],[322.2,628.2],[322.0,627.6]],
  [[335.2,630.7],[327.7,630.0]],
  [[327.0,641.9],[336.9,642.6]],
];
export function streetFurniture(T,m,mat,{patch,print,run,stripe}){
  const {box,rod,post,solid,local,obstacle,finish}=m;
  const sphere=new T.SphereGeometry(1,12,8);
  function rail(points){
    for(let i=1;i<points.length;i++)run(points[i-1],points[i],w=>{
      const n=Math.ceil(w/1.96);
      for(let j=0;j<=n;j++)box(w*(j/n-.5),.561,0,.049,1.044,.05,steel);
      for(let j=0;j<n*14;j++)box(w*((j+.5)/(n*14)-.5),.573,0,.018,.854,.03,steel);
      for(const y of [.146,1.047])box(0,y,0,w+.042,.04,.057,steel);
      obstacle(0,0,w,.062,1.08);
    });
  }
  for(const points of rails)rail(points);
  function bollard(x,z,c=dark){
    post(x,.484,z,.077,.957,c);
    post(x,.832,z,.079,.076,white);
    post(x,.989,z,.071,.036,c);
    obstacle(x,z,.174,.174,1.015);
  }
  function light(x,z,yaw){
    local(x,z,yaw,()=>{
      post(0,2.029,0,.064,4.03,dark);
      box(0,3.26,-.021,.347,1.17,.26,dark);
      box(0,3.26,.102,.448,1.272,.067,white);
      box(0,3.26,.064,.389,1.208,.292,0x141719);
      for(let i=0;i<3;i++){
        const y=3.625-i*.366;
        solid(sphere,0,y,.219,.127,.127,.037,[0xe94634,0x473724,0x193c36][i]);
        box(0,y+.146,.3,.278,.036,.195,dark);
      }
      box(0,1.199,.076,.187,.348,.118,0xe5ad37);
      box(0,1.204,.125,.154,.293,.065,dark);
      box(0,1.286,.166,.107,.045,.027,0xfaad4a);
      obstacle(0,0,.18,.18,4);
    });
  }
  function crossing(x,z,yaw,w){
    local(x,z,yaw,()=>{
      for(const s of [-1,1]){
        local(0,s*(w+.698),pi/2,()=>print(0,0,1.22,2.92,mat.art.tactile));
        for(let j=-w+.14;j<w;j+=.51)box(s*1.571,.058,j,.136,.006,.109,white);
        box(-s*2.974,.058,-s*w*.492,.226,.006,w*.924,white);
        light(s*1.938,s*(w+.686),s<0?pi/2:-pi/2);
      }
    });
  }
  crossing(303.6,635.5,-.069,3.91);crossing(325.4,635.9,0,4.74);
  crossing(316.4,625.4,-pi/2-.087,4.84);crossing(314.3,649.4,-pi/2-.087,4.84);
  crossing(607.8,658,-1.336,5.56);
  crossing(-212.3,549.27,-.298,4.98);crossing(-225.9,553,-1.881,5.12);
  for(const s of [-1,1]){
    const z=627.03+s*4.31;
    local(175.1,z,pi/2-.073,()=>print(0,0,1.173,2.68,mat.art.tactile));
  }
  // Split zebra outside the Arts Centre, with Belisha beacons on the island.
  local(-39.52,602.63,-.303,()=>{
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)box(0,.049,s*(1.053+1.067*j),3.339,.007,.555,white);
      local(0,s*5.696,pi/2,()=>print(0,0,1.19,3.22,mat.art.tactile));
      for(const d of [0,s*5.29]){
        const x=s*1.96;
        for(let j=0;j<7;j++)post(x,.233+j*.392,d,.066,.395,j%2?white:dark);
        solid(sphere,x,2.894,d,.174,.172,.174,0xffbf34);
        obstacle(x,d,.148,.148,2.9);
      }
    }
    for(const edge of [-4.27,-.45,4.27])for(let i=0;i<9;i++){
      stripe([-2.12-i*1.72,edge+(i%2?.31:-.31)],[-3.84-i*1.72,edge+(i%2?-.31:.31)],.117);
    }
    box(0,.066,0,5.18,.078,.94,pale);
    for(const s of [-1,1])post(2.59*s,.064,0,.47,.079,pale);
  });
  // Raised-table markings beyond Grove Street.
  local(360.2,639.4,-.185,()=>{
    box(0,.042,0,3.865,.027,6.13,0x686568);
    for(const s of [-1,1])patch([[1.67*s,1.07*s],[1.67*s,2.3*s],[.46*s,1.685*s]],.061,mat.paint,white);
  });
  finish('Myrtle Street · signals, zebra and pedestrian approaches',223);
  function lamp(x,z,s,h=7.43){
    post(x,h/2,z,.072,h,steel);
    post(x,.694,z,.113,1.386,0x575d60);
    rod(x,h-.123,z,x,h+.134,z-s*.578,.046,steel);
    box(x,h+.152,z-s*.698,.303,.112,.708,dark);
    box(x,h+.086,z-s*.714,.264,.02,.601,white);
    obstacle(x,z,.19,.19,h);
  }
  for(const x of [-201,-171,-142,-110,-80,-53,-13,11,47,81,108,135,163,199,222,271,299,344,367,393,424,447,471,498,525,560,587]){
    const [,z,n,s]=section(x);
    const side=x>179&&x<312?1:x%3? -1:1;
    lamp(x,z+side*((side<0?n:s)+.476),side,x>453?6.26:7.46);
  }
  for(const x of [455.9,594.7])for(const d of [-1.63,0,1.63])bollard(x,section(x)[1]+d);
  bollard(588.1,623.9);
  // Reception forecourt. Keep the central way through to the courtyard
  // clear of the planters, bollards, cycle stands and directory.
  for(const x of [243.26,245.17,251.42,253.47]){
    const z=section(x)[1]-4.31;
    bollard(x,z,steel);
  }
  for(const [x,z] of [[244,624.97],[252.19,625.32],[252.76,621.8]]){
    local(x,z,-.07,()=>{
      box(0,.449,0,1.124,.836,1.127,0x203657);
      box(0,.876,0,1.183,.099,1.184,0x314b6a);
      box(0,.933,0,1.066,.025,1.072,0x513928);
      for(let i=0;i<6;i++)solid(sphere,.273*Math.cos(i),1.074+.056*(i%3),.269*Math.sin(i),.319,.371,.354,0x89a359,mat.shrub);
      obstacle(0,0,1.176,1.18,1.298);
    });
  }
  // Dark railings along the garden and the campus car park opposite the shops.
  for(const [a,b] of [[0,25],[31,55],[64,92],[96,113],[116,152],[157,169],[255,284],[287,305]]){
    const s=a>250?1:-1;
    const edge=x=>[x,section(x)[1]+s*(s>0?7.85:7.49)];
    run(edge(a),edge(b),w=>{
      box(0,.287,0,w,.562,.34,0x955140,mat.brick);
      box(0,.594,0,w+.04,.098,.417,0xb49883);
      const n=Math.ceil(w/.168);
      for(let i=0;i<=n;i++)box((i/n-.5)*w,1.02,0,.022,.9,.025,dark);
      for(const y of [.7,1.362])box(0,y,0,w,.038,.054,dark);
      obstacle(0,0,w,.39,1.43);
    });
  }
  // Low guardrails beside the zebra. Leave both tactile ramps clear.
  rail([[-52,593.21],[-40.65,596.78]]);
  rail([[-35.45,598.46],[-29.6,600.51]]);
  rail([[-51,604.61],[-44.07,606.81]]);
  for(let i=0;i<6;i++)local(-27.47+i*1.168,598.01+i*.379,-.301,()=>{
    for(const s of [-1,1])rod(0,.042,s*.44,0,.852,s*.44,.034,steel);
    rod(0,.852,-.44,0,.852,.44,.034,steel);
    obstacle(0,0,.087,.946,.866);
  });
  // Street blades, timetable case and bus stop outside the old infirmary.
  local(-105.65,576.12,-.302,()=>{
    post(0,1.54,0,.048,3.075,steel);
    box(0,2.812,0,.713,.505,.084,0xf4cd34);
    box(0,2.751,.046,.691,.342,.03,0xf8f6ee);
    m.label('Bus Stop',0,2.74,.072,.524,.119,dark,false);
    box(0,1.431,.082,.464,.684,.09,0xf0d753);
    box(0,1.431,.136,.387,.616,.024,white);
    for(let i=0;i<12;i++)box(0,1.686-.045*i,.152,.334,.011,.009,steel);
    obstacle(0,0,.16,.162,3.1);
  });
  for(const [x,z,yaw,name] of [[-210.6,547.43,-.3,'MYRTLE STREET'],[63.95,624,3.07,'BEDFORD STREET'],
      [171.76,622.63,-.076,'MYRTLE STREET'],[306.47,628.72,-.08,'GROVE STREET']]){
    local(x,z,yaw,()=>{
      post(0,1.35,0,.045,2.707,steel);
      box(0,2.54,.04,1.386,.291,.067,dark);
      box(0,2.54,.079,1.32,.246,.021,white);
      m.label(name,0,2.54,.102,1.181,.161,dark,false);
      obstacle(0,0,.13,.134,2.72);
    });
  }
  for(const [x,z] of myrtleTrees)obstacle(x,z,.329,.329,3.1);
  finish('Myrtle Street · tree pits, lighting and planted forecourts',155);
}
