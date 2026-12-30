// QUIZ MUSICALE: solo testi. Una domanda per riga:
// difficoltà (1-3) | video YouTube, il primo che funziona | secondo da cui parte | domanda | risposta giusta | tre sbagliate | curiosità
// "s" = secondi da far sentire prima della risposta (0: la canzone parte solo dopo). "@2" dopo i video = velocità.
// L'identificativo è la posizione nell'elenco: le domande nuove vanno aggiunte in fondo alla manche.
window.BRANI=[
{id:"intro",nome:"Intro",icona:"⏱️",s:8,come:"Pochi secondi e indovini.",d:`
1|KqyHOjk4wvg,k874tfdD0iI,bzDYGkCGN-Q|0|Che canzone è?|Azzurro|Una carezza in un pugno|Il ragazzo della via Gluck|Sapore di sale|La cantava Celentano nel 1968, ma l'ha scritta Paolo Conte.
1|NUIDA4fDn4s,-S7-0Ge4Gi8,0Nvd964VUiE|0|Chi la canta?|Måneskin|Pinguini Tattici Nucleari|Negramaro|The Kolors|«Zitti e buoni» ha vinto Sanremo e l'Eurovision nel 2021.
1|yHVujscWiN0,Q7NjUxGMv7Y,MN1MOGFZp4M|0|Che canzone è?|Musica leggerissima|Una vita in vacanza|Splash|La dolce vita|Colapesce e Dimartino arrivarono quarti a Sanremo 2021.
2|YZVgF5sJP3U,zs5G5qPudzo,pgq2IgbFn3U|0|Che canzone è?|Laura non c'è|Sei nell'anima|Più bella cosa|Fatti avanti amore|Nek la portò a Sanremo nel 1997.
2|ERqE31Kb83U,xE9RmOLICJI,Xb-AVpDnjaE|0|Chi la canta?|Vasco Rossi|Zucchero|Luciano Ligabue|Gianni Morandi|A Sanremo 1983 «Vita spericolata» finì in fondo alla classifica.
2|igp8zZjoEUA,a6vXCJEeACs,-J656noF7ro|0|Che canzone è?|Sapore di sale|Abbronzatissima|Il mondo|Una rotonda sul mare|Gino Paoli, 1963. L'arrangiamento è di Ennio Morricone.
2|ARRKNB07Ixc,yhXhFdw__pg,eEsBGB7lt3M|0|Che canzone è?|Tu vuò fà l'americano|O sarracino|Torero|Caravan petrol|Renato Carosone la incise nel 1956.
2|FslZK2-7ZwM,0cYk_uEm4vk,rKwI8zztQEo|0|Che canzone è?|Figli delle stelle|Gloria|Stella stai|Ti amo|Alan Sorrenti la portò in discoteca nel 1977.
3|_Mxh_OghPNU,DOVGmoQpOaA|0|Chi la canta?|Caterina Caselli|Rita Pavone|Patty Pravo|Ornella Vanoni|«Nessuno mi può giudicare» è del 1966. La chiamavano Casco d'oro.
3|dYyTFi7TCns,q96AsqqwElk,Mrd8pgtspAc|0|Che canzone è?|Centro di gravità permanente|Voglio vederti danzare|Cuccurucucù|Bandiera bianca|Franco Battiato, 1981. L'album superò il milione di copie.
1|3DKfowvapFM,st9a8LhwXmM|0|Che canzone è?|Una vita in vacanza|Italodisco|Amen|Ringo Starr|Lo Stato Sociale, secondi a Sanremo 2018 con una nonna acrobata.
1|34t6UoiLdns,_iS4STWKSvk,wn3w4oOTEm0|0|Chi la canta?|Marco Mengoni|Ultimo|Tiziano Ferro|Diodato|«Due vite» ha vinto Sanremo 2023.
2|9ufQQ3r79EE,FZzHxDUWHOM,TjWtnbA7NDI|0|Che canzone è?|24.000 baci|Il tuo bacio è come un rock|Cuore matto|Una zebra a pois|A Sanremo 1961 Celentano la cantò dando le spalle al pubblico.
2|lGWHoVZ-Ux8,zjXhWzJCHEQ,Vk7ClgGq2bU|0|Che canzone è?|Gianna|Nuntereggae più|Aida|Mio fratello è figlio unico|Rino Gaetano arrivò terzo a Sanremo 1978, in frac e ukulele.
2|0Z1WrisAiWs,d63zhQZDQeo,afHLixxdf44|0|Che canzone è?|L'estate sta finendo|Vamos a la playa|Tropicana|Un'estate al mare|I Righeira, 1985. Da cantare a fine agosto, con il magone.
2|SeIjt5YadHM,pcDttxNgU6Y,WCzq_I_B0Eo|0|Chi la canta?|Luciano Ligabue|Vasco Rossi|Zucchero|Biagio Antonacci|È «Certe notti», del 1995. Mario, prima o poi, riapre.
2|uH-eH7CCE2U,YX8jIljfD98,zNpFHK1dEBY|0|Che canzone è?|Abbronzatissima|Sapore di sale|I Watussi|Pinne, fucile ed occhiali|Edoardo Vianello, estate 1963. La crema solare era un optional.
3|eHeIDlz6XDw,BBGYoIPqFBk,kCTS97iN4Og|0|Che canzone è?|Splendido splendente|Kobra|Lamette|Pensiero stupendo|Donatella Rettore, 1979. Parla di chirurgia plastica, in anticipo su tutti.`},
{id:"tempo",nome:"Tempo stravolto",icona:"🐢",s:12,come:"Troppo lenta o troppo veloce.",d:`
1|IzlY6eehBoE,8wA_0lSxkG8,kjFWmlHuJTE@0.5|0|Che canzone è?|Sarà perché ti amo|Mamma Maria|Felicità|Come vorrei|Ricchi e Poveri, 1981. Oggi la cantano anche negli stadi.
1|DfIX30Z41_w,22lISUXgSUw,RKbFN97aolI@2|20|Che canzone è?|Soldi|Tuta gold|Rapide|Klan|Mahmood vinse Sanremo 2019 e arrivò secondo all'Eurovision.
2|-w5d2cFmab4,Kifn_WVGReM,DlWXI_UEbnc@0.5|20|Che canzone è?|Andiamo a comandare|Tutto molto interessante|Volare|Faccio quello che voglio|Fabio Rovazzi, 2016: il tormentone con il trattore.
2|y0dPcjL5tBM,hmRSBV1Gv0Y,_arYY7KVAgc@2|20|Che canzone è?|Vamos a la playa|L'estate sta finendo|Tropicana|Mare mare|I Righeira, 1983. Sembra allegra, ma parla di una bomba atomica.
2|Wj1x4KYXeOE,uzUW-5uliwM,pfroNNfYrMI@2|15|Chi la canta?|Raffaella Carrà|Loretta Goggi|Heather Parisi|Nada|È «Tanti auguri», del 1978. Quella del ballo da Trieste in giù.
3|lPl6KBnY5VQ,JVgqGOblg4o@0.5|0|Che canzone è?|Cuore matto|24.000 baci|Il ballo del mattone|Tintarella di luna|Little Tony, 1967.
1|YOheOpFxIAM,0A4M70dKkdE,OJ29HdcpWq4@2|20|Che canzone è?|Italodisco|Mon amour|Karma|Un ragazzo una ragazza|The Kolors, il tormentone dell'estate 2023.
1|cqHVMAKb_G8,8vl6mIZ8Aq0,m1zOVhZ8O4g@0.5|20|Che canzone è?|L'ombelico del mondo|Bella|Penso positivo|Ragazzo fortunato|Jovanotti, 1995. Così lenta sembra l'ombelico dopo il cenone.
2|L7O7NQaaz-E,z9jBYjsZ7So,RDk4VUnl6KM@0.5|15|Che canzone è?|Mamma Maria|Sarà perché ti amo|Voulez vous danser|Felicità|Ricchi e Poveri, 1982.
2|Dn3VShrJBRA,e-l46V5Nt5I@2|15|Che canzone è?|Maledetta primavera|Ancora ancora ancora|Pensiero stupendo|Amore bello|Loretta Goggi, seconda a Sanremo 1981.
3|ZIkje8eARgQ,gAtndFd4H2k,mAXLeF_hpmk@0.5|15|Che canzone è?|Rumore|Fiesta|Tuca tuca|Ballo ballo|Raffaella Carrà, 1974. Il caschetto resta fermo anche al rallentatore.
3|9h0QlqDfT8I,VYHnwY0Qg2g,tE5JmvaPTEw@2|10|Che canzone è?|Una rotonda sul mare|Sapore di sale|Il cielo in una stanza|Legata a un granello di sabbia|Fred Bongusto, 1964. A questa velocità è un lento con la fretta.`},
{id:"elio",nome:"Elio",icona:"🎈",s:15,come:"La voce è diventata acutissima.",d:`
1|UI6fjRNsqyM,LAYtDDNscy0|25|Che canzone è?|Hanno ucciso l'uomo ragno|Nord sud ovest est|Come mai|Sei un mito|Gli 883, 1992. Il colpevole non si è mai trovato.
1|9-CwsLpq0AU,666mdRm2SCY,yCsTBbpfV1o|25|Chi la canta?|Annalisa|Elodie|Emma|Giorgia|«Sinceramente» arrivò terza a Sanremo 2024.
1|W3QDNaYXtXw,BfIxdYdBwJY|25|Che canzone è?|Tuta gold|Soldi|Cocktail d'amore|Apnea|Mahmood, Sanremo 2024.
2|0CVSzAvUfFE|25|Che canzone è?|La noia|Melodrama|Bellissima|Che t'o dico a fa'|Angelina Mango vinse Sanremo 2024.
2|roLGWdaKQDQ|25|Chi la canta?|Lazza|Tananai|Irama|Ultimo|«Cenere» arrivò seconda a Sanremo 2023.
1|mpcOckzGyjY|25|Che canzone è?|Supereroi|Brividi|Due vite|Fiori di Chernobyl|Mr. Rain, terzo a Sanremo 2023 con un coro di bambini.
1|Nrjlm4ubWqQ|25|Che canzone è?|Giovani wannabe|Pastello bianco|Ringo Starr|Rubami la notte|Pinguini Tattici Nucleari, estate 2022.
2|hkTI_bX8NNY|25|Chi la canta?|Pinguini Tattici Nucleari|Coez|Negramaro|Ultimo|È «Pastello bianco», del 2021.`},
{id:"piano",nome:"Al pianoforte",icona:"🎹",s:20,come:"Niente parole, solo il piano.",d:`
1|q-rlXwghwZ8,4RiERKLK0RM,cXTLKZBdlG0|5|Che canzone è?|Brividi|Due vite|Supereroi|L'essenziale|Mahmood e Blanco vinsero Sanremo 2022.
1|oPP9GY7x_jY|5|Che canzone è?|La canzone del sole|Emozioni|Il mio canto libero|I giardini di marzo|Lucio Battisti, 1971. La prima canzone di chi impara la chitarra.
2|xQ_pCT5AFiE,VPk43-CeDYc,91isd2t6rcw|5|Che canzone è?|Con te partirò|Caruso|Vivo per lei|Il mare calmo della sera|Andrea Bocelli la cantò a Sanremo nel 1995 e arrivò quarto.
2|bjkrUNd78vg,cCNQdcfgxNU,SR_y4Oss_LY|5|Che canzone è?|Caruso|Almeno tu nell'universo|Vivo per lei|Anna e Marco|Lucio Dalla la scrisse a Sorrento, nel 1986.
3|vzXo2rTKYEQ,BqZFTIHDK20|5|Che canzone è?|Il cielo in una stanza|Senza fine|Azzurro|Io che non vivo|L'ha scritta Gino Paoli. Mina la portò al successo nel 1960.
2|WY7XdF5MMIc,tG_JLIfKqMs,IoifVo8pq8w|5|Che canzone è?|Almeno tu nell'universo|Minuetto|La costruzione di un amore|Quello che le donne non dicono|Mia Martini la portò a Sanremo nel 1989.
2|zOF-SPzOvlA,HuQZNJg4UrA,bMj7zBTKdhE|5|Che canzone è?|La donna cannone|Rimmel|Generale|Caruso|Francesco De Gregori, 1983.
2|dNRvv3MZiCM,wwqm8OjIqt4,DhWPvxj_FEk|5|Che canzone è?|A te|Le tasche piene di sassi|L'emozione non ha voce|Sere nere|Jovanotti, 2008. Molto suonata ai matrimoni.
3|7-XDqBGapYE,VE_c6skYAqs,o0EIurP5EW0|5|Che canzone è?|La cura|Centro di gravità permanente|E ti vengo a cercare|Povera patria|Franco Battiato, 1996.`},
{id:"base",nome:"Senza voce",icona:"🎤",s:15,come:"Resta solo la base.",d:`
1|rTPHvfZAL9Y,d-Tsorn2JrU,Gs2XIKNo9Vo|0|Che canzone è?|50 Special|Qualcosa di grande|Un giorno migliore|Tre parole|I Lùnapop, 1999. Cantava Cesare Cremonini.
1|xwS17hEMOZA|0|Che canzone è?|Occidentali's Karma|Viceversa|Amen|Tra le granite e le granate|Francesco Gabbani vinse Sanremo 2017, ballando con una scimmia.
1|3JGX7VE33bw,Dc05864m5_M,nHYV_zUrVtc|0|Che canzone è?|Felicità|Ci sarà|Mamma Maria|Ti amo|Al Bano e Romina arrivarono secondi a Sanremo 1982.
2|_uI99rVW4Tg,E8Jwi6MmF7Y|0|Che canzone è?|L'italiano|Solo noi|Donna, donna mia|Buona domenica|Toto Cutugno, Sanremo 1983. Arrivò solo quinto.
2|cw9rXjoC46g,bHDu2T-le0k,podfCiYD7Oo|0|Che canzone è?|Gloria|Tu|Stella stai|Ti amo|Umberto Tozzi, 1979. In inglese fu un successo anche in America.
3|wP7PWqYSSBs|0|Che canzone è?|Tre parole|Luce|Bruci la città|Xdono|Valeria Rossi, estate 2001: sole, cuore e amore.
1|iOL92R4_rFI,kw6ZqxUk5Mg,Ujc-AsQtJCM|0|Che canzone è?|Notti magiche|Azzurro|Viva l'Italia|We are the champions|Si chiama «Un'estate italiana»: Bennato e Nannini, Mondiali del 1990.
1|m5bzBIXzNM0,S7xHqHocblY,da6DRJ9rvos|0|Che canzone è?|Come mai|Gli anni|Sei un mito|Una canzone d'amore|Gli 883, 1993. La risposta non l'ha ancora trovata nessuno.
1|Mx8ps1jKFSw,ptz2ykdCGPA,X0QvPyeoS5w|0|Che canzone è?|Rossetto e caffè|Per sempre sì|'O sole mio|I p' me, tu p' te|Sal Da Vinci, 2024. L'hanno ballata tutti, anche chi nega.
2|JniLsQsLSU8,IBhaomZcslM,MIYNVuNUkiw|0|Che canzone è?|Più bella cosa|Se bastasse una canzone|Adesso tu|Terra promessa|Eros Ramazzotti, 1996.
2|e-i5xw_wcU4,5-aY1Sg4b4Y,IsxmhXlIniA|0|Che canzone è?|In ginocchio da te|Non son degno di te|Se non avessi più te|Una lacrima sul viso|Gianni Morandi, 1964. A una certa età poi bisogna rialzarsi.
3|sT8jWsHuWcE,Gd8sy2ZhJBk,PVlYh4nqYVo|0|Che canzone è?|Soli|Susanna|Il tempo se ne va|Ti avrò|Adriano Celentano, 1979. Tra gli autori c'è Toto Cutugno.`},
{id:"parole",nome:"Parole mancanti",icona:"✍️",s:0,come:"Completa il verso, poi si canta.",d:`
1|Z-YsrlazHOw,hg0yZ6yBmXE|0|«Lo sai che i papaveri son alti, alti…» E tu come sei?|Piccolina|Birichina|Poverina|Regina|Nilla Pizzi, 1952.
1|hbeeDUHcu10,uTl7D-ZHE5I|0|«Gira, il mondo gira nello … senza fine»|spazio|cielo|specchio|sbadiglio|Jimmy Fontana, 1965.
1|FpOEN93LX-E,1piFTsc3B5I|0|«Marco se n'è andato e non…»|ritorna più|saluta mai|mi chiama più|paga il conto|Laura Pausini, «La solitudine», 1993.
2|U2Rdi26MID8,ucqEYDlw4pg,VQMqBfJYytQ|0|«Da una lacrima sul viso ho capito molte…»|cose|bugie|storie|pene|Bobby Solo, 1964. A Sanremo aveva la laringite e cantò in playback.
2|TxtjTag4-Mw,WHH7bQ8nIKM|0|«Ti amo, un…, ti amo»|soldo|giorno|sogno|sospiro|Umberto Tozzi, 1977.
2|vkWEvDK45pE,KP0MRJt7GX4,qzquvuhdhME|0|«Volevo essere un duro che non gli importa del…»|futuro|muro|buio|lupo|Lucio Corsi arrivò secondo a Sanremo 2025.
2|unRjK82bDLw,X2C-ePvHfAs,3x0imsW2qYk|0|«Mentre il mondo cade a pezzi, io compongo nuovi…»|spazi|versi|sogni|puzzle|Marco Mengoni vinse Sanremo 2013 con «L'essenziale».
3|41ISIEa7-dw,EnGjr_czU1E,8WSkXP9MOww|0|«Regalami un sorriso, io ti porgo una…»|rosa|mano|scusa|sedia|Tiziano Ferro, «Perdono», 2001.
3|M3SPBbkrKlk,G8ioOG-PaxQ|0|«Chi vive in…, chi suda il salario»|baracca|vacanza|trincea|soffitta|Rino Gaetano, «Ma il cielo è sempre più blu», 1975.
1|jQfLQKYz6DY,3mv45_IhQXU|0|«Quarantaquattro gatti, in fila per sei, col resto di…»|due|quattro|tre|sei|Zecchino d'Oro 1968. Il conto torna: 6 per 7 fa 42.
1|T5RDJemk09E,HnwnaRQlZPA,szDxhsDhdf8|0|«Il coccodrillo come fa? Non c'è nessuno che lo…»|sa|fa|dirà|imita|Zecchino d'Oro 1993. In realtà i coccodrilli ruggiscono.
1|n3gVB3D_otQ,e1ScICZ8aXw,Fc9MwU2rX1c|0|«Per fare un tavolo ci vuole il…»|legno|chiodo|martello|libretto|«Ci vuole un fiore» di Sergio Endrigo, 1974. Il testo è di Gianni Rodari.
1|oj4xcaQQU4U,F0c92QtM_gw|0|«Fin che la barca va, lasciala…»|andare|affondare|remare|in garage|Orietta Berti, 1970.
1|g6qNcRdaULQ,uxiHXr6vO2E,k8nRl8olPds|0|«Fatti mandare dalla mamma a prendere il…»|latte|pane|treno|caffè|Gianni Morandi, 1962. Aveva 17 anni.
2|Q6JW3KKeGKQ,D_0vl81fZqg|0|«Acqua azzurra, acqua chiara, con le mani posso finalmente…»|bere|nuotare|toccare|giocare|Lucio Battisti, 1969.
2|XSfQzW-vdQo,lN5BVFYjraw|0|«Respiri piano per non far…»|rumore|paura|tardi|vento|Vasco Rossi, «Albachiara», 1979.
2|2tkEi1aSOYg,WX_CzoMoPhU,y9gMgEMuB-Y|0|Enzo Jannacci chiede: «Vengo anch'io?» Che cosa gli rispondono?|No, tu no|Sì, tu sì|Forse domani|Porta il dolce|Lui voleva solo andare allo zoo comunale.
3|0HxMcjdJB_A,Hs1Lc-4u1ps,19HETB5WPp4|0|«La prima cosa bella che ho avuto dalla vita è il tuo sorriso…»|giovane|dolce|timido|grande|Nicola Di Bari, secondo a Sanremo 1970.
3|C-G0QmbQNO4,X2TpIi5V_Wo|0|«Generale, dietro la collina ci sta la notte crucca e…»|assassina|cristallina|birichina|vicina|Francesco De Gregori, 1978.`},
{id:"cultura",nome:"Cultura musicale",icona:"📀",s:0,come:"Domande su cantanti e canzoni.",d:`
1|7wWiC0e3b2I,J3M9nWEAjK4,9DPAb9-Stmo|0|Qual è il vero titolo di «Volare»?|Nel blu dipinto di blu|Ma il cielo è sempre più blu|Volando nel blu|Penso che un sogno così|Domenico Modugno vinse Sanremo nel 1958.
1|tg422H1gKYg,UAGJEym15Us,6-BnI83WbME|0|A chi scrive Lucio Dalla in «L'anno che verrà»?|A un amico|A Babbo Natale|Alla mamma|Al presidente|È del 1979 e parla proprio di Capodanno.
2|4Q4Ga2Pb5MY,0ixtxr8NIaE,X2HEgInxKKU|0|Chi ha vinto Sanremo 2026 con «Per sempre sì»?|Sal Da Vinci|Sayf|Ditonellapiaga|Arisa|È un cantante napoletano.
2|guIQwWgjATY,-SZ8G8NekhE|0|Chi ha vinto Sanremo 2025 con «Balorda nostalgia»?|Olly|Lucio Corsi|Achille Lauro|Brunori Sas|All'Eurovision però andò Lucio Corsi, che era arrivato secondo.
2|lqzRNvx4tjQ,1W3ijfdI53U,evH5aGrZgzg|0|Chi cantava «Guarda che luna» negli anni '50?|Fred Buscaglione|Renato Carosone|Claudio Villa|Domenico Modugno|È del 1959. Faceva il duro, con baffi e cappello.
3|pTJSn8Mijbw,ukV-W3ujHIM,Y9CzNFnNU38|0|Chi compose la musica di «Se telefonando», cantata da Mina?|Ennio Morricone|Nino Rota|Lucio Battisti|Paolo Conte|Il testo è anche di Maurizio Costanzo. Anno 1966.
3|hDJOv-udWiU,zD5BMiAWsbQ,n6ujmEZLS50|0|Quale canzone vinse il primo Festival di Sanremo?|Grazie dei fiori|Vola colomba|Papaveri e papere|Volare|La cantava Nilla Pizzi, nel 1951.
3|W0ADAhnGnfg,PtbW7zYmYfM,Utd9cHBPfRA|0|Quanti anni aveva Gigliola Cinquetti quando vinse con «Non ho l'età»?|16|12|21|25|Nel 1964 vinse Sanremo e anche l'Eurovision.
1|tPv9ZPXmFWU,Tw6kRWonL7g,BIgfCPVpai0|0|In quale teatro si tiene il Festival di Sanremo?|Ariston|La Scala|San Carlo|Sistina|Qui Diodato ha vinto nel 2020 con «Fai rumore».
1|PA7vKnKWkn0,YPD2fKxZB9Y,FrevgNfyAEk|0|Chi canta la sigla di «Kiss me Licia»?|Cristina D'Avena|Heather Parisi|Rettore|Sabrina Salerno|Ha cantato centinaia di sigle dei cartoni.
1|hrs5nzeYpVw,ADZGdlD1ovY,QFZMvTAKaiE|0|Quale gruppo canta «Ringo Starr»?|Pinguini Tattici Nucleari|The Kolors|Negramaro|Modà|Terzi a Sanremo 2020. Ringo era il batterista dei Beatles.
2|XGkXU0bViXY,MDV0Vuhc2Fs,_BSnTRXTLrE|0|In che lingua canta Celentano in «Prisencolinensinainciusol»?|In una inventata|In inglese|In sardo|In svedese|Sembra inglese, ma non vuol dire niente. Era il 1972.
2|gjfT4BlOZUQ,7t6b7K8-lFE,YA4dZKMw3Kc|0|Chi cantava «Il ballo del qua qua»?|Romina Power|Raffaella Carrà|Loretta Goggi|Orietta Berti|Era il 1981. Le ali si fanno con i gomiti.
2|Y0ip0LgmCik,T3VSuoP7N94|0|In quale sceneggiato si cantava «Viva la pappa col pomodoro»?|Gian Burrasca|Pinocchio|Sandokan|Heidi|Rita Pavone faceva Gian Burrasca. La musica è di Nino Rota.
2|qzOF6jnDwis,mNJt5iAZTkc,G_d7kq9jZJs|0|Da chi scappa il soldato di «Samarcanda»?|Dalla morte|Dalla suocera|Dal re|Dai nemici|Roberto Vecchioni, 1977. Scappa proprio dove lei lo aspetta.
3|r1HbDsZV3MI,bLAgzDL3tfk,1fOdbbj8czE|0|Quante volte ha vinto Sanremo Domenico Modugno?|4|1|2|7|Questa è «Piove», del 1959: quella di «Ciao ciao bambina».
3|JiRppGSF-tI,q9LWDv-W990,gUUSWHJV8u0|0|Chi vinse l'Eurovision per l'Italia nel 1990?|Toto Cutugno|Umberto Tozzi|Al Bano e Romina|Matia Bazar|La canzone era «Insieme: 1992».`}
].map(m=>({...m,mus:1,d:m.d.trim().split("\n").map((r,i)=>{const x=r.split("|"),[v,vel]=x[1].split("@");return {id:"m-"+m.id+(i+1),cat:m.id,l:+x[0],yt:v.split(","),da:+x[2],vel:+(vel||1),s:m.s,q:x[3],r:x.slice(4,8),c:x[8]}})}));
