// TROVA L'ASSASSINO. Regole e schermate; i testi stanno in casi.js.
// Tutto il turno sta in S.turn (fase "delitto"), il passo dice a che punto siamo:
// 0 la storia, 1 le cartelle segrete, 2-3-4 i tre giri, 5 le accuse, 6 il verdetto, 7 il colpevole, 8 premi e segreti.
// cast: i = personaggio nel caso, pid e n = chi lo interpreta. "k" è la posizione del colpevole nel cast.
// Ogni telefono scrive le proprie cose in io.d1 = {t, l: cartelle aperte, s: sospetti per giro, a: accuse}.
"use strict";
const CASI=Object.fromEntries(window.CASI.map(c=>[c.id,c]));
const MINUTI=5,MAX_SOSP=16,MIN_GIOC=3;
const Delitto=(()=>{
 const caso=()=>CASI[S.turn.delitto],pers=j=>caso().pg[S.turn.cast[j].i],passo=()=>S.turn.passo;
 const posti=pid=>S.turn.cast.findIndex(c=>c.pid===pid);
 const dati=d=>d&&d.d1&&d.d1.t===S.turn.id?d.d1:{};
 // legge una voce ("l", "s" o "a") di tutti i giocatori ancora in partita
 const raccogli=k=>{const ok=new Set(giocatori().map(p=>p.id)),o={};for(const d of docs())for(const [p,v] of Object.entries(dati(d)[k]||{}))if(ok.has(p))o[p]=v;return o};
 const scrivi=(k,pid,v)=>{const x=dati(io);io.d1={t:S.turn.id,l:x.l||{},s:x.s||{},a:x.a||{}};io.d1[k]={...io.d1[k],[pid]:v};salvaIo()};
 const caso1=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;

 // ---------- distribuzione ----------
 // Il colpevole si sorteggia per primo, poi si scelgono gli altri personaggi e i due segni da rivelare
 // in modo che dopo due indizi restino pochi sospettati, ma mai uno solo.
 function distribuisci(id,gente,esclusi=[],usati=[]){
  const c=CASI[id],gg=mescola(gente).slice(0,MAX_SOSP),n=gg.length,tutti=c.pg.map((_,i)=>i);
  const puo=gg.map((_,j)=>j).filter(j=>!esclusi.includes(gg[j].id)),lista=puo.length?puo:gg.map((_,j)=>j),k=lista[caso1(lista.length)];
  const nuovi=tutti.filter(i=>!usati.includes(i)),kc=mescola(nuovi.length?nuovi:tutti)[0],vuole=n<=4?2:n<=9?3:4;
  let m=null,min=1/0;
  for(let v=0;v<120&&min>0;v++){
   const ids=mescola(tutti.filter(i=>i!==kc)).slice(0,n-1);ids.splice(k,0,kc);
   const ha=(i,t)=>c.pg[i].tr[t]===c.pg[kc].tr[t];
   for(let a=0;a<c.tratti.length;a++)for(let b=0;b<c.tratti.length;b++){if(a===b)continue;
    const uno=ids.filter(i=>ha(i,a)).length,due=ids.filter(i=>ha(i,a)&&ha(i,b)).length;
    const voto=Math.abs(due-vuole)*3+(due<2?50:0)+(uno===n?4:0)+(uno<=due?2:0)+Math.max(0,Math.abs(uno-n*.55)-1)+(uno<ids.filter(i=>ha(i,b)).length?1:0);
    if(voto<min){min=voto;m={ids,a,b}}}
  }
  const cast=m.ids.map((i,j)=>({i,pid:gg[j].id,n:gg[j].n})),ha=(j,t)=>c.pg[cast[j].i].tr[t]===c.pg[kc].tr[t],altri=mescola(cast.map((_,j)=>j).filter(j=>j!==k));
  // falsi colpevoli: alibi smontato anche a loro, meglio se corrispondono ai due segni
  const nd=n<=5?1:n<=10?2:3,falsi=[...altri].sort((x,y)=>(ha(y,m.a)+ha(y,m.b))-(ha(x,m.a)+ha(x,m.b))).slice(0,nd);
  const priv=[],pesi={},da=(g,q,s,chi)=>{const l=mescola(chi.filter(j=>j!==s)).sort((x,y)=>(pesi[x+"-"+g]||0)*9+(pesi[x]||0)-(pesi[y+"-"+g]||0)*9-(pesi[y]||0)),a=l[0];pesi[a]=(pesi[a]||0)+1;pesi[a+"-"+g]=1;priv.push({g,q,s,a})};
  // giro 1: ognuno sa il movente di un altro (in cerchio, così ogni movente lo conosce qualcuno)
  const giro=mescola(cast.map((_,j)=>j));giro.forEach((s,x)=>{const a=giro[(x+1)%n];if(s===k)pesi[a]=2;priv.push({g:1,q:"mo",s,a})});
  // giro 2: alibi smontati. Quello del colpevole va sempre a un innocente. Giro 3: chi conferma i segreti dei falsi colpevoli
  da(2,"sm",k,altri);mescola(falsi).forEach(s=>da(2,"sm",s,cast.map((_,j)=>j)));mescola(falsi).forEach(s=>da(3,"co",s,altri));
  return {cast,k,segni:[m.a,m.b],priv,falsi};
 }
 const quale=p=>posti(p.id)>=0;
 const bastano=()=>presenti().length>=MIN_GIOC;
 function parti(id,esclusi){
  if(!bastano())return toast("Servono almeno "+MIN_GIOC+" giocatori");
  const usati=(S.casi||[]).filter(x=>x.c===id).map(x=>x.i),d=distribuisci(id,presenti(),esclusi,usati);
  salvaS({phase:"delitto",turn:{id:rid(8),ts:Date.now(),tipo:"delitto",delitto:id,segs:[],passo:0,...d}});
  if(SUONI.crime)suona("crime",-1);
 }
 // ---------- testi ----------
 const indizio=g=>{const t=S.turn,c=caso();if(g===3)return pers(t.k).re;const x=c.tratti[t.segni[g-1]];return x.ind[pers(t.k).tr[t.segni[g-1]]]};
 const chi=j=>`${pers(j).n} (${S.turn.cast[j].n})`;
 const TIT={mo:"Una voce di corridoio",sm:"Hai visto una cosa strana",co:"Una scoperta"};
 const testoPriv=x=>pers(x.s)[x.q];
 const miePriv=(j,g=Math.min(3,passo()-1))=>S.turn.priv.filter(x=>x.a===j&&x.g<=g);
 const segni=j=>pers(j).tr.map((v,t)=>caso().tratti[t].val[v]);
 const DOMANDE=["Dov'eri all'ora del delitto? Raccontalo nei dettagli.","Chi ti ha visto? Fai un nome.","Che rapporto avevi con la vittima? Senza piangere.","Perché ti tremano le mani?","Che cosa nascondi? Qualcosa nascondi.","Se non sei stato tu, chi è stato?","Che cosa hai sentito quando è successo?","Ripeti il tuo alibi al contrario.","Quando hai visto la vittima viva per l'ultima volta?","Che cosa hai in tasca, adesso?","Perché dovremmo crederti?","Guardami negli occhi e di': «Sono innocente».","Chi ci guadagna, con questo delitto?"];
 // a ogni giro ognuno comincia da una persona diversa
 function interroga(j,g){const n=S.turn.cast.length,s=1+(g-1)%(n-1);return {a:(j+s)%n,d:DOMANDE[(S.turn.cast[j].i*3+g*5)%DOMANDE.length]}}
 // ---------- esito ----------
 function esito(){
  const t=S.turn,acc=raccogli("a"),sos=raccogli("s"),voti=t.cast.map(()=>0),alibi=t.cast.map(()=>0),righe=[];let giuste=0,tot=0;
  for(const [pid,v] of Object.entries(acc)){
   if(t.cast[v.p])alibi[v.p]++;
   if(posti(pid)===t.k||!t.cast[v.c])continue;
   tot++;voti[v.c]++;const ok=v.c===t.k;giuste+=ok;let da=9; // da che giro il sospetto è rimasto sempre quello giusto
   if(ok){let ult=null;const s=[1,2,3].map(g=>ult=sos[pid]?.[g]??ult);da=4;for(let g=3;g>=1&&s[g-1]===t.k;g--)da=g}
   righe.push({pid,n:nome(pid),c:v.c,ok,da});
  }
  const preso=tot>0&&giuste*2>=tot,l=[];
  const max=(a,f=()=>true)=>{const m=Math.max(0,...a.filter((_,j)=>f(j)));return m?a.map((v,j)=>j).filter(j=>a[j]===m&&f(j)):[]};
  const bravi=righe.filter(r=>r.ok),pr=Math.min(...bravi.map(r=>r.da)),det=bravi.filter(r=>r.da===pr);
  if(det.length)l.push({t:"Miglior detective",n:det.map(r=>r.n),m:pr<4?`Sulla pista giusta dal giro ${pr}.`:"Ha capito tutto proprio alla fine."});
  if(!preso)l.push({t:"Miglior bugiardo",n:[t.cast[t.k].n],m:"Ha mentito a tutta la famiglia. E ci è pure riuscito."});
  else{const f=max(voti,j=>j!==t.k);l.push(f.length?{t:"Faccia da colpevole",n:f.map(j=>t.cast[j].n),m:"Innocente, ma non ci credeva nessuno."}:{t:"Peggior bugiardo",n:[t.cast[t.k].n],m:"Se ne sono accorti proprio tutti."})}
  const pa=max(alibi);if(pa.length)l.push({t:"Peggior alibi",n:pa.map(j=>t.cast[j].n),m:pa.length===1?`Diceva che era ${pers(pa[0]).al}. Come no.`:"Alibi che non reggono neanche con il nastro adesivo."});
  return {voti,righe,giuste,tot,preso,l};
 }
 // ---------- cartella segreta ----------
 // stesso aspetto per tutti: chi sbircia da lontano non deve capire chi è il colpevole
 function cartella(pid){
  if(S.phase!=="delitto")return;const t=S.turn,j=posti(pid),g=passo()-1;
  const griglia=g>=1&&g<=3?`<h2>Chi sospetti adesso?</h2><p class="unit">Resta segreto. Chi ci arriva prima vince il premio da detective.</p>${scelta("dSospetto",pid,raccogli("s")[pid]?.[g],j)}`:"";
  if(j<0){apriSheet("Taccuino di "+nome(pid),`<h2>Sei l'ispettore</h2><p>Non sei tra i sospettati. Fai domande a tutti e non fidarti di nessuno.</p>${griglia}`);return}
  const p=pers(j),reo=j===t.k,o=caso().ora,priv=miePriv(j);
  const h=`<div class="fila">${av(t.cast[j].n,"m")}<div><p class="unit">${esc(t.cast[j].n)}, tu sei</p><h2>${esc(p.n)}</h2></div></div><p class="unit">${esc(p.chi)}</p>
  <div class="card dtop"><h2>${reo?"L'assassino sei tu":"Sei innocente"}</h2><p>${reo?"Non dirlo a nessuno. Menti, accusa gli altri e arriva alla fine senza farti scoprire.":"Ma nascondi qualcosa. Trova il colpevole e cerca di salvare la faccia."}</p></div>
  ${priv.length?`<h2>I tuoi indizi segreti</h2>${[...priv].reverse().map(x=>`<div class="card dind"><p class="kick">${TIT[x.q]} · giro ${x.g}</p><p>${esc(testoPriv(x))}</p></div>`).join("")}<p class="unit dnota">Rivelali quando vuoi, a voce. Non puoi inventarne altri${reo?": puoi mentire solo su di te":""}.</p>`:""}
  ${griglia}
  <h2>Il tuo alibi</h2><p>Alle ${o} dici che eri ${esc(p.al)}. È una bugia.</p>
  <h2>${reo?"La scusa, se ti scoprono":"Dov'eri davvero"}</h2><p>${reo?"Se qualcuno smonta il tuo alibi, puoi dire questo: «":""}${esc(p.se)}${reo?"» Però nessuno potrà confermarlo.":" Se ti smontano l'alibi puoi confessarlo."}</p>
  <h2>Quello che si dice di te</h2><p>${esc(p.mo)}</p>
  <h2>I tuoi segni</h2><p>${segni(j).map(esc).join(" · ")}. Li vedono tutti.</p>
  <div class="giu"><button class="big" data-a="dChiudi">Chiudi la cartella</button></div>`;
  apriSheet("Cartella segreta",h);$("shB").scrollTop=0;
  const l=raccogli("l")[pid]||0;if(l<passo())scrivi("l",pid,passo());
 }
 const scelta=(a,pid,v,no)=>`<div class="dsc" role="group">${S.turn.cast.map((c,j)=>j===no?"":`<button data-a="${a}" data-p="${esc(pid)}" data-j="${j}" aria-pressed="${v===j}">${av(c.n)}<span>${esc(pers(j).n)}<small>${esc(c.n)}</small></span></button>`).join("")}</div>`;
 // ---------- schermate ----------
 let scagionati={},bz={},giroTs={};
 const via=()=>scagionati.t===S.turn.id?scagionati.l:[];
 const bottoni=()=>miei().map(p=>{const j=posti(p.id),nuovo=j>=0&&passo()>=2&&passo()<=4&&(raccogli("l")[p.id]||0)<passo()&&miePriv(j).some(x=>x.g===passo()-1);
  return `<button class="big sec dcart" data-a="dCartella" data-p="${esc(p.id)}">${miei().length>1?av(p.n):""}${j<0?"Taccuino":"Cartella segreta"}${miei().length>1?" di "+esc(p.n):""}${nuovo?`<i class="dnew">Nuovo indizio</i>`:""}</button>`}).join("");
 const inBarra=()=>miei().length<3; // con tanti giocatori su un telefono la barra coprirebbe tutto
 const tabella=()=>`<h2 class="dh">I sospettati</h2><p class="unit">Tocca chi secondo te è innocente: lo vedi solo tu.</p><div class="rows">${S.turn.cast.map((c,j)=>`<button class="r dsosp${via().includes(j)?" via":""}" data-a="dScagiona" data-j="${j}" aria-pressed="${via().includes(j)}">${av(c.n,"m")}<span><b>${esc(pers(j).n)}</b><small>${esc(c.n)}</small><small class="dal">Dice che era ${esc(pers(j).al)}</small><small>${segni(j).map(esc).join(" · ")}</small></span></button>`).join("")}</div>`;
 const restano=()=>{const id=S.turn.id+passo();if(giroTs.id!==id){const x=LS.get("giro");giroTs=x&&x.id===id?x:{id,ts:Date.now()};LS.set("giro",giroTs)}return Math.round(MINUTI*60-(Date.now()-giroTs.ts)/1000)};
 const orologio=()=>{const s=restano();return s>0?`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:"Tempo scaduto"};
 setInterval(()=>{const e=$("dtmr");if(e&&S?.phase==="delitto")e.textContent=orologio()},1000);
 const barra=(testo,classe="",indietro=true)=>`<div${indietro?' class="two"':""}>${indietro?`<button class="sec" data-a="dIndietro" data-i="${passo()}">Indietro</button>`:""}<button class="big ${classe}" data-a="dAvanti" data-i="${passo()}">${testo}</button></div>`;

 function vista(){
  const t=S.turn,c=caso(),R=regia(),p=passo(),io_=miei(),K="delitto"+t.id+p+R;
  if(!c)return{k:"?",h:schermo("<h1>Un attimo…</h1>")};
  if(p===0)return{k:K,bar:R?barra("Apri le cartelle segrete","",false):"",h:schermo(`<p class="kick">Trova l'assassino</p><h1>${esc(c.titolo)}</h1>${c.intro.map(x=>`<p class="dstoria">${esc(x)}</p>`).join("")}<p class="unit" style="margin-top:18px">${R?"Leggi la storia ad alta voce, con calma e con tono tragico.":"La legge ad alta voce chi è in regia."}</p>`,1)};
  if(p===1){const l=raccogli("l"),att=t.cast.filter(x=>gg(x.pid)),n=att.filter(x=>l[x.pid]).length;
   return{k:K+io_.map(q=>q.id+!!l[q.id]),tieni:true,mio:inBarra()?bottoni():"",live:{cnt:`${n} di ${att.length} hanno letto la cartella`},bar:R?barra("Primo giro",""):"",h:schermo(`<p class="kick">${esc(c.titolo)}</p><h1>Chi sei stasera?</h1><p class="lead">${io_.length>1?"Aprite le cartelle una alla volta e passatevi il telefono senza sbirciare.":"Apri la tua cartella e non farla vedere a nessuno."} Uno di voi è l'assassino e lo sa.</p>${inBarra()?"":`<div class="dbt">${bottoni()}</div>`}<p class="lead" id="cnt"></p>
   <div class="card"><h2>Come si gioca</h2><ol class="dreg"><li>Tre giri. In ognuno arriva un indizio per tutti e, a qualcuno, uno segreto.</li><li>Interrogatevi a voce. Gli alibi sono tutti falsi: ognuno nasconde qualcosa.</li><li>L'assassino può mentire. Gli altri possono tacere, ma non inventare indizi.</li><li>Alla fine ognuno accusa in segreto. Se sbagliate in più della metà, vince l'assassino.</li></ol></div>`,1)}}
  if(p>=2&&p<=4){const g=p-1,l=raccogli("l"),mie=io_.filter(quale);
   const cosa=["A turno presentatevi: chi siete e dov'eravate. Poi si interroga.","Qualche alibi scricchiola. Chi ha visto qualcosa parli, o ci ricami sopra.","Ultimo giro. Chi ha confessato un segreto trovi chi può confermarlo."][g-1];
   return{k:K+io_.map(q=>q.id+(l[q.id]>=p)),tieni:true,mio:inBarra()?bottoni():"",live:{dtmr:orologio()},bar:R?barra(g<3?"Prossimo giro":"Si accusa!"):"",
    h:schermo(`<div class="dgiro"><p class="kick">Giro ${g} di 3</p><p class="kick" id="dtmr" role="timer"></p></div><div class="dcard"><p class="kick">Indizio per tutti</p><p class="dgr">${esc(indizio(g))}</p></div>${g>1?`<details class="card"><summary>Indizi già usciti</summary>${Array.from({length:g-1},(_,x)=>`<p class="next">${x+1}. ${esc(indizio(x+1))}</p>`).join("")}</details>`:""}<p class="lead">${cosa}</p>${inBarra()?"":`<div class="dbt">${bottoni()}</div>`}${mie.map(q=>{const j=posti(q.id),x=interroga(j,g);return `<div class="card"><p class="kick">${io_.length>1?esc(q.n)+", comincia":"Comincia"} da</p><div class="fila">${av(t.cast[x.a].n,"m")}<h2>${esc(chi(x.a))}</h2></div><p class="next">«${esc(x.d)}»</p></div>`}).join("")}${tabella()}`,1)}}
  if(p===5){const a=raccogli("a"),vv=giocatori().filter(q=>a[q.id]||!assente(q.id)),da=io_.find(q=>!a[q.id]),n=Object.keys(a).length;
   const h=da?`<p class="kick">${io_.length>1?"Adesso accusa "+esc(da.n)+", poi passate il telefono":"L'accusa è segreta"}</p><h1>Chi è stato?</h1>${posti(da.id)>=0?`<p class="unit">Se l'assassino sei tu, accusa qualcuno lo stesso.</p>`:""}${scelta("dAccusa",da.id,bz[da.id]?.c,posti(da.id))}<h2 class="dh">E l'alibi peggiore?</h2>${scelta("dAlibi",da.id,bz[da.id]?.p,posti(da.id))}`
    :`<div class="gbadge">⚖️</div><h1>Accusa inviata</h1><p class="lead">Aspettiamo gli altri. Nessuno esce dalla stanza.</p>`;
   return{k:K+(da?da.id:"ok"),tieni:true,mio:da?`<button class="big" id="dInvia" data-a="dInvia" data-p="${esc(da.id)}" ${bz[da.id]?.c!=null&&bz[da.id]?.p!=null?"":"disabled"}>Conferma l'accusa</button>`:"",live:{cnt:`${n} di ${vv.length} hanno accusato`},bar:R?barra("Chiudi le accuse",vv.some(q=>!a[q.id])?"sec":""):"",h:schermo(h+`<p class="lead" id="cnt"></p>`,!!da)}}
  const e=t.esito,k=t.k;
  if(p===6){const m=Math.max(...e.voti),su=e.voti.map((v,j)=>[v,j]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]),primi=su.filter(x=>x[0]===m);
   return{k:K,bar:R?barra("Svela l'assassino","",false):"",h:schermo(`<p class="kick">Il verdetto</p>${su.length?`<h1>${primi.length>1?"Non siete d'accordo":"Accusate "+esc(pers(primi[0][1]).n)}</h1><p class="lead">${primi.length>1?"I più accusati sono "+primi.length+".":"Interpretato da "+esc(t.cast[primi[0][1]].n)+"."} Ma sarà vero?</p><div class="rows cast">${su.map(([v,j])=>`<div class="r">${av(t.cast[j].n,"m")}<span><b>${esc(pers(j).n)}</b><small>${esc(t.cast[j].n)}</small></span><span>${v===1?"1 voto":v+" voti"}</span></div>`).join("")}</div>`:`<h1>Nessuno ha accusato</h1><p class="lead">L'assassino ringrazia.</p>`}`)}}
  if(p===7){const pv=q=>t.priv.find(x=>x.q===q&&x.s===k);
   return{k:K,dopo:coriandoli,bar:R?barra("Premi e segreti","",false):"",h:schermo(`${av(t.cast[k].n,"xg")}<p class="kick">L'assassino è ${esc(t.cast[k].n)}, cioè</p><h1 class="vince dv">${esc(pers(k).n)}</h1><p class="mot">${esc(pers(k).fi)}</p>
    <div class="card"><h2>${e.preso?"Caso risolto!":"L'ha fatta franca!"}</h2><p class="next">${e.tot?`${e.giuste} accuse giuste su ${e.tot}.`:"Nessuna accusa."} ${e.preso?"Giustizia è fatta, si può tagliare il dolce.":"Vince l'assassino."}</p></div>
    <h2 class="dh">Come si poteva capire</h2><div class="rows">${[["Il movente",pers(k).mo,"Lo sapeva "+t.cast[pv("mo").a].n],["Indizio 1",indizio(1)],["Indizio 2",indizio(2)],["L'alibi falso",pers(k).sm,"L'aveva visto "+t.cast[pv("sm").a].n],["Indizio 3",indizio(3)]].map(([a,b,d])=>`<div class="r"><span><b>${a}</b><small>${esc(b)}</small>${d?`<small class="dal">${esc(d)}</small>`:""}</span></div>`).join("")}</div>
    ${e.righe.length?`<h2 class="dh">Chi ha indovinato</h2><div class="rows">${[...e.righe].sort((a,b)=>b.ok-a.ok).map(r=>`<div class="r${r.ok?" on":""}">${av(r.n)}<span><b>${esc(r.n)}</b><small>Accusava ${esc(pers(r.c).n)}</small></span><span>${r.ok?"Giusto":"Sbagliato"}</span></div>`).join("")}</div>`:""}`,1)}}
  return{k:K,bar:R?`<div class="two"><button class="sec" data-a="nuovo">Torna in studio</button><button class="big" data-a="dScegli">Altro caso</button></div>`:"",h:schermo(`<p class="kick">${esc(c.titolo)}</p><h1>I premi del delitto</h1>${e.l.map(x=>`<div class="card"><p class="kick">${esc(x.t)}</p><div class="fila dpre">${x.n.map(n=>av(n,"m")).join("")}</div><h2>${esc(x.n.length>1?x.n.slice(0,-1).join(", ")+" e "+x.n.at(-1):x.n[0])}</h2><p class="next">${esc(x.m)}</p></div>`).join("")}<h2 class="dh">Che cosa nascondevano gli altri</h2><div class="rows dseg">${t.cast.map((x,j)=>j===k?"":`<div class="r">${av(x.n)}<span><b>${esc(x.n)}</b><small>${esc(pers(j).co)}</small></span></div>`).join("")}</div>`,1)};
 }
 const gg=pid=>giocatori().some(p=>p.id===pid);
 // ---------- scelta del caso ----------
 let fuori=[];
 function scegliCaso(){
  const fatti=x=>(S.casi||[]).filter(y=>y.c===x).length,n=presenti().length;
  apriSheet("Trova l'assassino",`<p class="unit">Da ${MIN_GIOC} a ${MAX_SOSP} sospettati, circa 20-30 minuti. Siete in ${n}${n<MIN_GIOC?": ancora troppo pochi":n>MAX_SOSP?": chi avanza fa l'ispettore":""}.</p><h2>Scegli il caso</h2><div class="dcasi">${window.CASI.map(c=>`<button data-a="dParti" data-v="${c.id}" ${n<MIN_GIOC?"disabled":""}><i>${c.icona}</i><span><b>${esc(c.titolo)}</b><small>${esc(c.breve)}${fatti(c.id)?" · già giocato, ma il colpevole cambia":""}</small></span></button>`).join("")}</div>
  <h2>Chi non deve essere l'assassino?</h2><p class="unit">Facoltativo, per i più piccoli. Tocca chi vuoi escludere: gli altri non lo sapranno.</p><div class="dsc">${giocatori().map(p=>`<button data-a="dFuori" data-p="${esc(p.id)}" aria-pressed="${fuori.includes(p.id)}">${av(p.n)}<span>${esc(p.n)}</span></button>`).join("")}</div><button class="plain big" data-a="scegli">Altre rubriche</button>`)}
 const segna=(b,k)=>{const p=b.dataset.p,j=+b.dataset.j;bz[p]={...(bz[p]||{}),[k]:j};for(const x of b.parentNode.children)x.setAttribute("aria-pressed",x===b);const i=$("dInvia");if(i)i.disabled=bz[p].c==null||bz[p].p==null};
 const vaiA=(b,d)=>{const t=S.turn,p=passo();if(!regia()||S.phase!=="delitto"||p!==+b.dataset.i)return;const q=p+d;if(q<0||q>8)return;
  if(d>0&&p===5){const e=esito();const altri=(S.casi||[]).filter(x=>x.id!==t.id);
   salvaS({turn:{...t,passo:q,esito:e},casi:[...altri,{id:t.id,c:t.delitto,i:t.cast[t.k].i,bravi:e.righe.filter(r=>r.ok).map(r=>r.pid),furbo:e.preso?null:t.cast[t.k].pid}]});return}
  salvaS({turn:{...t,passo:q}})};
 const azioni={
  dScegli:scegliCaso,dParti:b=>{$("sheet").close();parti(b.dataset.v,fuori)},
  dFuori:b=>{const p=b.dataset.p;fuori=fuori.includes(p)?fuori.filter(x=>x!==p):[...fuori,p];b.setAttribute("aria-pressed",fuori.includes(p))},
  dCartella:b=>cartella(b.dataset.p),dChiudi:()=>$("sheet").close(),
  dSospetto:b=>{const p=b.dataset.p,g=passo()-1;if(g<1||g>3)return;for(const x of b.parentNode.children)x.setAttribute("aria-pressed",x===b);scrivi("s",p,{...(raccogli("s")[p]||{}),[g]:+b.dataset.j})},
  dScagiona:b=>{const j=+b.dataset.j,l=via();scagionati={t:S.turn.id,l:l.includes(j)?l.filter(x=>x!==j):[...l,j]};LS.set("scag",scagionati);b.classList.toggle("via",scagionati.l.includes(j));b.setAttribute("aria-pressed",scagionati.l.includes(j))},
  dAccusa:b=>segna(b,"c"),dAlibi:b=>segna(b,"p"),
  dInvia:b=>{const p=b.dataset.p;if(bz[p]?.c==null||bz[p]?.p==null)return;scrivi("a",p,bz[p]);delete bz[p]},
  // la prima volta l'indietro è libero; andare avanti con cartelle o accuse mancanti chiede conferma
  dAvanti:b=>{const p=passo(),l=raccogli(p===1?"l":"a"),manca=p===1?S.turn.cast.some(x=>gg(x.pid)&&!assente(x.pid)&&!l[x.pid]):p===5&&giocatori().some(q=>!assente(q.id)&&!l[q.id]);
   if(manca&&chiedi(b,"Manca qualcuno: tocca ancora"))return;vaiA(b,1)},
  dIndietro:b=>vaiA(b,-1)};
 // cambio di passo: si chiude la cartella rimasta aperta e il telefono vibra
 let prima="";
 function passaggio(){if(S?.phase!=="delitto"){if(prima){prima="";bz={}}return}
  const x=S.turn.id+"-"+passo();if(prima===x)return;const nuovo=!prima.startsWith(S.turn.id);prima=x;if(nuovo){bz={};const s=LS.get("scag");scagionati=s&&s.t===S.turn.id?s:{}}
  if(["Cartella segreta"].includes($("shT").textContent)||$("shT").textContent.startsWith("Taccuino"))$("sheet").open&&$("sheet").close();navigator.vibrate?.(200)}
 return {vista,azioni,passaggio,scegliCaso,distribuisci,esito,intro:()=>S?.phase==="delitto"&&passo()===0};
})();
