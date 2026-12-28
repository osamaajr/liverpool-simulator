import {court,bridgeDetails} from './alsop-court.js';
import {line} from './exterior.js';
import {walkableSurface} from '../geom.js';
import {surface} from '../garden.js';

// X runs south along the Alsop frontage. Depth runs east towards Peach Street.
export const west=line([115.6,51.5],[113.1,98.6]);
export const bridge={left:25,right:40.8};
const {left,right}=bridge;
const ramp=29,divider=31.35,start=8.8,foot=17.5,top=14.84;
const side=51.4,end=45.3,rise=.14,low=-4*rise,tread=.4;
const xy=(x,d)=>west.xy(x,-d);
export const alsopCut={ring:[[ramp,start],[side,start],[side,end],[ramp,end]].map(p=>xy(...p))};
export const alsopPaving=[[left,0],[side,0],[side,end],[left,end]].flatMap(p=>xy(...p));

// Both the visible steps and the walking surface come from these sections.
// The upper path beside the ramp continues to the Augustus John entrance.
function pavement(T,root){
  const {heightAt,band}=walkableSurface(),p=[],uv=[],colors=[];
  const point=(x,d,h)=>{const [a,b]=xy(x,d);return [a,h,b]};
  const cool=0xc6cbd3,edge=0x999da5,setts=0xb3c0d2;
  function panel(a,b,c,d,tint=cool){
    band(p,...[a,b,c,d].map(v=>point(...v)));
    const color=new T.Color(tint),scale=tint===setts?2.27:1.52;
    for(const [x,z,h] of [a,b,c,a,c,d]){
      uv.push(scale*x,scale*(z+h));colors.push(color.r,color.g,color.b);
    }
  }
  function floor(x,X,d,D,y=0,Y=y,color){
    panel([x,d,y],[X,d,y],[X,D,Y],[x,D,Y],color);
  }
  // The ground beyond the glass doors drops four 14 cm risers.
  floor(left,right,0,.36,0,0,edge);
  floor(left,right,.36,start);
  floor(left,ramp,start,15.13);
  floor(26.64,ramp,15.13,36.3);
  floor(ramp,divider,start,foot,0,low,0xb5bcc2);
  floor(divider,right,start,top-.6);
  floor(divider,right,top-.6,top,0,0,0xd6c599);
  function flight(at){
    for(let i=0;i<4;i++){
      const d=i*tread,y=-i*rise,h=y-rise;
      const strip=(u,U,a,b,tint)=>panel(at(0,u,a),at(1,u,a),at(1,U,b),at(0,U,b),tint);
      strip(d,d,y,h,0x8f8880);
      strip(d,d+tread,h,h,0xdcdad6);
    }
  }
  flight((s,d,y)=>[s?right:divider,top+d,y]);
  floor(divider,right,top+4*tread,foot,low,low,0xbfc4c8);
  // Blend the court into the level pavements at the south and east edges.
  const turn=47.35;
  floor(right,side,start,14.64);
  floor(right,turn,14.64,foot,0,low);
  panel([turn,14.64,0],[side,14.64,0],[side,foot,0],[turn,foot,low]);
  panel([turn,foot,low],[side,foot,0],[side,36.3,0],[turn,36.3,low]);
  floor(ramp,turn,foot,31,low);
  flight((s,d,y)=>[ramp+d,s?31:36.3,y]);
  // Cap the exposed ends of the terrace stairs down to the court paving.
  for(let i=0;i<3;i++){
    const x=ramp+i*tread,h=-(i+1)*rise;
    for(const d of [31,36.3])
      panel([x,d,low],[x+tread,d,low],[x+tread,d,h],[x,d,h],0x9d9995);
  }
  floor(ramp+4*tread,turn,31,36.3,low);
  // Keep the tables level and taper the landing into the longer rise
  // along the diagonal public footway to Peach Street.
  panel([ramp,36.3,low],[43.95,36.3,low],[41.35,42,low],[ramp,42,low]);
  floor(ramp,41.35,42,end,low,0,setts);
  panel([43.95,36.3,low],[turn,36.3,low],[turn,end,0],[43.95,end,0],setts);
  panel([41.35,42,low],[43.95,36.3,low],[43.95,end,0],[41.35,end,0],setts);
  panel([turn,36.3,low],[side,36.3,0],[side,end,0],[turn,end,0],setts);
  const material=surface(false,'concrete'),geo=new T.BufferGeometry();
  material.vertexColors=true;
  for(const [key,list,n] of [['position',p,3],['color',colors,3],['uv',uv,2]])
    geo.setAttribute(key,new T.Float32BufferAttribute(list,n));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo.translate(0,.021,0),material);
  mesh.name='Alsop · paved passage, ramp and courtyard';
  root.add(mesh);
  return (x,z)=>x>112&&x<161&&z>75&&z<107?heightAt(x,z,p):null;
}

const black=0x292e34,cream=0xf4f3ec,metal=0xadb4b7,brick=0x805d50;
function rails(model,materials){
  const {box,rod,obstacle}=model;
  function wall(x,a,b,h){
    box(x,h/2-.56,-(a+b)/2,.247,h+.06,b-a,0x65524a,materials.brick);
    box(x,h-.516,-(a+b)/2,.28,.055,b-a+.04,0x88817b);
  }
  for(const x of [ramp,divider]){
    const y=d=>low*Math.max(0,Math.min(1,(d-start)/(foot-start)));
    for(const h of [.55,.97]){
      for(const [a,b] of [[start-.42,start],[start,foot],[foot,foot+.4]])
        rod(x,y(a)+h,-a,x,y(b)+h,-b,.026,metal);
    }
    for(const d of [start-.42,start,start+2.9,start+5.8,foot,foot+.4]){
      const base=d===start-.42||d===foot+.4?.55:.015;
      rod(x,y(d)+base,-d,x,y(d)+.97,-d,.028,metal);
    }
    obstacle(x,-(start+foot)/2,.23,foot-start+.84,1,low);
  }
  wall(ramp,start,31,.62);
  wall(divider,start,top,.61);
  for(let i=0;i<4;i++)wall(divider,top+i*tread,top+(i+1)*tread,.61-(i+1)*rise);
  wall(divider,top+4*tread,foot+.4,.61+low);
  wall(right,14.55,foot,.61);
  obstacle(right,-16,.24,3,.12,low);
  // Low brick retaining wall and dark guard rail along the raised pub walk.
  for(let i=0;i<=6;i++){
    const d=18+i*2.15;
    rod(ramp,.056,-d,ramp,.932,-d,.031,black);
  }
  rod(ramp,.93,-18,ramp,.93,-31,.044,black);
  obstacle(ramp,-24.45,.25,13.1,.97,low);
  for(const d of [31.12,36.18]){
    rod(ramp-.3,.96,-d,ramp+1.7,.96+low,-d,.032,metal);
    for(const [x,y] of [[ramp-.3,0],[ramp+1.7,low]])rod(x,y,-d,x,.96+y,-d,.032,metal);
    obstacle(ramp+.7,-d,2.03,.076,1,low);
  }
}

export function passage(T,buildings,model,materials,poster,foyer){
  const {root,local,box,post,face,contact,obstacle,overhang}=model;
  const {art}=materials,span=right-left,mid=(left+right)/2;
  buildings.alsopFloor=pavement(T,root);
  // Only the upper storey stops the orbit camera. Keep the centre clear.
  obstacle(mid,-7.38,span,14.76,8.54,3.32);
  box(mid,3.34,-7.41,span,.062,14.83,cream);
  for(let i=1;i<10;i++)box(mid,3.307,-1.48*i,span,.009,.014,0xbab7ae);
  for(const x of [27.24,31.01,34.8,38.58]){
    for(const d of [1.77,5.45,9.1,12.92]){
      post(x,3.272,-d,.168,.08,black);
      post(x,3.229,-d,.134,.036,0xfffae3);
    }
  }
  // The printed glass turns the corner. The sliding entrance and its plaque
  // face across the passage, perpendicular to the Student Services windows.
  local(left,0,Math.PI/2,()=>{
    box(7.52,.111,.031,15.05,.19,.065,black);
    poster(3.24,6.17,art.career);
    foyer(8.02,.149,3.26);
    for(const x of [10.28,11.44,12.6,13.76,14.92])box(x,1.7,.012,.019,3.22,.017,0xbdbbb6);
    box(10.31,1.54,.052,.68,.88,.06,metal);
    face(10.31,1.54,.087,.65,.84,art.plaque);
    box(11.15,1.1,.046,.167,.294,.074,black);
    box(11.15,1.152,.089,.12,.07,.018,0x67cda1);
    overhang(7.53,3.31,.113,15.04,1.55);contact(7.52,.04,0,15.04,1.21);
  });
  local(right,-14.8,-Math.PI/2,()=>{
    box(7.4,1.64,-.066,14.8,3.35,.17,cream);
    box(7.4,.108,.049,14.8,.174,.08,black);
    for(let i=0;i<5;i++){
      const x=1.52+2.93*i;
      poster(x,2.848,art.vinyls[5-i]);
      box(x,1.682,.119,.062,2.43,.056,black);
      box(x,2.382,.12,2.834,.064,.055,black);
    }
    overhang(7.4,3.31,.172,14.8,1.55);contact(7.4,.04,0,14.8,1.21);
  });
  // Rear elevation: the upper ribbon spans the exit, with daylight below.
  local(47.58,-14.65,Math.PI-.023,()=>{
    box(10.45,5.91,-.14,20.94,5.19,.28,cream);
    box(10.45,8.5,.018,21,.12,.31,black);
    bridgeDetails(T,model,materials);
    box(3.39,1.4,-.247,6.78,3.9,.54,cream);
    box(3.39,.032,.025,6.78,.7,.08,black);
    for(const x of [1.72,4.96])poster(x,2.93,art.glass);
  });
  box(25.79,1.65,-15.69,1.64,3.32,1.16,cream);
  rails(model,materials);
  pub(model,materials);
  court(T,model,materials,low);
}

// The long brick return faces the picnic tables. Three white glazed bays
// project from its far end, where the entrance faces back along the terrace.
function pub(model,materials){
  const {local,box,face,rod,label,obstacle,contact,glass}=model;
  const {art}=materials;
  const [u,v,w,h]=art.pub;
  function pane(x,y,z,width,height,i,n){
    face(x,y,z,width,height,[u+i*w/n,v,w/n,h]);
    glass(x,y,z+.009,width,height);
  }
  const run=line([26.64,-15.13],[27.7,-36.52]);
  local(26.64,-15.13,run.angle,()=>{
    box(run.len/2,4.64,-.177,run.len+.05,9.52,.354,brick,materials.brick);
    box(run.len/2,9.41,.016,run.len+.17,.151,.255,black);
    for(let j=0;j<6;j++){
      const x=1.79+j*3.57;
      for(const y of [4.95,7.7]){
        box(x,y,.04,2.31,1.45,.118,cream);
        for(const s of [-1,1]){
          const shade=(j*3+s+(y>6?2:1))%5;
          face(x+s*.556,y,.106,1.056,1.318,shade<2?art.blinds[shade+2]:art.glass,0xb8c4c5);
        }
        box(x,y-.73,.08,2.41,.08,.206,metal);
      }
      if(j===0){
        box(x,1.409,.03,2.184,2.83,.121,cream);
        for(const s of [-1,1]){
          pane(x+s*.53,1.38,.097,.96,2.55,(s+1)/2,2);
          box(x+s*.53,1.04,.113,.98,.077,.062,cream);
        }
      }else{
        box(x,1.74,.055,2.45,1.89,.154,cream);
        for(const s of [-1,1])pane(x+s*.59,1.62,.14,1.106,1.47,(s+1)/2,2);
        face(x,2.486,.14,2.29,.283,art.glass);
        box(x,.8,.082,2.55,.08,.236,cream);
        box(x,3.24,.095,3.56,.186,.274,0xa49b8d);
      }
    }
    rod(0,3.03,.176,run.len,3.03,.176,.057,black);
    contact(run.len/2,.036,0,run.len,.8);
  });
  local(27.56,-36.3,0,()=>{
    box(1.78,-.27,.04,3.56,.6,.24,0x787677);
    box(1.78,1.55,.049,3.56,3.1,.222,cream);
    for(let i=0;i<4;i++){
      const x=.455+.88*i;
      pane(x,1.659,.168,.79,1.861,i,4);
      if(i<2){
        box(x,.4,.17,.807,.59,.045,0xd7d9d7);
        box(x,1.04,.211,.8,.07,.04,cream);
        box(.895+(i===0?-.08:.08),1.234,.242,.04,.38,.081,black);
      }
    }
    box(1.78,2.884,.196,3.665,.503,.15,black);
    box(1.78,2.884,.279,3.564,.421,.041,cream);
    label('THE AUGUSTUS JOHN',1.78,2.884,.335,3.22,.287,black,false);
  });
  local(31.12,-36.3,line([31.12,-36.3],[32.45,-45.28]).angle,()=>{
    for(let i=0;i<3;i++){
      const x=1.5+3.03*i;
      // The pub return stands above the lower terrace. The white plinth
      // continues around the bow, with a glazed fanlight in each arch.
      box(x,1.313,.067,3.03,3.886,.21,cream);
      box(x,-.079,.15,3.029,.97,.193,0x634737,materials.brick);
      box(x,.444,.187,3.038,.091,.17,0x51443a);
      box(x,1.396,.211,3.031,.085,.197,cream);
      box(x,2.007,.183,2.792,1.127,.064,black);
      box(x,3.191,.091,3.04,.198,.21,0x605958);
      for(const t of [-1,0,1]){
        pane(x+.924*t,2.003,.227,.863,1.065,t+1,3);
        box(x+.924*t,2.553,.246,.933,.082,.095,cream);
      }
      const y=k=>2.561+.452*Math.sin(k*Math.PI/18);
      for(let j=0;j<18;j++){
        const u=x-1.371+j*2.742/18,h=(y(j)+y(j+1))*.5-2.549;
        box(u+.076,2.548+h/2,.198,.153,h,.046,0x42474a);
        rod(u,y(j),.229,u+2.742/18,y(j+1),.229,.066,cream);
      }
      for(const u of [-.463,.463])box(x+u,2.767,.24,.061,.446,.059,cream);
    }
  });
}
