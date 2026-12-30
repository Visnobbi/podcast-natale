// LA PAGINA DELLA TV. Riceve la partita come un telefono, ma non scrive niente nel gioco: manda solo un battito.
// Mostra la domanda, le risposte possibili e chi ha già risposto. Che cosa ha scelto ognuno non compare mai.
// Sintassi semplice di proposito: i Chromecast vecchi hanno un Chrome vecchio.
"use strict";
var $=function(i){return document.getElementById(i)},SECONDI=30,LETTERE="ABCD";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var CAT={},DOM={};window.QUIZ.concat(window.BRANI).forEach(function(c){CAT[c.id]=c;c.d.forEach(function(d){DOM[d.id]=d})});
var S=null,docs={},FOTO={},codice="",chiave="",rete=0,kPrima="",giro={},SEC=Rete.locale?100:1000;
var pz=location.hash.slice(1).split(".").map(function(x){return x.replace(/[^a-z0-9]/g,"")});
var daB64=function(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})};

// ---------- dati ----------
function piuNuovo(a,b){return (a.e||0)!==(b.e||0)?(a.e||0)>(b.e||0):a.host!==b.host?a.host<b.host:a.rev>b.rev}
function ricevi(t,o){if(!o||typeof o!=="object")return;
 if(t==="stato"){if(!S||piuNuovo(o,S)){S=o;disegna()}}
 else if(t.indexOf("p/")===0){var d=t.slice(2);if(o.d===d&&(!docs[d]||o.rev>docs[d].rev)){docs[d]=o;disegna()}}}
// nel quiz musicale la regia fa il DJ e non risponde
function giocatori(){var o=[],k=(S&&S.kick)||[],dj=S&&S.phase==="quiz"&&S.turn.mus?S.host:"";Object.keys(docs).forEach(function(d){if(d!==dj)(docs[d].ps||[]).forEach(function(p){if(k.indexOf(p.id)<0)o.push(p)})});return o.sort(function(a,b){return a.id<b.id?-1:1})}
function haRisposto(pid,p){return Object.keys(docs).some(function(d){var q=docs[d].q;return q&&q.t===S.turn.id&&q.v[pid]&&q.v[pid][p]!=null})}
var primo=function(n){return String(n||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().split(/[^a-z]+/)[0]};
var av=function(n){var u=FOTO[primo(n)];return u?'<img class="av" src="'+u+'" alt="">':'<i class="av">'+esc(String(n||"?").trim().charAt(0).toUpperCase())+"</i>"};
async function foto(){if(!chiave)return;
 try{var h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("foto|"+chiave)),k=await crypto.subtle.importKey("raw",h,"AES-GCM",false,["decrypt"]);
  var b=new Uint8Array(await (await fetch("foto.bin")).arrayBuffer()),o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},k,b.slice(12))));
  Object.keys(o.foto).forEach(function(n){FOTO[n]=URL.createObjectURL(new Blob([daB64(o.foto[n])],{type:"image/jpeg"}))});kPrima="";disegna()}catch(e){}}

// ---------- schermate ----------
var centro=function(a,b){return '<div class="centro"><h1>'+a+"</h1>"+(b?"<p>"+b+"</p>":"")+"</div>"};
var chi=function(cl,id){var x=cl.filter(function(y){return y.id===id})[0];return x?x.n:""};
var punti=function(n){return n===1?"1 punto":n+" punti"};
var elenco=function(l){return l.length>1?l.slice(0,-1).join(", ")+" e "+l[l.length-1]:l[0]};
var classifica=function(cl){return '<div class="cl'+(cl.length>10?" tanti":"")+'">'+cl.map(function(x){return "<span>"+av(x.n)+esc(x.n)+"<b>"+x.p+"</b></span>"}).join("")+"</div>"};
function vista(){
 if(!codice)return{k:"aggancio",h:centro("In onda!","Mi collego alla partita…")};
 if(!S)return{k:"attesa",h:centro("In onda!","Cerco lo studio. Tieni aperta l'app sul telefono della regia.")};
 var t=S.turn;
 if(S.phase!=="quiz"){
  if(S.phase!=="lobby")return{k:"altro",h:centro("🎙️ In onda!","Si gioca dai telefoni. Il quiz comparirà qui da solo.")};
  var gg=giocatori();
  return{k:"lobby"+gg.map(function(p){return p.id}),h:'<div class="entra"><div class="qr">'+qr()+"</div><div><h1>Entra in studio</h1><p>Inquadra il codice con il telefono.</p><p>"+(gg.length===1?"C'è già 1 giocatore.":"Ci sono già "+gg.length+" giocatori.")+'</p></div></div><div class="chi'+(gg.length>10?" tanti":"")+'">'+gg.map(function(p){return '<span class="qui">'+av(p.n)+esc(p.n)+"</span>"}).join("")+"</div>"}}
 var p=t.passo,n=t.dom.length,K=t.id+"-"+p;
 if(p===0)return{k:K,h:'<div class="centro"><h1>'+(t.mus?"🎵 Quiz musicale":"🧠 Quiz di cultura generale")+'</h1><p>'+n+' domande. Rispondete dal telefono. Chi è più veloce prende più punti.</p><div class="cats">'+t.cats.map(function(c){return "<span>"+CAT[c].icona+" "+esc(CAT[c].nome)+"</span>"}).join("")+"</div></div>"};
 if(p>n){var v=t.cl.filter(function(x){return x.p>0&&x.p===t.cl[0].p});
  return{k:K,h:'<div class="podio">'+(v.length?'<div class="vin">'+v.slice(0,5).map(function(x){return av(x.n)}).join("")+"</div><h1>"+(v.length>1?"Vincono ":"Vince ")+esc(elenco(v.map(function(x){return x.n})))+"!</h1><p>"+punti(v[0].p)+". Allegria!</p>":"<h1>Zero punti per tutti</h1><p>Consoliamoci con il panettone.</p>")+"</div>"+classifica(t.cl)}}
 var x=t.dom[p-1],d=DOM[x.id],sv=t.sv===p;
 if(!d)return{k:"vecchia",h:centro("In onda!","Aggiorno le domande…")};
 var h='<div class="cat"><span>'+CAT[d.cat].icona+" "+esc(CAT[d.cat].nome)+" · "+p+" di "+n+" · "+"fino a "+d.l*100+" punti"+"</span>"+(sv?"":'<span class="t" id="tmp"></span>')+"</div>"+(sv?"":'<div class="barra"><i id="br"></i></div>')+'<div class="dom'+(sv?"":" passaggio")+'">'+(t.mus&&!sv&&CAT[d.cat].s?'<span class="nota">🎵</span>':"")+"<span>"+esc(d.q)+'</span></div><div class="ris">'+x.o.map(function(r,i){return '<div class="'+(sv?r===0?"ok":"no":"")+'"><b>'+LETTERE[i]+"</b><span>"+esc(d.r[r])+"</span></div>"}).join("")+"</div>";
 if(sv){var rr=t.ris[p]||{},tot=Object.keys(rr).length,ok=Object.keys(rr).filter(function(i){return rr[i]===0}).length;
  return{k:K+"s",h:h+'<p class="sotto"><b>'+(tot?ok+" su "+tot+(tot===1?" ha":" hanno")+" indovinato.":"Nessuno ha risposto.")+(t.vel&&t.vel[p]?" Il più veloce: "+esc(chi(t.cl,t.vel[p]))+".":"")+"</b> "+esc(d.c)+"</p>"+classifica(t.cl)}}
 var g=giocatori();
 return{k:K+"d",h:h+'<div class="chi" id="chi"></div>',dopo:function(){$("chi").className="chi"+(g.length>10?" tanti":"");$("chi").innerHTML=g.map(function(q){return '<span class="'+(haRisposto(q.id,p)?"si":"")+'">'+av(q.n)+esc(q.n)+"</span>"}).join("");tempo()}}
}
function qr(){var q=qrcode(0,"M"),l=location.search.replace(/[?&]v=\d+/,"").replace(/^&/,"?");q.addData(new URL("./",location.href).href.replace(/[?#].*$/,"")+l+"#"+codice+(chiave?"."+chiave:""));q.make();return q.createSvgTag({cellSize:6,margin:0,scalable:true})}
function disegna(){var v=vista();if(v.k!==kPrima){kPrima=v.k;$("app").innerHTML=v.h;stringi()}if(v.dopo)v.dopo()}
// una domanda lunga si rimpicciolisce finché ci sta
function stringi(){var e=document.querySelector(".dom"),m=$("app");if(!e)return;var a=4.4;e.style.fontSize="";while(a>2.4&&(e.scrollHeight>e.clientHeight+2||m.scrollHeight>m.clientHeight+2)){a-=.2;e.style.fontSize=a+"rem"}}
function tempo(){var e=$("tmp");if(!e||!S||S.phase!=="quiz")return;var k=S.turn.id+S.turn.passo;if(giro.k!==k)giro={k:k,ts:Date.now()};
 var s=SECONDI-(Date.now()-giro.ts)/1000;e.textContent=s>0?Math.ceil(s)+" s":"Tempo scaduto";$("br").style.transform="scaleX("+Math.max(0,s/SECONDI)+")"}
setInterval(tempo,250);

// ---------- collegamento ----------
async function entra(){
 await Rete.apri(codice,ricevi,function(n){rete=n;$("net").hidden=n>0});
 var batti=function(){Rete.manda("tv/tv",{ora:Date.now()})};batti();setInterval(batti,10*SEC);foto();disegna()}
// aperta dal Chromecast: conosce solo un codice usa e getta e chiede il resto alla regia, cifrato per lei
async function aggancia(cod){
 var P={name:"ECDH",namedCurve:"P-256"},canale=creaRete(),kp=await crypto.subtle.generateKey(P,false,["deriveKey"]),io=await crypto.subtle.exportKey("jwk",kp.publicKey);
 await canale.apri("tv|"+cod,async function(t,o){if(t!=="dati"||o.per!==io.x||codice)return;
  var pub=await crypto.subtle.importKey("jwk",o.k,P,false,[]),k=await crypto.subtle.deriveKey({name:"ECDH",public:pub},kp.privateKey,{name:"AES-GCM",length:256},false,["decrypt"]);
  var d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:daB64(o.iv)},k,daB64(o.x))));if(codice)return;
  codice=d.c;chiave=d.f||"";entra()});
 canale.manda("chiave",{k:{kty:io.kty,crv:io.crv,x:io.x,y:io.y}})}
// il Chromecast chiude le pagine che non si dichiarano sue app: si usa la stessa libreria di DashCast
function sveglio(){if(!/CrKey/.test(navigator.userAgent))return;var s=document.createElement("script");s.src="https://www.gstatic.com/cast/sdk/libs/receiver/2.0.0/cast_receiver.js";
 s.onload=function(){try{cast.receiver.CastReceiverManager.getInstance().start({statusText:"Quiz di Natale",maxInactivity:36000})}catch(e){}};document.head.appendChild(s)}
disegna();sveglio();
if(!window.crypto||!crypto.subtle||!window.mqtt)$("app").innerHTML=centro("In onda!","Questo dispositivo non riesce a collegarsi al gioco.");
else if(pz[0]==="t"&&pz[1])aggancia(pz[1]);
else if(pz[0]){codice=pz[0];chiave=pz[1]||"";entra()}
else $("app").innerHTML=centro("In onda!","Apri questa pagina dal telefono della regia, con «Mostra in TV».");
