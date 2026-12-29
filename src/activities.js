import {icon} from './studio-icons.js';
import {activityArt,raceArt} from './activity-art.js';
import {tracks} from './race-tracks.js';
import {paces,bestTime,clock} from './race-match.js';
import {straights,sprintPaces} from './sprint-match.js';
import {exerciseNames} from './workout.js';
import {gymAxis} from './landmarks/calisthenics.js';
import {sportsFront,baskets,freeThrowLine} from './landmarks/sports-plan.js';
import {padelAxis,padelCourts} from './landmarks/padel-plan.js';

const $=id=>document.getElementById(id);
const halfTurn=Math.PI,quarterTurn=halfTurn/2;
// Stand within E range on the free side of each station, facing the equipment.
const station=(id,x,z,turn=0)=>[exerciseNames[id],[...gymAxis.xy(x,z),gymAxis.angle+turn,-.26]];
const courts=padelCourts.map(({mid,number})=>['Court '+number,
  [...padelAxis.xy(mid+.64,11.15),padelAxis.angle,-.14]]);
// The map overlooks the courts from the pavement. Start a shootaround
// behind the free throw line on the painted surface of either half court.
const hoops=baskets.map(({x,z,angle},i)=>{
  const d=freeThrowLine+.3;
  const point=sportsFront.xy(x+d*Math.sin(angle),z+d*Math.cos(angle));
  return [i===0?'Sports Centre':'Oxford Street',[...point,sportsFront.angle+angle,.02]];
});

const activities=[
  {
    group:'Games',id:'padel',name:'Padel',place:'University Place',
    summary:'Team up with a computer partner for doubles. Play a quick tie-break to seven or go for the best of three sets.',
    keys:[['E','Join or leave the court'],['Space','Serve or hit towards the mouse target'],['T','Change format before the first serve'],['H','Open the match guide']],
    choose:'Choose a court',choices:courts,action:'Go to court'
  },
  {
    id:'tableTennis',name:'Table tennis',place:'Sports Centre & Roxby',
    summary:'Take on the computer in singles. Aim for the corners and time your return as the ball bounces. First to 11 wins by two.',
    keys:[['E','Play or leave the table'],['Mouse','Aim the yellow ring'],['Space','Serve, then return on “Hit now”'],['H','Open the match guide']],
    choose:'Choose a table',choices:[['Blue table','Table tennis'],['Grey table','Table tennis · Sports Centre'],['Roxby courtyard','Roxby · Table Tennis']],action:'Go to table'
  },
  {
    id:'basketball',name:'Basketball',place:'Sports Centre & Oxford Street',
    summary:'Shoot around on either half court. You’ll get eight moves in random order, from a layup to a windmill or 360 dunk.',
    keys:[['E','Take a shot from inside the court'],['Mouse','Follow the ball with the camera'],['WASD','Move as soon as the ball leaves your hands']],
    choose:'Choose a hoop',choices:hoops,action:'Go to hoop'
  },
  {
    id:'racing',name:'Racing',place:'Campus racing',
    summary:'Beat the blue CPU car through every yellow gate. Follow the arrows and brake before sharp turns.',
    keys:[['W / S','Accelerate or reverse'],['A / D','Steer'],['Space','Brake'],['R / E','Return to the last gate or leave the race']],
    choose:'Choose a track',choices:tracks.map(t=>[t.name,t]),action:'Start race'
  },
  {
    id:'sprint',name:'100 m sprint',place:'Chatham Street',
    summary:'Race the computer down the two-lane track. Start tapping when you see GO! Keep a steady rhythm to build speed.',
    keys:[['Space','Tap repeatedly to sprint. You stay in your lane.'],['E','Leave the race'],['Esc','Pause']],
    choose:'Choose a direction',choices:straights.map(t=>[t.direction,t]),action:'Start sprint'
  },
  {
    group:'Training',id:'gym',name:'Outdoor gym',place:'502 Teaching Hub',
    summary:'Try the rings, rails and press machines. Each rep takes more taps, up to twelve. The monkey bars count crossings automatically.',
    keys:[['E','Start or finish a set'],['Space','Tap repeatedly to fill the rep meter'],['Mouse','Look around while you train']],
    choose:'Choose an exercise',choices:[
      station('rings',1.08,0,quarterTurn),station('sitUps',0,-14,halfTurn),
      station('pushUps',-1.17,-9.63),station('triceps',0,-10.98,halfTurn),
      station('rows',1.17,-10.98,halfTurn),station('dips',1.96,-7.74,quarterTurn),
      station('monkeyBars',2.03,7.52,quarterTurn),station('chest',-1.22,17.01),station('shoulder',1.22,17.87)
    ],action:'Go to station'
  },
  {
    id:'weights',name:'Weights & boxing',place:'Container gym',
    summary:'Build up a set on the bench press or work the heavy bag. Punches land automatically and the counter tracks your hits.',
    keys:[['E','Start or stop at the bench or bag'],['Space','Tap repeatedly for each bench press'],['Mouse','Change your view']],
    choose:'Choose an exercise',choices:[
      [exerciseNames.bench,[...sportsFront.xy(31.55,5.98),sportsFront.angle+.5,-.26]],
      ['Boxing',[...sportsFront.xy(33.31,7.08),sportsFront.angle,-.24]]
    ],action:'Go to station'
  },
  {
    group:'Campus life',id:'map',name:'On foot',place:'Around campus',
    summary:'Walk through Victoria Arch, find the umbrellas in University Square or climb the cathedral steps. Press M to travel anywhere on the map.',
    keys:[['WASD','Walk. Hold Shift to run.'],['E','Sit on a bench or stand up'],['C','Switch between first and third person'],['N','Switch between day and night']],
    choose:'Choose a starting point',choices:['The Quadrangle','University Square','Cathedral Steps','Abercromby Square','XJTLU Pavilion','Chatham Street'].map(stop=>[stop,stop]),action:'Go there'
  },
  {
    id:'vehicles',name:'Vehicles',place:'Around campus',
    summary:'Choose a ride below or look for parked vehicles as you explore. You can drive a sports car, the 10A bus or even a road roller.',
    keys:[['WASD','Accelerate, brake, reverse and steer'],['Space','Brake to a stop'],['H','Sound the horn'],['E','Park and get out']],
    choose:'Choose a vehicle',action:'Drive'
  },
  {
    id:'person',name:'Character studio',place:'Your character',
    summary:'Start with a preset or build your own look. Change your hair, outfit and accessories, then save your custom character.',
    keys:[['Mouse','Drag the preview to turn'],['Wheel','Zoom in and out'],['U','Open the studio while exploring'],['V','Switch characters during play']],
    action:'Customize character'
  }
];

// The guide sits over the menu that opened it. Browsing never changes the
// avatar, clock or match, and Escape returns to the same menu and focus.
export function activityGuide({player,atlas,play,openMap,customize}){
  const dialog=$('activities'),list=$('activity-list'),panel=$('activity-info');
  const destination=$('activity-destination'),start=$('activity-start');
  const pace=$('race-pace');
  const difficulty=new Map();
  const choices=new Map();
  const tabs=activities.map((entry,i)=>{
    if(entry.group){
      const heading=document.createElement('div');
      heading.setAttribute('aria-hidden','true');
      heading.textContent=entry.group;
      list.append(heading);
    }
    const tab=document.createElement('button');
    tab.id='activity-'+entry.id;
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',panel.id);
    tab.append(icon(entry.id),entry.name,icon('next'));
    tab.onclick=()=>select(i);
    list.append(tab);
    return tab;
  });
  let index=0;
  function select(i){
    index=i;
    const entry=activities[i];
    for(const tab of tabs){
      tab.setAttribute('aria-selected',tab===tabs[i]);
      tab.tabIndex=tab===tabs[i]?0:-1;
    }
    panel.setAttribute('aria-labelledby',tabs[i].id);
    if(entry.id!=='racing')$('activity-art').innerHTML=activityArt(entry.id);
    if(entry.id==='sprint'||entry.id==='racing'){
      const levels=entry.id==='sprint'?sprintPaces:paces;
      pace.replaceChildren(...levels.map(p=>new Option(p.name)));
      pace.selectedIndex=difficulty.get(entry.id)??1;
    }
    $('activity-name').textContent=entry.name;
    $('activity-place').textContent=entry.place;
    $('activity-summary').textContent=entry.summary;
    destination.hidden=!entry.choose;
    if(entry.choose){
      destination.setAttribute('aria-label',entry.choose);
      if(entry.id==='vehicles'){
        // Keep the special vehicle list in sync with the map.
        destination.replaceChildren(new Option('Car','car'),new Option('Bicycle','bike'),
          new Option('Green scooters','scooter'),...$('vehicle').cloneNode(true).children);
      }else destination.replaceChildren(...entry.choices.map(([label])=>new Option(label)));
      destination.selectedIndex=choices.get(i)??0;
    }
    instructions();
  }
  function instructions(){
    let {id,keys,action,choose}=activities[index];
    const option=destination.value;
    $('race-settings').hidden=id!=='racing'&&id!=='sprint';
    if(id==='racing'||id==='sprint'){
      const track=activities[index].choices[destination.selectedIndex][1],best=bestTime(track);
      if(id==='racing'){
        $('activity-art').innerHTML=raceArt(track);
        $('activity-name').textContent=track.name;
        $('activity-place').textContent=(track.finish?'Sprint':'1 lap')+'  ·  '+(track.length/1000).toFixed(2)+' km  ·  '+track.turns.length+' turns';
      }
      $('race-best').textContent=best?'Best  '+clock(best):'No time set';
    }
    if(id==='vehicles'&&(option==='bike'||option==='scooter')){
      const bike=option==='bike';
      action=bike?'Ride bike':'Find scooters';
      keys=[['E',bike?'Mount or dismount':'Pick up or park a scooter'],['WASD',bike?'Pedal, steer or push backwards':'Ride and steer'],
        ['Shift',bike?'Sprint':'Boost'],['H','Ring the bell']];
    }else if((id==='gym'&&option===exerciseNames.monkeyBars)||(id==='weights'&&option==='Boxing')){
      keys=[['E',id==='gym'?'Start crossing the bars':'Start boxing'],['Mouse','Look around while you train'],['E','End the set and step away']];
    }
    $('activity-keys').replaceChildren();
    for(const [key,text] of keys){
      const dt=document.createElement('dt'),dd=document.createElement('dd'),kbd=document.createElement('kbd');
      kbd.textContent=key;
      dt.append(kbd);
      dd.textContent=text;
      $('activity-keys').append(dt,dd);
    }
    start.replaceChildren(action,icon('next'));
    const notice=$('activity-notice');
    notice.hidden=!choose||!player.state.activity;
    notice.textContent=notice.hidden?'':'Travelling ends your current activity.';
  }
  pace.onchange=()=>difficulty.set(activities[index].id,pace.selectedIndex);
  destination.onchange=()=>{
    choices.set(index,destination.selectedIndex);
    instructions();
  };
  start.onclick=()=>{
    const entry=activities[index];
    if(entry.id==='racing'||entry.id==='sprint'){
      const track=entry.choices[destination.selectedIndex][1];
      if(entry.id==='sprint')player.startSprint(track,sprintPaces[pace.selectedIndex]);
      else player.startRace(track,paces[pace.selectedIndex]);
      dialog.close();
      play();
      return;
    }
    if(entry.id==='vehicles'&&destination.value!=='scooter'){
      if(!player.startRide(destination.value)){
        $('activity-notice').textContent='No clear space for this vehicle. Try another ride.';
        $('activity-notice').hidden=false;
        return;
      }
      dialog.close();
      play();
      return;
    }
    dialog.close();
    if(entry.id==='person')customize();
    else if(entry.id==='vehicles')atlas.visit([-47.89,72.67,Math.PI,-.22]); // West scooter rack
    else if(!atlas.visit(entry.choices[destination.selectedIndex][1]))openMap();
  };
  list.onkeydown=e=>{
    const n=tabs.length;
    const next={ArrowDown:(index+1)%n,ArrowRight:(index+1)%n,ArrowUp:(index+n-1)%n,ArrowLeft:(index+n-1)%n,Home:0,End:n-1}[e.key];
    if(next===undefined||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    select(next);
    tabs[next].focus();
  };
  const open=()=>{
    select(index);
    dialog.showModal();
    tabs[index].focus({preventScroll:true});
    dialog.scrollTop=0;
  };
  $('open-activities').prepend(icon('gamepad'));
  $('open-activities').disabled=false;
  $('open-activities').onclick=$('pause-activities').onclick=open;
  $('close-activities').onclick=()=>dialog.close();
  return dialog;
}
