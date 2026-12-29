// Small, self-contained menu illustrations. Only the selected poster is mounted.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const court=`<path d="M170 272 552-18M45 140l651 91M327 167l258-184" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="6"/>`;
const padel=`
  ${court}
  <g transform="translate(497 111) rotate(37)">
    <defs>
      <path id="blade" d="M0-88C59-88 83-38 75 5 68 43 28 83 14 117h-28C-28 83-68 43-75 5-83-38-59-88 0-88Z"/>
      <pattern id="holes" width="16" height="14" patternUnits="userSpaceOnUse"><circle cx="8" cy="7" r="3.6" fill="#030e22"/><path d="M5 9q3 4 6 0" fill="none" stroke="#6193a7"/></pattern>
    </defs>
    <use href="#blade" x="8" y="9" fill="#08172d" stroke="#112d44" stroke-width="6"/>
    <use href="#blade" fill="#153a58" stroke="#65ede6" stroke-width="5"/>
    <path d="M-64-29-6 56 67-36 54-55-4 13-52-54Z" fill="#ffce41"/>
    <path d="m-51-58 44 49 41-64Q-9-98-51-58" fill="#1289aa"/>
    <ellipse cy="-10" rx="62" ry="66" fill="url(#holes)"/>
    <path d="M-30 65Q0 74 30 65L0 104Z" fill="#0790bc" stroke="#061d31" stroke-width="7"/>
    <rect x="-14" y="110" width="29" height="114" rx="5" fill="#ebead5"/>
    <path stroke="#abb7b8" stroke-width="2.5" d="${repeat(10,i=>'M-14 '+(114+i*11)+'l29 6')}"/>
    <path stroke="#152c41" stroke-width="11" d="M-16 116h33m-34 102h34"/>
  </g>
  <g transform="translate(375 77) rotate(32)">
    <circle r="28" fill="#e3f852"/><path d="M-27 6a28 28 0 0 0 53-16Q7 19-27 6" fill="#a9c633"/>
    <path d="M-14-24q24 22-8 41M24-14Q-4 2 15 23" stroke="white" stroke-width="3" fill="none"/>
  </g>`;
const tableTennis=`
  ${court}
  <g transform="translate(490 111) rotate(39)">
    <path d="M-12 58h24l7 148h-38Z" fill="#ffc58a" stroke="#61383c" stroke-width="5"/>
    <path d="M-7 80H7l4 122h-22Z" fill="#192f53"/>
    <path d="M-80 18C-84-125 92-114 89 13 89 67 41 79 22 103h-42C-27 77-80 80-80 18" fill="#1b2341"/>
    <path d="M-81 11C-83-112 81-112 81 11 81 57 36 77 17 96h-34C-36 77-81 57-81 11" fill="#ffdb9b"/>
    <path d="M-81 7C-83-117 81-117 81 7Q81 42 52 63H-52Q-81 42-81 7" fill="#ff4b4e"/>
    <path d="M-66 48 63-48Q105 17 52 63H-52Z" fill="#e63346"/>
    <path stroke="#16213d" stroke-width="9" d="M-55 63H55"/>
  </g>
  <circle cx="368" cy="74" r="24" fill="#fffaf0"/><path d="M345 80q26 23 46-12a24 24 0 0 1-46 12" fill="#c9e4ee"/>`;
const basketball=`
  <g fill="none" stroke="#ffdbbd" stroke-width="6" opacity=".58"><circle cx="470" cy="141" r="170"/><path d="m184 0 190 261M0 175 506-13"/></g>
  <g transform="translate(490 114) rotate(-25)">
    <circle r="103" fill="#ff8636" stroke="#271e32" stroke-width="6"/>
    <path d="M-98 29A103 103 0 0 0 80-65Q76 43-98 29" fill="#e14e25"/>
    <path d="M-78-42Q-62-86 4-89Q-39-78-78-42" fill="#ffc260"/>
    <path d="M-103 0q103-28 206 0M-18-102q-38 102 0 204M-84-60q74 51 7 130M65-80Q-22-14 61 82" fill="none" stroke="#301e32" stroke-width="7"/>
  </g>`;
const sprint=`
  <path d="M0 226 660 51V248H0Z" fill="#ce5442"/>
  <path d="M0 262 660 69M162 293 670 99M395 302 670 143" stroke="#ffd8aa" stroke-width="5"/>
  <g transform="translate(488 112) rotate(17)" stroke-linejoin="round">
    <path d="M-210 0H-76M-245 21H-108M-199 42H-85" stroke="#ffc742" stroke-width="8" stroke-linecap="round"/>
    <path d="M-103 20-98-25Q-97-38-87-33L-60-21Q-32-15-23-49Q-20-58-8-50L25-17 85 7Q124 12 121 38L84 57H-102Z" fill="#0e2441" opacity=".38" transform="translate(-18 25)"/>
    <path d="M-108 27-99-26Q-97-41-86-35L-65-23Q-35-13-23-48Q-17-63-6-51L23-25 72-3 95 1Q120 6 121 28L74 46H-98Z" fill="#ffcc43" stroke="#0e2340" stroke-width="5"/>
    <path d="M-99-26Q-94-38-86-34L-65-23Q-35-13-23-48L-1-19Q-27 11-70-6Z" fill="#12355b"/>
    <path d="M-106 20-102-4Q-75-11-52 27ZM25 31 60-4Q72-1 92 4L77 26Z" fill="#f48939"/>
    <path d="m-46 25 24-29L-9 1-34 32M-24 32 0 4l12 5-21 25" fill="#fff4d6"/>
    <path d="M-10-41-24-27M6-30-9-17M22-22 7-10M39-15 25-4" stroke="white" stroke-width="6" stroke-linecap="round"/>
    <path d="M-105 11Q-57 21-24 25T84 24Q107 22 121 12L124 26Q111 52 53 54L-107 48Q-119 31-105 11Z" fill="#fff3d9" stroke="#0e2340" stroke-width="5"/>
    <path d="M-96 35-55 39M-38 39l74 4M49 43Q84 45 102 34" stroke="#12b7d2" stroke-width="6" stroke-linecap="round"/>
  </g>`;
const rings=`
  <path d="M120 260 328-10h65L190 260zm101 0L427-10h21L242 260z" fill="#97ffd4" opacity=".15"/>
  ${[0,1].map(i=>`<g transform="translate(${422+i*137} ${103+i*27}) rotate(${i?-5:6})">
    <circle cx="6" cy="9" r="56" fill="none" stroke="#143244" stroke-width="18"/>
    <circle r="56" stroke="#ffe3a5" stroke-width="17" fill="none"/>
    <path d="M-56 0a56 56 0 0 0 112 0" stroke-width="14" stroke="#ffb659" fill="none"/>
    <rect x="-14" y="-174" width="28" height="130" rx="4" fill="#14233a"/>
    <path d="M-7-160V-52M7-160V-52" stroke="#688e9a" stroke-dasharray="3 4" stroke-width="2"/>
    <path d="M-17-90h34" stroke="#d0dce3" stroke-width="12"/>
  </g>`).join('')}`;
const weights=`
  <path d="M165 254 645-16h65L240 254ZM341 265 660 85v14L380 254Z" fill="#93cdf2" opacity=".3"/>
  <g transform="translate(485 114) rotate(-22)">
    <rect x="-157" y="-10" width="314" height="20" fill="#92a7bc"/><path d="M-157-5h310" stroke="#fff6d8" stroke-width="6"/>
    ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
      <rect x="58" y="-70" width="36" height="140" rx="8" fill="#1c3149"/>
      <rect x="65" y="-70" width="18" height="140" rx="4" fill="#335877"/>
      <rect x="96" y="-59" width="27" height="118" rx="7" fill="#f45939"/>
      <path d="M106-53v91" stroke="#ff9f5e" stroke-width="8"/>
      <rect x="125" y="-22" width="11" height="44" rx="3" fill="#1a304a"/>
    </g>`).join('')}
  </g>`;
const walk=`
  <circle cx="556" cy="79" r="55" fill="#ffdf88"/>
  <path d="M0 160h322v-37l73 27h68V97h45v62h37v-24h19v-19h58v55h38v90H0Z" fill="#986673"/>
  <g transform="translate(443 18)">
    <path fill="#742f3c" d="M0 82h111v168H0z"/>
    <path fill="#b94c36" d="M4 88h80v157H4z"/>
    <path fill="#22304a" d="M-5 84 44 9l44 75h-93Z"/>
    <path fill="#18233b" d="M44 9l31 13 39 62H87Z"/>
    <path d="M44-4v28M-4 86h119M-5 181h120" stroke="#ffbd76" stroke-width="7"/>
    <circle cx="44" cy="134" r="34" fill="#fff0be" stroke="#482b33" stroke-width="6"/>
    <path d="M28 123l16 11 20-15" stroke="#1c2737" stroke-width="5" fill="none"/>
    ${repeat(12,i=>'<path transform="rotate('+30*i+' 44 134)" d="M44 106v6" stroke="#8b513b" stroke-width="3"/>')}
    ${repeat(3,i=>'<path transform="translate('+i*23+')" d="M13 255v-51q8-22 16 0v51Z" fill="#312c42"/>')}
  </g>`;
const car=`
  <path d="M0 161 660 85v164H0Z" fill="#384561"/><path d="M210 249 660 156m-381 0 381-47" stroke="#ffefa8" stroke-width="5" stroke-dasharray="72 38"/>
  <g transform="translate(491 110) rotate(-7)">
    <ellipse cy="65" rx="143" ry="17" fill="#14203a"/>
    ${[-99,65].map(x=>'<rect x="'+x+'" y="22" width="34" height="49" rx="8" fill="#101d34"/>').join('')}
    <path d="M-108 46V4l15-16 25-59q68-10 136 0l25 59 15 16v42Z" fill="#ffb329"/>
    <path d="M-76-20l18-42q58-7 116 0l18 42Z" fill="#162e50"/>
    <path d="m-49-62-18 42h36l34-46Z" fill="#446489"/>
    <path d="M-94-9H94L67 14H-67Z" fill="#ffda55"/>
    <path d="M-108 30h216v21h-216Z" fill="#172440"/>
    <path d="M-97 6l42 4 7 12-49-4ZM97 6l-42 4-7 12 49-4Z" fill="#fffad8"/>
    <path d="M-32 15h64l-8 17h-48Z" fill="#1a2a3b"/>
    <path d="M-23 43h46" stroke="white" stroke-width="10"/>
  </g>`;
const studio=`
  <g transform="translate(507 114) rotate(12) scale(.89)">
    <path d="M-79-61-109-34-148 68-97 83-52-14M79-61 109-34 148 68 97 83 52-14" fill="#fff1cf"/>
    <path d="M-79-61-31-86h62l48 25-11 164H-68Z" fill="#15294b"/>
    <path d="M-35-82Q0-10 35-82l-5-12h-60Z" fill="#ffbc38"/>
    <path d="M-68 95H68M0-49v151M-97-15l32 18M97-15 65 3" stroke="#f16441" stroke-width="6"/>
    <path d="M27-35v47h32V2H39v-37Z" fill="#f9e6ab"/>
    ${repeat(6,i=>'<circle cx="-10" cy="'+(i*22-38)+'" r="3.5" fill="#fff7ed"/>')}
  </g>`;

const volleyball=`
  <defs>
    <pattern id="vb-mesh" patternUnits="userSpaceOnUse" width="21" height="21">
      <path d="M0 21V0H21" fill="none" stroke="#073851" stroke-width="3"/>
    </pattern>
    <path id="vb-stripe" d="M0 0C-18-22-19-52-14-76A78 78 0 0 1 30-72Q25-41 43-20Z"/>
  </defs>
  <circle cx="555" cy="85" r="60" fill="#fff5c4"/>
  <path d="M0 180Q168 132 337 183T660 160V248H0Z" fill="#efbb67"/>
  <g transform="translate(0 120) rotate(-9)">
    <path d="M0 0H690V109H0Z" fill="url(#vb-mesh)"/>
    <path d="M0 0H690" stroke="#fff7d8" stroke-width="10"/>
    <path d="M0 110H690" stroke="#082842" stroke-width="5"/>
  </g>
  <ellipse cx="446" cy="222" rx="77" ry="9" fill="#b77b43"/>
  <g transform="translate(445 114) rotate(24)" stroke="#122c4c" stroke-width="3">
    <circle r="79" fill="#fffcdf"/>
    <use href="#vb-stripe" fill="#ffcb38"/>
    <use href="#vb-stripe" transform="rotate(120)" fill="#0771ba"/>
    <use href="#vb-stripe" transform="rotate(240)" fill="#ffcb38"/>
  </g>`;

const posters={
  volleyball:['#119eac',volleyball],
  padel:['#0986be',padel],tableTennis:['#138892',tableTennis],basketball:['#614d9f',basketball],
  sprint:['#177c99',sprint],gym:['#178a75',rings],weights:['#5365af',weights],map:['#ee915c',walk],vehicles:['#148aa5',car],person:['#ba5965',studio]
};
export function activityArt(id){
  const [colour,art]=posters[id];
  return `<svg viewBox="0 0 660 248" preserveAspectRatio="xMaxYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="660" height="248" fill="${colour}"/>
    <path d="M0 0h375L59 248H0ZM660 0v248H296Z" fill="#102646" opacity=".14"/>
    ${art}
  </svg>`;
}

// The route preview is drawn from the same centreline as the live radar.
export function raceArt(track){
  const route=track.samples.filter((_,i)=>i%4===0);
  const xs=route.map(p=>p[0]),zs=route.map(p=>p[1]);
  const x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,h=Math.max(...zs)-z;
  const scale=173/Math.max(w,h);
  const pt=([u,v])=>[+(110+(u-x-w/2)*scale).toFixed(1),+(110+(v-z-h/2)*scale).toFixed(1)];
  const line=route.map(pt).join(' ');
  const [a,b]=pt(route[0]),[u,v]=pt(track.samples.at(-1));
  return `<svg viewBox="0 0 660 248" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="track-sky" x2="1" y2=".25"><stop stop-color="#14234e"/><stop offset="1" stop-color="#0c78a5"/></linearGradient>
      <pattern id="track-check" width="36" height="36" patternUnits="userSpaceOnUse">
        <path fill="#fff" d="M0 0h18v18H0zm18 18h18v18H18z"/>
      </pattern>
    </defs>
    <rect fill="url(#track-sky)" width="660" height="248"/>
    <g transform="skewX(-31)">
      <rect width="497" height="248" fill="url(#track-check)" opacity=".09"/>
      <path d="M390 0h83v248h-83zm95 0h11v248h-11z" fill="#55faff" opacity=".13"/>
      <path d="M505 0h4v248h-4z" fill="#7af4ff" opacity=".43"/>
    </g>
  </svg>
  <svg class="track-outline" viewBox="0 0 220 220" fill="none" stroke-linejoin="round" aria-hidden="true">
    <polyline points="${line}" stroke="#0b254b" stroke-width="13"/>
    <polyline points="${line}" stroke="#ffcf48" stroke-width="7"/>
    <circle cx="${a}" cy="${b}" r="9" fill="#ffcf48" stroke="#0b254b" stroke-width="4"/>
    <g transform="translate(${u-10} ${v-10})">
      <rect width="20" height="20" rx="2" fill="white" stroke="#0b254b" stroke-width="4"/>
      <path fill="#10253f" d="M1 1h9v9H1zm9 9h9v9h-9z"/>
    </g>
  </svg>`;
}
