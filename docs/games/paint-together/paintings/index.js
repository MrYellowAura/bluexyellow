/** All paintings. New ones need only an entry in one of these files. */
import easy from "./easy.js";
import medium from "./medium.js";
import hard from "./hard.js";
import duo from "./duo.js";

/** @typedef {{id:string,title:string,style:string,level:"easy"|"medium"|"hard",paper:string,colors:string[],defs?:string,filter?:"wet"|"cut"|"oil",steps:[[string,string],[string,string]][], duo?:boolean}} Painting   duo: each player keeps one part until the end */
/** @type {Painting[]} */
export const PAINTINGS = [...easy, ...medium, ...hard, ...duo];
export const paintingOf = (id) => PAINTINGS.find((p) => p.id === id) ?? null;
export const LEVELS = { easy: { label: "Easy", steps: [3, 4] }, medium: { label: "Medium", steps: [4, 5] }, hard: { label: "Hard", steps: [5, 6] } };
/** The paintings for a setting. "duo" shows all paintings for two; they are also in the list of their own level. */
export const paintingsFor = (level) => PAINTINGS.filter((p) => (level === "duo" ? p.duo : p.level === level));

/** Rough edges, paper shadows and visible brushes for the examples. */
const FILTERS = {
  wet: '<filter id="pt-wet" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="13" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .8 0 0 0 -.36" result="n"/><feComposite in="n" in2="d" operator="in" result="l"/><feMerge><feMergeNode in="d"/><feMergeNode in="l"/></feMerge></filter>',
  cut: '<filter id="pt-cut" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="3" dy="7" stdDeviation="6" flood-color="#2a150a" flood-opacity=".55"/></filter>',
  oil: '<filter id="pt-oil" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".035 .012" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="12" xChannelSelector="R" yChannelSelector="G"/></filter>'
};

/** The example as SVG. @param {Painting} p @param {number} [until] only this many steps */
export function exampleSvg(p, until = p.steps.length) {
  const each = p.filter === "cut";
  const wrap = (art) => (each ? `<g filter="url(#pt-cut)">${art}</g>` : art);
  const art = p.steps.slice(0, until).flat().map(([, shapes]) => wrap(shapes)).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" class="pt-example"><defs>${p.defs ?? ""}${FILTERS[p.filter] ?? ""}</defs><path d="M0 0H1200V900H0Z" fill="${p.paper}"/>${p.filter && !each ? `<g filter="url(#pt-${p.filter})">${art}</g>` : art}</svg>`;
}
/** The shapes of a task without shadows and light effects. A colour gradient becomes one plain colour. */
export const areaSvg = (shapes) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="600" height="450"><style>*{opacity:1!important;filter:none!important}</style>${shapes.replace(/(fill|stroke)="url[^"]*"/g, '$1="#999999"')}</svg>`;
/** The example as the address of a picture. */
export const exampleSrc = (p, until) => "data:image/svg+xml," + encodeURIComponent(exampleSvg(p, until));
