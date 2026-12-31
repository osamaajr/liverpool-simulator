import {seats} from './spectator-frame.js';

// Only transitions cross the socket. A seated player can stay still for
// minutes without sending another packet.
const activities={
  seat:'Sitting',jump:'Jumping',fly:'Flying',workout:'Working out',
  basketball:'Basketball',sprint:'100 m sprint',tableTennis:'Table tennis',
  padel:'Padel',volleyball:'Volleyball'
};
export function sampleActivity({activity,ground,flying}){
  if(flying)return 'fly';
  if(!activity)return ground===false?'jump':null;
  if(seats.includes(activity))return 'seat';
  return Object.hasOwn(activities,activity)?activity:null;
}

export function guestActivity({seat,ride,action}){
  if(seat)return 'Passenger';
  if(ride){
    const [model]=ride;
    if(model==='race')return 'Racing';
    if(model==='bike'||model==='scooter'||model==='motorbike'||model==='scrambler'||model==='moped')return 'Riding · '+model;
    return 'Driving · '+model;
  }
  return Object.hasOwn(activities,action)?activities[action]:'';
}
