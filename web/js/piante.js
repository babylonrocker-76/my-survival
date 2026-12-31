// Le piante degli interni, disegnate a mano: una casella = un metro, l'ingresso (E) sempre in basso.
// Non seguono la sagoma dell'edificio visto da fuori: contano il tipo di edificio e, a grandi linee, la sua grandezza.
//
// Muri e passaggi:  # muro  W finestra  E ingresso  + porta interna  * porta interna chiusa a chiave  _ varco senza porta
// Pavimento:        . libero  1-9 libero, e dice che stanza è (vedi "r")
// Contenitori:      A armadio  F frigorifero  D dispensa  C cassettiera  B mobiletto del bagno  S scaffale  P farmacia
//                   T banco attrezzi  K bancale  R scrivania  Z armadio della sacrestia  Y armadietto del rifugio
// Arredi:           L letto  t tavolo  s sedia  g sgabello  d divano  p panca  b bancone  r cassa  a altare  c cucina a gas
//                   l lavello  w water  v doccia  u lavatrice  q televisore  j libreria  y pianta  m macchina del caffè
//                   N forno  n lavagna  k carrello  o abbeveratoio  h balla di fieno  f staccionata
//                   H posto per la stufa a legna  J posto per il camino: pavimento, se la casa non li ha (vedi focolare in interiors.js)
//                   Q quadro di bordo  G motore (barconi)
//                   X angolo in alto a sinistra di un'auto (2 x 4 caselle, le altre sono x)
//
// a: [area minima, area massima] dell'edificio reale (m²) per cui la pianta è adatta. Senza "a" va sempre bene.
import { PIANTE_ISOLA } from './castello.js';
export const PIANTE = {
  casa: [
    { a: [0, 130], r: { 1: 'camera', 2: 'bagno', 3: 'camera', 4: 'corridoio', 5: 'cucina', 6: 'soggiorno' }, m: `
###WW###W###WW#
#LL.A#vw#.LL.A#
#LL..#..#.LL..#
#.1.C#B2#..3.C#
###+###+##+####
#..4..........#
####_####_#####
#Dlc.F#jJ..q.y#
W.....#.......W
Wstts5#.6.dd..W
#sttsH#C.....A#
###W######E#WW#` },
    { a: [0, 170], r: { 1: 'camera', 2: 'bagno', 3: 'camera', 4: 'corridoio', 5: 'soggiorno' }, m: `
###WW####W###WW#
#A.LL.#wvu#A.LL#
#1.LL.#..2#.3LL#
#.....#B..#...C#
###+#####+##+###
#..4..........C#
####__##########
#qJ.....yHDFlcD#
W.........5....W
W.dd....stts...W
#.......stts..C#
#jA..........y.#
###WW###E##WW###` },
    { a: [0, 110], r: { 1: 'camera', 2: 'bagno', 3: 'soggiorno', 4: 'cucina', 5: 'ripostiglio' }, m: `
##WW####W####
#LL.A#wv#..u#
#LL..#.2#.5S#
#.1.C#.B#..T#
###+##+##+###
#...........#
#j.q..3####+#
W......#lcF.#
W.dd...#....W
#......_.4..W
#CJ..y.#sttH#
####E###WW###` },
    { a: [90, 1e9], r: { 1: 'camera', 2: 'bagno', 3: 'camera', 4: 'corridoio', 5: 'cucina', 6: 'soggiorno', 7: 'ripostiglio', 8: 'studio' }, m: `
###WW####W####WW###
#LL..A#vlw#A..LL.C#
#LL...#...#...LL..#
#C.1..#B2u#..3....#
####+###+####+#####
#........4........#
####+#####___##+###
#Dlc.F#.......#...#
W.....#y..6..q#..jW
#H5.D.#.......#.8jW
#stts.#J.dd..y#.s.#
#stts.#.......#.R.#
#####_#C.....A#####
#S...7#.......#WWW#
#T..A.#.......#####
########WW#E##W####` },
  ],
  villa: [
    { a: [0, 230], r: { 1: 'camera', 2: 'bagno', 3: 'camera', 4: 'camera', 5: 'corridoio', 6: 'cucina', 7: 'soggiorno', 8: 'ripostiglio' }, m: `
###WW####W###WW####WW##
#A.LL.#vlwu#.LL.A#jL.A#
#1.LL.#....#.LL..#.L..#
#C....#B.2.#C.3..#..4.#
####+####+####+####+###
#..........5..........#
##+#######____###_#####
#..D#jj.J.....y#H.DF.c#
#T8.#......7...#.....lW
#S..#..dd......#..6...W
#####..dd...q..#.stts.W
WC.............#.stts.#
WA............y#.....C#
#####WW##E##WW####WW###` },
    { a: [0, 1e9], r: { 1: 'camera', 2: 'bagno', 3: 'camera', 4: 'corridoio', 5: 'studio', 6: 'cucina', 7: 'soggiorno', 8: 'bagno' }, m: `
###WW#####W####WW####
#LL..A#vv.lw#A..LL..#
#LL...#.....#...LL.C#
#C..1.#B..2.#.3.....#
###+#####+######+####
#.....4.............#
###+##+###____#######
#jj.#w8#......J#lcFD#
#...#lB#y......#....W
W.5.####...7...#H6..W
WsR.#..........#D...W
#...#.dd..dd...#....#
#A.C#.........._stts#
#####q.......y.#stts#
####C.........A######
####WW###E###WW######` },
  ],
  casa_tua: [ // casa tua: si entra nell'ingresso (qui c'è lo svuotatasche con la chiave), il ripostiglio è l'unica stanza chiusa a chiave
    { r: { 1: 'camera', 2: 'bagno', 3: 'camera', 4: 'corridoio', 5: 'cucina', 6: 'soggiorno', 7: 'ripostiglio', 8: 'ingresso' }, m: `
###WW####W####WW#####
#LL..A#vlwu#A.LL...C#
#LL...#....#..LL....#
#C.1..#B.2.#....3...#
###+####+####+#######
#........4.......#SS#
##_####_____####.#..#
#lcDFH#......Jy#.*7T#
W.....#.jj.q...#_#..#
W.5..C#.....6..#.#SS#
#sttsy#..dd....#.####
#stts._........_...C#
#A...y#.......A#8...#
###WW####WW#######E##` },
  ],
  condominio: [ // pianterreno: l'atrio e quattro appartamenti
    { r: { 1: 'atrio', 2: 'soggiorno', 3: 'camera', 4: 'bagno' }, m: `
###WW####WW##W###W##WW####WW###
#lcDF..#LL.A#.v#v.#A.LL#..FDcl#
#......#LL..#.l#l.#..LL#......#
#stt..2#..3.#4B#B4#.3..#2..tts#
#stt...+....+.u#u.+....+...tts#
#...dd.#C..j#..#..#j..C#.dd...#
###+#######################+###
#..............1..............#
#####+#######_____#######+#####
#lcDF..#LL.A#y...y#A.LL#..FDcl#
#......#LL..#.....#..LL#......#
#stt.2.+..3.#..1..#.3..+.2.tts#
#stt...###+##.....##+###...tts#
W...dd.#vw4B#.....#B4wv#.dd...W
###WW#########EE#########WW####` },
    { r: { 1: 'atrio', 2: 'soggiorno', 3: 'camera', 4: 'bagno', 5: 'cucina', 6: 'ripostiglio' }, m: `
###WW###W###WW####WW###W###WW###
#LL..A#vwu#cDlF##FlDc#uwv#A..LL#
#LL.3.#.4B#...5##5...#B4.#.3.LL#
#C....#..l#.stt##tts.#l..#....C#
###+###+###_########_###+###+###
#..............##..............#
#q.dd...2...jj.##.jj...2...dd.q#
#......yC......##......Cy......#
##########+##########+##########
#..T6.*...........1...........y#
#..S..#.y.####______####.y.....#
#######........................#
###############EE###############` },
  ],
  cascina: [
    { r: { 1: 'cucina', 2: 'camera', 3: 'camera', 4: 'corridoio', 5: 'bagno', 6: 'cantina', 7: 'soggiorno' }, m: `
###WW####WW###WW###W####
#LL..A#A..LL#...jj#.vwl#
#LL.2.#.3.LL#C...R#..5u#
#C....#.....#..2s.#...B#
###+#####+####+#####+###
#...........4..........#
####____##+########__###
#lcNFD.#K..S#q......yjj#
W......#K..S#....7.....W
W.sttts#..6S#.ddd......W
W.sttts#T..S#.....stts.W
#.sttts#T..K#H....stts.#
#D...1J#####......stts.#
#D....______C.........A#
###WW####EE##WW###WW####` },
    { a: [0, 260], r: { 1: 'cucina', 2: 'camera', 3: 'camera', 4: 'bagno', 5: 'cantina', 6: 'corridoio' }, m: `
###WW#####WW####WW###
#lcND.F#LL..A#A...LL#
#......#LL...#....LL#
#.stts.#.2..C#C.3...#
W.stts.###+#####+####
W.stts.#....6......j#
#.....__...........y#
#Dy1...###+####+#####
#.....H#vw.#KT..S..S#
W.dd..q#..4#....5..S#
WJdd...#uB.#K.KK...S#
####E####W#####WW####` },
  ],
  box: [
    { a: [0, 45], r: { 1: 'garage' }, m: `
#########
#T.TS.SS#
#.......#
#.Xx...S#
#.xx.1.S#
#.xx...K#
#.xx...K#
#.......#
###EEE###` },
    { a: [0, 45], r: { 1: 'garage' }, m: `
########
#STT.SS#
#......#
#K.....#
#K..1..#
#S....u#
#......#
##EEE###` },
    { a: [45, 1e9], r: { 1: 'garage', 2: 'ripostiglio' }, m: `
###############
#T.TT.S#SS.SSD#
#......#......#
#.Xx...#..2..T#
#.xx...#.....T#
#.xx.1.###+####
#.xx.........S#
#.......Xx...S#
#K......xx...K#
#K......xx...K#
#.......xx....#
#.............#
####EEE########` },
  ],
  // l'hangar degli idrovolanti (e, piccola, la rimessa dei campi volo)
  hangar: [
    { a: [0, 200], r: { 1: 'rimessa', 2: 'ufficio' }, m: `
###W######WW###
#TTTT....#RC.A#
#........#....#
#...1....+..2.#
#KK......#LL.t#
#KK......#LL.s#
#........######
#SS.........KK#
#SS..........C#
#####EEE##W####` },
    { a: [200, 9999], r: { 1: 'rimessa', 2: 'ufficio', 3: 'bagno' }, m: `
####WWW######WWW########
#TTTT.TTTT....KK.KK#RCA#
#..................#...#
#..................+.2.#
#SSS...............#tsL#
#SSS......1........#..L#
#..................#####
#K.................#vwB#
#K.................+.3l#
#..................#####
#SSS.....KK.KK.......KK#
#SSS..................C#
#......................#
#########EEE####WWW#####` },
  ],
  capannone: [
    { r: { 1: 'magazzino', 2: 'ufficio', 3: 'bagno', 4: 'spogliatoio' }, m: `
##########################
#SSSSSS..SSSSSS..KK.KK.KK#
#...............1........#
#........................#
#SSSSSS..SSSSSS..KK.KK.KK#
#SSSSSS..SSSSSS..KK.KK.KK#
#........................#
#........................#
#SSSSSS..SSSSSS....TTT.TT#
#........................#
#........................#
#.KK.KK..........#+####+##
#.KK.KK.....Xx...#...#..A#
#...........xx...#R.y#4.A#
#.KK.KK.....xx...Ws2C#w..#
#.KK.KK.....xx...#R..#l.A#
########EEE##########W####` },
    { r: { 1: 'officina', 2: 'ufficio', 3: 'bagno' }, m: `
###WWW####WWW####WWW###
#TTT..TTT..TTT.#vw..lB#
#..............#...3..#
#..............##+#####
#.TT..TT..TT..........#
#.TT..TT..TT....1....K#
#....................K#
#.....................#
#.TT..TT..TT..KK..KK..#
#.TT..TT..TT..KK..KK..#
#.....................#
######................#
#A.R.+..........SSSSSS#
W..s.#................#
W.2..#................#
#C.jy#KK.KK......KK.KK#
#############EEE#######` },
  ],
  fienile: [
    { r: { 1: 'fienile' }, m: `
####################
#hhhh.hhhh...hh.T.T#
#hhh...hh....h....K#
#h.................#
#.....fffffff......#
#.....f.....f.....K#
#.....f..o........K#
#.....f.....f......#
#hh...fffffff.....S#
#hhh......1.......S#
#hhhh........hh....#
########EEE#########` },
    { r: { 1: 'fienile' }, m: `
################
#hhhhh..hhhhhh.#
#hhhh....hhhh..#
#..............#
#o.........T..T#
#.....1........#
#.ffff....ffff.#
#.f..........f.#
#.f..........f.#
#hh....KK....hh#
#hhh........hhh#
######EEE#######` },
  ],
  barcone: [ // sottocoperta: cabina, bagno, salone con cucina, ricovero dei cavalli; sotto, cabina ospiti, sala macchine, timoneria coperta, cambusa
    { r: { 1: 'camera', 2: 'bagno', 4: 'soggiorno', 5: 'scuderia', 6: 'officina', 7: 'camera', 8: 'corridoio', 9: 'magazzino' }, m: `
####WW###W###WW####WW###WW#####
#LL..AC#vwl#DFlcNm..jjj#o.fo..#
#LL...C#..u#..........y#..f...#
W.1...y#2B.#4bbb..sts.q#..f..5W
#......#...#.ggg..sts..#......#
###+#####+##___________###+####
W.............................W
#...........dddd..8.....y.....#
###+#######+####_____####+#####
#LL..AC#T.6..SS#Q....#KK.9.DDS#
#LL.7..#TT...GG#Q...y#K......S#
####WW########W##EEE###WW######` },
  ],
  ...PIANTE_ISOLA, // il castello (castello.js)
  isola: [ // la casa dell'isola: camera, bagno, camera degli ospiti, magazzino; corridoio; cucina, soggiorno, officina; la veranda. È vuota: la arredano i lavori (isola.js)
    { fisso: 1, r: { 1: 'camera', 2: 'bagno', 3: 'camera', 4: 'magazzino', 5: 'corridoio', 6: 'cucina', 7: 'soggiorno', 8: 'officina', 9: 'veranda' }, m: `
###W##W##W####W##W####W##W###
#.......#....#......#.......#
#.......#....#......#.......#
W...1...#..2.#..3...#...4...W
#.......#....#......#.......#
####+######+####+#######+####
W.............5.............W
#...........................#
####+########__#########+####
#.......#...........#.......#
#.......#...........#.......#
W...6...#.....7.....#...8...W
#.......#...........#.......#
#.......#...........#.......#
###W##W###W##_##W##W##W##W###
W.............9.............W
W...........................W
#WWWWWWWWWWWWWEWWWWWWWWWWWWW#` },
  ],
  faro: [ // il magazzino dell'isola: a sinistra il laboratorio e l'ingresso, a destra i materiali
    { fisso: 1, s: { z: 'banco', i: 'stufa', M: 'cassa' }, r: { 1: 'officina', 2: 'magazzino', 3: 'soggiorno' }, m: `
###W#W####W##W###
#TT..C.#SS....SS#
#......#........#
W...1..+..KK....W
#.zz.zz#........#
#......#...2....#
#C....R#........#
###+####MM....MM#
#i....A#........#
W..3...#SS....SS#
#L..tg.#....K...#
####E############` },
  ],
  maneggio: [ // la scuderia: corsia al centro, box dei cavalli sui due lati, in fondo selleria e fienile
    { r: { 1: 'scuderia', 2: 'selleria', 3: 'fienile' }, m: `
########################
#A.A.D.T#hhhh.hhh.hhhhh#
#.......#hhh...h...hhhh#
#A..2...#h.............#
#D.s..T.#......3.....hh#
####+#######____########
#......................#
#f.fff.fff.fff.fff.fff.#
#...f...f...f...f...f..#
#o..f..of...f..of...f..#
#ffffffffffffffffffff..#
#......................#
#h.........1...........#
#......................#
#..ffffffffffffffffffff#
#..f...f...f...f...f...#
#..fo..f...fo..f...fo..#
#..ff.fff.fff.fff.fff.f#
#......................#
##########EEE###########` },
  ],
  stalla: [ // cascine (e ville delle partite vecchie) che tengono cavalli: i box, il fienile e la stanza di chi ci lavora
    { r: { 1: 'scuderia', 2: 'cucina', 3: 'fienile' }, m: `
#######################
#o...f...f...o#hhh.hhh#
#....f...f....#hh...hh#
#.............#h..3..h#
#fffff...fffff#......T#
#o...f...f...o#.....TS#
#.............#......K#
#fffff...fffff###__####
#..........1..........#
#hh.........######+####
#hhh........#lcD..LL.A#
#K..........W...2.LL..W
#TS.........#stts....C#
######EEE#######WW#####` },
    { a: [0, 220], r: { 1: 'scuderia', 2: 'cucina' }, m: `
#################
#o..f...f...f..o#
#...f...f...f...#
#...f...f...f...#
#ff.fff.fff.f.ff#
#.......1.......#
#hh............K#
#hhh..........TS#
####+####....####
#LL..lcD#....hhh#
#LL.2...#.....hh#
#A...stt#......h#
###WW######EEE###` },
  ],
  chiesa: [
    { r: { 1: 'chiesa', 2: 'sacrestia', 3: 'sacrestia' }, m: `
#######W#W#######
#Z.R#.......#Z..#
#.s.#...a...#..y#
#.2.+.......+.3.#
#Z.C#.......#jj.#
#####.......#####
W...............W
#.ppppp...ppppp.#
#...............#
W.ppppp...ppppp.W
#...............#
#.ppppp...ppppp.#
W...............W
#.ppppp.1.ppppp.#
#...............#
W.ppppp...ppppp.W
#...............#
#.ppppp...ppppp.#
#...............#
#y.............y#
#######EE########` },
  ],
  scuola: [
    { r: { 1: 'corridoio', 2: 'aula', 3: 'ufficio', 4: 'bagno', 5: 'mensa', 6: 'ripostiglio' }, m: `
###WWW#####WWW#####WWW#####WWW###
#..nnn..#..nnn..#..nnn..#..nnn..#
#C.R....#C.R....#C.R....#C.R....#
#..s....#..s....#..s....#..s....#
#.t.t.t.#.t.t.t.#.t.t.t.#.t.t.t.#
#.s.s.s.#.s.s.s.#.s.s.s.#.s.s.s.#
W.t.t.t.#.t.t.t.#.t.t.t.#.t.t.t.W
W.s.s.s.#.s.s.s.#.s.s.s.#.s.s.s.W
#...2..j#...2..j#...2..j#...2..j#
####+#######+#######+#######+####
#...............................#
#y..............1..............y#
##+###+###+#........####+#####+##
#w.w#w.w#..#........#A.R.C#Dlc.F#
#...#...#..#........#..s..#.....#
#.4.#.4.#6.#........W.....#ttt5.#
#l.l#l.l#..#........W.3s..#ttt..#
#B..#B..#SS#y......y#C.R.A#sss..#
################EE#######W###W###` },
  ],
  bar: [
    { r: { 1: 'bar', 2: 'bagno', 3: 'cucina' }, m: `
####################
#lcNF.D#DFSSSS#w.lB#
#......#......#..2.#
#.3.tt.+.....m#....#
#D.....#bbb.br##+###
########ggg........#
#..................#
W.stts..stts..stts.W
W.stts..stts..stts.W
#..................#
#y.........1.......#
W.stts..stts....dd.W
W.stts..stts....tt.W
#y................y#
####WWW##EE##WWW####` },
    { r: { 1: 'bar', 2: 'bagno', 3: 'magazzino' }, m: `
################
#S.SFD#SFSF....#
#.3...+......mb#
#S...S#bbb.br.b#
#######ggg....b#
#w.l#........gb#
#.2.+..........#
#B..#....stts..W
#####....stts..W
#j..........1..#
W.sts..sts.....#
W..............#
#q..sts...sts.y#
####WW##E##WW###` },
  ],
  alimentari: [
    { r: { 1: 'negozio', 2: 'magazzino' }, m: `
##################
#KK.SSS.#FFF.SSSS#
#....2..+........#
#D.K..F.#.SSSSSS.#
#########.SSSSSS.#
#SSSS............#
#......SSSSSSS...#
#.SSSS.SSSSSSS..F#
#.SSSS..........F#
#...............F#
#bbbr....1......F#
#..s....SS.SS....#
#C..b...........y#
###WWW##EE##WWW###` },
  ],
  supermercato: [ // le casse davanti, le corsie dei reparti, i banchi frigo sul fondo, il magazzino dietro
    { r: { 1: 'negozio', 2: 'magazzino', 3: 'ufficio', 4: 'bagno' }, m: `
################################
#KK.KK.KK.SS.SS#R.C.#w.w#KK.K.K#
#...........2..+.s3.#.4.#..2..K#
#KK.KK.KK.SS.SS#A..j#l..#.....K#
######+###########+###+###+#####
#FFFFF.FFFFFFFF...............b#
#......................c.....t.#
#..SSSSSSSS..SSSSSSSS..bbbbbb..#
#..SSSSSSSS..SSSSSSSS..........#
#F............................S#
#F............................S#
#F.SSSSSSSS..SSSSSSSS..SSSSS..S#
#F.SSSSSSSS..SSSSSSSS..SSSSS..S#
#F............................S#
#F..............1.............S#
#..SSSSSSSS..SSSSSSSS..SSSSS...#
#..SSSSSSSS..SSSSSSSS..SSSSS...#
#..............................#
#..............................#
#.....rb..rb..rb..rb..rb.......#
#.....sb..sb..sb..sb..sb.....y.#
#.kk...........................#
#.kk..........................y#
####WWWWWW####EEE####WWWWWW#####` },
  ],
  farmacia: [
    { r: { 1: 'farmacia', 2: 'laboratorio', 3: 'bagno' }, m: `
###############
#PPPPPP.#l.wB##
#.......+..3.##
#.tt.2..#######
#.tt..R.##PPPP#
#C....s.#R....#
#######+#bbrb.#
#PPPP.........#
#.........1...#
#P...PP.PP...P#
#P...........P#
#..ss......y..#
###WWW##E##WW##` },
  ],
  ferramenta: [
    { r: { 1: 'negozio', 2: 'magazzino' }, m: `
####################
#KK.KK.SS#TTTTTTTTT#
#...2....+.........#
#KK...SSS#.SSSSSSS.#
##########.SSSSSSS.#
#TTTTT.............#
#......TTTT.SSSS...#
#.SSSS.TTTT.SSSS..S#
#.SSSS............S#
#..........1......S#
#bbbr...SSS.SSS...S#
#..s....SSS.SSS....#
#C..b.............K#
####WWW##EE##WWW####` },
  ],
  distributore: [
    { r: { 1: 'negozio', 2: 'magazzino', 3: 'bagno' }, m: `
################
#SS.KK#w.l#FFFF#
#...2.+...#....#
#SS..T#.3B#....#
####+###+##....#
#..............#
#.SSSS.SSS....F#
#.SSSS.SSS....F#
#.........1....#
#mbbr..........#
#...s....kk..y.#
###WWW##E##WWW##` },
  ],
  municipio: [ // atrio con lo sportello, uffici, e in fondo la porta blindata del rifugio antiatomico
    { r: { 1: 'atrio', 2: 'ufficio', 3: 'rifugio', 4: 'bagno', 5: 'sala', 6: 'archivio' }, m: `
############################
#Y.YYY.L.L.L#jjjjj#R.s.R.jj#
#...........#.....#.......A#
#..3...tt.B.#.s.2.#.2...s..#
#Y.....tt.w.#.RR.C#C....R.C#
#Y.D.D.L.L.L####+######+####
######*######..............#
#................1.........#
#..y..........y.......y....#
##+#####+####.......###+####
#w.w#R..sj#..........#.....#
#.4.#..2..#..bbbrbb..#sssss#
#l.B#R.s.C#..........Wsssss#
#######+###..........#..5..#
#......6..#..........#..RR.#
#SS.SS.AA.#y........y#.....#
##############EE######WWW###` },
  ],
  armeria: [ // davanti il negozio, dietro una seconda porta la stanza blindata
    { r: { 1: 'negozio', 2: 'blindata', 3: 'laboratorio' }, m: `
###############
#A.A.A.A.#TT.K#
#........#..s.#
#..2..tt.#3...#
#.....tt.#C...#
#####*#####+###
#.............#
#bbbbCbbbr....#
#.............#
#S...S..S....S#
#....S..S.1...#
#S...S..S....S#
#y............#
###WWW#E##WWW##` },
  ],
  brico: [
    { r: { 1: 'negozio', 2: 'magazzino', 3: 'ufficio' }, m: `
################################
#KK.KK.KK.KK.KK.KK.KK#R.C#KKKKK#
#....................#.s.#.....#
#..........2.........+.3.#KK.KK#
#KK.KK.KK.KK.KK.KK.KK#A..#..2..#
########___############+###_####
#..............................#
#.SSSSSS..SSSSSS..TTTTT..KK.KK.#
#.SSSSSS..SSSSSS..TTTTT..KK.KK.#
#..............................#
#..............................#
#.SSSSSS..SSSSSS..TTTTT..KK.KK.#
#.SSSSSS..SSSSSS..TTTTT..KK.KK.#
#...............1..............#
#..............................#
#.SSSSSS..SSSSSS..TTTTT..yyy.y.#
#.SSSSSS..SSSSSS..TTTTT........#
#........................yyy.y.#
#.....rb..rb..rb...............#
#.....sb..sb..sb............kk.#
#...........................kk.#
####WWWWWW####EEE####WWWWWW#####` },
  ],
  sport: [
    { r: { 1: 'negozio', 2: 'magazzino', 3: 'bagno', 4: 'camerini' }, m: `
##################
#SS.SS.S#s.s#w.lB#
#....2..#...#..3.#
#SS.SS.S#.4.#....#
###+#####_#####+##
#................#
#AAA..SSSS..AAA..#
#.....SSSS.......#
#AAA......1.AAA..#
#...........AAA..#
#SS..SSSS........#
#....SSSS...bbbr.#
#SS..........s..C#
#y...............#
###WWW##EE##WWW###` },
  ],
  ospedale: [
    { r: { 1: 'corridoio', 2: 'corsia', 3: 'ambulatorio', 4: 'magazzino', 5: 'bagno', 6: 'sala' }, m: `
###WW##WW##WW###WW##WW##WW####
#L.L.L.L.L.L#L.L.L.L.L.L#w.w.#
#L.L.L.L.L.L#L.L.L.L.L.L#....#
#...........#...........#..5.#
#.....2...C.#.....2...C.#l.lB#
#A........A.#A........A.##+###
######+###########+######....#
#.......................1....#
#y...........................#
###+#####+######___######*####
#A..l#A...l#.......#SS.SS.SS.#
#....#.....#y......#.........#
#L.3.#L.3..#.......#SS.SS.SS.#
#L..R#L...R#.......#A...4....#
#C..s#C...s#......y#A.SS.SS.S#
############.......###########
#ss.ss..............ss.ss...y#
W............................W
#..........6...bbbr..........#
#ss.ss.........C.s.......dd.y#
####WWW####EE####WWW##########` },
  ],
  ambulatorio: [
    { r: { 1: 'sala', 2: 'ambulatorio', 3: 'bagno' }, m: `
###WW#####WW###W####
#L..lA#L...lA#vw.lB#
#L....#L.....#..3..#
#..2..#...2..#.....#
#C.sR.#C..sR.###+###
#####+####+##......#
#..................#
#sssss.........1...#
W..................W
W.ss.ss......bbbr..W
#.ss.ss......C.s...#
#y................y#
###WWW###E###WWW####` },
  ],
  veterinario: [
    { r: { 1: 'sala', 2: 'ambulatorio', 3: 'bagno', 4: 'ricovero' }, m: `
###WW#####WW###W###
#A.A.l#fff.fff#wlB#
#.....#..f..f.#...#
#.tt..#..f..f.#.3.#
#.tt.2#f...f..##+##
#C..sR#..4....#...#
###+####+######...#
#.................#
#sss.......1......#
W......SS...bbbr..W
W.sss.......C.s...W
#y...............y#
###WWW###E###WWW###` },
  ],
  bunker: [ // uno dei cinque ricoveri nella roccia: nessuna finestra, un corridoio e le stanze ai lati
    { fisso: 1, r: { 1: 'guardia', 2: 'camerata', 3: 'ufficio', 4: 'magazzino', 5: 'infermeria', 6: 'mensa', 7: 'corridoio' }, m: `
################################
#L.L.L.L.L.L#PP.B.#S.S.S.S#R.jj#
#L.L.L.L.L.L#.....#.......#s...#
#...........#..5..#...4...#..3.#
#.....2.....#L.L.L#S.S.S.S#...C#
#L.L.L.L.L.L#L.L.L#.......#A...#
#L.L.L.L.L.L##+######+######+###
#...........+..................#
#L.L.L.L.L.L#.........7........#
#L.L.L.L.L.L#..................#
################+#######____####
#A.A.A.............#..ss.ss.ss.#
#..................#..tt.tt.tt.#
#.R...t.....1......+..tt.tt.tt.#
#.s...s............#..ss.ss.ss.#
#..................#.....6.....#
#..................#.DDc..l..s.#
########EE######################` },
  ],
  centro: [ // il centro di accoglienza: brande, infermeria, registri, mensa; dietro la porta chiusa il deposito dell'esercito
    { r: { 1: 'atrio', 2: 'infermeria', 3: 'ufficio', 4: 'armeria', 5: 'mensa', 6: 'magazzino' }, m: `
################################
#A.A.A.A.A#KK.KK.KK#PP.PP#L.L.L#
#.........#........#.....#L.L.L#
#..4......#...6....#..2...sssss#
#.tt.tt...#........#..........B#
#.tt.tt...#........#Rs...#L.L.L#
#.........#........#.....#L.L.L#
#####*#######____#####+#########
#..............................#
#.............1................#
#.L.L.L.L.L.L.......######+#####
#.L.L.L.L.L.L.......#TTT.R.C.CC#
#...................#....s.3...#
#.L.L.L.L.L.L.......######+#####
#.L.L.L.L.L.L.......#ss..5..ss.#
W...................#tt.....tt.W
W.S.S.S.S.S.........+tt.....tt.W
#...................#ss.Dc..ss.#
###WWW########EE##########WW####` },
  ],
  carabinieri: [
    { r: { 1: 'atrio', 2: 'ufficio', 3: 'armeria', 4: 'camerata', 5: 'bagno', 6: 'corridoio' }, m: `
###WW####WW#####WW##WW#####
#R.sC#R..sC#L.L.L.L.L#w.w.#
#....#.....#L.L.L.L.L#...B#
#.2..#..2..#.....4...+.5..#
#A..j#j...j#A.C.A.C.A#l.v.#
##+#####+########+#####+###
#.........................#
#y..........6.............#
######*####_____######+####
#A.A.A.A.#.........#R..sjj#
#........#.........W......#
#..3.....#.bbbrbb..W..2...#
#A.A..C.C#...1.....#C.R.C.#
##########.........#...s..#
#........ss.....ss.#......#
###########EE####WW###WW###` },
  ],
  pompieri: [
    { r: { 1: 'rimessa', 2: 'camerata', 3: 'ufficio', 4: 'bagno', 5: 'cucina', 6: 'spogliatoio' }, m: `
###WW######WW#####WW######
#L.L.L.L#A.A.A.A#lcF.D#wv#
#L.L.L.L#.......#.....#.4#
#...2...+.......+.5...+..#
#A.A.A..#A..6..A#.tt..#lB#
###########__#############
#........................#
#TT..Xx......Xx....Xx..KK#
#....xx......xx....xx..KK#
#TT..xx......xx....xx....#
#....xx..1...xx....xx..KK#
#TT....................KK#
#####+##.................#
#C.sR.y#..............TTT#
W...3..#.................#
########EEEE###EEEE#######` },
  ],
  officina: [
    { r: { 1: 'officina', 2: 'ufficio', 3: 'bagno' }, m: `
###WWW####WWW#########
#TTT.TTT.TT.TT.#w.l.B#
#..............#..3..#
#..............##+####
#..Xx....Xx.........K#
#..xx....xx.........K#
#..xx....xx....1....K#
#..xx....xx..........#
#...................K#
#...................K#
#######.............K#
#R..Cj#..............#
W.s...+...A.A.A..KK..#
W..2..#..............#
#A.ss.#..............#
##WW######EEE#########` },
  ],
  elettronica: [
    { r: { 1: 'negozio', 2: 'magazzino' }, m: `
##################
#SSSS.SS#qqqqqqqq#
#....2..+........#
#SS.SSSC#........#
#########.SSSSSS.#
#uuu......SSSSSS.#
#................#
#FFF..SSSS..SSSS.#
#.....SSSS..SSSS.#
#.........1......#
#qq.....SS..bbbr.#
#.......SS..C.s..#
#y...............#
###WWW##EE##WWW###` },
  ],
  abbigliamento: [
    { r: { 1: 'negozio', 2: 'magazzino', 3: 'camerini' }, m: `
################
#SSSS.S#s.s.s.s#
#...2..#.#.#.#.#
#SS.SSS#...3...#
###+####__###__#
#..............#
#.AAAA..AAAA..S#
#.............S#
#.AAAA..AAAA..S#
#........1....S#
#.tt.....tt....#
#.tt.....tt....#
#.........bbbr.#
#y........C.s..#
###WWW#EE##WWW##` },
  ],
  panetteria: [
    { r: { 1: 'negozio', 2: 'laboratorio', 3: 'bagno' }, m: `
#############
#NN.lD.D#w.B#
#.......+.3l#
#.ttt...#####
#.ttt.2....S#
#D......KS..#
####+########
#SSS.SSSSSSS#
#...........#
#bbbbbbbbr..#
#...........#
W.sts..1....#
W.sts.....y.#
###WW##E##WW#` },
  ],
  macelleria: [
    { r: { 1: 'negozio', 2: 'laboratorio', 3: 'cella' }, m: `
###############
#FF.FF#lt.tt.l#
#.....#.......#
#..3..+..2....#
#FF.FF#.tt..C.#
##########+####
#SSSSSS.......#
#.............#
#SSSSSSSbbr...#
#.............#
#.......1.....#
W.ss........y.#
###WWW#E##WWW##` },
  ],
  vivaio: [
    { r: { 1: 'serra', 2: 'magazzino' }, m: `
#WWWWWWWWWWWWWWWWWWWWWW#
#yyyyy.yyyyy.yyyyy#KK.K#
W.................#...T#
W.ttttt.ttttt.....+.2.T#
W.ttttt.ttttt.yyy.#KK.S#
W.................######
W.yyyyy.yyyyy.........S#
W.yyyyy.yyyyy.yyy.....S#
W.....................S#
W.ttttt.ttttt....1.....#
W.ttttt.ttttt..........#
W................TTT..K#
W.yyyyy.yyyyy..........#
W.................bbbr.#
W.kk..............C.s..#
#WWWWWWWWWEEWWWWWWWWWWW#` },
  ],
  agrario: [
    { r: { 1: 'magazzino', 2: 'ufficio' }, m: `
########################
#KK.KK.KK.KK.#hhhh.hhhh#
#............#hhh...hhh#
#KK.KK.KK.KK.#.........#
#KK.KK.KK.KK..........h#
#......................#
#TTTTTT..TTTTTT..TTTT..#
#TTTTTT..TTTTTT..TTTT..#
#..........1...........#
#A.A.A.A.........Xx....#
#................xx....#
#########........xx....#
#R.s.C.j#bbbr....xx....#
W..2....+..s...........#
#A....y.#..............#
##WWW########EEE########` },
  ],
  posta: [
    { r: { 1: 'sala', 2: 'magazzino', 3: 'ufficio' }, m: `
###################
#SS.SSSS.SS#R.s.jj#
#..........+......#
#SS.SSSS.SS#..3...#
#....2.....#A.C.R.#
#SS.SSSS.SS#...s..#
###+###########+###
#.R...R...R...R...#
#.s...s...s...s..C#
#bbbrbbbrbbbrbbb_b#
#.................#
#.......1.........#
#ss.ss........tt..#
#y................#
####WWW##E##WWW####` },
  ],
  banca: [
    { r: { 1: 'sala', 2: 'caveau', 3: 'ufficio' }, m: `
#####################
#AAAAA.#R.s.C#R.s.jj#
#......#.....#......#
#A..2..#..3..#..3...#
#A.....#s.s.y#A.s.s.#
###*######+######+###
#...................#
#.sR.sR.sR.sR..C..C.#
#bbrbbbrbbbrbb_bbbbb#
#...................#
#.dd....1.....ss.ss.#
#...................#
#y.................y#
####WWW##EE##WWW#####` },
  ],
  rifugio_alpino: [
    { r: { 1: 'refettorio', 2: 'camerata', 3: 'cucina', 4: 'bagno' }, m: `
###WW###W###WW####WW####
#L.L.L#wv.#L.L.L#lcND.D#
#L.L.L#...#L.L.L#......#
#..2..#l4B#..2..#.3..F.#
#A...A#...#A...A#C.tt..#
###+###+#####+#######+##
#......................#
#H.stttts.stttts..bbbr.#
W..stttts.stttts....s..W
W...........1..........W
#J.stttts.stttts...jj.C#
#y.stttts.stttts......A#
###WW#####E####WW###WW##` },
  ],
  bivacco: [
    { r: { 1: 'bivacco' }, m: `
###W###
#L.A.L#
#L...L#
#H.1..#
#L.t.L#
#LC..L#
###E###` },
  ],
  baita: [
    { r: { 1: 'baita', 2: 'camera' }, m: `
###WW#######
#LL.A#..lcD#
#LL..#.....#
#.2.C#stts.#
###+##stts.W
#..........W
#H....1...J#
#..dd...j.C#
###WW#E#####` },
    { r: { 1: 'baita' }, m: `
####WW####
#LL.A.lcD#
#LL......#
#J...stts#
W..1.stts#
W........#
#H..d...C#
#####E####` },
  ],
};
