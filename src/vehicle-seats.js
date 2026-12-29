// This module runs on the Worker too. Unlisted models, construction
// machines, two-wheelers and private race loans have no shared seats.
const pairs=new Set(['sports coupé','roadster','rally hatch','classic GT',
  'track car','speedster','pickup','campus cart','van','panel van','lorry']);
const saloons=new Set(['car','taxi','luxury saloon','luxury SUV','estate',
  'off-roader','camper van','police car','paramedic SUV']);

// Rows face +X with +Z to the right. The single-decker has a raised
// section at the rear. The double-decker leaves room for the stairs.
export function* busRows(side){
  for(const [start,rows,floor] of [[-4.592,2,1.066],[-2.411,side<0?4:6,.416]]){
    for(let i=0;i<rows;i++)yield {x:start+i*.818,z:side*.769,floor,spacing:.217};
  }
}

export function* deckRows(side,upper){
  const floor=upper?2.265:.318;
  for(let i=0;i<(upper?12:6);i++){
    const x=upper?-4.742+i*.815:-2.287+i*.813;
    if(side>0&&(upper?x>1.36&&x<3.881:x>1.256))continue;
    yield {x,z:side*.736,floor,spacing:.208};
  }
}

function busPlaces(double){
  const rows=[];
  for(const side of [-1,1]){
    if(double)rows.push(...deckRows(side,false),...deckRows(side,true));
    else rows.push(...busRows(side));
  }
  // Fill the front window seats first. Avoid putting two strangers
  // shoulder to shoulder while an empty bench is available.
  rows.sort((a,b)=>a.floor-b.floor||b.x-a.x);
  const seats=[];
  for(const place of [1,-1])for(const {x,z,floor,spacing} of rows){
    seats.push({
      right:z+Math.sign(z)*place*spacing,
      forward:x+(double?.09:-.04),
      hip:floor+(double?.49:.54),top:double?(floor<1?2.063:4.038):2.683
    });
  }
  return seats;
}

const buses=new Map([['bus',busPlaces(false)],['double-decker',busPlaces(true)]]);

export function passengerSeats(model){
  return saloons.has(model)?4:pairs.has(model)?1:buses.get(model)?.length??0;
}

// Seat numbers start at one. Convert vehicle coordinates to the driver's
// world-facing root (+X right, -Z forward) only once when a rider boards.
export function passengerSeat(ride,seat){
  const model=ride?.name??ride?.kind;
  if(!Number.isInteger(seat)||seat<1||seat>passengerSeats(model))return null;
  const cab=ride.cabin;
  if(!cab)return null;
  const bus=buses.get(model)?.[seat-1];
  const rear=seat>1&&!bus;
  if(rear&&cab.rearSeat==null)return null;
  // Rear seats in car-cabin.js share one bench and three headrests.
  const x=bus?.right??(rear?[-.476,.476,0][seat-2]:-cab.driver);
  const forward=bus?.forward??(rear?cab.rearSeat:cab.x??0);
  const hip=bus?.hip??(cab.hip-(rear?.035:0));
  const top=bus?.top??cab.top;
  // Rest hands in the lap and tuck feet back to clear the next row.
  const cabin={hip,top,wheelX:.268,wheelY:hip+.125,ankle:Math.max(.296,hip-.305),
    reach:rear||bus ? .419 : .535};
  return {x,y:.046,z:-forward,cabin};
}
