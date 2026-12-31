const fs=require('fs'),D=process.env.HOME+'/w/dl/';
const {topology}=require('topojson-server'),{presimplify,simplify,filter,sphericalTriangleArea}=require('topojson-simplify'),tc=require('topojson-client');
let F=JSON.parse(fs.readFileSync(D+'ne_50m_admin_0_countries.json')).features;
const fix={KOS:'XKX',PSX:'PSE',SDS:'SSD',SAH:'ESH',SOL:'SOM',CYN:'CYP'};
let polys=[];
for(const f of F){const p=f.properties;let id=fix[p.ADM0_A3]||p.ADM0_A3;
 for(const c of f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates){
  const xs=c[0].map(q=>q[0]),ys=c[0].map(q=>q[1]);let i=id;
  // Crimea, as in the UN map
  if(id==='RUS'&&Math.min(...xs)>32.3&&Math.max(...xs)<36.8&&Math.min(...ys)>44.2&&Math.max(...ys)<46.4){i='UKR';console.log('crimea',c[0].length)}
  polys.push({id:i,c})}}
const by={};for(const p of polys)(by[p.id]??=[]).push(p.c);
const objs={};for(const k in by)objs[k]={type:'MultiPolygon',coordinates:by[k]};
let t=topology({m:{type:'FeatureCollection',features:Object.entries(objs).map(([id,geometry])=>({type:'Feature',id,properties:{},geometry}))}});
// dissolve (Somaliland, N. Cyprus, Crimea)
for(const g of t.objects.m.geometries)if(['SOM','CYP','UKR'].includes(g.id)){const m=tc.mergeArcs(t,[g]);g.type=m.type;g.arcs=m.arcs}
t=presimplify(t,sphericalTriangleArea);
const min=+process.argv[2]||3e-8;
t=simplify(t,min);
// drop far, tiny islands of big countries only when they are specks
t=tc.quantize(t,2e5);
for(const g of t.objects.m.geometries)delete g.properties;
const used=new Map(),arcs=[];const ren=a=>Array.isArray(a)?a.map(ren):(()=>{const i=a<0?~a:a;if(!used.has(i)){used.set(i,arcs.length);arcs.push(t.arcs[i])}const n=used.get(i);return a<0?~n:n})();
const G={};for(const g of t.objects.m.geometries)G[g.id]=ren(g.type==='Polygon'?[g.arcs]:g.arcs).filter(r=>r.length);
fs.writeFileSync('mapa.js','// Fronteras: Natural Earth 1:50m (dominio público), simplificadas. Lo genera fuente/geo.cjs.\nconst MAPA='+JSON.stringify({t:t.transform,a:arcs,g:G})+';\n');
console.log(Object.keys(G).length,fs.statSync('mapa.js').size,Object.keys(G).join(' '));
