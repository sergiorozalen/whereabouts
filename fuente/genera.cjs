// Une los datos de fuera con datos.cjs y escribe paises.js y preguntas.js
const fs=require('fs'),D=process.env.HOME+'/w/dl/',X=require('./datos.cjs');
const C=JSON.parse(fs.readFileSync(D+'countries.json')),pop={};
for(const l of fs.readFileSync(D+'pop.csv','utf8').split('\n')){const m=l.match(/,([A-Z]{3}),2025,(\d+)/);if(m)pop[m[1]]=+m[2]}
const P={},un=C.filter(c=>c.membership.un||['VAT','PSE','TWN','UNK','XKX'].includes(c.cca3));
const EXTRA=['PSE','VAT','TWN','XKX'];
for(const c of un){const k=c.cca3==='UNK'?'XKX':c.cca3,n=X.NOMBRES[k]||[c.name.common,c.translations.spa.common],cap=c.capital[0]||'';
 if(!X.REG[c.subregion])console.log('REG?',k,c.subregion);
 P[k]={en:n[0],es:n[1],al:X.ALIAS[k]||[],ce:X.CAPEN[k]||cap,cs:X.CAPES[k]||X.CAPEN[k]||cap,ll:c.latlng.map(Math.round),r:Object.keys(X.REG).indexOf(c.subregion),b:c.borders.map(b=>b==='UNK'?'XKX':b),p:pop[k]||0,ar:c.area}}
for(const k in P)for(const b of P[k].b)if(P[b]&&!P[b].b.includes(k))console.log('asimétrica',k,b);
const UN=Object.keys(P).filter(k=>!EXTRA.includes(k));
// azar repetible
let seed=20261231;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const baraja=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const km=(a,b)=>{const r=Math.PI/180,[p,q]=[P[a].ll,P[b].ll];return 6371*Math.acos(Math.min(1,Math.sin(p[0]*r)*Math.sin(q[0]*r)+Math.cos(p[0]*r)*Math.cos(q[0]*r)*Math.cos((p[1]-q[1])*r)))};
// tres opciones falsas: de los ocho países más cercanos que no valen
const falsas=(a,no=[],pool=UN)=>baraja(pool.filter(k=>k!==a&&!no.includes(k)&&P[k].p>2e5).sort((x,y)=>km(a,x)-km(a,y)).slice(0,8)).slice(0,3);
const html=s=>s.replace(/&#x([\da-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,d)=>String.fromCodePoint(+d)).replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
const Q={};
Q.mapa=UN.filter(k=>!X.NOSIL.includes(k)).map(a=>({a:[a],o:falsas(a,[],UN.filter(k=>!X.NOSIL.includes(k)))}));
Q.lengua=Object.entries(X.LENGUAS).map(([f,[en,es,a]])=>{const t=fs.readFileSync(D+'udhr/package/declaration/'+f+'.html','utf8'),m=t.match(/<article[^>]*>([\s\S]*?)<\/article>/);
 if(!m)throw f;let q=html(m[1].replace(/<h\d[\s\S]*?<\/h\d>|<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();q=q.replace('Minden. emberi','Minden emberi').replace('rovní , čo','rovní, čo');
 const lang=(t.match(/lang="([^"]+)"/)||[])[1],rtl=/dir="rtl"/.test(t);a=a.split(' ');for(const k of a)if(!P[k])throw k;return{a,o:falsas(a[0],a),q,n:[en,es],lang,rtl}});
Q.gente=UN.filter(k=>P[k].p>5e5).map(a=>{const o=baraja(UN.filter(k=>k!==a&&P[k].p>P[a].p*.3&&P[k].p<P[a].p*3&&Math.abs(Math.log(P[k].p/P[a].p))>.25&&P[k].p>5e5))[0];return{a:[a],ref:o}});
Q.capital=UN.filter(k=>!X.NOCAP.includes(k)&&P[k].p>9e4).map(a=>({a:[a],o:falsas(a)}));
const capOK=UN.filter(k=>!['BOL','ZAF','ISR','GNQ','SWZ','CIV','BEN','LKA','NLD','SGP','MCO','LUX','DJI','SMR','NRU','KWT','GTM','MEX','PAN','BDI','TZA'].includes(k)&&P[k].p>5e5);
Q.nocap=X.TRAMPAS.map(([k,en,es])=>({a:[k],t:[en,es],o:baraja(capOK.filter(x=>x!==k&&P[x].p<6e7).sort((x,y)=>km(k,x)-km(k,y)).slice(0,14)).slice(0,3)}));
const firma={};for(const k of UN){const s=[...P[k].b].sort().join();(firma[s]??=[]).push(k)}
const raro=['MAR','ESH','ISR','PSE','SRB','XKX','CYP','VAT','MCO','SMR','AND','AZE','ARM','TWN','ITA','FRA','ESP','GBR'];
Q.vecinos=UN.filter(k=>{const b=P[k].b;return b.length>=2&&b.length<=7&&!raro.includes(k)&&!['IND','PAK','EGY'].includes(k)&&!b.includes('ISR')&&!b.some(x=>!P[x]||['XKX','ESH','PSE'].includes(x))&&firma[[...b].sort().join()].length===1&&!['USA','CAN','PRT','DEU'].includes(k)}).map(a=>({a:[a],o:falsas(a,P[a].b)}));
const NE=JSON.parse(fs.readFileSync(D+'ne_50m_rivers_lake_centerlines.json')).features;
const sim=(L,e)=>{if(L.length<3)return L;let m=0,k=0;const[a,b]=[L[0],L[L.length-1]],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);for(let i=1;i<L.length-1;i++){const d=n?Math.abs((L[i][0]-a[0])*dy-(L[i][1]-a[1])*dx)/n:Math.hypot(L[i][0]-a[0],L[i][1]-a[1]);if(d>m){m=d;k=i}}return m>e?[...sim(L.slice(0,k+1),e).slice(0,-1),...sim(L.slice(k),e)]:[a,b]};
Q.rio=X.RIOS.map(([ne,en,es,al,me,ms,p])=>{const ns=ne.split('|'),fs_=NE.filter(f=>ns.includes((f.properties.name||'').replace(/\s+/g,' '))),L=fs_.flatMap(f=>f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates);
 if(en==='Paraná')L.splice(0,L.length,...L.filter(l=>!l.some(q=>q[1]>-26&&q[0]<-56.5))); // ese tramo es del río Paraguay
 if(!L.length)throw en;const xs=L.flat().map(q=>q[0]),ys=L.flat().map(q=>q[1]),e=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))/250;
 return{n:[en,es],al:al?al.split(' ').concat(al):[],m:[me,ms],p:p.split(' '),l:L.map(l=>sim(l,e).map(q=>q.map(v=>+v.toFixed(2)))),x:(Math.max(...xs)+Math.min(...xs))/2,y:(Math.max(...ys)+Math.min(...ys))/2}});
Q.rio.forEach((r,i)=>{r.o=baraja(Q.rio.map((s,j)=>[Math.hypot((s.x-r.x)*Math.cos(r.y/57),s.y-r.y),j]).filter(z=>z[1]!==i).sort((a,b)=>a[0]-b[0]).slice(0,6)).slice(0,3).map(z=>Q.rio[z[1]].n)});
Q.rio.forEach(r=>{delete r.x;delete r.y});
Q.monte=X.MONTES.map(([a,n,m])=>({a:[a],n,m,o:falsas(a)}));
Q.misterio=X.MISTERIO.map(([a,...c])=>({a:[a],c,o:falsas(a)}));
for(const k in Q)Q[k]=baraja(Q[k]);
fs.writeFileSync('paises.js','// Países. al: otros nombres; ce/cs: capital; ll: centro; b: vecinos; p: población de 2025 (Banco Mundial). Lo genera fuente/genera.cjs.\nconst REGION='+JSON.stringify(Object.values(X.REG))+',\nPAIS='+JSON.stringify(P).replace(/\},"/g,'},\n"')+';\n');
fs.writeFileSync('preguntas.js','// Preguntas, por tipo y ya barajadas. a: países que valen; o: opciones falsas. Lo genera fuente/genera.cjs.\nconst PREG={\n'+Object.entries(Q).map(([k,v])=>k+':[\n'+v.map(x=>JSON.stringify(x)).join(',\n')+']').join(',\n')+'};\n');
console.log(Object.fromEntries(Object.entries(Q).map(([k,v])=>[k,v.length])),fs.statSync('preguntas.js').size,fs.statSync('paises.js').size);
console.log(Q.vecinos.map(v=>v.a[0]+':'+P[v.a[0]].b).join(' '));
