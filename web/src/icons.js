// Line icons drawn on a 24 by 24 grid, built as nodes so no markup is parsed at run time.
export const ICONS = {"book":[["path",{"d":"M4 5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2z"}],["path",{"d":"M4 20a2 2 0 0 0 2 2h14v-4"}]],"code":[["path",{"d":"m8 7-5 5 5 5M16 7l5 5-5 5"}]],"download":[["path",{"d":"M12 4v11M7 11l5 5 5-5M5 20h14"}]],"repo":[["circle",{"cx":6,"cy":6,"r":2.5}],["circle",{"cx":6,"cy":18,"r":2.5}],["circle",{"cx":18,"cy":8,"r":2.5}],["path",{"d":"M6 8.5v7M18 10.5c0 4-6 3-11 5.5"}]],"package":[["path",{"d":"M12 3 3 8v8l9 5 9-5V8z"}],["path",{"d":"m3 8 9 5 9-5M12 13v8"}]],"globe":[["circle",{"cx":12,"cy":12,"r":9}],["path",{"d":"M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"}]],"terminal":[["rect",{"x":3,"y":4,"width":18,"height":16,"rx":1}],["path",{"d":"m7 9 3 3-3 3M13 15h4"}]],"server":[["rect",{"x":4,"y":4,"width":16,"height":7,"rx":1}],["rect",{"x":4,"y":13,"width":16,"height":7,"rx":1}],["path",{"d":"M8 7.5h.01M8 16.5h.01"}]],"message":[["path",{"d":"M4 5h16v11H10l-5 4v-4H4z"}]],"form":[["rect",{"x":4,"y":3,"width":16,"height":18,"rx":1}],["path",{"d":"M8 8h8M8 12h8M8 16h4"}]],"list":[["path",{"d":"M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"}]],"info":[["circle",{"cx":12,"cy":12,"r":9}],["path",{"d":"M12 11v6M12 7.5h.01"}]],"edit":[["path",{"d":"M4 20h4L19 9l-4-4L4 16z"}],["path",{"d":"m13 7 4 4"}]],"alert":[["path",{"d":"M12 4 2 20h20z"}],["path",{"d":"M12 10v4M12 17h.01"}]],"copy":[["rect",{"x":9,"y":9,"width":11,"height":11,"rx":1}],["path",{"d":"M5 15H4V4h11v1"}]],"ci":[["rect",{"x":3,"y":5,"width":18,"height":14,"rx":1}],["circle",{"cx":9,"cy":11,"r":2}],["path",{"d":"M6 16c1-2.5 5-2.5 6 0M14 10h4M14 14h4"}]],"rut":[["path",{"d":"M4 21V4h10v17M14 10h6v11M2 21h20"}],["path",{"d":"M8 8h2M8 12h2M8 16h2"}]],"matricula":[["rect",{"x":2,"y":7,"width":20,"height":10,"rx":1}],["path",{"d":"M2 10.5h20M6 14h3M11 14h2M15 14h3"}]],"telefono":[["rect",{"x":7,"y":3,"width":10,"height":18,"rx":1}],["path",{"d":"M11 18h2"}]]};

export function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  for (const [tag, attributes] of ICONS[name]) {
    const shape = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attributes)) shape.setAttribute(key, value);
    svg.append(shape);
  }
  return svg;
}
