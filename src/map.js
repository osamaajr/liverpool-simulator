// World metres, north up. Destinations use pavement viewpoints, not building centroids.
// name, x, z, yaw, pitch, optional search terms
import {plaza as library,westRoute,northRoute,libraryName} from './landmarks/library-walk.js';
import {court,foundation,reception} from './landmarks/mount-pleasant.js';
import {closest, inside} from './geom.js';
import {hubWest,hubEast,hubDoors} from './landmarks/hub-502.js';
import {hillFront,sections,busStops,shelterWidth} from './landmarks/brownlow-plan.js';
import {gymPads} from './landmarks/calisthenics.js';
const pi=Math.PI;
export const stops=[
 ['The Quadrangle',4.7,-19.6,pi+.185,.14,'Victoria Building clock tower'],
 ['George Holt Building',26,-24,-.56,.26,'Physics laboratory'],
 ['Harrison Hughes',-8,10,1.71,.18,'238 Harrison Hughes Laboratory School of Engineering'],
 ['Victoria Arch',-10.7,26,pi+.113,.12,'Brownlow Hill bridge'],
 ['Brownlow Hill',9,56,pi-.75,.02,'shops'],
 ['Harold Cohen Library',57.52,-27.535,-1.4923,.213,'Ashton Street HCL'],
 ['Guild of Students',63,63,3.61,.322,'Reilly Building Gilmour Hall'],
 ['Digital Innovation Facility',-94,-92,pi+.48,.19,'DIF digital engineering 817'],
 ['Waterhouse Buildings',-57,-108,.22,.13],
 ['Foresight Centre',-41,-239,3.35,.16],
 ['Sherrington Lecture Theatres',43,-188.7,-2.02,.08,'Sherrington Building 311b Lecture Theatre 1 and 2 SLT Ashton Street'],
 ['Royal Liverpool Hospital',233,-169,-.7,.26,'clinical'],
 ['Liverpool Bio Innovation Hub',-6,-346,.48,.17,'Bio Hub'],
 ['Life Sciences',257,-1,-.74,.18,'Life Sciences Building'],
 ['The Spine',373,28,5.56,.42,'Paddington Village'],
 ['International College',388,62,-1.14,.23,'Kaplan Paddington Village'],
 ['Crown Place',190,27,pi+.48,.15,'halls of residence'],
 ['Central Teaching Hub',243,113,3.25,.149,'CTH lectures labs Abstract Frieze'],
 ['Materials Innovation Factory',226.49,260.64,-1.661,.19,'MIF'],
 ['502 Teaching Hub',...hubWest.xy(hubDoors.main,6.6),hubWest.angle,.19,'lecture theatres Guild Teaching Hub 502 Mount Pleasant main entrance'],
 ['502 East Steps',...hubEast.xy(hubDoors.rear,9.2),hubEast.angle,.155,'502 Teaching Hub rear ramp University Place outdoor gym'],
 ['Sports and Fitness Centre',86,275,1.499,.14,'gym sports centre active liverpool'],
 ['School of Architecture',87,283.1,-1.696,.126,'Liverpool School of Architecture LSA extension Leverhulme'],
 ['Abercromby Square',140.7,385,pi-.084,.065,'Abercrombie Square garden gazebo Georgian houses'],
 ['Sydney Jones Library',...library.xy(10.66,15.4),library.angle,.15,'SJL Sidney Jones entrance library cafe'],
 ['Yoko Ono Lennon Centre',329,405,1.83,.16,'Tung Auditorium'],
 ['Law and Social Justice',201,517,1.57,.13],
 ['Management School',271,509,pi-.5,.14,'ULMS'],
 ['Vine Court',327,635,.82,.19,'halls of residence'],
 ['Philharmonic Court',-82,641,2.34,.17,'halls of residence']
];
// Additional landmarks use small points on the map and full directory entries.
export const more=[
 ['XJTLU Pavilion',131.49,243,-.081,.129,'Chinese garden Suzhou 西浦亭 architecture lawn seating'],
 ['Architecture garden',106,230.6,-1.65,.069,'Chinese garden benches padel courts lawn'],
 ['Architecture · north lawn',107,233,3.45,.14,'LSA gallery new extension'],
 ['Architecture · Abercromby Square',111,358,-.081,.16,'Georgian terrace 25'],
 ['Padel courts',124.3,224,.06,.033,'paddle tennis sport'],
 ['Outdoor gym',100.52,213.81,.76,-.24,'calisthenics gym rings monkey bars pull-up bars parallel bars exercise machines 502'],
 ['Basketball and table tennis',82,308,.66,.04,'sport hoops ping pong'],
 ['Energy Centre',53.66,-84.72,1.01,.174,'415 Energy Centre 1 CHP Combined Heat and Power Plant Dover Street'],
 ['Victorian Boiler House',53.78,-127.15,.896,.205,'357 Energy Centre 2 former Royal Infirmary chapel'],
 ['Dover Street',42.41,-81.36,1.485,.055,'Ashton Street Waterhouse'],
 ['School of Medicine',45.26,-186.94,1.328,.158,'Cedar House 360 Ashton Street MBChB Liverpool School of Medicine Medical Pioneers'],
 ['Sherrington · Medical School',44.8,-160.2,-1.125,.176,'311a Ashton Street Sherrington reception'],
 ['Nuffield Wing',124.97,-64.86,.076,.111,'Sherrington 311d'],
 ['School of Dentistry',26.21,-230.91,-.133,.157,'322 Liverpool School of Dentistry Liverpool Dental School BDS Pembroke Place'],
 ['School of Dentistry · ramp',45.82,-243.37,1.455,.057,'School step free'],
 ['Liverpool Dental Hospital · ramp',5.65,-248.06,1.455,.057,'NHS step free'],
 ['Physiology',152.91,-58.08,.076,.114,'Sherrington 311f'],
 ['Special Care Dentistry',-62,-299,-1.45,.15,'Daulby Street'],
 ['Ashton Street · downhill',58.72,-60.73,.084,.027,'Harold Cohen Library HCL north campus Dover Street to Pembroke Place'],
 ['Sherrington · ramp',54.28,-199.01,-3.0646,-.1,'step free 311b'],
 ['Pembroke Place',46.23,-222.59,.74,.107,'Ashton Street crossing'],
 ['Library Plaza',202,480,-.34,.14,'Sydney Jones Grove Wing Chatham Street'],
 ['Chapters Café',...library.xy(9.62,5.32),.42,-.04,'Sydney Jones terrace cafe picnic tables'],
 ['Sydney Jones · footbridge',...library.xy(-11.82,-51.37),library.angle-2.02,-.158,'Chatham Street Abercromby bridge steps'],
 ['Sydney Jones · glazed link',...library.xy(11,6.1),library.angle-1.62,.193,'Library Plaza Grove Wing link bridge'],
 ['Oxford Street · bridge',...library.xy(-7.2,-74.2),library.angle-1.31,.208,'Sydney Jones Library Oliver Lodge enclosed bridge'],
 ['Sydney Jones · ramp',215.91,470.25,-.094,.085,'step free Abercromby Wing'],
 ['Abercromby Square · west gate',80,397.4,-1.655,.055,'Bedford Street South rose garden'],
 ['Abercromby Square · east lawn',175,406,1.485,.09,'garden gazebo'],
 ['Abercromby Square · south gate',135.6,444.5,-.084,.06,'park'],
 ['Guild Entrance',105.52,141.7,1.09,.198,'University Place Bedford'],
 ['Robert Robinson & Donnan Laboratories',303,198,-1.57,.21],
 ['Stephenson Institute',215.87,188.84,1.481,.11,'renewable energy SIRE sustainability'],
 ['Bikiosk',222.55,151.86,1.481,.11,'bike kiosk workshop Peloton'],
 ['Chatham Street',217.89,166.23,3.052,.088,'sprint track walking route central campus'],
 ['School of Physical Sciences',211.57,236,1.481,.076,'student support Chadwick Tower Muspratt'],
 ['Oliver Lodge Passage',206.83,289.88,3.052,.04,'physics bridge underpass Chatham Street'],
 ['Oxford Street',201.3,351.3,2.75,.085,'Abercromby Square crossing Sydney Jones Library'],
 ['Surface Science',178,289,-.2,.17],['IT Services',224,33,-.04,.19],
 ['Guild Shop',...reception.xy(21.1,8.1),reception.angle,.144,'Guild Shop ramp'],
 ['Mount Pleasant',51,71,2.964,.12,'Mt Pleasant Brownlow Hill'],
 ['Foundation Building',51.55,87.45,1.161,.329,'Career Studio Sir Peter Rigby Centre for Enterprise'],
 ['Union Brew',...court.xy(8.1,5.22),court.angle-1.014,.14,'Cafe Liverpool Guild of Students'],
 ['Hart Building',16,130,.414,.153],['Electrical Engineering · East',158,41,-.13,.24,'236 Electronics Block B'],
 ['University Veterinary Practice',355,96,-1.62,.04],
 ['Cancer Research Centre',-49,-391,1.61,.28],['Liverpool Dental Hospital',-21,-235.26,-.116,.217,'Liverpool University Dental Hospital NHS Pembroke Place'],
 ['Jane Herdman Building',-105,-161,1.93,.23,'Earth Ocean Ecological Sciences'],
 ['Earth Sciences',-167,-89,0,.22],['National Oceanography Centre',-104,-130,1.33,.14],
 ['Whelan Building',-52,-12,-.34,.19],
 ['Eleanor Rathbone Building',75,545,3.215,.16],['Rendall Building',68,507,-1.483,.18],
 ['Gordon Stephenson Building',75,466,1.66,.2,'Geography Planning'],
 ['South Campus Teaching Hub',160,546,3.22,.14],['Chatham Building',182,530,-1.65,.33],
 ['Melville Grove · South',325,507,-1.4,.13],['Melville Grove · North',335,418,-1.42,.15],
 ['Alsop Building',103.5,38.6,-2.285,.115,'Student Services'],
 ['Mathematics & Oceanography',105.66,139.05,-1.6477,.09,'Maths Mathematical Sciences Building University Place gateway passage 206'],
 ['Peach Street',161.1,136.69,2.314,.157,'Maths rear entrance steps ramp'],
 ['Alsop Bridge',106.79,81.47,-1.91345,.015,'Career Studio passage covered walkway round benches Augustus John pub Peach Street'],
 ['Chadwick Building',206.9,123.6,3.05,.15,'left ramp'],
 ['Teaching Hub · Living Wall',222.5,165.58,-1.657,.18,'Central Teaching Hub side entrance planted wall'],
 ['Chadwick Lecture Theatres',207.15,165.24,1.481,.077,'east entrance bridge Rotblat Barkla'],['Oliver Lodge Building',205.65,307.68,1.481,.057,'Department of Physics'],
 ['Roxby Building',132,516,3.13,.2,'Geography'],
 ['Veterinary School',-179,-16,.16,.17],['Derby Building',-116,-51,1.86,.26],
 ['Hartley Building',-114,-89,2.11,.22],['Dover Court',-188,-87,.23,.26],
 ['School of the Arts',185,363,1.09,.18],['Bedford Street South',83,401,1.55,.21],
 ['South terrace',191,448,1.94,.14,'Archive Studies Abercromby Square'],
 ['Central Teaching Labs',220,173,-1.28,.11],['Brodie Tower',-68.98,-11.15,.549,.327,'233 Brodie Building School of Engineering engineers'],
 ['Ronald Ross Building',219,-118,-1.67,.17],['Biosciences Building',273,-87,-.13,.18,'Bio Sciences'],
 ['William Henry Duncan Building',184,-105,-.1,.14],['Ashton Building',20.06,-5.63,4.57,.25],
 ['Red Between',12.32,-22.88,-.072,-.044,'sculpture George Holt Building'],
 ['Ashton Arch',30.7,-28.92,-1.476,.14,'George Holt Ashton Street'],
 ['Thompson Yates & Johnstone',-6,-13,.315,.2,'Johnston'],
 ['Victoria Gallery & Museum',62.72,30.715,1.558,.179,'Waterhouse Café Waterhouse Cafe VG&M VGM cafe museum shop Ashton Street'],
 ['Ashton Street',66.87,46.49,.024,.202,'Quadrangle entrance green scooters banners Brownlow Hill'],
 ['Mechanical Engineering',...hillFront.xy(64.3,17.42),hillFront.angle+.91,.248,'234 School of Engineering Active Learning Labs Laboratory'],
 ['Engineering Posters',...hillFront.xy(76.4,18.16),hillFront.angle+1.017,.096,'Brownlow Hill campaign boards Lutyens Crypt'],
 ['Brownlow Hill Bus Stop',...hillFront.xy(113.8,3.21),hillFront.angle+1.32,.041,'Metropolitan Cathedral shelter Walker Engineering'],
 ['Victoria Arch · street',...hillFront.xy(146.7,6.53),hillFront.angle+1.183,.099,'Brownlow Hill bridge west end pavement'],
 ['Electrical Engineering · Brownlow Hill',78.69,44.21,-.897,.21,'EEE Brownlow Hill frontage scooter parking'],
 ['Electrical Engineering',69.25,20.485,-1.53,.093,'EEE Electronics 235 Ashton Street Electrical Lecture Theatre ELT Block A'],
 ['Walker Building',...hillFront.xy(124.85,12.35),hillFront.angle,.392,'237 School of Engineering Walker Engineering Laboratories'],['Metropolitan Cathedral',-69.39,73.37,2.797593,.29,'church Lutyens crypt Brownlow Hill'],
 ['Cathedral Steps',-58.117,90.03,1.226796,.17,'piazza outdoor altar crypt stairs'],
 ['University Square',78.74,61.58,2.973,.139,'Uni Square Reilly steps'],
 ['Guild Reception',...reception.xy(8.7,6.03),reception.angle,.085,'Students Union Mount Pleasant Guild entrance opposite Career Studio'],
 ['The Sphinx',...reception.xy(52.35,6.96),reception.angle,.108,'Pub bar Guild Garden Mount Pleasant'],
 ['Mountford Hall',...reception.xy(22.4,-41.8),reception.angle-Math.PI/2,.03,'Montford Hall Guild concert venue stage'],
 ['The Courtyard',...reception.xy(21.5,-23.55),reception.angle-Math.PI/2,.06,'Guild canteen dining food bar'],
 ['Sphinx Garden',...reception.xy(55.93,10.99),reception.angle+pi,.032,'Guild beer garden courtyard terrace picnic tables'],
 ['Mount Pleasant · Guild Shop',24.34,142.56,-2.71,.112,'cycle stands Hart Mountford Hall'],
 ['Cathedral · Mount Pleasant',-139.94,290.4,-.312,.315,'Hope Street cathedral main steps'],
 ['126 Mount Pleasant',-91,297,-1.77,.18,'Cathedral Oxford Street'],
 ['The Street',...reception.xy(11.65,-13),reception.angle-.092,.068,'Guild corridor Courtyard Mountford Hall'],
 ['Tesco Express',...foundation.xy(18.27,-10.1),pi+foundation.angle,.104,'cash machine ATM'],
 ['Greggs',...foundation.xy(34.62,-10.16),pi+foundation.angle,.1],
 ['Subway',...foundation.xy(41.96,-10.28),pi+foundation.angle,.1],
 ['Costa Coffee',...foundation.xy(49.31,-10.5),pi+foundation.angle,.1],
 ['Ryman',...foundation.xy(57,-10.7),pi+foundation.angle,.1,'stationery print shop'],
 ['Foundation Entrance',...foundation.xy(68.91,-11.06),pi+foundation.angle,.28,'Brownlow Hill revolving doors'],
 ['Victoria Building',21,58,.17,.39,'clock tower Brownlow Hill']
];
const headings={0:'Quadrangle & Brownlow Hill',6:'North campus',13:'Central campus & Paddington',21:'South campus'};
const $=id=>document.getElementById(id);
const left=-322,top=-535,W=920,H=1320;
function plan(data){
  const chart=document.createElement('canvas');chart.width=W*2;chart.height=H*2;
  const g=chart.getContext('2d');g.scale(2,2);g.translate(-left,-top);
  g.fillStyle='#c4c7c6';g.fillRect(left,top,W,H);
  function line(r){g.moveTo(r[0],r[1]);for(let i=2;i<r.length;i+=2)g.lineTo(r[i],r[i+1])}
  const edge=()=>{g.beginPath();line(data.edge.flat());g.closePath()};
  edge();g.fillStyle='#e5e3d7';g.fill();
  function polygon(a,c){g.beginPath();a.rings.forEach(line);g.fillStyle=c;g.fill('evenodd')}
  data.areas.filter(a=>['park','grass','wood','pitch'].includes(a.k)).forEach(a=>polygon(a,'#88ad83'));
  g.lineJoin=g.lineCap='round';
  for(const p of data.paths){g.beginPath();line(p.p);g.strokeStyle=p.k==='road'?'#fffffb':'#fffdf1';g.lineWidth=p.w;g.stroke()}
  // Show the real pavement edge and both shelter positions on the minimap.
  const edges=[...sections.map(([u,n])=>hillFront.xy(u,n)),...sections.map(([u,,s])=>hillFront.xy(u,s)).reverse()];
  polygon({rings:[edges.flat()]},'#fffffb');
  for(const {x,z} of busStops){
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([i,j])=>hillFront.xy(x+i*shelterWidth/2,z+j*.76));
    polygon({rings:[corners]},'#667f86');
  }
  gymPads.forEach((pad,i)=>polygon(pad,i===3?'#c19748':'#3e6a61'));
  data.buildings.forEach(b=>polygon(b,b.backdrop?'#9da8af':b.id==='w264213447'?'#a65442':'#495d70'));
  edge();g.strokeStyle='#617288';g.lineWidth=2;g.setLineDash([6,7]);g.stroke();g.setLineDash([]);
  for(const route of [[60.9,-31.4,57.9,-67.8,56.5,-82.9,47.8,-186.3,45.9,-209.2,46.6,-230.5,27,-232.65,28,-242],[36.5,-189,43.7,-186.6,51.92,-187.1,51.66,-195.6,54.65,-195.83,56.07,-181],[-10.6,29,-8.1,51],[36,-29.5,56,-31.3],
    westRoute.flatMap(p=>library.xy(...p)),
    northRoute.flatMap(p=>library.xy(...p)),
    [...foundation.xy(1.9,-6),...foundation.xy(1.9,-2.28),...foundation.xy(78.6,-2.28),...foundation.xy(78.6,-16.6)],
    [...court.xy(1.5,4.04),...court.xy(27,4.04),...court.xy(31,5.39),
      ...reception.xy(4.5,3.8),...reception.xy(8.7,4.72),...reception.xy(8.7,-2.6),
      ...reception.xy(11.3,-16),...reception.xy(11.6,-32),...reception.xy(8,-50),...reception.xy(8,-60)],
    [...reception.xy(13.98,7.1),...reception.xy(14.6,4.85),...reception.xy(26,4.85),
      ...reception.xy(31,2.56),...reception.xy(42,2.56),...reception.xy(47,5.34),
      ...reception.xy(52.35,5.34),...reception.xy(52.35,-1.72)],[104,139,142.5,142],[111,84,129,88,136,89.6],
    [221.3,124.8,217.9,166.2,207.8,278.7,206,298.1,204.7,313.9,200.8,354.9],[191.5,164.4,240.4,167.8],
    [-85.63,80.17,-61.16,88.94],[-73.4,84.56,-93.8,141.51]]){
    g.beginPath();line(route);g.strokeStyle='#b77b28';g.lineWidth=3.8;g.stroke();
    g.strokeStyle='#ffde59';g.lineWidth=2.4;g.stroke();
  }
  return chart;
}
export function campusMap(data,player,buildings,markers,travel){
  const chart=plan(data),ctx=$('map').getContext('2d'),board=$('board'),list=$('places'),search=$('search');
  board.prepend(chart);
  const px=x=>100*(x-left)/W+'%',pz=z=>100*(z-top)/H+'%';
  const here=$('here');
  // Never drop the player inside a wall, tree, planter or a dead corner.
  function clear(x,z){
    for(let i=0;i<9;i++){
      const u=x+(i?.95*Math.sin(i*pi/4):0),v=z+(i?.95*Math.cos(i*pi/4):0);
      if(!inside([data.edge],u,v)||buildings.grid.at(u,v).some(b=>b.base<buildings.heightAt(u,v)+1.9&&inside(b.rings,u,v)))return false;
    }
    return true;
  }
  function arrival(stop){
    const [name,x,z,yaw,pitch]=stop;
    let fallback,best=-Infinity;
    for(let r=0;r<20;r++)for(let j=0;j<Math.max(1,r*6);j++){
      const a=yaw+j*pi*2/(r*6||1),u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
      if(!clear(u,v))continue;
      // Prefer an unobstructed view. In narrow alleys, angle the camera
      // along the street before resorting to a close-up against a wall.
      if(r>7&&best>2.25)return fallback;
      for(const turn of [0,.29,-.29,.56,-.56,.88,-.88]){
        const heading=yaw+turn;
        let d=.3;
        for(;d<=4.16;d+=.25){
          const a=u+Math.sin(heading)*d,b=v+Math.cos(heading)*d;
          const ground=buildings.heightAt(a,b);
          if(buildings.grid.at(a,b).some(t=>t.base<ground+1.8&&t.top>ground+.55&&inside(t.rings,a,b)))break;
        }
        const candidate=[name,u,v,heading,pitch];
        if(!turn&&d>4.15)return candidate;
        const score=d-Math.abs(turn)*1.2-r*.12;
        if(score>best){fallback=candidate;best=score}
      }
    }
    return fallback;
  }
  const extras=more.concat(markers.filter(m=>!stops.some(s=>s[0]===m.name))
    .map(m=>[m.name,m.x+Math.sin(m.a)*6,m.z+Math.cos(m.a)*6,m.a,.14]))
    .sort((a,b)=>a[0].localeCompare(b[0]));
  const rows=[];
  function button(name,parent){
    const el=document.createElement('button');el.textContent=name;parent.append(el);return el;
  }
  const titles=new Map();
  for(const [title] of extras)titles.set(title,(titles.get(title)??0)+1);
  for(const stop of extras){
    const name=stop[0];
    if(!(titles.get(name)>1))continue;
    const rank=extras.filter(s=>s[0]===name).sort((a,b)=>a[2]-b[2]);
    for(const [index,item] of rank.entries())item[0]=name+' · '+['North','Central','South'][index===rank.length-1?2:index];
  }
  function add(stop,i){
    const dest=arrival(stop);
    if(!dest)return;
    const [name,x,z]=dest;
    const group=headings[i]||(i===stops.length?'More buildings':'');
    if(group){const h=document.createElement('h3');h.textContent=group;list.append(h)}
    const row=button(name,list);
    row.dataset.n=i<stops.length?String(i+1).padStart(2,'0'):'•';
    row.onclick=()=>travel(...dest.slice(1));
    const pin=button(i<stops.length?i+1:'',board);
    pin.className='pin';pin.title=name;pin.setAttribute('aria-label',name);pin.tabIndex=-1;
    pin.style.left=px(x);pin.style.top=pz(z);pin.onclick=row.onclick;
    if(i>=stops.length)pin.classList.add('minor');
    for(const [el,other] of [[pin,row],[row,pin]]){
      el.onmouseenter=el.onfocus=()=>{
        other.classList.add('hot');
        if(el===pin)row.scrollIntoView({block:'nearest'});
      };
      el.onmouseleave=el.onblur=()=>other.classList.remove('hot');
    }

    rows.push({row,pin,x,z,name,full:(name+' '+(stop[5]||'')).toLowerCase()});
  }
  stops.forEach(add);
  extras.forEach((m,i)=>add(m,i+stops.length));
  // Separate close pins at the current zoom without moving arrival points.
  function spread(){
    const w=board.clientWidth,h=board.clientHeight;
    if(!w||!h)return;
    const busy=[];
    for(const {pin,x,z} of rows){
      const small=pin.classList.contains('minor'),rad=small?4:Math.min(13.5,Math.max(8.5,innerHeight*.01325));
      const cx=(x-left)*w/W,cy=(z-top)*h/H;
      for(let i=0;i<220;i++){
        const u=cx+Math.cos(i*2.4)*Math.sqrt(i)*3.3,v=cy+Math.sin(i*2.4)*Math.sqrt(i)*3.3;
        if(busy.some(b=>Math.hypot(u-b.u,v-b.v)<b.rad+rad+2))continue;
        busy.push({u,v,rad});pin.style.left=u+'px';pin.style.top=v+'px';
        pin.classList.toggle('left-side',u<w*.32);
        pin.classList.toggle('right-side',u>w*.68);break;
      }
    }
  }
  new ResizeObserver(spread).observe(board);
  search.oninput=()=>{
    const q=search.value.toLowerCase().trim();
    let count=0;
    for(const {row,pin,full} of rows){
      row.hidden=pin.hidden=!full.includes(q);
      if(!row.hidden)count++;
    }
    for(const h of list.querySelectorAll('h3'))h.hidden=!!q;
    // When filtering the directory, return each remaining point to its
    // true location instead of retaining offsets for now-hidden neighbours.
    if(!q)spread();
    else for(const {pin,x,z} of rows)if(!pin.hidden){
      pin.style.left=px(x);pin.style.top=pz(z);
    }
    $('none').hidden=!!count;
    list.scrollTop=0;
  };
  function open(){
    search.value='';search.oninput();
    here.style.left=px(player.pos.x);here.style.top=pz(player.pos.z);
    here.style.setProperty('--heading',-player.state.camYaw+'rad');
    const nearest=rows.reduce((a,b)=>dist(b)<dist(a)?b:a);
    function dist(q){return Math.hypot(player.pos.x-q.x,player.pos.z-q.z)}
    for(const r of rows)r.row.classList.toggle('near',r===nearest);
    if(dist(nearest)<40&&nearest!==rows[0])nearest.row.scrollIntoView({block:'center'});
    $('close-map').focus({preventScroll:true});
  }
  const roads=data.paths.filter(p=>p.name&&p.w>=2);
  function location(x,z){
    if(x>185&&x<274&&z>370&&z<513){
      const room=libraryName(x,z);
      if(room)return room;
    }
    if(x>82&&x<193&&z>364&&z<444)return 'Abercromby Square';
    let best=1e8,label='';
    for(const q of roads){
      const p=q.p;
      for(let j=2;j<p.length;j+=2){
        if(Math.abs(x-p[j])+Math.abs(z-p[j+1])>220)continue;
        const d=closest(x,z,p[j-2],p[j-1],p[j],p[j+1])[2];
        if(d<(q.w/2+4)**2&&d<best){label=q.name;best=d}
      }
    }
    if(label)return label;
    best=19;
    for(const q of rows){
      const d=Math.hypot(q.x-x,q.z-z);
      if(d<best){label=q.name.split(' (')[0];best=d}
    }
    return label||(x>374&&z<140?'Paddington Village':z<43?'North Campus':z<350?'Central Campus':'South Campus');
  }
  function draw(){
    const {x,z}=player.pos;
    ctx.save();ctx.translate(170,170);ctx.rotate(player.state.camYaw);
    ctx.drawImage(chart,(left-x)*3,(top-z)*3,W*3,H*3);
    ctx.translate(0,-142);ctx.rotate(-player.state.camYaw);
    ctx.fillStyle='#152033';ctx.beginPath();ctx.arc(0,0,19,0,7);ctx.fill();
    ctx.fillStyle='white';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText('N',0,8);ctx.restore();
    ctx.beginPath();ctx.moveTo(170,146);ctx.lineTo(187,186);ctx.lineTo(170,178);ctx.lineTo(153,186);ctx.closePath();
    ctx.strokeStyle='#13223a';ctx.lineWidth=7;ctx.stroke();ctx.fillStyle='#ffcf48';ctx.fill();
  }
  return {draw,open,location};
}
