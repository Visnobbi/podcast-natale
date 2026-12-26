// IL DJ DEL QUIZ MUSICALE: il lettore di YouTube sul telefono della regia. Le domande con i video stanno in brani.js.
// Regole di YouTube: il lettore resta visibile, almeno 200x200, e non si copre. Per questo la musica non passa dalla TV:
// il titolo del video svelerebbe la risposta.
"use strict";
const Dj=(()=>{
 let api=null,pl=null,pronto=false,cur=null,fine=0,vel=1,avvio=false,richiesta=0,caricato="";
 // ogni domanda ha più video: se uno è stato tolto o non si può usare fuori da YouTube, si passa al successivo
 const video=()=>cur?.d.yt[cur.i],durata=()=>cur.d.s*cur.d.vel;
 const dice=(h="")=>{const e=$("djm");if(e)e.innerHTML=h};
 const link=()=>`https://www.youtube.com/watch?v=${cur.d.yt[0]}&t=${cur.d.da}s`;
 function monta(){
  // il sito non manda il referrer, ma senza YouTube rifiuta il video (errore 153): qui passa solo l'indirizzo del sito, mai il codice partita
  $("dj").innerHTML=`<iframe id="ytf" title="Lettore di YouTube" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" src="https://www.youtube.com/embed/${video()}?enablejsapi=1&playsinline=1&rel=0&start=${cur.d.da}&origin=${encodeURIComponent(location.origin)}"></iframe><p id="djm" role="status">Preparo il lettore…</p>`;
  caricato=video();
  if(!api)api=new Promise((ok,no)=>{window.onYouTubeIframeAPIReady=ok;const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=()=>{api=null;no()};document.head.append(s)});
  api.then(()=>{if(!$("ytf"))return;pl=new YT.Player("ytf",{events:{onReady:()=>{pronto=true;dice();if(avvio)suona(cur.d.da,durata());else prepara()},onStateChange:stato,onError:errore}})},()=>dice("YouTube non risponde. Controlla internet, poi tocca «Ascolta»."))}
 function prepara(){if(!pronto||!cur||caricato===video())return;caricato=video();pl.cueVideoById({videoId:video(),startSeconds:cur.d.da})}
 // "quanto" in secondi di video; senza, la canzone va avanti da sola. da = null: riprende da dov'è
 function suona(da,quanto,v=cur.d.vel){
  if(!pronto){avvio=true;if(!$("ytf")||!api)monta();return}
  avvio=false;vel=v;fine=quanto?(da??pl.getCurrentTime())+quanto:1/0;const r=richiesta=Date.now();dice();
  if(da==null&&caricato===video())pl.playVideo();
  else if(caricato===video()){pl.seekTo(da,true);pl.playVideo()}
  else{caricato=video();pl.loadVideoById({videoId:video(),startSeconds:da??cur.d.da})}
  if(pl.getPlaybackRate()!==vel)pl.setPlaybackRate(vel);
  setTimeout(()=>{if(richiesta===r&&![1,3].includes(pl.getPlayerState()))dice("Se non parte, tocca il video. Se c'è la pubblicità, aspetta che finisca.")},3500)}
 function stato(e){if(e.data!==1)return;dice();if(pl.getPlaybackRate()!==vel)pl.setPlaybackRate(vel)} // un video nuovo riparte sempre a velocità normale
 function ferma(){richiesta=0;avvio=false;fine=0;if(pronto)pl.pauseVideo()}
 function errore(e){
  if(!cur)return;const suonava=richiesta||avvio;
  if([2,5,100,101,150].includes(e.data)&&cur.i<cur.d.yt.length-1){cur.i++;if(suonava)suona(cur.d.da,fine===1/0?0:durata(),vel);else prepara();return}
  richiesta=0;dice(`Questo video non si apre qui. <a href="${link()}" target="_blank" rel="noopener">Aprilo su YouTube</a> oppure salta la domanda.`)}
 setInterval(()=>{if(pronto&&fine>0&&fine<1/0&&pl.getPlayerState()===1&&pl.getCurrentTime()>=fine){fine=0;richiesta=0;pl.pauseVideo()}},100);
 // chiamata a ogni disegno della schermata: b = domanda in corso, null se il quiz musicale non c'è
 let auto=false,svelata=false;
 function segui(b){
  document.body.classList.toggle("condj",!!b);$("dj").hidden=!b;
  if(!b){if(cur){ferma();cur=null;pl=null;pronto=false;caricato="";$("dj").innerHTML=""}return}
  if(cur?.k!==b.k){if(cur)ferma();cur={k:b.k,d:b.d,i:0};svelata=b.sv;if(!$("ytf"))monta();else prepara();dice()}
  if(b.sv&&!svelata){svelata=true;ferma()}
  // la musica parte da sola solo subito dopo un tocco della regia: altrimenti il browser la blocca
  if(auto&&b.via){auto=false;if(b.d.s&&!b.sv)suona(b.d.da,durata())}}
 const tasti=(d,sv)=>sv?`<div class="djt due"><button data-a="djCanta">▶ Cantiamola</button><button class="sec" data-a="djStop">Stop</button></div>`
  :d.s?`<div class="djt"><button data-a="djAscolta">▶ Ascolta</button><button class="sec" data-a="djAncora" aria-label="Altri 5 secondi">+5 s</button><button class="sec" data-a="djStop">Stop</button></div>`
  :`<p class="unit" style="margin-bottom:14px">Qui si risponde senza musica. La canzone parte dopo la risposta.</p>`;
 const azioni={djAscolta:()=>cur&&suona(cur.d.da,durata()),djAncora:()=>cur&&suona(null,5*cur.d.vel),djStop:ferma,
  // dopo la risposta la canzone prosegue da dov'era, a velocità normale
  djCanta:()=>cur&&suona(cur.d.s?null:cur.d.da,0,1)};
 return {segui,tasti,azioni,prossima:()=>{auto=true}};
})();
