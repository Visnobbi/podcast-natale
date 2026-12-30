// QUIZ DI CULTURA GENERALE E QUIZ MUSICALE. Regole e schermate dei telefoni; i testi stanno in domande.js e brani.js, la TV in tvpagina.js.
// Nel quiz musicale (S.turn.mus) la regia fa il DJ: vede i titoli sul lettore di YouTube (dj.js), quindi non risponde.
// In tutti e due i punti calano con il tempo: tem[passo] = {giocatore: millisecondi}, vedi valore().
// S.turn (fase "quiz"): vel[passo] = il più veloce a indovinare; dom = [{id, o}] con o = ordine delle quattro risposte (0 è la giusta),
// passo = 0 presentazione, 1..n domande, n+1 classifica; sv = ultima domanda svelata; ris[p] = risposte contate dalla regia.
// Ogni telefono scrive le proprie risposte in io.q = {t, v: {giocatore: {passo: risposta}}}: nella TV si vede solo chi ha risposto.
"use strict";
const QTUTTE=[...window.QUIZ,...window.BRANI],QCAT=Object.fromEntries(QTUTTE.map(c=>[c.id,c])),QDOM=Object.fromEntries(QTUTTE.flatMap(c=>c.d.map(d=>[d.id,d])));
const Quiz=(()=>{
 const SECONDI=30,LETTERE="ABCD";
 const passo=()=>S.turn.passo,quante=()=>S.turn.dom.length,voce=(p=passo())=>S.turn.dom[p-1],dom=p=>QDOM[voce(p).id],svelata=()=>S.turn.sv===passo();
 const inGioco=()=>S.turn?.mus?giocatori().filter(g=>g.d!==S.host):giocatori(),mieiQ=()=>{const x=new Set(inGioco().map(g=>g.id));return miei().filter(m=>x.has(m.id))};
 const mie=()=>io.q?.t===S.turn.id?io.q.v:{};
 // chi ha risposto a una domanda, tra chi è ancora in partita
 function risposte(p=passo()){const ok=new Set(inGioco().map(g=>g.id)),o={};for(const d of docs())if(d.q?.t===S.turn.id)for(const [id,v] of Object.entries(d.q.v))if(ok.has(id)&&v[p]!=null)o[id]=v[p];return o}
 // il più veloce tra chi ha indovinato: ogni telefono misura il tempo da quando gli compare la domanda
 function veloce(ris,p){let m=null,min=1/0;for(const d of docs())if(d.q?.t===S.turn.id)for(const [id,v] of Object.entries(d.q.ms||{}))if(ris[id]===0&&v[p]<min){min=v[p];m=id}return m}
 // tempi di risposta a una domanda, per chi l'ha data
 function tempi(ris,p){const o={};for(const d of docs())if(d.q?.t===S.turn.id)for(const [id,v] of Object.entries(d.q.ms||{}))if(ris[id]!=null&&v[p]!=null)o[id]=v[p];return o}
 // 100, 200 o 300 punti a chi risponde subito, che calano fino alla metà in 30 secondi e poi non scendono più:
 // chi sa la risposta ma è lento prende comunque più di chi sbaglia
 const valore=(l,ms)=>Math.round(l*100*(1-.5*Math.min(1,Math.max(0,ms??1/0)/(SECONDI*1000))));
 const secondi=ms=>(ms/1000).toLocaleString("it-IT",{minimumFractionDigits:1,maximumFractionDigits:1})+" s";
 // ---------- scelta delle domande ----------
 // si parte facile e si finisce difficile; le categorie si alternano; niente ripetizioni finché ce ne sono di nuove
 function pescaDomande(cats,n,usate){
  const giro=mescola(cats),u=new Set(usate),prese=new Set(),o=[];
  for(let i=0;i<n;i++){const cat=giro[i%giro.length],f=(i+.5)/n,l=f<.4?1:f<.75?2:3;
   const libere=QCAT[cat].d.filter(d=>!prese.has(d.id)),lv=libere.filter(d=>d.l===l);
   let a=lv.filter(d=>!u.has(d.id));
   if(!a.length&&!lv.length)a=libere.filter(d=>!u.has(d.id));
   if(!a.length){a=lv.length?lv:libere;for(const d of QCAT[cat].d)if(d.l===l&&!prese.has(d.id))u.delete(d.id)}
   const d=mescola(a)[0];prese.add(d.id);u.add(d.id);o.push({id:d.id,o:mescola([0,1,2,3])})}
  return {dom:o,usate:[...u]}}
 function parti(cats,n,aiuto,mus){
  const u=mus?"musate":"qusate",{dom,usate}=pescaDomande(cats,n,S[u]||LS.get(u)||[]);LS.set(u,usate);
  S.turn={mus};
  salvaS({phase:"quiz",[u]:usate,turn:{id:rid(8),ts:Date.now(),tipo:mus?"musica":"quiz",segs:[],cast:[],...(mus?{mus:1}:{}),vel:{},tem:{},cats,dom,aiuto,passo:0,sv:0,ris:{},cl:classifica({},dom)}})}
 // ---------- punti ----------
 function classifica(ris,dd=S.turn.dom,tem={}){
  // se la regia passa di mano, chi ha già risposto resta in classifica anche da DJ
  return giocatori().filter(g=>!S.turn.mus||g.d!==S.host||Object.values(ris).some(r=>r[g.id]!=null)).map(g=>{let p=0,g1=0;dd.forEach((v,i)=>{if(ris[i+1]?.[g.id]===0){p+=valore(QDOM[v.id].l,tem[i+1]?.[g.id]);g1++}});return {id:g.id,n:g.n,p,g:g1}}).sort((a,b)=>b.p-a.p||b.g-a.g||(a.n<b.n?-1:1))}
 const posto=(cl,x)=>1+cl.filter(y=>y.p>x.p).length;
 const punti=n=>n===1?"1 punto":n+" punti";
 const elenco=l=>l.length>1?l.slice(0,-1).join(", ")+" e "+l.at(-1):l[0];
 const righe=cl=>`<div class="rows">${cl.map(x=>`<div class="r${miei().some(m=>m.id===x.id)?" on":""}"><span class="qpos">${posto(cl,x)}</span>${av(x.n)}<span style="flex:1"><b>${esc(x.n)}</b><small>${x.g===1?"1 giusta":x.g+" giuste"}</small></span><span>${punti(x.p)}</span></div>`).join("")}</div>`;
 // ---------- tempo: chi chiude la domanda è comunque la regia ----------
 // l'orologio parte per ognuno quando vede la domanda: chi divide il telefono non paga l'attesa.
 // L'inizio resta salvato, così ricaricare la pagina non lo azzera
 let giro={},tocca="";const restano=()=>{const k=S.turn.id+"-"+passo()+tocca;if(giro.k!==k){const x=LS.get("qgiro");giro=x&&x.k===k?x:{k,ts:Date.now()};LS.set("qgiro",giro)}return Math.ceil(SECONDI-(Date.now()-giro.ts)/1000)};
 const orologio=()=>{const s=restano();return s>0?s+" s":"Tempo scaduto"};
 setInterval(()=>{const e=$("qtmr");if(e&&S?.phase==="quiz"&&(tocca||S.turn.mus&&regia()))e.textContent=orologio()},500);
 // ---------- schermate ----------
 let bz={};
 const testa=()=>{const d=dom();return `<div class="dgiro"><p class="kick">${passo()} di ${quante()} · ${QCAT[d.cat].icona} ${esc(QCAT[d.cat].nome)} · fino a ${d.l*100} punti</p>${svelata()?"":`<p class="kick" id="qtmr" role="timer"></p>`}</div>`};
 function vista(){
  const t=S.turn,mus=t.mus,R=regia(),dj=mus&&R,p=passo(),n=quante(),K="quiz"+t.id+"-"+p+(svelata()?"s":"d")+R;
  const avanti=(x,c="")=>`<div><button class="big ${c}" data-a="qAvanti" data-i="${p}" data-s="${t.sv}">${x}</button></div>`;
  if(p===0)return{k:K,bar:R?avanti("Prima domanda"):"",h:schermo(`<div class="gbadge">${mus?"🎵":"🧠"}</div><p class="kick">${mus?"Quiz musicale":"Quiz di cultura generale"}</p><h1>${dj?"Tu fai il DJ":mus?"Orecchie pronte?":"Pronti a rispondere?"}</h1>${dj?`<p class="lead">La musica parte da questo telefono: alza il volume o collega una cassa. Vedi i titoli, quindi non rispondi.</p>`:""}<p class="lead">${n} domande, dalle più facili alle più difficili. Le facili valgono fino a 100 punti, le medie 200, le difficili 300. ${dj?"Chi risponde":"Se rispondi"} prima ${dj?"prende":"prendi"} più punti: dopo 30 secondi ne resta la metà.</p><div class="names">${t.cats.map(c=>`<span style="padding-left:15px">${QCAT[c].icona} ${esc(QCAT[c].nome)}</span>`).join("")}</div><p class="lead">${R?(Tv.viva()?"La TV è collegata.":"Vuoi le domande anche in TV? Collegala adesso."):"Rispondi da qui. Nessuno vede che cosa scegli."}</p>${R&&!Tv.viva()?`<button class="plain" data-a="tv">📺 Mostra in TV</button>`:""}`)};
  if(p<=n){const d=dom(),v=voce(),primo=t.vel?.[p];
   if(svelata()){const ris=t.ris[p]||{},ok=Object.values(ris).filter(x=>x===0).length,tot=Object.keys(ris).length,mm=mieiQ();
    return{k:K+mm.map(m=>m.id),dopo:mm.some(m=>ris[m.id]===0)?()=>navigator.vibrate?.(80):null,bar:R?avanti(p<n?"Prossima domanda":"Classifica finale"):"",h:schermo((dj?Dj.tasti(d,true):"")+testa()+`<h2 class="qdom">${esc(d.q)}</h2><div class="dcard"><p class="kick">La risposta giusta</p><p class="dgr">${esc(d.r[0])}</p></div>
     ${mm.map(m=>{const x=ris[m.id],ms=t.tem?.[p]?.[m.id];return `<div class="card fila">${av(m.n,"m")}<div><h2>${mm.length>1?esc(m.n)+": ":""}${x===0?"Giusto, +"+punti(valore(d.l,ms)):x==null?"Nessuna risposta":"Sbagliato"}</h2>${x===0&&ms!=null?`<p class="unit">In ${secondi(ms)}</p>`:""}${x?`<p class="unit">Hai scelto: ${esc(d.r[x])}</p>`:""}</div></div>`}).join("")}
     <p class="lead">${esc(d.c)}</p><p class="unit" style="margin-top:14px">${tot?`${ok} su ${tot} ${tot===1?"ha":"hanno"} indovinato.`:"Nessuno ha risposto."}${primo?` Il più veloce: ${esc(nome(primo))}${t.tem?.[p]?.[primo]!=null?", in "+secondi(t.tem[p][primo]):""}.`:""}</p><h2 class="dh">Classifica</h2>${righe(t.cl)}`,1)}}
   const ris=risposte(),da=mieiQ().find(m=>ris[m.id]==null),aspetta=inGioco().filter(g=>ris[g.id]!=null||!assente(g.id)),fatti=Object.keys(ris).length;tocca=da?da.id:"";
   let h;if(dj)h=Dj.tasti(d)+testa()+`<h2 class="qdom">${esc(d.q)}</h2><div class="dcard"><p class="kick">La risposta, solo per te</p><p class="dgr">${esc(d.r[0])}</p></div><button class="plain big" data-a="qSalta" data-i="${p}">Salta questa domanda</button>`;
   else if(da){const aiuto=t.aiuto.includes(da.id),mia=bz[da.id+p];
    h=testa()+`${mieiQ().length>1?`<div class="fila" style="margin:8px 0 14px">${av(da.n,"m")}<h2>Risponde ${esc(da.n)}</h2></div>`:""}<h1 class="qdom">${esc(d.q)}</h1><div class="qris" role="group" aria-label="Risposte">${v.o.map((x,i)=>aiuto&&x>1?"":`<button data-a="qScelta" data-p="${esc(da.id)}" data-i="${p}" data-v="${x}" aria-pressed="${mia===x}"><i class="l${i}">${LETTERE[i]}</i><span>${esc(d.r[x])}</span></button>`).join("")}</div>${aiuto?`<p class="unit" style="margin-top:10px">Aiutino: due risposte sbagliate sono già sparite.</p>`:""}<button class="big" style="margin-top:14px" id="qok" data-a="qInvia" data-p="${esc(da.id)}" data-i="${p}" ${mia==null?"disabled":""}>Conferma</button>`}
   else h=testa()+`<h1 class="qdom">${esc(d.q)}</h1><div class="card"><h2>Risposta inviata</h2><p class="next">Aspettiamo gli altri. Non suggerire!</p></div>`;
   return{k:K+(da?da.id:"ok"),live:{cnt:`${fatti} di ${aspetta.length} hanno risposto`,qtmr:da||dj?orologio():""},bar:R?avanti("Mostra la risposta",aspetta.some(g=>ris[g.id]==null)?"sec":""):"",h:schermo(h+`<p class="lead" id="cnt"></p>`,1)}}
  const cl=t.cl,v=vincitori(cl);
  return{k:K,dopo:v.length?coriandoli:null,bar:R?`<div class="two"><button class="sec" data-a="nuovo">Torna in studio</button><button class="big" data-a="${mus?"mScegli":"qScegli"}">Nuovo quiz</button></div>`:"",
   h:schermo(v.length?`<div class="fila" style="flex-wrap:wrap">${v.map(x=>av(x.n,v.length>1?"g":"xg")).join("")}</div><p class="kick">${v.length>1?"Vincono il quiz":"Vince il quiz"}</p><h1 class="vince dv">${esc(elenco(v.map(x=>x.n)))}</h1><p class="lead">${punti(v[0].p)}. Allegria!</p>${righe(cl)}${esperti()}`:`<h1>Zero punti per tutti</h1><p class="lead">Consoliamoci con il panettone.</p>${righe(cl)}`,1)};
 }
 const vincitori=cl=>cl.filter(x=>x.p>0&&x.p===cl[0].p);
 // il migliore di ogni categoria giocata
 function esperti(){const t=S.turn;if(t.cats.length<2)return "";
  const l=t.cats.map(c=>{const o={};t.dom.forEach((v,i)=>{if(QDOM[v.id].cat===c)for(const [id,x] of Object.entries(t.ris[i+1]||{}))if(x===0)o[id]=(o[id]||0)+valore(QDOM[v.id].l,t.tem?.[i+1]?.[id])});
   const m=Math.max(0,...Object.values(o)),b=t.cl.filter(x=>m&&o[x.id]===m);return b.length?`<div class="r"><span><b>${QCAT[c].icona} ${esc(QCAT[c].nome)}</b></span><span>${esc(elenco(b.map(x=>x.n)))}</span></div>`:""}).join("");
  return l&&`<h2 class="dh">${t.mus?"I migliori di ogni manche":"Gli esperti"}</h2><div class="rows">${l}</div>`}
 // ---------- preparazione ----------
 const scelte={q:{f:window.QUIZ,num:10,cats:window.QUIZ.map(c=>c.id)},m:{f:window.BRANI,num:10,cats:window.BRANI.map(c=>c.id)}};let mus=false,aiuto=null;
 function scegliQuiz(m){
  if(!regia())return;mus=m;const {f,num,cats}=scelte[m?"m":"q"];if(!aiuto)aiuto=LS.get("aiuto")||[];
  apriSheet(m?"Quiz musicale":"Quiz",`<p class="unit">${m?"Canzoni italiane dagli anni '50 a oggi. Tu fai il DJ: la musica parte da questo telefono e gli altri rispondono dal loro.":"Tutti rispondono dal proprio telefono, nello stesso momento."} Chi risponde prima prende più punti.</p><h2>${m?"Manche":"Categorie"}</h2><div class="dsc">${f.map(c=>`<button data-a="qCat" data-v="${c.id}" aria-pressed="${cats.includes(c.id)}"><i class="qi">${c.icona}</i><span>${esc(c.nome)}${c.come?`<small>${esc(c.come)}</small>`:""}</span></button>`).join("")}</div>
  <h2>Quante domande</h2><div class="dsc tre">${[5,10,20].map(x=>`<button data-a="qNum" data-v="${x}" aria-pressed="${num===x}"><span>${x}</span></button>`).join("")}</div>
  <h2>A chi serve un aiutino?</h2><p class="unit">Facoltativo, per i più piccoli: vedono due risposte invece di quattro.</p><div class="dsc">${giocatori().filter(g=>!m||g.d!==S.host).map(g=>`<button data-a="qAiuto" data-p="${esc(g.id)}" aria-pressed="${aiuto.includes(g.id)}">${av(g.n)}<span>${esc(g.n)}</span></button>`).join("")}</div>
  <h2>TV</h2><button class="big sec" data-a="tv">${Tv.viva()?"📺 La TV è collegata":"📺 Mostra le domande in TV"}</button><button class="big" data-a="qParti" style="margin-top:18px">Si comincia</button>`)}
 const uno=b=>{for(const x of b.parentNode.children)x.setAttribute("aria-pressed",x===b)};
 const azioni={
  qScegli:()=>scegliQuiz(false),mScegli:()=>scegliQuiz(true),
  qCat:b=>{const s=scelte[mus?"m":"q"],c=b.dataset.v;if(s.cats.includes(c)&&s.cats.length===1)return toast(mus?"Serve almeno una manche":"Serve almeno una categoria");s.cats=s.f.map(x=>x.id).filter(x=>x===c?!s.cats.includes(c):s.cats.includes(x));b.setAttribute("aria-pressed",s.cats.includes(c))},
  qNum:b=>{scelte[mus?"m":"q"].num=+b.dataset.v;uno(b)},
  qAiuto:b=>{const p=b.dataset.p;aiuto=aiuto.includes(p)?aiuto.filter(x=>x!==p):[...aiuto,p];LS.set("aiuto",aiuto);b.setAttribute("aria-pressed",aiuto.includes(p))},
  qParti:()=>{if(mus&&!giocatori().some(g=>g.d!==S.host))return toast("Tu fai il DJ: serve almeno un altro telefono");
   const {cats,num}=scelte[mus?"m":"q"],tot=cats.reduce((a,c)=>a+QCAT[c].d.length,0);$("sheet").close();bz={};parti(cats,Math.min(num,tot),aiuto,mus)},
  qScelta:b=>{if(S.phase!=="quiz"||passo()!==+b.dataset.i)return;bz[b.dataset.p+b.dataset.i]=+b.dataset.v;uno(b);const k=$("qok");if(k)k.disabled=false},
  qInvia:b=>{const {p,i}=b.dataset,x=bz[p+i];if(x==null||S.phase!=="quiz"||passo()!==+i||svelata())return;const v=mie();const ms=io.q?.t===S.turn.id&&io.q.ms||{};tocca=p;restano();io.q={t:S.turn.id,v:{...v,[p]:{...(v[p]||{}),[i]:x}},ms:{...ms,[p]:{...(ms[p]||{}),[i]:Math.max(0,Date.now()-giro.ts)}}};salvaIo()},
  qAvanti:b=>{const t=S.turn,p=passo();if(!regia()||S.phase!=="quiz"||p!==+b.dataset.i||t.sv!==+b.dataset.s)return;
   if(p>=1&&!svelata()){const r=risposte();if(inGioco().some(g=>r[g.id]==null&&!assente(g.id))&&chiedi(b,"Manca qualcuno: tocca ancora"))return;
    const ris={...t.ris,[p]:r};const vel={...t.vel,[p]:veloce(r,p)},tem={...t.tem,[p]:tempi(r,p)};return salvaS({turn:{...t,ris,sv:p,vel,tem,cl:classifica(ris,t.dom,tem)}})}
   if(t.mus)Dj.prossima();prosegui()},
  // un brano che non si apre: la domanda non conta per nessuno
  qSalta:b=>{if(!regia()||S.phase!=="quiz"||!S.turn.mus||passo()!==+b.dataset.i||svelata()||chiedi(b,"Tocca ancora per saltarla"))return;Dj.prossima();prosegui()}
 };
 function prosegui(){const t=S.turn,p=passo(),m={turn:{...t,passo:p+1}};if(p===quante())m.quizzi=[...(S.quizzi||[]).filter(x=>x.id!==t.id),{id:t.id,v:vincitori(t.cl).map(x=>x.id)}];salvaS(m)}
 // la domanda in corso, per il lettore del DJ
 const brano=()=>S?.phase==="quiz"&&S.turn.mus&&regia()&&passo()<=quante()?{d:passo()?dom():QDOM[S.turn.dom[0].id],k:S.turn.id+Math.max(1,passo()),sv:passo()>0&&svelata(),via:passo()>0}:null;
 return {vista,azioni,pescaDomande,brano,valore};
})();
