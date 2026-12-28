import {line} from './exterior.js';
import {rng} from '../geom.js';

// The flat roofs have different ages, widths of felt and falls to the
// drains. Generate the surface once, independently of screen resolution.
function felt(T,mat){
  const g=mat.canvas(512,512),r=rng(346),n=512;
  g.fillStyle='#dededb';g.fillRect(0,0,n,n);
  for(let i=0;i<16;i++){
    g.fillStyle='rgba(99,102,104,'+r()*.078+')';
    g.fillRect(i*32,0,32,n);
    g.fillStyle='#574d442a';g.fillRect(i*32,0,1.25,n);
    g.fillRect(i*32,Math.floor(r()*n),32,1.1);
    g.fillStyle='#ffffff77';g.fillRect(i*32+1.25,0,1,n);
  }
  // Fine aggregate, patches at low spots, and staining below each edge.
  for(const [x,z,size] of [[.18,.4,31],[.75,.86,28],[.88,.21,16],[.49,.91,15],[.095,.779,10]]){
    for(let k=0;k<104;k++){
      const a=r()*Math.PI*2,d=r()*size;
      g.fillStyle=k%4?'#82755108':'#6b614707';
      g.beginPath();g.ellipse(x*n+d*Math.cos(a),z*n+d*Math.sin(a),1+r()*size*.59,
        .4+r()*size*.48,a,0,Math.PI*2);g.fill();
    }
  }
  for(let k=0;k<4;k++){
    const grad=g.createLinearGradient(0,0,0,22);
    grad.addColorStop(0,'#28241f77');grad.addColorStop(1,'#6a603000');
    g.fillStyle=grad;g.fillRect(0,0,n,22);g.translate(n,0);g.rotate(Math.PI/2);
  }
  const pixels=g.getImageData(0,0,n,n);
  for(let j=0;j<pixels.data.length;j+=4){
    const v=(r()-.5)*39;
    for(let k=0;k<3;k++)pixels.data[j+k]+=v;
  }
  g.putImageData(pixels,0,0);
  const roof=new T.MeshLambertMaterial({vertexColors:true,map:mat.texture(g)});
  roof.userData.uv=true;
  return roof;
}

export function laboratoryRoofs(T,m,mat,{pitch}){
  const {box,rod,post,solid,orient,local,glass}=m;
  const surface=felt(T,mat),sheet=new T.PlaneGeometry().rotateX(-Math.PI/2);
  const lead=0x66696b,iron=0x373d41,cap=0xb4b2a6,tile=0x995648,zinc=0xd4d5cf;
  function deck(x,y,z,w,d,tint){
    box(x,y-.093,z,w,.128,d,lead);
    solid(sheet,x,y,z,w,1,d,tint,surface);
  }
  function parapet(x,y,z,w,d){
    for(const s of [-1,1]){
      box(x+s*w/2,y+.092,z,.14,.224,d,0x918f88);
      box(x,y+.092,z+s*d/2,w,.224,.14,0x918f88);
      box(x+s*w/2,y+.215,z,.212,.06,d+.2,cap);
      box(x,y+.215,z+s*d/2,w-.21,.06,.212,cap);
    }
  }
  function guard(x,z,y,length){
    const n=Math.ceil(length/2.07);
    for(let j=0;j<=n;j++){
      const t=z-j*length/n;
      box(x,y+.48,t,.044,1.04,.045,0x595f60);
      box(x,y+.066,t,.298,.121,.267,lead);
    }
    for(const dy of [.52,.972])rod(x,y+dy,z,x,y+dy,z-length,.027,0x828788);
  }
  // Thompson Yates. The rear third is a stepped clerestory above the
  // flat laboratory range. Its two returns meet the stair bay at the west.
  orient(line([-30.4,-62.9],[-32.1,-41.4]));
  deck(10.82,15.306,-7.635,21.39,15.02,0xc8c5be);
  for(const u of [5.14,10.61])box(u,15.357,-7.63,.102,.105,14.99,0x979696);
  box(6.702,15.372,-7.91,1.13,.124,1.146,0xedebe0);
  box(6.702,15.441,-7.91,.811,.044,.814,0xb8bec1);
  const steps=[[14.15,21.39,1.23,8.88,17.72],[14.12,20.96,8.88,14.54,18.17]];
  for(const [l,r,a,b,h] of steps){
    const x=(l+r)/2,z=-(a+b)/2;
    box(x,(h+15.18)/2,z,r-l,h-15.34,b-a,0x8c483a,mat.brick);
    deck(x,h,z,r-l+.07,b-a+.08,0xc5c1b7);
    parapet(x,h,z,r-l-.12,b-a-.12);
    for(let j=0;j<5;j++){
      const w=(r-l-.56)/5,u=l+.28+(j+.5)*w;
      box(u,h-1.12,-a+.047,w,1.368,.123,iron);
      box(u,h-1.12,-a+.119,w-.126,1.17,.032,0x495661);
      glass(u,h-1.12,-a+.141,w-.13,1.168);
      box(u,h-.908,-a+.16,w,.052,.053,cap);
    }
    box(x,h-1.83,-a+.116,r-l-.14,.094,.249,cap);
    for(let j=0;j<4;j++){
      const v=-(a+(b-a)*(j+.5)/4);
      box(l-.021,h-1.087,v,.092,1.233,(b-a)/4-.135,iron);
      for(let k=0;k<7;k++)box(l-.102,h-1.564+k*.159,v,.178,.073,(b-a)/4-.24,lead);
    }
  }
  guard(12.172,-.48,15.315,14.37);
  guard(.412,-.48,15.315,14.37);
  // Two flights up the outside of the museum return. The ladder rises
  // from the roof of the lower wing, above the stone cornice.
  orient(line([-15.1,-61.7],[-30.4,-62.9]));
  for(const [x,base,top] of [[2.35,4.41,9.05],[1.29,9.05,15.43]]){
    box(1.847,top-.098,.856,2.29,.182,1.58,iron);
    for(const s of [-1,1]){
      rod(x+s*.32,base,.92,x+s*.32,top+1.03,.92,.041,iron);
      for(const h of [base+.38,top-1.5,top-.32])rod(x+s*.32,h,.11,x+s*.32,h,.926,.04,lead);
      box(1.84+s*1.106,top+.49,1.57,.058,1.07,.062,iron);
      rod(1.84+s*1.106,top+1,1.57,1.84+s*1.106,top+1,.25,.036,iron);
    }
    for(let h=base+.203;h<top;h+=.288)rod(x-.32,h,.92,x+.32,h,.92,.025,iron);
    for(const h of [top+.47,top+1])box(1.847,h,1.565,2.27,.052,.058,iron);
  }

  // Johnston. Pale membrane, external safety rails, outlets on the
  // long edges and small stepped heads flanking the Quadrangle gables.
  orient(line([9.4,-63.5],[-4.6,-61.9]));
  box(7.045,15.246,-10.77,14.05,.724,21.57,0x874335,mat.brick);
  deck(7.04,15.649,-10.78,14.104,21.73,0xc1ccd1);
  parapet(7.04,15.649,-10.78,13.97,21.62);
  for(const x of [.654,13.404]){
    guard(x,-.61,15.65,20.62);
    for(let j=0;j<6;j++){
      box(x,15.675,-2.25-j*3.27,.362,.046,.45,0x646563);
      for(let k=-1;k<=1;k++)box(x+.091*k,15.706,-2.25-j*3.27,.042,.035,.409,0x999c94);
    }
  }
  local(13.41,0,Math.PI/2,()=>guard(.62,0,15.65,12.76));
  for(const [x,z,w,d,h] of [[11.76,-21.88,4.39,3.15,16.712],[14.302,-22.6,3.2,4.63,15.95]]){
    box(x,(h+11.86)/2,z,w,h-12.16,d,0x804433,mat.brick);
    deck(x,h,z,w+.16,d+.2,0xb7ada0);
    parapet(x,h,z,w-.062,d-.064);
  }
  box(10.042,17.076,-21.31,1.61,.805,1.672,0x958e7c);
  box(10.042,17.49,-21.31,1.7,.135,1.755,0xd8d3be);
  // Cover the two long back slopes with the same slate as Whelan.
  for(const [a,b,h,r,d] of [[[-35.4,-22.8],[-.6,-25.9],12.15,4.4,14],
      [[-1.3,-31.8],[12.29,-33.19],14.9,4.3,10.4]]){
    const f=line(a,b),w=f.len;
    orient(f);
    pitch([w,h+.18,-d],[0,h+.18,-d],[0,h+r+.18,-d/2],[w,h+r+.18,-d/2],0x808282);
    rod(.03,h+r+.19,-d/2,w-.03,h+r+.19,-d/2,.113,0x997560);
    box(w/2,h+.12,-d-.098,w,.16,.209,iron);
    if(d===14){
      for(let j=0;j<6;j++){
        const x=19.14+j*2.65;
        box(x,12.39,-14,.94,.61,.92,0x814330,mat.brick);
        box(x,12.71,-14,1.02,.108,1.006,cap);
      }
    }
  }

  // George Holt. Three small cross roofs back onto the slate spine.
  // The air plant is in the two valleys, with folded sheet-metal returns.
  orient(line([36.5,-63.1],[15.6,-61.1]));
  deck(10.505,16.49,-12.25,21.01,13.45,0x92908c);
  for(let i=0;i<3;i++){
    const x=3.502+7*i,a=[x-3.495,16.415,.533],b=[x+3.495,16.415,.533];
    const c=[x+3.495,16.415,-6.32],d=[x-3.495,16.415,-6.32];
    const p=[x,20.01,.533],q=[x,20.01,-3.468];
    pitch(a,d,q,p);pitch(c,b,p,q);pitch(d,c,q,null,0x83827c);
    rod(...p,...q,.092,tile);
    for(const to of [c,d])rod(...q,...to,.072,lead);
    box(x,16.449,-6.39,7.01,.13,.238,iron);
  }
  // Fold the spine down to the valleys either side of the ridge.
  const apex=[10.492,20.343,-9.634],foot=[10.492,20.343,-17.75];
  for(const [z,p] of [[-6.34,apex],[-19.258,foot]]){
    const a=[6.472,16.396,z],b=[14.512,16.396,z];
    pitch(a,b,p);
    for(const end of [a,b])rod(...end,...p,.084,lead);
  }
  for(const x of [6.472,14.512])pitch([x,16.396,-6.34],[x,16.396,-19.258],foot,apex);
  rod(...apex,...foot,.109,tile);
  for(const [x,s] of [[4.003,1],[16.932,-1]]){
    box(x,16.715,-12.48,4.08,.473,9.947,0x45494b);
    box(x,17.458,-12.37,2.926,1.304,6.722,0x858785);
    for(let k=-1;k<=1;k++)box(x,18.12,-12.37+2.19*k,2.975,.117,2.143,0x9ea099);
    for(let i=0;i<9;i++)box(x,17.003+.112*i,-8.989,2.56,.052,.084,lead);
    // Long outside leg, shorter return and the elbow into the plant.
    function sleeve(u,z,w,d,h){
      const n=Math.ceil(Math.max(w,d)/1.21);
      box(u,h,z,w,.74,d,zinc);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n-.5;
        if(w>d)box(u+w*t,h,z,.052,.799,d+.061,0xa9aba7);
        else box(u,h,z+t*d,w+.061,.799,.056,0xa9aba7);
      }
    }
    const bend=s>0?-16.62:-8.33;
    sleeve(x-1.428*s,-12.47,.847,9.1,18.59);
    sleeve(x+.056*s,bend,2.127,.824,18.59);
    sleeve(x+1.526*s,bend+s*2.688,.866,6.21,18.59);
    sleeve(x+2.64*s,bend+s*5.38,1.373,.817,18.59);
    for(const u of [-1.428,1.526]){
      box(x+u*s,17.441,bend+.39*s,.789,1.479,.94,0xb9bbb9);
      box(x+u*s,17.347,bend+5.218*s,.797,1.762,.771,0xc4c5c4);
    }
    for(let i=-1;i<=1;i++)post(x+2.16*s,17.275,-12.428+i*1.983,.101,1.313,iron);
    guard(x-3.09*s,-6.658,16.52,11.913);
  }
  m.finish('Dover Street · laboratory roofs and plant',167);
  m.matrix.identity();
}
