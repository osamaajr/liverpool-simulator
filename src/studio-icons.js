// Stroke icons share a 24 unit grid. Names match the corresponding controls.
const paths={
  volleyball:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 12Q9 8 11 2M12 12Q17 10 21 14M12 12Q9 17 3 16M15 3q-1 5 2 9M21 17q-5-3-9-2M5 19q2-4 1-7Q5 8 8 4',
  gamepad:'M7.5 5.5h9c3 0 3.9 2.8 4.7 6.8l.8 4.4c.5 3-2.1 3.9-3.8 2.1L15.5 16h-7l-2.7 2.8C4.1 20.6 1.5 19.7 2 16.7l.8-4.4c.8-4 1.7-6.8 4.7-6.8ZM8 9v4m-2-2h4m5 1h.3M17.7 10h.3',
  padel:'M5 21l5-5c1-1 2-1 4-1 5 0 10-7 5-11S7 5 7 10c0 2 0 3-1 4l-4 4ZM6 14l4 3M13 7h.1M10.5 9.5h.1M13.5 10h.1M16.5 7h.1M16 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  tableTennis:'M15 16h-3l-4 5-2-2 3-4-1-2-3-3C5 4 12 0 17 4q4 3 3 8M5 10l7 6m4 2a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  basketball:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M5 5l14 14M5 19 19 5M3 9a10 10 0 0 1 12 12M9 3a10 10 0 0 0 12 12',
  gym:'M2 3h20M7 3v9m10-9v9M3 16a4 4 0 1 1 8 0 4 4 0 1 1-8 0Zm10 0a4 4 0 1 1 8 0 4 4 0 1 1-8 0Z',
  weights:'M2 10v4m3-7v10m3-12v14m0-7h8m0-7v14m3-12v10m3-7v4',
  sprint:'M14 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM4 10l4-4 6 2 3 4h4M14 8l-4 6 5 2 1 5M10 14l-3 4H2',
  racing:'M4 21V4c5-4 10 4 16 0v11c-6 4-11-4-16 0M4 9.5c5-4 10 4 16 0M9 3v11m6-9v11',
  vehicles:'M3 10l2.6-6h12.8l2.6 6H3Zm0 0v8h18v-8m-17 8v2h3v-2m10 0v2h3v-2M6 14h2m8 0h2',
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
