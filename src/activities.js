import {icon} from './studio-icons.js';
import {activityArt,raceArt} from './activity-art.js';
import {tracks} from './race-tracks.js';
import {paces,bestTime,clock} from './race-match.js';
import {straights,sprintPaces} from './sprint-match.js';
import {onlineGames} from './online-games.js';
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
    id:'volleyball',name:'Beach volleyball',place:'Oxford Street · Oliver Lodge',
    summary:'Play doubles on the sand with a computer partner. Dig, set and attack against two opponents. First to 7 wins by two.',
    keys:[['E','Join or leave the court'],['Space','Serve or play when the call turns green'],['Mouse','Aim at open sand'],['Q / X','Tip short or spike'],['H','Open the match guide']],
    choose:'Choose a court',choices:[['Sand court','Beach Volleyball Court']],action:'Go to court'
  },
  {
    id:'basketball',name:'Basketball',place:'Sports Centre & Oxford Street',
    summary:'Shoot around on either half court. You’ll get eight moves in random order, from a layup to a windmill or 360 dunk.',
    keys:[['E','Take a shot from inside the court'],['Mouse','Follow the ball with the camera'],['WASD','Move as soon as the ball leaves your hands']],
    choose:'Choose a hoop',choices:hoops,action:'Go to hoop'
  },
  {
    id:'racing',name:'Racing',place:'Campus racing',
    summary:'Follow the pulsing arrows through each golden arch. Brake before tight turns and beat the blue car to the chequered finish.',
    keys:[['W / S','Accelerate or reverse'],['A / D','Steer'],['Space','Brake'],['Shift','Exhaust pops and flames'],['C','Switch driving view'],['R / E','Return to the last gate or leave the race']],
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
    summary:'Beat your best on the rings, rails or machines. Finish each rep before time runs out. Fatigue slows the lift. Monkey bars count crossings automatically.',
    keys:[['E','Start or finish a set'],['Space','Tap repeatedly for each rep'],['R','Retry after a failed rep']],
    choose:'Choose an exercise',choices:[
      station('rings',1.08,0,quarterTurn),station('sitUps',0,-14,halfTurn),
      station('pushUps',-1.17,-9.63),station('triceps',0,-10.98,halfTurn),
      station('rows',1.17,-10.98,halfTurn),station('dips',1.96,-7.74,quarterTurn),
      station('monkeyBars',2.03,7.52,quarterTurn),station('chest',-1.22,17.01),station('shoulder',1.22,17.87)
    ],action:'Go to station'
  },
  {
    id:'weights',name:'Weights & boxing',place:'Container gym',
    summary:'Tap to press the bar before the timer runs out. Each lift gets tougher. At the heavy bag, punches land automatically.',
    keys:[['E','Start or stop at the bench or bag'],['Space','Tap repeatedly for each bench press'],['R','Retry after a failed rep']],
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
    summary:'Pick a vehicle to start driving, or walk up to one parked on campus and press E.',
    keys:[['WASD','Accelerate, brake, reverse and steer'],['Space','Brake to a stop'],['H','Tap or hold the horn'],['E','Park and get out']],
    choose:'Choose a vehicle',action:'Drive'
  },
  {
    id:'person',name:'Character studio',place:'Your character',
    summary:'Start with a preset or build your own look. Change your hair, outfit and accessories, then save your custom character.',
    keys:[['Mouse','Drag the preview to turn'],['Wheel','Zoom in and out']],
    action:'Customize character'
  }
];

const drivingTips={
  bike:'Set off from the Mount Pleasant stands. Hold Shift to sprint, or stop and hold S to walk the bike backwards.',
  scooter:'Visit the scooter rack on Brownlow Hill. Walk up to a green scooter and press E to ride.',
  motorbike:'A fast sports bike with a low riding position. Ease off the throttle before you lean into a bend.',
  scrambler:'An upright bike with a high front mudguard. Slow down for tight bends and lean through the turn.',
  moped:'The smallest turning circle of the motorbikes makes this a good pick for narrow streets and car parks.',
  'rally hatch':'Build up speed, then hold Shift and steer to slide the rear out. Release Shift to regain grip.',
  'classic GT':'Take the whitewall tyres and chrome grille out for a cruise along Brownlow Hill.',
  'track car':'The fastest car in the fleet. Give yourself room to brake before the next junction.',
  speedster:'An open two-seater with a pair of roll hoops. Try the short wheelbase on the bends around campus.',
  pickup:'The open bed extends behind the cab. Allow extra room for the tail when reversing into a bay.',
  estate:'With its long roof and luggage box, the estate is ready for a tour of the campus.',
  'off-roader':'Sit high in a two-tone 4×4. Take tight corners slowly to keep the rear wheels clear of the kerb.',
  'camper van':'A two-tone camper with a raised roof. Take turns wide and leave room for the back wheels.',
  'campus cart':'A quiet electric runabout with a tight turning circle. Try parking it in the smallest space you can find.',
  'police car':'Take the patrol car out for a drive. Press L once for blue lights and again to add the siren.',
  'paramedic SUV':'Press L for blue lights, again for the ambulance siren, and a third time to switch both off.',
  'double-decker':'Drive the 79 towards Liverpool ONE. Pull out gently from the stop and take junctions wide to clear the kerb.',
  bus:'Drive the 10A. Watch the back wheels as you turn and leave extra space to pull in at stops.',
  excavator:'Use A and D to turn the tracks in opposite directions and pivot on the spot.'
};

// The guide sits over the menu that opened it. Browsing never changes the
// avatar, clock or match, and Escape returns to the same menu and focus.
export function activityGuide({player,atlas,play,openMap,customize,preview}){
  const dialog=$('activities'),list=$('activity-list'),panel=$('activity-info');
  const destination=$('activity-destination'),start=$('activity-start');
  const pace=$('race-pace');
  const difficulty=new Map();
  for(const [id,step] of [['vehicle-prev',-1],['vehicle-next',1]]){
    $(id).append(icon('next'));
    $(id).onclick=()=>{
      destination.selectedIndex=(destination.selectedIndex+step+destination.length)%destination.length;
      destination.onchange();
    };
  }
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
    if(entry.id!=='racing'&&entry.id!=='vehicles')$('activity-art').innerHTML=activityArt(entry.id);
    if(entry.id==='sprint'||entry.id==='racing'){
      const levels=entry.id==='sprint'?sprintPaces:paces;
      const online=!!onlineGames.id;
      document.querySelector('label[for="race-pace"]').textContent=online?'Opponent':'CPU difficulty';
      pace.replaceChildren(...levels.map(p=>new Option((online?'CPU · ':'')+p.name,p.name)));
      if(online)pace.add(new Option('Online rival','online'));
      const saved=difficulty.get(entry.id);
      pace.value=saved??(online?'online':levels[1].name);
      if(pace.selectedIndex<0)pace.selectedIndex=1;
    }
    $('activity-name').textContent=entry.name;
    $('activity-place').textContent=entry.place;
    let summary=entry.summary;
    if(onlineGames.id&&entry.id==='tableTennis')
      summary='Choose the same table as your friend. Press E to join, then choose Find player or press P. First to 11 wins by two.';
    if(onlineGames.padelEnabled&&entry.id==='padel')
      summary='Choose the same court as your friend. Press E, then Find player or P. You each get a computer partner. First to seven wins by two.';
    $('activity-summary').textContent=summary;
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
    $('vehicle-browser').hidden=id!=='vehicles';
    panel.classList.toggle('showroom',id==='vehicles');
    if(id==='vehicles'){
      const ride=player.previewRide(option);
      const label=destination.selectedOptions[0].label;
      const mph=Math.round((ride?.speed??(option==='bike'?10.4:15.6))*2.23694);
      $('activity-name').textContent=label;
      $('activity-place').textContent='Top speed  ·  '+mph+' mph';
      $('vehicle-count').textContent=String(destination.selectedIndex+1).padStart(2,'0')+' / '+destination.length;
      $('activity-summary').textContent=drivingTips[option]??activities[index].summary;
      if(ride?.preview)$('activity-art').replaceChildren(preview(ride.preview));
      else $('activity-art').innerHTML=activityArt('vehicles');
      if(ride?.motorcycle){
        action='Ride';
        keys=[['W S','Throttle, brake and back up'],['A D','Lean into turns'],['Space','Brake to a stop'],['H','Tap or hold the horn'],['E','Dismount']];
      }else if(ride?.response){
        keys=[...keys.slice(0,3),['L','Cycle blue lights, lights with siren and off'],keys[3]];
      }else if(ride?.shiftAction){
        const action=ride.shiftAction==='drift'?'Hold while turning to drift':'Tap for exhaust pops and flames';
        keys=[...keys.slice(0,2),['Shift',action],...keys.slice(2)];
      }
      if(ride?.cabin?.views){
        const views=ride.cabin.views.map(v=>v.name).concat('Outside').join(' → ');
        keys=[...keys.slice(0,2),['C',views],...keys.slice(2)];
      }
    }
    $('race-settings').hidden=id!=='racing'&&id!=='sprint';
    if(id==='racing'||id==='sprint'){
      const track=activities[index].choices[destination.selectedIndex][1],best=bestTime(track);
      const online=pace.value==='online';
      if(online)action='Find rival';
      $('activity-summary').textContent=online?
        'Choose the same '+(id==='racing'?'course':'direction')+' as a friend. You’ll start together once a rival joins. Your time counts towards the global leaderboard.':
        activities[index].summary;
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
        ['C','Rider → Outside'],['Shift',bike?'Sprint':'Boost'],['H','Ring the bell']];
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
  pace.onchange=()=>{
    difficulty.set(activities[index].id,pace.value);
    instructions();
  };
  destination.onchange=()=>{
    choices.set(index,destination.selectedIndex);
    instructions();
  };
  start.onclick=()=>{
    const entry=activities[index];
    if(entry.id==='racing'||entry.id==='sprint'){
      const track=entry.choices[destination.selectedIndex][1];
      const online=pace.value==='online';
      if(online&&!onlineGames.id){select(index);return}
      if(entry.id==='sprint')player.startSprint(track,online?{online}:sprintPaces[pace.selectedIndex]);
      else player.startRace(track,online?{online}:paces[pace.selectedIndex]);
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
