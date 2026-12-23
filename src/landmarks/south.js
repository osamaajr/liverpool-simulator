import {lennonCentre} from './lennon-centre.js';
import {brettBuilding} from './grove-garden.js';
import {groveStreet} from './grove-street.js';
import {sydneyJones} from './sydney-jones.js';
import {managementSchool} from './management-school.js';
import {lawSchool} from './law-school.js';
import {southHub} from './south-hub.js';
import {vineCourt} from './vine-court.js';
import {toPts} from '../geom.js';

const sites={
  w917391339:lennonCentre,
  w44724259:sydneyJones,
  w44724280:brettBuilding,
  w47122778:lawSchool,
  w47122781:southHub,
  w85621318:(T,b,p)=>managementSchool(T,b,p,'chatham'),
  w442504077:(T,b,p)=>managementSchool(T,b,p,'extension'),
  w44724315:(T,b,p)=>managementSchool(T,b,p,'main'),
  w193370513:(T,b,p)=>vineCourt(T,b,p,false),
  w193370512:(T,b,p)=>vineCourt(T,b,p,true)
};
export const ids=Object.keys(sites);

export default function south(T,data,buildings){
  const root=new T.Group();
  root.add(groveStreet(T,buildings));
  for(const id of ids){
    const record=data.buildings.find(b=>b.id===id);
    if(record)root.add(sites[id](T,buildings,toPts(record.rings[0])));
  }
  return root;
}
