// Stroke icons share a 24 unit grid. Names match the corresponding controls.
const paths={
  speaker:'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  play:'M6 4 20 12 6 20Z',
  map:'M3 5 9 3 15 5 21 3V19L15 21 9 19 3 21Z M9 3V19 M15 5V21',
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2Z',
  sliders:'M2 7h4m5 0h11M2 17h11m5 0h4M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  keyboard:'M2 5h20v14H2ZM6 9h.25M10 9h.25M14 9h.25M18 9h.25M6 12h.25M10 12h.25M14 12h.25M18 12h.25M8 15h8',
  exit:'M11 3H4v18h7M9 12h12m-5-5 5 5-5 5',
  back:'M20 12H4m7-7-7 7 7 7',
  previous:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  undo:'M4 5v6h6M4 11c5-8 16-6 16 3 0 3-2 5-4 6',
  redo:'M20 5v6h-6m6 0C15 3 4 5 4 14c0 3 2 5 4 6',
  dice:'M3 6q0-3 3-3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3ZM7.5 7.5h.4v.4h-.4zM16 7.5h.4v.4H16zM11.8 11.8h.4v.4h-.4zM7.5 16h.4v.4h-.4zM16 16h.4v.4H16z',
  orbit:'M15 8c4 .4 7 2 7 4 0 2.4-4.5 4.3-10 4.3S2 14.4 2 12c0-2 3-3.6 7-4m-3-3 3 3-3 3',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 .9 6',
  tick:'M4 12l5 5L20 6',
  looks:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
  body:'M14.4 4.4a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0ZM4 8l5.5 1.5L9 15l-1.6 6M20 8l-5.5 1.5.5 5.5 1.6 6M12 15v6',
  face:'M7 3H4v4m13-4h3v4M4 17v4h3m13-4v4h-3M8 10v1m8-1v1m-7 4q3 3 6 0',
  hair:'M6 19C1 15 2 4 10 4c3-3 13 0 11 10l-3 6-1-8q-4 0-7-4c0 2-2 4-4 5zM9 16q3 7 6 0',
  outfit:'M8 3q4 6 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5z',
  extras:'M2 12l2-6h3m15 6-2-6h-3M10 13q2-2 4 0M10 14a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM22 14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  colour:'M4 20l1-5L17 3q1-1 2 0l2 2q1 1 0 2L9 19zM14 6l4 4'
};
export function icon(key){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<path d="'+paths[key]+'"/>';
  return svg;
}
