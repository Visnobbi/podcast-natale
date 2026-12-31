"use strict";
const C=window.CONTENUTI,TIPI=Object.fromEntries(C.tipi.map(t=>[t.id,t])),STORIE=Object.fromEntries(C.storie.map(s=>[s.id,s]));
TIPI.delitto={id:"delitto",nome:"Trova l'assassino",icona:"🕵️"}; // fuori da C.tipi: non esce mai alla ruota
TIPI.quiz={id:"quiz",nome:"Quiz di cultura generale",icona:"🧠"};
TIPI.musica={id:"musica",nome:"Quiz musicale",icona:"🎵"};
const $=i=>document.getElementById(i);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const BUILD=+(new URL(document.currentScript.src).searchParams.get("v")||0);
const LS={get(k){try{return JSON.parse(localStorage.getItem("inonda-"+k))}catch(e){return null}},set(k,v){try{localStorage.setItem("inonda-"+k,JSON.stringify(v))}catch(e){}}};
const rid=n=>{const a="abcdefghjkmnpqrstuvwxyz23456789";return [...crypto.getRandomValues(new Uint8Array(n))].map(x=>a[x%a.length]).join("")};
const mescola=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const FERMO=matchMedia("(prefers-reduced-motion:reduce)").matches;
let dev=LS.get("dev");if(!dev){dev=rid(12);LS.set("dev",dev)}
// il link è #partita.chiave: la chiave apre foto e nomi, che nel sito sono solo cifrati
const pezzi=()=>location.hash.slice(1).split(".").map(x=>x.replace(/[^a-z0-9]/g,""));
const CHIAVE=pezzi()[1]||LS.get("chiave")||"";if(CHIAVE)LS.set("chiave",CHIAVE);
const ancora=()=>"#"+codice+(CHIAVE?"."+CHIAVE:"");
let FOTO={},DEDICATI={},scrivi=false;
let codice=pezzi()[0],S=null,io=null,altri={},rete=0,entrato=false;
let anim=null,visto=null,bozza={},voti={},stelle=null,note={};

function toast(m){const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),2600)}

// ---------- foto ----------
const chiaveNome=n=>String(n||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().split(/[^a-z]+/)[0];
const av=(n,c="")=>{if(n==="Posto libero")return `<i class="av vuoto ${c}" aria-hidden="true"></i>`;const u=FOTO[chiaveNome(n)];return u?`<img class="av ${c}" src="${u}" alt="">`:`<i class="av ${c}" aria-hidden="true">${esc([...String(n||"?").trim()][0]?.toUpperCase()||"?")}</i>`};
async function caricaFoto(){
 if(!CHIAVE)return;
 try{const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("foto|"+CHIAVE)),k=await crypto.subtle.importKey("raw",h,"AES-GCM",false,["decrypt"]);
  const b=new Uint8Array(await (await fetch("foto.bin")).arrayBuffer());
  const o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},k,b.slice(12))));
  for(const n in o.foto)FOTO[n]=URL.createObjectURL(new Blob([Uint8Array.from(atob(o.foto[n]),c=>c.charCodeAt(0))],{type:"image/jpeg"}));
  DEDICATI=o.dedicati||{};kPrima=null;disegna()}catch(e){}
}
// sigle: cifrate come le foto. Il nome è quello della rubrica (anche del TG). La regia dà il via con un messaggio
// "m" e tutti i telefoni partono alla stessa ora. Un solo lettore: i browser lo sbloccano con un tocco, poi può cambiare brano
const SUONI={},lettore=new Audio(),scarto={};const sentiti=new Set();let ultimoSuono="",dove0,attesa=0,sbloccato=false;
const MUTO_WAV="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
addEventListener("click",()=>{if(sbloccato||!lettore.paused)return;sbloccato=true;if(!lettore.src||!inTempo())lettore.src=MUTO_WAV;
 const p=lettore.play();p&&p.then(()=>{if(lettore.src===MUTO_WAV)lettore.pause()}).catch(e=>{if(e.name==="NotAllowedError")sbloccato=false})},true);
async function caricaSuoni(){if(!CHIAVE)return;
 try{const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("suoni|"+CHIAVE)),k=await crypto.subtle.importKey("raw",h,"AES-GCM",false,["decrypt"]);
  const b=new Uint8Array(await (await fetch("suoni.bin")).arrayBuffer());
  const o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},k,b.slice(12))));
  for(const n in o)SUONI[n]=URL.createObjectURL(new Blob([Uint8Array.from(atob(o[n]),c=>c.charCodeAt(0))],{type:"audio/mpeg"}))}catch(e){}}
// Le sigle girano in loop: quella della rubrica dall'estrazione a "In onda!" (l = -1), quella di una notizia del TG
// sulla sua prima battuta (l), finché chi legge non attacca. "suono" è la musica in corso, anche se suona solo in regia
const ANTICIPO=800;let suono=null;
function suona(n,l=-1){if(!SUONI[n])return;const m={id:rid(8),d:dev,t:S.turn.id,n,l,at:Date.now()+ANTICIPO,solo:S.musica==="regia"};Rete.manda("m",m);esegui(m)}
function zitti(){const m={id:rid(8),d:dev,stop:1};Rete.manda("m",m);esegui(m)}
function esegui(m){
 // lo stesso messaggio arriva da più broker, anche in ritardo: un "via" già sentito non deve ripartire dopo uno stop
 if(sentiti.has(m.id))return;sentiti.add(m.id);clearTimeout(attesa);if(m.stop){suono=null;sfuma();disegna();return}
 suono=m;disegna();if(m.solo&&m.d!==dev){sfuma();return}
 // "scarto" corregge gli orologi diversi; chi riceve in ritardo entra a brano iniziato
 const manca=m.at+(m.d===dev?0:scarto[m.d]??0)-Date.now(),via=Date.now()+Math.min(manca,3000);if(!SUONI[m.n]||document.hidden)return;
 const parti=()=>{if(suono!==m||!inTempo())return;clearInterval(sfuma.t);sfuma.t=0;lettore.volume=1;lettore.loop=true;lettore.src=SUONI[m.n];const t=(Date.now()-via)/1000;
  if(t>.15)lettore.onloadedmetadata=()=>{lettore.onloadedmetadata=null;lettore.currentTime=((Date.now()-via)/1000)%lettore.duration};
  lettore.play().catch(e=>{if(e.name!=="NotAllowedError")return;sbloccato=false;toast("Tocca lo schermo per sentire le sigle")})};
 if(manca>0)attesa=setTimeout(parti,Math.min(manca,3000));else parti()}
// su iPhone il volume non si può cambiare da una pagina: lì la musica si ferma e basta
function sfuma(){if(lettore.paused||lettore.src===MUTO_WAV||sfuma.t)return;lettore.volume=.9;const fine=()=>{clearInterval(sfuma.t);sfuma.t=0;lettore.pause();lettore.volume=1};
 if(lettore.volume===1)return fine();sfuma.t=setInterval(()=>{if(lettore.volume>.1)lettore.volume=Math.max(0,lettore.volume-.09);else fine()},100)}
// la regia cambia idea a musica in corso: "solo qui" zittisce subito gli altri telefoni, "tutti" li fa entrare a brano iniziato
function doveSuona(){const solo=S?.musica==="regia";if(solo&&dove0===false&&!regia()){clearTimeout(attesa);sfuma()}if(S)dove0=solo}
function cambiaDove(){const solo=S.musica!=="regia";salvaS({musica:solo?"regia":"tutti"});
 if(suono&&!solo&&suono.d===dev){suono.id=rid(8);suono.solo=false;sentiti.add(suono.id);Rete.manda("m",{...suono})}else if(suono)suono.solo=solo}
const inTempo=()=>!!suono&&S?.turn?.id===suono.t&&(suono.l<0?S.phase==="cast"||Delitto.intro():S.phase==="air"&&punto().l===suono.l);
function fermaMusica(){if(suono&&!inTempo()&&Date.now()>suono.at+(scarto[suono.d]??0)-200){suono=null;sfuma()}}
function musica(n,id,l){if(ultimoSuono===id)return;ultimoSuono=id;setTimeout(()=>suona(n,l))} // fuori dal disegno della schermata
const bello=n=>n[0].toUpperCase()+n.slice(1);
// elenco delle facce: si tocca la propria invece di scrivere il nome
function facce(f){const pr=new Set(giocatori().map(p=>chiaveNome(p.n)));
 return `<div class="facce">${Object.keys(FOTO).map(n=>`<button data-a="sono" data-f="${f}" data-n="${n}" ${pr.has(n)?"disabled":""}>${av(n,"m")}<span>${bello(n)}</span></button>`).join("")}</div>`}
const conFoto=()=>Object.keys(FOTO).length&&!scrivi;

// ---------- dati condivisi ----------
// "stato": lo scrive solo la regia. "p/<telefono>": ogni telefono scrive il suo.
const regia=()=>S&&S.host===dev;
function docs(){return Object.values({...altri,...(io?{[dev]:io}:{})})}
function giocatori(){const o=[];for(const d of docs())for(const p of d.ps||[])if(!(S?.kick||[]).includes(p.id))o.push({id:p.id,n:p.n,d:d.d});return o.sort((a,b)=>a.id<b.id?-1:1)}
const miei=()=>giocatori().filter(p=>p.d===dev);
function salvaIo(){io.rev=Math.max(Date.now(),(io.rev||0)+1);LS.set("io-"+codice,io);Rete.manda("p/"+dev,io);disegna()}
function salvaS(m){S={...S,...m,b:BUILD,rev:(S.rev||0)+1};LS.set("s-"+codice,S);Rete.manda("stato",S);disegna()}
// ---------- chi è collegato ----------
// ogni telefono manda un battito; qui si misura da quanto tace. Nelle prove in locale il tempo corre 10 volte.
const SEC=Rete.locale?100:1000,visti={};let grazia=Date.now(),tick=Date.now(),sost={};
const MUTO={leggere:40,regia:45,estrazione:120};
function silenzio(d){return d===dev||!rete?0:Math.max(0,Date.now()-Math.max(visti[d]||0,grazia))/SEC}
const assente=(pid,s=MUTO.leggere)=>{const p=giocatori().find(x=>x.id===pid);return !!p&&silenzio(p.d)>s};
const regiaMuta=()=>!!S&&entrato&&!regia()&&silenzio(S.host)>MUTO.regia;
function battito(){
 const ora=Date.now();if(ora-tick>25*SEC)grazia=ora;tick=ora; // questo telefono era sospeso: gli altri non hanno colpa
 if(io)Rete.manda("b/"+dev,{d:dev,ora});disegna();
}
// vince l'era più recente (cresce quando la regia passa di mano); nella stessa era una sola regia, poi la modifica più nuova
const piuNuovo=(a,b)=>(a.e||0)!==(b.e||0)?(a.e||0)>(b.e||0):a.host!==b.host?a.host<b.host:a.rev>b.rev;
function ricevi(t,o,vivo){
 if(!o||typeof o!=="object")return;
 if(t.startsWith("tv/")){Tv.battito(o,vivo);return}
 if(t==="m"){if(vivo&&entrato&&(o.stop||o.d===S?.host))esegui(o);return}
 if(t.startsWith("b/")){const d=t.slice(2);if(vivo&&+o.ora&&d!==dev)scarto[d]=Math.min(scarto[d]??1/0,Date.now()-o.ora);if(d!==dev&&o.d===d)visti[d]=Math.max(visti[d]||0,vivo?Date.now():Math.min(Date.now(),+o.ora||0));return}
 if(vivo&&t.startsWith("p/"))visti[t.slice(2)]=Date.now();
 if(t==="stato"){
  if(!S||piuNuovo(o,S)){S=o;LS.set("s-"+codice,S);aggiorna();nuovoTurno();disegna()}
 }else if(t.startsWith("p/")){
  const d=t.slice(2);if(d===dev||o.d!==d)return;
  if(!altri[d]||o.rev>altri[d].rev){altri[d]=o;disegna()}
 }
}
function aggiorna(){if(!(S.b>BUILD)||S.phase==="vote"||/INPUT/.test(document.activeElement?.tagName))return;
 const u=LS.get("agg")||0;if(Date.now()-u<60000)return;LS.set("agg",Date.now());location.reload()}
async function collega(){
 history.replaceState(null,"",location.pathname+location.search+ancora());LS.set("codice",codice);
 S=S||LS.get("s-"+codice);io=LS.get("io-"+codice);
 if(io)entrato=true;
 if(S?.turn)visto=S.turn.id;
 if(!crypto.subtle||!window.mqtt){$("app").innerHTML=schermo("<h1>Apri il link in Safari o Chrome</h1><p class='lead'>Questo browser non riesce a collegarsi al gioco.</p>");return}
 await Rete.apri(codice,ricevi,n=>{if(!rete&&n)grazia=Date.now();rete=n;$("net").hidden=n>0},()=>{if(regia())Rete.manda("stato",S)});
 $("net").hidden=false;
 // ripete lo stato: se un server si riavvia, chi arriva dopo trova comunque la partita
 setInterval(()=>{if(regia())Rete.manda("stato",S)},15000);
 setInterval(()=>{if(io)Rete.manda("p/"+dev,io)},60000);
 battito();setInterval(battito,10*SEC);
}

// ---------- regole ----------
const TEMI={tribunale:["⚖️","Tribunale"],spazio:["🚀","Spazio"],scienza:["🔬","Scienza"],giallo:["🕯️","Giallo"]};
// "rub" è la rubrica del TG o il tema di un trailer
const storie=(tipo,rub)=>C.storie.filter(s=>s.tipo===tipo&&(!rub||s.rubrica===rub||s.tema===rub));
const temi=tipo=>Object.keys(TEMI).filter(k=>storie(tipo,k).length);
function libere(tipo,rub){const u=new Set(S.used||[]);return storie(tipo,rub).filter(s=>!u.has(s.id))}
function pesca(tipo,rub){
 // "max": copione scritto per un certo numero di giocatori (da min a max); con altri numeri esce solo se la regia lo sceglie
 const adatte=l=>rub?l:l.filter(s=>{const n=presenti().length;return !s.max||(n<=s.max&&n>=Math.min(...s.personaggi.map(p=>p.min||0)))});
 let l=adatte(libere(tipo,rub));if(!l.length)l=adatte(storie(tipo,rub));
 // se si può, una storia con non più personaggi dei giocatori: nessuno fa due parti
 const n=giocatori().length,ok=l.filter(s=>s.personaggi.length<=n);return mescola(ok.length?ok:l)[0].id}
const disponibile=t=>t.id==="tg"?C.rubricheTg.every(r=>libere("tg",r).length):libere(t.id).length>0;
// turni giocati da ognuno. Chi entra a partita iniziata parte dal valore più basso del gruppo:
// non deve recuperare i turni persi tutti di fila
function presenze(){const p=S.played||{},gg=giocatori(),noti=gg.filter(g=>p[g.id]!=null).map(g=>p[g.id]),b=noti.length?Math.min(...noti):0,o={...p};
 for(const g of gg)if(o[g.id]==null)o[g.id]=b;return o}
// il turno conta solo quando si arriva al voto: se la regia lo salta, non vale per nessuno
function segnaTurno(){const t=S.turn;if(!t.conta)return {};
 const played=presenze(),np={...(S.np||{})},ult=[...new Set(t.cast.map(c=>c.pid).filter(Boolean))];
 for(const p of ult)played[p]=(played[p]||0)+1;for(const c of lungo()?ult.map(pid=>({pid})):t.cast)if(c.pid)np[c.pid]=(np[c.pid]||0)+1;
 return {played,np,ult,turn:{...t,conta:false}}}
// nel TG i due conduttori restano, inviato e intervistato cambiano a ogni notizia.
// cast: i = personaggio nel testo (0 e 1 conduttori, 2 inviato, 3 intervistato), k = notizia.
// I turni iniziati con le versioni vecchie (un solo conduttore, senza i e k) si possono ancora finire.
const lungo=()=>S.turn.tipo==="tg"&&S.turn.cast.length>3;
const ruoloDi=i=>S.turn.cast[i]?.i??(S.turn.tipo==="tg"&&i>0?(lungo()?(i-1)%2+2:i+1):i);
const fisso=i=>!lungo()||ruoloDi(i)<2;
const notiziaDi=i=>S.turn.cast[i].k??(i-1)>>1;
const attivo=(i,k)=>fisso(i)||notiziaDi(i)===k;
const postoTg=(r,k)=>{const j=S.turn.cast.findIndex((x,i)=>ruoloDi(i)===r&&attivo(i,k));return j<0?0:j};
const conduttori=()=>S.turn.cast.filter((c,i)=>fisso(i));
// apertura e chiusura del TG stanno fuori dalle notizie: k = -1 e k = numero di notizie
const notizia=k=>{const t=S.turn;if(t.segs[k])return STORIE[t.segs[k]];return {...STORIE[t.sigla],rubrica:k<0?"Apertura":"Chiusura"}};
// nei trailer recitano tutti: con più giocatori si aggiungono personaggi e battute (campo "min" nei testi)
const esiste=(x,n)=>!(x>n);
const partiTrailer=(st,n)=>{const b=Math.min(...st.personaggi.map(p=>p.min||0));n=Math.max(n,b);return st.personaggi.map((p,i)=>({...p,i})).filter(p=>esiste(p.min,n))};
// trailer a coppie: ogni gruppo ha il suo copione (cast: g = gruppo, i = personaggio). Se si è dispari un gruppo è da tre
const filmato=t=>t.tipo==="trailer"||t.tipo==="coppie";
const presenti=()=>{const t=giocatori(),q=t.filter(p=>silenzio(p.d)<=MUTO.estrazione);return q.length?q:t};
const gruppi=n=>Math.max(1,n>>1);
function pescaCoppie(n,tema){const nuove=mescola(libere("coppie",tema)),x=new Set(nuove),l=[...nuove,...mescola(storie("coppie",tema).filter(s=>!x.has(s)))].map(s=>s.id);
 return Array.from({length:n},(_,i)=>l[i%l.length])}
function castCoppie(gg,segs){
 // se si può, nessuno ritrova chi aveva in coppia l'ultima volta
 const ult=(S.hist||[]).findLast(h=>h.tipo==="coppie")?.cast||[],prima=new Set(ult.flatMap(a=>ult.filter(b=>b.g===a.g&&b.pid!==a.pid).map(b=>a.pid+b.pid)));
 let meglio=null,min=1/0;for(let v=0;v<40&&min;v++){const f=mescola(gg),g=segs.map((_,k)=>f.slice(2*k,k===segs.length-1?undefined:2*k+2));
  const rip=g.reduce((a,x)=>a+x.filter(p=>x.some(q=>prima.has(p.id+q.id))).length,0);if(rip<min){min=rip;meglio=g}}
 return meglio.flatMap((x,g)=>partiTrailer(STORIE[segs[g]],x.length).map((p,j)=>{const q=x[j%x.length];return {g,i:p.i,r:p.nome,chi:p.chi||"",cat:PREMI[p.categoria]?p.categoria:"protagonista",pid:q.id,n:q.n}}))}
function castTg(gg,n){
 const ultimi=(S.hist||[]).findLast(h=>h.tipo==="tg")?.cast.filter(c=>c.r==="Conduttore").map(c=>c.pid)||[];
 const mix=mescola(gg).sort((a,b)=>ultimi.includes(a.id)-ultimi.includes(b.id)),duo=[mix[0],mix[1]||mix[0]];
 const posto=(p,i,k)=>({i,...(k==null?{}:{k}),r:["Conduttore","Conduttore","Inviato","Intervistato"][i],chi:i===3?"i protagonisti delle notizie":"",cat:i===3?"testimone":"presentatore",pid:p.id,n:p.n});
 // chi conduce fa altro solo se siete in tre o meno
 const altri=gg.length>3?gg.filter(p=>!duo.includes(p)):gg,volte={},inv={},o=[posto(duo[0],0),posto(duo[1],1)];let prima=[];
 const conduce=p=>gg.length===3&&duo.includes(p);
 for(let k=0;k<n;k++){
  // prima chi è uscito meno, poi chi non era nella notizia precedente, poi il caso
  const f=mescola(altri).sort((a,b)=>conduce(a)-conduce(b)||(volte[a.id]||0)-(volte[b.id]||0)||prima.includes(a)-prima.includes(b));
  let [a,b=a]=f;if((inv[a.id]||0)>(inv[b.id]||0))[a,b]=[b,a]; // chi ha già fatto l'inviato ora fa il testimone
  inv[a.id]=(inv[a.id]||0)+1;prima=[a,b];for(const p of new Set(prima))volte[p.id]=(volte[p.id]||0)+1;
  o.push(posto(a,2,k),posto(b,3,k));
 }
 return o}
function scegliCast(tipo,segs){
 if(tipo==="coppie")return castCoppie(presenti(),segs);
 let parti=tipo==="tg"?Array(2+2*segs.length).fill(0):tipo==="trailer"?null:STORIE[segs[0]].personaggi;
 // va in onda chi ha giocato meno; a parità, chi non era in onda nel turno prima; poi decide il caso
 const pl=presenze(),prima=new Set(S.ult||[]),np=S.np||{};
 // chi non è collegato da un po' non viene estratto; rientra da solo quando torna
 const fila=mescola(presenti()).sort((a,b)=>pl[a.id]-pl[b.id]||prima.has(a.id)-prima.has(b.id));
 if(!parti)parti=partiTrailer(STORIE[segs[0]],fila.length);
 let scelti=fila.slice(0,parti.length);
 if(tipo==="tg")return castTg(scelti,segs.length);
 // se siete meno dei personaggi, le parti in più vanno a chi finora ne ha avute meno
 if(scelti.length){const giro=mescola(scelti).sort((a,b)=>(np[a.id]||0)-(np[b.id]||0));for(let i=0;scelti.length<parti.length;i++)scelti.push(giro[i%giro.length])}
 scelti=mescola(scelti);
 // qualche ruolo è scritto apposta per una persona: se c'è, è suo
 parti.forEach((x,i)=>{if(!x.per)return;const j=scelti.findIndex(p=>DEDICATI[chiaveNome(p.n)]===x.per);if(j>=0)[scelti[i],scelti[j]]=[scelti[j],scelti[i]]});
 if(tipo==="prezzo"&&fila.length===1)scelti=[null]; // da soli si gioca a indovinare
 return parti.map((x,i)=>{const p=scelti[i%scelti.length];return {...(x.i!=null?{i:x.i}:{}),r:x.nome,chi:x.chi||"",cat:PREMI[x.categoria]?x.categoria:tipo==="prezzo"?"presentatore":["narratore","protagonista","testimone"][i]||"non protagonista",pid:p?p.id:null,n:p?p.n:"Posto libero"}});
}
function vai(tipo,tema){
 if(!giocatori().length)return;
 const caso=!tipo;
 if(caso){let l=C.tipi.filter(disponibile);if(!l.length)l=C.tipi;const ult=S.turn?.tipo;if(l.length>1)l=l.filter(t=>t.id!==ult);tipo=mescola(l)[0].id}
 const segs=tipo==="tg"?C.rubricheTg.map(r=>pesca("tg",r)):tipo==="coppie"?pescaCoppie(gruppi(presenti().length),tema):[pesca(tipo,tema)];
 const base=new Set(S.used||[]);if(segs.some(x=>base.has(x)))for(const s of C.storie)if(s.tipo===tipo)base.delete(s.id);
 segs.forEach(x=>base.add(x));LS.set("usate",[...base]);
 const cast=scegliCast(tipo,segs),played=presenze();
 // chi era via non deve recuperare tutti insieme i turni persi
 const qui=giocatori().filter(p=>silenzio(p.d)<=MUTO.estrazione).map(p=>played[p.id]);if(qui.length){const m=Math.min(...qui);for(const p of giocatori())if(silenzio(p.d)>MUTO.estrazione)played[p.id]=Math.max(played[p.id],m)}
 salvaS({phase:"cast",played,used:[...base],turn:{id:rid(8),ts:Date.now(),caso,tipo,segs,cast,conta:true,...(tipo==="tg"&&storie("sigla").length?{sigla:pesca("sigla")}:{}),...(tipo==="trailer"?{quanti:new Set(cast.map(c=>c.pid)).size}:{})}});nuovoTurno();disegna();
}
function battute(){const t=S.turn,o=[],tg=t.tipo==="tg",g=tg&&STORIE[t.sigla];
 // un turno iniziato prima di un aggiornamento può avere meno personaggi del copione nuovo: le loro battute si saltano
 const metti=(righe,k)=>{for(const [r,x] of righe)if(tg||t.cast[r])o.push({k,r:tg?postoTg(r,k):r,x})};
 // il TG si apre con i titoli delle notizie estratte, letti a turno dai due conduttori
 if(g){metti(g.apertura,-1);let c=1-(g.apertura.at(-1)?.[0]||0);for(const id of t.segs){const s=STORIE[id];if(s?.lancio){o.push({k:-1,r:postoTg(c,-1),x:s.lancio,capo:["I titoli · "+s.rubrica,s.titolo]});c=1-c}}}
 t.segs.forEach((id,k)=>{const s=STORIE[id];if(s)metti(s.righe,k)});
 if(g)metti(g.chiusura,t.segs.length);return o}
// il copione intero di un trailer, con le indicazioni di scena, solo per i personaggi presenti
function copione(g=0){const t=S.turn,st=STORIE[t.segs[g]],cast=t.cast.filter(c=>(c.g||0)===g),o=[];
 const n=Math.max(t.tipo==="coppie"?new Set(cast.map(c=>c.pid)).size:t.quanti||0,Math.min(...st.personaggi.map(p=>p.min||0)));
 // una battuta con "min" c'è quando in scena c'è il personaggio con quello stesso min: così la regia può aggiungerne o toglierne
 const tutti=new Set(st.personaggi.map(p=>p.min)),vivi=new Set(cast.map(c=>st.personaggi[c.i].min)),c_e=m=>tutti.has(m)?vivi.has(m):esiste(m,n);
 st.righe.forEach(([r,x,m],j)=>{for(const [q,y,mm] of st.regia||[])if(q===j&&c_e(mm))o.push({scena:y});
  const c=t.cast.findIndex(c=>c.i===r&&(c.g||0)===g);if(c>=0&&c_e(m))o.push({r:c,x})});return o}
function punto(){let a={l:0,s:0};for(const d of docs())if(d.a&&d.a.t===S.turn.id&&d.a.s>a.s)a=d.a;return a}
function muovi(da,passo){const p=punto();if(p.l!==da)return;io.a={t:S.turn.id,l:Math.max(0,Math.min(da+passo,battute().length)),s:p.s+1};salvaIo()}
function prezzi(){const o={},ok=new Set(giocatori().map(p=>p.id));for(const d of docs())if(d.g?.t===S.turn.id)for(const [k,v] of Object.entries(d.g.v))if(ok.has(k)&&k!==S.turn.cast[0].pid)o[k]=+v;return o}
function classificaPrezzo(){const vero=STORIE[S.turn.segs[0]].prezzo;
 return Object.entries(prezzi()).map(([id,v])=>({id,v,over:v>vero})).sort((a,b)=>a.over-b.over||Math.abs(a.v-vero)-Math.abs(b.v-vero))}
// chi fa lo stesso ruolo in più notizie si vota una volta sola
const voci=()=>S.turn.cast.map((c,i)=>[c,i]).filter(([c,i])=>!lungo()||S.turn.cast.findIndex(x=>x.pid===c.pid&&x.r===c.r)===i);
const dove=(c,i)=>c.g!=null?STORIE[S.turn.segs[c.g]].titolo:lungo()&&!fisso(i)?S.turn.cast.flatMap((x,j)=>x.pid===c.pid&&x.r===c.r?[STORIE[S.turn.segs[notiziaDi(j)]]?.rubrica]:[]).join(", "):"";
const vota=(id,c)=>!!c?.pid&&(c.pid!==id||giocatori().length===1);
function conta(){const t=S.turn,o=t.cast.map(()=>[]),chi=new Set(),ok=new Set(giocatori().map(p=>p.id));
 for(const d of docs())if(d.v?.t===t.id)for(const [v,x] of Object.entries(d.v.v)){if(!ok.has(v))continue;chi.add(v);for(const [i,n] of Object.entries(x))if(vota(v,t.cast[i])&&n>=1&&n<=5)o[i].push(+n)}
 return {o,chi}}
function chiudiVoto(){const t=S.turn,{o}=conta();
 const cast=voci().map(([c,i])=>!c.pid?null:({...c,m:o[i].length?o[i].reduce((a,b)=>a+b,0)/o[i].length:0,k:o[i].length})).filter(Boolean);
 salvaS({phase:"results",hist:[...(S.hist||[]).filter(h=>h.id!==t.id),{id:t.id,tipo:t.tipo,cast,win:t.win||[]}]})}
function votanti(){return giocatori().filter(p=>!assente(p.id)&&S.turn.cast.some(c=>vota(p.id,c)))}
// ---------- premi ----------
const PREMI={narratore:"Miglior narratore",presentatore:"Miglior presentatore",testimone:"Miglior testimone",protagonista:"Miglior protagonista","non protagonista":"Miglior partecipante non protagonista"};
const SPEC=window.PREMI_SPECIALI;
// una motivazione a caso tra quelle non ancora lette su questo telefono; finite tutte, si ricomincia
function motivo(l){let gia=LS.get("motivi")||[],x=mescola(l).find(m=>!gia.includes(m));
 if(!x){gia=gia.filter(m=>!l.includes(m));x=mescola(l)[0]}LS.set("motivi",[...gia,x]);return x}
// nessuno resta senza premio: prima i premi per ruolo, poi uno speciale a chi non ha vinto
function preparaPremi(){
 const l=[],vinto=new Set(),sp=[],altri=[];
 for(const cat in PREMI){const p=podio(c=>c.cat===cat);if(!p.length)continue;
  // a parità di media e di numero di voti si vince insieme
  const w=p.filter(x=>x.m===p[0].m&&x.k===p[0].k);w.forEach(x=>vinto.add(x.id));l.push({t:PREMI[cat],cat,a:w.map(x=>x.id),n:w.map(x=>x.n),m:p[0].m,mot:motivo(SPEC.ruoli[cat])})}
 // premio a parte per il quiz dei prezzi: chi ne ha vinti di più; non toglie gli altri premi
 const w={};for(const h of S.hist||[])for(const id of h.win||[])w[id]=(w[id]||0)+1;
 const mx=Math.max(0,...Object.values(w)),re=giocatori().filter(p=>mx&&w[p.id]===mx);
 if(re.length)l.push({t:"Premio Iva Zanicchi",a:re.map(p=>p.id),n:re.map(p=>p.n),q:mx,mot:motivo(SPEC.prezzi)});
 // e uno per i delitti: chi ha trovato più colpevoli, contando anche le volte che l'ha fatta franca
 const dl={};for(const x of S.casi||[])for(const id of [...(x.bravi||[]),x.furbo])if(id)dl[id]=(dl[id]||0)+1;
 const md=Math.max(0,...Object.values(dl)),fl=giocatori().filter(p=>md&&dl[p.id]===md);
 if(fl.length)l.push({t:"Premio Signora in Giallo",a:fl.map(p=>p.id),n:fl.map(p=>p.n),dl:md,mot:motivo(SPEC.delitto)});
 // e uno per i quiz di cultura generale
 const qz={};for(const x of S.quizzi||[])for(const id of x.v)qz[id]=(qz[id]||0)+1;
 const mq=Math.max(0,...Object.values(qz)),sa=giocatori().filter(p=>mq&&qz[p.id]===mq);
 if(sa.length)l.push({t:"Premio Mike Bongiorno",a:sa.map(p=>p.id),n:sa.map(p=>p.n),qz:mq,mot:motivo(SPEC.quiz)});
 const mazzi={};const pesca=k=>{if(!mazzi[k]?.length)mazzi[k]=mescola(SPEC[k]);return mazzi[k].pop()};
 for(const p of mescola(giocatori())){const k=DEDICATI[chiaveNome(p.n)];if(k){const [t,...mm]=pesca(k),mot=motivo(mm);sp.push({t,a:[p.id],n:[p.n],mot})}else altri.push(p)}
 let senza=altri.filter(p=>!vinto.has(p.id));if(!senza.length)senza=altri.slice(0,1);
 // il premio della critica c'è sempre
 mazzi.altri=[...mescola(SPEC.altri.slice(1)),SPEC.altri[0]];
 for(const p of senza){const [t,...mm]=pesca("altri"),mot=motivo(mm);sp.push({t,a:[p.id],n:[p.n],mot})}
 return conCommenti([...l,...mescola(sp)])}
// ogni commento si legge una volta sola: al premio del ruolo a cui si riferisce,
// oppure all'ultimo premio di quella persona
function conCommenti(l){
 const giri=new Set((S.hist||[]).map(h=>h.id)),ult={};l.forEach((p,k)=>p.a.forEach(a=>ult[a]=k));
 const tutti=docs().flatMap(d=>d.com||[]).filter(c=>c&&giri.has(c.t)&&typeof c.x==="string");
 for(const c of tutti){let k=l.findIndex(p=>p.cat===c.cat&&p.a.includes(c.a));if(k<0)k=ult[c.a];if(k==null)continue;
  const p=l[k];(p.com=p.com||[]).push({x:c.x.slice(0,140),da:String(c.da).slice(0,20),r:c.r,per:p.a.length>1?p.n[p.a.indexOf(c.a)]:""})}
 return l}
function podio(f){const m={};for(const h of S.hist||[])h.cast.forEach((c,i)=>{if(!c.k||!f(c,i))return;const x=m[c.pid]||(m[c.pid]={id:c.pid,n:c.n,s:0,k:0,t:0});x.s+=c.m*c.k;x.k+=c.k;x.t++});
 return Object.values(m).map(x=>({...x,m:x.s/x.k})).sort((a,b)=>b.m-a.m||b.k-a.k)}

// ---------- animazione dell'estrazione ----------
function nuovoTurno(){
 const t=S?.turn;if(!t||t.id===visto)return;visto=t.id;bozza={};voti={};stelle=null;note={};
 if(S.phase!=="cast"||!entrato){anim=null;return}
 clearTimeout(nuovoTurno.t);
 const passi=[...(t.caso?[["spin",FERMO?300:5600]]:[]),["ruoli",2600],...(filmato(t)?[]:lungo()?conduttori():t.cast).map((c,i,l)=>["nome"+i,Math.max(1300,Math.min(1900,9500/l.length))])];let k=0;
 const avanti=()=>{if(k>=passi.length||S.turn?.id!==t.id){anim=null;disegna();return}const [n,ms]=passi[k++];anim={t:t.id,n};disegna();nuovoTurno.t=setTimeout(avanti,ms)};avanti();
}
function giraRullo(){
 const u=$("rullo");if(!u)return;const li=u.children.length;
 u.style.transform="translateY(90px)";u.offsetHeight;
 if(!FERMO)u.style.transition="transform 4.7s cubic-bezier(.08,.72,.12,1)";
 u.style.transform=`translateY(${-(li-3)*90+90}px)`;
}
function giraNome(i){
 const el=$("n"+i);if(!el)return;const g=giocatori();let k=0;
 const f=setInterval(()=>{if(!el.isConnected)return clearInterval(f);if(++k>13||FERMO){clearInterval(f);const n=S.turn.cast[i].n;el.innerHTML=esc(n)+av(n,"m");el.parentNode.classList.add("on");navigator.vibrate?.(60);return}const n=g[k%g.length]?.n||"…";el.innerHTML=esc(n)+av(n,"m")},85);
}

// lo spazio che si vede davvero: su iPhone le barre del browser coprono una parte della pagina e cambiano altezza.
// --vh e --vt: altezza e inizio della parte visibile. --vb: quanto è coperto in basso. --hb: altezza della barra dei bottoni
function misura(){const v=window.visualViewport,st=document.documentElement.style;if(v&&v.scale>1.01)return;
 const h=v?v.height:innerHeight,t=v?Math.max(0,v.offsetTop):0,scrive=/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
 st.setProperty("--vh",h+"px");st.setProperty("--vt",t+"px");st.setProperty("--vb",(scrive?0:Math.max(0,Math.min(160,innerHeight-h-t)))+"px");adatta(false)}
// il testo riempie lo schermo: il carattere più grande che ci sta. Se è lungo si stringono prima testata e bottoni,
// poi il carattere. Il bottone sta fuori dal testo, quindi resta sempre visibile
let tLetto=0;
function adatta(nuovo=true){const c=$("testo"),sei=document.querySelector(".chisei");
 if(c){const p=c.firstElementChild,l=c.closest(".leggi");
  const prova=min=>{let a=min,b=68;const sta=m=>{p.style.fontSize=m+"px";return p.offsetHeight<=c.clientHeight-(parseFloat(getComputedStyle(c).paddingTop)*2+2)&&p.scrollWidth<=p.clientWidth};
   const ok=sta(a);while(b-a>1){const m=(a+b)>>1;if(sta(m))a=m;else b=m}p.style.fontSize=a+"px";return ok};
  l.classList.remove("stretto");if(!prova(22)){l.classList.add("stretto");prova(15)}
  if(nuovo===true)tLetto=Date.now()}
 if(sei){const h=sei.querySelector("h1"),l=sei.closest(".leggi");h.style.fontSize="";l.classList.remove("stretto");
  const sta=m=>{sei.style.fontSize=m/10+"px";return sei.scrollHeight<=sei.clientHeight};
  if(!sta(85))l.classList.add("stretto");let a=62,b=150;while(b-a>1){const m=(a+b)>>1;if(sta(m))a=m;else b=m}sta(a);
  for(let f=parseFloat(getComputedStyle(h).fontSize);h.scrollWidth>h.clientWidth&&f>20;)h.style.fontSize=(f-=2)+"px"}}
// tocca a te: il telefono vibra; dove il browser non lo permette (iPhone) lo schermo lampeggia due volte
let avvisato="";
function avvisa(B,l,chi){const id=S.turn.id+l;if(avvisato===id)return;avvisato=id;
 if(l&&S.turn.cast[B[l-1].r]?.pid===chi.pid)return; // ha appena letto la stessa persona
 if(navigator.vibrate&&!/iPhone|iPad/.test(navigator.userAgent)){navigator.vibrate([300,120,300]);return}
 const d=document.createElement("div");d.className="lampo";document.body.append(d);setTimeout(()=>d.remove(),1300)}
addEventListener("resize",misura);if(window.visualViewport)for(const e of ["resize","scroll"])visualViewport.addEventListener(e,misura);
document.addEventListener("focusout",()=>setTimeout(misura,300));
if(window.ResizeObserver)new ResizeObserver(()=>document.documentElement.style.setProperty("--hb",$("bar").offsetHeight+"px")).observe($("bar"));misura();
function coriandoli(){if(FERMO)return;const d=document.createElement("div");d.className="cor";d.innerHTML=Array.from({length:44},(_,i)=>`<i style="left:${Math.random()*100}%;background:${["#2997ff","#5e5ce6","#ffd60a","#f5f5f7"][i%4]};animation-delay:${Math.random()*.7}s;animation-duration:${2.2+Math.random()*1.6}s"></i>`).join("");document.body.append(d);setTimeout(()=>d.remove(),4800)}

// ---------- schermate ----------
const schermo=(x,top)=>`<div class="gscreen${top?" top":""}"><div class="gcenter">${x}</div></div>`;
const testata=()=>`<div class="head"><span>🎙️ In onda!</span><div><button class="plain" data-a="classifica">Classifica</button><button class="plain" data-a="menu">Invita</button></div></div>`;
const badge=t=>`<div class="gbadge">${t.icona}</div>`;
// nel TG inviato e intervistato cambiano personaggio a ogni notizia
const parte=(c,i,st)=>{const p=st&&S.turn.tipo==="tg"&&ruoloDi(i)>1?st.personaggi[ruoloDi(i)]:null;return p?{r:p.nome,chi:p.chi}:c};
const parteHtml=q=>`<span><b>${esc(q.r)}</b>${q.chi?`<small>${esc(q.chi)}</small>`:""}</span>`;
const castHtml=(on,st,k)=>`<div class="rows cast">${S.turn.cast.map((c,i)=>!attivo(i,k)?"":`<div class="r${on===i?" on":""}">${parteHtml(parte(c,i,st))}<span class="chi">${esc(c.n)}${av(c.n)}</span></div>`).join("")}</div>`;
// "Scena 3, tre ore prima. Filma..." apre una scena nuova: numero e nome diventano un titolo
const scenaHtml=x=>{const m=x.match(/^(Scena \d+), ([^.:]+)\.\s*/);return (m?`<h2 class="ciak">${esc(m[1])} · ${esc(m[2])}</h2>`:"")+`<p class="scena">🎬 ${esc(m?x.slice(m[0].length):x)}</p>`};
const coppieHtml=visti=>`<div class="rows cast">${S.turn.segs.map((id,g)=>{const x=S.turn.cast.filter(c=>c.g===g);return `<div class="r notizia trail ${!visti?"wait":x.some(c=>miei().some(p=>p.id===c.pid))?"on":""}"><span><b>${visti?esc(STORIE[id].titolo):S.turn.segs.length>1?"Trailer "+(g+1):"Il vostro trailer"}</b></span><span class="due">${visti?x.map(c=>`<span><small>${esc(c.r)}</small>${esc(c.n)}${av(c.n)}</span>`).join(""):"?"}</span></div>`}).join("")}</div>`;
const soldi=n=>Number(n).toLocaleString("it-IT",{maximumFractionDigits:2,useGrouping:"always"});
const media=m=>m.toLocaleString("it-IT",{minimumFractionDigits:1,maximumFractionDigits:1});
const nome=id=>giocatori().find(p=>p.id===id)?.n||"Qualcuno";

function vista(){
 if(!entrato&&conFoto()){const f=codice?"entra":"crea";
  return{k:"facce"+f+giocatori().map(p=>p.n),tieni:true,h:schermo(`<p class="kick">Il podcast di Natale</p><h1>${codice?"Stasera vai in onda":"Apri lo studio"}</h1><p class="lead">${codice?"Tocca la tua faccia ed entra in studio.":"Sarai in regia: fai partire i turni e inviti gli altri. Tu chi sei?"}</p>${facce(f)}<button class="plain big" data-a="scrivi">Non sono in elenco</button>${!codice&&LS.get("codice")?`<button class="plain big" data-a="riprendi">Torna all'ultima partita</button>`:""}`,1)}}
 if(!entrato)return codice?{k:"entra",h:schermo(`<div class="gbadge">🎙️</div><p class="kick">Il podcast di Natale</p><h1>Stasera vai in onda</h1><p class="lead">Scrivi il tuo nome ed entra in studio.</p><form data-f="entra"><input id="nome" maxlength="20" autocomplete="given-name" aria-label="Il tuo nome" placeholder="Il tuo nome" required><button class="big">Entra</button></form>`)}
  :{k:"crea",h:schermo(`<div class="gbadge">🎙️</div><p class="kick">Il podcast di Natale</p><h1>Apri lo studio</h1><p class="lead">Sarai in regia: fai partire i turni e inviti gli altri con un QR.</p><form data-f="crea"><input id="nome" maxlength="20" autocomplete="given-name" aria-label="Il tuo nome" placeholder="Il tuo nome" required><button class="big">Crea la partita</button></form>${LS.get("codice")?`<button class="plain big" data-a="riprendi">Torna all'ultima partita</button>`:""}`)};
 if(!S)return{k:"attesa",h:schermo(`<div class="gbadge">📡</div><h1>Cerco lo studio…</h1><p class="lead">Se non succede niente, chiedi a chi è in regia di aprire l'app sul suo telefono.</p>`)};
 const t=S.turn,T=t&&TIPI[t.tipo],R=regia(),gg=giocatori();
 if(!miei().length)return{k:"fuori",h:schermo(`<h1>Sei fuori dallo studio</h1><p class="lead">Rientra con il tuo nome.</p><form data-f="agg"><input id="nome" maxlength="20" aria-label="Il tuo nome" placeholder="Il tuo nome" required><button class="big">Rientra</button></form>`)};

 if(R&&S.num===undefined&&S.phase==="lobby")return{k:"num",h:schermo(`<p class="kick">Prima di iniziare</p><h1>In quanti giocate?</h1><p class="lead">Se siete meno dei personaggi, qualcuno ne fa più di uno.</p><div class="num">${Array.from({length:20},(_,i)=>`<button data-a="num" data-v="${i+1}">${i+1}</button>`).join("")}</div><button class="plain big" data-a="num" data-v="0">Salta</button>`,1)};
 if(S.phase==="lobby"||(!T&&!["premi","fine"].includes(S.phase))){
  const mano=S.modo==="mano";let bar="";
  if(R)bar=`<div><div class="seg"><button data-a="modo" data-v="caso" aria-pressed="${!mano}">Casuale</button><button data-a="modo" data-v="mano" aria-pressed="${mano}">Scelgo io</button></div>${mano?`<button class="big" data-a="scegli">Scegli la rubrica</button>`:`<button class="big" data-a="vai">Si va in onda</button>`}<div class="tre2"><button class="sec" data-a="dScegli" aria-label="Trova l'assassino">🕵️ Delitto</button><button class="sec" data-a="qScegli">🧠 Quiz</button><button class="sec" data-a="mScegli" aria-label="Quiz musicale">🎵 Musica</button></div>${(S.hist||[]).length+(S.casi||[]).length+(S.quizzi||[]).length?`<button class="plain big" data-a="premiazione">Premiazione finale</button>`:""}</div>`;
  return{k:"lobby"+(S.num||0)+gg.map(p=>p.id+p.n+assente(p.id))+S.modo+R+(S.hist||[]).length+"-"+(S.casi||[]).length+"-"+(S.quizzi||[]).length,bar,h:schermo(testata()+`<h1>${S.num?gg.length+" di "+Math.max(S.num,gg.length):gg.length} in studio</h1><p class="lead">${R?"Fai partire il turno quando vuoi. Dal vivo rende di più se siete almeno in 3.":"Tra poco si va in onda."}</p><div class="names">${gg.map(p=>`<span class="${p.d===dev?"me":assente(p.id)?"giu":""}">${av(p.n)}${esc(p.n)}</span>`).join("")}${Array.from({length:Math.max(0,(S.num||0)-gg.length)},()=>`<span class="lib">${av("Posto libero")}Libero</span>`).join("")}</div><button class="plain" style="margin-top:14px" data-a="agg">Aggiungi chi non ha il telefono</button>`,1)}
 }
 if(S.phase==="fine")return{k:"fine"+R,bar:R?`<div class="two"><button class="sec" data-a="nuovo">Riprendi</button><button class="big" data-a="azzera">Nuova partita</button></div>`:"",h:schermo(`<div class="gbadge">🎙️</div><h1>La diretta è finita</h1><p class="lead">Grazie a tutti e buon Natale.</p><button class="plain" style="margin-top:12px" data-a="classifica">Classifica della serata</button>`)};
 if(S.phase==="premi"&&S.premi){
  const {l,i}=S.premi,k=i>>1,p=l[k],aperta=i%2;
  if(!p)return{k:"premifine"+R,bar:R?`<div><button class="big" data-a="nuovo">Torna in studio</button></div>`:"",h:schermo(`<div class="gbadge">🏆</div><h1>I premiati della serata</h1><div class="rows cast">${l.map(x=>`<div class="r"><span><b>${esc(x.t)}</b></span><span class="chi">${esc(x.n.join(" e "))}${x.n.map(n=>av(n)).join("")}</span></div>`).join("")}</div>`,1)};
  const com=aperta&&p.com||[],c=Math.min(S.premi.c||0,com.length),cc=c?com[c-1]:null,poi=k<l.length-1?"Prossimo premio":"Tutti i premiati",resta=c<com.length;
  const bar=!R?"":resta?`<div class="two"><button class="sec" data-a="premio" data-i="${i}">${poi}</button><button class="big" data-a="commento" data-i="${i}" data-c="${c}">${c?"Prossimo commento":com.length===1?"Leggi il commento":`Leggi i ${com.length} commenti`}</button></div>`:`<div><button class="big" data-a="premio" data-i="${i}">${aperta?poi:"Apri la busta"}</button></div>`;
  if(cc)return{k:"premi"+i+"c"+c+R,bar,dopo:()=>document.querySelectorAll(".cor").forEach(e=>e.remove()),h:schermo(`<div class="fila">${p.n.map(n=>av(n,"g")).join("")}</div><p class="lead" style="margin:0">${esc(p.t)}</p><h1>${esc(p.n.join(" e "))}</h1>${p.mot?`<p class="lead">«${esc(p.mot)}»</p>`:""}<div class="commento"><p class="kick">${com.length>1?`Commento ${c} di ${com.length}`:"Un commento"}${cc.per?` per ${esc(cc.per)}`:""}${cc.r?`, nei panni di ${esc(cc.r)}`:""}</p><p class="t">${esc(cc.x)}</p><div class="firma">${av(cc.da)}<b>${esc(cc.da)}</b></div></div>`)};
  return{k:"premi"+i+R,dopo:aperta?coriandoli:null,bar,
   h:schermo(`${aperta?p.n.map(n=>av(n,"xg")).join(""):`<div class="gbadge">✉️</div>`}<p class="kick">Premio ${k+1} di ${l.length}</p>${aperta?`<p class="lead" style="margin:0 0 6px">${esc(p.t)}</p><h1 class="vince">${esc(p.n.join(" e "))}</h1>${p.mot?`<p class="mot">«${esc(p.mot)}»</p>`:""}${p.m?`<p class="lead">${media(p.m)} ★ di media</p>`:p.q?`<p class="lead">${p.q===1?"1 prezzo vinto":p.q+" prezzi vinti"}</p>`:p.qz?`<p class="lead">${p.qz===1?"1 quiz vinto":p.qz+" quiz vinti"}</p>`:p.dl?`<p class="lead">${p.dl===1?"1 delitto vinto":p.dl+" delitti vinti"}</p>`:""}${p.mot?`<p class="unit" style="font-size:13px;margin-top:14px">Motivazione inventata, con tanto affetto</p>`:""}`:`<h1>${esc(p.t)}</h1><p class="lead">E vince…</p>`}`)}
 }
 if(S.phase==="delitto")return Delitto.vista();
 if(S.phase==="quiz")return Quiz.vista();
 if(S.phase==="cast"){
  const a=anim&&anim.t===t.id?anim.n:"";
  if(a==="spin"){
   const n=C.tipi.length,k=C.tipi.findIndex(x=>x.id===t.tipo),seq=[];for(let i=0;i<34;i++)seq.push(C.tipi[(((k-31+i)%n)+n)%n]);
   return{k:"spin"+t.id,dopo:giraRullo,h:schermo(`<p class="kick">Che cosa va in onda?</p><h1>Gira la ruota…</h1><div class="reel"><ul id="rullo">${seq.map(x=>`<li><i>${x.icona}</i>${esc(x.nome)}</li>`).join("")}</ul></div>`)}
  }
  if(R)musica(t.tipo,t.id,-1); // dopo la ruota, per non svelare la rubrica
  // una sola storia: tipologia e titolo. TG e coppie ne hanno tante: i titoli sono nelle righe
  const una=t.segs.length===1,cap=`<p class="kick tipo">${esc(una?T.nome:T.gruppo)}</p><h1>${esc(una?STORIE[t.segs[0]].titolo:T.nome)}</h1>`;
  const fino=a==="ruoli"?-1:a.startsWith("nome")?+a.slice(4):99;
  return{k:"cast"+t.id+a+R,dopo:fino>=0&&fino<99?()=>giraNome(fino):null,
   bar:R&&fino===99?`<div class="two"><button class="sec" data-a="annulla">Annulla</button><button class="big" data-a="onda">In onda!</button></div>`:"",
   h:schermo(cap+`<p class="lead">${a==="ruoli"?"Ci servono:":fino===99?filmato(t)&&gg.every(p=>t.cast.some(c=>c.pid===p.id))?"Recitate tutti. Ecco le parti.":"Ecco chi va in onda.":"E in studio ci sarà…"}</p>${t.tipo==="coppie"?coppieHtml(fino===99):`<div class="rows cast">${(lungo()?conduttori():t.cast).map((c,i)=>`<div class="r ${i<fino&&fino<99?"":i>=fino?"wait":""}">${parteHtml(c)}<span class="chi" id="n${i}">${i<fino?esc(c.n)+av(c.n,"m"):"?"}</span></div>`).join("")}${lungo()?t.segs.map((id,j)=>{const due=t.cast.filter((c,i)=>!fisso(i)&&notiziaDi(i)===j);return `<div class="r notizia ${fino<99?"wait":due.some(c=>miei().some(p=>p.id===c.pid))?"on":""}"><span><b>${esc(STORIE[id].rubrica)}</b>${fino<99?"":`<small>${esc(STORIE[id].titolo)}</small>`}</span><span class="due">${fino<99?"?":due.map(c=>`<span><small>${esc(c.r)}</small>${esc(c.n)}${av(c.n)}</span>`).join("")}</span></div>`}).join(""):""}</div>`}${t.tipo==="prezzo"?`<p class="lead">Tutti gli altri indovinano il prezzo.</p>`:""}${R&&fino===99?`<button class="big sec" style="margin-top:16px" data-a="parti">Assegna le parti</button>`:""}`)}
 }
 if(S.phase==="air"){
  const B=battute(),p=punto(),l=Math.min(p.l,B.length),b=B[l],k=b?b.k:t.segs.length-(t.sigla?0:1),st=notizia(k),mie=new Set(miei().map(x=>x.id));
  const sono=t.cast.some(c=>mie.has(c.pid)),chi=b&&t.cast[b.r],libero=b&&!gg.some(q=>q.id===chi.pid),via=b&&!libero&&R&&assente(chi.pid),posto=via&&sost.t===t.id&&sost.p.includes(chi.pid),tocca=b&&(mie.has(chi.pid)||(libero&&R)||posto)&&!filmato(t);
  // prima delle battute: chi interpreta un personaggio vede la sua scheda, una per personaggio
  const nuova=b&&t.cast.findIndex((c,i)=>attivo(i,k)&&mie.has(c.pid)&&!viste().includes(kScheda(i,k)));
  if(b&&nuova>=0){
   const c=t.cast[nuova],st=notizia(c.g??k),q=parte(c,nuova,st),sch=st.personaggi[ruoloDi(nuova)]?.scheda||(q.chi?q.chi[0].toUpperCase()+q.chi.slice(1)+".":"");
   const altre=t.cast.some((x,i)=>i!==nuova&&attivo(i,k)&&mie.has(x.pid)&&!viste().includes(kScheda(i,k)));
   return{k:"sei"+t.id+k+nuova+altre+tocca+R,dopo:()=>adatta(false),leggi:true,h:`<div class="leggi sei c${ruoloDi(nuova)%7}"><div class="chisei">${av(c.n,"xl")}<p>${esc(c.n)}, tu sei…</p><h1>${esc(q.r)}</h1>${st.personaggi[ruoloDi(nuova)]?.scheda&&q.chi?`<h2>${esc(q.chi)}</h2>`:""}<div class="scheda">${esc(sch)}</div></div><footer>${tocca&&!altre?`<p class="ora">Tocca a te: ti stanno aspettando</p>`:""}<button class="big ok" data-a="visto" data-v="${esc(kScheda(nuova,k))}">${altre?"Il prossimo personaggio":tocca?"Leggi la tua battuta":"Ho capito"}</button>${R?`<div class="reg2"><span></span><button class="plain" data-a="regiaMenu">Regia</button></div>`:""}</footer></div>`}}
  // nel TG ogni notizia può avere la sua musica, sulla prima battuta
  if(R&&t.tipo==="tg"&&b&&t.segs[b.k]&&B[l-1]?.k!==b.k)musica(st.rubrica.toLowerCase(),t.id+b.k,l);
  if(tocca)avvisa(B,l,chi);
  if(filmato(t)){
   const due=t.tipo==="coppie",mio=i=>mie.has(t.cast[i].pid),gr=due?[...new Set(t.cast.filter(c=>mie.has(c.pid)).map(c=>c.g))]:[0];
   const testo=g=>`<div class="copione">${copione(g).map(q=>q.scena?`${scenaHtml(q.scena)}`:`<div class="bat${mio(q.r)?" mia":""}">${av(t.cast[q.r].n)}<div><small>${esc(t.cast[q.r].r)} · ${esc(t.cast[q.r].n)}</small><p>${esc(q.x)}</p></div></div>`).join("")}</div>`;
   const capo=g=>{const s=STORIE[t.segs[g]];return `<p class="kick">${esc(T.nome)}${s.genere?" · "+esc(s.genere):""}${s.tema?" · "+esc(s.tema):""}</p><h1>${esc(s.titolo)}</h1>`};
   const h=!gr.length?`<p class="kick">${esc(T.nome)}</p><h1>Preparate i popcorn</h1><p class="lead">Stanno provando e filmando. Alla fine si vota.</p>${coppieHtml(true)}`:
    gr.map((g,x)=>capo(g)+`<p class="lead">${sono?"Le tue battute sono in blu. ":""}Provate una volta, poi ${t.segs.length>1?"filmatevi a turno, un gruppo alla volta":"filmate con un telefono"}. Le righe con la 🎬 dicono che cosa fare.</p>`+testo(g)).join('<hr class="stacco">')+(due&&t.segs.length>1?`<h2 class="altri">Tutti i trailer</h2>${coppieHtml(true)}`:"");
   return{k:"trailer"+t.id+R+mie.size,tieni:true,bar:R?`<div><button class="big" data-a="voto">Girato! Si vota</button></div>`:"",h:schermo(h,1)}}
  if(tocca){
   const q=parte(chi,b.r,st);
   return{k:"leggi"+t.id+l+R+posto+!!(suono&&suono.l===l),dopo:adatta,leggi:true,h:`<div class="leggi script c${ruoloDi(b.r)%7}"><header>${libero?"":av(chi.n,"m")}<div><p>${libero?"Posto libero, leggi tu":posto?"Leggi tu al posto di "+esc(chi.n):esc(chi.n)+", tocca a te"}</p><h1>${esc(q.r)}</h1>${q.chi?`<small>${esc(q.chi)}</small>`:""}</div></header>${t.tipo==="tg"&&ruoloDi(b.r)<2?`<div class="titolo"><small>${esc(b.capo?.[0]||st.rubrica)}</small><b>${esc(b.capo?.[1]||st.titolo)}</b></div>`:""}<div class="testo" id="testo"><p>${esc(b.x)}</p></div><footer><div class="vprog"><i style="width:${100*l/B.length}%"></i></div>${suono&&suono.l===l?`<button class="big ok" data-a="attacca">Ferma la musica e leggo</button>`:`<button class="big ok" data-a="letto" data-l="${l}">Ho letto, avanti</button>`}${R?`<div class="reg2"><button class="plain" data-a="indietro" data-l="${l}" ${l?"":"disabled"}>Indietro</button><button class="plain" data-a="regiaMenu">Regia</button></div>`:""}</footer></div>`}}
  let h=`<p class="kick">${esc(T.nome)}${st.rubrica?" · "+esc(st.rubrica):""}</p><h1>${esc(st.titolo)}</h1>`;
  let x="",live={};
  if(b){if(via)x=`<div class="card"><h2>Il telefono di ${esc(chi.n)} non risponde</h2><p class="next">Puoi leggere tu le sue battute. Quando torna, riprende da sé.</p></div>`;x+=`<div class="card"><h2 class="fila">${av(chi.n,"m")}${libero?esc(parte(chi,b.r,st).r)+": legge la regia":esc(chi.n)+(t.cast.filter(c=>c.pid===chi.pid).length>1?" fa "+esc(parte(chi,b.r,st).r):" ha la parola")}</h2>`;
   const pros=B.slice(l+1).find(q=>mie.has(t.cast[q.r].pid));
   x+=sono&&pros?`<p class="next">${B[l+1]===pros?"Preparati, dopo tocca a te.":"Resta pronto, tra poco tocca a te."}</p>`:`<p class="next">Ascolta bene: alla fine si vota.</p>`;x+=`</div>`}
  else if(t.tipo!=="prezzo")x=`<div class="card"><h2>Applausi!</h2><p class="next">Tra poco si vota la performance.</p></div>`;
  let kk="air"+t.id+l+R+mie.size+via;
  if(t.tipo==="prezzo"){
   const g=prezzi(),tot=gg.filter(q=>q.id!==t.cast[0].pid&&(g[q.id]!=null||!assente(q.id))).length,da=miei().filter(q=>q.id!==t.cast[0].pid&&g[q.id]==null);kk+=da.map(q=>q.id);
   if(da.length)x+=`<div class="card"><h2>${mie.size>1?esc(da[0].n)+", quanto costa?":"Secondo te quanto costa?"}</h2><p class="unit">In ${esc(st.valuta)}, ${esc(st.unita)}. Vince chi si avvicina di più senza superare il prezzo.</p><form data-f="prezzo" data-p="${esc(da[0].id)}" style="margin-top:12px"><input id="prezzo" inputmode="numeric" autocomplete="off" aria-label="Prezzo in ${esc(st.valuta)}" placeholder="Scrivi il prezzo" value="${esc(bozza[da[0].id]||"")}" required><button class="big">Conferma il prezzo</button></form></div>`;
   else if(!t.cast.every(c=>mie.has(c.pid))||mie.size>1)x+=`<div class="card"><h2>Prezzo inviato</h2><p class="next">${miei().filter(q=>g[q.id]!=null).map(q=>esc(q.n)+": "+soldi(g[q.id])+" "+esc(st.valuta)).join("<br>")}</p></div>`;
   x+=`<p class="lead" id="cnt"></p>`;live.cnt=!tot?"Nessuno può indovinare: rivela pure il prezzo.":`${Object.keys(g).length} di ${tot} hanno risposto`;
  }
  h+=castHtml(b?b.r:-1,st,k)+x+`<div class="vprog"><i id="pr" style="width:${100*l/B.length}%"></i></div>`;
  const fine=!b;
  const bar=R?`<div class="two">${t.tipo==="prezzo"?`<button class="sec" data-a="avanti" data-l="${l}" ${fine?"disabled":""}>Salta</button><button class="big" data-a="rivela">Rivela il prezzo</button>`:fine?`<button class="sec" data-a="indietro" data-l="${l}">Indietro</button><button class="big" data-a="voto">Si vota!</button>`:`<button class="sec" data-a="indietro" data-l="${l}" ${l?"":"disabled"}>Indietro</button>${via?`<button class="big" data-a="leggoio" data-p="${esc(chi.pid)}">Leggo io al suo posto</button>`:`<button class="big sec" data-a="avanti" data-l="${l}">Salta questa battuta</button>`}`}</div>`:"";
  return{k:kk,bar,live,h:schermo(h)}
 }
 if(S.phase==="reveal"){
  const st=STORIE[t.segs[0]],cl=t.cl||[];
  return{k:"rev"+t.id+R,bar:R?`<div><button class="big" data-a="voto">Si vota</button></div>`:"",
   h:schermo(`<p class="kick">${esc(st.titolo)}</p><p class="lead" style="margin:0">Il prezzo vero è</p><div class="price">${soldi(st.prezzo)} ${esc(st.valuta)}</div><p class="unit">${esc(st.unita)}</p>${t.win?.length?`<div class="card">${t.win.map(x=>av(nome(x),"g")).join("")}<h2>${t.win.length>1?"Vincono":"Vince"} ${t.win.map(nome).map(esc).join(" e ")}!</h2><p class="next">${cl.every(c=>c.over)?"Avete superato tutti il prezzo: vince chi ha sbagliato di meno.":"Il più vicino senza superare il prezzo."}</p></div>`:""}<div class="rows">${cl.map(c=>`<div class="r${t.win.includes(c.id)?" on":""}">${av(nome(c.id))}<span><b>${esc(nome(c.id))}</b>${c.over?"<small>Ha superato il prezzo</small>":""}</span><span>${soldi(c.v)}</span></div>`).join("")||`<div class="r"><span>Nessuno ha risposto</span></div>`}</div>`)}
 }
 if(S.phase==="vote"){
  const {chi}=conta(),vv=votanti(),da=miei().find(p=>vv.some(v=>v.id===p.id)&&!chi.has(p.id)&&!(io.v?.t===t.id&&io.v.v[p.id]));
  let x,mioB="";
  if(da){const vv=voci().filter(([c])=>vota(da.id,c));const mio=voti[da.id]||{};
   x=`<p class="kick">${miei().length>1?"Adesso vota "+esc(da.n)+", poi passate il telefono":"Il pubblico vota"}</p><h1>Com'è andata?</h1><p class="lead" style="margin-top:6px">Le stelle sono segrete. I commenti no: si leggono a tutti alla premiazione, con la tua firma.</p>${vv.map(([c,i])=>`<div class="card"><div class="fila">${av(c.n,"m")}<div><h2>${esc(c.n)}</h2><p class="unit">${esc(c.r)}${dove(c,i)?" · "+esc(dove(c,i)):""}</p></div></div><div class="stars">${[1,2,3,4,5].map(n=>`<button data-a="stella" data-p="${esc(da.id)}" data-i="${i}" data-n="${n}" class="${(mio[i]||0)>=n?"y":""}" aria-label="${n} stelle su 5 a ${esc(c.n)}" aria-pressed="${mio[i]===n}">★</button>`).join("")}</div><input class="nota" id="nota${i}" data-p="${esc(da.id)}" data-i="${i}" maxlength="140" enterkeyhint="done" autocomplete="off" aria-label="Commento per ${esc(c.n)}, facoltativo" placeholder="Commento (facoltativo)" value="${esc(note[da.id]?.[i]||"")}"></div>`).join("")}`;mioB=`<button class="big" data-a="invia" data-p="${esc(da.id)}" ${vv.every(([,i])=>mio[i])?"":"disabled"}>Invia il voto</button>`}
  else x=`<div class="gbadge">⭐️</div><h1>${miei().some(p=>vv.some(v=>v.id===p.id))?"Voto inviato":"Ti stanno votando"}</h1><p class="lead">Aspettiamo gli altri.</p>`;
  return{k:"vote"+t.id+(da?da.id:"ok")+R,tieni:true,mio:mioB,live:{cnt:!vv.length&&!chi.size?"Nessun voto da aspettare.":`${chi.size} di ${new Set([...chi,...vv.map(q=>q.id)]).size} hanno votato`},bar:R?`<div><button class="big ${vv.some(q=>!chi.has(q.id))?"sec":""}" data-a="chiudi" id="chiudi">Mostra i voti</button></div>`:"",h:schermo(x+`<p class="lead" id="cnt"></p>`,!!da)}
 }
 if(S.phase==="results"){
  const h=(S.hist||[]).find(q=>q.id===t.id)||{cast:[]};const top=Math.max(...h.cast.map(c=>c.m));
  return{k:"res"+t.id+R,bar:R?`<div><button class="big" data-a="nuovo">Nuovo turno</button></div>`:"",
   h:schermo(`<div class="gbadge">🏆</div><p class="kick">${esc(T.nome)}</p><h1>I voti del pubblico</h1><div class="rows cast">${h.cast.map(c=>`<div class="r${c.k&&c.m===top?" on":""}">${av(c.n)}<span><b>${esc(c.n)}</b><small>${esc(c.r)}</small></span><span>${c.k?media(c.m)+" ★":"Nessun voto"}</span></div>`).join("")}</div><button class="plain" style="margin-top:12px" data-a="classifica">Classifica della serata</button>`)}
 }
 return{k:"?",h:schermo("<h1>Un attimo…</h1>")};
}
let kPrima=null,barPrima=null;
function disegna(){
 Delitto.passaggio();const v=vista();if(S?.turn?.v&&["cast","air"].includes(S.phase))v.k+="v"+S.turn.v;fermaMusica();doveSuona();
 if(v.k!==kPrima){const y=scrollY,stesso=v.tieni&&String(kPrima).slice(0,12)===v.k.slice(0,12);kPrima=v.k;$("app").innerHTML=v.h;scrollTo(0,stesso?y:0);v.dopo&&v.dopo()}
 for(const i in v.live||{}){const e=$(i);if(e)e.textContent=v.live[i]}
 $("app").classList.toggle("pieno",!!v.leggi);const mr=!!(!v.leggi&&entrato&&regia()&&miei().length&&v.k!=="num");$("hm").hidden=!mr;document.body.classList.toggle("reg",mr);
 const rm=regiaMuta()&&miei().length>0;if(rm===$("via").hidden){$("via").hidden=!rm;$("via").innerHTML=rm?`<button data-a="subentra">La regia non risponde. Prendila tu</button>`:"";document.body.classList.toggle("avviso",rm)}
 Dj.segui(Quiz.brano());
 const b=(v.mio?`<div>${v.mio}</div>`:"")+(v.bar||""); // sopra il bottone di chi gioca, sotto i comandi della regia
 if(b!==barPrima){barPrima=b;$("bar").innerHTML=b;$("bar").hidden=!b;document.body.classList.toggle("hasbar",!!b)}
}

// ---------- pannelli ----------
function apriSheet(t,h){$("shT").textContent=t;$("shB").innerHTML=h;if(!$("sheet").open)$("sheet").showModal()}
$("shX").onclick=()=>$("sheet").close();
$("sheet").onclick=e=>{if(e.target===$("sheet"))$("sheet").close()};
const url=()=>location.origin+location.pathname+location.search+ancora();
function menu(){
 const q=qrcode(0,"M");q.addData(url());q.make();const R=regia();
 apriSheet("Invita",`<div class="qr">${q.createSvgTag({cellSize:6,margin:0,scalable:true})}</div><p class="link">Inquadra il codice con la fotocamera</p><button class="big" data-a="copia">Copia il link</button>
 <h2>In studio</h2><div class="rows">${giocatori().map(p=>`<div class="r">${av(p.n)}<span><b>${esc(p.n)}</b></span><span>${R||p.d===dev?`<button class="plain" data-a="togli" data-p="${esc(p.id)}">Togli</button>`:""}</span></div>`).join("")}</div>
 <button class="big sec" data-a="agg">Aggiungi chi non ha il telefono</button>
 <p class="link" style="margin-top:12px">Collegamento: ${rete?"attivo ("+rete+" di "+Rete.totale+")":"assente, controlla internet"}</p><h2>Regia</h2>${R?`<p class="unit">La regia è su questo telefono.</p>${S.phase==="lobby"?`<button class="big sec" data-a="quanti">Cambia il numero di giocatori</button>`:""}<button class="big sec" data-a="regiaMenu">Apri il menu della regia</button>`:`<p class="unit">Se il telefono della regia si spegne, puoi continuare tu.</p><button class="big sec" data-a="regia">Prendi la regia</button>`}`)}
function menuRegia(){
 if(!regia())return;const giro=S.turn&&!["lobby","premi","fine"].includes(S.phase),T=giro&&TIPI[S.turn.tipo],V=(a,t,c="sec")=>`<button class="big ${c}" data-a="${a}">${t}</button>`;
 apriSheet("Regia",(giro?`<h2>Turno in corso: ${esc(T.nome)}</h2>${assegnabile()?V("parti","Assegna le parti"):""}${V("scegli","Cambia rubrica")}${["delitto","quiz"].includes(S.phase)?"":V("rifai","Ricomincia questo turno")}${V("salta","Salta il turno")}${SUONI[S.turn.tipo]?V("sigla",!suono?"Suona la sigla":"Ferma la musica"):""}`
  :`<h2>Prossimo turno</h2>${V("scegli","Scegli la rubrica")}${V("sorteggia","Sorteggia la rubrica")}`)
 +`<h2>Giocatori</h2>${V("menu","Invita, aggiungi o togli")}${giro?"":V("quanti","Cambia il numero di giocatori")}
 ${Object.keys(SUONI).length?`<h2>Sigle</h2>${V("dovesuona",S.musica==="regia"?"Suonano solo qui: passa a tutti i telefoni":"Suonano su tutti i telefoni: passa solo a questo")}`:""}
 <h2>TV</h2>${V("tv",Tv.viva()?"La TV è collegata":"Mostra il quiz in TV")}
 <h2>Partita</h2>${V("classifica","Classifica")}${(S.hist||[]).length+(S.casi||[]).length+(S.quizzi||[]).length&&S.phase!=="premi"?V("premiazione","Vai alla premiazione"):""}${S.phase==="fine"?V("nuovo","Riprendi la partita"):V("termina","Termina la partita")}${V("azzera","Nuova partita da zero")}`)}
// ---------- parti assegnate a mano ----------
const etichetta=(c,i)=>{const t=S.turn,d=t.tipo==="tg"&&!fisso(i)?STORIE[t.segs[notiziaDi(i)]].rubrica:t.tipo==="coppie"&&t.segs.length>1?STORIE[t.segs[c.g]].titolo:"";return {r:c.r,chi:d||(t.tipo==="tg"?"":c.chi)}};
const cambiaCast=cast=>salvaS({turn:{...S.turn,cast,v:(S.turn.v||0)+1}});
const daAggiungere=()=>S.turn.tipo!=="trailer"?[]:STORIE[S.turn.segs[0]].personaggi.map((p,i)=>({...p,i})).filter(p=>!S.turn.cast.some(c=>c.i===p.i));
const assegnabile=()=>regia()&&["cast","air"].includes(S.phase)&&S.turn;
function parti(){if(!assegnabile())return;const agg=daAggiungere();
 apriSheet("Le parti",`<p class="unit">Tocca una parte per scegliere chi la fa.</p><div class="rows assegna">${S.turn.cast.map((c,i)=>`<button class="r" data-a="parte" data-i="${i}">${parteHtml(etichetta(c,i))}<span class="chi">${esc(c.n)}${av(c.n)}</span></button>`).join("")}</div>
 ${agg.length?`<h2>Personaggi in più</h2><p class="unit">Facoltativi. Può farli anche chi ha già una parte.</p><div class="rows assegna">${agg.map(p=>`<button class="r" data-a="parte" data-p="${p.i}">${parteHtml({r:p.nome,chi:p.chi})}<span class="chi">Aggiungi</span></button>`).join("")}</div>`:""}
 ${S.phase==="cast"?`<button class="big sec" data-a="risorteggia">Sorteggia di nuovo</button>`:""}`)}
function scegliParte(i,p){if(!assegnabile())return;const t=S.turn,c=i==null?null:t.cast[i],x=c?etichetta(c,i):{r:STORIE[t.segs[0]].personaggi[p].nome},a=c?`data-i="${i}"`:`data-p="${p}"`;
 // un personaggio in più si può togliere; quelli di base no
 const base=t.tipo==="trailer"&&Math.min(...STORIE[t.segs[0]].personaggi.map(q=>q.min||0)),via=c&&t.tipo==="trailer"&&STORIE[t.segs[0]].personaggi[c.i].min>base;
 apriSheet(x.r,`${x.chi?`<p class="unit">${esc(x.chi)}</p>`:""}<h2>Chi fa questa parte?</h2><div class="rows assegna">${giocatori().map(g=>{const sue=t.cast.filter(q=>q.pid===g.id),suo=c?.pid===g.id;
  return `<button class="r${suo?" on":""}" data-a="assegna" ${a} data-g="${esc(g.id)}">${av(g.n)}<span><b>${esc(g.n)}</b><small>${sue.length?"Ora: "+esc([...new Set(sue.map(q=>q.r))].join(", ")):"Senza parte"}</small></span><span>${suo?"✓":scambio(i,g.id)>=0?"Scambia":""}</span></button>`}).join("")}</div>${via?`<button class="big sec" data-a="togliparte" data-i="${i}">Togli questo personaggio</button>`:""}<button class="plain big" data-a="parti">Tutte le parti</button>`)}
// nessuno resta senza parte: se chi lascia la parte non ne ha altre, prende quella di chi arriva
function scambio(i,g){if(i==null)return -1;const l=S.turn.cast,c=l[i];if(!c.pid||c.pid===g||l.some((x,j)=>j!==i&&x.pid===c.pid))return -1;return l.findLastIndex(x=>x.pid===g)}
function assegna(i,p,g){if(!assegnabile())return;const q=giocatori().find(x=>x.id===g);if(!q)return;const l=S.turn.cast.map(c=>({...c}));
 if(i==null){if(l.some(c=>c.i===p))return;const x=STORIE[S.turn.segs[0]].personaggi[p];l.push({i:p,r:x.nome,chi:x.chi||"",cat:PREMI[x.categoria]?x.categoria:"non protagonista",pid:q.id,n:q.n})}
 else{const j=scambio(i,g),c=l[i];if(j>=0){l[j].pid=c.pid;l[j].n=c.n}c.pid=q.id;c.n=q.n}
 cambiaCast(l);parti()}
function classifica(){
 const bl=(t,l)=>`<h2>${t}</h2>${l.length?`<div class="rows">${l.map((x,i)=>`<div class="r${i?"":" on"}">${av(x.n)}<span><b>${esc(x.n)}</b><small>${x.t===1?"1 volta":x.t+" volte"} in onda</small></span><span>${media(x.m)} ★</span></div>`).join("")}</div>`:`<p class="unit">Ancora nessun voto.</p>`}`;
 apriSheet("Classifica",(Object.entries(PREMI).map(([k,t])=>[t,podio(c=>c.cat===k)]).filter(x=>x[1].length).map(x=>bl(...x)).join("")||`<p class="unit">Ancora nessun voto.</p>`))}
function scegli(){
 const g={};C.tipi.forEach(t=>(g[t.gruppo]=g[t.gruppo]||[]).push(t));
 apriSheet("Scegli la rubrica",Object.entries(g).map(([n,l])=>`<h2>${esc(n)}</h2><div class="tipi">${l.map(t=>`<button data-a="tipo" data-v="${t.id}"><i>${t.icona}</i><span>${esc(t.nome)}${disponibile(t)?"":"<br><small>già andata in onda</small>"}</span></button>`).join("")}</div>`).join("")+`<h2>Gioco di gruppo</h2><div class="tipi"><button data-a="dScegli"><i>🕵️</i><span>Trova l'assassino</span></button><button data-a="qScegli"><i>🧠</i><span>Quiz di cultura generale</span></button><button data-a="mScegli"><i>🎵</i><span>Quiz musicale</span></button></div>`)}

function scegliTema(t,l){
 // un tema con un solo trailer si presenta con il titolo
 const nome=x=>{const [a,b]=storie(t,x);return b?TEMI[x][1]:esc(a.titolo)+`<br><small>${TEMI[x][1]}${a.max?", da "+Math.min(...a.personaggi.map(p=>p.min||0))+" a "+a.max+" persone":""}</small>`};
 const usato=x=>libere(t,x).length?"":"<br><small>già andato in onda</small>";
 apriSheet(TIPI[t].nome,`<h2>Che tema?</h2><div class="tipi"><button data-a="tipo" data-v="${t}" data-t=""><i>🎲</i><span>A sorpresa</span></button>${l.map(x=>`<button data-a="tipo" data-v="${t}" data-t="${x}"><i>${TEMI[x][0]}</i><span>${nome(x)}${usato(x)}</span></button>`).join("")}</div><button class="plain big" data-a="scegli">Altre rubriche</button>`)}
// schede già lette su questo telefono; nel TG l'intervistato cambia a ogni notizia
const kScheda=(i,k)=>i+"-"+(!lungo()&&S.turn.tipo==="tg"&&i?k:0);
const viste=()=>{const v=LS.get("viste")||vMem;return v.t===S.turn.id?v.l:[]};let vMem={};
// ---------- azioni ----------
const pulito=s=>s.trim().replace(/\s+/g," ").slice(0,20);
const occupato=n=>giocatori().some(p=>p.n.toLowerCase()===n.toLowerCase());
function aggiungi(n){n=pulito(n);if(!n)return false;if(occupato(n)){toast("C'è già "+n+": aggiungi un'iniziale");return false}
 io=io||{d:dev,ps:[]};io.ps=[...io.ps.filter(p=>!(S?.kick||[]).includes(p.id)),{id:rid(8),n}];entrato=true;salvaIo();sveglia();return true}
async function entra(f,n){
 if(f==="crea"){if(!pulito(n))return;codice=rid(12);await collega();S={rev:1,host:dev,phase:"lobby",modo:"caso",used:LS.get("usate")||[],hist:[],played:{},kick:[]};LS.set("s-"+codice,S);Rete.manda("stato",S);aggiungi(n)}
 else if(aggiungi(n)&&f==="agg"){$("sheet").close();toast(pulito(n)+" è in studio")}}
let wl=null;async function sveglia(){try{if(!wl||wl.released)wl=await navigator.wakeLock?.request("screen")}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&entrato)sveglia()});
document.addEventListener("submit",async e=>{e.preventDefault();const f=e.target.dataset.f,i=e.target.querySelector("input");
 if(f==="crea"||f==="entra"||f==="agg")entra(f,i.value);
 else if(f==="prezzo"){const v=+i.value.replace(/[^\d]/g,"");if(!v)return toast("Scrivi un numero");const g=io.g?.t===S.turn.id?io.g.v:{};io.g={t:S.turn.id,v:{...g,[e.target.dataset.p]:v}};salvaIo()}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList?.contains("nota"))e.target.blur()});
document.addEventListener("input",e=>{if(e.target.classList.contains("nota")){const d=e.target.dataset;(note[d.p]=note[d.p]||{})[d.i]=e.target.value}
 if(e.target.id==="prezzo"){const n=e.target.value.replace(/\D/g,"").slice(0,12);e.target.value=n?Number(n).toLocaleString("it-IT",{useGrouping:"always"}):"";bozza[e.target.form.dataset.p]=e.target.value}});
const chiedi=(b,t)=>{if(b.dataset.ok)return false;b.dataset.ok=1;b.textContent=t;return true};
const prendiRegia=()=>{salvaS({host:dev,e:(S.e||0)+1});toast("Ora la regia è tua")};
const A={
 subentra:b=>{if(chiedi(b,"Tocca ancora per prendere la regia"))return;prendiRegia()},
 vai:()=>vai(),scegli,tipo:b=>{const t=b.dataset.v,l=temi(t);if(l.length>1&&b.dataset.t==null)return scegliTema(t,l);$("sheet").close();vai(t,b.dataset.t)},modo:b=>salvaS({modo:b.dataset.v}),
 annulla:()=>salvaS({phase:"lobby"}),onda:()=>salvaS({phase:"air"}),sigla:()=>{$("sheet").close();if(!suono)suona(S.turn.tipo,S.phase==="cast"?-1:punto().l);else zitti()},attacca:()=>zitti(),
 dovesuona:()=>{cambiaDove();menuRegia()},
 visto:b=>{vMem={t:S.turn.id,l:[...viste(),b.dataset.v]};LS.set("viste",vMem);tLetto=Date.now();disegna()},
 leggoio:b=>{sost={t:S.turn.id,p:[...(sost.t===S.turn.id?sost.p:[]),b.dataset.p]};disegna()},
 letto:b=>{if(Date.now()-tLetto>350)muovi(+b.dataset.l,1)}, // un doppio tocco non salta la battuta dopo
 avanti:b=>muovi(+b.dataset.l,1),indietro:b=>muovi(+b.dataset.l,-1),
 rivela:()=>{const cl=classificaPrezzo(),m=cl[0];salvaS({phase:"reveal",turn:{...S.turn,cl,win:m?cl.filter(c=>c.v===m.v).map(c=>c.id):[]}})},
 voto:()=>salvaS({phase:"vote",...segnaTurno()}),chiudi:()=>chiudiVoto(),nuovo:()=>{$("sheet").open&&$("sheet").close();salvaS({phase:"lobby"})},
 premiazione:b=>{if(chiedi(b,"Tocca ancora: iniziano i premi"))return;$("sheet").close();salvaS({phase:"premi",premi:{l:preparaPremi(),i:0}})},
 regiaMenu:menuRegia,parti,
 parte:b=>scegliParte(b.dataset.i==null?null:+b.dataset.i,+b.dataset.p),
 assegna:b=>assegna(b.dataset.i==null?null:+b.dataset.i,+b.dataset.p,b.dataset.g),
 togliparte:b=>{cambiaCast(S.turn.cast.filter((c,i)=>i!==+b.dataset.i));parti()},
 risorteggia:()=>{cambiaCast(scegliCast(S.turn.tipo,S.turn.segs));parti()},
 rifai:b=>{if(chiedi(b,"Tocca ancora: si riparte da capo"))return;const t=S.turn;$("sheet").close();
  salvaS({phase:"air",hist:(S.hist||[]).filter(h=>h.id!==t.id),turn:{id:rid(8),ts:Date.now(),caso:false,tipo:t.tipo,segs:t.segs,cast:t.cast,quanti:t.quanti||0,...(t.sigla?{sigla:t.sigla}:{}),conta:!!t.conta}});nuovoTurno();disegna()},
 salta:b=>{if(chiedi(b,"Tocca ancora per saltarlo"))return;$("sheet").close();salvaS({phase:"lobby"})},
 sorteggia:()=>{$("sheet").close();vai()},
 termina:b=>{if(chiedi(b,"Tocca ancora per terminare"))return;$("sheet").close();salvaS({phase:"fine"})},
 premio:b=>{if(S.premi.i===+b.dataset.i)salvaS({premi:{...S.premi,i:S.premi.i+1,c:0}})},
 commento:b=>{if(S.premi.i===+b.dataset.i&&(S.premi.c||0)===+b.dataset.c)salvaS({premi:{...S.premi,c:+b.dataset.c+1}})},
 // aggiorna solo le stelle toccate: la schermata non si ridisegna e chi sta scrivendo non perde il testo
 stella:b=>{const p=b.dataset.p,n=+b.dataset.n;voti[p]={...(voti[p]||{}),[b.dataset.i]:n};
  for(const x of b.parentNode.children){x.classList.toggle("y",+x.dataset.n<=n);x.setAttribute("aria-pressed",+x.dataset.n===n)}
  const inv=document.querySelector("[data-a=invia]");if(inv)inv.disabled=[...document.querySelectorAll(".stars")].some(g=>!g.querySelector(".y"))},
 invia:b=>{const p=b.dataset.p,v=io.v?.t===S.turn.id?io.v.v:{};io.v={t:S.turn.id,v:{...v,[p]:voti[p]}};
  const t=S.turn,ok=new Set([t.id,...(S.hist||[]).map(h=>h.id)]),io_=(io.com||[]).filter(c=>ok.has(c.t));
  for(const [i,x] of Object.entries(note[p]||{})){const c=t.cast[i],y=x.trim().replace(/\s+/g," ").slice(0,140);if(y&&vota(p,c))io_.push({t:t.id,a:c.pid,cat:c.cat,r:c.r,x:y,da:nome(p)})}
  io.com=io_;salvaIo()},
 num:b=>{const primo=!(S.hist||[]).length&&S.num===undefined;salvaS({num:+b.dataset.v});$("sheet").open&&$("sheet").close();if(primo&&+b.dataset.v!==1)menu()},
 quanti:()=>{$("sheet").close();S.num=undefined;disegna()},
 menu,classifica,sono:b=>entra(b.dataset.f,bello(b.dataset.n)),scrivi:()=>{scrivi=true;disegna()},
 riprendi:async()=>{codice=LS.get("codice");await collega();disegna()},
 agg:()=>{apriSheet("Aggiungi",`<p class="unit">Giocherà da questo telefono: quando tocca a lui, passaglielo.</p>${Object.keys(FOTO).length?facce("agg")+`<p class="unit">Oppure scrivi un altro nome.</p>`:""}<form data-f="agg"><input id="nome2" maxlength="20" aria-label="Nome" placeholder="Nome" required><button class="big">Aggiungi</button></form>`)},
 copia:async()=>{try{await navigator.clipboard.writeText(url());toast("Link copiato")}catch(e){toast("Tieni premuto l'indirizzo in alto per copiarlo")}},
 togli:b=>{const p=b.dataset.p;if(regia())salvaS({kick:[...(S.kick||[]),p]});else{io.ps=io.ps.filter(x=>x.id!==p);salvaIo()}menu()},
 azzera:b=>{if(chiedi(b,"Tocca ancora: voti azzerati"))return;salvaS({hist:[],casi:[],quizzi:[],played:{},np:{},ult:[],phase:"lobby"});$("sheet").close();toast("Si riparte da zero")},
 regia:b=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Tocca ancora per confermare";return}prendiRegia();$("sheet").close()}
};
Object.assign(A,Delitto.azioni,Quiz.azioni,Dj.azioni,Tv.azioni);
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b&&A[b.dataset.a])A[b.dataset.a](b)});
addEventListener("hashchange",()=>{const h=pezzi()[0];if(h&&h!==codice)location.reload()});
caricaFoto();caricaSuoni();
if(codice)collega().then(disegna);
disegna();
