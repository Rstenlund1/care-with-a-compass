/* Shared outline illustrations. Each glyph has an adjacent text label. */
(function(root){
  "use strict";
  const shapes = {
    home:"M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1z",
    school:"M2 21h20M4 21V10l8-5 8 5v11M12 5V2h5l-1 1.5L17 5h-5M9 21v-6h6v6M7 11v1m10-1v1m-5-3v1",
    family:"M2 11 12 3l10 8M4 10v10h16V10M7 17v-1a3 3 0 0 1 6 0v1m-5-6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 5a2 2 0 0 1 4 0v1m-3-5a1 1 0 1 0 2 0 1 1 0 1 0-2 0",
    references:"M6 4h12v17l-6-4-6 4V4z",
    external:"M13 4h7v7M20 4 10 14M9 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4",
    book:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    lab:"M8 5h8m-5 0V3h2v2M7 5H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M12 18v3M8 21h8M7 14l3-3 3 2 4-5M14 8h3v3",
    journal:"M6 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v18M11 8h6m-6 4h4M3 8h2m-2 8h2",
    assessment:"M9 5H6a2 2 0 0 0-2 2v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 14l3 3 5-6",
    users:"M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M16 3a4 4 0 0 1 0 8m2 3a5 5 0 0 1 4 5v2",
    calculator:"M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2M8 6h8v3H8zM8 13h.4m3.5 0h.4m3.5 0h.4M8 17h.4m3.5 0h.4m3.5 0v-4",
    workshops:"M2 7l10-5 10 5-10 5L2 7ZM2 12l10 5 10-5M2 17l10 5 10-5",
    disaster:"M2 19h20L14 5 6 19M10 12l3 2 2-2 3 .5M2 19l5-10 2.5 4M4 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
    safety:"M3 17v-5l2.5-6A2 2 0 0 1 7 5h10a2 2 0 0 1 1.5 1L21 12v5H3ZM4 17v3h3v-3m10 0v3h3v-3M3.5 11h17M6 14h2m8 0h2M2 9h2m16 0h2",
    health:"M12 9C8 6 3 8 3 13c0 4 3 9 6 8 2-.7 4-.7 6 0 3 1 6-4 6-8 0-5-5-7-9-4ZM12 9c0-4-2-5-4-6m4 4c0-3 3-5 7-5 0 3-2 5-7 5M7 12q-1 2 1 4",
    infants:"M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10ZM12 16l-3.5-3.7c-2.2-2.9 1.6-5.5 3.5-3 1.9-2.5 5.7.1 3.5 3Z",
    baby:"M4 11a8 8 0 0 1 16 0c3.5 0 3 5-.5 5a8 8 0 0 1-15 0C1 16 .5 11 4 11ZM10 4c-1 4 4 4 4 1M9 12h.1M15 12h.1M10 16q2 2 4 0",
    premises:"M2 11 12 3l10 8M5 10v10h14V10M9 14l2 2 4-5",
    pests:"M7 12a5 5 0 0 1 10 0v4a5 5 0 0 1-10 0zM9 8V7a3 3 0 0 1 6 0v1M8 2l2 2m6-2-2 2M7 11C4 11 4 9 4 8m13 3c3 0 3-2 3-3M7 15H3m14 0h4M7 18q-3 0-3 3m13-3q3 0 3 3M12 12v9",
    check:"M5 12l4 4L19 6", arrow:"M4 12h16m-6-6 6 6-6 6",chevron:"m9 6 6 6-6 6",
    clock:"M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M12 6v6l4 2",
    list:"M9 6h12M9 12h12M9 18h12M3 6h.5M3 12h.5M3 18h.5",
    briefcase:"M3 7h18v13H3zM9 7V4h6v3M3 11q9 5 18 0m-9 1v3",
    shield:"M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10ZM9 12l2 2 4-4",
    menu:"M3 6h18M3 12h18M3 18h18"
  };
  // The brand mark always uses the same artwork as the course header.
  function svg(name,size=22){
    if(!Object.prototype.hasOwnProperty.call(shapes,name)){
      return '<span class="compass-icon compass-mark" aria-hidden="true" style="--mark-size:'+size+'px;background-image:url(images/compass-rose.svg?v=11.5.3)"></span>';
    }
    return '<svg class="compass-icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+shapes[name]+'"/></svg>';
  }
  root.CompassIcons=Object.freeze({svg});
})(window);
