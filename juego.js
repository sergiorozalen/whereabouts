{
// ---------- Mapas: proyección azimutal centrada en cada país ----------
const R=Math.PI/180,W=360,H=290;
const arco=MAPA.a.map(a=>{let x=0,y=0;const{scale:s,translate:t}=MAPA.t;return a.map(p=>[(x+=p[0])*s[0]+t[0],(y+=p[1])*s[1]+t[1]])});
const cache={};
// Anillos exteriores e interiores de un país, por polígono.
const polis=k=>cache[k]??=(MAPA.g[k]||[]).map(p=>p.map(r=>r.flatMap((i,n)=>{const a=i<0?[...arco[~i]].reverse():arco[i];return n?a.slice(1):a})));
const ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,Math.sin(a[1]*R)*Math.sin(b[1]*R)+Math.cos(a[1]*R)*Math.cos(b[1]*R)*Math.cos((a[0]-b[0])*R))))/R;
const area=r=>{let s=0;for(let i=1;i<r.length;i++){let d=r[i][0]-r[i-1][0];s+=d*(Math.sin(r[i][1]*R)+Math.sin(r[i-1][1]*R))}return Math.abs(s)};
const media=pts=>{let x=0,y=0,z=0;for(const[a,b]of pts){x+=Math.cos(b*R)*Math.cos(a*R);y+=Math.cos(b*R)*Math.sin(a*R);z+=Math.sin(b*R)}return[Math.atan2(y,x)/R,Math.atan2(z,Math.hypot(x,y))/R]};
const proy=c=>{const s0=Math.sin(c[1]*R),c0=Math.cos(c[1]*R);return([a,b])=>{const l=(a-c[0])*R,sb=Math.sin(b*R),cb=Math.cos(b*R),k=Math.sqrt(2/Math.max(1e-6,1+s0*sb+c0*cb*Math.cos(l)));return[k*cb*Math.sin(l),-k*(c0*sb-s0*cb*Math.cos(l))]}};
// Las partes que cuentan para encuadrar: fuera quedan los islotes y los territorios lejanos.
const cuerpo=k=>{const P=polis(k).map(p=>({r:p[0],a:area(p[0]),c:media(p[0])})).sort((a,b)=>b.a-a.a),m=P[0];return P.filter(p=>p.a>=m.a*.04&&ang(p.c,m.c)<(k==='IDN'?60:k==='NOR'?9:22)).flatMap(p=>p.r)};
const caja=pts=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of pts){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[a,b,c,d]};
// o: {pais, vecinos:bool, rio, zoom}
function mapa(o,alt){
 const base=o.rio?o.rio.l.flat():cuerpo(o.pais);
 let c=media(base),pr=proy(c),b=caja(base.map(pr));
 // recentrar en la caja, no en la media de los puntos
 const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
 let z=o.vecinos?2.5:o.rio?1.35:1.16,k=Math.min(W/((b[2]-b[0])*z),H/((b[3]-b[1])*z));
 if(o.vecinos)k=Math.min(k,W/(Math.max(b[2]-b[0],b[3]-b[1])<.06&&!PAIS[o.pais]?.b.length?.55:.16));
 const ver=p=>{const q=pr(p);return[W/2+(q[0]-cx)*k,H/2+(q[1]-cy)*k]};
 const radio=Math.min(170,Math.hypot(W,H)/2/k/R*1.12+Math.hypot(cx,cy)/R);
 const traza=(rs,cerrar=true)=>rs.map(r=>{let u='',px,py;for(const p of r){const q=ver(p),x=q[0].toFixed(1),y=q[1].toFixed(1);if(x===px&&y===py)continue;u+=(u?'L':'M')+x+' '+y;px=x;py=y}return u+(cerrar?'Z':'')}).join('');
 const pais=k=>traza(polis(k).filter(p=>o.vecinos||ang(p[0][0],c)<60).flat());
 let s='';
 if(o.vecinos||o.rio){let t='';for(const k in MAPA.g)if(k!==o.pais)for(const p of polis(k))if(p[0].some(q=>ang(q,c)<radio))t+=traza(p);
  s+=`<path d="${t}" fill="#d9e1ff" stroke="#6d8cf0" stroke-width="1.3" stroke-linejoin="round" fill-rule="evenodd"/>`}
 if(o.rio){const d=traza(o.rio.l,false);s+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${INK.PINK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.5 1.5)"/><path d="${d}" fill="none" stroke="${INK.BLUE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`}
 else{const d=pais(o.pais),t=o.vecinos?1.5:4;s+=`<path d="${d}" fill="${INK.PINK}" fill-rule="evenodd" transform="translate(${t} ${t})"/><path d="${d}" fill="none" stroke="${INK.BLUE}" stroke-width="${o.vecinos?1.8:2.6}" stroke-linejoin="round" style="mix-blend-mode:multiply"/>`;
  if(o.vecinos&&Math.max(b[2]-b[0],b[3]-b[1])*k<22)s+=`<circle cx="${W/2}" cy="${H/2}" r="26" fill="none" stroke="${INK.PINK}" stroke-width="5"/>`}
 const e=el('div',{className:'map'});e.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img">${s}</svg>`;e.firstChild.setAttribute('aria-label',alt);return e}

// ---------- Textos ----------
const N=5,$=i=>document.getElementById(i),card=$('card');
const T={
en:{desc:'Five geography questions a day: maps, languages, capitals, rivers and mountains.',idioma:'Language',ruta:'Your progress in the round',fecha:'en-GB',lista:'en-GB',
 pie1:'Get it unaided and you score 100 points. Each clue or wrong answer costs 25, and with the four options showing, a right answer is worth 25. If you miss a country, we tell you how far off you were.',
 pie2:'Maps: Natural Earth. Population: World Bank, 2025. Texts: Universal Declaration of Human Rights. For the table, your browser keeps a random code; we only store that code, your nickname and your points.',
 practica:'Practice round',hoy:"Today's round, ",preg:(i,n)=>`Question ${i} of ${n}`,llevas:'Total: ',vale:'Worth ',puntos:n=>n+' points',
 campo:'Name of the country',campoRio:'Name of the river',comprobar:'Check',pista:'Give me a clue',cuatro:'Show 4 options',quita:'Rule one out',ref:'Give me a comparison',
 q:{mapa:'Which country is this?',lengua:'In which country would you see this written?',gente:p=>`How many people live in ${p}?`,capital:c=>`${c} is the capital of which country?`,nocap:'One of these is not a capital city. Which one?',vecinos:l=>`Which country borders ${l}, and nobody else?`,rio:'Which river is this?',monte:(n,m)=>`${n}, ${m} m, is the highest point of which country?`,misterio:'Which country is it?'},
 region:r=>`It is in ${r}.`,regionL:r=>`Think of ${r}.`,esLengua:n=>`The language is ${n}.`,capi:c=>`Its capital is ${c}.`,letra:l=>`It starts with ${l}.`,mira:'Here it is, with its neighbours.',silueta:'This is its shape.',
 mar:m=>`It flows to ${m}.`,pasa:l=>`It runs through or along ${l}.`,comp:(p,n)=>`${p} has about ${n}.`,
 nose:v=>`I don't know a country called “${v}”. That didn't cost you anything.`,noseRio:v=>`I don't have a river called “${v}”. That didn't cost you anything.`,
 no:(p,d,h)=>`Not ${p}. It is ${d} km to the ${h}.`,noV:(p,h)=>`Not ${p}, but it is right next door, to the ${h}.`,noR:p=>`Not the ${p}.`,noC:p=>`${p} is a capital.`,ya:p=>`You already tried ${p}.`,
 rumbo:['north','north-east','east','south-east','south','south-west','west','north-west'],
 bien:n=>`Correct! +${n}`,cerca:n=>`Close! +${n}`,mal:'Not this time. It was:',tu:v=>`You said ${v}.`,fue:'The answer:',sig:'Next question',ver:'See your result',
 nLengua:(n,l)=>`It is ${n}: “All human beings are born free and equal in dignity and rights.”${l?` We accepted ${l}.`:''}`,nCap:(c,p)=>`Capital: ${c}. Population: ${p}.`,nNocap:(p,c)=>`The capital of ${p} is ${c}.`,
 rangos:['Human atlas','Seasoned traveller','Asks for directions','Holding the map upside down'],de500:' out of 500',nocuenta:"Practice doesn't count towards your streak or the table.",
 racha:n=>`Streak: ${n} ${n===1?'day':'days'}. `,manana:'Five more questions tomorrow.',copiar:'Copy result',copiado:'Copied.',mas:'Practise another round',
 tabla:'How you compare',tHoy:'Today',tTodo:'All time',puesto:(p,n)=>n===1?'You are the first to play today.':`You are number ${p} of ${n} today.`,puestoT:(p,n)=>`You are number ${p} of ${n} overall.`,dias:n=>`${n} ${n===1?'day':'days'} played`,
 cargando:'Fetching the table…',fallo:"The table isn't answering. Your result is saved here, and we'll try again next time you open the game today.",reintenta:'Try again',previa:'The table only works on the published site, not in this preview.',
 apodo:n=>`You are ${n}.`,cambiar:'Change nickname',campoA:'Your nickname',guardar:'Save',eBad:'Between 2 and 20 letters or numbers, and keep it friendly.',eTaken:'Somebody already has that one.',eNo:"I couldn't change it. Try again later.",tuyo:'you'},
es:{desc:'Cinco preguntas de geografía al día: mapas, lenguas, capitales, ríos y montañas.',idioma:'Idioma',ruta:'Tu progreso en la ronda',fecha:'es-ES',lista:'es-ES',
 pie1:'Sin ayuda ganas 100 puntos. Cada pista o fallo resta 25, y con las cuatro opciones a la vista el acierto vale 25. Si fallas un país, te decimos a qué distancia te has quedado.',
 pie2:'Mapas: Natural Earth. Población: Banco Mundial, 2025. Textos: Declaración Universal de Derechos Humanos. Para la clasificación, tu navegador guarda un código al azar; solo almacenamos ese código, tu apodo y tus puntos.',
 practica:'Ronda de práctica',hoy:'Ronda de hoy, ',preg:(i,n)=>`Pregunta ${i} de ${n}`,llevas:'Llevas ',vale:'Vale ',puntos:n=>n+' puntos',
 campo:'Nombre del país',campoRio:'Nombre del río',comprobar:'Comprobar',pista:'Dame una pista',cuatro:'Ver 4 opciones',quita:'Descarta una',ref:'Dame una comparación',
 q:{mapa:'¿Qué país es este?',lengua:'¿En qué país verías esto escrito?',gente:p=>`¿Cuánta gente vive en ${p}?`,capital:c=>`¿De qué país es capital ${c}?`,nocap:'Una de estas ciudades no es capital. ¿Cuál?',vecinos:l=>`¿Qué país limita con ${l}, y con nadie más?`,rio:'¿Qué río es este?',monte:(n,m)=>`${n}, de ${m} m, es el punto más alto de… ¿qué país?`,misterio:'¿Qué país es?'},
 region:r=>`Está en ${r}.`,regionL:r=>`Piensa en ${r}.`,esLengua:n=>`La lengua es: ${n}.`,capi:c=>`Su capital es ${c}.`,letra:l=>`Empieza por ${l}.`,mira:'Aquí está, con sus vecinos.',silueta:'Esta es su forma.',
 mar:m=>`Desemboca en ${m}.`,pasa:l=>`Pasa por ${l}, o hace de frontera.`,comp:(p,n)=>`${p} tiene unos ${n}.`,
 nose:v=>`No conozco ningún país llamado «${v}». No te ha costado nada.`,noseRio:v=>`No tengo ningún río llamado «${v}». No te ha costado nada.`,
 no:(p,d,h)=>`${p} no es. Está a ${d} km, hacia el ${h}.`,noV:(p,h)=>`${p} no es, pero está justo al lado, hacia el ${h}.`,noR:p=>`${p} no es.`,noC:p=>`${p} sí es capital.`,ya:p=>`Ya has probado con ${p}.`,
 rumbo:['norte','noreste','este','sureste','sur','suroeste','oeste','noroeste'],
 bien:n=>`¡Acertaste! +${n}`,cerca:n=>`¡Cerca! +${n}`,mal:'Esta vez no. Era:',tu:v=>`Has dicho ${v}.`,fue:'La respuesta:',sig:'Siguiente pregunta',ver:'Ver resultado',
 nLengua:(n,l)=>`Lengua: ${n}. Dice: «Todos los seres humanos nacen libres e iguales en dignidad y derechos».${l?` Valía ${l}.`:''}`,nCap:(c,p)=>`Capital: ${c}. Población: ${p}.`,nNocap:(p,c)=>`La capital de ${p} es ${c}.`,
 rangos:['Atlas humano','Viajero curtido','Pregunta por la calle','Con el mapa del revés'],de500:' de 500',nocuenta:'La práctica no cuenta para la racha ni para la clasificación.',
 racha:n=>`Racha: ${n} ${n===1?'día':'días'}. `,manana:'Mañana hay otras cinco preguntas.',copiar:'Copiar resultado',copiado:'Copiado.',mas:'Practicar otra ronda',
 tabla:'Cómo has quedado',tHoy:'Hoy',tTodo:'Acumulado',puesto:(p,n)=>n===1?'Hoy has sido el primero en jugar.':`Hoy vas en el puesto ${p} de ${n}.`,puestoT:(p,n)=>`En total vas en el puesto ${p} de ${n}.`,dias:n=>`${n} ${n===1?'día jugado':'días jugados'}`,
 cargando:'Buscando la clasificación…',fallo:'La clasificación no responde. Tu resultado está guardado aquí y lo intentaremos otra vez cuando abras el juego hoy.',reintenta:'Probar otra vez',previa:'La clasificación solo funciona en la web publicada, no en esta vista previa.',
 apodo:n=>`Eres ${n}.`,cambiar:'Cambiar apodo',campoA:'Tu apodo',guardar:'Guardar',eBad:'Entre 2 y 20 letras o números, y sin groserías.',eTaken:'Ese ya lo tiene alguien.',eNo:'No he podido cambiarlo. Prueba más tarde.',tuyo:'tú'}};
T.es.puesto=(p,n)=>n===1?'De momento, nadie más ha jugado hoy.':`Hoy vas en el puesto ${p} de ${n}.`;
T.en.puesto=(p,n)=>n===1?'Nobody else has played today yet.':`You are number ${p} of ${n} today.`;

// ---------- Utilidades ----------
const d0=new Date(),today=Math.round((Date.UTC(d0.getFullYear(),d0.getMonth(),d0.getDate())-Date.UTC(2026,11,31))/864e5);
const mod=(a,b)=>(a%b+b)%b,load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const el=(tag,p={},...k)=>{const e=Object.assign(document.createElement(tag),p);e.append(...k);return e};
const limpia=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w&&!/^(el|la|los|las|de|del|y|the|of|and|rio|river)$/.test(w)).join(' ');
const dist=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]};
// Reconoce un nombre aunque lleve erratas; si dos quedan igual de cerca, no adivina.
const busca=(v,L)=>{const g=limpia(v);if(!g)return null;let m=99,r=null;for(const[k,ns]of L)for(const n of ns){if(n===g)return k;const d=dist(g,n);if(d<=Math.floor(Math.min(n.length,g.length)/4)){if(d<m){m=d;r=k}else if(d===m&&k!==r)r=null}}return r};
const LP=Object.entries(PAIS).map(([k,p])=>[k,[p.en,p.es,...p.al].map(limpia)]),LR=PREG.rio.map((r,i)=>[i,[...r.n,...r.al].map(limpia)]);
let id=[new URLSearchParams(location.search).get('lang'),load('idioma')].find(x=>x==='en'||x==='es')||'en',t=T[id];
const L=()=>id==='es'?1:0,nom=k=>PAIS[k][id],cap=k=>PAIS[k][L()?'cs':'ce'],reg=k=>REGION[PAIS[k].r][L()];
const The=/^(United|Netherlands|Philippines|Bahamas|Maldives|Seychelles|Comoros|Solomon|Marshall|Central African|Dominican|Republic|DR Congo|Gambia|Czech)/;
const con=k=>id==='en'?(The.test(nom(k))?'the ':'')+nom(k):({PHL:'Filipinas',GBR:'el Reino Unido',NLD:'los Países Bajos',COD:'la República Democrática del Congo',COG:'la República del Congo',CAF:'la República Centroafricana',DOM:'la República Dominicana',ARE:'los Emiratos Árabes Unidos',IND:'la India'}[k]||nom(k));
const may=s=>s[0].toUpperCase()+s.slice(1);
const lista=(a,o)=>new Intl.ListFormat(t.lista,{type:o?'disjunction':'conjunction'}).format(a);
const cifra=n=>{const d=10**Math.max(0,Math.floor(Math.log10(n))-(n>=1e7?2:1));n=Math.round(n/d)*d;return n>=1e9&&id==='en'?(n/1e9).toFixed(2)+' billion':n>=1e6?(n/1e6).toLocaleString(t.fecha,{maximumFractionDigits:n<1e7?1:0,useGrouping:true})+(L()?(n===1e6?' millón':' millones'):' million'):n.toLocaleString(t.fecha)};
const km=(a,b)=>ang([PAIS[a].ll[1],PAIS[a].ll[0]],[PAIS[b].ll[1],PAIS[b].ll[0]])*111.2;
// Rumbo como se ve en un mapa (loxodrómico), que es como lo piensa la gente.
const hacia=(a,b)=>{const[p,q]=PAIS[a].ll,[u,v]=PAIS[b].ll,m=x=>Math.log(Math.tan(Math.PI/4+x*R/2));return t.rumbo[mod(Math.round(Math.atan2((mod(v-q+180,360)-180)*R,m(u)-m(p))/R/45),8)]};
const dado=s=>()=>{s=s+0x6D2B79F5|0;let x=Math.imul(s^s>>>15,1|s);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const baraja=(a,s)=>{const r=dado(s);a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// ---------- La ronda ----------
// Cada día: un mapa, una lengua, una población, uno de tres (capital, falsa capital, vecinos) y otro de tres (río, misterio, monte), en orden barajado.
function ronda(r){const v=Math.floor(r/3),c=['capital','vecinos','nocap'][mod(r,3)],d=['rio','misterio','monte'][mod(r,3)],visto=new Set(),out=[];
 for(const[k,i]of[['mapa',r],[d,v],[c,v],['lengua',r],['gente',r]]){const P=PREG[k];let n=mod(i,P.length);
  for(let j=0;j<P.length&&P[n].a&&P[n].a.some(x=>visto.has(x));j++)n=(n+1)%P.length;
  for(const x of P[n].a||[])visto.add(x);out.push({k,...P[n]})}
 return baraja(out,r*7919+17)}
let s,Q,msg='';
const fresh=(r,p)=>({v:1,day:today,r,practice:p,i:0,lv:0,pts:[],ans:false,no:[],dije:null,sl:150});
const worth=()=>[100,75,50,25][s.lv]??0;
const keep=()=>{if(!s.practice)save('whereabouts-hoy',s)};
function finish(p){s.ans=true;s.pts.push(p);
 if(!s.practice){if(s.pts.length===1)window.IRAMALA?.count?.('start');if(s.pts.length===N)window.IRAMALA?.count?.('finish');}
 if(!s.practice&&s.pts.length===N){const h=load('whereabouts-racha')||{n:0,last:null};if(h.last!==s.day)save('whereabouts-racha',{n:h.last===s.day-1?h.n+1:1,last:s.day})}
 msg='';keep();draw('next')}
function help(x){s.lv++;msg=x||'';keep();draw(s.lv===3?'opt0':'guess')}
function guess(v){const q=Q[s.i];v=v.trim();if(!v)return;
 if(q.k==='rio'){const i=busca(v,LR);if(i===null){msg=t.noseRio(v);return draw('guess')}
  const n=PREG.rio[i].n[L()];if(PREG.rio[i].n[0]===q.n[0])return finish(worth());if(s.no.includes(i)){msg=t.ya(n);return draw('guess')}s.no.push(i);return help(may(t.noR(n)))}
 const g=busca(v,LP);if(!g){msg=t.nose(v);return draw('guess')}
 if(q.a.includes(g))return finish(worth());
 if(s.no.includes(g)){msg=t.ya(con(g));return draw('guess')}
 s.no.push(g);const a=[...q.a].sort((x,y)=>km(g,x)-km(g,y))[0];
 help(may(PAIS[g].b.includes(a)?t.noV(con(g),hacia(g,a)):t.no(con(g),(Math.round(km(g,a)/50)*50).toLocaleString(t.fecha),hacia(g,a))))}
// Pistas: la primera y la segunda de cada tipo. Un nodo es un mapa; lo demás, texto.
function pistas(q){const a=q.a&&q.a[0];switch(q.k){
 case'mapa':return[t.mira,t.capi(cap(a))];
 case'lengua':return[t.regionL(reg(a)),t.esLengua(q.n[L()])];
 case'capital':return[t.region(reg(a)),t.silueta];
 case'vecinos':return[t.silueta,t.letra(nom(a)[0])];
 case'monte':return[t.region(reg(a)),t.capi(cap(a))];
 case'misterio':return[q.c[1][L()],q.c[2][L()]];
 case'rio':return[t.mar(q.m[L()]),t.pasa(lista(q.p.map(con)))]}}
function mapaDe(q){if(q.k==='mapa')return mapa({pais:q.a[0],vecinos:s.lv>0},t.q.mapa);if(q.k==='rio')return mapa({rio:q},t.q.rio);
 if(q.k==='capital'&&s.lv>1||q.k==='vecinos'&&s.lv>0)return mapa({pais:q.a[0]},t.silueta)}
const pregunta=q=>{const a=q.a&&q.a[0],f=t.q[q.k];return q.k==='gente'?f(con(a)):q.k==='capital'?f(cap(a)):q.k==='vecinos'?f(lista(PAIS[a].b.map(con))):q.k==='monte'?f(q.n,q.m.toLocaleString(t.fecha,{useGrouping:true})):f};
const respuesta=q=>q.k==='rio'?may(q.n[L()]):q.k==='nocap'?q.t[L()]:nom(q.a[0]);
// El deslizador es logarítmico: 300 pasos de 300 mil a 2000 millones.
const val=i=>3e5*Math.pow(2e9/3e5,i/300);
const boton=(id,textContent,onclick,main)=>el('button',{id,textContent,onclick,className:main?'main':'',type:'button'});
function route(){$('route').replaceChildren(...Array.from({length:N},(_,i)=>{const p=s.pts[i];return el('span',{className:p===undefined?(i===s.i?'now':''):p>50?'hit':p?'half':'miss',textContent:p===undefined?i+1:p})}));$('route').ariaLabel=t.ruta+': '+(s.pts.join(', ')||0)}
function draw(f){route();$('day').textContent=s.practice?t.practica:t.hoy+d0.toLocaleDateString(t.fecha,{day:'numeric',month:'long'});
 card.replaceChildren();if(s.i>=N)return end(f);
 const q=Q[s.i],a=q.a&&q.a[0],sum=s.pts.reduce((x,y)=>x+y,0);
 card.append(el('div',{className:'top'},el('span',{textContent:t.preg(s.i+1,N)}),el('span',{},s.ans?t.llevas:t.vale,el('b',{textContent:t.puntos(s.ans?sum:worth())}))),el('p',{className:'q',textContent:pregunta(q)}));
 if(q.k==='lengua')card.append(el('p',{className:'text',textContent:q.q,lang:q.lang||'',dir:q.rtl?'rtl':'ltr'}));
 if(q.k==='misterio')card.append(el('p',{className:'text',textContent:q.c[0][L()]}));
 if(s.ans){const p=s.pts[s.pts.length-1];
  card.append(el('p',{className:'res '+(p?'good':'bad'),textContent:p?(q.k==='gente'&&p<75?t.cerca(p):t.bien(p)):q.k==='gente'?t.fue:t.mal}),el('h2',{textContent:q.k==='gente'?cifra(PAIS[a].p):respuesta(q)}));
  const nota=q.k==='gente'?t.tu(cifra(val(s.sl))):q.k==='rio'?may(t.mar(q.m[L()]))+' '+t.pasa(lista(q.p.map(con))):q.k==='nocap'?t.nNocap(con(a),cap(a)):q.k==='lengua'?t.nLengua(q.n[L()],q.a.length>1?lista(q.a.map(con),true):''):t.nCap(cap(a),cifra(PAIS[a].p));
  card.append(el('p',{className:'note',textContent:nota}),q.k==='rio'?mapa({rio:q},respuesta(q)):mapa({pais:a,vecinos:true},nom(a)),
   boton('next',s.i<N-1?t.sig:t.ver,()=>{s.i++;s.lv=0;s.ans=false;s.no=[];s.sl=150;keep();draw(s.i<N?'':'share');scrollTo({top:Math.max(0,$('route').getBoundingClientRect().top+scrollY-12)})},true))}
 else{const m=mapaDe(q);if(m)card.append(m);
  if(q.k==='gente'){if(s.lv)card.append(el('ul',{className:'clues'},el('li',{textContent:may(t.comp(con(q.ref),cifra(PAIS[q.ref].p)))})));
   const num=el('p',{className:'num'}),inp=el('input',{type:'range',min:0,max:300,step:1,value:s.sl,ariaLabel:pregunta(q),oninput(){s.sl=+inp.value;pon()}}),pon=()=>{num.textContent=cifra(val(s.sl));inp.setAttribute('aria-valuetext',num.textContent)},mueve=d=>()=>{inp.value=s.sl=Math.max(0,Math.min(300,s.sl+d));pon()};pon();
   const menos=boton('menos','−',mueve(-1)),mas=boton('mas','+',mueve(1));menos.ariaLabel='−';
   card.append(num,el('div',{className:'slide'},menos,inp,mas),el('div',{className:'help'},boton('ok',t.comprobar,()=>{const v=val(s.sl),p=PAIS[a].p,x=Math.max(v/p,p/v),b=x<=1.12?100:x<=1.3?75:x<=1.6?50:x<=2.1?25:0;finish(Math.max(0,b-s.lv*25))},true),...(s.lv?[]:[boton('clue',t.ref,()=>{s.lv=1;keep();draw('ok')})])))}
  else if(q.k==='nocap'){const os=baraja([a,...q.o],s.r+5);
   card.append(el('div',{className:'opts'},...os.map((k,i)=>{const c=k===a?q.t[L()]:cap(k),b=boton('opt'+i,c,()=>{if(k===a)return finish(worth());s.no.push(k);s.lv+=2;if(s.lv>3)return finish(0);msg=t.noC(c);keep();draw()});b.append(el('small',{textContent:nom(k)}));b.disabled=s.no.includes(k);return b})));
   if(!s.no.length)card.append(el('div',{className:'help'},boton('clue',t.quita,()=>{s.no.push(q.o[0]);s.lv++;msg=t.noC(cap(q.o[0]));keep();draw()})))}
  else{if(s.lv)card.append(el('ul',{className:'clues'},...pistas(q).slice(0,Math.min(s.lv,2)).map(c=>el('li',{textContent:may(c)}))));
   if(s.lv<3){const c=q.k==='rio'?t.campoRio:t.campo,inp=el('input',{type:'text',id:'guess',placeholder:c,autocomplete:'off',autocapitalize:'words',spellcheck:false,ariaLabel:c,maxLength:60});
    card.append(el('form',{onsubmit(e){e.preventDefault();guess(inp.value)}},inp,el('button',{className:'main',textContent:t.comprobar})),el('div',{className:'help'},...(s.lv<2?[boton('clue',t.pista,()=>help())]:[]),boton('four',t.cuatro,()=>{s.lv=2;help()})))}
   else{const os=baraja(q.k==='rio'?[q.n,...q.o]:[a,...q.o],s.r+5);card.append(el('div',{className:'opts'},...os.map((o,i)=>boton('opt'+i,q.k==='rio'?may(o[L()]):nom(o),()=>finish(q.k==='rio'?(o===q.n?25:0):o===a?25:0)))))}}
  card.append(el('p',{id:'msg',role:'status',textContent:msg}))}
 if(f)$(f)?.focus({preventScroll:true})}
function end(f){const sum=s.pts.reduce((a,c)=>a+c,0),h=load('whereabouts-racha');
 const sq=s.pts.map(p=>({100:'🟩',75:'🟨',50:'🟧',25:'🟥'}[p]||'⬛')).join(''),txt=`Whereabouts ${sum}/500\n${sq}\nhttps://whereabouts.iramala.com`,say=el('p',{id:'msg',role:'status'});
 card.append(el('p',{className:'res',textContent:t.rangos[sum>=400?0:sum>=275?1:sum>=125?2:3]}),el('p',{className:'score'},el('span',{className:'dbl',textContent:sum}),el('small',{textContent:t.de500})),
 el('p',{style:'margin:0',textContent:s.practice?t.nocuenta:(h?t.racha(h.n):'')+t.manana}),
 el('ul',{className:'list'},...s.pts.map((p,i)=>el('li',{},el('span',{textContent:(Q[i].k==='gente'?nom(Q[i].a[0])+': '+cifra(PAIS[Q[i].a[0]].p):respuesta(Q[i]))}),el('b',{textContent:p})))),
 el('div',{className:'help'},boton('share',t.copiar,async()=>{try{await navigator.clipboard.writeText(txt);say.textContent=t.copiado}catch{say.textContent=txt}},true),boton('again',t.mas,()=>{const n=(load('whereabouts-practica')||0)+1;save('whereabouts-practica',n);s=fresh(-n,true);Q=ronda(s.r);msg='';draw()})),say);
 if(!s.practice)tablas();
 if(f)$(f)?.focus({preventScroll:true})}

// ---------- Clasificación ----------
// La clave es pública a propósito: solo deja llamar a las funciones wa_* (fuente/clasificacion.sql).
const API='https://fqqyeixrelyexbejjgxw.supabase.co/rest/v1/rpc/',KEY='sb_publishable_IS9UKTfkIWks5pdz035TVw_KiXOTd__';
const rpc=async(f,b)=>{const c=new AbortController(),x=setTimeout(()=>c.abort(),12000);try{const r=await fetch(API+f,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(b),signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(x)}};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const nuevo=()=>pick('Lost Wandering Northern Southern Eastern Western Roaming Drifting Coastal Alpine Desert Island Polar Tropical Nomad Sailing Curious Distant Sunny Misty Windy Restless'.split(' '))+' '+pick('Otter Puffin Lynx Heron Camel Yak Ibex Gecko Toucan Walrus Tapir Lemur Falcon Badger Panda Pelican Koala Bison Marmot Penguin Turtle Fox Moose Stork Seal Quokka'.split(' '));
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
let yo=load('whereabouts-yo');const quien=()=>{if(!yo){yo={code:uuid(),name:nuevo()};save('whereabouts-yo',yo)}return yo};
let datos=null,pest='day';
async function tablas(){const box=el('section',{id:'board'}),yoS=quien(),dia=s.day;card.append(box);
 const titulo=()=>el('h2',{textContent:t.tabla});
 box.append(titulo(),el('p',{textContent:t.cargando}));
 if(window.VISTA_PREVIA)return box.replaceChildren(titulo(),el('p',{textContent:t.previa}));
 try{datos=await rpc(s.sent?'wa_board':'wa_submit',s.sent?{p_code:yoS.code,p_day:dia}:{p_code:yoS.code,p_name:yoS.name,p_day:dia,p_points:s.pts});if(!s.practice&&s.day===dia){s.sent=true;keep()}
  if(datos.name){yo.name=datos.name;save('whereabouts-yo',yo)}}
 catch{if(box.isConnected)box.replaceChildren(titulo(),el('p',{textContent:t.fallo}),boton('retry',t.reintenta,()=>{box.remove();tablas()}));return}
 if(!box.isConnected)return;
 const pinta=(edita,aviso,foco)=>{const d=datos[pest],mi=d.rows.find(r=>r.me);
  const fila=r=>{const n=el('td',{textContent:r.name+(r.me?` (${t.tuyo})`:'')});if(r.days)n.append(el('small',{textContent:t.dias(r.days)}));return el('tr',{className:r.me?'me':''},el('td',{textContent:r.pos}),n,el('td',{textContent:r.total}))};
  const tab=(k,x)=>{const b=boton('t-'+k,x,()=>{pest=k;pinta(false,'','t-'+k)});b.ariaPressed=String(pest===k);return b};
  box.replaceChildren(titulo(),el('p',{style:'margin:0',textContent:mi?t[pest==='day'?'puesto':'puestoT'](mi.pos,d.n):''}),el('div',{className:'tabs'},tab('day',t.tHoy),tab('all',t.tTodo)),el('table',{},el('tbody',{},...d.rows.map(fila))));
  if(edita){const inp=el('input',{type:'text',id:'nick',value:yo.name,maxLength:20,ariaLabel:t.campoA,autocomplete:'off'});
   box.append(el('form',{style:'margin-top:16px',async onsubmit(e){e.preventDefault();let r;try{r=await rpc('wa_rename',{p_code:yo.code,p_name:inp.value})}catch{r={error:'no'}}
    if(r.error)return pinta(true,t[{bad:'eBad',taken:'eTaken'}[r.error]||'eNo'],'nick');yo.name=r.name;save('whereabouts-yo',yo);for(const k of['day','all'])for(const x of datos[k].rows)if(x.me)x.name=r.name;pinta(false,'','rename')}},inp,el('button',{className:'main',textContent:t.guardar})),el('p',{id:'msg',role:'status',textContent:aviso}))}
  else{const b=boton('rename',t.cambiar,()=>pinta(true,'','nick'));b.className='linkish';box.append(el('p',{style:'margin:14px 0 0',textContent:t.apodo(yo.name)}),b)}
  if(foco)$(foco)?.focus({preventScroll:true})};
 pinta()}

function start(){t=T[id];msg='';document.documentElement.lang=id;document.querySelector('meta[name=description]').content=t.desc;$('brand').href='https://iramala.com/'+(id==='es'?'?lang=es':'');$('pie1').textContent=t.pie1;$('pie2').textContent=t.pie2;$('lang').ariaLabel=t.idioma;
 for(const b of $('lang').children)b.ariaPressed=String(b.lang===id);draw()}
const g=load('whereabouts-hoy');s=g&&g.v===1&&g.day===today?g:fresh(today,false);Q=ronda(s.r);
// Back to the home page. A round that is not saved asks first.
$('brand').addEventListener('click',e=>{if(s.practice&&s.pts.length<N&&!confirm(id==='es'?'¿Salir de esta ronda? No se guardará.':'Leave this round? It won’t be saved.'))e.preventDefault()});
for(const b of $('lang').children)b.onclick=()=>{if(b.lang===id)return;id=b.lang;save('idioma',id);start()};
if(new URLSearchParams(location.search).get('lang')){save('idioma',id);try{history.replaceState(null,'',location.pathname+location.hash)}catch{}}
start();
window.WA={mapa,ronda,PREG,PAIS,pregunta,respuesta,pistas};
}
