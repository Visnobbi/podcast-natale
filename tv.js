// LA TV: come la regia ci manda la pagina tv.html. La pagina si apre direttamente sul Chromecast e riceve la partita
// da sola, come un telefono in più: non è una copia dello schermo, quindi non ne ha il ritardo.
// Per aprire una pagina sul Chromecast serve un'app per TV già registrata: usiamo DashCast (pubblica e aperta).
// DashCast vede solo l'indirizzo con un codice usa e getta. Partita e chiave delle foto passano dopo, cifrate con
// una chiave che la pagina della TV crea sul momento (ECDH): né DashCast né i server possono leggerle.
"use strict";
const Tv=(()=>{
 const APP="84912283",NS="urn:x-cast:com.madmod.dashcast";
 let ultimo=0,sess=null,api="",canale=null,stato="",timer=0;
 const viva=()=>Date.now()-ultimo<35*SEC;
 function battito(o,vivo){const era=viva();ultimo=Math.max(ultimo,vivo?Date.now():Math.min(Date.now(),+o.ora||0));if(!era&&viva()){clearTimeout(timer);stato="";rinfresca();if(vivo&&regia())toast("La TV è collegata")}}
 const aperto=()=>$("sheet").open&&$("shT").textContent==="TV",rinfresca=()=>{if(aperto())pannello()};
 // ---------- Chromecast ----------
 function carica(){
  if(api)return;api="attesa";
  window.__onGCastApiAvailable=ok=>{if(!ok){api="no";return rinfresca()}const c=chrome.cast;
   c.initialize(new c.ApiConfig(new c.SessionRequest(APP),s=>{sess=s},()=>{}),()=>{api="ok";rinfresca()},()=>{api="no";rinfresca()})};
  const s=document.createElement("script");s.src="https://www.gstatic.com/cv/js/sender/v1/cast_sender.js";s.onerror=()=>{api="no";rinfresca()};document.head.append(s);
  setTimeout(()=>{if(api==="attesa"){api="no";rinfresca()}},8000)}
 const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),pagina=()=>{const u=new URL("tv.html",location.href);u.search=location.search;if(BUILD)u.searchParams.set("v",BUILD);return u};
 // canale usa e getta: la TV manda la sua chiave pubblica, la regia risponde con la partita cifrata per lei
 async function invito(){
  const cod=rid(20);canale=creaRete();
  await canale.apri("tv|"+cod,async(t,o)=>{if(t!=="chiave"||!o.k)return;
   const kp=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},false,["deriveKey"]),pub=await crypto.subtle.importKey("jwk",o.k,{name:"ECDH",namedCurve:"P-256"},false,[]);
   const k=await crypto.subtle.deriveKey({name:"ECDH",public:pub},kp.privateKey,{name:"AES-GCM",length:256},false,["encrypt"]),iv=crypto.getRandomValues(new Uint8Array(12));
   canale.manda("dati",{per:o.k.x,k:await crypto.subtle.exportKey("jwk",kp.publicKey),iv:b64(iv),x:b64(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(JSON.stringify({c:codice,f:CHIAVE}))))})});
  const u=pagina();u.hash="t."+cod;return u.href}
 function errore(m){clearTimeout(timer);stato=m;rinfresca()}
 function trasmetti(){
  const c=chrome.cast,chiediTv=()=>c.requestSession(async s=>{sess=s;stato="Apro la pagina sulla TV…";rinfresca();
    const u=await invito();clearTimeout(timer);timer=setTimeout(()=>{if(!viva())errore("La TV non risponde. Riprova, oppure usa il link qui sotto da un computer.")},30000);
    // appena apre la pagina, DashCast si chiude senza rispondere: un errore qui non vuol dire niente. Vale il battito della TV
    s.sendMessage(NS,{url:u,force:true,reload:false,reload_time:0},()=>{},()=>{})},
   e=>errore(e&&e.code==="cancel"?"":e&&e.code==="receiver_unavailable"?"Non trovo nessun Chromecast. Telefono e TV devono stare sullo stesso Wi-Fi.":"Collegamento non riuscito. Riprova."));
  if(sess&&sess.status!=="stopped"){const s=sess;sess=null;s.stop(chiediTv,chiediTv)}else chiediTv()}
 // ---------- pannello ----------
 const link=()=>{const u=pagina();u.hash=ancora().slice(1);return u.href};
 function pannello(){
  carica();const v=viva();
  apriSheet("TV",`<h2>${v?"La TV è collegata":"Domande in TV"}</h2><p class="unit">In TV si vedono la domanda, le risposte possibili e chi ha già risposto. Mai che cosa ha scelto.</p>
  ${stato?`<div class="card" role="status"><p>${esc(stato)}</p></div>`:""}
  ${api==="ok"?`<button class="big ${v?"sec":""}" data-a="tvCast">${v?"Riavvia sul Chromecast":"Trasmetti con Chromecast"}</button>${sess?`<button class="big sec" data-a="tvStop">Stacca il Chromecast</button>`:""}`:api==="no"?`<div class="card"><p>Per usare il Chromecast apri questa pagina con Chrome.</p></div>`:`<button class="big" disabled>Cerco il Chromecast…</button>`}
  <h2>Senza Chromecast</h2><p class="unit">Apri questo link su un computer attaccato alla TV, o nel browser della TV.</p><button class="big sec" data-a="tvLink">Copia il link per la TV</button>`)}
 const azioni={tv:pannello,tvCast:trasmetti,
  tvStop:()=>{const s=sess;sess=null;s&&s.stop(()=>{},()=>{});ultimo=0;stato="";rinfresca()},
  tvLink:async()=>{try{await navigator.clipboard.writeText(link());toast("Link per la TV copiato")}catch(e){toast("Copia non riuscita")}}};
 return {viva,battito,azioni,invito,carica,link};
})();
