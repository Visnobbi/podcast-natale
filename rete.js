// Sincronizza i telefoni tramite broker MQTT pubblici. Tutto viaggia cifrato (AES-GCM):
// la chiave nasce dal codice nel link, dopo il #, che il browser non invia a nessun server.
// Si usano più broker insieme: se uno cade, la partita continua sugli altri.
// Rete è la partita; un secondo collegamento serve solo ad agganciare la TV (vedi tv.js).
const creaRete=()=>{
 const locale=/^(localhost|127\.)/.test(location.hostname)&&new URLSearchParams(location.search).get("ws");
 const BROKER=locale?locale.split(","):["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt","wss://test.mosquitto.org:8081/mqtt"];
 const enc=new TextEncoder(),dec=new TextDecoder();
 let key,base,clients=[],onMsg,onNet,onConn,last={};
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
 async function apri(codice,msg,net,conn){
  onMsg=msg;onNet=net;onConn=conn;
  const h=await crypto.subtle.digest("SHA-512",enc.encode("in-onda|"+codice));
  key=await crypto.subtle.importKey("raw",h.slice(0,32),"AES-GCM",false,["encrypt","decrypt"]);
  base="inonda/"+hex(h.slice(32,48))+"/";
  for(const url of BROKER){
   const c=mqtt.connect(url,{clientId:"io"+hex(crypto.getRandomValues(new Uint8Array(8))),reconnectPeriod:2500,connectTimeout:9000,keepalive:25,clean:true});
   clients.push(c);
   c.on("connect",()=>{c.subscribe(base+"#",{qos:0});for(const t in last)if(t!=="stato")c.publish(base+t,last[t],{retain:true});stato();
   // lo stato della partita si rimanda solo dopo aver sentito quello attuale: un telefono che torna non cancella la regia nuova
   setTimeout(()=>onConn&&onConn(),1500)});
   c.on("close",stato);c.on("error",()=>{});
   c.on("message",async(t,b,pk)=>{try{
     const u=Uint8Array.from(atob(dec.decode(b)),c=>c.charCodeAt(0)),p=await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},key,u.slice(12));
     onMsg(t.slice(base.length),JSON.parse(dec.decode(p)),!pk.retain);
   }catch(e){}});
  }
  // iPhone chiude le connessioni quando lo schermo si spegne: al ritorno ci si ricollega subito
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)clients.forEach(c=>{if(!c.connected)c.reconnect()})});
 }
 const attivi=()=>clients.filter(c=>c.connected).length;
 function stato(){onNet&&onNet(attivi())}
 async function manda(t,o){
  const iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(JSON.stringify(o))));
  const b=new Uint8Array(12+x.length);b.set(iv);b.set(x,12);
  let s="";for(const v of b)s+=String.fromCharCode(v);last[t]=btoa(s);
  clients.forEach(c=>{if(c.connected)c.publish(base+t,last[t],{retain:true})});
 }
 return {locale:!!locale,apri,manda,attivi,totale:BROKER.length};
};
const Rete=creaRete();
