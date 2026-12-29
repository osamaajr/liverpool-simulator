// Each key is one existing arrival. Use explicit aliases here so that a
// route description mentioning a neighbouring building can never match it.
const featured=[
  ['The Quadrangle','quad'],
  ['Harold Cohen Library','HCL'],
  ['Sydney Jones Library','SJL','Sidney Jones','Chapters Café'],
  ['Guild of Students','guild','students union','student union','Mountford Hall','The Sphinx','Union Brew'],
  ['Sports and Fitness Centre','sports centre','sport liverpool','gym','swimming pool'],
  ['502 Teaching Hub','502','teaching hub 502'],
  ['Central Teaching Hub','CTH'],
  ['Abercromby Square','Abercrombie Square'],
  ['School of Architecture','LSA','architecture'],
  ['School of Medicine','medicine'],
  ['Law and Social Justice','SLSJ','law','law school','school of law'],
  ['Management School','ULMS','management','business school'],
  ['Royal Liverpool Hospital','royal liverpool university hospital','RLUH'],
  ['International College','UoLIC','Liverpool International College','Liverpool College','Kaplan International College'],
  ['Crown Place','halls','accommodation'],
  ['Vine Court','halls','accommodation']
];

const searchable=[
  ['Victoria Building','Victoria Gallery and Museum','VGM','clock tower'],
  ['Waterhouse Buildings','waterhouse','Royal Infirmary'],
  ['Harrison Hughes','engineering','Harrison Hughes Building','238'],
  ['Mechanical Engineering','234'],
  ['Electrical Engineering','EEE','electrical engineering and electronics','electronics','235'],
  ['Ashton Building','computer science','computer science department','CS'],
  ['George Holt Building'],
  ['Brodie Tower','Brodie Building','233'],
  ['Walker Building','237'],
  ['Hartley Building'],
  ['Derby Building'],
  ['Foresight Centre'],
  ['Digital Innovation Facility','DIF','817'],
  ['Sherrington Lecture Theatres','Sherrington Building','SLT','311b'],
  ['School of Dentistry','dentistry','dental school'],
  ['Liverpool Dental Hospital'],
  ['School of Veterinary Science','vet school','veterinary school','vet science','401'],
  ['University Veterinary Practice','UVP','small animal practice'],
  ['Liverpool School of Tropical Medicine','LSTM'],
  ['Clatterbridge Cancer Centre'],
  ['Liverpool Bio Innovation Hub','bio hub'],
  ['Ronald Ross Building'],
  ['William Henry Duncan Building'],
  ['Life Sciences','Life Sciences Building','215'],
  ['Biosciences Building','bio sciences','216'],
  ['Physiology'],
  ['Whelan Building'],
  ['School of Physical Sciences','student support'],
  ['Oliver Lodge Building','physics','208'],
  ['Mathematics & Oceanography','maths','math','mathematics','mathematical sciences','206'],
  ['National Oceanography Centre','NOC','Joseph Proudman Building'],
  ['Robert Robinson & Donnan Laboratories','chemistry','Robert Robinson Building','213'],
  ['Materials Innovation Factory','MIF','materials science','807'],
  ['Central Teaching Labs','CTL','central teaching laboratories'],
  ['Chadwick Building','Chadwick','Chadwick Lecture Theatres'],
  ['Chadwick Tower','Muspratt'],
  ['Stephenson Institute','renewable energy'],
  ['Surface Science Research Centre','210'],
  ['Jane Herdman Building','geology'],
  ['Earth Sciences','earth ocean and ecological sciences'],
  ['Alsop Building','student services'],
  ['Foundation Building','career studio','careers'],
  ['IT Services','computing services'],
  ['University Square','uni square'],
  ['Cathedral Steps','cathedral'],
  ['The Spine'],
  ['Yoko Ono Lennon Centre','Tung Auditorium'],
  ['School of the Arts','arts'],
  ['School of Music','music','82 Bedford Street South'],
  ['University of Liverpool Maths School','ULMaS','maths school','Sir Alastair Pilkington'],
  ['South Campus Teaching Hub','SCTH'],
  ['Roxby Building','geography'],
  ['Eleanor Rathbone Building','psychology'],
  ['Gordon Stephenson Building','planning'],
  ['Rendall Building','432'],
  ['Chatham Building'],
  ['Garstang Museum','archaeology'],
  ['Dover Court','halls','accommodation'],
  ['Kaplan Living','halls','accommodation'],
  ['Mulberry Court','halls','accommodation'],
  // One shortcut for each playable activity, only when searched for.
  ['Table tennis','ping pong','pingpong'],
  ['Padel courts','padel','paddle'],
  ['Outdoor gym','calisthenics'],
  ['Container gym','weights','boxing'],
  ['Basketball and table tennis','hoops'],
  ['Beach Volleyball Court','volleyball']
];

function normalize(text){
  return text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'')
    .replace(/[.’']/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim()
    .replace(/^university of liverpool /,'').replace(/^(?:department|dept) of /,'').replace(/\blibraries\b/g,'library');
}

// Display the place people are looking for, including when the journey
// uses an arrival originally shared by two sports.
const titles=new Map([
  ['Cathedral Steps','Metropolitan Cathedral'],
  ['Basketball and table tennis','Basketball'],
  ['Harrison Hughes','School of Engineering']
]);
export const directory=[...featured,...searchable].map(([stop,...aliases])=>{
  const name=titles.get(stop)??stop;
  return {name,stop,terms:[name,...aliases].map(normalize)};
});
const overview=directory.slice(0,featured.length);
export const resultLimit=5;

export function searchCampus(text){
  const q=normalize(text);
  if(!text.trim())return overview;
  if(!q)return [];
  const words=q.split(' '),matches=[],exact=[];
  for(const entry of directory){
    if(entry.terms.includes(q)){exact.push(entry);continue}
    let rank=Infinity;
    for(const term of entry.terms){
      if(term.startsWith(q))rank=0;
      else if(term.includes(' '+q))rank=Math.min(rank,1);
      else if(words.length>1&&words.every(w=>term.split(' ').some(t=>t.startsWith(w))))rank=Math.min(rank,2);
    }
    if(Number.isFinite(rank))matches.push({entry,rank});
  }
  if(exact.length)return exact.slice(0,resultLimit);
  return matches.sort((a,b)=>a.rank-b.rank).slice(0,resultLimit).map(m=>m.entry);
}
