// QUIZ DI CULTURA GENERALE. Regole e schermate dei telefoni; i testi stanno in domande.js, la TV in tvpagina.js.
// S.turn (fase "quiz"): dom = [{id, o}] con o = ordine delle quattro risposte (0 è la giusta),
// passo = 0 presentazione, 1..n domande, n+1 classifica; sv = ultima domanda svelata; ris[p] = risposte contate dalla regia.
// Ogni telefono scrive le proprie risposte in io.q = {t, v: {giocatore: {passo: risposta}}}: nella TV si vede solo chi ha risposto.
"use strict";
const QCAT=Object.fromEntries(window.QUIZ.map(c=>[c.id,c])),QDOM=Object.fromEntries(window.QUIZ.flatMap(c=>c.d.map(d=>[d.id,d])));
const Quiz=(()=>{
 const SECONDI=30,LETTERE="ABCD";
 const passo=()=>S.turn.passo,quante=()=>S.turn.dom.length,voce=(p=passo())=>S.turn.dom[p-1],dom=p=>QDOM[voce(p).id],svelata=()=>S.turn.sv===passo();
 const mie=()=>io.q?.t===S.turn.id?io.q.v:{};
 // chi ha risposto a una domanda, tra chi è ancora in partita
 function risposte(p=passo()){const ok=new Set(giocatori().map(g=>g.id)),o={};for(const d of docs())if(d.q?.t===S.turn.id)for(const [id,v] of Object.entries(d.q.v))if(ok.has(id)&&v[p]!=null)o[id]=v[p];return o}
 // ---------- scelta delle domande ----------
 // si parte facile e si finisce difficile; le categorie si alternano; niente ripetizioni finché ce ne sono di nuove
 function pescaDomande(cats,n,usate){
  const giro=mescola(cats),u=new Set(usate),prese=new Set(),o=[];
  for(let i=0;i<n;i++){const cat=giro[i%giro.length],f=(i+.5)/n,l=f<.4?1:f<.75?2:3;
   const libere=QCAT[cat].d.filter(d=>!prese.has(d.id)),lv=libere.filter(d=>d.l===l);
   let a=lv.filter(d=>!u.has(d.id));
   if(!a.length){a=lv.length?lv:libere;for(const d of QCAT[cat].d)if(d.l===l&&!prese.has(d.id))u.delete(d.id)}
   const d=mescola(a)[0];prese.add(d.id);u.add(d.id);o.push({id:d.id,o:mescola([0,1,2,3])})}
  return {dom:o,usate:[...u]}}
 function parti(cats,n,aiuto){
  const {dom,usate}=pescaDomande(cats,n,S.qusate||LS.get("qusate")||[]);LS.set("qusate",usate);
  salvaS({phase:"quiz",qusate:usate,turn:{id:rid(8),ts:Date.now(),tipo:"quiz",segs:[],cast:[],cats,dom,aiuto,passo:0,sv:0,ris:{},cl:classifica({},dom)}})}
 // ---------- punti ----------
 function classifica(ris,dd=S.turn.dom){
  return giocatori().map(g=>{let p=0,g1=0;dd.forEach((v,i)=>{if(ris[i+1]?.[g.id]===0){p+=QDOM[v.id].l;g1++}});return {id:g.id,n:g.n,p,g:g1}}).sort((a,b)=>b.p-a.p||b.g-a.g||(a.n<b.n?-1:1))}
 const posto=(cl,x)=>1+cl.filter(y=>y.p>x.p).length;
 const punti=n=>n===1?"1 punto":n+" punti";
 const elenco=l=>l.length>1?l.slice(0,-1).join(", ")+" e "+l.at(-1):l[0];
 const righe=cl=>`<div class="rows">${cl.map(x=>`<div class="r${miei().some(m=>m.id===x.id)?" on":""}"><span class="qpos">${posto(cl,x)}</span>${av(x.n)}<span style="flex:1"><b>${esc(x.n)}</b><small>${x.g===1?"1 giusta":x.g+" giuste"}</small></span><span>${punti(x.p)}</span></div>`).join("")}</div>`;
 // ---------- tempo: solo un incoraggiamento, chi chiude la domanda è la regia ----------
 let giro={};const restano=()=>{const k=S.turn.id+passo();if(giro.k!==k)giro={k,ts:Date.now()};return Math.ceil(SECONDI-(Date.now()-giro.ts)/1000)};
 const orologio=()=>{const s=restano();return s>0?s+" s":"Tempo scaduto"};
 setInterval(()=>{const e=$("qtmr");if(e&&S?.phase==="quiz")e.textContent=orologio()},500);
 // ---------- schermate ----------
 let bz={};
 const testa=()=>{const d=dom();return `<div class="dgiro"><p class="kick">${passo()} di ${quante()} · ${QCAT[d.cat].icona} ${esc(QCAT[d.cat].nome)} · ${punti(d.l)}</p>${svelata()?"":`<p class="kick" id="qtmr" role="timer"></p>`}</div>`};
 function vista(){
  const t=S.turn,R=regia(),p=passo(),n=quante(),K="quiz"+t.id+"-"+p+(svelata()?"s":"d")+R;
  const avanti=(x,c="")=>`<div><button class="big ${c}" data-a="qAvanti" data-i="${p}" data-s="${t.sv}">${x}</button></div>`;
  if(p===0)return{k:K,bar:R?avanti("Prima domanda"):"",h:schermo(`<div class="gbadge">🧠</div><p class="kick">Quiz di cultura generale</p><h1>Pronti a rispondere?</h1><p class="lead">${n} domande, dalle più facili alle più difficili. Le facili valgono 1 punto, le medie 2, le difficili 3.</p><div class="names">${t.cats.map(c=>`<span style="padding-left:15px">${QCAT[c].icona} ${esc(QCAT[c].nome)}</span>`).join("")}</div><p class="lead">${R?(Tv.viva()?"La TV è collegata.":"Vuoi le domande anche in TV? Collegala adesso."):"Rispondi da qui. Nessuno vede che cosa scegli."}</p>${R&&!Tv.viva()?`<button class="plain" data-a="tv">📺 Mostra in TV</button>`:""}`)};
  if(p<=n){const d=dom(),v=voce();
   if(svelata()){const ris=t.ris[p]||{},ok=Object.values(ris).filter(x=>x===0).length,tot=Object.keys(ris).length,mm=miei();
    return{k:K+mm.map(m=>m.id),dopo:mm.some(m=>ris[m.id]===0)?()=>navigator.vibrate?.(80):null,bar:R?avanti(p<n?"Prossima domanda":"Classifica finale"):"",h:schermo(testa()+`<h2 class="qdom">${esc(d.q)}</h2><div class="dcard"><p class="kick">La risposta giusta</p><p class="dgr">${esc(d.r[0])}</p></div>
     ${mm.map(m=>{const x=ris[m.id];return `<div class="card fila">${av(m.n,"m")}<div><h2>${mm.length>1?esc(m.n)+": ":""}${x===0?"Giusto, +"+punti(d.l):x==null?"Nessuna risposta":"Sbagliato"}</h2>${x?`<p class="unit">Hai scelto: ${esc(d.r[x])}</p>`:""}</div></div>`}).join("")}
     <p class="lead">${esc(d.c)}</p><p class="unit" style="margin-top:14px">${tot?`${ok} su ${tot} ${tot===1?"ha":"hanno"} indovinato.`:"Nessuno ha risposto."}</p><h2 class="dh">Classifica</h2>${righe(t.cl)}`,1)}}
   const ris=risposte(),da=miei().find(m=>ris[m.id]==null),aspetta=giocatori().filter(g=>ris[g.id]!=null||!assente(g.id)),fatti=Object.keys(ris).length;
   let h;if(da){const aiuto=t.aiuto.includes(da.id),mia=bz[da.id+p];
    h=testa()+`${miei().length>1?`<div class="fila" style="margin:8px 0 14px">${av(da.n,"m")}<h2>Risponde ${esc(da.n)}</h2></div>`:""}<h1 class="qdom">${esc(d.q)}</h1><div class="qris" role="group" aria-label="Risposte">${v.o.map((x,i)=>aiuto&&x>1?"":`<button data-a="qScelta" data-p="${esc(da.id)}" data-i="${p}" data-v="${x}" aria-pressed="${mia===x}"><i class="l${i}">${LETTERE[i]}</i><span>${esc(d.r[x])}</span></button>`).join("")}</div>${aiuto?`<p class="unit" style="margin-top:10px">Aiutino: due risposte sbagliate sono già sparite.</p>`:""}<button class="big" style="margin-top:14px" id="qok" data-a="qInvia" data-p="${esc(da.id)}" data-i="${p}" ${mia==null?"disabled":""}>Conferma</button>`}
   else h=testa()+`<h1 class="qdom">${esc(d.q)}</h1><div class="card"><h2>Risposta inviata</h2><p class="next">Aspettiamo gli altri. Non suggerire!</p></div>`;
   return{k:K+(da?da.id:"ok"),live:{cnt:`${fatti} di ${aspetta.length} hanno risposto`,qtmr:orologio()},bar:R?avanti("Mostra la risposta",aspetta.some(g=>ris[g.id]==null)?"sec":""):"",h:schermo(h+`<p class="lead" id="cnt"></p>`,1)}}
  const cl=t.cl,v=vincitori(cl);
  return{k:K,dopo:v.length?coriandoli:null,bar:R?`<div class="two"><button class="sec" data-a="nuovo">Torna in studio</button><button class="big" data-a="qScegli">Nuovo quiz</button></div>`:"",
   h:schermo(v.length?`<div class="fila" style="flex-wrap:wrap">${v.map(x=>av(x.n,v.length>1?"g":"xg")).join("")}</div><p class="kick">${v.length>1?"Vincono il quiz":"Vince il quiz"}</p><h1 class="vince dv">${esc(elenco(v.map(x=>x.n)))}</h1><p class="lead">${punti(v[0].p)}. Allegria!</p>${righe(cl)}${esperti()}`:`<h1>Zero punti per tutti</h1><p class="lead">Consoliamoci con il panettone.</p>${righe(cl)}`,1)};
 }
 const vincitori=cl=>cl.filter(x=>x.p>0&&x.p===cl[0].p);
 // il migliore di ogni categoria giocata
 function esperti(){const t=S.turn;if(t.cats.length<2)return "";
  const l=t.cats.map(c=>{const o={};t.dom.forEach((v,i)=>{if(QDOM[v.id].cat===c)for(const [id,x] of Object.entries(t.ris[i+1]||{}))if(x===0)o[id]=(o[id]||0)+QDOM[v.id].l});
   const m=Math.max(0,...Object.values(o)),b=t.cl.filter(x=>m&&o[x.id]===m);return b.length?`<div class="r"><span><b>${QCAT[c].icona} ${esc(QCAT[c].nome)}</b></span><span>${esc(elenco(b.map(x=>x.n)))}</span></div>`:""}).join("");
  return l&&`<h2 class="dh">Gli esperti</h2><div class="rows">${l}</div>`}
 // ---------- preparazione ----------
 let cats=window.QUIZ.map(c=>c.id),num=10,aiuto=null;
 function scegliQuiz(){
  if(!regia())return;if(!aiuto)aiuto=LS.get("aiuto")||[];
  apriSheet("Quiz",`<p class="unit">Tutti rispondono dal proprio telefono, nello stesso momento.</p><h2>Categorie</h2><div class="dsc">${window.QUIZ.map(c=>`<button data-a="qCat" data-v="${c.id}" aria-pressed="${cats.includes(c.id)}"><i class="qi">${c.icona}</i><span>${esc(c.nome)}</span></button>`).join("")}</div>
  <h2>Quante domande</h2><div class="dsc tre">${[5,10,20].map(x=>`<button data-a="qNum" data-v="${x}" aria-pressed="${num===x}"><span>${x}</span></button>`).join("")}</div>
  <h2>A chi serve un aiutino?</h2><p class="unit">Facoltativo, per i più piccoli: vedono due risposte invece di quattro.</p><div class="dsc">${giocatori().map(g=>`<button data-a="qAiuto" data-p="${esc(g.id)}" aria-pressed="${aiuto.includes(g.id)}">${av(g.n)}<span>${esc(g.n)}</span></button>`).join("")}</div>
  <h2>TV</h2><button class="big sec" data-a="tv">${Tv.viva()?"📺 La TV è collegata":"📺 Mostra le domande in TV"}</button><button class="big" data-a="qParti" style="margin-top:18px">Si comincia</button>`)}
 const uno=b=>{for(const x of b.parentNode.children)x.setAttribute("aria-pressed",x===b)};
 const azioni={
  qScegli:scegliQuiz,
  qCat:b=>{const c=b.dataset.v;if(cats.includes(c)&&cats.length===1)return toast("Serve almeno una categoria");cats=window.QUIZ.map(x=>x.id).filter(x=>x===c?!cats.includes(c):cats.includes(x));b.setAttribute("aria-pressed",cats.includes(c))},
  qNum:b=>{num=+b.dataset.v;uno(b)},
  qAiuto:b=>{const p=b.dataset.p;aiuto=aiuto.includes(p)?aiuto.filter(x=>x!==p):[...aiuto,p];LS.set("aiuto",aiuto);b.setAttribute("aria-pressed",aiuto.includes(p))},
  qParti:()=>{$("sheet").close();bz={};parti(cats,num,aiuto)},
  qScelta:b=>{if(S.phase!=="quiz"||passo()!==+b.dataset.i)return;bz[b.dataset.p+b.dataset.i]=+b.dataset.v;uno(b);const k=$("qok");if(k)k.disabled=false},
  qInvia:b=>{const {p,i}=b.dataset,x=bz[p+i];if(x==null||S.phase!=="quiz"||passo()!==+i||svelata())return;const v=mie();io.q={t:S.turn.id,v:{...v,[p]:{...(v[p]||{}),[i]:x}}};salvaIo()},
  qAvanti:b=>{const t=S.turn,p=passo();if(!regia()||S.phase!=="quiz"||p!==+b.dataset.i||t.sv!==+b.dataset.s)return;
   if(p>=1&&!svelata()){const r=risposte();if(giocatori().some(g=>r[g.id]==null&&!assente(g.id))&&chiedi(b,"Manca qualcuno: tocca ancora"))return;
    const ris={...t.ris,[p]:r};return salvaS({turn:{...t,ris,sv:p,cl:classifica(ris)}})}
   const m={turn:{...t,passo:p+1}};if(p===quante())m.quizzi=[...(S.quizzi||[]).filter(x=>x.id!==t.id),{id:t.id,v:vincitori(t.cl).map(x=>x.id)}];salvaS(m)}
 };
 return {vista,azioni,pescaDomande};
})();
