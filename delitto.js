// TROVA L'ASSASSINO. Regole e schermate; i testi stanno in casi.js e realcrime.js.
// Il turno è una lista di passi (S.turn.passi), uguale per tutti: una schermata, una cosa da fare.
//   regole, storia, cartelle · giro 1: indizio, presentazioni, domande · giro 2: colpo di scena, cartelle, indizio,
//   alibi smontati e confessioni, domande · giro 3: colpo di scena, conferme, pettegolezzi, indizio, domande
//   · accuse, verdetto, colpevole, finale, premi
// A che punto siamo lo dice posizione(): va avanti chi sta parlando (io.d2) oppure la regia (S.turn.at), vince "s" più alto.
// cast: i = personaggio nel caso, pid e n = chi lo interpreta. "k" è il posto del colpevole. Ruoli segreti dal giro 2:
// "co" complice, "te" testimone (sa che "ti" è innocente), "mi" mitomane (vuole essere accusato). -1 = nessuno.
// "caldi": chi si vede smontare l'alibi. Ogni telefono scrive in io.d1 = {t, l: cartelle lette, s: sospetti per giro, a: accuse}.
"use strict";
const CASI=Object.fromEntries(window.CASI.map(c=>[c.id,c]));
const MINUTI=4,MAX_SOSP=16,MIN_GIOC=3;
const Delitto=(()=>{
 const caso=()=>CASI[S.turn.delitto],pers=j=>caso().pg[S.turn.cast[j].i];
 const punto_=()=>{let a=S.turn.at||{p:0,s:0};for(const d of docs())if(d.d2&&d.d2.t===S.turn.id&&d.d2.s>a.s)a=d.d2;return a};
 const nPasso=()=>Math.max(0,Math.min(punto_().p,(S.turn.passi||[]).length-1)),passo=()=>(S.turn.passi||[])[nPasso()]||{t:"?"};
 const giaFatto=f=>S.turn.passi.some((x,i)=>i<nPasso()&&f(x)); // un passo di quel tipo è già passato
 const posti=pid=>S.turn.cast.findIndex(c=>c.pid===pid),inGioco=pid=>giocatori().some(p=>p.id===pid);
 const dati=d=>d&&d.d1&&d.d1.t===S.turn.id?d.d1:{};
 const raccogli=k=>{const ok=new Set(giocatori().map(p=>p.id)),o={};for(const d of docs())for(const [p,v] of Object.entries(dati(d)[k]||{}))if(ok.has(p))o[p]=v;return o};
 const scrivi=(k,pid,v)=>{const x=dati(io);io.d1={t:S.turn.id,l:x.l||{},s:x.s||{},a:x.a||{}};io.d1[k]={...io.d1[k],[pid]:v};salvaIo()};
 const aCaso=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;

 // ---------- distribuzione ----------
 // Prima il colpevole, poi gli altri personaggi e i tre segni da rivelare. Dopo due indizi restano pochi sospettati ma mai
 // uno solo. Dopo il terzo, tra chi ha l'alibi crollato corrisponde solo il colpevole: chi incrocia le due cose ci arriva.
 function distribuisci(id,gente,esclusi=[],usati=[]){
  const c=CASI[id],gg=mescola(gente).slice(0,MAX_SOSP),n=gg.length,tutti=c.pg.map((_,i)=>i);
  const puo=gg.map((_,j)=>j).filter(j=>!esclusi.includes(gg[j].id)),lista=puo.length?puo:gg.map((_,j)=>j),k=lista[aCaso(lista.length)];
  const nuovi=tutti.filter(i=>!usati.includes(i)),kc=mescola(nuovi.length?nuovi:tutti)[0],vuole=n<=4?2:n<=9?3:4,nd=n<=4?1:n<=8?2:3;
  let m=null,min=1/0;
  for(let v=0;v<80&&min>0;v++){
   const ids=mescola(tutti.filter(i=>i!==kc)).slice(0,n-1);ids.splice(k,0,kc);
   const ha=(i,t)=>c.pg[i].tr[t]===c.pg[kc].tr[t],T=[0,1,2,3];
   for(const a of T)for(const b of T)for(const d of T){if(a===b||b===d||a===d)continue;
    const uno=ids.filter(i=>ha(i,a)),due=uno.filter(i=>ha(i,b)),tre=due.filter(i=>ha(i,d)),liberi=ids.filter(i=>!tre.includes(i));
    const voto=Math.abs(due.length-vuole)*3+(due.length<2?50:0)+(uno.length===n?4:0)+(uno.length<=due.length?2:0)+Math.max(0,Math.abs(uno.length-n*.55)-1)
     +(due.length-tre.length<1?20:0)+(liberi.length<nd?40:0)+(n>=6&&tre.length<2?2:0);
    if(voto<min){min=voto;m={ids,s:[a,b,d]}}}
  }
  const cast=m.ids.map((i,j)=>({i,pid:gg[j].id,n:gg[j].n})),ha=(j,t)=>c.pg[cast[j].i].tr[t]===c.pg[kc].tr[t],altri=mescola(cast.map((_,j)=>j).filter(j=>j!==k));
  const quanti=j=>m.s.filter(t=>ha(j,t)).length,falsi=[...altri].sort((x,y)=>(quanti(x)===3)-(quanti(y)===3)||(ha(y,m.s[0])+ha(y,m.s[1]))-(ha(x,m.s[0])+ha(x,m.s[1]))).slice(0,nd),caldi=mescola([k,...falsi]);
  // ruoli segreti: prima a chi non ha l'alibi crollato; il complice non può essere chi la regia ha escluso
  const freddi=altri.filter(j=>!falsi.includes(j)),prendi=f=>{const x=freddi.findIndex(f||(()=>true));return x<0?-1:freddi.splice(x,1)[0]};
  const co=n>=5?prendi(j=>!esclusi.includes(cast[j].pid)):-1,te=n>=6&&co>=0?prendi():-1,mi=n>=7&&co>=0?prendi():-1,ti=te>=0?falsi[0]:-1;
  // chi parla: tocca sempre a chi ha parlato meno, mai a sé stessi
  const volte=cast.map(()=>0);caldi.forEach(j=>volte[j]+=.5);
  const tocca=(s,ok)=>{const l=mescola(cast.map((_,j)=>j).filter(j=>j!==s&&ok(j))).sort((a,b)=>volte[a]-volte[b]);volte[l[0]]++;return l[0]};
  const p=[{t:"regole"},{t:"storia"},{t:"cartelle",g:1},{t:"indizio",g:1}],turno=(g,q,j,s)=>p.push({t:"turno",g,q,j,s}),onesto=j=>j!==k&&j!==co;
  mescola(cast.map((_,j)=>j)).forEach(j=>turno(1,"pres",j,j));p.push({t:"libero",g:1});
  p.push({t:"colpo",g:2});if(co>=0)p.push({t:"cartelle",g:2});p.push({t:"indizio",g:2});
  for(const s of caldi){turno(2,"sm",tocca(s,s===k?onesto:()=>true),s);turno(2,"conf",s,s)}p.push({t:"libero",g:2});
  p.push({t:"colpo",g:3});
  if(co>=0)for(const s of mescola(caldi))turno(3,"co",s===k?co:tocca(s,onesto),s);
  const voci=mescola([k,...mescola(altri).sort((a,b)=>falsi.includes(b)-falsi.includes(a)).slice(0,n<=4?1:2)]);
  for(const s of voci){turno(3,"mo",tocca(s,s===k?onesto:()=>true),s);turno(3,"dif",s,s)}
  p.push({t:"indizio",g:3},{t:"libero",g:3},{t:"accuse"},{t:"verdetto"},{t:"colpevole"},{t:"finale"},{t:"premi"});
  return {cast,k,segni:m.s,caldi,co,te,ti,mi,passi:p};
 }
 function parti(id,esclusi){
  if(presenti().length<MIN_GIOC)return toast("Servono almeno "+MIN_GIOC+" giocatori");
  const usati=(S.casi||[]).filter(x=>x.c===id).map(x=>x.i),d=distribuisci(id,presenti(),esclusi,usati);
  salvaS({phase:"delitto",turn:{id:rid(8),ts:Date.now(),tipo:"delitto",delitto:id,segs:[],at:{p:0,s:0},...d}});
  if(SUONI.crime)suona("crime",-1);
 }
 // ---------- testi ----------
 const indizio=g=>{const t=S.turn,x=caso().tratti[t.segni[g-1]];return x.ind[pers(t.k).tr[t.segni[g-1]]]};
 const usciti=()=>[1,2,3].filter(g=>giaFatto(x=>x.t==="indizio"&&x.g===g)||(passo().t==="indizio"&&passo().g===g));
 const chi=j=>`${pers(j).n} (${S.turn.cast[j].n})`,segni=j=>pers(j).tr.map((v,t)=>caso().tratti[t].val[v]);
 const maiu=x=>x?x[0].toUpperCase()+x.slice(1):"";
 const FASI=["Ruoli","Alibi","Crepe","Verità","Accusa"];
 const fase=x=>["regole","storia"].includes(x.t)||(x.t==="cartelle"&&x.g===1)?0:x.g||4;
 // titolo per chi parla, che cosa succede per chi ascolta, consiglio
 const TURNI={
  pres:["Presentati","si presenta","Ascolta bene l'alibi: è falso, come tutti."],
  sm:["Smonta l'alibi","smonta un alibi","C'è una bugia in meno. Ma non vuol dire che sia l'assassino."],
  conf:["Confessa","confessa dov'era davvero","È la verità o un'altra scusa? Nel prossimo giro si saprà chi conferma."],
  co:["Conferma la confessione","conferma una confessione","Attenzione: una di queste conferme è falsa."],
  mo:["Racconta il pettegolezzo","racconta un pettegolezzo","Un motivo per uccidere non è una prova. Però aiuta."],
  dif:["Difenditi","si difende","Guarda la faccia, non le parole."]};
 const DOMANDE=["Dov'eri davvero? Raccontalo di nuovo, ma lentamente.","Chi può confermarlo? Fai un nome.","Che rapporto avevi con la vittima? Senza piangere.","Perché stai sorridendo?","Qual è la prima cosa che hai fatto dopo il delitto?","Se non sei stato tu, chi? Rispondi subito.","Ripeti il tuo alibi al contrario.","C'è una cosa che non hai detto. Quale?","Perché dovremmo crederti, proprio a te?","Guardami negli occhi e di': «Sono innocente».","Chi stai proteggendo?","Ci guadagnavi qualcosa? Quanto?","Che cosa faresti, se fossi al mio posto?"];
 function interroga(j,g){const t=S.turn,n=t.cast.length,l=g>1?t.caldi:null;let a;if(l){a=l[(j+g)%l.length];if(a===j)a=l[(j+g+1)%l.length]}else a=(j+1)%n;return {a,d:DOMANDE[(t.cast[j].i*3+g*5)%DOMANDE.length]}}
 // ---------- esito ----------
 function esito(){
  const t=S.turn,acc=raccogli("a"),sos=raccogli("s"),voti=t.cast.map(()=>0),alibi=t.cast.map(()=>0),righe=[];
  for(const [pid,v] of Object.entries(acc)){
   if(t.cast[v.p])alibi[v.p]++;
   const io_=posti(pid);if(io_===t.k||!t.cast[v.c])continue; // l'accusa dell'assassino non conta
   voti[v.c]++;const ok=v.c===t.k;let da=9;
   if(ok){let ult=null;const s=[1,2,3].map(g=>ult=sos[pid]?.[g]??ult);da=4;for(let g=3;g>=1&&s[g-1]===t.k;g--)da=g}
   righe.push({pid,n:nome(pid),c:v.c,ok,da,co:t.co>=0&&io_===t.co});
  }
  const top=Math.max(...voti),primi=top?voti.map((_,j)=>j).filter(j=>voti[j]===top):[],preso=primi.length===1&&primi[0]===t.k,mito=t.mi>=0&&primi.length===1&&primi[0]===t.mi,l=[],N=j=>t.cast[j].n;
  const bravi=righe.filter(r=>r.ok&&!r.co),pr=Math.min(...bravi.map(r=>r.da)),det=bravi.filter(r=>r.da===pr);
  if(det.length)l.push({t:"Miglior detective",n:det.map(r=>r.n),m:pr<4?`Sulla pista giusta dal giro ${pr}. Gli altri guardavano il soffitto.`:"Ha capito tutto all'ultimo secondo. Dice che lo sapeva da sempre."});
  l.push(preso?{t:"Peggior bugiardo",n:[N(t.k)],m:"Ha mentito con tutto il corpo. Soprattutto con le orecchie, che erano rosse."}:{t:"Miglior bugiardo",n:[N(t.k)],m:"Ha ucciso, ha mentito e ha pure offerto da bere. Non prestategli niente."});
  if(t.co>=0)l.push(preso?{t:"Complice disoccupato",n:[N(t.co)],m:"Ha giurato il falso per niente. Adesso cerca un nuovo capo."}:{t:"Complice dell'anno",n:[N(t.co)],m:"Ha guardato tutti negli occhi e ha detto: «Confermo». Che brividi."});
  if(mito)l.push({t:"Colpevole immaginario",n:[N(t.mi)],m:"Voleva essere accusato e ce l'ha fatta. Vince anche lui, ma nessuno lo aveva chiesto."});
  const f=voti.map((v,j)=>[v,j]).filter(x=>x[0]&&x[1]!==t.k&&x[1]!==t.mi),fm=Math.max(0,...f.map(x=>x[0]));
  if(fm)l.push({t:"Faccia da colpevole",n:f.filter(x=>x[0]===fm).map(x=>N(x[1])),m:"Innocente. Ma con quella faccia, un controllino lo facciamo lo stesso."});
  const am=Math.max(...alibi),pa=am?alibi.map((_,j)=>j).filter(j=>alibi[j]===am):[];
  if(pa.length)l.push({t:"Peggior alibi",n:pa.map(N),m:pa.length===1?`«Ero ${pers(pa[0]).al}.» Non ci ha creduto neanche chi lo diceva.`:"Alibi tenuti insieme con lo scotch. E lo scotch era finito."});
  return {voti,righe,primi,preso,mito,giuste:righe.filter(r=>r.ok).length,tot:righe.length,l};
 }
 // ---------- cartella segreta ----------
 // Stesso aspetto per tutti: chi sbircia da lontano non deve capire niente. La prima volta si legge a pagine, poi tutta insieme.
 let pagina=0;
 const livello=()=>giaFatto(x=>x.t==="cartelle"&&x.g===2)||(passo().t==="cartelle"&&passo().g===2)?2:1;
 const ruolo=j=>{const t=S.turn,dopo=livello()===2;
  if(j===t.k)return{n:"L'assassino sei tu",m:"Non farti scoprire. Vinci se alla fine il più accusato non sei tu.",c:["Leggi le battute come se fossero vere.","Fai domande agli altri: chi interroga sembra innocente.",...(dopo?["Hai un complice. Nel terzo giro confermerà la tua scusa. Tu non sai chi è."]:[])]};
  if(dopo&&j===t.co)return{n:"Sei il complice",m:`L'assassino è ${chi(t.k)}. Vinci se non lo scoprono.`,c:["Nel terzo giro confermerai la sua confessione. È falsa: tieni la faccia seria.","Sposta i sospetti su qualcun altro, senza esagerare."]};
  if(dopo&&j===t.te)return{n:"Sei il testimone",m:`Lo sai per certo: ${chi(t.ti)} è innocente.`,c:["Difendi questa persona durante le domande.","Se dici che lo sai per certo, l'assassino capirà chi sei. Scegli il momento."]};
  if(dopo&&j===t.mi)return{n:"Sei il mitomane",m:"Sei innocente, ma vuoi essere famoso. Vinci se il più accusato sei tu.",c:["Rispondi male, suda, contraddiciti.","Non confessare troppo in fretta, o non ti crede nessuno."]};
  return{n:"Sei innocente",m:"Scopri l'assassino. Vinci se il più accusato è lui.",c:["Anche il tuo alibi è falso: nascondi una cosa imbarazzante.","Se ti accusano, difenditi. Se ti smontano l'alibi, confessa."]}};
 const cita=x=>`<blockquote class="dcit">${esc(x)}</blockquote>`;
 const bRuolo=j=>{const r=ruolo(j);return `<div class="card dtop"><h2>${esc(r.n)}</h2><p>${esc(r.m)}</p></div><h2>Che cosa fare</h2><ul class="dreg">${r.c.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`};
 const bChi=j=>`<div class="fila">${av(S.turn.cast[j].n,"g")}</div><p class="unit">${esc(S.turn.cast[j].n)}, tu sei</p><h1>${esc(pers(j).n)}</h1><p class="dsot">${esc(pers(j).chi)}.</p><h2>I tuoi segni</h2><p>${segni(j).map(x=>`<span class="dchip">${esc(x)}</span>`).join(" ")}</p><p class="unit">Li vedono tutti. Gli indizi parlano di questi.</p>`;
 const bAlibi=j=>{const reo=j===S.turn.k;return `<h2>Il tuo alibi</h2><p>Alle ${caso().ora} eri <b>${esc(pers(j).al)}</b>. È falso, ma tu dici così.</p><p class="unit">Quando ti presenti, il telefono ti scrive tutta la frase.</p><h2>${reo?"La tua scusa, se crolla l'alibi":"Dov'eri davvero"}</h2>${cita(pers(j).conf)}<h2>Se ti accusano, rispondi</h2>${cita(pers(j).dif)}`};
 function cartella(pid,pag){
  if(S.phase!=="delitto"||!caso())return;const j=posti(pid),liv=livello(),letta=raccogli("l")[pid]||0;
  if(j<0){apriSheet("Cartella segreta",`<h2>${esc(nome(pid))}, sei l'ispettore</h2><p>Non sei tra i sospettati. Fai domande a tutti, segna i tuoi sospetti e alla fine accusa.</p><div class="giu"><button class="big" data-a="dChiudi">Ho capito</button></div>`);if(letta<liv)scrivi("l",pid,liv);return}
  let pp;if(letta===0)pp=[bChi(j),bRuolo(j),bAlibi(j)];
  else if(letta<liv){const nuovo=[S.turn.co,S.turn.te,S.turn.mi].includes(j);pp=[`<p class="kick">Che cosa è cambiato</p><h1>${nuovo?"Per te, tutto":"Per te, niente"}</h1><p class="dsot">${nuovo?"Il tuo personaggio è lo stesso. Il tuo obiettivo no.":"Fai finta di niente: gli altri ti stanno guardando in faccia."}</p>${bRuolo(j)}`]}
  const intera=!pp;if(intera)pp=[bRuolo(j)+bAlibi(j)+"<h2>Chi sei</h2>"+bChi(j)];
  pagina=Math.min(pag||0,pp.length-1);const ult=pagina===pp.length-1;
  apriSheet("Cartella segreta",`${pp.length>1?`<p class="kick">${pagina+1} di ${pp.length}</p>`:""}${pp[pagina]}<div class="giu"><button class="big" data-a="${ult?"dLetta":"dPagina"}" data-p="${esc(pid)}" data-n="${pagina+1}">${!ult?"Avanti":intera?"Chiudi":"Ho capito"}</button></div>`);$("shB").scrollTop=0;
 }
 const giroOra=()=>{const g=passo().g;return passo().t==="accuse"?3:g||0};
 function sospetti(pid){if(S.phase!=="delitto"||!giroOra())return;
  apriSheet("I miei sospetti",`<h2>Chi sospetti adesso?</h2><p class="unit">Lo vedi solo tu e puoi cambiare idea. Chi ci arriva per primo vince il premio da detective.</p>${scelta("dSospetto",pid,raccogli("s")[pid]?.[giroOra()],posti(pid))}<div class="giu"><button class="big" data-a="dChiudi">Fatto</button></div>`)}
 const scelta=(a,pid,v,no)=>`<div class="dsc" role="group">${S.turn.cast.map((c,j)=>j===no?"":`<button data-a="${a}" data-p="${esc(pid)}" data-j="${j}" aria-pressed="${v===j}">${av(c.n)}<span>${esc(pers(j).n)}<small>${esc(c.n)}</small></span></button>`).join("")}</div>`;
 const REGOLE=[["🎭","Avete tutti un personaggio e un alibi.","Gli alibi sono tutti falsi: ognuno nasconde qualcosa di imbarazzante."],["🔪","Uno di voi è l'assassino, e lo sa.","Lo scopre nella sua cartella segreta, insieme alla sua scusa."],["🗣️","Quando tocca a te, il telefono ti scrive che cosa dire.","Leggilo ad alta voce, recitando. Poi tocca «Ho finito»."],["🔎","In ogni giro arriva un indizio.","Confrontalo con i segni dei sospettati: chi non corrisponde è innocente."],["💥","A metà partita cambia tutto.","Un colpo di scena può dare a qualcuno un nuovo ruolo segreto."],["⚖️","Alla fine ognuno accusa in segreto.","Se il più accusato è l'assassino, vincete voi. Se sbagliate o siete in parità, vince lui."]];
 const regole=()=>`<div class="dregole">${REGOLE.map(([i,a,b])=>`<div><i>${i}</i><span><b>${a}</b><small>${b}</small></span></div>`).join("")}</div>`;
 // ---------- schermate ----------
 let scagionati={},bz={},giroTs={};
 const via=()=>scagionati.t===S.turn.id?scagionati.l:[];
 const testa=x=>`<div class="dtesta"><ol>${FASI.map((f,i)=>`<li class="${i<fase(x)?"fatto":i===fase(x)?"ora":""}"${i===fase(x)?' aria-current="step"':""}>${f}</li>`).join("")}</ol><button class="plain" data-a="dRegole">Regole</button></div>`;
 const adesso=x=>`<p class="dora"><b>Adesso</b> ${x}</p>`;
 // con un giocatore solo i bottoni stanno nella barra fissa; con più giocatori ognuno ha i suoi, in pagina
 const uno=()=>miei().length===1;
 const bottoni=(p,sos)=>`<button class="big sec" data-a="dCartella" data-p="${esc(p.id)}">Cartella</button>${sos?`<button class="big sec" data-a="dSospetti" data-p="${esc(p.id)}">I miei sospetti</button>`:""}`;
 const barraMia=sos=>uno()?`<div class="dduo${sos?"":" uno"}">${bottoni(miei()[0],sos)}</div>`:"";
 const inPagina=sos=>uno()?"":miei().map(p=>`<div class="card"><div class="fila">${av(p.n)}<h2>${esc(p.n)}</h2></div><div class="dduo${sos?"":" uno"}">${bottoni(p,sos)}</div></div>`).join("");
 const stato=j=>{const f=q=>S.turn.passi.find((x,i)=>i<nPasso()&&x.t==="turno"&&x.q===q&&x.s===j),c=f("co");return (f("sm")?`<em class="dtag no">Alibi crollato</em>`:"")+(c?`<em class="dtag">Confermato da ${esc(S.turn.cast[c.j].n)}</em>`:"")};
 const tabella=()=>`<h2 class="dh">I sospettati</h2><p class="unit">Tocca chi secondo te è innocente: si spegne solo sul tuo telefono.</p><div class="rows">${S.turn.cast.map((c,j)=>`<button class="r dsosp${via().includes(j)?" via":""}" data-a="dScagiona" data-j="${j}" aria-pressed="${via().includes(j)}">${av(c.n,"m")}<span><b>${esc(pers(j).n)}</b><small>${esc(c.n)}</small>${stato(j)}<small class="dal">Dice che era ${esc(pers(j).al)}</small><span class="dchips">${segni(j).map(x=>`<span class="dchip">${esc(x)}</span>`).join("")}</span></span></button>`).join("")}</div>`;
 const elencoIndizi=()=>{const l=usciti();return l.length?`<h2 class="dh">Gli indizi finora</h2><div class="rows dind">${l.map(g=>`<div class="r"><span><b>Indizio ${g}</b><small>${esc(indizio(g))}</small></span></div>`).join("")}</div>`:""};
 const restano=()=>{const id=S.turn.id+nPasso();if(giroTs.id!==id){const x=LS.get("giro");giroTs=x&&x.id===id?x:{id,ts:Date.now()};LS.set("giro",giroTs)}return Math.round(MINUTI*60-(Date.now()-giroTs.ts)/1000)};
 const orologio=()=>{const s=restano();return s>0?`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:"Tempo scaduto"};
 setInterval(()=>{const e=$("dtmr");if(e&&S?.phase==="delitto")e.textContent=orologio()},1000);
 const barra=(testo,classe="")=>{const i=nPasso(),x=passo();return `<div class="${i&&!["verdetto","colpevole","finale"].includes(x.t)?"two":""}">${i&&!["verdetto","colpevole","finale"].includes(x.t)?`<button class="sec" data-a="dIndietro" data-i="${i}">Indietro</button>`:""}<button class="big ${classe}" data-a="dAvanti" data-i="${i}">${testo}</button></div>`};
 const paragrafi=l=>l.map(x=>`<p class="dstoria">${esc(x)}</p>`).join("");

 function vista(){
  const t=S.turn,c=caso(),R=regia();
  if(!c||!t.passi)return{k:"dvecchio"+R,bar:R?`<div><button class="big" data-a="nuovo">Torna in studio</button></div>`:"",h:schermo(`<h1>Questo caso è stato archiviato</h1><p class="lead">Sono arrivati casi nuovi. Si riparte dallo studio.</p>`)};
  const i=nPasso(),x=passo(),io_=miei(),K="d"+String(i).padStart(2,"0")+t.id+x.t+R,legge=R?"Leggi tu, ad alta voce.":"Legge chi è in regia. Tu ascolta.",ris=io_.map(q=>q.id).join();
  const V=(h,o={})=>({k:K+ris+(o.k||""),tieni:true,h:schermo(testa(x)+h,!o.centro),...o,...(o.k!=null?{k:K+ris+o.k}:{})});
  if(x.t==="regole")return V(`<p class="kick">Trova l'assassino</p><h1>Come si gioca</h1>${adesso(legge)}${regole()}`,{bar:R?barra("Racconta la storia"):""});
  if(x.t==="storia")return V(`<p class="kick">${c.rc?"Real crime · solo adulti":"Il caso"}</p><h1>${esc(c.titolo)}</h1>${adesso(legge)}${paragrafi(c.intro)}`,{bar:R?barra("Distribuisci le cartelle"):""});
  if(x.t==="cartelle"){const l=raccogli("l"),att=t.cast.filter(q=>inGioco(q.pid)),n=att.filter(q=>l[q.pid]>=x.g).length,mie=io_.filter(q=>!(l[q.id]>=x.g));
   const b=q=>`<button class="big" data-a="dCartella" data-p="${esc(q.id)}">${io_.length>1?av(q.n)+"Cartella di "+esc(q.n):x.g===1?"Apri la cartella segreta":"Riapri la cartella segreta"}</button>`;
   return V(`<p class="kick">${x.g===1?"Prima di cominciare":"Ruoli segreti"}</p><h1>${mie.length?x.g===1?"Chi sei stasera?":"Per qualcuno è cambiato tutto":"Cartella letta"}</h1>${adesso(!mie.length?"Aspetta gli altri. Se vuoi, rileggi la cartella.":io_.length>1?"Aprite le cartelle una alla volta e passatevi il telefono.":"Apri la cartella e non farla vedere a nessuno.")}<p class="lead">${x.g===1?"Dentro trovi il tuo personaggio, il tuo alibi e se l'assassino sei tu.":"Uno di voi è appena diventato complice. Riaprite tutti la cartella, anche se per voi non cambia niente: nessuno deve capire chi è."}</p><p class="lead" id="cnt"></p>${uno()?"":`<div class="dbt">${mie.map(b).join("")}</div>`}`,
    {k:mie.map(q=>q.id)+"",mio:uno()?mie.length?b(io_[0]):barraMia(false):"",live:{cnt:`${n} di ${att.length} hanno letto`},bar:R?barra("Avanti",n<att.length?"sec":""):""})}
  if(x.t==="indizio")return V(`<p class="kick">Indizio ${x.g} di 3</p><div class="dcard"><p class="dgr">${esc(indizio(x.g))}</p></div>${adesso(`Guarda i segni dei sospettati e spegni chi non corrisponde.`)}${tabella()}${x.g>1?elencoIndizi():""}`,{bar:R?barra(x.g===1?"Cominciano le presentazioni":x.g===2?"Crollano gli alibi":"Ultime domande"):"",mio:barraMia(true),...(uno()?{}:{})});
  if(x.t==="colpo"){const q=c.colpi[x.g-2];return V(`<div class="dcolpo"><p class="kick">Colpo di scena</p><h1>${esc(q.t)}</h1></div>${adesso(legge)}${paragrafi(q.x)}`,{dopo:lampo,bar:R?barra("Avanti"):""})}
  if(x.t==="turno"){
   const mia=io_.some(q=>q.id===t.cast[x.j].pid),pid=t.cast[x.j].pid,manca=R&&(!inGioco(pid)||assente(pid)),T=TURNI[x.q],p=pers(x.j),testo=pers(x.s)[x.q],su=x.s!==x.j;
   const gr=t.passi.filter(y=>y.t==="turno"&&y.g===x.g),n=gr.indexOf(x)+1;
   if(mia||manca){
    return{k:K+"leggi"+manca,dopo:()=>{adatta();if(mia)squilla()},leggi:true,h:`<div class="leggi script c${x.g}"><header>${av(t.cast[x.j].n,"m")}<div><p>${mia?esc(t.cast[x.j].n)+", tocca a te":"Leggi tu al posto di "+esc(t.cast[x.j].n)}</p><h1>${T[0]}</h1></div></header><div class="titolo"><small>${su?x.q==="co"?"Confermi la confessione di":"Parli di":"Sei"}</small><b>${esc(su?chi(x.s):p.n)}</b></div><div class="testo" id="testo"><p>${esc(testo)}</p></div><footer><div class="vprog"><i style="width:${100*(n-1)/gr.length}%"></i></div><button class="big ok" data-a="dDetto" data-i="${i}">Ho finito</button>${R?`<div class="reg2"><button class="plain" data-a="dIndietro" data-i="${i}">Indietro</button><button class="plain" data-a="regiaMenu">Regia</button></div>`:""}</footer></div>`}}
   const suDiMe=su&&io_.find(q=>q.id===t.cast[x.s].pid),dopo=t.passi[i+1],prossimo=dopo&&dopo.t==="turno"&&io_.some(q=>q.id===t.cast[dopo.j].pid);
   return V(`<p class="kick">${n} di ${gr.length}</p><div class="dparla">${av(t.cast[x.j].n,"xg")}<h1>${esc(p.n)}</h1><p class="lead">${esc(t.cast[x.j].n)} ${T[1]}${su?": quell"+(x.q==="co"?"a":"o")+" di "+esc(chi(x.s)):""}</p></div>${adesso(prossimo?`${suDiMe?"Parla di te. ":""}Preparati: dopo tocca a te.`:suDiMe?"Parla di te. Tieni la faccia ferma.":T[2])}
    <div class="card">${x.q==="pres"?`<p class="unit">${esc(p.chi)}</p>`:`<p class="unit">${esc(pers(x.s).n)} diceva che era ${esc(pers(x.s).al)}</p>`}<p class="dchips">${segni(x.s).map(z=>`<span class="dchip">${esc(z)}</span>`).join("")}</p></div><div class="vprog"><i style="width:${100*(n-1)/gr.length}%"></i></div>`.replace("un pettegolezzo: quello di","un pettegolezzo su").replace("smonta un alibi: quello di","smonta l'alibi di").replace("conferma una confessione: quella di","conferma la confessione di"),
    {k:""+prossimo,mio:barraMia(true),bar:R?barra("Salta","sec"):""})}
  if(x.t==="libero"){const g=x.g,mie=io_.filter(q=>posti(q.id)>=0);
   const cosa=["Interrogatevi a voce, tutti insieme. Chi risponde troppo in fretta nasconde qualcosa.","Mettete sotto torchio chi ha l'alibi crollato. Uno di loro è l'assassino.",t.co>=0?"Ultime domande. Tutti confermati, ma una conferma era falsa: quale?":"Ultime domande. Incrociate gli indizi con gli alibi crollati."][g-1];
   return V(`<div class="dgiro"><p class="kick">Domande libere · giro ${g} di 3</p><p class="kick" id="dtmr" role="timer"></p></div><h1>Parlate!</h1>${adesso(cosa)}${mie.map(q=>{const z=interroga(posti(q.id),g);return `<div class="card"><p class="kick">${io_.length>1?esc(q.n)+", chiedi":"Se non sai che cosa dire, chiedi"} a</p><div class="fila">${av(t.cast[z.a].n,"m")}<h2>${esc(chi(z.a))}</h2></div><p class="dcit">«${esc(z.d)}»</p></div>`}).join("")}${inPagina(true)}${elencoIndizi()}${tabella()}`,{mio:barraMia(true),live:{dtmr:orologio()},bar:R?barra(g<3?"Colpo di scena":"Si accusa"):""})}
  if(x.t==="accuse"){const a=raccogli("a"),vv=giocatori().filter(q=>a[q.id]||!assente(q.id)),da=io_.find(q=>!a[q.id]),n=Object.keys(a).length,b=da&&bz[da.id]||{};
   const h=!da?`<div class="gbadge">⚖️</div><h1>Accusa inviata</h1>${adesso("Aspettiamo gli altri. Nessuno esce dalla stanza.")}`:b.ok?`<p class="kick">${esc(io_.length>1?da.n+", ultima cosa":"Ultima cosa")}</p><h1>Chi aveva l'alibi peggiore?</h1>${adesso("Scegli il più ridicolo. Vince un premio.")}${scelta("dAlibi",da.id,b.p,posti(da.id))}`:`<p class="kick">${io_.length>1?"Accusa "+esc(da.n)+", poi passate il telefono":"L'accusa è segreta"}</p><h1>Chi è stato?</h1>${adesso("Scegli una persona. Se l'assassino sei tu, accusa qualcuno lo stesso.")}${scelta("dAccusa",da.id,b.c,posti(da.id))}${elencoIndizi()}`;
   return V(h+`<p class="lead" id="cnt"></p>`,{centro:!da,k:(da?da.id:"ok")+!!b.ok,mio:da?`<button class="big" id="dInvia" data-a="${b.ok?"dInvia":"dConferma"}" data-p="${esc(da.id)}" ${(b.ok?b.p:b.c)!=null?"":"disabled"}>${b.ok?"Invia":"Accuso questa persona"}</button>`:"",live:{cnt:`${n} di ${vv.length} hanno accusato`},bar:R?barra("Chiudi le accuse",vv.some(q=>!a[q.id])?"sec":""):""})}
  const e=t.esito,k=t.k;if(!e)return V("<h1>Un attimo…</h1>",{centro:true});
  if(x.t==="verdetto"){const su=e.voti.map((v,j)=>[v,j]).filter(q=>q[0]).sort((a,b)=>b[0]-a[0]),pr=e.primi;
   return V(`<p class="kick">Il verdetto</p><h1>${!pr.length?"Nessuno ha accusato":pr.length>1?"Siete in parità":"Accusate "+esc(pers(pr[0]).n)}</h1><p class="lead">${!pr.length?"L'assassino ringrazia e saluta.":pr.length>1?"Non vi siete messi d'accordo. Questo non è un buon segno.":"Interpretato da "+esc(t.cast[pr[0]].n)+". Guardatevi bene in faccia: siete sicuri?"}</p><div class="rows cast">${su.map(([v,j])=>`<div class="r">${av(t.cast[j].n,"m")}<span><b>${esc(pers(j).n)}</b><small>${esc(t.cast[j].n)}</small></span><span>${v===1?"1 voto":v+" voti"}</span></div>`).join("")}</div>`,{bar:R?barra("Svela l'assassino"):""})}
  if(x.t==="colpevole"){const f=q=>t.passi.find(y=>y.t==="turno"&&y.q===q&&y.s===k),smo=f("sm");
   const segreti=[[t.co,"Il complice","Ha confermato una scusa falsa."],[t.mi,"Il mitomane",e.mito?"Voleva essere accusato, e ha vinto anche lui.":"Voleva essere accusato. Non c'è riuscito."],[t.te,"Il testimone",t.ti>=0?`Sapeva che ${chi(t.ti)} era innocente.`:""]].filter(q=>q[0]>=0);
   return V(`${av(t.cast[k].n,"xg")}<p class="kick">L'assassino è ${esc(t.cast[k].n)}, cioè</p><h1 class="vince dv">${esc(pers(k).n)}</h1><p class="mot">${esc(pers(k).fi)}</p>
    <div class="card"><h2>${e.preso?"Caso risolto: avete vinto!":"L'ha fatta franca!"}</h2><p class="next">${e.tot?`${e.giuste===1?"1 accusa giusta":e.giuste+" accuse giuste"} su ${e.tot}.`:"Nessuna accusa."} ${e.preso?"Giustizia è fatta.":t.co>=0?"Vincono l'assassino e il suo complice.":"Vince l'assassino."}</p></div>
    ${segreti.length?`<h2 class="dh">Chi aveva un ruolo segreto</h2><div class="rows dseg">${segreti.map(([j,a,b])=>`<div class="r">${av(t.cast[j].n)}<span><b>${a}: ${esc(t.cast[j].n)}</b><small>${esc(b)}</small></span></div>`).join("")}</div>`:""}
    <h2 class="dh">Come si poteva capire</h2><div class="rows dind">${[["Il movente",pers(k).mo],["Indizio 1",indizio(1)],["L'alibi crollato",(smo?"Detto da "+t.cast[smo.j].n+": ":"")+"«"+pers(k).sm+"»"],["Indizio 2",indizio(2)],["Indizio 3",indizio(3)]].map(([a,b])=>`<div class="r"><span><b>${a}</b><small>${esc(b)}</small></span></div>`).join("")}</div>
    ${e.righe.length?`<h2 class="dh">Chi ha indovinato</h2><div class="rows">${[...e.righe].sort((a,b)=>b.ok-a.ok).map(r=>`<div class="r${r.ok?" on":""}">${av(r.n)}<span><b>${esc(r.n)}</b><small>Accusava ${esc(pers(r.c).n)}</small></span><span>${r.ok?"Giusto":"Sbagliato"}</span></div>`).join("")}</div>`:""}`,{dopo:caso().rc?null:coriandoli,bar:R?barra(c.rc?"La storia vera":"Ma non è finita"):""})}
  if(x.t==="finale")return c.rc?V(`<p class="kick">È successo davvero</p><h1>${esc(c.vera.t)}</h1>${adesso(legge)}${paragrafi(c.vera.x)}<p class="unit" style="margin-top:18px">Il caso che avete giocato è inventato. Nomi, luoghi e personaggi non sono quelli veri.</p>`,{bar:R?barra("I premi"):""}):V(`<div class="dcolpo"><p class="kick">Ultimo colpo di scena</p><h1>Un momento!</h1></div>${adesso(legge)}${paragrafi([c.ultimo])}`,{dopo:lampo,bar:R?barra("I premi"):""});
  return V(`<p class="kick">${esc(c.titolo)}</p><h1>I premi del delitto</h1>${e.l.map(q=>`<div class="card"><p class="kick">${esc(q.t)}</p><div class="fila dpre">${q.n.map(n=>av(n,"m")).join("")}</div><h2>${esc(q.n.length>1?q.n.slice(0,-1).join(", ")+" e "+q.n.at(-1):q.n[0])}</h2><p class="next">${esc(q.m)}</p></div>`).join("")}<h2 class="dh">Dov'erano davvero gli altri</h2><div class="rows dseg">${t.cast.map((q,j)=>j===k?"":`<div class="r">${av(q.n)}<span><b>${esc(chi(j))}</b><small>«${esc(pers(j).conf)}»</small></span></div>`).join("")}</div>`,{bar:R?`<div class="two"><button class="sec" data-a="nuovo">Torna in studio</button><button class="big" data-a="dScegli">Altro caso</button></div>`:""});
 }
 // tocca a te: come nelle altre rubriche, vibrazione su Android e lampo su iPhone. Il colpo di scena lampeggia per tutti
 function lampo(){navigator.vibrate?.([200,80,200]);const d=document.createElement("div");d.className="lampo";document.body.append(d);setTimeout(()=>d.remove(),1300)}
 let squillato="";
 function squilla(){const id=S.turn.id+nPasso();if(squillato===id)return;squillato=id;if(navigator.vibrate&&!/iPhone|iPad/.test(navigator.userAgent))navigator.vibrate([300,120,300]);else lampo()}
 // ---------- scelta del caso ----------
 let fuori=[];
 function scegliCaso(){
  const fatti=x=>(S.casi||[]).filter(y=>y.c===x).length,n=presenti().length;
  const lista=rc=>`<div class="dcasi">${window.CASI.filter(c=>!!c.rc===rc).map(c=>`<button data-a="dParti" data-v="${c.id}" ${n<MIN_GIOC?"disabled":""}><i>${c.icona}</i><span><b>${esc(c.titolo)}</b><small>${esc(c.breve)}${fatti(c.id)?" · già giocato, ma il colpevole cambia":""}</small></span></button>`).join("")}</div>`;
  apriSheet("Trova l'assassino",`<p class="unit">Siete in ${n}${n<MIN_GIOC?": servono almeno "+MIN_GIOC+" giocatori":n>MAX_SOSP?": oltre "+MAX_SOSP+" si fa l'ispettore":""}. ${n<5?"Da 5 in su entra in gioco anche il complice.":`Circa ${n<=8?"25-35":"35-50"} minuti.`}</p><h2>Per tutti</h2>${lista(false)}<h2>Real crime <span class="dtag no">18+</span></h2><p class="unit">Ispirati a storie vere, con assassini insospettabili. Toni cupi e temi da adulti.</p>${lista(true)}
  <h2>Chi non deve essere l'assassino?</h2><p class="unit">Facoltativo, per i più piccoli. Non sarà nemmeno complice. Gli altri non lo sapranno.</p><div class="dsc">${giocatori().map(p=>`<button data-a="dFuori" data-p="${esc(p.id)}" aria-pressed="${fuori.includes(p.id)}">${av(p.n)}<span>${esc(p.n)}</span></button>`).join("")}</div><button class="plain big" data-a="scegli">Altre rubriche</button>`)}
 const adulti=id=>apriSheet("Solo per adulti",`<h2>${esc(CASI[id].titolo)}</h2><p>Si parla di omicidi, sesso, droga e malattia, senza sconti. Se in studio ci sono bambini o ragazzi, toglieteli prima dalla partita: tutti i telefoni collegati ricevono i testi.</p><p class="unit" style="margin-top:12px">In studio adesso: ${giocatori().map(p=>esc(p.n)).join(", ")}.</p><button class="big sec" data-a="menu">Togli qualcuno</button><button class="big sec" data-a="dScegli">Torna ai casi</button><div class="giu"><button class="big" data-a="dParti" data-v="${id}" data-ok="1">Siamo tutti adulti, si parte</button></div>`);
 const segna=(b,k)=>{const p=b.dataset.p;bz[p]={...(bz[p]||{}),[k]:+b.dataset.j};for(const x of b.parentNode.children)x.setAttribute("aria-pressed",x===b);const i=$("dInvia");if(i)i.disabled=false};
 const vaiA=(da,d)=>{const t=S.turn,a=punto_(),i=nPasso();if(S.phase!=="delitto"||i!==da)return;const p=i+d;if(p<0||p>=t.passi.length)return;const at={p,s:a.s+1};
  if(!regia()){io.d2={t:t.id,...at};salvaIo();return}
  if(d>0&&t.passi[i].t==="accuse"){const e=esito(),v=e.righe.filter(r=>r.ok&&!r.co&&e.preso).map(r=>r.pid);if(!e.preso&&t.co>=0)v.push(t.cast[t.co].pid);if(e.mito)v.push(t.cast[t.mi].pid);
   salvaS({turn:{...t,at,esito:e},casi:[...(S.casi||[]).filter(x=>x.id!==t.id),{id:t.id,c:t.delitto,i:t.cast[t.k].i,bravi:v,furbo:e.preso?null:t.cast[t.k].pid}]});return}
  salvaS({turn:{...t,at}})};
 let mostrato=0;
 const azioni={
  dScegli:scegliCaso,dParti:b=>{const id=b.dataset.v;if(CASI[id].rc&&!b.dataset.ok)return adulti(id);$("sheet").close();parti(id,fuori)},
  dFuori:b=>{const p=b.dataset.p;fuori=fuori.includes(p)?fuori.filter(x=>x!==p):[...fuori,p];b.setAttribute("aria-pressed",fuori.includes(p))},
  dRegole:()=>apriSheet("Regole",regole()+`<div class="giu"><button class="big" data-a="dChiudi">Ho capito</button></div>`),
  dCartella:b=>cartella(b.dataset.p),dPagina:b=>cartella(b.dataset.p,+b.dataset.n),dSospetti:b=>sospetti(b.dataset.p),dChiudi:()=>$("sheet").close(),
  dLetta:b=>{const p=b.dataset.p,l=livello();$("sheet").close();if((raccogli("l")[p]||0)<l)scrivi("l",p,l)},
  dSospetto:b=>{const p=b.dataset.p,g=giroOra();if(!g)return;for(const x of b.parentNode.children)x.setAttribute("aria-pressed",x===b);scrivi("s",p,{...(raccogli("s")[p]||{}),[g]:+b.dataset.j})},
  dScagiona:b=>{const j=+b.dataset.j,l=via();scagionati={t:S.turn.id,l:l.includes(j)?l.filter(x=>x!==j):[...l,j]};LS.set("scag",scagionati);b.classList.toggle("via",scagionati.l.includes(j));b.setAttribute("aria-pressed",scagionati.l.includes(j))},
  dAccusa:b=>segna(b,"c"),dAlibi:b=>segna(b,"p"),
  dConferma:b=>{scrollTo(0,0);const p=b.dataset.p;if(bz[p]?.c==null)return;bz[p].ok=true;disegna()},
  dInvia:b=>{scrollTo(0,0);const p=b.dataset.p,x=bz[p];if(x?.c==null||x?.p==null)return;scrivi("a",p,{c:x.c,p:x.p});delete bz[p]},
  dDetto:b=>{if(Date.now()-mostrato>500)vaiA(+b.dataset.i,1)}, // un doppio tocco non salta chi parla dopo
  // andare avanti con cartelle o accuse mancanti chiede conferma
  dAvanti:b=>{const x=passo(),l=raccogli(x.t==="cartelle"?"l":"a"),manca=x.t==="cartelle"?S.turn.cast.some(q=>inGioco(q.pid)&&!assente(q.pid)&&!(l[q.pid]>=x.g)):x.t==="accuse"&&giocatori().some(q=>!assente(q.id)&&!l[q.id]);
   if(!regia()||Date.now()-mostrato<350||manca&&chiedi(b,"Manca qualcuno: tocca ancora"))return;vaiA(+b.dataset.i,1)},
  dIndietro:b=>regia()&&vaiA(+b.dataset.i,-1)};
 // a ogni passo si chiudono i pannelli segreti rimasti aperti
 let prima="";
 function passaggio(){if(S?.phase!=="delitto"||!S.turn.passi){if(prima){prima="";bz={}}return}
  const x=S.turn.id+"-"+nPasso();if(prima===x)return;const nuovo=!prima.startsWith(S.turn.id);prima=x;mostrato=Date.now();if(nuovo){bz={};const s=LS.get("scag");scagionati=s&&s.t===S.turn.id?s:{}}
  if($("sheet").open&&["Cartella segreta","I miei sospetti"].includes($("shT").textContent))$("sheet").close()}
 return {vista,azioni,passaggio,scegliCaso,distribuisci,esito,posizione:nPasso,passo,intro:()=>S?.phase==="delitto"&&["regole","storia"].includes(passo().t)};
})();
