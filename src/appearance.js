// The save file contains only validated style identifiers, sRGB colours and proportions.
export const options={
  hair:['Curls','Ponytail','Coils','Fade','Waves','Cornrows','Pixie','Quiff','Bob','Locs','Straight','Bun',
    'Afro','Curtains','Braids','Twin puffs','Parted','Twists','Space buns','High top','Fringe','Mullet','Buzz cut','Bald',
    'Long curls'],
  headwear:['None','Beanie','Cap','Bucket hat','Beret','Hijab','Turban'],
  face:['Oval','Round','Angular','Long'],
  brows:['Soft','Arched','Straight','Bold'],
  nose:['Small','Straight','Wide'],
  beard:['None','Moustache','Goatee','Beard','Chin strap','Van Dyke'],
  glasses:['None','Round','Square','Shades','Aviators','Hexagonal'],
  earrings:['None','Studs','Hoops','Drops'],
  wrist:['None','Watch','Bangles','Sport band'],
  jacket:['Varsity','Zip jacket','Hoodie','Cardigan','Rugby','Puffer','T-shirt','Sweatshirt','Polo',
    'Denim','Roll neck','Track top','Breton','Football','Overshirt'],
  pants:['Straight','Relaxed','Joggers','Shorts','Flares','Turn-ups'],
  bag:['None','Rucksack','Satchel'],
  shoes:['Trainers','High tops','Boots','Loafers','Runners','Skate shoes']
};
export const contrastTops=['Varsity','Zip jacket','Cardigan','Rugby','Puffer','Denim','Track top','Breton','Football','Overshirt'];
export const ranges={height:[90,110],build:[80,140],shoulders:[88,112]};
export const colours={
  skin:['#ffe1cb','#f9c9ad','#efb28e','#df9975','#ce9064','#ba7652','#ab6844','#935638','#804732','#6e3d2e','#592f25','#44251e','#321e1a'],
  hairColour:['#17151c','#2c1d1b','#51241e','#7c472d','#b44f2a','#b6834b','#efc679','#f6e1bc','#8b8583','#e3e1dc','#862e52','#936bca','#327f88'],
  eyes:['#241811','#513524','#8a5c33','#657242','#297761','#386997','#71869c','#785594'],
  fabric:['#22375d','#9c2645','#1a5649','#22252c','#7466aa','#a6c7de','#d06f54','#edb647','#f3e6d1','#966349','#cb779f','#387397','#96ae80'],
  denim:['#394d67','#53728b','#84a7bd','#22232a','#686a73','#e2d3b8','#6a513e','#50593d','#562633'],
  metal:['#191c27','#6f3926','#d49a49','#c2c9d3','#b1344d','#4d6692','#fff7e2','#5a4460']
};
const basic={
  height:100,build:100,shoulders:100,skin:'#ba7652',face:'Angular',nose:'Straight',brows:'Bold',
  eyes:'#513524',freckles:false,hair:'Curls',hairColour:'#2c1d1b',beard:'None',
  highlights:false,streakColour:'#efc679',matchBeard:true,beardColour:'#2c1d1b',
  wrist:'None',metal:'#d49a49',socks:'#f3e6d1',shoeTrim:'#22375d',
  headwear:'None',hatColour:'#22375d',glasses:'None',frames:'#191c27',earrings:'None',
  jacket:'Varsity',top:'#22375d',sleeves:'#f4e9d1',pants:'Straight',bottom:'#394d67',
  shoes:'Trainers',shoeColour:'#e5decf',bag:'Rucksack',bagColour:'#d48b30'
};
const presets=[
  ['Frankie','#efb79d',{hair:'Ponytail',skin:'#df9975',height:97,build:92,face:'Oval',brows:'Soft',nose:'Small',
    hairColour:'#51241e',earrings:'Hoops',jacket:'Zip jacket',top:'#9c2645',bottom:'#53728b',bag:'Satchel',bagColour:'#f1d4a0'}],
  ['Alex','#94bce2',{}],
  ['Sage','#b6d4bb',{skin:'#592f25',hair:'Coils',hairColour:'#17151c',face:'Round',brows:'Arched',nose:'Wide',glasses:'Round',
    frames:'#d49a49',earrings:'Hoops',top:'#1a5649',jacket:'Hoodie',bag:'None',pants:'Relaxed',bottom:'#e2d3b8',build:109}],
  ['Noor','#c8b5df',{skin:'#ce9064',face:'Oval',nose:'Small',brows:'Arched',headwear:'Hijab',hatColour:'#7466aa',
    jacket:'Sweatshirt',top:'#f3e6d1',bottom:'#22232a',shoes:'High tops',bagColour:'#6a513e',height:94,build:105}],
  ['Kai','#efcc86',{skin:'#efb28e',hair:'Parted',hairColour:'#17151c',face:'Long',brows:'Straight',glasses:'Square',
    jacket:'T-shirt',top:'#387397',pants:'Joggers',shoes:'High tops',shoeColour:'#22252c',bag:'None',height:104,build:91}],
  ['Rory','#a5d3d3',{skin:'#ffe1cb',hair:'Bob',hairColour:'#b44f2a',eyes:'#297761',face:'Round',brows:'Soft',freckles:true,
    jacket:'Polo',top:'#22375d',bag:'Satchel',bagColour:'#966349',height:95,build:119,earrings:'Studs'}],
  ['Ari','#e7a4aa',{skin:'#935638',hair:'Quiff',hatColour:'#1a5649',face:'Long',beard:'Beard',nose:'Wide',
    jacket:'Polo',top:'#f3e6d1',height:107,build:114,bag:'None',shoes:'Boots',shoeColour:'#6a513e'}],
  ['Jules','#92bdd1',{skin:'#804732',hair:'Locs',hairColour:'#17151c',brows:'Straight',nose:'Wide',earrings:'Studs',
    height:102,jacket:'Zip jacket',top:'#edb647',sleeves:'#22375d',bottom:'#22232a',pants:'Joggers',bagColour:'#1a5649'}],
  ['Sam','#dfc1a1',{skin:'#f9c9ad',hair:'Straight',hairColour:'#efc679',eyes:'#386997',face:'Oval',brows:'Soft',
    headwear:'Beanie',hatColour:'#9c2645',top:'#22375d',jacket:'Hoodie',bag:'Satchel',bagColour:'#f1d4a0',height:100,build:98}],
  ['Mika','#b3cba1',{skin:'#6e3d2e',hair:'Twin puffs',hairColour:'#17151c',face:'Round',earrings:'Drops',
    jacket:'Cardigan',top:'#7466aa',pants:'Flares',wrist:'Bangles',bag:'None',brows:'Soft',shoes:'Loafers',shoeColour:'#22252c'}],
  ['Ellis','#efb17e',{skin:'#f9c9ad',freckles:true,hair:'Curtains',eyes:'#657242',hairColour:'#7c472d',
    jacket:'Rugby',top:'#1a5649',pants:'Shorts',wrist:'Watch',shoes:'Runners',shoeTrim:'#d06f54',build:106,bag:'None'}],
  ['Remy','#b1c5f0',{skin:'#ab6844',hair:'Braids',face:'Oval',glasses:'Hexagonal',frames:'#d49a49',
    jacket:'Puffer',top:'#9c2645',sleeves:'#22252c',pants:'Turn-ups',bottom:'#84a7bd',shoes:'Skate shoes',bag:'None'}]
];
export const looks=presets.map(([name,background,values])=>({name,background,style:{...basic,...values}}));

const wardrobeKeys=['jacket','top','sleeves','pants','bottom','socks','shoes','shoeColour','shoeTrim','bag','bagColour'];
export function tryOutfit(current,source){
  const result={...current};
  for(const key of wardrobeKeys)result[key]=source[key];
  return result;
}

export function appearance(input){
  if(input==='female')return {...looks[0].style};
  if(input==='male')return {...basic};
  const result={...basic};
  for(const [key,defaultValue] of Object.entries(basic)){
    const value=input?.[key];
    if(ranges[key]){
      const [min,max]=ranges[key];
      if(Number.isFinite(value))result[key]=Math.max(min,Math.min(max,Math.round(value)));
    }else if(options[key]){
      if(options[key].includes(value))result[key]=value;
    }else if(typeof defaultValue==='boolean'){
      if(typeof value==='boolean')result[key]=value;
    }else if(typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value))result[key]=value.toLowerCase();
  }
  return result;
}

export function randomLook(){
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  const a={...pick(looks).style};
  for(const [key,list] of Object.entries(options))a[key]=pick(list);
  a.headwear=Math.random()<.7?'None':pick(['Beanie','Cap','Bucket hat','Beret']);
  a.beard=Math.random()<.7?'None':pick(options.beard);
  a.glasses=Math.random()<.55?'None':pick(options.glasses);
  a.skin=pick(colours.skin);
  a.hairColour=pick(colours.hairColour);
  a.eyes=pick(colours.eyes);
  a.top=pick(colours.fabric);
  a.sleeves=pick(colours.fabric);
  a.shoeTrim=pick(colours.fabric);
  a.highlights=a.hair!=='Bald'&&Math.random()<.2;
  a.streakColour=pick(colours.hairColour);
  a.bottom=pick(colours.denim);
  a.freckles=Math.random()<.3;
  return a;
}
