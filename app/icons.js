'use strict';
// Один векторный набор: сетка 24, линия 1.8, округлённые окончания
const UIIcons=(()=>{
 const paths={
  alarm:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M5 3 2 6m17-3 3 3M5 20l-2 2m16-2 2 2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 14h3m4 0h3m-10 4h3"/>',
  tasks:'<rect x="5" y="4" width="16" height="17" rx="3"/><path d="M9 4V3H3v14h2m4-6 2 2 5-5m-6 9h6"/>',
  pet:'<path d="M6 18a4 4 0 0 1-1-8 6 6 0 0 1 11-3 5.5 5.5 0 0 1 3 10c-2 5-10 5-13 1Z"/><path d="M9 12v1m6-1v1"/>',
  music:'<path d="M9 17V5l11-2v12M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>',
  progress:'<path d="M4 4v16h16M8 15l4-5 3 2 5-7m-5 0h5v5"/>',
  tech:'<path d="M4 7h3m4 0h9M4 17h9m4 0h3"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  help:'<path d="M9 8a3.2 3.2 0 0 1 6.2 1c0 2-3.2 2-3.2 5m0 4h.01"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  pencil:'<path d="m15 4 5 5M4 20l4-1L20 7a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/>',
  heart:'<path d="M20 5c-3-3-7-1-8 2-1-3-5-5-8-2-4 4 0 8 8 15 8-7 12-11 8-15Z"/>',
  sparkles:'<path d="m13 3 2.5 6.5L22 12l-6.5 2.5L13 21l-2.5-6.5L4 12l6.5-2.5L13 3ZM4 2v4M2 4h4"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  back:'<path d="m14 5-7 7 7 7"/>',
  photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',
  book:'<path d="M12 5v16M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2V4Z"/>',
  camera:'<rect x="3" y="6" width="18" height="15" rx="3"/><path d="m8 6 1-3h6l1 3"/><circle cx="12" cy="13" r="4"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  play:'<path d="m8 4 12 8-12 8V4Z"/>',
  kitchen:'<path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18M20 3c-4 3-5 7-5 10h5m0-10v18"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  flower:'<path d="M12 8c-5-9-10-1-5 3-10 1-4 9 2 5 0 10 9 6 7 0 9 4 10-5 2-6 6-7-3-10-6-2Z"/><circle cx="12" cy="12" r="2.5"/>',
  bow:'<path d="M10 10 3 5v14l7-5m4-4 7-5v14l-7-5"/><rect x="9" y="9" width="6" height="6" rx="2"/>',
  glasses:'<circle cx="6.5" cy="14" r="4.5"/><circle cx="17.5" cy="14" r="4.5"/><path d="M11 13h2M2 12l2-7m18 7-2-7"/>',
  headphones:'<path d="M4 14V9a8 8 0 0 1 16 0v5"/><rect x="2" y="12" width="5" height="9" rx="2"/><rect x="17" y="12" width="5" height="9" rx="2"/>',
  hat:'<path d="M6 15 8 4h8l2 11M6 12h12"/><ellipse cx="12" cy="17" rx="10" ry="4"/>',
  stars:'<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
  rays:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  sunrise:'<path d="M2 17h20M6 17a6 6 0 0 1 12 0M12 3v4M3 9l3 2m12 0 3-2M4 21h16"/>',
  aurora:'<path d="M3 6c5-6 13 6 18 0M3 12c5-6 13 6 18 0M3 18c5-6 13 6 18 0"/>'
 };
 function render(name){return `<svg class="ui-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]||paths.help}</svg>`;}
 return {render};
})();
