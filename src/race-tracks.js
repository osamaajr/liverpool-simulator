// Local campus metres. Keep the starting grid on a straight, away from
// crossings. Named junctions provide both turn calls and mandatory gates.
const hill=[[50.8,50.9],[112.9,45.7],[267.2,29.8],[355.6,26.5]];
const grove=[[353.6,62.5],[356.6,149.8],[352.8,199.4]];
const oxford=[[338.2,376],[216.2,365.3],[142.8,359.5],[-99.9,336.6]];
const pleasant=[[-97.2,317.6],[-92.6,306.5],[-68.3,280.2],[-51.7,257],[-30.6,221.5],
  [-9.9,191.3],[16,148],[46.43,94.2],[49.85,84.4],[52.1,74]];
const victoria=[[-158.6,76.9],[-46.7,62.2],[-9.7,58.3],[30.4,52.8]];
const newton=[[-189.3,1.8],[-191.5,-17.2],[-207.7,-122.5],[-216.7,-204.4],[-222.8,-245]];
// Stay south of the Daulby refuges and north of the split at Low Hill.
const pembroke=[[-224.45,-262.4],[-123.1,-251.3],[-98,-246.2],[-78,-243.6],[-54,-241],
  [7.7,-234.8],[33,-232],[46.6,-230.5],[72.5,-226.4],[88.8,-222],[120.9,-210.7],[143.4,-201.5]];
const derby=[[208.1,-176.1],[251.4,-160.7],[293.3,-143.8],[331.1,-130.2],[350,-127.3]];
const southbound=[[375,-124,'Grove Street'],[374.2,-76.8],[367.6,-.4],[366.5,26]];
const turn=(point,name)=>[...point,name];
const reverse=list=>list.slice().reverse();
const sprintEnd=[-47,62.2];
const circuits=[
  {id:'grove',name:'Grove Sprint',finish:'Victoria Gallery',start:'Myrtle Street',points:[
    [185,627.7],[315.4,636,'Grove Street'],oxford[0],...reverse(grove),
    turn(hill[3],'Brownlow Hill'),...reverse(hill.slice(0,3)),[30.4,52.8],[-9.7,58.3],sprintEnd]},
  {id:'cathedral',name:'Cathedral Circuit',start:'Brownlow Hill',points:[
    hill[1],hill[2],turn(hill[3],'Grove Street'),...grove,turn(oxford[0],'Oxford Street'),
    ...oxford.slice(1,3),turn(oxford[3],'Mount Pleasant'),...pleasant,turn(hill[0],'Brownlow Hill'),hill[1]]},
  {id:'pembroke',name:'Pembroke Loop',start:'Pembroke Place',points:[
    ...pembroke.slice(6),...derby,...southbound.slice(0,-1),turn(southbound.at(-1),'Brownlow Hill'),
    hill[3],...reverse(hill.slice(0,3)),...reverse(victoria),[-176.5,79.5,'Great Newton Street'],
    ...newton,turn(pembroke[0],'Pembroke Place'),...pembroke.slice(1,7)]},
  {id:'tour',name:'Grand Tour',start:'Oxford Street',points:[
    oxford[1],turn(oxford[0],'Grove Street'),...reverse(grove),hill[3],[364.2,-90.4],
    [366,-124,'West Derby Street'],...reverse(derby),...reverse(pembroke.slice(1)),
    turn(pembroke[0],'Great Newton Street'),...reverse(newton),[-176.5,79.5,'Brownlow Hill'],
    ...victoria,turn(hill[0],'Mount Pleasant'),...reverse(pleasant),turn(oxford[3],'Oxford Street'),
    oxford[2],oxford[1]]}
];

const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const angle=(a,b)=>Math.atan2(a[0]-b[0],a[1]-b[1]);

// Round junctions with a quadratic arc, then sample by distance so that
// speed, the minimap, braking and the centre of each gate all agree.
function compile({points,...info}){
  const line=[points[0]],chain=[0],turns=[];
  const add=p=>{
    chain.push(chain.at(-1)+distance(line.at(-1),p));
    line.push(p);
  };
  for(let i=1;i<points.length-1;i++){
    const a=points[i-1],b=points[i],c=points[i+1];
    const r=Math.min(b[2]?13:8,distance(a,b)*.48,distance(b,c)*.48);
    const from=blend(b,a,r/distance(a,b)),to=blend(b,c,r/distance(b,c));
    for(let j=0;j<=12;j++){
      const t=j/12;
      add(blend(blend(from,b,t),blend(b,to,t),t));
      if(j===6&&b[2])turns.push({at:chain.at(-1),street:b[2],left:Math.sin(angle(b,c)-angle(a,b))>0});
    }
  }
  add(points.at(-1));
  const length=chain.at(-1);
  function point(s){
    let lo=0,hi=chain.length-1;
    while(hi>lo+1){
      const mid=(hi+lo)>>1;
      if(s<chain[mid])hi=mid;
      else lo=mid;
    }
    return blend(line[lo],line[hi],(s-chain[lo])/(chain[hi]-chain[lo]));
  }
  function pose(s,offset=0){
    const [x,z]=point(s),yaw=angle(point(s-1.5),point(s+1.5));
    return {x:x+Math.cos(yaw)*offset,z:z-Math.sin(yaw)*offset,yaw};
  }
  const gates=[];
  let last=0;
  for(const end of [...turns.map(t=>t.at+16),length]){
    const count=Math.ceil((end-last)/75);
    for(let i=1;i<=count;i++){
      const s=last+(end-last)*i/count;
      gates.push({...pose(s),s});
    }
    last=end;
  }
  // One lookup per metre. Limit cornering speed by curvature and propagate
  // braking distances back along the preceding straight.
  const speeds=new Float32Array(Math.ceil(length)+1);
  const samples=[];
  for(let i=speeds.length-1;i>=0;i--){
    const curve=Math.abs(Math.sin(pose(i+3).yaw-pose(i-3).yaw))/6;
    speeds[i]=Math.min(22,Math.sqrt(9/curve),Math.sqrt((speeds[i+1]??22)**2+18));
    samples[i]=point(i);
  }
  return {...info,length,turns,gates,pose,samples,speeds};
}
export const tracks=circuits.map(compile);
