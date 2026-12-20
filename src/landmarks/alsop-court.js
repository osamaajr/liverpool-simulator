// Viewed from Peach Street, the bridge has a solid fascia. The ribbon of
// windows faces University Square on the opposite side.
export function bridgeDetails(T,{solid,box},{canvas,texture}){
  const g=canvas(1536,384);
  g.fillStyle='#173079';g.fillRect(0,0,1536,384);
  for(const [x,c] of [[350,'#563a99'],[250,'#cc256e'],[160,'#872884']]){
    g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.lineTo(x,0);
    g.lineTo(x-118,384);g.lineTo(0,384);g.fill();
  }
  g.lineWidth=4;g.strokeStyle=g.fillStyle='white';
  g.font='bold 33px Arial';
  ['EXPLORE','CONNECT','APPLY'].forEach((word,i)=>{
    g.strokeRect(62,65+i*88,196,69);g.fillText(word,79,111+i*88);
  });
  g.font='bold 57px Arial';g.fillText('www.liverpool.ac.uk/careers',321,219,786);
  // Stylised student group on the right of the careers campaign.
  for(const [x,y,skin,hair] of [[1212,116,'#975a40','#221a25'],[1441,114,'#edb593','#693729'],[1321,149,'#cb8459','#382425']]){
    const oval=(u,v,w,h,c)=>{
      g.fillStyle=c;g.beginPath();g.ellipse(u,v,w,h,0,0,Math.PI*2);g.fill();
    };
    oval(x,y,62,73,hair);oval(x,y+11,47,61,skin);oval(x-11,y-40,48,23,hair);
    for(const s of [-1,1])oval(x+s*18,y+7,4,5,hair);
    oval(x,y+37,13,4,'#fff3e0');
    g.fillStyle=skin;g.fillRect(x-21,y+49,42,50);
    oval(x,y+250,103,166,x===1321?'#5644aa':'#373993');
    g.fillStyle='white';g.font='bold 16px Arial';g.fillText('LIVERPOOL',x-44,y+163);
  }
  const board=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  box(14.6,5.87,.045,12.84,3.23,.09,0x293044);
  solid(new T.PlaneGeometry(),14.6,5.87,.098,12.77,3.18,1,0xffffff,board,[0,0,1,1]);
  for(const x of [8.96,14.6,20.18]){
    box(x,8.52,.36,.072,.093,.75,iron);
    box(x,8.44,.72,.54,.17,.19,iron);
    box(x,8.347,.72,.46,.02,.16,0xfff9df);
  }
}

const iron=0x292b31;
export function court(T,model,materials,low){
  const {box,obstacle,local,rod,solid,ellipse}=model;
  const strip=new T.BoxGeometry(),light=new T.MeshBasicMaterial({vertexColors:true});
  const colours=[0xff709e,0xff8c63,0xffc46c,0xf599fa,0xbb8aff,0x9481ff];
  for(let i=0;i<12;i++){
    const d=8.1+i*.56;
    box(32.9,3.276,-d,15.58,.05,.128,iron);
    solid(strip,32.9,3.244,-d,15.49,.021,.081,colours[i%6],light);
  }
  for(const x of [25.25,40.55]){
    box(x,1.39,-14.55,.5,3.87,.61,0x464549);
    obstacle(x,-14.55,.5,.61,3.32,low);
  }
  // Projecting portrait medallion above the upper pub walk.
  box(28.13,3.87,-30.24,1.59,.084,.088,iron);
  rod(27.35,3.31,-30.24,28.38,3.88,-30.24,.04,iron);
  for(const x of [28.26,28.68])rod(x,3.87,-30.24,x,3.6,-30.24,.019,iron);
  solid(new T.CylinderGeometry(1,1,1,32).rotateX(Math.PI/2),28.47,3.17,-30.24,.51,.51,.118,iron);
  box(28.47,2.65,-30.24,.13,.3,.041,iron);
  for(const s of [-1,1])local(28.47,-30.24,s>0?0:Math.PI,()=>{
    ellipse(0,3.17,.069,.456,.456,0xc7a360);
    const disc=new T.CircleGeometry(1,24);
    solid(disc,0,3.013,.075,.285,.175,1,0xb6945b);
    solid(disc,0,3.27,.077,.167,.225,1,0xedd9a4);
    solid(disc,0,3.18,.081,.155,.147,1,0x9e763f);
    solid(disc,0,3.24,.085,.077,.031,1,iron);
    box(0,2.57,.009,.85,.18,.088,iron);
    box(0,2.57,.061,.78,.122,.02,0xefe6cc);
    model.label('THE AUGUSTUS JOHN',0,2.57,.079,.71,.084,iron,false);
  });
  terrace(model,materials,low);
  serviceCourt(T,model,materials,low);
}

// Along the Maths side of the passage. Stagger the circles slightly to keep
// the diagonal from the umbrellas to Peach Street clear of the last bench.
export const bridgeTables=[[37.38,2.56],[37.94,6.68],[38.34,10.8]];
function roundTable({local,post,sit,box,rod,slab,obstacle,contact}){
  const wood=[0xa5653e,0xbd8352,0xb6794a,0xc18c59,0xac7044];
  const radius=.86,spacing=2*radius/15;
  post(0,.053,0,.32,.064,iron);
  post(0,.394,0,.112,.652,iron);
  post(0,.718,0,.846,.066,iron);
  // Cut the ends of each tabletop plank along the same circular rim.
  for(let i=0;i<15;i++){
    const edge=side=>Array.from({length:6},(_,j)=>{
      const z=-radius+spacing*i+.004+(side>0?j:5-j)*(spacing-.008)/5;
      return [side*Math.sqrt(radius*radius-z*z),z];
    });
    slab([...edge(1),...edge(-1)],.798,.052,wood[i%5]);
  }
  post(0,.8,0,.053,.01,iron);
  post(0,.807,0,.036,.006,0x989b97);
  // Approximate the circular collision boundary with overlapping chords.
  for(let i=0;i<6;i++)local(0,0,i*Math.PI/6,()=>obstacle(0,0,1.66,.447,.798));
  // Four curved two-person seats with open ends, steel rails and feet.
  for(let i=0;i<4;i++)local(0,0,i*Math.PI/2,()=>{
    for(const s of [-1,1])local(0,0,s*.348,()=>{
      post(0,.05,1.245,.124,.058,iron);
      post(0,.238,1.245,.058,.354,iron);
      box(0,.372,1.245,.08,.072,.43,iron);
      rod(0,.12,1.245,0,.12,.086,.042,iron);
      contact(0,.027,1.152,.24,.295);
    });
    for(let j=-5;j<=5;j++)local(0,0,j*.099,()=>{
      for(const r of [1.09,1.4])box(0,.41,r,r*.103,.062,.052,iron);
      // The wider outside edge leaves a small, even gap between slats.
      slab([[-.046,1.024],[.046,1.024],[.068,1.466],[-.068,1.466]],.493,.055,wood[(j+5+i)%5]);
      if(j%2===0)for(const r of [1.09,1.4])post(0,.494,r,.009,.004,0x635548);
    });
    for(const a of [-.36,0,.36])local(0,0,a,()=>obstacle(0,1.235,.45,.457,.493));
    for(const a of [-.28,.28])local(0,0,a,()=>sit(0,.493,1.245,0,0,'table'));
  });
}

export function terrace(model,{timber},low){
  const {local,post,sit,box,rod,obstacle}=model;
  for(const [x,d] of bridgeTables)local(x,-d,0,()=>roundTable(model));
  // Long axes follow the pub. The two banks leave the stair landing free.
  for(const [x,depths] of [[31.35,[24.7,27.1,29.48]],[34.38,[26.4,29.15,31.72,34.29]],
    [37.2,[27.9,30.6,33.1]],[33.85,[37.85,40.35]],[36.48,[37.85,40.35]],[39.12,[37.85,40.35]]]){
    for(const d of depths)local(x,-d,Math.PI/2,()=>{
      for(let i=-2;i<=2;i++)box(0,low+.805,i*.144,2.03,.071,.138,0xa47151,timber);
      for(const s of [-1,1]){
        for(const offset of [-.08,.08])box(0,low+.479,s*.747+offset,2.03,.074,.153,0xa77351,timber);
        box(s*.71,low+.38,0,.115,.115,1.74,0x745039);
        for(const k of [-1,1])rod(s*.71,low+.04,k*.728,s*.71,low+.767,k*.17,.082,0x694834);
      }
      obstacle(0,0,2.04,1.8,low+.83,low);
      for(const s of [-1,1])sit(0,low+.516,s*.747,2.02,s>0?0:Math.PI,'table');
    });
  }
  for(const [x,d] of [[31,22.68],[33.8,24.18],[36.4,25.61],[38.9,27.5],[39.23,30.4],[39.69,33.35],[40.76,37.38],[40.85,40.53]]){
    post(x,low+.351,-d,.385,.662,0x697173);
    post(x,low+.67,-d,.409,.09,0xabb3b4);
    post(x,low+.719,-d,.36,.029,0x44352c);
    for(let i=0;i<35;i++){
      const a=i*2.4,r=.13+i*.011;
      rod(x,low+.71,-d,x+r*Math.cos(a),low+1.63-r*1.34,-d+r*Math.sin(a),.029,
        [0x56682e,0x829c3c,0x824536,0x456038][i%4]);
    }
    obstacle(x,-d,.78,.78,low+.73,low);
  }
}

// The roof gap beside Maths is a service lane. The brick screen and hedge
// begin behind Alsop, separating the lower terrace from the gated yard.
function serviceCourt(T,{local,box,slab,solid,obstacle,rod},{brick,shrub,canvas,texture},low){
  const g=canvas(512,1024);
  g.fillStyle='#67666a';g.fillRect(0,0,512,1024);
  g.strokeStyle=g.fillStyle='#efbe57';g.lineWidth=8;
  g.strokeRect(14,14,484,996);
  g.beginPath();g.rect(14,14,484,996);g.clip();
  for(let i=-512;i<1536;i+=151){
    g.beginPath();g.moveTo(0,i);g.lineTo(512,i+512);g.moveTo(0,i);g.lineTo(512,i-512);g.stroke();
  }
  g.fillStyle='#67666a';g.fillRect(32,457,448,110);
  g.fillStyle='#efbe57';g.font='bold 69px Arial';g.fillText('NO PARKING',47,537,418);
  const hatch=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  solid(new T.PlaneGeometry(5.65,12.74).rotateX(-Math.PI/2),50.44,.054,-7.71,1,1,1,0xffffff,hatch,[0,0,1,1]);
  slab([[47.16,-.48],[53.48,-.48],[53.78,-12.15],[60.6,-12.15],
    [60.6,-34],[56,-34],[56,-44],[51.58,-44],[51.58,-14.23],[47.5,-14.23]],.042,.08,0x67666a);
  for(let i=0;i<7;i++){
    const d=13.45+i*3.22;
    box(58.1,.057,-d,4.81,.013,.098,0xebb54d);
    if(i<6)box(55.73,.057,-d-1.61,.1,.013,3.22,0xebb54d);
  }
  for(const [x,d,w,l] of [[47.14,24.07,.33,18.86],[49.35,33.46,4.74,.33],[51.55,24.07,.33,18.86],[49.35,14.81,4.74,.33]]){
    box(x,.86,-d,w,2.91,l,0x61463c,brick);
    box(x,2.33,-d,w+.095,.105,l+.095,0xa59c8b);
    obstacle(x,-d,w,l,2.38,low);
  }
  for(const x of [51.75,55.78]){
    box(x,1.14,-33.48,.19,2.28,.19,iron);
    for(const y of [.24,1.92])box((x+53.765)/2,y,-33.48,2.015,.088,.095,iron);
    rod(x,.24,-33.48,53.765,1.92,-33.48,.045,iron);
  }
  for(let i=0;i<30;i++)box(51.89+i*.129,1.1,-33.48,.045,2.05,.05,iron);
  obstacle(53.77,-33.48,4.2,.19,2.28);
  for(const [d,c] of [[19,0x2266a4],[20.6,iron]]){
    box(49.14,.71,-d,.93,1.19,1.37,c);box(49.14,1.34,-d,1.03,.13,1.45,iron);
  }
  const bush=new T.IcosahedronGeometry(1,1);
  function hedge(x,d,r,h){
    solid(bush,x,low+.63,-d,r,h,r,0x618237,shrub);
  }
  box(46.29,low+.24,-24.62,1.31,.48,17.94,0x715441,brick);
  for(let i=0;i<27;i++)hedge(46.26,16.14+i*.65,.77,.93+.09*Math.cos(i));
  obstacle(46.28,-24.62,1.46,17.94,1.12,low);
  const bed=[[48,-33.67],[45.26,-39.45],[52.65,-41.45],[52.56,-36.87]];
  slab(bed,.34,1,0x6c5044);slab(bed,.41,.07,0xa8a18f);
  // Use a trace of the actual curb for collision at the tapered end.
  for(let i=0;i<bed.length;i++){
    const [x,z]=bed[i],[u,v]=bed[(i+1)%bed.length];
    local((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),()=>{
      obstacle(0,0,Math.hypot(u-x,v-z),.1,.41,low);
    });
  }
  for(let i=0;i<8;i++){
    const x=46.15+i*.84,d=39.15+.24*i;
    const n=Math.min(7,1+2*i,10-i);
    for(let j=0;j<n;j++)hedge(x,d-.75*j,.72,1.21+.12*Math.cos(i+j));
    obstacle(x,-d+.375*(n-1),.86,.75*n,1.35,low);
  }
}
