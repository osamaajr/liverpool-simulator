import {line} from './exterior.js';
import {plaza} from './library-walk.js';

// Way 47123111 in local metres. Keep the change in width at midspan in
// both the soffit and the collider, including the narrower library end.
export const oxfordLink={
  minHeight:5.4,h:12.87,
  outline:[[15.35,-70.74],[8.5,-70.64],[8.27,-78.84],[8.22,-87.14],[15.39,-87.19],[15.44,-78.88]]
};
export function oxfordBridge(m,brick,pane){
  const {box,slab,local,finish,orient,overhang}=m;
  const {minHeight:base,h:top,outline}=oxfordLink;
  const red=0x894f46,alloy=0xd1d4d2,cement=0xc0bdb5,ink=0x313538;
  orient(plaza);
  slab(outline,base+.25,.25,0x958e83);
  slab(outline,top-.12,top-base-.37,red);
  slab(outline,top,.12,0x575955);
  box(11.8,9.1,-87.3,7.13,7.35,.41,red,brick);
  for(let i=0;i<6;i++)box(11.9,base-.005,-86.64+3.09*i,5.76,.013,.041,0x554f49);
  for(const x of [8.92,14.87]){
    box(x,base-.013,-78.88,.19,.026,16.52,ink);
    box(x,top+.043,-78.88,.13,.092,16.47,cement);
  }
  // Five projecting square surrounds above ten narrow opening casements
  // on each face. Measure along the two edges to keep the centre bay whole.
  for(const [a,b,c] of [[3,2,1],[0,5,4]]){
    const first=line(outline[a],outline[b]),last=line(outline[b],outline[c]);
    for(const edge of [first,last]){
      const w=edge.len;
      local(...edge.xy(0,0),edge.angle,()=>{
        box(w/2,9.16,.012,w+.012,7.26,.08,red,brick);
        box(w/2,base+.105,.039,w,.135,.139,0x56453f);
        box(w/2,top-.031,.061,w,.079,.144,ink);
        box(w/2,top+.001,.061,w,.026,.178,alloy);
      });
    }
    for(const upper of [true,false]){
      const count=upper?5:10,pitch=(first.len+last.len-1.76)/count;
      const y=upper?10.62:6.95,w=upper?2.72:1.054,h=upper?2.79:1.87;
      const trim=upper?.236:.047,depth=upper?.38:.087;
      const clear=w-2*trim,glass=h-2*trim;
      for(let j=0;j<count;j++){
        const at=.88+(j+.5)*pitch,edge=at<first.len?first:last;
        local(...edge.xy(edge===first?at:at-first.len,0),edge.angle,()=>{
          box(0,y,.09,w+.06,h+.057,.132,ink);
          pane(0,y,.174,clear,glass,upper?0xc4d5e9:0x95b2ce);
          for(const s of [-1,1]){
            box(s*(w-trim)/2,y,.088+depth/2,trim,h,depth,upper?cement:alloy);
            box(0,y+s*(h-trim)/2,.088+depth/2,clear,trim,depth,upper?cement:alloy);
            if(upper)box(s*(clear-.052)/2,y,.242,.052,glass,.068,alloy);
          }
          box(0,y-.166*glass,.245,clear,.061,.071,alloy);
          box(0,y-h/2,.091+depth/2,w,.057,depth+.092,upper?0x6b6965:alloy);
          if(upper)overhang(0,y-h/2,.063,w,.32);
        });
      }
    }
  }
  finish('Oxford Street · two-storey bridge to Oliver Lodge');
}

// The projecting rainscreen overlaps the tall glazed link, leaving
// a continuous strip of glass below the cladding on Library Plaza.
export function glazedLink(m,edge,width,glass){
  const {box,overhang}=m;
  const half=width/2,steel=0x42484c,reveal=0x252b31,alloy=0x969c9c;
  const count=Math.round(width/1.62),step=width/count;
  box(half,6.63,-.225,width,13.26,.43,reveal);
  for(const y of [3.73,8.35,12.97]){
    box(half,y,.032,width,.62,.086,steel);
    box(half,y-.307,.093,width,.056,.09,alloy);
    box(half,y+.307,.093,width,.056,.09,alloy);
  }
  for(let j=0;j<count;j++){
    const x=(j+.5)*step;
    for(const [bottom,top] of [[.11,3.42],[4.04,8.04],[8.66,12.66]]){
      glass(x,(bottom+top)/2,.074,step,top-bottom,bottom<1?0xadc7c3:0x99b8c5);
      box(x,top-.58,.12,step,.059,.083,alloy);
      if(bottom>1){
        box(x,top-1.38,.131,step,.072,.11,steel);
        box(x,bottom+.92,.11,step,.156,.084,0x8c4132);
      }
    }
  }
  for(let j=0;j<=count;j++){
    box(step*j,6.64,.129,.073,13.28,.156,steel);
    box(step*j,6.64,.213,.04,13.28,.025,alloy);
  }
  box(half,13.32,.085,width+.08,.156,.38,alloy);
  if(edge!==11)return;

  // Stop the panel joints at the reveals. The lower strip turns down
  // into a tall pane at its left end.
  const x0=width*.162,w=width*.632,base=3.61,top=13.53;
  const cols=[0,.115,.275,.355,.495,.61,.735,.855,1];
  const rows=[base,4.36,5.26,6.22,7.15,7.99,9.33,10.23,11.39,12.76,top];
  box(x0+w/2,(base+top)/2,.639,w,top-base,.856,reveal);
  const strips=[[3,7,6,7,4],[2,6,3,4,3],[1,2,1,4,1]];
  for(let i=0;i<cols.length-1;i++)for(let j=0;j<rows.length-1;j++){
    if(strips.some(([a,b,c,d])=>i>=a&&i<b&&j>=c&&j<d))continue;
    const x=x0+w*(cols[i]+cols[i+1])/2,y=(rows[j]+rows[j+1])/2;
    box(x,y,1.186,w*(cols[i+1]-cols[i])-.021,rows[j+1]-rows[j]-.019,.239,0xeeeae0);
  }
  for(const [a,b,c,d,n] of strips){
    const left=x0+w*cols[a],pitch=w*(cols[b]-cols[a])/n,y=rows[c],Y=rows[d];
    for(let j=0;j<n;j++){
      glass(left+(j+.5)*pitch,(y+Y)/2,1.099,pitch,Y-y,0xb0ccd8);
      box(left+j*pitch,(y+Y)/2,1.15,.085,Y-y,.116,reveal);
    }
    for(const h of [y,Y])box(left+n*pitch/2,h,1.185,n*pitch,.083,.235,reveal);
  }
  for(const x of [x0,x0+w])box(x,(top+base)/2,.71,.062,top-base,1.199,0xd7d3ca);
  box(x0+w/2,top,.715,w+.141,.08,1.297,alloy);
  box(x0+w/2,base,.715,w,.08,1.2,steel);
  overhang(x0+w/2,base,.241,w,1.26);
}
