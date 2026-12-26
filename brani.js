// QUIZ MUSICALE: solo testi. Una domanda per riga:
// difficoltà (1-3) | video YouTube, il primo che funziona | secondo da cui parte | domanda | risposta giusta | tre sbagliate | curiosità
// "s" = secondi da far sentire prima della risposta (0: la canzone parte solo dopo). "@2" dopo i video = velocità.
// L'identificativo è la posizione nell'elenco: le domande nuove vanno aggiunte in fondo alla manche.
window.BRANI=[
{id:"intro",nome:"Intro",icona:"⏱️",s:8,come:"Pochi secondi e indovini.",d:`
1|k874tfdD0iI,bzDYGkCGN-Q,KqyHOjk4wvg|0|Che canzone è?|Azzurro|Una carezza in un pugno|Il ragazzo della via Gluck|Sapore di sale|La cantava Celentano nel 1968, ma l'ha scritta Paolo Conte.
1|-S7-0Ge4Gi8,NUIDA4fDn4s,0Nvd964VUiE|0|Chi la canta?|Måneskin|Pinguini Tattici Nucleari|Negramaro|The Kolors|«Zitti e buoni» ha vinto Sanremo e l'Eurovision nel 2021.
1|Q7NjUxGMv7Y,MN1MOGFZp4M,yHVujscWiN0|0|Che canzone è?|Musica leggerissima|Una vita in vacanza|Splash|La dolce vita|Colapesce e Dimartino arrivarono quarti a Sanremo 2021.
2|zs5G5qPudzo,YZVgF5sJP3U,pgq2IgbFn3U|0|Che canzone è?|Laura non c'è|Sei nell'anima|Più bella cosa|Fatti avanti amore|Nek la portò a Sanremo nel 1997.
2|ERqE31Kb83U,xE9RmOLICJI,Xb-AVpDnjaE|0|Chi la canta?|Vasco Rossi|Zucchero|Luciano Ligabue|Gianni Morandi|A Sanremo 1983 «Vita spericolata» finì in fondo alla classifica.
2|igp8zZjoEUA,a6vXCJEeACs,-J656noF7ro|0|Che canzone è?|Sapore di sale|Abbronzatissima|Il mondo|Una rotonda sul mare|Gino Paoli, 1963. L'arrangiamento è di Ennio Morricone.
2|yhXhFdw__pg,ARRKNB07Ixc,eEsBGB7lt3M|0|Che canzone è?|Tu vuò fà l'americano|O sarracino|Torero|Caravan petrol|Renato Carosone la incise nel 1956.
2|0cYk_uEm4vk,FslZK2-7ZwM,rKwI8zztQEo|0|Che canzone è?|Figli delle stelle|Gloria|Stella stai|Ti amo|Alan Sorrenti la portò in discoteca nel 1977.
3|DOVGmoQpOaA,kEogm__KWq8,_Mxh_OghPNU|0|Chi la canta?|Caterina Caselli|Rita Pavone|Patty Pravo|Ornella Vanoni|«Nessuno mi può giudicare» è del 1966. La chiamavano Casco d'oro.
3|dYyTFi7TCns,q96AsqqwElk,Mrd8pgtspAc|0|Che canzone è?|Centro di gravità permanente|Voglio vederti danzare|Cuccurucucù|Bandiera bianca|Franco Battiato, 1981. L'album superò il milione di copie.`},
{id:"tempo",nome:"Tempo stravolto",icona:"🐢",s:12,come:"Troppo lenta o troppo veloce.",d:`
1|IzlY6eehBoE,8wA_0lSxkG8,kjFWmlHuJTE@0.5|0|Che canzone è?|Sarà perché ti amo|Mamma Maria|Felicità|Come vorrei|Ricchi e Poveri, 1981. Oggi la cantano anche negli stadi.
1|22lISUXgSUw,DfIX30Z41_w,RKbFN97aolI@2|20|Che canzone è?|Soldi|Tuta gold|Rapide|Klan|Mahmood vinse Sanremo 2019 e arrivò secondo all'Eurovision.
2|Kifn_WVGReM,DlWXI_UEbnc,-w5d2cFmab4@0.5|20|Che canzone è?|Andiamo a comandare|Tutto molto interessante|Volare|Faccio quello che voglio|Fabio Rovazzi, 2016: il tormentone con il trattore.
2|y0dPcjL5tBM,hmRSBV1Gv0Y,_arYY7KVAgc@2|20|Che canzone è?|Vamos a la playa|L'estate sta finendo|Tropicana|Mare mare|I Righeira, 1983. Sembra allegra, ma parla di una bomba atomica.
2|uzUW-5uliwM,Wj1x4KYXeOE,pfroNNfYrMI@2|15|Chi la canta?|Raffaella Carrà|Loretta Goggi|Heather Parisi|Nada|È «Tanti auguri», del 1978. Quella del ballo da Trieste in giù.
3|lPl6KBnY5VQ,YLRUUeALvDE,JVgqGOblg4o@0.5|0|Che canzone è?|Cuore matto|24.000 baci|Il ballo del mattone|Tintarella di luna|Little Tony, 1967.`},
{id:"elio",nome:"Elio",icona:"🎈",s:15,come:"La voce è diventata acutissima.",d:`
1|UI6fjRNsqyM,LAYtDDNscy0|25|Che canzone è?|Hanno ucciso l'uomo ragno|Nord sud ovest est|Come mai|Sei un mito|Gli 883, 1992. Il colpevole non si è mai trovato.
1|9-CwsLpq0AU,666mdRm2SCY,yCsTBbpfV1o|25|Chi la canta?|Annalisa|Elodie|Emma|Giorgia|«Sinceramente» arrivò terza a Sanremo 2024.
1|W3QDNaYXtXw,BfIxdYdBwJY|25|Che canzone è?|Tuta gold|Soldi|Cocktail d'amore|Apnea|Mahmood, Sanremo 2024.
2|0CVSzAvUfFE|25|Che canzone è?|La noia|Melodrama|Bellissima|Che t'o dico a fa'|Angelina Mango vinse Sanremo 2024.
2|roLGWdaKQDQ|25|Chi la canta?|Lazza|Tananai|Irama|Ultimo|«Cenere» arrivò seconda a Sanremo 2023.`},
{id:"piano",nome:"Al pianoforte",icona:"🎹",s:20,come:"Niente parole, solo il piano.",d:`
1|q-rlXwghwZ8,4RiERKLK0RM,cXTLKZBdlG0|5|Che canzone è?|Brividi|Due vite|Supereroi|L'essenziale|Mahmood e Blanco vinsero Sanremo 2022.
1|GhvD8tMneXc,oPP9GY7x_jY|5|Che canzone è?|La canzone del sole|Emozioni|Il mio canto libero|I giardini di marzo|Lucio Battisti, 1971. La prima canzone di chi impara la chitarra.
2|xQ_pCT5AFiE,VPk43-CeDYc,91isd2t6rcw|5|Che canzone è?|Con te partirò|Caruso|Vivo per lei|Il mare calmo della sera|Andrea Bocelli la cantò a Sanremo nel 1995 e arrivò quarto.
2|bjkrUNd78vg,cCNQdcfgxNU,SR_y4Oss_LY|5|Che canzone è?|Caruso|Almeno tu nell'universo|Vivo per lei|Anna e Marco|Lucio Dalla la scrisse a Sorrento, nel 1986.
3|vzXo2rTKYEQ,BqZFTIHDK20|5|Che canzone è?|Il cielo in una stanza|Senza fine|Azzurro|Io che non vivo|L'ha scritta Gino Paoli. Mina la portò al successo nel 1960.`},
{id:"base",nome:"Senza voce",icona:"🎤",s:15,come:"Resta solo la base.",d:`
1|rTPHvfZAL9Y,d-Tsorn2JrU,Gs2XIKNo9Vo|0|Che canzone è?|50 Special|Qualcosa di grande|Un giorno migliore|Tre parole|I Lùnapop, 1999. Cantava Cesare Cremonini.
1|xwS17hEMOZA|0|Che canzone è?|Occidentali's Karma|Viceversa|Amen|Tra le granite e le granate|Francesco Gabbani vinse Sanremo 2017, ballando con una scimmia.
1|3JGX7VE33bw,Dc05864m5_M,nHYV_zUrVtc|0|Che canzone è?|Felicità|Ci sarà|Mamma Maria|Ti amo|Al Bano e Romina arrivarono secondi a Sanremo 1982.
2|_uI99rVW4Tg,E8Jwi6MmF7Y,OLSeKbb6yrM|0|Che canzone è?|L'italiano|Solo noi|Donna, donna mia|Buona domenica|Toto Cutugno, Sanremo 1983. Arrivò solo quinto.
2|cw9rXjoC46g,bHDu2T-le0k,podfCiYD7Oo|0|Che canzone è?|Gloria|Tu|Stella stai|Ti amo|Umberto Tozzi, 1979. In inglese fu un successo anche in America.
3|wP7PWqYSSBs|0|Che canzone è?|Tre parole|Luce|Bruci la città|Xdono|Valeria Rossi, estate 2001: sole, cuore e amore.`},
{id:"parole",nome:"Parole mancanti",icona:"✍️",s:0,come:"Completa il verso, poi si canta.",d:`
1|yeXXtRFNbh0,Z-YsrlazHOw,hg0yZ6yBmXE|0|«Lo sai che i papaveri son alti, alti…» E tu come sei?|Piccolina|Birichina|Poverina|Regina|Nilla Pizzi, 1952.
1|hbeeDUHcu10,uTl7D-ZHE5I,WiEpJwYRxTQ|0|«Gira, il mondo gira nello … senza fine»|spazio|cielo|specchio|sbadiglio|Jimmy Fontana, 1965.
1|FpOEN93LX-E,1piFTsc3B5I|0|«Marco se n'è andato e non…»|ritorna più|saluta mai|mi chiama più|paga il conto|Laura Pausini, «La solitudine», 1993.
2|U2Rdi26MID8,ucqEYDlw4pg,VQMqBfJYytQ|0|«Da una lacrima sul viso ho capito molte…»|cose|bugie|storie|pene|Bobby Solo, 1964. A Sanremo aveva la laringite e cantò in playback.
2|TxtjTag4-Mw,WHH7bQ8nIKM|0|«Ti amo, un…, ti amo»|soldo|giorno|sogno|sospiro|Umberto Tozzi, 1977.
2|vkWEvDK45pE,KP0MRJt7GX4,qzquvuhdhME|0|«Volevo essere un duro che non gli importa del…»|futuro|muro|buio|lupo|Lucio Corsi arrivò secondo a Sanremo 2025.
2|unRjK82bDLw,X2C-ePvHfAs,3x0imsW2qYk|0|«Mentre il mondo cade a pezzi, io compongo nuovi…»|spazi|versi|sogni|puzzle|Marco Mengoni vinse Sanremo 2013 con «L'essenziale».
3|41ISIEa7-dw,EnGjr_czU1E,8WSkXP9MOww|0|«Regalami un sorriso, io ti porgo una…»|rosa|mano|scusa|sedia|Tiziano Ferro, «Perdono», 2001.
3|G8ioOG-PaxQ,M3SPBbkrKlk|0|«Chi vive in…, chi suda il salario»|baracca|vacanza|trincea|soffitta|Rino Gaetano, «Ma il cielo è sempre più blu», 1975.`},
{id:"cultura",nome:"Cultura musicale",icona:"📀",s:0,come:"Domande su cantanti e canzoni.",d:`
1|7wWiC0e3b2I,J3M9nWEAjK4,9DPAb9-Stmo|0|Qual è il vero titolo di «Volare»?|Nel blu dipinto di blu|Ma il cielo è sempre più blu|Volando nel blu|Penso che un sogno così|Domenico Modugno vinse Sanremo nel 1958.
1|tg422H1gKYg,UAGJEym15Us,6-BnI83WbME|0|A chi scrive Lucio Dalla in «L'anno che verrà»?|A un amico|A Babbo Natale|Alla mamma|Al presidente|È del 1979 e parla proprio di Capodanno.
2|4Q4Ga2Pb5MY,0ixtxr8NIaE,X2HEgInxKKU|0|Chi ha vinto Sanremo 2026 con «Per sempre sì»?|Sal Da Vinci|Sayf|Ditonellapiaga|Arisa|È un cantante napoletano.
2|guIQwWgjATY,-SZ8G8NekhE,XY561ehqxEE|0|Chi ha vinto Sanremo 2025 con «Balorda nostalgia»?|Olly|Lucio Corsi|Achille Lauro|Brunori Sas|All'Eurovision però andò Lucio Corsi, che era arrivato secondo.
2|lqzRNvx4tjQ,1W3ijfdI53U,evH5aGrZgzg|0|Chi cantava «Guarda che luna» negli anni '50?|Fred Buscaglione|Renato Carosone|Claudio Villa|Domenico Modugno|È del 1959. Faceva il duro, con baffi e cappello.
3|pTJSn8Mijbw,ukV-W3ujHIM,Y9CzNFnNU38|0|Chi compose la musica di «Se telefonando», cantata da Mina?|Ennio Morricone|Nino Rota|Lucio Battisti|Paolo Conte|Il testo è anche di Maurizio Costanzo. Anno 1966.
3|hDJOv-udWiU,zD5BMiAWsbQ,n6ujmEZLS50|0|Quale canzone vinse il primo Festival di Sanremo?|Grazie dei fiori|Vola colomba|Papaveri e papere|Volare|La cantava Nilla Pizzi, nel 1951.
3|W0ADAhnGnfg,PtbW7zYmYfM,Utd9cHBPfRA|0|Quanti anni aveva Gigliola Cinquetti quando vinse con «Non ho l'età»?|16|12|21|25|Nel 1964 vinse Sanremo e anche l'Eurovision.`}
].map(m=>({...m,mus:1,d:m.d.trim().split("\n").map((r,i)=>{const x=r.split("|"),[v,vel]=x[1].split("@");return {id:"m-"+m.id+(i+1),cat:m.id,l:+x[0],yt:v.split(","),da:+x[2],vel:+(vel||1),s:m.s,q:x[3],r:x.slice(4,8),c:x[8]}})}));
