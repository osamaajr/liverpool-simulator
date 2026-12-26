import {line} from './exterior.js';
import {toPts} from '../geom.js';
import {road,station,centre} from './pembroke-plan.js';

// Street-level corners along the A5047. The OSM extract ends halfway
// along the south terrace. Keep the missing parcels in the same metre
// frame as the shops already in the extract. The slightly recessed glass
// lines leave room for the oversailing cladding and the two bus shelters.
const plots=[
  [596647462,'Pembroke Studios',20.38,[[-286.2,9.08],[-313.04,9.74],[-312.84,36.32],[-280.72,34.22]]],
  [444302622,'Bêkas Cafê',11.63,[[-325.35,9.51],[-331.6,9.54],[-331.2,26],[-324.3,25.2]]],
  [444302619,'Bon Bon and Reeds',12.18,[[-331.6,9.54],[-343.62,9.62],[-344.8,35.8],[-331.2,35.5],[-331.2,26]]],
  [444302618,'Happy Brother Canteen',11.14,[[-343.62,9.62],[-350,9.66],[-350.9,21.7],[-348.5,21.7],[-348.7,27.3],[-351.3,27.4],[-351.3,36.1],[-344.8,35.8]]],
  [444302616,'Subway',11.12,[[-350,9.66],[-357.1,9.72],[-357.8,19.7],[-355.7,19.7],[-356.1,25.4],[-353.7,25.3],[-353.5,21.7],[-350.9,21.7]]],
  [270881018,'Windsor Court',19.46,[[-357.1,9.72],[-398.4,9.65],[-399.6,10.54],[-400.1,16.5],
    [-388,36.1],[-376.7,36.2],[-375.9,27.6],[-364.1,27.5],[-364.8,35.9],[-351.3,36.1],
    [-351.3,27.4],[-351.1,25.3],[-356.1,25.4],[-355.7,19.7],[-357.8,19.7]]],
  [444302609,'Audley House',18.5,[[-364.8,-50.6],[-347.4,-56.8],[-331.6,-66.1],[-362.6,-148.4],[-398.1,-134]]],
  [1040780161,'Milliners Yard',30.3,[[-411.8,-38],[-382,-46.2],[-389.8,-65.9],[-402.4,-60.5],
    [-405.9,-68.4],[-423.1,-107.3],[-408.7,-113.1],[-414.5,-127.6],[-446.1,-114.8]]],
  [444302633,'London Road pavilion',4.56,[[-428.8,-16],[-421.9,-11.9],[-417.4,-13],[-412.6,-20.6],[-419.2,-24.3],[-424.1,-23.2]]],
  [270881035,'Hart Street corner',13.14,[[-432.8,9.7],[-442.9,9.9],[-443.6,17.2],[-433.4,17.1]]],
  [270881017,'Greek Street corner',10.1,[[-422.8,9.7],[-432.8,9.7],[-433.4,17.1],[-429.9,17.1],[-422,24.2],[-412.7,19]]]
];
export const londonIds=['w1178122531','w1013285341',...plots.map(([id])=>'w'+id)];
export const gill=(x,d)=>road(-282.86+x+.264*d,d);
export const moor=(x,d)=>road(-319.63+x+.054*d,d);
export const market=(x,d)=>road(-319.8+x+.159*d,d);
export const londonStops=[
  {u:-349.3,side:-1,from:-367.8,to:-341.92,width:4.48,back:8.29,stand:'F'},
  {u:-375.8,side:-1,from:-385.96,to:-368.3,width:4.88,back:8.36,stand:'E'},
  {u:-391,side:-1,from:-406.7,to:-386.44,width:4.28,back:8.41,stand:'D'},
  {u:-363.5,side:1,from:-374.1,to:-341.92,width:4.61,back:8.02,stand:'Q'},
  {u:-388.9,side:1,from:-400.13,to:-374.47,width:4.41,back:8.09,stand:'R'}
];
export const square=[[-311,-10],[-320,-53],[-347,-54],[-370,-42],[-416,-30],[-411,-5.5],[-311,-5.5]];
export const lawn=[[-409.7,-24.82],[-385.4,-30.33],[-382.84,-14.74],[-393.89,-14.43],[-395.04,-20],[-401.04,-19.9],[-402.51,-14.51],[-409.55,-14.8]];
const world=pts=>pts.map(p=>road(...p));
export const londonMap=[
  [world(square),'#e2dbcb'],[world(lawn),'#89ad85'],
  [world([[-400,-19],[-395.6,-19],[-395.6,-14.4],[-400,-14.4]]),'#85827a'],
  ...londonStops.map(({u,side:s,width:w,back:d})=>
    [world([[u-w/2,d*s],[u+w/2,d*s],[u+w/2,(d-1.46)*s],[u-w/2,(d-1.46)*s]]),'#707e87']),
  ...[-305.8,-330.4].map(u=>[world([[u-1.86,-5.5],[u+1.86,-5.5],[u+1.86,5.5],[u-1.86,5.5]]),'#dfdace'])
];
export function londonPlan(data){
  const buildings=data.buildings.filter(b=>!plots.some(([id])=>b.id==='w'+id));
  for(const [id,name,h,p] of plots)buildings.push({id:'w'+id,name,h,rings:[world(p).flat()]});
  // Cut the short diagonal shop on the corner out of the old square
  // roof outline so the collision, minimap and two facades share it.
  const index=buildings.findIndex(b=>b.id==='w208567245');
  if(index>=0){
    const shops=buildings[index],r=toPts(shops.rings[0]);
    const south=line(r[2],r[1]).xy(2.84,0),west=line(r[2],r[3]).xy(2.21,0);
    buildings[index]={...shops,backdrop:false,rings:[[r[0],r[1],south,west,...r.slice(3)].flat()]};
  }
  const edge=data.edge.flatMap(([x,z])=>x===-209&&z===-266?
    world([[-268,39],[-320,40.8],[-380,40.94],[-405.3,27],[-410,6],[-411,-30],[-372,-41],[-329,-57],[-296,-43],[-260,-35]]):[[x,z]]);
  const paths=[...data.paths];
  for(const [name,w,p] of [
    ['Greek Street',6.3,[[-413.7,0],[-408.8,17.6],[-392.3,46.7],[-359.4,99.6]]],
    ['Marquis Street',5.4,[[-317.6,38.3],[-378.5,40.6],[-392.3,46.7]]],
    ['Stafford Street',6.1,[[-370.3,-39.8],[-385.5,-77.7],[-408.8,-135.6]]]
  ])if(!paths.some(q=>q.name===name))paths.push({k:'road',name,w,p:world(p).flat()});
  // The original texture stopped at the Greek Street junction and
  // stretched its last column over the entire downhill view.
  const t=data.terrain,terrain={...t,x0:t.x0-230,dx:t.dx+230/(t.nx-1)};
  paths.push({k:'road',name:'London Road',w:11,p:[-506.3,-308.9,-531.3,-309.3,-573.7,-309.9,-614.9,-310.8]});
  return {...data,edge,paths,buildings,terrain};
}
export function londonName(u,d){
  if(d>5.5){
    if(Math.abs(u+282.86-.264*d)<5)return 'Lower Gill Street';
    if(Math.abs(u+319.63-.054*d)<5.45)return 'Moor Place';
    if(d>35)return 'Marquis Street';
    if(u< -357)return 'Windsor Court';
    if(u< -324)return 'London Road';
    if(u< -285)return 'Pembroke Studios';
    if(u> -260&&u< -249)return 'The Bullring Bar';
  }
  if(d< -5.5){
    if(u< -315+.159*d)return d< -11||u> -339?'Monument Place':'London Road';
    if(d< -9)return 'Monument Buildings';
  }
  return u< -319.8?'London Road':'Pembroke Place';
}
export function inLondonStreet(x,z){
  if(x> -237||x< -445||z> -209||z< -365)return false;
  const [u,v]=station(x,z),d=v-centre(u);
  return d<42&&d>(u< -309?-58:-22);
}
