// The Last Winter: logica principale.
import './compat.js';
import { drawFigure } from './figure.js';
import { checkpointsNear, resetCheckpoints, CORPS, drawCheckpoint, drawFlashGlow, flashPhase } from './checkpoints.js';
import { playScene } from './intro.js';
import { startTitleFx } from './titlefx.js';
import { ARMERIA_STOCK, CENTRO_STOCK, LORE, HOME_GEAR, ITEMS, STRUCTS, RECIPES, IN_ALT, LOOT, RADIO, LAND, START, START_GPS, HOME_GPS, CHIP, TOWNS, WORLD, WORLD_KEY, sameWorld, BOTT_L } from './data.js';
import { freno, landAt, loadMap, toKm, TILE, BIG, SUB, pixToHex, hexCenter, elevAt, slopeAt, snowLine, townsKm, empAt, radBaseAt, decay, destructionAt, hexComposition, key, hexDist, hash, rng, nearestTown, landName, HEX_DIRS } from './world.js';
import { isDoor, homeLot, homeTile, startTile, L, G, O, getLot, tileAt, buildingAt, carAt, blocks, groundBlocks, innerOf, CONTAINER_LOOT, OBJ_NAME, STRUCT_IDS, clearLots, dropLots, setConStalla, lotKind, setSite, BTYPES, containerInfo , vehOcc } from './local.js';
import { initMusic, update as musicUpdate, sting, toggleMusic, musicOn, musicVol, setMusicVol, musicDebug, introScene, duckMusic } from './music.js';
import { sfxEngine, sfxUpdate, sfxLog, step as sfxStep, door as sfxDoor, rummage as sfxRummage, hammer as sfxHammer, bang as sfxBang, play as sfxPlay, thunder as sfxThunder, toggleSfx, sfxOn, sfxVol, setSfxVol, sfxDebug, stage as sfxStage, sfxShot, sfxImpact, sfxMelee, sfxBomb, sfxTool } from './sfx.js';
import { PLAY, MELODIES, melodiesOf, player, score } from './strumenti.js';
import { CASSETTE, MC, MC_RADIO, TROVA, PILE as PILE_ST, PILE_ORE, VOLUMI, embedUrl, mangianastri, drawStereo } from './stereo.js';
import { deal, table, won } from './solitario.js';
import { GUIDE, guideById } from './guide.js';
import { RIFUGI, rifById, rifAtLot, quota, valuta, ORDINI, DIFFICOLTA, LOMBARDIA, inquadra, segno, disegnaGuida, rifugioSotto } from './rifugi.js';
import { wxAt, wxSit, wxNext, wxLabel, feltT, WX_T0 } from './weather.js';
import { VEH, makeVeh, vehForBld, rimorchioForBld, canTow, roadCarsAlong, vehPts, vehHas, vehTiles, cantStart, vmax, roadsFor, TRACKS } from './vehicles.js';
import { BOATS, YOU_KG, DOG_KG, CELL, boatChance, makeBoat, cellRoll, cellSeed, cellPoint, leakOf, hullTxt, boatKmh, boatDist, drawCrew } from './barche.js';
import { OPERE, RECUPERO, MACERIE, ACQUA_MAX, FIENO_MAX, ORTO, STALLA, PANNELLI, PONTILE, ISOLA, centro, suIsola, distIsola, drawIsola, segnaFatti } from './isola.js';
import { BARGES, PORTI, LECCO, H2O_MAX, HAY_MAX, USE, DECK, newBarge, bargeOut, PAN0, PAN_MAX, ACC, ACC_MAX, battMax, panK, rotte, lungo } from './barcone.js';
import { BARR, RAID, HIT_EVERY, barrMax } from './barricate.js';
import { TRAPS, TRAP_GROUPS, trapClass, trapHour, spotChance, baitFor, drawTrap, drawHeld } from './trappole.js';
import { CAVO, SRC, LOAD, POMPA, RIC, isEnergy, sunK, dirtRate, panelW, genOn, genW, litersH, stored, capOf, gridMin, canGive, give, makeNets, drawEnergy, drawEnergyFx, drawCable } from './energia.js';
import { buildSprites, drawLocal, drawDarkness, drawAsh, drawRain, drawSnow, drawFog, drawSnowCover, drawPuddle, tileSize, drawInWater, setStructLookup, setTrapLookup, setBackLookup, setDoorKnown, setBarrLookup, setShutLookup, setStallaLookup, doorPose } from './render.js';
import { drawNitrito } from './stalla.js';
import { isPocket, geo, pocketCorner } from './interiors.js';
import { besideSpot, petFree, drawMount } from './npc.js';
import { SKILLS, LEVELS, LEVEL_NAMES, MANUALS, levelOf } from './skills.js';
import { skillsHtml, skillDetail, skillLinks, skillStart } from './abilita.js';
import { indoleDi, forzaTua, forzaLoro, paura, scegli, cedimento, intimazione, gridoPorta } from './cervello.js';
import { PIANI, npcs, spawnGroup, updateNpcs, drawNpcs, clearNpcs, lineOfSight, setAlto, NPC_DEF, DROPS, ZOPPO, drawNpcPortrait } from './npc.js';
import { playerLook, drawCharacter, npcLook } from './character.js';
import { MISURE, MIGLIORIE, CHIOMA, misura, sopra, schermo, grande, alberoGrande, drawChioma, drawCasetta } from './casetta.js';
import { innevato } from './neve.js';
import { BINO, horizon, lenses, inLens, drawHidden, drawBino } from './binocolo.js';
import { SASQ, FRASI, DIARIO, URLA, attesa, attesaUrlo, cerca, fugge, muovi, drawSasquatch } from './sasquatch.js';
import { gente, VUOTO, selvatico, INCONTRO, DA_LONTANO } from './fauna.js';
import { DRONE, DRONE_LAP, MARK, PRATICA, SILENZIO, START_A, pilot, raggio as scoutR, sweptOver, drawDrone, drawScan } from './drone.js';
import { CANNE, ESCHE, ACQUE, PESCI, cheAcqua, abbocco, giudizio, chiAbbocca, porzioni, finestra, reggeKg, aRiva, nuovaLotta, lotta, drawPesce, drawLenza, drawPresa } from './pesca.js';
import { REACH, SCOPE, AIM, FAMILIES, FAMILY_OF, MANO, practiceXp, ringPoints, drawStuck, drawFallen, drawTiroMark, drawTiroEdge, aimChance, aimDamage, drawAim, drawShots } from './aim.js';
import { RETI, PISTA, CONTORNO, PILE, CARICA, ASCOLTO, PAUSA_PISTA, PAUSA_RETE, segnale, inOnda, registrata, diPista, notaDi, ascolta, suona } from './radiomil.js';
import { DAL, CERCA, PAUSA, probOra, probCerca, minimo, etere, scegliVoce, spezza } from './captati.js';
import { CROLLO, T_CROLLO, BANDE_FINE, bandeVicine, bandaIn, raggio, MODI, drawSegno, drawTerritori, PRESIDIO, PRESIDIO_LOOT, AUTO_LOOT, drawPresidio, bidone, CRONACA, crolloTesto } from './societa.js';
import { racconta, addio, raccontoStep, raccontoHtml, quandoDove } from './diario.js';
import { BRACI, probIncendio, incendioIn, forzaFuoco, bruciata, drawBruciato, drawFiamme, drawLontano, fiammella } from './incendi.js';
import { COL, iconaDi, coloreDi, iconaSvg, drawMete, drawTu, metaSotto } from './carta.js';
import { PKIND, LIVES, household, makePerson, signOf, NEWS, newsOk, NEWS_RADIO, LIES, LIES_DOPO, FAMILY, REQUESTS, val } from './people.js';
import { loadReal, realPickStable, realPickHome, realBldsOf, realHome, realMapData, addTile, armaPezzo, pezziCaricati, tileLoaded, realCovers, OSM_TILE , roadFor, realBldsIn, realRoadsIn, realWaterIn, tuttiMoli, addMolo, delMolo } from './real.js';
const realHomeB = () => { try { return realHome(); } catch { return null; } };
import { buildMainBitmap, mainBitmap, drawMain, mainView, mainPick, bigHexInfo, subHexes, drawSub, subView, subPick, subHexDetails, compText, subZoomAt, subCam } from './maps.js';

const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() { DPR = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth || innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
addEventListener('resize', resize); resize();

const SAVE = 'dopo-sansone.save.v1';
const BLAST_MIN = 16 * 60 + 12; // esplosione su Milano: 19 dicembre (giorno 0), ore 16:12; si parte alle 16:15, mezz'ora prima del buio
let st = null;          // stato di gioco (salvato)
let view = 'title';     // title | intro | local | sub | main | dead
let idleT = 0, modalOpen = false, place = null, keys = {}, lastT = 0, minuteAcc = 0, moving = false, env = null;
let curBig = null;

// ================= STATO =================
function newState() {
  return {
    v: 1, interni: 1, x: 0, y: 0, dir: 0, t: BLAST_MIN + 3,
    hp: 80, food: 55, water: 50, warm: 60, energy: 55, dose: 0, iodUntil: 0, home: false,
    inv: { telefono: 1, acqua: 1, cracker: 1, accendino: 1, sigarette: 14, armonica: 1, abiti_lavoro: 1, giacca_lavoro: 1, scarpe_citta: 1 },
    eq: { vestiti: 'abiti_lavoro', esterno: 'giacca_lavoro', piedi: 'scarpe_citta' }, // vestito come al lavoro
    mods: {}, cont: {}, structs: {}, picked: {}, visited: {}, seenSub: {}, heard: {}, log: [], cause: '', stats: { looted: 0, built: 0 },
  };
}
// livelli di difficoltà
const DIFF = {
  semplice: { n: 'Semplice', d: 'Fame, sete e freddo più lenti, meno nemici e meno pericolosi, più provviste in giro, radiazioni più clementi.', needs: .7, dmg: .6, foes: .6, rad: .6, loot: 1.35, heal: 1.5 },
  normale: { n: 'Normale', d: 'L\'esperienza pensata per il gioco: dura, ma giusta.', needs: 1, dmg: 1, foes: 1, rad: 1, loot: 1, heal: 1 },
  sopravvivenza: { n: 'Sopravvivenza', d: 'Il corpo cede prima, i nemici sono più numerosi e colpiscono più forte, le provviste scarseggiano, le ferite guariscono lentamente.', needs: 1.3, dmg: 1.35, foes: 1.4, rad: 1.25, loot: .7, heal: .6 },
};
const DF = () => DIFF[(st && st.diff) || 'normale'] || DIFF.normale;
function save() { try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch { } }
// il punto a cui torni se esci senza salvare: l'ultimo salvataggio fatto da te o, se non ce n'è, com'era quando hai iniziato a giocare.
// Il salvataggio automatico non lo sposta. kept: la partita che riprenderai con «Continua» (null: nessuna); own: è questa partita, non una di prima
let backup = { kept: null, own: false };
function keepPoint() { backup = { kept: JSON.stringify(st), own: true }; }
// salvataggi manuali: 3 slot, più il salvataggio automatico (ogni ora di gioco)
const SLOTS = 3, slotKey = i => SAVE + '.slot' + i;
function slotInfo(i) { try { const r = JSON.parse(localStorage.getItem(slotKey(i))); return r && r.st && r.st.v === 1 ? r : null; } catch { return null; } }
function anySaves() { return !!load() || [1, 2, 3].some(i => slotInfo(i)); }
function saveSlot(i) {
  if (combat) return log('Non puoi salvare durante un combattimento.', '#d04a3a'), false;
  if (view === 'dead') return false;
  const where = ($('where').textContent || '').split(' · ').slice(0, 2).join(' · ');
  try { localStorage.setItem(slotKey(i), JSON.stringify({ at: Date.now(), name: heroName(), diff: DF().n, day: day(), time: fmtTime(), where, hp: Math.round(st.hp), st })); save(); keepPoint(); log(`Partita salvata nello slot ${i}.`, '#8fb36a'); return true; }
  catch { log('Salvataggio non riuscito: spazio del browser esaurito. Sovrascrivi un altro slot.', '#d04a3a'); return false; }
}
function load() { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === 1 ? s : null; } catch { return null; } }

// dentro un edificio il personaggio è in una zona a parte (vedi interiors.js): per la mappa, il tempo, le distanze e tutto
// quello che sta fuori conta la soglia da cui è entrato
const gx = () => !isPocket(st.x) ? st.x : st.door ? st.door[0] + .5 : geo(st.x);
const gy = () => !isPocket(st.x) ? st.y : st.door ? st.door[1] + .5 : geo(st.y);
const outer = b => b?.out || b; // l'edificio visto da fuori: la sua posizione sulla mappa lo identifica
// di quanto è lontano un punto: nello stesso ambiente in linea d'aria, altrimenti contando dalla soglia
const relTo = (x, y) => isPocket(x) === isPocket(st.x) && Math.hypot(x - st.x, y - st.y) < 1e5 ? [x - st.x, y - st.y] : [geo(x) - gx(), geo(y) - gy()];
const distTo = (x, y) => Math.hypot(...relTo(x, y));
const km = () => [gx() * TILE, gy() * TILE];
// la ricaduta arriva circa 25-70 minuti dopo l'esplosione
const arrival = () => Math.max(0, Math.min(1, (st.t - BLAST_MIN - 25) / 45));
const hoursSinceBlast = () => (st.t - BLAST_MIN) / 60;
// la prima notte, verso le 4:30, piove su tutta la Lombardia: la pioggia lava giù la ricaduta della nube
// un'ora di temporale, dalle 4:30 alle 5:30 circa
const RAIN0 = 1440 + 4 * 60 + 30, RAIN1 = 1440 + 5 * 60 + 30, RAIN_RATE = 8000; // mSv/h sotto la pioggia, senza riparo: chi resta fuori non sopravvive
const CP_BACK = RAIN1 + 180; // agenti, gente e animali tornano in giro solo qualche ora dopo il temporale: nessuno vuole morire per fare l'eroe
const stormOff = () => st.t >= RAIN0 - 25 && st.t < CP_BACK;
const rainK = (t = st.t) => t < RAIN0 || t > RAIN1 ? 0 : Math.max(0, Math.min(1, (t - RAIN0) / 10, (RAIN1 - t) / 12));
// pozzanghere radioattive: si formano durante la pioggia, poi si asciugano e gelano piano piano entro il giorno 6
const PUDDLE_END = 6 * 1440;
const puddleK = (t = st.t) => t < RAIN0 + 20 ? 0 : t < RAIN1 ? (t - RAIN0 - 20) / (RAIN1 - RAIN0 - 20) : Math.max(0, 1 - (t - RAIN1) / (PUDDLE_END - RAIN1));
// fiumi, laghi e rogge restano carichi di ricaduta per una settimana dopo la pioggia
const waterK = (t = st.t) => t < RAIN0 + 30 ? 0 : t < RAIN1 ? 1 : Math.max(0, 1 - (t - RAIN1) / (7 * 1440));
const day = (s = st) => Math.floor(s.t / 1440); // giorno 0 = 19 dicembre, giorno dell'attacco
const hourOf = () => (st.t % 1440) / 60;
const hhmm = t => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const fmtTime = (s = st) => { const h = Math.floor(s.t % 1440 / 60), m = Math.floor(s.t % 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
const ALIAS = {}; for (const [k, it] of Object.entries(ITEMS)) for (const a of it.as || []) (ALIAS[a] = ALIAS[a] || []).push(k);
const has = (id, n = 1) => (st.inv[id] || 0) >= n || (n === 1 && !!ALIAS[id]?.some(a => st.inv[a] > 0));
const hasAxe = () => has('ascia') || has('ascia_pietra') || has('machete');
function add(id, n = 1) { st.inv[id] = (st.inv[id] || 0) + n; if (st.inv[id] <= 0) delete st.inv[id]; if (n > 0 && MAP_ITEMS[id]) mapFound(id); if (n > 0 && (st.wield === 'pugni') && WEAPONS.some(w => w[0] === id)) st.wield = null;
  if (n > 0 && SLOT_OF[id] && st.eq) { const cur = equippedIn(SLOT_OF[id]); // indossa da solo se la zona e' libera o se e' meglio dei vestiti da lavoro
    if (!cur || (WORK_CLOTHES.has(cur) && !WORK_CLOTHES.has(id))) { st.eq[SLOT_OF[id]] = id; if (view === 'local') log(cur ? `Ti cambi: ${ITEMS[id].n.toLowerCase()} al posto di ${ITEMS[cur].n.toLowerCase()}.` : `Indossi: ${ITEMS[id].n.toLowerCase()}.`, '#8fb36a'); } }
  if (st.hand) settleHand(); }
const WORK_CLOTHES = new Set(['abiti_lavoro', 'giacca_lavoro', 'scarpe_citta']);
// ================= EQUIPAGGIAMENTO: cosa indossi, zona per zona =================
const EQ_SLOTS = [['testa', 'Testa'], ['viso', 'Viso'], ['intimo', 'Strato base'], ['vestiti', 'Vestiti'], ['esterno', 'Strato esterno'], ['corazza', 'Protezione del busto'], ['mani', 'Mani'], ['piedi', 'Piedi'], ['schiena', 'Schiena']];
const SLOT_OF = { elmetto: 'testa', elmetto_bal: 'testa', maschera_nbc: 'viso', tuta_nbc: 'esterno', mimetica: 'vestiti', giubbotto_tattico: 'corazza', cappello: 'testa', berretto: 'testa', maschera: 'viso', maschera_impro: 'viso', autorespiratore: 'viso', termico: 'intimo', vestiti_inv: 'vestiti',
  giacca: 'esterno', tuta: 'esterno', tuta_ignifuga: 'esterno', poncho: 'esterno', giubbotto: 'corazza', guanti: 'mani', scarponi: 'piedi', scarpe_trek: 'piedi', zaino: 'schiena',
  abiti_lavoro: 'vestiti', giacca_lavoro: 'esterno', scarpe_citta: 'piedi' };
function equippedIn(slot) { const k = st.eq?.[slot]; if (k && !has(k)) { delete st.eq[slot]; return null; } return k || null; }
function ensureEq() { // partite vecchie: indossa il meglio che hai
  if (st.eq) return; st.eq = {};
  for (const k of Object.keys(st.inv)) { const sl = SLOT_OF[k]; if (!sl) continue; const cur = st.eq[sl], v = it => (ITEMS[it].warm || 0) + (ITEMS[it].prot || 0) * 60 + (ITEMS[it].armor || 0) * 60;
    if (!cur || v(k) > v(cur)) st.eq[sl] = k; }
}
const worn = () => EQ_SLOTS.map(([sl]) => equippedIn(sl)).filter(Boolean);
// per il disegno del personaggio: solo ciò che indossi, più gli oggetti che si vedono addosso
const lookInv = () => { const o = {}; for (const k of worn()) o[k] = 1; for (const k of ['sacco_pelo', 'sacco_pelo_n', 'coperta', 'torcia', 'lampada', 'telefono', 'chitarra']) if (has(k)) o[k] = 1; return o; };
// ================= CONOSCENZA DEL TERRITORIO =================
// Le mappe sono nella memoria del protagonista solo a grandi linee: si svelano esplorando o trovando delle carte.
// livelli: 0 ignoto, 1 sentito dire, 2 carta semplice (paesi e strade), 3 conosciuto (esplorato, carta accurata, la tua zona)
const MAP_ITEMS = { carta_stradale: 1, carta_topografica: 1, cartina_sentieri: 1, guida_rifugi: 1 };
const homeKm = () => { const h = homeLot(); return [(h[0] + .5) * L * TILE, (h[1] + .5) * L * TILE]; };
function mapFound(id) {
  if (!st.maps) st.maps = {};
  const [kx, ky] = km(), [q, r] = pixToHex(kx, ky, BIG), area = [[q, r], ...HEX_DIRS.map(([a, b]) => [q + a, r + b])];
  if (id === 'carta_stradale' && !st.maps.stradale) { st.maps.stradale = 1; log('Un atlante stradale: ora sulla mappa (M) vedi tutto il Nord Italia, paesi e strade.', '#e8d27a'); }
  if (id === 'carta_topografica') { const nw = area.filter(h => !st.maps['t' + key(...h)]); nw.forEach(h => st.maps['t' + key(...h)] = 1); if (nw.length) log('Una carta topografica di questa zona: ogni casa, sentiero e fontana per 30 km intorno. Guardala con M.', '#e8d27a'); }
  if (id === 'cartina_sentieri') { area.forEach(h => st.maps['s' + key(...h)] = 1); log('Una carta dei sentieri: rifugi, bivacchi e baite della zona sono segnati. Guardala con M.', '#e8d27a'); }
  if (id === 'guida_rifugi' && !st.maps.rifugi) { st.maps.rifugi = 1; log('Una guida ai rifugi della Lombardia, con la mappa: consultala dallo zaino (I), dalla mappa (M) o dagli obiettivi (L) per trovare quelli più comodi da qui.', '#e8d27a'); }
}
function subKnow(q, r, cx, cy) {
  const k = key(q, r), mp = st.maps || {};
  if (st.seenSub[k]) return 3;
  const bk = key(...pixToHex(cx, cy, BIG));
  if (mp['t' + bk]) return 3;
  if (mp['s' + bk] && elevAt(cx, cy) > 900) return 3;
  const [hx, hy] = homeKm(), d = Math.hypot(cx - hx, cy - hy);
  if (d < 3.5) return 3; // il tuo paese lo conosci a memoria
  if (st.nearSub?.[k] || d < 10 || mp.stradale) return 2; // i dintorni li ricordi, o li vedi sull'atlante
  return 0;
}
// i nomi dei luoghi si leggono solo su una carta: l'atlante per tutto il Nord Italia, la topografica per la sua zona
function namesAt(x, y) { const mp = st.maps || {}; return !!(mp.stradale || mp['t' + key(...pixToHex(x, y, BIG))]); }
function bigKnow(q, r) {
  const k = key(q, r), mp = st.maps || {};
  if (st.visited[k] || mp['t' + k]) return 3;
  if (mp.stradale) return 2;
  return hexDist([q, r], pixToHex(...homeKm(), BIG)) <= 1 ? 2 : 1;
}
// cosa vedi intorno mentre cammini: l'esagono in cui sei e, da lontano, quelli accanto
let lastSubK = '', dangerSting = 0;
function exploreHere(sq, sr) {
  const k = key(sq, sr); if (k === lastSubK) return; const first = !lastSubK; lastSubK = k;
  if (!st.seenSub[k] && !first) { const [hx, hy] = hexCenter(sq, sr, SUB); if (subKnow(sq, sr, hx, hy) < 3) { sting('discover'); log('Terra nuova: non eri mai stato qui.', '#9fb3a0'); } }
  st.seenSub[k] = 1; st.nearSub = st.nearSub || {};
  for (const [a, b] of HEX_DIRS) st.nearSub[key(sq + a, sr + b)] = 1;
}
// peso portato: quello che indossi (vestiti, protezioni e lo zaino in spalla) non conta, il resto pesa per intero
const weight = () => Object.entries(st.inv).reduce((a, [k, n]) => a + (ITEMS[k]?.w || 0) * (isWorn(k) ? n - 1 : n), 0);
const wornKg = () => worn().reduce((a, k) => a + (ITEMS[k]?.w || 0), 0);
// un capo che indosseresti subito, perché la sua zona del corpo è libera: non pesa e non occupa posto
const wouldWear = k => !!SLOT_OF[k] && !st.inv[k] && !equippedIn(SLOT_OF[k]);
// ---------- abilità ----------
const skillReqOk = id => (SKILLS[id].req || []).every(([r, l]) => sk(r) >= l);
const learned = id => !SKILLS[id].req || !!st.learned?.[id];
function sk(id) { if (!st || !SKILLS[id] || !learned(id)) return -1; return levelOf(st.skills?.[id] || 0); }
const skl = id => Math.max(0, sk(id));
function train(id, amt, force) {
  if (!st || !SKILLS[id]) return;
  st.skills = st.skills || {}; st.learned = st.learned || {};
  if (!learned(id)) { if (!force) return; st.learned[id] = true; log(`Hai imparato una nuova abilità: ${SKILLS[id].n}.`, '#e8d27a'); }
  const before = levelOf(st.skills[id] || 0);
  st.skills[id] = (st.skills[id] || 0) + amt;
  const after = levelOf(st.skills[id]);
  if (after > before) { sting('level'); log(`${SKILLS[id].n}: livello ${after}, ${LEVEL_NAMES[after]}. ${SKILLS[id].fx[after]}.`, '#e8d27a'); skillFlash = performance.now(); }
  // sblocca le abilità collegate
  for (const [k, d] of Object.entries(SKILLS)) if (d.req && !st.learned[k] && skillReqOk(k)) { st.learned[k] = true; log(`Nuova abilità sbloccata: ${d.n}. Premi K per l'albero delle abilità.`, '#e8d27a'); skillFlash = performance.now(); }
}
let skillFlash = 0;
// la mano con ogni famiglia di armi (archi, balestre, pistole...): cresce usandole, vedi FAMILIES in aim.js
const manoLvl = id => FAMILY_OF[id] ? levelOf(st.mano?.[FAMILY_OF[id]] || 0) : 0;
const manoAcc = id => MANO.acc * manoLvl(id);
const manoFx = l => l ? `+${Math.round(MANO.acc * l * 100)}% di centrare, mira ferma il ${Math.round(MANO.steady * l * 100)}% prima, ricarica il ${Math.round(MANO.cd * l * 100)}% più svelta` : 'nessun vantaggio, per ora';
const aimCd = id => AIM[id].cd * (1 - MANO.cd * manoLvl(id));
function trainMano(id, amt) {
  const f = FAMILY_OF[id]; if (!f) return; st.mano ||= {};
  const before = levelOf(st.mano[f] || 0); st.mano[f] = (st.mano[f] || 0) + amt; const after = levelOf(st.mano[f]);
  if (after > before) { sting('level'); log(`${FAMILIES[f]}, la mano migliora: livello ${after}, ${LEVEL_NAMES[after]}. ${manoFx(after)[0].toUpperCase() + manoFx(after).slice(1)}.`, '#e8d27a'); skillFlash = performance.now(); }
}
function manoHtml() {
  return `<div class="mano">${Object.entries(FAMILIES).map(([f, n]) => { const xp = st.mano?.[f] || 0, l = levelOf(xp), p = l >= 5 ? 100 : Math.round((xp - LEVELS[l]) / (LEVELS[l + 1] - LEVELS[l]) * 100);
    return `<div><b>${n}</b><span>liv. ${l} · ${LEVEL_NAMES[l]}</span><div class="sbar"><i style="width:${p}%"></i></div><small>${manoFx(l)}</small></div>`; }).join('')}</div>`;
}
const comfortKg = () => (equippedIn('schiena') ? 26 : 13) + skl('resistenza');
// con lo zaino porti comodo 26 kg, ce la fai fino a 40 kg; per poco, a fatica, fino a 60 kg (senza zaino 13, 20, 36)
const heavyKg = () => (equippedIn('schiena') ? 40 : 20) + skl('resistenza') * 2;
const capacity = () => equippedIn('schiena') ? 60 : 36;
const isWorn = k => !!SLOT_OF[k] && equippedIn(SLOT_OF[k]) === k;
const volOf = k => { const it = ITEMS[k]; return it?.v ?? Math.max(0.05, (it?.w || 0) * 1.4); };
// una cosa ingombrante (una sella, una cassa, una balla di fieno) la porti in braccio, fuori dallo zaino
const ARMS = new Set(['chitarra', 'stereo', 'sella', 'borse_sella', 'cassa_legno', 'fieno', 'sacco_pelo', 'sacco_pelo_n', 'coperta', 'tenda', 'tanica', 'biada', 'batt_auto', 'pannello', 'lamiera', 'sabbia', 'cemento', 'legno', 'generatore_p', 'pannello_p', 'accumulo', 'stufetta', 'cb']);
// l'arma che impugni sta in mano o a tracolla, non nello zaino; e a zaino pieno puoi tenere in mano anche un'altra cosa piccola (st.hand)
const HAND_L = 6;
const inHand = k => k === st.hand && st.inv[k] > 0 || k === st.wield && st.inv[k] > 0;
const handFree = () => !(st.hand && st.inv[st.hand] > 0);
const volume = () => { let big = 0; const v = Object.entries(st.inv).reduce((a, [k, n]) => { let q = isWorn(k) ? n - 1 : n; if (q > 0 && k === st.wield) q--; if (q > 0 && k === st.hand) q--; if (q > 0 && ARMS.has(k)) big = Math.max(big, volOf(k)); return a + volOf(k) * q; }, 0); return v - big; };
function settleHand() { const k = st.hand; if (!k) return; st.hand = null; if (st.inv[k] > 0 && volume() > volCap() + 1e-6) st.hand = k; } // appena nello zaino c'è posto, quello che tieni in mano ci torna
const volCap = () => 6 + (equippedIn('schiena') ? ITEMS.zaino.vol : 0); // tasche e mani + zaino
const loadSlow = () => { const w = weight(), c = comfortKg(), hv = heavyKg(), m = capacity(); return w <= c ? 1 : w <= hv ? 1 - 0.38 * (w - c) / (hv - c) : Math.max(0.3, 0.62 - 0.32 * (w - hv) / (m - hv)) * (st.winded ? 0.6 : 1); };
// ---------- andatura: passo, corsa (consuma fiato), furtivo (metà velocità), nascosto (fermo, al riparo) ----------
const WALK = 3.8, RUN = 6.5;
// Velocita' reale: il passo (WALK) e' un buon passo da 7 km/h senza pesi, la corsa circa 12 km/h, il furtivo 3,5.
// Sullo schermo il personaggio si muove di WALK caselle (metri) al secondo, quindi mentre cammini l'orologio
// avanza di quanto ci vorrebbe davvero a percorrere quei metri (circa 2 secondi di gioco per secondo reale),
// invece che di un minuto di gioco al secondo come da fermo. Prima 1 km a piedi costava piu' di 4 ore.
const PACE_KMH = 7, MOVE_CLOCK = WALK / (PACE_KMH / 3.6); // secondi di gioco per secondo reale, in movimento
const maxStam = () => Math.min(100, 30 + st.energy * 0.7) + 6 * skl('resistenza');
function terrainK(g) { return g === G.MARSH ? 0.6 : g === G.SNOW ? (has('ciaspole') ? 0.88 : 0.6) : g === G.GRAVEL && slopeHere().m > .4 ? 0.75 : g === G.FIELD ? 0.85 : 1; }
// quota e pendenza sotto i piedi (ricalcolate ogni pochi metri)
let slopeC = { x: 1e9, y: 0, g: [0, 0], m: 0, z: 0 };
function slopeHere() {
  if (isPocket(st.x)) return { x: 1e9, y: 0, g: [0, 0], m: 0, z: elevAt(...km()) };
  const [kx, ky] = km();
  if (Math.abs(kx - slopeC.x) + Math.abs(ky - slopeC.y) > 0.004) { const g = slopeAt(kx, ky, 0.03); slopeC = { x: kx, y: ky, g, m: Math.hypot(g[0], g[1]), z: elevAt(kx, ky) }; }
  return slopeC;
}
// funzione di Tobler: in salita e in discesa ripida si rallenta (1 = in piano)
function slopeK() {
  const t = slopeHere(), S = t.g[0] * Math.cos(st.dir) + t.g[1] * Math.sin(st.dir);
  st.grade = S;
  let k = Math.exp(-3.5 * Math.abs(S + 0.05)) / Math.exp(-0.175);
  const steep = t.m > .35 && (tileAt(Math.floor(st.x), Math.floor(st.y), st.mods).g === G.SNOW);
  if (steep && !has('ramponi')) k *= has('piccozza') ? 0.85 : 0.7;
  return Math.max(0.2, Math.min(1.12, k));
}
// all'aperto, sotto il cielo? (per neve e vento)
let odC = { x: 1e9, y: 0, v: true };
function outdoorsNow() { if (st.su) return false; const x = Math.floor(st.x), y = Math.floor(st.y); if (x !== odC.x || y !== odC.y) odC = { x, y, v: !buildingAt(x, y, st.mods) }; return odC.v; }
// ---------- nell'acqua: a piedi si nuota (o si guada, dove è bassa), a cavallo si passa a guado ----------
// 0 all'asciutto, 1 acqua bassa (fossi, rogge, vicino alla riva), 2 acqua alta: niente terra nel giro di due metri
let waterC = { k: '', d: 0 };
function waterHere() {
  if (st.drive || st.boat || st.su) return 0;
  const x = Math.floor(st.x), y = Math.floor(st.y), k = x + ',' + y; if (k === waterC.k) return waterC.d;
  const wet = (a, b) => tileAt(x + a, y + b, st.mods).g === G.WATER; let d = 0;
  if (wet(0, 0)) { d = 2; for (let b = -2; b <= 2 && d === 2; b++) for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) < 4 && !wet(a, b)) { d = 1; break; } }
  waterC = { k, d }; return d;
}
let waterWas = 0;
function waterStep(dt, isMoving, d) { // al posto di stamStep, finché sei in acqua
  const h = st.horse, k = Math.min(1, waterK());
  st.running = false; st.hidden = false;
  if (h) { // guado: si bagna il cavallo; tu ti bagni le gambe solo dove l'acqua è alta
    h.stam = Math.max(0, Math.min(100, (h.stam ?? 100) + dt * (d > 1 ? -1.5 : isMoving ? -0.4 : 3)));
    if (h.stam <= 0) h.winded = true; else if (h.stam >= 35) h.winded = false;
    st.stam = Math.min(maxStam(), (st.stam ?? maxStam()) + dt * 6);
    if (d > 1 && (st.wet || 0) < 30) st.wet = Math.min(30, (st.wet || 0) + dt * 4);
    st.dose += (d > 1 ? 0.4 : 0.1) * k * dt * DF().rad;
  } else {
    const over = Math.max(0, weight() - comfortKg()), sw = 1 - 0.06 * skl('resistenza');
    if (d > 1) { st.stam -= dt * (isMoving ? 1.7 : 0.9) * (1 + over / 12) * sw; st.energy = Math.max(0, st.energy - dt * 0.06); st.warm = Math.max(0, st.warm - dt * 0.35); st.wet = Math.min(100, (st.wet || 0) + dt * 30); }
    else { if (isMoving) st.stam -= dt * 0.8 * (1 + over / 16) * sw; else st.stam += dt * 5; st.warm = Math.max(0, st.warm - dt * 0.1); if ((st.wet || 0) < 45) st.wet = Math.min(45, (st.wet || 0) + dt * 12); }
    st.dose += (d > 1 ? 2 : 0.8) * k * dt * DF().rad;
    st.stam = Math.max(0, Math.min(maxStam(), st.stam));
    if (st.stam <= 0 && !st.winded) { st.winded = true; log(d > 1 ? 'Non hai più fiato e l\'acqua ti tira giù: raggiungi la riva, subito.' : 'Sei senza fiato.', '#d0643a'); }
    if (st.winded && st.stam >= 30) st.winded = false;
    if (d > 1 && st.stam <= 0) { st.hp = Math.max(0, st.hp - dt); if (st.hp <= 0) { st.cause = 'l\'acqua gelida: sei annegato'; return die(); } }
  }
}
function waterEdge(d) { // entrare e uscire dall'acqua: cosa succede, detto una volta
  if (d === waterWas) return; const was = waterWas; waterWas = d;
  const h = st.horse, rad = waterK() > 0.15 ? ' E quest\'acqua porta ancora la ricaduta.' : '';
  if (d && !was && h && saidOnce('ford')) return log(`${h.name} esita, poi entra nell'acqua al passo. A guado resti quasi asciutto, ma dove è alta il cavallo fatica.${rad}`, '#9ac3e0');
  if (d === 1 && !was && !h && saidOnce('wade')) return log(`Entri in acqua fino alle ginocchia: è gelida e ti inzuppa scarpe e pantaloni.${rad}`, '#9ac3e0');
  if (d === 2 && !h) { if (saidOnce('swim')) log(`Non tocchi più: nuoti. L'acqua gelida ti toglie il fiato, sei fradicio e ogni bracciata ti stanca, di più se sei carico. Se resti senza fiato vai sotto.${rad}`, '#9ac3e0'); else if (!was) log('Ti butti a nuoto nell\'acqua gelida.', '#9ac3e0'); return; }
  if (!d && was && !h && (st.wet || 0) > 60) log('Esci dall\'acqua fradicio e tremante. Asciugati in fretta: al chiuso, meglio vicino a un fuoco.', '#9ac3e0');
}
function playerSpeed(g, wantRun) {
  if (st.boat) return isBarge(myBoat()) && (!myBoat().on || moored(myBoat())) ? 0 : Math.max(.3, boatV);
  if (st.su) { st.running = false; return WALK * .7; } // lassù si sta attenti a dove si mettono i piedi
  const wd = g === G.WATER ? waterHere() : 0;
  if (wd) { st.running = false; st.sneak = false; if (st.horse) st.horse.going = 'passo'; // in acqua non si corre
    if (st.horse) return 3.5 * (wd > 1 ? 0.55 : 0.75) * (st.horse.hp < 40 || st.horse.winded ? 0.75 : 1);
    return WALK * (wd > 1 ? 0.34 : 0.5) * Math.pow(loadSlow(), 0.5) * (st.winded ? 0.75 : 1) * (st.energy < 10 ? 0.8 : 1); }
  const ls = loadSlow();
  if (st.stam === undefined) st.stam = maxStam();
  if (st.horse) { // a cavallo, velocità vere: passo 6,5 km/h, trotto 14 km/h, galoppo 30 km/h (WALK = 7 km/h). Il galoppo è la corsa del cavallo: lo stanca in fretta
    const h = st.horse; if (h.stam === undefined) h.stam = 100;
    const gallop = wantRun && !h.winded, trot = !gallop && h.gait === 'trotto' && h.stam > 8;
    st.running = gallop; st.sneak = false; h.going = gallop ? 'galoppo' : trot ? 'trotto' : 'passo';
    const sl = slopeHere().m, sk2 = sl > .45 ? 0.25 : slopeK();
    if (sl > .45 && saidOnce('horseSteep')) log('Il cavallo punta gli zoccoli: troppo ripido. Meglio smontare e proseguire a piedi.');
    const v = (gallop ? 16.3 : trot ? 7.6 : 3.5) * (gallop || trot ? 1 + 0.04 * skl('equitazione') : 1); // in caselle al secondo di gioco; l'equitazione fa andare più svelti
    const sd = outdoorsNow() ? snowDepth() : 0, sn = sd < 10 ? 1 : Math.max(0.4, 1 - sd / 120) * (gallop ? 0.8 : 1); // nella neve alta il cavallo affonda
    return v * (g === G.MARSH || g === G.SNOW ? (gallop ? 0.4 : 0.6) : g === G.FIELD ? 0.95 : 1) * (h.hp < 40 ? 0.75 : 1) * sk2 * sn;
  }
  const sk1 = slopeK();
  const canRun = wantRun && !st.sneak && !st.winded && st.energy > 5 && st.grade < 0.35 && weight() <= heavyKg();
  let sp = st.sneak ? WALK / 2 : canRun ? RUN * Math.pow(ls, 0.5) : WALK; // di corsa il peso si sente di più
  sp *= terrainK(g) * ls * sk1;
  if (outdoorsNow()) { sp *= snowSlow(); const w = wx(); if (w.wind > .7) sp *= 0.85; } // neve alta e vento contro
  if (st.energy < 10) sp *= 0.7;
  if (st.hp < 30) sp *= 0.85;
  if (has('scarpe_trek') || has('scarponi')) sp *= 1.04;
  if (st.drag) { st.running = false; return Math.min(sp, WALK) * (1 - (BOATS[boatOf(st.drag)?.type]?.drag || .5) * .6); } // trascini una barca
  st.running = canRun;
  return sp;
}
// raggi di luce sulla griglia: si fermano contro muri, porte chiuse, alberi, siepi, auto e fieno (le finestre lasciano passare)
const LIGHT_STOP = new Set([O.WALL, O.DOOR, O.DOOR_LOCKED, O.SBARRATA, O.TENDONE, O.TREE, O.HEDGE, O.CAR, O.HAY, O.ARMADIO, O.FRIGO, O.SCAFFALE, O.LIBRERIA]);
// dentro un edificio con la sagoma vera, i raggi si fermano sul muro perimetrale vero (non sui quadretti) e
// i quadretti di muro a ridosso del perimetro non contano: così il bordo della luce segue la parete dritta
function polyHit(P, x, y, ux, uy) { let best = Infinity;
  for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], ex = bx - ax, ey = by - ay, den = ux * ey - uy * ex; if (Math.abs(den) < 1e-9) continue;
    const t = ((ax - x) * ey - (ay - y) * ex) / den, u = ((ax - x) * uy - (ay - y) * ux) / den; if (t > 0 && u >= 0 && u <= 1 && t < best) best = t; }
  return best; }
function polyDist(P, x, y) { let bd = Infinity;
  for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], ex = bx - ax, ey = by - ay, l2 = ex * ex + ey * ey || 1, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / l2)); bd = Math.min(bd, Math.hypot(x - ax - ex * t, y - ay - ey * t)); }
  return bd; }
function lightRays(x, y, dir, half, range, n, b) {
  const P = b?.poly, pts = half >= Math.PI ? [] : [[x, y]];
  const perim = P ? (b.perimT ??= new Map()) : null;
  for (let i = 0; i <= n; i++) {
    const a = dir - half + (2 * half) * i / n, ux = Math.cos(a), uy = Math.sin(a);
    let lim = range; if (P) lim = Math.min(range, polyHit(P, x, y, ux, uy) + 0.3);
    let d = 0.3;
    for (; d < lim; d += 0.2) { const tx = Math.floor(x + ux * d), ty = Math.floor(y + uy * d), o = tileAt(tx, ty, st.mods).o; if (!LIGHT_STOP.has(o) || st.su && o !== O.WALL) continue;
      if (P && o === O.WALL) { const k = tx + ',' + ty; let pm = perim.get(k); if (pm === undefined) perim.set(k, pm = polyDist(P, tx + .5, ty + .5) < 1.3); if (pm) continue; }
      d += 0.3; break; }
    d = Math.min(d, lim); pts.push([x + ux * d, y + uy * d]);
  }
  return pts;
}
function playerSpeedPreview() { const g = tileAt(Math.floor(st.x), Math.floor(st.y), st.mods).g, r = st.running; const v = playerSpeed(g, r) / WALK; st.running = r; return v; }
function stamStep(dt, isMoving) {
  if (st.boat) return boatStam(dt, isMoving);
  if (st.su) { st.stam = Math.min(maxStam(), (st.stam ?? maxStam()) + dt * (isMoving ? 6 : 14)); if (st.stam >= 30) st.winded = false; return; }
  if (st.stam === undefined) st.stam = maxStam();
  const wd = waterHere(); waterEdge(wd); if (wd) return waterStep(dt, isMoving, wd);
  if (st.horse) { const h = st.horse; const eq = skl('equitazione'), ek = 1 - 0.1 * eq; h.stam = Math.max(0, Math.min(100, (h.stam ?? 100) + dt * (isMoving && st.running ? -7 * (skl('allevamento') >= 3 ? 0.7 : 1) * ek * (1 + Math.max(0, weight() - RIDER_KG) / 30) : isMoving && h.going === 'trotto' ? -0.9 * (eq >= 2 ? 0.35 : ek) * (1 + Math.max(0, weight() - RIDER_KG) / 40) : isMoving ? 3 * (eq >= 3 ? 1.3 : 1) : 8 * (eq >= 3 ? 1.3 : 1)) * (h.food < 20 || h.drink < 20 ? (isMoving && st.running ? 1 : 0.4) : 1)));
    if (h.stam <= 0 && !h.winded) { h.winded = true; log('Il cavallo schiuma e rallenta: non può più galoppare per ora.', '#d0643a'); } if (h.winded && h.stam >= 35) h.winded = false;
    st.stam = Math.min(maxStam(), st.stam + dt * 10); if (!isMoving) st.running = false; return; }
  const over = Math.max(0, weight() - comfortKg());
  if (isMoving && st.grade > 0.06) st.stam -= dt * st.grade * 32 * (1 + over / 16) * (st.sneak ? 0.6 : 1); // in salita il fiato se ne va
  if (isMoving && slopeHere().z > 2400) st.stam -= dt * 1.5; // aria sottile
  if (isMoving) slipCheck(dt);
  if (isMoving && outdoorsNow()) { const sd = snowDepth(); if (sd > 15 && !has('ciaspole') && !st.horse) st.stam -= dt * Math.min(8, sd / 8); iceCheck(dt); } // nella neve alta si fatica
  const xs = Math.max(0, weight() - heavyKg()); // carico eccessivo: si regge solo per poco
  if (isMoving && xs > 0) { st.stam -= dt * (1.5 + xs * 0.2); st.energy = Math.max(0, st.energy - dt * xs * 0.004); if (saidOnce('overload')) log(`Sei carico come un mulo: ${weight().toFixed(0)} kg. Riesci a muoverti, piano, ma il fiato se ne va in fretta. Per un tratto breve va bene; poi posa qualcosa, o lo zaino.`, '#d0643a'); }
  if (isMoving && st.running) st.stam -= dt * 13 * (1 + over / 12) * (st.hp < 40 ? 1.3 : 1);
  else if (isMoving && xs > 0) {}
  else st.stam += dt * (isMoving ? (st.sneak ? 9 : 6) : 14) * (st.food < 15 || st.water < 15 ? 0.5 : 1) * (calm() ? 1.15 : 1);
  st.stam = Math.max(0, Math.min(maxStam(), st.stam));
  if (st.stam <= 0 && !st.winded) { st.winded = true; log('Sei senza fiato: devi rallentare.', '#d0643a'); }
  if (st.winded && st.stam >= 30) st.winded = false;
  if (!isMoving) st.running = false;
}
// sul ghiaccio: correndo si cade
function iceCheck(dt) {
  if (!st.running || st.horse || !icy()) return;
  if (Math.random() > (has('ramponi') ? 0.005 : 0.05) * dt) return;
  st.hp = Math.max(0, st.hp - (2 + Math.random() * 4)); st.stam = Math.max(0, st.stam - 20); st.running = false; path = null;
  log(saidOnce('ice') ? 'I piedi partono sul ghiaccio: la pioggia di ieri è gelata in una lastra. Cadi di schiena. Con questo gelo, cammina, non correre.' : 'Scivoli sul ghiaccio e cadi.', '#d0643a');
  if (st.hp <= 0) { st.cause = 'una caduta sul ghiaccio'; die(); }
}
// scivolare su neve dura o ghiaione ripido
function slipCheck(dt) {
  const t = slopeHere(); if (t.m < 0.5 || st.horse) return;
  const g = tileAt(Math.floor(st.x), Math.floor(st.y), st.mods).g; if (g !== G.SNOW && g !== G.GRAVEL) return;
  let p = (t.m - 0.5) * 0.05 * (st.running ? 3 : 1) * (st.sneak ? 0.4 : 1) * (g === G.GRAVEL ? 0.6 : 1);
  if (has('ramponi')) p *= g === G.SNOW ? 0.12 : 0.6; if (has('piccozza')) p *= 0.4; if (has('scarponi') || has('scarpe_trek')) p *= 0.75;
  if (Math.random() > p * dt) return;
  const dmg = 4 + Math.random() * 10 * t.m;
  st.hp = Math.max(0, st.hp - dmg); st.stam = Math.max(0, st.stam - 25);
  st.x -= t.g[0] / t.m * 1.5; st.y -= t.g[1] / t.m * 1.5; if (collide(st.x, st.y)) { st.x += t.g[0] / t.m * 1.5; st.y += t.g[1] / t.m * 1.5; }
  log(g === G.SNOW ? (has('piccozza') ? 'Scivoli sulla neve dura: pianti la piccozza e ti fermi qualche metro più in basso.' : 'Il piede parte sulla neve gelata: scivoli per metri prima di fermarti contro una roccia.') : 'Il ghiaione cede sotto gli scarponi: cadi e rotoli tra i sassi.', '#d0643a');
  if (st.hp <= 0) { st.cause = 'una caduta in montagna'; die(); }
}
const COVER = new Set([O.TENDONE, O.SACCHI, O.BUSH, O.HEDGE, O.TREE, O.HAY, O.REED, O.CAR, O.RUBBLE, O.ARMADIO, O.SCAFFALE, O.BED, O.SOFA, O.COUNTER, O.BANCALE, O.ALTAR, O.PEW, O.DEADTREE, O.STUMP, O.ATTREZZI, O.DISPENSA, O.FRIGO, O.LIBRERIA, O.CASSA, O.FORNO]);
function coverHere() {
  if (st.su) return null;
  const px = Math.floor(st.x), py = Math.floor(st.y);
  const g = tileAt(px, py, st.mods).g;
  if (g === G.MARSH) return 'tra le canne della palude';
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const o = tileAt(px + dx, py + dy, st.mods).o; if (COVER.has(o)) return { [O.BUSH]: 'dietro un cespuglio', [O.HEDGE]: 'dietro la siepe', [O.TENDONE]: 'dietro una tenda', [O.SACCHI]: 'dietro i sacchi di sabbia', [O.TREE]: 'dietro un albero', [O.DEADTREE]: 'dietro un tronco', [O.HAY]: 'tra le balle di fieno', [O.REED]: 'tra le canne', [O.CAR]: 'dietro un\'auto', [O.RUBBLE]: 'tra le macerie', [O.STUMP]: 'dietro un ceppo', [O.BANCALE]: 'dietro le casse' }[o] || 'dietro i mobili'; }
  return null;
}
function toggleSneak() {
  if (st.horse) { const h = st.horse; h.gait = h.gait === 'trotto' ? 'passo' : 'trotto'; return log(h.gait === 'trotto' ? `${h.name} va al trotto: 14 km/h, il doppio del tuo passo. Lo stanca piano piano. Z per tornare al passo.` : `${h.name} torna al passo: 6,5 km/h, riposa mentre cammina.`, '#8fb36a'); } st.sneak = !st.sneak; st.hidden = false; log(st.sneak ? 'Ti muovi furtivo: metà velocità, fai poco rumore e ti vedono molto meno.' : 'Torni a camminare normalmente.'); }
function tryHide() {
  if (st.hidden) { st.hidden = false; return log('Esci dal nascondiglio.'); }
  if (st.horse) return log('A cavallo non ti puoi nascondere. Smonta (V).');
  if (st.boat) return log('In barca non c\'è dove nascondersi. Con Z remi piano, senza rumore.');
  if (st.su) return log('Fra i rami sei già fuori dalla portata di tutti.');
  if (moving) return log('Per nasconderti devi stare fermo.');
  const where = coverHere();
  if (!where) return log('Qui non c\'è niente dietro cui nasconderti: cerca cespugli, siepi, alberi, auto, macerie o mobili.');
  if (lightOn()) { st.lightOff = true; }
  path = null; action = null; st.hidden = true; st.sneak = true;
  const seen = npcs.filter(n => n.state === 'chase' && Math.hypot(n.x - st.x, n.y - st.y) < 6 && lineOfSight(n.x, n.y, st.x, st.y, st.mods));
  log(`Ti accucci ${where} e trattieni il respiro.${seen.length ? ' Ma ti hanno visto entrare.' : ''}`, '#8fb36a');
}
const gaitTxt = () => st.su ? 'Sull\'albero' : st.boat && myBoat() ? `In barca: ${boatLow(myBoat())}` : waterHere() ? (st.horse ? 'A guado' : waterHere() > 1 ? 'Nuoti' : 'Nell\'acqua') : st.drive ? (driving()?.on ? `Alla guida, ${Math.round(Math.abs(driving().spd || 0) / KMH)} km/h` : 'Dentro il mezzo') : st.horse ? (st.running ? 'Galoppo' : moving && st.horse.going === 'trotto' ? 'Trotto' : moving ? 'A cavallo, al passo' : 'In sella') : st.hidden ? '<strong style="color:#8fb36a">Nascosto</strong>' : st.sneak ? 'Furtivo' : st.running ? 'Corsa' : moving ? 'Passo' : 'Fermo';
const loadTxt = () => `Peso ${weight().toFixed(1)} kg (comodo ${comfortKg()}, pesante ${heavyKg()}, per poco ${capacity()}) · Volume ${volume().toFixed(0)}/${volCap()} L${handFree() ? '' : ` · in mano: ${ITEMS[st.hand].n.toLowerCase()}`}`;
const warmGear = (sleeping = 0) => worn().reduce((a, k) => a + (ITEMS[k].warm || 0), 0) + (sleeping ? Object.keys(st.inv).reduce((a, k) => a + (ITEMS[k]?.noWear ? ITEMS[k].warm || 0 : 0), 0) : 0);
const protGear = () => { let m = 0, b = 0; for (const k of worn()) { const p = ITEMS[k]?.prot || 0; if (SLOT_OF[k] === 'viso') m = Math.max(m, p); else b = Math.max(b, p); } return Math.min(0.8, m + b); };
// sotto la pioggia proteggono solo le cose impermeabili: poncho, tuta, tuta ignifuga
const rainProt = () => Math.min(0.85, Math.max(isWorn('poncho') ? 0.4 : 0, isWorn('tuta') ? 0.55 : 0, isWorn('tuta_nbc') ? 0.6 : 0, isWorn('tuta_ignifuga') ? 0.45 : 0) + protGear() * 0.4);
const rainRate = e => { const k = rainK(); if (!k) return 0; const sh = e.shelter ?? 1; return k * RAIN_RATE * (e.b ? sh : sh * (1 - rainProt())) * (st.t < st.iodUntil ? 0.5 : 1); };
// ---------- il tempo ----------
const wxSeed = () => st.wxSeed ?? (st.wxSeed = Math.random() * 1e9 | 0);
let wxC = { t: -1, z: 0, w: null };
const hereZ = () => Math.round(elevAt(gx() * TILE, gy() * TILE) / 50) * 50;
function wx(t = st.t, z = hereZ()) { // il tempo che fa qui, adesso
  if (t === wxC.t && z === wxC.z) return wxC.w;
  const w = wxAt(wxSeed(), t, z);
  if (t < WX_T0 && rainK(t) > 0) { w.precip = rainK(t); w.phase = 'pioggia'; w.wind = Math.max(w.wind, .5); } // il temporale radioattivo
  if (t === st.t) wxC = { t, z, w };
  return w;
}
// la neve per terra: uno spessore (cm) per fasce di quota, aggiornato ogni ora
const SNOW_BANDS = 14, BAND_M = 250;
function snowTick() {
  const b = st.snowB || (st.snowB = Array(SNOW_BANDS).fill(0));
  for (let i = 0; i < SNOW_BANDS; i++) {
    const w = wxAt(wxSeed(), st.t, i * BAND_M + 100);
    if (w.precip > 0.05 && w.phase === 'neve') b[i] += 2.5 * w.precip;
    else if (w.precip > 0.05 && w.phase === 'nevischio') b[i] += 0.6 * w.precip;
    const melt = Math.max(0, w.T - 0.5) * (w.precip > .05 && w.phase === 'pioggia' ? 0.6 : 0.25) + (w.type === 'vento' ? 0.3 : 0);
    b[i] = Math.max(0, Math.min(250, b[i] - melt));
  }
  // dove è piovuto e poi gela, strade e prati diventano una lastra
  const w = wx();
  if (w.precip > 0.1 && w.phase !== 'neve') st.wetGround = st.t;
}
function snowDepth(z = hereZ()) {
  const b = st.snowB; if (!b) return 0;
  const f = Math.max(0, Math.min(SNOW_BANDS - 1.001, (z - 100) / BAND_M)), i = Math.floor(f);
  return b[i] + (b[i + 1] - b[i]) * (f - i);
}
const icy = () => { const w = wx(); return w.T < -0.5 && st.wetGround && st.t - st.wetGround < 24 * 60 && snowDepth() < 3; };
// quanto la neve fresca rallenta il passo (sulle ciaspole molto meno)
const snowSlow = () => { const d = snowDepth(); if (d < 5) return 1; return has('ciaspole') ? Math.max(0.8, 1 - d / 400) : Math.max(0.45, 1 - d / 90); };
// ogni mezz'ora guardi il cielo: se il tempo sta per cambiare, lo capisci qualche ora prima
const WX_OMEN = {
  mista: ['Nuvole basse da sud-ovest e l\'aria che si raffredda ora dopo ora: fra qualche ora pioverà, e più tardi potrebbe girare in neve.'],
  pioggia: ['Il cielo si copre da sud-ovest, nuvole basse e grigie. L\'aria si fa umida e ferma: fra qualche ora pioverà.', 'Un alone attorno al sole, poi un velo grigio che si ispessisce. Sta arrivando la pioggia.'],
  nevischio: ['Nuvole basse e pesanti, l\'aria fredda e umida: fra qualche ora verrà giù pioggia mista a neve.'],
  neve: ['Il cielo è bianco, lattiginoso, l\'aria fredda e immobile. Ha l\'odore della neve: ci sono le condizioni perché nevichi, fra qualche ora.', 'Fa sempre più freddo e il cielo si è fatto color piombo: sembra che stia per nevicare.'],
  bufera: ['Il vento rinforza da nord e le nuvole corrono basse sopra le montagne: sta arrivando una bufera di neve. Trova un riparo per la notte.'],
  vento: ['Le nuvole si sfilacciano sopra le montagne e l\'aria si muove: fra poco arriva il vento da nord.'],
  gelo: ['Il cielo si pulisce e l\'aria diventa tagliente come vetro: arriva il gelo. Stanotte la temperatura scenderà parecchio sotto zero.'],
  nebbia: ['L\'aria è ferma e umida e la pianura si fa lattiginosa: stanotte salirà la nebbia.'],
  sereno: ['Verso ovest si apre uno squarcio di sereno: il tempo sta cambiando, in meglio.'],
};
const WX_NOW = {
  pioggia: 'Comincia a piovere. Senza qualcosa di impermeabile ti bagni in fretta, e bagnato il freddo ti entra nelle ossa.',
  nevischio: 'Comincia a cadere pioggia mista a neve, gelida. Ti inzuppa più della neve e quanto la pioggia.',
  neve: 'Comincia a nevicare. Fiocchi grossi, lenti. Se continua, domani si cammina a fatica.',
  bufera: 'La bufera è qui: neve di traverso, il vento che toglie il fiato. Non si vede a venti metri. Trova un riparo.',
  vento: 'Si è alzato il vento da nord: secco, tagliente. Ti porta via il calore.',
  gelo: 'È arrivato il gelo. Il fiato si condensa, le pozzanghere diventano lastre: attento a correre.',
  nebbia: 'La nebbia è salita dalla pianura: oltre trenta metri non si vede niente. Nemmeno loro vedono te.',
  sereno: 'Il cielo si è aperto.',
};
const omenKey = (w, type) => type === 'bufera' ? 'bufera' : type === 'perturbazione' ? w.phase || 'pioggia' : type;
function wxWatch(e, sleeping) {
  if (st.t < WX_T0 - 60) return;
  const seed = wxSeed(), z = hereZ(), w = wx(), told = st.wxTold || (st.wxTold = {});
  // il preavviso: 2-5 ore prima del cambio (più presto se sai leggere il cielo)
  const nx = wxNext(seed, st.t);
  if (nx && !told['o' + nx.i] && nx.t0 - st.t < 180 + 40 * skl('orientamento') && nx.t0 > st.t) {
    const ph = new Set(); for (let dt = 60; dt <= 420; dt += 60) { const f = wxAt(seed, nx.t0 + dt, z); if (f.phase) ph.add(f.phase); }
    const fut = { phase: ph.has('neve') && ph.has('pioggia') ? 'mista' : ph.has('neve') ? 'neve' : ph.has('nevischio') ? 'nevischio' : ph.size ? 'pioggia' : null }, k = omenKey(fut, nx.type), L2 = WX_OMEN[k];
    told['o' + nx.i] = 1;
    if (L2 && !(k === 'sereno' && !(w.precip > 0 || w.type === 'nebbia' || w.type === 'nuvoloso'))) { log((e.b ? 'Dalla finestra: ' : '') + L2[nx.i % L2.length], '#9ac3e0'); if (sleeping && !e.b && !e.veh && !e.su?.up.tetto && ['pioggia', 'nevischio', 'neve', 'bufera'].includes(k)) wakeUp = 'wx'; }
  }
  // quando comincia davvero
  const now = w.precip > 0.08 ? (w.sit.type === 'bufera' ? 'bufera' : w.phase) : w.fog > .5 ? 'nebbia' : w.type === 'vento' || w.type === 'gelo' ? w.type : null;
  if (now && st.wxNow !== now + w.sit.i) { st.wxNow = now + w.sit.i; if (WX_NOW[now] && (!e.b || now !== 'nebbia')) { log(e.b ? WX_NOW[now].split('.')[0].replace(/^Comincia/, 'Fuori comincia').replace(/^Si è/, 'Fuori si è') + '.' : e.su?.up.tetto && ['pioggia', 'nevischio', 'neve', 'bufera'].includes(now) ? WX_NOW[now].split('.')[0] + '. Il tetto fra i rami tiene.' : WX_NOW[now], '#9ac3e0'); if (sleeping && !e.b && !e.veh && !e.su?.up.tetto && w.precip > 0.08) wakeUp = 'wx'; } }
  if (!now && st.wxNow && w.precip <= 0.02) { if (/pioggia|neve|nevischio|bufera/.test(st.wxNow)) log(snowDepth() > 5 ? `Ha smesso di nevicare. Per terra ci sono ${Math.round(snowDepth())} cm di neve.` : 'Ha smesso.', '#9ac3e0'); st.wxNow = null; }
}
const PUDDLE_G = { [G.ROAD]: 0.016, [G.WALK]: 0.012, [G.FIELD]: 0.014, [G.GRASS]: 0.009, [G.DIRT]: 0.02, [G.GRAVEL]: 0.011, [G.CONC]: 0.01 };
function puddleAt(x, y, pk = puddleK()) {
  if (pk <= 0 || snowDepth() > 5) return false; // sotto la neve le pozzanghere non si vedono (e non ci finisci dentro)
  const h = hash(x * 7 + 11, y * 13 + 5, 9071);
  if (h > 0.02 * pk) return false;
  const t = tileAt(x, y, st.mods), p = PUDDLE_G[t.g];
  return !!p && h < p * pk && !t.o && !buildingAt(x, y, st.mods);
}

const curfew = () => !crollo(); // finché c'è qualcuno a farlo rispettare
const vehLights = () => { const v = st.drive && vehOf(st.drive); return !!(v && v.on && !st.lightOff); };
const hasLight = () => has('torcia') || has('torcia_impro') || has('lampada'); // le pile sono già dentro
const lightOn = () => !st.lightOff && hasLight();
// il visore notturno: si vede al buio senza farsi vedere. Il fumo: chi è lì dentro quasi non si vede
const nvgOn = () => !bino && !!st.nvg && has('visore');
function toggleNvg() {
  if (!has('visore')) return log('Non hai un visore notturno.');
  st.nvg = !nvgOn(); if (st.nvg) st.lightOff = true;
  log(st.nvg ? 'Visore acceso: il buio diventa verde. La torcia è spenta: senza luci ti notano molto meno.' : 'Visore spento.', '#8fb36a');
}
let smoke = null; // { x, y, t }
const SMOKE_S = 25, SMOKE_R = 6;
const inSmoke = () => !!smoke && performance.now() - smoke.t < SMOKE_S * 1000 && Math.hypot(st.x - smoke.x, st.y - smoke.y) < SMOKE_R;
function popSmoke() {
  if (view !== 'local') return;
  if (isPocket(st.x)) return log('Al chiuso soffocheresti anche tu.');
  closeModal(); add('fumogeno', -1); sfxTool('fumogeno'); smoke = { x: st.x, y: st.y, t: performance.now() }; let lost = 0;
  for (const n of npcs) if (n.hp > 0 && n.state === 'chase' && Math.hypot(n.x - st.x, n.y - st.y) > 2.5) { n.lost = 5; n.lx = n.x + (st.x - n.x) * .5; n.ly = n.y + (st.y - n.y) * .5; lost++; }
  log(`Strappi la sicura e lasci cadere il fumogeno: in pochi secondi intorno a te è tutto grigio.${lost ? ' Chi ti inseguiva non ti vede più: muoviti.' : ''}`, '#8fb36a');
}
// luce del giorno dall'altezza reale del sole (45,7° N, 9,35° E, ora solare italiana): a dicembre
// il sole tramonta verso le 16:45 e alle 17:45 è già notte; sorge verso le 8
function sunElev(t) {
  const doy = 353 + t / 1440, h = (t % 1440) / 60 - 1; // ore UTC
  const g = 2 * Math.PI / 365 * (doy - 1 + (h - 12) / 24);
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g);
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const tst = h * 60 + eqt + 4 * 9.35, ha = (tst / 4 - 180) * Math.PI / 180, lat = 45.67 * Math.PI / 180;
  return Math.asin(Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha)) * 180 / Math.PI;
}
const dayLight = () => { const e = sunElev(st.t); return e >= 5 ? 1 : e <= -9 ? 0 : (e + 9) / 14; };
// dopo il crepuscolo la notte si fa ancora piu' fonda, fino al buio pieno con il sole a -18° (verso le 18:15):
// senza, alle 17:45 e alle 23 lo schermo era identico e la sera sembrava ancora chiara
const nightDepth = () => { const e = sunElev(st.t); return e >= -9 ? 0 : e <= -18 ? 1 : (-9 - e) / 9; };
const armor = () => Math.min(0.7, worn().reduce((a, k) => a + (ITEMS[k].armor || 0), 0));

function log(msg, cls) {
  st.log.push(msg); if (st.log.length > 40) st.log.shift();
  const p = document.createElement('p'); p.textContent = msg; if (cls) p.style.color = cls;
  $('log').append(p); while ($('log').children.length > 6) $('log').firstChild.remove();
  setTimeout(() => { p.style.opacity = 0; setTimeout(() => p.remove(), 1000); }, 9000);
}

// ================= MONDO: modifiche =================
function setTile(tx, ty, g, o) {
  const k = tx + ',' + ty, m = st.mods[k] || [null, null];
  if (g != null) m[0] = g; if (o != null) m[1] = o;
  st.mods[k] = m;
  const lx = Math.floor(tx / L), ly = Math.floor(ty / L), lot = getLot(lx, ly, st.mods), i = (ty - ly * L) * L + (tx - lx * L);
  if (o != null && lot.o[i] !== o) { if (o === O.DOOR_OPEN && (lot.o[i] === O.DOOR || lot.o[i] === O.DOOR_LOCKED)) sfxDoor(true); else if (o === O.DOOR && lot.o[i] === O.DOOR_OPEN) sfxDoor(false); }
  if (g != null) lot.g[i] = g; if (o != null) lot.o[i] = o;
}
// ---------- il temporale: lampi e tuoni ----------
// il fronte arriva da lontano, passa sopra la zona a metà della pioggia e si allontana. Il tuono arriva dopo il lampo
// con il ritardo vero del suono (circa 3 secondi per chilometro)
let bolts = [], boltNext = 3, boltLog = 0;
function stormTick(dt) {
  const t = st.t, a0 = RAIN0 - 15, a1 = RAIN1 + 12; if (t < a0 || t > a1 || modalOpen || view !== 'local') return;
  const k = Math.max(0, Math.min(1, (t - a0) / 20, (a1 - t) / 25));
  if ((boltNext -= dt) > 0) return;
  boltNext = (4 + Math.random() * 16) / (0.35 + k);
  const mid = (RAIN0 + RAIN1) / 2, phase = Math.min(1, Math.abs(t - mid) / ((RAIN1 - RAIN0) / 2 + 15));
  const kmD = Math.max(0.12, phase * 7 * (0.5 + Math.random() * 0.5) + Math.random() * 1.6), d01 = Math.min(1, kmD / 9);
  const now = performance.now(); bolts.push({ at: now, a: Math.max(0.1, 0.8 - kmD * 0.11), j: Math.random() < 0.5 });
  if (Math.random() < 0.35) bolts.push({ at: now + 250 + Math.random() * 500, a: Math.max(0.06, 0.5 - kmD * 0.08) }); // a volte un secondo bagliore
  bolts = bolts.filter(b => now - b.at < 2000);
  setTimeout(() => sfxThunder(d01, Math.random() * 2 - 1), Math.min(16, kmD * 2.9) * 1000);
  if (kmD < 0.5 && now - boltLog > 90000) { boltLog = now; log((env || computeEnv()).b ? 'Un lampo accecante entra dalle finestre e, quasi insieme, il tuono fa tremare i vetri. È caduto vicinissimo.' : 'Un lampo accecante, e subito lo schianto del tuono: è caduto a poche centinaia di metri.', '#9ac3e0'); }
}
// il bagliore: due, tre scatti bianco-azzurri e poi si spegne; dentro casa arriva solo dalle finestre
function boltA() {
  const now = performance.now(); let a = 0;
  for (const b of bolts) { const ms = now - b.at; if (ms < 0 || ms > 900) continue;
    const f = ms < 60 ? 1 : ms < 120 ? 0.12 : ms < 200 ? (b.j ? 0.85 : 0.5) : ms < 240 ? 0.2 : 0.6 * Math.exp(-(ms - 240) / 160); a = Math.max(a, b.a * f); }
  return a;
}
// il lampo schiarisce il buio per un attimo (e mostra il paesaggio), più un velo azzurrino
function drawBolts(c, W, H, inside) {
  const a = boltA(); if (a < 0.01) return; c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(190,205,255,${Math.min(0.35, a * 0.4) * (inside ? 0.4 : 1)})`; c.fillRect(0, 0, W, H); c.restore();
}
// i passi: il suono cambia col terreno
let stepAcc = 0, stepX = null, stepY = null;
function footsteps() {
  if (stepX === null || st.horse || st.boat) { stepX = st.x; stepY = st.y; return; }
  const d = Math.hypot(st.x - stepX, st.y - stepY); stepX = st.x; stepY = st.y; if (d > 3) return;
  stepAcc += d; const run = moving && (st.running || keys.shift), len = run ? 1.15 : 0.78;
  if (stepAcc < len) return; stepAcc = 0;
  const g = tileAt(Math.floor(st.x), Math.floor(st.y), st.mods).g, b = env?.b;
  const kind = st.su ? 'wood' : g === G.WOOD || b && g === G.CARPET ? 'wood' : g === G.TILES ? 'tile' : g === G.ROAD || g === G.WALK || g === G.CONC ? 'hard' : g === G.GRAVEL || g === G.SNOW || g === G.ASH ? 'crunch' : g === G.WATER || g === G.MARSH || puddleAt(Math.floor(st.x), Math.floor(st.y)) ? 'water' : 'soft';
  sfxStep(kind, run);
}
const structAt = (tx, ty) => st.structs[tx + ',' + ty];
setBarrLookup((tx, ty) => barrAt(tx, ty));
setShutLookup(n => isShut(n));
setStallaLookup(b => stallaInfo(b));
setConStalla(b => STALLA_DENTRO.has(b.kind) && !!st?.stalleOk?.[penKey(b)]);
setDoorKnown((tx, ty) => !!(st && st.knownLocked && st.knownLocked[tx + ',' + ty]));
setStructLookup((tx, ty) => { const s = structAt(tx, ty); return s && FUOCHI[s.id] && s.until > st.t; });
// i fuochi: quanti minuti dura un ramo (r) e un ciocco (l). Il camino tira forte e consuma di più; la stufa, chiusa, fa rendere la legna
const FUOCHI = { fuoco: { r: 60, l: 180 }, stufa: { r: 60, l: 210 }, camino: { r: 45, l: 120 } };
const isFocolare = id => id === 'camino' || id === 'stufa';
// da che parte sta il muro dietro a un camino o a una stufa (0 in alto, 1 a destra, 2 in basso, 3 a sinistra): il fuoco guarda dall'altra
const N4DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function focolareDir(tx, ty) {
  let best = 0, bs = -1;
  N4DIR.forEach(([a, c], d) => { const q = tileAt(tx + a, ty + c, st.mods).o, v = (q === O.WALL ? 2 : q === O.WINDOW ? 1.5 : 0) + (blocks(tileAt(tx - a, ty - c, st.mods).o) ? 0 : 1); if (v > bs) { bs = v; best = d; } });
  return best;
}
setBackLookup(focolareDir);
setTrapLookup((tx, ty) => { const s = structAt(tx, ty); if (s) s.lit = s.until > st.t; return s; });

const trainAcc = { walk: 0, ride: 0, sneak: 0 };
let riderInside = false, musicAcc = 0, stuckT = 0; // salito in sella dentro una stalla: puoi uscire, ma non rientrare
// l'acqua si attraversa (a nuoto o a guado), ma non è un posto dove far comparire qualcuno: walkable = passabile e asciutto
const walkable = (tx, ty) => tileAt(tx, ty, st.mods).g !== G.WATER && (st.su ? aTerra(tx, ty) : passable(tx, ty));
function passable(tx, ty) {
  if (st.boat) return sailable(tx, ty);
  if (st.su) return suOk(tx, ty);
  return aTerra(tx, ty);
}
function aTerra(tx, ty) {
  if (vehOcc.size && vehOcc.has(tx + ',' + ty)) return false; // un mezzo parcheggiato
  const t = tileAt(tx, ty, st.mods);
  if (groundBlocks(t.g) && t.g !== G.WATER) return false;
  if (st.horse && !riderInside && (t.o === O.DOOR || t.o === O.DOOR_OPEN || t.o === O.DOOR_BROKEN || buildingAt(tx, ty, st.mods)?.noRoof === false)) return false; // a cavallo non si entra negli edifici
  return !blocks(t.o) && !(t.g === G.WATER && st.barges && hullHit(tx + .5, ty + .5));
}
// un posto libero per il cavallo (con te in sella o da solo): niente muri, porte o edifici sotto i suoi quattro angoli
function horseTileOk(tx, ty) { const t = tileAt(tx, ty, st.mods); return !groundBlocks(t.g) && !blocks(t.o) && t.o !== O.DOOR && t.o !== O.DOOR_OPEN && t.o !== O.DOOR_BROKEN && !buildingAt(tx, ty, st.mods); }
function horseFits(x, y) { const r = 0.4; for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (!horseTileOk(Math.floor(x + a), Math.floor(y + b))) return false; return true; }
function horseSpot(x, y, maxR = 12) { // il punto libero più vicino a (x, y), a spirale
  if (horseFits(x, y)) return [x, y];
  for (let r = 0.5; r <= maxR; r += 0.5) { const n = Math.ceil(r * 8); for (let i = 0; i < n; i++) { const a = i / n * 6.283, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (horseFits(px, py)) return [px, py]; } }
  return null;
}
function collide(x, y) {
  const r = 0.32;
  for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (!passable(Math.floor(x + a), Math.floor(y + b))) return true;
  return false;
}
// trova una casella libera vicino a (tx,ty), preferendo strade e marciapiedi
function findSpot(tx, ty, preferRoad = true) {
  let best = null;
  for (let r = 0; r < 120; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = tx + dx, y = ty + dy;
      if (!walkable(x, y) || buildingAt(x, y, st.mods)) continue;
      const g = tileAt(x, y, st.mods).g;
      if (!preferRoad || g === G.ROAD || g === G.WALK) return [x, y];
      if (!best) best = [x, y];
    }
    if (best && r > 60) return best;
  }
  return best || [tx, ty];
}

// ================= DENTRO E FUORI =================
// Da fuori un edificio è pieno; la porta porta nel suo interno, che è un ambiente a sé (interiors.js).
let doorT = -1e9, doorFx = false; const keyHold = new Set(); // tasti da rilasciare dopo il passaggio, per non tornare subito indietro
let chasers = []; // chi ti stava addosso ti viene dietro, un attimo dopo
const outerAt = (tx, ty) => { if (isPocket(tx)) return null; const b = buildingAt(tx, ty, st.mods); return b && !b.noRoof ? b : null; };
const freeOut = (x, y) => walkable(x, y) && !buildingAt(x, y, st.mods);
function outSpot(b) { // il posto libero più vicino davanti alla porta
  const near = st.door && b && outer(buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods)) === b ? st.door : b?.front || st.door || [Math.floor(gx()), Math.floor(gy())];
  for (let r = 0; r <= 12; r++) { let best = null, bd = 1e9;
    for (let y = near[1] - r; y <= near[1] + r; y++) for (let x = near[0] - r; x <= near[0] + r; x++) { if (Math.max(Math.abs(x - near[0]), Math.abs(y - near[1])) !== r || !freeOut(x, y)) continue; const d = Math.hypot(x - near[0], y - near[1]); if (d < bd) { bd = d; best = [x + .5, y + .5]; } }
    if (best) return best; }
  const s = findSpot(near[0], near[1], false); return [s[0] + .5, s[1] + .5];
}
function inSpot(n) { // appena oltre la soglia (o il primo posto libero, se qualcosa la ingombra)
  const [sx, sy] = n.start; if (walkable(sx, sy)) return [sx + .5, sy + .5];
  let best = null, bd = 1e9;
  for (let y = n.y0; y <= n.y1; y++) for (let x = n.x0; x <= n.x1; x++) { const d = Math.hypot(x - sx, y - sy); if (d < bd && walkable(x, y) && tileAt(x, y, st.mods).o !== O.USCITA) { bd = d; best = [x + .5, y + .5]; } }
  return best || [sx + .5, sy + .5];
}
function crossed(from) { // quello che succede a ogni passaggio, in un senso o nell'altro
  doorT = performance.now(); doorFx = true; path = null; action = null; dest = null; env = null; stepX = null; lastStepK = ''; st.hidden = false;
  const dog = dogNpc(); if (dog && !dog.tied && Math.hypot(dog.x - from[0], dog.y - from[1]) < 60) { dog.x = st.x; dog.y = st.y; dog.call = null; }
  chasers = npcs.filter(n => n.hp > 0 && n.state === 'chase' && (n.type === 'bandito' || n.type === 'civile') && Math.hypot(n.x - from[0], n.y - from[1]) < 8)
    .map(n => ({ n, t: 1.2 + Math.hypot(n.x - from[0], n.y - from[1]) / (NPC_DEF[n.type].run || 5) + Math.random() }));
}
function goIn(b) {
  st.shut = null;
  if (fuocoNo(b)) return;
  if (st.horse) return log('Non si entra a cavallo: smonta (V) e il cavallo ti aspetta qui fuori.');
  stallaRifai(b);
  const n = innerOf(b, st.mods); if (!n) return;
  moveOldStuff(b, n); isolaEntra(b, n);
  if (exitBarr(n)) { unbarr(exitBarr(n)); passTime(10); log('Avevi lasciato la porta barricata: infili un braccio nella fessura e stacchi i pezzi uno a uno (10 min).'); }
  const from = [st.x, st.y], px = Math.floor(st.x), py = Math.floor(st.y);
  st.door = (b.fronts || []).filter((_, i) => i % 2 === 0).sort((p, q) => Math.hypot(p[0] - px, p[1] - py) - Math.hypot(q[0] - px, q[1] - py))[0] || b.front;
  [st.x, st.y] = inSpot(n); st.dir = -Math.PI / 2; crossed(from); keyHold.add('s').add('arrowdown'); sfxDoor(true);
}
function goOut() {
  if (bargeBelow()) return goUp();
  const n = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods), b = n?.out, from = [st.x, st.y];
  if (n && isShut(n)) { st.shut = null; outerDoor(n, O.DOOR, O.DOOR_OPEN); }
  let sp = outSpot(b); if (st.horse) sp = horseSpot(sp[0], sp[1]) || sp;
  [st.x, st.y] = sp; st.dir = { top: -Math.PI / 2, bottom: Math.PI / 2, left: Math.PI, right: 0 }[b?.facing] ?? st.dir;
  crossed(from); for (const k of { top: ['s', 'arrowdown'], bottom: ['w', 'arrowup'], left: ['d', 'arrowright'], right: ['a', 'arrowleft'] }[b?.facing] || []) keyHold.add(k); sfxDoor(false);
}
function doorStep(dt) {
  if (st.drive) return;
  const tx = Math.floor(st.x), ty = Math.floor(st.y);
  if (isPocket(st.x)) { if (tileAt(tx, ty, st.mods).o === O.USCITA || !buildingAt(tx, ty, st.mods)) goOut(); }
  else { const b = outerAt(tx, ty); if (b) { if (st.horse) { const sp = horseSpot(st.x, st.y, 40); if (sp) [st.x, st.y] = sp; } else goIn(b); } }
  siegeTick(dt); huntStep(dt);
  for (const c of chasers) { if ((c.t -= dt) > 0) continue; const n = c.n; c.done = true;
    if (n.hp <= 0 || !npcs.includes(n) || isPocket(n.x) === isPocket(st.x)) continue;
    const b = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods); if (isPocket(st.x) && !b) continue;
    if (isPocket(st.x) && isShut(b)) { // la porta è chiusa: la prende a spallate, e a volte lascia perdere
      if (saidOnce('shutHit' + n.group)) log('Una spallata contro la porta: chi ti inseguiva è lì fuori. Il chiavistello per ora tiene.', '#d04a3a');
      sfxBang(false, 0, .3); shutHp -= RAID[n.tier || 1].dmg * (.7 + Math.random() * .6);
      if (shutHp > 0) { if (Math.random() < .07) { n.state = 'wander'; log('I colpi smettono: chi ti inseguiva ha lasciato perdere.', '#8fb36a'); } else { n.state = 'chase'; n.lost = 0; c.done = false; c.t = HIT_EVERY; } continue; }
      st.shut = null; outerDoor(b, O.DOOR, O.DOOR_BROKEN); log('Il chiavistello salta e la porta si spalanca!', '#d04a3a'); }
    [n.x, n.y] = isPocket(st.x) ? inSpot(b) : outSpot(buildingAt(Math.floor(n.x), Math.floor(n.y), st.mods)?.out); n.state = 'chase'; n.lost = 0; n.lx = st.x; n.ly = st.y; if (n.home) n.home = [n.x, n.y];
    if (saidOnce('follow' + n.group)) log(isPocket(st.x) ? 'La porta si spalanca dietro di te: ti ha seguito dentro.' : 'Ti viene dietro anche fuori.', '#d04a3a'); }
  if (chasers.length) chasers = chasers.filter(c => !c.done);
}
function doorsNear(R) { // gli edifici con la porta entro R metri
  const out = new Set(), lx = Math.floor(st.x / L), ly = Math.floor(st.y / L);
  for (let y = ly - 1; y <= ly + 1; y++) for (let x = lx - 1; x <= lx + 1; x++) for (const b of getLot(x, y, st.mods).blds) if (b.front && !b.noRoof && Math.hypot(b.front[0] + .5 - st.x, b.front[1] + .5 - st.y) < R) out.add(b);
  return out;
}
// clic su un edificio: si va alla porta e si entra (o si bussa, o si prova la serratura)
function goToDoor(tx, ty, run) {
  const b = outerAt(tx, ty); if (!b) return false;
  const px = Math.floor(st.x), py = Math.floor(st.y), [dx, dy, dw = 1] = b.door, side = b.facing === 'left' || b.facing === 'right' ? [0, 1] : [1, 0], doors = [];
  for (let k = 0; k < dw; k++) doors.push([dx + side[0] * k, dy + side[1] * k]);
  const d = doors.sort((p, q) => Math.hypot(p[0] - px, p[1] - py) - Math.hypot(q[0] - px, q[1] - py))[0], f = [d[0] + b.front[0] - dx, d[1] + b.front[1] - dy];
  if (st.horse && adjacentTo(...d)) { goIn(b); return true; }
  action = { type: 'door', d }; dest = { x: d[0], y: d[1], t: performance.now() };
  if (px === f[0] && py === f[1]) { doAction(); return true; }
  if (!startPath(f[0], f[1], false, run) && !startPath(d[0], d[1], true, run)) { action = null; log('Non riesco ad arrivare alla porta.'); }
  return true;
}
// ================= CHIUDERE LE PORTE =================
// Da dentro, senza attrezzi: le porte interne si accostano, quella d'ingresso si chiude con il chiavistello.
// st.shut: la chiave (come in exitBarr) dell'ingresso chiuso; vale finché resti dentro. shutHp: quanto regge contro chi ti insegue
const SHUT_HP = 26, SHUT_RAID = 10; let shutHp = SHUT_HP;
const doorKey = n => n.door[0] + ',' + n.door[1];
const isShut = n => !!n?.pocket && st?.shut === doorKey(n);
function outerTiles(n) { const b = n.out, [x, y, w = 1] = b.door, v = b.facing === 'left' || b.facing === 'right', L2 = []; for (let i = 0; i < w; i++) L2.push(v ? [x, y + i] : [x + i, y]); return L2; }
function outerDoor(n, from, to) { for (const [x, y] of outerTiles(n)) if (tileAt(x, y, st.mods).o === from) setTile(x, y, null, to); }
const exitBroken = n => outerTiles(n).some(([x, y]) => tileAt(x, y, st.mods).o === O.DOOR_BROKEN);
const canShut = n => !!n?.pocket && !st.below && !isShut(n) && !exitBarr(n) && !exitBroken(n);
function shutExit(n) {
  if (!canShut(n)) return;
  outerDoor(n, O.DOOR_OPEN, O.DOOR); st.shut = doorKey(n); shutHp = SHUT_HP; path = null; sfxDoor(false);
  if (st.siege) st.siege.door += SHUT_RAID;
  log('Chiudi la porta e tiri il chiavistello. Regge qualche spallata: per resistere di più, barricala.', '#8fb36a');
}
function openDoorNear() { // la porta interna aperta più vicina, anche se le dai le spalle
  if (!isPocket(st.x)) return null; let best = null, bd = 1.8; const px = Math.floor(st.x), py = Math.floor(st.y);
  for (let y = py - 1; y <= py + 1; y++) for (let x = px - 1; x <= px + 1; x++) { if (x === px && y === py || tileAt(x, y, st.mods).o !== O.DOOR_OPEN) continue; const d = Math.hypot(x + .5 - st.x, y + .5 - st.y); if (d < bd) { bd = d; best = [x, y]; } }
  return best;
}
function shutDoor(x, y) { // tutti i battenti
  const ks = doorSpan(x, y).map(k => k.split(',').map(Number)).filter(([a, c]) => tileAt(a, c, st.mods).o === O.DOOR_OPEN);
  if (ks.some(([a, c]) => Math.floor(st.x) === a && Math.floor(st.y) === c)) return log('Sei sulla soglia: spostati di un passo.');
  if (npcs.some(n => n.hp > 0 && ks.some(([a, c]) => Math.floor(n.x) === a && Math.floor(n.y) === c))) return log('C\'è qualcuno sulla soglia.');
  path = null; for (const [a, c] of ks) setTile(a, c, null, O.DOOR);
}
function shutActions(A) { // per «Qui e ora»
  const f = frontTile(), n = isPocket(st.x) && buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods), d = openDoorNear();
  if (canShut(n) && Math.hypot(n.start[0] + .5 - st.x, n.start[1] + .5 - st.y) < 2) A.push(['door', 'Chiudi la porta d\'ingresso', 'Con il chiavistello: non servono attrezzi', '⇧E', () => shutExit(n)]);
  if (d && tileAt(...f, st.mods).o !== O.DOOR_OPEN) A.push(['door', 'Chiudi la porta', 'Quella accanto a te', '', () => shutDoor(...d)]);
}
// ================= BARRICATE =================
// Da dentro si può barricare l'uscita o una porta interna: la casella diventa O.SBARRATA e in st.barr resta quanto tiene.
// Chiave: la prima casella della porta. ks: tutte le caselle, was: com'erano prima. ex: è l'uscita dell'edificio
const barrPct = r => r ? Math.max(1, Math.round(r.hp / r.max * 100)) : 0;
const barrAt = (x, y) => { const B = st?.barr; if (!B) return null; const k = x + ',' + y; return B[k] || Object.values(B).find(r => r.ks.includes(k)) || null; };
const exitBarr = n => st.barr?.[n.door[0] + ',' + n.door[1]] || null;
const barrable = (x, y) => isPocket(x) && !st.below && [O.USCITA, O.DOOR, O.DOOR_OPEN, O.DOOR_BROKEN, O.SBARRATA].includes(tileAt(x, y, st.mods).o);
const canBarr = m => has('martello') && Object.entries(BARR[m].in).every(([k, n]) => has(k, n));
const barrReady = () => canBarr('a') || canBarr('l');
const barrMins = m => Math.round(BARR[m].mins * (1 - [0, .15, .15, .25, .4, .4][skl('ripari')]));
const raiders = () => npcs.filter(n => n.raid && n.hp > 0);
const inAssalto = () => !!st.siege || raiders().length > 0;
// chi è già addosso non lascia il tempo di piantare chiodi
const foesOnYou = () => chasers.length > 0 || npcs.some(n => n.hp > 0 && n.state === 'chase' && !NPC_DEF[n.type].dom && isPocket(n.x) === isPocket(st.x) && Math.hypot(n.x - st.x, n.y - st.y) < 14 && lineOfSight(n.x, n.y, st.x, st.y, st.mods));
function doorHere() { // la porta da barricare accanto a te: prima quella che hai davanti, poi la più vicina
  if (!isPocket(st.x)) return null;
  const f = frontTile(); if (barrable(...f)) return f;
  let best = null, bd = 1.8; const px = Math.floor(st.x), py = Math.floor(st.y);
  for (let y = py - 1; y <= py + 1; y++) for (let x = px - 1; x <= px + 1; x++) { if (x === px && y === py || !barrable(x, y)) continue; const d = Math.hypot(x + .5 - st.x, y + .5 - st.y); if (d < bd) { bd = d; best = [x, y]; } }
  return best;
}
function doorSpan(x, y) { // tutte le caselle della porta: i due battenti, o tutta l'uscita
  const n = buildingAt(x, y, st.mods), ks = [];
  if (tileAt(x, y, st.mods).o === O.USCITA) { for (let ty = n.y0; ty <= n.y1; ty++) for (let tx = n.x0; tx <= n.x1; tx++) if (tileAt(tx, ty, st.mods).o === O.USCITA) ks.push(tx + ',' + ty); return ks; }
  const q = [[x, y]], seen = new Set([x + ',' + y]);
  for (const [a, c] of q) { ks.push(a + ',' + c); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (a + dx) + ',' + (c + dy); if (!seen.has(k) && isDoor(tileAt(a + dx, c + dy, st.mods).o)) { seen.add(k); q.push([a + dx, c + dy]); } } }
  return ks.sort((p, r) => { const [a, b] = p.split(',').map(Number), [c, d] = r.split(',').map(Number); return b - d || a - c; });
}
function barricade(x, y, m) {
  if (!canBarr(m)) return log('Ti mancano i materiali.');
  if (!st.siege && foesOnYou()) return log('Non c\'è tempo: ti sono addosso.', '#d04a3a');
  let r = barrAt(x, y);
  if (!r) {
    const ks = doorSpan(x, y), R0 = .34, on = (n, k) => { const [a, c] = k.split(',').map(Number); return n.x + R0 > a && n.x - R0 < a + 1 && n.y + R0 > c && n.y - R0 < c + 1; };
    if (ks.some(k => on(st, k))) return log('Sei sulla soglia: spostati di un passo.');
    for (const n of npcs) if (n.hp > 0 && ks.some(k => on(n, k))) { if (n.state !== 'friend') return log('C\'è qualcuno sulla soglia.'); n.x = st.x; n.y = st.y; }
    r = { ks, was: ks.map(k => tileAt(...k.split(',').map(Number), st.mods).o), hp: 0, max: 0, ex: tileAt(x, y, st.mods).o === O.USCITA ? 1 : 0 };
    for (const k of ks) setTile(...k.split(',').map(Number), null, O.SBARRATA);
    (st.barr ||= {})[ks[0]] = r;
  }
  for (const [k, n] of Object.entries(BARR[m].in)) add(k, -n);
  const before = r.max; r[m] = 1; r.max = barrMax(r, skl('ripari')); r.hp = Math.min(r.max, r.hp + r.max - before);
  st.stats.built++; gev('b_barricata'); path = null; sfxHammer(6); const mins = barrMins(m); passTime(mins); train('ripari', 5);
  if (st.siege || !barrAt(x, y)) return;
  log(`${m === 'l' ? 'Le lamiere coprono tutta la porta' : 'Le assi sono inchiodate agli stipiti'} (${mins} min). ${r.ex ? 'Da qui non si entra senza fare fracasso.' : 'La stanza è chiusa.'}`, '#8fb36a');
  noise(16, 'Il rumore del martello');
}
function barrFix(r, m) {
  if (!has('martello') || !has(BARR[m].id) || !has('chiodi', 3)) return log('Ti mancano i materiali.');
  add(BARR[m].id, -1); add('chiodi', -3); r.hp = Math.min(r.max, r.hp + BARR[m].fix); sfxHammer(3); train('ripari', 1); passTime(3);
  if (st.barr?.[r.ks[0]] === r) log(`Inchiodi ${m === 'l' ? 'un\'altra lamiera' : 'un\'altra asse'}: la barricata tiene al ${barrPct(r)}%.`, '#8fb36a');
}
// toglie la barricata e rimette la porta com'era. broken: l'hanno sfondata, non si recupera niente
function unbarr(r, broken) {
  delete st.barr[r.ks[0]];
  r.ks.forEach((k, i) => setTile(...k.split(',').map(Number), null, r.ex ? O.USCITA : broken ? O.DOOR_BROKEN : r.was[i] === O.DOOR_BROKEN ? O.DOOR_BROKEN : O.DOOR));
  if (broken) return '';
  const q = r.hp / r.max * (skl('ripari') >= 3 ? 1 : .75), got = [];
  for (const m of ['a', 'l']) if (r[m]) for (const [id, n] of Object.entries(BARR[m].in)) { const v = Math.round(n * q); if (v > 0) { add(id, v); got.push(`${v} ${ITEMS[id].n.toLowerCase()}`); } }
  return got.join(', ');
}
function barrPanel(x, y) {
  const r = barrAt(x, y), ex = r ? r.ex : tileAt(x, y, st.mods).o === O.USCITA, list = [];
  const need = req => ['martello', ...Object.keys(req)].map(k => { const n = req[k] || 1, ok = has(k, n); return `<span style="color:${ok ? '#8fb36a' : '#e07a5a'}">${ITEMS[k].n}${req[k] ? ` ${st.inv[k] || 0}/${n}` : ok ? '' : ' (manca)'}</span>`; }).join(' · ');
  const inn = ex && !r ? buildingAt(x, y, st.mods) : null;
  const row = (id, t, d, ok, lab, pri) => list.push(`<div class="it"><div>${t}<small>${d}</small></div><div class="row"><button data-b="${id}" ${ok ? '' : 'disabled'}${pri ? ' class="pri"' : ''}>${lab}</button></div></div>`);
  if (inn) { if (isShut(inn)) list.push('<div class="it"><div>La porta è chiusa con il chiavistello<small>Regge qualche spallata. Se esci, la riapri.</small></div></div>');
    else if (canShut(inn)) row('lock', 'Chiudi la porta con il chiavistello', 'Subito, senza attrezzi. Chi vuole entrare deve forzarla, ma regge solo qualche spallata.', true, 'Chiudi', !barrReady());
    else if (exitBroken(inn)) list.push('<div class="it"><div>La porta è sfondata<small>Il chiavistello non tiene più: puoi solo barricarla.</small></div></div>'); }
  if (!r && !ex) row('shut', tileAt(x, y, st.mods).o === O.DOOR_OPEN ? 'Chiudi soltanto la porta' : 'Lascia stare', 'Una porta chiusa ferma gli animali, non le persone.', true, 'Va bene');
  for (const m of ['a', 'l']) if (!r?.[m]) row(m, `${r ? 'Aggiungi' : 'Barrica con'} ${BARR[m].n} (${barrMins(m)} min)`, `${BARR[m].d} Resistenza +${barrMax({ [m]: 1 }, skl('ripari'))}.<br>${need(BARR[m].in)}`, canBarr(m), r ? 'Rinforza' : 'Inchioda', canBarr(m));
  if (r && r.hp < r.max - 1) for (const m of ['a', 'l']) { const req = { [BARR[m].id]: 1, chiodi: 3 }; if (r[m]) row('f' + m, `Ripara con ${m === 'a' ? 'un\'asse' : 'una lamiera'} (3 min)`, `Resistenza +${BARR[m].fix}.<br>${need(req)}`, has('martello') && has(BARR[m].id) && has('chiodi', 3), 'Ripara', true); }
  if (r) row('off', 'Togli la barricata (5 min)', `Recuperi ${skl('ripari') >= 3 ? 'tutto quello che è ancora intero' : 'buona parte del materiale, se è ancora intero'}.${st.siege && r.ex ? ' <strong style="color:#e07a5a">Là fuori c\'è qualcuno: entrerebbero subito.</strong>' : ''}`, true, 'Togli');
  const html = `<p>${r ? `La barricata tiene al <strong>${barrPct(r)}%</strong> (${Math.ceil(r.hp)} su ${r.max}), fatta di ${['a', 'l'].filter(m => r[m]).map(m => BARR[m].n).join(' e ')}.` : ex ? 'È l\'unica entrata: se la blocchi, chi vuole entrare deve sfondarla, e tu lo senti in tempo.' : 'Puoi chiuderti in questa parte dell\'edificio: chi è già dentro dovrà sfondare la porta.'}</p>
    <div class="list">${list.join('')}</div><p class="need">Le assi si segano dai ciocchi o si trovano sui bancali. Le lamiere sono nei cantieri, nei negozi di bricolage, sui bancali e sulle auto (piede di porco).${ex ? ' Finché è barricata non esci nemmeno tu.' : ''}</p>`;
  openModal(inn ? 'Chiudi o barrica l\'ingresso' : ex ? 'Barrica l\'ingresso' : r ? 'Porta barricata' : 'Chiudi o barrica la porta', html, b => b.querySelectorAll('[data-b]').forEach(e => e.onclick = () => {
    const a = e.dataset.b; closeModal();
    if (a === 'a' || a === 'l') barricade(x, y, a);
    else if (a === 'fa' || a === 'fl') { if (barrAt(x, y) === r) barrFix(r, a[1]); }
    else if (a === 'off') { if (barrAt(x, y) !== r) return; const got = unbarr(r); passTime(5); log(`Hai tolto la barricata${got ? `. Recuperi: ${got}` : ''}.`); }
    else if (a === 'lock') shutExit(inn);
    else if (tileAt(x, y, st.mods).o === O.DOOR_OPEN) shutDoor(x, y);
  }));
}
function barrActions(A) { // per «Qui e ora»
  if (st.siege && !st.siege.gridato) A.push(['warn', 'Grida che sei armato', dogNpc() ? 'La voce e il cane possono farli desistere' : 'A volte basta la voce per farli desistere', '', gridaPorta, true]);
  if (st.siege) { const n = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods), r = n?.pocket && exitBarr(n); A.push(['warn', r ? `Colpi alla porta: tiene al ${barrPct(r)}%` : 'Stanno forzando la porta', r ? 'Riparala, oppure preparati' : 'Preparati, o chiuditi in un\'altra stanza', '', r ? () => { Math.hypot(n.start[0] + .5 - st.x, n.start[1] + .5 - st.y) < 3 ? barrPanel(...n.door) : startPath(...n.start, false, true); } : null, true]); }
  const d = doorHere(); if (!d) return; const r = barrAt(...d), o = tileAt(...d, st.mods).o;
  if (r) { if (barrAt(...frontTile()) !== r) A.push(['hammer', `Porta barricata: tiene al ${barrPct(r)}%`, 'Rinforza, ripara o togli', '', () => barrPanel(...d)]); }
  else if (o === O.USCITA || barrReady()) A.push(['hammer', o === O.USCITA ? 'Barricati: blocca l\'ingresso' : 'Barrica questa porta', barrReady() ? `Con ${canBarr('l') ? 'le lamiere' : 'le assi'}: chi vuole entrare deve sfondarla` : 'Servono martello, chiodi e assi o lamiere', '⇧E', () => barrPanel(...d)]);
}
// ---------- chi prova a entrare ----------
// Dal terzo giorno, mentre sei al chiuso, sbandati e predoni provano le porte: più spesso di notte, in paese e con la luce accesa.
// st.siege: { k: l'edificio, n: quanti sono, tier, left: secondi prima che lascino perdere, door: quanto regge la porta da sola }
function raidRate(e) { // probabilità all'ora
  const tier = tierQui(); if (!tier || !e?.b?.pocket || stormOff() || st.t < (st.raidT || 0)) return 0; // in alto tierQui è zero: lassù non viene nessuno
  const rec = homeRec(outer(e.b), false); if (rec && alive(rec).length) return 0;
  return RAID[tier].rate * genteQui() * (bandaQui() ? passOk(bandaQui()) ? .3 : 1.25 : 1) * (dayLight() < .5 ? 1.5 : .7) * (e.lot.cls === 50 ? 1.3 : e.lot.cls === 40 || e.lot.cls === 30 ? .8 : .4) * (dayLight() < .5 && (lightOn() || quadroHere() || e.camino) ? 1.4 : 1) * (netHere()?.src.some(genOn) ? 1.5 : 1) * (ster && st.stereo.vol === 'alto' ? 1.4 : 1) * isolaRaid() * DF().foes; // la luce alle finestre e il rumore del generatore attirano gente
}
function raidMinute(e, sleeping) {
  if (inViaggio || combat || inAssalto() || !e?.b?.pocket || st.below || !genteQui()) return false; // in mezzo al lago non ti raggiungono, e in montagna non sale nessuno
  const T = st.torna; if (T && st.t > T.t + 5 * 1440) st.torna = null; // hanno trovato di meglio
  else if (T && st.t > T.t && T.k === outer(e.b).x0 + ',' + outer(e.b).y0 && !stormOff() && Math.random() < .5 / 60) { st.torna = null; raidStart(e.b, sleeping, T.n); if (st.siege) { st.siege.tier = Math.max(2, st.siege.tier); log('Riconosci la voce, là fuori: sono quelli dell\'altra volta. E sono di più.', '#d04a3a'); } return true; }
  if (Math.random() >= raidRate(e) / 60) return false;
  raidStart(e.b, sleeping); return true;
}
function raidStart(b, sleeping, count) {
  const tier = Math.max(1, tierQui()), T = BANDIT_TIER[tier], P = RAID[tier];
  const tr = trapRaid(b, count || T.size[0] + (Math.random() * (T.size[1] - T.size[0] + 1) | 0), tier); // prima devono passare le tue trappole davanti alla porta
  if (tr.n <= 0) { st.raidT = st.t + 18 * 60; return; }
  st.siege = { k: b.x0 + ',' + b.y0, n: tr.n, tier, left: P.patience * (.8 + Math.random() * .5), cd: 1, door: (sleeping && !st.dog && !tr.alarm ? 6 : 16) + tr.alarm + (isShut(b) ? SHUT_RAID : 0) };
  if (tr.hurt) st.siege.left *= .6; // con un ferito a terra hanno meno voglia di insistere
  { const d = dogNpc(); st.siege.cane = d && !d.tied && isPocket(d.x) && Math.random() < ({ 1: .4, 2: .15 }[tier] || 0) ? 1 : 0; if (st.siege.cane) st.siege.left = 4; } // il cane abbaia: i meno decisi lasciano perdere
  if (netHere()?.loads.some(l => l.id === 'allarme' && l.s.lit)) { st.siege.sirena = 1; st.siege.door = Math.max(st.siege.door, 16); if (!st.siege.cane && Math.random() < { 1: .6, 2: .35, 3: .15 }[tier]) { st.siege.via = 1; st.siege.left = 4; } noise(45, 'La sirena'); }
  st.raidT = st.t + 18 * 60; sting('danger'); racconta(st, '', `Qualcuno ha provato a forzare la porta mentre ero dentro. ${st.siege.n > 1 ? `Erano in ${['', '', 'due', 'tre', 'quattro', 'cinque'][st.siege.n] || st.siege.n}.` : 'Era da solo.'}`, luogo());
  if (!sleeping && !modalOpen) log(siegeTxt(), '#d04a3a'); else st.siege.quiet = sleeping ? 0 : 1; // dormendo lo dice il risveglio
}
function siegeTxt() {
  const s = st.siege, who = s.n > 1 ? `Sono in ${['', '', 'due', 'tre', 'quattro', 'cinque'][s.n] || s.n}` : 'È uno solo', n = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods);
  return (s.sirena ? 'La sirena dell\'allarme urla. ' : '') + (isolaRaid() < 1 ? 'Un remo che sbatte sulla ghiaia: sono arrivati in barca. ' : '') + (n?.pocket && exitBarr(n) ? `Colpi alla porta d'ingresso: qualcuno vuole entrare. ${who}. La barricata per ora tiene.` : `La maniglia gira, poi una spallata: qualcuno sta forzando la porta. ${who}.`);
}
function siegeTick(dt) {
  const s = st.siege; if (!s) return;
  const n = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods);
  if (!n?.pocket || s.k !== n.x0 + ',' + n.y0) { st.siege = null; return; }
  if (s.quiet) { s.quiet = 0; log(siegeTxt(), '#d04a3a'); }
  for (let left = dt; left > 0 && st.siege; left -= .5) { const d = Math.min(.5, left); s.left -= d; s.cd -= d; if (s.cd > 0) { if (s.left <= 0) break; continue; }
    const r = exitBarr(n), k = Math.min(3, s.n), dmg = RAID[s.tier].dmg * k * (.7 + Math.random() * .6); s.cd += HIT_EVERY;
    if (r) { const p0 = barrPct(r); r.hp -= dmg; r.hitT = performance.now(); const p1 = barrPct(r);
      { const dx = n.door[0] - st.x, dd = Math.hypot(dx, n.door[1] - st.y); sfxBang(!!r.l, dx / (dd || 1) * .7, Math.min(.6, dd / 30)); }
      if (r.hp <= 0) { unbarr(r, true); breakIn(n, 'La barricata cede con uno schianto: sono dentro!'); return; }
      if (p0 >= 66 && p1 < 66) log(r.l ? 'La lamiera si piega a ogni colpo.' : 'Un\'asse si spacca. Le altre tengono.', '#e8d27a'); else if (p0 >= 33 && p1 < 33) log('La barricata sta per cedere!', '#d04a3a');
    } else { s.door -= dmg; sfxBang(false, 0, .3); if (s.door <= 0) { breakIn(n, 'La porta si spalanca: sono dentro!'); return; } }
    if (s.left <= 0) break; }
  if (st.siege && s.left <= 0) { st.siege = null; log(s.cane ? `${st.dog?.name || 'Il cane'} abbaia come un matto contro la porta. «C'è un cane grosso, lascia stare.» Se ne vanno.` : s.via ? 'Con la sirena che urla non se la sentono: li senti correre via.' : exitBarr(n) ? 'I colpi smettono. Una bestemmia, passi che si allontanano: la barricata ha tenuto.' : 'Più niente. Hanno lasciato perdere.', '#8fb36a'); }
}
function breakIn(n, msg) {
  const s = st.siege, T = BANDIT_TIER[s.tier], [x, y] = inSpot(n); st.siege = null; if (isShut(n)) st.shut = null; env = null;
  const b = n.out, [dx, dy, dw = 1] = b.door, side = b.facing === 'left' || b.facing === 'right' ? [0, 1] : [1, 0];
  for (let i = 0; i < dw; i++) if (isDoor(tileAt(dx + side[0] * i, dy + side[1] * i, st.mods).o)) setTile(dx + side[0] * i, dy + side[1] * i, null, O.DOOR_BROKEN); // la porta di fuori resta sfondata
  const g = spawnGroup('bandito', x, y, s.n, Math.random, { ...bandExtra(s.tier, gx(), gy()), pass: 0, raid: 1, hunt: 45, state: 'chase', lx: st.x, ly: st.y });
  for (const m of g) if (!walkable(Math.floor(m.x), Math.floor(m.y)) || tileAt(Math.floor(m.x), Math.floor(m.y), st.mods).o === O.USCITA) { m.x = x; m.y = y; }
  sfxDoor(true); log(msg, '#d04a3a'); if (s.n > 1 || s.tier > 1) saidOnce('btier' + s.tier);
}
// chi ti cerca dentro l'edificio segue le stanze fino a te, e se trova una porta barricata la prende a spallate
let huntT = 0;
function huntStep(dt) {
  if (!isPocket(st.x) || combat) return;
  const n0 = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods); if (!n0) return;
  const inside = Object.values(st.barr || {}).some(r => !r.ex && r.ks.some(k => { const [x, y] = k.split(',').map(Number); return n0.inside(x, y); })), plan = (huntT -= dt) <= 0; if (plan) huntT = .15;
  for (const n of [...npcs]) {
    if (n.hp <= 0 || !(n.type === 'bandito' || n.type === 'civile') || !(n.raid || inside) || !n0.inside(Math.floor(n.x), Math.floor(n.y))) continue;
    if (n.state !== 'chase') { if (n.raid && n.state === 'wander') raidLeave(n); else n.hunt = null; continue; }
    if (lineOfSight(n.x, n.y, st.x, st.y, st.mods)) { n.hunt = 45; n.way = null; continue; }
    n.hunt = (n.hunt ?? 45) - dt; n.hitCd = (n.hitCd || 0) - dt; n.lost = 0;
    if (n.hunt <= 0) { if (n.raid) raidLeave(n); else { n.state = 'wander'; n.calm = 20; n.hunt = null; } continue; }
    if (plan || !n.way) n.way = findPath(Math.floor(n.x), Math.floor(n.y), Math.floor(st.x), Math.floor(st.y), false, O.SBARRATA);
    const w = n.way?.[0]; if (!w) { n.lx = n.x; n.ly = n.y; continue; }
    const o = tileAt(w[0], w[1], st.mods).o, dx = w[0] + .5 - n.x, dy = w[1] + .5 - n.y, d = Math.hypot(dx, dy) || 1;
    if (o === O.DOOR) setTile(w[0], w[1], null, O.DOOR_OPEN);
    if (o === O.SBARRATA && d < 1.35) { n.lx = n.x; n.ly = n.y; n.dir = Math.atan2(dy, dx); if (n.hitCd > 0) continue; n.hitCd = HIT_EVERY; n.swingT = performance.now();
      const r = barrAt(w[0], w[1]); if (!r) continue; r.hp -= RAID[n.tier || 1].dmg * (.7 + Math.random() * .6); r.hitT = performance.now(); { const bx = n.x - st.x, bd = Math.hypot(bx, n.y - st.y); sfxBang(!!r.l, bx / (bd || 1) * .7, Math.min(.5, bd / 30)); }
      if (saidOnce('barrIn' + n.group)) log('Hanno trovato la porta: la prendono a spallate. La barricata per ora tiene.', '#d04a3a');
      if (r.hp <= 0) { unbarr(r, true); env = null; log('La porta barricata va in pezzi!', '#d04a3a'); } continue; }
    n.lx = n.x + dx / d * 2; n.ly = n.y + dy / d * 2;
  }
}
function raidLeave(n) { // non ti trovano, o si stancano: se ne vanno tutti insieme
  const L2 = npcs.filter(m => m.group === n.group && m.raid && m.state !== 'flee'); for (const m of L2) npcs.splice(npcs.indexOf(m), 1);
  if (L2.length) log('Rovistano ancora un po\', poi i passi si allontanano: se ne sono andati.', '#8fb36a');
}
function raidHint(e) {
  if (!e.b?.pocket) return ''; if (st.below) return ' In mezzo al lago nessuno può arrivare alla porta.'; const r = exitBarr(e.b);
  return (e.isola ? ' Intorno c\'è solo acqua: fin qui non arriva quasi nessuno.' : '') + (r ? ` La porta è barricata (tiene al ${barrPct(r)}%): se qualcuno prova a entrare, i colpi ti svegliano in tempo.` : isShut(e.b) ? ` La porta è chiusa con il chiavistello${tierQui() ? ': regge qualche spallata, ma non è barricata' : ''}.` : tierQui() ? ' La porta non è barricata: di notte qualcuno potrebbe entrare.' : '');
}
// ---------- partite salvate prima degli interni separati ----------
const oldKeys = (o, b) => Object.keys(o || {}).filter(k => { const m = /^(-?\d+),(-?\d+)$/.exec(k); return m && +m[1] >= b.x0 && +m[1] <= b.x1 && +m[2] >= b.y0 && +m[2] <= b.y1 && (!b.inside || b.inside(+m[1], +m[2])); });
const isBldDoor = (b, k) => { const [x, y] = k.split(',').map(Number); return isDoor(tileAt(x, y, st.mods).o); };
// una serratura già aperta o sfondata allora non si richiude da sola
const brokenBefore = b => !st.interni && (oldKeys(st.cont, b).length > 0 || oldKeys(st.mods, b).some(k => [O.DOOR_OPEN, O.DOOR_BROKEN].includes(st.mods[k]?.[1])));
// la prima volta che rientri in un edificio, quello che avevi costruito o lasciato si sposta nel nuovo interno
function moveOldStuff(b, n) {
  if (st.interni) return; const id = b.x0 + ',' + b.y0; st.spostati ||= {}; if (st.spostati[id]) return; st.spostati[id] = 1;
  const moved = rimettiRoba(b, n, oldKeys(st.structs, b), oldKeys(st.cont, b).filter(k => !st.structs[k]));
  for (const k of oldKeys(st.mods, b)) if (!isBldDoor(b, k)) delete st.mods[k];
  netsC = null;
  if (moved) log('Qualcuno ha rimesso in ordine le stanze, ma la tua roba c\'è ancora: cerca vicino all\'ingresso.', '#8fb36a');
}
// sposta nell'interno n quello che sta nelle caselle structs (strutture) e conts (mobili e mucchi a terra). pulisci: cosa fare
// dopo aver guardato le caselle vecchie e prima di scegliere i posti nuovi. extra: altra roba sciolta. Restituisce quante cose ha spostato
function rimettiRoba(b, n, structs, conts, pulisci, extra = {}) {
  const pack = conts.includes(st.packAt) ? st.packAt : null;
  const bags = new Set(conts.filter(k => st.mods[k]?.[1] === O.BAG)), opened = conts.filter(k => !bags.has(k)).length, loose = { ...extra };
  for (const k of conts) { if (k !== pack) for (const [i, q] of Object.entries(st.cont[k])) if (q > 0) loose[i] = (loose[i] || 0) + q; if (st.depo) delete st.depo[k]; }
  pulisci?.();
  // un posto lungo i muri che non chiuda nessun passaggio
  const reach = skip => { const q = [n.start], seen = new Set([n.start + '']); for (const [x, y] of q) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + c); if (k === skip || seen.has(k)) continue; const o = tileAt(x + a, y + c, st.mods).o; if (blocks(o) && !isDoor(o)) continue; seen.add(k); q.push([x + a, y + c]); } return seen; };
  const spot = () => { const all = reach(), L2 = [...all].map(k => k.split(',').map(Number)).filter(([x, y]) => !tileAt(x, y, st.mods).o && Math.hypot(x - n.start[0], y - n.start[1]) > 1.5).sort((p, q) => Math.hypot(p[0] - n.start[0], p[1] - n.start[1]) - Math.hypot(q[0] - n.start[0], q[1] - n.start[1]));
    const wall = (x, y) => { const o = tileAt(x, y, st.mods).o; return blocks(o) || isDoor(o); }, near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, c]) => [x + a, y + c]);
    const inPassage = (x, y) => wall(x - 1, y) && wall(x + 1, y) || wall(x, y - 1) && wall(x, y + 1); // corridoi e aperture larghi un metro restano liberi
    const ok = ([x, y]) => !inPassage(x, y) && !near(x, y).some(([a, c]) => isDoor(tileAt(a, c, st.mods).o) || inPassage(a, c)) && reach(x + ',' + y).size === all.size - 1;
    return L2.find(p => near(...p).some(([a, c]) => blocks(tileAt(a, c, st.mods).o)) && ok(p)) || L2.find(ok) || L2[L2.length - 1]; };
  let moved = 0;
  for (const k of structs) { const v = st.structs[k], p = spot(), nk = p && p[0] + ',' + p[1]; if (p) { delete st.structs[k]; setTile(p[0], p[1], null, O.STRUCT + STRUCT_IDS.indexOf(v.id)); st.structs[nk] = v; if (st.cont[k]) { st.cont[nk] = st.cont[k]; delete st.cont[k]; } moved++; } }
  if (pack) { const p = spot(); if (p) { const nk = p[0] + ',' + p[1]; st.cont[nk] = st.cont[pack]; setTile(p[0], p[1], null, O.BAG); st.packAt = nk; moved++; } }
  if (Object.keys(loose).length) { const p = spot(); if (p) { const nk = p[0] + ',' + p[1]; setTile(p[0], p[1], null, O.STRUCT + STRUCT_IDS.indexOf('cassa')); st.structs[nk] = { id: 'cassa', t: st.t }; st.cont[nk] = loose; moved++; } }
  for (const k of conts) delete st.cont[k];
  // i mobili che avevi già svuotato restano svuotati: altrettanti, a partire dall'ingresso
  const all = []; for (let y = n.y0; y <= n.y1; y++) for (let x = n.x0; x <= n.x1; x++) { const o = tileAt(x, y, st.mods).o; if (CONTAINER_LOOT[o]) all.push([x + ',' + y, containerInfo(o, b.kind)[0], Math.hypot(x - n.start[0], y - n.start[1])]); }
  all.sort((p, q) => p[2] - q[2]); let left = opened;
  for (const [k, type] of all) { if (left <= 0) break; if (st.cont[k] || b.kind === 'casa_tua' && (st.homeStash?.[type] || st.homeStash?.ingresso && n.keySpot && k === n.keySpot + '')) continue; st.cont[k] = {}; left--; }
  if (b.kind === 'casa_tua' && !st.homeStash?.ingresso && !has('chiave_rip')) for (let y = n.y0; y <= n.y1; y++) for (let x = n.x0; x <= n.x1; x++) if (tileAt(x, y, st.mods).o === O.DOOR_LOCKED) setTile(x, y, null, O.DOOR_OPEN);
  return moved;
}
// Una cascina o una villa con i cavalli dentro è una stalla, non una casa (st.stalleOk: quelle già sistemate). Nelle partite in cui
// ci eri già entrato la pianta cambia una volta sola: tu, gli animali, i corpi e la tua roba vi ritrovate vicino all'ingresso
const STALLA_DENTRO = new Set(['cascina', 'villa']);
function stallaRifai(b) {
  if (!b || !STALLA_DENTRO.has(b.kind) || st.stalleOk?.[penKey(b)] || !stallaInfo(b)) return;
  const old = innerOf(b, st.mods); if (!old) return;
  const tile = k => k.split(',').map(Number), qui = o => Object.keys(o || {}).filter(k => /^-?\d+,-?\d+$/.test(k) && old.inside(...tile(k))), dentro = q => old.inside(Math.floor(q.x), Math.floor(q.y));
  for (const r of Object.values(st.barr || {})) if (r.ks.some(k => old.inside(...tile(k)))) unbarr(r); // le barricate tornano assi e chiodi
  const sciolta = {}, metti = o => { for (const [i, q] of Object.entries(o)) if (q > 0) sciolta[i] = (sciolta[i] || 0) + q; };
  for (const k of qui(st.tiri)) { metti(st.tiri[k].in); Object.values(st.tiri[k].terra).forEach(metti); delete st.tiri[k]; } // frecce e dardi piantati
  for (const k of qui(st.structs)) if (old.o[(tile(k)[1] - old.y0) * old.w + tile(k)[0] - old.x0] >= O.STRUCT) delete st.structs[k]; // il camino e la stufa della casa
  const structs = qui(st.structs), conts = qui(st.cont).filter(k => !st.structs[k]), chiusa = isShut(old);
  (st.stalleOk ||= {})[penKey(b)] = 1; const n = innerOf(b, st.mods);
  const moved = rimettiRoba(b, n, structs, conts, () => { for (const o of [st.mods, st.picked]) for (const k of qui(o)) delete o[k]; dropLots(b.x0, b.y0, b.x1, b.y1); }, sciolta);
  const io = isPocket(st.x) && dentro(st), posti = []; netsC = null; env = null;
  for (let y = n.y0; y <= n.y1; y++) for (let x = n.x0; x <= n.x1; x++) if (walkable(x, y) && tileAt(x, y, st.mods).o !== O.USCITA) posti.push([x + .5, y + .5]);
  const [sx, sy] = inSpot(n); posti.sort((p, q) => Math.hypot(p[0] - sx, p[1] - sy) - Math.hypot(q[0] - sx, q[1] - sy)); let i = 1;
  const sposta = q => { [q.x, q.y] = posti[Math.min(i++, posti.length - 1)]; };
  for (const m of npcs.filter(dentro)) if (m.bldKey) npcs.splice(npcs.indexOf(m), 1); else { sposta(m); m.trail = null; m.call = null; if (m.home) m.home = [m.x, m.y]; } // chi abita qui ricompare al suo posto
  for (const r of [st.parkedHorse, st.cargoHorse]) if (r && r.x != null && dentro(r)) sposta(r);
  if (Array.isArray(st.dog?.tied) && old.inside(...st.dog.tied.map(Math.floor))) st.dog.tied = posti[Math.min(i++, posti.length - 1)].slice();
  for (const c of st.bodies || []) if (dentro(c)) sposta(c);
  if (!io) return;
  [st.x, st.y] = [sx, sy]; path = null; action = null; dest = null; st.hidden = false; if (chiusa) st.shut = doorKey(n);
  log(`Con la luce giusta lo vedi per quello che è: una stalla, con i box e il fieno.${moved ? ' La tua roba è vicino all\'ingresso.' : ''}`, '#8fb36a');
}

// ================= CORRENTE =================
// Generatori, pannelli, batterie e utenze (energia.js) formano impianti: tutto quello che sta nello stesso edificio è collegato,
// e una prolunga passata sotto la porta lo unisce a quello che hai messo fuori, entro CAVO metri. st.quadri: gli edifici con il
// quadro elettrico allacciato, chiave come in pocketCorner. In ogni struttura: on (acceso, o voluto), lit (riceve corrente davvero), wh, fuel, dirt
let netsC = null; // { st, list }: si rifà quando cambia qualcosa
const cavo = () => CAVO * (sk('elettricita') >= 5 ? 2 : 1);
const eco = () => skl('elettricita') >= 3 ? .7 : 1;
const bkAt = (x, y) => pocketCorner(x, y).join(',');
const bkOf = b => { const n = b?.pocket ? b : innerOf(b, st.mods); return n ? bkAt(n.x0, n.y0) : ''; };
const powerDoors = (x, y) => { // gli edifici a cui può arrivare un cavo da qui: prima quelli dove hai già qualcosa, poi i più vicini
  const out = [], lx = Math.floor(x / L), ly = Math.floor(y / L), mine = new Set(Object.keys(st.structs).map(k => k.split(',').map(Number)).filter(([a]) => isPocket(a)).map(([a, b]) => bkAt(a, b)));
  for (let j = ly - 1; j <= ly + 1; j++) for (let i = lx - 1; i <= lx + 1; i++) for (const b of getLot(i, j, st.mods).blds) if (b.front && !b.noRoof) { const d = Math.hypot(b.front[0] - x, b.front[1] - y); if (d <= cavo()) { const bk = bkOf(b); out.push({ bk, d: d - (mine.has(bk) ? 100 : 0), n: b.n, door: [b.door[0] + .5, b.door[1] + .5] }); } }
  return out.sort((a, b) => a.d - b.d);
};
const quadro = (bk, p) => { const q = (st.quadri ||= {})[bk] ||= {}; if (p) { q.n = p.n; q.door = p.door; } return q; };
function plugTo(s, x, y, i = 0) { const P = powerDoors(x, y), p = P[i % (P.length || 1)]; s.bk = p ? p.bk : ''; if (p) quadro(p.bk, p); return p; }
function nets() {
  if (netsC?.st === st) return netsC.list;
  const nodes = [];
  for (const [k, s] of Object.entries(st.structs)) if (isEnergy(s.id)) {
    const [x, y] = k.split(',').map(Number), inn = isPocket(x); s.inn = inn ? 1 : 0;
    if (s.id === 'generatore' && s.fuel == null) { s.fuel = Math.min(4, Math.max(0, (s.until || 0) - st.t) / 240); s.on = s.fuel > 0; delete s.until; } // partite salvate prima degli impianti
    if (s.id === 'solare' && s.wh == null) { s.wh = 200; s.on = (s.until || 0) > st.t; delete s.until; }
    if (!inn && s.bk == null) plugTo(s, x, y);
    nodes.push({ k, s, x: x + .5, y: y + .5, bk: inn ? bkAt(x, y) : s.bk });
  }
  const list = makeNets(nodes, cavo(), st.quadri || {}); netsC = { st, list }; return list;
}
const netOf = k => nets().find(n => n.nodes.some(q => q.k === k)) || null;
function netHere() { // l'impianto dove sei: quello dell'edificio, o quello a portata di cavo
  if (isPocket(st.x)) { const bk = bkAt(Math.floor(st.x), Math.floor(st.y)); return nets().find(n => n.bks.has(bk)) || null; }
  let best = null, bd = 4; for (const n of nets()) for (const q of n.nodes) if (!q.s.inn) { const d = Math.hypot(q.x - st.x, q.y - st.y); if (d < bd) { bd = d; best = n; } }
  return best;
}
const quadroHere = () => { const q = isPocket(st.x) && st.quadri?.[bkAt(Math.floor(st.x), Math.floor(st.y))]; return q && q.lit ? q : null; }; // le luci dell'edificio in cui sei, se sono accese
const nodeNear = (q, r = 3.5) => Math.hypot(q.x - st.x, q.y - st.y) <= r;
const plateOk = e => !!e?.plate && canGive(netOf(e.plate), LOAD.piastra.cook);
const fmtWh = v => v >= 1000 ? fmtN(v / 1000) + ' kWh' : Math.round(v) + ' Wh';
const netTxt = n => { const g = genW(n), cap = capOf(n), f = n.f; return [g ? 'generatore acceso' : f?.solar > 1 ? `il sole dà ${Math.round(f.solar)} W` : '', cap ? `batterie al ${Math.round(stored(n) / cap * 100)}%` : '', f?.need ? `consumi ${Math.round(f.need)} W` : ''].filter(Boolean).join(' · ') || 'Tutto spento'; };
// un minuto per tutti gli impianti, anche quando sei lontano
function powerMinute(e, sleeping) {
  const N = nets(); let gas = false; if (N.length) {
    const w = wx(), sun = sunK(sunElev(st.t), w), here = netHere(), dr = dirtRate(w, day());
    for (const n of N) {
      const was = n.loads.map(l => l.s.lit), { cut, dry } = gridMin(n, sun, eco()), mine = n === here;
      if (n.loads.some((l, i) => l.s.lit !== was[i]) && !inViaggio) env = null;
      if (n.loads.some(l => l.s.lit)) gev('power');
      for (const s of n.src) if (SRC[s.id].sun && !s.inn) s.dirt = Math.min(1, (s.dirt || 0) + dr);
      for (const l of n.loads) if (l.id === 'pompa' && l.s.lit) l.s.l = Math.min(POMPA.tank, (l.s.l || 0) + 1 / POMPA.mins);
      if (mine && dry.length) log('Il generatore singhiozza e si ferma: benzina finita.', '#d0643a');
      if (mine && cut.length) { const c = cut[0]; log(cut.length > 1 || c.id === 'casa' || c.id === 'luci' ? 'La luce cala, sfarfalla, si spegne: non c\'è più abbastanza corrente.' : `${STRUCTS[c.id].n}: non c'è più abbastanza corrente.`, '#d0643a'); }
      for (const q of n.nodes) if (genOn(q.s)) {
        if (q.s.inn && isPocket(st.x) && bkAt(Math.floor(q.x), Math.floor(q.y)) === bkAt(Math.floor(st.x), Math.floor(st.y))) gas = true;
        if (!inViaggio && !stormOff() && distTo(q.x, q.y) < 40 && Math.random() < 1 / 50) noise(q.s.inn ? 14 : 22, 'Il generatore');
      }
    }
  }
  // il monossido: non si vede e non si sente
  if (gas) st.co = Math.min(90, (st.co || 0) + 1); else if (st.co) { st.co -= 2; if (st.co <= 0) delete st.co; }
  if (!gas) return;
  if (st.co === 12) { log('Ti pulsano le tempie. L\'aria sa di scarico: il generatore qui dentro ti sta avvelenando. Spegnilo o esci!', '#d04a3a'); if (sleeping) wakeUp = 'gas'; }
  if (st.co > 25) { st.hp = Math.max(0, st.hp - 1.6); if (st.co === 40) { log('Ti cedono le gambe, hai le labbra violacee. Fuori, subito.', '#d04a3a'); if (sleeping && Math.random() < .5) wakeUp = 'gas'; } if (st.hp <= 0) st.cause = st.cause || 'il monossido di carbonio di un generatore acceso al chiuso'; }
}
const carsToCharge = n => [...vlive.values()].filter(v => !v.batt && !v.nobatt && !VEH[v.type].trailer && n.nodes.some(q => !q.s.inn && Math.hypot(q.x - v.x, q.y - v.y) <= cavo()));
// il pannello dell'impianto. k: l'apparecchio su cui hai cliccato (o niente: si apre da «Qui e ora»)
function openPower(k) {
  const net = k ? netOf(k) : netHere(); if (!net) return;
  const f = net.f || { solar: 0, gen: genW(net), need: 0, want: 0, chg: 0 }, cap = capOf(net), wh = stored(net), me = k && net.nodes.find(q => q.k === k), bkH = isPocket(st.x) ? bkAt(Math.floor(st.x), Math.floor(st.y)) : '';
  const inside = !!bkH && net.bks.has(bkH), row = (t, sub, btns = []) => `<div class="it"><div>${t}<small>${sub}</small></div><div class="row">${btns.map(([a, l, ok, pri]) => `<button data-p="${a}" ${ok ? '' : 'disabled'}${pri && ok ? ' class="pri"' : ''}>${l}</button>`).join('')}</div></div>`;
  const bar = (l, v, max, col, txt) => `<div class="bar pw"><span>${l}</span><b><i style="width:${max ? Math.min(100, v / max * 100) : 0}%;background:${col}"></i></b><span>${txt}</span></div>`;
  const prod = f.solar + f.gen, top = Math.max(200, prod, f.want), net0 = f.need - f.solar;
  let html = bar('Arriva', prod, top, '#e8d27a', `${Math.round(prod)} W`) + bar('Consumi', f.need, top, '#d0643a', `${Math.round(f.need)} W`) + (cap ? bar('Batterie', wh, cap, '#8fb36a', `${fmtWh(wh)} di ${fmtWh(cap)}`) : '');
  html += `<p class="need">${f.want > f.need + 1 ? `Non c'è corrente per tutto: servirebbero ${Math.round(f.want)} W. ` : ''}${cap && !f.gen && net0 > 1 && wh > 1 ? `Con questi consumi le batterie durano circa ${fmtH(wh / net0)}. ` : ''}${cap && f.chg > 1 && wh < cap * .98 ? `Si caricano a ${Math.round(f.chg)} W: piene fra circa ${fmtH((cap - wh) / (f.chg * .9))}. ` : ''}${!cap && !f.gen && f.solar > 1 ? 'Senza una batteria, col buio resti senza corrente. ' : ''}</p>`;
  if (net.nodes.some(q => q.s.inn && genOn(q.s))) html += '<p style="color:#e07a5a"><strong>C\'è un generatore acceso al chiuso: i gas di scarico uccidono in poco più di un\'ora.</strong></p>';
  // chi produce e chi accumula
  html += '<h4>Da dove viene</h4><div class="list">' + (net.src.length ? '' : '<p class="need">Niente. Serve un generatore, un pannello solare o una batteria carica: tab Elettricità in Crea (C).</p>');
  net.nodes.forEach((q, i) => { const s = q.s, d = SRC[s.id]; if (!d) return; const near = nodeNear(q), far = near ? '' : ` · ${q.s.inn === (isPocket(st.x) ? 1 : 0) ? `a ${Math.round(Math.hypot(q.x - st.x, q.y - st.y))} m: avvicinati per usarlo` : q.s.inn ? 'dentro' : 'fuori'}`;
    if (d.tank) { const room = Math.floor(d.tank - s.fuel + .01), have = st.inv.benzina || 0;
      html += row(STRUCTS[s.id].n + (genOn(s) ? ' <strong style="color:#8fb36a">acceso</strong>' : ''), `Benzina ${fmtN(s.fuel || 0)} / ${d.tank} l${s.fuel > 0 ? ` · ${genOn(s) ? 'così dura' : 'al minimo dura'} ${fmtH(s.fuel / litersH(s, genOn(s) && f.gen ? f.genLoad / f.gen : 0, eco()))}` : ''}${far}`,
        [[genOn(s) ? 'off:' + i : 'start:' + i, genOn(s) ? 'Spegni' : 'Avvia', near && (genOn(s) || s.fuel > 0), !genOn(s)], ['fuel:' + i, room < 1 ? 'Pieno' : have ? `Versa ${Math.min(room, have)} l` : 'Senza benzina', near && have > 0 && room >= 1]]); }
    else if (d.sun) { const now = panelW(s, sunK(sunElev(st.t), wx())), dirty = (s.dirt || 0) > .12;
      html += row(STRUCTS[s.id].n, `${s.inn ? 'Qui dentro non prende sole: smontalo e portalo fuori' : now > 1 ? `Dà ${Math.round(now)} W su ${d.sun}` : sunElev(st.t) <= 0 ? 'È buio: niente sole, niente corrente' : 'Quasi niente'}${d.store ? ` · batteria ${Math.round((s.wh || 0) / d.store * 100)}%` : ''}${dirty ? ` · <strong style="color:#e8a03a">coperto al ${Math.round(s.dirt * 100)}% di ${snowDepth() > 1 ? 'neve' : 'cenere'}</strong>` : ''}${far}`,
        [...(dirty ? [['clean:' + i, 'Pulisci', near, 1]] : []), ...(d.store ? [['tog:' + i, s.on ? 'Spegni la lampada' : 'Accendi la lampada', near || inside]] : [])]); }
    else html += row(STRUCTS[s.id].n, `Carica al ${Math.round((s.wh || 0) / d.store * 100)}%: ${fmtWh(s.wh || 0)} di ${fmtWh(d.store)}${far}`); });
  html += '</div><h4>Cosa alimenti</h4><div class="list">';
  let any = 0;
  if (inside && !st.quadri?.[bkH]?.wired) { const n = sk('elettricita') >= 2 ? 2 : 4; any++; html += row('Allaccia il quadro elettrico', `Tutte le lampade dell'edificio tornano a funzionare. ${n} cavi (ne hai ${st.inv.cavi || 0}), ${sk('elettricita') >= 2 ? '30 minuti' : '1 ora e mezza'}`, [['wire', 'Allaccia', has('cavi', n), 1]]); }
  net.loads.forEach((l, i) => { if (l.id === 'generatore' || l.id === 'solare') return; any++; const q = net.nodes.find(q => q.k === l.k), can = inside || q && nodeNear(q), s = l.s, w = l.s.led || LOAD[l.id].w, stt = l.id === 'piastra' ? '' : s.lit ? '<strong style="color:#8fb36a">in funzione</strong> · ' : s.on ? '<strong style="color:#e07a5a">senza corrente</strong> · ' : 'spento · ';
    const extra = { casa: 'luce in tutte le stanze; di notte da fuori si vede', luci: 'luce tutto intorno', stufetta: 'ti scalda se le stai vicino', piastra: canGive(net, LOAD.piastra.cook) ? 'pronta: cucina da Crea (C), stando vicino' : 'non c\'è corrente per cucinare', pompa: `${Math.floor(s.l || 0)} litri pronti su ${POMPA.tank}`, cb: 'ascolti chi trasmette', allarme: 'se forzano la porta, urla' }[l.id];
    html += row(l.id === 'casa' ? `Luci di: ${esc(s.n || 'questo edificio')}` : STRUCTS[l.id].n, `${stt}${w ? w + ' W · ' : `${LOAD.piastra.cook} Wh a pentola · `}${extra}`, [
      ...(l.id === 'pompa' ? [['water:' + i, 'Riempi le bottiglie', q && nodeNear(q) && s.l >= BOTT_L && has('bottiglia')]] : []), ...(l.id === 'cb' ? [['cb:' + i, 'Ascolta (30 min)', s.lit && nodeNear(q)]] : []),
      ...(l.id === 'piastra' ? [] : [['ltog:' + i, s.on ? 'Spegni' : 'Accendi', can, !s.on]])]); });
  if (!any) html += '<p class="need">Niente, per ora. Dentro un edificio puoi allacciare il quadro della luce; lampade, stufetta, piastra, pompa, baracchino e allarme si piazzano da Crea (C), Elettricità.</p>';
  html += '</div><h4>Ricarica</h4><div class="list">';
  const mk = r => Math.round(r.mins * (skl('elettricita') >= 4 ? .6 : 1)), R1 = [];
  if (has('drone')) R1.push(['rdrone', 'Drone', RIC.drone, (st.droneCh ?? 2) < pilota().voli ? '' : 'già carico']);
  if (has('powerbank')) R1.push(['rpb', 'Battery bank', RIC.powerbank, (st.pbCh ?? 3) < 3 ? '' : 'già carica']);
  R1.push(['rpile', '4 pile ricaricabili', RIC.batteria, st.t - (st.pileT ?? -1e9) >= 1440 ? '' : 'sono in carica: riprova domani']);
  carsToCharge(net).forEach(v => R1.push(['rauto:' + v.id, `Batteria di: ${esc(vehName(v).toLowerCase())}`, RIC.auto, '']));
  html += R1.map(([a, t, r, no]) => row(t, no || `${r.wh} Wh, ${fmtH(mk(r) / 60)}${canGive(net, r.wh) ? '' : ' · non c\'è abbastanza corrente'}`, [[a, 'Ricarica', !no && canGive(net, r.wh)]])).join('') + '</div>';
  if (me) { const P = !me.s.inn ? powerDoors(me.x - .5, me.y - .5) : [], cur = P.findIndex(p => p.bk === me.s.bk);
    html += `<h4>${esc(STRUCTS[me.s.id].n)}</h4><p class="need">${esc(STRUCTS[me.s.id].d)}${!me.s.inn ? ` ${me.s.bk && st.quadri?.[me.s.bk] ? `Il cavo passa sotto la porta di: ${esc(st.quadri[me.s.bk].n || 'un edificio')}.` : `Nessuna porta entro ${cavo()} metri: non arriva dentro nessun edificio.`}` : ''}</p><div class="row">${P.length > 1 || P.length && cur < 0 ? `<button data-p="plug">Porta il cavo in: ${esc(P[(cur + 1) % P.length].n)}</button>` : ''}<button data-p="take" ${nodeNear(me) ? '' : 'disabled'}>Smonta e riprendi</button></div>`; }
  openModal('Impianto elettrico', html, b => b.querySelectorAll('[data-p]').forEach(x => x.onclick = () => { if (powerAct(net, x.dataset.p, k, me) !== 'close' && modalOpen) openPower(k); }));
}
function powerAct(net, act, k, me) {
  const [a, ...r] = act.split(':'), i = r.join(':'), node = net.nodes[+i], s = node?.s, l = net.loads[+i];
  const done = (m, msg, col) => { netsTouch(); if (m) passTime(m); if (msg) log(msg, col); if (st.hp <= 0) { closeModal(); return 'close'; } };
  const charge = (R, fn, msg) => { if (!canGive(net, R.wh)) return; give(net, R.wh, eco()); fn(); train('elettricita', 3); return done(Math.round(R.mins * (skl('elettricita') >= 4 ? .6 : 1)), msg, '#8fb36a'); };
  if (a === 'start') { s.on = true; gev('gen'); train('elettricita', 1); noise(s.inn ? 14 : 30, 'Il generatore'); return done(2, s.inn ? 'Uno strappo alla corda, due: parte, e la stanza si riempie di fumo. Qui dentro è una trappola: portalo fuori.' : 'Uno strappo alla corda, due, tre: tossisce, poi prende e gira regolare. Si sente fino in fondo alla strada.', s.inn ? '#d04a3a' : '#8fb36a'); }
  if (a === 'off') { s.on = false; return done(0, 'Spegni il generatore. Torna il silenzio.'); }
  if (a === 'fuel') { const n = Math.min(st.inv.benzina || 0, Math.floor(SRC[s.id].tank - s.fuel + .01)); if (n < 1) return; add('benzina', -n); s.fuel += n; return done(2, `Versi ${n} l di benzina: nel serbatoio ora ce ne sono ${fmtN(s.fuel)}.`); }
  if (a === 'clean') { s.dirt = 0; return done(5, 'Passi un panno sul vetro del pannello: torna a luccicare.', '#8fb36a'); }
  if (a === 'tog') { s.on = !s.on; return done(0); }
  if (a === 'ltog') { l.s.on = !l.s.on; l.s.lit = false; delete l.s.giu; return done(0); }
  if (a === 'wire') { const bk = bkAt(Math.floor(st.x), Math.floor(st.y)), good = sk('elettricita') >= 2, b = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods), o = outer(b), q = quadro(bk, { n: o.n, door: [o.door[0] + .5, o.door[1] + .5] });
    add('cavi', good ? -2 : -4); q.wired = 1; q.on = true; train('elettricita', 8); netsC = null; const x = done(good ? 30 : 90); log(q.lit ? 'Stacchi il contatore dalla rete morta, colleghi i cavi e alzi l\'interruttore generale. Dopo giorni di buio, le stanze si accendono.' : 'Stacchi il contatore dalla rete morta e colleghi i cavi. Il quadro è pronto: manca solo la corrente.', '#8fb36a'); if (q.lit) sting('home'); return x || (openPower(k), 'close'); }
  if (a === 'water') { const n = Math.min(st.inv.bottiglia || 0, Math.floor(l.s.l / BOTT_L)); if (n < 1) return; l.s.l -= n * BOTT_L; add('bottiglia', -n); add('acqua_filtrata', n); return done(2, `Riempi ${n === 1 ? 'una bottiglia' : n + ' bottiglie'} alla pompa: acqua di falda, filtrata. Prima di berla va bollita.`, '#8fb36a'); }
  if (a === 'cb') return listenCb(l.s, done);
  if (a === 'rdrone') return charge(RIC.drone, () => { st.droneCh = pilota().voli; }, `Drone carico: ${pilota().voli === 3 ? 'tre' : 'due'} voli.`);
  if (a === 'rpb') return charge(RIC.powerbank, () => { st.pbCh = 3; }, 'Battery bank carica.');
  if (a === 'rpile') return charge(RIC.batteria, () => { st.pileT = st.t; add('batteria', 4); }, 'Quattro pile cariche.');
  if (a === 'rauto') { const v = carsToCharge(net).find(v => v.id === i); if (v) return charge(RIC.auto, () => { v.batt = 1; vTouch(v); }, `Attacchi i morsetti alla batteria: ${vehName(v).toLowerCase()}, il quadro si riaccende.`); return; }
  if (a === 'plug') { const P = powerDoors(me.x - .5, me.y - .5), p = plugTo(me.s, me.x - .5, me.y - .5, P.findIndex(p => p.bk === me.s.bk) + 1); netsC = null; const x = done(3, p ? `Sposti il cavo sotto la porta di: ${p.n}.` : ''); return x || (openPower(k), 'close'); }
  if (a === 'take') return takePower(me, k);
}
const netsTouch = () => { for (const n of nets()) gridPeek(n); env = null; };
// lo stato dopo aver toccato un interruttore, senza far passare un minuto: si calcola su una copia, poi si riportano solo le accensioni
function gridPeek(n) {
  const cp = s => ({ ...s, o: s }), src = n.src.map(cp), loads = n.loads.map(l => ({ id: l.id, s: src.find(q => q.o === l.s) || cp(l.s) })), t = { src, loads };
  gridMin(t, sunK(sunElev(st.t), wx()), eco()); n.f = t.f; for (const l of loads) l.s.o.lit = l.s.lit;
}
function takePower(q, k) { // smontare: gli apparecchi tornano interi, nei cavi e nei pezzi si perde qualcosa
  const s = q.s, r = RECIPES.find(r => r.struct === s.id), back = {}; if (genOn(s)) { log('Prima spegni il generatore.'); return; }
  for (const [i, n] of Object.entries(r.in)) if (i !== 'benzina' && i !== 'filtro') back[i] = Math.ceil(n * smontaK());
  if (s.fuel >= 1) back.benzina = Math.floor(s.fuel);
  for (const [i, n] of Object.entries(back)) add(i, n);
  if (weight() > capacity() + 1e-6 || volume() > volCap() + 1e-6) { for (const [i, n] of Object.entries(back)) add(i, -n); log('Adesso non riesci a portarlo: libera peso e spazio, poi riprova.', '#d0643a'); return; }
  if (s.id === 'accumulo') (st.accWh ||= []).push(s.wh || 0);
  const [x, y] = k.split(',').map(Number); setTile(x, y, null, 0); delete st.structs[k]; netsC = null; env = null; closeModal(); passTime(5);
  log(`Smontato: ${STRUCTS[s.id].n.toLowerCase()}. Hai ripreso ${Object.entries(back).map(([i, n]) => (n > 1 ? n + '× ' : '') + ITEMS[i].n.toLowerCase()).join(', ')}.`); return 'close';
}
function placePower(s, tx, ty) { // appena piazzato
  const inn = isPocket(tx), id = s.id, d = SRC[id]; netsC = null;
  if (d?.tank) { s.fuel = id === 'generatore' ? 3 : 0; s.on = false; }
  if (d?.store) s.wh = id === 'accumulo' ? (st.accWh?.length ? st.accWh.sort((a, b) => a - b).pop() : 350) : 300;
  if (LOAD[id] && !d) s.on = LOAD[id].w > 0 && LOAD[id].w < 300; // stufetta e pompa le accendi tu
  if (id === 'pompa') s.l = 0;
  let msg = '';
  if (!inn) { const p = plugTo(s, tx, ty); msg = p ? ` Il cavo passa sotto la porta: ${p.n.toLowerCase()}.` : ` Nessuna porta entro ${cavo()} metri: per portare la corrente in casa va messo più vicino.`; }
  if (d?.tank) msg += inn ? ' ATTENZIONE: acceso qui dentro, i gas di scarico ti ucciderebbero. Mettilo fuori.' : st.inv.benzina ? ' Versa la benzina e avvialo (E).' : ' Gli serve benzina.';
  netsTouch(); return msg;
}
const OUTDOOR = new Set(['pannello_p', 'solare', 'pompa']);
function listenCb(s, done) {
  if (s.day === day()) return done(10, 'Passi da un canale all\'altro. Chi doveva parlare oggi ha già parlato.');
  s.day = day(); train('elettricita', 1); st.newsHeard = st.newsHeard || [];
  const free = freeNews(), muto = Math.min(.8, .25 + .035 * Math.max(0, day() - DAL)); // anche qui, ogni giorno meno voci
  if (Math.random() >= muto && Math.random() < .5) { const r = capta(); if (r?.v) return done(30, `Fra i fruscii una voce, chiara per un minuto: «${r.v.t}» ${r.v.cosa || ''} È nel diario (J).`, '#e8d27a'); }
  if (!free.length || Math.random() < muto) return done(30, 'Mezz\'ora di fruscio, un fischio, una voce lontana in una lingua che non capisci. Per oggi niente.');
  const i = free[Math.random() * free.length | 0]; st.newsHeard.push(i); diaryAdd('notizia', NEWS[i], 'una voce al baracchino');
  return done(30, `Fra i fruscii una voce, chiara per un minuto: «${NEWS[i]}» (È nel diario, J.)`, '#e8d27a');
}
function pumpFuel(k) { // il distributore, con la corrente: la pompa torna a funzionare
  const [x, y] = k.split(',').map(Number), net = nets().find(n => canGive(n, 100) && n.nodes.some(q => !q.s.inn && Math.hypot(q.x - x, q.y - y) <= cavo())); if (!net) return false;
  const P = st.pompe ||= {}; P[k] ??= 12 + Math.floor(hash(x, y, 414) * 20);
  if (P[k] <= 0) { log('La pompa gira a vuoto: la cisterna è asciutta.'); return true; }
  const n = Math.min(P[k], 20, Math.floor((capacity() - weight()) / ITEMS.benzina.w), Math.floor((volCap() - volume()) / volOf('benzina')));
  if (n < 1) { log('La pompa va, ma non riesci a portare altra benzina.'); return true; }
  give(net, 100, eco()); P[k] -= n; add('benzina', n); passTime(6); noise(20, 'La pompa'); netsTouch();
  log(`Attacchi la corrente alla colonnina: il motore ronza e la benzina scende. ${n} litri.${P[k] > 0 ? ' Ce n\'è ancora.' : ' Era l\'ultima.'}`, '#8fb36a'); return true;
}
function genHeard() { // il generatore acceso più vicino, e quanto forte lo senti
  let best = null; for (const n of nets()) for (const q of n.nodes) if (genOn(q.s)) { const d = distTo(q.x, q.y); if (d < 45 && (!best || d < best.d)) best = { d, vol: Math.max(.04, (1 - d / 45) ** 2) * ((q.s.inn === 1) === isPocket(st.x) ? .8 : .22) }; }
  return best;
}
// le prolunghe per terra, all'aperto: da ogni apparecchio alla porta, o al più vicino già collegato
function drawPower(c, r) {
  const X = v => v * r.s - r.ox, Y = v => v * r.s - r.oy, now = performance.now(), pk = isPocket(st.x), vis = q => (q.s.inn === 1) === pk && Math.abs(q.x - st.x - camOff[0]) < 90 && Math.abs(q.y - st.y - camOff[1]) < 60;
  for (const n of nets()) { const V = n.nodes.filter(vis); if (!V.length) continue;
    if (!pk) V.forEach((q, i) => { const door = q.s.bk && st.quadri?.[q.s.bk]?.door, prev = V.slice(0, i).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0], to = door && (!prev || Math.hypot(door[0] - q.x, door[1] - q.y) < Math.hypot(prev.x - q.x, prev.y - q.y) || prev.s.bk !== q.s.bk) ? door : prev && [prev.x, prev.y]; if (to) drawCable(c, X(q.x), Y(q.y), X(to[0]), Y(to[1]), r.s); });
    for (const q of V) { if (!pk) drawEnergy(c, q.s.id, X(q.x - .5), Y(q.y - .5), r.s); drawEnergyFx(c, q, X(q.x), Y(q.y), r.s, now, pk ? 0 : wx().wind); } }
}

// ================= AMBIENTE =================
function computeEnv() {
  const tx = Math.floor(st.x), ty = Math.floor(st.y), [kx, ky] = km();
  const b = buildingAt(tx, ty, st.mods);
  const lot = getLot(Math.floor(tx / L), Math.floor(ty / L), st.mods);
  const su = miaCasa();
  let shelter = su ? schermo(su) : 1, where = su ? 'rifugio sull\'albero' : 'all\'aperto';
  if (b) { shelter = lot.destr > .55 ? (lot.destr - .55) * .5 : 0; where = b.n; } // al coperto la ricaduta resta fuori; solo dove il tetto è crollato ne entra un po'
  let heat = 0, light = quadroHere() ? 1 : 0, bonusShield = 0, nearBanco = false, nearFire = false, cook = false, camino = false, plate = null; const RF = b ? 8 : 5;
  if (su?.until > st.t) { heat = su.up.pareti ? 24 : 14; nearFire = cook = true; light = 1; }
  if (!su) for (let dy = -RF; dy <= RF; dy++) for (let dx = -RF; dx <= RF; dx++) { // quello che è a terra, da lassù, non scalda e non ripara
    const s = structAt(tx + dx, ty + dy); if (!s) continue;
    const d = Math.hypot(dx, dy), def = STRUCTS[s.id];
    if (FUOCHI[s.id] && s.until > st.t && (d <= 4 || b && isFocolare(s.id) && d <= 8)) { // camini e stufe scaldano anche le stanze accanto, ma meno
      heat = Math.max(heat, def.heat * (d > 4 ? .55 : s.id === 'stufa' && !b ? 0.4 : 1)); if (s.id === 'camino') camino = true;
      if (d <= 4) { nearFire = true; if (s.id !== 'camino') cook = true; } }
    if (d > 5) continue;
    if (s.lit && def.light) light = 1;
    if (s.id === 'stufetta' && s.lit && d <= 4) heat = Math.max(heat, def.heat * (b ? 1 : .4));
    if (s.id === 'piastra' && d <= 4) plate = (tx + dx) + ',' + (ty + dy);
    if (s.id === 'muro_mattoni' && d <= 2.5) bonusShield += 1.7;
    if (s.id === 'banco' && d <= 4) nearBanco = true;
    if (s.id === 'sacchi' && d <= 2.5) bonusShield++;
    if (s.id === 'rifugio' && d <= 1.5) shelter = Math.min(shelter, skl('ripari') >= 5 ? .02 : STRUCTS.rifugio.shelter);
  }
  if (bonusShield) shelter *= Math.max(0.25, 1 - 0.12 * bonusShield);
  const outside = radBaseAt(kx, ky) * decay(hoursSinceBlast()) * arrival();
  const protect = b ? 0 : protGear();
  const iod = st.t < st.iodUntil ? 0.5 : 1;
  const veh = !b && st.drive ? vehOf(st.drive) : null; if (veh) { shelter *= .75; where = 'dentro: ' + vehName(veh).toLowerCase(); }
  const e = { b, lot, shelter, where, heat, nearBanco, nearFire, cook, camino, plate, light, outside, kx, ky, destr: lot.destr, z: slopeHere().z, veh, su };
  if (st.barges) bargeEnv(e);
  isolaEnv(e);
  { const f = !b && fuocoVicino(); if (f && f.d < 14) e.heat = Math.max(e.heat, 30 * (1 - f.d / 14)); } // il calore di una casa che brucia
  e.puddle = !su && puddleAt(tx, ty) ? 90 * puddleK() * iod : 0;
  e.rain = rainRate(e);
  e.rate = outside * e.shelter * (1 - protect) * iod + e.rain + e.puddle;
  return e;
}

// un minuto di gioco
let dormendo = false;
function simMinute(sleeping = 0) {
  if (st.bleed) { st.hp = Math.max(0, st.hp - 0.35 * st.bleed); if (st.hp <= 0) st.cause = st.cause || 'una ferita che nessuno ha fasciato'; if (Math.random() < 0.004) st.bleed = Math.max(0, st.bleed - 1); }
  st.t += 1; dormendo = !!sleeping;
  const e = env || (env = computeEnv());
  if (raidMinute(e, sleeping)) wakeUp = 'raid';
  powerMinute(e, sleeping);
  if (ster) sterMinute();
  if (st.boat && !inViaggio) boatMinute();
  bargeMinute(); isolaMinute();
  if (!e.b) fuocoMinuto();
  const h = hourOf(), night = h < 7.8 || h > 16.8;
  st.food = Math.max(0, st.food - 3.2 / 60 * (sleeping ? .6 : 1) * DF().needs);
  st.water = Math.max(0, st.water - 4.6 / 60 * (sleeping ? .6 : 1) * DF().needs);
  if (sleeping) st.energy = Math.min(100, st.energy + 13 * sleeping / 60);
  else st.energy = Math.max(0, st.energy - (moving && st.running ? 6 : 2.6) * (moving ? 1 + Math.max(0, weight() - comfortKg()) / 8 : 1) / 60 - (st.dose > 500 ? 2 / 60 : 0));
  // il tempo: temperatura, vento, pioggia e neve
  const w = wx(), tent = sleeping && !e.b && structAt(Math.floor(st.x), Math.floor(st.y))?.id === 'tenda';
  const out = !e.b && !tent && !e.veh && !e.cab && !e.su?.up.tetto, chiuso = !!e.su?.up.pareti, Tf = out || e.su && !chiuso ? feltT(w) : w.T; // al riparo il vento non c'è
  // bagnato: la pioggia inzuppa, la neve meno (finché non si scioglie addosso); ci si asciuga al chiuso e accanto al fuoco
  const pr = out ? w.precip * (w.phase === 'neve' ? (w.T < -2 ? 0.15 : 0.35) : w.phase === 'nevischio' ? 0.9 : 1) : 0;
  if (pr > 0) st.wet = Math.min(100, (st.wet || 0) + pr * 1.6 * (1 - rainProt()));
  else if (st.wet) st.wet = Math.max(0, st.wet - (e.heat ? 1.5 : e.b ? 0.35 : w.fog > .3 ? 0 : 0.08 * (1 + w.wind)));
  { const wd = st.horse ? 0 : waterHere(); if (wd) { st.wet = Math.max(st.wet || 0, wd > 1 ? 100 : 45); st.warm = Math.max(0, st.warm - (wd > 1 ? 1 : 0.3)); } } // fermo in acqua (o mentre fai altro) non ti asciughi
  const wet = (st.wet || 0) / 100;
  // freddo
  let loss = (night ? 16 : 11) * (1 - Math.min(0.7, warmGear(sleeping) / 60));
  loss *= 1 + Math.max(0, 3 - Tf) / 14; // sotto zero, e col vento, il calore se ne va più in fretta
  if (e.b) loss *= e.destr > 0.5 ? 0.6 : 0.3; else if (e.veh || e.cab || chiuso) loss *= 0.55;
  if (sleeping && !e.heat) loss *= 0.8;
  loss *= 1 + wet;
  loss *= DF().needs;
  // il corpo tende a un equilibrio: vestiti, riparo e fuoco decidono dove si ferma il calore
  const target = Math.max(0, Math.min(100, 18 + warmGear(sleeping) * 1.1 + (e.b ? 30 * (1 - e.destr * 0.7) : 0) + (e.veh ? VEH[e.veh.type].warm * (e.veh.on ? 1.4 : 1) : 0) + (e.cab ? 12 : 0) + (chiuso ? 16 : e.su?.up.tetto ? 4 : 0) + e.heat * 2.5 + (sleeping ? 8 : 0) - wet * 22
    + (Tf - 3) * (e.b ? 0.6 : e.veh || chiuso ? 1 : 1.8) - (DF().needs - 1) * 20));
  if (st.warm > target) st.warm = Math.max(target, st.warm - loss / 60);
  else st.warm = Math.min(target, st.warm + (4 + e.heat) / 60);
  st.warm = Math.max(0, Math.min(100, st.warm));
  // radiazioni
  st.dose += (e.rate - (e.rain || 0) + rainRate(e)) / 60 * DF().rad; // la pioggia può cominciare a metà di un sonno o di un viaggio
  rainEvents(e, sleeping);
  wxWatch(e, sleeping);
  // salute
  let dh = 0;
  if (st.food <= 0) dh -= 4; if (st.water <= 0) dh -= 8; if (st.warm < 20) dh -= 3; if (st.warm < 5) dh -= 6; if (st.energy <= 0) dh -= 2;
  if (st.dose > 1500) dh -= 1.5; if (st.dose > 3000) dh -= 4;
  if (dh === 0 && st.food > 40 && st.water > 40 && st.warm > 35) dh += (sleeping ? 3 : 1) * DF().heal;
  st.hp = Math.max(0, Math.min(100, st.hp + dh / 60));
  if (st.dose >= 6000) { st.hp = 0; st.cause = 'la sindrome acuta da radiazioni'; }
  if (st.hp <= 0 && !st.cause) st.cause = st.water <= 0 ? 'la sete' : st.food <= 0 ? 'la fame' : st.warm < 5 ? 'il freddo' : 'lo sfinimento';
  if (st.t % 60 === 0) { onHour(); }
}
function onHour() {
  trapHours();
  const d = day();
  snowTick();
  if ((st.wet || 0) > 60 && st.warm < 50) log('Sei fradicio e il freddo ti entra nelle ossa. Asciugati: al chiuso, meglio ancora vicino a un fuoco.', '#9ac3e0');
  if (st.food < 15 && st.food > 0) log('Hai molta fame.', '#e0a060');
  if (st.water < 15 && st.water > 0) log('Hai la gola secca: devi bere.', '#e0a060');
  if (st.warm < 25) log('Stai congelando. Cerca un riparo o accendi un fuoco.', '#9ac3e0');
  if (st.dose > 500 && !st.flagNausea) { st.flagNausea = 1; log('Senti nausea e un sapore metallico in bocca. Le radiazioni.', '#d0643a'); }
  if (st.dose > 1500 && !st.flagSick) { st.flagSick = 1; log('Ti cadono i capelli a ciuffi. Hai la malattia da radiazioni.', '#d04a3a'); }
  if (has('radio') && RADIO.some((r, i) => !st.heard['r' + i] && radioT(r) <= st.t)) log('La radio gracchia: c\'è una nuova trasmissione (R).', '#e8d27a');
  milHour(); captaOra();
  save();
}
// gli avvisi della pioggia radioattiva
let wakeUp = false;
function rainEvents(e, sleeping) {
  const t = st.t;
  if (t === RAIN0 - 30) log(e.b ? 'Fuori si alza il vento. Le imposte sbattono, l\'aria sa di pioggia.' : 'Si alza un vento umido. L\'aria sa di pioggia: se piove adesso, la nube viene giù con l\'acqua. Cerca un tetto.', '#9ac3e0');
  if (t === RAIN0) {
    if (e.b) log('Sui vetri comincia a battere la pioggia. Gocce scure, sporche: è la ricaduta che scende con l\'acqua. Non uscire per nessun motivo.', '#d0643a');
    else { log('Comincia a piovere. Gocce pesanti, scure, che lasciano aloni grigi sulle mani: è la ricaduta che viene giù con la pioggia. Mettiti subito al chiuso!', '#d04a3a'); if (sleeping) wakeUp = true; }
  }
  if (rainK() > 0 && !e.b && t > RAIN0 && (t - RAIN0) % 15 === 0) log('La pioggia radioattiva ti inzuppa. Ogni minuto all\'aperto è dose: entra in un edificio!', '#d04a3a');
  if (t === RAIN1) log('Ha smesso di piovere. Tutto quello che la nube portava adesso è per terra: nelle pozzanghere, nei fossi, nei fiumi. Evita le pozzanghere e non bere acqua di superficie per un bel po\'.', '#e0a060');
}
// avanza il tempo di n minuti (azioni, viaggi, sonno)
let inViaggio = false; // il tempo passa altrove (viaggio, fermo): qui non succede niente
function passTime(n, sleeping = 0, envFn) {
  wakeUp = false; inViaggio = !!envFn; const besieged = !!st.siege, t0 = st.t;
  for (let i = 0; i < n && st.hp > 0 && !wakeUp; i++) { if (envFn && i % 10 === 0) env = envFn(i / n); simMinute(sleeping); }
  env = null; inViaggio = false;
  if (besieged && st.siege) siegeTick(Math.min(40, (st.t - t0) * 1.5)); // mentre fai altro, là fuori continuano a picchiare
}

// ================= INTERFACCIA =================
function show(id, on) { $(id).hidden = !on; }
let panelFolded = innerWidth < 760;
function hudVisible(on) {
  ['topright', 'log', 'abar'].forEach(i => show(i, on)); if (on) buildAbar(); if (!on) show('hint', false);
  show('panel', on && !panelFolded); show('punfold', on && panelFolded);
  document.body.classList.toggle('haspanel', on && !panelFolded); resize();
  if (on && !$('cmds').childElementCount) buildCmds();
}
function togglePanel() { panelFolded = !panelFolded; hudVisible(true); }
const cvX = e => e.clientX - cv.getBoundingClientRect().left;
// ---------- pannello comandi ----------
const ICO = {
  tree: '<path d="M12 22v-9M8 13h8M7 13a4 4 0 0 1-1-7 6 6 0 0 1 12 0 4 4 0 0 1-1 7M9 22v-6M9 18h3M9 20h3"/>',
  bolt: '<path d="M13 2 5 13.5h6L10 22l9-12.5h-6.5z"/>',
  boat: '<path d="M3 13h18l-3 5H6zM12 13V4l6 6h-6M2 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1"/>',
  box: '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
  shirt: '<path d="M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3c-1 2-2 3-4 3s-3-1-4-3z"/>',
  pause: '<rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  walk: '<path d="M9 4.5a1.5 1.5 0 1 0 0 .01M8 21l2-6 3 3v3M10 15l1-6 3 2 3 1M11 9l-3 2-1 3"/>',
  run: '<path d="M13 4.5a1.5 1.5 0 1 0 0 .01M6 20l4-5 3 2 1 4M10 15l2-6-4 1-2 3M12 9l3 3h4"/>',
  keys: '<rect x="9" y="3" width="6" height="6" rx="1"/><rect x="3" y="11" width="6" height="6" rx="1"/><rect x="9" y="11" width="6" height="6" rx="1"/><rect x="15" y="11" width="6" height="6" rx="1"/>',
  sneak: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><path d="M4 20 20 4"/>',
  hide: '<path d="M4 20c0-5 3-8 8-8s8 3 8 8M7 13c-2-2-2-5 1-7 1 2 3 2 4 0 2 2 3 4 1 7"/>',
  horse: '<path d="M5 20v-6l3-4 1-5 3 2 5 1 2 3-2 1-3-1-1 3 2 6M9 20v-5"/>',
  light: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-3-4a1.5 1.5 0 0 1 2.3-2L8 14"/>',
  use: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  door: '<path d="M5 21V4h10v17M15 4l4 2v15M11 12h.01M3 21h18"/>',
  sword: '<path d="M14 4h6v6L9 21l-3-3L17 7M5 14l5 5M4 20l2-2"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  pack: '<path d="M8 6V5a4 4 0 0 1 8 0v1M5 9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v11H5zM9 14h6M9 11h6"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7M8 11h5"/>',
  hammer: '<path d="M14 6l4 4M3 21l9-9M12 4l2-2 6 6-2 2M9 7l3-3 5 5-3 3z"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
  radio: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M7 9l10-5M15 14.5a1.5 1.5 0 1 0 0 .01M6 13h4M6 16h4"/>',
  bino: '<circle cx="6.5" cy="16" r="4.5"/><circle cx="17.5" cy="16" r="4.5"/><path d="M3 13 6 5h3l1 8M21 13l-3-8h-3l-1 8M11 15h2"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M8 10.5h5M10.5 8v5"/>',
  cards: '<rect x="8" y="3" width="12" height="16" rx="2"/><path d="M8 6 5 7a1.500 1.500 0 0 0-1 2l3.500 10.500a1.500 1.500 0 0 0 2 1l3-1M14 8l2.500 3-2.500 3-2.500-3z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  drone: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
  heal: '<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 0-3 3-3 7h3v11"/>',
  whistle: '<path d="M4 12h7M4 12c0 4 2 6 5 6s5-2 5-6M15 8c1.500 1 1.500 3 0 4M18 6c3 2.500 3 6 0 8"/>',
  dog: '<path d="M5 9 4 4l4 3h6l4-3-1 5M6 9c0 6 2 10 6 10s6-4 6-10M10 13h.01M14 13h.01M12 16v1"/>',
  sleep: '<path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M6.5 11.5a1.5 1.5 0 1 0 0 .01"/>',
  warn: '<path d="M12 3 2 20h20L12 3zM12 10v4M12 17h.01"/>',
  skill: '<path d="M12 3v6M12 9l-6 5M12 9l6 5M6 14v5M18 14v5"/><circle cx="12" cy="3.5" r="1.5"/><circle cx="6" cy="19.5" r="1.5"/><circle cx="18" cy="19.5" r="1.5"/>',
  fish: '<path d="M3 12c3-5 9-6 14-1l4-3v8l-4-3c-5 5-11 4-14-1zM7.500 11h.01M12 8c1.500 2.500 1.500 5.500 0 8"/>',
  leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7"/>',
};
const icon = k => `<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k] || ICO.use}</svg></span>`;
const CMDS = [
  ['Movimento', [['walk', 'Vai in un punto', 'Il percorso aggira muri e ostacoli e apre le porte', 'Clic sx'], ['run', 'Corri', 'Più veloce, consuma fiato', 'Doppio clic'],
    ['keys', 'Muoviti da tastiera', 'Maiusc per correre', 'WASD'], ['horse', 'Monta / smonta da cavallo', 'Passo, trotto (Z), galoppo (Maiusc o doppio clic). Negli edifici si entra a piedi', 'V', 'v', () => !!st.horse],
    ['whistle', 'Fischia: richiama i tuoi animali', 'Il cavallo legato, il cane o il lupo che ti aspetta. Lo sente anche chi è vicino', 'Punto', '.']]],
  ['Andatura e furtività', [['sneak', 'Furtivo', 'Metà velocità, ti vedono molto meno', 'Z', 'z', () => !!st.sneak && !st.hidden], ['hide', 'Nasconditi', 'Da fermo, vicino a un riparo', 'X', 'x', () => !!st.hidden],
    ['light', 'Accendi / spegni la luce', 'Al buio la luce ti fa vedere da lontano', 'T', 't', () => lightOn()]]],
  ['Azioni', [['hand', 'Interagisci', 'Mobili, auto, porte, animali e persone', 'Clic dx'], ['use', 'Usa ciò che hai davanti', 'Apri, raccogli, accendi, dormi', 'E', 'e'],
    ['drop', 'Bevi da fiumi e laghi', 'Acqua contaminata', 'Q', 'q'], ['fish', 'Pesca', 'Da riva, da un molo, da una barca o da un barcone, con una canna e un\'esca', '⇧E', () => openPesca()], ['door', 'Porte chiuse a chiave', 'Clic dx: scassina, forza o sfonda', 'Clic dx'], ['door', 'Chiudi o barrica una porta', 'Da dentro, accanto alla porta. Per barricarla: martello, chiodi e assi o lamiere', '⇧E', () => { const d = doorHere(); d ? barrPanel(...d) : log('Per chiudere o barricare devi essere dentro un edificio, accanto a una porta o all\'uscita.'); }]]],
  ['Combattimento', [['sword', 'Attacca chi hai davanti', 'Con l\'arma migliore che hai', 'F', 'f'], ['target', 'Prendi la mira', 'Il mirino sulla mappa: spara a chi vedi, fin dove arriva l\'arma in mano', 'Spazio', ' ', () => !!aim], ['target', 'Attacca un bersaglio', 'Se è lontano e a tiro prendi la mira, altrimenti ti avvicini e colpisci', 'Clic dx']]],
  ['Zaino, abilità e costruzione', [['pack', 'Zaino', 'Mangia, bevi, cura, leggi, usa, getta', 'I', 'i'], ['box', 'Inventario', 'Tutto ciò che hai: addosso, nello zaino, nelle casse', 'O', 'o'], ['shirt', 'Equipaggiamento', 'Cosa indossi, zona per zona', 'U', 'u'], ['sword', 'Armi', 'L\'arma in mano e quelle a disposizione', 'B', 'b'], ['book', 'Diario', 'La pista della tua famiglia, le voci, le persone conosciute', 'J', 'j'], ['hammer', 'Crea e costruisci', 'Ricette, fuoco, strutture', 'C', 'c'],
    ['skill', 'Abilità', 'L\'albero delle abilità e dei progressi', 'K', 'k', () => performance.now() - skillFlash < 8000], ['leaf', 'Cerca cibo ed erbe', 'Erbe, bacche, castagne, funghi, frutti', 'G', 'g']]],
  ['Mondo', [['map', 'Mappa', 'Obiettivo e mete sulla carta della zona. Poi esagono e Nord Italia', 'M', 'm'], ['target', 'Obiettivi', 'Dove andare: una freccia ti indica la direzione', 'L', 'l'], ['radio', 'Radio', 'Trasmissioni del governo', 'R', 'r'], ['radio', 'Radio militare', 'Se ne hai una: ascolta i militari, forse sanno dov\'è la tua famiglia', '⇧R', () => openMil()], ['music', 'Stereo', 'Se ne trovi uno: ascolta le musicassette anni 80 e 90', '⇧N', () => sterKey(), () => !!ster], ['bino', 'Osserva con il binocolo', 'Se ne hai uno: guarda fino a 400 m, riconosci chi c\'è e segnalo sulla carta', '⇧B', () => bino ? endBino() : startBino(), () => !!bino], ['zoom', 'Zoom', 'Avvicina o allontana la vista', '+ / −'],
    ['pause', 'Pausa e salvataggi', 'Salva, carica, esci al menu, anche senza salvare', 'P', 'p'], ['music', 'Suona uno strumento', 'L\'armonica che hai in tasca, o una chitarra: il tempo passa', 'Virgola', ','], ['music', 'Musica', 'Colonna sonora on / off', 'N', 'n', () => musicOn()], ['music', 'Effetti sonori', 'Passi, porte, pioggia, i rumori della notte', 'Y', 'y', () => sfxOn()], ['music', 'Volume', 'Musica ed effetti sonori, ciascuno per conto suo', '', () => openAudio()], ['book', 'Guida di sopravvivenza', 'Cibo, acqua, fuoco, cucina, vestiti: passo per passo', '', 'guida'], ['help', 'Aiuto', 'Regole e consigli', 'H', 'h'], ['panel', 'Nascondi il pannello', 'Più spazio per la mappa', 'Tab', 'tab']]],
];
function buildCmds() {
  $('cmds').innerHTML = CMDS.map(([sec, rows], i) => `<details data-k="c${i}" ${pdet['c' + i] ? 'open' : ''}><summary>${sec}</summary>${rows.map(([ic, l, d, key, k], j) =>
    `<${k ? 'button' : 'div'} class="cmd" data-c="${i}-${j}" ${k ? `data-key="${typeof k === 'function' ? 'fn' : k}"` : ''}>${icon(ic)}<span class="lbl">${l}<small>${d}</small></span><span class="key">${key}</span></${k ? 'button' : 'div'}>`).join('')}</details>`).join('');
  $('cmds').querySelectorAll('[data-key]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.c.split('-'), k = CMDS[i][1][j][4]; typeof k === 'function' ? k() : pressKey(k); });
  bindDetails();
}
// le sezioni del pannello si aprono e chiudono, e se lo ricordano
const pdet = (() => { try { return { ctx: true, ...JSON.parse(localStorage.getItem('pdet') || '{}') }; } catch { return { ctx: true }; } })();
function bindDetails() {
  document.querySelectorAll('#panel details[data-k]').forEach(d => { if (d.dataset.k in pdet) d.open = !!pdet[d.dataset.k];
    d.ontoggle = () => { pdet[d.dataset.k] = d.open; localStorage.setItem('pdet', JSON.stringify(pdet)); }; });
}
function pressKey(k) { if (k === 'tab') return togglePanel(); dispatchEvent(new KeyboardEvent('keydown', { key: k })); keys = {}; }
$('pfold').onclick = togglePanel; $('punfold').onclick = togglePanel;
// azioni possibili qui e ora
let ctxSig = '';
function contextActions() {
  const A = [], e = env || computeEnv();
  if (st.drive) { const v = driving(); if (v) { const d = VEH[v.type];
    A.push(['use', d.trailer ? 'Dentro la roulotte' : v.on ? `${vehName(v)}: motore acceso` : `${vehName(v)}: motore spento`, d.trailer ? 'Riparati, dormi, aspetta' : `${Math.round(Math.abs(v.spd || 0) / KMH)} km/h · ${Math.round(v.fuel)} l di ${v.fuelType}`, 'Clic dx', () => vehPanel(v), !v.on && !d.trailer]);
    A.push(['door', 'Scendi', v.on ? 'Il motore resta acceso' : '', 'E', 'e']);
    if (!d.trailer && dayLight() < .5) A.push(['light', st.lightOff ? 'Accendi i fari' : 'Spegni i fari', st.lightOff ? 'Vedi la strada, e ti vedono da chilometri' : 'Coi fari accesi ti vedono da chilometri', 'T', 't']);
    if (d.sleep && !v.on) A.push(['sleep', 'Dormi qui dentro', d.sleep >= .8 ? 'Una cuccetta vera' : 'Sul sedile reclinato', '', () => vehAct(v, 'sleep')]);
    return A; } }
  if (st.su) return suActions(e);
  const foe = npcs.find(n => n.hp > 0 && n.state === 'chase' && !(n.held > 0) && Math.hypot(n.x - st.x, n.y - st.y) < 9);
  { const p = npcs.find(n => n.hp > 0 && n.held > 0 && n.state !== 'resa' && Math.hypot(n.x - st.x, n.y - st.y) < 12 && !hiddenFrom(n)); if (p) A.push(['target', `${ndef(p).n}: è in trappola`, vicinoPreso(p) ? 'Decidi cosa farne' : 'Avvicinati per decidere cosa farne', 'Clic dx', vicinoPreso(p) ? () => presoPanel(p) : null, true]); }
  if (foe) A.push(['warn', `${ndef(foe).n}: ti sta addosso`, foe.type === 'agente' ? 'Scappa: se ti prendono ti catturano' : 'F per attaccare, oppure scappa', 'F', 'f', true]);
  { const r = npcs.find(n => n.hp > 0 && n.state === 'resa' && Math.hypot(n.x - st.x, n.y - st.y) < 8 && !hiddenFrom(n)); if (r) A.push(['use', `${ndef(r).n} si è arreso`, 'Decidi cosa farne', 'Clic dx', () => resaPanel(r), true]);
    const q = npcs.find(n => n.hp > 0 && n.state === 'tratta' && Math.hypot(n.x - st.x, n.y - st.y) < 9 && !hiddenFrom(n)); if (q) A.push(['use', 'Vogliono trattare', 'Se non rispondi, decidono loro', 'Clic dx', () => trattaPanel(q), true]); }
  { const w = aimW(), m = !foe && w?.left ? aimSeen().find(m => m.foe && m.d <= w.reach) : null; if (m) A.push(['target', aim ? 'Abbassa l\'arma' : `Prendi la mira: ${ndef(m.n).n.toLowerCase()} a ${Math.round(m.d)} m`, `${w.n}: arriva a ${fmtM(w.reach)}, ${w.left} colpi`, 'Spazio', ' ']); }
  if (!foe && !aim) { const q = tiriDaPrendere()[0]; if (q) A.push(['target', `Riprendi ${tiriTxt(tiriAt(q.k))}`, `${tiroGiu(q.k, st.tiri[q.k]) ? 'A terra' : 'Al bersaglio'}, a ${Math.round(q.d)} m`, '', () => goTiri(q)]);
    else { const w = aimW(); if (w?.left && pagliaVicina(w.reach)) A.push(['target', 'Allenati al tiro', `${w.n}: punta il bersaglio di paglia, ${w.left} colpi`, 'Spazio', ' ']); } }
  if (st.bleed && (has('bende') || onMount('bende'))) A.push(['heal', 'Fascia la ferita', 'Stai sanguinando', 'Bende', () => { const p = !has('bende') && nearWith('bende'); p ? useNear(p, 'bende') : useItem('bende'); }, true]);
  else if (st.bleed) A.push(['warn', 'Stai sanguinando', 'Ti servono bende o un kit medico', '', null, true]);
  const tg = describeTarget(); if (tg && !isBarge(myBoat())) A.push(['use', tg.replace(/^E: /, '').replace(/ · Maiusc\+E.*/, ''), 'Davanti a te', 'E', 'e']);
  shutActions(A); barrActions(A);
  if (!e.b && !st.horse) { const q = grandeVicino(st.x, st.y, 3.2), h = q && casettaA(...q); if (h) A.push(['tree', 'Sali sul rifugio', 'Lassù non ti raggiunge nessuno', '', () => sali(h), !!foe]); else if (q && has('martello')) A.push(['tree', 'Costruisci un rifugio su quest\'albero', 'È abbastanza grande: servono assi e chiodi', '', () => casettaPanel(...q)]); }
  if (nearWater() && !bargeOn()) A.push(['drop', has('bottiglia') ? 'Riempi una bottiglia o bevi' : 'Bevi dalla fonte', waterK() > 0.15 ? 'Radioattiva dopo la pioggia: non berla' : 'Acqua contaminata', 'Q', 'q']);
  if (!foe && pescaVicino()) A.push(['fish', 'Pesca', escheDi(mieCanne()[0]).length ? `${ITEMS[mieCanne()[0]].n}: scegli l'esca e lancia` : 'Ti manca un\'esca: cerca dei vermi', '⇧E', openPesca]);
  if (isolaB() && isolaQui()) A.push(['hammer', 'Isola: lavori', `${Object.keys(st.isola?.up || {}).length} fatti su ${Object.keys(OPERE).length}${isolaUp('acqua') ? ` · acqua ${Math.round(st.isola.h2o)} l` : ''}`, '', isolaPanel]);
  { const g = bargeOn(); if (g) {
    A.push(['boat', st.below ? 'Quadro di bordo' : `Al timone del «${g.name}»`, `${g.on ? 'Motore acceso' : 'Motore spento'} · gasolio ${Math.round(g.fuel)} l · batterie ${fmtN(g.batt * .05)} kWh`, st.below ? '' : 'Clic dx', () => bargePanel(g)]);
    if (!st.below) { A.push(['door', 'Scendi sotto coperta', 'Cabine, salone, cucina, bagno', 'E', 'e']); if (bargeShore(g)) A.push(['walk', 'Scendi a riva', 'Con la passerella', '', () => leaveBarge('riva')]);
      const t = issabile(g), k = deckOf(g); if (t) A.push(['boat', `Issa a bordo: ${boatLow(t)}`, 'Col paranco, 10 min', '', () => bargeAct(g, 'issa')]); else if (k && !g.on) A.push(['boat', `Cala in acqua e sali: ${boatLow(k)}`, 'Per andare a riva, 5 min', '', () => bargeAct(g, 'kayak')]); } }
    const b = g ? null : myBoat(); if (b) {
    if (b.fill > 25) A.push(['drop', 'Svuota la barca', `Acqua dentro: ${Math.round(b.fill)}%`, '', () => boatAct(b, 'bail'), true]);
    A.push(['boat', `${boatN(b)}: comandi e carico`, b.on ? `Motore acceso · ${fmtN(b.fuel)} l` : boatOars(b) ? 'Clic sulla riva per approdare' : 'Senza remi: vai con le mani', 'Clic dx', () => boatPanel(b)]);
    if (b.eng > 0 && b.fuel > 0) A.push(['use', b.on ? 'Spegni il fuoribordo' : 'Avvia il fuoribordo', 'Si sente da lontano', '', () => boatAct(b, b.on ? 'off' : 'start')]); }
    else if (st.drag && !g) A.push(['boat', 'Stai trascinando la barca', 'Sali, o lasciala qui', '', () => boatPanel(boatOf(st.drag))]); }
  { const t = !foe && !e.b && nearRim(), L2 = t ? rimLoadable(t) : [], H = t ? rimHorses(t) : [];
    if (t && L2.length) A.push(['horse', `Fai salire ${nomi(L2)} nel rimorchio`, `${H.length + L2.length} posti occupati su ${VEH[t.type].horses}`, '', () => vehAct(t, 'load')]);
    if (H.length) A.push(['horse', `Nel rimorchio: ${nomi(H)}`, 'Falli scendere, dagli da mangiare e da bere', 'Clic dx', () => vehPanel(t), H.some(r => r.food < 20 || r.drink < 20)]);
    else if (t && !L2.length) A.push(['use', 'Rimorchio per cavalli', towerOf(t) ? 'Agganciato' : 'Si aggancia a un fuoristrada, un trattore o un furgone', 'Clic dx', () => vehPanel(t)]); }
  if (st.horse) A.push(['horse', `Smonta da ${st.horse.name}`, `Fiato del cavallo ${Math.round(st.horse.stam ?? 100)}%`, 'V', 'v']);
  else if (npcs.some(n => canRide(n) && Math.hypot(n.x - st.x, n.y - st.y) < 3)) A.push(['horse', 'Monta a cavallo', 'Il cavallo si fida di te', 'V', 'v']);
  const threat = curfew() || npcs.some(n => n.hp > 0 && n.state !== 'friend' && !NPC_DEF[n.type].dom && (n.type === 'agente' || n.state === 'chase' || n.state === 'wary' || !NPC_DEF[n.type].animal) && Math.hypot(n.x - st.x, n.y - st.y) < 45);
  if (threat && !st.horse && !moving && !st.hidden) { const c = coverHere(); if (c) A.push(['hide', 'Nasconditi ' + c, 'Resta fermo: ti vedranno solo da vicino', 'X', 'x']); }
  if (st.hidden) A.push(['hide', 'Esci dal nascondiglio', 'Muoverti ti scopre', 'X', 'x']);
  if (dayLight() < 0.5 && lightOn() && curfew()) A.push(['light', 'Spegni la luce', 'Di notte ti vedono da lontano', 'T', 't']);
  { const cp = !e.b && !st.horse && cpVicino(); if (cp) A.push(['hand', cpMil(cp) ? 'Fruga nel presidio abbandonato' : 'Fruga nell\'auto di servizio', cpMil(cp) ? 'Casse sfondate, un camion vuoto' : 'L\'hanno lasciata qui, le portiere aperte', '', () => cpFruga(cp)]); }
  { const n = !foe && npcs.find(n => n.hp > 0 && n.person?.kind === 'militare' && !n.hostile && n.state !== 'chase' && Math.hypot(n.x - st.x, n.y - st.y) < 6); if (n) A.push(['heal', 'Parla con i militari', 'Una razione, un medico, notizie', 'Clic dx', () => milPanel(n)]); }
  if (st.water < 25 && Object.keys(st.inv).some(k => ITEMS[k]?.cat === 'acqua' && ITEMS[k].food)) A.push(['drop', 'Hai sete: bevi', 'Dallo zaino', 'I', 'i']);
  if (st.food < 25 && Object.keys(st.inv).some(k => ITEMS[k]?.cat === 'cibo' && ITEMS[k].food && !ITEMS[k].rad)) A.push(['food', 'Hai fame: mangia', 'Dallo zaino', 'I', 'i']);
  if (st.drone || (st.scout?.end ?? -1e9) > st.t - 60) A.push(['drone', st.drone ? 'Drone in volo: guarda la ripresa' : 'Cosa ha visto il drone', scoutTxt(), '', openScout]);
  if ((has('binocolo') || onMount('binocolo')) && !e.b && !waterHere()) A.push(['bino', bino ? 'Abbassa il binocolo' : 'Osserva con il binocolo', bino ? 'Intanto non vedi cosa hai vicino' : `Vedi fino a ${fmtDist(binoRange())}${dayLight() < .5 ? ': al buio, solo ciò che è illuminato' : ''}`, '⇧B', () => bino ? endBino() : startBino()]);
  if (has('radio_mil') && !foe && !moving && milSt().ch && !milNo()) { const r = milChi(); if (r.length) A.push(['radio', 'Ascolta la radio militare', `Qualcuno parla: ${r.map(k => RETI[k].n.toLowerCase()).join(', ')}`, '⇧R', () => openMil(r.includes(milRete) ? milRete : r[0])]); }
  if ((has('drone') || onMount('drone')) && !st.drone && !e.b) A.push(['drone', 'Fai volare il drone', `${has('drone') ? '' : 'È sul cavallo. '}Sale a ${DRONE.alt} m e perlustra ${kmTxt(pilota().R)} · ${(st.droneCh ?? 2) === 1 ? '1 volo' : `${st.droneCh ?? 2} voli`}`, 'Usa', () => { const p = !has('drone') && nearWith('drone'); p ? useNear(p, 'drone') : useItem('drone'); }]);
  if (st.co > 5) A.push(['warn', 'Gas di scarico: esci o spegni il generatore', 'Il monossido uccide senza che te ne accorga', '', () => openPower(), true]);
  { const n = !foe && netHere(); if (n) A.push(['bolt', 'Impianto elettrico', netTxt(n), '', () => openPower(e.b ? undefined : n.nodes.filter(q => nodeNear(q, 4)).sort((p, q) => Math.hypot(p.x - st.x, p.y - st.y) - Math.hypot(q.x - st.x, q.y - st.y))[0]?.k)]); }
  if (e.nearFire || e.nearBanco) A.push(['hammer', e.cook ? 'Cucina e scaldati al fuoco' : e.nearFire ? 'Arrostisci e scaldati al camino' : 'Lavora al banco', 'Ricette disponibili qui', 'C', 'c']);
  else if (plateOk(e)) A.push(['hammer', 'Cucina sulla piastra elettrica', 'Bolli l\'acqua, cuoci il cibo', 'C', 'c']);
  else if (stoveOk() && st.home) A.push(['hammer', 'Cucina col fornello a biomassa', 'Bolli l\'acqua, cuoci il cibo: consuma un ramo', 'C', 'c']);
  if (!e.b && st.food < 70 && (e.lot.cls === 10 || e.lot.cls === 20 || e.lot.cls === 30 || e.lot.cls === 40) && !(st.forage?.[Math.floor(st.x / 12) + ',' + Math.floor(st.y / 12)] > st.t - 2880)) A.push(['leaf', 'Cerca cibo ed erbe qui', e.lot.cls === 10 ? 'Bosco: castagne, funghi, bacche' : 'Prati e campi: erbe, frutti', 'G', 'g']);
  if (e.b && !foe && !moving && st.energy >= 45) A.push(['sleep', 'Aspetta qui, o dormi', 'Lascia passare qualche ora al riparo', '', openWait]);
  if ((e.b || e.nearFire) && !foe && !moving && !perf && has('carte_gioco') && !soliNo()) A.push(['cards', st.soli ? 'Riprendi il solitario' : 'Fai un solitario', 'Con le carte: il tempo passa e ti rilassi', '', openSoli]);
  if (has('stereo') && !foe && !perf && !ster) A.push(['music', 'Accendi lo stereo', MC.some(k => has(k)) ? 'Una cassetta anni 80 o 90, per sentirti meno solo' : 'Ti serve una musicassetta', '⇧N', () => openStereo()]);
  if (st.energy < 45 && !st.horse && !moving && !foe) { const k = sleepKit(); A.push(['sleep', 'Dormi qui', `${k.how[0].toUpperCase() + k.how.slice(1)}: ${k.q >= .8 ? 'riposi quasi come a letto' : k.q >= .6 ? 'riposi abbastanza' : 'riposi male'}`, '', sleepHere, st.energy < 15]); }
  if (st.diff === 'semplice') { const c = guideFocus(), nx = c && nextStep(c); if (nx) A.push(['book', `Guida · ${c.t}`, nx, 'H', () => openGuide(c.id)]); }
  if (st.packAt) { const [px, py] = st.packAt.split(',').map(Number), [dx, dy] = relTo(px + .5, py + .5), d = Math.hypot(dx, dy); A.push(['pack', d < 2.5 ? 'Rimettiti lo zaino in spalla' : 'Il tuo zaino è a terra', d < 2.5 ? 'Riprendi tutta la tua roba' : `A ${Math.round(d)} m da qui, verso ${dirOf(dx, dy)}`, '', d < 2.5 ? packUp : null, d > 60]); }
  else if (equippedIn('schiena') && !st.horse && weight() > comfortKg()) A.push(['pack', 'Posa lo zaino per un momento', 'Più leggero per frugare o prendere qualcosa di pesante', '', packDown]);
  if (homeChapter()) { const got = HOME_GEAR.filter(([id]) => st.inv[id] > 0).length; if (got < HOME_GEAR.length) A.push(['pack', `La tua roba di casa: ${got} su ${HOME_GEAR.length}`, 'Cosa hai preso e cosa manca, e dove cercarlo', '', openHomeList]); }
  if (st.horse) { const r = petFix(st.horse, 'cavallo'); A.push(['horse', `${r.name}: cure, sella e borse`, `Salute ${Math.round(r.hp)}/${r.max} · sazietà ${pct(r.food)}% · acqua ${pct(r.drink)}%`, '', () => horsePanel(null), r.food < 20 || r.drink < 20 || r.hp < r.max * 0.4]); }
  else if (st.parkedHorse) { const r = petFix(st.parkedHorse, 'cavallo'), n = horseNpc(); if (n && Math.hypot(n.x - st.x, n.y - st.y) < 6) A.push(['horse', `${r.name}: cure, sella e borse`, r.ab ? 'A bordo, sulla paglia' : r.tied ? 'Legato qui' : 'Ti segue', '', () => horsePanel(n), r.food < 20 || r.drink < 20]); }
  if (st.cargoHorse) { const r = petFix(st.cargoHorse, 'cavallo'), n = cargoNpc(); if (n && Math.hypot(n.x - st.x, n.y - st.y) < 6) A.push(['horse', `${r.name}: carico e cure`, `Da trasporto · ${Math.round(cargoKg(r))} kg · sazietà ${pct(r.food)}% · acqua ${pct(r.drink)}%`, '', () => horsePanel(n), r.food < 20 || r.drink < 20 || r.hp < r.max * 0.4]); }
  { const w = myPets().filter(([r, n]) => (r === st.dog ? r.loose : r.tied && !r.rim && (!r.ab || r.ab !== bargeOn()?.id)) && petAt(r, n) && distTo(...petAt(r, n)) > 8 && distTo(...petAt(r, n)) <= whistleR() * (r === st.dog ? dogEar() : 1)); if (w.length) A.push(['whistle', `Fischia: richiama ${w.map(([r]) => r.name).join(' e ')}`, 'Ti raggiunge da solo. Lo sente anche chi è vicino', 'Punto', '.']); }
  if (st.dog) { const r = petFix(st.dog, petKind()), n = dogNpc(); A.push(['dog', `${st.dog.name}${r.loose ? ' ti aspetta' : r.tied ? ' è legato' : ' è con te'}`, `Salute ${Math.round(r.hp)}/${r.max} · sazietà ${pct(r.food)}% · acqua ${pct(r.drink)}%`, '', n && Math.hypot(n.x - st.x, n.y - st.y) < 8 ? () => myDogPanel(n) : null, r.food < 20 || r.drink < 20]); }
  if (!foe && !st.boat && !st.below && !st.drive && !st.su && !isPocket(st.x)) { const qui = lasciati().filter(([r, n]) => n && distTo(n.x, n.y) < 12), io = conTe(); // lasciarli e riprenderli tutti insieme
    if (qui.length > 1 || qui.length && alCampo(...petAt(qui[0][0], qui[0][1]))) A.unshift(['horse', `${nomi(qui.map(([r]) => r))}: ti ${qui.length > 1 ? 'aspettano' : 'aspetta'} qui`, 'Lascia da mangiare, o riprendili con te', '', campoPanel]);
    if (io.length && nearBoat(20)) A.unshift(['horse', `Lascia qui ${nomi(io.map(([r]) => r))}`, `${petWaterNear(st.x, st.y, CORDA) ? 'Arrivano all\'acqua da soli' : 'Qui non c\'è acqua'}. Poi torni a prenderli`, '', () => { if (lasciaAnimali()) campoPanel(); }]); }
  if (!moving && !perf && myInstr().length) A.push(['music', `Suona ${PLAY[playSel().ins].art}`, 'Fai passare il tempo con la musica', 'Virgola', ',']);
  return A.map((a, i) => [a, i]).sort((p, q) => (q[0][5] ? 1 : 0) - (p[0][5] ? 1 : 0) || p[1] - q[1]).map(p => p[0]).slice(0, 6); // prima le urgenti
}
function renderCtx() {
  const A = contextActions(), sig = A.map(a => a[1] + a[2] + a[3]).join('|');
  if (sig === ctxSig) return; ctxSig = sig;
  $('ctx').innerHTML = A.length ? A.map(([ic, l, d, key, fn, urgent], i) => `<${fn ? 'button' : 'div'} class="cmd ctx${urgent ? ' urgent' : ''}" data-i="${i}">${icon(ic)}<span class="lbl">${esc(l)}<small>${esc(d)}</small></span>${key ? `<span class="key">${key}</span>` : '<span></span>'}</${fn ? 'button' : 'div'}>`).join('')
    : '<p class="none">Niente di particolare qui. Esplora: clic destro su mobili, auto, porte e animali.</p>';
  $('ctx').querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { const fn = A[+b.dataset.i][4]; typeof fn === 'function' ? fn() : pressKey(fn); });
}
function renderChips() {
  const chips = [[gaitTxt().replace(/<[^>]+>/g, ''), st.hidden || st.sneak ? 'on' : st.running ? 'warn' : ''], st.drive ? [vehLights() ? 'Fari accesi' : 'Fari spenti', vehLights() && dayLight() < 0.5 ? 'warn' : ''] : [lightOn() ? 'Luce accesa' : 'Luce spenta', lightOn() && dayLight() < 0.5 ? 'warn' : '']];
  if (curfew()) chips.push(['Coprifuoco', 'warn']);
  { const b = st.inBanda && bandaQui(); if (b) chips.push([`Territorio: ${b.n}`, passOk(b) ? 'on' : 'bad']); }
  { const e = env || computeEnv(); if (!(e.b && e.rate < 0.01) && e.rate > 1) chips.push([e.rate > 5 ? 'Radiazioni alte' : 'Radiazioni', e.rate > 5 ? 'bad' : 'warn']); }
  if (npcs.some(n => n.state === 'chase')) chips.push(['Ti hanno visto', 'bad']);
  if (st.bleed) chips.push(['Sanguini', 'bad']);
  if (st.co > 5) chips.push(['Gas di scarico', 'bad']);
  if (st.winded) chips.push(['Senza fiato', 'warn']);
  if (calm()) chips.push(['Rilassato', 'on']);
  if ((st.wet || 0) > 25) chips.push([st.wet > 70 ? 'Fradicio' : 'Bagnato', st.wet > 70 ? 'bad' : 'warn']);
  if (icy() && outdoorsNow()) chips.push(['Ghiaccio', 'warn']);
  if (weight() > heavyKg()) chips.push(['Carico eccessivo: per poco', 'bad']); else if (weight() > comfortKg()) chips.push(['Carico pesante', 'warn']);
  if (st.su) chips.push(['Fuori portata', 'on']);
  if (st.horse) chips.push([`In sella: ${st.horse.name}`, 'on']);
  if (st.dog && !st.dog.tied) chips.push([`Con te: ${st.dog.name}`, 'on']);
  $('chips').innerHTML = chips.map(([t, c]) => `<span class="chip ${c}">${esc(t)}</span>`).join('');
  $('cmds').querySelectorAll('.cmd').forEach(b => { const [i, j] = b.dataset.c.split('-').map(Number), f = CMDS[i][1][j][5]; if (f) b.classList.toggle('active', !!f()); });
}
const BARS = [['hp', 'Salute', '#c9524a'], ['stam', 'Fiato', '#9fd0c0'], ['food', 'Fame', '#c99b4a'], ['water', 'Sete', '#4a8fc9'], ['warm', 'Calore', '#d07a3a'], ['energy', 'Energia', '#8fb36a']];
function updateHud() {
  if (!$('abar').hidden) updateAbar();
  $('bars').innerHTML = BARS.map(([k, n, c]) => `<div class="bar"><span>${n}</span><b><i style="width:${st[k] ?? 0}%;background:${k === 'stam' && st.winded ? '#d0643a' : c}"></i></b><span>${Math.round(st[k] ?? 0)}</span></div>`).join('');
  const e = env || computeEnv();
  const geiger = has('geiger');
  const rate = e.b && e.rate < 0.01 ? '<strong>nessuna</strong> <span class="k">(sei al coperto)</span>' : geiger ? `<strong>${e.rate < 1 ? e.rate.toFixed(2) : e.rate.toFixed(1)} mSv/h</strong>` : `<strong>${e.rate > 5 ? 'alte' : e.rate > 1 ? 'presenti' : 'basse'}</strong> <span class="k">(serve un contatore Geiger)</span>`;
  $('radSum').textContent = `${Math.round(weight() * 10) / 10} kg · ${e.b && e.rate < 0.01 ? 'al coperto' : geiger ? (e.rate < 1 ? e.rate.toFixed(2) : e.rate.toFixed(1)) + ' mSv/h' : 'radiazioni ' + (e.rate > 5 ? 'alte' : e.rate > 1 ? 'presenti' : 'basse')}`;
  $('rad').innerHTML = `Andatura ${Math.round(playerSpeedPreview() * 100)}% del passo${st.horse ? ` · cavallo ${Math.round(st.horse.stam ?? 100)}%` : ''}<br>Radiazioni: ${rate}<br>Dose assorbita: <strong>${Math.round(st.dose)} mSv</strong>${st.t < st.iodUntil ? ' · ioduro attivo' : ''}<br>${loadTxt()}${homeTodo()}`;
  renderChips(); renderCtx();
  $('clock').textContent = `Giorno ${day()} · ${fmtTime()}`;
  const [kx, ky] = km(), town = nearestTown(kx, ky, 3.5) || nearestTown(kx, ky, 12, 2) || 'Campagna';
  const [bq, br] = pixToHex(kx, ky, BIG), [sq, sr] = pixToHex(kx, ky, SUB);
  const sh = slopeHere();
  const w = wx(), sd = snowDepth();
  $('where').textContent = `${town} · ${e.where} · ${wxLabel(w)}${sd >= 2 ? ` · neve ${Math.round(sd)} cm` : ''} · ${Math.round(sh.z / 10) * 10} m s.l.m.${sh.m > .12 ? ` · pendenza ${Math.round(sh.m * 100)}%` : ''} · esagono ${bq},${br} / ${sq},${sr}`;
}

function openModal(title, html, onBind) {
  if (soli) endSoli(); // un altro pannello prende il posto del solitario
  modalOpen = true; $('mbody').closest('.mbox').classList.remove('wide', 'skill', 'carta'); $('mtitle').textContent = title; $('mbody').innerHTML = html; show('modal', true);
  onBind && onBind($('mbody'));
}
function closeModal() { modalOpen = false; show('modal', false); if (soli) endSoli(); }
$('mclose').onclick = closeModal;
$('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- inventario ----------
function openInventory() {
  gev('inv');
  const cats = { cibo: 'Cibo', acqua: 'Bevande', medicina: 'Medicine', attrezzo: 'Attrezzi', difesa: 'Armi e difesa', vestito: 'Vestiti e protezioni', risorsa: 'Materiali', varie: 'Varie' };
  const items = Object.entries(st.inv).filter(([, n]) => n > 0);
  let html = `<p class="need">${loadTxt()}. Quello che indossi, zaino compreso, non conta né nel peso né nello spazio; l'arma in mano non occupa posto. Le munizioni non pesano. Oltre il peso comodo rallenti e ti stanchi prima.</p>`;
  const near = nearPlaces().flatMap(p => Object.entries(p.all()).filter(([k, n]) => n > 0 && ITEMS[k] && canUse(k)).map(([k, n]) => [p, k, n]));
  if (near.length) html += `<details ${near.length <= 6 ? 'open' : ''}><summary><b>A portata di mano: ${near.length} ${near.length === 1 ? 'cosa' : 'cose'} da usare senza metterle nello zaino</b></summary><div class="list">${near.map(([p, k, n], i) => `<div class="it"><div>${esc(ITEMS[k].n)} ×${n}<small>${p.h}</small></div><div class="row">${useOnce(k) || useHeld(k) ? `<button data-near="${i}">${useLbl(k)}</button>` : ''}<button data-get="${i}">Prendi</button></div></div>`).join('')}</div></details>`;
  for (const [c, n] of Object.entries(cats)) {
    const list = items.filter(([k]) => ITEMS[k]?.cat === c);
    if (!list.length) continue;
    html += `<h4>${n}</h4><div class="list">` + list.map(([k, q]) => {
      const it = ITEMS[k], usable = canUse(k) || k === 'pasta';
      return `<div class="it"><div>${esc(it.n)} ×${q}<small>${(it.w * q).toFixed(2).replace(/\.?0+$/, '')} kg · ${isWorn(k) ? 'indossato' : inHand(k) && q < 2 ? 'in mano' : (volOf(k) * q).toFixed(1) + ' L'}${it.d ? ' · ' + esc(it.d) : ''}</small></div><div class="row">${usable ? `<button data-use="${k}">${useLbl(k)}</button>` : ''}${k === 'armonica' && q < 2 ? '' : `<button data-drop="${k}">Posa a terra</button>`}${q > 1 ? `<button data-drop="${k}" data-all="1">Tutti</button>` : ''}</div></div>`;
    }).join('') + '</div>';
  }
  if (!items.length) html += '<p>Lo zaino è vuoto.</p>';
  if (homeChapter() && HOME_GEAR.some(([id]) => !(st.inv[id] > 0))) { // solo dopo essere arrivato a casa, e solo quello che hai già trovato
    const found = HOME_GEAR.filter(([id]) => st.inv[id] > 0), left = HOME_GEAR.length - found.length;
    html += `<h4>La tua roba di casa</h4><p>${found.length ? 'Hai ritrovato: ' + found.map(([id]) => esc(ITEMS[id].n.toLowerCase())).join(', ') + '. ' : ''}Ti mancano ancora ${left} ${left === 1 ? 'cosa' : 'cose'}: fruga negli armadi, nei cassetti, in bagno, in dispensa e nel ripostiglio.</p>`;
  }
  html += `<div class="row" style="margin-top:10px"><button id="moveInv">Sposta fra zaino, cavalli e terra (O)</button>${equippedIn('schiena') && !st.horse && !st.packAt ? '<button id="packDown">Posa lo zaino per un momento</button>' : ''}<button id="sleepHere">Dormi qui (${esc(sleepKit().how)})</button><button id="waitHere">Aspetta</button></div>`;
  openModal('Zaino', html, b => {
    const pd = b.querySelector('#packDown'); if (pd) pd.onclick = () => { closeModal(); packDown(); };
    b.querySelector('#sleepHere').onclick = () => { closeModal(); sleepHere(); };
    b.querySelector('#waitHere').onclick = () => openWait();
    b.querySelectorAll('[data-use]').forEach(x => x.onclick = () => { useItem(x.dataset.use); if (!PLAY[x.dataset.use] && !CASSETTE[x.dataset.use] && !['guida_rifugi', 'stereo'].includes(x.dataset.use) && !soli && !MOUNT[x.dataset.use] && !(x.dataset.use === 'drone' && !modalOpen)) openInventory(); });
    b.querySelector('#moveInv').onclick = () => openAllInventory();
    b.querySelectorAll('[data-near]').forEach(x => x.onclick = () => { const [p, k] = near[x.dataset.near]; useNear(p, k, () => openInventory()); });
    b.querySelectorAll('[data-get]').forEach(x => x.onclick = () => { const [p, k] = near[x.dataset.get], [n, , hand] = takeToMe(p, k, 1); if (!n) return roomPanel(p, k, () => openInventory()); log(hand || `Prendi: ${ITEMS[k].n}.`); openInventory(); });
    b.querySelectorAll('[data-drop]').forEach(x => x.onclick = () => {
      const k = x.dataset.drop, P = movePlaces(), to = P.find(p => p.id === 'gnd'), [n, why] = moveStuff(P.find(p => p.id === (spareOf(k) > 0 ? 'inv' : 'worn')), to, k, x.dataset.all ? Infinity : 1);
      log(n ? `Posi a terra: ${ITEMS[k].n}${n > 1 ? ' ×' + n : ''}. Lo ritrovi qui (E o clic destro sul mucchietto).` : why); openInventory();
    });
  });
}
// ---------- equipaggiamento: il personaggio e cosa indossa, zona per zona ----------
function openEquip() {
  const L2 = [['testa', 'viso', 'mani'], ['intimo', 'vestiti', 'esterno', 'corazza'], ['piedi', 'schiena']];
  const slotBox = sl => {
    const name = EQ_SLOTS.find(x => x[0] === sl)[1], cur = equippedIn(sl);
    const opts = Object.keys(st.inv).filter(k => SLOT_OF[k] === sl);
    const stat = k => { const it = ITEMS[k], p = []; if (it.warm) p.push(`calore +${it.warm}`); if (it.prot) p.push(`radiazioni −${Math.round(it.prot * 100)}%`); if (it.armor) p.push(`corazza ${Math.round(it.armor * 100)}%`); if (k === 'zaino') p.push(`+${ITEMS.zaino.vol} L, comodo fino a ${comfortKg()} kg`); return p.join(' · '); };
    return `<div class="slot2"><h6>${name}</h6>${opts.length ? `<div class="opts">${opts.map(k => `<button class="${k === cur ? 'on' : ''}" data-eq="${sl}:${k}" title="${esc(stat(k))}">${esc(ITEMS[k].n)}</button>`).join('')}${cur ? `<button data-eq="${sl}:" title="Togli">Togli</button>` : ''}</div>${cur ? `<div class="none">${esc(stat(cur)) || '&nbsp;'}</div>` : ''}` : '<div class="none">niente da indossare qui</div>'}</div>`;
  };
  const html = `<div class="eqwrap"><div class="eqcol">${L2[0].map(slotBox).join('')}${L2[2].map(slotBox).join('')}</div>
    <div class="eqfig"><canvas id="eqcv" width="400" height="520" aria-label="Il tuo personaggio"></canvas></div><div class="eqcol">${L2[1].map(slotBox).join('')}</div></div>
    <div class="eqstats"><span>Calore dei vestiti <b>${warmGear()}</b></span><span>Protezione dalle radiazioni <b>${Math.round(protGear() * 100)}%</b> all'aperto</span><span>Corazza <b>${Math.round(armor() * 100)}%</b></span><span>Peso comodo <b>${comfortKg()} kg</b> · spazio <b>${volCap()} L</b></span></div>
    <p class="k">Ciò che indossi pesa ma non occupa spazio nello zaino. Gli oggetti nuovi si indossano da soli se quella zona è libera.</p>`;
  openModal('Equipaggiamento', html, b => {
    b.closest('.mbox').classList.add('wide');
    b.querySelectorAll('[data-eq]').forEach(x => x.onclick = () => { const [sl, k] = x.dataset.eq.split(':'); if (k) st.eq[sl] = k; else delete st.eq[sl]; passTime(1); openEquip(); });
    const c = b.querySelector('#eqcv').getContext('2d'); c.clearRect(0, 0, 400, 520);
    drawFront(c, 400, 520);
  });
}
// figura del personaggio vista di fronte, con ciò che indossa zona per zona
function drawFront(c, W, H) {
  const eq = {}; for (const [sl] of EQ_SLOTS) eq[sl] = equippedIn(sl);
  drawFigure(c, W, H, eq, wielded());
}
// ---------- armi: quella in mano e quelle a disposizione ----------
function openWeapons() {
  const cur = wielded(), ws = myWeapons();
  const row = id => { const i = wInfo(id); return `<tr class="${id === cur ? 'on' : ''}"><td><b>${esc(i.n)}</b>${i.mods?.length ? `<br><small>con ${i.mods.map(m => ITEMS[m].n.toLowerCase()).join(' e ')}</small>` : ''}</td><td>${i.ranged ? 'a distanza' : 'mischia'}</td><td>${i.dmg}</td><td>${fmtM(i.reach)}</td><td>${i.ranged ? `${i.left} ${esc(ITEMS[i.ammo]?.n.toLowerCase() || '')}` : '—'}</td>
    <td>${id === cur ? 'in mano' : `<button data-w="${id}">Impugna</button>`}</td></tr>`; };
  const thr = [['tomahawk', '34 danni, fino a 7 m, si recupera'], ['molotov', 'fuoco su più nemici vicini, da 2,5 a 8 m'], ['carica', 'esplosione, da 4 a 6 m'], ['granata', 'esplosione, da 5 a 12 m'], ['fumogeno', 'fumo: chi ti insegue ti perde']].filter(([k]) => has(k));
  const html = `<p class="need">L'arma in mano è quella che usi quando attacchi (F), quando prendi la mira (Spazio) e all'inizio di un combattimento. In combattimento puoi cambiarla, ma costa il turno.</p>
    <table class="wtab"><thead><tr><th>Arma</th><th>Tipo</th><th>Danno</th><th>Portata</th><th>Munizioni</th><th></th></tr></thead><tbody>${ws.map(row).join('')}</tbody></table>
    <h4>Da lancio</h4>${thr.length ? '<ul>' + thr.map(([k, d]) => `<li>${esc(ITEMS[k].n)} ×${st.inv[k]}: ${d}</li>`).join('') + '</ul>' : '<p class="k">Niente da lanciare. Le molotov si preparano da Crea (C), con l\'abilità giusta.</p>'}
    <p class="k">Corazza addosso: ${Math.round(armor() * 100)}% · mischia liv. ${Math.max(0, skl('mischia'))} · tiro liv. ${Math.max(0, skl('tiro'))}</p>
    <h4>La mano con le armi</h4><p class="k">Cresce per ogni tipo di arma, usandola. Per allenarti: Spazio, punta un albero, un tronco, una balla di fieno o un bersaglio di paglia (si costruisce da Crea) ad almeno 4 m, e tira. Da più lontano impari di più; dopo una trentina di colpi al giorno rende meno. Frecce e dardi si riprendono.</p>${manoHtml()}`;
  openModal('Armi', html, b => b.querySelectorAll('[data-w]').forEach(x => x.onclick = () => { st.wield = x.dataset.w; log(`Ora impugni: ${wInfo(st.wield).n.toLowerCase()}.`); updateAbar(); openWeapons(); }));
}
// ---------- inventario: tutto quello che possiedi, addosso, nello zaino e nelle casse ----------
// la roba che hai lasciato in giro (mobili, auto, a terra): te la ricordi, con il posto e la distanza
function depoNote(k, name, id, d) {
  if (k === st.packAt || st.structs?.[k]?.id === 'cassa') return;
  const D = (st.depo ||= {});
  if (d > 0) { const r = D[k] ||= { n: name, x: st.x, y: st.y, it: {} }; r.it[id] = (r.it[id] || 0) + d; r.t = st.t; }
  else if (D[k]?.it[id]) { D[k].it[id] = Math.max(0, D[k].it[id] + d); if (!D[k].it[id]) delete D[k].it[id]; if (!Object.keys(D[k].it).length) delete D[k]; }
}
const fmtD = d => d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km';
// il cavallo è a portata di mano (n: null se ci sei sopra)
function horseHere(n) { return n ? Math.hypot(n.x - st.x, n.y - st.y) < 4 : !!st.horse; }
// i posti a portata di mano fra cui spostare la roba: tu, la terra, lo zaino posato, le casse, i tuoi cavalli.
// Ogni posto: id, h (titolo), btn (il pulsante per metterci qualcosa), all() (cosa c'è), ok(k) (quella cosa può starci),
// room(k, q) (quanti ce ne stanno), full(k) (perché non ci sta), take(k, q) e put(k, q)
const ARM_M = 2.9; // fin dove arrivi senza muoverti
const spareOf = k => (st.inv[k] || 0) - (isWorn(k) || k === 'armonica' ? 1 : 0); // quelli che puoi dar via: non ciò che indossi, e un'armonica resta sempre in tasca
const boxTake = (o, k, q) => { o[k] -= q; if (!(o[k] > 0)) delete o[k]; };
const inReach = (x, y) => !st.su && Math.hypot(x + .5 - st.x, y + .5 - st.y) < ARM_M && (Math.floor(st.x) === x && Math.floor(st.y) === y || lineOfSight(st.x, st.y, x + .5, y + .5, st.mods));
function groundPiles() { // i mucchi di roba a terra vicino a te, il più vicino per primo
  const X = Math.floor(st.x), Y = Math.floor(st.y), out = [];
  for (let y = Y - 3; y <= Y + 3; y++) for (let x = X - 3; x <= X + 3; x++) { const k = x + ',' + y; if (k !== st.packAt && tileAt(x, y, st.mods).o === O.BAG && inReach(x, y)) out.push([k, Math.hypot(x + .5 - st.x, y + .5 - st.y)]); }
  return out.sort((a, b) => a[1] - b[1]).map(([k]) => k);
}
const groundNo = () => st.su ? 'Sei sull\'albero: per lasciare la roba usa il baule.' : st.drive ? 'Prima scendi dal mezzo.' : waterHere() ? 'Sei in acqua: qui non puoi lasciare niente.' : dropSpot(st.x, st.y, inReach) ? '' : st.boat ? 'Sei in barca: finirebbe in acqua. Avvicinati alla riva.' : 'Qui attorno non c\'è posto a terra.';
function movePlaces() {
  const P = [], M = LOAD_MAIN;
  P.push({ id: 'inv', h: equippedIn('schiena') ? 'Nello zaino e nelle tasche' : 'In mano e nelle tasche', empty: 'Vuoto.', btn: 'Prendi', ok: () => true,
    all: () => Object.fromEntries(Object.keys(st.inv).filter(k => spareOf(k) > 0 && ITEMS[k]).map(k => [k, spareOf(k)])),
    room: (k, q) => { const had = st.inv[k]; let n = 0; // si prova ad aggiungerne uno alla volta: un vestito che indosserai non occupa posto
      const w0 = weight(), v0 = volume(), wears = wouldWear(k); if (wears) st.eq[SLOT_OF[k]] = k; // ciò che non pesa o non occupa posto lo prendi anche se sei già al limite
      while (n < q) { st.inv[k] = (had || 0) + n + 1; const w = weight(), v = volume(); if (w > w0 + 1e-6 && w > capacity() + 1e-6 || v > v0 + 1e-6 && v > volCap() + 1e-6) break; n++; }
      if (had) st.inv[k] = had; else delete st.inv[k]; if (wears) delete st.eq[SLOT_OF[k]]; return n; },
    full: k => ITEMS[k].w && weight() + ITEMS[k].w > capacity() ? 'Troppo peso: non riesci a portare altro.' : `Non c'è più spazio${equippedIn('schiena') ? ' nello zaino' : ': ti serve uno zaino'}.`,
    take: (k, q) => add(k, -q), put: (k, q) => add(k, q) });
  P.push({ id: 'worn', h: 'Addosso', empty: 'Niente.', all: () => Object.fromEntries([...worn(), ...(has('armonica') ? ['armonica'] : [])].map(k => [k, 1])), ok: () => false, take: k => add(k, -1) });
  P.push({ id: 'gnd', h: 'A terra, vicino a te', btn: 'A terra', ok: () => true, hideEmpty: true,
    all: () => { const o = {}; for (const p of groundPiles()) for (const [k, n] of Object.entries(st.cont[p] || {})) if (n > 0 && ITEMS[k]) o[k] = (o[k] || 0) + n; return o; },
    room: (k, q) => groundNo() ? 0 : q, full: groundNo,
    take: (k, q) => { for (const p of groundPiles()) { const c = st.cont[p], n = Math.min(q, c?.[k] || 0); if (!n) continue; boxTake(c, k, n); depoNote(p, '', k, -n); q -= n;
      if (!Object.keys(c).length) { const [x, y] = p.split(',').map(Number); setTile(x, y, null, 0); delete st.cont[p]; } if (!q) break; } },
    put: (k, q) => { const p = dropSpot(st.x, st.y, inReach); putAt(p, k, q); depoNote(p, 'Roba a terra', k, q); } });
  const box = (id, h, btn, o, x = {}) => P.push({ id, h, btn, ok: () => true, room: (k, q) => q, full: () => '', empty: 'Niente.', o, all: () => o, take: (k, q) => boxTake(o, k, q), put: (k, q) => { o[k] = (o[k] || 0) + q; }, ...x });
  if (st.packAt && inReach(...st.packAt.split(',').map(Number))) { const o = st.cont[st.packAt] ||= {};
    box('pack', 'Il tuo zaino, posato a terra', 'Nello zaino', o, { empty: 'Vuoto.', all: () => Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'zaino')) }); }
  for (const [k, v] of Object.entries(st.structs || {})) if (v.id === 'cassa' && inReach(...k.split(',').map(Number))) box('c' + k, 'Cassa', 'Nella cassa', st.cont[k] ||= {}, { empty: 'Vuota.' });
  { const h = miaCasa(); if (h?.up.baule) { const id = 'al' + st.su; // il baule del rifugio sull'albero
    box(id, 'Il baule del rifugio', 'Nel baule', h.box, { empty: 'Vuoto.', take: (k, q) => { boxTake(h.box, k, q); depoNote(id, 'Rifugio sull\'albero: baule', k, -q); }, put: (k, q) => { h.box[k] = (h.box[k] || 0) + q; depoNote(id, 'Rifugio sull\'albero: baule', k, q); } }); } }
  { const b = myBoat() || bargeBelow() || nearBoat(ARM_M); if (b) { const id = 'vb' + b.id, d = BOATS[b.type], n = `${boatN(b)}: carico`; b.cargo ??= {}; // la barca su cui sei, o quella accanto a te
    box(id, esc(n), 'In barca', b.cargo, { sub: () => `a bordo ${fmtN(boatKg(b))}/${d.load} kg, persone comprese`,
      take: (k, q) => { bTouch(b); boxTake(b.cargo, k, q); depoNote(id, boatN(b), k, -q); }, put: (k, q) => { bTouch(b); b.cargo[k] = (b.cargo[k] || 0) + q; depoNote(id, boatN(b), k, q); } }); } }
  for (const v of vlive.values()) { const d = VEH[v.type]; // il bagagliaio del mezzo in cui sei, o di quello accanto a te
    if (st.drive ? st.drive !== v.id : st.su || Math.hypot(v.x - st.x, v.y - st.y) >= Math.max(d.l, 4)) continue; v.cargo ??= {};
    const id = 'vc' + v.id, nm = `${vehName(v)}: ${d.horses ? 'gavone' : d.trailer ? 'armadietti' : 'bagagliaio'}`, note = (k, q) => { vTouch(v); depoNote(id, nm, k, q); };
    box(id, esc(nm), d.horses ? 'Nel gavone' : 'Nel mezzo', v.cargo, { hideEmpty: true, sub: () => `${fmtN(sumL(v.cargo))}/${d.cargo[0]} L, ${fmtN(sumKg(v.cargo))}/${d.cargo[1]} kg`,
      room: (k, q) => { const w = ITEMS[k].w || 0; return Math.max(0, Math.min(q, w ? Math.floor((d.cargo[1] - sumKg(v.cargo)) / w + 1e-6) : q, Math.floor((d.cargo[0] - sumL(v.cargo)) / volOf(k) + 1e-6))); }, full: () => 'Lì dentro non ci sta altro.',
      take: (k, q) => { boxTake(v.cargo, k, q); note(k, -q); }, put: (k, q) => { v.cargo[k] = (v.cargo[k] || 0) + q; note(k, q); } }); }
  for (const [r, n] of myHorses()) {
    if (!canLoad(r) || !horseHere(n)) continue; r.back ??= {}; const nm = esc(r.name);
    const fit = (o, L, N, KG) => (k, q) => { const i = ITEMS[k], w = i.w || 0; return Math.max(0, Math.min(q, w ? Math.floor((KG - sumKg(o)) / w + 1e-6) : q, L ? Math.floor((L - sumL(o)) / volOf(k) + 1e-6) : q, N ? N - sumN(o) : q)); };
    if (r === st.cargoHorse) { box('soma', `${nm} (da trasporto): legato sulla schiena`, nm, r.back, { horse: r, sub: () => `${fmtN(sumKg(r.back))}/${CARGO_KG} kg`, room: fit(r.back, 0, 0, CARGO_KG), full: () => `${r.name} porta già tutto quello che può: ${CARGO_KG} kg.` }); continue; }
    r.bagsIn ??= {}; r.hang ??= {}; const tack = k => k !== 'sella' && k !== 'borse_sella';
    if (r.bags) box('b', `${nm}: borse da sella`, 'Borse', r.bagsIn, { horse: r, empty: 'Vuote.', sub: () => `${fmtN(sumL(r.bagsIn))}/${M.bagL} L, ${fmtN(sumKg(r.bagsIn))}/${M.bagKg} kg`, ok: tack, room: fit(r.bagsIn, M.bagL, 0, M.bagKg), full: () => 'Nelle borse da sella non ci sta.' });
    box('s', `${nm}: appeso alla sella`, 'Sella', r.hang, { horse: r, empty: 'Niente: qui vanno fucili, archi, asce, pale, seghe e altri attrezzi.', sub: () => `${sumN(r.hang)}/${M.hangN} pezzi, ${fmtN(sumKg(r.hang))}/${M.hangKg} kg`, ok: k => SADDLE_HANG.has(k), room: fit(r.hang, 0, M.hangN, M.hangKg), full: () => 'Alla sella non puoi appendere altro.' });
    box('d', `${nm}: legato dietro la sella`, 'Dietro', r.back, { horse: r, sub: () => `${sumN(r.back)}/${M.backN} colli, ${fmtN(sumKg(r.back))}/${M.backKg} kg`, ok: k => BULKY.has(k), room: fit(r.back, 0, M.backN, M.backKg), full: () => 'Dietro la sella non c\'è più posto.' });
  }
  return P;
}
// togliersi lo zaino: quello che resta deve stare nelle tasche e nelle mani
function packOffNo() { const s = st.eq.schiena; delete st.eq.schiena; st.inv[s]--; const no = volume() > volCap() + 1e-6 || weight() > capacity() + 1e-6; st.inv[s]++; st.eq.schiena = s; return no ? 'Prima svuota lo zaino: senza, tutta quella roba non la tieni.' : ''; }
// sposta fino a q pezzi di k; ritorna quanti ne ha spostati e, se non tutti, perché
function moveStuff(from, to, k, q) {
  q = Math.min(q, from.all()[k] || 0); if (q <= 0) return [0, ''];
  if (from.id === 'worn' && k === equippedIn('schiena')) { const no = packOffNo(); if (no) return [0, no]; }
  const n = to.room(k, q), why = n < q ? to.full(k) : ''; if (n > 0) { from.take(k, n); to.put(k, n); }
  return [n, why];
}
// prendi q pezzi di k; se nello zaino non ci stanno ma hai una mano libera, uno lo tieni in mano
function takeToMe(from, k, q) {
  const inv = movePlaces()[0], [n, why] = moveStuff(from, inv, k, q);
  if (n || !handTry(inv, k)) return [n, why];
  st.hand = k; from.take(k, 1); add(k, 1);
  return [1, q > 1 ? why : '', `${ITEMS[k].n}: lo zaino è pieno, quindi lo tieni in mano.`];
}
function handTry(inv, k) { // starebbe in mano?
  if (!handFree() || volOf(k) > HAND_L) return false;
  const old = st.hand; st.hand = k; const ok = inv.room(k, 1) > 0; st.hand = old; return ok;
}
// ---------- usare le cose da dove sono: dal cavallo, da una cassa, da un bagagliaio, da terra ----------
const nearPlaces = () => movePlaces().filter(p => p.id !== 'inv' && p.id !== 'worn');
const nearWith = k => nearPlaces().find(p => p.all()[k] > 0);
const onMount = k => myHorses().some(([r, n]) => canLoad(r) && horseHere(n) && [r.bagsIn, r.hang, r.back].some(o => o?.[k] > 0)); // sul cavallo accanto a te
const useOnce = k => { const it = ITEMS[k]; return k !== 'pasta' && !!(it.food || it.heal || it.book) || ['ioduro', 'blu_prussia', 'drone', 'powerbank', 'telefono', 'sigarette'].includes(k); }; // si usano e quel che resta torna al suo posto
const useHeld = k => ['visore', 'radio_mil', 'binocolo', 'carte_gioco', 'guida_rifugi', 'stereo'].includes(k) || !!CANNE[k] || !!PLAY[k] || !!CASSETTE[k]; // queste devi averle con te
const canUse = k => useOnce(k) || useHeld(k) || !!BOMB[k] || k === 'fumogeno' || !!MOUNT[k];
const useLbl = k => { const it = ITEMS[k]; return it.cat === 'acqua' ? 'Bevi' : it.cat === 'cibo' ? 'Mangia' : it.book ? 'Leggi' : BOMB[k] || k === 'fumogeno' ? 'Lancia' : k === 'visore' ? (nvgOn() ? 'Spegni' : 'Accendi') : PLAY[k] ? 'Suona' : k === 'carte_gioco' ? 'Gioca' : k === 'guida_rifugi' ? 'Consulta' : k === 'binocolo' ? 'Osserva' : CANNE[k] ? 'Pesca' : k === 'radio_mil' || k === 'stereo' || CASSETTE[k] ? 'Ascolta' : MOUNT[k] ? 'Piazza' : k === 'drone' ? 'Fai volare' : 'Usa'; };
function useNear(from, k, again) { // again: ridisegna il pannello da cui arrivi, se è ancora aperto
  if (useHeld(k)) { const [n, , hand] = takeToMe(from, k, 1); if (!n) return roomPanel(from, k, again); if (hand) log(hand); return useItem(k); }
  const src = [[from, k]]; if (k === 'powerbank' && !has('drone')) { const p = nearWith('drone'); if (p) src.push([p, 'drone']); } // ricarica il drone anche se è rimasto sul cavallo
  const before = { ...st.inv };
  for (const [p, i] of src) { p.take(i, 1); add(i, 1); }
  useItem(k);
  for (const [i, n] of Object.entries(st.inv)) { const q = n - (before[i] || 0), p = src.find(x => x[1] === i)?.[0] || from; if (q > 0 && p.ok(i) && p.room(i, q) >= q) { add(i, -q); p.put(i, q); } } // quel che resta, bottiglia vuota compresa, torna dov'era
  if (modalOpen && st.hp > 0) again?.();
}
// non ci sta: invece di dire solo di no, il gioco propone cosa lasciare e dove. Un clic fa tutto lo scambio
const LEAVE = ['varie', 'risorsa', 'vestito', 'attrezzo', 'cibo', 'acqua', 'medicina', 'difesa']; // cosa si lascia più volentieri, per primo
function swapOptions(from, k) {
  const P = movePlaces(), inv = P[0], onPile = from.id === 'gnd' || /^-?\d+,-?\d+$/.test(from.key) && tileAt(...from.key.split(',').map(Number), st.mods).o === O.BAG;
  const to = [from, ...P.filter(p => p.btn && p.id !== 'inv' && p.id !== from.id && p.id !== from.key && 'c' + from.key !== p.id && !(p.id === 'pack' && from.key === st.packAt) && !(p.id === 'gnd' && onPile))].filter(p => p.btn);
  const fits = (j, n) => { st.inv[j] -= n; const ok = inv.room(k, 1) > 0 || handTry(inv, k); st.inv[j] += n; return ok; }, out = [];
  for (const [j, q] of Object.entries(inv.all())) {
    if (j === k || !fits(j, q)) continue;
    let a = 1, b = q; while (a < b) { const m = a + b >> 1; if (fits(j, m)) b = m; else a = m + 1; } // il minimo che basta
    if (from.o) from.o[k]--; const dest = to.filter(p => p.ok(j) && p.room(j, a) >= a); if (from.o) from.o[k]++;
    if (dest.length) out.push([j, a, dest]);
  }
  return out.sort((p, q) => (p[0] === st.wield) - (q[0] === st.wield) || LEAVE.indexOf(ITEMS[p[0]].cat) - LEAVE.indexOf(ITEMS[q[0]].cat) || p[1] - q[1]);
}
function roomPanel(from, k, again) {
  const L2 = swapOptions(from, k), nm = ITEMS[k].n, why = movePlaces()[0].full(k), row = ([j, n, dest], i) => `<div class="it"><div>${esc(ITEMS[j].n)}${n > 1 ? ' ×' + n : ''}<small>${fmtN((ITEMS[j].w || 0) * n)} kg · ${j === st.wield ? 'in mano' : fmtN(volOf(j) * n) + ' L'}</small></div><div class="row">${dest.map((p, d) => `<button data-sw="${i}|${d}">${p.btn}</button>`).join('')}</div></div>`;
  const html = `<p>${esc(why)}</p><p class="need">${loadTxt()}.</p>`
    + (useOnce(k) ? `<div class="list"><div class="it"><div>${useLbl(k)} senza prenderlo<small>Lo usi da dov'è, e quel che resta rimane lì.</small></div><div class="row"><button class="pri" id="useHere">${useLbl(k)}</button></div></div></div>` : '')
    + (L2.length ? `<h4>${useOnce(k) ? 'Oppure scegli' : 'Scegli'} cosa lasciare al suo posto</h4><p class="k">Un clic: lasci quello e prendi ${esc(nm.toLowerCase())}.</p><div class="mvh"></div><div class="list">${L2.map(row).join('')}</div>` : '<p>Nessuna cosa, da sola, libera abbastanza posto: lasciane più di una e riprova.</p>')
    + '<div class="row" style="margin-top:10px"><button id="noSwap">Lascia perdere</button></div>';
  openModal(`Non ci sta: ${nm}`, html, b => {
    b.scrollTop = 0;
    b.querySelector('#noSwap').onclick = () => again();
    const u = b.querySelector('#useHere'); if (u) u.onclick = () => useNear(from, k, again);
    b.querySelectorAll('[data-sw]').forEach(x => x.onclick = () => {
      const [i, d] = x.dataset.sw.split('|'), [j, n, dest] = L2[i], p = dest[d]; add(j, -n); p.put(j, n);
      const [, , hand] = takeToMe(from, k, 1), m = `Lasci ${ITEMS[j].n.toLowerCase()}${n > 1 ? ' ×' + n : ''}${p.id === 'gnd' ? ' a terra' : ''} e prendi ${nm.toLowerCase()}.${hand ? ' Lo tieni in mano.' : ''}`;
      log(m); again(m);
    });
  });
}
const myHorses = () => [[st.horse || st.parkedHorse, st.horse ? null : horseNpc()], [st.cargoHorse, cargoNpc()]].filter(([r]) => r).map(([r, n]) => [r, n || rimOf(r)]);
let mvQty = 1, mvMsg = ''; // quanti pezzi per volta (0: tutti) e l'ultima cosa successa
function openAllInventory(keep, back) { // keep: ridisegna senza tornare in cima; back: il cavallo da cui sei arrivato
  if (!keep) mvMsg = '';
  const top = keep ? $('mbody').scrollTop : 0, P = movePlaces(), by = id => P.find(p => p.id === id), herd = myHorses();
  const kg = o => fmtN(sumKg(o || {})), where = (x, y) => { const [dx, dy] = relTo(x, y), d = Math.hypot(dx, dy); return d < 3 ? 'qui' : `a ${fmtD(d)} verso ${dirOf(dx, dy)}`; };
  const row = (p, k, q) => { const pack = p.id === 'worn' && k === 'zaino' && !st.horse && !st.packAt;
    const btns = p.id === 'worn' && k === 'armonica' ? '<span class="need">Sempre in tasca</span>' : pack ? '<button data-packdown="1">Posalo con tutto dentro</button>' : P.filter(t => t !== p && t.btn && !(p.id === 'worn' && t.id === 'inv') && t.ok(k)).map(t => t.id === 'inv' && useOnce(k) ? `<button data-un="${p.id}|${k}">${useLbl(k)}</button><button data-mv="${p.id}|inv|${k}">${t.btn}</button>` : `<button data-mv="${p.id}|${t.id}|${k}">${t.btn}</button>`).join('');
    return `<div class="it"><div>${esc(ITEMS[k].n)} ×${q}<small>${fmtN((ITEMS[k].w || 0) * q)} kg${p.id === 'worn' ? '' : p.id === 'inv' && inHand(k) && q < 2 ? ' · in mano' : ` · ${fmtN(volOf(k) * q)} L`}</small></div><div class="row">${btns}</div></div>`; };
  const sect = p => { const e = Object.entries(p.all()).filter(([k, n]) => n > 0 && ITEMS[k]); if (!e.length && p.hideEmpty) return '';
    const bulk = !e.length ? '' : p.id === 'pack' ? '<button data-packup="1">Rimettilo in spalla</button>' : p.id === 'inv' || p.id === 'worn' ? '' : `<button data-bulk="${p.id}|inv">Prendi tutto</button>${p.id === 'gnd' ? '' : `<button data-bulk="${p.id}|gnd">Tutto a terra</button>`}`;
    return `<div class="mvh"><h4>${p.h}${p.sub ? ` <small class="k">${p.sub()}</small>` : ''}</h4><div class="row">${bulk}</div></div><div class="list">${e.map(([k, n]) => row(p, k, n)).join('') || `<p class="k">${p.empty}</p>`}</div>`; };
  const right = P.filter(p => p.horse); if (back) right.sort((a, b) => (b.horse === back) - (a.horse === back)); // prima il cavallo che stavi guardando
  const others = P.filter(p => !p.horse && p.id !== 'inv' && p.id !== 'worn'), rest = others.map(sect).join('');
  // quello che non hai a portata di mano: si vede, ma per spostarlo devi andarci
  const list = (o, empty) => `<div class="list">${Object.entries(o || {}).filter(([k, n]) => n > 0 && ITEMS[k]).map(([k, n]) => `<div class="it"><div>${esc(ITEMS[k].n)} ×${n}<small>${fmtN((ITEMS[k].w || 0) * n)} kg</small></div></div>`).join('') || `<p class="k">${empty}</p>`}</div>`, far = []; let bare = '';
  for (const [r, n] of herd) { const nm = esc(r.name), here = horseHere(n), at = n ? ` · ${where(n.x, n.y)}${r.tied ? ', legato' : ''}` : r.x != null ? ` · ${where(r.x, r.y)}` : '';
    if (!canLoad(r)) bare += `<h4>${nm}</h4><p class="k">Senza sella non porta niente: mettigli sella e borse per caricarlo.</p>`;
    else if (!here) { const all = {}; for (const o of [r.bagsIn, r.hang, r.back]) for (const [k, q] of Object.entries(o || {})) all[k] = (all[k] || 0) + q; far.push([`${nm}: carico <small class="k">${kg(all)} kg${at}</small>`, list(all, 'Niente.')]); } }
  if (st.packAt && !by('pack')) { const [x, y] = st.packAt.split(',').map(Number); far.push([`Il tuo zaino, posato a terra <small class="k">${where(x + .5, y + .5)}</small>`, list(st.cont[st.packAt], 'Vuoto.')]); }
  for (const [k] of Object.entries(st.structs || {}).filter(([, v]) => v.id === 'cassa')) { const c = st.cont[k] || {}; if (by('c' + k) || !Object.keys(c).length) continue; const [x, y] = k.split(',').map(Number); far.push([`Cassa <small class="k">${where(x + .5, y + .5)}</small>`, list(c, '')]); }
  const piles = new Set(groundPiles());
  for (const [k, d] of Object.entries(st.depo || {})) { if (piles.has(k) || by(k) || !Object.keys(d.it).length) continue; const v = k.startsWith('vc') ? vlive.get(k.slice(2)) || st.veh?.[k.slice(2)] : k.startsWith('vb') && st.boats?.[k.slice(2)], x = v ? v.x : d.x, y = v ? v.y : d.y;
    far.push([`${esc(d.n)} <small class="k">${where(x, y)} · ci hai lasciato</small>`, list(d.it, '')]); }
  const Q = [[1, '1'], [5, '5'], [0, 'Tutti']].map(([v, t]) => `<button data-qty="${v}" class="${mvQty === v ? 'on' : ''}" aria-pressed="${mvQty === v}">${t}</button>`).join('');
  const html = `<div class="mvbar"><div class="tabs"><span>Quanti per volta</span>${Q}${back ? '<button data-back="1">Torna al cavallo</button>' : ''}</div><p class="need">${loadTxt()}.</p><p class="mvmsg" role="status">${esc(mvMsg)}</p></div>
    <div class="cols"><div>${sect(by('inv'))}${sect(by('worn'))}</div><div>${right.map(sect).join('')}${bare}${rest}${right.length || rest ? '' : '<p class="k">Con un cavallo, una cassa o lo zaino posato qui accanto, da qui puoi anche spostarci la roba.</p>'}</div></div>`
    + (far.length ? `<h4>Lontano da te</h4><p class="k">Per spostare questa roba devi andarci accanto.</p>${far.map(([h, b]) => `<h4>${h}</h4>${b}`).join('')}` : '')
    + (Object.values(st.structs || {}).some(v => v.id === 'cassa') ? '' : '<p class="k">Non hai casse. Puoi costruirne una (C) per lasciare la roba al sicuro.</p>');
  openModal('Inventario: sposta o lascia la tua roba', html, b => {
    b.closest('.mbox').classList.add('wide'); b.scrollTop = top;
    const again = () => openAllInventory(true, back), say = m => { mvMsg = m; if (m) log(m); };
    const told = (from, to, what) => to.id === 'gnd' ? `${from.horse ? `Dal carico di ${from.horse.name} posi` : 'Posi'} a terra: ${what}.` : to.id === 'inv' ? `Prendi: ${what}.` : `Sposti: ${what}.`;
    b.querySelectorAll('[data-qty]').forEach(x => x.onclick = () => { mvQty = +x.dataset.qty; again(); });
    b.querySelectorAll('[data-mv]').forEach(x => x.onclick = () => {
      const [f, t, k] = x.dataset.mv.split('|'), [n, why, hand] = t === 'inv' ? takeToMe(by(f), k, mvQty || Infinity) : moveStuff(by(f), by(t), k, mvQty || Infinity);
      if (!n && t === 'inv') return roomPanel(by(f), k, m => { if (m) mvMsg = m; again(); });
      say(hand ? [hand, why].filter(Boolean).join(' ') : [n ? told(by(f), by(t), `${ITEMS[k].n}${n > 1 ? ' ×' + n : ''}`) : '', why].filter(Boolean).join(' ')); again();
    });
    b.querySelectorAll('[data-un]').forEach(x => x.onclick = () => { const [f, k] = x.dataset.un.split('|'); mvMsg = ''; useNear(by(f), k, again); });
    b.querySelectorAll('[data-bulk]').forEach(x => x.onclick = () => {
      const [f, t] = x.dataset.bulk.split('|').map(by); let sum = 0, no = '';
      for (const k of Object.keys(f.all())) { const [n, why] = moveStuff(f, t, k, Infinity); sum += n; no ||= why; }
      say([sum ? told(f, t, sum === 1 ? 'una cosa' : `${sum} cose`) : '', no].filter(Boolean).join(' ')); again();
    });
    const on = (s, fn) => { const x = b.querySelector(s); if (x) x.onclick = fn; };
    on('[data-packdown]', () => { const no = groundNo(); if (no) say(no); else { packDown(); mvMsg = 'Hai posato lo zaino a terra.'; b.scrollTop = 0; } again(); });
    on('[data-packup]', () => { packUp(); mvMsg = 'Ti sei rimesso lo zaino in spalla.'; again(); });
    on('[data-back]', () => horsePanel(back === st.horse ? null : back === st.cargoHorse ? cargoNpc() : horseNpc(), back));
  });
}
function buildAbar() {
  const bar = $('abar'); if (bar.childElementCount) return;
  const B = [['i', 'pack', 'Zaino'], ['o', 'box', 'Inventario'], ['u', 'shirt', 'Equipaggiamento'], ['b', 'sword', 'Armi'], [' ', 'target', 'Mira'], ['j', 'book', 'Diario'], null, ['c', 'hammer', 'Crea']];
  bar.innerHTML = B.map(x => x ? `<button data-ab="${x[0]}" title="${x[2]} (${x[0] === ' ' ? 'Spazio' : x[0].toUpperCase()})"><kbd>${x[0] === ' ' ? 'Spazio' : x[0].toUpperCase()}</kbd><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[x[1]]}</svg>${x[2] === 'Equipaggiamento' ? 'Indossi' : x[2]}<small></small></button>` : '<span class="sep"></span>').join('');
  bar.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => { if (modalOpen) closeModal(); pressKey(b.dataset.ab); });
  bar.querySelector('[data-ab="c"] small').textContent = 'e costruisci';
  updateAbar();
}
function updateAbar() {
  const bar = $('abar'); if (!bar) return;
  const w = wielded(); bar.querySelector('[data-ab="b"] small').textContent = wInfo(w).n;
  { const a = aimW(); bar.querySelector('[data-ab=" "] small').textContent = a ? `${fmtM(a.reach)} · ${a.left}` : 'arma da tiro'; bar.querySelector('[data-ab=" "]').classList.toggle('on', !!aim); }
  bar.querySelector('[data-ab="i"] small').textContent = `${weight().toFixed(1).replace('.', ',')} kg`;
  bar.querySelector('[data-ab="u"] small').textContent = `${worn().length} capi`;
}
// gli apparecchi elettrici si piazzano anche dallo zaino
const MOUNT = Object.fromEntries(['generatore_p', 'pannello_p', 'accumulo', 'stufetta', 'piastra', 'cb'].map(k => [k, RECIPES.find(r => r.struct === k)]));
function useItem(k) {
  const it = ITEMS[k]; if (!has(k)) return;
  if (MOUNT[k]) { if (has('cavi') || !MOUNT[k].in.cavi) { closeModal(); return craft(MOUNT[k]); } return log(`Per collegare ${it.n.toLowerCase()} ti servono dei cavi elettrici: si trovano nei negozi e nelle officine, o smontando l'elettronica bruciata.`); }
  if (k === 'pasta') return log('La pasta va cotta: pentola, acqua (in bottiglia o bollita) e fuoco, o una piastra elettrica.');
  if (k === 'drone') return flyDrone();
  if (k === 'binocolo') { closeModal(); return startBino(); }
  if (PLAY[k]) return openPlay(k);
  if (k === 'carte_gioco') return openSoli();
  if (k === 'stereo') return openStereo();
  if (CANNE[k]) { const no = pescaNo(); if (no) { closeModal(); return log(no); } pescaS().canna = k; return openPesca(); }
  if (CASSETTE[k]) { if (!has('stereo')) { closeModal(); return log('Una musicassetta. Per ascoltarla ti serve uno stereo, uno di quelli di una volta, a pile.'); } return openStereo(k); }
  if (k === 'guida_rifugi') return openRifugi();
  if (k === 'sigarette') { add('sigarette', -1); passTime(5); st.food = Math.min(100, st.food + 2); st.stam = Math.min(maxStam(), (st.stam ?? 100) + 10);
    return log(['Accendi una sigaretta con le mani che tremano. Per cinque minuti il mondo è solo il fumo.', 'Una sigaretta. Ti calma, e ti toglie un po\' la fame.', 'Fumi al riparo, la brace nascosta nel palmo: di notte si vede da lontano.'][Math.random() * 3 | 0], '#a79f90'); }
  if (k === 'telefono') {
    const M = ['Tieni premuto il tasto di accensione. Niente: lo schermo resta nero. L\'impulso l\'ha bruciato.', 'Lo giri fra le mani. Le foto dei tuoi sono lì dentro, e non puoi vederle.', 'Provi a caricarlo con la power bank, per scrupolo. Niente: il chip è andato.', 'Lo schermo nero ti restituisce la tua faccia. Lo rimetti in tasca.'];
    passTime(2); return log(M[(st.t / 7 | 0) % M.length], '#a79f90');
  }
  if (BOMB[k]) return throwBomb(k);
  if (k === 'fumogeno') return popSmoke();
  if (k === 'visore') { closeModal(); return toggleNvg(); }
  if (k === 'radio_mil') return openMil();
  if (it.book) {
    st.read = st.read || {};
    if (st.read[k]) return log('L\'hai già letto da cima a fondo. Ormai serve la pratica.');
    st.read[k] = 1; closeModal(); passTime(90);
    for (const id of MANUALS[k] || []) train(id, 12, true);
    return log(`Leggi ${it.n.toLowerCase()} alla luce che hai. Ci vuole un'ora e mezza, ma ne vale la pena.`, '#8fb36a');
  }
  if (k === 'powerbank') { if (!has('drone')) return log('Non hai niente da ricaricare: il telefono l\'ha bruciato l\'impulso.'); if ((st.droneCh ?? 2) >= pilota().voli) return log('La batteria del drone è già carica.'); st.pbCh = (st.pbCh ?? 3) - 1; st.droneCh = pilota().voli; passTime(40); if (st.pbCh <= 0) { add('powerbank', -1); log('Drone ricaricato. La battery bank è scarica: la getti.'); } else log(`Drone ricaricato (40 min). Restano ${st.pbCh} ricariche nella battery bank.`); return; }
  if (k === 'ioduro') { add(k, -1); st.iodUntil = st.t + 720; return log('Hai preso lo ioduro di potassio: per 12 ore assorbi metà della dose.'); }
  if (k === 'blu_prussia') { add(k, -1); st.dose = Math.max(0, st.dose - 200); return log('Il Blu di Prussia aiuta a espellere il cesio: dose -200 mSv.'); }
  add(k, -1);
  const fk2 = 1 + [0, .06, .12, .18, .24, .3][skl('cucina')] + (skl('conservazione') >= 3 && (k === 'carne_salata' || k === 'carne_essiccata' || k === 'pesce_affumicato') ? .3 : 0), hk = 1 + [0, .15, .3, .45, .6, .75][skl('soccorso')];
  if (it.cat === 'medicina') train('soccorso', 3);
  if (it.poison && Math.random() < it.poison) { st.hp = Math.max(0, st.hp - 25); st.water = Math.max(0, st.water - 25); st.energy = Math.max(0, st.energy - 20); log('Crampi, sudore freddo, vomito: i funghi erano velenosi.', '#d04a3a'); if (st.hp <= 0) { st.cause = 'funghi velenosi'; return die(); } }
  if (k === 'erbe_med' && st.bleed && Math.random() < 0.5 + 0.1 * skl('soccorso')) { st.bleed = 0; log('Le erbe tamponano la ferita: il sangue si ferma.', '#8fb36a'); }
  if (it.food) gev(it.cat === 'acqua' || !it.food[0] ? 'drank' : 'ate');
  if (it.food) { const f0 = it.food[0] * fk2; st.food = Math.min(100, st.food + f0); st.water = Math.max(0, Math.min(100, st.water + it.food[1])); st.energy = Math.max(0, Math.min(100, st.energy + it.food[2])); }
  if (it.heal) st.hp = Math.max(0, Math.min(100, st.hp + it.heal * (it.heal > 0 ? hk : 1)));
  if ((k === 'bende' || k === 'kit_medico') && st.bleed) { st.bleed = 0; log('Hai fasciato la ferita: l\'emorragia si è fermata.', '#8fb36a'); }
  if (it.rad) st.dose += it.rad * (it.cat === 'acqua' ? 1 - 0.12 * skl('acqua') : /cott|arr|trifol|zuppa/.test(k) && skl('cucina') >= 3 ? 0.7 : 1);
  if (it.empty) add(it.empty, 1);
  passTime(it.cat === 'medicina' ? 5 : 3);
  log(`${it.cat === 'acqua' ? 'Hai bevuto' : it.cat === 'cibo' ? 'Hai mangiato' : 'Hai usato'}: ${it.n}.${it.rad ? ' (contaminato)' : ''}`);
}

const pilota = () => pilot(skl('droni')), kmTxt = m => `${String(m / 1000).replace('.', ',')} km`;
function flyDrone() {
  if (view !== 'local') return log('Il drone si fa volare sul posto.');
  if (isPocket(st.x)) return log('Qui dentro non c\'è spazio: il drone si fa volare all\'aperto.');
  if (st.drone) { closeModal(); return log('Il drone è già in volo.'); }
  st.droneCh = st.droneCh ?? 2;
  if (st.droneCh <= 0) return log('La batteria del drone è a terra. Ricaricala con la battery bank.');
  st.droneCh--; closeModal(); passTime(2); if (st.hp <= 0) return;
  const P = pilota(); farPopulate(gx(), gy(), P.R);
  st.drone = { x: gx(), y: gy(), h: 0, a: 0, until: st.t + P.batt, R: P.R, lap: P.lap, case: P.case };
  const old = st.scout?.places || [];
  st.scout = { x: st.drone.x, y: st.drone.y, R: P.R, t: st.t, live: [], places: old.filter(m => Math.hypot(m.x - gx(), m.y - gy()) < 4000) };
  scoutStill = null; sfxPlay('drone');
  log(`Il drone si alza in verticale verso i ${DRONE.alt} metri, poi comincerà a girare in cerchio. (batteria: ${st.droneCh === 1 ? 'resta 1 volo' : `restano ${st.droneCh} voli`})`, '#e8d27a');
  // è piccolo e silenzioso: in quota non lo nota nessuno, al decollo solo un agente vicinissimo, e di rado (un solo tentativo, quanti che siano)
  const n = skl('droni') < SILENZIO && npcs.find(n => n.hp > 0 && n.type === 'agente' && Math.hypot(n.x - st.x, n.y - st.y) < DRONE.hear);
  if (n && Math.random() < DRONE.hearP) { n.state = 'chase'; n.lx = st.x; n.ly = st.y; n.lost = 0; log('Un agente, a pochi passi, ha sentito il ronzio del drone.', '#d04a3a'); }
}
// ---------- la perlustrazione del drone ----------
const DULL = new Set(['casa', 'villa', 'condominio', 'box', 'casa_tua', 'giardino', 'parcheggio']); // niente da segnalare
const SCOUT_DANGER = new Set(['agente', 'bandito', 'branco', 'lupo', 'orso']);
let scoutStill = null; // ciò che non si muove nel raggio del volo in corso: luoghi, posti di blocco, case abitate
function scoutStills(D) {
  if (scoutStill?.D === D && scoutStill.n === tilesSeen(D)) return scoutStill.L;
  const L2 = [], R = scoutR(D), max = D.case || 8, inR = (x, y) => Math.hypot(x - D.x, y - D.y) <= R, homes = [];
  for (const b of realBldsIn(D.x - R, D.y - R, D.x + R, D.y + R)) {
    const [x, y] = bCenter(b); if (!inR(x, y)) continue;
    if (!DULL.has(b.kind)) L2.push({ id: 'b' + b.x0 + ',' + b.y0, c: 'place', k: b.kind, n: BTYPES[b.kind]?.n || 'Edificio', x, y });
    else if (lives(b)) homes.push([hash(b.x0, b.y0, 777), b, x, y]);
  }
  for (let ly = Math.floor((D.y - R) / L); ly <= Math.floor((D.y + R) / L); ly++) for (let lx = Math.floor((D.x - R) / L); lx <= Math.floor((D.x + R) / L); lx++) { // dove la mappa reale non c'è
    const x = (lx + .5) * L, y = (ly + .5) * L; if (!inR(x, y) || realCovers(lx, ly)) continue;
    const k = lotKind(lx, ly); if (k && !DULL.has(k)) L2.push({ id: 'l' + lx + ',' + ly, c: 'place', k, n: BTYPES[k]?.n || 'Edificio', x, y });
  }
  // dall'alto si nota solo qualche casa abitata: di giorno il fumo di un camino, di notte una luce. Chi si nasconde davvero non fa né l'uno né l'altra
  const night = dayLight() < .5; let k = 0;
  for (const [, b, x, y] of homes.sort((p, q) => p[0] - q[0]).slice(0, Math.round(max * 1.75))) { const rec = homeRec(b); if (k < max && alive(rec).some(p => p.kind !== 'delinquente')) { k++; L2.push({ id: 'h' + rec.key, c: 'people', home: 1, n: night ? 'Una luce alla finestra' : 'Fumo da un camino', x, y }); } }
  scoutStill = { D, n: tilesSeen(D), L: L2 }; return L2;
}
const tilesSeen = D => osmTiles(D.x, D.y, scoutR(D)).filter(([a, b]) => tileLoaded(a, b)).length; // se arriva un altro pezzo di mappa, si riguarda
function scoutMoving(D) { // posti di blocco, persone e animali, dove sono adesso
  const out = [], G2 = new Map();
  for (const cp of cpIntorno(D.x, D.y, scoutR(D), cpAvoid(), st.mods, cpPeriod())) if (cpActive(cp)) out.push({ id: 'c' + cp.id, c: 'danger', n: `Posto di blocco ${CORPS[cp.corps].post}`, x: cp.x, y: cp.y }); else if (milActive(cp)) out.push({ id: 'c' + cp.id, c: 'people', n: 'Presidio dei militari, gente in fila', x: cp.x, y: cp.y });
  for (const f of fuochiQui()) if (Math.hypot(f.px - D.x, f.py - D.y) < scoutR(D)) out.push({ id: 'i' + f.id, c: 'danger', n: 'Un incendio', x: f.px, y: f.py });
  for (const n of npcs) { if (n.hp <= 0 || n.cp || n.state === 'friend' || n.follow || n.tied || n.tame || n.bldKey || n.chiuso || n.type === 'gatto' || n.type === 'gallina' || isPocket(n.x)) continue; (G2.get(n.group) || G2.set(n.group, []).get(n.group)).push(n); }
  for (const [g, m] of G2) out.push(scoutMark('n' + g, m[0].type, m.length, m[0], m[0].x, m[0].y));
  for (const g of st.far?.list || []) out.push(scoutMark('f' + g.id, g.type, g.n, g.ps ? { ov: { n: g.ps[0].fem ? 'Sconosciuta' : 'Sconosciuto' } } : g.extra, g.x, g.y));
  return out;
}
function scoutMark(id, type, q, o, x, y) {
  const d = { ...NPC_DEF[type], ...o.ov };
  return { id, c: SCOUT_DANGER.has(type) || type === 'cane' && o.aggr !== 0 || o.hostile ? 'danger' : type === 'civile' ? 'people' : 'animal', n: q > 1 ? `${q} ${type === 'civile' ? 'persone' : d.p}` : type === 'civile' ? 'Una persona' : d.n, x, y };
}
const scoutWhere = m => `${fmtDist(Math.hypot(m.x - gx(), m.y - gy()))} verso ${dirOf(m.x - gx(), m.y - gy())}`;
function scoutSweep(D, a0, a1) { // cosa è entrato nell'inquadratura
  const S = st.scout, seen = m => sweptOver(D, m.x, m.y, a0, a1);
  for (const m of scoutStills(D)) if (seen(m)) { const L2 = m.home ? S.live : S.places, old = L2.find(o => o.id === m.id), v = { ...m, t: st.t, a: a1 }; if (old) Object.assign(old, v); else L2.push(v); if (!m.home) armiScopri(m.k, m.x, m.y); }
  const mv = scoutMoving(D);
  for (const m of mv) if (seen(m)) { const old = S.live.find(o => o.id === m.id), v = { ...m, t: st.t, a: a1 }; if (old) Object.assign(old, v); else { S.live.push(v); log(`Il drone segnala: ${m.n[0].toLowerCase() + m.n.slice(1)}, ${scoutWhere(m)}.`, m.c === 'danger' ? '#e07a5a' : '#e8d27a'); } }
  S.live = S.live.filter(m => a1 - m.a < DRONE_LAP * 1.1); // al giro dopo non c'era più
}
// il primo giro completo di un volo è la pratica: in un posto nuovo vale di più
function giroFatto(D) {
  const V = st.droneV ||= [], nuovo = !V.some(([x, y]) => Math.hypot(x - D.x, y - D.y) < PRATICA.dist);
  if (nuovo) V.push([Math.round(D.x), Math.round(D.y)]);
  train('droni', PRATICA.giro + (nuovo ? PRATICA.nuovo : 0));
}
function droneStep(dt) {
  const D = st.drone; if (!D) return;
  if (st.t >= D.until) { // batteria finita: se il tempo è passato in fretta il giro l'ha comunque finito
    if (D.a < DRONE_LAP) { scoutSweep(D, D.a, DRONE_LAP); D.a = DRONE_LAP; giroFatto(D); }
    st.scout.end = st.t; st.drone = null; save();
    return log(`Il drone è tornato da te e l'hai rimesso via. ${scoutTxt()}. Trovi la ripresa in «Qui e ora» e i segni sulla carta.`, '#e8d27a');
  }
  if (D.h < DRONE.alt) { D.h = Math.min(DRONE.alt, D.h + dt * DRONE.alt / DRONE.up); if (D.h === DRONE.alt) log(`Drone in quota a ${DRONE.alt} metri: comincia a girare in cerchio e a perlustrare.`, '#e8d27a'); return; }
  const a0 = D.a; D.a += dt * DRONE_LAP / (D.lap || 16); scoutSweep(D, a0, D.a);
  if (a0 < DRONE_LAP && D.a >= DRONE_LAP) { log(`Primo giro completato. ${scoutTxt()}. Clic sulla ripresa del drone per vederli tutti.`, '#8fb36a'); giroFatto(D); }
}
const scoutPlaces = () => st.scout.places.filter(m => Math.hypot(m.x - st.scout.x, m.y - st.scout.y) <= scoutR(st.scout));
function scoutTxt() { const c = k => st.scout.live.filter(m => m.c === k).length, p = scoutPlaces().length; return `Pericoli ${c('danger')}, persone ${c('people')}, animali ${c('animal')}, luoghi ${p}`; }
function openScout() {
  const S = st.scout; if (!S) return; const D = st.drone, all = [...S.live, ...scoutPlaces()], dist = m => Math.hypot(m.x - gx(), m.y - gy()), go = [];
  let html = `<canvas id="scv" width="1240" height="1240" style="width:100%;max-width:520px;display:block;margin:0 auto"></canvas><p class="k">${D ? `In volo a ${Math.round(D.h)} m di quota, ancora ${Math.max(1, Math.ceil(D.until - st.t))} minuti di batteria.` : `Ripresa delle ${hhmm(S.end ?? S.t)}: persone e animali nel frattempo si spostano.`} Nord in alto, raggio ${kmTxt(scoutR(S))}. Tu sei il punto azzurro.</p>`;
  for (const [c, [t, col]] of Object.entries(MARK)) {
    let L2 = all.filter(m => m.c === c).sort((a, b) => dist(a) - dist(b)); const tot = L2.length, more = {};
    if (c === 'place') L2 = L2.filter(m => (more[m.k] = (more[m.k] || 0) + 1) === 1); // di ogni tipo il più vicino
    html += `<h4 style="color:${col};margin:12px 0 4px">${t} (${tot})</h4>` + (L2.length ? `<div class="list">${L2.map(m => `<div class="it"><div>${esc(m.n)}${more[m.k] > 1 ? ` <span class="k">il più vicino di ${more[m.k]}</span>` : ''}<small>${scoutWhere(m)}${c === 'place' ? '' : ` · visto alle ${hhmm(m.t)}`}</small></div>${c === 'place' || c === 'people' ? `<div class="row"><button data-s="${go.push(m) - 1}">Vai qui</button></div>` : ''}</div>`).join('')}</div>` : `<p class="k">${D && D.a < DRONE_LAP ? 'Ancora niente.' : `Niente nel raggio di ${kmTxt(scoutR(S))}.`}</p>`);
  }
  openModal('La ripresa del drone', html, b => {
    const c = b.querySelector('#scv').getContext('2d'); c.scale(2, 2);
    drawScan(c, 310, 310, 300, S, realMapData(), all, [gx(), gy()], { labels: true, swept: D ? D.a : DRONE_LAP, beam: D && D.h >= DRONE.alt ? START_A + D.a : null });
    b.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { const m = go[+x.dataset.s]; st.route = []; st.goal = { x: m.x, y: m.y, n: m.n }; save(); closeModal(); log(`Obiettivo: ${m.n}, ${scoutWhere(m)}. Segui la freccia.`, '#e8d27a'); });
  });
}
const RADAR = { x: 92, y: 92, r: 76 }; // la ripresa in piccolo, in alto a sinistra
const onRadar = (x, y) => !!st?.drone && Math.hypot(x - RADAR.x, y - RADAR.y) < RADAR.r;
function drawRadar(c) {
  const D = st.drone;
  drawScan(c, RADAR.x, RADAR.y, RADAR.r, D, realMapData(), [...st.scout.live, ...scoutPlaces()], [gx(), gy()], { swept: D.a, beam: D.h >= DRONE.alt ? START_A + D.a : null });
  c.font = '600 12px "IBM Plex Sans",sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.8)'; c.fillStyle = '#c9efe3';
  const lap = Math.floor(D.a / DRONE_LAP), T = [D.h < DRONE.alt ? `DRONE · sale: ${Math.round(D.h)} m` : `DRONE · quota ${DRONE.alt} m`, `${D.h < DRONE.alt ? '' : lap ? `giro ${lap + 1} · ` : `giro 1: ${Math.floor(D.a / DRONE_LAP * 100)}% · `}batteria ${Math.max(1, Math.ceil(D.until - st.t))} min`];
  T.forEach((t, i) => { c.strokeText(t, RADAR.x, RADAR.y + RADAR.r + 18 + i * 16); c.fillText(t, RADAR.x, RADAR.y + RADAR.r + 18 + i * 16); });
}
// ---------- chi c'è in giro più lontano ----------
// Persone e animali veri esistono solo vicino a te. Quando il drone si alza si decide chi c'è nel resto del raggio che vede (un chilometro, di più con la pratica):
// si spostano piano, e se li raggiungi li trovi davvero lì. Dopo qualche ora se ne sono andati.
const FAR_LIFE = 360, FAR_SPAWN = 85;
function farPopulate(x0, y0, W = 1000) { // W: fino a quanti metri da (x0, y0)
  const F = st.far ||= { list: [], id: 0 }; farPrune(); if (!F.fauna) { F.fauna = 1; F.t = -1e9; } // partite iniziate prima degli animali di montagna
  const da = F.t > st.t - 180 && Math.hypot(F.x - x0, F.y - y0) < 500 ? F.R || 1000 : 0; // già deciso poco fa: resta solo la corona più lontana, se adesso si vede oltre
  if (stormOff() || da >= W) return;
  if (!da) { F.t = st.t; F.x = x0; F.y = y0; } F.R = W;
  const q0 = Math.max(.02, (da / W) ** 2), K = (W / 1000) ** 2; // più territorio, più gruppi: la densità non cambia
  const R = Math.random, d = day(), hrs = (st.t - BLAST_MIN) / 60, night = dayLight() < .5, foes = DF().foes;
  const near = t => F.list.filter(g => g.type === t && Math.hypot(g.x - x0, g.y - y0) < W).length, cps = cpIntorno(x0, y0, W + 300, cpAvoid(), st.mods, cpPeriod()).filter(cpActive);
  for (let i = 0, n = Math.round(22 * K * (1 - (da / W) ** 2)); i < n; i++) {
    const a = R() * 6.283, r = Math.sqrt(q0 + R() * (.96 - q0)) * W, x = Math.floor(x0 + Math.cos(a) * r), y = Math.floor(y0 + Math.sin(a) * r);
    const cls = getLot(Math.floor(x / L), Math.floor(y / L), st.mods).cls, urban = cls === 50, field = cls === 30 || cls === 40, wild = cls === 10 || cls === 20;
    const gq = genteA(x, y), sel = R() < .4 * (1 - gq) ? selvatico(elevAt(x * TILE, y * TILE), cls, night, R) : null, tier = tierAt(x, y), T = BANDIT_TIER[tier], pick = [ // [tipo, probabilità, quanti gruppi al massimo, quanti sono, il resto]
      ['bandito', tier ? (.04 + .02 * tier) * (urban ? 1.5 : 1) * foes * gq : 0, tier, () => T.size[0] + (R() * (T.size[1] - T.size[0] + 1) | 0), () => bandExtra(tier, x, y)],
      ['lupo', d < 1 ? 0 : Math.min(.16, .02 + d * .012) * (wild ? 1.5 : urban ? .3 : 1) * (night ? 1.4 : .7) * foes, 2, () => 1 + (R() * 4 | 0), () => ({})],
      ['orso', d < 3 || cls !== 10 ? 0 : .05 * foes, 1, () => 1, () => ({})],
      [sel?.[0], sel ? 1 : 0, 3, () => sel[1], () => sel[2]],
      ['branco', hrs < 48 ? 0 : .06 * foes * gq, 2, () => 3 + (R() * 3 | 0), () => ({})],
      ['cane', urban || field ? .1 * gq : 0, 3, () => 1, () => hrs < 48 ? { aggr: 0, lost: true, ov: { n: 'Cane smarrito', p: 'cani smarriti', flee: 1 } } : { aggr: Math.min(.85, .1 + (hrs - 48) / 24 * .07 + R() * .2) }],
      ['cavallo', field && d >= 1 ? .12 * gq : 0, 2, () => 1 + (R() * 3 | 0), () => ({})],
      [['mucca', 'capra'][R() * 2 | 0], field && d >= 1 ? .1 * gq : 0, 1, () => 1 + (R() * 3 | 0), () => ({})],
      ['civile', cps.some(c => Math.hypot(c.x - x, c.y - y) < 300) ? 0 : (urban ? .16 : .07) * (night ? .3 : 1) * Math.max(.03, gq), gq ? 3 : 1, () => 1, () => ({})],
    ];
    const g = pick.find(([t, p, max]) => R() < p && near(t) < Math.round(max * K)); if (!g) continue;
    const [type, , , cnt, ext] = g; let sp = null;
    for (let k = 0; k < 40 && !sp; k++) { const X = x + (R() - .5) * 60 | 0, Y = y + (R() - .5) * 60 | 0; if (farOk(X, Y, type)) sp = [X, Y]; }
    if (!sp || Math.hypot(sp[0] - gx(), sp[1] - gy()) < FAR_SPAWN + 20) continue; // vicino a te ci sono già quelli veri
    const w = { id: ++F.id, type, n: cnt(), extra: ext(), x: sp[0] + .5, y: sp[1] + .5, dir: R() * 6.283, t: st.t };
    if (type === 'civile' && !gq) w.raro = 1;
    if (type === 'civile') w.ps = [makePerson(R, night ? 'disperato' : ['onesto', 'diffidente', 'disperato'][R() * 3 | 0], d)];
    F.list.push(w);
  }
}
const farOk = (x, y, type) => { if (!walkable(x, y) || buildingAt(x, y, st.mods)) return false; const g = tileAt(x, y, st.mods).g; return type !== 'civile' || g === G.ROAD || g === G.WALK || g === G.DIRT; };
function farPrune() { if (st.far) st.far.list = stormOff() ? [] : st.far.list.filter(g => st.t - g.t < FAR_LIFE && (bino || st.drone || g.raro || g.type !== 'bandito' && g.type !== 'civile' || genteA(g.x, g.y) > 0)); } // in montagna restano solo gli animali; ma nessuno sparisce mentre guardi
let farT = 0;
function farStep(dt) {
  if (!st.far?.list.length || (farT += dt) < 1) return; farT = 0; farPrune();
  st.far.list = st.far.list.filter(g => {
    if (!isPocket(st.x) && Math.hypot(g.x - st.x, g.y - st.y) < FAR_SPAWN) { // ci sei arrivato: eccoli
      const n0 = npcs.length; if (g.ps) spawnStreet(g.ps, Math.floor(g.x), Math.floor(g.y)); else spawnGroup(g.type, g.x, g.y, g.n, Math.random, g.extra).forEach((n, i) => { if (g.guns) n.gun = g.guns[i]; }); // le armi che gli hai già visto col binocolo
      const m = st.scout?.live.find(o => o.id === 'f' + g.id); if (m && npcs[n0]) m.id = 'n' + npcs[n0].group;
      const v = st.visti?.find(o => o.id === 'f' + g.id); if (v && npcs[n0]) v.id = 'n' + npcs[n0].group;
      return false;
    }
    for (let k = 0; k < 4; k++) { const v = NPC_DEF[g.type].dom ? .3 : 1, x = g.x + Math.cos(g.dir) * v, y = g.y + Math.sin(g.dir) * v; if (farOk(Math.floor(x), Math.floor(y), g.type)) { g.x = x; g.y = y; g.dir += (Math.random() - .5) * .4; break; } g.dir = Math.random() * 6.283; }
    return true;
  });
}
// secondo pannello a casa: la roba utile e quella accumulata per gioco negli anni
function homeGearPanel() {
  openModal('La tua roba', `<p>Ti siedi un momento sul gradino della cucina. Poi ti guardi intorno, e cominci a ragionare.</p>
    <p>In casa ci sono cose utili di tutti i giorni: i vestiti pesanti, gli scarponi, una torcia, lo zaino. E poi c'è l'altra roba. Quella che per anni hai comprato quasi per scherzo, la sera, dopo aver guardato un video di bushcraft di troppo: il machete, i tomahawk, la pala pieghevole, il sacco a pelo da spedizione, il fornelletto a legna, il paracord. In famiglia ti prendevano in giro. Sta quasi tutta nel ripostiglio al piano terra, chiuso a chiave.</p>
    <p>Adesso non ride più nessuno. Provi a ricordare dove tenevi tutto:</p>${homeMemory()}
    <p class="need">Ogni mobile va rovistato al buio e costa minuti. Fuori ci sono posti di blocco di carabinieri e polizia: non farti vedere. Peso e spazio nello zaino contano: con lo zaino porti comodo 26 kg, fino a 40 a fatica, e per un tratto breve anche 60. Quello che indossi e le munizioni non contano.</p>`);
}
// terzo pannello: trovata la roba, prima di uscire ti viene in mente il maneggio
const DIR8 = ['est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest', 'nord', 'nord-est'];
function stablePanel() {
  st.stableTold = true;
  const [hx, hy] = st.homeAt, m = realBldsOf('maneggio').map(b => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]).sort((a, b) => Math.hypot(a[0] - hx, a[1] - hy) - Math.hypot(b[0] - hx, b[1] - hy))[0];
  if (!m || Math.hypot(m[0] - hx, m[1] - hy) > 1500) return;
  st.stableAt = m;
  const d = Math.hypot(m[0] - hx, m[1] - hy), dir = DIR8[Math.round(((Math.atan2(m[1] - hy, m[0] - hx) + 6.283) % 6.283) / 0.785) % 8];
  save();
  openModal('Il maneggio', `<p>Prima di uscire ti fermi sulla porta, con lo zaino in spalla. I paesi sono lontani, e a piedi ogni chilometro costa quasi dieci minuti, con i posti di blocco sulle strade principali.</p>
    <p>Poi ti viene in mente il maneggio: ${d < 250 ? 'a un centinaio di metri da casa' : `a ${Math.round(d / 50) * 50} metri da casa`}, verso ${dir}. La scuderia con i box, il paddock, i cavalli che vedevi passare la domenica mattina. Chi li accudiva è scappato o non c'è più. Se sono ancora chiusi lì dentro, hanno fame e sete, e nessuno tornerà a prenderli.</p>
    <p>Un cavallo, adesso, è il modo più pratico e veloce per spostarti: non gli serve benzina, va dove le auto non passano al trotto va il doppio del tuo passo e al galoppo più del doppio di quando corri.</p>
    <p class="need">Un cavallo non si fida di uno sconosciuto: prima dagli da mangiare (fieno, mele, pane), poi prova a montare (V). Nella scuderia di solito c'è il fieno.</p>`);
  log(`Il maneggio è verso ${dir}, ${d < 250 ? 'a un centinaio di metri' : `a circa ${Math.round(d / 50) * 50} metri`} da casa.`, '#e8d27a');
}
// obiettivo sulla mappa: solo con una carta in mano
const hasMap = () => Object.keys(MAP_ITEMS).some(k => has(k));
function setGoal(cx, cy, n) { st.goal = { x: cx / TILE, y: cy / TILE, n }; save(); log(`Obiettivo segnato: ${n}. Segui la freccia.`, '#e8d27a'); }
// ---------- obiettivi: dove andare dopo la prima notte ----------
const dirOf = (dx, dy) => DIR8[Math.round(((Math.atan2(dy, dx) + 6.283) % 6.283) / 0.785) % 8];
const fmtDist = d => d >= 1000 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(d / 10) * 10 + ' m';
const bCenter = b => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
function nearestBld(kinds, from = [gx(), gy()], f = () => true) {
  let best = null; for (const k of kinds) for (const b of realBldsOf(k)) { if (!f(b)) continue; const c = bCenter(b), d = Math.hypot(c[0] - from[0], c[1] - from[1]); if (!best || d < best[1]) best = [c, d, b]; }
  return best;
}
let northCache = null;
function northGoal() { // le montagne a nord: il primo punto sopra i 1200 m andando verso nord
  const kx = gx() * TILE, ky = gy() * TILE;
  if (northCache && Math.hypot(northCache.kx - kx, northCache.ky - ky) < 2) return northCache.g;
  let g = null;
  for (let d = 2; d <= 200 && !g; d += 2) for (const ox of [0, -4, 4, -8, 8]) { const z = elevAt(kx + ox, ky - d); if (z > 1200) { g = [(kx + ox) / TILE, (ky - d) / TILE, Math.round(z / 50) * 50]; break; } }
  northCache = { kx, ky, g }; return g;
}
// Armerie e caserme si segnano sulle carte solo quando le scopri: passandoci vicino, col binocolo o col drone
const ARMI = {
  armeria: ['Un\'armeria', 'Archi, balestre, fucili, pistole, munizioni, giubbotti antiproiettile. È chiusa a chiave: porta qualcosa per scassinare o sfondare.'],
  carabinieri: ['Caserma dei Carabinieri', 'Negli armadi blindati pistole, munizioni, giubbotti ed elmetti; negli uffici, carte della zona. Di solito è chiusa a chiave: porta qualcosa per scassinare o sfondare.'],
};
function armiVicine(R) { // [tipo, edificio] entro R metri, nella mappa vera o in quella generata
  const x = gx(), y = gy(), out = [];
  const add2 = b => { if (ARMI[b.kind] && Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)) <= R) out.push(b); };
  realBldsIn(x - R, y - R, x + R, y + R).forEach(add2);
  for (let ly = Math.floor((y - R) / L); ly <= Math.floor((y + R) / L); ly++) for (let lx = Math.floor((x - R) / L); lx <= Math.floor((x + R) / L); lx++) if (!realCovers(lx, ly) && ARMI[lotKind(lx, ly)]) getLot(lx, ly, st.mods).blds.forEach(add2);
  return out;
}
function armiScopri(k, x, y, b) {
  if (!ARMI[k]) return;
  b ||= realBldsIn(x - 40, y - 40, x + 40, y + 40).find(q => q.kind === k) || getLot(Math.floor(x / L), Math.floor(y / L), st.mods).blds.find(q => q.kind === k); if (!b) return;
  if (k === 'armeria' && b.real && !b.scelta) return; // quella vicino a casa la conosci già
  const V = st.armiViste ||= []; if (V.some(a => a.k === k && a.x0 === b.x0 && a.y0 === b.y0)) return;
  const [cx, cy] = bCenter(b); V.push({ k, x0: b.x0, y0: b.y0, x: cx, y: cy }); sting('discover'); log(`${k === 'armeria' ? 'Un\'armeria' : 'Una caserma dei Carabinieri'}, ${scoutWhere({ x: cx, y: cy })}: ora è segnata sulla mappa (M) e fra gli obiettivi (L).`, '#e8d27a');
}
function armiStep() { // dentro, il posto in cui sei; fuori, quello che vedi passando
  const b = isPocket(st.x) && buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods);
  for (const l of st.capt?.luoghi || []) if (!l.visto && Math.hypot(l.x - gx(), l.y - gy()) < 35) l.visto = 1;
  for (const q of b ? [outer(b)] : armiVicine(dayLight() >= .5 ? 45 : 20)) armiScopri(q.kind, 0, 0, q);
}
// edifici in cui hai già messo mano: non cambiano mestiere
function armiPezzo(key) {
  const giu = new Set(), fuori = []; for (const o of [st.mods, st.cont, st.structs]) for (const k of Object.keys(o || {})) { const [x, y] = k.replace(/^car/, '').split(',').map(Number); if (isPocket(x)) giu.add(pocketCorner(x, y).slice(0, 2).join()); else fuori.push([x, y]); }
  const [hx, hy] = st.homeAt || homeTile();
  const usato = (b, kind) => giu.has(b.x0 + ',' + b.y0) || !!st.people?.[homeKey(b)] || Math.hypot(b.x0 - hx, b.y0 - hy) < (kind === 'armeria' && !WORLD ? 2500 : 150) || fuori.some(([x, y]) => x >= b.x0 - 2 && x <= b.x1 + 2 && y >= b.y0 - 2 && y <= b.y1 + 2);
  (st.armi ||= {})[key] = armaPezzo(key, usato, st.armi[key]);
}
function goalsList() {
  const G2 = [], add2 = (id, n, why, p) => { if (p) G2.push({ id, n, why, x: p[0], y: p[1] }); };
  if (st.homeAt) add2('casa', 'Casa', 'La tua casa: le tue cose, un tetto che conosci.', st.homeAt);
  for (const [k, h] of Object.entries(st.casette || {})) add2('al' + k, 'Il rifugio sull\'albero', `${misura(h).w} metri per ${misura(h).h}, fra i rami. Lassù non ti raggiunge nessuno.`, [h.x + .5, h.y + .5]);
  { const [x, y] = toKm(LECCO[1], LECCO[0]), mio = barges().find(b => b.moor) || barges().find(b => b.vis), on = !!mio; if (Math.hypot(x / TILE - gx(), y / TILE - gy()) < 6e4) add2('barconi', mio?.moor ? `Il tuo barcone «${mio.name}»` : 'I barconi sul lungolago di Lecco', on ? 'La tua casa galleggiante, lontana da tutti.' : 'Te li ricordi: barche enormi, ormeggiate al largo del lungolago. Un letto, una stufa, un motore diesel, e l\'acqua tutt\'intorno. Ci si arriva a nuoto, in kayak o con un\'altra barca: lascia gli animali a riva, con acqua e fieno, e torna a prenderli.', mio ? [mio.x, mio.y] : [x / TILE, y / TILE]); }
  const ky = !barges().some(b => b.vis) && [0, 1].map(i => boatOf('kayak_riva' + i)).filter(b => b && !b.gone && b.id !== st.boat).sort((a, b) => distTo(a.x, a.y) - distTo(b.x, b.y))[0];
  if (ky) add2('kayak', 'Un kayak tirato in secco', 'Sulla riva, con la sua pagaia: per arrivare ai barconi senza nuotare. Poi lo issi a bordo.', [ky.x, ky.y]);
  gruppiLasciati().forEach((g, i) => add2(i ? 'animali:' + i : 'animali', `I tuoi animali: ${nomi(g.map(([r]) => r))}`, `Ti aspettano dove li hai lasciati. ${campoTxt(g)}`, petAt(g[0][0], g[0][1])));
  if (distIsola(gx(), gy()) < 6e4) { const c = centro(), k = st.isola ? Object.keys(st.isola.up).length : 0; add2('isola', k ? 'La tua casa sull\'isola' : 'L\'isola di Pescarenico', k ? `${k} lavori fatti su ${Object.keys(OPERE).length}. Intorno, solo acqua.` : 'Un\'isola privata nell\'Adda, appena sotto Lecco: una casa abbandonata, un giardino di alberi enormi, nessun ponte. Rimessa a posto sarebbe la base più sicura che ci sia. Ci si arriva solo dall\'acqua: la riva di Pescarenico è a cinquanta metri.', [c[0], c[1]]); }
  const m = st.stableAt || nearestBld(['maneggio'])?.[0];
  if (m) add2('maneggio', 'Il maneggio', st.horse || st.parkedHorse ? 'Fieno, biada e l\'abbeveratoio per il cavallo.' : 'I cavalli chiusi nei box: un cavallo è il modo più veloce per spostarti. Nella selleria ci sono selle e borse.', m);
  const ar = nearestBld(['armeria'], undefined, b => !b.scelta)?.[2]; // solo nelle partite che partono da Casatenovo
  if (ar) { const open = innerOf(ar, st.mods)?.stock?.armadio.some(k => st.cont[k]); add2('armeria', 'L\'armeria', open ? 'Ci sei già stato: quello che hai lasciato è ancora lì.' : 'Archi, balestre, fucili, pistole, munizioni, giubbotti antiproiettile. Sarà chiusa a chiave, e le armi da fuoco le tenevano nella stanza blindata sul retro: porta qualcosa per scassinare o sfondare.', bCenter(ar)); }
  for (const a of (st.armiViste || []).map(a => [Math.hypot(a.x - gx(), a.y - gy()), a]).sort((p, q) => p[0] - q[0]).slice(0, 8).map(p => p[1])) {
    const [n, why] = ARMI[a.k], paese = namesAt(a.x * TILE, a.y * TILE) && nearestTown(a.x * TILE, a.y * TILE, 3), visto = Object.keys(st.cont).some(k => { const [x, y] = k.split(',').map(Number), c = isPocket(x) && pocketCorner(x, y); return c && c[0] === a.x0 && c[1] === a.y0; });
    add2(`armi:${a.k}:${a.x0},${a.y0}`, n + (paese ? ` (${paese})` : ''), visto ? 'Ci sei già stato: quello che hai lasciato è ancora lì.' : why, [a.x, a.y]); }
  const ng = northGoal();
  if (has('guida_rifugi')) { const v = rifBest(); add2('rifugio', `${v.r.n} (${v.z} m)`, `Dalla guida, il ${v.r.biv ? 'bivacco' : 'rifugio'} più comodo da raggiungere da qui: circa ${v.h < 10 ? fmtH(v.h) : Math.round(v.h) + ' h'} a piedi. Gli altri sono nella guida.`, [v.r.x, v.r.y]); G2[G2.length - 1].rif = v.r.id; }
  else if (ng) add2('nord', `Un rifugio isolato in montagna (${ng[2]} m)`, `Un posto tranquillo e nascosto, lontano dalle radiazioni e dai controlli, dove sistemarti e prepararti.${st.fam >= 2 ? ' Ed è la direzione giusta: anche la tua famiglia è andata a nord.' : ''} Strada lunga: servono scorte. Con una guida ai rifugi sapresti dove andare di preciso.`, ng);
  if (st.fam >= 3 || st.centro || st.centroSeen) { const c = centroAt(); if (c) add2('centro', `Il centro di accoglienza (${st.centro ? 'già visitato' : 'in collina'})`, st.centro ? 'Il capannone vuoto e l\'equipaggiamento abbandonato dall\'esercito. Da qui i pullman sono ripartiti verso nord.' : 'Dove hanno portato la gente dei paesi, sorvegliato dall\'esercito. Ci sono i registri con i nomi. Forse ci sono ancora agenti: avvicinati di notte, di nascosto.', c); }
  if ((st.fam >= 4 || st.centro) && !st.bunker1) add2('confine', 'Le montagne sopra Sondrio, verso il confine', st.radioMil?.ok.bunker ? 'Il bunker è dove la strada finisce: un piazzale sgombro dalla neve, una parete di roccia, le telecamere. L\'hai sentito alla radio militare. Avvicinati piano, con le mani in vista.' : 'Da qualche parte lassù c\'è il bunker dove hanno portato la tua famiglia. Il posto esatto ancora non lo sai: prima trova un rifugio, preparati bene e raccogli altre notizie.', bunkerZone());
  for (const l of st.capt?.luoghi || []) if (!(l.fine < day()) && !G2.some(q => Math.hypot(q.x - l.x, q.y - l.y) < 2)) { const b = l.banda && st.bande?.[l.banda]; add2('capt:' + l.id, l.n, b?.nota && !b.sciolta ? 'Lo dicevano alla radio. Adesso sai che lì comanda una banda: era un\'esca.' : l.visto ? 'Ne parlavano alla radio. Ci sei già stato.' : l.why, [l.x, l.y]); if (l.rif) G2[G2.length - 1].rif = l.rif; }
  if (staffLeft() && !st.radioMil && (st.capt?.ok.staffetta || st.diary?.some(x => x.txt === NEWS_RADIO))) add2('staffetta', 'Il soldato sulla provinciale', 'Dicono che abbia ancora la radio in spalla, e che si senta parlare. Con quella puoi ascoltare i militari, e capire dove portano la gente.', st.staff);
  if (st.fam >= 1) { const c = nearestBld(['chiesa']); if (c) add2('piazza', 'La piazza della chiesa', 'Dove caricavano la gente sui pullman. Qualcuno potrebbe aver visto qualcosa, o aver lasciato un segno.', c[0]); }
  if (st.fam >= 2) { const n2 = staffLeft() ? st.staff : northRoad(); if (n2) add2('provinciale', 'La provinciale verso nord', 'La strada che hanno preso i pullman, con la camionetta davanti. ' + (crollo() ? 'Occhio alle bande.' : 'Occhio ai posti di blocco.'), n2); }
  const hid = nearestBld(['cascina', 'fienile'], [gx(), gy()], b => Math.hypot(bCenter(b)[0] - gx(), bCenter(b)[1] - gy()) > 150);
  if (hid) add2('cascina', 'Una cascina fuori mano', 'Lontana dalle strade principali: un posto dove nasconderti, dormire e accendere un fuoco senza farti vedere.', hid[0]);
  for (const [k, n, why] of [['ferramenta', 'La ferramenta', 'Attrezzi, corde, teli, batterie.'], ['bar', 'Il bar', 'Bottiglie, scatolette, qualcosa da mangiare.'], ['officina', 'L\'officina', 'Attrezzi, benzina, pezzi di ricambio.']]) { const b = nearestBld([k]); if (b) add2(k, n, why, b[0]); }
  return G2;
}
// il tempo stringe: ogni mattina un motivo in più per partire verso nord
const PRESS = ['Stanotte ha gelato: le pozzanghere di cenere sono croste dure. E siamo solo all\'inizio dell\'inverno.',
  'Dalla provinciale, all\'alba, un rumore di motori: più camionette di ieri. I controlli si stanno infittendo.',
  'La cenere non smette di cadere. Ogni giorno in pianura è una dose in più: in montagna l\'aria dovrebbe essere pulita.',
  'Le case intorno sono sempre più vuote: chi poteva è già andato via, e quello che resta da trovare è sempre meno.',
  'Restare qui non è una scelta: è solo aspettare. A nord ci sono un rifugio, l\'aria pulita e la tua famiglia.'];
function centroAt() { // il centro di accoglienza: sulle prime colline a nord di casa
  if (st.centroAt) return st.centroAt;
  const [hx, hy] = st.homeAt || [gx(), gy()], kx = hx * TILE, ky = hy * TILE;
  for (let d = 9; d <= 60; d += 1) for (const ox of [0, -2, 2, -4, 4, -6, 6]) { const z = elevAt(kx + ox, ky - d); if (z > 330 && z < 800) return (st.centroAt = [(kx + ox) / TILE, (ky - d) / TILE]); }
  return null;
}
const bunkerZone = () => { const [x, y] = toKm(9.86, 46.30); return [x / TILE, y / TILE]; }; // le montagne sopra Sondrio, vicino al confine svizzero
function bunkerVisit() { // il bunker sopra Sondrio: c'è, ma loro non ci sono più
  st.bunker1 = true; if (st.goal && Math.hypot(st.goal.x - bunkerZone()[0], st.goal.y - bunkerZone()[1]) < 2000) st.goal = null; save(); sting('discover');
  diaryAdd('famiglia', 'Al bunker sopra Sondrio c\'erano. Sono rimasti qualche settimana, poi una parte delle famiglie è stata trasferita di nuovo, di notte, su dei mezzi senza insegne. Dove, nessuno lo dice: forse in uno dei bunker privati.', 'una sentinella del bunker');
  openModal('Il bunker', `<p>Lo trovi dove la strada finisce, in fondo alla valle: una porta d'acciaio nella roccia, un piazzale sgombro dalla neve, le telecamere sopra l'ingresso. Il bunker esiste davvero.</p>
    <p>Una sentinella ti lascia avvicinare con le mani alzate. Ascolta il tuo nome, controlla un elenco su una cartellina, scuote la testa. Sì, c'erano: una donna con dei ragazzi, i nomi sono quelli. Ma non sono più qui. Qualche settimana fa, di notte, una parte delle famiglie è stata caricata su dei mezzi senza insegne e portata via. Dove, non lo sa, o non lo può dire.</p>
    <p>«Ce ne sono tanti di posti come questo», dice soltanto. «Non tutti dello Stato.»</p>
    <p class="need">La pista continua: chiedi ai sopravvissuti, ascolta la radio, cerca chi sa qualcosa dei bunker privati. Il viaggio non è finito.</p>`);
  log('Erano qui, ma li hanno trasferiti di nuovo. La pista continua.', '#e8d27a');
}
// Il posto esatto si decide avvicinandosi, quando la mappa reale lì attorno è arrivata: il lotto più vicino al punto indicato
// senza case, strade né acqua, non troppo ripido, e dove non hai lasciato niente di tuo.
let centroT = 0;
function roadCross(x0, y0, x1, y1) { // una strada o un sentiero vero passa per questo rettangolo?
  for (const [, , p] of realRoadsIn(x0, y0, x1, y1)) for (let k = 1; k < p.length; k++) {
    const [ax, ay] = p[k - 1], [bx, by] = p[k], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 3) || 1;
    if (Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1 || Math.max(ay, by) < y0 || Math.min(ay, by) > y1) continue;
    for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return true; }
  }
  return false;
}
function centroSite(dt) {
  if (st.centroLot || !st.centroAt || isPocket(st.x) || (centroT -= dt) > 0) return; centroT = .5;
  const [cx, cy] = st.centroAt, d = Math.hypot(cx - gx(), cy - gy()); if (d > 700) return;
  const lx0 = Math.floor(cx / L), ly0 = Math.floor(cy / L), R = 14;
  if (d > 200 && [[0, 0], [-R, -R], [R, -R], [-R, R], [R, R]].some(([a, b]) => !realCovers(lx0 + a, ly0 + b))) return; // aspetta la mappa vera; se non arriva, si fa con quella che c'è
  const mine = new Set([...Object.keys(st.mods), ...Object.keys(st.cont), ...Object.keys(st.structs)].map(k => { const [x, y] = k.replace(/^car/, '').split(',').map(Number); return Math.floor(x / L) + ',' + Math.floor(y / L); }));
  const cand = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) cand.push([Math.hypot(i, j), lx0 + i, ly0 + j]);
  cand.sort((a, b) => a[0] - b[0]);
  let best = null;
  for (const [far, lx, ly] of cand) {
    if (best && far >= best[0]) break;
    const x = lx * L, y = ly * L, x1 = x + L - 1, y1 = y + L - 1;
    if (mine.has(lx + ',' + ly) || Math.abs(x + 15 - gx()) < 22 && Math.abs(y + 15 - gy()) < 22) continue;
    // prima i controlli leggeri sui dati della mappa, poi (di rado) si genera il lotto
    if (realCovers(lx, ly) && (realBldsIn(x, y, x1, y1).length || roadCross(x - 4, y - 4, x1 + 5, y1 + 5))) continue;
    const [sx, sy] = slopeAt((x + 15) * TILE, (y + 15) * TILE), score = far + Math.max(0, Math.hypot(sx, sy) - .15) * 60; if (best && score >= best[0]) continue;
    const lot = getLot(lx, ly, st.mods); if (lot.blds.length || lot.g.some(g => g === G.ROAD || g === G.WATER || g === G.SEA || g === G.WALK)) continue;
    best = [score, lx, ly];
  }
  if (!best) { centroT = 10; return; }
  st.centroLot = [best[1], best[2]]; const old = st.centroAt; st.centroAt = [best[1] * L + 15, best[2] * L + 20];
  if (st.goal && Math.hypot(st.goal.x - old[0], st.goal.y - old[1]) < 2) { st.goal.x = st.centroAt[0]; st.goal.y = st.centroAt[1]; }
  setSite(st.centroLot); env = null; save();
}
function centroArrive() { // la prima volta che lo vedi da vicino
  st.centroSeen = true; save(); sting('discover');
  openModal('Il centro di accoglienza', `<p>Il capannone è lì, sulla collina, ${st.centro ? 'dove avevi trovato i registri' : 'come te l\'avevano descritto'}. Il piazzale è vuoto: le tende afflosciate sotto la cenere, le transenne rovesciate. Chi c'era se n'è andato da giorni.</p>
    <p>E se n'è andato in fretta. L'esercito ha lasciato qui metà della sua roba: due camion col cassone ancora carico, casse militari accatastate accanto alle tende, sacchi di sabbia attorno a un posto di guardia dove non c'è più nessuno.</p>
    <p class="need">${st.centro ? '' : 'I registri, se ci sono, saranno dentro il capannone. '}Fruga casse e camion. In fondo al capannone i militari avevano il loro deposito: sarà chiuso a chiave, porta qualcosa per scassinare o sfondare.</p>`);
  log('Il centro di accoglienza: abbandonato, con l\'equipaggiamento dell\'esercito ancora qui.', '#e8d27a');
}
function centroVisit() {
  st.centro = true; save(); sting('discover');
  const add3 = i => { if ((st.fam || 0) <= i) { diaryAdd('famiglia', FAMILY[i], 'i registri del centro di accoglienza'); st.fam = i + 1; } };
  add3(2); add3(3);
  openModal('I registri', `<p>Dentro fa freddo e c'è odore di disinfettante. File di brande sfatte, una scarpa da bambino, una lavagna con i turni della mensa. Nessuno.</p>
    <p>Su un tavolo accanto all'ingresso, in uno scatolone, trovi i registri. Pagine e pagine di nomi scritti in fretta, paese per paese. Scorri con il dito finché li trovi: i loro nomi, uno sotto l'altro, con la tua via. Accanto, a penna, una parola sola: <strong>«trasferiti»</strong>, e una sigla con una freccia verso nord.</p>
    <p>Su un foglio appeso al muro, un elenco di pullman e un'indicazione: Sondrio, poi su verso il confine, struttura protetta. Il bunker esiste davvero. Non sai ancora dove sia di preciso, ma adesso sai da che parte andare.</p>
    <p class="need">La strada verso il confine è lunga, in salita e piena di controlli. Prima trovati un rifugio tranquillo in montagna, fai scorte e raccogli altre notizie. Nuovo obiettivo disponibile (L): le montagne sopra Sondrio.</p>`);
  log('I registri: i tuoi sono stati trasferiti a nord, sulle montagne sopra Sondrio, vicino al confine con la Svizzera.', '#e8d27a');
}
function northRoad() { const md = realMapData(); if (!md) return null; let best = null; for (const r of md.roads) { if (r[0] !== 'tertiary') continue; for (const p of r[2]) if (p[1] < gy() - 300) { const d = Math.hypot(p[0] - gx(), p[1] - gy()); if (!best || d < best[1]) best = [p, d]; } } return best?.[0] || null; }
function goalGo(g) { // da adesso si va lì
  if (g.rif) return rifGoal(rifById(g.rif));
  st.route = []; st.goal = { x: g.x, y: g.y, n: g.n }; save(); log(`Obiettivo: ${g.n}, ${fmtDist(Math.hypot(g.x - gx(), g.y - gy()))} verso ${dirOf(g.x - gx(), g.y - gy())}. Segui la freccia.`, '#e8d27a');
}
// Le mete da segnare sulle carte, dalla più vicina, e l'obiettivo di adesso (all'inizio è sempre casa, come per la freccia)
function meteCarta() {
  const vesti = m => { const d = Math.hypot(m.x - gx(), m.y - gy()); return { ...m, ic: iconaDi(m.id), col: coloreDi(m.id), km: d / 1000, dist: `${fmtDist(d)} verso ${dirOf(m.x - gx(), m.y - gy())}` }; };
  const mete = goalsList().map(vesti).sort((a, b) => a.km - b.km);
  const g = st.homeAt && !st.home ? { x: st.homeAt[0], y: st.homeAt[1] } : st.goal; if (!g) return { mete, goal: null };
  let goal = mete.find(m => Math.hypot(m.x - g.x, m.y - g.y) < 2);
  if (!goal) { goal = vesti({ id: g.rif ? 'rifugio' : g.wp !== undefined ? 'tappa' : 'punto', n: g.n, why: '', x: g.x, y: g.y }); if (g.wp !== undefined) goal.num = g.wp + 1; }
  goal.fisso = !st.home && !!st.homeAt; return { mete, goal };
}
function openGoals(first) {
  const L2 = goalsList();
  let html = first ? `<p>Fuori è un mattino grigio, la cenere scende ancora piano. Ti fermi sulla soglia e provi a mettere in fila i pensieri.</p>
    <p>Hai mille dubbi, ma alcune cose sono chiare: devi <strong>sopravvivere</strong>, con quello che hai e quello che trovi. Devi <strong>farti vedere il meno possibile</strong>, soprattutto da carabinieri e polizia. Devi <strong>capire dove hanno portato la tua famiglia</strong>, chiedendo a chi è rimasto. E devi <strong>andartene verso nord, verso le montagne</strong>, dove le radiazioni non dovrebbero essere arrivate: trovare un rifugio tranquillo e isolato dove sistemarti, raccogliere notizie e, quando sarai pronto e ben attrezzato, andare a cercarli.</p>` : '';
  html += `<p class="need">Scegli dove andare: una freccia ti indicherà la direzione. Puoi cambiare obiettivo quando vuoi (L).${has('bussola') || has('bussola_or') ? '' : ' Senza bussola ti orienti a occhio, sui campanili e sulle strade.'}</p><div class="list">`;
  html += L2.map((g, i) => { const d = Math.hypot(g.x - gx(), g.y - gy()), cur = st.goal && Math.hypot(st.goal.x - g.x, st.goal.y - g.y) < 2;
    return `<div class="it"><div>${esc(g.n)}${cur ? ' <strong style="color:#e8d27a">· obiettivo attuale</strong>' : ''}<small>${fmtDist(d)} verso ${dirOf(g.x - gx(), g.y - gy())} · ${esc(g.why)}</small></div><div class="row"><button data-g="${i}" ${cur ? 'disabled' : ''}>Vai qui</button></div></div>`; }).join('') || '<p class="k">Non ti viene in mente nessun posto.</p>';
  html += `</div><div class="row" style="margin-top:10px">${rifBtn('gRif')}${st.goal ? `<button id="gNone">Togli l'obiettivo (${esc(st.goal.n)})</button>` : ''}<button id="gClose">Chiudi</button></div>`;
  openModal(first ? 'E adesso?' : 'Obiettivi', html, b => {
    b.querySelectorAll('[data-g]').forEach(x => x.onclick = () => { goalGo(L2[+x.dataset.g]); closeModal(); });
    const gr = b.querySelector('#gRif'); if (gr) gr.onclick = openRifugi;
    const gn = b.querySelector('#gNone'); if (gn) gn.onclick = () => { st.goal = null; st.route = []; openGoals(); };
    b.querySelector('#gClose').onclick = () => closeModal();
  });
}
// ---------- la carta della zona: strade, sentieri, case, fossi. Con la bussola sai anche dove guardi ----------
// la parte della storia legata a casa: dal tuo arrivo fino a quando esci dopo la prima notte
const homeChapter = () => !!(st.home && st.homeStash && !st.goalsTold && day() <= 1);
const hasDetailMap = () => has('carta_topografica') || has('cartina_sentieri');
const hasCompass = () => has('bussola') || has('bussola_or');
const ZONE_AREA = { farmland: '#cfc79a', grass: '#b5c99a', meadow: '#b5c99a', garden: '#c2d0a2', park: '#a9c48e', residential: '#d8d0c4', industrial: '#c9c3cc', farmyard: '#d2c4a4', orchard: '#a8c48a', cemetery: '#b9c2ae', pitch: '#a9c995', school: '#dcc9b8', kindergarten: '#dcc9b8', plaza: '#ddd6cc' };
const ZONE_ROAD = { tertiary: ['#f0b95a', 4.5], secondary: ['#f0b95a', 5], primary: ['#e39a50', 5.5], residential: ['#ffffff', 2.6], unclassified: ['#ffffff', 2.6], unknown: ['#f4f0e8', 2], service: ['#f4f0e8', 1.6], track: ['#94784f', 1.6, [5, 3]], path: ['#b0563c', 1.4, [3, 3]], footway: ['#b0563c', 1.2, [2, 3]], cycleway: ['#8a4fa0', 1.2, [4, 3]], living_street: ['#ffffff', 2.4], pedestrian: ['#f4f0e8', 1.8], bridleway: ['#8a6a40', 1.4, [3, 3]], trunk: ['#e39a50', 5.5], motorway: ['#d9783c', 6.5], steps: ['#b0563c', 1.2, [1, 2]], rail: ['#555', 2, [8, 4]] };
const ZONE_LABEL = { isola: 'La casa sull\'isola', maneggio: 'Maneggio', chiesa: 'Chiesa', bar: 'Bar', scuola: 'Scuola', ferramenta: 'Ferramenta', officina: 'Officina', vivaio: 'Vivaio' };
let zone = null, zoneRoute = false, zoneHover = null; // zone: { x, y: centro (m), R: mezzo lato visibile (m), sel, W, H, mete, goal, hit, base }
const hasOrient = () => has('bussola_or');
// fattore del terreno per il passo a piedi fuori strada (ESA WorldCover)
const TERRAIN_K = { 10: [0.7, 'bosco'], 20: [0.75, 'arbusti'], 30: [0.9, 'prati'], 40: [0.85, 'campi'], 50: [1, 'abitato'], 60: [0.6, 'roccia'], 70: [0.45, 'neve'], 80: [0.25, 'acqua'], 90: [0.4, 'palude'], 95: [0.4, 'palude'], 100: [0.85, 'pascolo'] };
// una tappa della rotta (coordinate in metri): distanza, rotta, dislivello, quota d'arrivo, terreno prevalente e tempo stimato
function legInfo(ax, ay, bx, by) {
  const dist = Math.hypot(bx - ax, by - ay), n = Math.max(6, Math.min(120, Math.ceil(dist / 40)));
  let hrs = 0, up = 0, down = 0, z0 = elevAt(ax * TILE, ay * TILE), zmax = z0, zmin = z0; const terr = {};
  const snowK = has('ciaspole') ? 0.85 : 0.6, rideK = st.horse ? 1.5 : 1;
  for (let i = 1; i <= n; i++) {
    const f = i / n, x = (ax + (bx - ax) * f) * TILE, y = (ay + (by - ay) * f) * TILE, z = elevAt(x, y), d = dist / n / 1000, dz = z - z0;
    const tk = TERRAIN_K[landAt(x, y)] || [0.85, 'campi']; terr[tk[1]] = (terr[tk[1]] || 0) + d;
    const S = dz / (d * 1000), v = Math.max(0.5, PACE_KMH * Math.exp(-3.5 * Math.abs(S + 0.05)) / Math.exp(-0.175));
    hrs += d / (v * tk[0] * (z > snowLine - 200 ? snowK : 1) * loadSlow() * rideK);
    if (dz > 0) up += dz; else down -= dz; z0 = z; zmax = Math.max(zmax, z); zmin = Math.min(zmin, z);
  }
  const main = Object.entries(terr).sort((p, q) => q[1] - p[1]).map(e => e[0]).slice(0, 2);
  return { dist, h: hrs, up, down, z: z0, zmax, zmin, terr: main, brg: Math.round(((Math.atan2(by - ay, bx - ax) * 180 / Math.PI) + 90 + 360) % 360) };
}
const fmtH = h => { const m = Math.max(1, Math.round(h * 60 / 5) * 5); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''); };
const routePts = () => [[gx(), gy()], ...(st.route || []).map(p => [p.x, p.y])];
function routeGoal(i) { // la freccia punta alla tappa i
  const r = st.route || []; if (i >= r.length) { st.goal = null; return; }
  st.goal = { x: r[i].x, y: r[i].y, n: `Tappa ${i + 1} di ${r.length}`, wp: i };
}
const ZONE_R = [300, 16000], zoneSc = () => Math.min(zone.W, zone.H) / (2 * zone.R);
// inquadra dei punti (m), lasciando un margine per segnaposti e targhette
function zoneFit(pts) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), m = Math.min(zone.W, zone.H);
  zone.x = (x0 + x1) / 2; zone.y = (y0 + y1) / 2; zone.R = Math.max(650, Math.min(ZONE_R[1], Math.max((x1 - x0) / (zone.W - 240), (y1 - y0) / (zone.H - 170)) * m / 2));
  zone.x += 24 / zoneSc(); // i pulsanti stanno a destra
}
function openZoneMap() {
  if (!hasDetailMap()) return openSubMap();
  const orient = hasOrient(), me = () => [gx(), gy()];
  if (!orient) zoneRoute = false;
  const strada = (col, t, tratto) => `<span><svg viewBox="0 0 34 10" aria-hidden="true"><path d="M2 5h30" stroke="#5a5044" stroke-width="${tratto ? 0 : 7}"/><path d="M2 5h30" stroke="${col}" stroke-width="${tratto ? 2.5 : 4.5}" stroke-dasharray="${tratto || ''}"/></svg>${t}</span>`;
  const html = `<div class="zg"><div class="zl"><div class="zm" id="zbox"><canvas id="zmap" aria-label="Carta della zona"></canvas>
        <div class="zb"><button id="zIn" aria-label="Ingrandisci" title="Ingrandisci">+</button><button id="zOut" aria-label="Riduci" title="Riduci">−</button><button id="zMe" title="Torna dove sei tu">Tu</button></div><div id="zstato" role="status" hidden></div></div>
      <p class="need" id="zinfo"></p></div>
    <div class="zs"><div id="zcard"></div>${orient ? `<button id="zRte"></button><div id="zroute"></div>` : ''}
      <h4>Dove puoi andare</h4><div class="zlist" id="zlist"></div>
      <details class="zleg"><summary>Legenda</summary><div>
        ${strada('#f0b95a', 'Strade provinciali')}${strada('#ffffff', 'Strade comunali')}${strada('#94784f', 'Carrarecce', '6 4')}${strada('#b0563c', 'Sentieri', '3 3')}${strada('#8a4fa0', 'Ciclabili', '4 3')}${strada('#2f6ea3', 'Fossi e torrenti: si passano a nuoto o a cavallo', '30 1')}${strada('#a8784a', 'Curve di livello', '2 2')}
        ${st.scout || st.visti?.length ? '<p>Segni del drone e del binocolo: triangoli rossi i pericoli, arancio le persone, viola gli animali, verde i luoghi.</p>' : ''}
        ${orient ? '<p>Con la bussola da orienteering leggi la quota passando sulla carta. «Traccia una rotta», poi clic sui punti in ordine; clic destro su una tappa la toglie, sulla linea toglie tutta la rotta, altrove l\'ultima tappa. La freccia ti porta da una tappa all\'altra.</p>' : ''}</div></details>
      <div class="row">${rifBtn('zRif')}<button id="zHex">Mappa dell'esagono</button></div></div></div>`;
  openModal(has('carta_topografica') ? 'Carta topografica della zona' : 'Carta dei sentieri', html, b => {
    b.closest('.mbox').classList.add('carta');
    const cv2 = b.querySelector('#zmap'), box = b.querySelector('#zbox'), q = id => b.querySelector('#' + id), k = Math.min(2, devicePixelRatio || 1);
    zone = { ...meteCarta(), sel: null, W: box.clientWidth, H: box.clientHeight, x: gx(), y: gy(), R: 1000, hit: [], base: null };
    zoneHover = null;
    const aMisura = () => { zone.W = box.clientWidth; zone.H = box.clientHeight; cv2.width = zone.W * k; cv2.height = zone.H * k; zone.base = null; }; aMisura();
    const casa = () => { const g = zone.goal; if (g && g.km < 6) zoneFit([me(), [g.x, g.y]]); else { [zone.x, zone.y] = me(); zone.R = 1000; } };
    let t = 0, drag = null, pronto = false;
    const draw = (mosso) => { drawZone(cv2, k, mosso); zoneInfo(cv2); if (mosso) { clearTimeout(t); t = setTimeout(() => { if (cv2.isConnected) { drawZone(cv2, k); chiedi(); } }, 130); } else if (pronto) chiedi(); };
    const side = () => {
      const g = zone.goal, s = zone.sel && zone.sel !== g ? zone.sel : null, ore = m => fmtH(legInfo(gx(), gy(), m.x, m.y).h);
      q('zcard').innerHTML = (g ? `<div class="zc goal">${iconaSvg(g.ic, COL.goal)}<div><small>Stai andando qui</small><b>${esc(g.n)}</b><p>${g.dist}, circa ${ore(g)}</p></div><div class="row"><button id="zFit">Inquadra</button>${g.fisso ? '' : '<button id="zNo">Togli</button>'}</div></div>`
        : '<div class="zc"><p>Nessun obiettivo. Scegli una meta dall\'elenco, o fai clic in un punto della carta.</p></div>')
        + (s ? `<div class="zc sel">${iconaSvg(s.ic, s.col || COL.elenco)}<div><small>Meta scelta</small><b>${esc(s.n)}</b><p>${s.dist}, circa ${ore(s)}</p></div>${s.why ? `<p>${esc(s.why)}</p>` : ''}${g?.fisso ? '<p class="need">Prima torna a casa: le altre mete le scegli dopo.</p>' : '<div class="row"><button class="pri" id="zGo">Vai qui</button></div>'}</div>` : '');
      q('zlist').innerHTML = zone.mete.map((m, i) => `<button data-m="${i}" class="${m === g ? 'goal' : m === s ? 'on' : ''}">${iconaSvg(m.ic, m === g ? COL.goal : m.col || COL.elenco)}<span>${esc(m.n)}<small>${m.dist}${m === g ? ' · obiettivo' : ''}</small></span></button>`).join('') || '<p class="need">Non ti viene in mente nessun posto.</p>';
      if (q('zRte')) { q('zRte').textContent = zoneRoute ? 'Fine rotta' : 'Traccia una rotta'; q('zRte').classList.toggle('pri', zoneRoute); }
      if (q('zFit')) q('zFit').onclick = () => { zoneFit([me(), [g.x, g.y]]); draw(); };
      if (q('zNo')) q('zNo').onclick = () => { st.goal = null; st.route = []; save(); redraw(); };
      if (q('zGo')) q('zGo').onclick = () => { goalGo(s); zone.sel = null; redraw(); };
      b.querySelectorAll('[data-m]').forEach(x => x.onclick = () => pick(zone.mete[+x.dataset.m], true));
    };
    const redraw = () => { const s = zone.sel; Object.assign(zone, meteCarta()); zone.sel = s && (zone.mete.find(m => m.id === s.id) || s); side(); routeTable(b, redraw); draw(); };
    const pick = (m, vai) => { zone.sel = m; if (vai) { const sc = zoneSc(); if (Math.abs(m.x - zone.x) * sc > zone.W / 2 - 60 || Math.abs(m.y - zone.y) * sc > zone.H / 2 - 60) zoneFit([me(), [m.x, m.y]]); } side(); draw(); };
    const px = e => { const r = cv2.getBoundingClientRect(); return [(e.clientX - r.left) * zone.W / r.width, (e.clientY - r.top) * zone.H / r.height]; };
    const at = ([x, y]) => { const sc = zoneSc(); return [zone.x + (x - zone.W / 2) / sc, zone.y + (y - zone.H / 2) / sc]; };
    const centra = (x, y) => { const L = 20000; zone.x = Math.max(gx() - L, Math.min(gx() + L, x)); zone.y = Math.max(gy() - L, Math.min(gy() + L, y)); };
    const zoom = (f, p = [zone.W / 2, zone.H / 2]) => { const [wx, wy] = at(p); zone.R = Math.max(ZONE_R[0], Math.min(ZONE_R[1], zone.R * f)); const sc = zoneSc(); centra(wx - (p[0] - zone.W / 2) / sc, wy - (p[1] - zone.H / 2) / sc); draw(true); };
    // quello che si vede va riempito: prima i quadri a grandi linee, poi, da vicino, i pezzi con le case
    let ta = 0;
    const chiedi = () => {
      const mx = zone.W / 2 / zoneSc(), my = zone.H / 2 / zoneSc(), v = [zone.x - mx, zone.y - my, zone.x + mx, zone.y + my], Q = cartaQuadri(...v); Q.forEach(cartaFetch);
      if (zone.R <= 1800 && osmPend.size < 2) osmTiles(zone.x, zone.y, Math.max(mx, my)).filter(([a, b]) => a * OSM_TILE < v[2] && (a + 1) * OSM_TILE > v[0] && b * OSM_TILE < v[3] && (b + 1) * OSM_TILE > v[1]).forEach(([a, b]) => osmFetch(a, b));
      const manca = Q.filter(q => !cartaQ.has(q)), giu = manca.filter(cartaGiu).length, el = q('zstato'); el.hidden = !manca.length;
      el.textContent = manca.length > giu ? `Carico la carta: ${Q.length - manca.length} di ${Q.length} parti. Le zone tratteggiate arrivano fra poco.` : giu ? 'Le zone tratteggiate non sono arrivate: il server della mappa non le ha trovate. Riprovo fra un minuto.' : '';
    };
    zone.arrivo = () => { if (!cv2.isConnected || !modalOpen || ta) return; ta = setTimeout(() => { ta = 0; if (!cv2.isConnected || drag) return; zone.base = null; draw(); }, 250); };
    const giro = setInterval(() => { if (!cv2.isConnected || !modalOpen) return clearInterval(giro); chiedi(); }, 2000);
    casa(); redraw(); pronto = true; chiedi();
    const ro = new ResizeObserver(() => { if (!cv2.isConnected || !box.clientWidth) return ro.disconnect(); if (box.clientWidth !== zone.W || box.clientHeight !== zone.H) { aMisura(); draw(); } }); ro.observe(box); // la finestra cambia misura
    q('zIn').onclick = () => zoom(1 / 1.6); q('zOut').onclick = () => zoom(1.6); q('zMe').onclick = () => { [zone.x, zone.y] = me(); draw(); };
    q('zHex').onclick = () => { closeModal(); openSubMap(); };
    if (q('zRif')) q('zRif').onclick = openRifugi;
    if (q('zRte')) q('zRte').onclick = () => { zoneRoute = !zoneRoute; zone.sel = null; side(); draw(); };
    cv2.onwheel = e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1 / 1.2 : 1.2, px(e)); };
    cv2.onpointerdown = e => { if (e.button) return; cv2.setPointerCapture(e.pointerId); drag = { p: px(e), x: zone.x, y: zone.y, mosso: false }; };
    cv2.onpointermove = e => { const p = px(e);
      if (drag) { const dx = p[0] - drag.p[0], dy = p[1] - drag.p[1]; if (Math.abs(dx) + Math.abs(dy) > 5) drag.mosso = true; if (drag.mosso) { const sc = zoneSc(); centra(drag.x - dx / sc, drag.y - dy / sc); cv2.style.cursor = 'grabbing'; draw(true); } return; }
      cv2.style.cursor = !zoneRoute && metaSotto(zone.hit, ...p) ? 'pointer' : 'crosshair'; zoneHover = at(p); zoneInfo(cv2); const t = sotto(p); cv2.title = t ? `Clic destro: togli ${t[0]}` : ''; };
    cv2.onpointerup = e => { const d = drag; drag = null; cv2.style.cursor = 'crosshair'; if (!d || d.mosso) return;
      const p = px(e), m = metaSotto(zone.hit, ...p), [x, y] = at(p);
      if (zoneRoute) { st.route = st.route || []; if (st.route.length >= 12) return log('Basta tappe: dodici bastano per una giornata di cammino.'); st.route.push({ x, y }); routeGoal(0); save(); return redraw(); }
      if (m) return pick(m, true);
      const dd = Math.hypot(x - gx(), y - gy()); pick({ id: 'punto', ic: 'punto', n: 'Punto sulla carta', why: '', x, y, km: dd / 1000, dist: `${fmtDist(dd)} verso ${dirOf(x - gx(), y - gy())}` }); };
    cv2.onpointercancel = () => { drag = null; };
    cv2.onpointerleave = () => { zoneHover = null; zoneInfo(cv2); };
    // clic destro: toglie il segnaposto o la tappa che c'è lì sotto; sulla linea, tutta la rotta
    const sotto = p => {
      const sc = zoneSc(), S = ([x, y]) => [(x - zone.x) * sc + zone.W / 2, (y - zone.y) * sc + zone.H / 2], g = zone.goal, s = zone.sel, R = orient && st.route?.length ? routePts().map(S) : [];
      const linea = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + dx * t - p[0], a[1] + dy * t - p[1]) < 8; };
      const via = () => { st.goal = null; st.route = []; }, tappa = i => () => { st.route.splice(i, 1); routeGoal(0); }, m = metaSotto(zone.hit, ...p);
      const i = R.findIndex((q, n) => n && Math.hypot(q[0] - p[0], q[1] - p[1]) < 13); if (i > 0) return ['la tappa ' + i, tappa(i - 1)];
      if (m && m === g) return g.fisso ? null : g.num ? ['la tappa ' + g.num, tappa(g.num - 1)] : ['l\'obiettivo', via];
      if (m && m === s) return ['il punto scelto', () => { zone.sel = null; }]; if (m) return null;
      if (R.some((q, n) => n && linea(R[n - 1], q))) return ['tutta la rotta', via];
      if (s && s !== g && linea(S(me()), S([s.x, s.y]))) return ['il punto scelto', () => { zone.sel = null; }];
      if (g && !g.fisso && linea(S(me()), S([g.x, g.y]))) return ['l\'obiettivo', via];
      return null;
    };
    cv2.oncontextmenu = e => { e.preventDefault(); let t = sotto(px(e)); if (!t && zoneRoute && st.route?.length) t = ['', () => { st.route.pop(); routeGoal(0); }]; if (!t) return; t[1](); cv2.title = ''; save(); redraw(); };
  });
}
// la tabella delle tappe: rotta in gradi, distanza, dislivello, quota, terreno e tempo stimato
function routeTable(b, redraw) {
  const box = b.querySelector('#zroute'); if (!box) return;
  const r = st.route || []; if (!hasOrient() || !r.length) { box.innerHTML = ''; return; }
  const P = routePts(); let T = { dist: 0, h: 0, up: 0, down: 0 }, rows = '';
  for (let i = 1; i < P.length; i++) { const L = legInfo(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]); T.dist += L.dist; T.h += L.h; T.up += L.up; T.down += L.down;
    rows += `<tr${st.goal?.wp === i - 1 ? ' style="color:#e8d27a"' : ''}><td>${i === 1 ? 'Tu' : i - 1} → ${i}</td><td>${L.brg}°</td><td>${fmtDist(L.dist)}</td><td>+${Math.round(L.up)} / −${Math.round(L.down)} m</td><td>${Math.round(L.z / 10) * 10} m</td><td>${L.terr.join(', ')}</td><td>${fmtH(L.h)}</td></tr>`; }
  box.innerHTML = `<table class="rte" style="width:100%;font-size:13px;border-collapse:collapse;margin:4px 0 8px"><tr style="color:var(--dim);text-align:left"><th>Tappa</th><th>Rotta</th><th>Distanza</th><th>Dislivello</th><th>Quota arrivo</th><th>Terreno</th><th>Tempo</th></tr>${rows}
    <tr style="border-top:1px solid #555;font-weight:600"><td>Totale</td><td></td><td>${fmtDist(T.dist)}</td><td>+${Math.round(T.up)} / −${Math.round(T.down)} m</td><td></td><td></td><td>${fmtH(T.h)}</td></tr></table>
    <p class="k">Tempi in linea retta tra le tappe${st.horse ? ', a cavallo al passo' : ', a piedi'}, col carico che hai adesso; su strada vai più svelto, di notte o nella neve più piano.</p><div class="row"><button id="rUndo">Togli l'ultima tappa</button><button id="rClr">Cancella la rotta</button></div>`;
  box.querySelector('#rUndo').onclick = () => { st.route.pop(); routeGoal(0); save(); redraw(); };
  box.querySelector('#rClr').onclick = () => { st.route = []; if (st.goal?.wp !== undefined) st.goal = null; save(); redraw(); };
}
// Il fondo (terreno, strade, case) si disegna una volta per inquadratura; mentre trascini o fai zoom si sposta quello di prima.
function drawZone(cv2, k, mosso) {
  const c = cv2.getContext('2d'), { W, H } = zone, sc = zoneSc();
  let B = zone.base;
  if (!B || !mosso && (B.x !== zone.x || B.y !== zone.y || B.sc !== sc)) {
    const cv = B?.cv || document.createElement('canvas'); cv.width = W * k; cv.height = H * k; const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0);
    zoneBase(g, W, H, sc, k); B = zone.base = { cv, x: zone.x, y: zone.y, sc };
  }
  c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = '#e4dcc4'; c.fillRect(0, 0, W, H);
  { const f = sc / B.sc; c.drawImage(B.cv, W / 2 + (B.x - zone.x) * sc - W * f / 2, H / 2 + (B.y - zone.y) * sc - H * f / 2, W * f, H * f); }
  const segni = []; // dove ci sono già segni di pericoli e persone: le targhette non li coprono
  const X = x => (x - zone.x) * sc + W / 2, Y = y => (y - zone.y) * sc + H / 2, me = [X(gx()), Y(gy())], fuori = (x, y, m = 0) => x < m || y < m || x > W - m || y > H - m;
  drawTerritori(c, bandeNote(), st.t / 1440, x => X(x / TILE), y => Y(y / TILE), sc / TILE);
  for (const f of fuochiQui()) fiammella(c, X(f.px), Y(f.py), 9);
  if (knowHuts()) for (const r of RIFUGI) { const x = X(r.x), y = Y(r.y); if (fuori(x, y)) continue; // dalla guida ai rifugi
    segno(c, x, y, r.biv, zone.R > 5000 ? .9 : 1.4); if (zone.R > 5000) continue; c.font = '700 12px "IBM Plex Sans",sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(245,238,224,.9)'; c.strokeText(r.n, x, y - 14); c.fillStyle = '#7a1712'; c.fillText(r.n, x, y - 14); }
  if (st.scout || st.visti?.length) { // i segni del drone e del binocolo: i luoghi restano, persone e animali per tre ore
    c.font = '600 11px "IBM Plex Sans",sans-serif'; c.textAlign = 'center'; const put = [], sg = new Map(); for (const m of [...st.scout?.live || [], ...st.scout?.places || [], ...st.visti || []]) if (!(sg.get(m.id)?.t > m.t)) sg.set(m.id, m); // visto due volte: conta l'ultima
    for (const m of [...[...sg.values()].filter(m => m.c !== 'place' && st.t - m.t < 180).sort((a, b) => (b.c === 'danger') - (a.c === 'danger')), ...[...sg.values()].filter(m => m.c === 'place')]) { const x = X(m.x), y = Y(m.y); if (fuori(x, y)) continue;
      c.fillStyle = { danger: '#c0281a', people: '#c26a00', animal: '#7a3fb0', place: '#0f7a62' }[m.c]; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); if (m.c === 'danger') { c.moveTo(x, y - 8); c.lineTo(x + 8, y + 6); c.lineTo(x - 8, y + 6); c.closePath(); } else c.arc(x, y, m.c === 'place' ? 3.5 : 5, 0, 6.283); c.fill(); c.stroke();
      if (m.home || ZONE_LABEL[m.k] || ARMI[m.k]) continue; const t = m.c === 'place' ? m.n : `${m.n} (${hhmm(m.t)})`, w = c.measureText(t).width / 2; if (put.some(([a, b, q]) => Math.abs(a - x) < q + w + 4 && Math.abs(b - y) < 14)) continue; put.push([x, y, w]); if (m.c === 'danger' || m.c === 'people') segni.push({ x: x - w, y: y - 9, w: w * 2, h: 32 });
      c.lineWidth = 3; c.strokeStyle = 'rgba(245,238,224,.9)'; c.strokeText(t, x, y + 18); c.fillText(t, x, y + 18); }
  }
  for (const b of Object.values(st.boats || {})) { if (b.gone || b.su) continue; const x = X(b.x), y = Y(b.y); if (fuori(x, y, 6)) continue; c.fillStyle = '#1d3f66'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.lineTo(x + 5, y + 5); c.lineTo(x - 5, y + 5); c.closePath(); c.moveTo(x, y - 1); c.lineTo(x, y - 9); c.lineTo(x + 6, y - 1); c.closePath(); c.stroke(); c.fill(); } // le barche che hai usato
  // la rotta a tappe (bussola da orienteering); la tappa di adesso è l'obiettivo e la segna drawMete
  const P = routePts(); if (P.length > 1 && hasOrient()) {
    c.strokeStyle = '#7a1fa2'; c.lineWidth = 3; c.setLineDash([]); c.lineJoin = 'round'; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.stroke();
    c.font = '700 11px "IBM Plex Sans",sans-serif'; c.textAlign = 'center';
    for (let i = 1; i < P.length; i++) { const px = X(P[i][0]), py = Y(P[i][1]), mx = (X(P[i - 1][0]) + px) / 2, my = (Y(P[i - 1][1]) + py) / 2;
      if (zone.goal?.num !== i) { c.fillStyle = '#7a1fa2'; c.beginPath(); c.arc(px, py, 10, 0, 6.283); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#fff'; c.fillText(i, px, py + 4); }
      const dd = fmtDist(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); if (i > 1) { c.lineWidth = 3; c.strokeStyle = 'rgba(245,238,224,.9)'; c.strokeText(dd, mx, my - 5); c.fillStyle = '#4a1060'; c.fillText(dd, mx, my - 5); } } }
  // scala e nord
  const bar = [100, 200, 500, 1000, 2000, 5000].find(v => v * sc > 60) || 5000; c.fillStyle = 'rgba(255,250,236,.92)'; c.fillRect(10, H - 32, bar * sc + 62, 22); c.fillStyle = '#222'; c.fillRect(16, H - 19, bar * sc, 4); c.font = '600 11px "IBM Plex Sans",sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(bar < 1000 ? bar + ' m' : bar / 1000 + ' km', 22 + bar * sc, H - 14);
  zone.hit = drawMete(c, W, H, { X, Y, me, mete: zone.mete, goal: zone.goal, sel: zone.sel, frecce: true, margini: { l: 30, t: 30, r: 78, b: 54 }, presi: [...segni, { x: W - 60, y: 0, w: 60, h: 230 }, { x: 0, y: H - 36, w: bar * sc + 76, h: 36 }] });
  drawTu(c, ...me, hasCompass() ? st.dir : null, 40 * sc);
  c.save(); c.translate(W - 32, 34); c.fillStyle = 'rgba(255,250,236,.92)'; c.beginPath(); c.arc(0, 0, 22, 0, 6.283); c.fill(); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(0, -5); c.lineTo(6, 14); c.lineTo(0, 10); c.lineTo(-6, 14); c.fill(); c.font = '700 12px "IBM Plex Sans",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#222'; c.fillText('N', 0, -8); c.restore();
}
// il fondo della carta, a tinte tenui: deve far leggere il terreno senza coprire i segnaposti
function zoneBase(c, W, H, sc, k) {
  const R = zone.R, ox = zone.x - W / 2 / sc, oy = zone.y - H / 2 / sc, ex = ox + W / sc, ey = oy + H / sc, X = x => (x - ox) * sc, Y = y => (y - oy) * sc;
  { // uso del suolo dalla mappa satellitare, a macchie sfumate. I pixel si scrivono direttamente: ingrandire una tela piccola con drawImage in qualche browser non disegna niente
    const step = 6, nx = Math.ceil(W / step) + 2, ny = Math.ceil(H / step) + 2, col = new Float32Array(nx * ny * 3), tinte = {}, carta = [244, 237, 220];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = landAt((ox + (i - .5) * step / sc) * TILE, (oy + (j - .5) * step / sc) * TILE), t = tinte[v] ||= carta.map((p, n) => p * .55 + .45 * parseInt((LAND[v]?.c || '#9a9a8a').slice(1 + n * 2, 3 + n * 2), 16)); col.set(t, (j * nx + i) * 3); }
    const w = c.canvas.width, h = c.canvas.height, img = c.createImageData(w, h), d = img.data, u = 1 / (step * k);
    for (let y = 0, o = 0; y < h; y++) { const fy = y * u + .5, j = fy | 0, v = fy - j; for (let x = 0; x < w; x++, o += 4) { const fx = x * u + .5, i = fx | 0, t = fx - i, p = (j * nx + i) * 3, q = p + nx * 3;
      for (let n = 0; n < 3; n++) d[o + n] = (col[p + n] * (1 - t) + col[p + 3 + n] * t) * (1 - v) + (col[q + n] * (1 - t) + col[q + 3 + n] * t) * v; d[o + 3] = 255; } }
    c.putImageData(img, 0, 0);
  }
  { // curve di livello dalla quota reale, più marcata una ogni cinque
    const ci = R <= 600 ? 10 : R <= 1300 ? 25 : R <= 3000 ? 50 : R <= 8000 ? 100 : 200, cs = 4, nx = Math.ceil(W / cs) + 1, ny = Math.ceil(H / cs) + 1, Z = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) Z[j * nx + i] = elevAt((ox + i * cs / sc) * TILE, (oy + j * cs / sc) * TILE);
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const z = Z[j * nx + i], l = Math.floor(z / ci), lr = Math.floor(Z[j * nx + i + 1] / ci), ld = Math.floor(Z[(j + 1) * nx + i] / ci); if (l === lr && l === ld) continue;
      const major = Math.max(l, lr, ld) % 5 === 0; c.fillStyle = major ? 'rgba(150,100,55,.5)' : 'rgba(150,100,50,.24)'; c.fillRect(i * cs + 1, j * cs + 1, major ? 2 : 1.6, major ? 2 : 1.6); } }
  const md = realMapData(), inView = box => box && box[2] >= ox && box[0] <= ex && box[3] >= oy && box[1] <= ey;
  const poly = (pts, close) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); if (close) c.closePath(); };
  const scritta = (t, x, y, col) => { c.lineWidth = 3.5; c.strokeStyle = 'rgba(255,250,236,.92)'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  c.lineCap = c.lineJoin = 'round'; c.textAlign = 'center';
  const linee = (L, dash) => { c.setLineDash(dash || []); c.beginPath(); for (const p of L) p.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.stroke(); };
  const order = ['track', 'path', 'footway', 'cycleway', 'bridleway', 'steps', 'pedestrian', 'service', 'unknown', 'living_street', 'unclassified', 'residential', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway', 'rail'];
  const minori = new Set(['footway', 'steps', 'cycleway', 'service', 'pedestrian']), kw = R <= 600 ? 1.6 : R <= 1300 ? 1.2 : R <= 4000 ? .9 : .6; // da lontano solo le strade che contano
  const disegna = (dati, case_) => {
    c.globalAlpha = .6; for (const a of dati.areas) { if (!inView(a.box) || !ZONE_AREA[a[0]]) continue; c.fillStyle = ZONE_AREA[a[0]]; poly(a[1], true); c.fill(); } c.globalAlpha = 1;
    // acque: i fiumi larghi e i laghi sono superfici azzurre col bordo blu, i fossi e i torrenti linee sottili; mai il tratto doppio delle strade
    { const ws = dati.water.filter(w => inView(w.box)); c.setLineDash([]); c.strokeStyle = '#2f6ea3';
      for (const w of ws) if (w[0] !== 'area') { if (R > 7000 && w[0] !== 'river' && w[0] !== 'canal') continue; c.lineWidth = Math.max(w[0] === 'river' || w[0] === 'canal' ? 2 : 1, w[1] * sc); poly(w[2]); c.stroke(); }
      const wp = w => { c.beginPath(); for (const p of [w[1], ...(w[2] || [])]) { p.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); } };
      for (const w of ws) if (w[0] === 'area') { c.lineWidth = 2; wp(w); c.stroke(); } c.fillStyle = '#86bfe3'; for (const w of ws) if (w[0] === 'area') { wp(w); c.fill('evenodd'); } }
    case_?.();
    const per = {}; for (const r of dati.roads) if (r.f !== 't' && inView(r.box)) (per[r[0]] ||= []).push(r[2]);
    for (const cls of order) { const s2 = ZONE_ROAD[cls], L = per[cls]; if (!s2 || !L || R > 1800 && minori.has(cls) || R > 4500 && s2[1] < 2 || R > 7000 && s2[1] < 3 && cls !== 'rail') continue;
      if (s2[1] >= 2.5) { c.strokeStyle = 'rgba(70,58,46,.5)'; c.lineWidth = s2[1] * kw + 1.6; linee(L); }
      c.strokeStyle = s2[0]; c.lineWidth = s2[1] * kw; linee(L, s2[2]); }
    c.setLineDash([]);
  };
  // dove il dettaglio non c'è: la carta a grandi linee, a quadri da 8 km; dove manca anche quella, un tratteggio
  { const T = OSM_TILE, D = md?.bbox, vuoti = [], T2 = CARTA_Q / T, coperti = new Set();
    c.save(); c.beginPath(); for (let ty = Math.floor(oy / T); ty * T < ey; ty++) for (let tx = Math.floor(ox / T); tx * T < ex; tx++) { if (tileLoaded(tx, ty) || D && tx * T >= D[0] && ty * T >= D[1] && (tx + 1) * T <= D[2] && (ty + 1) * T <= D[3]) continue;
      const q = Math.floor(tx / T2) + ',' + Math.floor(ty / T2); if (cartaQ.has(q)) { coperti.add(q); c.rect(X(tx * T), Y(ty * T), T * sc, T * sc); } else vuoti.push([X(tx * T), Y(ty * T)]); }
    if (coperti.size) { c.clip(); const Q = [...coperti].map(q => cartaQ.get(q)); disegna({ areas: Q.flatMap(q => q.areas), water: Q.flatMap(q => q.water), roads: Q.flatMap(q => q.roads) }); } c.restore();
    if (vuoti.length) { const l = T * sc; c.save(); c.beginPath(); for (const [x, y] of vuoti) c.rect(x, y, l, l); c.clip(); c.strokeStyle = 'rgba(70,64,54,.22)'; c.lineWidth = 1.5; c.beginPath(); for (let d = -H; d < W; d += 12) { c.moveTo(d, H); c.lineTo(d + H, 0); } c.stroke(); c.restore(); } }
  if (md) {
    disegna(md, () => { if (R <= 7000) for (const b of md.blds) { if (b.x1 < ox || b.x0 > ex || b.y1 < oy || b.y0 > ey) continue; c.fillStyle = b.kind === 'casa_tua' ? '#c0392b' : ZONE_LABEL[b.kind] ? '#7a5a48' : '#a89d90'; poly(b.ring, true); c.fill(); } });
    // i moli: un tratto di legno bordato di bianco, che da lontano resta visibile
    const mo = R > 4000 ? [] : tuttiMoli().filter(m => inView(m.box)); for (const [col, piu] of [['#fff', 2.5], ['#7a4e24', 0]]) for (const m of mo) { c.strokeStyle = c.fillStyle = col; c.lineWidth = Math.max(2.5, (m[3] || 1) * sc) + piu; poly(m[2], m[0] === 'area'); if (m[0] === 'area') c.fill(); c.stroke(); }
    if (R <= 1800) { // i luoghi che non sono già fra le mete: un puntino e il nome in piccolo
      c.font = '600 11px "IBM Plex Sans",sans-serif'; const messi = zone.mete.map(m => [X(m.x), Y(m.y)]);
      for (const b of md.blds) { if (!ZONE_LABEL[b.kind]) continue; const [bx, by] = bCenter(b), x = X(bx), y = Y(by); if (x < 0 || y < 0 || x > W || y > H || messi.some(([a, d]) => Math.hypot(a - x, d - y) < 46)) continue;
        messi.push([x, y]); c.fillStyle = '#5a3a2a'; c.beginPath(); c.arc(x, y, 3, 0, 6.283); c.fill(); scritta(ZONE_LABEL[b.kind], x, y - 7, '#4a3a2c'); }
      for (const m of mo) { const x = X((m.box[0] + m.box[2]) / 2), y = Y((m.box[1] + m.box[3]) / 2); if (x < 0 || y < 0 || x > W || y > H || messi.some(([a, d]) => Math.hypot(a - x, d - y) < 46)) continue; messi.push([x, y]); scritta('Molo', x, y - 9, '#5f3b18'); } }
  }
  // griglia leggera (500 m, da lontano 2 km) e nomi dei paesi
  const gr = R <= 2500 ? 500 : 2000; c.strokeStyle = 'rgba(40,40,60,.1)'; c.lineWidth = 1; for (let g = Math.ceil(ox / gr) * gr; g < ex; g += gr) { c.beginPath(); c.moveTo(X(g), 0); c.lineTo(X(g), H); c.stroke(); } for (let g = Math.ceil(oy / gr) * gr; g < ey; g += gr) { c.beginPath(); c.moveTo(0, Y(g)); c.lineTo(W, Y(g)); c.stroke(); }
  const nomi = []; c.letterSpacing = '1.5px'; for (const t of [...townsKm].sort((a, b) => b.rank - a.rank)) { const x = X(t.xy[0] / TILE), y = Y(t.xy[1] / TILE); if (x < 20 || y < 10 || x > W - 20 || y > H - 10 || x > W - 120 && y < 240 || !namesAt(...t.xy)) continue; c.font = `700 ${t.rank > 1 ? 16 : 13}px "IBM Plex Sans",sans-serif`; const w = c.measureText(t.n.toUpperCase()).width / 2 + 6; if (nomi.some(n => Math.abs(n[0] - x) < n[2] + w && Math.abs(n[1] - y) < 20)) continue; nomi.push([x, y, w]); scritta(t.n.toUpperCase(), x, y, '#3c3a36'); } c.letterSpacing = '0px';
}
function zoneInfo(cv2) {
  const comp = hasCompass(), deg = a => Math.round(((a * 180 / Math.PI) + 90 + 360) % 360);
  const info = cv2.closest('#mbody')?.querySelector('#zinfo') || document.getElementById('zinfo');
  if (!info) return;
  const here = Math.round(elevAt(gx() * TILE, gy() * TILE) / 5) * 5;
  let hv = '';
  const orient = hasOrient();
  if (zoneHover && orient) { const [hx, hy] = zoneHover, z = Math.round(elevAt(hx * TILE, hy * TILE) / 5) * 5, dz = z - here, d = Math.hypot(hx - gx(), hy - gy());
    hv = `<br>Sotto il dito: quota <strong>${z} m</strong> (${dz >= 0 ? '+' : '−'}${Math.abs(dz)} m da qui), ${fmtDist(d)} verso ${dirOf(hx - gx(), hy - gy())} · rotta ${deg(Math.atan2(hy - gy(), hx - gx()))}°, circa ${fmtH(legInfo(gx(), gy(), hx, hy).h)}.`; }
  info.innerHTML = (orient ? `Sei a quota ${here} m. ` : '') + (comp ? `Con la bussola: guardi verso <strong>${dirOf(Math.cos(st.dir), Math.sin(st.dir))}</strong> (${deg(st.dir)}°).` : 'Senza bussola non sai con precisione dove guardi: ti orienti su strade, case e fossi.') +
    (comp && zone.goal ? ` L'obiettivo è a <strong>${deg(Math.atan2(zone.goal.y - gy(), zone.goal.x - gx()))}°</strong>.` : '') + (zone.sel || zone.goal && !zone.goal.fisso ? ' Clic destro su un segnaposto o una linea per toglierli.' : '') + hv;
}
const goalBtn = id => hasMap() ? `<button id="${id}">Segna come obiettivo</button>` : '';
const goalClear = () => st.goal ? `<button id="gClear">Togli l'obiettivo (${esc(st.goal.n)})</button>` : '';
function homeMemory() {
  const where = { armadio: 'armadi delle camere', cassetto: 'cassetti', bagno: 'mobile del bagno', dispensa: 'dispensa in cucina', attrezzi: 'ripostiglio, chiuso a chiave', scaffale: 'scaffale del ripostiglio, chiuso a chiave', ingresso: 'svuotatasche all\'ingresso' };
  const rows = HOME_GEAR.map(([id, n, places]) => `<li style="${st.inv[id] > 0 ? 'color:var(--ok)' : ''}">${st.inv[id] > 0 ? '✓ ' : ''}${esc(ITEMS[id].n)}${n > 1 ? ' ×' + n : ''} <small style="color:var(--dim)">· ${id === 'chiave_rip' ? 'nello svuotatasche, appena entri in casa' : places.map(p => where[p]).join(' o ')}</small></li>`);
  return `<ul style="margin:6px 0 12px;padding-left:18px;columns:2;column-gap:28px;font-size:14px">${rows.join('')}</ul>`;
}
function openHomeList() {
  const got = HOME_GEAR.filter(([id]) => st.inv[id] > 0).length;
  openModal('La tua roba di casa', `<p>${got < HOME_GEAR.length ? `Hai ritrovato ${got} cose su ${HOME_GEAR.length}. Quelle in verde le hai già con te; le altre sono ancora in casa, più o meno dove te le ricordi:` : 'Hai tutto quello che ti ricordavi di avere.'}</p>${homeMemory()}<p class="need">La chiave del ripostiglio è nello svuotatasche della prima stanza, appena entri dalla porta di casa. Tutta la roba da sopravvivenza è nel ripostiglio.</p>`);
}
function homeTodo() {
  if (!homeChapter()) return '';
  const total = HOME_GEAR.length, got = HOME_GEAR.filter(([id]) => st.inv[id] > 0).length;
  return got < total ? `<br>La tua roba di casa: ritrovate ${got} cose su ${total}` : '';
}
const DOG_FOOD = ['carne', 'carne_cotta', 'carne_salata', 'tonno', 'carne_scatola', 'pesce_cotto', 'cracker', 'biscotti', 'pane', 'razione', 'formaggio', 'salame'];
const DOG_NAMES = ['Brio', 'Lampo', 'Zeus', 'Nebbia', 'Birba', 'Tobia', 'Fiamma', 'Ombra', 'Rocco', 'Luna'];
function dogPanel(n) {
  if (n.state === 'friend') return myDogPanel(n);
  const food = DOG_FOOD.filter(k => ITEMS[k] && has(k));
  const html = `<p>${n.chiuso ? 'Magro da far paura, chiuso qui dentro da giorni. ' : ''}${n.aggr > 0.5 ? 'Ha gli occhi della fame: se ti avvicini troppo potrebbe attaccare.' : 'Ti guarda con diffidenza, la coda bassa.'}</p>` +
    (food.length ? `<p>Puoi provare a dargli qualcosa da mangiare:</p><div class="list">${food.map(k => `<div class="it"><div>${esc(ITEMS[k].n)} ×${st.inv[k]}</div><div class="row"><button data-feed="${k}">Dagli questo</button></div></div>`).join('')}</div>`
      : '<p class="need">Non hai niente da dargli: carne, scatolette, cracker o pane lo calmerebbero.</p>') +
    (waterOpts().length && !n.drank ? `<div class="row" style="margin-top:6px"><button id="dWat">Dagli da bere (${esc(ITEMS[waterOpts()[0]].n.toLowerCase())})</button></div>` : '') +
    `<div class="row" style="margin-top:10px"><button id="dAtk">Attacca</button>${n.chiuso ? '<button id="dFree">Lascialo libero</button>' : ''}<button id="dGo">Lascialo stare</button></div>`;
  openModal(NPC_DEF[n.type].n, html, b => {
    const dw = b.querySelector('#dWat'); if (dw) dw.onclick = () => { giveWater(n, waterOpts()[0]); n.aggr = Math.max(0, n.aggr - 0.3); dogPanel(n); };
    const df = b.querySelector('#dFree'); if (df) df.onclick = () => { closeModal(); freeAnimal(n); };
    b.querySelectorAll('[data-feed]').forEach(x => x.onclick = () => {
      add(x.dataset.feed, -1); closeModal(); passTime(2);
      const pFriend = skl('allevamento') >= 2 ? (st.dog ? 0 : 1) : (n.chiuso ? 0.75 : 0.35) * (n.watered ? 1.25 : 1) * (st.dog ? 0 : 1) * (['carne', 'carne_cotta', 'carne_salata', 'tonno', 'carne_scatola'].includes(x.dataset.feed) ? 1.2 : 0.8);
      if (Math.random() < pFriend) {
        const name = DOG_NAMES[n.id % DOG_NAMES.length];
        n.state = 'friend'; n.aggr = 0; n.chiuso = false; animalGone(n); n.bldKey = null; st.dog = { name, coat: n.coat, hp: n.hp, max: n.max, food: 45, drink: 35 };
        log(`Mangia in un boccone, poi ti annusa la mano. Da adesso ti segue. Lo chiami ${name}.`, '#8fb36a');
      } else { n.state = 'wander'; n.calm = 900; n.aggr = 0; log('Divora tutto e si allontana di qualche passo, più tranquillo. Non ti darà fastidio.'); }
    });
    b.querySelector('#dAtk').onclick = () => { closeModal(); action = { type: 'npc', n }; };
    b.querySelector('#dGo').onclick = () => closeModal();
  });
}
// lupi e orsi si possono addomesticare: solo col cibo giusto, in più pasti, con calma, e con l'abilità Animali
// (Pratico per un lupo solitario, Veterano per un orso). Diventano la tua guardia del corpo.
const WOLF_FOOD = ['carne', 'carne_cotta', 'carne_salata', 'carne_essiccata', 'carne_scatola', 'pesce', 'pesce_cotto', 'salame'];
const TAME = {
  lupo: { min: 2, need: 3, food: WOLF_FOOD, names: ['Grigio', 'Artiglio', 'Vento', 'Bora', 'Nevio', 'Selva', 'Lupa', 'Zanna'], spook: .14,
    mood: ['Un lupo solo, magro, il pelo arruffato dalla cenere. Ti fissa con gli occhi gialli, pronto a scappare o ad attaccare.', 'Si è avvicinato di qualche passo. Non ti toglie gli occhi di dosso, ma non ringhia più.', 'Ti gira intorno da vicino, la coda bassa ma tranquilla. Annusa l\'aria verso di te.'],
    noFood: 'Un lupo accetta solo carne: cruda o cotta, pesce, scatolette di carne, salame.' },
  orso: { min: 4, need: 5, food: [...WOLF_FOOD, 'miele', 'mela', 'castagne', 'bacche', 'pane'], names: ['Bruno', 'Baldo', 'Mora', 'Orsola', 'Tasso'], spook: .2,
    mood: ['Un orso bruno, enorme, il muso grigio di cenere. Si alza sulle zampe posteriori per annusarti.', 'Resta a una decina di metri, dondolando la testa. Ha capito che porti da mangiare.', 'Si avvicina con calma, sbuffa. Ogni pasto si fida un po\' di più.', 'Ti lascia avvicinare fino a pochi passi. Brontola, ma non è una minaccia.', 'Ti annusa le mani, cercando altro cibo. Non ti teme più.'],
    noFood: 'Un orso mangia di tutto: carne, pesce, miele, mele, castagne, bacche, pane.' },
};
const wolfAlone = n => n.type === 'lupo' && n.hp > 0 && !npcs.some(m => m !== n && m.type === 'lupo' && m.group === n.group && m.hp > 0 && m.state !== 'friend');
const tameable = n => n.type === 'orso' || wolfAlone(n);
function tamePanel(n) {
  if (n.state === 'friend') return myDogPanel(n);
  const T = TAME[n.type];
  if (!T || !tameable(n)) { closeModal(); return log('Sono in branco: con il branco non si tratta. Allontanati.', '#d04a3a'); }
  const food = T.food.filter(k => ITEMS[k] && has(k)), tr = n.trust || 0, lv = skl('allevamento'), ok = lv >= T.min, nm = NPC_DEF[n.type].n.toLowerCase();
  const html = `<p>${T.mood[Math.min(tr, T.mood.length - 1)]}</p>` +
    (!ok ? `<p class="need">Non sai come avvicinarti a un ${nm} senza farti sbranare. Serve l'abilità Animali a livello ${LEVEL_NAMES[T.min]} (${T.min}): adesso sei ${LEVEL_NAMES[lv]}. Si impara nutrendo e curando gli animali, mungendo, cavalcando.</p>`
      : `<p class="need">Fiducia ${tr}/${T.need}. Si avvicina solo col cibo, un pasto alla volta: niente movimenti bruschi.${st.dog ? ` ${esc(st.dog.name)} è con te: non si fida di un altro animale e non si avvicina.` : ''}</p>` +
        (st.dog ? '' : food.length ? `<div class="list">${food.map(k => `<div class="it"><div>Lanciagli ${esc(ITEMS[k].n.toLowerCase())}<small>ne hai ${st.inv[k]}</small></div><div class="row"><button data-wfeed="${k}">Lancia</button></div></div>`).join('')}</div>` : `<p class="need">Non hai niente da dargli. ${T.noFood}</p>`)) +
    `<div class="row" style="margin-top:10px"><button id="wAtk">Attacca</button><button id="wGo">Allontanati piano</button></div>`;
  openModal(NPC_DEF[n.type].n, html, b => {
    b.querySelectorAll('[data-wfeed]').forEach(x => x.onclick = () => {
      const k = x.dataset.wfeed; add(k, -1); passTime(10); closeModal(); train('allevamento', 3);
      // la carne cruda gli piace di più; di notte è più nervoso; ogni tanto si spaventa e scappa
      const spook = Math.max(0.02, T.spook - 0.025 * (lv - T.min)) + (dayLight() < .3 ? 0.08 : 0) - (k === 'carne' ? 0.04 : 0);
      if (Math.random() < spook) { n.state = 'leave'; n.calm = 600; n.trust = Math.max(0, tr - 1); return log(`Afferra il cibo e se ne va tra gli alberi. Forse tornerà, forse no.`); }
      n.trust = tr + 1; n.state = 'wary'; n.calm = 1200; n.aggr = 0;
      if (n.trust < T.need) return log(n.trust === 1 ? `Aspetta che ti allontani, poi divora tutto. Non scappa: resta a guardarti.` : `Questa volta mangia a pochi metri da te. Fiducia ${n.trust}/${T.need}.`, '#e8d27a');
      const name = T.names[n.id % T.names.length];
      n.state = 'friend'; n.group = 'pet' + n.id; st.dog = { kind: n.type, name, coat: n.coat, hp: n.hp, max: n.max, food: 60, drink: 50, lvl: 0 };
      log(n.type === 'orso' ? `L'orso ti mangia dalle mani, poi si siede accanto a te con un brontolio. Lo chiami ${name}: da adesso ti segue, e chi ti attacca dovrà vedersela con lui.`
        : `Il lupo mangia dalla tua mano. Poi ti si mette accanto, come se fosse sempre stato lì. Lo chiami ${name}: da adesso ti segue e ti fa da guardia.`, '#8fb36a');
    });
    b.querySelector('#wAtk').onclick = () => { closeModal(); action = { type: 'npc', n }; };
    b.querySelector('#wGo').onclick = () => { closeModal(); if (n.trust) { n.state = 'wary'; n.calm = 600; } };
  });
}
const ANIMAL_FOOD = { gatto: ['carne', 'pesce', 'carne_cotta', 'pesce_cotto', 'tonno', 'carne_scatola', 'latte'], gallina: ['semi', 'pane', 'farina', 'cracker', 'biscotti', 'pasta'],
  capra: ['fieno', 'mela', 'pane', 'semi'], maiale: ['fieno', 'mela', 'pane', 'pasta', 'fagioli', 'cracker', 'biscotti', 'farina'], mucca: ['fieno', 'mela', 'pane'], cavallo: ['fieno', 'mela', 'pane'] };
function animalPanel(n) {
  const D = NPC_DEF[n.type], t = n.type, food = (ANIMAL_FOOD[t] || []).filter(k => ITEMS[k] && has(k)), today = day();
  st.farm = st.farm || {};
  const fk = (n.bldKey || 'x') + ':' + (n.rid ?? n.id) + ':' + today;
  const desc = { gatto: 'Un gatto magro, diffidente. Se gli dai da mangiare forse resta nei paraggi: tiene lontani i topi dalle provviste.', gallina: 'Galline spaventate, il pollaio sporco di cenere. Nutrite, fanno ancora qualche uovo.',
    capra: 'Una capra che bela, la mangiatoia vuota. Si può mungere.', maiale: 'Un maiale affamato che grufola tra la paglia.', mucca: 'Una mucca con le mammelle gonfie: nessuno la munge da giorni. Muggisce per il dolore.', cavallo: 'Un cavallo nervoso che scalpita nel box. Ti segue con lo sguardo.' }[t];
  let html = `<p>${desc}${n.chiuso ? ' È rimasto chiuso qui da quando la gente è scappata.' : ''}${n.tame ? ' <strong>Ti conosce: l\'hai già nutrito.</strong>' : ''}</p><div class="list">`;
  for (const k of food) html += `<div class="it"><div>Dagli ${esc(ITEMS[k].n.toLowerCase())}<small>ne hai ${st.inv[k]}</small></div><div class="row"><button data-feed="${k}">Dai</button></div></div>`;
  if (!food.length) html += `<p class="need">Non hai niente che possa mangiare (${(ANIMAL_FOOD[t] || []).slice(0, 3).map(k => ITEMS[k]?.n.toLowerCase()).filter(Boolean).join(', ')}...).${['mucca', 'cavallo', 'capra', 'maiale'].includes(t) ? ' Il fieno si prende dalle balle nei fienili.' : ''}</p>`;
  if (t === 'gallina') html += `<div class="it"><div>Cerca le uova nel pollaio<small>${st.farm[fk + 'u'] ? 'Oggi le hai già prese.' : 'Più ne nutri, più ne trovi.'}</small></div><div class="row"><button data-act="uova" ${st.farm[fk + 'u'] ? 'disabled' : ''}>Cerca</button></div></div>`;
  if (t === 'mucca' || t === 'capra') html += `<div class="it"><div>Mungi<small>${st.farm[fk + 'm'] ? 'Già munta oggi.' : has('bottiglia') ? 'Riempie una bottiglia vuota di latte.' : 'Ti serve una bottiglia vuota.'}</small></div><div class="row"><button data-act="mungi" ${st.farm[fk + 'm'] || !has('bottiglia') ? 'disabled' : ''}>Mungi</button></div></div>`;
  if (t === 'cavallo') html += `<div class="it"><div>Monta in sella<small>${n.tame ? 'Ti conosce: si lascia montare. Passo 6,5 km/h, trotto 14 (Z), galoppo 30 km/h (come correre: Maiusc o doppio clic).' : 'Non si fida ancora: prima dagli da mangiare.'}</small></div><div class="row"><button data-act="monta" ${n.tame && !st.horse ? '' : 'disabled'}>Monta</button></div></div>`;
  if (t === 'cavallo' && (st.horse || st.parkedHorse)) { const no = cargoTieNo(n), m = (st.horse || st.parkedHorse).name; html += `<div class="it"><div>Legalo dietro a ${esc(m)}: cavallo da trasporto<small>${no || `Lo segue ovunque. Porta fino a ${CARGO_KG} kg legati sulla schiena, contro i ${LOAD_MAIN.bagKg + LOAD_MAIN.hangKg + LOAD_MAIN.backKg} di ${esc(m)}. Non gli serve niente: né sella né borse.`}</small></div><div class="row"><button data-act="trasporto" ${no ? 'disabled' : ''}>Lega</button></div></div>`; }
  if (t === 'cavallo') { const wn = petWaterNear(n.x, n.y); html += `<div class="it"><div>Fallo bere<small>${n.drank ? 'Ha già bevuto.' : wn ? `C'è ${wn} qui vicino.` : 'Niente acqua qui vicino.'}</small></div><div class="row"><button data-act="abbevera" ${wn && !n.drank ? '' : 'disabled'}>Bevi</button></div></div>`; }
  if (t !== 'cavallo') { const wo = waterOpts(); html += `<div class="it"><div>Dagli da bere<small>${n.drank ? 'Ha già bevuto.' : wo.length ? `Dalla tua ${esc(ITEMS[wo[0]].n.toLowerCase())}, in una ciotola.` : 'Non hai acqua con te.'}</small></div><div class="row"><button data-act="acqua" ${wo.length && !n.drank ? '' : 'disabled'}>Dai acqua</button></div></div>`; }
  if (n.chiuso) html += `<div class="it"><div>Lascialo libero<small>Non è più chiuso qui: se trova una porta aperta esce e se ne va per la sua strada. Non lo ritroverai più qui.</small></div><div class="row"><button data-act="libera">Libera</button></div></div>`;
  html += `</div><div class="row" style="margin-top:10px"><button id="aAtk">Abbattilo (carne)</button><button id="aGo">Lascialo stare</button></div>`;
  openModal(D.n, html, b => {
    b.querySelectorAll('[data-feed]').forEach(x => x.onclick = () => {
      add(x.dataset.feed, -1); if (ITEMS[x.dataset.feed].empty) add(ITEMS[x.dataset.feed].empty, 1); passTime(2);
      train('allevamento', 2);
      if (t === 'cavallo') n.fedFood = (n.fedFood || 0) + (HORSE_FOOD[x.dataset.feed] || 5);
      n.tame = true; n.state = 'wander'; const r = n.bldKey && st.animalChk?.[n.bldKey]?.[n.rid]; if (r) r.tame = true;
      st.farm[fk + 'f'] = (st.farm[fk + 'f'] || 0) + 1;
      log({ gatto: 'Il gatto mangia, poi si struscia contro la tua gamba.', gallina: 'Le galline si azzuffano per il cibo.', capra: 'La capra mastica tranquilla e smette di belare.', maiale: 'Il maiale divora tutto in un attimo.', mucca: 'La mucca mangia lentamente. Si calma.', cavallo: 'Il cavallo mangia dalla tua mano. Si lascia accarezzare il muso.' }[t], '#8fb36a');
      animalPanel(n);
    });
    b.querySelectorAll('[data-act]').forEach(x => x.onclick = () => {
      const a = x.dataset.act;
      if (a === 'uova') { const hens = npcs.filter(m => m.type === 'gallina' && m.bldKey === n.bldKey && m.hp > 0).length || 1, fed = st.farm[fk + 'f'] || 0; const q = Math.max(0, Math.round(hens * (fed ? 0.6 : 0.25) + Math.random() * 1.5 - 0.5 + 0.3 * skl('allevamento'))); train('allevamento', 2); st.farm[fk + 'u'] = 1; passTime(5); if (q) { add('uova', q); log(`Trovi ${q} uova tra la paglia.`, '#8fb36a'); } else log('Niente uova oggi. Sono troppo stressate e affamate.'); }
      if (a === 'mungi') { train('allevamento', 3); add('bottiglia', -1); add('latte', 1); if (skl('allevamento') >= 4 && has('bottiglia')) { add('bottiglia', -1); add('latte', 1); } st.farm[fk + 'm'] = 1; passTime(10); log('Mungi a fatica, ma il latte esce. Una bottiglia piena, ancora tiepida.', '#8fb36a'); }
      if (a === 'monta') return mountHorse(n);
      if (a === 'trasporto') return tieCargoHorse(n);
      if (a === 'abbevera') { n.drank = 90; passTime(5); log('Lo porti all\'acqua: beve a lungo, senza fermarsi.', '#8fb36a'); }
      if (a === 'libera') { closeModal(); freeAnimal(n); return; }
      if (a === 'acqua') giveWater(n, waterOpts()[0]);
      animalPanel(n);
    });
    b.querySelector('#aAtk').onclick = () => { closeModal(); action = { type: 'npc', n }; };
    b.querySelector('#aGo').onclick = () => closeModal();
  });
}
const HORSE_NAMES = ['Furia', 'Baio', 'Stella', 'Ombra', 'Tempesta', 'Grigio'];
function horseName(n) { if (n.hname) return n.hname; const free = HORSE_NAMES.filter(k => k !== st.horse?.name && k !== st.parkedHorse?.name && k !== st.cargoHorse?.name); return free[n.id % free.length]; }
const horseSheet = n => ({ coat: n.coat, hp: n.hp, max: NPC_DEF.cavallo.hp, stam: 100, food: Math.min(100, 15 + (n.fedFood || 0)), drink: Math.min(100, 25 + (n.drank || 0)), name: horseName(n) }); // un cavallo nuovo: rimasto chiuso nel box per giorni, ha fame e sete (quanto gli hai già dato conta)
function mountHorse(n) {
  if (st.horse) return;
  { const t = !n.lead && rimOf(st.parkedHorse); if (t && distTo(t.x, t.y) < 200) { closeModal(); return log(`${st.parkedHorse.name} è nel rimorchio, qui vicino: prima fallo scendere. Oppure carica anche questo, se c'è posto.`, '#e8d27a'); } }
  if (n.aboard) { closeModal(); return log('A bordo non si monta: prima scendete a riva.'); }
  closeModal();
  if (n.lead) { // il cavallo da trasporto si monta solo se è rimasto l'unico, e non carico come un mulo
    const c = st.cargoHorse; if (st.parkedHorse) return log(`${c.name} porta il carico, non te: monta ${st.parkedHorse.name}.`);
    if (sumN(c.back || {})) return log(`${c.name} è carico: per montarlo togligli prima tutto dalla schiena.`, '#e8d27a');
    n.lead = false; st.parkedHorse = c; st.cargoHorse = null;
  } else if (st.parkedHorse && n.hname !== st.parkedHorse.name && horseNpc() && distTo(horseNpc().x, horseNpc().y) < 60) // il tuo è qui: montarne un altro vorrebbe dire perderlo, con tutto il carico
    return log(`Hai già ${st.parkedHorse.name} qui con te. ${st.cargoHorse ? 'Due cavalli bastano: prima lasciane andare uno.' : `Clic destro su questo cavallo: puoi legarlo dietro a ${st.parkedHorse.name} come cavallo da trasporto.`}`, '#e8d27a');
  animalGone(n);
  const mine = st.parkedHorse && n.hname === st.parkedHorse.name ? st.parkedHorse : null;
  st.horse = mine ? { ...mine, hp: n.hp } : horseSheet(n);
  delete st.horse.x; delete st.horse.y; st.horse.tied = false;
  const i = npcs.indexOf(n); if (i >= 0) npcs.splice(i, 1);
  st.x = n.x; st.y = n.y; st.hidden = false; st.sneak = false; st.parkedHorse = null;
  if (!buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods) && collide(st.x, st.y)) { const sp = horseSpot(st.x, st.y); if (sp) [st.x, st.y] = sp; } // mai in sella dentro un muro
  log(`Monti in sella a ${st.horse.name}${st.horse.saddle ? '' : ', a pelo'}. Va al passo; Z per il trotto, Maiusc o doppio clic per il galoppo. Non si entra negli edifici a cavallo: smonta con V.`, '#8fb36a');
  if (!mine && saidOnce('horseNeeds')) log(`${st.horse.name} ha fame e sete: un cavallo mangia fieno o biada più volte al giorno e beve tanto. Clic destro su di lui (o il pannello a destra) per nutrirlo, farlo bere e curarlo.`, '#e8d27a');
}
function toggleHorse() {
  if (st.su) return log('Prima scendi dall\'albero (E).');
  if (st.boat || st.below) return log('Sei in barca: prima scendi a riva.');
  if (st.horse) {
    const h = st.horse;
    const inB = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods);
    if (inB && !collide(st.x, st.y)) return log('Qui dentro non c\'è spazio per smontare: esci all\'aperto.');
    if (waterHere() > 1) return log('Qui l\'acqua è alta: smonta quando arrivi a riva.');
    const sp = horseSpot(gx() + 0.6, gy()) || [gx(), gy()];
    if (inB && !inB.pocket) [st.x, st.y] = sp; // eri incastrato: scendi fuori, accanto al cavallo
    st.parkedHorse = { ...h, x: sp[0], y: sp[1], tied: false };
    st.horse = null; st.running = false; path = null;
    spawnMyHorse();
    return log(`Smonti. ${h.name} ti segue tenuto per le redini e ti aspetta fuori dagli edifici. Per lasciarlo in un posto, clic destro su di lui: Legalo qui.`);
  }
  const own = m => st.parkedHorse && m.hname === st.parkedHorse.name ? 0 : 1; // prima il tuo
  const n = npcs.filter(m => canRide(m) && Math.hypot(m.x - st.x, m.y - st.y) < 3).sort((a, b) => own(a) - own(b) || Math.hypot(a.x - st.x, a.y - st.y) - Math.hypot(b.x - st.x, b.y - st.y))[0];
  if (n) return mountHorse(n);
  log(npcs.some(m => m.type === 'cavallo' && !m.lead && Math.hypot(m.x - st.x, m.y - st.y) < 3) ? 'Il cavallo non si fida di te: prima dagli da mangiare (fieno, mele, pane).' : 'Non c\'è un cavallo qui vicino. Ce ne sono nelle cascine e nei fienili, o liberi nei campi.');
}
const canRide = m => m.type === 'cavallo' && !m.aboard && m.tame && m.hp > 0 && !(m.lead && st.parkedHorse);
const horseNpc = () => st.parkedHorse && npcs.find(n => n.type === 'cavallo' && n.hname === st.parkedHorse.name && n.hp > 0);
const petKind = () => st.dog?.kind || 'cane'; // il compagno a quattro zampe: un cane, o un lupo addomesticato
const dogNpc = () => st.dog && npcs.find(n => n.type === petKind() && n.state === 'friend' && n.hp > 0);
function spawnMyHorse() {
  const p = st.parkedHorse;
  const [m] = spawnGroup('cavallo', p.x, p.y, 1, Math.random, { tame: true, coat: p.coat, hname: p.name, home: [p.x, p.y], tied: !!p.tied, follow: !p.tied });
  m.hp = p.hp; m.max = p.max || m.max; return m;
}
function ensureHorse(R = 90) { // il tuo cavallo: legato dove l'hai lasciato, oppure con te
  const p = st.parkedHorse; if (!p || rimOf(p) || st.horse || view !== 'local' || horseNpc()) return;
  if (!p.tied) { const sp = horseSpot(gx() + 1.2, gy() + 0.6) || [gx() + 1.2, gy() + 0.6]; p.x = sp[0]; p.y = sp[1]; }
  if (distTo(p.x, p.y) > R) return;
  if (outerAt(Math.floor(p.x), Math.floor(p.y))) { const sp = horseSpot(p.x, p.y, 40); if (sp) [p.x, p.y] = sp; } // legato dentro una stalla in una partita vecchia: ti aspetta qui fuori
  spawnMyHorse();
}
// ---------- il cavallo da trasporto: legato con una corda al cavallo principale, lo segue ovunque ----------
// st.cargoHorse: come il cavallo principale, più x, y (dov'è), tied (lasciato legato da solo), wait (fermo accanto al principale legato), with (a chi è legato)
const LEAD_M = 2.6; // la corda
const cargoNpc = () => st.cargoHorse && npcs.find(n => n.lead && n.hp > 0);
const horseRec = n => n?.lead ? st.cargoHorse : st.horse || st.parkedHorse; // n: null se sei in sella
function cargoTieNo(n) { // perché non si può legare (vuoto: si può)
  if (st.cargoHorse) return `Hai già ${esc(st.cargoHorse.name)} per il trasporto.`;
  if (!n.tame) return 'Non si fida ancora: prima dagli da mangiare.';
  const h = st.horse || st.parkedHorse, m = horseNpc();
  if (rimOf(h)) return `${esc(h.name)} è nel rimorchio: fallo scendere, oppure fai salire anche questo.`;
  return st.horse || m && distTo(m.x, m.y) < 60 ? '' : `${esc(h.name)} è troppo lontano: portalo qui vicino.`;
}
function tieCargoHorse(n) {
  if (cargoTieNo(n)) return;
  closeModal(); animalGone(n);
  const h = st.horse || st.parkedHorse;
  st.cargoHorse = { ...horseSheet(n), tied: false };
  const i = npcs.indexOf(n); if (i >= 0) npcs.splice(i, 1);
  const inside = isPocket(n.x); ensureCargo(); passTime(5);
  log(`${inside ? 'Lo porti fuori per la cavezza e leghi' : 'Leghi'} ${st.cargoHorse.name} dietro a ${h.name}: da adesso lo segue ovunque. Per caricarlo, clic destro su di lui: si lega tutto sulla schiena.`, '#8fb36a');
}
function leadAnchor() { // a cosa è legata la corda: il cavallo su cui sei, o quello che tieni per le redini
  if (st.horse) return isPocket(st.x) ? null : [st.x, st.y, st.dir];
  const m = horseNpc(); return m ? [m.x, m.y, m.dir] : null;
}
function behindSpot([x, y, dir]) { // un posto alla corda, meglio dietro, dalla stessa parte di muri e siepi
  for (const r of [LEAD_M, 2, 1.4]) for (let i = 0; i < 16; i++) { const g = dir + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, px = x + Math.cos(g) * r, py = y + Math.sin(g) * r; if (leadFree(px, py) && leadLine(x, y, px, py)) return [px, py]; }
  return [x, y];
}
function ensureCargo(R = 90) {
  const p = st.cargoHorse; if (!p || rimOf(p) || view !== 'local') return;
  if (p.saddle || p.bagsIn || p.hang) { // partite di prima, quando gli servivano sella e borse: tutto finisce sulla schiena, finimenti compresi
    const B = p.back ||= {}; for (const o of [p.bagsIn, p.hang, p.saddle && { sella: 1 }, p.bags && { borse_sella: 1 }]) for (const [k, q] of Object.entries(o || {})) B[k] = (B[k] || 0) + q;
    delete p.saddle; delete p.bags; delete p.bagsIn; delete p.hang; }
  const main = st.horse || st.parkedHorse;
  if (p.wait && main?.name !== p.with) p.tied = true; // il cavallo a cui era legato non c'è più: resta dove l'avevi lasciato
  p.with = main?.name; p.wait = !st.horse && !!st.parkedHorse?.tied;
  let n = cargoNpc();
  if (!n) {
    const stays = (p.tied || p.wait) && p.x != null; if (stays && distTo(p.x, p.y) > R) return;
    const [x, y] = stays ? [p.x, p.y] : behindSpot(leadAnchor() || [gx(), gy(), st.dir]);
    [n] = spawnGroup('cavallo', x, y, 1, Math.random, { tame: true, coat: p.coat, hname: p.name, lead: true }); n.hp = p.hp; n.max = p.max || n.max;
  }
  n.follow = !p.tied && !p.wait; // chi ti segue non si perde per strada; chi è legato resta lì
  p.x = n.x; p.y = n.y; const kg = cargoKg(p); n.load = kg ? Math.min(1, kg / 120) : 0;
}
// dove passa un cavallo alla corda (anche a guado)
function leadFree(x, y) {
  for (const [a, b] of [[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]]) { const tx = Math.floor(x + a), ty = Math.floor(y + b); if (!horseTileOk(tx, ty) && tileAt(tx, ty, st.mods).g !== G.WATER || vehOcc.size && vehOcc.has(tx + ',' + ty)) return false; }
  return true;
}
function leadLine(x0, y0, x1, y1) { const k = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / .4); for (let i = 1; i < k; i++) if (!leadFree(x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k)) return false; return true; }
// un passo del cavallo da trasporto. Se la via è libera va dritto; se in mezzo c'è un muro o una siepe ripercorre le orme
// del cavallo principale, quindi passa dove è passato lui e non resta incastrato. Ritorna false se deve seguire te a piedi
function leadStep(n, dt) {
  const p = st.cargoHorse; n.moving = false; if (!p || p.tied) return true;
  const a = leadAnchor(); if (!a) return !!(st.horse || st.parkedHorse);
  let T = n.trail ||= [[n.x, n.y]]; T[0] = [n.x, n.y];
  const last = T.length > 1 ? T[T.length - 1] : a, gap = Math.hypot(a[0] - last[0], a[1] - last[1]);
  if (gap > 6 || Math.hypot(a[0] - n.x, a[1] - n.y) > 40) { [n.x, n.y] = behindSpot(a); n.trail = [[n.x, n.y], [a[0], a[1]]]; return true; } // un viaggio, un salto: si ritrova alla corda
  if (T.length < 2 || gap > .15) T.push([a[0], a[1]]);
  const dx = a[0] - n.x, dy = a[1] - n.y, d = Math.hypot(dx, dy);
  if (T.length > 2 && leadLine(n.x, n.y, a[0], a[1])) T = n.trail = [[n.x, n.y], [a[0], a[1]]];
  if (d < 1.4) { // gli stai venendo addosso: si scansa di lato
    const g = Math.atan2(-dy, -dx) + .6, nx = n.x + Math.cos(g) * 3.5 * dt, ny = n.y + Math.sin(g) * 3.5 * dt;
    if (leadFree(nx, ny)) { n.x = nx; n.y = ny; n.moving = true; n.speedNow = 3; } return true; }
  let len = 0; for (let i = 1; i < T.length; i++) len += Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]);
  let go = len - LEAD_M; if (go < .03) return true;
  go = Math.min(go, dt * (3 + go * 6)); n.moving = true; n.speedNow = Math.min(9, go / dt);
  const x0 = n.x, y0 = n.y;
  while (go > 0 && T.length > 1) { const [tx, ty] = T[1], s = Math.hypot(tx - n.x, ty - n.y); if (s <= go) { n.x = tx; n.y = ty; go -= s; T.shift(); } else { n.x += (tx - n.x) / s * go; n.y += (ty - n.y) / s * go; go = 0; } }
  const want = Math.atan2(n.y - y0, n.x - x0), turn = Math.atan2(Math.sin(want - n.dir), Math.cos(want - n.dir)); n.dir += turn * Math.min(1, dt * 10);
  return true;
}
function drawLead(c, r) { // la corda, dalla groppa del principale al muso dell'altro
  const n = cargoNpc(), a = n && !st.cargoHorse.tied && leadAnchor(); if (!a || Math.hypot(a[0] - n.x, a[1] - n.y) > 9) return;
  const X = x => x * r.s - r.ox, Y = y => y * r.s - r.oy, x0 = X(a[0] - Math.cos(a[2]) * .8), y0 = Y(a[1] - Math.sin(a[2]) * .8), x1 = X(n.x + Math.cos(n.dir) * 1.1), y1 = Y(n.y + Math.sin(n.dir) * 1.1), sag = Math.max(0, LEAD_M + .6 - Math.hypot(a[0] - n.x, a[1] - n.y)) * r.s * .25;
  c.save(); c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = Math.max(2, r.s * .1); c.stroke(); c.strokeStyle = '#c8a86a'; c.lineWidth = Math.max(1.2, r.s * .055); c.stroke(); c.restore();
}
function loseCargoHorse() { // muore: il carico resta a terra, in un sacco, e te lo ritrovi nell'inventario
  const p = st.cargoHorse; if (!p) return; const n = npcs.find(m => m.lead), [x, y] = n ? [n.x, n.y] : p.x != null ? [p.x, p.y] : [gx(), gy()];
  st.cargoHorse = null; const all = p.back || {};
  for (const [k, q] of Object.entries(all)) { const at = dropAt(x, y, k, q); if (at) { depoNote(at, `Il carico di ${p.name}`, k, q); if (st.depo?.[at]) { st.depo[at].x = x; st.depo[at].y = y; } } }
  if (Object.keys(all).length) log(`Il carico di ${p.name} è rimasto a terra: lo ritrovi nell'inventario (O).`, '#e8d27a');
}
// ---------- il fischio: richiama i tuoi animali ----------
// Il compagno che ti aspetta seduto (loose) e il cavallo legato arrivano da soli per la strada più breve: il cavallo è legato
// con un nodo a sgancio rapido, che si scioglie con uno strattone. Il cane o il lupo legato può solo rispondere.
// Si sente più lontano se sai trattare gli animali, meno con vento e pioggia o da dentro un edificio. E lo sentono tutti.
const WHISTLE_NOISE = 30;
let whistleT = -1e9;
const PET_VOICE = { cavallo: 'nitrito', cane: 'cane', lupo: 'lupo-solo' };
function whistleR() { const w = wx(); return (90 + 10 * skl('allevamento')) * Math.max(.5, 1 - .35 * w.wind - .25 * w.precip) * (isPocket(st.x) ? .5 : 1); }
// il compagno impara il richiamo con l'addestramento: prima lo segue solo da vicino
const dogEar = () => [.5, .75][petLvl()] ?? 1;
const petAt = (r, n) => n ? [n.x, n.y] : Array.isArray(r.tied) ? r.tied : r.x != null ? [r.x, r.y] : null;
function myPets() { // [scheda, animale nel mondo (se c'è), tipo]
  const out = []; if (st.dog) out.push([st.dog, dogNpc(), petKind()]);
  if (st.parkedHorse && !st.horse) out.push([st.parkedHorse, horseNpc(), 'cavallo']);
  if (st.cargoHorse) out.push([st.cargoHorse, cargoNpc(), 'cavallo']);
  return out;
}
const sameRoom = n => { const a = buildingAt(Math.floor(n.x), Math.floor(n.y), st.mods), b = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods); return isPocket(n.x) === isPocket(st.x) && (!isPocket(n.x) || !!a && a.x0 === b?.x0 && a.y0 === b?.y0); };
function whistle() {
  if (performance.now() - whistleT < 1500) return;
  whistleT = performance.now(); if (st.hidden) st.hidden = false; sfxPlay('fischio');
  const R0 = whistleR(), P = myPets(), out = []; let voice = null;
  for (const [r, n0, kind] of P) {
    let n = n0; const at = petAt(r, n), soma = r === st.cargoHorse, dog = r === st.dog, nm = r.name;
    if (soma && !r.tied && (st.horse || st.parkedHorse)) continue; // è alla corda del principale: viene con lui
    if (!at) continue;
    if (rimOf(r)) { if (distTo(...at) < R0) { voice ||= ['nitrito', 0, distTo(...at)]; out.push(`${nm} ti risponde dal rimorchio: per farlo uscire devi aprire la rampa.`); } continue; }
    const [dx, dy] = relTo(...at), d = Math.hypot(dx, dy), where = `a ${Math.round(d)} m, verso ${dirOf(dx, dy)}`, R = R0 * (dog ? dogEar() : 1);
    if (d > R) { out.push(`${nm} è troppo lontano e non ti sente${dog && d <= R0 ? ': non ha ancora imparato il richiamo a distanza' : ''}.`); continue; }
    if (r.ab) { if (r.ab === bargeOn()?.id) { out.push(`${nm} è già a bordo con te.`); continue; } const bb = boatOf(r.ab), a = bb.ang + Math.PI; horseAshore(r, [bb.x + Math.cos(a) * 11, bb.y + Math.sin(a) * 11]); r.tied = true; }
    if (!voice || d < voice[2]) voice = [PET_VOICE[kind], dx / (d || 1), d];
    if (dog && r.tied && !r.loose) { out.push(`${nm} ti risponde, ${where}: è legato e non può venire.`); continue; }
    if (dog && n && n.foe && Math.random() > [.4, .7][petLvl()]) { out.push(`${nm} non molla: è troppo preso dalla lotta.`); continue; }
    if (!r.tied && !n) continue;
    if (!r.tied && d < 5 && !n.foe) { out.push(`${nm} drizza le orecchie: è già qui con te.`); continue; }
    if (!r.tied && !dog && isPocket(st.x) && d < 8) { out.push(`${nm} ti risponde da fuori: ti aspetta davanti alla porta.`); continue; }
    if (!n) { dog ? ensureDog(1e9) : soma ? ensureCargo(1e9) : ensureHorse(1e9); n = dog ? dogNpc() : soma ? cargoNpc() : horseNpc(); if (!n) continue; }
    let route = null;
    if (isPocket(n.x) && !sameRoom(n)) { route = exitRoute(n); if (!route) { out.push(`${nm} ti risponde da dentro un edificio, ${where}: la porta è chiusa e non può uscire.`); continue; } }
    const knot = !dog && r.tied; r.tied = dog ? null : false; if (dog) r.loose = false; n.tied = false; n.heel = 0; if (!dog) n.follow = true; n.trail = null;
    n.call = { t: 0, retry: 0, route, d };
    out.push(d < 5 ? `${nm} viene da te.` : `${nm} ti ha sentito: ${knot ? 'strattona la corda, il nodo si scioglie e ' : ''}arriva ${dog ? 'di corsa' : 'al galoppo'} da ${dirOf(dx, dy)}, ${Math.round(d)} m.`);
  }
  if (voice?.[0]) { const [k, pan, d] = voice; setTimeout(() => sfxPlay(k, pan, Math.min(.8, d / 120)), 900); }
  log(`Fischi con due dita. ${out.length ? out.join(' ') : P.length || st.horse ? 'Nessun altro dei tuoi animali è in giro.' : 'Non risponde nessuno: non hai ancora un animale tuo.'}`, out.length ? '#8fb36a' : undefined);
  noise(WHISTLE_NOISE, 'Il fischio');
}
// un passo dell'animale richiamato. false: è arrivato, da qui ti segue come al solito
function callStep(n, dt) {
  const c = n.call, dog = n.state === 'friend', D = NPC_DEF[n.type], sp = D.run * (dog ? 1 : .8);
  const done = () => { n.call = null; n.stuckT = 0; if (dog) n.heel = 6; return false; };
  c.t += dt; n.moving = false;
  if (sameRoom(n) && (isPocket(n.x) || Math.hypot(n.x - st.x, n.y - st.y) < (st.drive ? 5.5 : 3.2))) { if (c.d > 15 && !isPocket(n.x)) log(`${dog ? st.dog?.name : n.hname} ti ha raggiunto.`, '#8fb36a'); return done(); }
  const go = P => { // segue i punti del percorso, già scelto libero
    let left = sp * dt;
    while (left > 0 && P.length) { const [x, y] = P[0], d = Math.hypot(x - n.x, y - n.y); if (d > .01) n.dir = Math.atan2(y - n.y, x - n.x);
      if (d <= left) { [n.x, n.y] = P.shift(); left -= d; } else { n.x += (x - n.x) / d * left; n.y += (y - n.y) / d * left; left = 0; } }
    n.moving = true; n.speedNow = sp; };
  if (isPocket(n.x)) { // esce dall'edificio dalle porte aperte
    if (c.route?.length) go(c.route);
    if (!c.route?.length) { const b = buildingAt(Math.floor(n.x), Math.floor(n.y), st.mods); if (!b?.pocket) return done(); [n.x, n.y] = outSpot(b.out); c.route = null; }
    return true;
  }
  const inn = isPocket(st.x) ? buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods) : null; if (isPocket(st.x) && !inn) return done();
  if (distTo(n.x, n.y) > 170) return done(); // nel frattempo te ne sei andato: ti ritrova come sempre
  if (!c.goal || (c.retry -= dt) <= 0) { // dove sei adesso: se ti sei spostato, cambia strada
    c.retry = 1;
    const g = inn ? outSpot(inn.out) : besideSpot(n, { st, mods: st.mods, horseFits });
    if (g && (!c.goal || Math.hypot(g[0] - c.goal[0], g[1] - c.goal[1]) > 3)) {
      const ok = dog ? (x, y) => petFree(x, y, st.mods) : (x, y) => horseTileOk(x, y) && petFree(x, y, st.mods) || tileAt(x, y, st.mods).g === G.WATER && petFree(x, y, st.mods);
      c.goal = g; const P = findPath(Math.floor(n.x), Math.floor(n.y), Math.floor(g[0]), Math.floor(g[1]), false, 0, ok);
      c.path = P && P.map(([x, y]) => [x + .5, y + .5]); if (!P) c.jump ??= c.t + Math.hypot(g[0] - n.x, g[1] - n.y) / sp + 2; else c.jump = null;
    }
  }
  if (!c.goal) return c.t < 20 || done();
  if (c.path?.length) go(c.path);
  else if (c.jump && c.t < c.jump) return true; // chiuso da ogni parte: ci mette un po' di più, ma un varco lo trova
  else if (c.jump) { [n.x, n.y] = c.goal; }
  if (c.path?.length || Math.hypot(c.goal[0] - n.x, c.goal[1] - n.y) > 1.5) return true;
  if (inn) { const nm = dog ? st.dog?.name : n.hname;
    if (!dog) log(`${nm} è arrivato: ti aspetta fuori dalla porta.`, '#8fb36a');
    else if (exitBarr(inn)) { st.dog.tied = [n.x, n.y]; st.dog.loose = n.tied = true; log(`${nm} gratta alla porta, ma è barricata: ti aspetta fuori.`, '#e8d27a'); }
    else { [n.x, n.y] = inSpot(inn); log(`${nm} gratta alla porta: lo fai entrare.`, '#8fb36a'); } }
  return done();
}
function drawWhistle(c, r) { // le onde del fischio attorno a te
  const k = (performance.now() - whistleT) / 900; if (k > 1) return;
  const x = st.x * r.s - r.ox, y = st.y * r.s - r.oy; c.save(); c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const q = k * 1.4 - i * .2; if (q <= 0 || q >= 1) continue; c.strokeStyle = `rgba(232,210,122,${(1 - q) * .7})`; c.beginPath(); c.arc(x, y, r.s * (.6 + q * 5), 0, 6.283); c.stroke(); }
  c.restore();
}
// ---------- i tuoi animali: mangiano, bevono, si feriscono, guariscono, si legano ----------
const HORSE_FOOD = { fieno: 30, biada: 40, mela: 6, pane: 8 };
const DOG_FEED = { carne: 35, carne_cotta: 40, carne_salata: 30, tonno: 25, carne_scatola: 35, cracker: 10, biscotti: 10, pane: 12, razione: 30, formaggio: 20, salame: 25, pesce: 25, pesce_cotto: 38 };
const PET_WATER = ['acqua', 'acqua_bollita', 'acqua_filtrata', 'acqua_sporca'];
const PET_MED = { bende: 15, disinfettante: 10, erbe_med: 10, antibiotici_vet: 35, antibiotici: 25, kit_medico: 40, antidolorifici: 4 };
const STABLES = ['maneggio', 'fienile', 'cascina', 'barcone'];
// appesi alla sella: armi lunghe e attrezzi col manico, nelle custodie e alle cinghie (si possono legare anche dietro)
const SADDLE_HANG = new Set(['fucile', 'fucile_ass', 'carabina', 'pompa', 'balestra', 'arco', 'arco_compound', 'lancia', 'machete', 'mazza', 'tomahawk', 'piccozza', 'ascia', 'ascia_pietra', 'martello', 'sega', 'pala', 'pala_pieghevole', 'zappa', 'piede_porco', 'chiave_inglese', 'canna_pesca', 'canna_impro', 'guadino', 'corda', 'pentola', 'lampada', 'ciaspole', 'catene', 'estintore', 'tanica']);
// legati dietro la sella: i colli ingombranti, più tutto quello che si può appendere
const BULKY = new Set([...SADDLE_HANG, 'cassa_legno', 'sacco_pelo', 'sacco_pelo_n', 'coperta', 'tenda', 'plastica', 'fieno', 'biada', 'ramo', 'legno', 'asse', 'tubo', 'tondino', 'lamiera', 'rete', 'filo_spinato', 'pannello', 'batt_auto', 'motore', 'ruota', 'cemento', 'sabbia', 'sacco_sabbia', 'terra', 'generatore_p', 'pannello_p', 'accumulo', 'stufetta', 'piastra', 'cb']);
// quanto porta il cavallo principale (con sella e borse) e quanto quello da trasporto: a lui si lega qualsiasi cosa sulla schiena, senza sella né borse
const LOAD_MAIN = { bagL: 80, bagKg: 60, hangN: 8, hangKg: 25, backN: 8, backKg: 50 }, CARGO_KG = 220;
const canLoad = r => r === st.cargoHorse || r.saddle;
const cargoKg = r => sumKg(r.back || {});
const RIDER_KG = 35; // quello che hai addosso tu: fino a qui il cavallo non se ne accorge
function petFix(r, kind) { if (!r) return r; r.max ??= NPC_DEF[kind].hp; r.food ??= 70; r.drink ??= 70; r.hp ??= r.max; return r; }
const pct = v => Math.round(Math.max(0, Math.min(100, v)));
const needTxt = (v, w) => v < 10 ? `<strong style="color:#d04a3a">${w} grave</strong>` : v < 30 ? `<strong style="color:#e8a03a">${w}</strong>` : '';
function petStatus(r, kind) {
  const hp = Math.round(r.hp), wound = r.hp < r.max * 0.5 ? (st.t - (r.treated ?? -1e9) < 1440 ? 'ferito, medicato' : 'ferito: senza cure non guarisce') : r.hp < r.max * 0.9 ? 'qualche graffio, guarisce da solo se mangia e beve' : 'in forma';
  return `<p class="need">Salute ${hp}/${r.max} (${wound}) · Sazietà ${pct(r.food)}% · Acqua ${pct(r.drink)}%${kind === 'cavallo' ? ` · Fiato ${pct(r.stam ?? 100)}%` : ''}</p>`;
}
// acqua per gli animali: fiumi, fossi, laghi, o l'abbeveratoio di stalle e maneggi
function petWaterNear(x, y, R = 3) {
  if (isolaUp('stalla') && suIsola(x, y)) return 'l\'abbeveratoio';
  const q = R > 5 ? 2 : 1; for (let dy = -R; dy <= R; dy += q) for (let dx = -R; dx <= R; dx += q) if (tileAt(Math.floor(x) + dx, Math.floor(y) + dy, st.mods).g === G.WATER) return 'il fosso';
  for (let dy = -14; dy <= 14; dy += 2) for (let dx = -14; dx <= 14; dx += 2) { const b = buildingAt(Math.floor(x) + dx, Math.floor(y) + dy, st.mods); if (b && STABLES.includes(b.kind)) return 'l\'abbeveratoio'; }
  return null;
}
// dove il cavallo trova da mangiare da solo: erba dei prati e dei pascoli, stoppie nei campi, foglie, ghiande e
// germogli nel bosco e tra gli arbusti. Sotto la cenere dei primi giorni l'erba rende meno; nella neve niente
const GRAZE = { 30: [16, 85, 'erba dei prati'], 100: [16, 85, 'erba del pascolo'], 40: [10, 70, 'stoppie e erba ai bordi dei campi'], 20: [10, 70, 'germogli tra gli arbusti'], 10: [8, 65, 'foglie, ghiande e germogli nel bosco'], 90: [6, 55, 'erba di palude'] };
function grazeAt(x, y) {
  const tx = Math.floor(x), ty = Math.floor(y); if (buildingAt(tx, ty, st.mods)) return null;
  if (elevAt(x * TILE, y * TILE) > snowLine) return null;
  const t = tileAt(tx, ty, st.mods); let g = GRAZE[landAt(x * TILE, y * TILE)];
  if (!g && (t.g === G.GRASS || t.g === G.FIELD)) g = [8, 60, 'erba dei giardini'];
  if (!g || t.g === G.SNOW || t.g === G.ROAD || t.g === G.WALK) return null;
  const sd = snowDepth(elevAt(x * TILE, y * TILE)); if (sd > 40) return null; // sotto mezzo metro di neve non trova niente
  const ash = day() <= 3 ? 0.6 : 1, sn = sd > 8 ? 0.4 : 1; return { rate: g[0] * ash * sn, cap: g[1], what: sn < 1 ? g[2] + ', scavando nella neve' : g[2] };
}
function petsTick() {
  const last = st.petT ?? st.t, hrs = (st.t - last) / 60; st.petT = st.t;
  if (hrs <= 0 || hrs > 24 * 20) return;
  const list = [];
  if (st.horse || st.parkedHorse) list.push(['cavallo', petFix(st.horse || st.parkedHorse, 'cavallo'), st.horse ? null : horseNpc()]);
  if (st.cargoHorse) list.push(['cavallo', petFix(st.cargoHorse, 'cavallo'), cargoNpc()]);
  if (st.dog) list.push([petKind(), petFix(st.dog, petKind()), dogNpc()]);
  for (const [kind, r, n] of list) {
    if (n) r.hp = Math.min(r.hp, n.hp);
    const tr = kind === 'cavallo' && rimOf(r); if (tr) { r.x = tr.x; r.y = tr.y; for (const k of ['fieno', 'biada']) while (tr.cargo[k] > 0 && r.food < 65) { boxTake(tr.cargo, k, 1); depoNote('vc' + tr.id, '', k, -1); r.food += HORSE_FOOD[k]; } } // nel rimorchio: il fieno del gavone finisce nella rete davanti al muso
    const horse = kind === 'cavallo', cargo = r === st.cargoHorse, giu = fermo(r), at = giu && petAt(r, n), px = at ? at[0] : n ? n.x : st.x, py = at ? at[1] : n ? n.y : st.y; // legato: conta il posto dov'è, anche se sei lontano
    r.food -= hrs * (horse ? 2.8 : 2); r.drink -= hrs * (horse ? 4 : 3.5);
    if (horse && !tr && !rainK() && (n || giu || !moving)) { const gz = grazeAt(px, py); if (gz && r.food < gz.cap) r.food = Math.min(gz.cap, r.food + hrs * gz.rate * (n || giu ? 1 : 0.6)); } // pascola da solo dove trova da mangiare
    if (horse && isolaUp('stalla') && suIsola(px, py)) while (st.isola.hay > 0 && r.food < 65) { st.isola.hay--; r.food += 30; } // sull'isola: la mangiatoia sotto la tettoia
    { const b = horse && r.ab && boatOf(r.ab); while (b && b.hay > 0 && r.food < 65) { b.hay--; r.food += 30; } } // a bordo: il fieno nella mangiatoia
    if (giu && alCampo(px, py)) while (r.food < 65 && !list.some(([k, q]) => q !== r && k === kind && fermo(q) && q.hp > 0 && q.food < r.food)) { const v = mangiaCampo(r, kind); if (!v) break; r.food += v; } // quello che gli hai lasciato a terra: prima chi ha più fame
    const sete = r.drink < 95, wn = sete && (giu && !n && r.h2o || (n || r.ab || giu) && petWaterNear(px, py, giu ? CORDA : 3)); if (n && sete) r.h2o = giu && wn ? 1 : 0; if (wn && (!horse || cargo || giu || !st.horse)) r.drink = 100; // da solo beve se c'è acqua lì accanto
    r.food = Math.max(0, Math.min(100, r.food)); r.drink = Math.max(0, Math.min(100, r.drink));
    const treated = st.t - (r.treated ?? -1e9) < 1440;
    if (r.food <= 0 || r.drink <= 0) r.hp -= hrs * r.max * 0.015;
    else if (r.food > 30 && r.drink > 30 && r.hp < r.max && (r.hp >= r.max * 0.5 || treated)) r.hp = Math.min(r.max, r.hp + hrs * r.max * (treated ? 0.04 : 0.02));
    const nm = r.name || (horse ? 'Il cavallo' : 'Il cane');
    if (r.food < 25 && !r.wf) { r.wf = 1; log(`${nm} ha fame${horse ? ': fieno, biada, mele o pane' : ': carne, scatolette, pane'}. Clic destro su di lui per dargli da mangiare.`, '#e8d27a'); } else if (r.food > 40) r.wf = 0;
    if (r.drink < 25 && !r.wd) { r.wd = 1; log(`${nm} ha sete. Portalo a un fosso o a un abbeveratoio, o dagli dell'acqua.`, '#e8d27a'); } else if (r.drink > 40) r.wd = 0;
    if (r.hp <= 0) {
      log(horse ? `${nm} crolla sulle ginocchia e non si rialza più. ${r.food <= 0 || r.drink <= 0 ? 'Fame e sete l\'hanno finito.' : 'Le ferite erano troppo gravi.'}` : `${nm} si accuccia, ti guarda un'ultima volta e chiude gli occhi.`, '#d04a3a');
      if (r.name) addio(st, r.name, `${r.name} è morto. ${r.food <= 0 || r.drink <= 0 ? 'Aveva fame e sete, e non me ne sono accorto in tempo.' : 'Le ferite erano troppo gravi.'}`, luogo());
      if (cargo) loseCargoHorse();
      if (n) { n.hp = 0; addBody?.(n, false); }
      if (cargo) continue;
      if (horse) { if (st.horse) { st.horse = null; st.running = false; } st.parkedHorse = null; } else st.dog = null;
      continue;
    }
    if (n) n.hp = r.hp;
  }
}
// ---------- lasciare gli animali in un posto e tornare a prenderli ----------
// Legati con la corda lunga: arrivano all'acqua entro CORDA metri, brucano quello che c'è lì attorno e mangiano quello che gli
// lasci a terra (st.campo.k: il mucchio, uno solo). Il tempo passa anche per loro (petsTick). Sulle carte sono fra le mete.
const CORDA = 12;
const fermo = r => !r.ab && !r.rim && !!(r.tied || r.wait);
const lasciati = () => myPets().filter(([r, n]) => fermo(r) && petAt(r, n));
const conTe = () => [...(st.horse ? [[st.horse, null, 'cavallo']] : []), ...myPets().filter(([r, n]) => n && !r.ab && !r.rim && !fermo(r) && (r === st.dog || n.follow) && distTo(n.x, n.y) < 40)];
function gruppiLasciati() { // chi sta entro 40 m sta insieme; quelli qui accanto non sono una meta
  const G2 = []; for (const p of lasciati()) { const [x, y] = petAt(p[0], p[1]); if (isPocket(x) || distTo(x, y) < 30) continue; const g = G2.find(g => { const [a, b] = petAt(g[0][0], g[0][1]); return Math.hypot(a - x, b - y) < 40; }); if (g) g.push(p); else G2.push([p]); }
  return G2;
}
const cibiDi = kind => kind === 'cavallo' ? HORSE_FOOD : TAME[kind] ? Object.fromEntries(TAME[kind].food.map(k => [k, DOG_FEED[k] || 25])) : DOG_FEED;
const mucchio = () => st.campo && st.cont[st.campo.k] || {};
const alCampo = (x, y) => !!st.campo && Math.hypot(st.campo.x - x, st.campo.y - y) < 25;
function mangiaCampo(r, kind) { // il prossimo boccone dal mucchio: quanto sazia, o 0
  const box = mucchio(), F = cibiDi(kind), k = Object.keys(box).find(k => box[k] > 0 && F[k]); if (!k) return 0;
  boxTake(box, k, 1); depoNote(st.campo.k, '', k, -1);
  if (!Object.keys(box).length) { const [x, y] = st.campo.k.split(',').map(Number); if (tileAt(x, y, st.mods).o === O.BAG) setTile(x, y, null, 0); delete st.cont[st.campo.k]; st.campo.k = null; }
  return F[k];
}
function campoOre([r, n, kind]) { // [ore prima che patisca la fame, ore prima che patisca la sete] (Infinity: se la cava da solo)
  petFix(r, kind); const [x, y] = petAt(r, n) || [st.x, st.y], box = alCampo(x, y) ? mucchio() : {}, F = cibiDi(kind), gz = kind === 'cavallo' && grazeAt(x, y);
  return [gz && gz.cap > 30 && gz.rate > 3 ? Infinity : (r.food + Object.entries(box).reduce((a, [k, q]) => a + (F[k] || 0) * q, 0)) / (kind === 'cavallo' ? 2.8 : 2), petWaterNear(x, y, CORDA) || !n && r.h2o ? Infinity : r.drink / (kind === 'cavallo' ? 4 : 3.5)];
}
const giorniTxt = h => h < 1 ? 'meno di un\'ora' : h < 1.5 ? 'un\'ora' : h < 36 ? `circa ${Math.round(h)} ore` : `circa ${Math.round(h / 24)} giorni`;
function campoTxt(g) { // come se la cavano senza di te
  const m = i => g.map(p => [campoOre(p)[i], p[0].name]).sort((a, b) => a[0] - b[0])[0], [f, fn] = m(0), [w, wn] = m(1);
  return `${w === Infinity ? 'Acqua: ci arrivano da soli.' : `Acqua: qui non ce n'è, a ${wn} basta per ${giorniTxt(w)}.`} ${f === Infinity ? 'Cibo: trovano da brucare.' : f < 1 ? `Cibo: ${fn} non ha più niente da mangiare.` : `Cibo: a ${fn} basta per ${giorniTxt(f)}.`}`;
}
function lasciaAnimali() { // tutti insieme, qui. true: fatto
  if (st.horse) { toggleHorse(); if (st.horse) return false; }
  const G2 = conTe(); if (!G2.length) return false;
  if (st.boat || waterHere()) { log('Prima portali all\'asciutto.'); return false; }
  const [cx, cy] = horseSpot(gx(), gy()) || [gx(), gy()]; let i = 0;
  for (const [r, n, kind] of G2) {
    if (r === st.cargoHorse && G2.some(([q]) => q === st.parkedHorse)) continue; // resta alla corda del principale
    if (!isPocket(n.x) && (tileAt(Math.floor(n.x), Math.floor(n.y), st.mods).g === G.WATER || distTo(n.x, n.y) > 12)) [n.x, n.y] = horseSpot(cx + 1 + i++, cy + 1) || [cx, cy];
    n.call = null; n.tied = true; n.moving = false;
    if (kind === 'cavallo') { r.tied = true; r.x = n.x; r.y = n.y; n.follow = false; n.home = [n.x, n.y]; }
    else { r.tied = [n.x, n.y]; r.loose = petLvl() > 0; }
  }
  ensureCargo(); const c = st.cargoHorse, cn = cargoNpc(); if (c && cn && c.wait) { if (tileAt(Math.floor(cn.x), Math.floor(cn.y), st.mods).g === G.WATER) [cn.x, cn.y] = horseSpot(cx - 2, cy - 1) || [cx, cy]; c.x = cn.x; c.y = cn.y; cn.trail = null; }
  const L2 = lasciati(), [x, y] = petAt(L2[0][0], L2[0][1]); if (!alCampo(x, y)) st.campo = { x, y, k: null };
  passTime(5); log(`Lasci qui ${nomi(G2.map(([r]) => r))}, con la corda lunga. ${campoTxt(G2)} Il posto è segnato fra gli obiettivi (L) e sulla carta.`, '#8fb36a'); save(); return true;
}
function riprendiAnimali() {
  const G2 = lasciati().filter(([r, n]) => n && distTo(n.x, n.y) < 40); if (!G2.length) return;
  for (const [r, n, kind] of G2) { n.call = null; n.tied = false; n.trail = null; if (kind === 'cavallo') { r.tied = false; n.follow = true; } else { r.tied = null; r.loose = false; } }
  ensureCargo(); const box = mucchio(), resta = alCampo(...petAt(G2[0][0], G2[0][1])) && Object.keys(box).length;
  log(`Sciogli le corde: ${nomi(G2.map(([r]) => r))} ${G2.length > 1 ? 'vengono' : 'viene'} con te.${resta ? ' A terra è rimasto del cibo: riprendilo, se ti serve.' : ''}`, '#8fb36a'); if (!lasciati().length && !resta) st.campo = null; save();
}
function campoPanel() {
  const near = lasciati().filter(([r, n]) => n && distTo(n.x, n.y) < 15); if (!near.length) return;
  const [cx, cy] = petAt(near[0][0], near[0][1]); if (!alCampo(cx, cy)) st.campo = { x: cx, y: cy, k: null };
  const box = mucchio(), quali = new Set(near.flatMap(([, , k]) => Object.keys(cibiDi(k)))), mio = [...quali].filter(k => ITEMS[k] && spareOf(k) > 0), giu = Object.entries(box).filter(([k, q]) => q > 0 && quali.has(k));
  const chi = near.map(p => { const [r, n, kind] = p, [f, w] = campoOre(p); return `<div class="it"><div>${esc(r.name)}<small>Sazietà ${pct(r.food)}% · acqua ${pct(r.drink)}% · ${f === Infinity ? 'trova da brucare' : `cibo per ${giorniTxt(f)}`} · ${w === Infinity ? 'arriva all\'acqua' : `acqua per ${giorniTxt(w)}`}</small></div><div class="row"><button data-chi="${kind === 'cavallo' ? n.id : 'dog'}">Cure</button></div></div>`; }).join('');
  openModal('I tuoi animali', `<p>Ti aspettano qui, legati con la corda lunga. Mangiano quello che gli lasci a terra, un po' per volta, e se c'è acqua entro ${CORDA} metri bevono da soli.</p><div class="list">${chi}</div>
    <h4>Da mangiare, a terra</h4><p class="need">${giu.length ? giu.map(([k, q]) => `${esc(ITEMS[k].n)} ×${q}`).join(', ') : 'Niente.'}</p>
    <div class="list">${mio.map(k => `<div class="it"><div>${esc(ITEMS[k].n)}<small>ne hai ${spareOf(k)}</small></div><div class="row"><button data-giu="${k}">Lascia</button>${spareOf(k) > 1 ? `<button data-tutti="${k}">Tutti</button>` : ''}</div></div>`).join('') || '<p class="k">Con te non hai niente che mangino: fieno, biada, mele o pane per i cavalli; carne, pesce, scatolette per il cane.</p>'}</div>
    <div class="row" style="margin-top:10px"><button class="pri" id="cVia">Riprendili con te</button><button id="cChiudi">Chiudi</button></div>`, b => {
    const giuDa = (k, q) => { const at = st.campo.k && st.cont[st.campo.k] ? st.campo.k : dropSpot(cx + 1, cy, undefined, true); if (!at) return log('Qui a terra non c\'è posto.'); st.campo.k = at; add(k, -q); putAt(at, k, q); depoNote(at, 'Il cibo dei tuoi animali', k, q); campoPanel(); };
    b.querySelectorAll('[data-giu]').forEach(e => e.onclick = () => giuDa(e.dataset.giu, 1)); b.querySelectorAll('[data-tutti]').forEach(e => e.onclick = () => giuDa(e.dataset.tutti, spareOf(e.dataset.tutti)));
    b.querySelectorAll('[data-chi]').forEach(e => e.onclick = () => e.dataset.chi === 'dog' ? myDogPanel(dogNpc()) : horsePanel(npcs.find(n => n.id === +e.dataset.chi)));
    b.querySelector('#cVia').onclick = () => { closeModal(); riprendiAnimali(); }; b.querySelector('#cChiudi').onclick = () => closeModal();
  });
}
// da mangiare, da bere, medicine: pulsanti comuni ai pannelli del cavallo e del cane
function petCareHtml(kind, r, src) {
  const foods = Object.keys(kind === 'cavallo' ? HORSE_FOOD : DOG_FEED).filter(k => ITEMS[k] && (has(k) || (src?.[k] > 0)) && (!TAME[kind] || TAME[kind].food.includes(k)));
  const wat = PET_WATER.filter(k => ITEMS[k] && has(k)), meds = Object.keys(PET_MED).filter(k => ITEMS[k] && has(k));
  let h = '<div class="list">';
  h += foods.length ? foods.map(k => `<div class="it"><div>Dagli ${esc(ITEMS[k].n.toLowerCase())}<small>${has(k) ? 'ne hai ' + st.inv[k] : ''}${src?.[k] ? `${has(k) ? ' · ' : ''}${r === st.cargoHorse ? 'sulla schiena' : 'nelle borse'} ${src[k]}` : ''}</small></div><div class="row"><button data-pfeed="${k}">Dai</button></div></div>`).join('')
    : `<p class="need">Non hai niente da dargli${kind === 'cavallo' ? ': fieno (dalle balle nei fienili e nei maneggi), biada, mele o pane' : ': carne, scatolette, pane, cracker'}.</p>`;
  const wn = petWaterNear(...petPos(kind, r));
  h += `<div class="it"><div>Fallo bere<small>${wn ? `C'è ${wn} qui vicino: beve finché vuole.` : wat.length ? (kind === 'cavallo' ? 'Una bottiglia per un cavallo è poco: meglio un fosso o un abbeveratoio.' : 'Gli versi una bottiglia in una ciotola improvvisata.') : 'Niente acqua qui: cerca un fosso, un fiume o l\'abbeveratoio di una stalla.'}</small></div><div class="row"><button data-pdrink="1" ${wn || wat.length ? '' : 'disabled'}>Bevi</button></div></div>`;
  if (r.hp < r.max) h += meds.length ? meds.map(k => `<div class="it"><div>Medicalo: ${esc(ITEMS[k].n.toLowerCase())}<small>ne hai ${st.inv[k]}</small></div><div class="row"><button data-pmed="${k}">Medica</button></div></div>`).join('')
    : `<p class="need">${r.hp < r.max * 0.5 ? 'È ferito e da solo non guarisce: servono bende, disinfettante, erbe medicinali o antibiotici veterinari.' : 'Ha qualche graffio: se mangia e beve guarisce da solo.'}</p>`;
  return h + '</div>';
}
function petNpc(kind, r) { return kind !== 'cavallo' ? dogNpc() : r === st.cargoHorse ? cargoNpc() : st.horse ? null : horseNpc(); }
function petPos(kind, r) { const n = petNpc(kind, r) || rimOf(r); return n ? [n.x, n.y] : [st.x, st.y]; }
function petCareBind(b, kind, r, src, again) {
  const nm = r.name || 'Lui';
  b.querySelectorAll('[data-pfeed]').forEach(x => x.onclick = () => {
    const k = x.dataset.pfeed, v = (kind === 'cavallo' ? HORSE_FOOD : DOG_FEED)[k];
    if (src?.[k] > 0) { src[k]--; if (!src[k]) delete src[k]; } else add(k, -1);
    r.food = Math.min(100, r.food + v); passTime(2); train('allevamento', 1);
    log(r.food >= 95 ? `${nm} mangia tutto, poi si volta: è sazio.` : `${nm} mangia con avidità.`, '#8fb36a'); again();
  });
  b.querySelectorAll('[data-pdrink]').forEach(x => x.onclick = () => {
    const wn = petWaterNear(...petPos(kind, r));
    if (wn) { r.drink = 100; passTime(5); log(`${nm} beve a lungo da ${wn}.`, '#8fb36a'); }
    else { const k = PET_WATER.find(w => has(w)); add(k, -1); if (ITEMS[k].empty) add(ITEMS[k].empty, 1); r.drink = Math.min(100, r.drink + (kind === 'cavallo' ? 8 : 35)); passTime(1); log(`${nm} beve ${kind === 'cavallo' ? 'la bottiglia in due sorsi. Ne vorrebbe ancora.' : 'tutto e si lecca il muso.'}`, '#8fb36a'); }
    again();
  });
  b.querySelectorAll('[data-pmed]').forEach(x => x.onclick = () => {
    const k = x.dataset.pmed; add(k, -1); passTime(10); train('soccorso', 2);
    r.hp = Math.min(r.max, r.hp + PET_MED[k] * (kind === 'cavallo' ? 1.5 : 0.6)); r.treated = st.t;
    const n = petNpc(kind, r); if (n) n.hp = r.hp;
    log(`Pulisci e fasci le ferite di ${nm}. ${kind === 'cavallo' ? 'Scalcia una volta, poi si lascia fare.' : 'Guaisce, ma ti lascia fare.'} Medicato: nei prossimi giorni guarisce più in fretta.`, '#8fb36a'); again();
  });
}
// il pannello del tuo cavallo: stato, cure, sella e borse, legalo o portalo con te
function horsePanel(n, rec) { // rec: la scheda, quando il cavallo è nel rimorchio
  const r = petFix(rec || horseRec(n), 'cavallo'); if (!r) return; const tr = rimOf(r);
  const soma = r === st.cargoHorse, main = st.horse || st.parkedHorse, up = r === st.horse, M = LOAD_MAIN, feedBox = soma ? r.back ??= {} : r.bags ? r.bagsIn : null;
  if (!soma) { r.bagsIn ??= {}; r.hang ??= {}; r.back ??= {}; }
  const near = tr ? rimNear(tr) : horseHere(n);
  let html = `<p>${up ? `Sei in sella a ${esc(r.name)}.` : tr ? `${esc(r.name)} è nel rimorchio, al riparo sulla paglia. Mangia da solo il fieno e la biada che metti nel gavone; l'acqua devi dargliela tu.` : r.ab ? `${esc(r.name)} è a bordo del barcone, all'asciutto sulla paglia.` : r.tied ? `${esc(r.name)} è legato qui: ti aspetta finché non torni, o finché non fischi (.).` : soma && main ? `Cavallo da trasporto: è legato dietro a ${esc(main.name)} e lo segue ovunque.` : `${esc(r.name)} ti segue, tenuto per le redini.`} ${soma ? `Porta fino a ${CARGO_KG} kg, legati sulla schiena.` : r.saddle ? (r.bags ? 'Sella e borse da sella.' : 'Sellato, senza borse.') : 'Senza sella: lo monti a pelo e non può portare carico.'}</p>` + petStatus(r, 'cavallo');
  html += `<h4>Cure</h4>` + petCareHtml('cavallo', r, near ? feedBox : null);
  if (!tr) { const gz = grazeAt(n ? n.x : st.x, n ? n.y : st.y);
    html += `<div class="list"><div class="it"><div>Lascialo pascolare<small>${rainK() ? 'Sotto questa pioggia no.' : gz ? `Qui trova ${gz.what}: da solo arriva a sazietà ${gz.cap}%${r.food >= gz.cap ? ', e ci è già' : ''}. Mangia anche mentre lo lasci legato o fermo.` : 'Qui non c\'è niente da brucare: cerca prati, campi o un bosco.'}</small></div><div class="row"><button data-h="pascola" ${gz && !rainK() && near && r.food < gz.cap ? '' : 'disabled'}>Un'ora al pascolo</button></div></div></div>`; }
  html += `<h4>${soma ? 'Carico' : 'Sella e carico'}</h4><div class="list">`;
  if (soma) html += `<div class="it"><div>Roba legata sulla schiena<small>${bagSummary(r)}${near ? '' : ' · Avvicinati al cavallo per prendere o mettere roba.'}</small></div><div class="row"><button data-h="carico" ${near ? '' : 'disabled'}>Apri</button></div></div>`;
  if (!r.saddle && !soma) html += `<div class="it"><div>Mettigli la sella<small>${has('sella') ? 'Con la sella puoi appendere borse, armi e attrezzi e legare il carico dietro.' : 'Non hai una sella: nei maneggi, nell\'armadio dei finimenti.'}</small></div><div class="row"><button data-h="sella" ${has('sella') && near ? '' : 'disabled'}>Sella</button></div></div>`;
  if (r.saddle && !r.bags) html += `<div class="it"><div>Appendi le borse da sella<small>${has('borse_sella') ? `Due bisacce: ${M.bagL} litri, fino a ${M.bagKg} kg che porta lui.` : 'Non hai borse da sella: nei maneggi, con i finimenti.'}</small></div><div class="row"><button data-h="borse" ${has('borse_sella') && near ? '' : 'disabled'}>Appendi</button></div></div>`;
  if (r.saddle) html += `<div class="it"><div>Borse, armi e attrezzi, carico dietro<small>${bagSummary(r)}${near ? '' : ' · Avvicinati al cavallo per prendere o mettere roba.'}</small></div><div class="row"><button data-h="carico" ${near ? '' : 'disabled'}>Apri</button></div></div>`;
  if (r.saddle && !up) html += `<div class="it"><div>Togligli la sella<small>${cargoN(r) ? 'Prima togli tutto il carico.' : 'Sella e borse le prendi tu, e pesano, oppure le posi a terra.'}</small></div><div class="row"><button data-h="togli" ${!cargoN(r) && near ? '' : 'disabled'}>Togli</button><button data-h="posa" ${!cargoN(r) && near ? '' : 'disabled'}>Posa a terra</button></div></div>`;
  html += '</div><div class="row" style="margin-top:10px">';
  const dis = near ? '' : 'disabled';
  if (conTe().length > 1 && !r.tied) html += '<button data-h="campo">Lasciali tutti qui</button>';
  if (n && !up) html += `${soma && main ? '' : `<button class="pri" data-h="monta" ${dis}>Monta</button>`}<button data-h="${r.tied ? 'slega' : 'lega'}" ${dis}>${!r.tied ? 'Legalo qui' : soma && main ? `Legalo dietro a ${esc(main.name)}` : 'Slegalo: seguimi'}</button><button data-h="libera" ${near && !r.saddle && !(soma && cargoN(r)) ? '' : 'disabled'} title="Prima togli il carico${soma ? '' : ' e la sella'}">Lascialo andare</button>`;
  html += '<button data-h="chiudi">Chiudi</button></div>';
  openModal(r.name, html, b => {
    const again = () => horsePanel(n, rec);
    petCareBind(b, 'cavallo', r, near ? feedBox : null, again);
    b.querySelectorAll('[data-h]').forEach(x => x.onclick = () => {
      const a = x.dataset.h; if (r.ab && ['monta', 'slega', 'libera'].includes(a)) { closeModal(); return log(`${r.name} è sul barcone: scende con te quando sbarchi a riva, o se lo chiami da terra col fischio.`, '#e8d27a'); }
      if (a === 'sella') { add('sella', -1); r.saddle = true; passTime(5); log(`Selli ${r.name}: sottosella, sella, sottopancia tirato.`, '#8fb36a'); return again(); }
      if (a === 'borse') { add('borse_sella', -1); r.bags = true; passTime(2); log('Appendi le borse ai lati della sella e le fissi alle cinghie.', '#8fb36a'); return again(); }
      if (a === 'togli') { add('sella', 1); if (r.bags) add('borse_sella', 1); r.saddle = r.bags = false; passTime(5); log(`Togli la sella a ${r.name}.`); return again(); }
      if (a === 'posa') { const no = groundNo(); if (no) { log(no); return again(); }
        const g = movePlaces().find(p => p.id === 'gnd'); g.put('sella', 1); if (r.bags) g.put('borse_sella', 1); r.saddle = r.bags = false; passTime(5); log(`Togli la sella a ${r.name} e la posi a terra.`); return again(); }
      if (a === 'carico') return openAllInventory(false, r);
      if (a === 'pascola') { const f0 = r.food; petsTick(); passTime(60); petsTick(); log(`${r.name} bruca a testa bassa, strappando ${grazeAt(n ? n.x : st.x, n ? n.y : st.y)?.what || 'quello che trova'}. Sazietà ${Math.round(f0)}% → ${Math.round(r.food)}%.`, '#8fb36a'); return again(); }
      if (a === 'campo') { closeModal(); if (lasciaAnimali()) campoPanel(); return; }
      if (a === 'monta') return mountHorse(n);
      if (a === 'libera') { closeModal(); addio(st, r.name, `Ho lasciato libero ${r.name}. È rimasto un momento a guardarmi, poi se n'è andato.`, luogo()); if (soma) st.cargoHorse = null; else st.parkedHorse = null; Object.assign(n, { lead: false, follow: false, tied: false, hname: null, state: 'wander', t: 0 }); return log(`Togli la cavezza a ${r.name}. Resta un momento a guardarti, poi si allontana.`); }
      if (a === 'lega') { if (n) n.call = null; r.tied = true; if (n) { n.tied = true; n.follow = false; n.home = [n.x, n.y]; r.x = n.x; r.y = n.y; } log(`Leghi ${r.name} ${has('corda') ? 'con la corda ' : 'per le redini '}a un palo, con un nodo a sgancio rapido. Ti aspetta qui: se fischi (.) ti raggiunge.`, '#8fb36a'); return again(); }
      if (a === 'slega' && soma && main) { const at = leadAnchor();
        if (!at || Math.hypot(at[0] - n.x, at[1] - n.y) > 25) { log(`${main.name} è troppo lontano: portalo qui vicino.`); return again(); }
        r.tied = n.tied = false; n.follow = true; n.trail = null; log(`Leghi ${r.name} dietro a ${main.name}: lo segue.`, '#8fb36a'); return again(); }
      if (a === 'slega') { r.tied = false; if (n) { n.tied = false; n.follow = true; } log(`Sleghi ${r.name}: ti segue.`, '#8fb36a'); return again(); }
      closeModal();
    });
  });
}
const sumKg = o => Object.entries(o).reduce((a, [k, q]) => a + (ITEMS[k]?.w || 0) * q, 0);
const sumL = o => Object.entries(o).reduce((a, [k, q]) => a + volOf(k) * q, 0);
const sumN = o => Object.values(o).reduce((a, q) => a + q, 0);
const fmtN = v => v.toFixed(1).replace('.', ',').replace(/,0$/, '');
const cargoN = r => sumN(r.bagsIn || {}) + sumN(r.hang || {}) + sumN(r.back || {});
function bagSummary(r) { const M = LOAD_MAIN; if (r === st.cargoHorse) return `${fmtN(cargoKg(r))}/${CARGO_KG} kg legati sulla schiena`; return `${r.bags ? `Borse ${fmtN(sumL(r.bagsIn))}/${M.bagL} L, ${fmtN(sumKg(r.bagsIn))}/${M.bagKg} kg` : 'Niente borse'} · alla sella ${sumN(r.hang)}/${M.hangN} pezzi, ${fmtN(sumKg(r.hang))}/${M.hangKg} kg (armi, pale, seghe, asce...) · dietro ${sumN(r.back)}/${M.backN} colli, ${fmtN(sumKg(r.back))}/${M.backKg} kg (sacco a pelo, tenda, fieno, assi...)`; }
// il pannello del tuo cane
// addestramento del compagno: ogni livello lo rende una guardia migliore (morde più forte, si mette in mezzo più spesso).
// Non puoi insegnargli più di quanto sai tu: il livello massimo è il tuo livello nell'abilità Animali.
const PET_LVL = ['Appena addomesticato', 'Seduto e resta', 'Richiamo a distanza', 'Guardia', 'Attacco a comando', 'Guardia del corpo'];
const petLvl = () => st.dog?.lvl || 0;
// Esperienza in battaglia: ogni scontro affrontato con te lo rende più forte per sempre, senza un tetto. I primi contano di
// più: +10% dopo uno scontro, +32% dopo 10, +100% dopo 100. Vale per morso e salute massima; precisione, difesa e schivata seguono.
const petForza = (r = st.dog) => .1 * Math.sqrt(r?.scontri || 0);
const PET_RANGO = [[100, 'Leggenda'], [50, 'Terrore dei predoni'], [25, 'Veterano'], [10, 'Combattente'], [3, 'Ha già lottato'], [1, 'Prime cicatrici'], [0, 'Mai messo alla prova']];
const petRango = (r = st.dog) => PET_RANGO.find(([k]) => (r?.scontri || 0) >= k)[1];
const forzaTxt = r => `+${fmtN(petForza(r) * 100)}%`;
const scontriTxt = r => `${r.scontri || 0} ${r.scontri === 1 ? 'scontro' : 'scontri'}`;
const petMax = (r, kind) => Math.round(NPC_DEF[kind].hp * (1 + petForza(r)));
const petDodge = n => Math.min(.45, (CB_SPEC[n.type]?.dodge || 0) + .08 * petForza());
function petCresce(n) { // alla fine di uno scontro in cui era con te
  const r = st.dog; if (!r || !n || n.hp <= 0) return;
  const was = petRango(r), m0 = petFix(r, petKind()).max; r.scontri = (r.scontri || 0) + 1;
  r.max = Math.max(m0, petMax(r, petKind())); r.hp = Math.min(r.max, n.hp + r.max - m0); n.max = r.max; n.hp = r.hp;
  log(`${r.name} esce più forte dallo scontro: forza ${forzaTxt(r)} (${scontriTxt(r)}), salute massima ${r.max}.${petRango(r) !== was ? ` Ora è: ${petRango(r).toLowerCase()}.` : ''}`, '#8fb36a');
}
const petEspHtml = r => `<h4>Esperienza in battaglia</h4><p class="need">${petRango(r)} · ${scontriTxt(r)} al tuo fianco · forza ${forzaTxt(r)} (morso e salute massima)${r.scontri ? '; è anche più preciso, più svelto a schivare e più pronto a difenderti' : ''}. Ogni combattimento affrontato con te lo rende più forte, per sempre: il prossimo lo porta a ${forzaTxt({ scontri: (r.scontri || 0) + 1 })}.</p>`;
function petTrainHtml(r, near) {
  const L = r.lvl || 0, max = skl('allevamento'), need = (L + 1) * 2, food = petTrainFood();
  const why = L >= 5 ? 'Addestramento completo.' : L >= max ? `Per andare oltre devi migliorare tu: abilità Animali ${LEVEL_NAMES[L + 1]} (${L + 1}).` : !near ? 'Avvicinati per addestrarlo.' : !food ? 'Ti serve un premio: qualcosa che mangi volentieri.' : '';
  return `<h4>Addestramento</h4><p class="need">Livello ${L}/5: ${PET_LVL[L]}. Morso +${L * 15}%, ti difende ${L ? 'più spesso' : 'quando può'}.${L < 5 ? ` Prossimo livello (${PET_LVL[L + 1]}): sessione ${r.xp || 0}/${need}.` : ''}</p>` +
    `<div class="row"><button id="dTrain" ${why ? 'disabled' : ''}>Addestralo per un'ora${food ? ` (premio: ${esc(ITEMS[food].n.toLowerCase())})` : ''}</button></div>${why ? `<p class="k">${why}</p>` : ''}`;
}
function petTrainFood() { const k = petKind(), list = TAME[k] ? TAME[k].food : Object.keys(DOG_FEED); return list.find(f => ITEMS[f] && has(f)) || null; }
function petTrain(r, n) {
  const f = petTrainFood(); if (!f || (r.lvl || 0) >= Math.min(5, skl('allevamento'))) return;
  add(f, -1); passTime(60); train('allevamento', 4); r.food = Math.min(100, (r.food || 0) + 10);
  r.xp = (r.xp || 0) + 1;
  if (r.xp >= ((r.lvl || 0) + 1) * 2) { r.lvl = (r.lvl || 0) + 1; r.xp = 0; log(`${r.name} ha imparato: ${PET_LVL[r.lvl].toLowerCase()}. Livello ${r.lvl}/5.`, '#8fb36a'); }
  else log(`Un'ora di esercizi con ${r.name}: ripeti, premia, ripeti. Sessione ${r.xp}/${((r.lvl || 0) + 1) * 2}.`);
  myDogPanel(n);
}
function myDogPanel(n) {
  const r = petFix(st.dog, petKind()); if (n) r.hp = n.hp;
  const near = n && Math.hypot(n.x - st.x, n.y - st.y) < 4;
  const html = `<p>${esc(r.name)} ${r.loose ? 'è seduto qui e ti aspetta: se fischi (.) ti raggiunge.' : r.tied ? 'è legato qui e ti aspetta. Finché è legato non può difenderti.' : 'ti segue, ringhia quando sente qualcuno avvicinarsi e ti difende da animali e predoni. Contro carabinieri e polizia ringhia soltanto, a meno che tu non gli ordini di attaccare: ma allora sparano.'}</p>` + petStatus(r, 'cane') +
    '<h4>Cure</h4>' + petCareHtml(petKind(), r, null) + petEspHtml(r) + petTrainHtml(r, near) +
    `<div class="row" style="margin-top:10px"><button id="dPet" class="pri" ${near ? '' : 'disabled'}>Accarezzalo</button><button id="dTie" ${near ? '' : 'disabled'}>${r.loose ? 'Vieni' : r.tied ? 'Slegalo: vieni' : 'Legalo qui'}</button>${r.tied ? '' : `<button id="dStay" ${near && petLvl() ? '' : 'disabled'} title="${petLvl() ? 'Resta qui sciolto. Quando ti serve, fischia (.) e ti raggiunge' : 'Prima insegnagli «seduto e resta»: addestramento, livello 1'}">Resta qui</button>`}<button id="dFree">Lascialo andare</button></div>`;
  openModal(r.name, html, b => {
    petCareBind(b, petKind(), r, null, () => myDogPanel(n));
    const tb = b.querySelector('#dTrain'); if (tb) tb.onclick = () => petTrain(r, n);
    b.querySelector('#dPet').onclick = () => { closeModal(); st.hp = Math.min(100, st.hp + 1); log(`${r.name} ti appoggia il muso sulla mano. Per un attimo sembra tutto normale.`, '#8fb36a'); };
    b.querySelector('#dTie').onclick = () => {
      if (r.loose) { r.tied = null; r.loose = false; if (n) n.tied = false; log(`${r.name} scatta in piedi e ti viene accanto.`, '#8fb36a'); }
      else if (r.tied) { r.tied = null; if (n) n.tied = false; log(`Sleghi ${r.name}: ti salta addosso, felice.`, '#8fb36a'); }
      else { r.tied = [n.x, n.y]; n.tied = true; n.call = null; log(`Leghi ${r.name} ${has('corda') ? 'con un pezzo di corda' : 'con la cintura'}. Si siede e ti guarda andare via.`, '#8fb36a'); }
      myDogPanel(n);
    };
    const sb = b.querySelector('#dStay'); if (sb) sb.onclick = () => { r.tied = [n.x, n.y]; r.loose = n.tied = true; n.call = null; log(`«Resta!» ${r.name} si siede e ti guarda andare via. Quando ti serve, fischia (.) e ti raggiunge.`, '#8fb36a'); myDogPanel(n); };
    b.querySelector('#dFree').onclick = () => { closeModal(); addio(st, r.name, `Ho lasciato andare ${r.name}. Si è voltato due volte.`, luogo()); st.dog = null; if (n) { n.state = 'wander'; n.calm = 600; n.tied = false; } log('Lo lasci andare. Si volta due volte, poi sparisce tra le case.'); };
  });
}
// cercare cibo ed erbe nella natura
function forage() {
  if (view !== 'local') return;
  const e = env || computeEnv();
  if (st.su) return log('Prima scendi dall\'albero (E).');
  if (e.b) return log('Dentro gli edifici non cresce niente. Esci in prati, campi o boschi.');
  const cls = e.lot.cls;
  if (cls === 50 && !e.lot.green) { if (!coverHere()) return log('Asfalto e cemento: cerca un giardino, un prato o un bosco.'); }
  const R = Math.random, L = skl('raccolta'), area = Math.floor(st.x / 12) + ',' + Math.floor(st.y / 12);
  st.forage = st.forage || {};
  if (st.forage[area] && st.t - st.forage[area] < 2 * 1440) { passTime(10); return log('Qui hai già cercato: ci vorrà qualche giorno prima di trovare altro.'); }
  st.forage[area] = st.t; gev('forage'); passTime(25 - L * 2); train('raccolta', 3);
  const wood = cls === 10, field = cls === 30 || cls === 40 || cls === 20, more = L >= 4 ? 2 : L >= 2 ? 1 : 0, got = [];
  const g = (id, p, n) => { if (R() < p) { const q = n + (R() < 0.5 ? more : 0); add(id, q); got.push(`${q} ${ITEMS[id].n.toLowerCase()}`); } };
  // dicembre: poco o niente di fresco, ma chi conosce le piante trova sempre qualcosa
  g('erbe', field || cls === 50 ? 0.55 + L * 0.06 : 0.3, 1); g('bacche', cls === 20 || wood ? 0.45 : 0.25, 1);
  if (L >= 1) g('erbe_med', 0.4 + L * 0.05, 1);
  if (wood) { g('castagne', 0.45, 2); if (R() < 0.45 + L * 0.05) { const safe = L >= 3 || R() < 0.55; add(safe ? 'funghi' : 'funghi_dubbi', 1 + (R() < 0.5 ? more : 0)); got.push(safe ? 'funghi' : 'funghi che non sai riconoscere'); } }
  if (field && R() < 0.2 + L * 0.05) { add('mela', 1 + more); got.push('qualche mela rimasta su un albero da frutto'); }
  if (L >= 5 && !got.length) { add('erbe', 2); got.push('2 erbe commestibili'); }
  log(got.length ? `Cerchi tra l'erba e i cespugli: ${got.join(', ')}. Tutto è coperto di cenere: lava e cuoci.` : 'Solo cenere ed erba secca. Non hai trovato niente di commestibile.', got.length ? '#8fb36a' : undefined);
}
// ---------- albero delle abilità ----------
let skillSel = null; // l'abilità aperta nel pannello: riaprendolo la ritrovi
function openSkills() {
  st.skills = st.skills || {}; st.learned = st.learned || {};
  const C = { sk, xp: id => st.skills[id] || 0, recipes: RECIPES, recipeName, itemName: k => ITEMS[k].n, read: k => !!st.read?.[k], extra: id => id === 'tiro' ? `<h5>La mano con ogni arma</h5><p class="k">Ogni tipo di arma si allena da solo, usandolo. Il vantaggio si somma a quello di Tiro.</p>${manoHtml()}` : '' };
  skillSel ||= skillStart(C);
  openModal('Abilità', skillsHtml(C, skillSel), b => {
    b.closest('.mbox').classList.add('skill');
    const tree = b.querySelector('.sktree'), det = b.querySelector('.skdet'), draw = () => skillLinks(tree, C);
    const pick = id => {
      skillSel = id; det.innerHTML = skillDetail(C, id); det.scrollTop = 0; bind(det);
      b.querySelectorAll('.sknode').forEach(n => { const on = n.dataset.id === id; n.classList.toggle('sel', on); n.setAttribute('aria-pressed', on); });
      draw();
    };
    // su schermi stretti il dettaglio sta sotto l'albero: ci si scorre da soli
    const bind = root => root.querySelectorAll('[data-skill]').forEach(x => x.onclick = () => { pick(x.dataset.skill); if (det.offsetTop > tree.offsetTop + 40) det.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    bind(b);
    new ResizeObserver((_, o) => tree.isConnected ? draw() : o.disconnect()).observe(tree);
  });
}
// ---------- crafting ----------
// chi è pratico di acqua filtra quella radioattiva in un passaggio solo
const unaFiltrata = r => !!r.in.acqua_radioattiva && skl('acqua') >= 2;
// quanto si recupera smontando una struttura: metà, poi tre quarti, poi tutto
const smontaK = () => [.5, .5, .5, .75, .75, 1][skl('bricolage')];
function recipeName(r) { return unaFiltrata(r) ? 'Acqua filtrata dalla radioattiva (in un passaggio solo)' : r.label || (r.struct ? STRUCTS[r.struct].n : Object.entries(r.out).map(([k, n]) => (n > 1 ? n + '× ' : '') + ITEMS[k].n).join(', ')); }
// il fornello a biomassa sostituisce il fuoco per cucinare e bollire: brucia rametti, pigne, cortecce
const stoveOk = () => has('fornello_bio') && (has('ramo') || has('legno')) && (has('accendino') || has('acciarino') || has('fiammiferi'));
// nel camino si arrostisce sulla brace e si scalda una pentola d'acqua; per i piatti in pentola serve un fuoco a terra o la piastra di una stufa
const inPentola = r => (r.tools || []).includes('pentola') && !r.out?.acqua_bollita;
const fireFor = (r, e) => e.cook || e.nearFire && !inPentola(r);
function nearOk(r, e) { return !r.near || (r.near === 'fuoco' ? fireFor(r, e) || plateOk(e) || stoveOk() : e.nearBanco); }
// ingredienti: conta anche le alternative (IN_ALT); si consuma prima quello scritto nella ricetta, poi l'alternativa
const inIds = k => [k, ...(IN_ALT[k] || [])];
const inCount = k => inIds(k).reduce((s, i) => s + (st.inv[i] || 0), 0);
const hasIn = (k, n) => inCount(k) >= n; // si consuma: un attrezzo equivalente (il coltellino per il coltello) qui non vale
const inName = k => inIds(k).map(i => ITEMS[i].n).join(' o ');
function payIn(r) {
  for (const [k, n] of Object.entries(r.in)) {
    let left = n;
    for (const i of inIds(k)) { const q = Math.min(left, st.inv[i] || 0); if (q) { add(i, -q); left -= q; } }
  }
}
function canCraft(r, e) {
  for (const [k, n] of Object.entries(r.in)) if (!hasIn(k, n)) return false;
  for (const t of r.tools || []) if (!has(t) && !(t === 'ascia' && has('ascia_pietra'))) return false;
  if (r.any && !r.any.some(t => has(t)) && !(r.struct === 'fuoco' && sk('fuoco') >= 3)) return false;
  if (r.skill && sk(r.skill[0]) < r.skill[1]) return false;
  return nearOk(r, e);
}
let craftTab = 'Strutture';
function openCraft() {
  const e = computeEnv();
  const tabs = [...new Set(RECIPES.map(r => r.cat))]; let grp;
  let html = `<div class="tabs">${tabs.map(t => `<button data-tab="${t}" class="${t === craftTab ? 'on' : ''}">${t}</button>`).join('')}</div><div class="list">`;
  RECIPES.forEach((r, i) => {
    if (r.cat !== craftTab) return;
    if (r.grp !== grp) { grp = r.grp; html += `<h4>${TRAP_GROUPS[grp]}</h4>`; }
    const ok = canCraft(r, e);
    const need = Object.entries(r.in).map(([k, n]) => `<span class="${hasIn(k, n) ? 'ok' : 'no'}">${inName(k)} ${inCount(k)}/${n}</span>`)
      .concat((r.tools || []).map(t => `<span class="${has(t) || (t === 'ascia' && has('ascia_pietra')) ? 'ok' : 'no'}">attrezzo: ${ITEMS[t].n}</span>`))
      .concat(r.any ? [`<span class="${r.any.some(has) ? 'ok' : 'no'}">${r.any.map(t => ITEMS[t].n).join(' o ')}</span>`] : [])
      .concat(r.skill ? [`<span class="${sk(r.skill[0]) >= r.skill[1] ? 'ok' : 'no'}">abilità: ${SKILLS[r.skill[0]].n} ${r.skill[1]}</span>`] : [])
      .concat(r.near ? [`<span class="${nearOk(r, e) ? 'ok' : 'no'}">vicino a: ${r.near === 'fuoco' ? (inPentola(r) ? 'un fuoco o una stufa accesi, una piastra elettrica con la corrente (o il fornello a biomassa e un ramo)' : 'un fuoco, una stufa o un camino accesi, una piastra elettrica con la corrente (o il fornello a biomassa e un ramo)') : 'un banco da lavoro'}</span>`] : []).join(' · ');
    const desc = r.struct ? STRUCTS[r.struct].d : ITEMS[unaFiltrata(r) ? 'acqua_filtrata' : Object.keys(r.out)[0]].d;
    html += `<div class="it"><div>${TRAPS[r.struct] ? `<canvas class="trapic" width="72" height="72" data-trap="${r.struct}"></canvas>` : ''}${esc(recipeName(r))}<small>${esc(desc)}</small><div class="need">${need}</div></div><div class="row"><button data-craft="${i}" ${ok ? '' : 'disabled'} class="${ok ? 'pri' : ''}">${r.struct ? 'Costruisci' : 'Crea'}</button></div></div>`;
  });
  html += '</div>';
  openModal('Crea e costruisci', html, b => {
    b.querySelectorAll('[data-tab]').forEach(x => x.onclick = () => { craftTab = x.dataset.tab; openCraft(); });
    b.querySelectorAll('[data-trap]').forEach(x => drawTrap(x.getContext('2d'), x.dataset.trap, ...(TRAPS[x.dataset.trap].gun ? [10, 18, 52] : [4, 4, 64])));
    b.querySelectorAll('[data-craft]').forEach(x => x.onclick = () => craft(RECIPES[+x.dataset.craft]));
  });
}
function craft(r) {
  const e = computeEnv();
  if (!canCraft(r, e)) return;
  if (r.struct && st.su) return log('Sei sull\'albero: scendi per costruire a terra. Il rifugio si migliora dal suo pannello (clic destro).');
  if (r.struct === 'casetta') { closeModal(); place = { r }; log('Scegli l\'albero: serve uno di quelli grandi, con la chioma il doppio delle altre. Clic sinistro sull\'albero, Esc per annullare.', '#e8d27a'); return; }
  if (r.struct) { closeModal(); place = { r }; log(`Scegli dove costruire: ${STRUCTS[r.struct].n}. Clic sinistro sul punto (o E davanti a te), Esc per annullare.`, '#e8d27a'); return; }
  payIn(r); if (r.near === 'fuoco' && bargeBelow()) { const b = bargeBelow(); if (b.fuel >= .2) b.fuel -= .1; else b.batt = Math.max(0, b.batt - 3); } // senza gasolio, la piastra elettrica
  if (r.near === 'fuoco' && !fireFor(r, e) && plateOk(e)) { give(netOf(e.plate), LOAD.piastra.cook, eco()); netsTouch(); }
  else if (r.near === 'fuoco' && !fireFor(r, e)) { add(has('ramo') ? 'ramo' : 'legno', -1); log('Accendi il fornello a biomassa con una manciata di rametti: fiamma piccola, pulita, quasi senza fumo.', '#e8d27a'); }
  if (r.any && !has('acciarino') && !has('accendino')) add('fiammiferi', -1);
  for (const [k, n] of Object.entries(r.out)) add(unaFiltrata(r) ? 'acqua_filtrata' : k, n);
  if (r.ret) for (const [k, n] of Object.entries(r.ret)) add(k, n);
  const outK = Object.keys(r.out)[0], oc = ITEMS[outK]?.cat;
  gev('c_' + outK); if (oc === 'cibo' && (r.near === 'fuoco' || (r.tools || []).includes('fornello'))) gev('cooked');
  if (outK === 'molotov' || outK === 'composto' || outK === 'carica') {
    train('chimica', { molotov: 3, composto: 6, carica: 8 }[outK]);
    if (outK !== 'molotov' && Math.random() < [0.12, 0.1, 0.08, 0.05, 0.02, 0.01][skl('chimica')]) { add(outK, -1); st.hp = Math.max(0, st.hp - 20); log('Una fiammata, un botto secco: il lavoro ti è esploso tra le mani.', '#d04a3a'); noise(40, 'Lo scoppio'); if (st.hp <= 0) { st.cause = 'un esperimento finito male'; return die(); } }
  }
  else if (outK === 'carne_salata' || outK === 'carne_essiccata' || outK === 'pesce_affumicato') { train('conservazione', 5); const c = skl('conservazione'), x = c >= 5 ? 2 : c >= 4 || c >= 2 && Math.random() < .5 ? 1 : 0; if (x) add(outK, x); }
  else if (/^acqua/.test(outK) || outK === 'filtro') train('acqua', 3);
  else if (r.near === 'fuoco' || (r.tools || []).includes('fornello')) train('cucina', 4);
  else if (outK === 'kit_medico' || outK === 'bende') train('soccorso', 2);
  else if (r.tools?.length || r.near === 'banco') train('bricolage', 3);
  passTime(Math.round(15 * (r.near === 'banco' ? [1, 1, .8, .8, .6, .4][skl('bricolage')] : /^acqua/.test(outK) && skl('acqua') >= 4 ? .5 : 1)));
  log(`Hai creato: ${recipeName(r)}.`, '#8fb36a');
  openCraft();
}
const fireK = () => 1 + [0, .15, .15, .3, .45, 1][skl('fuoco')];
function placeStruct(tx, ty) {
  const r = place.r;
  if (!canCraft(r, computeEnv())) { place = null; return log('Ti mancano i materiali.'); }
  const t = tileAt(tx, ty, st.mods);
  if (r.struct === 'casetta') { if (!alberoGrande(tx, ty, st.mods)) return log(t.o === O.TREE ? 'Quest\'albero è troppo piccolo per reggerti: cercane uno con la chioma il doppio delle altre.' : 'Serve un albero grande.'); place = null; return casettaPanel(tx, ty); }
  if (r.struct === 'zattera' && !st.boat) { // non è una struttura: è una barca, e finisce in acqua
    if (!launchRaft(tx, ty)) return;
    payIn(r);
    place = null; train('bricolage', 6); passTime(90); return log('Leghi i tronchi uno all\'altro, provi i nodi, la spingi in acqua: galleggia. Ti serve una pagaia per andare più svelto.', '#8fb36a');
  }
  if (t.o || groundBlocks(t.g) || (Math.floor(st.x) === tx && Math.floor(st.y) === ty)) return log('Non puoi costruire lì.');
  { const no = TRAPS[r.struct] && trapNo(r.struct, tx, ty); if (no) return log(no); }
  if (OUTDOOR.has(r.struct) && (isPocket(tx) || buildingAt(tx, ty, st.mods))) return log(r.struct === 'pompa' ? 'La pompa pesca dalla falda: va messa fuori, sulla terra.' : 'Qui dentro il pannello non prende sole: mettilo fuori.');
  if (r.struct === 'pompa' && ![G.GRASS, G.FIELD, G.DIRT, G.GRAVEL].includes(t.g)) return log('Qui sotto è duro: la pompa va messa sulla terra o sull\'erba.');
  payIn(r);
  if (r.any && !has('acciarino') && !has('accendino')) add('fiammiferi', -1);
  setTile(tx, ty, null, O.STRUCT + STRUCT_IDS.indexOf(r.struct));
  const s = { id: r.struct, t: st.t };
  if (r.struct === 'fuoco') { s.until = st.t + 360 * fireK(); if (skl('fuoco') >= 2) add('ramo', 1); train('fuoco', 4); }
  else if (TRAPS[r.struct]) { train('trappole', 4); trapSet(s, tx, ty); gev('trap'); }
  else if (r.struct === 'orto') train('coltivazione', 5);
  else if (r.struct === 'solare' || r.struct === 'generatore') train('elettricita', 8);
  else if (isEnergy(r.struct)) train('elettricita', 3);
  else train('ripari', 5);
  if (r.struct === 'stufa') s.until = st.t;
  st.structs[tx + ',' + ty] = s;
  st.stats.built++; gev('b_' + r.struct);
  const pw = isEnergy(r.struct) ? placePower(s, tx, ty) : '';
  passTime(r.struct === 'fuoco' || MOUNT[r.struct] || r.struct === 'accu_auto' ? 10 : TRAPS[r.struct] ? Math.round(15 + (TRAPS[r.struct].mins || 5) * (1 - .1 * skl('trappole'))) : Math.round(40 * (1 - [0, .15, .15, .25, .4, .4][skl('ripari')])));
  log(`${MOUNT[r.struct] ? 'Hai piazzato' : 'Hai costruito'}: ${STRUCTS[r.struct].n}.${pw}`, '#8fb36a');
  place = null;
}

// ---------- contenitori ----------
const LOOT_KEYS = Object.keys(LOOT).filter(k => k !== 'raro');
function lootFor(k, type, kind, opt = {}) {
  if (st.cont[k]) return st.cont[k];
  const R = rng(Math.floor(hash(...k.split(',').map(Number), 99) * 4294967295));
  const out = {};
  // caratteristico ma non scontato: già saccheggiato, danni, oggetti fuori posto, rarità
  const mult = DF().loot * (opt.looted ? 0.3 : 1) * (opt.sealed ? 1.3 : 1) * (opt.destr > 0.6 ? 0.6 : 1) * (0.75 + R() * 0.5);
  for (const [id, p, a, b] of LOOT[type] || []) if (R() < p * mult) out[id] = (out[id] || 0) + a + Math.floor(R() * (b - a + 1));
  if (R() < 0.2) { const t = LOOT[LOOT_KEYS[R() * LOOT_KEYS.length | 0]], [id, , a] = t[R() * t.length | 0]; out[id] = (out[id] || 0) + Math.max(1, a); }
  if (R() < (opt.sealed ? 0.06 : 0.025)) { const [id, , a, b] = LOOT.raro[R() * LOOT.raro.length | 0]; out[id] = (out[id] || 0) + a + Math.floor(R() * (b - a + 1)); }
  if (type === 'scaffale' && kind === 'supermercato') for (const [id, p, a, b] of LOOT.supermercato_extra) if (R() < p * mult) out[id] = (out[id] || 0) + a + Math.floor(R() * (b - a + 1));
  if (kind === 'bar' && R() < .2) out.carte_gioco = 1; // il mazzo dei pomeriggi, sotto il bancone
  { const [ps, pm] = TROVA[type] || [0, 0]; // il vecchio stereo (con dentro una cassetta registrata dalla radio) e le musicassette
    if (R() < ps * mult) { out.stereo = 1; out[MC_RADIO[R() * MC_RADIO.length | 0]] = 1; }
    if (R() < pm * mult) out[MC[R() * MC.length | 0]] = 1; }
  if (kind === 'maneggio') { // la selleria: finimenti, selle, borse, biada
    if (type === 'armadio') { out.sella = Math.max(out.sella || 0, 1); out.borse_sella = Math.max(out.borse_sella || 0, 1); if (R() < .6) out.coperta = (out.coperta || 0) + 1; if (R() < .5) out.corda = (out.corda || 0) + 1; }
    if (type === 'dispensa' || type === 'attrezzi') out.biada = (out.biada || 0) + 1 + Math.floor(R() * 3);
  }
  const stock = { armeria: ARMERIA_STOCK, centro: CENTRO_STOCK }[kind], ar = stock && buildingAt(...k.split(',').map(Number), st.mods)?.stock, ak = ar && Object.keys(ar).find(t => stock[t] && ar[t].includes(k));
  if (ak) stock[ak].forEach((g, j) => { // l'armeria vicino a casa: le armi ci sono di sicuro, un gruppo per contenitore
    if (j % ar[ak].length === ar[ak].indexOf(k)) for (const [i, n] of Object.entries(g)) out[i] = Math.max(out[i] || 0, n > 1 ? Math.max(1, Math.round(n * DF().loot)) : n);
  });
  if (type === 'carabinieri_armi' && !st.milTrovata) { out.radio_mil = 1; st.milTrovata = 1; } // nella prima caserma che frughi c'è di sicuro
  if (kind === 'casa_tua') { // casa tua: la tua roba, dove te la ricordi (più o meno)
    const bonus = { cassetto: { batteria: 4, radio: 1, fiammiferi: 1 }, bagno: { bende: 2, disinfettante: 1, antidolorifici: 1 },
      dispensa: { fagioli: 2, pasta: 2, acqua: 3, tonno: 1 }, armadio: { coperta: 1, stoffa: 2 },
      attrezzi: { acciarino: 1, pentola: 1, bottiglia: 2, plastica: 1 } }[type];
    if (bonus) for (const [i, n] of Object.entries(bonus)) out[i] = Math.max(out[i] || 0, n);
    const ks = buildingAt(...k.split(',').map(Number), st.mods)?.keySpot;
    if (ks && k === ks[0] + ',' + ks[1] && st.homeStash?.ingresso) { for (const [i, n] of Object.entries(st.homeStash.ingresso)) out[i] = (out[i] || 0) + n; delete st.homeStash.ingresso; if (saidOnce('keyFound')) log('Nello svuotatasche dell\'ingresso, sotto le bollette e gli scontrini: la chiave del ripostiglio. È sempre stata lì.', '#8fb36a'); }
    else if (!ks && type === 'cassetto' && st.homeStash?.ingresso) { for (const [i, n] of Object.entries(st.homeStash.ingresso)) out[i] = (out[i] || 0) + n; delete st.homeStash.ingresso; }
    if (st.homeStash?.[type]) { for (const [i, n] of Object.entries(st.homeStash[type])) out[i] = (out[i] || 0) + n; delete st.homeStash[type]; }
    // nella tua casa non ci sono zaini o giacche "di troppo"
    if (type === 'armadio' && !out.zaino) for (const i of ['zaino', 'giacca']) delete out[i];
  }
  if (type === 'cassetto' && /^-?\d+,-?\d+$/.test(k)) { // le chiavi del mezzo parcheggiato qui fuori, nello svuotatasche
    const [tx, ty] = k.split(',').map(Number), b = outer(buildingAt(tx, ty, st.mods)), hk = b && b.x0 + ',' + b.y0;
    const v = hk && [...vlive.values()].find(v => v.home === hk && v.keys === 'home' && !st.vkeys?.[v.id]);
    if (v && R() < .75) { (st.vkeys || (st.vkeys = {}))[v.id] = 1; vTouch(v); out.chiavi_auto = (out.chiavi_auto || 0) + 1; log(`Un mazzo di chiavi con il telecomando: sono del${v.type === 'roulotte' ? 'la' : ''} ${vehName(v).toLowerCase()} parcheggiat${['utilitaria', 'berlina', 'roulotte'].includes(v.type) ? 'a' : 'o'} qui fuori.`, '#e8d27a'); }
  }
  // la guida ai rifugi prima o poi salta fuori: se in casa tua non c'è (partite già iniziate), è al massimo nel sesto cassetto che apri
  if (out.guida_rifugi) st.rifG = 1;
  else if (!st.rifG && !Object.values(st.homeStash || {}).some(s => s.guida_rifugi) && ['cassetto', 'scrivania', 'posta'].includes(type) && (st.rifN = (st.rifN || 0) + 1) >= 6) { out.guida_rifugi = 1; st.rifG = 1; }
  empLoot(k, type, kind, out);
  st.cont[k] = out;
  return out;
}
// l'impulso elettromagnetico: entro 40 km dai punti colpiti ogni chip è bruciato.
// Si salva solo ciò che era schermato: i bunker, e la scatola di latta e l'armadio di metallo di casa tua.
const empHere = (tx = gx(), ty = gy()) => empAt(geo(tx) * TILE, geo(ty) * TILE);
function empLoot(k, type, kind, out) {
  const [tx, ty] = k.replace(/^car/, '').split(',').map(Number);
  if (!Number.isFinite(tx) || !empHere(tx, ty)) return;
  const chips = CHIP.filter(id => out[id] > 0);
  if (!chips.length) return;
  if (kind === 'centro') { if (saidOnce('empCentro')) log('Le casse dell\'esercito sono di metallo, chiuse e schermate: l\'elettronica qui dentro funziona ancora.', '#8fb36a'); return; }
  if (kind === 'casa_tua' || type === 'rifugio' || /bunker|rifugio/.test(kind || '')) {
    if (kind === 'casa_tua' && saidOnce('empHome')) log('Una cosa l\'avevi fatta giusta: l\'elettronica di scorta la tenevi nella vecchia scatola di latta dei biscotti e nell\'armadio di metallo del ripostiglio. Una gabbia di Faraday fatta in casa. Funziona ancora.', '#8fb36a');
    return;
  }
  for (const id of chips) { out[id + '_bruciato'] = (out[id + '_bruciato'] || 0) + out[id]; delete out[id]; }
  if (saidOnce('empLoot')) log('Lo accendi: niente. Anche questo l\'ha bruciato l\'impulso. Qui, a meno di 40 km dalle esplosioni, l\'elettronica che trovi è tutta morta. Più a nord, fuori dal raggio, potrebbe funzionare.', '#e8d27a');
}
function openContainer(k, name, items, canDeposit) {
  sfxRummage(); gev('loot');
  const list = Object.entries(items).filter(([id, n]) => n > 0 && !(k === st.packAt && id === 'zaino'));
  let html = `<div class="cols"><div><h4>${esc(name)}</h4><div class="list">` +
    (list.length ? list.map(([id, n]) => `<div class="it"><div>${esc(ITEMS[id].n)} ×${n}<small>${(ITEMS[id].w * n).toFixed(2).replace(/\.?0+$/, '')} kg · ${(volOf(id) * n).toFixed(1)} L</small></div><div class="row">${useOnce(id) ? `<button data-usec="${id}">${useLbl(id)}</button>` : ''}<button data-take="${id}">Prendi</button></div></div>`).join('') : '<p class="need">Vuoto.</p>') +
    `</div>${list.length ? '<div class="row" style="margin-top:10px"><button class="pri" id="takeAll">Prendi tutto</button></div>' : ''}</div>`;
  if (canDeposit) html += `<div><h4>Il tuo zaino</h4><p class="k">Lascia qui quello che non ti serve: lo ritrovi quando torni.</p><div class="list">` + Object.entries(st.inv).map(([id]) => [id, spareOf(id)]).filter(([id, n]) => n > 0 && ITEMS[id]).map(([id, n]) => `<div class="it"><div>${esc(ITEMS[id].n)} ×${n}<small>${fmtN((ITEMS[id].w || 0) * n)} kg</small></div><div class="row"><button data-put="${id}">Lascia</button>${n > 1 ? `<button data-putall="${id}">Tutti</button>` : ''}</div></div>`).join('') + '</div></div>';
  else html += `<div><h4>Il tuo carico</h4><p class="need">${loadTxt()}</p></div>`;
  html += '</div>';
  const clearBag = () => { if (Object.keys(items).some(i => items[i] > 0) || !/^-?\d+,-?\d+$/.test(k)) return; const [x, y] = k.split(',').map(Number); if (tileAt(x, y, st.mods).o === O.BAG) { setTile(x, y, null, 0); delete st.cont[k]; closeModal(); log('Hai raccolto tutto.'); return true; } };
  openModal(name, html, b => {
    let warned = false;
    const src = { id: 'cont', key: k, o: items, btn: canDeposit ? 'Lascia qui' : '', ok: () => canDeposit, room: (id, q) => q, full: () => '', all: () => items,
      take: (id, q) => { boxTake(items, id, q); st.stats.looted += q; depoNote(k, name, id, -q); }, put: (id, q) => { items[id] = (items[id] || 0) + q; depoNote(k, name, id, q); } };
    const again = () => { if (!clearBag()) openContainer(k, name, items, canDeposit); };
    const take = (id, one) => { // one: hai scelto proprio questa cosa, quindi se non ci sta si propone uno scambio
      if (!(items[id] > 0)) return;
      const [n, why, hand] = one ? takeToMe(src, id, ITEMS[id].vol ? 1 : items[id]) : moveStuff(src, movePlaces()[0], id, ITEMS[id].vol ? 1 : items[id]);
      if (!n && one) { roomPanel(src, id, again); return true; }
      if (hand) log(hand); if (why && !warned) { warned = true; log(why); }
    };
    b.querySelectorAll('[data-take]').forEach(x => x.onclick = () => { if (!take(x.dataset.take, true)) again(); });
    b.querySelectorAll('[data-usec]').forEach(x => x.onclick = () => useNear(src, x.dataset.usec, again));
    b.querySelectorAll('[data-put]').forEach(x => x.onclick = () => { const id = x.dataset.put; add(id, -1); items[id] = (items[id] || 0) + 1; depoNote(k, name, id, 1); openContainer(k, name, items, canDeposit); });
    b.querySelectorAll('[data-putall]').forEach(x => x.onclick = () => { const id = x.dataset.putall, n = spareOf(id); if (n > 0) { add(id, -n); depoNote(k, name, id, n); items[id] = (items[id] || 0) + n; } openContainer(k, name, items, canDeposit); });
    const ta = b.querySelector('#takeAll'); if (ta) ta.onclick = () => { for (const id of Object.keys(items)) if (!(k === st.packAt && id === 'zaino')) take(id); if (!clearBag()) openContainer(k, name, items, canDeposit); };
  });
}

// ---------- interazione (E) ----------
function frontTile() { return [Math.floor(st.x + Math.cos(st.dir) * 0.95), Math.floor(st.y + Math.sin(st.dir) * 0.95)]; }
function nearWater() {
  if (st.su) return false;
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const g = tileAt(Math.floor(st.x) + dx, Math.floor(st.y) + dy, st.mods).g; if (g === G.WATER) return true; }
  const [fx, fy] = frontTile(); return tileAt(fx, fy, st.mods).g === G.WATER;
}
// l'edificio di un contenitore; nel piazzale del centro di accoglienza vale anche all'aperto
const placeKind = (x, y) => buildingAt(x, y, st.mods)?.kind || (!isPocket(x) && lotKind(Math.floor(x / L), Math.floor(y / L)) === 'centro' ? 'centro' : undefined);
function describeTarget() {
  if (st.su) return 'E: scendi dall\'albero · Clic destro: rifugio';
  const [fx, fy] = frontTile(), t = tileAt(fx, fy, st.mods), k = fx + ',' + fy;
  if (isBarge(myBoat())) return 'E: scendi sotto coperta'; { const n = bargeName(fx, fy) || isolaName(fx, fy); if (n) return 'E: ' + n; }
  if (st.boat && st.barges) { const b = nearBoat(2.4); if (isBarge(b)) return 'E: barcone: sali a bordo'; }
  if (st.below && t.o === O.USCITA) return 'E: sali sul ponte';
  { const n = tiriAt(k); if (n) return `E: riprendi ${tiriTxt(n)}`; }
  if (t.o === O.CAR) return carAt(fx, fy, st.mods)?.type === 'militare' ? 'E: perquisisci il camion militare' : 'E: perquisisci l\'auto';
  { const vh = vehAtTile(fx, fy); if (vh) return 'E: ' + vehName(vh).toLowerCase(); }
  if (st.boat && landing()) return 'E: scendi a riva';
  if (!st.boat && !t.o) { const b = nearBoat(); if (b) return `E: ${boatLow(b)}: guarda o sali`; }
  if (t.o === O.BAG) return 'E: guarda la roba a terra';
  if (t.o === O.USCITA) { const n = buildingAt(fx, fy, st.mods); return isShut(n) ? 'E: apri ed esci · Maiusc+E: barrica la porta' : `E: esci · Maiusc+E: ${canShut(n) ? 'chiudi o barrica' : 'barrica'} la porta`; }
  if (t.o === O.SBARRATA) return `E: porta barricata (tiene al ${barrPct(barrAt(fx, fy))}%)`;
  const ext = isDoor(t.o) && outerAt(fx, fy); // la porta di un edificio, vista da fuori
  if (t.o === O.DOOR || t.o === O.DOOR_LOCKED) return st.knownLocked?.[k] ? 'E: porta chiusa a chiave (scassina o sfonda)' : ext ? `E: entra (${stallaInfo(ext) && STALLA_DENTRO.has(ext.kind) ? 'stalla' : ext.n.toLowerCase()})` : 'E: apri la porta';
  if (ext) return `E: entra (${stallaInfo(ext) && STALLA_DENTRO.has(ext.kind) ? 'stalla' : ext.n.toLowerCase()})`;
  if (t.o === O.DOOR_OPEN) return 'E: chiudi la porta' + (isPocket(fx) && barrReady() ? ' · Maiusc+E: barricala' : '');
  if (t.o >= O.STRUCT) { const s = structAt(fx, fy), id = STRUCT_IDS[t.o - O.STRUCT]; return `E: ${STRUCTS[id].n}${TRAPS[id] ? ` (${trapTxt(s, id)})` : FUOCHI[id] ? (s && s.until > st.t ? ` (brucia ancora ${Math.ceil((s.until - st.t) / 60)} h)` : id === 'stufa' ? ' (spenta)' : ' (spento)') : SRC[id]?.tank && s ? (genOn(s) ? ' (acceso)' : ' (spento)') : id === 'accumulo' && s ? ` (carica al ${Math.round((s.wh || 0) / 10)}%)` : ''}`; }
  if (CONTAINER_LOOT[t.o]) return `E: apri ${containerInfo(t.o, placeKind(fx, fy))[1].toLowerCase()}${st.cont[k] && !Object.keys(st.cont[k]).length ? ' (vuoto)' : ''}`;
  const names = { [O.TREE]: hasAxe() ? 'E: rami o abbatti l\'albero' : (st.picked[k] || 0) >= 2 ? 'Rami bassi finiti: serve un\'ascia' : 'E: raccogli rami', [O.HEDGE]: 'E: taglia rami dalla siepe', [O.STUMP]: 'E: ceppo', [O.DEADTREE]: 'E: raccogli legna secca', [O.BUSH]: 'E: raccogli rami', [O.RUBBLE]: 'E: fruga tra le macerie', [O.ROCK]: 'E: raccogli sassi', [O.BED]: 'E: dormi', [O.PUMP]: 'E: pompa di benzina', [O.WC]: 'E: cassetta del water', [O.HAY]: 'E: balla di fieno', [O.STOVE]: 'E: cucina a gas', [O.TROUGH]: 'E: abbeveratoio' };
  if (t.o === O.TREE && grande(fx, fy)) return casettaA(fx, fy) ? 'E: rifugio sull\'albero' : 'E: grande albero (regge un rifugio)';
  if (names[t.o]) return names[t.o];
  if (nearWater()) return (has('bottiglia') ? 'E: riempi una bottiglia · Q: bevi dalla fonte' : `Q: bevi dalla fonte (${waterK() > 0.15 ? 'radioattiva dopo la pioggia' : 'acqua contaminata'})`) + (mieCanne().length ? ' · Maiusc+E: pesca' : '');
  if ((has('pala') || has('zappa')) && !t.o && [G.GRASS, G.FIELD, G.DIRT].includes(t.g)) return 'E: scava (terra)';
  return null;
}
function interact(target, opt = {}) {
  if (st.su) return scendi();
  if (place) { const [fx, fy] = target || frontTile(); return placeStruct(fx, fy); }
  const [fx, fy] = target || frontTile(), t = tileAt(fx, fy, st.mods), k = fx + ',' + fy;
  const lotK = lotKind(Math.floor(fx / L), Math.floor(fy / L));
  if (riprendiTiri(k)) return; // prima le frecce piantate lì, poi il resto
  if (t.o === O.CAR) return carPanel(carAt(fx, fy, st.mods));
  { const vh = vehAtTile(fx, fy); if (vh) return vehPanel(vh); }
  if (bargeUse(t.o) || isolaUse(t.o)) return;
  if (!target && isBarge(myBoat())) return goBelow(myBoat());
  if (!target && st.boat && st.barges) { const b = nearBoat(2.4); if (isBarge(b)) return boatPanel(b); }
  if (!target && !keys.shift) { if (st.boat && landing()) return leaveBoat(); if (!st.boat && !t.o) { const b = nearBoat(); if (b) return boatPanel(b); } }
  if (isDoor(t.o)) { const b = outerAt(fx, fy); if (b && fuocoNo(b)) return; }
  if ((t.o === O.DOOR || t.o === O.DOOR_LOCKED) && !opt.noKnock) { // casa abitata: bussi o entri?
    const b = buildingAt(fx, fy, st.mods), inB = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods), rec = b && b !== inB ? homeRec(outer(b)) : null;
    if (rec && alive(rec).length && rec.knock !== 'ok') return knockPanel(rec, fx, fy, () => interact([fx, fy], { ...opt, noKnock: true }));
  }
  if (t.o === O.SBARRATA) return barrPanel(fx, fy);
  if (!target && keys.shift && (!t.o || t.o === O.WALL || barrable(fx, fy))) { const d = doorHere(); if (d) return barrPanel(...d); } // anche se le dai le spalle
  if (t.o === O.USCITA) return goOut();
  const ext = isDoor(t.o) && outerAt(fx, fy);
  if (ext && t.o === O.DOOR_LOCKED && brokenBefore(ext)) { setTile(fx, fy, null, O.DOOR_OPEN); return goIn(ext); }
  if (ext && t.o !== O.DOOR_LOCKED) { if (t.o === O.DOOR && !st.horse) setTile(fx, fy, null, O.DOOR_OPEN); return goIn(ext); }
  if (t.o === O.DOOR) { setTile(fx, fy, null, O.DOOR_OPEN); return; }
  if (t.o === O.DOOR_OPEN) { if (Math.floor(st.x) === fx && Math.floor(st.y) === fy) return; if (isPocket(fx)) shutDoor(fx, fy); else setTile(fx, fy, null, O.DOOR); return; }
  if (t.o === O.DOOR_BROKEN) return isPocket(fx) ? barrPanel(fx, fy) : log('La porta è sfondata: non si chiude più.');
  if (t.o === O.DOOR_LOCKED) { st.knownLocked = st.knownLocked || {}; if (!st.knownLocked[k]) { st.knownLocked[k] = 1; log('È chiusa a chiave.'); } return doorPanel(fx, fy); }
  if (t.o === O.BAG && k === st.packAt) return packPanel();
  if (t.o === O.BAG) { const items = st.cont[k] || {}; return openContainer(k, 'Roba a terra', items, true); }
  if (t.o >= O.STRUCT) return structPanel(fx, fy, STRUCT_IDS[t.o - O.STRUCT]);
  if (CONTAINER_LOOT[t.o]) {
    const bld = buildingAt(fx, fy, st.mods), kind = bld ? bld.kind : lotK;
    const [table, name] = containerInfo(t.o, kind);
    const R2 = hash(bld ? outer(bld).x0 : fx, bld ? outer(bld).y0 : fy, 55), destr = tileAt(fx, fy, st.mods).lot.destr;
    const fresh = !st.cont[k];
    if (fresh && kind === 'casa_tua') { const m = 4 + (Math.random() * 6 | 0); passTime(m); log(`Rovisti ${name.toLowerCase()} al buio, tra cose buttate all'aria (${m} min).`); } else passTime(2);
    const sealed = bld && (bld.locked || bld.innerLocked);
    const items = lootFor(k, table, kind, { looted: kind !== 'casa_tua' && kind !== 'centro' && kind !== 'barcone' && kind !== 'faro' && R2 < 0.25 && !sealed, destr, sealed });
    if (fresh && kind !== 'casa_tua' && kind !== 'centro' && kind !== 'barcone' && kind !== 'faro' && R2 < 0.25 && !sealed && !Object.keys(items).length) log('Qualcuno è già passato di qui prima di te.');
    return openContainer(k, name, items, true);
  }
  const gain = (list, mins, msg) => { const got = []; for (const [id, n] of list) if (n > 0) { add(id, n); got.push(`${n} ${ITEMS[id].n.toLowerCase()}`); } passTime(mins); log(`${msg}: ${got.join(', ') || 'niente'}.`); };
  const R = Math.random;
  switch (t.o) {
    case O.TREE:
      if (grande(fx, fy) && !opt.branches && !opt.chop) return casettaPanel(fx, fy);
      if (grande(fx, fy) && opt.chop) { if (!hasAxe() || casettaA(fx, fy)) return; setTile(fx, fy, null, O.STUMP); train('legna', 8); return gain([['legno', 6 + (R() * 3 | 0) + skl('legna')], ['ramo', 5]], Math.round(75 * (1 - [0, .1, .1, .25, .25, .3][skl('legna')])), 'Il gigante si piega, geme e viene giù con uno schianto'); }
      if (hasAxe() && !opt.branches && !opt.chop) {
        return openModal('Albero', `<p>${(st.picked[k] || 0) >= 2 ? 'I rami bassi li hai già presi.' : 'Puoi spezzare i rami bassi, oppure abbatterlo con l\'ascia per avere legna da ardere e da costruzione.'}</p><div class="row"><button id="tBr" ${(st.picked[k] || 0) >= 2 ? 'disabled' : ''}>Raccogli rami (6 min)</button><button id="tCut" class="pri">Abbatti l'albero</button></div>`, b => {
          b.querySelector('#tBr').onclick = () => { closeModal(); interact([fx, fy], { branches: true }); };
          b.querySelector('#tCut').onclick = () => { closeModal(); interact([fx, fy], { chop: true }); };
        });
      }
      if (hasAxe() && opt.chop) { setTile(fx, fy, null, O.STUMP); const L2 = skl('legna'); train('legna', 4); return gain([['legno', 2 + (R() * 2 | 0) + (L2 >= 4 ? 2 : L2 >= 2 ? 1 : 0)], ['ramo', 2 + (L2 >= 5 ? 3 : 0)]], Math.round(25 * (1 - [0, .1, .1, .25, .25, .3][L2])), 'Hai abbattuto l\'albero'); }
      if ((st.picked[k] || 0) >= 2) return log('Hai già preso i rami bassi. Per il resto ti serve un\'ascia.');
      st.picked[k] = (st.picked[k] || 0) + 1; train('legna', 1); return gain([['ramo', 2 + (R() * 2 | 0)]], 6, 'Hai spezzato dei rami');
    case O.HEDGE: if ((st.picked[k] || 0) >= 1) return log('Da questo tratto di siepe hai già preso quello che si poteva.'); st.picked[k] = 1; train('legna', 1); return gain([['ramo', 1 + (R() * 2 | 0)]], 5, 'Rami dalla siepe');
    case O.DEADTREE: setTile(fx, fy, null, O.STUMP); train('legna', 2); return gain([['ramo', 3], ['legno', hasAxe() ? 2 : 0]], 15, 'Legna secca');
    case O.BUSH: setTile(fx, fy, null, 0); return gain([['ramo', 1 + (R() * 2 | 0)]], 5, 'Rami dal cespuglio');
    case O.ROCK: setTile(fx, fy, null, 0); return gain([['sasso', 2]], 5, 'Sassi');
    case O.RUBBLE: {
      setTile(fx, fy, null, 0);
      const pool = [['sasso', .5], ['rottame', .45], ['asse', .3], ['chiodi', .25], ['vetro', .25], ['stoffa', .2], ['cavi', .12], ['viti', .15]];
      return gain(pool.filter(([, p]) => R() < p).map(([id]) => [id, 1 + (R() * 2 | 0)]), 10, 'Tra le macerie trovi');
    }
    case O.BED: return sleep(0.85, 'ti stendi sul letto');
    case O.PUMP:
      if (pumpFuel(k)) return;
      if (st.picked[k]) return log('Il serbatoio è vuoto, o non arrivi più al carburante.');
      if (!has('tubo')) return log(`Senza corrente la pompa è morta. Con un tubo potresti aspirare dal serbatoio interrato; con un generatore o una batteria piazzati entro ${cavo()} metri funzionerebbe.`);
      st.picked[k] = 1; return gain([['benzina', 4]], 20, 'Hai aspirato benzina dal serbatoio');
    case O.WC:
      if (st.picked[k]) return log('La cassetta è vuota.');
      if (!has('bottiglia')) return log('Nella cassetta c\'è ancora acqua pulita. Ti serve una bottiglia vuota.');
      st.picked[k] = 1; add('bottiglia', -1); return gain([['acqua_filtrata', 1]], 3, 'Acqua dalla cassetta del water');
    case O.TROUGH: { const by = [[st.parkedHorse, horseNpc()], [st.cargoHorse, cargoNpc()]].filter(([r, n]) => r && n && Math.hypot(n.x - st.x, n.y - st.y) < 6);
      if (by.length) { for (const [r] of by) petFix(r, 'cavallo').drink = 100; passTime(5); return log(`${by.map(([r]) => r.name).join(' e ')} ${by.length > 1 ? 'bevono' : 'beve'} a lungo dall'abbeveratoio.`, '#8fb36a'); }
      if (has('bottiglia')) { add('bottiglia', -1); add('acqua_sporca', 1); passTime(1); return log('Riempi una bottiglia dall\'abbeveratoio. Acqua ferma, con la cenere sopra: per te va filtrata e bollita.'); }
      return log('Un abbeveratoio di pietra, mezzo pieno d\'acqua ferma. Ci beve il cavallo; per te servirebbe una bottiglia, e poi va filtrata e bollita.'); }
    case O.HAY: { const inside = buildingAt(fx, fy, st.mods); add('fieno', 1); passTime(2); return log(inside ? 'Prendi una bracciata di fieno asciutto.' : 'Prendi del fieno dalla balla. Fuori è coperto di cenere: va bene per gli animali, non per dormirci.'); }
    case O.STOVE: return log('Niente gas. La cucina è inutile.');
  }
  if (nearWater()) {
    if (!has('bottiglia')) return log('Ti serve una bottiglia vuota per raccogliere l\'acqua. (Q per bere direttamente)');
    add('bottiglia', -1); passTime(3);
    if (waterK() > 0.15) { add('acqua_radioattiva', 1); return log('Hai riempito una bottiglia, ma dopo la pioggia l\'acqua di superficie è radioattiva. Bollirla non basta: va filtrata due volte, oppure aspetta che i fiumi si puliscano.', '#e0a060'); }
    add('acqua_sporca', 1); return log('Hai riempito una bottiglia: acqua contaminata. Filtrala e bollila.');
  }
  if ((has('pala') || has('zappa')) && !t.o && [G.GRASS, G.FIELD, G.DIRT].includes(t.g)) { setTile(fx, fy, G.DIRT, null); if (Math.random() < .45 && wx().T > -4) { const n = 1 + (Math.random() * 3 | 0); add('vermi', n); log(`Nella terra smossa trovi ${n === 1 ? 'un verme' : n + ' vermi'}: buoni per pescare.`, '#8fb36a'); } return gain([['terra', 1]], 15, 'Hai scavato'); }
}
// mettere i piedi in una pozzanghera radioattiva
let lastStepK = '', puddleLogT = 0;
function stepPuddle() {
  const tx = Math.floor(st.x), ty = Math.floor(st.y), k = tx + ',' + ty;
  if (k === lastStepK) return; lastStepK = k;
  if (!puddleAt(tx, ty)) return;
  const pk = puddleK(), boots = st.horse ? 0.2 : has('scarponi') || isWorn('tuta') || isWorn('tuta_nbc') ? 0.6 : 1;
  st.dose += 14 * pk * boots * DF().rad; st.warm = Math.max(0, st.warm - 1.5 * boots);
  const now = performance.now(); if (now - puddleLogT < 15000) return; puddleLogT = now;
  log(saidOnce('puddle') ? `Splash: hai messo il piede in una pozzanghera. Con la pioggia di stanotte la ricaduta si è raccolta lì${has('geiger') ? ': il Geiger impazzisce' : ''}. Girale attorno.` : has('geiger') ? 'Il Geiger crepita: sei finito in un\'altra pozzanghera radioattiva.' : 'Un\'altra pozzanghera. Ti si inzuppano i piedi di ricaduta.', '#d0643a');
}
function drinkSource() {
  if (!nearWater()) return;
  const wk = waterK();
  st.water = Math.min(100, st.water + 25); st.dose += (30 + 230 * wk) * (1 - 0.12 * skl('acqua')) * DF().rad; st.hp = Math.max(0, st.hp - 6 - 10 * wk); passTime(3);
  if (wk > 0.15) { st.energy = Math.max(0, st.energy - 10 * wk); log('Hai bevuto l\'acqua del fiume dopo la pioggia radioattiva: è carica di ricaduta. Ti si chiude lo stomaco, il sapore di metallo non va più via.', '#d04a3a'); }
  else log('Hai bevuto acqua contaminata. Sapore di terra e metallo.', '#d0643a');
}
// chi sente un rumore viene a vedere. I muri lo smorzano: da dentro a fuori (e viceversa) arriva la metà
const shy = n => NPC_DEF[n.type].dom || !!n.person && !n.hostile && (n.person.child || n.person.kind === 'onesto' || n.person.kind === 'disperato');
function alertNear(radius) {
  let any = false;
  for (const n of npcs) { const same = isPocket(n.x) === isPocket(st.x); if (n.hp <= 0 || distTo(n.x, n.y) >= radius * (same ? 1 : .5)) continue;
    if (n.state === 'friend' || n.follow || n.tied || n.tame || n.hname) continue; // i tuoi animali non ti si rivoltano contro
    if (PIANI.has(n.state)) continue; // chi sta scappando non torna indietro per uno sparo
    if (shy(n)) { if (n.state !== 'flee') n.state = 'flee'; continue; } // chi ha paura scappa, non viene a vedere
    n.state = 'chase'; n.lx = same ? st.x : isPocket(n.x) ? n.x : gx(); n.ly = same ? st.y : isPocket(n.x) ? n.y : gy(); n.lost = 0; any = true; }
  return any;
}
function noise(radius, what) {
  let alerted = false;
  { const w = wx(); radius *= Math.max(0.5, 1 - 0.35 * w.wind - 0.25 * w.precip); } // vento e pioggia coprono i rumori
  if (alertNear(radius)) alerted = true;
  if (alerted) log(`${what} ha attirato attenzione.`, '#d04a3a');
}
function doorPanel(tx, ty) {
  const k = tx + ',' + ty;
  const opts = [
    ['pick', 'Scassina la serratura con il grimaldello', 'grimaldello', '65%, 10 min, silenzioso. La porta resta integra e si può richiudere.'],
    ['screw', 'Forza la serratura con il cacciavite', 'cacciavite', '35%, 10 min, poco rumore.'],
    ['bar', 'Fai leva con il piede di porco', 'piede_porco', '85%, 5 min, rumoroso. La porta resta rotta.'],
    ['axe', 'Sfonda con l\'ascia', 'ascia', '70%, 8 min, molto rumoroso. La porta resta rotta.'],
    ['kick', 'Prendi la porta a spallate', null, '20%, stanca e fa male, molto rumoroso.'],
    ['blast', 'Fai saltare la porta con una carica', 'carica', 'Sicuro, 3 min. Si sente a chilometri: arriveranno.'],
  ];
  const bk = buildingAt(tx, ty, st.mods);
  if (bk?.kind === 'casa_tua') opts.unshift(['key', 'Apri con la chiave del ripostiglio', 'chiave_rip', 'Sicuro, silenzioso. La chiave è nello svuotatasche dell\'ingresso.']);
  const html = `<p class="need">Chiusa a chiave. Le porte chiuse spesso custodiscono le cose migliori.</p><div class="list">` +
    opts.map(([id, d, tool, note]) => { const ok = !tool || has(tool) || (tool === 'ascia' && hasAxe()); return `<div class="it"><div>${d}<small>${note}${tool && !ok ? ` Ti serve: ${ITEMS[tool].n.toLowerCase()}.` : ''}</small></div><div class="row"><button data-a="${id}" ${ok ? '' : 'disabled'}>Prova</button></div></div>`; }).join('') + '</div>';
  openModal('Porta chiusa a chiave', html, b => b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => {
    const a = x.dataset.a, R = Math.random();
    const SC = skl('scasso'), P = a === 'blast' ? 1 : Math.min(0.97, { key: 1, pick: .65, screw: .35, bar: .85, axe: .7, kick: .2 }[a] + (a === 'key' ? 0 : 0.06 * SC)), mins = a === 'blast' ? 3 : Math.max(1, { key: 1, pick: 10, screw: 10, bar: 5, axe: 8, kick: 2 }[a] - (a === 'key' ? 0 : SC));
    if (a === 'blast') { add('carica', -1); sfxBomb('carica'); noise(150, 'L\'esplosione'); train('chimica', 3); }
    else if (a !== 'key') train('scasso', 2);
    passTime(mins);
    if (a === 'kick') { st.energy = Math.max(0, st.energy - 8); st.hp = Math.max(0, st.hp - 2); }
    const qt = SC >= 3 ? .6 : 1; if (a === 'bar') noise(22 * qt, 'Il rumore del legno che cede'); if (a === 'axe') noise(35 * qt, 'Il rumore dei colpi d\'ascia'); if (a === 'kick') noise(30 * qt, 'Il rumore delle spallate'); if (a === 'screw') noise(8 * qt, 'Il rumore');
    if (R < P) {
      if (a !== 'key') train('scasso', 3);
      setTile(tx, ty, null, a === 'pick' || a === 'screw' || a === 'key' ? O.DOOR_OPEN : O.DOOR_BROKEN);
      if (st.knownLocked) delete st.knownLocked[k];
      closeModal(); log(a === 'blast' ? 'Il boato ti rimbomba nel petto. Della porta restano schegge.' : a === 'key' ? 'La chiave gira. Il ripostiglio odora di olio e di legno.' : a === 'pick' ? 'Clic. La serratura cede.' : a === 'screw' ? 'Con un ultimo strappo la serratura salta.' : 'La porta si spalanca con uno schianto.', '#8fb36a');
    } else { log({ pick: 'Il grimaldello scivola. Riprova.', screw: 'La serratura resiste.', bar: 'Il legno scricchiola ma tiene.', axe: 'Schegge ovunque, ma la porta regge ancora.', kick: 'Rimbalzi contro la porta. Ti fa male la spalla.' }[a]); if (st.hp <= 0) die(); }
  }));
}
function carPanel(car) {
  if (!car) return;
  const k = car.key, done = st.picked['car' + k] || {};
  const acts = [
    ['search', 'Perquisisci l\'abitacolo e il bagagliaio', true, 'Cerca'],
    ['fuel', 'Travasa la benzina (serve un tubo di gomma)', has('tubo'), 'Travasa'],
    ['parts', 'Smonta batteria e motorino (serve una chiave inglese)', has('chiave_inglese'), 'Smonta'],
    ['scrap', 'Ricava lamiere e rottami (serve un piede di porco)', has('piede_porco'), 'Smonta'],
  ];
  const mil = car.type === 'militare';
  const dead = empHere(...car.key.split(',').map(Number));
  const html = `<p class="need">${car.burnt ? 'Carcassa bruciata.' : mil ? 'Un camion dell\'esercito, il cassone telonato ancora mezzo carico. L\'hanno lasciato qui con le chiavi nel quadro.' : 'Un\'auto abbandonata, le portiere spalancate.'}${!car.burnt && dead ? ' Il cruscotto è nero: l\'impulso elettromagnetico ha bruciato centralina e chiave elettronica. Non ripartirà più. Restano la benzina e i pezzi.' : ''}</p><div class="list">` +
    acts.map(([id, d, ok, b]) => `<div class="it"><div>${d}</div><div class="row"><button data-a="${id}" ${!ok || done[id] ? 'disabled' : ''}>${done[id] ? 'Fatto' : b}</button></div></div>`).join('') + '</div>';
  openModal(mil ? 'Camion militare' : 'Auto abbandonata', html, b => b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => {
    const a = x.dataset.a; done[a] = 1; st.picked['car' + k] = done;
    if (a === 'search') { closeModal(); passTime(4); return openContainer('car' + k, mil ? 'Cassone del camion' : 'Auto abbandonata', lootFor(k, mil ? 'centro_camion' : 'cassa_auto', mil ? 'centro' : undefined), true); }
    const R = rng(Math.floor(hash(k.length, k.charCodeAt(1), 7) * 4e9) + st.t);
    if (a === 'fuel') { train('meccanica', 3); const n = car.burnt ? 0 : 1 + (R() * 4 | 0) + Math.ceil(skl('meccanica') / 2); add('benzina', n); passTime(10); log(n ? `Hai recuperato ${n} l di benzina.` : 'Il serbatoio è bruciato.'); }
    if (a === 'parts') { train('meccanica', 5); if (!car.burnt || skl('meccanica') >= 4) { add('batt_auto', 1); add('cavi', 2 + (skl('meccanica') >= 2 ? 1 : 0)); } add('motore', 1); passTime(skl('meccanica') >= 3 ? 15 : 30); log('Hai smontato i pezzi utili.'); }
    if (a === 'scrap') { train('meccanica', 3); add('rottame', 3 + (skl('meccanica') >= 5 ? 3 : 0)); add('viti', 3 + skl('meccanica')); add('lamiera', car.burnt ? 1 : 2); passTime(25); log(`Hai ricavato rottami, bulloni e ${car.burnt ? 'una lamiera' : 'due lamiere'} dalle portiere: buone per barricare una porta.`); }
    carPanel(car);
  }));
}
// quello che si recupera da una stufa smontata: circa metà di quello che serve per costruirla, un po' di più se sei pratico
const stufaPezzi = () => ({ rottame: skl('bricolage') >= 3 ? 7 : 5, viti: 2, tubo: 1 });
const fireTxt = m => { const q = Math.round(m / 5) * 5, h = Math.floor(q / 60); return [h && h + ' h', q % 60 && q % 60 + ' min'].filter(Boolean).join(' '); };
const durTxt = m => fireTxt(Math.max(5, m));
function structPanel(tx, ty, id) {
  const k = tx + ',' + ty, s = structAt(tx, ty) || (st.structs[k] = { id, t: st.t });
  const def = STRUCTS[id];
  if (TRAPS[id]) return trapPanel(tx, ty, id);
  if (id === 'grammofono') return isolaDischi();
  if (id === 'cassa') return openContainer(k, 'Cassa', st.cont[k] || (st.cont[k] = {}), true);
  if (isEnergy(id)) { netsTouch(); return openPower(k); }
  if (id === 'giaciglio') return sleep(STRUCTS.giaciglio.sleep, 'ti sdrai sul giaciglio');
  if (id === 'letto') return sleep(1, 'ti stendi sul letto');
  if (id === 'tenda') return sleep(STRUCTS.tenda.sleep, 'ti infili nella tenda');
  let html = `<p>${esc(def.d)}</p>`; const btn = [];
  const burning = s.until > st.t, foc = isFocolare(id);
  if (FUOCHI[id]) {
    html += `<p class="need">${burning ? `${id === 'stufa' ? 'Accesa' : 'Acceso'}: ancora ${foc ? durTxt(s.until - st.t) : Math.ceil((s.until - st.t) / 60) + ' ore'}.` : id === 'stufa' ? 'Spenta.' : 'Spento.'}${foc ? ` Hai ${st.inv.ramo || 0} rami e ${st.inv.legno || 0} ciocchi.` : ''}</p>`;
    if (!burning) btn.push(['light', 'Accendi (2 rami + acciarino, accendino o fiammiferi)', has('ramo', 2) && (has('acciarino') || has('accendino') || has('fiammiferi'))]);
    const F = FUOCHI[id], h = m => fireTxt(m * fireK()), pronto = !foc || burning; // in un camino o in una stufa la legna si aggiunge quando il fuoco ha preso
    btn.push(['ramo', `Aggiungi un ramo (+${h(F.r)})`, has('ramo') && pronto], ['legno', `Aggiungi un ciocco (+${h(F.l)})`, has('legno') && pronto]);
    if (burning) html += `<p class="need">${id === 'camino' ? 'Sulla brace puoi arrostire e scaldare una pentola d\'acqua' : 'Puoi cucinare e bollire l\'acqua'}: apri Crea (C), scheda Cibo e acqua.</p>`;
  }
  if (id === 'raccoglitore') { const ready = st.t - (s.last || s.t) >= 360; btn.push(['rain', ready ? 'Riempi una bottiglia' : 'Si sta riempiendo...', ready && has('bottiglia')]); }
  if (id === 'orto') { const grow = (3 - 0.3 * skl('coltivazione')) * 1440 * (isolaUp('serra') && suIsola(tx, ty) ? .5 : 1), ready = st.t - (s.last || s.t) >= grow; btn.push(['crop', ready ? 'Raccogli la verdura' : `Cresce... (pronto fra ${Math.ceil((grow - (st.t - (s.last || s.t))) / 60)} h)`, ready]); }
  if (id === 'bersaglio') html += `<p class="need">Allontanati di almeno 4 metri, prendi la mira (Spazio) e punta il bersaglio: da più lontano impari di più. La mano cresce per il tipo di arma che usi.</p>${manoHtml()}`;
  if (id === 'stufa') btn.push(['remove', burning ? 'Smonta: aspetta che si spenga, adesso scotta' : `Smonta con una chiave inglese o un martello (mezz'ora): recuperi ${Object.entries(stufaPezzi()).map(([i, n]) => `${n} × ${ITEMS[i].n.toLowerCase()}`).join(', ')}`, !burning && (has('chiave_inglese') || has('martello'))]);
  else if (id !== 'camino') btn.push(['remove', `Smonta (recuperi ${{ .5: 'metà dei', .75: 'tre quarti dei', 1: 'tutti i' }[smontaK()]} materiali)`, true]);
  html += '<div class="list">' + btn.map(([a, d, ok]) => `<div class="it"><div>${d}</div><div class="row"><button data-a="${a}" ${ok ? '' : 'disabled'}>OK</button></div></div>`).join('') + '</div>';
  openModal(def.n, html, b => b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => {
    const a = x.dataset.a;
    if (a === 'light') { add('ramo', -2); if (!has('acciarino') && !has('accendino') && has('fiammiferi')) add('fiammiferi', -1); s.until = st.t + 2 * FUOCHI[id].r * fireK(); train('fuoco', 3); if (foc) gev('b_fuoco'); log(foc && (has('acciarino') || has('accendino') || has('fiammiferi')) ? id === 'camino' ? 'La legna secca prende subito: la fiamma sale nella cappa e la stanza si riempie di luce.' : 'Chiudi lo sportello, il tubo comincia a tirare. Fra poco la ghisa scotta.' : has('acciarino') || has('accendino') || has('fiammiferi') ? 'Il fuoco riprende vita.' : 'Con l\'archetto e un po\' di pazienza, la brace prende.'); }
    if (a === 'ramo' || a === 'legno') gev('feed');
    if (a === 'ramo') { add('ramo', -1); s.until = Math.max(s.until || st.t, st.t) + FUOCHI[id].r * fireK(); train('fuoco', 1); }
    if (a === 'legno') { add('legno', -1); s.until = Math.max(s.until || st.t, st.t) + FUOCHI[id].l * fireK(); train('fuoco', 1); }
    if (a === 'rain' && (s.last || s.t) < RAIN1 && st.t > RAIN0) { s.last = st.t; train('acqua', 2); add('bottiglia', -1); add('acqua_radioattiva', 1); log('Nel raccoglitore c\'è la pioggia di stanotte: radioattiva. Va filtrata due volte prima di pensare di berla.', '#e0a060'); }
    else if (a === 'rain') { s.last = st.t; train('acqua', 2); add('bottiglia', -1); add(day() > 4 ? 'acqua_filtrata' : 'acqua_sporca', 1); log(day() > 4 ? 'Acqua piovana, ormai abbastanza pulita.' : 'Acqua piovana: nei primi giorni porta giù la ricaduta. Va trattata.'); }
    if (a === 'crop') { s.last = st.t; train('coltivazione', 6); add('verdura', 3 + (skl('coltivazione') >= 4 ? 2 : skl('coltivazione') >= 2 ? 1 : 0)); add('semi', skl('coltivazione') >= 3 || Math.random() < 0.5 ? 1 : 0); log('Hai raccolto la verdura.'); }
    if (a === 'remove' && id === 'stufa') {
      for (const [i, n] of Object.entries(stufaPezzi())) add(i, n);
      setTile(tx, ty, null, 0); delete st.structs[k]; closeModal(); train('bricolage', 4); passTime(30); return log('Sviti il tubo, stacchi la piastra, smonti la ghisa a pezzi. Una parte si rompe, il resto si riusa.', '#8fb36a');
    }
    if (a === 'remove') {
      const r = RECIPES.find(r => r.struct === id); if (r) for (const [i, n] of Object.entries(r.in)) if (ITEMS[i].cat === 'risorsa') add(i, Math.floor(n * smontaK()));
      setTile(tx, ty, null, 0); delete st.structs[k]; closeModal(); return log('Struttura smontata.');
    }
    structPanel(tx, ty, id);
  }));
}
// dormire dove sei, senza letto: nel sacco a pelo quasi come a letto, avvolto nelle coperte un po' peggio, sulla nuda terra male
function sleepKit() {
  const bag = ['sacco_pelo', 'sacco_pelo_n'].find(k => has(k)), cov = has('coperta');
  return bag ? { q: 0.8, how: `nel ${ITEMS[bag].n.toLowerCase()}${cov ? ', con la coperta sopra' : ''}` } : cov ? { q: 0.6, how: 'avvolto nelle coperte' } : { q: 0.35, how: 'sulla nuda terra' };
}
function sleepHere() {
  const e = env || computeEnv(), t = tileAt(Math.floor(st.x), Math.floor(st.y), st.mods);
  if (st.horse) return log('Prima smonta da cavallo (V).');
  if (st.su) return suDormi(e);
  if (isBarge(myBoat())) return goBelow(myBoat()), log('Sotto coperta ci sono dei letti veri: clic destro su uno per dormire.', '#e8d27a');
  const bt = myBoat(); if (bt && !BOATS[bt.type].sleep) return log('Seduto in un kayak non si dorme: scendi a riva.');
  if (!bt && (t.g === G.WATER || t.g === G.MARSH)) return log('Qui è tutto bagnato: cerca un posto asciutto.');
  if (npcs.some(n => n.hp > 0 && (n.state === 'chase' || n.state === 'wary' || PIANI.has(n.state)) && distTo(n.x, n.y) < 40)) return log('Con qualcuno qui intorno non chiudi occhio.', '#d0643a');
  if (!e.b && !e.veh && (rainK() > 0 || stormOff() && st.t >= RAIN0 - 25 && st.t < RAIN1)) return log('Sta per piovere, o piove: la pioggia è radioattiva. Dormi al coperto.', '#d04a3a');
  const k = sleepKit(); sleep(k.q * (e.b ? 1 : 0.92) * (bt ? 0.6 + BOATS[bt.type].sleep / 2 : 1), `ti sistemi ${k.how}${e.b ? '' : ', all\'aperto'}`);
}
// prima di dormire scegli quante ore: il gioco ti dice a che ora ti sveglierai e quanto sarai riposato.
// Il sonno si può interrompere: la pioggia, il freddo, un rumore, qualcuno che si avvicina (il cane ti avverte prima)
const clockAt = t => { const d = Math.floor(t / 1440) - Math.floor(st.t / 1440), h = Math.floor((t % 1440) / 60), m = Math.floor(t % 60); return `${d === 0 ? '' : d === 1 ? 'domani ' : `fra ${d} giorni `}alle ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
function sleepRisk() { // probabilità all'ora di essere svegliato da qualcosa
  const e = env || computeEnv(), h = hourOf(), night = h < 6.5 || h > 20;
  return (e.su ? .008 : e.isola ? e.b ? .005 : .015 : st.boat ? .02 : e.b ? (e.destr > .5 ? 0.04 : 0.015) : e.lot.cls === 50 ? 0.08 : 0.05) * (night ? 1.3 : 1) * (day() >= 2 ? 1.2 : 1) * (trapsNear(12).length ? .6 : 1); // con le trappole intorno arriva meno gente
}
function sleep(q, where = '') {
  if (calm()) q = Math.min(1, q * 1.1); // a mente sgombra si dorme meglio
  if (inAssalto()) return log('Con qualcuno che ti dà la caccia non chiudi occhio.', '#d0643a');
  const auto = Math.min(10 * 60, Math.max(60, Math.ceil((100 - st.energy) / 13 * 60 / q))), e = env || computeEnv();
  const rested = st.energy >= 90, opts = [[1, 60], [2, 120], [4, 240], [6, 360], [8, 480]].filter(([, m]) => rested || m < auto - 20);
  const row = (lab, m, key) => { const en = Math.min(100, Math.round(st.energy + 13 * q * m / 60)), rain = !e.b && st.t < RAIN0 && st.t + m > RAIN0 - 25;
    return `<div class="it"><div>${lab} · ti svegli ${clockAt(st.t + m)}<small>Energia ${Math.round(st.energy)} → ${en}${rain ? ' · <strong style="color:#e07a5a">prima arriva la pioggia: ti sveglierà</strong>' : ''}</small></div><div class="row"><button data-sl="${m}"${key ? ' class="pri"' : ''}>Dormi</button></div></div>`; };
  const risk = sleepRisk(), rTxt = risk < 0.02 ? 'Qui sei al sicuro, salvo imprevisti.' : risk < 0.06 ? 'Qualche rumore potrebbe svegliarti.' : 'All\'aperto e vicino alle case: è facile che qualcosa ti svegli.';
  const html = `<p>${where ? where[0].toUpperCase() + where.slice(1) + '. ' : ''}Sono le ${fmtTime()}, energia ${Math.round(st.energy)}%.${st.energy >= 90 ? ' Non hai sonno, ma puoi provare a chiudere gli occhi.' : ''} ${q >= .85 ? 'Riposi bene.' : q >= .72 ? 'Riposi quasi come a letto.' : q >= .55 ? 'Riposi abbastanza.' : 'Riposi male: ci vuole più tempo.'}</p>
    <div class="list">${rested ? '' : row('Finché sei riposato (' + fmtH(auto / 60) + ')', auto, true)}${opts.map(([h, m]) => row(h === 1 ? '1 ora' : h + ' ore', m)).join('')}</div>
    <p class="need">${rTxt}${raidHint(e)}${st.dog ? ` ${esc(st.dog.name)} veglia e ti sveglia se arriva qualcuno.` : ''}</p><div class="row"><button id="slNo">Non ora</button></div>`;
  openModal('Dormire', html, b => {
    b.querySelectorAll('[data-sl]').forEach(x => x.onclick = () => doSleep(q, +x.dataset.sl));
    b.querySelector('#slNo').onclick = () => closeModal();
  });
}
// aspettare sveglio: il tempo passa, tu resti all'erta. Ti interrompono la pioggia, la sete, la fame, qualcuno che arriva
function untilHour(h) { const cur = st.t % 1440, tgt = h * 60; return (tgt - cur + 1440) % 1440 || 1440; }
function openWait() {
  if (inAssalto()) return log('Non è il momento di aspettare: vogliono entrare, o sono già dentro.', '#d0643a');
  const e = env || computeEnv(), dawn = untilHour(7.5), dusk = untilHour(16.75);
  const opts = [['15 minuti', 15], ['30 minuti', 30], ['1 ora', 60], ['2 ore', 120], ['4 ore', 240], ['8 ore', 480], ['Fino all\'alba', dawn], ['Fino al tramonto', dusk]];
  const rain = !e.b && st.t < RAIN0 && st.t >= RAIN0 - 600;
  const html = `<p>Sono le ${fmtTime()}. Resti sveglio e all'erta${e.b ? ', al riparo' : ''}: se arriva qualcuno te ne accorgi.</p><div class="list">${opts.map(([l, m]) => `<div class="it"><div>${l}<small>fino ${clockAt(st.t + m).replace(/^domani /, 'a domani ')}${!e.b && st.t < RAIN0 && st.t + m > RAIN0 - 25 ? ' · <strong style="color:#e07a5a">prima arriva la pioggia</strong>' : ''}</small></div><div class="row"><button data-w="${m}">Aspetta</button></div></div>`).join('')}</div>
    ${rain ? '<p class="need" style="color:#e07a5a">Stanotte arriva la pioggia radioattiva: aspettala al chiuso.</p>' : ''}<div class="row">${myInstr().length ? `<button id="wPl" class="pri">Suona ${PLAY[playSel().ins].art} mentre aspetti</button>` : ''}${has('stereo') && !ster ? '<button id="wSt">Accendi lo stereo</button>' : ''}${has('carte_gioco') ? '<button id="wCa">Fai un solitario con le carte</button>' : ''}<button id="wSl">Dormi invece (${esc(sleepKit().how)})</button><button id="wNo">Annulla</button></div>`;
  openModal('Aspettare', html, b => { b.querySelectorAll('[data-w]').forEach(x => x.onclick = () => doWait(+x.dataset.w)); b.querySelector('#wNo').onclick = () => closeModal(); b.querySelector('#wSl').onclick = () => { closeModal(); sleepHere(); }; const p = b.querySelector('#wPl'); if (p) p.onclick = () => openPlay(); const c = b.querySelector('#wCa'); if (c) c.onclick = () => openSoli(); const r = b.querySelector('#wSt'); if (r) r.onclick = () => openStereo(); });
}
function doWait(mins) {
  closeModal();
  const t0 = st.t, before = st.dose, risk = sleepRisk() * 0.8; let why = null;
  for (let left = mins; left > 0 && st.hp > 0 && !why;) { const step = Math.min(30, left); passTime(step, 0); left -= step; why = waitBreak(risk * step / 60, left > 0); }
  log(`${why ? why + ' ' : ''}Hai aspettato ${fmtH((st.t - t0) / 60)}${doseTxt(before)}. Sono le ${fmtTime()}.`, why ? '#d0643a' : undefined);
}
const doseTxt = before => st.dose - before > 5 ? `, assorbendo ${Math.round(st.dose - before)} mSv` : '';
// cosa interrompe chi aspetta sveglio (chi suona viene solo avvisato): p è la probabilità che succeda qualcosa in questo pezzo di attesa. null: niente
function waitBreak(p, more) {
  const e = env || computeEnv();
  if (st.siege) return 'Smetti di aspettare e ti alzi di scatto.';
  if (sterWhy === st.t) return 'Smetti di aspettare.'; // qualcuno ha sentito lo stereo
  if (st.co > 11) return 'Hai mal di testa e nausea: sono i gas di scarico. Esci!';
  if (!e.b && rainK() > 0) return 'Comincia a piovere: la pioggia radioattiva. Mettiti al chiuso, subito!';
  if (st.water < 8 || st.food < 5) return st.water < 8 ? 'La sete non ti dà pace: devi bere.' : 'La fame ti torce lo stomaco: devi mangiare.';
  if (st.warm < 15) return 'Stai gelando: muoviti, accendi un fuoco o copriti.';
  if (!more || Math.random() >= p) return null;
  if (e.su) return SU_RUMORI[Math.random() * SU_RUMORI.length | 0];
  if (e.isola) return ISOLA_RUMORI[Math.random() * ISOLA_RUMORI.length | 0];
  const wild = !e.b && (e.lot.cls !== 50 || !genteQui());
  if (!e.b && !e.veh && !genteQui() && Math.random() < .5) return visitaNotte(28)[1];
  if (!e.b && !e.veh && day() >= 2 && Math.random() < 0.5) { const t = wild ? (day() >= 3 && Math.random() < 0.4 ? 'lupo' : 'cane') : Math.random() < 0.5 ? 'cane' : 'bandito', a = Math.random() * 6.283; spawnGroup(t, st.x + Math.cos(a) * 28, st.y + Math.sin(a) * 28, 1, Math.random, {}); return t === 'bandito' ? 'Qualcuno si avvicina: passi, una sagoma tra le case.' : t === 'lupo' ? 'Un lupo, al limite del bosco. Ti ha fiutato.' : 'Un cane randagio ti gira intorno, a distanza.'; }
  const L2 = WAKE[e.b ? 'inside' : wild ? 'wild' : 'town'];
  return L2[Math.random() * L2.length | 0].replace(/Ti svegli[^.]*\.|Apri gli occhi[^.]*\.|ti strappa dal sonno/g, m => m.startsWith('ti strappa') ? 'ti mette in allarme' : '').trim() + ' Ti metti all\'erta.';
}
// ---------- suonare per passare il tempo ----------
// Con una chitarra o un'armonica l'attesa si suona: la melodia si sente davvero e intanto l'orologio corre. Suonare riposa
// (si perde meno energia), allena Musica e scioglie chi ascolta; ma ti sente anche chi non dovrebbe.
// Si suona quando si vuole, dove si vuole: niente lo impedisce e niente lo interrompe, se non tu, uno scontro o la morte.
// perf: { ins, list: melodie, mins: quanto, done: minuti già passati, el, real: secondi veri, pl: chi suona, dose, t0 }
let perf = null;
const tuaArmonica = () => !has('armonica') && (add('armonica'), true); // ce l'hai sempre: se manca (una partita di prima) torna in tasca. true: l'ha appena ritrovata
const myInstr = () => Object.keys(PLAY).filter(k => has(k));
function playSel() { // l'ultima scelta fatta, se vale ancora
  const S = st.play ||= {}, own = myInstr(); if (!own.includes(S.ins)) S.ins = own[0];
  const M = MELODIES[(S.mel ||= {})[S.ins]]; if (S.mel[S.ins] !== 'tutte' && M?.ins !== S.ins) S.mel[S.ins] = S.ins && melodiesOf(S.ins)[0].id;
  return S;
}
function openPlay(ins) {
  tuaArmonica(); const own = myInstr();
  if (perf) endPerf();
  const S = playSel(); if (own.includes(ins)) S.ins = ins; playSel();
  const I = PLAY[S.ins], L2 = melodiesOf(S.ins), cur = S.mel[S.ins], e = env || computeEnv(), lv = skl('musica');
  const row = (id, n, d) => `<div class="it"><div>${esc(n)}<small>${esc(d)}</small></div><div class="row"><button data-mel="${id}" aria-pressed="${id === cur}"${id === cur ? ' class="pri"' : ''}>${id === cur ? 'Scelta' : 'Scegli'}</button></div></div>`;
  const opts = [['15 min', 15], ['30 min', 30], ['1 ora', 60], ['2 ore', 120], ['4 ore', 240], ['Fino all\'alba', untilHour(7.5)], ['Fino al tramonto', untilHour(16.75)]];
  const html = `${own.length > 1 ? `<div class="tabs">${own.map(k => `<button data-ins="${k}"${k === S.ins ? ' class="on"' : ''}>${PLAY[k].n}</button>`).join('')}</div>` : ''}
    <p>Sono le ${fmtTime()}. Suoni finché vuoi: il tempo passa e ti stanchi meno. Smetti quando ti muovi o premi un tasto.</p>
    <h4>Cosa suoni</h4><div class="list">${L2.map(m => row(m.id, m.n, m.d)).join('')}${row('tutte', 'Una dopo l\'altra', 'Tutto quello che sai suonare, a giro.')}</div>
    <h4>Per quanto</h4><div class="row">${opts.map(([l, m]) => `<button data-pl="${m}" title="Fino ${clockAt(st.t + m)}">${l}</button>`).join('')}</div>
    <p class="need">Abilità Musica: ${LEVEL_NAMES[lv].toLowerCase()} (livello ${lv}). ${e.b ? `Ti sente chi è qui dentro; da fuori, chi passa a meno di ${Math.round(I.r / 2)} m.` : `Ti sente chi è a meno di ${I.r} m.`}${raidHint(e)}</p>
    <div class="row"><button id="plNo">Annulla</button></div>`;
  openModal(`Suona ${I.art}`, html, b => {
    b.querySelectorAll('[data-ins]').forEach(x => x.onclick = () => openPlay(x.dataset.ins));
    b.querySelectorAll('[data-mel]').forEach(x => x.onclick = () => { const y = b.scrollTop; S.mel[S.ins] = x.dataset.mel; openPlay(); b.scrollTop = y; });
    b.querySelectorAll('[data-pl]').forEach(x => x.onclick = () => startPerf(S.ins, S.mel[S.ins], +x.dataset.pl));
    b.querySelector('#plNo').onclick = () => closeModal();
  });
}
function startPerf(ins, mel, mins) {
  closeModal(); if (aim) endAim(); endBino(); sterStop();
  const list = mel === 'tutte' ? melodiesOf(ins).map(m => m.id) : [mel], s = sfxStage(isPocket(st.x));
  path = null; action = null; moving = false; st.hidden = false; if (!st.horse && !st.boat && !st.drive) st.dir = Math.PI / 2; // si gira verso di te
  // almeno una melodia intera; per le attese lunghe l'orologio corre di più
  perf = { ins, list, mins, done: 0, el: 0, real: Math.min(100, Math.max(score(list[0]).len + 1, 20 + mins * .4)), pl: s && player(s.A, s.dest, ins, list), t0: st.t, dose: st.dose, bpm: MELODIES[list[0]].bpm, warned: new Set() };
  duckMusic(.12); $('perf').innerHTML = `<div><b></b><small></small><i><u></u></i></div><button id="pfSkip">Vai alla fine</button><button id="pfStop">Smetti</button>`; show('perf', true);
  $('pfSkip').onclick = perfSkip;
  $('pfStop').onclick = () => endPerf();
  log(`${ins === 'chitarra' ? 'Ti siedi, accordi la chitarra a orecchio e cominci a suonare' : 'Batti l\'armonica sul palmo, la porti alla bocca e cominci a suonare'}${list.length > 1 ? '' : ` «${MELODIES[list[0]].n}»`}.`, '#e8d27a');
}
// passano n minuti suonando
function perfGo(n) {
  const P = perf, t = st.t; let news = false;
  passTime(n, 0); const d = st.t - t; P.done += n;
  st.energy = Math.min(100, st.energy + d * 2.6 / 60 * [.4, .5, .6, .7, .9, .9][skl('musica')]); // ti riposa
  P.xp = (P.xp || 0) + d / 6; if (P.xp >= 1) { train('musica', Math.floor(P.xp)); P.xp %= 1; }
  if (st.hp <= 0) return endPerf();
  // quello che succede intorno te lo dice, una volta sola: se smettere lo decidi tu
  for (const w of [heardBy(PLAY[P.ins].r), waitBreak(0, false)?.replace('Smetti di aspettare e ti alzi di scatto.', 'Qualcuno sta cercando di entrare.')]) if (w && !P.warned.has(w)) { P.warned.add(w); news = true; log(w, '#d0643a'); }
  if (!P.said && P.done >= P.mins / 2) { P.said = 1; log(playThought(P)); }
  return news;
}
// «Vai alla fine»: salta il resto, ma si ferma dove è successo qualcosa, così non muori senza accorgertene. La musica continua: si può premere ancora
function perfSkip() {
  const P = perf, hp0 = st.hp;
  while (perf === P && P.done < P.mins) {
    if (inAssalto() || npcs.some(n => n.hp > 0 && n.state === 'chase' && distTo(n.x, n.y) < 40)) return log('Hai qualcuno addosso: puoi continuare a suonare, ma il tempo adesso non si salta.', '#d0643a');
    const news = perfGo(Math.min(10, P.mins - P.done)); if (perf !== P) return;
    if (st.hp < hp0 - 15) news || log('Stai perdendo le forze.', '#d0643a');
    if (news || st.hp < hp0 - 15) { P.el = P.real * P.done / P.mins; if (P.done < P.mins) return; }
  }
  if (perf === P) endPerf();
}
// chi ti sente: gli ostili arrivano, la gente onesta si scioglie un po' (una volta al giorno)
function heardBy(R0, stereo) {
  const w = wx(), r = R0 * Math.max(.5, 1 - .35 * w.wind - .25 * w.precip); let why = null;
  for (const n of npcs) {
    const same = isPocket(n.x) === isPocket(st.x); if (n.hp <= 0 || n.state === 'friend' || PIANI.has(n.state) || distTo(n.x, n.y) >= r * (same ? 1 : .5)) continue; // chi si è arreso o se ne sta andando non torna indietro per questo
    const p = n.person;
    if (n.type === 'agente' || n.type === 'bandito' || p && p.kind === 'delinquente' && n.hostile) {
      if (n.state !== 'chase') { n.state = 'chase'; n.lx = same ? st.x : isPocket(n.x) ? n.x : gx(); n.ly = same ? st.y : isPocket(n.x) ? n.y : gy(); n.lost = 0; }
      why = 'La musica ha attirato qualcuno: sta venendo qui.';
    } else if (p && p.kind !== 'delinquente' && p.tune !== day()) {
      p.tune = day(); p.trust = (p.trust || 0) + (!stereo && skl('musica') >= 5 ? 2 : 1); n.scared = false;
      log(`${whoIs(p)} ${stereo ? p.child ? 'guarda lo stereo come se fosse una magia.' : 'sente la musica e si ferma. Muove le labbra, sorride appena.' : p.child ? 'si avvicina piano e resta ad ascoltarti a bocca aperta.' : 'si ferma ad ascoltare. Per un momento non ha paura.'}`, '#8fb36a');
    }
  }
  return why;
}
function playThought(P) {
  const e = env || computeEnv(), gui = P.ins === 'chitarra', L2 = [gui ? 'Le dita si ricordano da sole dove andare. Tu puoi pensare ad altro, o a niente.' : 'Il fiato diventa musica, e per un po\' respiri più piano.', 'Pensi a casa, a chi ti ascoltava dall\'altra stanza. Suoni un po\' più forte, poi più piano.', 'Sbagli una nota e ricominci. Non c\'è nessuna fretta.'];
  if (st.dog && dogNpc() && distTo(dogNpc().x, dogNpc().y) < 10) L2.push(`${st.dog.name} si sdraia lì accanto, il muso sulle zampe, e muove un orecchio a tempo.`, !gui && petKind() !== 'orso' ? `${st.dog.name} alza il muso e ti viene dietro con un ululato lungo, stonato.` : `${st.dog.name} sospira e chiude gli occhi.`);
  if (st.horse || horseNpc() && distTo(horseNpc().x, horseNpc().y) < 10) L2.push(`${(st.horse || st.parkedHorse).name} gira le orecchie verso di te e smette di raspare.`);
  if (e.nearFire) L2.push('Il fuoco scoppietta fuori tempo. Va bene lo stesso.');
  if (dayLight() < .3) L2.push('Fuori è buio e non risponde nessuno. Ma il silenzio, dopo, fa meno paura.');
  return L2[Math.random() * L2.length | 0];
}
function endPerf() {
  const P = perf; if (!P) return; perf = null; P.pl?.stop(1.2); duckMusic(1); show('perf', false);
  if (st.hp <= 0) return;
  const d = st.t - P.t0, n = P.list.length > 1 ? 'tutto quello che sai' : `«${MELODIES[P.list[0]].n}»`;
  if (d < 1) return log('Smetti quasi subito.');
  gev('played'); log(`Hai suonato ${n} ${PLAY[P.ins].con} per ${fmtH(d / 60)}${doseTxt(P.dose)}. Sono le ${fmtTime()}.`);
}
function perfTick(dt) { // a ogni fotogramma, finché suoni
  if (view !== 'local' || modalOpen || combat || st.hp <= 0 || moving || path) return endPerf();
  const P = perf; P.el += dt; P.pl?.pump();
  const due = Math.min(P.mins, Math.floor(P.mins * P.el / P.real)); if (due > P.done) perfGo(due - P.done);
  if (perf !== P) return; if (P.done >= P.mins) return endPerf();
  const m = MELODIES[P.pl?.mel || P.list[0]], el = $('perf'), t = `${m.n} · ${PLAY[P.ins].n.toLowerCase()}`, s = `${fmtTime()} · fino ${clockAt(P.t0 + P.mins)}`; P.bpm = m.bpm;
  const b = el.querySelector('b'), sm = el.querySelector('small'); if (b.textContent !== t) b.textContent = t; if (sm.textContent !== s) sm.textContent = s;
  el.querySelector('u').style.width = P.el / P.real * 100 + '%';
}
function drawPerf(c, x, y, s, T) { // le note che salgono dallo strumento, o dallo stereo
  c.save(); c.lineWidth = Math.max(1.5, s * .05); c.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const q = (T / 2.6 + i / 4) % 1, id = Math.floor(T / 2.6 + i / 4) * 4 + i, nx = x + s * ((id * 37 % 10) / 10 - .5) * 1.6 + Math.sin(q * 6 + id) * s * .15, ny = y - s * (.7 + q * 1.7), r = s * .11;
    c.globalAlpha = Math.sin(q * Math.PI) * .85; c.fillStyle = c.strokeStyle = '#e8d27a'; c.beginPath(); c.ellipse(nx, ny, r * 1.25, r * .9, -.4, 0, 7); c.fill();
    c.beginPath(); c.moveTo(nx + r * 1.1, ny - r * .2); c.lineTo(nx + r * 1.1, ny - r * 4); if (id % 2) c.quadraticCurveTo(nx + r * 2.6, ny - r * 3.2, nx + r * 2.2, ny - r * 1.8); c.stroke(); }
  c.restore();
}
// ================= PESCA =================
// Da riva, da un molo, da una barca o dal ponte di un barcone. Numeri, pesci e disegno sono in pesca.js.
// st.pesca: { canna, esca: le ultime usate, rotta: { canna: 1 } senza lenza, resto: { esca: inneschi rimasti da un pezzo già aperto },
//   tot, kg, max, sp: { specie: [quanti, il più pesante] }, zone: { cella: { n, t } } dove hai già preso pesci, verm: { cella: t } }
// pesca (non si salva): { canna, esca, x, y: dove galleggia, acqua, fondo, fase: lancio | attesa | tocca | giu | lotta | preso, t: secondi nella fase, f: il pesce, giu: tieni premuto, dose, t0, n }
let pesca = null;
const PESCA_CLOCK = 2; // minuti di gioco al secondo mentre aspetti che abbocchi
const pescaS = () => { const P = st.pesca ||= {}; P.rotta ||= {}; P.resto ||= {}; P.sp ||= {}; P.zone ||= {}; P.verm ||= {}; P.tot ||= 0; P.kg ||= 0; P.max ||= 0; return P; };
const mieCanne = () => Object.keys(CANNE).filter(k => has(k));
const cannaOk = k => has(k) && (!pescaS().rotta[k] || has('lenza') && has('ami'));
const escheDi = k => Object.keys(ESCHE).filter(e => has(e) && !(ESCHE[e].lure && !CANNE[k]?.reel) || pescaS().resto[e] > 0);
const acquaA = (x, y) => tileAt(Math.floor(x), Math.floor(y), st.mods).g === G.WATER;
const OTTO = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
const fondoA = (x, y) => { let m = 12; for (const [a, b] of OTTO) for (let d = 1; d < m; d++) if (!acquaA(x + a * d, y + b * d)) { m = d; break; } return m; };
function puntoOk(x, y) { const b = myBoat(); return acquaA(x, y) && !(b && boatDist(b, x, y) < .8) && !boatAt(x, y) && lineOfSight(st.x, st.y, x, y, st.mods); }
// dove lanciare: l'acqua più aperta fin dove arriva la canna, meglio se è dalla parte in cui guardi
function dovePescare(canna) {
  if (isPocket(st.x)) return null;
  const R0 = CANNE[canna].reach; let best = null, bs = 0;
  for (let i = 0; i < 24; i++) { const a = st.dir + i * Math.PI / 12, ca = Math.cos(a), sa = Math.sin(a);
    for (let d = R0; d >= 2; d -= 2) { const x = st.x + ca * d, y = st.y + sa * d; if (!puntoOk(x, y)) continue;
      const s = fondoA(x, y) + d * .15 + Math.cos(a - st.dir) * 1.5; if (s > bs || !best) { bs = s; best = [x, y]; } break; } }
  return best;
}
function acquaQui(x, y) { // che acqua è: quanto è larga in ogni direzione
  const k = Math.round(x / 6) + ',' + Math.round(y / 6); if (acquaQui.k === k) return acquaQui.v;
  acquaQui.k = k; return acquaQui.v = cheAcqua(OTTO.map(([a, b]) => { let d = 0; while (d < 180 && acquaA(x + a * (d + 3), y + b * (d + 3))) d += 3; return d; }), hereZ());
}
const zonaP = (x, y) => Math.floor(x / 25) + ',' + Math.floor(y / 25);
function stufo(x, y) { const z = pescaS().zone[zonaP(x, y)]; return z ? Math.max(0, z.n * (1 - (st.t - z.t) / 2880)) : 0; }
function condizioni(x, y, esca) { const w = wx(); return { acqua: acquaQui(x, y), esca, ora: hourOf(), fondo: fondoA(x, y), T: w.T, pioggia: w.precip, vento: w.wind, stufo: stufo(x, y), lv: skl('pesca') }; }
// perché qui e adesso non si può pescare (null: si può)
function pescaNo() {
  if (view !== 'local' || combat || st.hp <= 0) return 'Adesso non puoi pescare.';
  if (st.su) return 'Prima scendi dall\'albero (E).';
  if (st.drive) return 'Scendi dal mezzo per pescare.';
  if (st.below || isPocket(st.x)) return st.below ? 'Da sotto coperta non si pesca: sali sul ponte.' : 'Dentro un edificio non si pesca.';
  if (st.horse) return 'Smonta da cavallo per pescare (V).';
  if (!st.boat && waterHere()) return 'Sei in acqua: pesca dalla riva, da un molo o da una barca.';
  if (myBoat()?.on) return 'Col motore acceso i pesci scappano: spegnilo.';
  if (foesOnYou()) return 'Non è il momento: hai qualcuno addosso.';
  if (!(st.boat ? true : nearWater()) || !dovePescare('canna_pesca')) return 'Qui non c\'è acqua abbastanza aperta per pescare. Avvicinati alla riva.';
  return null;
}
// «Pesca» fra le azioni: vicino all'acqua, con una canna
const pescaVicino = () => !pesca && !st.su && !st.drive && !st.horse && !isPocket(st.x) && !moving && mieCanne().length > 0 && (st.boat ? !myBoat()?.on : !waterHere() && nearWater());
// terra morbida a pochi passi: ci si cercano i vermi
function terraVermi() {
  if (st.boat || isPocket(st.x) || st.su) return null;
  const x0 = Math.floor(st.x), y0 = Math.floor(st.y); let n = 0;
  for (let y = y0 - 6; y <= y0 + 6; y++) for (let x = x0 - 6; x <= x0 + 6; x++) if ([G.GRASS, G.FIELD, G.DIRT, G.MARSH].includes(tileAt(x, y, st.mods).g)) n++;
  return n < 8 ? null : Math.floor(st.x / 12) + ',' + Math.floor(st.y / 12);
}
function cercaVermi() {
  const k = terraVermi(), P = pescaS(); if (!k) return;
  const pala = has('pala') || has('zappa'), gelo = snowDepth() > 8 || wx().T < -4; passTime(pala ? 10 : 25); if (st.hp <= 0) return;
  for (const q of Object.keys(P.verm)) if (st.t - P.verm[q] > 1440) delete P.verm[q];
  if (P.verm[k]) return log('Qui hai già rivoltato la terra: per oggi non c\'è più niente. Spostati un po\'.');
  P.verm[k] = st.t; const n = Math.round((2 + Math.random() * 4) * (skl('pesca') >= 2 ? 2 : 1) * (gelo ? .4 : 1));
  if (!n) return log('La terra è gelata: neanche un verme.');
  add('vermi', n); log(`${pala ? 'Rivolti qualche zolla' : 'Scavi con le mani sotto le foglie marce'} e trovi ${n === 1 ? 'un verme' : n + ' vermi'}.`, '#8fb36a');
}
function openPesca() {
  if (pesca) endPesca(true);
  const no = pescaNo(); if (no) return log(no);
  const P = pescaS(), own = mieCanne(); if (!own.includes(P.canna)) P.canna = own.sort((a, b) => cannaOk(b) - cannaOk(a))[0] || null;
  const L2 = P.canna ? escheDi(P.canna) : [], at = dovePescare(P.canna || 'canna_pesca'); if (!at) return log('Con questa canna da qui non arrivi all\'acqua aperta. Avvicinati, o cerca un punto più libero.');
  const rate = e => abbocco(condizioni(...at, e)); if (!L2.includes(P.esca)) P.esca = L2.slice().sort((a, b) => rate(b) - rate(a))[0] || null;
  const ok = P.canna && cannaOk(P.canna) && P.esca, C = condizioni(...at, P.esca), k = terraVermi(), pala = has('pala') || has('zappa');
  const it = (t, d, btn) => `<div class="it"><div>${esc(t)}<small>${esc(d)}</small></div><div class="row">${btn}</div></div>`, sel = (a, v, on, dis) => `<button data-${a}="${v}" aria-pressed="${on}"${on ? ' class="pri"' : ''}${dis ? ' disabled' : ''}>${on ? 'Scelta' : 'Scegli'}</button>`;
  const consigli = [C.stufo > 2 ? 'Qui hai già preso parecchio: spostati.' : '', C.fondo < 4 && !st.boat ? 'Da una barca o da un molo arrivi dove l\'acqua è più fonda.' : '', waterK() > .15 ? 'L\'acqua porta ancora la ricaduta: il pesce va sempre cotto.' : ''].filter(Boolean).join(' ');
  const quad = Object.entries(P.sp).sort((a, b) => b[1][1] - a[1][1]);
  openModal('Pesca', `<p class="k">${ACQUE[C.acqua]} · <strong>${P.esca ? giudizio(abbocco(C)) : 'ti manca l\'esca'}</strong>${consigli ? `<br>${esc(consigli)}` : ''}</p>
    <h4>Canna</h4><div class="list">${own.length ? own.map(c => it(ITEMS[c].n, `Lanci fino a ${CANNE[c].reach} m, regge pesci fino a ${fmtN(Math.round(reggeKg(c, skl('pesca')) * 10) / 10)} kg${CANNE[c].reel ? ', e coi più grossi puoi dare filo' : ''}${P.rotta[c] ? has('lenza') && has('ami') ? '. Senza lenza: la rimonti con quella che hai' : '. La lenza si è spezzata: servono una lenza e un amo' : ''}`, sel('canna', c, c === P.canna))).join('') : it('Non hai una canna', 'Si fa con un ramo, una lenza, un amo e un coltello. Si trovano anche nei garage, sulle barche, nei negozi di sport', '<button id="pcCrea">Crea</button>')}</div>
    <h4>Esca</h4><div class="list">${L2.map(e => it(`${ITEMS[e].n}${st.inv[e] ? ` × ${st.inv[e]}` : ' (un avanzo)'}`, `${ESCHE[e].d}. Qui: ${giudizio(rate(e)).split(':')[0].toLowerCase()}`, sel('esca', e, e === P.esca))).join('')}${k ? it('Cerca vermi nella terra', `${pala ? 'Con la pala, 10 min' : 'Con le mani, 25 min'}${P.verm[k] && st.t - P.verm[k] < 1440 ? '. Qui hai già cercato' : ''}`, `<button id="pcVermi"${P.verm[k] && st.t - P.verm[k] < 1440 ? ' disabled' : ''}>Cerca</button>`) : L2.length ? '' : it('Non hai esche', 'Vermi, pane, polenta, un pezzo di carne o di pesce, un cucchiaino', '')}</div>
    <div class="row" style="margin-top:12px"><button class="pri" id="pcVia"${ok ? '' : ' disabled'}>Lancia la lenza</button><button id="pcNo">Chiudi</button></div>
    <h4>Lascia passare le ore</h4><p class="need">Peschi con calma mentre il tempo corre: prendi meno pesci di quando stai attento alla lenza.</p><div class="row">${[[60, '1 ora'], [120, '2 ore'], [240, '4 ore']].map(([m, l]) => `<button data-ore="${m}" title="Fino ${clockAt(st.t + m)}"${ok ? '' : ' disabled'}>${l}</button>`).join('')}</div>
    ${quad.length ? `<h4>I tuoi pesci: ${P.tot}, ${fmtN(Math.round(P.kg * 10) / 10)} kg in tutto</h4><div class="list pesci">${quad.map(([id, [n, kg]]) => `<div class="it"><canvas width="180" height="64" data-pesce="${id}"></canvas><div>${esc(PESCI[id].n)} × ${n}<small>Il più grosso: ${kgTxt(kg)}</small></div></div>`).join('')}</div>` : ''}`, b => {
    b.querySelectorAll('[data-canna]').forEach(x => x.onclick = () => { P.canna = x.dataset.canna; openPesca(); });
    b.querySelectorAll('[data-esca]').forEach(x => x.onclick = () => { P.esca = x.dataset.esca; openPesca(); });
    b.querySelectorAll('[data-pesce]').forEach(x => drawPesce(x.getContext('2d'), x.dataset.pesce, 92, 32, 150));
    b.querySelectorAll('[data-ore]').forEach(x => x.onclick = () => pescaOre(+x.dataset.ore));
    const on = (id, f) => { const e = b.querySelector(id); if (e) e.onclick = f; };
    on('#pcVia', () => startPesca()); on('#pcNo', () => closeModal()); on('#pcCrea', () => { craftTab = 'Attrezzi'; openCraft(); }); on('#pcVermi', () => { closeModal(); cercaVermi(); if (st.hp > 0 && !pescaNo()) openPesca(); });
  });
}
const kgTxt = kg => kg < 1 ? `${Math.round(kg * 100) * 10} g` : `${kg.toFixed(1).replace('.', ',')} kg`;
// rimonta la lenza se serve e controlla che ci sia l'esca
function prontaCanna(canna, esca) {
  const P = pescaS(); if (!cannaOk(canna) || !escheDi(canna).includes(esca)) return false;
  if (P.rotta[canna]) { add('lenza', -1); add('ami', -1); delete P.rotta[canna]; passTime(5); log('Leghi una lenza nuova e un altro amo.'); }
  return true;
}
function usaEsca(e) { // un innesco consumato
  const E = ESCHE[e], P = pescaS(); if (E.lure) return;
  if (!(P.resto[e] > 0)) { if (!has(e)) return; add(e, -1); P.resto[e] = E.n; }
  if (--P.resto[e] <= 0) delete P.resto[e];
}
function spezzata(canna, esca) { pescaS().rotta[canna] = 1; if (ESCHE[esca].lure) add(esca, -1); else usaEsca(esca); }
function startPesca(x, y) {
  closeModal(); const P = pescaS(), no = pescaNo(); if (no) return log(no);
  const at = x == null ? dovePescare(P.canna) : [x, y]; if (!at || !prontaCanna(P.canna, P.esca) || st.hp <= 0) return;
  if (aim) endAim(); endBino(); if (perf) endPerf(); path = null; action = null; place = null; moving = false; st.hidden = false; keys = {};
  pesca = { canna: P.canna, esca: P.esca, n: 0, kg: 0, t0: st.t, dose: st.dose, giu: false };
  $('pesca').innerHTML = '<div><b></b><small></small><div class="ten" hidden><u></u></div></div><button id="pcEsca">Canna ed esca</button><button id="pcStop">Smetti</button>'; show('pesca', true);
  $('pcEsca').onclick = () => openPesca(); $('pcStop').onclick = () => endPesca();
  lancia(...at);
  if (saidOnce('pesca1')) log('Aspetta che il galleggiante vada giù, poi premi Spazio o clicca per ferrare. Se trema soltanto, non avere fretta.', '#e8d27a');
}
const fasePesca = (f, d = 0) => { pesca.fase = f; pesca.t = 0; pesca.dur = d; };
function lancia(x, y) {
  const P = pesca; P.x = x; P.y = y; P.f = null; P.giu = false; st.dir = Math.atan2(y - st.y, x - st.x); P.mx = st.x; P.my = st.y; fasePesca('lancio', .7); sfxPlay('lancio');
}
function rilancia(mx, my) { // clic destro sull'acqua: un altro punto, fin dove arriva la canna
  const p = screenToTile(mx, my); if (!p || !['attesa', 'tocca'].includes(pesca.fase)) return;
  const d = Math.hypot(p[0] - st.x, p[1] - st.y), k = Math.min(1, CANNE[pesca.canna].reach / Math.max(.1, d)), x = st.x + (p[0] - st.x) * k, y = st.y + (p[1] - st.y) * k;
  if (d < 1.5 || !puntoOk(x, y)) return log('Lì non puoi lanciare: scegli un punto d\'acqua aperta.');
  lancia(x, y);
}
function endPesca(zitto) {
  const P = pesca; if (!P) return; pesca = null; show('pesca', false); if (st.hp <= 0) return;
  if (!zitto) log(P.n ? `Riavvolgi la lenza: ${P.n === 1 ? 'un pesce' : P.n + ' pesci'}, ${kgTxt(P.kg)}${doseTxt(P.dose)}. Sono le ${fmtTime()}.` : `Riavvolgi la lenza${st.t - P.t0 > 20 ? ' a mani vuote' : ''}. Sono le ${fmtTime()}.`);
  save();
}
// il pesce è tuo: va nello zaino già pulito, a pezzi da quattro etti. Torna { nuova, record }
function pescato(f, x, y, xp) {
  const P = pescaS(), r = P.sp[f.id], nuova = !r, record = !nuova && f.kg > r[1], q = porzioni(f.kg);
  P.sp[f.id] = [(r?.[0] || 0) + 1, Math.max(r?.[1] || 0, f.kg)]; P.tot++; P.kg += f.kg; P.max = Math.max(P.max, f.kg);
  for (const [k, z] of Object.entries(P.zone)) if (st.t - z.t > 2880) delete P.zone[k];
  P.zone[zonaP(x, y)] = { n: stufo(x, y) + 1, t: st.t };
  add('pesce', q); gev('pescato'); train('pesca', xp + (nuova ? 6 : 0)); return { nuova, record, q };
}
function premiPesca() { // Spazio o clic: ferrare, o cominciare a tirare
  const P = pesca; P.giu = true;
  if (P.fase === 'giu') { P.f = nuovaLotta(P.preda, Math.hypot(P.x - st.x, P.y - st.y), P.canna, skl('pesca')); P.a = Math.atan2(P.y - st.y, P.x - st.x); fasePesca('lotta'); sfxPlay('tonfo'); }
  else if (P.fase === 'tocca') { fasePesca('attesa'); P.next = null; log('Troppo presto: il galleggiante tremava soltanto. Il pesce se n\'è andato.', '#e0a060'); }
}
function persoPesce(msg, rotta) {
  const P = pesca; train('pesca', 1); if (rotta) { spezzata(P.canna, P.esca); sfxPlay('strappo'); } else if (!(skl('pesca') >= 3 && Math.random() < .5)) usaEsca(P.esca);
  log(msg, '#e0a060'); ancora();
}
function ancora() { // si rilancia nello stesso punto, se c'è ancora con che cosa
  const P = pesca, S = pescaS(); P.f = null; P.next = null;
  if (S.rotta[P.canna] && !(has('lenza') && has('ami'))) { log('Per rimontare la canna servono una lenza e un amo.', '#e0a060'); return endPesca(); }
  if (!escheDi(P.canna).includes(P.esca)) { log(`Hai finito l'esca: ${ITEMS[P.esca].n.toLowerCase()}.`); endPesca(); if (escheDi(P.canna).length) openPesca(); return; }
  prontaCanna(P.canna, P.esca); if (st.hp <= 0) return; lancia(P.cx ?? P.x, P.cy ?? P.y);
}
function pescaTick(dt) { // a ogni fotogramma
  if (combat || view !== 'local' || st.hp <= 0) return endPesca(true); if (modalOpen) return;
  const P = pesca; if (moving || path || myBoat()?.on || Math.hypot(st.x - P.mx, st.y - P.my) > 3) return endPesca();
  P.mx = st.x; P.my = st.y; P.t += dt; const lv = skl('pesca');
  if (P.fase !== 'lotta') st.dir = Math.atan2(P.y - st.y, P.x - st.x);
  if (P.fase === 'lancio') { if (P.t >= P.dur) { fasePesca('attesa'); P.next = null; P.cx = P.x; P.cy = P.y; P.scan = 0; sfxPlay('plin'); } }
  else if (P.fase === 'attesa') {
    if (P.next == null) P.next = -Math.log(1 - Math.random() * .98); // «quanta fortuna» manca alla prossima abboccata
    if ((P.scan -= dt) <= 0) { P.scan = 1; P.rate = abbocco(condizioni(P.x, P.y, P.esca)); }
    if ((P.next -= P.rate * PESCA_CLOCK * dt) <= 0) { P.preda = chiAbbocca(condizioni(P.x, P.y, P.esca)); P.next = null; fasePesca('tocca', .5 + Math.random() * 2.2); sfxPlay('plin'); } }
  else if (P.fase === 'tocca') { if (P.t >= P.dur) { fasePesca('giu', finestra(lv)); sfxPlay('plin'); sfxPlay('tonfo'); } }
  else if (P.fase === 'giu') { if (P.t >= P.dur) persoPesce('Hai ferrato tardi: il galleggiante torna su, e l\'amo è pulito.'); }
  else if (P.fase === 'lotta') {
    const f = P.f, r = lotta(f, dt, P.giu), a = P.a + f.side * .7 * Math.min(1, f.d / 6); P.x = st.x + Math.cos(a) * f.d; P.y = st.y + Math.sin(a) * f.d; st.dir = a;
    if (f.fuga && !P.wasF) sfxPlay(CANNE[P.canna].reel ? 'mulinello' : 'tonfo'); P.wasF = f.fuga; if (P.giu && (P.click = (P.click || 0) - dt) <= 0) { P.click = .16; sfxPlay('cric'); }
    if (r === 'rotta') persoPesce(`La lenza si spezza di colpo${f.kg > 3 ? '. Era grosso, molto grosso' : ''}. Quando il pesce scappa, molla.`, true);
    else if (r === 'slamato') persoPesce('La lenza resta molle e il pesce si slama.');
    else if (r === 'preso') {
      if (f.kg > 1.5 && !has('guadino') && lv < 4 && Math.random() < .3 - .05 * lv) return persoPesce(`${PESCI[f.id].un[0].toUpperCase() + PESCI[f.id].un.slice(1)} di ${kgTxt(f.kg)}, a un passo da te: un colpo di coda e si slama. Con un guadino l'avresti preso.`);
      const q = pescato(f, P.cx, P.cy, 4 + (f.kg > 3 ? 2 : 0)); P.n++; P.kg += f.kg; usaEsca(P.esca); passTime(5); if (pesca !== P) return;
      P.presa = { id: f.id, t1: `${PESCI[f.id].n} · ${kgTxt(f.kg)}`, t2: `${q.nuova ? 'Prima volta! ' : q.record ? 'Il tuo più grosso! ' : ''}${q.q} pesc${q.q === 1 ? 'e' : 'i'} da cuocere`, rec: q.nuova || q.record };
      log(`Hai preso ${PESCI[f.id].un} di ${kgTxt(f.kg)}.${q.nuova ? ' Non ne avevi mai pescato uno.' : q.record ? ' È il più grosso che hai preso.' : ''}`, '#8fb36a'); sfxPlay('tonfo'); fasePesca('preso', 2.6); }
  }
  else if (P.fase === 'preso' && P.t >= P.dur) ancora();
  if (pesca !== P) return;
  const el = $('pesca'), F = P.f, tn = el.querySelector('.ten'), S = pescaS(), avanzo = st.inv[P.esca] || 0;
  const t = P.fase === 'giu' ? 'Adesso! Ferra!' : P.fase === 'lotta' ? F.ten > .82 ? 'Molla! La lenza sta per spezzarsi' : F.molle > .7 ? 'Tira, o si slama' : F.fuga ? 'Scappa: lascialo sfogare' : 'Recupera' : P.fase === 'tocca' ? 'Qualcosa tocca l\'esca… aspetta' : P.fase === 'preso' ? 'Preso!' : P.fase === 'lancio' ? 'Lanci la lenza' : 'Aspetti che abbocchi';
  const s = P.fase === 'lotta' ? `A ${Math.max(1, Math.round(F.d))} m · tieni premuto Spazio o il mouse per tirare` : `${fmtTime()} · ${ITEMS[P.esca].n}${ESCHE[P.esca].lure ? '' : avanzo ? ` × ${avanzo}` : S.resto[P.esca] ? ' (ultimo pezzo)' : ''}${P.rate != null ? ' · ' + giudizio(P.rate).split(':')[0].toLowerCase() : ''}${P.n || !['attesa', 'tocca'].includes(P.fase) ? '' : ' · Spazio o clic per ferrare quando va giù, clic destro per lanciare altrove'}`;
  const b = el.querySelector('b'), sm = el.querySelector('small'); if (b.textContent !== t) b.textContent = t; if (sm.textContent !== s) sm.textContent = s;
  tn.hidden = P.fase !== 'lotta'; if (F) tn.firstChild.style.left = Math.min(99, F.ten * 97) + '%';
}
function renderPesca(s, rox, roy, dark) {
  const P = pesca, me = [st.x * s - rox, st.y * s - roy];
  drawLenza(ctx, { fase: P.fase, k: Math.min(1, P.t / (P.dur || 1)), a: st.dir, me, at: [P.x * s - rox, P.y * s - roy], s, now: performance.now(), canna: P.canna, lure: ESCHE[P.esca].lure, f: P.fase === 'lotta' ? P.f : null, buio: dark > .5 });
  if (P.fase === 'preso') drawPresa(ctx, me[0], me[1] - s * 1.6, P.presa.id, P.presa.t1, P.presa.t2, P.presa.rec);
}
// lasci passare le ore con la canna in acqua
function pescaOre(mins) {
  const P = pescaS(), canna = P.canna, esca = P.esca, at = dovePescare(canna), no = pescaNo(); closeModal(); if (no || !at) return log(no || 'Da qui non arrivi all\'acqua aperta.');
  if (!prontaCanna(canna, esca) || st.hp <= 0) return;
  st.dir = Math.atan2(at[1] - st.y, at[0] - st.x); const t0 = st.t, dose = st.dose, risk = sleepRisk() * .8, presi = [], boat = st.boat; let why = null, fine = '';
  while (st.t - t0 < mins && st.hp > 0 && !why && !fine) {
    passTime(10); if (st.boat !== boat || combat || view !== 'local') break;
    if (Math.random() < 1 - Math.exp(-abbocco(condizioni(...at, esca)) * 10 * .75)) { // con la testa altrove, qualche abboccata non la vedi
      const f = chiAbbocca(condizioni(...at, esca));
      if (Math.random() < aRiva(f, canna, skl('pesca'), has('guadino'))) { pescato(f, ...at, 2); presi.push(f); usaEsca(esca); }
      else if (f.kg * PESCI[f.id].forza > reggeKg(canna, skl('pesca')) && Math.random() < .5) { spezzata(canna, esca); train('pesca', 1); if (has('lenza') && has('ami')) prontaCanna(canna, esca); else fine = 'Un pesce grosso ti ha spezzato la lenza, e non ne hai un\'altra da montare.'; }
      else usaEsca(esca);
      if (!fine && !escheDi(canna).includes(esca)) fine = 'Hai finito l\'esca.';
    }
    why = foesOnYou() ? 'Qualcuno si avvicina: molli la canna.' : waitBreak(risk / 6, st.t - t0 < mins);
  }
  if (st.hp <= 0) return die();
  const nomi2 = {}; for (const f of presi) (nomi2[f.id] ||= []).push(f.kg);
  log(`${why ? why + ' ' : ''}${fine ? fine + ' ' : ''}Hai pescato per ${fmtH((st.t - t0) / 60)}${doseTxt(dose)}: ${presi.length ? Object.entries(nomi2).map(([k, l]) => `${PESCI[k].n.toLowerCase()} (${l.map(kgTxt).join(', ')})`).join(', ') : 'niente'}. Sono le ${fmtTime()}.`, why ? '#d0643a' : presi.length ? '#8fb36a' : undefined);
  save();
}
// ---------- lo stereo a pile ----------
// Un vecchio stereo portatile e le musicassette (stereo.js): la musica va avanti mentre fai altro. Consuma le pile col tempo del
// gioco, riposa, dopo un po' rilassa come le carte, e la sente chi è vicino. st.stereo: { ch: carica 0..1, mc: cassetta dentro,
// lato: { cassetta: 0|1 }, pos: { «cassetta/lato»: secondi }, vol }. ster: { mc, lato, M: il meccanismo, pronto, el, mins } mentre suona
let ster = null, sterWhy = null; const nastri = new Map();
const STER_CALM = 20;
function sterS() { const S = st.stereo ||= {}; S.ch ??= 0; S.lato ||= {}; S.pos ||= {}; S.vol ||= 'basso'; if (!S.mc || !has(S.mc)) S.mc = MC.find(k => has(k)) || null; return S; }
const sterGiu = () => !moving && !st.horse && !st.boat && !st.drive && !st.su; // da fermo lo posi accanto a te
const pileH = ch => ch <= 0 ? 'scariche' : `ancora ${fmtH(Math.max(.25, Math.round(ch * PILE_ORE * 4) / 4))}`;
function sterKey() { if (ster) return sterStop('Premi stop. Il silenzio, dopo, sembra più grande.'); if (!has('stereo')) return log('Non hai uno stereo. Ogni tanto, negli armadi, nei garage o in una baita, ne salta fuori ancora uno a pile.'); openStereo(); }
function openStereo(mc) {
  const S = sterS(); if (mc && has(mc)) S.mc = mc;
  endBino(); const own = MC.filter(k => has(k)), np = st.inv.batteria || 0;
  const lato = (k, i) => { const l = CASSETTE[k].lati[i], on = ster?.mc === k && ster.lato === i; return `<div class="it"><div>Lato ${'AB'[i]} · ${esc(l.n)}<small>${esc(l.d)}${l.radio ? ' · radio web dal vivo' : ''}</small></div><div class="row"><button data-mc="${k}" data-l="${i}"${on ? ' class="pri"' : ''}${S.ch <= 0 ? ' disabled' : ''}>${on ? 'In ascolto' : 'Ascolta'}</button></div></div>`; };
  openModal('Stereo', `<p>La musica va avanti mentre cammini, lavori o aspetti.</p>
    <div class="it"><div>Pile: ${pileH(S.ch)}<small>Ci vogliono ${PILE_ST} batterie, durano ${PILE_ORE} ore. Ne hai ${np}.</small></div><div class="row"><button id="stPile"${np < PILE_ST || S.ch > .95 ? ' disabled' : ''}${S.ch <= 0 && np >= PILE_ST ? ' class="pri"' : ''}>Cambia le pile</button></div></div>
    ${own.length ? own.map(k => `<h4><i class="mc" style="--mc:${CASSETTE[k].col}"></i>${esc(ITEMS[k].n)}</h4><div class="list">${lato(k, 0)}${lato(k, 1)}</div>`).join('') : '<p class="need">Non hai nessuna musicassetta. Cerca nei cassetti, nelle auto, dove qualcuno ha tenuto le cose di una volta.</p>'}
    <h4>Volume</h4><div class="row">${Object.entries(VOLUMI).map(([k, v]) => `<button data-vol="${k}" aria-pressed="${S.vol === k}"${S.vol === k ? ' class="pri"' : ''}>${v.n}: ti sentono a ${v.r} m</button>`).join('')}</div>
    ${own.some(k => MC_RADIO.includes(k)) ? '<p class="need">Le cassette «Dalla radio» aprono il lettore di TuneIn: serve internet, e la stazione può mandare pubblicità. Il suo volume si regola dal computer, non dal gioco.</p>' : ''}
    <div class="row">${ster ? '<button id="stOff">Spegni</button>' : ''}<button id="stNo">Chiudi</button></div>`, b => {
    b.querySelectorAll('[data-mc]').forEach(x => x.onclick = () => { closeModal(); sterPlay(x.dataset.mc, +x.dataset.l); });
    b.querySelectorAll('[data-vol]').forEach(x => x.onclick = () => { sterVol(x.dataset.vol); openStereo(); });
    b.querySelector('#stPile').onclick = () => { add('batteria', -PILE_ST); S.ch = 1; save(); log('Cambi le pile, più e meno, chiudi lo sportellino. La lucina rossa si accende.', '#8fb36a'); openStereo(); };
    const o = b.querySelector('#stOff'); if (o) o.onclick = () => { sterStop(); openStereo(); };
    b.querySelector('#stNo').onclick = () => closeModal();
  });
}
function sterVol(v) { const S = sterS(); S.vol = v; ster?.M?.volume(VOLUMI[v].g); const b = $('stVol'); if (b) b.textContent = `Volume ${VOLUMI[v].n.toLowerCase()}`; }
function sterPlay(mc, l = sterS().lato[mc] || 0, auto = false) {
  const S = sterS(); if (!has('stereo') || !has(mc)) return;
  if (S.ch <= 0) return log(`Premi play: niente, le pile sono morte. Servono ${PILE_ST} batterie.`, '#d0643a');
  if (perf) endPerf();
  const mins = ster?.mins || 0; sterStop(); S.mc = mc; S.lato[mc] = l;
  const C = CASSETTE[mc], L = C.lati[l], T = ster = { mc, lato: l, el: 0, mins, pronto: false };
  $('ster').innerHTML = `<div class="stm"><i class="mc" style="--mc:${C.col}"><u></u><u></u></i><div><b>${esc(L.n)}</b><small></small></div><button id="stVol"></button><button id="stGira" title="Gira la cassetta sull'altro lato">Gira</button><button id="stStop">Stop</button></div>${L.radio ? `<iframe title="Lettore TuneIn: ${esc(L.n)}" allow="autoplay" src="${embedUrl(L.radio)}"></iframe>` : ''}`;
  show('ster', true); sterVol(S.vol); $('ster').classList.remove('gira');
  $('stVol').onclick = () => sterVol(S.vol === 'alto' ? 'basso' : 'alto'); $('stGira').onclick = () => sterPlay(mc, 1 - l); $('stStop').onclick = () => sterStop();
  duckMusic(0); if (!auto) log(`Clac. Il nastro gira, un po' di fruscio, poi ${L.radio ? 'la radio di una volta, registrata da chissà chi' : `${C.chi}, «${L.n}»`}.`, '#e8d27a');
  if (L.radio) { // la rete c'è? Il lettore da solo non lo dice
    T.pronto = true; $('ster').classList.add('gira');
    const via = () => { if (ster === T) sterStop(`Dalla cassetta esce solo fruscio: per ascoltare le radio web serve internet.${MC.some(k => has(k) && !MC_RADIO.includes(k)) ? ' Le altre cassette funzionano lo stesso.' : ''}`); };
    if (navigator.onLine === false) return via();
    return void fetch(embedUrl(L.radio), { mode: 'no-cors', signal: AbortSignal.timeout?.(10000) }).catch(via);
  }
  const s = sfxStage(isPocket(st.x)); if (!s) return; // senza audio lo stereo gira muto
  T.M = mangianastri(s.A, s.dest); T.M.clac(); T.M.volume(VOLUMI[S.vol].g);
  nastro(s.A, L.brano).then(b => {
    if (ster !== T) return; const k = mc + '/' + l, da = S.pos[k] || 0;
    T.pronto = true; $('ster').classList.add('gira'); T.M.metti(b, da < b.duration - 2 ? da : 0, () => { S.pos[k] = 0; if (ster === T) { T.fine = true; sterPlay(mc, 1 - l, true); } }); // a fine lato gira da sola: è un autoreverse
  }).catch(() => { if (ster === T) sterStop('Il nastro si è inceppato: non riesco a leggere questa cassetta.'); });
}
function nastro(A, id) { // il brano si carica solo quando serve; ne restano in memoria due, i lati della cassetta
  if (!nastri.has(id)) { const p = fetch(`audio/nastri/${id}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => A.decodeAudioData(b)); p.catch(() => nastri.delete(id)); nastri.set(id, p); while (nastri.size > 2) nastri.delete(nastri.keys().next().value); }
  return nastri.get(id);
}
function sterStop(why) {
  const T = ster; if (!T) return; ster = null;
  if (T.M) { if (T.pronto && !T.fine && st?.stereo) st.stereo.pos[T.mc + '/' + T.lato] = Math.round(T.M.pos); T.M.clac(); T.M.chiudi(); }
  $('ster').innerHTML = ''; show('ster', false); duckMusic(1); if (why && st?.hp > 0) log(why);
}
function sterMinute() { // ogni minuto di gioco in cui suona
  const S = sterS(); S.ch = Math.max(0, S.ch - 1 / (PILE_ORE * 60)); ster.mins++;
  st.energy = Math.min(100, st.energy + 2.6 / 60 * .4);
  if (ster.mins >= STER_CALM) { if (!calm()) log('Conosci ogni nota, anche quelle che non hai mai sentito. Per un po\' le spalle si sciolgono.', '#8fb36a'); st.calmUntil = Math.max(st.calmUntil || 0, st.t + CALM_H * 60); }
  if (S.ch <= 0) return sterStop(`La musica rallenta, si fa bassa, si ferma: le pile sono finite. Ne servono ${PILE_ST} nuove.`);
  if (inViaggio) return;
  const why = heardBy(VOLUMI[S.vol].r, true); if (!why) ster.udito = false; else if (!ster.udito) { ster.udito = true; sterWhy = st.t; wakeUp = 'music'; log(why, '#d0643a'); } // te lo dice una volta: se spegnere lo decidi tu
}
function sterTick(dt) { // a ogni fotogramma, finché suona
  if (!['local', 'sub', 'main'].includes(view) || !has('stereo') || !has(ster.mc)) return sterStop();
  const S = st.stereo, T = ster; T.el += dt;
  if (T.M) T.M.velocita(S.ch < .06 ? .72 + .28 * S.ch / .06 : 1);
  if ((T.w = (T.w || 0) - dt) > 0) return; T.w = 1;
  const sm = $('ster').querySelector('small'), L = CASSETTE[T.mc].lati[T.lato], t = `${CASSETTE[T.mc].chi || L.d} · lato ${'AB'[T.lato]} · pile ${pileH(S.ch)}`; if (sm.textContent !== t) sm.textContent = t;
}
const WAKE = { wild: ['Un ramo si spezza, vicino. Ti svegli di colpo, il cuore in gola.', 'Un fruscio tra i cespugli, a pochi metri. Apri gli occhi e resti immobile.', 'Un ululato lontano ti strappa dal sonno.'],
  town: ['Voci in strada, passi che si fermano e ripartono. Ti svegli di soprassalto.', 'Un vetro che va in frantumi, da qualche parte. Non riesci più a dormire.', 'Una lamiera sbatte nel vento. Ti svegli e non riprendi sonno.'],
  inside: ['Lo scricchiolio di una trave. Poi silenzio. Ti svegli e tendi l\'orecchio.', 'Qualcosa raschia contro la porta. Apri gli occhi di scatto.'] };
function doSleep(q, mins) {
  closeModal(); sterStop('Spegni lo stereo: le pile servono.');
  const before = st.dose, t0 = st.t, risk = sleepRisk(); let why = null;
  for (let left = mins; left > 0 && st.hp > 0;) {
    const step = Math.min(60, left); passTime(step, q); left -= step;
    if (st.siege) { why = 'Ti svegli di soprassalto. ' + siegeTxt(); break; }
    if (wakeUp) { const w = wx(); why = wakeUp === 'raid' ? 'Il fracasso davanti alla porta ti sveglia: le trappole hanno fatto il loro lavoro.' : wakeUp === 'gas' ? 'Ti svegli con la testa che scoppia e la nausea: il generatore acceso qui dentro. Esci!' : wakeUp === 'boat' ? 'Ti svegli con l\'acqua addosso: la barca sta affondando!' : wakeUp === 'wx' ? (w.precip > .05 ? (w.phase === 'pioggia' ? 'Ti svegli: comincia a piovere, e sei all\'aperto.' : 'Ti svegli con la neve sulla faccia.') : 'Ti svegli: il cielo sta cambiando, e sei all\'aperto.') : 'Ti svegli di soprassalto: ti piove addosso.'; break; }
    if (st.warm < 12) { why = 'Ti svegli tremando dal freddo: così non si dorme.'; break; }
    if (st.water < 5 || st.food < 3 || st.hp < 25) { why = st.water < 5 ? 'Ti svegli con la gola in fiamme: devi bere, subito.' : st.food < 3 ? 'I crampi della fame ti svegliano: devi mangiare qualcosa.' : 'Ti svegli che stai male: così non puoi continuare a dormire.'; break; }
    if (left > 0 && Math.random() < risk * step / 60) {
      const e = env || computeEnv(), wild = !e.b && (e.lot.cls !== 50 || !genteQui());
      if (e.su) why = 'Ti svegli. ' + SU_RUMORI[Math.random() * SU_RUMORI.length | 0];
      else if (e.isola) why = 'Ti svegli. ' + ISOLA_RUMORI[Math.random() * ISOLA_RUMORI.length | 0];
      else if (!e.b && !e.veh && !genteQui() && Math.random() < .5) { const [t, txt] = visitaNotte(26); why = st.dog && t === 'lupo' ? `${st.dog.name} ringhia basso e ti tocca col muso: c'è un lupo, là fuori.` : txt; }
      else if (!e.b && !e.veh && day() >= 2 && Math.random() < 0.4) { // qualcuno o qualcosa si avvicina davvero
        const t = wild ? (day() >= 3 && Math.random() < 0.4 ? 'lupo' : 'cane') : Math.random() < 0.5 ? 'cane' : 'bandito', a = Math.random() * 6.283;
        spawnGroup(t, st.x + Math.cos(a) * 26, st.y + Math.sin(a) * 26, 1, Math.random, {});
        why = st.dog ? `${st.dog.name} ringhia basso e ti tocca col muso: c'è qualcuno là fuori.` : t === 'bandito' ? 'Passi sulla ghiaia, vicini. Ti svegli: qualcuno si aggira qui intorno.' : 'Un ringhio nel buio, poi passi leggeri che si avvicinano. Ti svegli di colpo.';
      } else { const L2 = WAKE[e.b ? 'inside' : wild ? 'wild' : 'town']; why = L2[Math.random() * L2.length | 0]; }
      break;
    }
  }
  if (st.t - t0 >= 120) gev('slept');
  const slept = st.t - t0, dose = st.dose - before > 5 ? `, assorbendo ${Math.round(st.dose - before)} mSv` : '';
  if (why) log(`${why} Hai dormito ${fmtH(slept / 60)}${dose}. Sono le ${fmtTime()}.`, '#d0643a');
  else log(`Hai dormito ${fmtH(slept / 60)}${dose}. Ti svegli alle ${fmtTime()}, energia ${Math.round(st.energy)}%.`);
}

// ---------- il solitario ----------
// Con un mazzo di carte si gioca davvero (regole e tavolo in solitario.js). Il tempo passa a ogni mossa, non mentre pensi: mezzo
// minuto l'una. Non fa rumore, riposa, e dopo un quarto d'ora sei rilassato: si recupera fiato e si dorme un po' meglio.
// La partita a metà resta nel mazzo (st.soli) e si riprende quando vuoi. soli: { ui, half, t0, dose, why } mentre stai giocando
const CALM_MIN = 15, CALM_H = 3, CALM_WIN_H = 8;
const calm = () => (st.calmUntil || 0) > st.t;
let soli = null;
function soliNo() { // perché adesso non puoi giocare. null: puoi
  const e = env || computeEnv(), v = driving(), w = wx(), out = !e.b && !e.veh;
  if (inAssalto() || npcs.some(n => n.hp > 0 && (n.state === 'chase' || PIANI.has(n.state)) && distTo(n.x, n.y) < 40)) return 'Non è il momento delle carte: c\'è qualcuno da tenere d\'occhio.';
  if (v && v.on) return 'Prima spegni il motore.';
  if (st.horse) return 'In sella non hai dove posare le carte: smonta (V).';
  if (!myBoat() && waterHere()) return 'Non con i piedi nell\'acqua.';
  if (out && (rainK() > 0 || w.precip > .05)) return 'Le carte si inzupperebbero: cerca un tetto.';
  if (out && w.wind > .55) return 'Il vento ti porterebbe via le carte: mettiti al riparo.';
  if (dayLight() < .3 && !lightOn() && !e.nearFire && !e.light) return 'È troppo buio per distinguere le carte: accendi una luce (T) o un fuoco.';
  if (st.warm < 20) return 'Hai le dita gelate, le carte ti cadono: prima scaldati.';
  if (st.water < 8 || st.food < 5) return st.water < 8 ? 'Hai troppa sete per pensare alle carte: prima bevi.' : 'Hai troppa fame per pensare alle carte: prima mangia.';
  return null;
}
function openSoli() {
  if (!has('carte_gioco')) return log('Non hai un mazzo di carte. Si trova nei cassetti delle case, nei bar, nelle baite e nei rifugi di montagna.');
  const no = soliNo(); if (no) { closeModal(); return log(no, '#d0643a'); }
  if (perf) endPerf(); if (aim) endAim();
  path = null; action = null; moving = false;
  if (!st.soli || won(st.soli)) st.soli = deal();
  openModal('Solitario', '', b => {
    soli = { half: 0, t0: st.t, dose: st.dose };
    soli.ui = table(b, st.soli, { step: soliStep, win: soliWin, fresh: () => { (st.stats.soli ||= { n: 0, w: 0 }).n++; }, close: () => closeModal(), sound: () => sfxPlay('carta', 0, 0),
      foot: () => `Sono le ${fmtTime()}. ${calm() ? `Sei rilassato fino ${clockAt(st.calmUntil).replace(/^domani /, 'a domani ')}: recuperi fiato e dormi un po\' meglio.` : `Il tempo passa a ogni mossa. Dopo ${CALM_MIN} minuti di gioco ti rilassi.`}${st.stats.soli?.w ? ` Riusciti finora: ${st.stats.soli.w}.` : ''} Clic su una carta per spostarla, o trascinala dove vuoi.` });
  });
}
function soliStep(kind) { // il tempo di una mossa; le ultime carte, che vanno da sé, volano via in fretta
  const S = soli; S.half += kind === 'auto' ? .1 : .5; if (S.half < 1 - 1e-6) return; S.half = 0;
  const hp0 = st.hp; passTime(1, 0); st.energy = Math.min(100, st.energy + 2.6 / 60 * .5); // stare seduti a giocare riposa
  if (st.t - S.t0 >= CALM_MIN) st.calmUntil = Math.max(st.calmUntil || 0, st.t + CALM_H * 60);
  updateHud(); if (st.hp <= 0) return closeModal();
  S.why = waitBreak(sleepRisk() * .8 / 60, true)?.replace('Smetti di aspettare', 'Molli le carte') || (st.hp < hp0 - 5 ? 'Stai male: posi le carte.' : null) || soliNo();
  if (S.why) closeModal();
}
function soliWin() {
  (st.stats.soli ||= { n: 0, w: 0 }).w++; st.calmUntil = Math.max(st.calmUntil || 0, st.t + CALM_WIN_H * 60); save();
  log('Il solitario ti è riuscito. Una cosa, almeno una, oggi è andata a posto.', '#8fb36a');
}
function endSoli() { // comunque si chiuda il pannello
  const S = soli; soli = null; S.ui?.stop(); if (won(st.soli)) st.soli = null;
  if (st.hp <= 0) return; const d = st.t - S.t0; save();
  if (d < 1) { if (S.why) log(S.why, '#d0643a'); return; }
  const T = ['Per un po\' il mondo è stato grande come un tavolo.', 'Le mani hanno smesso di tremare, a forza di girare carte.', 'Per un po\' non hai pensato a niente.', 'Rosso su nero, nero su rosso: regole semplici, finalmente.'];
  log(`${S.why ? S.why + ' ' : ''}Hai giocato a carte per ${fmtH(d / 60)}${doseTxt(S.dose)}. ${S.why || d < CALM_MIN ? '' : T[Math.random() * T.length | 0] + ' '}Sono le ${fmtTime()}.`, S.why ? '#d0643a' : undefined);
}

// ---------- radio ----------
// il bollettino dell'Aeronautica: le prossime 24 ore sulla Lombardia
const WX_RADIO = { sereno: 'cielo sereno, gelate notturne', nuvoloso: 'cielo coperto', vento: 'venti forti da nord, cielo sgombro', nebbia: 'nebbie fitte in pianura, sereno in montagna', gelo: 'irruzione di aria artica, temperature molto basse', perturbazione: 'precipitazioni', bufera: 'bufera di neve con venti forti, fino in pianura', cenere: 'cielo coperto dal fumo' };
function snowLevel(t) { for (let z = 100; z <= 3000; z += 100) if (wxAt(wxSeed(), t, z).phase === 'neve' || wxAt(wxSeed(), t, z).T <= 0.5) return z; return 3000; }
// dal collasso l'Aeronautica tace: fino al giorno 15 una stazione in quota, a batterie, dice le prossime 12 ore; poi più niente
function forecastText() {
  const seed = wxSeed(), out = [], ore = crollo() ? 12 : 24;
  for (let t = st.t; t < st.t + ore * 60;) {
    const s = wxSit(seed, t), end = Math.min(s.t1, st.t + ore * 60);
    let txt = WX_RADIO[s.type];
    if (s.type === 'perturbazione') { const sl = snowLevel(Math.max(t, s.t0) + 120); txt = s.k > .75 ? 'precipitazioni intense' : 'precipitazioni'; txt += sl <= 300 ? ', nevose fino in pianura' : sl < 2500 ? `, nevose sopra i ${Math.round(sl / 100) * 100} metri` : ''; }
    out.push(`${t === st.t ? 'Adesso' : 'Poi, ' + clockAt(s.t0)}: ${txt}${s.type === 'gelo' || s.type === 'sereno' ? `, minime fino a ${Math.round(wxAt(seed, Math.floor((Math.max(t, s.t0)) / 1440) * 1440 + 1440 + 6 * 60, 250).T)} gradi in pianura` : ''}`);
    t = end;
  }
  return (crollo() ? '...qui una stazione in quota, trasmetto a batterie... l\'Aeronautica non risponde più, vi dico quello che vedo per le prossime dodici ore... ' : '...bollettino del servizio meteorologico dell\'Aeronautica, per la Lombardia e le Alpi centrali... ') + out.join('. ') + '... chi è all\'aperto cerchi un riparo asciutto per la notte...';
}
// quando va in onda una trasmissione (minuti dall'inizio del giorno 0)
const radioT = ([d, h]) => d * 1440 + (+h.slice(0, 2)) * 60 + (+h.slice(3));
function openRadio(esito) {
  if (!hasRadio()) return has('radio_mil') ? openMil() : log('Non hai una radio.');
  const msgs = RADIO.map((r, i) => [r, i]).filter(([r]) => radioT(r) <= st.t).sort((a, b) => radioT(b[0]) - radioT(a[0]));
  const nuovi = msgs.some(([, i]) => !st.heard['r' + i]); msgs.forEach(([, i]) => st.heard['r' + i] = 1);
  const C = captaSt(), no = captaNo(), voce = (v, t) => `<h4>Giorno ${Math.floor(t / 1440)}, ore ${clockAt(t).replace(/^.*?(\d+:\d+)$/, '$1')}${v.incerta ? ' · non sai se fidarti' : ''}</h4><p>${esc(v.t)}</p>${v.cosa ? `<p class="rmnota">${esc(v.cosa)}</p>` : ''}`;
  let html = `<div class="radio"><p class="need">${etere(day())}</p>`;
  if (esito) html += esito.v ? `<div class="rmtxt">${voce(esito.v, st.t)}</div>` : `<div class="rmtxt"><p class="rmnota">${esc(esito.nota)}</p></div>`;
  if (day() >= DAL) html += `<div class="row" style="margin:10px 0"><button id="rCer" class="pri" ${no ? 'disabled' : ''}>Cerca una voce (${CERCA} min)</button>${has('radio_mil') ? '<button id="rMil">Radio militare</button>' : ''}</div>${no ? `<p class="need">${esc(no)}</p>` : ''}`;
  else if (has('radio_mil')) html += '<div class="row"><button id="rMil">Radio militare</button></div>';
  if (st.t >= WX_T0 - 120) html += day() < BANDE_FINE ? `<h4>${crollo() ? 'Il tempo' : 'Bollettino meteo'}, ${fmtTime()}</h4><p>${esc(forecastText())}</p>` : '<h4>Il tempo</h4><p class="rmnota">Il bollettino non va più in onda. Guarda il cielo, o spera di captare qualcuno che lo vede dall\'alto.</p>';
  const V = C.sentite.filter(v => v !== esito?.v).slice().reverse();
  if (V.length) html += `<details class="rmold" ${esito ? '' : 'open'}><summary>Voci captate per caso (${V.length})</summary>${V.map(v => voce(v, v.m)).join('')}</details>`;
  html += `<details class="rmold" ${nuovi || !V.length && !esito ? 'open' : ''}><summary>Comunicati e trasmissioni (${msgs.length})</summary>${msgs.map(([[d, h, m]]) => `<h4>Giorno ${d}, ore ${h}</h4><p>${esc(m)}</p>`).join('') || '<p>Solo rumore bianco.</p>'}</details></div>`;
  openModal('Radio', html, b => { const x = b.querySelector('#rMil'), c = b.querySelector('#rCer'); if (x) x.onclick = () => openMil(); if (c) c.onclick = captaCerca; });
}
// ---------- le voci captate per caso (testi e rarità in captati.js) ----------
// st.capt: { ok: id già sentiti, sentite: [{ t: parole, m: minuto, incerta, cosa }], quiete: fino a quando non se ne capta un'altra, storia: quando l'ultima puntata, fam: quanti indizi sulla famiglia, luoghi: posti di cui hai sentito parlare }
const captaSt = () => st.capt ||= { ok: {}, sentite: [], quiete: 0, luoghi: [] };
const hasRadio = () => has('radio') || bargeBelow()?.batt > 1;
const captaNo = () => milNo()?.replace('metterti le cuffie', 'metterti ad ascoltare') || null;
function captaCtx() { // che cosa c'è di vero, qui intorno, di cui qualcuno potrebbe parlare
  const [kx, ky] = km(), g = day(), D = (x, y) => Math.hypot(x - gx(), y - gy()), paese = (x, y) => nearestTown(x * TILE, y * TILE, 5), C = captaSt();
  const visto = b => Object.keys(st.cont).some(k => { const [x, y] = k.split(',').map(Number), c = isPocket(x) && pocketCorner(x, y); return c && c[0] === b.x0 && c[1] === b.y0; });
  const casa = st.homeAt || [gx(), gy()], vicini = L2 => L2.filter(o => o.paese && D(o.x, o.y) > 250 && D(o.x, o.y) < 9000).sort((a, b) => D(a.x, a.y) - D(b.x, b.y));
  const edifici = k => vicini(realBldsOf(k).filter(b => !visto(b) && !st.bruciati?.[b.x0 + ',' + b.y0]).map(b => { const [x, y] = bCenter(b); return { k, b, x, y, paese: paese(x, y) }; }));
  const cps = cpList(2600).filter(c => D(c.x, c.y) > 150).sort((a, b) => D(a.x, a.y) - D(b.x, b.y)), pr = crollo() && cps.find(c => c.mil && !st.cpGone?.[c.id] && g <= c.fine), bl = !crollo() && cps.find(c => cpActive(c) && paese(c.x, c.y));
  const fu = crollo() && fuochiEsagoni(...pixToHex(kx, ky, SUB), 5).map(f => ({ id: f.id, d: Math.hypot(f.x - kx, f.y - ky), t: f.t1, paese: nearestTown(f.x, f.y, 5) })).filter(f => f.paese && f.d > 1.2 && st.t < f.t - 60).sort((a, b) => a.d - b.d)[0];
  const R0 = Object.keys(C.ok).filter(k => k[0] === 'r').length < 3 && RIFUGI.filter(r => r.lock !== true && !C.ok['r' + r.id] && Math.hypot(r.kx - kx, r.ky - ky) < 45).sort((a, b) => Math.hypot(a.kx - kx, a.ky - ky) - Math.hypot(b.kx - kx, b.ky - ky)).map(r => ({ ...r, z: quota(r), paese: nearestTown(r.kx, r.ky, 8) })).find(r => r.z > 900);
  const w = st.t >= WX_T0 && wxNext(wxSeed(), st.t), ore = w && Math.round((w.t0 - st.t) / 60), i = st.fam || 0, F = PISTA.find(p => p.fam === i);
  return { g, storia: !(C.storia > st.t - 1440), rif: R0, fuoco: fu, presidio: pr && { id: pr.id, x: pr.x, y: pr.y, fine: pr.fine, paese: paese(pr.x, pr.y) }, blocco: bl && { id: bl.id + '_' + cpPeriod(), paese: paese(bl.x, bl.y) },
    bande: crollo() ? bandeTutte(16).filter(b => !st.bande?.[b.id]?.nota).sort((p, q) => Math.hypot(p.x - kx, p.y - ky) - Math.hypot(q.x - kx, q.y - ky)).slice(0, 1).map(b => ({ ...b, px: b.x / TILE, py: b.y / TILE, paese: nearestTown(b.x, b.y, 5) })) : [],
    armi: ['armeria', 'carabinieri'].flatMap(k => edifici(k).filter(a => !(k === 'armeria' && a.b.real && !a.b.scelta) && !(k === 'carabinieri' && !crollo()) && !(st.armiViste || []).some(v => v.k === k && v.x0 === a.b.x0 && v.y0 === a.b.y0)).slice(0, 1)),
    negozi: ['farmacia', 'ospedale', 'supermercato', 'ferramenta', 'distributore', 'officina'].flatMap(k => edifici(k).filter(n => Math.hypot(n.x - casa[0], n.y - casa[1]) > 600 && !C.luoghi.some(l => l.k === k)).slice(0, 1)),
    meteo: w && ore >= 1 && ore <= 18 && { type: w.type, i: w.i, ore }, fam: i < FAMILY.length && g >= F.giorno && (C.fam || 0) < 2 && { i, t: FAMILY[i] },
    staff: staffLeft() && !st.radioMil && !st.diary?.some(x => x.txt === NEWS_RADIO) };
}
function capta() { // una voce, adesso. Restituisce { v } se l'hai capita, { rotta } se il segnale non bastava, null se non parlava nessuno
  const C = captaSt(), v = scegliVoce(captaCtx(), C.ok); if (!v) return null;
  const sig = milSig(), min = minimo(day()); suona(sfxStage(false), sig, true);
  if (sig < min) { C.quiete = st.t + 60; return { rotta: spezza(v.t, Math.min(.85, .5 + (min - sig) * 1.6)) }; }
  C.ok[v.id] = 1; C.quiete = st.t + PAUSA; const da = 'una voce captata per caso alla radio';
  if (v.tipo === 'famiglia') { st.fam = v.fam + 1; C.fam = (C.fam || 0) + 1; diaryAdd('famiglia', v.t, da); sting('discover'); v.cosa = `Potrebbero essere i tuoi. La pista della tua famiglia: ${st.fam} di ${FAMILY.length}.`; }
  else diaryAdd('radio', v.t, da + (v.incerta ? ', e non sai se fidarti' : ''));
  if (v.banda) { const b = bandeTutte(40).find(q => q.id === v.banda); if (b) { bandaNota(b); v.cosa = `Una banda${bandaDove(b)}. ${MODI[b.modo]} Il territorio è segnato sulle mappe (M).`; } }
  if (v.arma) { armiScopri(v.arma.k, v.arma.x, v.arma.y, v.arma.b); v.cosa = `A ${scoutWhere(v.arma)} da dove l'hai sentito. È segnato sulla mappa (M) e fra gli obiettivi (L).`; }
  if (v.luogo) { C.luoghi.push({ id: v.id, ...v.luogo }); if (C.luoghi.length > 10) C.luoghi.shift(); v.cosa = `A ${scoutWhere(v.luogo)} da dove l'hai sentito. È fra gli obiettivi (L).`; }
  if (v.tipo === 'storia') C.storia = st.t;
  if (v.staff) v.cosa = 'Con una radio militare potresti ascoltare i soldati. Il posto è fra gli obiettivi (L).';
  const s = { t: v.t, m: st.t, incerta: v.incerta, cosa: v.cosa }; C.sentite.push(s); if (C.sentite.length > 60) C.sentite.shift(); return { v: s };
}
function captaOra() { // ogni ora, con la radio nello zaino: qualche volta, per caso, qualcuno sta parlando
  if (!hasRadio() || dormendo || inViaggio || combat || perf || ster || captaSt().quiete > st.t || Math.random() >= probOra(day(), 1 - dayLight()) || captaNo()) return;
  const r = capta(); if (!r) return;
  log(r.v ? `La radio gracchia. Per un attimo, una voce: «${r.v.t}» ${r.v.cosa || ''} È nel diario (J).` : `La radio gracchia, una voce va e viene: «${r.rotta}» Troppo fruscio per capire. Più in alto, o all'aperto, si sentirebbe meglio.`, '#e8d27a');
}
function captaCerca() {
  const no = captaNo(), hp0 = st.hp; if (no) return openRadio(); if (perf) endPerf(); if (aim) endAim(); sterStop(); path = null; action = null; moving = false;
  const C = captaSt(), q0 = C.quiete, n0 = C.sentite.length;
  for (let i = 0; i < CERCA; i += 5) { passTime(5); updateHud(); if (st.hp <= 0) return closeModal();
    const why = waitBreak(0, false)?.replace('Smetti di aspettare', 'Metti via la radio') || (st.hp < hp0 - 5 ? 'Stai male: metti via la radio.' : null) || captaNo(); if (why) { save(); closeModal(); return log(why, '#d0643a'); } }
  if (C.sentite.length > n0) { save(); return openRadio({ v: C.sentite[C.sentite.length - 1] }); } // è passata proprio mentre giravi la manopola
  const r = Math.random() < probCerca(day(), 1 - dayLight()) * (q0 > st.t ? .25 : 1) ? capta() : null; if (!r) suona(sfxStage(false), .2, false);
  save(); openRadio(r?.v ? r : { nota: r ? `«${r.rotta}» Troppo fruscio: non hai capito di cosa parlava. Prova da più in alto, all'aperto, di notte o quando il tempo si calma.` : 'Giri la manopola avanti e indietro per mezz\'ora. Fruscio, un fischio, ancora fruscio. Adesso non parla nessuno.' });
}
// ---------- la radio militare ----------
// st.radioMil: { ch: ascolti rimasti nelle pile, ok: conversazioni capite, sentite: [[id, minuto]], muta: { rete: fino a quando tace }, next: quando può andare in onda il prossimo pezzo di pista }
const milSt = () => st.radioMil ||= { ch: 3, ok: {}, sentite: [], muta: {}, next: 0 };
const milSig = () => { const e = env || computeEnv(), w = wx(); return segnale({ z: elevAt(...km()), dentro: !!e.b, notte: 1 - dayLight(), tempesta: Math.min(1, Math.max(w.precip || 0, (w.wind || 0) - .3)), abil: skl('elettricita') }); };
const milOnda = r => { milSt(); return inOnda(st, r, day(), st.t); };
const milChi = () => Object.keys(RETI).filter(milOnda);
let milRete = 'trasporti';
function milNo() { // perché adesso non puoi ascoltare. null: puoi
  const v = driving();
  if (inAssalto() || npcs.some(n => n.hp > 0 && (n.state === 'chase' || PIANI.has(n.state)) && distTo(n.x, n.y) < 40)) return 'Non è il momento di metterti le cuffie: c\'è qualcuno da tenere d\'occhio.';
  if (v && v.on) return 'Col motore acceso non senti niente: prima spegnilo.';
  if (!st.horse && !myBoat() && waterHere()) return 'Non con i piedi nell\'acqua.';
  if (!(env || computeEnv()).b && rainK() > 0) return 'Sotto questa pioggia no: mettiti al chiuso.';
  return null;
}
function openMil(rete, esito) {
  if (!has('radio_mil')) return log('Non hai una radio militare. Le avevano i soldati, i carabinieri nelle caserme, l\'esercito al centro di accoglienza.');
  if (perf) endPerf(); if (aim) endAim(); sterStop();
  path = null; action = null; moving = false; if (rete) milRete = rete;
  const m = milSt(), casa = START.n, sig = milSig(), R = RETI[milRete], tacche = Math.max(1, Math.round(sig * 5)), no = milNo(), pile = st.inv.batteria || 0;
  const lab = sig >= .6 ? 'buono' : sig >= .45 ? 'discreto' : 'debole';
  const righe = L2 => L2.map(([chi, r]) => `<p><b>${esc(chi)}</b>${esc(r)}</p>`).join('');
  let html = `<div class="rmil"><div class="rmtop"><div class="rmfreq">${R.mhz}<small>MHz</small></div><div class="rmsig" role="img" aria-label="Segnale ${lab}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= tacche ? 'on' : ''}" style="height:${5 + i * 4}px"></i>`).join('')}</div><div class="rminfo">Segnale ${lab}<br>Pile: ${m.ch ? `${m.ch} ascolt${m.ch === 1 ? 'o' : 'i'}` : 'scariche'}</div></div>
    <div class="rmreti">${Object.entries(RETI).map(([k, r]) => `<button data-r="${k}" class="${k === milRete ? 'on' : ''}"><b>${r.n}</b><small>${r.d}</small><em class="${milOnda(k) && m.ch ? 'on' : ''}">${!m.ch ? 'spenta' : milOnda(k) ? 'qualcuno sta parlando' : 'silenzio'}</em></button>`).join('')}</div>`;
  if (esito) html += `<div class="rmtxt">${esito.reg ? '<p class="rmnota">Una registrazione dei giorni scorsi. Qualcuno rimanda in onda le vecchie comunicazioni, una dopo l\'altra, perché i parenti sappiano.</p>' : ''}${esito.righe ? righe(esito.righe) : ''}<p class="rmnota">${esito.nota}</p></div>`;
  html += `<div class="row" style="margin-top:10px"><button id="rmA" class="pri" ${m.ch && !no ? '' : 'disabled'}>Ascolta (${ASCOLTO} min)</button><button id="rmP" ${pile >= PILE && m.ch < CARICA ? '' : 'disabled'}>Cambia le pile (${PILE} batterie, ne hai ${pile})</button>${has('radio') ? '<button id="rmC">Radio a manovella</button>' : ''}</div>
    <p class="need">${no ? esc(no) + ' ' : ''}Le parole si capiscono meglio in alto, all'aperto, di notte e col cielo calmo. Sei a ${Math.round(elevAt(...km()) / 10) * 10} metri${(env || computeEnv()).b ? ', al chiuso' : ''}.</p></div>`;
  const old = m.sentite.map(([id, t]) => [[...PISTA, ...CONTORNO].find(c => c.id === id), t]).filter(([c]) => c && c !== esito?.c).reverse();
  if (old.length) html += `<h4>Conversazioni già ascoltate</h4>${old.map(([c, t]) => `<details class="rmold"><summary>${esc(RETI[c.rete].n)} · giorno ${Math.floor(t / 1440)}, ${clockAt(t).replace(/^.*?(\d+:\d+)$/, '$1')}${diPista(c) ? ' · <strong>la tua famiglia</strong>' : ''}</summary><div class="rmtxt">${righe(ascolta(c, 1, casa))}</div></details>`).join('')}`;
  openModal('Radio militare', html, b => {
    b.querySelectorAll('[data-r]').forEach(x => x.onclick = () => { suona(sfxStage(false), .2, false); openMil(x.dataset.r); });
    b.querySelector('#rmA').onclick = listenMil;
    b.querySelector('#rmP').onclick = () => { add('batteria', -PILE); m.ch = CARICA; save(); openMil(); };
    const c = b.querySelector('#rmC'); if (c) c.onclick = () => openRadio();
  });
}
function listenMil() {
  const m = milSt(), no = milNo(); if (no || m.ch < 1) return openMil();
  const c = milOnda(milRete), sig = milSig(), hp0 = st.hp; m.ch--;
  for (let i = 0; i < ASCOLTO; i += 5) { // se succede qualcosa ti togli le cuffie
    passTime(5); updateHud(); if (st.hp <= 0) return closeModal();
    const why = waitBreak(0, false)?.replace('Smetti di aspettare', 'Ti togli le cuffie') || (st.hp < hp0 - 5 ? 'Stai male: ti togli le cuffie.' : null) || milNo();
    if (why) { save(); closeModal(); return log(why, '#d0643a'); }
  }
  suona(sfxStage(false), sig, !!c); train('elettricita', 1);
  if (!c) { save(); return openMil(null, { nota: 'Mezz\'ora di fruscio. Su questa rete, adesso, non parla nessuno.' }); }
  const casa = START.n, righe = ascolta(c, sig, casa), reg = registrata(c, day());
  if (sig < c.min) { if (diPista(c)) m.next = st.t + 120; save(); return openMil(null, { c: null, righe, reg, nota: 'Troppo fruscio: hai perso le parole importanti. Le ripeteranno. Prova da più in alto, all\'aperto, di notte o quando il tempo si calma.' }); }
  m.ok[c.id] = 1; m.sentite.push([c.id, st.t]); let nota = 'È nel diario (J).';
  if (diPista(c)) {
    m.next = st.t + PAUSA_PISTA; if (c.fam !== undefined) st.fam = c.fam + 1;
    diaryAdd('famiglia', notaDi(c, casa), 'una conversazione dei militari, alla radio'); sting('discover');
    nota = `<strong>Parlavano della tua famiglia.</strong> ${esc(notaDi(c, casa))} È nel diario (J)${['fam0', 'fam1', 'fam2', 'fam3', 'bunker'].includes(c.id) ? ', e fra gli obiettivi (L) c\'è un posto dove cercare' : ''}.`;
    log('Alla radio militare parlavano della tua famiglia. È nel diario (J).', '#e8d27a');
  } else { m.muta[milRete] = st.t + PAUSA_RETE; diaryAdd('notizia', notaDi(c, casa), 'i militari, alla radio'); }
  save(); openMil(null, { c, righe, reg, nota });
}
// La staffetta: un soldato morto sotto la pioggia della prima notte sulla provinciale a nord di casa, con la radio ancora in spalla.
// È il posto dove la radio militare si trova di sicuro, all'inizio della pista. st.staff: dov'è; il corpo sta fra gli altri (st.bodies)
let staffT = 0;
const staffLeft = () => st.staff && !st.bodyLoot?.staffetta;
function staffStep(dt) {
  if ((staffT -= dt) > 0 || st.t < RAIN1 || !st.homeAt || isPocket(st.x) || st.bodyLoot?.staffetta) return; staffT = 1;
  if (!st.staff) {
    const md = realMapData(), [hx, hy] = st.homeAt; let best = null; staffT = 10; if (!md) return;
    for (const pref of [['tertiary', 'secondary', 'primary'], ['unclassified', 'residential']]) {
      for (const r of md.roads) if (pref.includes(r[0])) for (const p of r[2]) { const dy = hy - p[1], d = Math.hypot(p[0] - hx, dy); if (dy < 200 || d < 400 || d > 2500) continue; const q = Math.abs(d - 800) + Math.abs(p[0] - hx) * .3; if (!best || q < best[0]) best = [q, p]; }
      if (best) break;
    }
    if (!best) return;
    const s = findSpot(Math.floor(best[1][0]), Math.floor(best[1][1])); st.staff = [s[0] + .5, s[1] + .5];
  }
  const [x, y] = st.staff; st.bodies ||= [];
  if (!st.bodies.some(b => b.id === 'staffetta')) st.bodies.push({ id: 'staffetta', staff: 1, x, y, type: 'agente', corps: 'cc', ang: .7, pid: 303, rad: true, look: { ...npcLook('agente', 1, 'cc'), jacket: '#4d5638', vestCol: '#3f472e', hatCol: '#3f472e', badge: '#4d5638', pack: 'zaino', packCol: '#363d27', weapon: null } });
  if (Math.hypot(x - gx(), y - gy()) < 30 && saidOnce('staffetta')) log('Da qualche parte, qui vicino, una voce spezzata dal fruscio. Non è una persona: è una radio. C\'è un corpo a terra, in mimetica.', '#e8d27a');
}
function milHour() { // ogni ora, se è carica: la lucina che dice che qualcuno parla. Al massimo una volta ogni sei ore
  if (!has('radio_mil') || !milSt().ch || (st.radioMil.avv ?? -1e9) > st.t - 360 || !milChi().length) return;
  st.radioMil.avv = st.t; log('La spia della radio militare lampeggia: qualcuno sta parlando (Maiusc+R).', '#e8d27a');
}
// ---------- la guida alla sopravvivenza: capitoli con percorsi a passi; in Semplice anche i consigli al momento giusto ----------
function gev(k) { (st.gev ||= {})[k] = (st.gev[k] || 0) + 1; }
function guideState() {
  const e = env || computeEnv(), inv = st.inv, worn = k => { const id = equippedIn(k); return id ? ITEMS[id] : null; };
  return { inv, ev: { ...(st.gev || {}), goal: st.gev?.goal || !!st.goal }, home: true,
    hasFood: Object.keys(inv).some(k => ITEMS[k]?.cat === 'cibo' && ITEMS[k].food), food: st.food, water: st.water, warm: st.warm, energy: st.energy, hp: st.hp, dose: st.dose, bleed: st.bleed,
    coat: (worn('esterno')?.warm || 0) >= 15, headHands: !!(worn('testa') && worn('mani')), light: has('torcia') || has('lampada') || has('torcia_impro'),
    night: dayLight() < .3, chased: npcs.some(n => n.state === 'chase' && n.hp > 0), precip: wx().precip > .05, heavy: weight() > comfortKg(), day: day(), power: Object.keys(st.structs).length > 0 && nets().length > 0 || ['generatore_p', 'pannello_p', 'accumulo'].some(k => has(k)),
    nearFire: !!e.nearFire, nearBoat: !!st.boat || !!nearBoat(20), nearIsola: !!st.isola?.vista, nearBarge: !!bargeOn() || !!st.bargeTold, nearVeh: [...vlive.values()].some(v => Math.hypot(v.x - gx(), v.y - gy()) < 8) };
}
const stepDone = (c, i) => !!st.gdone?.[c.id + i];
const nextStep = c => (c.steps || []).find((_, i) => !stepDone(c, i))?.[0];
const stepsLeft = c => (c.steps || []).filter((_, i) => !stepDone(c, i)).length;
// il capitolo su cui la guida ti sta accompagnando adesso
function guideFocus() {
  const open = GUIDE.filter(c => st.gopen?.[c.id] && stepsLeft(c));
  return open.find(c => c.id === st.gfocus) || open.sort((a, b) => st.gopen[b.id] - st.gopen[a.id])[0] || null;
}
let guideT = 0;
function guideTick(force) {
  if (!st || view !== 'local' || st.hp <= 0) return;
  const now = performance.now(); if (!force && now - guideT < 1500) return; guideT = now;
  const g = guideState(), done = (st.gdone ||= {}), easy = st.diff === 'semplice';
  for (const c of GUIDE) (c.steps || []).forEach(([t, ok], i) => {
    if (done[c.id + i] || !ok(g)) return;
    done[c.id + i] = 1;
    if (!easy || !st.gopen?.[c.id]) return;
    const nx = nextStep(c);
    log(`✓ ${c.t}: ${t[0].toLowerCase() + t.slice(1)}.` + (nx ? ` Prossimo passo: ${nx[0].toLowerCase() + nx.slice(1)}.` : ` Percorso «${c.t}» completato!`), '#8fb36a');
    if (!nx && st.gfocus === c.id) st.gfocus = null;
  });
  if (!easy || modalOpen) return;
  for (const c of GUIDE) {
    if (st.gopen?.[c.id] || !c.when(g)) continue;
    (st.gopen ||= {})[c.id] = st.t;
    const nx = nextStep(c); if (!nx) continue;
    st.gfocus = c.id;
    log(`Guida · ${c.t}: ${nx[0].toLowerCase() + nx.slice(1)}. Tutti i passi e i consigli nella guida (H).`, '#e8d27a');
    break;
  }
}
function openGuide(id) {
  const f = guideFocus(); id = id || st.gview || f?.id || GUIDE[0].id; st.gview = id;
  const c = guideById(id) || GUIDE[0], easy = st.diff === 'semplice';
  const nav = GUIDE.map(x => { const n = (x.steps || []).length, d = n - stepsLeft(x);
    return `<button data-ch="${x.id}" class="${x.id === c.id ? 'pri' : ''}" style="display:flex;justify-content:space-between;gap:8px;width:100%;margin:0 0 4px;text-align:left">${esc(x.t)}<small style="opacity:.75">${n ? (d === n ? '✓' : `${d}/${n}`) : ''}</small></button>`; }).join('');
  const steps = (c.steps || []).map(([t], i) => { const ok = stepDone(c, i), nx = !ok && i === (c.steps || []).findIndex((_, j) => !stepDone(c, j));
    return `<div style="display:flex;gap:8px;margin:3px 0;${ok ? 'opacity:.6' : nx ? 'color:#e8d27a' : ''}"><span style="width:1.2em">${ok ? '✓' : nx ? '➜' : '○'}</span><span>${ok ? `<s>${esc(t)}</s>` : esc(t)}</span></div>`; }).join('');
  const html = `<div style="display:grid;grid-template-columns:200px 1fr;gap:16px"><div style="max-height:62vh;overflow:auto">${nav}</div>
    <div style="max-height:62vh;overflow:auto">${steps ? `<h4>Percorso</h4>${steps}` : ''}<h4>Come si fa</h4>${c.b}</div></div>
    <div class="row" style="margin-top:10px">${easy ? '<span class="need" style="flex:1">Difficoltà Semplice: la guida ti segue e ti suggerisce il passo successivo nel registro e in «Qui e ora».</span>' : ''}<button id="gHelp">Comandi e regole</button><button id="gClose">Chiudi</button></div>`;
  openModal('Guida di sopravvivenza', html, b => {
    b.closest('.mbox').classList.add('wide');
    b.querySelectorAll('[data-ch]').forEach(x => x.onclick = () => openGuide(x.dataset.ch));
    b.querySelector('#gHelp').onclick = () => openHelp();
    b.querySelector('#gClose').onclick = () => closeModal();
  });
}
function openHelp() {
  openModal('Come si gioca', `<div class="row" style="margin:0 0 10px"><button class="pri" id="hGuide">Guida di sopravvivenza: cibo, acqua, fuoco, vestiti…</button></div><table class="help">
  <tr><td>Clic sinistro</td><td>Vai in quel punto (il percorso aggira muri e ostacoli). Doppio clic (o Maiusc): corri.</td></tr>
  <tr><td>Clic destro</td><td>Interagisci con oggetti e persone: raggiungi il punto e agisci. Sugli ostili attacca.</td></tr>
  <tr><td>WASD / frecce</td><td>Movimento da tastiera, se preferisci. Maiusc per correre.</td></tr>
  <tr><td>Z</td><td>Furtivo: metà della velocità, ti vedono molto meno e recuperi fiato.</td></tr>
  <tr><td>X</td><td>Nasconditi: solo da fermo e vicino a un riparo (cespugli, siepi, alberi, auto, macerie, mobili, fieno, canne). Ti vedono solo da vicinissimo; gli animali ti fiutano a pochi metri.</td></tr>
  <tr><td>E</td><td>Interagisci con ciò che hai davanti (alternativa al clic destro): apri mobili e auto, raccogli rami, macerie, acqua, accendi fuochi, dormi.</td></tr>
  <tr><td>Maiusc+E</td><td>Dentro un edificio, davanti all'uscita o a una porta: chiudila (l'ingresso con il chiavistello, senza attrezzi) oppure barricala con martello, chiodi e assi (o lamiere, più resistenti). Chi vuole entrare deve prima sfondarla.</td></tr>
  <tr><td>Q</td><td>Bevi direttamente da fiumi e laghi (acqua contaminata).</td></tr>
  <tr><td>Fiumi</td><td>A piedi clicca sull'altra riva e li passi a nuoto: ti bagni fradicio, ti raffreddi e ti stanchi, di più se sei carico; senza fiato si annega. Nei fossi l'acqua è bassa. A cavallo si passano a guado, quasi asciutti. Se c'è un ponte vicino il percorso lo prende da solo. I mezzi non passano; chi ti insegue si ferma sulla riva.</td></tr>
  <tr><td>Pesca</td><td>Maiusc+E vicino all'acqua, su un molo, in barca o sul ponte di un barcone. Servono una canna (anche un ramo con lenza e amo) e un'esca: vermi, pane, polenta, carne, pesce o un cucchiaino. Quando il galleggiante va giù premi Spazio o clicca per ferrare; poi tieni premuto per tirare e molla quando il pesce scappa, prima che la barra arrivi al rosso. Clic destro sull'acqua: lanci lì. Muoviti o premi Esc per smettere.</td></tr>
  <tr><td>Barche</td><td>Sulle rive di fiumi e laghi trovi kayak, canoe, barche a remi, pedalò, gommoni: clic destro per guardarle e salire. In acqua clicca dove vuoi andare, o sulla riva per approdare e scendere (E). Il cane sale con te dove c'è posto; i cavalli, e il cane dietro a un kayak, ti seguono a nuoto.</td></tr>
  <tr><td>, (virgola)</td><td>Suona l'armonica che hai in tasca, o una chitarra se la trovi: scegli la melodia e per quanto, e il tempo passa. Suoni quando e dove vuoi. Ti stanchi meno e chi è onesto si fida di più. Ma ti sente anche chi è ostile: da 14 m la chitarra, da 20 l'armonica, la metà attraverso i muri. Muoverti o premere un tasto ti fa smettere.</td></tr>
  <tr><td>Maiusc+N</td><td>Lo stereo a pile, se ne trovi uno (raro, come le musicassette): scegli la cassetta e il lato, e la musica ti accompagna mentre cammini, lavori o aspetti. Servono ${PILE_ST} batterie ogni ${PILE_ORE} ore. Ti stanchi meno, dopo 20 minuti sei rilassato, e la gente onesta si fida di più; ma ad alto volume ti sentono fino a ${VOLUMI.alto.r} m, a basso ${VOLUMI.basso.r}. Le cassette «Dalla radio» fanno sentire vere radio web e chiedono internet.</td></tr>
  <tr><td>Carte da gioco</td><td>Se trovi un mazzo puoi fare un solitario, dallo zaino, da «Aspetta» o da «Qui e ora» quando sei al riparo o accanto al fuoco. Il tempo passa a ogni mossa, non fa rumore e ti rilassa: per qualche ora recuperi fiato e dormi un po' meglio. Serve luce, e all'aperto niente pioggia né vento forte. La partita a metà si riprende.</td></tr>
  <tr><td>. (punto)</td><td>Fischia per richiamare cavallo, cane o lupo. Il cavallo aspetta legato: al fischio scioglie il nodo con uno strattone e ti raggiunge, da un centinaio di metri. A cane e lupo puoi dire «Resta qui» dal loro pannello (addestramento, livello 1); se invece li leghi rispondono ma non possono venire. Il compagno al livello 2 sente da più lontano e lascia subito la lotta. Vento, pioggia e muri accorciano la portata, e il fischio lo sentono anche gli altri entro ${WHISTLE_NOISE} m.</td></tr>
  <tr><td>F</td><td>Attacca chi hai vicino. Se è lontano ma a tiro, prendi la mira.</td></tr>
  <tr><td>Spazio</td><td>Prendi la mira con l'arma da tiro che hai in mano: mirino col mouse, clic sinistro o F per sparare, Tab per passare da un bersaglio all'altro, clic destro o Spazio per abbassare l'arma.</td></tr>
  <tr><td>T</td><td>Accendi o spegni la luce. Di notte la luce ti rende visibile da lontano.</td></tr>
  <tr><td>Maiusc+T</td><td>Accendi o spegni il visore notturno, se ne hai uno: vedi al buio senza farti vedere.</td></tr>
  <tr><td>Maiusc+B</td><td>Alza o abbassa il binocolo, se ne hai uno. Vedi fino a ${BINO.range} m, ma solo quello che da lì si vede davvero: case, alberi, siepi e colline coprono; da un'altura, o da cavallo, vedi oltre. Tieni qualcuno al centro per riconoscerlo e poi per i dettagli (quanti sono, se sono armati, se una porta è chiusa a chiave, se in casa c'è qualcuno). Quello che riconosci resta segnato sulla carta. Mentre guardi lontano non vedi chi ti arriva vicino.</td></tr>
  <tr><td>J</td><td>Il diario: racconta la tua partita giorno per giorno e si scrive da solo, con i fatti importanti, i posti e le cose che scopri. Accanto c'è a che punto sei della storia; nelle altre schede la pista della tua famiglia, le voci e le notizie, le persone e le bande.</td></tr>
  <tr><td>I · C · M · R</td><td>Zaino · Crea e costruisci · Mappa · Radio.</td></tr>
  <tr><td>Voci alla radio</td><td>Dal secondo giorno, se hai con te la radio a manovella, può capitarti di captare per caso qualcuno: posti, bande, notizie, dicerie. Dal pannello (R) puoi anche cercare tu, mezz'ora per volta. Ogni giorno le voci sono più rare e più deboli: si sentono meglio in alto, all'aperto e di notte. Finiscono nel diario (J), e i posti fra gli obiettivi (L). Non tutti dicono il vero.</td></tr>
  <tr><td>Maiusc+R</td><td>La radio militare, se ne hai una: ascolti i militari su tre reti, e ogni tanto parlano delle famiglie portate via. Va a pile. Si sente meglio in alto, all'aperto e di notte; se il segnale è debole perdi le parole. Ce l'ha addosso un soldato morto sulla provinciale a nord di casa; si trova anche nelle caserme dei carabinieri, al centro di accoglienza e, di rado, addosso agli agenti.</td></tr>
  <tr><td>Guida ai rifugi</td><td>La trovi in casa, o nei cassetti, nelle poste, nei negozi di sport e nelle auto. Si apre dallo zaino, dalla mappa o dagli obiettivi: la mappa di tutti i rifugi e bivacchi veri della Lombardia, in ordine dal più comodo da raggiungere da dove sei. Scegline uno e la freccia ti ci porta.</td></tr>
  <tr><td>+ / −</td><td>Zoom della visuale.</td></tr>
  <tr><td>Esc</td><td>Chiudi finestre, annulla costruzione.</td></tr></table>
  <h4>Velocità e fiato</h4><p>Più peso porti, più sei lento; oltre il peso comodo rallenti molto. Correre è circa 1,7 volte il passo ma consuma il fiato (la barra Fiato): a zero devi rallentare finché non lo recuperi. Il fiato massimo dipende dall'energia.</p>
  <p class="need">Velocità di corsa rispetto al tuo passo (1×): tu ${(RUN / WALK).toFixed(1)}× · ${['agente', 'bandito', 'cane', 'branco', 'lupo', 'orso', 'cavallo', 'mucca'].map(t => `${NPC_DEF[t].p} ${(NPC_DEF[t].run / WALK).toFixed(1)}×`).join(' · ')}. Scarico e riposato puoi seminare agenti e predoni, ma non cani, lupi o orsi.</p>
  <h4>Sopravvivere</h4><p>Le prime 48 ore la ricaduta è al massimo: resta al chiuso, meglio in edifici solidi. Se piove, la pioggia porta giù la nube: sotto un tetto sei al sicuro, all'aperto no, e dopo restano pozzanghere radioattive e fiumi da cui non bere per giorni. Le radiazioni calano col tempo (circa 10 volte ogni 7 volte il tempo trascorso). Fuori serve un riparo dal freddo di dicembre: un fuoco, un giaccone, una coperta.</p>
  <h4>Camini e stufe</h4><p>Qualche casa in collina, molte cascine e tutte le case di montagna hanno un camino o una stufa a legna. Clic destro (o E): accendili con 2 rami e un accendino, poi aggiungi rami e ciocchi. Scaldano molto, anche le stanze accanto. Il camino illumina tutta la stanza ma consuma di più, e di notte la luce si nota da fuori; sulla brace arrostisci e scaldi l'acqua. Sulla stufa cucini di tutto, e da spenta si smonta con una chiave inglese o un martello, recuperando una parte dei pezzi.</p>
  <h4>Combattimento</h4><p>Quando un nemico ti raggiunge, o quando attacchi (F o clic destro), si apre il combattimento a turni. Scegli l'azione con i numeri da 1 a 0, cambia bersaglio con Tab o le frecce, cambia arma cliccandola (costa il turno). Ogni scheda mostra distanza, danni e probabilità di colpire: le armi da lancio e le molotov servono a distanza, prima che ti arrivino addosso. Frecce, dardi e tomahawk che tiri restano a terra, segnati in giallo: finito lo scontro passaci accanto e li riprendi. Se hai con te un cane, un lupo o un orso (non legato) combatte al tuo fianco: con A ti difende, con S attacca il bersaglio scelto, con D sta indietro. Dargli un ordine non costa il turno, ma può essere ferito e morire. Ogni combattimento affrontato insieme lo rende più forte per sempre.</p>
  <h4>Tiro a distanza</h4><p>Con un'arma da tiro in mano colpisci dalla mappa chi vedi, prima che ti arrivi addosso. Portata: ${Object.keys(REACH).map(k => `${ITEMS[k].n.toLowerCase()} ${REACH[k]} m`).join(', ')}. Con l'ottica di precisione la carabina arriva a ${REACH.carabina + SCOPE.carabina} m e la balestra a ${REACH.balestra + SCOPE.balestra} m. Tieni fermo il mirino finché il cerchio si stringe: la percentuale sale. Muri, alberi, siepi e auto coprono; nebbia e buio accorciano la vista: di notte vedi solo chi è illuminato (la tua torcia, un fuoco, i fari di un posto di blocco) o vicinissimo. Lo sparo si sente, arco e balestra no. Chi colpisci ti viene a cercare, e se è armato risponde al fuoco.</p>
  <h4>Allenarsi al tiro</h4><p>Quando non ci sono nemici a tiro, prendi la mira (Spazio) e punta un albero, un ceppo, una balla di fieno o un bersaglio di paglia (Crea: 2 fieno, 4 rami, 1 corda), ad almeno 4 metri. Ogni colpo migliora la mano con quel tipo di arma: archi, balestre, pistole, fucili, carabine e tomahawk hanno ognuno i loro 5 livelli, e per ogni livello centri il 3% in più, fermi la mira prima e ricarichi più in fretta. Da lontano impari di più; dopo 30 colpi in un giorno rende meno. Frecce, dardi e tomahawk restano piantati nel bersaglio o a terra poco oltre, segnati da un cerchio giallo: passaci accanto e li raccogli, oppure clic destro e vai a prenderli (qualcuno si spezza, meno nella paglia). Le munizioni delle armi da fuoco invece si consumano, e lo sparo si sente. I livelli si vedono in Armi (B).</p>
  <h4>Trappole</h4><p>Da Crea (C), scheda Trappole: lacci, pietre e gabbie per la selvaggina; punte, fosse, reti e tagliole per gli animali grossi e per gli uomini; fili con i barattoli per l'allarme; armi ed esplosivi a filo. Quelle per la selvaggina lavorano da sole nelle ore, meglio con un'esca e lontano dalle case. Le altre scattano quando qualcuno ci passa sopra: attira chi ti insegue, o mettile davanti alla porta. Clic destro per controllarle, riarmarle, disinnescarle. Le tue le conosci e i percorsi ci girano attorno, ma se ci corri sopra da tastiera scattano anche per te.</p>
  <h4>I primi sette giorni: il coprifuoco</h4><p>In paese restano carabinieri e polizia. Presidiano alcuni posti di blocco sulle strade principali, con l'auto di servizio (un vecchio fuoristrada senza elettronica, o un mezzo militare schermato: tutto il resto, qui, l'impulso l'ha bruciato) e i lampeggianti accesi giorno e notte, e ogni tanto passa una pattuglia a piedi. Fermano chiunque sia in strada: se ti vedono ti inseguono, se ti raggiungono ti fermano e ti sequestrano armi e provviste. Alla terza volta ti trasferiscono in un centro di raccolta lontano e la partita finisce. I lampeggianti si vedono da centinaia di metri: con la luce spenta, di notte, puoi vederli senza essere visto e girare al largo. Con la torcia accesa ti notano da lontano anche loro. Vicino all'auto i fari illuminano la strada. Gli agenti non entrano negli edifici: entra e aspetta. Nei primi tre giorni non ci sono predoni. Dal giorno 3 compaiono sbandati isolati, affamati e poco pericolosi; dal settimo gruppi di predoni. Loro entrano negli edifici, attaccano e ti derubano. Correre ti rende più visibile; il buio ti nasconde, se tieni la luce spenta.</p>
  <h4>Dal settimo giorno: il collasso</h4><p>All'alba del settimo giorno carabinieri e polizia abbandonano i posti di blocco: niente più coprifuoco, e nessuno a cui chiedere aiuto. Le auto di servizio vuote si possono perquisire. I pochi militari superstiti tengono qualche presidio di soccorso agli incroci, col camion e la gente in fila: non ti fermano, e a loro puoi chiedere una razione, cure e notizie, dare una mano o donare medicinali. Non dureranno: entro due settimane dall'attacco se ne vanno anche loro. Intanto, fra il giorno 7 e il 15, le bande organizzate si prendono dei territori, che crescono di giorno in giorno. Li riconosci dai segni di vernice sulle strade e dalla fascia colorata al braccio dei loro uomini: dentro, i gruppi sono più numerosi e armati. Qualche banda chiede un pedaggio e poi ti lascia in pace per tre giorni; se attacchi i loro, il patto salta. I territori che conosci sono sulle mappe (M) e nel diario (J); in montagna non arrivano.</p>
  <h4>In montagna</h4><p>Salendo la gente si dirada: sopra gli ${VUOTO} metri non ci sono bande, predoni né posti di blocco, e quasi tutte le case sono vuote. Solo di rado incontri qualcuno, da solo. Lassù vivono caprioli, cervi, camosci, cinghiali, volpi, lepri e, oltre i 1700 metri, stambecchi: scappano se ti avvicini, meno se vai furtivo, e si possono cacciare. Restano i pericoli veri della montagna: lupi, orsi e freddo.</p>
  <h4>Incendi</h4><p>Dal settimo giorno in città e dove girano sbandati e predoni scoppiano incendi, sempre più spesso, e nessuno li spegne. Il fumo e il bagliore si vedono da lontano: un segnale al bordo dello schermo dice da che parte e quanto manca, e sulle mappe c'è una fiamma. In una casa che brucia non si entra, e dopo non resta niente da prendere. Da vicino il fuoco scalda, ma attaccato alle fiamme ti ustioni, e la luce attira gente.</p>
  <h4>Mappe</h4><p>La mappa principale divide il Nord Italia in esagoni da 20 km. Entrando in un esagono vedi la mappa secondaria, suddivisa in esagoni da 1 km calcolati dalla mappa satellitare reale. Il mondo dall'alto è generato dalla stessa mappa: dove ci sono case trovi strade e paesi, dove ci sono boschi trovi alberi.</p>`, b => { b.querySelector('#hGuide').onclick = () => openGuide(); });
}

// ================= MAPPE =================
let meteMappa = { mete: [], goal: null }; // segnaposti sulle mappe a esagoni, rifatti a ogni cambio del pannello
function sideHtml(html) { $('side').innerHTML = html; show('side', true); }
function openSubMap() {
  const [kx, ky] = km(), [q, r] = pixToHex(kx, ky, BIG);
  curBig = subHexes(q, r); subCam.z = 1; subCam.dx = subCam.dy = 0;
  st.visited[key(q, r)] = 1;
  view = 'sub'; subView.sel = null; hudVisible(false); show('topright', true); updateSubSide();
}
function openMainMap() {
  view = 'main'; const [kx, ky] = km(); mainView.cx = kx; mainView.cy = ky; mainView.sel = null; mainView.sc = Math.max(mainView.sc, 2.2);
  hudVisible(false); show('topright', true); updateMainSide();
}
function backToLocal() { view = 'local'; show('side', false); hudVisible(true); }
const legend = () => `<div class="legend">${[10, 30, 40, 50, 60, 70, 80].map(c => `<span style="--c:${LAND[c].c}">${LAND[c].n}</span>`).join('')}</div>`;
let showRad = false;
let subAttesa = null; // i pezzi di mappa vera che servono per dire cosa c'è nell'esagono scelto
const lottoPezzi = (lx, ly) => osmTiles((lx + .5) * L, (ly + .5) * L, L / 2 - .5);
function subAspetta() {
  if (!subAttesa) return; const manca = ([a, b]) => !tileLoaded(a, b) && !osmFail.has(a + ',' + b);
  if (subAttesa.some(p => !manca(p))) return updateSubSide(); // è arrivato qualcosa: si rifà l'elenco
  subAttesa.forEach(([a, b]) => osmFetch(a, b));
}
const goalCard = () => { const g = meteMappa.goal; return g ? `<div class="zc goal">${iconaSvg(g.ic, COL.goal)}<div><small>Stai andando qui</small><b>${esc(g.n)}</b><p>${g.dist}</p></div></div>` : ''; };
function updateSubSide() {
  meteMappa = meteCarta(); const h = subView.sel, [kx, ky] = km(), [pq, pr] = pixToHex(kx, ky, SUB);
  const info = bigHexInfo(curBig.q, curBig.r);
  let html = goalCard() + `<p class="k">Mappa secondaria · esagono ${curBig.q},${curBig.r} (lato 20 km)</p><h3>${esc((namesAt(curBig.cx, curBig.cy) && info.town) || 'Territorio senza nome')}</h3><p class="k">${esc(compText(info.comp))}</p>`;
  if (h) {
    const d = subHexDetails(h, (lx, ly) => lottoPezzi(lx, ly).some(([a, b]) => osmFail.has(a + ',' + b))), here = h.q === pq && h.r === pr, dist = Math.hypot(h.cx - kx, h.cy - ky);
    const kn = subKnow(h.q, h.r, h.cx, h.cy);
    subAttesa = kn === 3 && d.mancano.length ? [...new Map(d.mancano.flatMap(([lx, ly]) => lottoPezzi(lx, ly)).filter(([a, b]) => !tileLoaded(a, b)).map(p => [p[0] + ',' + p[1], p])).values()] : null;
    const name = kn === 0 ? 'Terreno sconosciuto' : (namesAt(h.cx, h.cy) && nearestTown(h.cx, h.cy, 2.2)) || (h.built > 0.6 ? 'Centro abitato' : h.built > 0.3 ? 'Case sparse' : landName(h.dom));
    const quota = d.zmax > 300 ? `<p>Quota: <strong>${d.zmax - d.zmin < 60 ? Math.round(d.zmin / 10) * 10 + ' m' : Math.round(d.zmin / 10) * 10 + '–' + Math.round(d.zmax / 10) * 10 + ' m'}</strong>${d.zmax > snowLine - 300 ? ' · innevato' : ''}${d.zmax - d.zmin > 500 ? ' · terreno ripido' : ''}</p>` : '';
    html += `<hr style="border-color:var(--line)"><p class="k">Esagono ${h.q},${h.r} · lato 1 km · ${['mai visto', '', 'lo conosci a grandi linee', here ? 'sei qui' : st.seenSub[key(h.q, h.r)] ? 'esplorato' : 'conosciuto'][kn]}</p><h3>${esc(name)}</h3>`;
    { const qui = meteMappa.mete.filter(m => key(...pixToHex(m.x * TILE, m.y * TILE, SUB)) === key(h.q, h.r)); if (qui.length) html += `<p class="k">Mete in questo esagono</p><div class="zlist">${qui.map(m => `<button data-meta="${esc(m.id)}" class="${m === meteMappa.goal ? 'goal' : ''}" ${m === meteMappa.goal || meteMappa.goal?.fisso ? 'disabled' : ''}>${iconaSvg(m.ic, m === meteMappa.goal ? COL.goal : m.col || COL.elenco)}<span>${esc(m.n)}<small>${m === meteMappa.goal ? 'È il tuo obiettivo' : 'Segna come obiettivo'}</small></span></button>`).join('')}</div>`; }
    if (kn === 0) html += `<p>Non ci sei mai stato e non hai una carta di questa zona. Per sapere cosa c'è devi andarci, o trovare una carta: un atlante stradale in un'auto o in un ufficio postale, una carta topografica in caserma o in un negozio di montagna.</p>`;
    else {
      html += `<p>${esc(compText(h.comp))}</p>${quota}${bandaTxt(h.cx, h.cy)}`;
      if (kn === 3) html += `<p>Distruzione: <strong>${d.destr > .6 ? 'devastato' : d.destr > .3 ? 'gravi danni' : d.destr > .08 ? 'danni leggeri' : 'intatto'}</strong></p>
        <p>Radiazioni: <strong>${has('geiger') && st.seenSub[key(h.q, h.r)] ? (d.rad * decay(hoursSinceBlast())).toFixed(1) + ' mSv/h' : (d.rad * decay(hoursSinceBlast()) > 5 ? 'alte (stima)' : 'non misurabili da qui')}</strong></p>
        ${(() => { const list = Object.entries(d.poiK).map(([k, n]) => `${BTYPES[k].n}${n > 1 ? ' ×' + n : ''}`); return list.length ? `<p class="k">Luoghi notevoli</p><ul>${list.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : d.mancano.length ? '' : '<p class="k">Nessun luogo notevole.</p>'; })()}${d.mancano.length ? '<p class="k">Guardo sulla carta che posti ci sono…</p>' : ''}`;
      else html += `<p class="k">Sai più o meno com'è fatto, ma non cosa c'è dentro: negozi, rifugi e pericoli li scopri solo andandoci o con una carta accurata.</p>`;
    }
    html += `<div class="row">${here ? '<button class="pri" id="sEx">Esplora</button>' : (() => { const tr = travelCost(kx, ky, h.cx, h.cy); return kn === 0 ? `<button class="pri" id="sGo">Vai qui (circa ${Math.max(1, Math.round(tr.h * 1.3))} h, strada ignota)</button>` : `<button class="pri" id="sGo">Vai qui (${tr.h.toFixed(1)} h a piedi${tr.up > 80 || tr.down > 80 ? `, +${Math.round(tr.up / 10) * 10} / −${Math.round(tr.down / 10) * 10} m` : ''})</button>`; })()}</div>`;
    if (!here && kn > 0) html += `<div class="row">${goalBtn('sGoal')}</div>${hasMap() ? '' : '<p class="k">Con una carta potresti segnare un obiettivo e farti guidare da una freccia.</p>'}`;
    if (knowHuts()) { const hs = RIFUGI.filter(r => Math.abs(r.kx - h.cx) <= 1 && Math.abs(r.ky - h.cy) <= 1 && key(...pixToHex(r.kx, r.ky, SUB)) === key(h.q, h.r)); if (hs.length) html += `<p class="k">Sulla guida ai rifugi</p><ul>${hs.map(r => `<li>${esc(r.n)}, ${quota(r)} m</li>`).join('')}</ul>`; }
  } else html += '<p>Clicca su un esagono per vedere cosa contiene.</p>';
  html += `<div class="row"><button id="sBack">Torna al gioco <kbd>M</kbd></button><button id="sMain">Mappa principale</button><button id="sRad">${showRad ? 'Nascondi' : 'Mostra'} ricaduta stimata</button>${rifBtn('sRif')}${goalClear()}</div>${legend()}`;
  sideHtml(html); if ($('sRif')) $('sRif').onclick = () => { backToLocal(); openRifugi(); };
  $('sBack').onclick = backToLocal; $('sMain').onclick = openMainMap; $('sRad').onclick = () => { showRad = !showRad; updateSubSide(); };
  $('side').querySelectorAll('[data-meta]').forEach(x => x.onclick = () => { goalGo(meteMappa.mete.find(m => m.id === x.dataset.meta)); updateSubSide(); });
  if ($('sEx')) $('sEx').onclick = backToLocal;
  if ($('sGo')) $('sGo').onclick = () => travelTo(h.cx, h.cy, () => backToLocal());
  if ($('sGoal')) $('sGoal').onclick = () => { setGoal(h.cx, h.cy, $('side').querySelector('h3:last-of-type')?.textContent || 'obiettivo'); updateSubSide(); };
  if ($('gClear')) $('gClear').onclick = () => { st.goal = null; updateSubSide(); };
}
function updateMainSide() {
  meteMappa = meteCarta(); const s = mainView.sel, [kx, ky] = km(), here = pixToHex(kx, ky, BIG);
  let html = goalCard() + `<p class="k">Mappa principale · Nord Italia · esagoni da 20 km</p>`;
  if (s) {
    const info = bigHexInfo(s[0], s[1]), dist = hexDist(s, here);
    const bk = bigKnow(s[0], s[1]);
    html += `<h3>${esc(info.sea ? 'Mare' : namesAt(info.cx, info.cy) && info.town ? info.town : bk >= 2 ? 'Territorio senza nome' : 'Territorio sconosciuto')}</h3><p class="k">Esagono ${s[0]},${s[1]} · ${st.visited[key(...s)] ? 'visitato' : ['', 'lo conosci solo per sentito dire', 'dall\'atlante o dai ricordi', 'conosciuto'][bk]}</p>`;
    if (bk === 1) html += `<p>Ne sai poco o niente: com'è il territorio e come ci si arriva lo scoprirai camminando, o trovando un atlante stradale.</p><p>Ricaduta stimata (dalla radio): <strong>${info.rad * decay(hoursSinceBlast()) > 5 ? 'alta' : info.rad * decay(hoursSinceBlast()) > 1 ? 'media' : 'bassa'}</strong></p>`;
    else html += `<p>${esc(compText(info.comp))}</p>
      <p>Distruzione: <strong>${info.destr > .6 ? 'devastato' : info.destr > .3 ? 'gravi danni' : info.destr > .08 ? 'danni leggeri' : 'apparentemente intatto'}</strong></p>
      <p>Ricaduta stimata: <strong>${info.rad * decay(hoursSinceBlast()) > 5 ? 'alta' : info.rad * decay(hoursSinceBlast()) > 1 ? 'media' : 'bassa'}</strong></p>`;
    html += `<div class="row">${dist === 0 ? '<button class="pri" id="mIn">Entra nell\'esagono</button>' : dist === 1 && !info.sea ? (() => { const c = hexCenter(s[0], s[1], BIG), tr = travelCost(kx, ky, c[0], c[1]); return `<button class="pri" id="mGo">Viaggia qui (~${Math.round(tr.h)} h a piedi${tr.up > 200 ? `, +${Math.round(tr.up / 100) * 100} m di dislivello` : ''})</button>`; })() : '<span class="k">Puoi viaggiare solo verso gli esagoni confinanti.</span>'}</div>`;
    if (dist > 0 && bk >= 2 && !info.sea) html += `<div class="row">${goalBtn('mGoal')}</div>`;
  } else html += '<h3>Nord Italia</h3><p>Clicca su un esagono. Trascina per spostare la mappa, rotella per lo zoom.</p>';
  html += `<div class="row"><button id="mBack">Torna al gioco</button><button id="mRad">${showRad ? 'Nascondi' : 'Mostra'} ricaduta stimata</button>${rifBtn('mRif')}${goalClear()}</div>${legend()}<p class="k" style="margin-top:12px">${st.maps?.stradale ? 'Hai l\'atlante stradale: vedi tutto il Nord Italia.' : 'Senza una carta non sai dare un nome ai luoghi: ricordi a grandi linee solo i dintorni di casa.'}</p><p class="k">Cerchi tratteggiati azzurri: il raggio dell'impulso elettromagnetico, 40 km dai punti colpiti. Dentro, auto ed elettronica sono bruciate.</p><p class="k">Mappa reale: ESA WorldCover 2021 e Copernicus DEM, in cache.</p>`;
  sideHtml(html);
  if ($('mRif')) $('mRif').onclick = () => { backToLocal(); openRifugi(); };
  $('mBack').onclick = backToLocal; $('mRad').onclick = () => { showRad = !showRad; updateMainSide(); };
  if ($('mIn')) $('mIn').onclick = openSubMap;
  if ($('mGoal')) $('mGoal').onclick = () => { const i2 = bigHexInfo(s[0], s[1]); setGoal(i2.cx, i2.cy, namesAt(i2.cx, i2.cy) && i2.town ? i2.town : 'Esagono ' + s[0] + ',' + s[1]); updateMainSide(); };
  if ($('gClear')) $('gClear').onclick = () => { st.goal = null; updateMainSide(); };
  if ($('mGo')) $('mGo').onclick = () => {
    const sub = subHexes(s[0], s[1]);
    const target = sub.list.filter(h => Math.hypot(h.cx - sub.cx, h.cy - sub.cy) < 9).sort((a, b) => b.built - a.built)[0] || { cx: sub.cx, cy: sub.cy };
    travelTo(target.cx, target.cy, openSubMap);
  };
}
// ================= LA GUIDA AI RIFUGI =================
// La mappa di tutti i rifugi e i bivacchi veri della Lombardia, in ordine di comodità da dove sei adesso (rifugi.js)
const knowHuts = () => !!st.maps?.rifugi;
let rifUi = { ord: 'comodi', tipo: 'tutti', sel: null }, rifCache = null;
function rifValuta() { // si rifà solo se ti sei spostato o è passata un'ora
  const [kx, ky] = km(), k = [kx.toFixed(1), ky.toFixed(1), st.t / 60 | 0, Math.round(loadSlow() * 20), has('ciaspole')].join();
  if (rifCache?.k !== k) rifCache = { k, list: RIFUGI.map(r => valuta(r, [kx, ky], travelCost, decay(hoursSinceBlast()))) };
  return rifCache.list;
}
const rifBest = () => rifValuta().reduce((a, b) => b.score < a.score ? b : a);
function rifGoal(r) { st.route = []; st.goal = { x: r.x, y: r.y, n: r.n, rif: r.id }; gev('rifGoal'); save(); log(`Obiettivo: ${r.n}, ${fmtDist(Math.hypot(r.x - gx(), r.y - gy()))} verso ${dirOf(r.x - gx(), r.y - gy())}. Segui la freccia.`, '#e8d27a'); }
const rifBtn = id => has('guida_rifugi') ? `<button id="${id}">Guida ai rifugi</button>` : '';
function openRifugi() {
  if (!has('guida_rifugi')) return log('Non hai una guida ai rifugi. Si trova nei cassetti, negli uffici postali, nei negozi di sport e nelle auto.');
  gev('rifugi');
  const all = rifValuta(), byR = new Map(all.map(v => [v.r, v])), CW = 620, CH = 540, me = km();
  const pool = () => all.filter(v => rifUi.tipo === 'tutti' || (rifUi.tipo === 'bivacchi') === v.r.biv).sort(ORDINI[rifUi.ord][1]);
  let L2 = pool(), view2 = null; const top = () => L2.slice(0, 5).map(v => v.r);
  const near = () => inquadra([me, ...top().map(r => [r.kx, r.ky])], CW, CH, 60), whole = () => inquadra([[LOMBARDIA[0], LOMBARDIA[1]], [LOMBARDIA[2], LOMBARDIA[3]]], CW, CH, 14);
  if (rifUi.sel && !byR.has(rifUi.sel)) rifUi.sel = null;
  const fmtKm = v => fmtDist(v.d * 1000), ore = h => h < 10 ? fmtH(h) : Math.round(h) + ' h';
  const warn = v => [v.lake && 'acqua sulla linea d\'aria: da aggirare o in barca', v.rad && (v.rad > 1 ? 'ricaduta alta' : 'ricaduta media'), v.destr && 'zona colpita'].filter(Boolean);
  const porta = r => r.lock === true ? 'chiuso a chiave' : r.lock === false ? 'sempre aperto' : 'può essere chiuso';
  const html = `<div class="rifg"><div><canvas id="rfMap"></canvas>
      <div class="row"><button id="rfNear">Vicino a me</button><button id="rfAll">Tutta la Lombardia</button><button id="rfIn" aria-label="Ingrandisci">+</button><button id="rfOut" aria-label="Riduci">−</button></div>
      <p class="need">Casette rosse: rifugi · botti arancioni: bivacchi · cerchi verdi: i primi cinque dell'elenco. Trascina per spostarti, rotella per lo zoom, clic su un simbolo per sceglierlo. Dati © OpenStreetMap.</p></div>
    <div class="rfr"><div class="row">${Object.entries(ORDINI).map(([k, [n]]) => `<button data-ord="${k}">${n}</button>`).join('')}</div>
      <div class="row">${[['tutti', 'Tutti'], ['rifugi', 'Rifugi'], ['bivacchi', 'Bivacchi']].map(([k, n]) => `<button data-tipo="${k}">${n}</button>`).join('')}</div>
      <div id="rfSel"></div><div class="list" id="rfList"></div></div></div>`;
  openModal('Guida ai rifugi della Lombardia', html, b => {
    b.closest('.mbox').classList.add('wide');
    const cv2 = b.querySelector('#rfMap'), k = Math.min(2, devicePixelRatio || 1); cv2.width = CW * k; cv2.height = CH * k; const c = cv2.getContext('2d');
    const draw = () => { c.setTransform(k, 0, 0, k, 0, 0); disegnaGuida(c, CW, CH, view2, { me, list: L2.map(v => v.r), top: top(), sel: rifUi.sel, goal: st.goal?.rif && rifById(st.goal.rif), bmp: mainBitmap() }); };
    const facts = v => `${ore(v.h)} a piedi · ${fmtKm(v)} verso ${dirOf(v.r.kx - me[0], v.r.ky - me[1])} · ${v.z} m`;
    const side = () => {
      b.querySelectorAll('[data-ord]').forEach(x => x.classList.toggle('pri', x.dataset.ord === rifUi.ord)); b.querySelectorAll('[data-tipo]').forEach(x => x.classList.toggle('pri', x.dataset.tipo === rifUi.tipo));
      const r = rifUi.sel, v = r && byR.get(r), cur = r && st.goal?.rif === r.id;
      b.querySelector('#rfSel').innerHTML = v ? `<div class="rfs"><h4>${esc(r.n)}</h4><p>${r.biv ? 'Bivacco' : 'Rifugio'} a ${v.z} m, ${porta(r)}${r.beds ? `, ${r.beds} posti letto` : ''}${r.fire ? ', camino o stufa' : ''}${r.water ? ', acqua potabile' : ''}.${st.rifugi?.[r.id] ? ' <strong>Ci sei già stato.</strong>' : ''}</p>
        <p>${fmtKm(v)} verso ${dirOf(r.kx - me[0], r.ky - me[1])}, circa <strong>${ore(v.h)}</strong> a piedi, +${Math.round(v.up / 10) * 10} / −${Math.round(v.down / 10) * 10} m. Percorso ${DIFFICOLTA[v.diff]}${v.snow ? ', c\'è neve' : ''}.</p>${warn(v).length ? `<p class="rfw">Attenzione: ${warn(v).join(', ')}.</p>` : ''}
        <div class="row"><button class="pri" id="rfGo" ${cur ? 'disabled' : ''}>${cur ? 'È il tuo obiettivo' : 'Segna come obiettivo'}</button></div></div>` : '<p class="need">Scegli un rifugio dall\'elenco o dalla mappa. I tempi sono stimati in linea d\'aria, con le salite, la neve e il peso che porti adesso.</p>';
      const go = b.querySelector('#rfGo'); if (go) go.onclick = () => { rifGoal(r); side(); draw(); };
      b.querySelector('#rfList').innerHTML = L2.slice(0, 40).map((v, i) => `<button class="rfi${v.r === r ? ' on' : ''}" data-rf="${i}"><b>${i + 1}</b><span>${esc(v.r.n)}<small>${facts(v)} · ${DIFFICOLTA[v.diff]} · ${porta(v.r)}${warn(v).length ? ` · <em>${warn(v)[0]}</em>` : ''}</small></span></button>`).join('') + (L2.length > 40 ? `<p class="need">Altri ${L2.length - 40} sulla mappa.</p>` : '');
      b.querySelectorAll('[data-rf]').forEach(x => x.onclick = () => pick(L2[+x.dataset.rf].r));
    };
    const pick = r => { rifUi.sel = r; const x = (r.kx - view2.cx) * view2.sc, y = (r.ky - view2.cy) * view2.sc; if (Math.abs(x) > CW / 2 - 40 || Math.abs(y) > CH / 2 - 40) view2 = inquadra([me, [r.kx, r.ky]], CW, CH, 70); const s0 = b.querySelector('#rfList').scrollTop; side(); b.querySelector('#rfList').scrollTop = s0; draw(); };
    const redo = () => { L2 = pool(); view2 = near(); side(); b.querySelector('#rfList').scrollTop = 0; draw(); };
    const at = e => { const q = cv2.getBoundingClientRect(); return [(e.clientX - q.left) * CW / q.width, (e.clientY - q.top) * CH / q.height]; };
    const zoomTo = (f, px = CW / 2, py = CH / 2) => { const s = Math.max(1.5, Math.min(40, view2.sc * f)), wx = (px - CW / 2) / view2.sc + view2.cx, wy = (py - CH / 2) / view2.sc + view2.cy; view2 = { sc: s, cx: wx - (px - CW / 2) / s, cy: wy - (py - CH / 2) / s }; draw(); };
    b.querySelectorAll('[data-ord]').forEach(x => x.onclick = () => { rifUi.ord = x.dataset.ord; redo(); });
    b.querySelectorAll('[data-tipo]').forEach(x => x.onclick = () => { rifUi.tipo = x.dataset.tipo; redo(); });
    b.querySelector('#rfNear').onclick = () => { view2 = near(); draw(); }; b.querySelector('#rfAll').onclick = () => { view2 = whole(); draw(); };
    b.querySelector('#rfIn').onclick = () => zoomTo(1.5); b.querySelector('#rfOut').onclick = () => zoomTo(1 / 1.5);
    cv2.addEventListener('wheel', e => { e.preventDefault(); zoomTo(e.deltaY < 0 ? 1.2 : 1 / 1.2, ...at(e)); }, { passive: false });
    let drag = null;
    cv2.onpointerdown = e => { drag = { p: at(e), v: view2, moved: false }; cv2.setPointerCapture(e.pointerId); };
    cv2.onpointermove = e => { const p = at(e); if (!drag) { cv2.style.cursor = rifugioSotto(L2.map(v => v.r), CW, CH, view2, ...p) ? 'pointer' : 'grab'; return; }
      const dx = p[0] - drag.p[0], dy = p[1] - drag.p[1]; if (!drag.moved && Math.hypot(dx, dy) < 5) return; drag.moved = true; view2 = { ...drag.v, cx: drag.v.cx - dx / drag.v.sc, cy: drag.v.cy - dy / drag.v.sc }; draw(); };
    cv2.onpointerup = e => { const d = drag; drag = null; if (d && !d.moved) { const r = rifugioSotto(L2.map(v => v.r), CW, CH, view2, ...at(e)); if (r) pick(r); } };
    cv2.onpointercancel = () => { drag = null; };
    redo(); if (rifUi.sel) pick(rifUi.sel);
  });
}
// la prima volta che arrivi a un rifugio vero
let rifT = 0;
function rifStep(dt) {
  if ((rifT += dt) < 1 || modalOpen || view !== 'local') return; rifT = 0;
  const lx = Math.floor(gx() / L), ly = Math.floor(gy() / L);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const r = rifAtLot(lx + i, ly + j); if (!r || st.rifugi?.[r.id] || Math.hypot(r.x - gx(), r.y - gy()) > 40) continue;
    (st.rifugi ||= {})[r.id] = st.t; gev('rifugio'); sting('discover'); save();
    log(`${r.n}, ${quota(r)} m. ${r.biv ? 'Un bivacco: quattro pareti, qualche branda, e nessuno che venga a cercarti.' : 'Muri di pietra, una stufa, delle cuccette: qui si può passare l\'inverno.'}`, '#8fb36a'); }
}
// tempo di cammino lungo la linea d'aria, con la funzione di Tobler sulla quota reale e la neve
function travelCost(kx, ky, tkx, tky) {
  const dist = Math.hypot(tkx - kx, tky - ky), n = Math.max(8, Math.min(200, Math.ceil(dist / 0.1)));
  let hrs = 0, up = 0, down = 0, z0 = elevAt(kx, ky);
  const snowK = has('ciaspole') ? 0.85 : 0.6, slow = loadSlow();
  for (let i = 1; i <= n; i++) {
    const f = i / n, z = elevAt(kx + (tkx - kx) * f, ky + (tky - ky) * f), d = dist / n, dz = z - z0;
    const S = dz / (d * 1000), v = Math.max(0.5, PACE_KMH * Math.exp(-3.5 * Math.abs(S + 0.05)) / Math.exp(-0.175)) * 0.9; // 7 km/h in piano su strada, in media 6,3 tra strade, campi e sentieri
    hrs += d / (v * (z > snowLine - 200 ? snowK : 1) * slow);
    if (dz > 0) up += dz; else down -= dz; z0 = z;
  }
  return { h: Math.max(hrs, dist / (PACE_KMH * 0.9)), up, down };
}
function travelTo(tkx, tky, after) {
  if (st.boat || st.below) { backToLocal(); return log('Sei in barca: prima torna a riva e scendi.'); }
  if (st.su) scendi(true);
  st.drag = null;
  clearNpcs(); cpById.forEach(c => { c.spawned = false; }); path = null; action = null;
  const [kx, ky] = km(), dist = Math.hypot(tkx - kx, tky - ky), tc = travelCost(kx, ky, tkx, tky), [tq, tr] = pixToHex(tkx, tky, SUB), blind = subKnow(tq, tr, tkx, tky) === 0, mins = Math.round(tc.h * 60 * (blind ? 1.3 : 1));
  st.energy = Math.max(0, st.energy - tc.up / 1000 * 22);
  const d0 = st.dose;
  const pathEnv = f => {
    const x = kx + (tkx - kx) * f, y = ky + (tky - ky) * f;
    return { b: null, heat: 0, destr: 0, rate: radBaseAt(x, y) * decay(hoursSinceBlast()) * (1 - protGear()) * (st.t < st.iodUntil ? .5 : 1) };
  };
  passTime(mins, 0, pathEnv);
  const [sx, sy] = findSpot(Math.round(tkx / TILE), Math.round(tky / TILE));
  st.x = sx + 0.5; st.y = sy + 0.5;
  const [nq, nr] = pixToHex(tkx, tky, BIG); st.visited[key(nq, nr)] = 1;
  log(`Hai camminato per ${(mins / 60).toFixed(1)} ore${tc.up > 150 ? `, salendo ${Math.round(tc.up / 10) * 10} m` : ''}${st.dose - d0 > 1 ? ` e assorbito ${Math.round(st.dose - d0)} mSv` : ''}.`);
  save();
  if (st.hp <= 0) return die();
  after && after();
}

// ================= COME RAGIONANO GLI UOMINI =================
// Sbandati, predoni, razziatori e delinquenti pesano le forze (cervello.js) e scelgono: scappano, si arrendono, indietreggiano,
// trattano, implorano, ti scippano, ti accerchiano, sparano da lontano. Il gruppo decide insieme e ci ripensa se qualcosa cambia.
const uomo = n => n.type === 'bandito' || n.type === 'civile' && n.person?.kind === 'delinquente';
const ceduto = n => PIANI.has(n.state) && n.state !== 'tratta'; // non ce l'ha più con te
const compagni = n => npcs.filter(m => m.hp > 0 && m.group === n.group && uomo(m) && !ceduto(m) && !(m.held > 0));
function tuVisto() { // quello che vedono di te
  const w = wielded(), gun = rangedOf(w), d = dogNpc();
  return { hp: st.hp, arma: gun ? QUIET.has(w) ? 'tiro' : 'fuoco' : w === 'pugni' ? 'pugni' : 'lama', dmg: wInfo(w).dmg, mira: !!aim, armor: armor(),
    pet: d && !d.tied && d.hp > d.max * .25 && Math.hypot(d.x - st.x, d.y - st.y) < 12 ? { type: d.type, lvl: petLvl(), forza: petForza() } : null };
}
function menteDi(n) { // la testa del gruppo, una per tutti
  const g = npcs.filter(m => m.group === n.group && uomo(m)), M = g.find(m => m.mente)?.mente || { indole: indoleDi(n.tier || 0), n0: g.length, sig: '', piano: '', att: 0 };
  for (const m of g) m.mente = M; return M;
}
function pauraDi(n, L2 = compagni(n)) {
  const M = menteDi(n); for (const m of L2) armFoe(m);
  return paura(forzaTua(tuVisto()), forzaLoro(L2.map(m => ({ hp: m.hp, max: m.max, tier: m.tier, gun: m.gun }))), { indole: M.indole, persi: Math.max(0, M.n0 - L2.length), spari: L2.some(m => m.shotAt) });
}
// la strada fino alla porta, senza passarti accanto. Se non c'è, è all'angolo
function viaRoute(n) {
  const sx = Math.floor(n.x), sy = Math.floor(n.y), same = isPocket(st.x), prev = new Map([[sx + ',' + sy, null]]), q = [[sx, sy]];
  const d0 = Math.hypot(n.x - st.x, n.y - st.y), R0 = Math.min(1.7, d0 - .3);
  const ok = (x, y) => { const o = tileAt(x, y, st.mods).o; return (o === O.USCITA || o === O.DOOR || walkable(x, y)) && !(same && Math.hypot(x + .5 - st.x, y + .5 - st.y) < R0); };
  for (let i = 0; i < q.length && i < 6000; i++) { const [x, y] = q[i];
    if (tileAt(x, y, st.mods).o === O.USCITA) { const out = []; let k = x + ',' + y; while (k) { const [a, c] = k.split(',').map(Number); out.unshift([a + .5, c + .5]); k = prev.get(k); } return out.length > 1 ? out.slice(1) : out; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (prev.has(k) || !ok(x + dx, y + dy)) continue; prev.set(k, x + ',' + y); q.push([x + dx, y + dy]); } }
  return null;
}
function setVia(n, passo) { n.state = 'via'; n.passo = passo ? 1 : 0; n.via = null; n.viaT = 0; n.viaA = 0; n.viaD = n.viaK = n.viaB = undefined; n.fianco = 0; n.spara = n.scippo = n.esita = false; n.hunt = null; n.shotAt = false; }
function setResa(n) { n.state = 'resa'; n.resaT = 40; n.fianco = 0; n.spara = n.scippo = n.esita = false; n.shotAt = false; }
function viaOut(n) { // ha passato la porta: è fuori
  const b = buildingAt(Math.floor(n.x), Math.floor(n.y), st.mods); if (!b?.out) { n.sheltered = true; return; }
  [n.x, n.y] = outSpot(b.out); n.viaT = 0; n.viaA = 0; n.home = null; if (n.person) { n.person.gone = true; n.bldKey = null; }
  const last = !npcs.some(m => m !== n && m.hp > 0 && m.group === n.group && isPocket(m.x)), raid = n.raid; n.raid = 0;
  if (last) { sfxDoor(false); if (isPocket(st.x)) log('La porta sbatte. Passi di corsa che si allontanano: se ne sono andati.', '#8fb36a');
    // una banda umiliata ogni tanto torna, più numerosa
    if (raid && n.tier >= 2 && Math.random() < .3) st.torna = { k: b.x0 + ',' + b.y0, t: st.t + (20 + Math.random() * 14) * 60, n: Math.min(5, n.mente.n0 + 1) }; }
}
function onAngolo(n) { // voleva andarsene, ma gli chiudi la strada
  if (hiddenFrom(n) || Math.hypot(n.x - st.x, n.y - st.y) > 7 || !lineOfSight(n.x, n.y, st.x, st.y, st.mods)) return; // non lo vedi: resta nascosto finché la strada non si libera
  const M = menteDi(n), t = tuVisto(), s = pauraDi(n, [n]);
  if (scegli({ s: Math.max(1.6, s), angolo: true, arma: t.arma }) === 'resa') { setResa(n); if (saidOnce('ang' + n.id)) log(`${ndef(n).n} non ha più dove scappare: butta a terra quello che ha in mano e alza le mani. «Mi arrendo!»`, '#8fb36a'); }
  else { n.state = 'chase'; n.lost = 0; n.lx = st.x; n.ly = st.y; M.piano = 'attacca'; M.sig = firma(n, t); if (saidOnce('angA' + n.id)) log('Gli hai chiuso l\'unica via d\'uscita: con le spalle al muro ti si butta addosso.', '#d04a3a'); }
}
const firma = (n, t = tuVisto()) => [t.arma, t.mira, t.pet?.type, t.hp < 35, compagni(n).length, npcs.some(m => m.group === n.group && m.shotAt)].join();
function mindStep(dt) {
  const seen = new Set();
  for (const n of [...npcs]) {
    if (combat || modalOpen) return;
    if (n.held > 0) continue; // preso in una trappola: non decide più niente
    if (n.hp <= 0 || !uomo(n) || !(n.state === 'chase' || PIANI.has(n.state) && n.state !== 'via')) continue;
    const dist = Math.hypot(n.x - st.x, n.y - st.y), via = dist > 16 || !!st.su || hiddenFrom(n), vede = !via && lineOfSight(n.x, n.y, st.x, st.y, st.mods) && (dist < (inSmoke() ? 2 : 5) || dist < ndef(n).sight * visibility(n));
    if (n.state === 'resa' && ((n.resaT -= dt) <= 0 || via)) { if (!via && isPocket(n.x) && !viaRoute(n)) { n.resaT = 3; continue; } setVia(n, 1); if (!via) log(`${ndef(n).n} si allontana piano, le mani ancora in vista.`, '#8fb36a'); continue; }
    if (n.state === 'tratta') { if ((n.pianoT -= dt) <= 0 || via) { if (via) setVia(n, 1); else trattaFine(n, 'no'); continue; }
      if (vede && dist < 7 && !n.mente.detto) { n.mente.detto = 1; trattaPanel(n); return; } }
    if (!vede || seen.has(n.group)) continue; seen.add(n.group);
    const M = menteDi(n), sig = firma(n);
    if (sig === M.sig) { if (!M.piano) M.sig = ''; continue; }
    if (n.state === 'chase' && !M.piano && dist > 2.4 && (M.att += dt) < .7) { for (const m of compagni(n)) m.esita = true; continue; } // un attimo per capire chi hanno davanti
    decidi(n, dist, sig);
  }
}
function decidi(n, dist, sig = firma(n)) {
  const M = menteDi(n), t = tuVisto(), L2 = compagni(n), arresi = npcs.filter(m => m.hp > 0 && m.group === n.group && m.state === 'resa'), who = L2.length ? L2 : arresi; M.sig = sig;
  for (const m of L2) m.esita = false;
  if (!who.length) return M.piano;
  const s = pauraDi(n, who);
  if (n.state === 'resa' || n.state === 'arretra') { // ci ripensano solo se non fai più paura
    if (s >= .9) { if (n.state === 'arretra' && s >= 1.6) for (const m of npcs) if (m.group === n.group && m.state === 'arretra') setVia(m); return M.piano; }
    for (const m of npcs) if (m.hp > 0 && m.group === n.group && (m.state === 'resa' || m.state === 'arretra')) { m.state = 'chase'; m.lost = 0; m.lx = st.x; m.ly = st.y; }
    M.piano = 'attacca'; log(`${ndef(n).n} ti guarda le mani. «Adesso non fai più tanta paura...» Ci ha ripensato.`, '#d04a3a'); return M.piano;
  }
  { const b = bandaDi(n); if (b?.modo === 'pedaggio' && !n.raid && !BS(b.id).ostile && !M.trattato && s < 1.6) return applica(n, L2, 'tratta', t); } // la strada è loro: si paga
  const c = { s, n: L2.length, tier: n.tier || 0, indole: M.indole, dist, angolo: isPocket(n.x) && !viaRoute(n), arma: t.arma, gun: L2.some(m => m.gun), trattato: !!M.trattato };
  return applica(n, L2, scegli(c), t);
}
const DICE = { // cosa si vede e si sente quando decidono. [da solo, in gruppo]
  fuga: { fuoco: ['«È armato!» Si gira e scappa.', '«Ha un fucile! Via, via, via!» Scappano spingendosi l\'un l\'altro.'], pet: ['Guarda l\'animale che ringhia, poi te. Scappa.', '«Hai visto che bestia? Io me ne vado!» Scappano.'], x: ['Ti squadra, capisce che gli va male e scappa.', 'Si guardano un istante. «Non ne vale la pena. Via!»'] },
  arretra: { x: ['«Calma. Calma... me ne vado.» Indietreggia con le mani bene in vista, senza darti le spalle.', '«Calma, amico. Ce ne andiamo.» Indietreggiano senza toglierti gli occhi di dosso.'] },
  resa: { x: ['Fa cadere quello che ha in mano. «Non sparare! Mi arrendo!»', 'Il più vicino alza le mani: «Non sparare!» Gli altri scappano.'] },
  tratta: { x: ['Si ferma a qualche metro. «Aspetta. Parliamone.»', 'Si fermano a qualche metro. Uno fa un passo avanti: «Parliamone.»'] },
  supplica: { x: ['Abbassa il bastone. Gli tremano le mani. «Ti prego... non mangio da tre giorni.»', 'Si fermano. «Non vogliamo farti male... abbiamo solo fame.»'] },
  scippo: { x: ['Ti fissa lo zaino, non te. Sta per scattare.', ''] },
  accerchia: { x: ['', 'Uno indica a sinistra, l\'altro a destra: si allargano per prenderti in mezzo.'] },
  spara: { x: ['Si ferma, si mette di lato e alza un\'arma da fuoco.', 'Uno resta indietro e alza un\'arma da fuoco: gli altri gli lasciano libera la linea di tiro.'] },
};
function applica(n, L2, piano, t = tuVisto()) {
  const M = menteDi(n), prima = M.piano; M.piano = piano;
  const set = f => { for (const m of L2) f(m); }, near = [...L2].sort((a, b) => Math.hypot(a.x - st.x, a.y - st.y) - Math.hypot(b.x - st.x, b.y - st.y));
  if (piano === 'fuga') set(m => setVia(m));
  else if (piano === 'resa') { const ang = isPocket(n.x) && !viaRoute(n); near.forEach((m, i) => i === 0 || ang ? setResa(m) : setVia(m)); }
  else if (piano === 'arretra') set(m => { setVia(m); m.state = 'arretra'; m.pianoT = 4; });
  else if (piano === 'tratta' || piano === 'supplica') { M.trattato = 1; M.detto = 0; M.supplica = piano === 'supplica'; set(m => { m.state = 'tratta'; m.pianoT = 25; m.fianco = 0; m.spara = false; }); }
  else set(m => { m.state = 'chase'; m.lost = 0; m.lx = st.x; m.ly = st.y; m.fianco = 0; m.spara = false; m.scippo = piano === 'scippo'; });
  if (piano === 'accerchia' || piano === 'spara') near.forEach((m, i) => { if (m.gun) m.spara = true; else if (i) m.fianco = i % 2 ? 1 : -1; });
  if (piano !== prima && DICE[piano]) { const D = DICE[piano], txt = (piano === 'fuga' && (t.arma === 'fuoco' ? D.fuoco : t.pet && D.pet) || D.x)[L2.length > 1 ? 1 : 0]; if (txt) log(txt, ['fuga', 'arretra', 'resa'].includes(piano) ? '#8fb36a' : ['tratta', 'supplica'].includes(piano) ? '#e8d27a' : '#d04a3a'); }
  return piano;
}
// ti è arrivato addosso prima di aver deciso, o per strapparti qualcosa: true se non si combatte
function mindContact(n) {
  if (!uomo(n)) return false;
  if (!menteDi(n).piano) decidi(n, Math.hypot(n.x - st.x, n.y - st.y));
  if (PIANI.has(n.state)) return true;
  if (!n.scippo) return false;
  const pool = Object.keys(st.inv).filter(k => ['cibo', 'acqua'].includes(ITEMS[k]?.cat) || k === 'sigarette'); if (!pool.length) { n.scippo = false; return false; }
  const k = pool[Math.random() * pool.length | 0], q = Math.max(1, Math.ceil(st.inv[k] / 2)); add(k, -q); n.refurtiva = [k, q]; setVia(n); n.mente.piano = 'fuga'; n.swingT = performance.now();
  log(`Ti dà uno spintone, ti strappa ${ITEMS[k].n.toLowerCase()}${q > 1 ? ' ×' + q : ''} e scappa. Se lo fermi, te lo riprendi.`, '#d04a3a'); return true;
}
function rendi(n) { if (!n.refurtiva) return; const [k, q] = n.refurtiva; n.refurtiva = null; dropAt(n.x, n.y, k, q); }
// ---------- trattare ----------
const cibarie = () => Object.keys(st.inv).filter(k => ['cibo', 'acqua'].includes(ITEMS[k]?.cat));
function trattaPanel(n) {
  const M = menteDi(n), L2 = compagni(n), solo = L2.length === 1, t = tuVisto(), sup = M.supplica, ped = !sup && bandaDi(n)?.modo === 'pedaggio' && bandaDi(n), food = cibarie(), q = food.reduce((a, k) => a + Math.ceil(st.inv[k] / (sup ? 6 : 3)), 0);
  const gun = L2.some(m => m.gun), row = (id, a, b, dis) => `<div class="it"><div>${a}<small>${b}</small></div><div class="row"><button data-t="${id}" ${dis ? 'disabled' : ''}>${{ dai: 'Dai', minaccia: 'Minaccia', no: 'Rifiuta', att: 'Attacca' }[id]}</button></div></div>`;
  const chi = solo ? `${ndef(n).n}, da solo` : `Sono in ${['', '', 'due', 'tre', 'quattro', 'cinque'][L2.length] || L2.length}`;
  openModal(sup ? 'Hanno fame' : ped ? `Il pedaggio: ${ped.n}` : 'Vogliono trattare', `<p>${chi}, a pochi metri da te. ${ped ? 'Al braccio, una striscia di stoffa dello stesso colore del segno sull\'asfalto. «Questa strada adesso è nostra. Un terzo di quello che hai da mangiare e da bere, e per tre giorni nessuno ti tocca.»' : sup ? `«Ti prego. Qualcosa da mangiare, qualsiasi cosa, e ${solo ? 'me ne vado' : 'ce ne andiamo'}.»` : `«Facciamo così: tu ci lasci un po\' di roba da mangiare e nessuno si fa male.»`}</p>
    <p class="k">${gun ? 'Uno di loro ha un\'arma da fuoco.' : 'Non vedi armi da fuoco.'} ${t.arma === 'pugni' ? 'Tu sei a mani nude.' : `${solo ? 'Guarda' : 'Guardano'} l\'arma che hai in mano: ${wInfo(wielded()).n.toLowerCase()}.`}${t.pet ? ` ${esc(st.dog?.name || 'Il cane')} ringhia.` : ''}</p>
    <div class="list">${row('dai', sup ? 'Dai qualcosa da mangiare' : 'Dai un terzo di cibo e acqua', q ? `Consegni ${q} ${q === 1 ? 'pezzo' : 'pezzi'}.${sup ? ' Aiutare si sa in giro.' : ''}` : 'Non hai niente da dare.', !q)}
    ${row('minaccia', t.pet ? 'Mostra l\'arma e lascia ringhiare il cane' : 'Mostra che fai sul serio', t.arma === 'pugni' && !t.pet ? 'A mani nude è un bluff.' : 'Più sei armato e meno sono loro, più funziona.')}
    ${row('no', 'Di\' di no', sup ? 'Probabilmente se ne andranno.' : 'Potrebbero andarsene, o provarci lo stesso.')}
    ${row('att', 'Attacca per primo', 'Hai l\'iniziativa.')}</div>`, b => b.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { closeModal(); trattaFine(n, x.dataset.t); }));
}
function trattaFine(n, a) {
  const M = menteDi(n), L2 = compagni(n), t = tuVisto(), s = pauraDi(n, L2), sup = M.supplica, solo = L2.length === 1; if (!L2.length) return;
  const via = passo => { M.piano = 'fuga'; for (const m of L2) setVia(m, passo); }, batti = () => applica(n, L2, scegli({ s: Math.min(s, .6), n: L2.length, tier: n.tier || 0, indole: M.indole, dist: 5, arma: t.arma, gun: L2.some(m => m.gun), trattato: true }));
  M.sig = firma(n);
  if (a === 'att') return startCombat(n, 'player');
  if (a === 'dai') {
    let q = 0; for (const k of cibarie()) { const v = Math.ceil(st.inv[k] / (sup ? 6 : 3)); add(k, -v); q += v; }
    if (sup) { st.rep = (st.rep || 0) + 1; via(1); return log(`${solo ? 'Prende' : 'Prendono'} il cibo con tutte e due le mani. «Grazie. Dio ti benedica.» ${solo ? 'Se ne va' : 'Se ne vanno'} mangiando.`, '#8fb36a'); }
    const ped = bandaDi(n); if (ped?.modo === 'pedaggio') { BS(ped.id).pass = st.t + 3 * 1440; for (const m of npcs) if (m.banda === ped.id) m.pass = 1; via(1); return log(`Consegni ${q} pezzi. Ti legano al polso una striscia di stoffa. «Falla vedere, e passi.» Per tre giorni questa banda ti lascia in pace: ${ped.n}.`, '#e8d27a'); }
    if (M.indole === 'spavaldo' && s < .6 && Math.random() < .35) { batti(); return log('Prendono la roba, si guardano e sorridono. «E adesso il resto.»', '#d04a3a'); }
    via(1); return log(`Consegni ${q} pezzi. «Visto? Tra persone ragionevoli...» ${solo ? 'Se ne va' : 'Se ne vanno'}.`, '#e8d27a');
  }
  const p = a === 'minaccia' ? Math.max(.08, Math.min(.92, .2 + (s - .5) * .7)) : sup ? .85 : Math.max(.05, Math.min(.8, (s - .5) * .6));
  if (Math.random() < p) { via(a !== 'minaccia'); return log(sup ? `${solo ? 'Abbassa' : 'Abbassano'} la testa e ${solo ? 'se ne va' : 'se ne vanno'}.` : a === 'minaccia' ? `«Va bene, va bene!» ${solo ? 'Se la dà' : 'Se la danno'} a gambe.` : `Sputa per terra. «Non ne vale la pena.» ${solo ? 'Se ne va' : 'Se ne vanno'}.`, '#8fb36a'); }
  log(sup ? '«Allora me lo prendo!»' : a === 'minaccia' ? '«Secondo me non hai il coraggio.»' : '«Risposta sbagliata.»', '#d04a3a'); batti();
}
// ---------- chi si è arreso ----------
function resaPanel(n) {
  if (hiddenFrom(n) || !lineOfSight(st.x, st.y, n.x, n.y, st.mods) || Math.hypot(n.x - st.x, n.y - st.y) > 8) return log('È troppo lontano: avvicinati.');
  const row = (id, a, b, l, dis) => `<div class="it"><div>${a}<small>${b}</small></div><div class="row"><button data-r="${id}" ${dis ? 'disabled' : ''}>${l}</button></div></div>`;
  openModal('Si è arreso', `<p>${ndef(n).n}, in ginocchio, le mani dietro la testa. ${n.hp < n.max * .5 ? 'Perde sangue. ' : ''}«Non ho più niente contro di te. Lasciami andare.»</p><div class="list">
    ${row('roba', 'Fagli svuotare le tasche', n.vuoto ? 'Non ha più niente.' : 'Mette tutto a terra, davanti a sé.', 'Svuota', n.vuoto)}
    ${row('info', 'Chiedigli cosa sa', n.chiesto ? 'Ti ha già detto tutto.' : 'Di altre bande, di posti pericolosi, di cosa succede in giro.', 'Chiedi', n.chiesto)}
    ${row('via', 'Lascialo andare', 'Se ne va e non torna.', 'Lascia')}
    ${row('att', 'Attaccalo', 'È disarmato. La voce girerà.', 'Attacca')}</div>`, b => b.querySelectorAll('[data-r]').forEach(x => x.onclick = () => {
    const a = x.dataset.r; closeModal(); if (n.hp <= 0 || !npcs.includes(n)) return; n.resaT = 40;
    if (a === 'roba') { n.vuoto = 1; rendi(n); let q = 0; const L2 = n.person ? Object.entries(n.person.inv || {}) : DROPS[n.type].filter(([, p]) => Math.random() < p).map(([id, , a, c]) => [id, a + Math.floor(Math.random() * (c - a + 1))]);
      for (const [id, v] of L2) if (v > 0) { dropAt(n.x, n.y, id, v); q++; } if (n.person) n.person.inv = {}; passTime(1); return log(q ? 'Si svuota le tasche: la sua roba è a terra.' : 'Rovescia le tasche: vuote.', '#8fb36a'); }
    if (a === 'info') { n.chiesto = 1; passTime(3); const bt = bandaVoce(); if (bt) { diaryAdd('notizia', bt, `${ndef(n).n}, dopo essersi arreso`); return log(`«${bt}» (È nel diario e sulle mappe.)`, '#e8d27a'); } st.newsHeard = st.newsHeard || []; const free = freeNews(); if (!free.length) return log('«Non so altro, te lo giuro.»');
      const i = free[Math.random() * free.length | 0]; st.newsHeard.push(i); diaryAdd('notizia', NEWS[i], `${ndef(n).n}, dopo essersi arreso`); return log(`«${NEWS[i]}» (È nel diario, J.)`, '#e8d27a'); }
    if (a === 'via') { molla(n); setVia(n); return log('«Grazie... grazie.» Si alza e corre via senza voltarsi.', '#8fb36a'); }
    startCombat(n, 'player'); }));
}
// ---------- dalla porta chiusa ----------
function gridaPorta() {
  const s = st.siege; if (!s || s.gridato) return; s.gridato = 1; const t = tuVisto(), d = t.pet; passTime(0);
  if (Math.random() < gridoPorta(s.tier, !!d, t.arma === 'fuoco')) { st.siege = null; return log(`«Sono armato! Il primo che entra è morto!»${d ? ` ${st.dog?.name || 'Il cane'} abbaia furioso.` : ''} Dall'altra parte, silenzio. Poi passi che si allontanano.`, '#8fb36a'); }
  log(s.tier === 3 ? '«Sono armato!» Una risata, fuori. «Anche noi.» E riprendono a colpire.' : '«Sono armato!» Si fermano un momento. «Sta mentendo. Spingi!»', '#d04a3a');
}
// ================= IL COLLASSO =================
// Dal settimo giorno (societa.js): niente più agenti né coprifuoco, pochi presidi dei militari, e bande che si prendono dei territori.
// st.bseed: il seme di questa partita; st.bande: quello che sai e hai fatto con ogni banda { nota, pass, ostile, persi, sciolta }; st.presidi: i presidi
const crollo = () => st.t >= T_CROLLO;
const freeNews = () => NEWS.map((_, i) => i).filter(i => !st.newsHeard.includes(i) && newsOk(i, day()));
const bseed = () => st.bseed ??= 1 + Math.floor(Math.random() * 1e6);
const BS = id => (st.bande ||= {})[id] ||= {};
// ---------- LA MONTAGNA ----------
// salendo la gente si dirada (fauna.js): da VUOTO metri in su niente bande, predoni, posti di blocco né viavai, solo animali e, di rado, qualcuno da solo
const genteA = (x, y) => gente(elevAt(x * TILE, y * TILE)), genteQui = () => genteA(gx(), gy());
const bandaAt = (kx, ky) => elevAt(kx, ky) >= VUOTO ? null : bandaIn(kx, ky, st.t / 1440, bseed(), id => !!st.bande?.[id]?.sciolta);
const bandaQui = () => crollo() ? bandaAt(...km()) : null;
const tierAt = (x, y) => !genteA(x, y) ? 0 : crollo() && bandaAt(x * TILE, y * TILE) ? 3 : banditTier(day());
const tierQui = () => tierAt(gx(), gy());
const passOk = b => !!b && (st.bande?.[b.id]?.pass || 0) > st.t;
const bandeTutte = r => bandeVicine(...km(), r, st.t / 1440, bseed()).filter(b => !st.bande?.[b.id]?.sciolta);
const bandaDi = n => n?.banda ? bandeTutte(40).find(b => b.id === n.banda) || null : null;
const bandeNote = () => crollo() ? bandeTutte(60).filter(b => st.bande?.[b.id]?.nota) : [];
function bandExtra(tier, x, y) { // un gruppo di predoni: se il posto è di una banda, porta i suoi colori
  const T = BANDIT_TIER[tier], b = tier === 3 && bandaAt(x * TILE, y * TILE), o = { tier, ov: T.ov, hp: T.ov.hp, max: T.ov.hp };
  return b ? { ...o, banda: b.id, fascia: b.col, pass: passOk(b) ? 1 : 0 } : o;
}
const bandaDove = b => { const [kx, ky] = km(), d = Math.hypot(b.x - kx, b.y - ky), t = namesAt(b.x, b.y) && nearestTown(b.x, b.y, 3); return `, ${d < raggio(b, st.t / 1440) ? 'proprio qui' : `${fmtDist(d * 1000)} verso ${dirOf(b.x - kx, b.y - ky)}`}${t ? `, dalle parti di ${t}` : ''}`; };
const bandaTxt = (kx, ky) => { const b = crollo() && bandaAt(kx, ky); return b && st.bande?.[b.id]?.nota ? `<p>Territorio di una banda: <strong style="color:${b.col}">${esc(b.n)}</strong></p>` : ''; };
function bandaNota(b) { const B = BS(b.id); if (B.nota) return false; B.nota = 1; return true; }
function bandaVoce() { // qualcuno ti dice dove comanda la banda più vicina che ancora non conosci
  if (!crollo()) return ''; const [kx, ky] = km(), b = bandeTutte(14).filter(b => !st.bande?.[b.id]?.nota).sort((p, q) => Math.hypot(p.x - kx, p.y - ky) - Math.hypot(q.x - kx, q.y - ky))[0]; if (!b) return '';
  bandaNota(b); return `Una banda si è presa una zona${bandaDove(b)}. Il nome lo scrivono sui muri: ${b.n}. ${MODI[b.modo]}`;
}
function bandaOffesa(id) { // hai attaccato i loro: niente più patti
  const B = BS(id); if (B.ostile) return; B.ostile = 1; if (B.pass > st.t) log('Il patto con la banda è rotto. Se lo ricorderanno.', '#d04a3a'); B.pass = 0; for (const m of npcs) if (m.banda === id) m.pass = 0;
}
function bandaPersa(n) { // una banda che perde troppi uomini si sfalda
  if (!n.banda) return; const b = bandaDi(n), B = BS(n.banda); bandaOffesa(n.banda); B.persi = (B.persi || 0) + 1; if (!b || B.persi < b.forza) return;
  B.sciolta = 1; st.inBanda = null; st.rep = (st.rep || 0) + 2; sting('discover'); save();
  log(`Non torneranno: hanno perso troppi uomini e gli altri si sono sparpagliati. Questa banda non esiste più: ${b.n}. La voce gira in fretta.`, '#8fb36a'); diaryAdd('cronaca', `La zona è libera, la banda si è sfaldata: ${b.n}.`, 'lo hai visto con i tuoi occhi');
}
let bandaLogT = -1e9;
function bandaStep() { // entri o esci da un territorio
  if (!crollo() || combat || st.boat) return; const b = bandaQui(), id = b?.id || null; if (id === (st.inBanda || null)) return;
  st.inBanda = id; const nuova = b && bandaNota(b);
  if (nuova) { sting('danger'); log(`Sui muri e sull'asfalto, lo stesso segno dipinto di fresco: da qui in poi comanda una banda, ${b.n}. ${MODI[b.modo]} Il territorio è segnato sulle mappe (M).`, '#d04a3a'); diaryAdd('cronaca', `Qui comanda una banda: ${b.n}. ${MODI[b.modo]}`, 'i segni di vernice sulla strada'); save(); }
  else if (st.t - bandaLogT > 30) log(b ? `Di nuovo i segni di vernice: sei nel territorio di una banda, ${b.n}.${passOk(b) ? ' Hai pagato: ti lasciano passare.' : ''}` : 'I segni di vernice finiscono: qui, per ora, non comanda nessuno.', b && !passOk(b) ? '#d04a3a' : '#e8d27a');
  bandaLogT = st.t;
}
function crolloPanel() {
  st.crolloTold = 1; const subito = st.t < T_CROLLO + 1440; sting('danger'); save();
  diaryAdd('cronaca', 'Al settimo giorno carabinieri e polizia hanno abbandonato le loro funzioni. Restano pochi militari ai presidi di soccorso. Non c\'è più nessuna legge.', 'il giorno del collasso');
  openModal(subito ? 'Il settimo giorno' : 'Il collasso', crolloTesto(subito));
}
// gli agenti ancora in servizio (e più avanti i soldati e la gente dei presidi finiti) se ne vanno
function crolloStep() {
  let visti = 0; for (const n of npcs) { if (!n.cp || n.hp <= 0 || combat) continue; const cp = cpById.get(n.cp); if (n.presidio && cp && milActive(cp)) continue;
    if (cp) cp.spawned = false; n.cp = null; n.home = null; n.state = 'leave'; n.calm = 1e6; if (n.type === 'agente') { n.sbandato = 1; if (Math.hypot(n.x - gx(), n.y - gy()) < 90) visti++; } }
  if (visti) log('Al posto di blocco spengono i lampeggianti. Un agente si toglie la giubba, la piega sul cofano e si incammina senza voltarsi. Gli altri lo seguono, ognuno per la sua strada.', '#e8d27a');
  st.presidi ||= {}; for (const cp of cpList(460)) if (cp.mil && !st.presidi[cp.id] && !st.cpGone?.[cp.id] && (Math.hypot(cp.x - gx(), cp.y - gy()) > 100 || isPocket(st.x))) { st.presidi[cp.id] = {}; cp.spawned = false; } // i militari arrivano quando non guardi
}
const cpMil = cp => crollo() && !!cp.mil && !!st.presidi?.[cp.id];
const milActive = cp => cpMil(cp) && day() <= cp.fine && !st.cpGone?.[cp.id];
function presidioStep(cp, d, mine) {
  if (!milActive(cp)) return; const sold = mine.filter(n => n.person?.kind === 'militare');
  if (cp.spawned && !sold.length) { st.cpGone[cp.id] = 1; return; }
  if (mine.length || d > 110) return;
  const R = Math.random, ux = Math.cos(cp.ang), uy = Math.sin(cp.ang), at = (a, b) => [cp.x + ux * a - uy * b, cp.y + uy * a + ux * b], left = cp.fine - day();
  const metti = (p, a, b, grp) => { let [x, y] = at(a, b); if (!walkable(Math.floor(x), Math.floor(y))) [x, y] = at(a * .5, 0); const ov = { ...PKIND[p.kind], n: p.kind === 'militare' ? 'Militare' : p.fem ? 'Sconosciuta' : 'Sconosciuto' };
    const [n] = spawnGroup('civile', x, y, 1, R, { person: p, ov, hp: ov.hp, max: ov.hp, cp: cp.id, presidio: 1, home: [x, y], dir: cp.ang + Math.PI, ...(grp ? { group: grp } : {}) }); n.tx = x; n.ty = y; return n.group; };
  const lato = cp.wd / 2; let g = 0; for (let i = 0, k = left > 2 ? 3 : 2; i < k; i++) g = metti(makePerson(R, 'militare', day()), [3.4, -5.6, 5.6][i], [.2, -.6, -lato + .4][i], g);
  g = 0; for (let i = 0, k = 4 + Math.min(4, day() - CROLLO); i < k; i++) { const kind = R() < .45 ? 'onesto' : 'disperato'; g = metti(makePerson(R, i && R() < .2 ? 'onesto' : kind, day(), i && R() < .2 ? { child: true } : {}), 7.8 + i * 1.15, lato * .35 + (i % 2) * .5, g); } // la fila
  cp.spawned = true;
}
function milFigures(cp) { return binoFigures('m' + cp.id, () => Array.from({ length: 5 }, (_, i) => { const a = i < 2 ? [3.4, -5.6][i] : 7.8 + (i - 2) * 1.2, kind = i < 2 ? 'militare' : 'disperato'; return { id: 3e6 + i, type: 'civile', x: cp.x + Math.cos(cp.ang) * a, y: cp.y + Math.sin(cp.ang) * a, hp: 60, max: 60, dir: cp.ang + 3.14, state: 'wander', moving: false, coat: 0, person: makePerson(Math.random, kind, day()), ov: { n: '' } }; })); }
// il presidio: soldati allo stremo, con poca roba per troppa gente
function milPanel(n) {
  const cp = n && cpById.get(n.cp), p = n?.person, S = cp && st.presidi?.[cp.id]; if (!S || !milActive(cp)) return log('«Non abbiamo più niente. Stiamo andando via anche noi.»');
  if (n.state === 'chase' || n.hostile) return; n.state = 'wary'; n.calm = 4;
  const left = cp.fine - day(), pronta = !(S.raz > st.t - PRESIDIO.ogni), dati = S.dati || 0, scorte = PRESIDIO.scorte + (S.doni || 0), malato = st.bleed || st.hp < 70, med = ['bende', 'disinfettante', 'antibiotici', 'antidolorifici', 'kit_medico'].find(k => has(k));
  const row = (id, a, b, l, dis) => `<div class="it"><div>${a}<small>${b}</small></div><div class="row"><button data-m="${id}" ${dis ? 'disabled' : ''}>${l}</button></div></div>`;
  openModal('Il presidio dei militari', `<p>${whoIs(p)}, ${esc(p.role)}. ${p.clues[0]} ${esc(p.story)}</p>
    <p>${left > 3 ? 'Dietro di te la fila arriva fino in fondo alla strada. Qualcuno tossisce, un bambino piange. Le casse sono già mezze vuote.' : left > 0 ? 'La fila è il doppio di ieri e le casse sono quasi finite. Uno dei soldati dorme in piedi, appoggiato al camion.' : '«È l\'ultimo giorno. Stanotte ce ne andiamo, a piedi. Non dirlo a quelli in fila.»'}</p><div class="list">
    ${row('raz', 'Chiedi una razione', dati >= scorte ? '«Per te abbiamo già fatto anche troppo. Guarda la fila.»' : pronta ? 'Una razione e una bottiglia d\'acqua. Mezz\'ora di coda.' : 'Una al giorno per persona: torna domani.', 'Chiedi', !pronta || dati >= scorte)}
    ${row('cura', 'Fatti medicare', S.cura > st.t - 1440 ? 'Ti hanno già medicato oggi.' : malato ? 'Bende pulite e qualcosa per il dolore. Venti minuti.' : 'Stai abbastanza bene: ci sono altri prima di te.', 'Cura', !malato || S.cura > st.t - 1440)}
    ${row('aiuta', 'Dai una mano', S.mano === day() ? 'Per oggi hai già fatto la tua parte.' : 'Due ore a scaricare casse e tenere la fila. Ti danno una razione in più, e la gente se lo ricorda.', 'Aiuta', S.mano === day() || st.energy < 15)}
    ${row('dona', 'Dona medicinali', med ? `Consegni: ${ITEMS[med].n.toLowerCase()}. Ne hanno un bisogno disperato.` : 'Non hai bende né medicine.', 'Dona', !med)}
    ${row('news', 'Chiedi notizie', 'Delle bande, delle strade, di chi è rimasto.', 'Chiedi')}</div>
    <div class="row" style="margin-top:10px"><button id="mAtk">Attacca</button><button id="mGo">Vattene</button></div>`, b => {
    b.querySelector('#mGo').onclick = closeModal; b.querySelector('#mAtk').onclick = () => { closeModal(); st.rep = (st.rep || 0) - 2; for (const m of npcs) if (m.cp === n.cp && m !== n) { if (m.person?.kind === 'militare') m.hostile = true; else { m.state = 'flee'; m.scared = true; } } n.hostile = true; startCombat(n, 'player'); };
    b.querySelectorAll('[data-m]').forEach(x => x.onclick = () => { const a = x.dataset.m; closeModal();
      if (a === 'raz') { S.raz = st.t; S.dati = dati + 1; passTime(30); add('razione', 1); add('acqua', 1); log('Ti metti in fila. Dopo mezz\'ora ti mettono in mano una razione e una bottiglia d\'acqua. «Avanti il prossimo.»', '#8fb36a'); }
      if (a === 'cura') { S.cura = st.t; passTime(20); st.bleed = 0; st.hp = Math.min(100, st.hp + 18); log('Ti siedi sul predellino del camion. Mani svelte, poche parole: la ferita è pulita e fasciata.', '#8fb36a'); }
      if (a === 'aiuta') { S.mano = day(); passTime(120); st.energy = Math.max(0, st.energy - 8); st.rep = (st.rep || 0) + 1; add('razione', 1); log('Due ore a passare casse e a calmare gente. «Se fossero tutti come te», dice il soldato, e ti allunga una razione.', '#8fb36a'); }
      if (a === 'dona') { add(med, -1); S.doni = (S.doni || 0) + 1; st.rep = (st.rep || 0) + 1; passTime(3); log(`Prende ${ITEMS[med].n.toLowerCase()} con due mani, come fosse oro. «Con questo stanotte qualcuno non muore.»`, '#8fb36a'); }
      if (a === 'news') { passTime(5); st.newsHeard ||= []; let t = bandaVoce(); if (!t) { const F = freeNews(); if (F.length) { const i = F[Math.random() * F.length | 0]; st.newsHeard.push(i); t = NEWS[i]; } } if (t) { diaryAdd('notizia', t, 'un militare del presidio'); log(`«${t}» (È nel diario, J.)`, '#e8d27a'); } else log('«Non so altro. Qui non arriva più nessun ordine da giorni.»'); }
      save(); if (st.hp <= 0) return die(); if (n.hp > 0 && npcs.includes(n) && view === 'local' && !combat) milPanel(n); }); });
}
// le auto dei posti di blocco e i presidi abbandonati si possono perquisire, una volta
const cpFinito = cp => !stormOff() && (cpMil(cp) ? !milActive(cp) : !cpActive(cp) && (crollo() || day() > cp.days));
const cpVicino = () => isPocket(st.x) ? null : cpList(8).find(cp => !st.cpLoot?.[cp.id] && (cpMil(cp) || Math.hypot(cp.x - gx(), cp.y - gy()) < 5) && cpFinito(cp));
function cpFruga(cp) {
  (st.cpLoot ||= {})[cp.id] = 1; const mil = cpMil(cp), got = []; passTime(12);
  for (const [k, p, a, b] of mil ? PRESIDIO_LOOT : AUTO_LOOT) if (ITEMS[k] && Math.random() < p * Math.min(1.2, DF().loot)) { const q = a + Math.floor(Math.random() * (b - a + 1)); dropAt(st.x, st.y, k, q); got.push(ITEMS[k].n.toLowerCase() + (q > 1 ? ' ×' + q : '')); }
  sfxRummage(); save();
  log(`${mil ? 'Casse rovesciate, un registro con centinaia di nomi, le brande ancora fatte.' : 'Sul sedile una giubba piegata con cura, il tesserino appoggiato sopra. Le chiavi sono nel quadro, il serbatoio è asciutto.'} ${got.length ? `Metti a terra quello che serve: ${got.join(', ')}.` : 'Qualcuno è passato prima di te.'}`, '#e8d27a');
}
// i segni di vernice sulle strade dei territori
const vern = new Map(); let vernK = '';
function drawVernice(c, r, W2, H2, neve) {
  if (!crollo()) return; const k = bseed() + ',' + Math.floor(st.t / 360) + ',' + tilesSeen({ x: gx(), y: gy() }) + ',' + Object.values(st.bande || {}).filter(b => b.sciolta).length; if (k !== vernK) { vern.clear(); vernK = k; }
  for (let ly = Math.floor(r.oy / r.s / L); ly <= Math.floor((r.oy + H2) / r.s / L); ly++) for (let lx = Math.floor(r.ox / r.s / L); lx <= Math.floor((r.ox + W2) / r.s / L); lx++) {
    const id = lx + ',' + ly; if (!vern.has(id)) { let v = null; if (hash(lx, ly, 541) < .3) { const b = bandaAt((lx + .5) * L * TILE, (ly + .5) * L * TILE); if (b) for (let i = 0; i < 40 && !v; i++) { const x = lx * L + Math.floor(hash(i, lx, 542) * L), y = ly * L + Math.floor(hash(ly, i, 543) * L); if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, q]) => { const t = tileAt(x + a, y + q, st.mods); return t.g === G.ROAD && !t.o; })) v = { x: x + .5, y: y + .5, b, a: (hash(x, y, 544) - .5) * .7 }; } } vern.set(id, v); }
    const v = vern.get(id); if (!v) continue; c.save(); c.translate(v.x * r.s - r.ox, v.y * r.s - r.oy); c.rotate(v.a); c.globalAlpha = .82 * (1 - neve * .8); drawSegno(c, v.b.segno, v.b.col, r.s * 1.05); c.restore(); }
}
// ================= GLI INCENDI =================
// incendi.js dice dove e quando; qui si scelgono le case che bruciano davvero. st.incendi: quelli visti da vicino; st.bruciati: le case perse
const BRUCIA = new Set(['casa', 'villa', 'condominio', 'box', 'capannone', 'fienile', 'cascina', 'officina', 'bar', 'supermercato', 'abbigliamento', 'panetteria', 'macelleria']);
const costr = new Map();
const datiFuoco = (cx, cy) => { const k = cx.toFixed(2) + ',' + cy.toFixed(2); if (!costr.has(k)) costr.set(k, hexComposition(cx, cy, SUB, .22).frac(50)); return [costr.get(k), !!bandaAt(cx, cy), destructionAt(cx, cy)]; };
const incendio = (q, r) => incendioIn(q, r, st.t, bseed(), datiFuoco);
function fuochiEsagoni(q0, r0, R) { const out = []; for (let a = -R; a <= R; a++) for (let b = Math.max(-R, -a - R); b <= Math.min(R, -a + R); b++) { const f = incendio(q0 + a, r0 + b); if (f) out.push(f); } return out; }
let fqui = { t: -1, L: [] }, fmap = { k: '', L: [] }, fcit = { t: -1, L: [] };
function fuochiQui() { // gli incendi in corso nel raggio di un paio di chilometri. px, py: in caselle
  if (!crollo()) return []; const [kx, ky] = km(), [q, r] = pixToHex(kx, ky, SUB), k = Math.floor(st.t / 4) + ',' + q + ',' + r + ',' + bseed() + ',' + Object.keys(st.incendi || {}).length; if (fqui.t === k) return fqui.L;
  const L2 = fuochiEsagoni(q, r, 2).map(f => { const I = st.incendi?.[f.id], b = I?.B[0]; return { ...f, vuoto: I && !b, px: b ? (b.x0 + b.x1 + 1) / 2 : f.x / TILE, py: b ? (b.y0 + b.y1 + 1) / 2 : f.y / TILE }; }).filter(f => !f.vuoto && st.t < f.t1);
  for (const [id, I] of Object.entries(st.incendi || {})) if (I.B[0] && !L2.some(f => f.id === id) && st.t < I.t1) { const b = I.B[0], x = (b.x0 + b.x1 + 1) / 2, y = (b.y0 + b.y1 + 1) / 2; if (Math.hypot(x - gx(), y - gy()) < 2500) L2.push({ id, t0: I.t0, t1: I.t1, x: x * TILE, y: y * TILE, px: x, py: y }); }
  fqui = { t: k, L: L2 }; return L2;
}
function fuochiMappa(big) { // dall'esagono da 20 km si vedono le colonne di fumo entro una decina di chilometri
  if (!crollo()) return []; const k = big.q + ',' + big.r + ',' + Math.floor(st.t / 10) + bseed() + Object.keys(st.incendi || {}).length; if (fmap.k === k) return fmap.L; const [kx, ky] = km(), vicini = fuochiQui();
  return (fmap = { k, L: big.list.filter(h => h.built > .08 && Math.hypot(h.cx - kx, h.cy - ky) < 10 && Math.hypot(h.cx - kx, h.cy - ky) > 2).map(h => incendio(h.q, h.r)).filter(f => f && st.t < f.t1 && !vicini.some(v => v.id === f.id)).concat(vicini) }).L;
}
function fuochiCitta() { // sulla mappa grande: le città dove adesso brucia qualcosa
  if (!crollo()) return []; const k = Math.floor(st.t / 30) + ',' + bseed(); if (fcit.t === k) return fcit.L;
  return (fcit = { t: k, L: townsKm.filter(t => t.rank >= 2 && fuochiEsagoni(...pixToHex(...t.xy, SUB), 1).some(f => st.t < f.t1)).map(t => ({ x: t.xy[0] + .8, y: t.xy[1] + .8 })) }).L;
}
function fuochiStep() {
  if (!crollo()) return; st.incendi ||= {}; st.bruciati ||= {};
  for (const [id, I] of Object.entries(st.incendi)) if (st.t > I.t1 + BRACI) delete st.incendi[id];
  const [q, r] = pixToHex(...km(), SUB);
  for (const f of fuochiEsagoni(q, r, 1)) { if (st.incendi[f.id]) continue; const cx = f.x / TILE, cy = f.y / TILE; if (Math.hypot(cx - gx(), cy - gy()) > 1100) continue;
    if (!osmTiles(cx, cy, 300).every(([a, b]) => tileLoaded(a, b) || osmFail.has(a + ',' + b)) && !realCovers(Math.floor(cx / L), Math.floor(cy / L))) continue; // aspetta la mappa vera
    st.incendi[f.id] = { t0: f.t0, t1: f.t1, B: scegliCase(cx, cy, f.n) }; fqui.t = -1;
    const B = st.incendi[f.id].B; if (!B.length) continue; for (const b of B) { const k = b.x0 + ',' + b.y0, rec = st.people?.['p' + k]; if (rec) for (const p of rec.h) p.gone = true; st.bruciati[k] = Math.round(f.t1); }
    nearHomes = nearHomes.filter(h => !h.h.every(p => p.gone)); scoutStill = null;
    const b = B[0], x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2; if (st.t < f.t1) log(`${dayLight() < .5 ? 'Un bagliore arancione sopra i tetti' : 'Una colonna di fumo nero'}, ${fmtDist(Math.hypot(x - gx(), y - gy()))} verso ${dirOf(x - gx(), y - gy())}: ${B.length > 1 ? 'bruciano delle case' : 'brucia una casa'}${bandaAt(x * TILE, y * TILE) ? ', e in quella zona comanda una banda' : ''}. Nessuno verrà a spegnere.`, '#e8915a');
  }
  const v = fuocoVicino(); if (v && v.d < 45 && !isPocket(st.x)) { const dx = (v.b.x0 + v.b.x1) / 2 - st.x; sfxPlay('incendio', Math.max(-1, Math.min(1, dx / 25)), Math.min(.9, v.d / 50)); }
}
function scegliCase(cx, cy, n) { // la casa più vicina al punto, poi quelle accanto: il fuoco si allarga
  const mine = new Set([...Object.keys(st.mods), ...Object.keys(st.cont), ...Object.keys(st.structs)].map(k => { const [x, y] = k.replace(/^car/, '').split(',').map(Number); return Math.floor(geo(x) / L) + ',' + Math.floor(geo(y) / L); })), me = outer(buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods));
  let C = realBldsIn(cx - 350, cy - 350, cx + 350, cy + 350); if (!C.length) { const S = new Set(), lx = Math.floor(cx / L), ly = Math.floor(cy / L); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) for (const b of getLot(lx + i, ly + j, st.mods).blds) S.add(b); C = [...S]; }
  const bc = b => [(b.x0 + b.x1 + 1) / 2, (b.y0 + b.y1 + 1) / 2], tua = b => { for (let y = Math.floor(b.y0 / L); y <= Math.floor(b.y1 / L); y++) for (let x = Math.floor(b.x0 / L); x <= Math.floor(b.x1 / L); x++) if (mine.has(x + ',' + y)) return true; return false; };
  C = C.filter(b => BRUCIA.has(b.kind) && !st.bruciati[b.x0 + ',' + b.y0] && !(me && me.x0 === b.x0 && me.y0 === b.y0) && !tua(b)); // mai casa tua, né dove hai lasciato o preso qualcosa
  const by = (x, y) => C.map(b => [Math.hypot(bc(b)[0] - x, bc(b)[1] - y), b]).sort((p, q) => p[0] - q[0]), a = by(cx, cy)[0]; if (!a) return [];
  return by(...bc(a[1])).filter(([d], i) => !i || d < 45).slice(0, n).map(([, b]) => ({ x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }));
}
const bldFuoco = new Map(); // gli edifici veri, con la sagoma, a partire dall'angolo salvato
function casaDi(q) { const k = q.x0 + ',' + q.y0; if (bldFuoco.get(k)?.kind) return bldFuoco.get(k); let b = null; for (let y = Math.floor(q.y0 / L); y <= Math.floor(q.y1 / L) && !b; y++) for (let x = Math.floor(q.x0 / L); x <= Math.floor(q.x1 / L) && !b; x++) b = getLot(x, y, st.mods).blds.find(b => b.x0 === q.x0 && b.y0 === q.y0) || null; if (b) bldFuoco.set(k, b); return b || q; }
const distCasa = (b, x, y) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1 - 1), Math.max(b.y0 - y, 0, y - b.y1 - 1));
function fuocoVicino() { let best = null; if (crollo()) for (const I of Object.values(st.incendi || {})) { if (st.t < I.t0 || st.t >= I.t1) continue; for (const b of I.B) { const d = distCasa(b, gx(), gy()); if (!best || d < best.d) best = { d, b, I }; } } return best; }
function fuocoMinuto() { // starci troppo vicino
  const f = st.incendi && fuocoVicino(); if (!f || f.d > 2 || inViaggio) return; st.hp = Math.max(0, st.hp - (f.d < 1 ? 5 : 2) * DF().dmg); if (st.hp <= 0) st.cause = 'un incendio'; if (st.t % 2 < 1) log('Il calore ti brucia la faccia e il fumo ti riempie i polmoni: allontanati!', '#d04a3a');
}
let fuocoLogT = 0;
function fuocoNo(b) { // non si entra in una casa che brucia, né in quello che ne resta
  const fine = st.bruciati?.[b.x0 + ',' + b.y0]; if (!fine) return false;
  if (outerAt(Math.floor(st.x), Math.floor(st.y))) [st.x, st.y] = outSpot(b);
  if (performance.now() - fuocoLogT > 2500) { fuocoLogT = performance.now(); log(st.t < fine ? 'Dalla porta esce una vampata: là dentro è tutto in fiamme. Non puoi entrare.' : 'Dentro è rimasto solo carbone: travi crollate, metallo contorto, cenere calda. Non c\'è più niente da prendere.', '#e8915a'); } return true;
}
function drawTetti(c, r, W2, H2, now) { // i tetti bruciati, anche quelli di giorni fa
  if (!st.bruciati) return; const x0 = r.ox / r.s, y0 = r.oy / r.s, x1 = x0 + W2 / r.s, y1 = y0 + H2 / r.s, vivi = new Map(); for (const I of Object.values(st.incendi || {})) for (const b of I.B) vivi.set(b.x0 + ',' + b.y0, I);
  for (const k of Object.keys(st.bruciati)) { const [bx, by] = k.split(',').map(Number); if (bx > x1 || by > y1 || bx < x0 - 90 || by < y0 - 90) continue; const b = casaDi({ x0: bx, y0: by, x1: bx, y1: by }); if (!b.kind || b.x1 < x0 || b.y1 < y0) continue;
    const I = vivi.get(k), q = I ? bruciata(I, st.t) : 1; drawBruciato(c, b, r.ox, r.oy, r.s, q, I ? 1 : 0, now); }
}
function luciFuochi(lights, s, rox, roy) {
  const now = performance.now(); for (const I of Object.values(st.incendi || {})) { const f = forzaFuoco(I, st.t); if (f) for (const b of I.B) if (distCasa(b, st.x, st.y) < 130) { const w = Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2; lights.push({ x: (b.x0 + b.x1 + 1) / 2 * s - rox, y: (b.y0 + b.y1 + 1) / 2 * s - roy, r: s * (w + 15) * (.8 + .2 * f) * (.97 + .03 * Math.sin(now / 80 + b.x0)), warm: true }); } }
  if (crollo()) for (const cp of cpList(80)) if (milActive(cp)) { const [x, y] = bidone(cp); lights.push({ x: x * s - rox, y: y * s - roy, r: s * 7.5 * (.96 + .04 * Math.sin(now / 90)), k: .9, warm: true }); lights.push({ x: (cp.x + Math.cos(cp.ang) * 5) * s - rox, y: (cp.y + Math.sin(cp.ang) * 5) * s - roy, r: s * 9, k: .7, warm: true }); } // il bidone acceso e la lampada sopra le casse
}
function drawIncendi(c, s, rox, roy, now, buio) {
  if (!crollo()) return; const w = wx(), m = 20 * s;
  for (const I of Object.values(st.incendi || {})) { if (st.t < I.t0) continue; const f = forzaFuoco(I, st.t); for (const q of I.B) { const b = casaDi(q); if (b.x1 * s - rox < -m || b.y1 * s - roy < -m || b.x0 * s - rox > W + m || b.y0 * s - roy > H + m) continue; drawFiamme(c, b, rox, roy, s, now, f, bruciata(I, st.t), w.wind, buio); } }
  if (bino) return; let n = 0;
  for (const f of [...fuochiQui()].sort((a, b) => Math.hypot(a.px - gx(), a.py - gy()) - Math.hypot(b.px - gx(), b.py - gy()))) { const x = f.px * s - rox, y = f.py * s - roy, d = Math.hypot(f.px - gx(), f.py - gy()); if (x > 20 && y > 20 && x < W - 20 && y < H - 20) continue; if (d > 1600 * Math.max(.3, 1 - w.fog) || n >= 3) break; drawLontano(c, W, H, Math.atan2(y - H / 2, x - W / 2), d, Math.max(.3, forzaFuoco(f, st.t)), buio, now, `Incendio · ${fmtDist(Math.round(d / 10) * 10)}`); n++; }
}
// ================= OSTILI: pattuglie e predoni =================
let spawnT = 0;
// dentro un edificio sei nascosto: chi sta fuori non ti vede. Chi si nasconde in casa, a sua volta, non guarda la strada
// riparo dalla pioggia: la porta più vicina di un edificio (davanti, dal lato di fuori)
function findShelter(n) {
  const cx = Math.floor(n.x), cy = Math.floor(n.y); let best = null, bd = 1e9;
  for (let y = cy - 60; y <= cy + 60; y++) for (let x = cx - 60; x <= cx + 60; x++) {
    const o = tileAt(x, y, st.mods).o; if (!isDoor(o)) continue;
    const d = Math.hypot(x - n.x, y - n.y); if (d >= bd) continue;
    for (const [a, c] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (walkable(x + a, y + c) && !buildingAt(x + a, y + c, st.mods)) { best = [x + a + .5, y + c + .5]; bd = d; break; }
  }
  return best;
}
function hiddenFrom(n) {
  const e = env || computeEnv(), nb = buildingAt(Math.floor(n.x), Math.floor(n.y), st.mods);
  if (e.b) return !nb || nb.x0 !== e.b.x0 || nb.y0 !== e.b.y0;
  return !!nb && (n.type === 'civile' || !!n.chiuso);
}
function visibility(n) {
  const e = env || computeEnv();
  if (e.b) { if (n.type === 'agente') return 0; const nb = buildingAt(Math.floor(n.x), Math.floor(n.y), st.mods); if (!nb || nb.x0 !== e.b.x0 || nb.y0 !== e.b.y0) return 0.15; }
  const dl = dayLight();
  let v = 0.45 + dl * 0.55;
  if (dl < 0.5 && lightOn()) v = 1.25;
  if (n.cp && dl < 0.5) { // al posto di blocco: una torcia accesa nel buio la vedono da lontano; vicino all'auto i fari illuminano la strada
    const cp = cpById.get(n.cp);
    if (lightOn()) v = 3; else if (cp && Math.hypot(st.x - cp.x, st.y - cp.y) < 12) v = Math.max(v, 1.1);
  }
  if (moving && st.running) v *= 1.4; else if (!moving) v *= 0.8;
  if (st.hidden) v *= 0.12; else if (st.sneak) v *= 0.55;
  v *= 1 - 0.07 * skl('furtivita');
  if (isWorn('mimetica') && !['tuta', 'tuta_ignifuga'].some(isWorn)) v *= .8;
  if (inSmoke()) v *= .1;
  if (st.horse) v *= st.running ? 1.8 : 1.4; // a cavallo ti vedono da lontano
  { const dv = driving(); if (dv) { v = Math.max(v, dv.on && Math.abs(dv.spd || 0) > 1 ? 1.6 : .6); if (vehLights() && dl < .5) v = 4; } } // un mezzo in moto si vede, coi fari da lontanissimo
  { const w = wx(); v *= Math.max(0.3, 1 - 0.65 * w.fog - 0.35 * w.precip * (w.phase === 'neve' ? 1.3 : 1)); } // nebbia, neve e pioggia nascondono
  return v;
}
// ---------- veicoli ----------
// I mezzi parcheggiati accanto agli edifici e le auto ferme sulle strade sono generati sempre uguali dal posto;
// appena li tocchi (li apri, li sposti, li guidi) il loro stato finisce nel salvataggio (st.veh).
const vlive = new Map(), vseen = new Map(); let vFor = null, vScanT = 0, vOccT = 0;
const KMH = MOVE_CLOCK / 3.6; // da km/h di gioco a caselle al secondo reale
const vehOf = id => vlive.get(id) || st.veh?.[id];
const vTouch = v => { (st.veh || (st.veh = {}))[v.id] = v; vlive.set(v.id, v); };
const driving = () => st.drive ? vehOf(st.drive) : null;
const angD = (a, b) => ((a - b) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
function vehGround(v, x, y, ang, ignore, grow = 0) { // perché il mezzo non sta lì (o null)
  for (const [px, py] of vehPts(v, x, y, ang, grow)) {
    const tx = Math.floor(px), ty = Math.floor(py), t = tileAt(tx, ty, st.mods);
    if (groundBlocks(t.g)) return 'acqua';
    if (t.o && blocks(t.o)) return 'ostacolo';
    if (t.o === O.DOOR_OPEN || t.o === O.DOOR_BROKEN || buildingAt(tx, ty, st.mods)) return 'edificio';
  }
  for (const o of vlive.values()) { if (o === v || o === ignore || o.id === v.tow || Math.abs(o.x - x) > 9 || Math.abs(o.y - y) > 9) continue; for (const [px, py] of vehPts(v, x, y, ang)) if (vehHas(o, px, py)) return o; }
  return null;
}
function parkSpot(b, type, R) { // un posto accanto all'edificio, parallelo al muro
  const d = VEH[type], probe = { type }, cands = [];
  const cx = (b.x0 + b.x1 + 1) / 2, cy = (b.y0 + b.y1 + 1) / 2, hw = (b.x1 - b.x0 + 1) / 2, hh = (b.y1 - b.y0 + 1) / 2;
  for (const off of [d.w / 2 + 1.2, d.w / 2 + 2.5, d.w / 2 + 4.5]) for (const f of [0, -.3, .3, -.6, .6]) {
    cands.push([cx + f * hw, cy - hh - off, 0], [cx + f * hw, cy + hh + off, 0], [cx - hw - off, cy + f * hh, Math.PI / 2], [cx + hw + off, cy + f * hh, Math.PI / 2]);
  }
  const start = R() * 4 | 0;
  for (let i = 0; i < cands.length; i++) { const [x, y, a] = cands[(i + start * 3) % cands.length]; const ang = a + (R() < .5 ? Math.PI : 0); if (!vehGround(probe, x, y, ang)) return [x, y, ang]; }
  return null;
}
function vehScan() { // i mezzi entro 350 m; quelli lontani (mai toccati) si dimenticano
  if (vFor !== st) { vlive.clear(); vseen.clear(); vFor = st; }
  for (const v of Object.values(st.veh || {})) vlive.set(v.id, v);
  const R0 = 350;
  for (const b of realBldsIn(gx() - R0, gy() - R0, gx() + R0, gy() + R0)) {
    const bk = 'b' + b.x0 + '_' + b.y0; if (vseen.has(bk)) continue; vseen.set(bk, [b.x0, b.y0]);
    if (b.kind === 'casa_tua') continue;
    { const m = rimorchioForBld(b); if (m && !st.veh?.[m.id] && !vlive.has(m.id)) { const p = rimSpot(b); if (p) vlive.set(m.id, makeVeh(m.id, m.type, p[0], p[1], p[2], { home: m.home })); } }
    const s = vehForBld(b); if (!s || st.veh?.[s.id] || vlive.has(s.id)) continue;
    const sp = parkSpot(b, s.type, s.R); if (!sp) continue;
    vlive.set(s.id, makeVeh(s.id, s.type, sp[0], sp[1], sp[2], { old: s.old, emp: empHere(sp[0], sp[1]), home: s.home, shop: s.shop }));
  }
  for (const r of realRoadsIn(gx() - R0, gy() - R0, gx() + R0, gy() + R0)) {
    const rk = 'r' + Math.round(r[2][0][0]) + '_' + Math.round(r[2][0][1]) + '_' + r[2].length; if (vseen.has(rk)) continue; vseen.set(rk, r[2][0]);
    for (const c of roadCarsAlong(r)) { if (st.veh?.[c.id] || vlive.has(c.id) || Math.hypot(c.x - gx(), c.y - gy()) > 900) continue; const probe = { type: c.type }; if (vehGround(probe, c.x, c.y, c.ang)) continue; vlive.set(c.id, makeVeh(c.id, c.type, c.x, c.y, c.ang, { road: true, emp: empHere(c.x, c.y) })); }
  }
  for (const [id, v] of vlive) if (!st.veh?.[id] && Math.hypot(v.x - gx(), v.y - gy()) > 1000) vlive.delete(id);
  for (const [k, [x, y]] of vseen) if (Math.hypot(x - gx(), y - gy()) > (k[0] === 'r' ? 3000 : 1000)) vseen.delete(k);
  vehOccUpdate();
}
function vehOccUpdate() { vehOcc.clear(); for (const v of vlive.values()) { if (v.id === st.drive || (driving()?.tow === v.id) || Math.abs(v.x - gx()) > 400 || Math.abs(v.y - gy()) > 400) continue; for (const k of vehTiles(v)) vehOcc.set(k, v.id); } }
const vehAtTile = (tx, ty) => { const id = vehOcc.get(tx + ',' + ty); return id ? vehOf(id) : null; };
const vehName = v => (v.old && VEH[v.type].old) || VEH[v.type].n;
function vehKeysOk(v) { return v.keys === 'in' || v.keys === 'yours' || v.hot || st.vkeys?.[v.id]; }
// il pannello del mezzo
function vehPanel(v) {
  if (!v) return;
  const d = VEH[v.type], inside = st.drive === v.id, why = d.trailer ? null : cantStart(v, vehKeysOk(v)), sk = skl('meccanica');
  const near = Math.hypot(v.x - st.x, v.y - st.y) < Math.max(d.l, 4) || inside;
  const parts = d.trailer ? '' : [
    `Carburante: <strong>${Math.round(v.fuel * 10) / 10} / ${d.tank} l</strong> di ${v.fuelType}`,
    `Batteria: <strong>${v.batt ? 'buona' : 'a terra'}</strong> · motorino d'avviamento: <strong>${v.starter ? 'buono' : 'guasto'}</strong>`,
    `Centralina: <strong>${v.ecu === 2 ? 'nessuna (meccanica d\'altri tempi)' : v.ecu ? 'buona' : 'bruciata dall\'impulso'}</strong>`,
    `Gomme: <strong>${v.flat ? v.flat + ' a terra' : 'buone'}</strong>${d.x4 ? ` · catene: <strong>${v.chains ? 'montate' : 'no'}</strong>` : ''}`,
    `Chiavi: <strong>${vehKeysOk(v) ? (v.hot ? 'avviato coi fili' : 'ci sono') : v.keys === 'home' ? 'non ci sono: forse in casa, qui vicino' : 'non ci sono'}</strong>`,
    `Stato: <strong>${v.cond > 70 ? 'buono' : v.cond > 35 ? 'ammaccato' : v.cond > 0 ? 'malridotto' : 'distrutto'}</strong>`].join('<br>');
  const A = [];
  if (inside) {
    if (!d.trailer) A.push(v.on ? ['off', 'Spegni il motore', 'Il rumore si sente lontano', true] : ['start', 'Avvia il motore', why || 'Tutto a posto: dovrebbe partire', !why]);
    A.push(['exit', 'Scendi', 'E', true]);
    if (d.sleep) A.push(['sleep', `Dormi qui dentro`, d.sleep >= .8 ? 'Un letto vero, al riparo' : 'Sui sedili reclinati: si dorme male, ma al riparo', !v.on]);
    A.push(['wait', 'Aspetta qui dentro', 'Al riparo dalla pioggia e dal vento', !v.on]);
  } else {
    if (!d.trailer && !(d.moto)) A.push(['enter', d.trailer ? '' : 'Sali al posto di guida', why ? 'Non partirà: ' + why.split('.')[0].toLowerCase() : 'Sembra a posto', near && !st.horse]);
    if (d.moto) A.push(['enter', 'Monta in sella', why ? 'Non partirà: ' + why.split('.')[0].toLowerCase() : 'Sembra a posto', near && !st.horse]);
    if (d.sleep) A.push(['in', d.trailer ? 'Entra nella roulotte' : 'Siediti dentro, al riparo', 'Per dormire o aspettare', near && !st.horse]);
  }
  if (d.horses) rimActs(v, A);
  if (!d.moto && !d.horses) A.push(['search', v.searched ? 'Abitacolo: già perquisito' : 'Perquisisci l\'abitacolo', 'Cassetto, portiere, sotto i sedili', near && !v.searched]);
  A.push(['cargo', d.horses ? 'Gavone dei finimenti' : d.trailer ? 'Gavoni e armadietti' : 'Bagagliaio', `${d.cargo[0]} l, fino a ${d.cargo[1]} kg${d.horses ? `. Il fieno che c'è qui i cavalli a bordo lo mangiano da soli (${v.cargo.fieno || 0})` : ''}`, near]);
  if (!d.trailer) {
    const fuelHave = st.inv[v.fuelType] || 0;
    A.push(['refuel', `Rifornisci (${v.fuelType})`, fuelHave ? `Hai ${fuelHave} l` : `Non hai ${v.fuelType}`, near && fuelHave > 0 && v.fuel < d.tank]);
    A.push(['siphon', `Travasa il ${v.fuelType}`, has('tubo') ? `${Math.floor(v.fuel)} l nel serbatoio` : 'Serve un tubo di gomma', near && has('tubo') && v.fuel >= 1]);
    if (!vehKeysOk(v) && v.old) A.push(['hot', 'Avvia senza chiavi', `Meccanica 2${sk < 2 ? ': non sai come fare' : ''}`, near && sk >= 2]);
    if (!v.batt) A.push(['fbatt', 'Monta una batteria', has('batt_auto') ? 'Hai una batteria d\'auto' : 'Ti serve una batteria d\'auto (smontala da un\'altra)', near && has('batt_auto')]);
    if (!v.starter) A.push(['fstart', 'Cambia il motorino d\'avviamento', `Ti servono un motorino e una chiave inglese${sk < 1 ? '; Meccanica 1' : ''}`, near && has('motore') && has('chiave_inglese') && sk >= 1]);
    if (v.ecu === 0) A.push(['fecu', 'Monta una centralina buona', `Meccanica 3. ${has('centralina') ? 'Ne hai una' : 'Si trova solo fuori dal raggio dell\'impulso'}`, near && has('centralina') && sk >= 3]);
    if (v.flat) A.push(['ftire', 'Cambia una gomma', `Ti servono una ruota e una chiave inglese`, near && has('ruota') && has('chiave_inglese')]);
    if (v.cond < 90 && v.cond > 0) A.push(['fcond', 'Rimetti in sesto (lamiere, viti)', `Meccanica 1, 2 rottami e 4 viti`, near && sk >= 1 && has('rottame', 2) && has('viti', 4)]);
    if (d.x4 && !v.chains) A.push(['chains', 'Monta le catene da neve', has('catene') ? 'Per la neve alta' : 'Non hai catene', near && has('catene')]);
    if (d.x4 && v.chains) A.push(['unchains', 'Togli le catene', 'Sull\'asfalto asciutto rallentano', near]);
    // pezzi da smontare (un mezzo che non usi diventa un magazzino)
    A.push(['pbatt', 'Smonta la batteria', 'Chiave inglese', near && v.batt && has('chiave_inglese') && !inside]);
    A.push(['ptire', 'Smonta una ruota', 'Chiave inglese', near && (v.wheels ?? 4) - v.flat > 0 && has('chiave_inglese') && !inside && !v.on]);
    if (v.ecu === 1) A.push(['pecu', 'Smonta la centralina', 'Meccanica 2: funziona solo su un mezzo dello stesso genere, ma si adatta', near && sk >= 2 && !inside]);
    A.push(['pstart', 'Smonta il motorino d\'avviamento', 'Chiave inglese', near && v.starter && has('chiave_inglese') && !inside]);
  }
  const tower = driving(); if (d.trailer && !inside) {
    const at = towerOf(v), by = !at && !tower && d.horses && !rimHorses(v).length ? handTower(v) : null;
    if (at) A.push(['untow', `Sgancia ${trLa(v)}`, `Da: ${vehName(at).toLowerCase()}`, near || at === tower]);
    else if (by) A.push(['hand', `Aggancia: ${vehName(by).toLowerCase()}`, 'Lo giri a mano sul ruotino fino al gancio, 10 min di fatica', near && st.energy > 10 && !st.horse]);
    else A.push(['tow', 'Aggancia al tuo mezzo', tower && !canTow(tower, v) ? 'Troppo pesante per questo mezzo: serve un fuoristrada, un trattore o un furgone' : tower ? `Avvicina il gancio al timone ${d.horses ? 'del rimorchio' : 'della roulotte'}` : `Prima sali ${d.horses ? 'su un fuoristrada, un trattore o un furgone' : 'sul mezzo'} e portalo qui davanti`, !!tower && canTow(tower, v) && !tower.tow && hitchNear(tower, v)]);
  } else if (!d.trailer) {
    const t = v.tow && vehOf(v.tow), q = inside && !t && [...vlive.values()].find(o => VEH[o.type].trailer && !towerOf(o) && canTow(v, o) && hitchNear(v, o));
    if (t) A.push(['untow', `Sgancia ${trLa(t)}`, rimHorses(t).length ? `A bordo: ${nomi(rimHorses(t))}` : '', near && !(Math.abs(v.spd || 0) > 1)]);
    else if (q) A.push(['tow', `Aggancia ${trLa(q)} qui dietro`, 'Il gancio è a portata del timone', true]);
  }
  if (!inside && !v.on && !d.moto && !towerOf(v) && !v.tow && !rimHorses(v).length) A.push(['push', 'Spingi via di qualche metro', `${d.mass > 1.5 ? 'Pesante: ci vuole tanta fatica' : 'Fatica'}, 10 min`, near && st.energy > 15 && !st.horse]);
  const html = `<p>${esc(vehName(v))}${v.old ? ', senza un chip a bordo' : ''}.${v.ecu === 0 && !d.trailer ? ' Il cruscotto è nero: l\'impulso ha bruciato la centralina.' : ''}</p><p class="k">${parts}</p><div class="list">` +
    A.map(([id, l, sub, ok]) => `<div class="it"><div>${esc(l)}<small>${esc(sub)}</small></div><div class="row"><button data-v="${id}" ${ok ? '' : 'disabled'}>OK</button></div></div>`).join('') + '</div>';
  openModal(vehName(v), html, b => b.querySelectorAll('[data-v]').forEach(x => x.onclick = () => vehAct(v, x.dataset.v)));
}
function hitchNear(tw, tr) { const dt = VEH[tw.type], tt = VEH[tr.type];
  const hx = tw.x - Math.cos(tw.ang) * (dt.l / 2 + .4), hy = tw.y - Math.sin(tw.ang) * (dt.l / 2 + .4), fx = tr.x + Math.cos(tr.ang) * (tt.l / 2 + .6), fy = tr.y + Math.sin(tr.ang) * (tt.l / 2 + .6);
  return Math.hypot(hx - fx, hy - fy) < 3.5; }
function vehAct(v, a) {
  const d = VEH[v.type]; vTouch(v);
  const done = (m, msg, col) => { closeModal(); if (m) passTime(m); if (msg) log(msg, col); vehOccUpdate(); };
  if (a === 'enter' || a === 'in') { if (st.packAt) return log('Prima riprendi lo zaino.'); st.drive = v.id; v.spd = 0; st.x = v.x; st.y = v.y; path = null; action = null; st.hidden = false; vehOccUpdate(); closeModal();
    log(a === 'in' ? `Sei dentro ${d.trailer ? 'la roulotte' : 'il mezzo'}: fuori il vento, qui un po' di riparo.` : saidOnce('drive1') ? 'Sei al posto di guida. Avvia il motore (pannello del mezzo, clic destro). Frecce o WASD: su accelera, giù frena e va in retromarcia, destra e sinistra sterzano. Oppure clic sul punto dove vuoi andare. Sulla strada il volante tiene da solo la carreggiata. E per scendere.' : 'Sei al posto di guida.', '#e8d27a'); return vehPanel(v); }
  if (a === 'exit') return exitVeh();
  if (a === 'start') { const w = cantStart(v, vehKeysOk(v)); if (w) return done(1, w, '#d0643a'); v.on = true; sfxEngine(v.type, true); noise(VEH[v.type].x4 ? 70 : 55, 'Il rumore del motore'); train('meccanica', 1); return done(0, v.old ? 'Il motore tossisce, sputa fumo nero, poi prende. Gira. Vecchio e rumoroso, ma gira.' : 'Il motore parte al primo colpo.', '#8fb36a'); }
  if (a === 'off') { v.on = false; v.spd = 0; sfxEngine(null); return done(0, 'Spegni il motore. Silenzio.'); }
  if (a === 'sleep') { closeModal(); return sleep(d.sleep, d.trailer || v.type === 'camper' ? 'ti stendi nella cuccetta' : 'reclini il sedile e ti copri come puoi'); }
  if (a === 'wait') { closeModal(); return openWait(); }
  if (a === 'search') { v.searched = 1; closeModal(); passTime(4); const lk = Math.round(v.x) + ',' + Math.round(v.y) + ',7'; return openContainer(lk, vehName(v), lootFor(lk, v.type === 'camper' || d.trailer ? 'dispensa' : v.type === 'trattore' || v.type === 'ape' ? 'attrezzi' : 'cassa_auto'), true); }
  if (a === 'cargo') { closeModal(); return openContainer('vc' + v.id, (d.horses ? 'Gavone del rimorchio' : d.trailer ? 'Roulotte' : 'Bagagliaio') + ` (${d.cargo[1]} kg)`, v.cargo, true); }
  if (a === 'refuel') { const n = Math.min(st.inv[v.fuelType] || 0, Math.floor(d.tank - v.fuel)); add(v.fuelType, -n); v.fuel += n; return done(3 + n / 4 | 0, `Versi ${n} l di ${v.fuelType} nel serbatoio: ${Math.round(v.fuel)} l.`); }
  if (a === 'siphon') { const n = Math.floor(v.fuel); add(v.fuelType, n); v.fuel -= n; train('meccanica', 2); return done(8 + n / 3 | 0, `Hai travasato ${n} l di ${v.fuelType}.`); }
  if (a === 'hot') { const ok = Math.random() < .55 + .1 * skl('meccanica'); train('meccanica', 3); if (ok) v.hot = 1; return done(10, ok ? 'Smonti il carter sotto il volante, trovi i fili giusti: il quadro si accende. Adesso parte anche senza chiavi.' : 'Fili, scintille, niente. Riprova.', ok ? '#8fb36a' : '#d0643a'); }
  if (a === 'fbatt') { add('batt_auto', -1); v.batt = 1; delete v.nobatt; train('meccanica', 2); return done(15, 'Batteria montata e serrata.'); }
  if (a === 'fstart') { add('motore', -1); v.starter = 1; train('meccanica', 5); return done(skl('meccanica') >= 3 ? 30 : 60, 'Motorino d\'avviamento cambiato.'); }
  if (a === 'fecu') { add('centralina', -1); const ok = Math.random() < .5 + .1 * skl('meccanica'); train('meccanica', 6); if (ok) v.ecu = 1; else { log('La centralina non dialoga con questo mezzo. Ci perdi un\'ora e un pezzo: forse ne serve una più adatta.', '#d0643a'); } return done(60, ok ? 'Colleghi connettori, riprogrammi alla meglio: sul cruscotto si accendono le spie. È viva.' : null, '#8fb36a'); }
  if (a === 'ftire') { add('ruota', -1); v.flat = Math.max(0, v.flat - 1); train('meccanica', 2); return done(20, 'Gomma cambiata.'); }
  if (a === 'fcond') { add('rottame', -2); add('viti', -4); v.cond = Math.min(100, v.cond + 15 + 5 * skl('meccanica')); train('meccanica', 3); return done(45, 'Raddrizzi, rinforzi, stringi: il mezzo è un po\' meno malconcio.'); }
  if (a === 'chains') { add('catene', -1); v.chains = true; return done(15, 'Catene montate: nella neve tengono. Sull\'asfalto asciutto vai piano.'); }
  if (a === 'unchains') { add('catene', 1); v.chains = false; return done(10, 'Catene tolte.'); }
  if (a === 'pbatt') { v.batt = 0; v.nobatt = 1; add('batt_auto', 1); train('meccanica', 2); return done(10, 'Hai smontato la batteria (pesa: 15 kg).'); }
  if (a === 'ptire') { v.wheels = (v.wheels ?? 4) - 1; v.flat++; add('ruota', 1); train('meccanica', 2); return done(20, 'Hai smontato una ruota.'); }
  if (a === 'pecu') { v.ecu = 0; add('centralina', 1); train('meccanica', 3); return done(30, 'Hai smontato la centralina. Fuori dal raggio dell\'impulso vale oro: può resuscitare un\'auto morta.'); }
  if (a === 'pstart') { v.starter = 0; add('motore', 1); train('meccanica', 3); return done(30, 'Hai smontato il motorino d\'avviamento.'); }
  if (a === 'load') return rimLoad(v);
  if (a === 'unload') return rimUnload(v);
  if (a.startsWith('horse')) return horsePanel(null, rimHorses(v)[+a.slice(5)]);
  if (a === 'tow' || a === 'hand') { const tw = a === 'hand' ? handTower(v) : driving(), t = d.trailer ? v : [...vlive.values()].find(o => VEH[o.type].trailer && !towerOf(o) && canTow(tw, o) && hitchNear(tw, o)), at = t && tw && hitchPos(tw, t);
    if (!at) return done(0, `Dietro al mezzo non c'è spazio per ${trLa(t || v)}: spostati un po' più avanti.`, '#d0643a');
    [t.x, t.y, t.ang] = at; tw.tow = t.id; vTouch(tw); vTouch(t);
    if (a === 'hand') { st.energy = Math.max(0, st.energy - 5); st.stam = 0; vehOccUpdate(); if (collide(st.x, st.y)) { const sp = freeSpot(st.x, st.y); if (sp) [st.x, st.y] = sp; } }
    return done(a === 'hand' ? 10 : 5, d.horses || VEH[t.type].horses ? `Cali il timone sul gancio, chiudi la leva e colleghi la catena di sicurezza. Il rimorchio viene dietro: in curva allarga. ${rimHorses(t).length ? '' : 'Adesso puoi farci salire i cavalli (clic destro sul rimorchio, a piedi).'}` : 'Agganci il timone al gancio, colleghi la catena di sicurezza. La roulotte viene dietro: in curva allarga, vai piano.', '#8fb36a'); }
  if (a === 'untow') { const tw = d.trailer ? towerOf(v) : v, t = tw && vehOf(tw.tow); if (!tw) return done(0); tw.tow = null; vTouch(tw); return done(5, t && VEH[t.type].horses ? `Rimorchio sganciato: abbassi il ruotino e blocchi le ruote.${rimHorses(t).length ? ` ${nomi(rimHorses(t))} ${rimHorses(t).length > 1 ? 'restano' : 'resta'} a bordo.` : ''}` : 'Roulotte sganciata. Abbassa il piedino e resta lì.'); }
  if (a === 'push') { // spingi di lato, verso il bordo della strada, o avanti
    const dirs = [v.ang + Math.PI / 2, v.ang - Math.PI / 2, v.ang, v.ang + Math.PI]; let moved = false;
    for (const a2 of dirs) { const nx = v.x + Math.cos(a2) * 3, ny = v.y + Math.sin(a2) * 3; if (!vehGround(v, nx, ny, v.ang) && Math.hypot(nx - st.x, ny - st.y) > 1.5) { v.x = nx; v.y = ny; moved = true; break; } }
    st.energy = Math.max(0, st.energy - 6 * d.mass); st.stam = 0; train('resistenza', 2);
    return done(10, moved ? `Spingi con la spalla contro il montante, in folle: ${d.mass > 1.5 ? 'lentissimo, ma si sposta' : 'si sposta di qualche metro'}.` : 'Non c\'è dove spingerlo: è incastrato.', moved ? null : '#d0643a');
  }
}
function exitVeh() {
  const v = driving(); if (!v) return;
  if (v.spd && Math.abs(v.spd) > 1) return log('Prima fermati.');
  const d = VEH[v.type];
  for (const [ox, oy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { // dal lato del conducente, se si può
    const c = Math.cos(v.ang), s = Math.sin(v.ang), dist = (oy ? d.w / 2 : d.l / 2) + .8;
    const x = v.x + (c * ox - s * oy) * dist, y = v.y + (s * ox + c * oy) * dist;
    if (!collide(x, y)) { st.x = x; st.y = y; st.drive = null; v.spd = 0; closeModal(); vehOccUpdate(); return log(v.on ? 'Scendi. Il motore resta acceso: si sente.' : 'Scendi.'); }
  }
  log('Non riesci ad aprire la portiera: c\'è qualcosa contro.');
}
let vNoiseT = 0, vIceMsg = 0, vJamMsg = 0;
function driveStep(dt) {
  const v = driving(); if (!v) { st.drive = null; return false; }
  const d = VEH[v.type];
  let thr = 0, steer = 0;
  if (keys.w || keys.arrowup) thr = 1; if (keys.s || keys.arrowdown) thr = -1;
  if (keys.a || keys.arrowleft) steer = -1; if (keys.d || keys.arrowright) steer = 1;
  if (thr || steer) st.driveTo = null;
  v.spd = v.spd || 0;
  if (!v.on) { thr = 0; if (!v.spd) { st.x = v.x; st.y = v.y; return false; } }
  const g = tileAt(Math.floor(v.x), Math.floor(v.y), st.mods).g, ice = icy(), sd = snowDepth();
  const top = vmax(v, g, G, { snow: sd, tow: !!v.tow, horses: rimHorses(vehOf(v.tow)).length }) * KMH;
  let cruise = top;
  const road = roadFor(v.x, v.y, v.ang, roadsFor(d), 10);
  const onRoad = road && road.d < road.wd / 2 + 2;
  if (st.driveTo && v.on) { // guida verso il punto cliccato
    const dx = st.driveTo[0] - v.x, dy = st.driveTo[1] - v.y, dist = Math.hypot(dx, dy), want = Math.atan2(dy, dx);
    if (dist < 5) { st.driveTo = null; thr = 0; }
    else { const da = angD(want, v.ang), follow = onRoad && Math.abs(angD(want, road.ang)) < 1.1 && dist > 25;
      steer = follow ? 0 : Math.max(-1, Math.min(1, da * 2)); thr = 1; cruise = Math.min(top, Math.max(3, dist * .6), Math.abs(da) > .8 ? 8 * KMH * 3 : top); }
  }
  // il volante tiene la carreggiata (a destra, se la strada è larga) e segue le curve
  if (onRoad && v.spd > 1.5) {
    const lane = road.wd >= 5.5 && !d.moto ? road.wd / 4 : 0, err = road.side - lane;
    const want = road.ang - Math.atan(err * .35), k = (steer ? .2 : 1) * (ice && !v.chains ? .4 : 1);
    v.ang += Math.max(-1.8, Math.min(1.8, angD(want, v.ang) * 3)) * k * dt;
  }
  const turn = (d.moto ? 2.4 : v.type === 'camper' || v.type === 'furgone' ? 1.2 : 1.6) * (v.tow ? .7 : 1);
  v.ang += steer * turn * Math.min(1, Math.abs(v.spd) / 4) * Math.sign(v.spd || 1) * dt;
  if (ice && !v.chains && Math.abs(v.spd) > 6 && steer && Math.random() < dt * 2) { v.ang += (Math.random() - .5) * .25; if (performance.now() - vIceMsg > 20000) { vIceMsg = performance.now(); log('Le ruote slittano sul ghiaccio: il mezzo va dove vuole lui. Piano!', '#d0643a'); } }
  const acc = (d.farm ? 3 : d.moto ? 9 : 6) * (v.tow ? .6 : 1), brake = 16 * (ice && !v.chains ? .35 : 1);
  if (thr > 0) v.spd = v.spd < 0 ? Math.min(0, v.spd + brake * dt) : v.spd < cruise ? Math.min(cruise, v.spd + acc * dt) : Math.max(cruise, v.spd - 8 * dt);
  else if (thr < 0) v.spd = v.spd > 0 ? Math.max(0, v.spd - brake * dt) : Math.max(-top * .3, v.spd - 4 * dt);
  else v.spd = Math.abs(v.spd) < .3 ? 0 : v.spd - Math.sign(v.spd) * (v.on ? 6 : 9) * dt; // freno motore
  if (Math.abs(v.spd) > top + .5) v.spd = Math.sign(v.spd) * Math.max(top, Math.abs(v.spd) - 25 * dt); // sull'erba o nella neve si pianta
  // avanza a piccoli passi; urti, spinte, la roulotte dietro
  const n = Math.max(1, Math.ceil(Math.abs(v.spd) * dt / .35)), step = v.spd * dt / n; let moved = 0;
  for (let i = 0; i < n; i++) {
    const nx = v.x + Math.cos(v.ang) * step, ny = v.y + Math.sin(v.ang) * step, hit = vehGround(v, nx, ny, v.ang) || vehHitsNpc(v, nx, ny);
    if (hit && typeof hit === 'object' && Math.abs(v.spd) < 11 * KMH && d.mass >= VEH[hit.type].mass * .8) { // spingi da parte l'auto ferma
      const ox = hit.x + Math.cos(v.ang) * step, oy = hit.y + Math.sin(v.ang) * step;
      if (!vehGround(hit, ox, oy, hit.ang, v)) { hit.x = ox; hit.y = oy; vTouch(hit); if (saidOnce('pushCar')) log('Appoggi il paraurti e spingi piano: l\'auto ferma scivola via.', '#a79f90'); }
      else { v.spd = 0; break; }
    } else if (hit) { crash(v, hit); break; }
    const px = v.x, py = v.y; v.x = nx; v.y = ny;
    if (v.tow && !trailerStep(v)) { v.x = px; v.y = py; v.spd = 0; if (performance.now() - vJamMsg > 4000) log(`${VEH[vehOf(v.tow)?.type]?.horses ? 'Il rimorchio' : 'La roulotte'} si incastra: fai manovra.`, '#d0643a'), vJamMsg = performance.now(); break; }
    moved += Math.abs(step);
  }
  if (moved) { const off = !onRoad && g !== G.ROAD && g !== G.CONC; v.fuel = Math.max(0, v.fuel - moved * d.cons / 100000 * (off ? 1.6 : 1) * (v.tow ? 1.5 : 1)); if (v.fuel <= 0 && v.on) { v.on = false; sfxEngine(null); log('Il motore tossisce, strattona e si spegne: serbatoio vuoto.', '#d0643a'); } }
  st.x = v.x; st.y = v.y; st.dir = v.ang;
  if (v.on && (vNoiseT -= dt) <= 0) { vNoiseT = 3; vehNoise(v); }
  sfxEngine(v.on ? v.type : null, Math.abs(v.spd) / Math.max(1, VEH[v.type].road * KMH));
  if (Math.abs(v.spd) > 2 && (vOccT -= dt) <= 0) { vOccT = 1; vehOccUpdate(); }
  return Math.abs(v.spd) > .3;
}
// i tuoi animali che ti seguono si scansano: non devono bloccarti il mezzo
function vehHitsNpc(v, x, y) { for (const n of npcs) { if (n.hp <= 0 || !n.tied && (n.follow || n.state === 'friend') || Math.abs(n.x - x) > 6 || Math.abs(n.y - y) > 6) continue; if (vehHas({ ...v, x, y }, n.x, n.y, .25)) return 'npc'; } return null; }
function crash(v, hit) {
  const kmh = Math.abs(v.spd) / KMH; v.spd = -v.spd * .15;
  if (hit === 'npc') { v.spd = 0; return; }
  if (kmh > 12) v.cond = Math.max(0, v.cond - kmh * .5);
  { const H = rimHorses(vehOf(v.tow)); if (kmh > 20 && H.length) { for (const r of H) petFix(r, 'cavallo').hp = Math.max(1, r.hp - (kmh - 15) * .8); log(`Un tonfo dal rimorchio, un nitrito: ${nomi(H)} ${H.length > 1 ? 'sono finiti' : 'è finito'} contro la parete. Guarda come ${H.length > 1 ? 'stanno' : 'sta'}.`, '#d04a3a'); } }
  if (kmh > 35) { st.hp = Math.max(0, st.hp - (kmh - 30) * .6); log(`Lo schianto ti sbatte contro il volante (${Math.round(kmh)} km/h).`, '#d04a3a'); if (st.hp <= 0) { st.cause = 'un incidente stradale'; die(); } }
  else if (kmh > 12) log(`Urti ${typeof hit === 'object' ? 'un\'auto ferma' : hit === 'edificio' ? 'un muro' : hit === 'acqua' ? 'l\'argine' : 'un ostacolo'}. Il mezzo si ammacca.`, '#d0643a');
  if (v.cond <= 0 && v.on) { v.on = false; sfxEngine(null); log('Il motore fuma e si spegne. È andato.', '#d04a3a'); }
}
function trailerStep(v) { // la roulotte segue il gancio
  const t = vehOf(v.tow); if (!t) { v.tow = null; return true; }
  const dv = VEH[v.type], dt2 = VEH[t.type], hx = v.x - Math.cos(v.ang) * (dv.l / 2 + .4), hy = v.y - Math.sin(v.ang) * (dv.l / 2 + .4);
  const a = Math.atan2(hy - t.y, hx - t.x), r = dt2.l / 2 + .6, nx = hx - Math.cos(a) * r, ny = hy - Math.sin(a) * r;
  if (Math.abs(angD(a, v.ang)) > 1.5) return false; // sarebbe un coltello: fermo
  if (vehGround(t, nx, ny, a, v, -.35)) return false; // striscia sugli spigoli senza piantarsi
  t.x = nx; t.y = ny; t.ang = a; vTouch(t); return true;
}
// ---------- il rimorchio per cavalli ----------
// Un cavallo a bordo ha rim = id del rimorchio, sulla sua scheda (st.parkedHorse, st.cargoHorse): finché è lì non è fra gli animali
// in giro (npcs), quindi non scappa, non lo attaccano e va dove va il rimorchio. Scende dalla rampa, dietro.
const nomi = L => { const own = L.filter(r => r.name).map(r => r.name), q = L.length - own.length; return [...own, ...(q ? [q > 1 ? 'due cavalli' : own.length ? 'un altro cavallo' : 'un cavallo'] : [])].join(', ').replace(/, ([^,]*)$/, ' e $1'); }; // chi non è ancora tuo un nome non ce l'ha
const trLa = t => VEH[t.type].horses ? 'il rimorchio' : 'la roulotte';
const towerOf = t => [...vlive.values()].find(o => o.tow === t.id) || null;
function rimOf(r) { if (!r?.rim) return null; const t = vehOf(r.rim); if (!t) { delete r.rim; r.tied = false; } return t || null; }
const rimHorses = t => t && VEH[t.type].horses ? [st.parkedHorse, st.cargoHorse].filter(r => r?.rim === t.id) : [];
const vehView = v => VEH[v.type].horses ? { ...v, hc: rimHorses(v).map(r => r.coat) } : v; // per il disegno: i mantelli dei cavalli a bordo
const rimNear = t => !isPocket(st.x) && (Math.hypot(t.x - st.x, t.y - st.y) < 5 || driving()?.tow === t.id && !(Math.abs(driving().spd || 0) > 1));
const nearRim = () => { if (isPocket(st.x) || st.su || st.boat) return null; for (const v of vlive.values()) if (VEH[v.type].horses && Math.hypot(v.x - st.x, v.y - st.y) < 5) return v; return null; };
function freeSpot(x, y) { for (let r = 0; r <= 14; r += .5) { const n = Math.max(1, Math.ceil(r * 6)); for (let i = 0; i < n; i++) { const a = i / n * 6.283, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (horseFits(px, py) && leadFree(px, py)) return [px, py]; } } return horseSpot(x, y); }
function rimSpot(b) { // sul bordo della strada o della carrareccia più vicina, così un mezzo ci arriva; altrimenti contro il muro
  const cx = (b.x0 + b.x1 + 1) / 2, cy = (b.y0 + b.y1 + 1) / 2, R = Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2, d = VEH.rimorchio, probe = { type: 'rimorchio' }; let best = null, bd = R + 60;
  for (const v of vlive.values()) if (v.type === 'rimorchio' && Math.hypot(v.x - cx, v.y - cy) < 80) return null; // uno per fattoria
  for (const q of [6, 18, 32]) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = roadFor(cx + Math.cos(a) * (R + q), cy + Math.sin(a) * (R + q), a, TRACKS, 25); if (!r) continue;
    for (const k of [1, -1]) { const o = k * (r.wd / 2 + d.w / 2 + .5), x = r.px - Math.sin(r.ang) * o, y = r.py + Math.cos(r.ang) * o, e = Math.hypot(x - cx, y - cy); if (e < bd && !vehGround(probe, x, y, r.ang, null, .5) && [4, -4].some(k2 => !vehGround(probe, x + Math.cos(r.ang) * k2, y + Math.sin(r.ang) * k2, r.ang))) { bd = e; best = [x, y, r.ang]; } } }
  return best || parkSpot(b, 'rimorchio', () => hash(b.x0, b.y0, 986));
}
function hitchPos(tw, t) { // dove va il rimorchio per stare col timone sul gancio: dritto dietro, o un po' di traverso
  const dt = VEH[tw.type], r = VEH[t.type].l / 2 + .6, hx = tw.x - Math.cos(tw.ang) * (dt.l / 2 + .4), hy = tw.y - Math.sin(tw.ang) * (dt.l / 2 + .4);
  for (const q of [0, .25, -.25, .5, -.5, .8, -.8, 1.1, -1.1]) { const a = tw.ang + q, x = hx - Math.cos(a) * r, y = hy - Math.sin(a) * r; if (!vehGround(t, x, y, a, tw)) return [x, y, a]; }
  return null;
}
function handTower(t) { // un mezzo fermo abbastanza vicino da portargli il rimorchio vuoto a mano
  let best = null, bd = 10; for (const v of vlive.values()) { if (v.tow || VEH[v.type].trailer || !canTow(v, t)) continue; const l = VEH[v.type].l / 2, d = Math.hypot(v.x - Math.cos(v.ang) * l - t.x, v.y - Math.sin(v.ang) * l - t.y); if (d < bd) { bd = d; best = v; } }
  return best;
}
// chi può salire: i tuoi cavalli qui vicino (anche quello che monti) e, se avanza posto, quelli che si fidano di te
function rimLoadable(t) {
  let free = VEH[t.type].horses - rimHorses(t).length; const out = [], ok = n => n && !n.aboard && !isPocket(n.x) && Math.hypot(n.x - t.x, n.y - t.y) < 15;
  if (st.horse || st.parkedHorse && !st.parkedHorse.rim && ok(horseNpc())) out.push(st.horse || st.parkedHorse);
  if (st.cargoHorse && !st.cargoHorse.rim && ok(cargoNpc())) out.push(st.cargoHorse);
  let slots = (st.horse || st.parkedHorse ? 0 : 1) + (st.cargoHorse ? 0 : 1);
  for (const n of npcs) if (slots > 0 && n.type === 'cavallo' && n.tame && n.hp > 0 && !n.lead && !n.hname && ok(n)) { out.push(n); slots--; }
  return out.slice(0, Math.max(0, free));
}
function rimActs(t, A) {
  const H = rimHorses(t), L2 = rimLoadable(t), near = rimNear(t), foot = !st.drive, max = VEH[t.type].horses;
  if (H.length < max) A.push(['load', L2.length ? `Fai salire ${nomi(L2)}` : 'Fai salire i cavalli', !foot ? 'Prima scendi dal mezzo' : L2.length ? `Posti: ${max}, occupati ${H.length}. 5 minuti a testa` : `Posti: ${max}, occupati ${H.length}. Porta qui un cavallo tuo, o uno che si fida di te`, near && foot && L2.length > 0]);
  if (H.length) A.push(['unload', `Fai scendere ${nomi(H)}`, foot ? 'Dalla rampa, dietro' : 'Prima scendi dal mezzo', near && foot]);
  H.forEach((r, i) => { petFix(r, 'cavallo'); A.push(['horse' + i, `${r.name}: cure e carico`, `Salute ${Math.round(r.hp)}/${r.max} · sazietà ${pct(r.food)}% · acqua ${pct(r.drink)}%`, near]); });
}
function rimLoad(t) {
  const L2 = rimLoadable(t); if (!L2.length || st.drive || !rimNear(t)) return; closeModal(); petsTick(); vTouch(t);
  if (st.horse) { st.parkedHorse = st.horse; st.horse = null; st.running = false; riderInside = false; const sp = freeSpot(st.x, st.y); if (sp) [st.x, st.y] = sp; }
  const up = [];
  for (const q of L2) { let r = q;
    if (npcs.includes(q)) { r = horseSheet(q); animalGone(q); if (st.parkedHorse) st.cargoHorse = r; else st.parkedHorse = r; npcs.splice(npcs.indexOf(q), 1); }
    else { const n = q === st.cargoHorse ? cargoNpc() : horseNpc(); if (n) { r.hp = Math.min(r.hp ?? n.hp, n.hp); npcs.splice(npcs.indexOf(n), 1); } }
    r.rim = t.id; r.tied = true; r.wait = false; r.x = t.x; r.y = t.y; up.push(r); }
  path = null; action = null; sfxPlay('nitrito'); passTime(5 * L2.length); train('allevamento', 2);
  log(`Cali la rampa e ${L2.length > 1 ? 'li' : 'lo'} porti su per la cavezza. ${nomi(up)}: ${L2.length > 1 ? 'esitano, poi salgono' : 'esita, poi sale'}. Richiudi. Con ${L2.length > 1 ? 'loro' : 'lui'} dietro vai piano: gli urti li sentono anche loro.${towerOf(t) ? '' : ' Il rimorchio non è ancora agganciato a niente.'}`, '#8fb36a');
}
function rimUnload(t) {
  const H = rimHorses(t); if (!H.length || st.drive || !rimNear(t)) return; closeModal(); petsTick(); vTouch(t); vehOccUpdate();
  const l = VEH[t.type].l / 2 + 1.5; H.forEach((r, i) => { const sp = freeSpot(t.x - Math.cos(t.ang) * (l + i * 2.6), t.y - Math.sin(t.ang) * (l + i * 2.6)) || [st.x, st.y];
    delete r.rim; r.tied = r.wait = false; [r.x, r.y] = sp;
    if (r === st.parkedHorse) spawnMyHorse(); else { const [n] = spawnGroup('cavallo', sp[0], sp[1], 1, Math.random, { tame: true, coat: r.coat, hname: r.name, lead: true, follow: true }); n.hp = r.hp; n.max = r.max || n.max; } });
  passTime(3 * H.length); log(`Cali la rampa: ${nomi(H)} ${H.length > 1 ? 'scendono' : 'scende'} all'indietro, un passo alla volta, e ${H.length > 1 ? 'si scrollano. Ti seguono' : 'si scrolla. Ti segue'}.`, '#8fb36a');
}
function vehNoise(v) { // il motore si sente: gli agenti vengono a vedere, i predoni pure
  const R2 = (VEH[v.type]?.x4 || VEH[v.type]?.farm ? 110 : 80) * (v.old ? 1.3 : 1) * Math.max(.5, 1 - .35 * wx().wind);
  for (const n of npcs) { if (n.hp <= 0 || n.state === 'friend' || PIANI.has(n.state) || !['agente', 'bandito'].includes(n.type)) continue; const dd = Math.hypot(n.x - v.x, n.y - v.y); if (dd < R2 && n.state !== 'chase') { n.state = 'chase'; n.lx = v.x; n.ly = v.y; n.lost = 0; if (saidOnce('vNoise' + day())) log(n.type === 'agente' ? 'Gli agenti hanno sentito il motore: vengono a vedere.' : 'Il rumore del motore ha attirato qualcuno.', '#d04a3a'); } }
}
// ---------- barche ----------
// Sulle rive di fiumi e laghi veri (o dell'acqua satellitare, dove manca la mappa di dettaglio) c'è ogni tanto una barca, sempre la stessa.
// Appena la tocchi il suo stato finisce nel salvataggio (st.boats). st.boat: quella in cui sei; st.drag: quella che trascini a terra.
const blive = new Map(), bseen = new Set(); let bFor = null, bScanT = 0, boatV = 0, strokeP = 0, bNoiseT = 0;
const boatOf = id => id ? blive.get(id) || st.boats?.[id] : null;
const myBoat = () => boatOf(st.boat);
const bTouch = b => { (st.boats ||= {})[b.id] = b; blive.set(b.id, b); return b; };
const boatN = b => BOATS[b.type].n, boatLow = b => boatN(b).toLowerCase();
const lotOver = (x, y) => { const t = tileAt(x, y, st.mods), lx = Math.floor(x / L), ly = Math.floor(y / L); return !!t.lot.over?.[(y - ly * L) * L + x - lx * L]; }; // un ponte: ci si passa sotto
const boatable = (x, y) => { const t = tileAt(x, y, st.mods); return t.g === G.WATER && !blocks(t.o) || lotOver(x, y); };
const dryAt = (x, y) => { const t = tileAt(x, y, st.mods); return !groundBlocks(t.g) && !blocks(t.o) && !isDoor(t.o) && !vehOcc.has(x + ',' + y) && !lotOver(x, y) && !buildingAt(x, y, st.mods); };
const boatOars = b => !BOATS[b.type].oar || b.oar || has(BOATS[b.type].oar);
const dogAboard = b => { const n = dogNpc(); return n && !n.tied && BOATS[b.type].dog && n.type !== 'orso' ? n : null; };
const boatKg = b => YOU_KG + weight() + wornKg() + sumKg(b.cargo) + (dogAboard(b) ? DOG_KG : 0);
// i tuoi animali che nuotano dietro la barca
const swimmers = b => { if (isBarge(b)) return []; const d = dogNpc(); return [horseNpc(), cargoNpc(), d && !dogAboard(b) ? d : null].filter(n => n && !n.tied && (n.follow || n.state === 'friend') && Math.hypot(n.x - st.x, n.y - st.y) < 60); };
function boatSpeed() { // caselle al secondo
  const b = myBoat(); if (!b) return 0;
  const v = boatKmh(b, boatOars(b), { sneak: st.sneak, hard: (pathRun && !!path?.length) || keys.shift, winded: st.winded, wind: wx().wind, kg: boatKg(b) }) * KMH * (b.on ? 1 : (1 + .03 * skl('resistenza')) * (st.energy < 10 ? .7 : 1));
  return b.on && swimmers(b).length ? Math.min(v, 9 * KMH) : v; // con gli animali che nuotano dietro si tiene il motore basso
}
// la riva più vicina a un punto dato: [x, y, nx, ny] con la normale verso l'acqua, o null
function shoreNear(px, py) {
  const test = (x, y, nx, ny) => { // lungo la normale, dall'asciutto all'acqua: almeno 10 m d'acqua davanti e un posto asciutto dietro
    for (const q of [1, -1]) for (let k = -5; k <= 5; k++) {
      const at = r => [Math.floor(x + nx * q * (k + r)), Math.floor(y + ny * q * (k + r))], wet = r => { const [a, b] = at(r); return tileAt(a, b, st.mods).g === G.WATER; };
      if (!wet(1) || wet(0) || wet(-1.5) || !dryAt(...at(-.5)) || !dryAt(...at(-1.6))) continue;
      if ([2.5, 4, 6, 8, 10].every(wet)) return [x + nx * q * (k + .5), y + ny * q * (k + .5), nx * q, ny * q];
    } return null; };
  if (realCovers(Math.floor(px / L), Math.floor(py / L))) {
    let best = null, bd = 65;
    for (const w of realWaterIn(px - 65, py - 65, px + 65, py + 65)) { if (w[0] !== 'area' || Math.max(w.box[2] - w.box[0], w.box[3] - w.box[1]) < 60) continue; const p = w[1];
      for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], ex = p[i][0] - ax, ey = p[i][1] - ay, l2 = ex * ex + ey * ey; if (!l2) continue;
        const t = Math.max(.02, Math.min(.98, ((px - ax) * ex + (py - ay) * ey) / l2)), x = ax + ex * t, y = ay + ey * t, d = Math.hypot(x - px, y - py); if (d < bd) { bd = d; const l = Math.sqrt(l2); best = [x, y, -ey / l, ex / l]; } } }
    return best && test(...best);
  }
  const wet = (x, y) => landAt(x * TILE, y * TILE) === 80, w0 = wet(px, py);
  for (let r = 10; r <= 60; r += 10) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, ux = Math.cos(a), uy = Math.sin(a); if (wet(px + ux * r, py + uy * r) === w0) continue; const s = test(px + ux * (r - 5), py + uy * (r - 5), ux, uy); if (s) return s; }
  return null;
}
function boatScan() { // le barche entro 260 m; quelle lontane (mai toccate) si dimenticano
  if (bFor !== st) { blive.clear(); bseen.clear(); bFor = st; }
  for (const b of Object.values(st.boats || {})) if (!b.gone) blive.set(b.id, b);
  const X = gx(), Y = gy(), R0 = 260, t0 = performance.now();
  for (let cy = Math.floor((Y - R0) / CELL); cy <= Math.floor((Y + R0) / CELL); cy++) for (let cx = Math.floor((X - R0) / CELL); cx <= Math.floor((X + R0) / CELL); cx++) {
    const id = cx + '_' + cy; if (bseen.has(id)) continue;
    if (performance.now() - t0 > 10) { bScanT = .15; cy = 1e9; break; } // un po' alla volta, per non far scattare il gioco
    if (cellRoll(cx, cy) > .28) { bseen.add(id); continue; }
    const [px, py] = cellPoint(cx, cy), ok = d => { const x = px + d[0], y = py + d[1], k = Math.floor(x / OSM_TILE) + ',' + Math.floor(y / OSM_TILE); return realCovers(Math.floor(x / L), Math.floor(y / L)) || osmFail.has(k); };
    if (![[0, 0], [75, 75], [-75, 75], [75, -75], [-75, -75]].every(ok)) continue; // la mappa vera di qui non è ancora arrivata: più tardi
    bseen.add(id); if (st.boats?.[id]) continue;
    const s = shoreNear(px, py); if (!s) continue;
    const [x, y, nx, ny] = s; let open = 0; while (open < 140 && tileAt(Math.floor(x + nx * (open + 5)), Math.floor(y + ny * (open + 5)), st.mods).g === G.WATER) open += 5;
    if (cellRoll(cx, cy) > boatChance(open, realBldsIn(x - 80, y - 80, x + 80, y + 80).length > 0)) continue;
    if ([...blive.values()].some(o => Math.hypot(o.x - x, o.y - y) < (isBarge(o) ? 16 : 7))) continue;
    const b = makeBoat(id, cellSeed(cx, cy), open), d = BOATS[b.type], land = d.land && !b.eng, off = land ? -(d.w / 2 + .9) : d.w / 2 + .6;
    b.x = x + nx * off; b.y = y + ny * off; b.ang = Math.atan2(ny, nx) + Math.PI / 2 * (cellSeed(cx, cy) < .5 ? 1 : -1) + (cellPoint(cx, cy)[0] % 1) * .3;
    blive.set(id, b);
  }
  for (const [id, b] of blive) if (!st.boats?.[id] && Math.hypot(b.x - X, b.y - Y) > 500) { blive.delete(id); bseen.delete(id); }
  if (bseen.size > 4000) bseen.clear();
  if (!st.boat && !isPocket(st.x)) { const b = nearBoat(22); if (b && !isBarge(b) && !st.boats?.[b.id] && saidOnce('boat1')) log(`Sulla riva c'è una barca: ${boatLow(b)}. Clic destro per guardarla da vicino: potrebbe portarti dall'altra parte.`, '#e8d27a'); }
}
function nearBoat(r = 1.8) { if (isPocket(st.x) || st.su) return null; let best = null, bd = r; for (const b of blive.values()) { if (b.gone || b.su || b.id === st.boat) continue; const d = boatDist(b, st.x, st.y); if (d < bd) { bd = d; best = b; } } return best; }
const boatAt = (x, y) => isPocket(x) ? null : [...blive.values()].find(b => !b.gone && !b.su && boatDist(b, x, y) < .35) || null;
function goToBoat(b, run) { // ci arrivi dall'asciutto, se si può
  if (boatDist(b, st.x, st.y) < 1.8) return boatPanel(b);
  const R = isBarge(b) ? 12 : 5, c = []; for (let y = Math.floor(b.y) - R; y <= b.y + R; y++) for (let x = Math.floor(b.x) - R; x <= b.x + R; x++) { const d = boatDist(b, x + .5, y + .5); if (d < 1.6 && (R < 12 || d > .5)) c.push([x, y, (dryAt(x, y) ? 0 : 50) + Math.hypot(x + .5 - st.x, y + .5 - st.y)]); }
  c.sort((p, q) => p[2] - q[2]);
  for (const [x, y] of c.slice(0, 3)) if (startPath(x, y, false, run)) { action = { type: 'boat', b }; return; }
  log('Non riesco ad arrivarci.');
}
function launchSpot(b) { // la casella d'acqua più vicina alla barca
  let best = null, bd = 6; const X = Math.floor(b.x), Y = Math.floor(b.y);
  for (let y = Y - 6; y <= Y + 6; y++) for (let x = X - 6; x <= X + 6; x++) { if (tileAt(x, y, st.mods).g !== G.WATER || lotOver(x, y)) continue; const d = Math.hypot(x + .5 - b.x, y + .5 - b.y); if (d < bd) { bd = d; best = [x + .5, y + .5]; } }
  return best;
}
function landing(wx0, wy0, r = 2.6) { // dove si scende: l'asciutto a portata di passo, il più vicino a dove vuoi andare
  if (isBarge(myBoat())) return bargeShore(myBoat(), wx0, wy0);
  const tx = wx0 ?? st.x + Math.cos(st.dir) * 2, ty = wy0 ?? st.y + Math.sin(st.dir) * 2, X = Math.floor(st.x), Y = Math.floor(st.y); let best = null, bd = 1e9;
  for (let y = Y - 3; y <= Y + 3; y++) for (let x = X - 3; x <= X + 3; x++) { if (Math.hypot(x + .5 - st.x, y + .5 - st.y) > r || !dryAt(x, y)) continue; const d = Math.hypot(x + .5 - tx, y + .5 - ty); if (d < bd) { bd = d; best = [x + .5, y + .5]; } }
  return best;
}
function boardBoat(b) {
  if (isBarge(b)) return boardBarge(b);
  if (b.lock) return log('È incatenata: prima liberala.');
  if (st.packAt) return log('Prima riprendi lo zaino.');
  if (aim) endAim();
  const sp = launchSpot(b); if (!sp) return log('Qui non c\'è acqua: prima trascinala fino alla riva.');
  if (st.horse) { toggleHorse(); if (st.horse) return; }
  if (st.drag === b.id) st.drag = null;
  bTouch(b); const pushed = Math.hypot(sp[0] - b.x, sp[1] - b.y) > 1.2;
  st.boat = b.id; [st.x, st.y] = sp; b.x = st.x; b.y = st.y; boatV = 0; path = null; action = null; st.hidden = false; st.running = false; waterWas = 0; closeModal();
  const w = swimmers(b), d = dogAboard(b), over = boatKg(b) > BOATS[b.type].load;
  log(`${pushed ? 'La spingi in acqua e sali' : 'Sali'}: ${boatLow(b)}.${boatOars(b) ? '' : ` Non hai ${BOATS[b.type].oar === 'remi' ? 'i remi' : 'una pagaia'}: vai avanti con le mani, pianissimo.`}${d ? ` ${st.dog.name} salta su con te.` : ''}${w.length ? ` ${w.map(n => n.state === 'friend' ? st.dog.name : n.hname).join(', ').replace(/, ([^,]*)$/, ' e $1')} ${w.length > 1 ? 'entrano' : 'entra'} in acqua e ti ${w.length > 1 ? 'seguono' : 'segue'} a nuoto.` : ''}`, '#8fb36a');
  if (over) log('È troppo carica: sta bassa sull\'acqua e ne imbarca. Alleggerisciti.', '#d0643a');
  else if (b.cond < 50) log('Dal fondo entra acqua. Tieni d\'occhio il livello e svuotala (clic destro sulla barca).', '#e0a060');
  if (saidOnce('boatHow')) log('Clicca sull\'acqua per andarci (doppio clic o Maiusc: voga forte), sulla riva per approdare e scendere. E scende, quando sei vicino a terra.', '#e8d27a');
}
function leaveBoat(to) { // si scende a riva
  if (isBarge(myBoat())) return leaveBarge('riva', to);
  const b = myBoat(), sp = to || landing(); if (!b) { st.boat = null; return false; }
  if (!sp) { log('Sei troppo lontano dalla riva per scendere.'); return false; }
  b.x = st.x; b.y = st.y; if (b.on) { b.on = false; sfxEngine(null); }
  st.boat = null; [st.x, st.y] = sp; path = null; action = null; waterC.k = ''; waterWas = 0; stepX = null; bTouch(b);
  log(`Scendi a riva e leghi la barca: ${boatLow(b)}. La ritrovi qui.`); return true;
}
function boatTo(tx, ty, run, then) { // clic: sull'acqua ci vai, sulla terra ti avvicini alla riva, scendi e prosegui a piedi
  const big = isBarge(myBoat()) && myBoat();
  if (big) { // un barcone: serve acqua larga, e il motore acceso
    if (!boatable(tx, ty)) { const sp = bargeShore(big, tx + .5, ty + .5); if (sp && Math.hypot(sp[0] - tx, sp[1] - ty) < 6) { action = { type: 'sbarca', tx, ty, run, then }; return doAction(); } }
    if (big.lock) return log('È incatenato alla boa: libera l\'ormeggio dal timone (clic destro sul barcone).');
    if (big.moor) return log('È ormeggiato: prima molla l\'ormeggio dal timone (clic destro sul barcone).');
    if (!big.on) return log('Il motore è spento: avvialo dal timone (clic destro sul barcone).');
    const wet = boatable(tx, ty), c = []; for (let y = ty - 14; y <= ty + 14; y++) for (let x = tx - 14; x <= tx + 14; x++) { const d = Math.hypot(x - tx, y - ty); if (d < 14) c.push([x, y, d]); } c.sort((p, q) => p[2] - q[2]);
    let n = 0; for (const [x, y] of c) { if (!sailable(x, y)) continue; if (n++ >= 2) break; if (startPath(x, y, false, run)) { if (!wet) action = { type: 'sbarca', tx, ty, run, then }; return; } }
    return log('Di qui il barcone non passa: è troppo grosso.'); }
  if (boatable(tx, ty)) { if (!startPath(tx, ty, false, run)) log('Di qui la barca non passa.'); return; }
  const c = []; for (let y = ty - 30; y <= ty + 30; y++) for (let x = tx - 30; x <= tx + 30; x++) {
    if (tileAt(x, y, st.mods).g !== G.WATER || !boatable(x, y)) continue; let ok = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (dryAt(x + a, y + b)) ok = true;
    if (ok) c.push([x, y, Math.hypot(x - tx, y - ty)]); }
  c.sort((p, q) => p[2] - q[2]); let n = 0; const tried = [];
  for (const [x, y] of c) { if (tried.some(([a, b]) => Math.hypot(a - x, b - y) < 6)) continue; if (n++ >= 3) break; tried.push([x, y]);
    const here = Math.floor(st.x) === x && Math.floor(st.y) === y; if (here || startPath(x, y, false, run)) { action = { type: 'sbarca', tx, ty, run, then }; if (here) doAction(); return; } }
  log('Da qui non si arriva a quella riva in barca.');
}
function boatStep(dt) { // dopo il movimento: scia, prua, motore, animali a bordo
  if (st.drag) dragStep();
  const b = myBoat(); if (!b) { if (st.boat) { st.boat = null; waterC.k = ''; } boatV = 0; return; }
  if (Math.hypot(st.x - b.x, st.y - b.y) > 12 || !boatable(Math.floor(st.x), Math.floor(st.y))) { st.boat = null; waterC.k = ''; b.on = false; sfxEngine(null); return; } // ti hanno portato via, un viaggio: la barca resta dov'era
  const go = moving ? boatSpeed() : 0, moved = Math.hypot(st.x - b.x, st.y - b.y); boatV += (go - boatV) * Math.min(1, dt * (b.on ? 1.2 : 2.2));
  if (isBarge(b)) { // venti metri di scafo: vira piano, e prua e poppa devono restare in acqua
    const a = moving ? b.ang + angD(st.dir, b.ang) * Math.min(1, dt * .9) : b.ang, was = hullWet(b.x, b.y, b.ang);
    if (moving && hullWet(st.x, st.y, a)) b.ang = a; else if (moving && was && !hullWet(st.x, st.y, b.ang)) { st.x = b.x; st.y = b.y; if (hullWet(b.x, b.y, a)) b.ang = a; else if (path && !(action && bargeShore(b))) path = null; else if (path) { path = null; doAction(); if (st.boat !== b.id) return; } }
    b.x = st.x; b.y = st.y; }
  b.x = st.x; b.y = st.y;
  if (moving && !isBarge(b)) b.ang += angD(st.dir, b.ang) * Math.min(1, dt * 4);
  if (moving && !b.on) { const p0 = strokeP; strokeP += dt * (st.running ? 5.5 : 4); if (Math.floor(p0 / 6.283) !== Math.floor(strokeP / 6.283) && !st.sneak) sfxStep('water', false); }
  if (b.on) {
    b.fuel = Math.max(0, b.fuel - moved * BOATS[b.type].cons / 100000);
    if (b.fuel <= 0) { b.on = false; sfxEngine(null); log(isBarge(b) ? 'Il diesel perde colpi e si ferma: gasolio finito.' : 'Il fuoribordo singhiozza e si spegne: benzina finita.', '#d0643a'); }
    else { sfxEngine(b.type, boatV / (BOATS[b.type].mot * KMH)); if ((bNoiseT -= dt) <= 0) { bNoiseT = 3; vehNoise({ type: b.type, old: true, x: b.x, y: b.y }); }
      if (moving && swimmers(b).length && saidOnce('boatSlow')) log('Tieni il motore basso: i tuoi animali nuotano dietro la barca.', '#9ac3e0'); }
  }
  const d = dogAboard(b); if (d && isBarge(b)) { const [k, q] = DECK.dog, c = Math.cos(b.ang), s = Math.sin(b.ang); d.x = b.x + c * k - s * q; d.y = b.y + s * k + c * q; d.dir = b.ang; d.moving = false; d.stuckT = 0; }
  else if (d && d.state === 'friend') { const o = BOATS[b.type].l * .3; d.x = b.x - Math.cos(b.ang) * o; d.y = b.y - Math.sin(b.ang) * o; d.dir = b.ang; d.moving = false; d.stuckT = 0; }
}
function boatStam(dt, isMoving) { // vogare stanca, il motore no
  const b = myBoat(); st.hidden = false; st.stam ??= maxStam();
  const row = isMoving && b && !b.on, hard = row && ((pathRun && !!path?.length) || keys.shift) && !st.winded && !st.sneak; st.running = hard;
  st.stam = Math.max(0, Math.min(maxStam(), st.stam + dt * (hard ? -3 * (1 - .06 * skl('resistenza')) : row ? 1 : 9)));
  if (st.stam <= 0 && !st.winded) { st.winded = true; log('Le braccia non rispondono più: devi vogare piano.', '#d0643a'); }
  if (st.winded && st.stam >= 30) st.winded = false;
}
function boatMinute() { // un minuto di gioco a bordo: l'acqua che entra, gli spruzzi
  const b = myBoat(); if (!b || isBarge(b)) return;
  const w = wx().wind; if (w > .6) st.wet = Math.min(60, (st.wet || 0) + (w - .5) * (b.type === 'kayak' || b.type === 'zattera' ? 1.6 : .8) * (1 - rainProt()));
  const f0 = b.fill; b.fill = Math.max(0, b.fill + leakOf(b, boatKg(b)));
  if (f0 < 50 && b.fill >= 50) log('La barca è mezza piena d\'acqua: svuotala o torna a riva.', '#d0643a');
  if (f0 < 80 && b.fill >= 80) { log('L\'acqua arriva quasi al bordo: stai affondando!', '#d04a3a'); if (wakeUp === false) wakeUp = 'boat'; }
  if (b.fill >= 100) sinkBoat(b);
}
function sinkBoat(b) {
  st.boats[b.id] = { id: b.id, gone: 1 }; blive.delete(b.id); if (st.depo) delete st.depo['vb' + b.id];
  st.boat = null; waterC.k = ''; waterWas = 0; path = null; action = null; sfxEngine(null); wakeUp = 'boat'; closeModal();
  log(`La barca si riempie, si inclina e va giù${Object.keys(b.cargo).length ? ' con tutto quello che c\'era dentro' : ''}. Sei nell'acqua gelida: nuota verso la riva!`, '#d04a3a');
}
function dragStep() { // a terra: la barca ti segue tirata per la cima
  const b = boatOf(st.drag); if (!b || st.horse || st.drive || st.boat || isPocket(st.x) || Math.hypot(b.x - st.x, b.y - st.y) > 12) { st.drag = null; if (b) log('Lasci la barca.'); return; }
  const r = BOATS[b.type].l / 2 + .7, dx = st.x - b.x, dy = st.y - b.y, d = Math.hypot(dx, dy); if (d <= r) return;
  b.ang = Math.atan2(dy, dx); b.x = st.x - dx / d * r; b.y = st.y - dy / d * r;
}
function boatPanel(b) {
  if (!b || b.gone) return; if (isBarge(b)) return bargePanel(b);
  const d = BOATS[b.type], on = st.boat === b.id, near = on || boatDist(b, st.x, st.y) < 2.6, sk = skl('meccanica'), kg = boatKg(b), tool = ['piede_porco', 'ascia', 'sega'].find(k => has(k)), wet = !!launchSpot(b), A = [];
  const st1 = [`Scafo: <strong>${hullTxt(b)}</strong>${b.fill > 3 ? ` · acqua dentro: <strong>${Math.round(b.fill)}%</strong>` : ''}`,
    d.oar ? `${d.oar === 'remi' ? 'Remi' : 'Pagaia'}: <strong>${b.oar ? 'a bordo' : has(d.oar) ? 'usi quella che hai con te'.replace('quella', d.oar === 'remi' ? 'quelli' : 'quella') : 'non c\'è niente per remare'}</strong>` : 'Si va a pedali: niente remi',
    b.eng ? `Fuoribordo: <strong>${b.eng > 0 ? (b.on ? 'acceso' : 'funziona') : 'guasto'}</strong>, a strappo, senza un chip · benzina <strong>${fmtN(b.fuel || 0)} / ${d.tank} l</strong>` : '',
    `Portata: <strong>${Math.round(kg)} / ${d.load} kg</strong>, te compreso · a remi o pedali ${String(d.kmh).replace('.', ',')} km/h${b.eng ? `, a motore ${d.mot}` : ''}`,
    `Animali: ${d.dog ? 'il cane sale con te, i cavalli ti seguono a nuoto' : 'cane e cavalli ti seguono a nuoto'}`, b.lock ? '<strong>Incatenata a un palo</strong>' : ''].filter(Boolean).join('<br>');
  if (on) {
    A.push(['exit', 'Scendi a riva', landing() ? 'E' : 'Avvicinati alla riva', !!landing()]);
    if (b.eng) A.push(b.on ? ['off', 'Spegni il motore', 'Si sente da lontano', true] : ['start', 'Avvia il fuoribordo', b.eng < 0 ? 'È guasto' : b.fuel > 0 ? 'Uno strappo alla corda' : 'Il serbatoio è vuoto', b.eng > 0 && b.fuel > 0]);
    A.push(['fish', 'Pesca', b.on ? 'Prima spegni il motore' : mieCanne().length ? 'Al largo ci sono pesci più grossi' : 'Serve una canna: si fa anche con un ramo, una lenza e un amo', !b.on]);
    if (d.sleep) A.push(['sleep', 'Dormi in barca', leakOf(b, kg) > 0 ? 'Fa acqua: affonderesti nel sonno' : 'Scomodo e freddo, ma a terra non ti raggiungono', !b.on && leakOf(b, kg) <= 0]);
  } else {
    if (b.lock) A.push(['free', 'Spezza la catena', tool ? `Con: ${ITEMS[tool].n.toLowerCase()}, 10 min, fa rumore` : 'Serve un piede di porco, un\'ascia o una sega', near && !!tool]);
    A.push(['board', wet ? 'Sali' : 'Sali (è lontana dall\'acqua)', st.horse ? 'Smonti e i cavalli ti seguono a nuoto' : '', near && !b.lock && wet]);
    { const io = conTe(); if (io.length) A.push(['solo', `Lascia qui ${nomi(io.map(([r]) => r))} e sali`, 'Ti aspettano legati qui: il posto resta segnato sulla carta', near && !b.lock && wet]); }
    if (d.drag && !b.eng) A.push(st.drag === b.id ? ['undrag', 'Lasciala qui', 'Smetti di trascinarla', true] : ['drag', 'Trascinala a terra', 'Per portarla a un altro fiume o lago: vai piano e ti stanchi', near && !b.lock && !st.horse]);
  }
  if (b.fill > 3) A.push(['bail', 'Svuotala dall\'acqua', '3 min', near]);
  if (b.cond < 90) A.push(['fix', 'Ripara lo scafo', `Nastro ${st.inv.nastro || 0}/1, telo di plastica ${st.inv.plastica || 0}/1, 20 min${on ? '. Prima torna a riva' : ''}`, near && !on && has('nastro') && has('plastica')]);
  if (d.oar) { if (b.oar) A.push(['takeoar', d.oar === 'remi' ? 'Prendi i remi' : 'Prendi la pagaia', 'Ti serve per un\'altra barca, o per non farti lasciare a piedi', near]); else if (has(d.oar)) A.push(['putoar', d.oar === 'remi' ? 'Lascia a bordo i tuoi remi' : 'Lascia a bordo la tua pagaia', 'Così non li porti in spalla', near]); }
  A.push(['cargo', 'Carico', `${fmtN(sumKg(b.cargo))} kg a bordo`, near]);
  if (b.eng) { const have = st.inv.benzina || 0; A.push(['refuel', 'Fai benzina', have ? `Hai ${have} l` : 'Non hai benzina', near && have > 0 && b.fuel <= d.tank - 1]);
    if (b.eng < 0) A.push(['fixeng', 'Ripara il fuoribordo', `Meccanica 1, chiave inglese e un rottame, 40 min`, near && !on && sk >= 1 && has('chiave_inglese') && has('rottame')]); }
  openModal(boatN(b), `<p class="k">${st1}</p><div class="list">` + A.map(([id, l, sub, ok]) => `<div class="it"><div>${esc(l)}<small>${esc(sub)}</small></div><div class="row"><button data-b="${id}" ${ok ? '' : 'disabled'}>OK</button></div></div>`).join('') + '</div>', x => x.querySelectorAll('[data-b]').forEach(e => e.onclick = () => boatAct(b, e.dataset.b)));
}
function boatAct(b, a) {
  if (isBarge(b)) return bargeAct(b, a);
  const d = BOATS[b.type]; bTouch(b);
  const done = (m, msg, col) => { closeModal(); if (msg) log(msg, col); if (m) passTime(m); };
  if (a === 'board') return boardBoat(b);
  if (a === 'solo') { closeModal(); return lasciaAnimali() && boardBoat(b); }
  if (a === 'exit') { closeModal(); return leaveBoat(); }
  if (a === 'free') { b.lock = false; done(10, 'Fai leva finché l\'anello non cede: la catena cade in acqua. La barca è libera.', '#8fb36a'); return noise(25, 'Il rumore della catena'); }
  if (a === 'drag') { st.drag = b.id; return done(0, `Prendi la cima e la trascini: ${boatLow(b)}. Vai verso l'acqua, poi clic destro sulla barca per salire o lasciarla.`); }
  if (a === 'undrag') { st.drag = null; return done(0, 'Lasci la barca.'); }
  if (a === 'bail') { b.fill = Math.max(0, b.fill - 60); st.stam = Math.max(0, (st.stam ?? 50) - 12); return done(3, 'Butti fuori l\'acqua a due mani, più in fretta che puoi.'); }
  if (a === 'fix') { add('nastro', -1); add('plastica', -1); b.cond = Math.min(95, b.cond + 25 + 4 * skl('bricolage')); b.fill = 0; train('bricolage', 3); return done(20, `La giri, asciughi le crepe e le chiudi con telo e nastro. Scafo: ${hullTxt(b)}.`, '#8fb36a'); }
  if (a === 'takeoar') { b.oar = false; add(d.oar, 1); return done(0, d.oar === 'remi' ? 'Prendi i remi.' : 'Prendi la pagaia.'); }
  if (a === 'putoar') { b.oar = true; add(d.oar, -1); return done(0, d.oar === 'remi' ? 'Lasci i remi a bordo.' : 'Lasci la pagaia a bordo.'); }
  if (a === 'cargo') { closeModal(); return openContainer('vb' + b.id, boatN(b), b.cargo, true); }
  if (a === 'refuel') { const n = Math.min(st.inv.benzina || 0, Math.floor(d.tank - b.fuel)); add('benzina', -n); b.fuel += n; return done(3, `Versi ${n} l di benzina nel serbatoio del fuoribordo.`); }
  if (a === 'start') { if (Math.random() < .6 + .08 * skl('meccanica')) { b.on = true; sfxEngine(b.type, 0); noise(60, 'Il fuoribordo'); return done(0, 'Uno strappo, due: il vecchio due tempi prende in una nuvola di fumo azzurro. Si sente da lontano.', '#8fb36a'); } return done(1, 'Tiri la corda: un colpo di tosse, e niente. Riprova.', '#d0643a'); }
  if (a === 'off') { b.on = false; sfxEngine(null); return done(0, 'Spegni il motore. Restano solo l\'acqua e il silenzio.'); }
  if (a === 'fixeng') { const ok = Math.random() < .5 + .12 * skl('meccanica'); if (ok) { b.eng = 1; add('rottame', -1); } train('meccanica', 4); return done(40, ok ? 'Pulisci la candela e il carburatore, rifai un perno: il fuoribordo torna a girare.' : 'Smonti, pulisci, rimonti: ancora niente. Riprova.', ok ? '#8fb36a' : '#d0643a'); }
  if (a === 'fish') return openPesca();
  if (a === 'sleep') { closeModal(); return sleepHere(); }
}
function launchRaft(tx, ty) { // la zattera si costruisce sulla riva, a un passo dall'acqua
  const b = { id: 'z' + Math.round(st.t) + '_' + tx + '_' + ty, type: 'zattera', x: tx + .5, y: ty + .5, ang: st.dir, c: BOATS.zattera.cols[0], cond: 90, fill: 0, cargo: {}, oar: false, lock: false, eng: 0 };
  const sp = launchSpot(b); if (!sp) { log('Una zattera va costruita vicino all\'acqua, a pochi passi dalla riva.'); return false; }
  [b.x, b.y] = sp; bTouch(b); return true;
}
const boatsInView = k => isPocket(st.x) ? [] : [...blive.values()].filter(b => !b.gone && !b.su && Math.abs(b.x - st.x) < 160 / k && Math.abs(b.y - st.y) < 110 / k).map(b => { const me = b.id === st.boat; return [b, { afloat: me || tileAt(Math.floor(b.x), Math.floor(b.y), st.mods).g === G.WATER, wake: me ? Math.min(1, boatV / 6) : 0, crew: me, deck: isBarge(b) && deckOf(b) }]; });
function drawSwimmers(c, r) { // cani e cavalli in acqua: restano fuori la testa e la groppa
  if (isPocket(st.x)) return; const b = myBoat(), aboard = b && dogAboard(b);
  for (const n of npcs) { if (n === aboard || n.aboard || n.hp <= 0 || !NPC_DEF[n.type].animal || Math.abs(n.x - st.x) > 60 || Math.abs(n.y - st.y) > 45) continue; const x = Math.floor(n.x), y = Math.floor(n.y); if (tileAt(x, y, st.mods).g !== G.WATER) continue;
    const big = n.type === 'cavallo' || n.type === 'orso' || n.type === 'mucca', deep = [[2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, q]) => tileAt(x + a, y + q, st.mods).g === G.WATER);
    drawInWater(c, n.x * r.s - r.ox, n.y * r.s - r.oy, r.s * (big ? 1.15 : .8), n.dir, deep && big ? 2 : 1, big, n.moving); }
}
// ---------- l'isola di Pescarenico ----------
// Un'isola vera nell'Adda, senza ponte: una casa abbandonata, il Faro, il giardino (isola.js ha la forma, i lavori e il disegno).
// st.isola: { up: i lavori fatti, h2o: litri in cisterna, hay: razioni nella mangiatoia, pompa: la pompa elettrica è accesa, rov: le macerie ci sono state }
let isolaT = 0, gram = null; // gram: il disco che gira { mel, pl, mins }
const isolaS = () => st.isola ||= { up: {}, h2o: 0, hay: 0, pompa: 1 };
const isolaB = () => realBldsOf('isola')[0] || null;
const isolaQui = () => !st.boat && suIsola(gx(), gy());
const isolaIn = () => isPocket(st.x) && !st.below && buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods)?.kind === 'isola' ? buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods) : null;
const isolaUp = k => !!st.isola?.up[k];
function isolaMolo() { // il pontile c'è solo nelle partite in cui l'hai costruito
  const q = isolaUp('pontile') ? addMolo('isola', ...PONTILE.map(([x, y]) => [x + centro()[0], y + centro()[1]])) : delMolo('isola'); if (q) { dropLots(...q); env = null; } }
function isolaStep(dt) {
  if (gram) isolaGira();
  if ((isolaT -= dt) > 0) return; isolaT = 1;
  const dentro = !st.isola?.rov && isolaIn(); // una partita salvata qui dentro quando era ancora una villetta qualunque
  if (dentro) { isolaEntra(isolaB() || outer(dentro), dentro); if (!walkable(Math.floor(st.x), Math.floor(st.y))) { [st.x, st.y] = inSpot(dentro); path = null; } }
  if (st.isola?.vista || isPocket(st.x) || distIsola(st.x, st.y) > 95 || !isolaB()) return;
  isolaS().vista = 1; sting('discover'); save();
  log('Nell\'Adda, davanti a Pescarenico, c\'è un\'isola: alberi enormi, una casa lunga e bassa, una torretta sulla punta come la prua di una nave. Nessun ponte. Ci si arriva solo dall\'acqua.', '#e8d27a');
}
// la prima volta che apri la porta: la casa com'è rimasta. Se in questa partita c'eri già entrato quando era una villetta qualunque, la tua roba si ritrova
function isolaEntra(b, n) {
  const I = isolaS(); if (b.kind !== 'isola' || I.rov) return; I.rov = 1; I.vista = 1;
  const dentro = o => Object.keys(o || {}).filter(k => /^-?\d+,-?\d+$/.test(k) && n.inside(...k.split(',').map(Number))), structs = dentro(st.structs), conts = dentro(st.cont).filter(k => !st.structs[k]), pulisci = () => { for (const o of [st.mods, st.picked]) for (const k of dentro(o)) delete o[k]; dropLots(b.x0, b.y0, b.x1, b.y1); };
  if (structs.length || conts.length) rimettiRoba(b, n, structs, conts, pulisci); else pulisci();
  for (const [x, y] of MACERIE) if (!tileAt(n.x0 + x, n.y0 + y, st.mods).o) setTile(n.x0 + x, n.y0 + y, null, O.RUBBLE);
  sting('home'); log('Odore di polvere e di fiume. Il tetto è aperto in tre punti, i calcinacci coprono il pavimento, ma i muri sono spessi un braccio e reggono. Con pazienza questa può diventare casa.', '#8fb36a');
  log('«Isola: lavori», qui a destra, dice cosa serve per rimetterla a posto. Valgono anche i materiali lasciati a terra, nelle casse e nella barca ormeggiata.', '#e8d27a');
}
// i materiali: addosso, in ogni mucchio, mobile e cassa dell'isola, e sulle barche accostate alla riva
function isolaScorte() {
  const S = [], case_ = ['isola', 'faro'].flatMap(k => realBldsOf(k)).map(b => b.x0 + ',' + b.y0);
  for (const [k, o] of Object.entries(st.cont)) { if (k === st.packAt || !/^-?\d+,-?\d+$/.test(k)) continue; const [x, y] = k.split(',').map(Number); if (isPocket(x) ? case_.includes(pocketCorner(x, y).slice(0, 2).join()) : suIsola(x + .5, y + .5)) S.push([o, k]); }
  for (const b of blive.values()) if (!b.gone && b.cargo && Object.keys(b.cargo).length && isolaVicina(b)) S.push([b.cargo, 'vb' + b.id]);
  S.push([st.inv, null]); return S;
}
const isolaVicina = b => suIsola(b.x, b.y) || [0, 1, 2, 3, 4, 5, 6, 7].some(i => [7, 14].some(r => suIsola(b.x + Math.cos(i * .785) * r, b.y + Math.sin(i * .785) * r)));
const isolaNet = () => { const b = isolaB(), bk = b && bkOf(b); return bk ? nets().find(n => n.bks.has(bk)) || null : null; };
const isolaCaldo = n => Object.entries(st.structs).some(([k, s]) => isFocolare(s.id) && s.until > st.t && n.inside(...k.split(',').map(Number)));
function isolaPosto(x, y, ok) { // la casella pensata per quella cosa, o la libera più vicina se nel frattempo ci hai messo altro
  let best = null, bd = 6; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = Math.hypot(i, j), o = tileAt(x + i, y + j, st.mods).o; if (d < bd && (!o || o === O.RUBBLE || o === O.BUSH) && ok(x + i, y + j) && !N4DIR.some(([a, c]) => d && isDoor(tileAt(x + i + a, y + j + c, st.mods).o))) { bd = d; best = [x + i, y + j]; } }
  return best;
}
function isolaMetti(x, y, cosa, ok) {
  const p = isolaPosto(x, y, ok); if (!p) return null; const k = p + '', s = cosa.startsWith('s:') && cosa.slice(2);
  setTile(p[0], p[1], null, s ? O.STRUCT + STRUCT_IDS.indexOf(s) : O[cosa]); if (s) st.structs[k] = { id: s, t: st.t };
  if (s === 'cassa' || CONTAINER_LOOT[O[cosa]]) st.cont[k] = {}; delete st.picked[k]; return p;
}
function isolaCostruisci(id) {
  const U = OPERE[id], I = isolaS(), b = isolaB(), S = isolaScorte();
  if (!U || I.up[id] || !b || !isolaQui() || !U.att.every(isolaAtt) || !bastano(S, U.in) || (U.dopo || []).some(k => !I.up[k])) return;
  if (foesOnYou()) return log('Con qualcuno addosso non puoi metterti a lavorare.', '#d0643a');
  const [cx, cy] = centro(), n = innerOf(b, st.mods), inn = (x, y) => n.inside(x, y) && x > n.x0 && y > n.y0 && x < n.x1 && y < n.y1, fuori = (x, y) => suIsola(x + .5, y + .5) && !buildingAt(x, y, st.mods) && !groundBlocks(tileAt(x, y, st.mods).g);
  isolaEntra(b, n); closeModal(); path = null; spendi(S, U.in); sfxHammer(6); I.up[id] = 1;
  if (id === 'sgombero') { let q = 0; for (let y = n.y0; y <= n.y1; y++) for (let x = n.x0; x <= n.x1; x++) if (tileAt(x, y, st.mods).o === O.RUBBLE) { setTile(x, y, null, 0); q++; }
    const p = isolaMetti(n.start[0] - 2, n.start[1], 'BAG', inn); if (p) { const k = p + '', K = Math.max(.4, q / MACERIE.length); st.cont[k] = {}; for (const [i, m] of Object.entries(RECUPERO)) { const r = Math.ceil(m * K); st.cont[k][i] = r; } depoNote(k, 'Isola: materiale recuperato', 'asse', st.cont[k].asse); } }
  for (const [x, y, c] of U.dentro || []) isolaMetti(n.x0 + x, n.y0 + y, c, inn);
  if (id === 'corrente') { const q = quadro(bkOf(b), { n: b.n, door: [b.door[0] + .5, b.door[1] + .5] }); q.wired = 1; q.on = true; q.led = 15; netsC = null; netsTouch(); train('elettricita', 8); }
  if (id === 'pannelli') { for (const [x, y] of PANNELLI) { const p = isolaMetti(cx + x, cy + y, 's:solare', fuori); if (!p) continue; const s = st.structs[p + '']; placePower(s, ...p); s.bk = bkOf(b); s.wh = 350; } netsC = null; netsTouch(); train('elettricita', 8); }
  if (id === 'acqua') { I.h2o = 60; train('acqua', 5); }
  if (id === 'orto') { for (let j = 0; j < ORTO.h; j++) for (let i = 0; i < ORTO.w; i++) isolaMetti(cx + ORTO.x + i, cy + ORTO.y + j, 's:orto', fuori); train('coltivazione', 6); }
  if (id === 'stalla') { const R = STALLA, X = cx + R.x, Y = cy + R.y; I.hay = 6; for (const [i, c] of [[1, 'TROUGH'], [2, 'TROUGH']]) isolaMetti(X + i, Y, c, fuori); for (let i = 0; i < R.h; i++) for (const x of [0, R.w - 1]) if (i < 3) isolaMetti(X + x, Y + i, 'FENCE', fuori); }
  if (id === 'pontile') isolaMolo();
  for (const q of [st, horseNpc(), cargoNpc(), dogNpc()]) if (q && !walkable(Math.floor(q.x), Math.floor(q.y))) { const s = isPocket(q.x) ? inSpot(n) : findSpot(Math.floor(q.x), Math.floor(q.y), false).map(v => v + .5); [q.x, q.y] = s; }
  env = null; st.stats.built++; gev('b_isola'); train('ripari', 6); passTime(casaMins(U.mins)); save();
  log(`Isola: ${U.n[0].toLowerCase() + U.n.slice(1)}, fatto.${ISOLA_FATTO[id] ? ' ' + ISOLA_FATTO[id] : ''}`, '#8fb36a');
  if (Object.keys(OPERE).every(k => I.up[k]) && !I.finita) { I.finita = 1; sting('home'); log('Ti fermi sulla porta e guardi: il fuoco, le lampade, il fiume che gira intorno. Non manca più niente. È la prima casa vera da quando il mondo è finito.', '#e8d27a'); save(); }
  if (st.hp > 0) isolaPanel();
}
const ISOLA_FATTO = { sgombero: 'Accanto all\'ingresso hai ammucchiato quello che si può riusare.', tetto: 'Dentro torna il silenzio: non senti più il vento.', infissi: 'Chiudi le imposte: la fiamma dell\'accendino non trema.', camino: 'La prima fiamma tira bene. Accendilo da vicino, con la E.', acqua: 'Dal lavello esce un filo d\'acqua, poi un getto limpido.', corrente: 'Manca solo qualcosa che dia corrente.', pannelli: 'Il cavo passa sotto la porta. Le lampade si accendono.', pontile: 'Da oggi le barche si legano qui.', musica: 'Giri la manovella: un fruscio, poi una chitarra.', stalla: 'Nella mangiatoia ci sono già sei razioni di fieno.', orto: 'Fra tre giorni il primo raccolto.' };
const isolaAtt = k => has(k) || isolaScorte().some(([o]) => o[k] > 0);
const isolaBuio = net => !canGive(net, 5);
function isolaPanel() {
  const I = isolaS(), b = isolaB(); if (!b) return; const S = isolaScorte(), on = isolaQui(), up = I.up, net = isolaNet(), cap = net ? capOf(net) : 0, fatti = Object.keys(OPERE).filter(k => up[k]), n = innerOf(b, st.mods), foe = foesOnYou();
  const need = U => [...Object.entries(U.in).map(([i, q]) => `<span class="${quanti(S, i) >= q ? 'ok' : 'no'}">${ITEMS[i].n} ${quanti(S, i)}/${q}</span>`), ...U.att.map(i => `<span class="${isolaAtt(i) ? 'ok' : 'no'}">attrezzo: ${ITEMS[i].n}</span>`)].join(' · ');
  const opera = id => { const U = OPERE[id], no = (U.dopo || []).filter(k => !up[k]).map(k => OPERE[k].n.toLowerCase()), ok = on && !foe && !no.length && U.att.every(isolaAtt) && bastano(S, U.in);
    return [ok ? 0 : no.length ? 2 : 1, `<div class="it"><div>${U.n} (${fmtH(casaMins(U.mins) / 60)})<small>${U.d}</small><div class="need">${need(U)}${no.length ? ` · <span class="no">prima: ${no.join(', ')}</span>` : ''}</div></div><div class="row"><button data-is="up:${id}" ${ok ? 'class="pri"' : 'disabled'}>Fai</button></div></div>`]; };
  const row = (id, l, d, ok, btn) => `<div class="it"><div>${l}<small>${d}</small></div><div class="row"><button data-is="${id}" ${ok && on ? '' : 'disabled'}>${btn}</button></div></div>`;
  let html = `<p class="k">Lavori fatti: <strong>${fatti.length} su ${Object.keys(OPERE).length}</strong>${up.acqua ? ` · acqua: <strong>${Math.round(I.h2o)} / ${ACQUA_MAX} l</strong>` : ''}${up.stalla ? ` · fieno: <strong>${I.hay} razioni</strong>` : ''}${up.corrente ? ` · corrente: <strong>${cap ? `batterie al ${Math.round(stored(net) / cap * 100)}%` : 'nessuna'}</strong>` : ''}${isolaCaldo(n) ? ' · <strong>fuoco acceso</strong>' : ''}</p>`;
  const A = [];
  if (up.acqua) A.push(row('secchio', 'Pompa a mano in cisterna', I.h2o >= ACQUA_MAX ? 'La cisterna è piena' : '60 litri in 20 minuti, attraverso il filtro. È fatica', I.h2o < ACQUA_MAX && st.energy > 8, 'Pompa'));
  if (up.pompa) A.push(row('pompa', `Pompa elettrica: ${I.pompa ? 'accesa' : 'spenta'}`, I.h2o >= ACQUA_MAX ? 'La cisterna è piena: è ferma' : isolaBuio(net) ? 'Adesso non c\'è corrente' : 'Lavora quando le batterie hanno più di un terzo di carica', true, I.pompa ? 'Spegni' : 'Accendi'));
  const sporchi = isolaVetri(); if (sporchi.some(s => s.dirt > .12)) A.push(row('vetri', 'Pulisci i pannelli solari', `Neve e cenere ne coprono il ${Math.round(Math.max(...sporchi.map(s => s.dirt || 0)) * 100)}%: così rendono poco`, true, 'Pulisci'));
  if (up.stalla) A.push(row('fieno', 'Metti fieno nella mangiatoia', I.hay >= FIENO_MAX ? 'È piena' : `Sull'isola ne hai ${quanti(S, 'fieno')}. I cavalli lo mangiano da soli`, I.hay < FIENO_MAX && quanti(S, 'fieno') > 0, 'Riempi'));
  if (up.corrente) A.push(row('quadro', 'Impianto elettrico', 'Pannelli, batterie, luci', isolaIn(), 'Apri'));
  if (A.length) html += `<div class="list">${A.join('')}</div>`;
  const F = Object.keys(OPERE).filter(k => !up[k]).map(opera).sort((p, q) => p[0] - q[0]);
  html += F.length ? `<h4>Lavori da fare</h4><div class="list">${F.map(f => f[1]).join('')}</div>` : '<p>Non manca più niente: questa è casa.</p>';
  if (fatti.length) html += `<p class="need">Già fatto: ${fatti.map(k => OPERE[k].n.toLowerCase()).join(', ')}.</p>`;
  html += `<p class="need">${on ? 'Valgono i materiali e gli attrezzi che hai addosso, quelli a terra, nei mobili e nelle casse dell\'isola, e quelli sulle barche accostate alla riva.' : 'Per lavorare devi essere sull\'isola.'}</p>`;
  openModal('La casa sull\'isola', html, x => x.querySelectorAll('[data-is]').forEach(e => e.onclick = () => isolaAct(e.dataset.is)));
}
const isolaVetri = () => (isolaNet()?.src || []).filter(s => SRC[s.id].sun);
function isolaAct(a) {
  const I = isolaS(); if (a.startsWith('up:')) return isolaCostruisci(a.slice(3));
  if (a === 'secchio') { I.h2o = Math.min(ACQUA_MAX, I.h2o + 60); st.energy = Math.max(0, st.energy - 3); train('acqua', 1); passTime(20); log(`Pompi a braccia finché le spalle bruciano. In cisterna ci sono ${Math.round(I.h2o)} litri.`, '#8fb36a'); }
  if (a === 'vetri') { for (const s of isolaVetri()) s.dirt = 0; passTime(10); netsTouch(); log('Passi un panno sui vetri dei pannelli: tornano a luccicare.', '#8fb36a'); }
  if (a === 'pompa') I.pompa = I.pompa ? 0 : 1;
  if (a === 'fieno') { const S = isolaScorte(), q = Math.min(FIENO_MAX - I.hay, quanti(S, 'fieno')); spendi(S, { fieno: q }); I.hay += q; passTime(5); log(`Riempi la mangiatoia: ${I.hay} razioni.`, '#8fb36a'); }
  if (a === 'quadro') { closeModal(); const net = isolaNet(); return net ? openPower() : log('Il quadro è pronto, ma non c\'è niente che dia corrente: servono i pannelli, un generatore o una batteria.'); }
  if (st.hp > 0) isolaPanel();
}
const ISOLA_USE = { [O.QUADRO]: 'la casa: lavori e impianti', [O.BED]: 'dormi nel letto', [O.LAVELLO]: 'bevi e riempi le bottiglie', [O.DOCCIA]: 'fai una doccia', [O.WC]: 'usa il bagno', [O.LAVATRICE]: 'lava e asciuga i vestiti', [O.SOFA]: 'siediti sul divano', [O.LIBRERIA]: 'leggi un libro' };
const isolaName = (x, y) => isPocket(x) && ISOLA_USE[tileAt(x, y, st.mods).o] && isolaIn() ? ISOLA_USE[tileAt(x, y, st.mods).o] : null;
function isolaUse(o) { // true: gestito qui
  const n = ISOLA_USE[o] && isolaIn(); if (!n) return false; const I = isolaS(), net = isolaNet(), eq = eco(), no = m => { log(m, '#d0643a'); return true; }, ok = m => { log(m, '#8fb36a'); return true; }, calma = h => { st.calmUntil = Math.max(st.calmUntil || 0, st.t + h * 60); };
  if (o === O.QUADRO) { isolaPanel(); return true; }
  if (o === O.BED) { sleep(1, isolaCaldo(n) ? 'ti infili sotto le coperte, con il fuoco che scoppietta di là e il fiume tutt\'intorno' : 'ti infili sotto le coperte e ascolti il fiume che gira intorno all\'isola'); return true; }
  if (o === O.SOFA) { if (isolaCaldo(n) && !st.siege) calma(1); openWait(); return true; }
  if (o === O.LIBRERIA) { if (!inAssalto()) { passTime(60); st.energy = Math.min(100, st.energy + 3); calma(4); const s = ['soccorso', 'coltivazione', 'elettricita', 'meccanica', 'acqua'][day() % 5]; if (I.letto !== day()) { I.letto = day(); train(s, 4); return ok(`Un'ora con un vecchio manuale: ${SKILLS[s].n.toLowerCase()}. Qualcosa ti resta in testa.`); } return ok('Un\'ora con un romanzo ingiallito. Per sessanta pagine il mondo è un altro.'); } return no('Non è il momento.'); }
  if (o === O.LAVELLO) { if (I.h2o < 1) return no('Il rubinetto gorgoglia e basta: la cisterna è vuota. Pompa a mano dal pannello dei lavori.');
    const dr = Math.min(I.h2o, (100 - st.water) / 80); I.h2o -= dr; st.water = Math.min(100, st.water + dr * 80); const m = Math.min(st.inv.bottiglia || 0, Math.floor(I.h2o / BOTT_L)); if (m) { add('bottiglia', -m); add('acqua_filtrata', m); I.h2o -= m * BOTT_L; } passTime(3 + m);
    return ok(`Acqua fredda e pulita: bevi finché ne hai voglia${m ? ` e riempi ${m === 1 ? 'una bottiglia' : m + ' bottiglie'}` : ''}. In cisterna: ${Math.round(I.h2o)} litri.`); }
  if (o === O.WC) { if (I.h2o < 8) return no('In cisterna non c\'è acqua per lo scarico.'); I.h2o -= 8; passTime(8); return ok('Una porta che si chiude, uno specchio, lo scarico che funziona. Ti eri dimenticato quanto conta.'); }
  if (o === O.DOCCIA) { if (I.h2o < 40) return no(`Per una doccia servono 40 litri, in cisterna ce ne sono ${Math.round(I.h2o)}.`); const fuoco = isolaCaldo(n), el = !fuoco && canGive(net, 300); I.h2o -= 40; if (el) give(net, 300, eq); passTime(15); st.wet = 0;
    if (!fuoco && !el) { st.warm = Math.max(5, st.warm - 12); return ok('L\'acqua è gelida e ti toglie il fiato, ma la cenere scivola via. Con il fuoco acceso, o con la corrente, sarebbe calda.'); }
    st.warm = Math.max(st.warm, 85); calma(3); return ok('Acqua calda. Resti sotto finché il vetro non si appanna: la cenere scivola via nello scarico, e con lei un pezzo di tutto questo.'); }
  if (o === O.LAVATRICE) { if (I.h2o < 30 || !canGive(net, 250)) return no(I.h2o < 30 ? 'Servono 30 litri d\'acqua in cisterna.' : 'Non c\'è abbastanza corrente per un lavaggio.'); I.h2o -= 30; give(net, 250, eq); passTime(60); st.wet = 0; st.warm = Math.min(100, st.warm + 8); return ok('Un\'ora di lavaggio, poi li stendi davanti al fuoco. I vestiti sanno di sapone.'); }
  return false;
}
function isolaMinute() { // la pompa, i dischi: la pompa lavora anche quando non ci sei
  const I = st.isola; if (!I) return;
  if (I.up.pompa && I.pompa && I.h2o < ACQUA_MAX) { const n = isolaNet(), cap = n ? capOf(n) : 0; if (n && (genW(n) || cap && stored(n) / cap > .35) && canGive(n, 1)) { give(n, 1, eco()); I.h2o = Math.min(ACQUA_MAX, I.h2o + 1.5); } }
  if (gram) { gram.mins++; st.energy = Math.min(100, st.energy + .02); if (gram.mins >= 20) st.calmUntil = Math.max(st.calmUntil || 0, st.t + CALM_H * 60); }
}
function isolaEnv(e) { // com'è vivere qui, per computeEnv
  if (!suIsola(gx(), gy()) || st.boat || st.below) return; e.isola = true; const up = st.isola?.up || {};
  if (e.b?.kind !== 'isola') { if (!e.b && e.where === 'all\'aperto') { e.where = 'sull\'isola'; const R = STALLA, [cx, cy] = centro(); if (up.stalla && st.x > cx + R.x && st.x < cx + R.x + R.w && st.y > cy + R.y && st.y < cy + R.y + R.h) { e.shelter *= .7; e.where = 'sotto la tettoia'; } } return; }
  if (!up.tetto) e.shelter = Math.max(e.shelter, .35);
  const fuochi = Object.entries(st.structs).filter(([k, s]) => isFocolare(s.id) && s.until > st.t && e.b.inside(...k.split(',').map(Number))).length;
  if (fuochi) e.heat = Math.max(e.heat, up.infissi ? 10 + fuochi * 5 : 5); // a finestre chiuse il caldo arriva in ogni stanza
}
// quanto è difficile arrivarci: chi vuole entrare deve avere una barca, e volerlo davvero
const isolaRaid = () => suIsola(gx(), gy()) && !st.below ? isolaUp('difesa') ? .01 : .04 : 1;
// ---------- il grammofono ----------
function isolaDischi() {
  const L2 = melodiesOf('chitarra').slice(0, 4);
  openModal('Grammofono', `<p>Quattro dischi pesanti, nella carta marrone. Ci vuole una manovella, non la corrente.</p><div class="list">${L2.map(m => `<div class="it"><div>${esc(m.n)}<small>${esc(m.d)}</small></div><div class="row"><button data-gr="${m.id}"${gram?.mel === m.id ? ' class="pri"' : ''}>${gram?.mel === m.id ? 'Sta suonando' : 'Metti su'}</button></div></div>`).join('')}</div><p class="need">La musica va avanti mentre fai altro in casa. Dopo un po' ti rilassa.</p><div class="row">${gram ? '<button id="grOff">Alza la puntina</button>' : ''}<button id="grNo">Chiudi</button></div>`, b => {
    b.querySelectorAll('[data-gr]').forEach(x => x.onclick = () => { closeModal(); isolaSuona(x.dataset.gr); });
    b.querySelector('#grNo').onclick = () => closeModal(); const o = b.querySelector('#grOff'); if (o) o.onclick = () => { isolaZitto(); isolaDischi(); }; });
}
function isolaSuona(mel) {
  isolaZitto(); sterStop(); if (perf) endPerf(); const s = sfxStage(true); let pl = null;
  if (s) { const A = s.A, hp = A.createBiquadFilter(), lp = A.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 320; lp.type = 'lowpass'; lp.frequency.value = 2600; hp.connect(lp).connect(s.dest); pl = player(A, hp, 'chitarra', [mel, ...melodiesOf('chitarra').slice(0, 4).map(m => m.id).filter(k => k !== mel)]); } // la voce stretta della tromba
  gram = { mel, pl, mins: 0 }; duckMusic(.1); log('Giri la manovella, appoggi la puntina. Un fruscio, poi la musica riempie la casa.', '#e8d27a');
}
function isolaZitto() { if (!gram) return; gram.pl?.stop(.6); gram = null; if (!ster) duckMusic(1); }
function isolaGira() { if (!isolaIn() || perf || ster) return isolaZitto(); gram.pl?.pump(); }
// ---------- i barconi di Lecco ----------
// Tre grandi barche ormeggiate alle boe, al largo del lungolago: senza passerella, ci si arriva solo dall'acqua (numeri, rotte e disegno in barcone.js).
// st.boat: sei al timone; st.below: sei sotto coperta (l'interno è una zona a parte, come negli edifici, e st.door è dove galleggia la barca).
// b.tow: la barca con cui sei arrivato, legata a poppa. b.deck: il kayak (o la canoa) issato a bordo, che ha su = id del barcone. Un cavallo a bordo ha ab = id del barcone, e resta fermo nel ricovero di prua o nella stalla di sotto.
const isBarge = b => b?.type === 'barcone', bargeBelow = () => st.below ? boatOf(st.below) : null, bargeOn = () => bargeBelow() || (isBarge(myBoat()) ? myBoat() : null);
const barges = () => st.barges ? Object.values(st.boats || {}).filter(isBarge) : [];
const moored = b => b.lock || !!b.moor; // incatenato alla sua boa, o ormeggiato da te
const deckOf = g => { const t = g.deck && boatOf(g.deck); return t && !t.gone ? t : null; };
// la barca leggera che si può issare: quella a poppa, o una accanto allo scafo (anche a riva, a barcone ormeggiato)
const issabile = g => deckOf(g) ? null : [boatOf(g.tow), ...[...blive.values()].filter(t => t.id !== st.boat && boatDist(g, t.x, t.y) < 5)].find(t => t && !t.gone && !t.su && !t.lock && BOATS[t.type].deck) || null;
function issa(g, t) { bTouch(t); t.su = g.id; t.fill = 0; g.deck = t.id; if (g.tow === t.id) g.tow = null; if (st.drag === t.id) st.drag = null; bargeStep(0); }
function cala(g) { const t = deckOf(g); g.deck = null; if (!t) return null; delete t.su; const sp = accanto(g, t); if (sp) [t.x, t.y] = sp; t.ang = g.ang; return t; }
function accanto(b, t) { // dove galleggia una barca legata al barcone: a poppa o di fianco
  const l = BOATS[t.type].l / 2, w = BOATS[t.type].w / 2;
  for (const [k, q] of [[-10.6 - l, 0], [-6, -2.9 - w], [-6, 3.3 + w]]) { const x = b.x + Math.cos(b.ang) * k - Math.sin(b.ang) * q, y = b.y + Math.sin(b.ang) * k + Math.cos(b.ang) * q; if (boatable(Math.floor(x), Math.floor(y))) return [x, y]; }
  return null;
}
const bargeN = b => `Barcone «${b.name}»`, bargeInn = b => innerOf(bargeOut(b.slot * 256, 0), st.mods);
const hullHit = (x, y, k = .35) => { if (st.barges) for (const b of blive.values()) if (isBarge(b) && b.id !== st.boat && Math.abs(b.x - x) < 14 && Math.abs(b.y - y) < 14 && boatDist(b, x, y) < k) return true; return false; };
const WIDE = [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, 2], [2, -2], [-2, -2]];
function sailable(x, y) { // dove passa la barca su cui sei
  if (!boatable(x, y) || hullHit(x + .5, y + .5, BOATS[myBoat()?.type]?.wide || .5)) return false;
  return !BOATS[myBoat()?.type]?.wide || WIDE.every(([a, c]) => boatable(x + a, y + c));
}
const hullWet = (x, y, a) => [-8.5, -4.5, 4.5, 8.5].every(k => boatable(Math.floor(x + Math.cos(a) * k), Math.floor(y + Math.sin(a) * k)));
let bargeT = 0, rotteC = null;
function bargeSpot(x0, y0, ang, R, far = 0) { // il posto più vicino dove un barcone galleggia largo
  for (let r = 0; r <= R; r += 4) for (let i = 0, n = Math.max(1, Math.ceil(r)); i < n; i++) {
    const a = i / n * 6.283, x = x0 + Math.cos(a) * r, y = y0 + Math.sin(a) * r; if (!hullWet(x, y, ang) || !WIDE.every(([p, q]) => boatable(Math.floor(x + p), Math.floor(y + q)))) continue;
    if (far && [0, 1, 2, 3, 4, 5, 6, 7].some(k => tileAt(Math.floor(x + Math.cos(k * .785) * far), Math.floor(y + Math.sin(k * .785) * far), st.mods).g !== G.WATER)) continue;
    if (barges().some(o => Math.hypot(o.x - x, o.y - y) < (far ? 34 : 12) && Math.hypot(o.x - x0, o.y - y0) > .1)) continue;
    return [x, y]; }
  return null;
}
function bargeSite(dt) { // la prima volta che arrivi da quelle parti
  if (st.barges) { if ((bargeT -= dt) <= 0) { bargeT = 1; kayakSite(); } return; }
  if ( isPocket(st.x) || (bargeT -= dt) > 0) return; bargeT = 1;
  const T = d => { const [x, y] = toKm(d.lon, d.lat); return [x / TILE, y / TILE]; }, P = BARGES.map(T); if (Math.hypot(P[0][0] - gx(), P[0][1] - gy()) > 700) return;
  if (P.some(([x, y]) => [[0, 0], [60, 60], [-60, 60], [60, -60], [-60, -60]].some(([a, c]) => !realCovers(Math.floor((x + a) / L), Math.floor((y + c) / L)) && !osmFail.has(Math.floor((x + a) / OSM_TILE) + ',' + Math.floor((y + c) / OSM_TILE))))) return;
  st.barges = 1;
  P.forEach(([x, y], i) => { const sp = bargeSpot(x, y, BARGES[i].ang, 200, 20); if (!sp) return; const b = bTouch(newBarge(i, ...sp));
    for (const [id, o] of blive) if (!st.boats[id] && boatDist(b, o.x, o.y) < 7) blive.delete(id); });
  env = null; save();
}
// Due kayak tirati in secco, uno sul lungolago e uno a Malgrate, accanto ai moli: per arrivare ai barconi non serve nuotare
const KAYAK_RIVA = [[45.85408, 9.38835], [45.85358, 9.37475]];
function kayakSite() {
  if (!st.barges || st.kayakRiva === 3 || isPocket(st.x)) return;
  KAYAK_RIVA.forEach(([lat, lon], i) => { if (st.kayakRiva & 1 << i) return; const [kx, ky] = toKm(lon, lat), X = kx / TILE, Y = ky / TILE;
    if (Math.hypot(X - gx(), Y - gy()) > 900 || ![[0, 0], [75, 75], [-75, 75], [75, -75], [-75, -75]].every(([a, c]) => realCovers(Math.floor((X + a) / L), Math.floor((Y + c) / L)))) return;
    let s = null; for (let r = 0; r <= 60 && !s; r += 12) for (let k = 0; k < 8 && !s; k++) { s = shoreNear(X + Math.cos(k * .785) * r, Y + Math.sin(k * .785) * r); if (s && [...blive.values()].some(o => !o.su && Math.hypot(o.x - s[0], o.y - s[1]) < 6)) s = null; }
    st.kayakRiva |= 1 << i; if (!s) return; const [x, y, nx, ny] = s;
    bTouch({ id: 'kayak_riva' + i, type: 'kayak', x: x - nx * 1.3, y: y - ny * 1.3, ang: Math.atan2(ny, nx) + Math.PI / 2, c: BOATS.kayak.cols[i], cond: 85, fill: 0, cargo: {}, oar: true, lock: false, eng: 0 }); });
}
function bargeShore(b, tx, ty) { // l'asciutto a portata della passerella
  const X = Math.floor(b.x), Y = Math.floor(b.y); let best = null, bd = 1e9; tx ??= b.x; ty ??= b.y;
  for (let y = Y - 13; y <= Y + 13; y++) for (let x = X - 13; x <= X + 13; x++) { if (boatDist(b, x + .5, y + .5) > 2.4) continue; const d = Math.hypot(x + .5 - tx, y + .5 - ty); if (d < bd && dryAt(x, y)) { bd = d; best = [x + .5, y + .5]; } }
  return best;
}
const bargeHorses = b => [st.parkedHorse, st.cargoHorse].filter(r => r && (!b || r.ab === b.id));
function horseAboard(r, n, b) { r.ab = b.id; r.tied = true; r.wait = false; if (n) { n.call = null; n.tied = n.aboard = true; n.follow = n.moving = false; n.trail = null; } }
function horseAshore(r, sp) { // scende (o si tuffa) e torna a seguirti
  const n = r === st.cargoHorse ? cargoNpc() : horseNpc(); delete r.ab; r.tied = false; r.x = sp[0]; r.y = sp[1];
  if (n) { n.x = sp[0]; n.y = sp[1]; n.tied = n.aboard = false; n.follow = true; n.trail = null; }
}
function boardBarge(b) {
  if (st.boat === b.id || st.below === b.id) return;
  if (st.packAt) return log('Prima riprendi lo zaino.');
  if (aim) endAim();
  const from = myBoat(), wasDry = !from && !waterHere(), wd = waterHere(), rode = !!st.horse;
  if (from) { from.on = false; sfxEngine(null); bTouch(from); const altra = boatOf(b.tow); // a poppa ce n'è già un'altra: una delle due, se è leggera, si issa
    b.tow = from.id; if (altra && !altra.gone && altra !== from) { const su = !deckOf(b) && [from, altra].find(t => BOATS[t.type].deck); if (su) { issa(b, su); if (su === from) b.tow = altra.id; } } }
  if (st.horse) { const h = st.horse; st.parkedHorse = { ...h, x: st.x, y: st.y, tied: true }; st.horse = null; st.running = false; }
  bTouch(b); b.seen = 1; st.drag = null; st.boat = b.id; st.x = b.x; st.y = b.y; st.dir = b.ang; boatV = 0; path = null; action = null; st.hidden = false; waterC.k = ''; waterWas = 0; env = null; closeModal();
  const up = []; for (const r of bargeHorses()) { if (r.ab === b.id) continue; const n = r === st.cargoHorse ? cargoNpc() : horseNpc(); if (n ? !n.tied && n.follow && Math.hypot(n.x - b.x, n.y - b.y) < 60 : rode && r === st.parkedHorse) { horseAboard(r, n, b); up.push(r.name); } }
  bargeStep(0);
  log(`${from ? `Ti affianchi, ${from.su ? `tiri su ${boatLow(from)}` : `leghi ${boatLow(from)} a poppa`} e ti issi a bordo` : wasDry ? 'Sali dalla passerella' : 'Afferri la scaletta di poppa e ti tiri su, grondante'}: barcone «${b.name}».${dogNpc() && !dogNpc().tied && Math.hypot(dogNpc().x - b.x, dogNpc().y - b.y) < 60 ? ` ${st.dog.name} salta su e si scrolla.` : ''}${up.length ? ` ${up.join(' e ')} ${up.length > 1 ? 'salgono' : 'sale'} dalla piattaforma a pelo d'acqua e ${up.length > 1 ? 'vanno' : 'va'} nel ricovero di prua, sulla paglia.` : ''}`, '#8fb36a');
  if (wd > 1 || (st.wet || 0) > 50) log('Sotto coperta ci sono una stufa, una doccia calda e un letto vero. Premi E per scendere.', '#e8d27a');
  if (from && issabile(b) === from) log(`${boatN(from)}: puoi issarlo a bordo, dal pannello del barcone. Così non resta in acqua e viene con te ovunque.`, '#e8d27a');
  if (saidOnce('bargeHow')) log(`Dal timone (clic destro sul barcone): motore, ormeggio, rotte lunghe. ${b.lock ? 'È incatenato alla boa: per muoverti devi liberarlo.' : ''}`, '#e8d27a');
  save();
}
function goBelow(b) {
  const from = [st.x, st.y]; st.below = b.id; st.door = [Math.floor(b.x), Math.floor(b.y)]; st.boat = null; sfxEngine(null); closeModal();
  [st.x, st.y] = inSpot(bargeInn(b)); st.dir = -Math.PI / 2; crossed(from); chasers = []; keyHold.add('s').add('arrowdown'); waterC.k = ''; waterWas = 0; boatV = 0; sfxDoor(true); bargeStep(0);
  if (!b.vis) { b.vis = 1; sting('home'); log(`Sotto coperta del «${b.name}»: legno lucido, un salone con la cucina, cabine con letti veri, bagno, ricovero per i cavalli. ${b.batt > 5 ? 'Il quadro di bordo, accanto alla scala, accende luci e stufa.' : 'Le batterie sono quasi a terra: il motore o il sole le ricaricano.'}`, '#8fb36a'); }
}
function goUp() {
  const b = bargeBelow(), from = [st.x, st.y]; st.below = null; st.boat = b.id; st.x = b.x; st.y = b.y; st.dir = b.ang; crossed(from); chasers = []; for (const k of ['s', 'arrowdown', 'w', 'arrowup']) keyHold.add(k); waterC.k = ''; sfxDoor(false); bargeStep(0);
}
function leaveBarge(how, to) { // 'riva', 'barca' (quella legata a poppa), 'kayak' (quella issata) o 'tuffo'
  const b = bargeOn(); if (!b) return false; if (st.below) goUp(); closeModal();
  const mine = bargeHorses(b), nm = mine.map(r => r.name).join(' e '), tow = how === 'kayak' ? cala(b) : boatOf(b.tow);
  if (how === 'riva') { const sp = to || bargeShore(b); if (!sp) { log('Sei troppo lontano dalla riva: avvicinati, oppure scendi in acqua.'); return false; }
    if (b.on) { b.on = false; sfxEngine(null); } st.boat = null; [st.x, st.y] = sp; path = null; action = null; waterC.k = ''; stepX = null;
    if (!b.stay) mine.forEach((r, i) => horseAshore(r, horseSpot(sp[0] + 1 + i, sp[1] + 1) || sp)); const d = dogNpc(); if (d && !d.tied) { d.x = sp[0]; d.y = sp[1]; }
    if (!moored(b)) b.moor = [...sp, 1];
    log(`Leghi le cime a riva, metti fuori la passerella e scendi.${mine.length ? b.stay ? ` ${nm}: a bordo, al caldo.` : ` ${nm} ${mine.length > 1 ? 'scendono' : 'scende'} con te.` : ''} Il barcone resta ormeggiato qui.`); save(); return true; }
  if (!moored(b)) log('Non è ormeggiato: il vento lo sposterà. Se lo lasci a lungo, prima getta l\'ancora.', '#e8d27a');
  if (b.on) { b.on = false; sfxEngine(null); }
  if (how === 'kayak' && !tow) return false;
  if ((how === 'barca' || how === 'kayak') && tow && !tow.gone) { if (how === 'barca') b.tow = null; st.boat = null; const sp = launchSpot(tow) || [tow.x, tow.y]; st.boat = tow.id; [st.x, st.y] = sp; tow.x = st.x; tow.y = st.y; boatV = 0; path = null; action = null; waterC.k = '';
    log(`${how === 'kayak' ? 'Lo cali col paranco, scendi dalla scaletta e ci sali' : 'Molli la cima e passi su'}: ${boatLow(tow)}.${mine.length ? ` ${nm}: ti ${mine.length > 1 ? 'aspettano' : 'aspetta'} a bordo.` : ''}`); return true; }
  for (const [k, q] of [[-11, 0], [0, 4], [0, -4], [-7, 4], [-7, -4], [11, 0]]) { const x = b.x + Math.cos(b.ang) * k - Math.sin(b.ang) * q, y = b.y + Math.sin(b.ang) * k + Math.cos(b.ang) * q; if (!boatable(Math.floor(x), Math.floor(y))) continue;
    st.boat = null; st.x = x; st.y = y; path = null; action = null; waterC.k = ''; stepX = null; log(`Scendi dalla scaletta di poppa ed entri in acqua: ti si mozza il fiato.${mine.length ? ` ${nm}: a bordo, all'asciutto. Se da riva fischi (.) ti ${mine.length > 1 ? 'raggiungono' : 'raggiunge'} a nuoto.` : ''}`, '#9ac3e0'); return true; }
  return false;
}
let bargeSpots = null;
function bargeObjs(inn) { // dove sono fornelli, banco e mangiatoie sotto coperta
  if (bargeSpots?.k === inn.x0 + ',' + inn.y0) return bargeSpots; const s = { k: inn.x0 + ',' + inn.y0, stove: [], bench: [], stalls: [] };
  for (let y = inn.y0; y <= inn.y1; y++) for (let x = inn.x0; x <= inn.x1; x++) { const o = tileAt(x, y, st.mods).o; if (o === O.STOVE) s.stove.push([x + .5, y + .5]); if (o === O.ATTREZZI) s.bench.push([x + .5, y + .5]); if (o === O.TROUGH) s.stalls.push([x + .5, y + 2.1]); }
  return bargeSpots = s;
}
function bargeStep(dt) { // dopo il movimento, anche da sotto coperta
  if (st.below && (!isPocket(st.x) || !bargeBelow())) st.below = null;
  if (!st.barges) return; const on = bargeOn();
  if (on && on.fix && realCovers(Math.floor(on.x / L), Math.floor(on.y / L))) { delete on.fix; // arrivati con una rotta lunga: ora che c'è la mappa vera, il barcone si mette dove galleggia
    const sp = bargeSpot(on.x, on.y, on.ang, 160); if (sp) { [on.x, on.y] = sp; if (st.below) st.door = sp.map(Math.floor); else [st.x, st.y] = sp; } }
  const b2 = st.below ? on : null, inn = b2 && bargeInn(b2), S = inn && bargeObjs(inn);
  [st.parkedHorse, st.cargoHorse].forEach((r, i) => { if (!r) return; const n = i ? cargoNpc() : horseNpc();
    if (!r.ab) { if (on && !st.below && n && n.follow && !n.tied && boatDist(on, n.x, n.y) < 5) { horseAboard(r, n, on); log(`${r.name} sale dalla piattaforma di poppa e si scrolla.`, '#8fb36a'); } else return; }
    const b = boatOf(r.ab); if (!b) { delete r.ab; r.tied = false; if (n) n.aboard = false; return; }
    const [k, q] = DECK.horses[i], c = Math.cos(b.ang), s = Math.sin(b.ang), at = S && b === b2 ? S.stalls[i] || S.stalls[0] : [b.x + c * k - s * q, b.y + s * k + c * q];
    [r.x, r.y] = at; r.tied = true; if (n) { [n.x, n.y] = at; n.dir = S && b === b2 ? -Math.PI / 2 : b.ang; n.tied = n.aboard = true; n.follow = n.moving = false; } });
  for (const b of barges()) { const t = b.tow && boatOf(b.tow); if (b.tow && (!t || t.gone)) { b.tow = null; continue; } if (!t) continue; const sp = accanto(b, t); if (sp) { [t.x, t.y] = sp; t.ang = b.ang; } }
  for (const b of barges()) { const t = deckOf(b); if (!t) { b.deck = null; continue; } t.su = b.id; t.x = b.x; t.y = b.y; t.ang = b.ang; } // quella issata va dove va il barcone
  if (!on && !isPocket(st.x)) for (const b of barges()) if (!b.seen && Math.hypot(b.x - st.x, b.y - st.y) < 130) { b.seen = 1; if (!st.bargeTold) { st.bargeTold = 1; sting('discover'); log('Al largo del lungolago ci sono tre barconi enormi, incatenati alle boe. Nessuna passerella: per salirci bisogna arrivarci dall\'acqua, a nuoto o con una barca.', '#e8d27a'); save(); } }
}
function bargeDrift(b, w, here) { // senza ormeggio e a motore spento il vento lo porta via, piano, finché non trova la riva
  if (moored(b) || b.on || w.wind < .15 || Math.hypot(b.x - gx(), b.y - gy()) > 1200 || !realCovers(Math.floor(b.x / L), Math.floor(b.y / L))) return;
  const a = hash(day(), 7, 3) * 6.283, d = 4 + w.wind * 14; let x = b.x, y = b.y;
  for (let k = 1; k <= d; k++) { const nx = b.x + Math.cos(a) * k, ny = b.y + Math.sin(a) * k; if (!hullWet(nx, ny, b.ang) || barges().some(o => o !== b && Math.hypot(o.x - nx, o.y - ny) < 22)) break; x = nx; y = ny; }
  if (x === b.x && y === b.y) return; b.x = x; b.y = y; if (here) { if (st.below) st.door = [Math.floor(x), Math.floor(y)]; else [st.x, st.y] = [x, y]; if (saidOnce('drift')) log('Il barcone scarroccia: il vento lo spinge piano sull\'acqua. Ormeggialo dal quadro di bordo.', '#e8d27a'); }
}
// da dove si può fare il pieno con un tubo, a barcone ormeggiato: mezzi diesel qui vicino, la cisterna di un porto, un altro barcone
function bargeTanks(b) {
  const out = [], P = PORTI.find(([, lat, lon]) => { const [x, y] = toKm(lon, lat); return Math.hypot(x / TILE - b.x, y / TILE - b.y) < 350; });
  if (P) { const l = (st.porti ||= {})[P[0]] ??= Math.round(60 + hash(PORTI.indexOf(P), 11, 5) * 160); if (l >= 1) out.push({ n: `la cisterna del porto di ${P[0]}`, l, take: q => { st.porti[P[0]] = l - q; } }); }
  for (const v of vlive.values()) if (v.fuelType === 'gasolio' && v.fuel >= 1 && Math.hypot(v.x - b.x, v.y - b.y) < 45) out.push({ n: vehName(v).toLowerCase(), l: v.fuel, take: q => { v.fuel -= q; vTouch(v); } });
  for (const o of barges()) if (o !== b && o.fuel >= 1 && Math.hypot(o.x - b.x, o.y - b.y) < 45) out.push({ n: `il barcone «${o.name}»`, l: o.fuel, take: q => { o.fuel -= q; } });
  return out;
}
function bargeMinute() { // batterie, serbatoi, stufa, reti: anche quando non sei a bordo
  if (!st.barges) return; const w = wx(), sun = sunK(sunElev(st.t), w), here = bargeOn(), dirt = dirtRate(w, day());
  for (const b of barges()) {
    const run = b.on && !(inViaggio && here === b);
    b.dirt = Math.max(0, Math.min(1, (b.dirt || 0) + dirt - (w.phase === 'pioggia' && st.t > RAIN1 ? w.precip * .02 : 0)));
    b.batt += (panK(b) * sun + (b.on ? USE.eng : 0) - (b.luci ? USE.luci : 0) - (b.stufa ? USE.stufa : 0) - (b.pota ? USE.pota : 0)) / 60; b.fuel -= ((run ? USE.idleL : 0) + (b.stufa ? USE.stufaL : 0)) / 60;
    if (b.pota) { b.h2o = Math.min(H2O_MAX, b.h2o + USE.potaL / 60); if (b.h2o >= H2O_MAX) b.pota = false; }
    b.batt = Math.max(0, Math.min(battMax(b), b.batt)); b.fuel = Math.max(0, b.fuel);
    if (!inViaggio && st.t % 60 === 0) bargeDrift(b, w, here === b);
    if (b.batt <= 0 && (b.luci || b.stufa || b.pota)) { b.luci = b.stufa = b.pota = false; if (here === b) log('Le luci si abbassano e si spengono: batterie scariche. Avvia il motore, o aspetta il sole sui pannelli.', '#d0643a'); }
    if (b.fuel <= 0 && (b.on || b.stufa)) { b.on = b.stufa = false; if (here === b) { sfxEngine(null); log('Il gasolio è finito.', '#d0643a'); } }
  }
}
function bargeEnv(e) { // la vita a bordo, per computeEnv
  const b = bargeOn(); if (!b) return e;
  if (!st.below) { e.cab = true; e.shelter *= .3; e.where = `al timone del barcone «${b.name}»`; return e; }
  if (e.b?.kind !== 'barcone') return e; const S = bargeObjs(e.b), near = (L2, r) => L2.some(([x, y]) => Math.hypot(x - st.x, y - st.y) < r);
  if (b.stufa) e.heat = Math.max(e.heat, 11); if ((b.fuel >= .2 || b.batt >= 4) && near(S.stove, 3)) e.nearFire = e.cook = true; if (near(S.bench, 3)) e.nearBanco = true; if (b.luci) e.light = 1; return e;
}
// gli apparecchi di sotto: nome quando ci sei davanti, e cosa fanno
const BARGE_USE = { [O.QUADRO]: 'quadro di bordo', [O.MOTORE]: 'motore diesel', [O.BED]: 'dormi nel letto', [O.STOVE]: 'cucina a gasolio', [O.DOCCIA]: 'fai una doccia calda', [O.LAVATRICE]: 'lava e asciuga i vestiti', [O.CAFFE]: 'fatti un caffè', [O.TV]: 'guarda un film', [O.LAVELLO]: 'bevi e riempi le bottiglie', [O.TROUGH]: 'fai bere i cavalli', [O.SOFA]: 'siediti sul divano' };
const bargeName = (x, y) => st.below && isPocket(x) ? BARGE_USE[tileAt(x, y, st.mods).o] : null;
function bargeUse(o) { // true: gestito qui
  const b = bargeBelow(); if (!b || !BARGE_USE[o]) return false; const good = '#8fb36a', no = m => { log(m, '#d0643a'); return true; }, ok = m => { log(m, good); return true; };
  if (o === O.QUADRO || o === O.MOTORE) { bargePanel(b); return true; }
  if (o === O.BED) { sleep(1, 'ti infili sotto un piumone vero, mentre l\'acqua batte piano sullo scafo'); return true; }
  if (o === O.SOFA) { openWait(); return true; }
  if (o === O.STOVE) { if (b.fuel < .2 && b.batt < 4) return no('La cucina va a gasolio, o a corrente: mancano tutti e due.'); craftTab = 'Cibo e acqua'; env = null; openCraft(); return true; }
  if (o === O.LAVELLO) { if (b.h2o < 1) return no('Dal rubinetto non esce niente: riempi il serbatoio col potabilizzatore, dal quadro di bordo.');
    const dr = Math.min(b.h2o, (100 - st.water) / 80); b.h2o -= dr; st.water = Math.min(100, st.water + dr * 80); const n = Math.min(st.inv.bottiglia || 0, Math.floor(b.h2o / BOTT_L)); if (n) { add('bottiglia', -n); add('acqua_filtrata', n); b.h2o -= n * BOTT_L; } passTime(3 + n);
    return ok(`Acqua fresca e pulita, dal rubinetto: bevi finché ne hai voglia${n ? ` e riempi ${n === 1 ? 'una bottiglia' : n + ' bottiglie'}` : ''}. Nel serbatoio: ${Math.round(b.h2o)} litri.`); }
  if (o === O.TROUGH) { const by = bargeHorses(b); if (!by.length) return ok('La mangiatoia e l\'abbeveratoio: qui i cavalli stanno all\'asciutto.'); if (b.h2o < 20) return no('Nel serbatoio non c\'è abbastanza acqua.'); for (const r of by) petFix(r, 'cavallo').drink = 100; b.h2o -= 20; passTime(5); return ok(`Apri il rubinetto dell'abbeveratoio: ${by.map(r => r.name).join(' e ')} ${by.length > 1 ? 'bevono' : 'beve'} a lungo.`); }
  if (b.batt < 3) return no('Non succede niente: le batterie sono a terra. Avvia il motore, o aspetta il sole sui pannelli.');
  if (o === O.DOCCIA) { if (b.h2o < 40) return no(`Per una doccia servono 40 litri, nel serbatoio ce ne sono ${Math.round(b.h2o)}. Accendi il potabilizzatore dal quadro di bordo.`);
    b.h2o -= 40; b.batt -= 3; passTime(15); st.wet = 0; st.warm = Math.max(st.warm, 85); st.calmUntil = Math.max(st.calmUntil || 0, st.t + 180); return ok('Acqua calda. Resti sotto finché la pelle non si arrossa: la cenere scivola via nello scarico. Un accappatoio appeso alla porta, morbido. Per un quarto d\'ora il mondo è quello di prima.'); }
  if (o === O.LAVATRICE) { if (b.h2o < 30 || b.batt < 10) return no('Servono 30 litri d\'acqua e almeno il 10% di batteria.'); b.h2o -= 30; b.batt -= 8; passTime(60); st.wet = 0; st.warm = Math.min(100, st.warm + 8); return ok('Un\'ora di lavaggio e asciugatura, in accappatoio. I vestiti escono asciutti, caldi, e sanno di sapone.'); }
  if (o === O.CAFFE) { if (!b.caffe) return no('Le cialde sono finite.'); if (b.h2o < 1) return no('Manca l\'acqua nel serbatoio.'); if (st.t - (st.cafT ?? -1e9) < 180) return no('Ne hai già bevuto uno da poco: un altro ti farebbe solo tremare le mani.');
    st.cafT = st.t; b.caffe--; b.h2o--; b.batt -= .5; passTime(5); st.energy = Math.min(100, st.energy + 12); st.warm = Math.min(100, st.warm + 4); return ok(`Un caffè vero, con la crema. Lo bevi piano, guardando il lago dall'oblò. Cialde rimaste: ${b.caffe}.`); }
  if (o === O.TV) { if (inAssalto()) return no('Non è il momento.'); b.batt -= 5; passTime(100); st.energy = Math.min(100, st.energy + 5); st.calmUntil = Math.max(st.calmUntil || 0, st.t + 360); return ok('Nel cassetto c\'è una pila di dischi: scegli una vecchia commedia. Ti accorgi di ridere da solo, e non smetti.'); }
  return false;
}
function bargePanel(b) {
  if (!b || b.gone) return; const d = BOATS.barcone, low = st.below === b.id, on = low || st.boat === b.id, near = on || boatDist(b, st.x, st.y) < 2.6, have = st.inv.gasolio || 0, tool = ['chiave_inglese', 'piede_porco', 'ascia', 'sega'].find(k => has(k)), sk0 = skl('meccanica'), hs = bargeHorses(b), tow = boatOf(b.tow), A = [];
  const info = [`Scafo d'acciaio di 20 metri: <strong>${hullTxt(b)}</strong>${b.lock ? ' · <strong>incatenato alla boa</strong>' : b.moor ? ` · <strong>ormeggiato ${b.moor[2] ? 'a riva' : 'all\'ancora'}</strong>` : ' · <strong>non ormeggiato</strong>'}`,
    `Motore diesel: <strong>${b.eng < 0 ? 'guasto' : b.on ? 'acceso' : 'funziona'}</strong>, meccanico, senza un chip · ${d.mot} km/h · gasolio <strong>${fmtN(b.fuel)} / ${d.tank} l</strong> (${Math.floor(b.fuel / d.cons * 100)} km)`,
    `Batterie: <strong>${fmtN(b.batt * .05)} / ${fmtN(battMax(b) * .05)} kWh</strong> · ${PAN0 + (b.pan || 0)} pannelli, ora ${Math.round(panK(b) * sunK(sunElev(st.t), wx()) * 50)} watt${b.dirt > .12 ? ` (<strong>coperti al ${Math.round(b.dirt * 100)}%</strong>)` : ''} · acqua dolce: <strong>${Math.round(b.h2o)} / ${H2O_MAX} l</strong>`,
    `Fieno: <strong>${b.hay} razioni</strong> · carico ${fmtN(sumKg(b.cargo))} kg${tow ? ` · al traino: ${boatLow(tow)}` : ''}${deckOf(b) ? ` · issato a bordo: ${boatLow(deckOf(b))}` : ''}${hs.length ? ` · a bordo: ${esc(hs.map(r => r.name).join(', '))}` : ''}`].join('<br>');
  if (!on) A.push(['board', 'Sali a bordo', st.boat ? 'Leghi la tua barca a poppa' : waterHere() ? 'Dalla scaletta di poppa' : near ? 'Dalla riva' : 'Senza passerella: ci si arriva solo dall\'acqua', near]);
  else {
    if (low) A.push(['sopra', 'Sali al timone', 'Sul ponte', true]); else A.push(['sotto', 'Scendi sotto coperta', 'E', true]);
    A.push(b.on ? ['off', 'Spegni il motore', 'Si sente da lontano', true] : ['start', 'Avvia il diesel', b.eng < 0 ? 'È guasto' : b.fuel <= 0 ? 'Il serbatoio è vuoto' : b.batt < 4 ? 'Batterie a terra: aspetta il sole sui pannelli' : 'Preriscaldi le candelette e giri la chiave', b.eng > 0 && b.fuel > 0 && b.batt >= 4]);
    if (b.lock) A.push(['free', 'Libera l\'ormeggio', tool ? `Con: ${ITEMS[tool].n.toLowerCase()}, 10 min` : 'Serve una chiave inglese, un piede di porco, un\'ascia o una sega', !!tool]);
    else if (b.moor) A.push(['molla', b.moor[2] ? 'Molla le cime' : 'Salpa l\'ancora', 'Per ripartire', true]);
    else { const sh = bargeShore(b); A.push(['ormeggia', sh ? 'Ormeggia a riva' : 'Getta l\'ancora qui', sh ? 'Cime a terra e passerella fuori: resta qui, e ci sali a piedi' : 'Il barcone resta fermo dov\'è, lontano da tutti', true]); }
    A.push(['rotta', 'Rotta lunga', moored(b) ? 'Prima molla l\'ormeggio' : b.on ? 'Scegli un porto del lago: il barcone ci va da solo a 5 km/h' : 'Prima avvia il motore', !moored(b) && b.on]);
    const sh = bargeShore(b); A.push(['riva', 'Scendi a riva', sh ? 'Con la passerella' : 'Avvicinati: clic sulla riva', !!sh]);
    if (tow) A.push(['barca', `Passa sulla barca al traino`, `${boatN(tow)}, legata a poppa`, true]);
    { const t = issabile(b), k = deckOf(b); // il kayak: su e giù
      if (t) A.push(['issa', `Issa a bordo: ${boatLow(t)}`, 'Col paranco, 10 min. Resta legato lungo il fianco e viene con te, anche nelle rotte lunghe', true]);
      if (k) A.push(['kayak', `Cala in acqua e sali: ${boatLow(k)}`, 'Per andare a riva o in giro, 5 min. Il barcone resta qui', !b.on], ['cala', `Cala in acqua: ${boatLow(k)}`, tow ? `A poppa c'è già: ${boatLow(tow)}` : 'Lo leghi a poppa, 5 min', !tow && !b.on], ['dcarico', `Carico: ${boatLow(k)}`, `${fmtN(sumKg(k.cargo || {}))} kg`, true]); }
    A.push(['tuffo', 'Scendi in acqua', 'Dalla scaletta di poppa. È gelida', true]);
    if (hs.length) A.push(['stay', b.stay ? 'Cavalli: restano a bordo' : 'Cavalli: scendono con te', 'Quando sbarchi a riva', true, 'Cambia']);
    A.push(['luci', b.luci ? 'Spegni le luci' : 'Accendi le luci di bordo', b.batt > 1 ? 'Consumano poco. Di notte si vedono da riva' : 'Batterie scariche', b.luci || b.batt > 1]);
    A.push(['stufa', b.stufa ? 'Spegni la stufa' : 'Accendi la stufa', b.fuel > 0 && b.batt > 1 ? 'Calda in ogni cabina, un quarto di litro di gasolio all\'ora' : 'Servono gasolio e batteria', b.stufa || b.fuel > 0 && b.batt > 1]);
    A.push(['pota', b.pota ? 'Spegni il potabilizzatore' : 'Accendi il potabilizzatore', b.h2o >= H2O_MAX ? 'Il serbatoio è pieno' : `${USE.potaL} litri all'ora dal lago: filtra anche la ricaduta. Consuma molta batteria`, b.pota || b.batt > 5 && b.h2o < H2O_MAX]);
    if (low) A.push(['radio', 'Radio di bordo', b.batt > 1 ? 'Era schermata nella cabina d\'acciaio: funziona' : 'Batterie scariche', b.batt > 1]);
    if (!low) A.push(['fish', 'Pesca dal ponte', b.on ? 'Prima spegni il motore' : mieCanne().length ? 'Con la canna, dal parapetto' : 'Serve una canna: si fa anche con un ramo, una lenza e un amo', !b.on]);
    A.push(['nassa', b.nassa ? 'Tira su la nassa' : 'Cala la nassa', b.nassa ? (st.t - b.nassa < 360 ? `Lasciala lavorare: ancora ${fmtH((360 - st.t + b.nassa) / 60)}` : 'È ora di guardare') : 'In sei ore prende pesce da sola, a barca ferma', !b.on && (!b.nassa || st.t - b.nassa >= 360)]);
  }
  if (on) { const T = bargeTanks(b), t = T[0], room = d.tank - b.fuel; A.push(['@', 'Gasolio, acqua, sole']);
    A.push(['pieno', t ? `Pompa il gasolio: ${t.n}` : 'Pompa il gasolio da riva', !t ? 'Ormeggia vicino a un porto, a un mezzo diesel o a un altro barcone' : !moored(b) ? `Ci sono ${Math.floor(t.l)} l: prima ormeggia` : has('tubo') ? `Ci sono ${Math.floor(t.l)} l, col tubo ne arrivano ${Math.floor(Math.min(t.l, room))}` : `Ci sono ${Math.floor(t.l)} l: serve un tubo`, !!t && moored(b) && has('tubo') && room >= 1]);
    A.push(['secchio', 'Pompa a mano acqua dal lago', b.h2o >= H2O_MAX ? 'Il serbatoio è pieno' : '40 litri in 20 minuti, attraverso il filtro. Senza corrente, ma è fatica', b.h2o < H2O_MAX && st.energy > 8]);
    const pk = ['pannello', 'pannello_p'].find(k => st.inv[k] > 0), ak = ['accumulo', 'batt_auto'].find(k => st.inv[k] > 0), tl = has('chiave_inglese');
    A.push(['pan', 'Monta un altro pannello solare', (b.pan || 0) >= PAN_MAX ? 'Sul tetto non c\'è più posto' : pk ? `${ITEMS[pk].n}: 100 watt in più col sole pieno${tl ? '' : '. Serve una chiave inglese'}` : `Montati da te: ${b.pan || 0} su ${PAN_MAX}. Ti serve un pannello solare`, !!pk && tl && (b.pan || 0) < PAN_MAX]);
    A.push(['acc', 'Aggiungi una batteria', (b.acc || 0) >= ACC_MAX ? 'Il vano batterie è pieno' : ak ? `${ITEMS[ak].n}: ${fmtN(ACC[ak] * .05)} kWh in più di riserva${tl ? '' : '. Serve una chiave inglese'}` : 'Batteria da accumulo o d\'auto: più riserva per la notte', !!ak && tl && (b.acc || 0) < ACC_MAX]);
    if (b.dirt > .05) A.push(['pulisci', 'Pulisci i pannelli', `Cenere e neve li coprono al ${Math.round(b.dirt * 100)}%. 10 min sul tetto`, true]); }
  A.push(['fuel', 'Versa gasolio dalle taniche', have ? `Hai ${have} l` : 'Non ne hai con te: si travasa dai mezzi diesel', near && have > 0 && b.fuel <= d.tank - 1]);
  A.push(['siphon', 'Travasa gasolio in tanica', has('tubo') ? 'Fino a 20 l per volta, per un altro barcone' : 'Serve un tubo', near && has('tubo') && b.fuel >= 1]);
  if (b.eng < 0) A.push(['fixeng', 'Ripara il motore', 'Meccanica 1, chiave inglese e un rottame, 1 ora', on && sk0 >= 1 && has('chiave_inglese') && has('rottame')]);
  A.push(['hay', 'Metti fieno nella mangiatoia', st.inv.fieno ? `Ne hai ${st.inv.fieno}` : 'Non hai fieno. I cavalli a bordo mangiano da soli quello che c\'è', near && !!st.inv.fieno && b.hay < HAY_MAX]);
  A.push(['cargo', 'Stiva', `${fmtN(sumKg(b.cargo))} kg, ce ne stanno ${d.load}`, near]);
  openModal(bargeN(b), `<p class="k">${info}</p><div class="list">` + A.map(([id, l, sub, ok, lab]) => id === '@' ? `</div><h4>${l}</h4><div class="list">` : `<div class="it"><div>${esc(l)}<small>${esc(sub)}</small></div><div class="row"><button data-b="${id}" ${ok ? '' : 'disabled'}>${lab || 'OK'}</button></div></div>`).join('') + '</div>', x => x.querySelectorAll('[data-b]').forEach(e => e.onclick = () => bargeAct(b, e.dataset.b)));
}
function bargeAct(b, a) {
  const d = BOATS.barcone, again = (m, msg, col = '#8fb36a') => { if (msg) log(msg, col); if (m) passTime(m); env = null; bargePanel(b); };
  bTouch(b);
  if (a === 'board') return boardBarge(b);
  if (a === 'sotto') return goBelow(b);
  if (a === 'sopra') { closeModal(); return goUp(); }
  if (a === 'riva' || a === 'barca' || a === 'tuffo') return leaveBarge(a);
  if (a === 'kayak') { passTime(5); return leaveBarge(a); }
  if (a === 'issa') { const t = issabile(b); if (!t) return again(0); issa(b, t); st.energy = Math.max(0, st.energy - 2); save(); return again(10, `Passi due cime sotto lo scafo e tiri su col paranco: ${boatLow(t)}, a bordo, legato sulle selle lungo il fianco.`); }
  if (a === 'cala') { const t = cala(b); if (!t) return again(0); b.tow = t.id; bargeStep(0); save(); return again(5, `Lo cali in acqua e lo leghi a poppa: ${boatLow(t)}.`); }
  if (a === 'dcarico') { const t = deckOf(b); if (!t) return; closeModal(); return openContainer('vb' + t.id, boatN(t), t.cargo ??= {}, true); }
  if (a === 'rotta') return rottePanel(b);
  if (a === 'radio') { b.batt -= .5; return openRadio(); }
  if (a === 'cargo') { closeModal(); return openContainer('vb' + b.id, bargeN(b), b.cargo, true); }
  if (a === 'stay') { b.stay = !b.stay; return again(0); }
  if (a === 'ormeggia') { const sh = bargeShore(b); b.moor = sh ? [...sh, 1] : [b.x, b.y, 0]; boatV = 0; path = null; save(); return again(sh ? 8 : 4, sh ? 'Accosti, leghi le cime a prua e a poppa e metti fuori la passerella. Da adesso è casa tua, qui.' : 'L\'ancora scende sferragliando, tocca il fondo, morde. Il barcone si ferma con la prua al vento.'); }
  if (a === 'molla') { const r = b.moor?.[2]; b.moor = null; return again(3, r ? 'Tiri dentro la passerella e molli le cime.' : 'Il verricello tira su la catena, l\'ancora gronda fango.'); }
  if (a === 'pieno') { const t = bargeTanks(b)[0]; if (!t) return again(0); const q = Math.floor(Math.min(t.l, d.tank - b.fuel)); t.take(q); b.fuel += q; train('meccanica', 2); return again(10 + Math.round(q / 5), `Stendi il tubo e pompi: ${q} litri di gasolio nel serbatoio. Da dove: ${t.n}.`); }
  if (a === 'secchio') { b.h2o = Math.min(H2O_MAX, b.h2o + 40); st.energy = Math.max(0, st.energy - 3); return again(20, `Pompi a braccia: l'acqua del lago passa nel filtro e scende pulita nel serbatoio. Adesso ${Math.round(b.h2o)} litri.`); }
  if (a === 'pan') { const k = ['pannello', 'pannello_p'].find(k => st.inv[k] > 0); if (!k) return again(0); add(k, -1); b.pan = (b.pan || 0) + 1; train('elettricita', 6); return again(30, `Lo fissi sul tetto, tiri il cavo fino al quadro: ${PAN0 + b.pan} pannelli in tutto.`); }
  if (a === 'acc') { const k = ['accumulo', 'batt_auto'].find(k => st.inv[k] > 0); if (!k) return again(0); add(k, -1); b.acc = Math.min(ACC_MAX, (b.acc || 0) + ACC[k]); train('elettricita', 4); return again(20, `La colleghi in parallelo alle altre: adesso la riserva è di ${fmtN(battMax(b) * .05)} kWh.`); }
  if (a === 'pulisci') { b.dirt = 0; return again(10, 'Sali sul tetto con uno straccio bagnato: i vetri tornano neri e lucidi.'); }
  if (a === 'free') { b.lock = false; noise(20, 'Il rumore della catena'); return again(10, 'Il grillo è arrugginito, ma cede: la catena scivola in acqua. Il barcone è libero.'); }
  if (a === 'start') { b.batt -= 3; if (Math.random() < .75 + .06 * skl('meccanica')) { b.on = true; if (st.boat === b.id) sfxEngine('barcone', 0); noise(50, 'Il diesel del barcone'); return again(0, 'Tre colpi lenti, una nuvola nera, poi il vecchio diesel prende il suo passo: tum, tum, tum.'); } return again(1, 'Il motorino gira, il diesel tossisce e si ferma. Riprova.', '#d0643a'); }
  if (a === 'off') { b.on = false; sfxEngine(null); return again(0, 'Spegni il motore. Resta l\'acqua contro lo scafo.'); }
  if (a === 'luci' || a === 'stufa' || a === 'pota') { b[a] = !b[a]; return again(0, { luci: ['Le luci di bordo si spengono.', 'Le lampade si accendono una dopo l\'altra: calde, gialle, dietro gli oblò.'], stufa: ['Spegni la stufa.', 'La stufa a gasolio parte con un soffio: tra poco in cabina si sta in maniche di camicia.'], pota: ['Spegni il potabilizzatore.', 'La pompa ronza: l\'acqua del lago passa nei filtri, uno dopo l\'altro, ed esce pulita.'] }[a][+b[a]]); }
  if (a === 'fish') { closeModal(); return openPesca(); }
  if (a === 'nassa') { if (!b.nassa) { b.nassa = st.t; return again(5, 'Cali la nassa fuoribordo e leghi la cima.'); } const n = 1 + Math.floor(Math.random() * 3) + (Math.random() < .3 ? 1 : 0); b.nassa = 0; add('pesce', n); return again(5, `Tiri su la nassa: ${n === 1 ? 'un pesce' : n + ' pesci'}. Cuocili bene.`); }
  if (a === 'fuel') { const n = Math.min(st.inv.gasolio || 0, Math.floor(d.tank - b.fuel)); add('gasolio', -n); b.fuel += n; return again(3, `Versi ${n} l di gasolio nel serbatoio.`); }
  if (a === 'siphon') { const n = Math.min(20, Math.floor(b.fuel)); b.fuel -= n; add('gasolio', n); return again(10, `Travasi ${n} l di gasolio.`); }
  if (a === 'fixeng') { const ok = Math.random() < .55 + .12 * skl('meccanica'); if (ok) { b.eng = 1; add('rottame', -1); } train('meccanica', 5); return again(60, ok ? 'Spurghi l\'aria dal gasolio, rifai una guarnizione, pulisci gli iniettori: il diesel è di nuovo pronto.' : 'Smonti, pulisci, rimonti: ancora niente. Riprova.', ok ? '#8fb36a' : '#d0643a'); }
  if (a === 'hay') { const n = Math.min(st.inv.fieno || 0, HAY_MAX - b.hay); add('fieno', -n); b.hay += n; return again(3, `Riempi la mangiatoia: ${b.hay} razioni.`); }
}
// ---------- rotte lunghe: il barcone attraversa il lago da solo, a 5 km/h ----------
function rottePanel(b) {
  const k = Math.round(b.x / 40) + ',' + Math.round(b.y / 40); if (rotteC?.k !== k) { const f = rotte(b.x, b.y); rotteC = { k, L: PORTI.map(([n, lat, lon]) => { const r = f(lat, lon); return r && r.km > .6 ? { n, ...r } : null; }).filter(Boolean).sort((p, q) => p.km - q.km) }; }
  const d = BOATS.barcone, rain = m => st.t < RAIN1 && st.t + m > RAIN0 - 25;
  const rows = rotteC.L.map((p, i) => { const m = Math.round(p.km / d.mot * 60), l = p.km * d.cons / 100, no = l > b.fuel ? 'il gasolio non basta' : rain(m) ? 'prima arriva la pioggia radioattiva' : ''; return `<div class="it"><div>${esc(p.n)}<small>${fmtN(p.km)} km · ${fmtH(m / 60)}, arrivi ${clockAt(st.t + m)} · ${fmtN(l)} l di gasolio${no ? ` · <strong style="color:#e07a5a">${no}</strong>` : ''}</small></div><div class="row"><button data-r="${i}" ${no ? 'disabled' : ''}>Al timone</button><button class="pri" data-q="${i}" ${no ? 'disabled' : ''}>Riposando</button></div></div>`; }).join('');
  openModal('Rotta lunga', `<p>Il «${esc(b.name)}» fa ${d.mot} km/h. Gasolio: ${fmtN(b.fuel)} l, circa ${Math.floor(b.fuel / d.cons * 100)} km. Puoi restare al timone, oppure bloccare la barra sulla rotta e riposare sotto coperta, dando un'occhiata ogni tanto.</p><div class="list">${rows || '<p>Da qui non si arriva a nessun porto.</p>'}</div>`, x => {
    x.querySelectorAll('[data-r]').forEach(e => e.onclick = () => bargeTrip(b, rotteC.L[+e.dataset.r], false)); x.querySelectorAll('[data-q]').forEach(e => e.onclick = () => bargeTrip(b, rotteC.L[+e.dataset.q], true)); });
}
function bargeTrip(b, p, rest) {
  closeModal(); if (inAssalto()) return log('Non è il momento.');
  if (b.nassa) { b.nassa = 0; add('pesce', 1); }
  const mins = Math.max(1, Math.round(p.km / BOATS.barcone.mot * 60)), need = p.km * BOATS.barcone.cons / 100, t0 = st.t, d0 = st.dose; let f1 = 0;
  clearNpcs(); cpById.forEach(c => { c.spawned = false; }); path = null; action = null;
  const at = f => { const q = lungo(p.pts, f), r = lungo(p.pts, Math.min(1, f + .01)); [b.x, b.y] = q; if (f < 1) b.ang = Math.atan2(r[1] - q[1], r[0] - q[0]); if (st.below) st.door = q.map(Math.floor); else [st.x, st.y] = q; const [sq, sr] = pixToHex(q[0] * TILE, q[1] * TILE, SUB), [bq, br] = pixToHex(q[0] * TILE, q[1] * TILE, BIG); st.seenSub[key(sq, sr)] = 1; st.visited[key(bq, br)] = 1; };
  passTime(mins, rest ? .6 : 0, f => { b.fuel = Math.max(0, b.fuel - need * (f - f1)); f1 = f; at(f);
    const kx = b.x * TILE, ky = b.y * TILE, shelter = rest ? .25 : .3; return { b: rest ? { kind: 'barcone' } : null, cab: !rest, lot: { cls: 80, destr: 0 }, heat: b.stufa && rest ? 11 : 0, destr: 0, shelter, rain: 0, rate: radBaseAt(kx, ky) * decay(hoursSinceBlast()) * arrival() * shelter * (1 - (rest ? 0 : protGear())) * (st.t < st.iodUntil ? .5 : 1) }; });
  const f = Math.min(1, (st.t - t0) / mins); b.fuel = Math.max(0, b.fuel - need * (f - f1)); at(f); b.fix = 1; boatV = 0; waterC.k = ''; stepX = null; env = null; b.on = f < 1 && b.fuel > 0;
  { const n = dogNpc(); if (n && !n.tied) { n.x = st.x; n.y = st.y; } } bargeStep(0);
  if (st.hp <= 0) return die();
  log(f < 1 ? `Dopo ${fmtH((st.t - t0) / 60)} fermi il barcone: sei a metà strada per ${p.n}.` : `${p.n}. ${fmtN(p.km)} km di lago in ${fmtH(mins / 60)}, al ritmo lento del diesel. Spegni il motore e il barcone scivola fino al largo del porto.${st.dose - d0 > 1 ? ` Hai assorbito ${Math.round(st.dose - d0)} mSv.` : ''}`, '#8fb36a');
  if (!b.on) sfxEngine(null); save();
}
// ---------- posti di blocco ----------
const cpIntorno = (...a) => checkpointsNear(...a).filter(c => genteA(c.x, c.y) > 0); // sulle strade di montagna non ce n'è
const cpById = new Map(), cpDrive = new Map(); // quando l'auto del posto di blocco è partita (tempo reale)
const cpAvoid = () => { const [sx, sy] = startTile(), [hx, hy] = st.homeAt || homeTile(); return [[sx, sy, 250], [hx, hy, 200], ...realBldsOf('maneggio').map(b => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 90])]; }; // né sulla porta di casa né davanti ai maneggi
// i posti di blocco cambiano posto ogni tanto (a ogni turno, alle 6 e alle 18), ma non sotto i tuoi occhi
function cpPeriod() {
  if (crollo() && st.cpPeriod !== undefined) return st.cpPeriod; // dopo il collasso le auto restano dove le hanno lasciate
  const want = Math.max(0, Math.floor((Math.min(st.t, T_CROLLO) - 360) / 720));
  if (st.cpPeriod === undefined) st.cpPeriod = want;
  if (want !== st.cpPeriod && !npcs.some(n => n.cp && n.hp > 0 && Math.hypot(n.x - gx(), n.y - gy()) < 200)) { st.cpPeriod = want; for (let i = npcs.length - 1; i >= 0; i--) if (npcs[i].cp) npcs.splice(i, 1); cpById.forEach(c => { c.spawned = false; }); }
  return st.cpPeriod;
}
function cpCarOff(cp) { // metri percorsi dall'auto che se ne va (null: già sparita), 0 se è ferma al suo posto
  if (!stormOff()) return 0;
  const t0 = cpDrive.get(cp.id); if (t0 == null) return null;
  const e = (performance.now() - t0) / 1000, off = Math.max(0.01, e * Math.min(14, 2 + e * 2.5));
  return off > 160 ? null : off;
}
function cpList(r) { const L2 = cpIntorno(gx(), gy(), r, cpAvoid(), st.mods, cpPeriod()); for (const c of L2) cpById.set(c.id, c); return L2; }
const cpActive = cp => !crollo() && !st.cpGone?.[cp.id] && day() <= cp.days && !stormOff(); // durante il temporale l'auto resta lì, a luci spente
function cpStep() {
  st.cpGone = st.cpGone || {};
  for (const cp of cpList(140)) {
    const d = Math.hypot(cp.x - gx(), cp.y - gy()), mine = npcs.filter(n => n.cp === cp.id && n.hp > 0);
    if (d > 130) { if (mine.length) for (let i = npcs.length - 1; i >= 0; i--) if (npcs[i].cp === cp.id) npcs.splice(i, 1); cp.spawned = false; continue; }
    if (cpMil(cp)) { presidioStep(cp, d, mine); continue; }
    if (!cpActive(cp) || mine.length) continue;
    if (cp.spawned) { st.cpGone[cp.id] = 1; continue; } // gli agenti non ci sono più
    if (d > 110) continue;
    const C = CORPS[cp.corps], k = 2 + (hash(Math.round(cp.x), Math.round(cp.y), 517) < 0.45 ? 1 : 0);
    const g = spawnGroup('agente', cp.x, cp.y, k, Math.random, { cp: cp.id, corps: cp.corps, ov: { n: C.n, p: C.p, sight: 20 } });
    const ux = Math.cos(cp.ang), uy = Math.sin(cp.ang), side = cp.wd / 2 + 0.8;
    g.forEach((n, i) => { const a = (i - 1) * 2.4, b = i % 2 ? side : -side * 0.3; n.x = cp.x + ux * a - uy * b; n.y = cp.y + uy * a + ux * b; n.home = [n.x, n.y]; n.tx = n.x; n.ty = n.y; n.dir = cp.ang + (i % 2 ? Math.PI / 2 : -Math.PI / 2); });
    cp.spawned = true;
  }
}
function cpView(W, H, s, rox, roy) { if (isPocket(st.x)) return []; // posti di blocco che si vedono: i lampeggianti di notte arrivano lontano
  const night = dayLight() < 0.5, out = [];
  for (const cp of cpList(night ? 460 : 220)) { if (milActive(cp) && Math.hypot(cp.x - gx(), cp.y - gy()) < 130 && saidOnce('mil' + cp.id)) log('Un camion dell\'esercito di traverso all\'incrocio, sacchi di sabbia, una fila di gente con le coperte sulle spalle: un presidio dei militari. Non fermano nessuno: puoi avvicinarti e parlare.', '#8fb36a'); if (!cpActive(cp)) continue; out.push(cp);
    if (saidOnce('cp' + cp.id)) log(`${night ? 'Nel buio lampeggiano luci blu' : 'In fondo alla strada lampeggiano luci blu'}: un posto di blocco ${CORPS[cp.corps].post}. ${night ? (lightOn() ? 'Spegni la luce (T): con la torcia accesa ti vedono da lontano.' : 'Con la luce spenta non ti vedono da lontano: gira al largo.') : 'Di giorno ti vedono anche loro: tieniti lontano dalla strada.'}`, '#8fb4ff'); }
  return out;
}
function npcStep(dt) {
  spawnT -= dt;
  if (spawnT <= 0) { spawnT = 4; if (!stormOff()) { cpDrive.clear(); if (crollo()) crolloStep(); cpStep(); } peopleStep(); armiStep(); trySpawn(); montagnaStep(); bandaStep(); fuochiStep(); nitritiStep(); }
  env = computeEnv();
  ensureDog(); ensureHorse(); ensureCargo(); petsTick();
  for (const n of npcs) n.born ??= st.t;
  if (env && env.b) { if (CON_CAVALLI.has(env.b.kind)) (st.stalleViste ||= {})[penKey(env.b)] = 1; lockedAnimals(env.b); personsIn(env.b); }
  else if (st.t % 3 < 1) for (const b of realBldsOf('maneggio')) if (Math.hypot((b.x0 + b.x1) / 2 - gx(), (b.y0 + b.y1) / 2 - gy()) < 40) { const n = innerOf(b, st.mods); if (n) lockedAnimals(n); } // i cavalli sono già nei box quando arrivi
  updateNpcs(dt, {
    tameFollow: skl('allevamento') >= 5,
    px: gx(), py: gy(), viaRoute, viaOut, onAngolo, openDoor: (x, y) => { x = Math.floor(x); y = Math.floor(y); if (tileAt(x, y, st.mods).o === O.DOOR) setTile(x, y, null, O.DOOR_OPEN); },
    st, mods: st.mods, leadStep, callStep, visibility, exitRoute: n => exitRoute(n), onFreedOut: n => { animalGone(n); if (Math.hypot(n.x - gx(), n.y - gy()) < 40 && saidOnce('freedOut' + (n.id % 50))) log(n.type === 'gatto' ? 'Il gatto sguscia fuori e sparisce tra le siepi.' : n.type === 'cane' ? 'Il cane esce di corsa, si ferma un attimo a guardarti, poi se ne va.' : 'L\'animale esce all\'aperto e si allontana.', '#8fb36a'); }, horseFits: (x, y) => horseFits(x, y),
    onRejoin: n => { if (performance.now() - rejoinT < 60000) return; rejoinT = performance.now(); log(`${n.state === 'friend' ? st.dog?.name || 'Il cane' : n.hname || 'Il cavallo'} era rimasto indietro: ha trovato un'altra strada ed è di nuovo accanto a te.`, '#8fb36a'); },
    raining: st.t >= RAIN0 - 25 && st.t <= RAIN1 + 10, rainDeadly: st.t > RAIN0 + 5 && st.t < RAIN1, t: st.t, rain0: RAIN0, rain1: RAIN1, su: !!st.su, hiddenFrom: n => !!st.su || hiddenFrom(n), findShelter, // sull'albero non ti può prendere nessuno

    onShelter: n => { if (saidOnce('shelterRain')) log('Tutti corrono a ripararsi: gli agenti del posto di blocco salgono in macchina e se ne vanno, gli animali e i pochi che erano in giro corrono verso i portoni. Chi resta fuori sotto questa pioggia non arriva a domani. Entra in un edificio.', '#e8d27a'); },
    onSheltered: n => { if (n.cp) { const cp = cpById.get(n.cp); if (cp) cp.spawned = false;
      if (n.inCar && !npcs.some(m => m !== n && m.cp === n.cp && m.hp > 0 && !m.sheltered)) { cpDrive.set(n.cp, performance.now()); if (Math.hypot(n.x - gx(), n.y - gy()) < 90 && saidOnce('cpDrive')) log('Gli agenti salgono di corsa in macchina, sbattono le portiere e se ne vanno a tutta velocità. Nessuno vuole restare fuori sotto quella pioggia.', '#e8d27a'); } } },
    rainDeath: n => { if (n.cp) { const cp = cpById.get(n.cp); if (cp) cp.spawned = false; } addBody(n, true); if (Math.hypot(n.x - gx(), n.y - gy()) < 35) log(`${ndef(n).n} non ha trovato riparo: crolla a terra sotto la pioggia nera e non si rialza.`, '#d04a3a'); },
    smell: st.hidden ? 0.25 : st.sneak ? 0.45 : 0.7, night: dayLight() < 0.5, day: day(), hasMeatSmell: has('carne') || has('carne_cotta') || has('carne_salata'),
    onSpot: n => {
      if (performance.now() - (dangerSting || 0) > 20000) { dangerSting = performance.now(); sting('danger'); }
      for (const m of npcs) if (m.group === n.group && m.state !== 'flee' && m.state !== 'friend' && !PIANI.has(m.state)) { m.state = 'chase'; m.lost = 0; m.lx = gx(); m.ly = gy(); }
      if (!saidOnce('spot' + n.group)) return;
      const L = {
        agente: n.corps === 'ps' ? ['«Polizia! Fermo dove sei!»', '«Alt! Coprifuoco! Mani in vista!»', '«Ehi tu! Fermo, polizia!»'] : ['«Alt! Carabinieri! Fermo dove sei!»', '«Coprifuoco! Mani in vista, non muoverti!»', '«Ehi tu! Fermo! Carabinieri!»'],
        bandito: ['«Eccone uno! Prendiamogli lo zaino!»', '«Dove vai, amico? Lascia giù la roba.»', '«Fermalo! Ha da mangiare!»'],
        cane: ['Il cane abbassa la testa, ringhia e parte verso di te.', 'Un cane affamato ti punta: non ha più paura.'],
        branco: ['Un branco di cani inselvatichiti ti ha fiutato. Non hanno paura dell\'uomo.', 'Latrati da più parti: il branco si allarga per circondarti.'],
        lupo: ['Occhi gialli tra le ombre. I lupi ti stanno cacciando.', 'Un ululato vicinissimo, poi il silenzio. Arrivano.'],
        orso: ['L\'orso si gira di scatto, sbuffa e carica!', 'Sei troppo vicino all\'orso. Carica!'],
        civile: ['«Eccolo. Chiudi la porta, che non scappa.»', '«Hai sbagliato casa, amico.»', '«Lascia giù lo zaino e forse esci vivo.»'],
      }[n.type];
      const LT = { 1: ['«Ehi... hai da mangiare? Dammelo!»', 'Uno sbandato, gli occhi spiritati, ti viene incontro con un bastone.', '«Dammi lo zaino! Ho fame, capito?»'], 3: ['«Fianco sinistro! Non lasciatelo scappare!»', 'Un fischio, e gli uomini si aprono a ventaglio: sanno cosa fanno.', '«Quello lì. Prendetelo vivo, ha roba.»'] }[n.tier];
      log((LT || L)[n.id % (LT || L).length], n.type === 'agente' ? '#e8d27a' : '#d04a3a');
      if (n.tier && saidOnce('btier' + n.tier)) log(['', 'Sono sbandati, non una banda: affamati e disperati, scappano appena le prendono.', 'Una banda vera: si muovono insieme e cercano la tua roba.', 'Non sono più sbandati: armi, giubbotti, segnali a gesti. Sono organizzati.'][n.tier], '#e8d27a');
    },
    onWary: n => { if (n.type === 'civile') { if (n.person && !n.person.child && saidOnce('wary' + n.group)) log(`${whoIs(n.person)} ti osserva a distanza. ${n.person.clues[0]} Clic destro per parlarci.`, '#e8d27a'); return; } if (!saidOnce('wary' + n.group)) return; log({ cane: 'Un cane randagio ti osserva a distanza, magro, la coda bassa.', branco: 'Dei cani ti seguono a distanza, senza collare. Aspettano.', lupo: 'Un lupo ti studia da lontano. Per ora non si avvicina.', orso: 'Un orso fruga tra i rifiuti. Non ti ha ancora considerato: stai lontano.' }[n.type] || '', '#e8d27a'); },
    onBark: n => { if (performance.now() - (barkT || 0) < (n.type === 'lupo' ? 14000 : 9000)) return; { const dx = n.x - st.x, dist = Math.hypot(dx, n.y - st.y); sfxPlay(n.type !== 'lupo' ? 'cane' : wolfAlone(n) ? 'lupo-solo' : 'lupo', dx / (dist || 1), Math.min(.8, dist / 40)); } barkT = performance.now(); log(n.type === 'lupo' ? 'Un ringhio basso, poi un ululato.' : 'Abbaia, ringhia, abbaia. Il rumore si sente lontano.'); if (n.type !== 'lupo') noise(18, 'L\'abbaiare dei cani'); },
    onFlee: n => { if (NPC_DEF[n.type].animal && saidOnce('flee' + n.id)) log(`${NPC_DEF[n.type].n} guaisce e scappa.`); },
    onLeave: n => log('L\'orso si allontana, senza fretta. Non era te che cercava.', '#e8d27a'),
    cpCar: id => { const c = cpById.get(id); return c && !cpDrive.has(id) ? [c.x, c.y] : null; },
    goOutside: n => { const b = buildingAt(Math.floor(n.x), Math.floor(n.y), st.mods); if (b?.pocket) [n.x, n.y] = outSpot(b.out); },
    playerInside: () => !!buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods),
    onPetDead: n => { if (n.lead) { if (st.cargoHorse) { log(`${st.cargoHorse.name} è stato ucciso.`, '#d04a3a'); addio(st, st.cargoHorse.name, `Hanno ucciso ${st.cargoHorse.name}.`, luogo()); loseCargoHorse(); } } else if (n.type === 'cavallo' && st.parkedHorse && n.hname === st.parkedHorse.name) { log(`${st.parkedHorse.name} è stato ucciso.`, '#d04a3a'); addio(st, st.parkedHorse.name, `Hanno ucciso ${st.parkedHorse.name}.`, luogo()); st.parkedHorse = null; } else if ((n.type === 'cane' || TAME[n.type]) && n.state === 'friend' && st.dog) { log(`${st.dog.name} è morto.`, '#d04a3a'); st.dog = null; } },
    onFriendWarn: (dog, m) => { const dirs = ['est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest', 'nord', 'nord-est'], a = Math.round(((Math.atan2(m.y - st.y, m.x - st.x) + 6.283) % 6.283) / 0.785) % 8; log(`${st.dog?.name || 'Il cane'} si irrigidisce e ringhia verso ${dirs[a]}: ${ndef(m).n.toLowerCase()}.`, '#e8d27a'); },
    friendBite: (dog, foe, dmg) => { dmg *= (1 + 0.15 * petLvl()) * (1 + petForza()); foe.hp -= dmg; if (foe.state !== 'flee' && !PIANI.has(foe.state)) { foe.state = 'chase'; } if (foe.hp <= 0) { animalGone(foe); bandaPersa(foe); log(`${st.dog?.name || 'Il cane'} ha messo fuori gioco: ${ndef(foe).n.toLowerCase()}.`, '#8fb36a'); if (dog.lotta !== foe.group) { dog.lotta = foe.group; petCresce(dog); } for (const [id, p, a, b] of DROPS[foe.type]) if (Math.random() < p) dropAt(foe.x, foe.y, id, a + Math.floor(Math.random() * (b - a + 1))); } else if (uomo(foe) && Math.random() < 0.35) { setVia(foe); } },
    onLose: n => { if (!npcs.some(m => m.state === 'chase')) log(st.su ? 'Hanno girato un po\' sotto l\'albero, senza trovare il modo di salire. Se ne vanno.' : 'Ti hanno perso di vista.', st.su ? '#8fb36a' : undefined); },
    onCapture: capture,
    onContact: n => { if (mindContact(n)) return; if (isCombatant(n)) startCombat(n, 'enemy'); else if (n.type === 'agente') capture(n); },
    onHit: n => {
      const D = NPC_DEF[n.type];
      // il tuo cane si mette in mezzo
      if (st.horse && D.animal && Math.random() < 0.45) { const hd = (D.dmg ? D.dmg[0] + Math.random() * (D.dmg[1] - D.dmg[0]) : 6) * 1.2; petFix(st.horse, 'cavallo').hp -= hd; log(`${ndef(n).n} azzanna ${st.horse.name} alle zampe! Il cavallo nitrisce e scalcia.`, '#d04a3a'); if (st.horse.hp <= 0) { log(`${st.horse.name} crolla a terra. Riesci a saltare giù appena in tempo.`, '#d04a3a'); st.horse = null; st.running = false; } return; }
      const dog = npcs.find(m => m.state === 'friend' && !m.tied && Math.hypot(m.x - st.x, m.y - st.y) < 2.5);
      if (dog && (D.animal || TAME[dog.type]) && Math.random() < ({ lupo: 0.55, orso: 0.65 }[dog.type] || 0.3) + 0.05 * petLvl()) { dog.hp -= dog.type === 'orso' ? 4 : 8; log(`${st.dog?.name || 'Il cane'} si mette in mezzo e ti difende!`, '#8fb36a'); if (dog.hp <= 0) { log(`${st.dog?.name || 'Il cane'} è morto difendendoti.`, '#d04a3a'); if (st.dog) addio(st, st.dog.name, `${st.dog.name} è morto per difendere me.`, luogo()); st.dog = null; } return; }
      const dmg = (D.dmg ? D.dmg[0] + Math.random() * (D.dmg[1] - D.dmg[0]) : 6 + Math.random() * 8) * (1 - armor() * (D.animal ? 0.6 : 1)) * DF().dmg;
      st.hp = Math.max(0, st.hp - dmg);
      if (D.animal) {
        log({ cane: 'Il cane ti azzanna il braccio!', branco: 'Morsi da più parti: il branco ti tira giù!', lupo: 'Il lupo ti azzanna e strattona!', orso: 'Una zampata dell\'orso ti scaraventa a terra!' }[n.type], '#d04a3a');
        if (Math.random() < (n.type === 'orso' ? 0.6 : 0.15)) { st.bleed = (st.bleed || 0) + 1; log('Sanguini. Ti servono delle bende.', '#d04a3a'); }
        if (st.hp <= 0) st.cause = { cane: 'un cane affamato', branco: 'un branco di cani inselvatichiti', lupo: 'i lupi', orso: 'un orso' }[n.type];
        return;
      }
      if (Math.random() < 0.3) {
        const pool = Object.keys(st.inv).filter(k => !['biglietto', 'telefono'].includes(k));
        if (pool.length) { const it = pool[Math.random() * pool.length | 0]; const q = Math.max(1, Math.ceil(st.inv[it] / 2)); add(it, -q); log(`Un predone ti strappa: ${ITEMS[it].n}${q > 1 ? ' ×' + q : ''}.`, '#d04a3a'); }
      } else log('Ti colpiscono!', '#d04a3a');
      if (st.hp <= 0) st.cause = 'una banda di predoni';
    },
  });
  mindStep(dt);
  env = null;
  if (st.hp <= 0) die();
}
let barkT = 0, rejoinT = -1e9;
const said = new Set();
function saidOnce(k) { if (said.has(k)) return false; said.add(k); return true; }
// il tuo cane ti segue ovunque, anche dopo un viaggio
function ensureDog(R = 90) {
  if (!st.dog || view !== 'local') return;
  const f = dogNpc(); if (f) { f.max = petFix(st.dog, petKind()).max; st.dog.hp = f.hp; if (st.dog.tied) st.dog.tied = [f.x, f.y]; return; }
  let t = st.dog.tied; if (t && distTo(t[0], t[1]) > R) return;
  { const b = t && outerAt(Math.floor(t[0]), Math.floor(t[1])), n = b && innerOf(b, st.mods); if (n) t = st.dog.tied = n.start.map(v => v + .5); } // legato dentro un edificio in una partita vecchia
  const [d] = spawnGroup(petKind(), t ? t[0] : isPocket(st.x) ? st.x : st.x - 1, t ? t[1] : st.y, 1, Math.random, { state: 'friend', coat: st.dog.coat, aggr: 0, tied: !!t });
  d.max = petFix(st.dog, petKind()).max; d.hp = st.dog.hp;
}
// animali domestici rimasti chiusi: cani e gatti nelle case, galline, maiali, capre, mucche e cavalli in cascine e stalle
const PENS = { // [tipo, probabilità, min, max]
  cascina: [['gallina', .8, 3, 7], ['mucca', .55, 1, 3], ['maiale', .4, 1, 2], ['capra', .35, 1, 3], ['cavallo', .25, 1, 2], ['cane', .45, 1, 1], ['gatto', .5, 1, 2]],
  fienile: [['mucca', .45, 1, 3], ['cavallo', .3, 1, 2], ['capra', .3, 1, 2], ['gallina', .3, 2, 5], ['gatto', .3, 1, 1]],
  casa: [['cane', .14, 1, 1], ['gatto', .2, 1, 1], ['gallina', .06, 2, 4]], villa: [['cane', .25, 1, 2], ['gatto', .2, 1, 1]],
  condominio: [['cane', .1, 1, 1], ['gatto', .18, 1, 2]], veterinario: [['cane', .5, 1, 2], ['gatto', .5, 1, 2]], vivaio: [['gallina', .2, 2, 4], ['gatto', .15, 1, 1]],
  agrario: [['gallina', .25, 2, 5], ['gatto', .25, 1, 1]], maneggio: [['cavallo', 1, 3, 6], ['gatto', .4, 1, 2], ['cane', .2, 1, 1]], box: [['gatto', .05, 1, 1]], capannone: [['cane', .1, 1, 1], ['gatto', .1, 1, 1]],
};
const penKey = b => outer(b).x0 + ',' + outer(b).y0;
// chi c'è nell'edificio: si decide una volta sola, quando ci passi vicino o ci entri. `v` è la resistenza di ciascuno:
// finché non sei entrato, senza acqua né cibo continuano a morire, e dopo una settimana ne restano pochi
const penAlive = () => day() < 3 ? 1 : Math.max(0.25, 1 - (day() - 2) * 0.08);
const penLives = r => !r.gone && (r.v == null || r.v < penAlive());
function penRoster(b) {
  const chk = st.animalChk ||= {}, key = penKey(b); if (chk[key]) return chk[key];
  const roster = chk[key] = [];
  for (const [t, p, a, z] of PENS[b.kind] || [['gatto', .03, 1, 1]]) if (Math.random() < p) for (let i = a + Math.floor(Math.random() * (z - a + 1)); i > 0; i--) roster.push({ t, v: Math.random(), coat: Math.random(), aggr: t === 'cane' ? (Math.random() < Math.min(0.85, 0.3 + day() * 0.1) ? 0.7 : 0.15) : 0 });
  return roster;
}
// da fuori si sentono nitrire i cavalli chiusi in una stalla: il verso viene dalla parte giusta, e la prima volta te lo dice anche il testo
const STALLA_R = 90, CON_CAVALLI = new Set([...Object.keys(PENS).filter(k => PENS[k].some(([t]) => t === 'cavallo')), 'villa']); // le ville: solo nelle partite iniziate quando i cavalli stavano anche lì
const COSA_STALLA = { cascina: 'da una cascina', fienile: 'da un fienile', villa: 'da una villa', maneggio: 'dalle scuderie di un maneggio' };
let nitritoT = 0, nitritoDa = null; // nitritoDa: { x, y, t } la porta da cui è arrivato l'ultimo nitrito, per mostrarlo sullo schermo
const NITRITO_MS = 5000;
// com'è una stalla vista da fuori (null: non è una stalla): l'insegna, e il manto dei cavalli vivi che si affacciano ai box
function stallaInfo(b) {
  if (!CON_CAVALLI.has(b.kind) || st.bruciati?.[penKey(b)]) return null;
  const C = penRoster(b).filter(r => r.t === 'cavallo'); if (!C.length && b.kind !== 'maneggio') return null;
  return { nome: b.kind === 'maneggio' ? 'SCUDERIA' : 'STALLA', teste: C.filter(penLives).map(r => r.coat) };
}
function stalleVicine(R) { // [distanza, edificio] dal più vicino, nella mappa vera o in quella generata
  const x = gx(), y = gy(), S = new Set(realBldsIn(x - R, y - R, x + R, y + R));
  for (let ly = Math.floor((y - R) / L); ly <= Math.floor((y + R) / L); ly++) for (let lx = Math.floor((x - R) / L); lx <= Math.floor((x + R) / L); lx++) if (!realCovers(lx, ly) && CON_CAVALLI.has(lotKind(lx, ly))) for (const b of getLot(lx, ly, st.mods).blds) S.add(b);
  return [...S].filter(b => CON_CAVALLI.has(b.kind) && !b.noRoof && !st.bruciati?.[penKey(b)]).map(b => [Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)), b]).filter(([d]) => d <= R).sort((p, q) => p[0] - q[0]);
}
function nitritiStep() {
  if (isPocket(st.x) || stormOff() || driving()?.on) return; // al chiuso, sotto il temporale o col motore acceso non si sentono
  const w = wx(), R = STALLA_R * Math.max(.5, 1 - .35 * w.wind - .25 * w.precip);
  const s = stalleVicine(R).find(([, b]) => penRoster(b).some(r => r.t === 'cavallo' && penLives(r))); if (!s) return;
  const [, b] = s, nuova = !st.stalleViste?.[penKey(b)] && saidOnce('nitrito' + penKey(b)); // finché non ci sei entrato
  if (!nuova && performance.now() < nitritoT) return;
  nitritoT = performance.now() + 12000 + Math.random() * 16000;
  const p = b.door ? doorPose(b) : { x: bCenter(b)[0], y: bCenter(b)[1] }, dx = p.x - gx(), dy = p.y - gy(), d = Math.hypot(dx, dy); // dalla porta: è lì che devi arrivare
  nitritoDa = { x: p.x, y: p.y, t: performance.now() };
  sfxPlay('nitrito', dx / Math.max(8, Math.hypot(dx, dy)) * .8, .15 + .6 * Math.min(1, d / STALLA_R));
  if (nuova) log(`Un nitrito, verso ${dirOf(dx, dy)}. Viene ${COSA_STALLA[b.kind]}, ${d < 15 ? 'qui accanto' : 'a ' + fmtDist(Math.ceil(d / 10) * 10)}: là dentro c'è almeno un cavallo ancora vivo. Cerca l'assito rosso con le croci bianche e l'insegna «${stallaInfo(b).nome}».`, '#e8d27a');
}
function lockedAnimals(b) {
  const key = penKey(b); if (b.kind === 'casa_tua') return;
  const roster = penRoster(b);
  if (roster.some(r => r.v != null)) { // la prima volta che li vedi: chi non ha resistito non c'è più, gli altri ormai sono salvi
    for (const r of roster) { if (!penLives(r)) r.gone = true; delete r.v; }
    const vivi = roster.filter(r => !r.gone);
    if (roster.some(r => r.t === 'cavallo') && !vivi.some(r => r.t === 'cavallo')) log('Nei box non si muove niente: i cavalli rimasti chiusi qui non hanno resistito.', '#e8d27a');
    if (vivi.length) {
      const big = vivi.some(r => r.t === 'mucca' || r.t === 'cavallo'), dog = vivi.some(r => r.t === 'cane');
      log(big ? 'Muggiti e nitriti disperati: gli animali sono rimasti chiusi nella stalla, senza acqua da giorni.' : dog ? 'Da dentro arriva un guaito, poi un ringhio. Un cane è rimasto chiuso qui.' : vivi[0].t === 'gallina' ? 'Un chiocciare nervoso: un pollaio dimenticato.' : 'Qualcosa si muove al buio: un gatto ti fissa e scappa sotto un mobile.', '#e8d27a');
    }
  }
  if (npcs.some(n => n.bldKey === key)) return;
  roster.forEach((r, i) => {
    if (r.gone) return;
    for (let k = 0; k < 200; k++) { // tanti tentativi: se da fuori l'hai sentito, dentro ci dev'essere
      const x = b.x0 + 1 + Math.floor(Math.random() * (b.x1 - b.x0 - 1)), y = b.y0 + 1 + Math.floor(Math.random() * (b.y1 - b.y0 - 1));
      if (!walkable(x, y) || buildingAt(x, y, st.mods) !== b || Math.hypot(x - st.x, y - st.y) < 3) continue; // dentro la stalla, non fuori
      if (b.stalla && k < 150 && !['gatto', 'cane'].includes(r.t) && tileAt(x, y, st.mods).g !== G.DIRT) continue; // le bestie non stanno nella stanza dello stalliere
      if (r.t === 'cavallo' && k < 60 && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => tileAt(x + a, y + c, st.mods).o === O.FENCE)) continue; // i cavalli nei box, lungo le staccionate
      spawnGroup(r.t, x + .5, y + .5, 1, Math.random, r.freed ? { freed: true, aggr: 0, coat: r.coat, bldKey: key, rid: i, tame: r.tame, calm: 30 } : { chiuso: true, aggr: r.aggr, coat: r.coat, bldKey: key, rid: i, tame: r.tame, home: r.tame ? null : [x + .5, y + .5] });
      return;
    }
  });
}
// la strada più breve da dentro l'edificio fino all'aperto, passando solo dalle porte aperte (gli animali non aprono)
function exitRoute(n) {
  const sx = Math.floor(n.x), sy = Math.floor(n.y), b0 = buildingAt(sx, sy, st.mods); if (!b0) return [];
  const HARD = new Set([O.WALL, O.WINDOW, O.DOOR, O.DOOR_LOCKED, O.SBARRATA, O.FENCE, O.HEDGE, O.CAR, O.TREE]); // i mobili li scavalca o ci passa sotto
  const pass = (x, y) => { const t = tileAt(x, y, st.mods); return !groundBlocks(t.g) && !HARD.has(t.o); };
  const prev = new Map([[sx + ',' + sy, null]]), q = [[sx, sy]];
  for (let qi = 0; qi < q.length && qi < 6000; qi++) { const [x, y] = q[qi];
    if (tileAt(x, y, st.mods).o === O.USCITA) { const out = []; let k = x + ',' + y; while (k) { const [a, c] = k.split(',').map(Number); out.unshift([a + .5, c + .5]); k = prev.get(k); } return out; }
    if (!buildingAt(x, y, st.mods)) { // fuori: ancora qualche passo per allontanarsi dalla soglia
      const out = []; let k = x + ',' + y; while (k) { const [a, c] = k.split(',').map(Number); out.unshift([a + .5, c + .5]); k = prev.get(k); }
      const [ex, ey] = out[out.length - 1], [px, py] = out.length > 1 ? out[out.length - 2] : [n.x, n.y]; out.push([ex + (ex - px) * 3, ey + (ey - py) * 3]); return out.slice(1); }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (prev.has(k) || !pass(nx, ny)) continue; prev.set(k, x + ',' + y); q.push([nx, ny]); }
  }
  return null;
}
// liberare un animale chiuso: esce da solo se trova una porta aperta, altrimenti aspetta che tu gliela apra
function freeAnimal(n) {
  const r = n.bldKey && st.animalChk?.[n.bldKey]?.[n.rid]; if (r) r.freed = true;
  n.freed = true; n.chiuso = false; n.home = null; n.state = 'wander'; n.route = null; n.routeT = 0; n.calm = 30;
  const can = exitRoute(n);
  log(can ? 'Ti scosti dalla porta. Esita, annusa l\'aria, poi va verso l\'uscita.' : 'Adesso è libero di andarsene, ma le porte sono chiuse: apri una porta, o resterà qui dentro.', '#8fb36a');
}
// acqua per un animale chiuso da giorni: dalla tua bottiglia, in una ciotola
function waterOpts() { return PET_WATER.filter(k => ITEMS[k] && has(k)); }
function giveWater(n, k) { add(k, -1); if (ITEMS[k].empty) add(ITEMS[k].empty, 1); n.drank = 90; n.watered = true; passTime(2); const r = n.bldKey && st.animalChk?.[n.bldKey]?.[n.rid]; if (r) r.water = st.t;
  log({ cane: 'Versi l\'acqua in una ciotola: la beve tutta, senza respirare.', gatto: 'Il gatto beve a piccoli colpi di lingua, senza staccarti gli occhi di dosso.' }[n.type] || 'Beve avido dalla ciotola che gli riempi.', '#8fb36a'); }
function animalGone(n) { const r = n.bldKey && st.animalChk?.[n.bldKey]?.[n.rid]; if (r) r.gone = true; }
// ================= I MORTI =================
// Dopo la pioggia radioattiva della prima notte, per strada e nei campi si trova chi è rimasto fuori: persone e animali.
// E restano a terra anche i corpi di chi muore negli scontri.
const bodyCache = new Map();
const BODY_LOOT = [['sigarette', .35], ['accendino', .3], ['denaro', .4], ['foto', .3], ['bende', .15], ['acqua', .2], ['biscotti', .15], ['torcia', .08], ['batteria', .15], ['antidolorifici', .1], ['mappa_carta', .05], ['coltellino', .05], ['carte_gioco', .04]];
function lotBodies(lx, ly) {
  const k = lx + ',' + ly; if (bodyCache.has(k)) return bodyCache.get(k);
  const out = [], lot = getLot(lx, ly, st.mods), cls = lot.cls, urban = cls === 50, field = cls === 30 || cls === 40 || cls === 20;
  const p = urban ? .1 : field ? .07 : .03;
  for (let j = 0; j < 2; j++) {
    if (hash(lx, ly, 881 + j) > p * (j ? .35 : 1)) continue;
    const r = hash(lx, ly, 883 + j), type = urban ? (r < .5 ? 'civile' : r < .78 ? 'cane' : 'gatto') : field ? (r < .22 ? 'civile' : r < .5 ? 'mucca' : r < .7 ? 'cane' : r < .82 ? 'cavallo' : 'capra') : (r < .3 ? 'civile' : 'cane');
    for (let i = 0; i < 25; i++) {
      const x = lx * L + Math.floor(hash(lx, ly, 900 + i * 2 + j * 60) * L), y = ly * L + Math.floor(hash(lx, ly, 901 + i * 2 + j * 60) * L);
      const t = tileAt(x, y, st.mods); if (t.o || groundBlocks(t.g) || buildingAt(x, y, st.mods)) continue;
      if (type === 'civile' && urban && t.g !== G.ROAD && t.g !== G.WALK && i < 18) continue; // in paese: sul marciapiede, sulla strada
      out.push({ id: 'r' + k + ':' + j, x: x + .5, y: y + .5, type, rad: true, coat: hash(x, y, 7), ang: hash(x, y, 8) * 6.283, pid: (hash(x, y, 9) * 1e9) | 0 });
      break;
    }
  }
  bodyCache.set(k, out); return out;
}
function bodiesNear(r = 40) {
  if (isPocket(st.x)) return (st.bodies || []).filter(b => Math.abs(b.x - st.x) < r && Math.abs(b.y - st.y) < r);
  const out = st.t > RAIN1 ? [] : null, lx0 = Math.floor((gx() - r) / L), lx1 = Math.floor((gx() + r) / L), ly0 = Math.floor((gy() - r) / L), ly1 = Math.floor((gy() + r) / L), res = out || [];
  if (out) for (let ly = ly0; ly <= ly1; ly++) for (let lx = lx0; lx <= lx1; lx++) for (const b of lotBodies(lx, ly)) res.push(b);
  for (const b of st.bodies || []) if (Math.abs(b.x - st.x) < r && Math.abs(b.y - st.y) < r) res.push(b);
  return res;
}
function addBody(n, rad) { // chi muore in uno scontro (o sotto la pioggia radioattiva) resta lì
  if (NPC_DEF[n.type].animal && !rad) return;
  st.bodies = st.bodies || []; st.bodies.push({ id: 'k' + st.t + ':' + n.id, x: n.x, y: n.y, type: n.type, corps: n.corps, coat: n.coat, ang: n.dir + Math.PI, pid: n.person?.pid ?? n.id, fem: n.person?.fem, killed: !rad, rad: !!rad, look: n.look });
  if (st.bodies.length > 60) st.bodies.shift();
}
function bodyLook(b) {
  if (b.look) return b.look;
  return (b.look = npcLook('civile', b.pid, null, { kind: 'onesto', pid: b.pid, role: '' }));
}
function drawBodies(c, ox, oy, s, inB) {
  for (const b of bodiesNear(Math.max(40, c.canvas.width / s))) {
    const x = b.x * s - ox, y = b.y * s - oy; if (x < -60 || y < -60 || x > c.canvas.width + 60 || y > c.canvas.height + 60) continue;
    const bb = buildingAt(Math.floor(b.x), Math.floor(b.y), st.mods); if (bb && bb !== inB) continue;
    const big = b.type === 'mucca' || b.type === 'cavallo';
    c.fillStyle = b.killed ? 'rgba(90,20,16,.45)' : 'rgba(40,34,28,.35)'; c.beginPath(); c.ellipse(x, y, s * (big ? 1.3 : .75), s * (big ? .8 : .5), b.ang, 0, 6.283); c.fill();
    c.save(); c.translate(x, y); c.rotate(b.ang); c.filter = b.rad ? 'grayscale(.55) brightness(.78)' : 'grayscale(.3) brightness(.85)';
    const fake = { type: b.type, id: b.pid, coat: b.coat ?? .5, corps: b.corps, x: 0, y: 0, dir: 0, look: NPC_DEF[b.type].animal ? undefined : bodyLook(b) };
    if (NPC_DEF[b.type].animal) { if (b.type !== 'gatto') c.scale(1, -1); drawNpcPortrait(c, fake, 0, 0, s); } // gli animali giacciono su un fianco
    else { // disteso: le gambe allungate dietro, un braccio aperto
      const u = s * 1.4, pc = b.type === 'agente' ? '#1b1e28' : '#2e2f35';
      c.fillStyle = pc; c.fillRect(-u * .95, -u * .17, u * .62, u * .13); c.fillRect(-u * .9, u * .04, u * .6, u * .13);
      c.fillStyle = '#1e1c1b'; c.fillRect(-u * 1.05, -u * .18, u * .14, u * .15); c.fillRect(-u * 1, u * .03, u * .14, u * .15);
      c.fillStyle = fake.look.jacket; c.fillRect(-u * .1, u * .18, u * .42, u * .11);
      drawCharacter(c, 0, 0, s, 0, fake.look, {}); }
    c.restore();
    if (b.rad && day() <= 4) { c.fillStyle = 'rgba(200,195,185,.35)'; for (let i = 0; i < 6; i++) c.fillRect(x + (hash(b.pid, i, 1) - .5) * s * 1.4, y + (hash(b.pid, i, 2) - .5) * s, 2, 2); } // cenere sopra
  }
}
function bodyAt(wx, wy) { return bodiesNear(20).find(b => Math.hypot(b.x - wx, b.y - wy) < (b.type === 'mucca' || b.type === 'cavallo' ? 1.4 : .9)) || null; }
function bodyPanel(b) {
  st.bodyLoot = st.bodyLoot || {};
  const animal = NPC_DEF[b.type].animal, looted = st.bodyLoot[b.id];
  const AN = { cane: 'un cane', gatto: 'un gatto', mucca: 'una mucca', cavallo: 'un cavallo', capra: 'una capra' };
  let desc;
  if (animal) desc = `La carcassa di ${AN[b.type] || 'un animale'}, rigida, sotto un velo di cenere. ${b.rad ? 'È rimasto fuori sotto la pioggia della prima notte: il pelo cade a ciocche. La carne è contaminata: non toccarla.' : ''}`;
  else if (b.staff) desc = `Un soldato in mimetica, sul ciglio della provinciale. ${looted ? 'Lo zaino della radio è vuoto.' : 'Doveva portare un messaggio, a piedi, e la pioggia della prima notte l\'ha preso allo scoperto. Sulla schiena ha una radio da campo, ancora accesa: dalla cuffia esce una voce che nessuno ascolta.'}`;
  else if (b.rad && b.type === 'agente') desc = 'Un agente in divisa, a faccia in giù sull\'asfalto. Ha lasciato il posto di blocco troppo tardi: la pioggia della prima notte l\'ha preso a pochi metri da un portone.';
  else if (b.killed) desc = b.type === 'agente' ? 'Un agente in divisa, a terra dove è caduto.' : 'È morto qui, dove l\'hai lasciato.';
  else { const m = b.pid % 2; desc = `${m ? 'Un uomo' : 'Una donna'} a terra, ${m ? 'rannicchiato' : 'rannicchiata'}, le mani sul viso. È ${m ? 'rimasto' : 'rimasta'} fuori sotto la pioggia della prima notte: la pelle è coperta di vesciche, i capelli cadono a ciocche. Forse cercava di tornare a casa.`; }
  let html = `<p>${desc}</p>`;
  if (!animal && !b.killed) html += `<div class="row" style="margin-top:10px"><button id="bL" ${looted ? 'disabled' : ''}>${looted ? 'Già frugato' : b.staff ? 'Prendi la radio' : 'Frugagli nelle tasche'}</button><button id="bG">Lascia stare</button></div>`;
  else html += `<div class="row" style="margin-top:10px"><button id="bG">Lascia stare</button></div>`;
  if (!animal && !b.killed && saidOnce('bodyRad')) log('Toccare i corpi rimasti sotto la pioggia è pericoloso: la ricaduta è su di loro. Meglio con i guanti.', '#a79f90');
  openModal(animal ? 'Un animale morto' : 'Un corpo', html, el => {
    el.querySelector('#bG').onclick = () => closeModal();
    el.querySelector('#bL')?.addEventListener('click', () => {
      st.bodyLoot[b.id] = 1; passTime(3); if (!isWorn('guanti')) st.dose += 2 * DF().rad;
      const got = BODY_LOOT.filter(([, p]) => hash(b.pid, p * 100, 5) < p).map(([k]) => k).filter(k => ITEMS[k]);
      if (b.staff) { got.length = 0; got.push('radio_mil', 'batteria', 'batteria', 'razione'); } else if (b.type === 'agente' && hash(b.pid, 77, 5) < .15) got.push('radio_mil');
      for (const k of got) add(k, 1);
      closeModal(); if (b.staff) return log('Gli sfili la radio dalle spalle, con due pile di scorta e una razione. «Mi dispiace», gli dici. Per ascoltare: Maiusc+R.', '#e8d27a'); log(got.length ? `Nelle tasche: ${got.map(k => ITEMS[k].n.toLowerCase()).join(', ')}.${got.includes('foto') ? ' Nella foto, dei bambini che ridono.' : ''}` : 'Le tasche sono vuote. Qualcuno è passato prima di te.', '#e8d27a');
    });
  });
}
// ================= GLI ALTRI SOPRAVVISSUTI =================
// Non sei l'unico rimasto. In alcune case vive ancora qualcuno: famiglie oneste chiuse in casa, solitari diffidenti,
// disperati e, dopo il primo giorno, delinquenti nascosti che non vogliono farsi vedere dalle forze dell'ordine.
// Per strada, di giorno, si incontra qualcuno di passaggio. Chi è davvero si capisce solo dagli indizi, e parlandoci.
const KIND_LBL = { militare: 'militare', onesto: 'gente onesta', diffidente: 'diffidente', disperato: 'disperato', delinquente: 'delinquente' };
const lives = b => b && b.kind !== 'casa_tua' && !st.bruciati?.[b.x0 + ',' + b.y0] && LIVES[b.kind] && hash(b.x0, b.y0, 733) < LIVES[b.kind] && (hash(b.x0, b.y0, 733) < LIVES[b.kind] * Math.max(.1, genteA(b.x0, b.y0)) || !!st.people?.[homeKey(b)]?.h.some(p => p.met)); // in alto quasi tutte vuote, tranne chi hai già conosciuto
const homeKey = b => 'p' + b.x0 + ',' + b.y0;
const alive = rec => rec.h.filter(p => !p.dead && !p.gone);
function homeRec(b, make = true) {
  if (!lives(b)) return null; st.people = st.people || {};
  const k = homeKey(b); if (!st.people[k] && make) st.people[k] = { h: household(Math.random, b.kind, day()), d: day() };
  const rec = st.people[k]; if (rec) { rec.key = k; Object.defineProperty(rec, 'b', { value: b, configurable: true, enumerable: false }); }
  return rec;
}
function whoIs(p, cap = true) {
  const old = p.role === 'pensionato' || p.role === 'pensionata' || p.role === 'nonna', s = p.kind === 'militare' ? (p.fem ? 'una militare' : 'un militare') : p.child ? (p.fem ? 'una bambina' : 'un bambino') : old ? (p.fem ? 'un\'anziana' : 'un anziano') : p.role === 'ragazzo' ? 'un ragazzo' : p.role === 'ragazza' ? 'una ragazza' : p.fem ? 'una donna' : 'un uomo';
  const t = p.met && p.said?.parla ? p.name : s; return cap ? t[0].toUpperCase() + t.slice(1) : t;
}
let nearHomes = [];
function homeWin(rec, b) { // la finestra con la candela
  if (rec.win !== undefined) return;
  rec.win = null; const W = []; for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (tileAt(x, y, st.mods).o === O.WINDOW) W.push([x, y]); if (W.length) rec.win = W[(hash(b.x0, b.y0, 9) * W.length) | 0];
}
function peopleStep() {
  st.people = st.people || {};
  const lx = Math.floor(gx() / L), ly = Math.floor(gy() / L), seen = new Set(), night = dayLight() < 0.5, inB = outer(env?.b || buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods));
  nearHomes = [];
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) for (const b of getLot(lx + dx, ly + dy, st.mods).blds) {
    const bk = b.x0 + ',' + b.y0; if (seen.has(bk) || !lives(b)) continue; seen.add(bk);
    const cx = (b.x0 + b.x1) / 2 + .5, cy = (b.y0 + b.y1) / 2 + .5, d = Math.hypot(cx - gx(), cy - gy()), R0 = Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2;
    if (d > R0 + 45) continue;
    const rec = homeRec(b); if (!alive(rec).length) continue;
    homeWin(rec, b);
    nearHomes.push(rec);
    if (d < R0 + 9 && inB !== b && !rec.signed) { const t = signOf(alive(rec), night); if (t) { rec.signed = 1; log(t, '#e8d27a'); if (saidOnce('knockTip')) log('Puoi bussare: clic destro sulla porta. Oppure entrare senza chiedere il permesso, e vedere chi c\'è.', '#a79f90'); } }
  }
}
// quando entri: chi c'è si fa vedere (o si nasconde, o ti aspetta dietro la porta)
function personsIn(b) {
  const rec = homeRec(outer(b)); if (!rec) return;
  const L2 = alive(rec); if (!L2.length || npcs.some(n => n.bldKey === rec.key)) return;
  let grp = null; const out = [];
  for (const p of L2) for (let k = 0; k < 60; k++) {
    const x = b.x0 + 1 + Math.floor(Math.random() * (b.x1 - b.x0 - 1)), y = b.y0 + 1 + Math.floor(Math.random() * (b.y1 - b.y0 - 1));
    if (!walkable(x, y) || buildingAt(x, y, st.mods) !== b || Math.hypot(x - st.x, y - st.y) < 4) continue;
    const ov = { ...PKIND[p.kind], n: p.said?.parla ? p.name : p.fem ? 'Sconosciuta' : 'Sconosciuto' }, hp = p.hp ?? ov.hp;
    const [n] = spawnGroup('civile', x + .5, y + .5, 1, Math.random, { person: p, bldKey: rec.key, home: [x + .5, y + .5], ov, hp, max: ov.hp, hostile: p.kind === 'delinquente' && (p.hostile || rec.alert) && rec.knock !== 'ok', scared: rec.knock !== 'ok' && p.kind === 'onesto', ...(grp ? { group: grp } : {}) });
    grp = grp || n.group; out.push(n); break;
  }
  if (!out.length) return;
  const first = L2.find(p => !p.child), crooks = first?.kind === 'delinquente';
  if (rec.knock === 'ok') log(`«Entra, svelto. Chiudi la porta.» ${whoIs(first)} ti fa passare.`, '#8fb36a');
  else if (crooks) log(out.some(n => n.hostile) ? 'Dentro è buio e c\'è odore di fumo. Qualcuno si muove tra le stanze: non sei solo.' : '«Ehi, ehi, calmo. Siamo gente come te.» Qualcuno esce dall\'ombra con le mani alzate. Troppo in fretta.', '#e8d27a');
  else if (first) log({ onesto: `«Chi è? Fuori da casa mia!» ${whoIs(first)} ${L2.length > 1 ? 'si mette davanti agli altri' : 'arretra contro il muro'}, terrorizzato.`, diffidente: `«Fermo lì.» ${whoIs(first)} ti aspettava: ti ha sentito entrare.`, disperato: `${whoIs(first)} alza la testa da una coperta lurida. Non scappa: non ce la fa.` }[first.kind], '#e8d27a');
}
// per strada: qualcuno di passaggio, quasi solo di giorno. I delinquenti no: restano nascosti
function streetPerson(e, R) {
  const d = day(), night = dayLight() < 0.5, cls = e.lot.cls, urban = cls === 50;
  if (new Set(npcs.filter(n => n.type === 'civile' && !n.bldKey).map(n => n.group)).size >= 1) return null;
  // tutti si nascondono dalle forze dell'ordine: per strada si esce di rado, in fretta, e mai vicino a un posto di blocco
  if (cpList(300).some(cpActive)) return null;
  const p = (crollo() ? bandaQui() ? 1.2 : 2.2 : 1) * (urban ? 0.012 : cls === 40 || cls === 30 ? 0.006 : 0.003) * (night ? 0.3 : 1) * (d < 1 ? 0.4 : 1) * Math.max(.05, genteQui());
  if (R() > p) return null;
  const kind = night ? 'disperato' : R() < 0.35 ? 'onesto' : R() < 0.55 ? 'diffidente' : 'disperato';
  const ps = [makePerson(R, kind, d)]; if (kind === 'onesto' && R() < 0.35) ps.push(makePerson(R, 'onesto', d, { child: R() < 0.5 }));
  return ps;
}
function spawnStreet(ps, x, y) {
  let grp = null;
  for (const p of ps) { const ov = { ...PKIND[p.kind], n: p.fem ? 'Sconosciuta' : 'Sconosciuto' }; const [n] = spawnGroup('civile', x + .5 + (grp ? .8 : 0), y + .5, 1, Math.random, { person: p, ov, hp: ov.hp, max: ov.hp, scared: p.kind === 'onesto', ...(grp ? { group: grp } : {}) }); grp = grp || n.group; }
}
function personDown(n) {
  const p = n.person; if (!p || p.dead) return; p.dead = true;
  for (const [k, q] of Object.entries(p.inv || {})) if (q > 0) dropAt(n.x, n.y, k, q);
  if (p.kind !== 'delinquente' && !n.hostile && !n.attackedYou) { racconta(st, 'innocente' + p.pid, 'Ho ucciso qualcuno che non mi aveva fatto niente. Non c\'è un modo migliore per scriverlo.', luogo()); st.rep = (st.rep || 0) - (p.child ? 4 : 2); log(p.child ? 'Hai ucciso un bambino. Non c\'è niente da dire.' : `${whoIs(p)} non si muove più. Non ti aveva fatto niente.`, '#d04a3a'); if (saidOnce('repBad')) log('La voce gira: chi è rimasto si fiderà meno di te.', '#a79f90'); }
}
// la voce gira: come hai trattato la gente cambia come ti accolgono gli altri
const repTxt = () => { const r = st.rep || 0; return r >= 4 ? 'si dice in giro che sei una persona di cui fidarsi' : r >= 2 ? 'qualcuno ha sentito parlare bene di te' : r <= -4 ? 'si dice in giro che ammazzi la gente' : r <= -2 ? 'si dice in giro che sei pericoloso' : ''; };
function meet(p) {
  if (p.met) return; p.met = 1; p.trust = (p.trust || 0) + Math.max(-2, Math.min(2, Math.round((st.rep || 0) / 2)));
  if (wielded() !== 'pugni' && p.kind !== 'delinquente') p.trust -= 1;
  if (!p.req && !p.child) { const q = REQUESTS.filter(r => r.who === p.kind && (r.need[0] !== 'antibiotici' || p.role === 'madre' || p.kind === 'onesto') && (r.need[0] !== 'bende' || p.hurt)); if (q.length && Math.random() < (p.hurt ? 1 : .45)) p.req = REQUESTS.indexOf(q[Math.random() * q.length | 0]); }
}
const needTrust = p => ({ onesto: 1, disperato: 1, diffidente: 2, delinquente: 0 }[p.kind]);
function trustTxt(p) { const t = p.trust; return t >= 4 ? 'Si fida di te.' : t >= 2 ? 'Comincia a fidarsi.' : t >= 1 ? 'Ti ascolta, ma resta guardingo.' : t <= -1 ? 'Ha paura di te.' : 'Non si fida di te.'; }
function diaryAdd(kind, txt, from) { st.diary = st.diary || []; if (!st.diary.some(x => x.txt === txt)) st.diary.push({ kind, txt, from, t: st.t, l: luogo() }); }
function tellNews(p, rec) {
  p.told = p.told || 0;
  if (p.kind === 'delinquente') { if (!p.lied) { p.lied = 1; const LL = crollo() ? LIES_DOPO : LIES, t = LL[p.pid % LL.length]; diaryAdd('voce', t, whoIs(p)); return `«${t}»`; } return '«Notizie? Io non so niente, amico. Io mi faccio gli affari miei.»'; }
  if (p.told >= 2) return '«Ti ho detto tutto quello che so.»';
  st.fam = st.fam || 0; p.told++;
  if (st.fam < FAMILY.length && Math.random() < ({ onesto: .75, diffidente: .6, disperato: .45 }[p.kind])) { const t = FAMILY[st.fam++]; diaryAdd('famiglia', t, whoIs(p)); sting('discover'); return `Gli mostri la foto e il biglietto. Ci pensa su.<br>«${t}»<br><strong>La pista della tua famiglia: ${st.fam} di ${FAMILY.length}.</strong> Rileggila nel diario (J).`; }
  if (Math.random() < .55) { const t = bandaVoce(); if (t) { diaryAdd('notizia', t, whoIs(p)); return `«${t}»<br><strong>Il territorio è segnato sulle mappe (M).</strong>`; } }
  st.newsHeard = st.newsHeard || []; const free = freeNews();
  if (!free.length) return '«Non so niente che tu non sappia già.»';
  const i = free[Math.random() * free.length | 0]; st.newsHeard.push(i); diaryAdd('notizia', NEWS[i], whoIs(p)); return `«${NEWS[i]}»`;
}
function personPanel(p, n, rec, door) {
  if (p.kind === 'militare') return milPanel(n);
  meet(p);
  if (n) { n.state = n.hostile ? 'chase' : 'wary'; n.calm = 4; if (n.hostile) return; if (p.trust >= 1) n.scared = false; n.ov.n = p.said.parla ? p.name : n.ov.n; }
  const D = PKIND[p.kind], armed = wielded() !== 'pugni', R0 = p.req != null ? REQUESTS[p.req] : null;
  const reqHave = R0 && [...R0.need, ...(R0.alt || [])].filter(k => has(k, R0.q || 1));
  let html = door ? `<p>Parli attraverso la porta chiusa. Non vedi chi c'è dall'altra parte: senti solo la voce.</p>` : `<p>${whoIs(p)}. ${p.clues.join(' ')}</p>`;
  if (p.said.parla) html += `<p class="k">${esc(p.name)}, ${esc(p.role)}. ${esc(p.story)}</p>`;
  if (p.last) html += `<p>${p.last}</p>`;
  html += `<p class="need">${trustTxt(p)}${armed && p.kind !== 'delinquente' ? ' Ti guarda l\'arma che hai in mano.' : ''}${repTxt() ? ' ' + repTxt()[0].toUpperCase() + repTxt().slice(1) + '.' : ''}</p><div class="list">`;
  const row = (id, t, s, dis) => `<div class="it"><div>${t}<small>${s}</small></div><div class="row"><button data-p="${id}" ${dis ? 'disabled' : ''}>${t.split(' ')[0]}</button></div></div>`;
  html += row('parla', 'Parla', p.said.parla ? 'Due parole, per non sentirsi soli.' : 'Chiedigli chi è e cosa gli è successo. Qualche minuto.');
  html += row('notizie', 'Chiedi notizie', (crollo() ? 'Della tua famiglia, delle bande, di cosa succede in giro.' : 'Della tua famiglia, dei posti di blocco, di cosa succede in giro.') + (p.trust < needTrust(p) ? ' Prima deve fidarsi un po\' di te.' : ''));
  if (!door && Object.keys(p.inv).length) html += row('scambia', 'Scambia', `Cerca: ${p.wants.map(k => ITEMS[k].n.toLowerCase()).join(', ')}.`);
  const gifts = [...new Set([...p.wants, 'pane', 'cracker', 'biscotti', 'fagioli', 'tonno', 'acqua', 'bende'])].filter(k => has(k)).slice(0, 3);
  if (!door) html += row('aiuta', 'Aiuta', gifts.length ? `Dagli qualcosa: ${gifts.map(k => ITEMS[k].n.toLowerCase()).join(', ')}.` : 'Non hai niente da dargli che gli serva.', !gifts.length);
  if (R0) html += row('richiesta', 'Aiuta con la richiesta', `«${R0.txt}» ${reqHave.length ? 'Ce l\'hai: consegna.' : 'Non ce l\'hai ancora.'}`, !reqHave.length);
  if (!door) html += row('minaccia', 'Minaccia', armed ? 'Con l\'arma in pugno pretendi la sua roba.' : 'A mani nude non fai paura a nessuno.');
  html += `</div><div class="row" style="margin-top:10px">${n ? '<button id="pAtk">Attacca</button>' : ''}<button id="pGo">Vattene</button></div>`;
  openModal(door ? 'Dietro la porta' : p.said.parla ? p.name : 'Un sopravvissuto', html, b => {
    b.querySelectorAll('[data-p]').forEach(x => x.onclick = () => personAct(x.dataset.p, p, n, rec, door, gifts));
    b.querySelector('#pAtk')?.addEventListener('click', () => { closeModal(); if (p.kind !== 'delinquente') st.rep = (st.rep || 0) - 1; n.hostile = true; startCombat(n, 'player'); });
    b.querySelector('#pGo').onclick = () => { closeModal(); p.last = ''; personLeave(p, n); };
  });
}
function personAct(a, p, n, rec, door, gifts) {
  const R0 = p.req != null ? REQUESTS[p.req] : null;
  if (a === 'parla') {
    passTime(5);
    if (!p.said.parla) { p.said.parla = 1; p.trust += p.kind === 'diffidente' && wielded() !== 'pugni' ? 0 : 1; p.last = `«Mi chiamo ${esc(p.name)}.» ${esc(p.story)}`; if (p.kind === 'delinquente') p.greed = (p.greed || 0) + (weight() > 8 ? 1 : 0); }
    else { if (p.trust < 2) p.trust += .5; p.last = (door ? ['«E tu chi sei? Da dove vieni?» Gli racconti della macchina, della strada, di casa tua.', '«Hai visto qualcuno, là fuori?» Gli dici quello che hai visto.', 'Gli parli della tua famiglia. Dall\'altra parte, un lungo silenzio.'] : ['«Chissà se finisce, prima o poi.»', '«Di notte non dormo. Sento i cani.»', '«Fa freddo. Non ricordo un inverno così.»', '«Tu dove vai? Non c\'è nessun posto dove andare.»'])[Math.random() * 3 | 0]; }
    if (door && p.kind !== 'delinquente' && p.trust >= needTrust(p) + (p.kind === 'diffidente' ? 0 : .5)) return openDoorFor(rec, p);
  }
  if (a === 'notizie') { passTime(5); p.last = p.trust < needTrust(p) ? '«Perché dovrei dirti qualcosa? Non ti conosco.»' : tellNews(p, rec); }
  if (a === 'scambia') return tradePanel(p, n, rec);
  if (a === 'aiuta') { const k = gifts[0]; add(k, -1); p.inv[k] = (p.inv[k] || 0) + 1; passTime(2);
    if (!p.helped) { p.helped = 1; p.trust += 2; st.rep = (st.rep || 0) + 1; } else p.trust += .5;
    if (p.hurt && (k === 'bende')) p.hurt = false;
    p.last = p.kind === 'delinquente' ? '«Grazie, amico.» Lo intasca senza guardarlo, e guarda il resto dello zaino.' : { onesto: '«Grazie. Davvero. Non pensavo che qualcuno...» Gli tremano le mani.', diffidente: 'Lo prende, annuisce. «Me lo ricorderò.»', disperato: 'Lo divora lì davanti a te. Poi ti guarda con gli occhi lucidi.' }[p.kind];
    if (p.kind === 'delinquente') p.greed = (p.greed || 0) + 1; }
  if (a === 'richiesta' && R0) {
    const k = [...R0.need, ...(R0.alt || [])].find(x => has(x, R0.q || 1)); add(k, -(R0.q || 1)); passTime(10);
    p.req = null; p.trust = Math.max(p.trust, 5); st.rep = (st.rep || 0) + 2; train('soccorso', 2);
    const gift = Object.entries(p.inv).sort((x, y) => val(y[0]) - val(x[0]))[0]; if (gift) { add(gift[0], gift[1]); delete p.inv[gift[0]]; }
    p.told = 0; p.last = `«Non so come ringraziarti.»${gift ? ` Ti mette in mano ${ITEMS[gift[0]].n.toLowerCase()}${gift[1] > 1 ? ' ×' + gift[1] : ''}.` : ''}<br>${tellNews(p, rec)}`;
    racconta(st, '', `Ho aiutato ${p.name}, ${p.role}. In mezzo a tutto questo, qualcuno mi ha detto grazie.`, luogo());
    log(`Hai aiutato ${p.name}. La voce girerà.`, '#8fb36a');
  }
  if (a === 'minaccia') {
    if (wielded() === 'pugni') { p.trust -= 1; p.last = p.kind === 'delinquente' ? '«Ah sì? E con cosa?» Ride. Poi smette di ridere.' : '«Vattene!» Non hai niente in mano: non fai paura.'; if (p.kind === 'delinquente' && n) { closeModal(); n.hostile = true; return startCombat(n, 'enemy'); } }
    else if (p.kind === 'delinquente' && n && pauraDi(n) >= 1.2) { closeModal(); n.hostile = true; return void applica(n, compagni(n), pauraDi(n) >= 1.6 ? 'resa' : 'arretra'); }
    else if (p.kind === 'delinquente' || (p.kind === 'diffidente' && Math.random() < .5)) { closeModal(); if (n) { n.hostile = true; n.attackedYou = true; log('«Hai sbagliato persona.»', '#d04a3a'); return startCombat(n, 'enemy'); } return; }
    else { const it = Object.entries(p.inv).sort((x, y) => val(y[0]) - val(x[0])).slice(0, 2); for (const [k, q] of it) { add(k, q); delete p.inv[k]; }
      st.rep = (st.rep || 0) - 1; p.trust = -3; closeModal(); log(`${whoIs(p)} ti consegna ${it.map(([k, q]) => ITEMS[k].n.toLowerCase() + (q > 1 ? ' ×' + q : '')).join(' e ') || 'niente: non ha niente'}, piangendo. Poi scappa.`, '#d04a3a');
      if (n) { n.state = 'flee'; n.scared = true; for (const m of npcs) if (m.group === n.group) { m.state = 'flee'; m.scared = true; } } return; }
  }
  personPanel(p, n, rec, door);
}
// chi bussa viene accolto, se si guadagna la fiducia: la porta si apre
function openDoorFor(rec, p) {
  rec.knock = 'ok'; closeModal();
  const dr = rec.door; if (dr) setTile(dr[0], dr[1], null, O.DOOR_OPEN);
  for (const n of npcs) if (n.bldKey === rec.key) { n.scared = false; n.hostile = false; n.state = 'wary'; }
  log(`Senti tirare un chiavistello. ${whoIs(p)} socchiude la porta: «Va bene. Entra, svelto.»`, '#8fb36a');
  const ext = dr && outerAt(dr[0], dr[1]); if (ext && !st.horse && adjacentTo(dr[0], dr[1])) goIn(ext);
}
function personLeave(p, n) {
  if (!n || n.hp <= 0) return;
  if (p.kind === 'disperato' && p.trust < 1 && !p.helped && Math.random() < .35) {
    const pool = Object.keys(st.inv).filter(k => ITEMS[k]?.food || k === 'acqua' || k === 'sigarette'); if (!pool.length) return;
    const k = pool[Math.random() * pool.length | 0]; add(k, -1); p.inv[k] = (p.inv[k] || 0) + 1; n.state = 'flee'; n.calm = 30;
    return log(`Mentre ti giri, ${whoIs(p, false)} ti sfila ${ITEMS[k].n.toLowerCase()} dallo zaino e scappa.`, '#d04a3a');
  }
  if (p.kind === 'delinquente' && ((p.greed || 0) >= 1 || st.hp < 50 || wielded() === 'pugni') && Math.random() < .55 && pauraDi(n) < 1.2) {
    n.hostile = true; n.attackedYou = true; log('«Aspetta, amico. Dove vai con tutta quella roba?» Ti hanno chiuso la strada.', '#d04a3a'); return startCombat(n, 'enemy');
  }
}
function tradePanel(p, n, rec) {
  const prem = p.kind === 'diffidente' && p.trust < 2 ? 1.3 : p.kind === 'delinquente' ? 1.4 : 1;
  let html = `<p>${p.said.parla ? esc(p.name) : whoIs(p)} ti mostra quello che ha. In cambio vuole: ${p.wants.map(k => `<strong>${ITEMS[k].n.toLowerCase()}</strong>${has(k) ? '' : ' (non ce l\'hai)'}`).join(', ')}.</p><div class="list">`;
  const deals = [];
  for (const [k, q] of Object.entries(p.inv)) { if (q <= 0) continue;
    const price = val(k) * prem, pay = p.wants.filter(w => has(w) && val(w) >= price * .8).sort((x, y) => val(x) - val(y))[0];
    deals.push([k, pay]);
    html += `<div class="it"><div>${esc(ITEMS[k].n)}${q > 1 ? ' ×' + q : ''}<small>${pay ? `Per 1 te lo dà in cambio di: ${ITEMS[pay].n.toLowerCase()}.` : 'Non hai niente che valga abbastanza per lui.'}</small></div><div class="row"><button data-t="${deals.length - 1}" ${pay ? '' : 'disabled'}>Scambia</button></div></div>`; }
  html += `</div><div class="row" style="margin-top:10px"><button id="tBack">Indietro</button></div>`;
  openModal('Scambio', html, b => {
    b.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { const [k, pay] = deals[+x.dataset.t]; add(pay, -1); add(k, 1); p.inv[k]--; if (!p.inv[k]) delete p.inv[k]; p.inv[pay] = (p.inv[pay] || 0) + 1; p.trust += .5; passTime(2); log(`Scambi ${ITEMS[pay].n.toLowerCase()} con ${ITEMS[k].n.toLowerCase()}.`, '#8fb36a'); tradePanel(p, n, rec); });
    b.querySelector('#tBack').onclick = () => personPanel(p, n, rec);
  });
}
// bussare a una casa abitata
function knockPanel(rec, fx, fy, enter) {
  rec.door = [fx, fy];
  const L2 = alive(rec), first = L2.find(p => !p.child) || L2[0];
  const html = `<p>${rec.knock === 'no' ? 'L\'ultima volta non ti hanno aperto.' : 'Dentro c\'è qualcuno: l\'hai sentito.'} Puoi bussare e farti riconoscere, oppure entrare senza chiedere.</p>
    <div class="row" style="margin-top:10px"><button id="kK">Bussa e chiama</button><button id="kE">Entra senza bussare</button><button id="kG">Lascia stare</button></div>`;
  openModal('Una casa abitata', html, b => {
    b.querySelector('#kK').onclick = () => { passTime(1); noise(6, 'Il bussare');
      if (first.kind === 'delinquente') { rec.alert = 1; closeModal(); return log('Bussi. Nessuno risponde. Ma dentro qualcuno ha smesso di ridere, e una sedia ha strisciato sul pavimento.', '#e8d27a'); }
      first.last = { onesto: '«Chi è? Andate via, non abbiamo niente!» Una voce spaventata, vicinissima alla porta.', diffidente: '«Chi sei? Cosa vuoi?» La voce è calma. Troppo calma.', disperato: '«Hai... hai da mangiare?» Una voce debole, poi un colpo di tosse.' }[first.kind];
      personPanel(first, null, rec, true); };
    b.querySelector('#kE').onclick = () => { closeModal(); enter(); };
    b.querySelector('#kG').onclick = () => closeModal();
  });
}
// dove succede una cosa, detto come lo scriveresti: il paese se ce n'è uno vicino, altrimenti quanto sei lontano da casa
function luogo(x = gx(), y = gy()) {
  const h = st.homeAt, d = h ? Math.hypot(x - h[0], y - h[1]) : 0; if (h && d < 60) return 'casa';
  const t = nearestTown(x * TILE, y * TILE, 3.5); if (t) return t;
  return h ? `${fmtDist(d)} a ${dirOf(x - h[0], y - h[1])} di casa` : '';
}
const paeseAt = (x, y) => { const kx = x * TILE, ky = y * TILE; return townsKm.find(t => Math.hypot(t.xy[0] - kx, t.xy[1] - ky) < .9 + t.rank * .4)?.n; };
let raccT = 0;
function diarioStep(dt) {
  if ((raccT -= dt) > 0 || combat) return; raccT = 1;
  const b = isPocket(st.x) && outer(buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods)), v = driving(), c = b && b.kind !== 'barcone' && bCenter(b);
  raccontoStep(st, { luogo, dentro: c && { kind: b.kind, id: b.x0 + ',' + b.y0, x: c[0], y: c[1] }, paese: paeseAt(gx(), gy()), casa: st.homeAt && nearestTown(st.homeAt[0] * TILE, st.homeAt[1] * TILE, 3.5),
    mezzo: v?.on && vehName(v).toLowerCase(), barca: !!st.boat && !barges().some(q => q.id === st.boat), barconi: barges() });
}
const DTAB = [['racconto', 'Il racconto'], ['famiglia', 'La tua famiglia'], ['voci', 'Voci e notizie'], ['persone', 'Persone e bande']];
function openDiary(tab = 'racconto') {
  raccT = 0; diarioStep(0);
  const D = st.diary || [], voci = (L, vuoto) => L.length ? `<div class="list">${L.map(x => `<div class="it"><div>«${esc(x.txt)}»<small>${esc(x.from)}${x.kind === 'voce' ? ' · non sai se fidarti' : ''}</small><small>${esc(quandoDove(x))}</small></div></div>`).join('')}</div>` : `<p class="k">${vuoto}</p>`;
  let html = '';
  if (tab === 'racconto') html = raccontoHtml(st);
  if (tab === 'famiglia') {
    const fam = D.filter(x => x.kind === 'famiglia');
    html = `<h4>La tua famiglia</h4><p class="k">${has('biglietto') ? esc(ITEMS.biglietto.d) : 'Non sai niente. A casa, forse, hanno lasciato qualcosa.'}</p>`;
    html += fam.length ? `${voci(fam)}<p class="need">La pista: ${Math.min(st.fam || 0, FAMILY.length)} di ${FAMILY.length}. ${(st.fam || 0) < FAMILY.length || st.bunker1 ? 'Altri sopravvissuti potrebbero sapere qualcosa: guadagnati la loro fiducia. Anche i militari ne parlano, alla radio.' : ''}</p>` : '<p class="need">Nessuna notizia ancora. Chiedi ai sopravvissuti che incontri: se si fidano di te, ti racconteranno quello che hanno visto.</p>';
  }
  if (tab === 'voci') {
    const radio = D.filter(x => x.kind === 'radio').reverse(); if (radio.length) html += `<h4>Sentito alla radio</h4>${voci(radio)}`;
    html += `<h4>Voci e notizie</h4>${voci(D.filter(x => !['famiglia', 'cronaca', 'radio'].includes(x.kind)).reverse(), 'Niente, per ora. Chiedi in giro, o ascolta la radio.')}`;
  }
  if (tab === 'persone') {
    const met = Object.values(st.people || {}).flatMap(r => r.h.filter(p => p.met && p.said?.parla && !p.child));
    if (crollo()) { const B = bandeNote(); html += `<h4>Chi comanda, adesso</h4>${B.length ? `<div class="list">${B.map(b => `<div class="it"><div><strong style="color:${b.col}">${esc(b.n)}</strong>${esc(bandaDove(b))}<small>${MODI[b.modo]}${passOk(b) ? ` Hai pagato: ti lasciano passare ancora per ${fmtH((BS(b.id).pass - st.t) / 60)}.` : BS(b.id).ostile ? ' Hai versato il loro sangue: con te non trattano più.' : ''}</small></div></div>`).join('')}</div>` : '<p class="k">Le bande si stanno spartendo la zona, ma non sai ancora dove. Chiedi in giro, o cerca i segni di vernice sulle strade.</p>'}`; }
    html += `<h4>Le persone che hai conosciuto</h4>${met.length ? `<div class="list">${met.map(p => `<div class="it"><div>${esc(p.name)}, ${esc(p.role)}${p.dead ? ' · morto' : ''}<small>${p.dead ? '' : trustTxt(p)}${p.req != null && !p.dead ? ' Ti ha chiesto: ' + REQUESTS[p.req].need.map(k => ITEMS[k].n.toLowerCase()).join(' o ') + '.' : ''}</small></div></div>`).join('')}</div>` : '<p class="k">Nessuno.</p>'}`;
    if (repTxt()) html += `<p class="need">Di te: ${repTxt()}.</p>`;
  }
  openModal('Diario', `<div class="tabs">${DTAB.map(([k, n]) => `<button data-dtab="${k}" class="${k === tab ? 'on' : ''}" aria-pressed="${k === tab}">${n}</button>`).join('')}</div>${html}`, b => {
    b.closest('.mbox').classList.add('wide');
    b.querySelectorAll('[data-dtab]').forEach(x => x.onclick = () => openDiary(x.dataset.dtab));
    const p = b.querySelector('.dpag'); if (p) { p.scrollTop = p.scrollHeight; st.racconto.letto = st.t; } // si apre sull'ultima pagina
  });
}
// ---------- il sasquatch: ogni tanto, nei boschi di montagna, lontano tra gli alberi (sasquatch.js) ----------
let sasq = null, sasqT = 0; // quello che si vede adesso; ogni quanto cercargli un posto
const sasqVede = (x, y) => { // dentro l'inquadratura, non sotto i pannelli; col binocolo: nelle lenti e non coperto
  if (!lastView) return false; const s = lastView.s * lastView.k, X = x * s - lastView.ox * lastView.k, Y = y * s - lastView.oy * lastView.k;
  return bino ? !!bino.hz && inLens(lenses(W, H), X, Y, .85) && bino.hz.at(x, y, true) === 1 : X > 60 && X < W - 60 && Y > 70 && Y < H - 130 && !['topright', 'log'].some(i => { const q = $(i).getBoundingClientRect(); return X > q.left - 30 && X < q.right + 30 && Y > q.top - 30 && Y < q.bottom + 30; }); };
const sottoChioma = (x, y) => { for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (Math.hypot(a, b) < CHIOMA + 1 && alberoGrande(Math.floor(x) + a, Math.floor(y) + b, st.mods)) return true; return false; }; // lì non si vedrebbe
const sasqQui = e => !e.b && !e.veh && !isPocket(st.x) && !st.drive && !st.boat && !aim && !stormOff() && dayLight() > .25 && (bino ? getLot(Math.floor(bino.x / L), Math.floor(bino.y / L), st.mods).cls === 10 && elevAt(bino.x * TILE, bino.y * TILE) >= SASQ.quota // col binocolo conta il bosco che guardi, non dove sei
  : e.lot.cls === 10 && slopeHere().z >= SASQ.quota);
function sasqStep(dt) {
  const e = env || computeEnv();
  if (sasq) {
    if (isPocket(st.x) || Math.abs(st.t - sasq.ora) > 15) { sasq = null; return; } // sei entrato da qualche parte, o è passato del tempo
    if (aim || !!bino !== sasq.bino || npcs.some(n => n.hp > 0 && n.state === 'chase' && distTo(n.x, n.y) < 30)) fugge(sasq);
    if (bino && Math.hypot(bino.x - sasq.x, bino.y - sasq.y) < 5 && (sasq.visto += dt) > SASQ.sguardo) fugge(sasq);
    const era = sasq.via;
    if (!muovi(sasq, dt, st.x, st.y)) { if (!era && sasq.via && !bino) { const dx = sasq.x - st.x, d = distTo(sasq.x, sasq.y); sfxPlay('ramo', dx / (d || 1) * .8, Math.min(.8, d / 40)); } return; }
    const S = st.sasq; sasq = null; S.n++; S.fra = attesa(S.n);
    if (S.n === 1 || Math.random() < .6) log(FRASI[(S.n - 1) % FRASI.length], '#a79f90');
    for (const [n, t] of DIARIO) if (S.n === n) diaryAdd('cronaca', t, 'nei boschi in montagna');
    return save();
  }
  if (!sasqQui(e)) return;
  const S = st.sasq ||= { n: 0, fra: attesa(0) };
  if ((S.fra -= dt) > 0 || (sasqT -= dt) > 0) return; sasqT = .5;
  if (npcs.some(n => n.hp > 0 && n.state === 'chase')) return;
  const w = wx(), max = SASQ.dist[1] * (1 - .5 * w.fog); // nella nebbia si vede solo più vicino
  sasq = cerca({ x: st.x, y: st.y, ...(bino ? { cx: bino.x, cy: bino.y, R: 20, dist: SASQ.bino } : { cx: st.x, cy: st.y, R: max, dist: [SASQ.dist[0], max] }),
    albero: (x, y) => tileAt(x, y, st.mods).o === O.TREE, vede: (x, y) => sasqVede(x, y) && !sottoChioma(x, y),
    libero: (x, y) => { x = Math.floor(x); y = Math.floor(y); const t = tileAt(x, y, st.mods); return !groundBlocks(t.g) && t.g !== G.ROAD && (!blocks(t.o) || t.o === O.TREE) && !buildingAt(x, y, st.mods); } });
  if (sasq) { sasq.ora = st.t; sasq.bino = !!bino; if (!bino && Math.random() < .5) sfxPlay('fruscio', (sasq.x - st.x) / sasq.d0 * .8, .6); }
}
// di notte, in montagna, il suo urlo: lontano, da una parte a caso. Si sente anche dal chiuso, attutito
function urloStep(dt) {
  if (dayLight() > .25 || stormOff() || slopeHere().z < SASQ.quota || wx().precip > .3) return;
  const S = st.sasq ||= { n: 0, fra: attesa(0) }; S.fraUrlo ??= attesaUrlo(0);
  if ((S.fraUrlo -= dt) > 0) return;
  const n = S.urla = (S.urla || 0) + 1, a = Math.random() * 6.283; S.fraUrlo = attesaUrlo(n);
  sfxPlay('sasquatch', Math.cos(a) * .8, .35 + Math.random() * .35);
  if (n === 1 || Math.random() < .5) log(URLA[(n - 1) % URLA.length].replace('{da}', dirOf(Math.cos(a), Math.sin(a))), '#a79f90');
  if (n === 1) diaryAdd('cronaca', 'Di notte, in montagna, ho sentito un urlo che non so spiegare. Non era un lupo. Non era una persona.', 'una notte in montagna');
}
function drawSasq(c, r) { if (sasq && !isPocket(st.x)) drawSasquatch(c, sasq, sasq.x * r.s - r.ox, sasq.y * r.s - r.oy, r.s); }
// cavalli scappati, liberi nei campi e nei prati dal secondo giorno. I tuoi e quelli chiusi nelle stalle non contano
function cavalliLiberi(e, R) {
  if ((e.lot.cls !== 30 && e.lot.cls !== 40) || day() < 1 || R() >= 0.03 * genteQui()) return null;
  if (npcs.some(n => n.type === 'cavallo' && n.hp > 0 && !n.bldKey && !n.tame && !n.tied && !n.follow && n.state !== 'friend')) return null;
  return ['cavallo', 1 + (R() * 3 | 0), {}];
}
// gli animali selvatici: pochi in collina, padroni della montagna
function selvatici(e, R) {
  const k = 1 - genteQui(); if (!k || R() >= .09 * k) return null;
  if (new Set(npcs.filter(n => n.hp > 0 && NPC_DEF[n.type].wild).map(n => n.group)).size >= 3) return null;
  return selvatico(elevAt(...km()), e.lot.cls, dayLight() < .5, R);
}
// chi passa accanto a te di notte, lassù: [specie, cosa senti]
function visitaNotte(m) {
  const lupo = day() >= 3 && Math.random() < .3, [t, n, ex] = lupo ? ['lupo', 1, {}] : selvatico(elevAt(...km()), 10, true) || ['volpe', 1, {}], a = Math.random() * 6.283, x = st.x + Math.cos(a) * m, y = st.y + Math.sin(a) * m;
  if (walkable(Math.floor(x), Math.floor(y))) spawnGroup(t, x, y, n, Math.random, ex);
  return [t, lupo ? 'Un ringhio basso, poi passi leggeri. C\'è un lupo, e ti ha fiutato.' : 'Rami che si muovono, passi leggeri sul terreno gelato. Non è un uomo: qualche animale passa qui accanto.'];
}
function montagnaStep() {
  if (combat || isPocket(st.x)) return;
  if (!genteQui() && saidOnce('montagna')) log('Quassù non c\'è più nessuno. Niente voci, niente segni di vernice: la gente è rimasta in valle, dove c\'è ancora qualcosa da prendere. Le tracce per terra sono tutte di animali.', '#8fb36a');
  for (let i = npcs.length - 1; i >= 0; i--) {
    const n = npcs[i]; if (n.hp <= 0) continue;
    if (NPC_DEF[n.type].wild) { if (distTo(n.x, n.y) < 32 && canSee(n) && saidOnce('fauna_' + n.type)) log(INCONTRO[n.type], '#8fb36a'); continue; }
    // chi è salito fin quassù (inseguendoti, o vagando) torna a valle; mai mentre ti sta addosso
    if (n.type !== 'bandito' && n.type !== 'agente' || isPocket(n.x) || n.held > 0 || n.state === 'chase' || PIANI.has(n.state) || genteA(n.x, n.y) > 0) continue;
    if (distTo(n.x, n.y) > 45 && !canSee(n)) npcs.splice(i, 1); else setVia(n, 1);
  }
}
function trySpawnAnimal(e, R) {
  const gq = genteQui(); // cani, gatti e bestiame stanno dove stava la gente
  const d = day(), night = dayLight() < 0.5, cls = e.lot.cls, wild = cls === 10 || cls === 20 || cls === 30 || cls === 90 || cls === 100, urban = cls === 50;
  const groups = t => new Set(npcs.filter(n => n.type === t).map(n => n.group)).size;
  // nelle prime 48 ore solo animali smarriti e spaventati; poi i randagi, sempre più affamati e aggressivi
  const hrs = (st.t - BLAST_MIN) / 60;
  if (hrs < 48) { if ((urban || cls === 40) && groups('cane') < 2 && R() < 0.05 * gq) return ['cane', 1, { aggr: 0, lost: true, ov: { n: 'Cane smarrito', p: 'cani smarriti', flee: 1 } }]; }
  else if (urban || cls === 40) if (groups('cane') < 2 && R() < 0.06 * gq) return ['cane', 1 + (R() < 0.25 ? 1 : 0), { aggr: Math.min(0.85, 0.1 + (hrs - 48) / 24 * 0.07 + (night ? 0.1 : 0) + R() * 0.2) }];
  // animali domestici scappati: gatti in paese, mucche e capre nei campi (i cavalli: cavalliLiberi)
  if (urban && groups('gatto') < 2 && R() < (hrs < 48 ? 0.06 : 0.04) * gq) return ['gatto', 1, {}];
  if ((cls === 30 || cls === 40) && d >= 1 && groups('mucca') + groups('capra') < 2 && R() < 0.02 * gq) { const t = ['mucca', 'capra'][R() * 2 | 0]; return [t, 1 + (R() * (t === 'capra' ? 4 : 3) | 0), {}]; }
  // branchi inselvatichiti dal giorno 2
  if (hrs >= 48 && groups('branco') < (d >= 8 ? 2 : 1) && R() < Math.min(0.12, 0.02 + (d - 2) * 0.012) * (night ? 1.6 : 1) * (urban ? 1 : 0.7) * gq) return ['branco', 3 + (R() * Math.min(5, 2 + d / 3) | 0), {}];
  // lupi: più passano i giorni, più si avvicinano alle case, soprattutto di notte
  const wolfP = d < 1 ? 0 : Math.min(0.14, (d - 0.5) * 0.008) * (wild ? 1.6 : urban ? Math.min(1, 0.15 + d / 14) : 1) * (night ? 2.5 : 0.35);
  if (groups('lupo') < (night ? 2 : 1) && R() < wolfP) return ['lupo', R() < 0.35 ? 1 : 2 + (R() * (wild ? 5 : 3) | 0), {}];
  // orsi: rari, in cerca di cibo vicino ai boschi; non cacciano l'uomo
  const bearP = d < 3 ? 0 : 0.006 * Math.min(1.5, d / 10) * (cls === 10 ? 2.5 : urban ? 0.4 : 1);
  if (groups('orso') < 1 && R() < bearP) return ['orso', 1, {}];
  return null;
}
function trySpawn() {
  if (view !== 'local' || modalOpen) return;
  if (stormOff()) return; // sotto la pioggia radioattiva, e per qualche ora dopo, non esce nessuno
  const sinceBlast = st.t - BLAST_MIN, night = dayLight() < 0.5;
  const groups = t => new Set(npcs.filter(n => n.type === t).map(n => n.group)).size;
  const e = env || computeEnv();
  const urban = e.lot.cls === 50;
  const R = Math.random;
  const horses = cavalliLiberi(e, R) || selvatici(e, R);
  if (!horses && DF().foes < 1 && R() > DF().foes) return; // semplice: meno incontri (ma non meno cavalli né selvaggina)
  let type = null;
  // coprifuoco da subito: pattuglie fin dai primi minuti. Niente predoni prima del giorno 3, poi sempre più organizzati
  // predoni: nessuno prima del giorno 3. Prima sbandati isolati, dal collasso gruppi di predoni e, nei territori delle bande, uomini organizzati e armati
  const d = day(), tier = tierQui(), bandMax = tier === 0 ? 0 : tier === 1 ? 1 : Math.min(tier === 3 ? 4 : 2, 1 + Math.floor((d - 5) / 2)) + (night ? 1 : 0);
  const bandP = tier === 0 ? 0 : tier === 1 ? (night ? 0.07 : 0.035) * (1 + (d - 3) * 0.4) : Math.min(tier === 3 ? 0.5 : 0.25, (night ? 0.2 : 0.09) + (d - 5) * (tier === 3 ? 0.035 : 0.01)) * (fuochiQui().length ? 1.4 : 1); // un incendio attira gente
  // l'esercito è stato quasi annientato insieme alle basi: restano pochi reparti, quasi tutti a presidio dei capoluoghi.
  // Nei paesi passano di rado, nei campi e nei boschi quasi mai.
  const patrolK = 0; // carabinieri e polizia stanno solo ai posti di blocco, sulle strade principali: niente pattuglie a piedi
  if (curfew() && sinceBlast > 6 && st.t > (st.graceUntil || 0) && groups('agente') < 1 && R() < (d <= 5 ? 0.35 : 0.18) * patrolK * Math.max(1, DF().foes)) type = 'agente';
  else if (groups('bandito') < bandMax && R() < bandP * Math.max(1, DF().foes) * (0.6 + e.destr) * genteQui()) type = 'bandito';
  let count = 0, extra = {};
  if (type === 'agente') { const cs = R() < 0.4 ? 'ps' : 'cc'; extra = { corps: cs, ov: { n: CORPS[cs].n, p: CORPS[cs].p } }; }
  if (type === 'bandito') { const T = BANDIT_TIER[tier]; count = T.size[0] + (R() * (T.size[1] - T.size[0] + 1) | 0); extra = bandExtra(tier, gx(), gy()); }
  let street = null;
  if (!type && !horses && (street = streetPerson(e, R))) type = 'civile';
  if (!type) { const a = horses || trySpawnAnimal(e, R); if (!a) return; [type, count, extra] = a; }
  for (let k = 0; k < 25; k++) {
    const a = R() * 6.283, d = (NPC_DEF[type].wild ? 46 : 32) + R() * 18; // la selvaggina arriva da più lontano: da vicino scapperebbe subito
    const x = Math.floor(st.x + Math.cos(a) * d), y = Math.floor(st.y + Math.sin(a) * d);
    if (!walkable(x, y) || buildingAt(x, y, st.mods) || suIsola(x, y)) continue; // sull'isola non ci arriva nessuno a piedi
    const g = tileAt(x, y, st.mods).g;
    if ((type === 'agente' || type === 'civile') && g !== G.ROAD && g !== G.WALK) continue;
    if (street) { spawnStreet(street, x, y); return; }
    spawnGroup(type, x + 0.5, y + 0.5, count || (type === 'agente' ? 2 + (R() < 0.4 ? 1 : 0) : 2 + (R() * 3 | 0)), R, extra);
    if (type === 'lupo' && night && saidOnce('howl' + st.t)) { log('Lontano, un ululato. Poi un altro, più vicino.', '#e8d27a'); sfxPlay('lupo-solo', Math.cos(a), .75); setTimeout(() => sfxPlay(count === 1 ? 'lupo-solo' : 'lupo', -Math.cos(a) * .5, .5), 5500); }
    return;
  }
}
const WEAPONS = [ // [oggetto, danno, portata in metri, munizione]
  ...[['tomahawk', 34, 'tomahawk'], ['pompa', 68, 'cartucce'], ['fucile', 60, 'cartucce'], ['fucile_ass', 48, 'mun556'], ['carabina', 50, 'mun_carabina'], ['pistola', 35, 'mun9'], ['balestra', 45, 'dardi'], ['arco_compound', 40, 'frecce'], ['arco', 30, 'frecce']].map(([w, dmg, ammo]) => [w, dmg, REACH[w], ammo]),
  ['machete', 30, 1.6], ['piccozza', 26, 1.5], ['pala_pieghevole', 24, 1.7], ['tomahawk', 22, 1.5], ['ascia', 28, 1.6], ['mazza', 25, 1.6], ['lancia', 22, 2.2], ['ascia_pietra', 18, 1.6], ['coltello', 15, 1.5],
];
// armi che non fanno rumore, e accessori: si montano da soli sull'arma giusta
const QUIET = new Set(['arco', 'arco_compound', 'balestra']);
const scoped = w => !!SCOPE[w] && has('ottica');
const scopeM = w => scoped(w) ? SCOPE[w] : 0; // metri di portata in più con l'ottica
const FIGHT_M = 9; // più vicino di così si combatte nel pannello a turni; più lontano si prende la mira sulla mappa
const hushed = w => (w === 'carabina' || w === 'pistola') && has('moderatore');
const shotNoise = w => hushed(w) ? 15 : 45;
// da dove arriva il suono di un'arma che colpisce o spara in (x, y)
const dove = (x, y, dopo = 0) => { const [dx, dy] = relTo(x, y), d = Math.hypot(dx, dy); return { pan: dx / Math.max(d, 3) * .7, dist: Math.min(.8, d / 80), fuori: isPocket(x) !== isPocket(st.x), dopo }; };
// che arma da fuoco ha un nemico, dai danni che fa
const fuocoDi = n => n.person?.kind === 'militare' ? 'fucile_ass' : cbSpec(n).gun?.[1] >= 26 ? 'carabina' : 'pistola';
let atkCd = 0;
function attack(target) {
  if (combat) return;
  if (st.su) return suMira(target);
  { const foe = target || npcs.filter(n => isCombatant(n) && Math.hypot(n.x - st.x, n.y - st.y) < FIGHT_M && lineOfSight(st.x, st.y, n.x, n.y, st.mods)).sort((a, b) => ceduto(a) - ceduto(b) || Math.hypot(a.x - st.x, a.y - st.y) - Math.hypot(b.x - st.x, b.y - st.y))[0];
    if (isCombatant(foe)) return startCombat(foe, 'player');
    const w = aimW(); if (!target && w?.left) { const far = aimSeen().find(m => m.foe && m.d <= w.reach); if (far) return startAim(far.n); } } // nessuno vicino, ma qualcuno a tiro: prendi la mira
  if (performance.now() < atkCd) return;
  atkCd = performance.now() + 600; swingT = performance.now();
  const alive = target ? [target] : npcs.filter(n => n.hp > 0 && n.state !== 'friend' && !(n.state === 'wander' && NPC_DEF[n.type].animal && n.calm));
  const inFront = (n, range) => { const dx = n.x - st.x, dy = n.y - st.y, d = Math.hypot(dx, dy); if (d > range) return false; const a = Math.abs(((Math.atan2(dy, dx) - st.dir + 9.42) % 6.283) - 3.14); return a < (d < 1.8 ? 1.3 : 0.45) && lineOfSight(st.x, st.y, n.x, n.y, st.mods); };
  // arma da fuoco o da lancio, se c'è un bersaglio
  for (const [w, dmg, range, ammo] of WEAPONS) {
    if (!ammo || !has(w) || !has(ammo)) continue;
    const tgt = alive.filter(n => inFront(n, Math.min(18, range) + (w === 'tomahawk' && skl('tiro') >= 3 ? 2 : 0)) && (w !== 'tomahawk' || Math.hypot(n.x - st.x, n.y - st.y) > 2.2)).sort((a, b) => Math.hypot(a.x - st.x, a.y - st.y) - Math.hypot(b.x - st.x, b.y - st.y))[0];
    if (!tgt) break;
    add(ammo, -1); const thrown = w === 'tomahawk'; flashT = QUIET.has(w) || thrown ? 0 : performance.now();
    const silent = QUIET.has(w) || thrown;
    if (!silent) alertNear(shotNoise(w));
    sfxShot(w, hushed(w), {}, { left: st.inv[ammo] || 0 });
    train('tiro', 2); trainMano(w, 2);
    const preso = Math.random() < 0.8 + 0.04 * skl('tiro') + (scoped(w) ? .1 : 0) + manoAcc(w), rotto = silent ? tiroSu(tgt, ammo, preso) : '';
    if (preso) hitNpc(tgt, dmg, ITEMS[w].n); else log(`${ITEMS[w].n}: mancato.`);
    if (rotto) log(rotto);
    return;
  }
  const [w, dmg] = WEAPONS.find(([w, , , ammo]) => !ammo && has(w)) || ['pugni', 6];
  const tgt = alive.filter(n => inFront(n, 1.7))[0]; sfxMelee(w, !!tgt);
  if (!tgt) return log('Colpisci l\'aria.');
  train('mischia', 2);
  hitNpc(tgt, dmg * (0.8 + Math.random() * 0.4) * (1 + 0.1 * skl('mischia')), w === 'pugni' ? 'i pugni' : ITEMS[w].n);
}
// posare lo zaino per un momento (per prendere una sella, per frugare più leggero) e rimetterselo in spalla
function packDown() {
  if (!equippedIn('schiena') || st.horse || st.boat || st.su || st.packAt) return;
  const keep = new Set(worn().filter(k => k !== 'zaino')), w = wielded(), h = handFree() ? null : st.hand; keep.add('armonica'); // sta in tasca
  const k = dropSpot(st.x, st.y, inReach, true); if (!k) return log('Qui attorno non c\'è posto per posare lo zaino.'); // su una casella tutta sua
  for (const [id, n] of Object.entries(st.inv)) { const q = id === 'zaino' ? n : n - (keep.has(id) ? 1 : 0) - (id === w ? 1 : 0) - (id === h && !keep.has(id) ? 1 : 0); if (q > 0) { add(id, -q); putAt(k, id, q); } }
  st.packAt = k; passTime(1);
  log('Posi lo zaino a terra. Ti senti leggero: addosso hai solo i vestiti e quello che hai in mano. Rimettilo in spalla quando vuoi (clic destro sullo zaino).', '#8fb36a');
}
function packUp() {
  const k = st.packAt; if (!k) return; const items = st.cont[k] || {}, [x, y] = k.split(',').map(Number);
  if (Math.hypot(x + .5 - st.x, y + .5 - st.y) > 2.5) return log('Lo zaino è più in là.');
  for (const [id, n] of Object.entries(items)) if (n > 0) add(id, n);
  delete st.cont[k]; if (tileAt(x, y, st.mods).o === O.BAG) setTile(x, y, null, 0);
  st.eq = st.eq || {}; if (has('zaino')) st.eq.schiena = 'zaino'; st.packAt = null; passTime(1); closeModal();
  log(`Ti rimetti lo zaino in spalla. ${loadTxt()}.`, '#8fb36a');
}
function packPanel() {
  const items = st.cont[st.packAt] || {}, n = Object.entries(items).filter(([id]) => id !== 'zaino').reduce((a, [, q]) => a + q, 0);
  openModal('Il tuo zaino', `<p>Lo zaino che hai posato, con dentro ${n} cose (${fmtN(sumKg(items))} kg in tutto).</p><div class="row"><button class="pri" id="pUp">Rimettilo in spalla</button><button id="pOpen">Aprilo e prendi solo qualcosa</button></div>`, b => {
    b.querySelector('#pUp').onclick = packUp;
    b.querySelector('#pOpen').onclick = () => openContainer(st.packAt, 'Il tuo zaino', items, true);
  });
}
// la casella libera (o col mucchio di roba) più vicina; ok(x, y): solo dove si può; fresh: niente mucchi già a terra.
// Lo zaino posato non è un mucchio: quello che lasci accanto non ci finisce dentro
function dropSpot(x, y, ok, fresh) {
  for (let r = 0; r < 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const tx = Math.floor(x) + dx, ty = Math.floor(y) + dy, t = tileAt(tx, ty, st.mods), k = tx + ',' + ty;
    if ((t.o === 0 || t.o === O.BAG && !fresh && k !== st.packAt) && (!ok || t.g !== G.WATER && ok(tx, ty))) return k;
  }
  return null;
}
function putAt(k, id, n) { const [x, y] = k.split(',').map(Number), bag = tileAt(x, y, st.mods).o === O.BAG, c = st.cont[k] = bag ? (st.cont[k] || {}) : {}; c[id] = (c[id] || 0) + n; if (!bag) setTile(x, y, null, O.BAG); }
function dropAt(x, y, id, n) { const k = dropSpot(x, y); if (k) { putAt(k, id, n); return k; } } // un oggetto lanciato resta a terra
// molotov e cariche: si lanciano verso il nemico più vicino davanti a te (o nella direzione in cui guardi)
const BOMB = { molotov: { range: 8, min: 2.5, area: 2.2, dmg: 38 }, carica: { range: 6, min: 4, area: 3.5, dmg: 95 }, granata: { range: 12, min: 5, area: 3.5, dmg: 90 } };
function throwBomb(k) {
  if (view !== 'local') return;
  const { range, area } = BOMB[k];
  const foes = npcs.filter(n => n.hp > 0 && n.state !== 'friend' && Math.hypot(n.x - st.x, n.y - st.y) <= range + 1 && lineOfSight(st.x, st.y, n.x, n.y, st.mods)).sort((a, b) => Math.hypot(a.x - st.x, a.y - st.y) - Math.hypot(b.x - st.x, b.y - st.y));
  const t = foes[0];
  let ix = t ? t.x : st.x + Math.cos(st.dir) * range, iy = t ? t.y : st.y + Math.sin(st.dir) * range;
  const miss = 1.6 * (1 - 0.15 * skl('tiro')); ix += (Math.random() - .5) * miss; iy += (Math.random() - .5) * miss;
  if (Math.hypot(ix - st.x, iy - st.y) < area * 0.8) return log('Troppo vicino: ti bruceresti anche tu. Allontanati prima di lanciare.');
  closeModal(); add(k, -1); train('tiro', 2); st.hidden = false; flashT = performance.now();
  bombFx = { x: ix, y: iy, t: performance.now(), k, area }; sfxBomb(k, dove(ix, iy));
  let hits = 0;
  for (const n of [...npcs]) { const d = Math.hypot(n.x - ix, n.y - iy); if (d > area || n.hp <= 0 || n.state === 'friend') continue;
    hits++; const dmg = BOMB[k].dmg * (1 - d / area * 0.5) * (1 + (k === 'carica' && skl('chimica') >= 5 ? 0.3 : 0));
    hitNpc(n, dmg, k === 'molotov' ? 'il fuoco della molotov' : 'l\'esplosione'); if (n.hp > 0 && NPC_DEF[n.type].animal) n.state = 'flee'; }
  for (const n of npcs) if (n.hp > 0 && NPC_DEF[n.type].animal && Math.hypot(n.x - ix, n.y - iy) < 12 && n.state !== 'friend') { n.state = 'flee'; n.calm = 60; }
  noise(k === 'molotov' ? 40 : 150, k === 'molotov' ? 'Il fuoco e le urla' : 'L\'esplosione');
  log(k === 'molotov' ? `La bottiglia si frantuma in una vampata${hits ? '' : ', ma non prende nessuno'}.` : `Un boato. Terra e schegge ovunque${hits ? '' : ', ma non hai colpito nessuno'}.`, '#e8d27a');
}
let bombFx = null;
function hitNpc(n, dmg, what, kind = 'Colpisci') {
  const D = NPC_DEF[n.type];
  if (n.state === 'friend') { if (st.dog) addio(st, st.dog.name, `Ho colpito ${st.dog.name}. È scappato, e ha fatto bene.`, luogo()); st.dog = null; log('Hai colpito il tuo cane. Ti guarda, guaisce e scappa via.', '#d04a3a'); }
  const Df = ndef(n);
  if (n.state === 'resa') { st.rep = (st.rep || 0) - 1; log('Si era arreso.', '#d04a3a'); }
  if (n.banda) bandaOffesa(n.banda);
  const vaVia = ceduto(n) || uomo(n) && Df.flee && n.hp - dmg < n.max * Df.flee;
  n.hp -= dmg; n.state = Df.flee && n.hp < n.max * Df.flee ? 'flee' : 'chase'; n.lx = st.x; n.ly = st.y; n.calm = 0;
  if (vaVia && n.hp > 0) setVia(n);
  if (n.person) { n.person.hp = Math.max(0, n.hp); if (n.state === 'chase') n.hostile = true; }
  // tutto il gruppo reagisce (la gente onesta scappa, i bambini anche)
  for (const m of npcs) if (m !== n && m.group === n.group && m.state !== 'flee' && m.state !== 'friend' && !ceduto(m)) { const run = NPC_DEF[m.type].dom || m.person && (m.person.child || m.person.kind === 'onesto' || m.person.kind === 'disperato'); m.state = run ? 'flee' : 'chase'; if (m.person && !run) m.hostile = true; m.lx = st.x; m.ly = st.y; m.lost = 0; }
  if (n.hp > 0) return log(`${kind} ${D.n.toLowerCase()} con ${what.toLowerCase()}.`);
  if (uomo(n)) racconta(st, 'ucciso', 'Ho ucciso una persona. Mi ripeto che non avevo scelta. Le mani non smettono di tremare.', luogo());
  if (n.type === 'orso') racconta(st, 'orso', 'Ho abbattuto un orso. Da vicino era più grande di quanto potessi immaginare.', luogo());
  cade(n);
}
function cade(n) { // è a terra: il corpo, la roba, la carne
  const D = NPC_DEF[n.type], Df = ndef(n);
  if (n.person) personDown(n); bandaPersa(n);
  addBody(n); rendi(n);
  log(D.animal ? `${D.n}: morto.` : `${Df.n} a terra.`, '#e8d27a'); animalGone(n);
  if (!n.vuoto) for (const [id, p, a, b] of DROPS[n.type]) if (Math.random() < p) dropAt(n.x, n.y, id, a + Math.floor(Math.random() * (b - a + 1)) + (id === 'carne' ? [0, 1, 1, 2, 3, 4][skl('macellazione')] : 0));
  if (D.animal && DROPS[n.type].some(([id]) => id === 'carne')) { train('macellazione', 5); if (skl('macellazione') >= 2) dropAt(n.x, n.y, 'pelle', 1); }
}
// ================= TRAPPOLE =================
// Numeri e disegno in trappole.js. In st.structs una trappola è { id, t, on: armata, prey: { n, out }, esca, shots, chk: ultima ora contata, cls }.
// Quelle per la selvaggina lavorano a ore, anche se sei lontano o dormi; le altre scattano quando qualcuno ci passa davvero.
const trapCd = new Map(); // quelle sempre pronte non scattano di continuo
const trapReady = s => s.on !== false;
const trapOn = (x, y) => { const s = structAt(x, y); return !!s && !!TRAPS[s.id] && trapReady(s) && !!TRAPS[s.id].you; };
const trapXY = k => k.split(',').map(Number);
const trapsNear = r => Object.entries(st.structs).filter(([k, s]) => { if (!TRAPS[s.id]?.who.includes('u') || !trapReady(s)) return false; const [x, y] = trapXY(k); return isPocket(x) === isPocket(st.x) && Math.hypot(x + .5 - st.x, y + .5 - st.y) <= r; });
const armTxt = T => Object.entries(T.arm || {}).map(([i, n]) => `${n} ${ITEMS[i].n.toLowerCase()}`).join(', ');
const outTxt = o => Object.entries(o).map(([i, n]) => `${ITEMS[i].n.toLowerCase()}${n > 1 ? ' ×' + n : ''}`).join(', ');
const heldOn = k => npcs.find(n => n.hp > 0 && n.held > 0 && n.heldK === k);
function trapTxt(s, id) { return !s ? 'armata' : s.prey ? `c'è ${s.prey.n}` : trapReady(s) ? TRAPS[id].shots ? `armata, ${s.shots ?? TRAPS[id].shots} colpi` : 'armata' : s.safe ? 'disinnescata' : s.rubata ? 'scattata, solo resti' : 'scattata'; }
function trapNo(id, x, y) { // perché lì non si può. null: va bene
  const T = TRAPS[id], g = tileAt(x, y, st.mods).g, b = buildingAt(x, y, st.mods);
  if (T.ground && b) return 'Questa va messa all\'aperto.';
  if (T.ground === 'riva' && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => tileAt(x + a, y + c, st.mods).g === G.WATER)) return 'La nassa va sulla riva, accanto all\'acqua.';
  if (T.ground === 'terra' && ![G.GRASS, G.FIELD, G.DIRT, G.SNOW, G.ASH].includes(g)) return 'Qui non si scava: serve un prato, un campo o terra nuda.';
  if (T.ground === 'fuori' && [G.ROAD, G.WALK].includes(g)) return 'Sull\'asfalto non passa nessuna preda e non c\'è modo di fissarla: mettila su un prato o in un bosco.';
  return null;
}
function trapSet(s, x, y) { s.on = true; s.chk = st.t; s.cls = tileAt(x, y, st.mods).lot.cls; s.prey = s.rubata = s.safe = undefined; if (TRAPS[s.id].shots) s.shots = TRAPS[s.id].shots; }
function trapHours() { // le ore passate dall'ultimo conto, una per una
  const all = Object.entries(st.structs).filter(([, s]) => TRAPS[s.id]?.game || TRAPS[s.id]?.big);
  for (const [k, s] of all) {
    const T = TRAPS[s.id], [x, y] = trapXY(k); s.chk ??= s.last ?? s.t; s.cls ??= tileAt(x, y, st.mods).lot.cls;
    const crowd = all.filter(([j, o]) => { if (j === k || !!TRAPS[o.id].game !== !!T.game || !trapReady(o)) return false; const [a, b] = trapXY(j); return Math.hypot(a - x, b - y) < 25; }).length;
    const near = distTo(x, y) < 15; let h = Math.min(96, Math.floor((st.t - s.chk) / 60)); if (h > 0) s.chk = st.t - (st.t - s.chk) % 60;
    for (; h > 0; h--) {
      if (s.prey) { if (st.t - h * 60 - s.prey.t > 720 && Math.random() < .04) { s.prey = null; s.rubata = true; } continue; } // dopo mezza giornata la preda fa gola alle volpi
      if (!trapReady(s) || isPocket(x) || T.big && (near || distTo(x, y) < 60)) continue;
      const p = trapHour(s.id, { cls: s.cls, skill: skl('trappole'), bait: s.esca, crowd, near });
      if (p) { s.prey = { ...p, t: st.t - (h - 1) * 60 }; s.on = false; s.esca = null; }
    }
  }
}
const vicinoPreso = n => Math.hypot(n.x - st.x, n.y - st.y) < 8 && !hiddenFrom(n) && lineOfSight(st.x, st.y, n.x, n.y, st.mods);
function molla(n) { n.held = 0; n.heldK = null; }
function siLibera(n) { // la trappola non lo tiene più
  molla(n); const see = Math.hypot(n.x - st.x, n.y - st.y) < 25 && !hiddenFrom(n), D = ndef(n);
  if (D.animal) { n.state = 'flee'; n.calm = 60; } else if (uomo(n)) { if (n.state !== 'resa') setVia(n); } else if (n.type === 'civile') n.state = 'flee'; else n.state = 'chase';
  if (see) log(`${D.n} si divincola e si libera dalla trappola.`, '#e8d27a');
}
function trapHurt(n, dmg, what) { // come hitNpc, ma non sei tu a colpire: chi è ferito non sa dove sei
  const c = CB_SPEC[n.type] ? cbSpec(n).armor : 0; n.hp -= dmg * (1 - c * .6);
  if (n.person) n.person.hp = Math.max(0, n.hp);
  const see = Math.hypot(n.x - st.x, n.y - st.y) < 30 && !hiddenFrom(n);
  if (n.hp <= 0) { if (see) log(`${what} ${ndef(n).n.toLowerCase()} in pieno.`, '#e8d27a'); cade(n); return false; }
  if (see) log(`${what} ${ndef(n).n.toLowerCase()}.`, '#e8d27a');
  if (n.person && !n.hostile && n.person.kind !== 'delinquente') { st.rep = (st.rep || 0) - 1; n.person.trust = (n.person.trust || 0) - 3; n.state = 'flee'; log(`${whoIs(n.person)} non ti aveva fatto niente. La voce girerà.`, '#d04a3a'); }
  else if (ndef(n).animal) { if (n.state !== 'friend') { n.state = 'flee'; n.calm = 60; } }
  else if (uomo(n)) { menteDi(n).sig = ''; if (n.hp < n.max * (ndef(n).flee || .3)) setVia(n); }
  return true;
}
function trapBoom(x, y, T) { // ciò che esplode o brucia prende tutti, te compreso
  bombFx = { x, y, t: performance.now(), k: T.bomb, area: T.area }; sfxBomb(T.bomb, dove(x, y));
  for (const m of [...npcs]) { const d = Math.hypot(m.x - x, m.y - y); if (m.hp <= 0 || d > T.area) continue;
    trapHurt(m, (T.dmg[0] + Math.random() * (T.dmg[1] - T.dmg[0])) * (1 - d / T.area * .5), T.bomb === 'molotov' ? 'Le fiamme avvolgono' : 'L\'esplosione investe'); }
  const d = Math.hypot(st.x - x, st.y - y); if (d <= T.area && !hiddenFrom({ x, y })) feriscimi((T.dmg[0] + Math.random() * (T.dmg[1] - T.dmg[0])) * (1 - d / T.area * .5), T.bomb === 'molotov' ? 'Le fiamme della tua trappola ti prendono in pieno!' : 'L\'esplosione della tua trappola ti investe!');
}
function feriscimi(dmg, msg) {
  dmg *= (1 - armor() * .6) * DF().dmg; st.hp = Math.max(0, st.hp - dmg); st.bleed = (st.bleed || 0) + 1; st.stam = 0; st.running = false; path = null; action = null;
  if (st.hp <= 0) st.cause = 'una delle tue trappole'; log(`${msg} −${Math.round(dmg)}. Sanguini.`, '#d04a3a');
}
const TRAP_DICE = { frusta: 'Il ramo scatta: le punte colpiscono', frusta_lama: 'Il ramo scatta: la lama trafigge', fossa: 'Il terreno cede: i pali feriscono', tagliola: 'La tagliola si chiude di scatto su', chiodi: 'I chiodi si piantano nel piede:', cappio: 'La corda si tende di colpo e strattona',
  filo_arco: 'La freccia dell\'arco a filo prende', filo_balestra: 'Il dardo della balestra a filo trafigge', filo_pistola: 'La pistola a filo spara e colpisce', filo_fucile: 'La doppietta a filo tuona e colpisce', filo_pompa: 'Il fucile a pompa a filo tuona e colpisce', filo_carabina: 'La carabina a filo spara e colpisce' };
// consuma lo scatto: scarica, rotta, distrutta o ancora pronta
function trapSpend(k, s) {
  const T = TRAPS[s.id], [x, y] = trapXY(k); s.esca = null;
  if (T.multi) return;
  if (T.once) { delete st.structs[k]; return setTile(x, y, null, 0); }
  if (T.shots && (s.shots = (s.shots ?? T.shots) - 1) > 0) return;
  s.on = false;
  for (const i of ['frecce', 'dardi']) if (T.arm?.[i]) posaTiro(x + .5, y + .5, i, INTERO.corpo); // il colpo resta lì vicino
}
// tutto quello che succede quando qualcuno (n) la tocca
function trapFire(n, k, s) {
  const id = s.id, T = TRAPS[id], [x, y] = trapXY(k), cx = x + .5, cy = y + .5, D = ndef(n), [dx, dy] = relTo(cx, cy), dist = Math.hypot(dx, dy), pan = dx / (dist || 1) * .7, hear = Math.min(.8, dist / 60);
  trapCd.set(k, performance.now() + (T.alarm ? 12000 : 2500)); trapSpend(k, s); train('trappole', 5);
  for (const m of npcs) if (m.group === n.group && uomo(m) && m.mente) m.mente.sig = ''; // gli altri ci ripensano
  if (T.alarm) { const forte = !!T.scare;
    if (dist < (forte ? 120 : 45)) { sfxPlay('lamiera', pan, hear); log(`${forte ? 'La sirena dell\'allarme urla' : 'I barattoli tintinnano'} verso ${dirOf(dx, dy)}, a ${Math.round(dist)} m: ${dist < 25 && !hiddenFrom(n) ? D.n.toLowerCase() : 'c\'è qualcuno'}.`, '#e8d27a'); }
    if (T.light) s.until = st.t + T.light;
    if (Math.random() < (D.animal ? (forte ? .9 : .4) : uomo(n) ? (forte ? [.8, .8, .4, .15] : [.3, .3, .1, 0])[n.tier || 0] : 0)) { for (const m of npcs) if (m.group === n.group && m.hp > 0) D.animal ? (m.state = 'flee', m.calm = 60) : uomo(m) && setVia(m); if (dist < 40) log(D.animal ? 'Il rumore lo spaventa: scappa.' : 'Il rumore basta a farli scappare.', '#8fb36a'); }
    return; }
  if (T.gun) sfxShot(T.gun, false, dove(cx, cy));
  if (T.noise) { if (dist < T.noise) noise(T.noise, T.bomb ? 'L\'esplosione' : 'Lo sparo della trappola'); }
  else if (!T.gun) sfxPlay('ramo', pan, hear);
  if (dist >= 30 && dist < Math.max(50, T.noise || 0)) log(`${T.noise ? 'Un colpo' : 'Uno schianto e un grido'} verso ${dirOf(dx, dy)}: una delle tue trappole è scattata.`, '#e8d27a');
  if (T.area) return trapBoom(cx, cy, T);
  if (T.dmg && !trapHurt(n, (T.dmg[0] + Math.random() * (T.dmg[1] - T.dmg[0])) * (1 + .05 * skl('trappole')), TRAP_DICE[id])) return;
  if (T.limp) n.zoppo = true;
  if (T.hold && !(id === 'cappio' && trapClass(n.type) === 'l')) {
    n.held = T.hold[0] * (1 + .1 * skl('trappole')) * (n.type === 'orso' ? .4 : 1); n.heldTo = st.t + T.hold[1]; n.heldK = k; n.heldId = id; n.x = cx; n.y = cy; n.moving = false; n.via = null;
    if (D.animal) n.state = 'wary'; else if (n.state === 'tratta' || uomo(n)) n.state = 'chase';
    if (dist < 30 && !hiddenFrom(n)) log({ gabbia: `La gabbia si chiude: ${D.n.toLowerCase()} è dentro, senza un graffio.`, rete_strappo: `La rete si chiude su ${D.n.toLowerCase()}: non riesce più a muoversi.`, cappio: `${D.n}: preso al cappio, non riesce ad allontanarsi.`, fossa: `${D.n} è in fondo alla fossa.`, tagliola: `${D.n} non riesce ad aprire le ganasce: è bloccato lì.` }[id], '#8fb36a');
  }
}
function trapStep(dt) {
  for (const n of npcs) { if (!(n.held > 0) || n.hp <= 0) continue;
    if (n.state === 'friend' || n.follow || n.tame) { molla(n); continue; } // l'hai fatto tuo: esce
    n.held -= dt; if (n.held <= 0 || st.t > n.heldTo || !st.structs[n.heldK]) { siLibera(n); continue; }
    // un uomo in trappola, se arrivi armato, molla
    if (uomo(n) && n.state !== 'resa' && !n.sfida && Math.hypot(n.x - st.x, n.y - st.y) < 7 && vicinoPreso(n)) { n.sfida = 1; const t = tuVisto();
      if (t.arma !== 'pugni' || t.pet) { if (Math.random() < .8) { setResa(n); log(`${ndef(n).n} vede te, vede la trappola, e alza le mani. «Mi arrendo! Tirami fuori di qui!»`, '#8fb36a'); } else log(`${ndef(n).n} ti insulta e cerca di liberarsi.`, '#d04a3a'); } }
    if (n.state === 'resa') n.held = Math.max(n.held, 5); // si è arreso: resta lì finché non decidi
  }
  const traps = Object.entries(st.structs).filter(([, s]) => TRAPS[s.id]?.who && trapReady(s)); if (!traps.length) return;
  const now = performance.now(), night = dayLight() < .5, skill = skl('trappole');
  for (const [k, s] of traps) {
    if ((trapCd.get(k) || 0) > now) continue;
    const T = TRAPS[s.id], [x, y] = trapXY(k), cx = x + .5, cy = y + .5, R = s.esca ? 1.1 : T.r || .75;
    if (T.you && !st.su && moving && st.running && !st.horse && !st.drive && !st.boat && Math.hypot(st.x - cx, st.y - cy) < .5) { // di corsa non guardi dove metti i piedi
      trapCd.set(k, now + 2500); trapSpend(k, s);
      if (T.noise) noise(T.noise, T.bomb ? 'L\'esplosione' : 'Lo sparo');
      if (T.area) trapBoom(cx, cy, T); else { if (T.gun) sfxShot(T.gun, false); else sfxPlay('ramo', 0, 0); feriscimi(T.dmg[0] * .7, `Corri sulla tua stessa trappola: ${STRUCTS[s.id].n.toLowerCase()}!`); }
      if (st.hp <= 0) return die(); continue; }
    for (const n of npcs) {
      if (n.hp <= 0 || n.held > 0 || n.sheltered || n.state === 'friend' || n.state === 'resa' || n.follow || n.lead || n.tied || n.tame || n.hname || n.person?.child) continue; // i tuoi animali le conoscono
      const d = Math.hypot(n.x - cx, n.y - cy); if (d > 22) continue;
      const c = trapClass(n.type);
      if (s.esca && c !== 'u' && ITEMS[s.esca]?.cat === 'cibo' && baitFor(T).includes(s.esca) && T.who.includes(c) && !NPC_DEF[n.type].dom && n.state === 'wander' && !n.chiuso && lineOfSight(n.x, n.y, cx, cy, st.mods)) { n.tx = cx; n.ty = cy; n.t = 2; } // ha fiutato l'esca
      if (d > R || !T.who.includes(c)) continue;
      if (c === 'u') { const v = n.visti ||= {}; if (v[k] === undefined) { v[k] = Math.random() < spotChance(T, { skill, night, run: n.state === 'chase' || n.state === 'via' }); if (v[k] && d < 20 && Math.hypot(n.x - st.x, n.y - st.y) < 20 && !hiddenFrom(n)) log(`${ndef(n).n} vede la trappola all'ultimo momento e la scavalca.`, '#e8a03a'); } if (v[k]) continue; }
      trapFire(n, k, s); if (st.hp <= 0) return die();
      break;
    }
  }
}
// chi viene a forzare la porta passa prima dalle trappole che hai messo lì davanti (fino a 4 m)
function trapRaid(b, n, tier) {
  const o = b?.out, r = { n, alarm: 0, hurt: 0 }; if (!o?.door) return r;
  const [dx, dy, dw = 1] = o.door, L2 = Object.entries(st.structs).filter(([k, s]) => { if (!TRAPS[s.id]?.who.includes('u') || !trapReady(s)) return false; const [x, y] = trapXY(k); return !isPocket(x) && Math.hypot(x - dx - (dw - 1) / 2, y - dy) <= 4; });
  L2.sort(([, a], [, c]) => (TRAPS[c.id].alarm ? 1 : 0) - (TRAPS[a.id].alarm ? 1 : 0)); // il filo dell'allarme è il primo che toccano
  for (const [k, s] of L2) {
    if (r.n <= 0) break;
    const T = TRAPS[s.id], [x, y] = trapXY(k); if (Math.random() < spotChance(T, { skill: skl('trappole'), night: dayLight() < .5 })) continue;
    trapSpend(k, s); train('trappole', 5);
    if (T.alarm) { r.alarm += T.alarm; sfxPlay('lamiera', 0, .3); if (T.light) s.until = st.t + T.light;
      if (Math.random() < (T.scare ? [.8, .8, .4, .15] : [.3, .3, .1, 0])[tier]) { r.n = 0; log(T.scare ? 'La sirena urla, il faretto si accende sulla porta. Fuori, passi di corsa: scappano.' : 'Fuori i barattoli tintinnano. Una voce: «Ci hanno sentiti!» Passi che si allontanano.', '#8fb36a'); }
      else log(T.scare ? 'La sirena urla e il faretto si accende: c\'è qualcuno davanti alla porta!' : 'I barattoli tintinnano: c\'è qualcuno davanti alla porta!', '#e8d27a');
      continue; }
    const q = Math.min(r.n, T.area ? 2 : 1); r.n -= q; r.hurt += q;
    const qui = { dist: .2, fuori: isPocket(st.x) }; if (T.bomb) sfxBomb(T.bomb, qui); else if (T.gun) sfxShot(T.gun, false, qui); else sfxPlay('ramo', 0, .3);
    log(`Fuori dalla porta scatta la tua trappola (${STRUCTS[s.id].n.toLowerCase()}): ${T.soft ? 'imprecazioni, qualcuno che si divincola' : 'un urlo'}. ${q > 1 ? 'Due di loro sono' : 'Uno di loro è'} fuori gioco${r.n > 0 ? '.' : ', e con lui la voglia di entrare: trascinano via i feriti.'}`, '#8fb36a');
    const [it, , lo, hi] = DROPS.bandito[Math.random() * DROPS.bandito.length | 0]; dropAt(x + .5, y + .5, it, lo + Math.floor(Math.random() * (hi - lo + 1))); // nella fuga perdono qualcosa
  }
  return r;
}
function drawPresi(c, ox, oy, s, inB, list) {
  for (const n of list || npcs) { if (!(n.held > 0) || n.hp <= 0) continue; const b = buildingAt(Math.floor(n.x), Math.floor(n.y), st.mods); if (b && b !== inB) continue;
    const x = n.x * s - ox, y = n.y * s - oy; if (x < -60 || y < -60 || x > c.canvas.width + 60 || y > c.canvas.height + 60) continue;
    drawHeld(c, n.heldId, x, y, s, performance.now());
    if (n.state !== 'resa') { c.font = '700 13px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText('in trappola', x, y + s * .95); c.fillStyle = '#e8d27a'; c.fillText('in trappola', x, y + s * .95); } }
}
// chi è in trappola, davanti a te
function presoPanel(n) {
  const D = ndef(n), u = uomo(n), cane = n.type === 'cane' || tameable(n), t = tuVisto(), row = (id, a, b, l) => `<div class="it"><div>${a}<small>${b}</small></div><div class="row"><button data-p="${id}">${l}</button></div></div>`;
  openModal('In trappola', `<p>${D.n}: ${STRUCTS[n.heldId].n.toLowerCase()}. ${n.hp < n.max * .5 ? 'Perde sangue. ' : ''}${D.animal ? 'Si agita e ti guarda.' : 'Cerca di liberarsi e non ti toglie gli occhi di dosso.'}</p><div class="list">
    ${u ? row('resa', 'Intimagli di arrendersi', t.arma === 'pugni' && !t.pet ? 'A mani nude ti prenderà meno sul serio.' : 'Sei armato e non può scappare: di solito funziona.', 'Intima') : ''}
    ${cane ? row('cibo', 'Avvicinati piano, con qualcosa da mangiare', 'Preso così non può scappare: è il momento per farsi accettare.', 'Avvicinati') : ''}
    ${row('via', 'Liberalo', D.animal ? 'Scapperà.' : u ? 'Se ne andrà zoppicando.' : 'E chiedigli scusa.', 'Libera')}
    ${row('att', 'Attaccalo', 'Non può schivare né inseguirti.', 'Attacca')}</div>`, b => b.querySelectorAll('[data-p]').forEach(x => x.onclick = () => {
    const a = x.dataset.p; closeModal(); if (n.hp <= 0 || !npcs.includes(n)) return;
    if (a === 'cibo') return n.type === 'cane' ? dogPanel(n) : animalPanel(n);
    if (a === 'via') { molla(n); n.calm = 60; passTime(1); if (u) setVia(n, 1); else { n.state = 'flee'; if (n.person && !D.animal) n.person.trust = (n.person.trust || 0) + 1; } return log(`Apri la trappola e fai un passo indietro. ${D.n} se ne va.`, '#8fb36a'); }
    if (a === 'resa') { n.sfida = 1; if (Math.random() < (t.arma === 'pugni' && !t.pet ? .35 : .85)) { setResa(n); return resaPanel(n); } return log('«Vieni a prendermi, se hai il coraggio.»', '#d04a3a'); }
    isCombatant(n) ? startCombat(n, 'player') : attack(n); }));
}
function trapPanel(tx, ty, id) {
  trapHours();
  const k = tx + ',' + ty, s = structAt(tx, ty), T = TRAPS[id], on = trapReady(s), who = heldOn(k), btn = [], need = Object.entries(T.arm || {}), canArm = need.every(([i, n]) => (st.inv[i] || 0) >= n);
  if (who && who.state === 'resa') return resaPanel(who); if (who) return presoPanel(who);
  let html = `<p>${esc(STRUCTS[id].d)}</p><p class="need">${s.prey ? `<span class="ok">Hai preso ${esc(s.prey.n)}: ${esc(outTxt(s.prey.out))}.</span>` : s.rubata ? 'È scattata, ma qualcuno è arrivato prima di te: restano pelo e sangue. Le prede vanno ritirate entro mezza giornata.' : on ? `Armata${T.shots ? `: ${s.shots ?? T.shots} colpi` : ''}${s.esca ? `, con un'esca (${esc(ITEMS[s.esca].n.toLowerCase())})` : ''}.` : s.safe ? 'Disinnescata: ci puoi passare sopra.' : 'È scattata: va riarmata.'}${T.game && !T.fish && on ? ` ${{ 10: 'Bosco: posto ottimo.', 20: 'Arbusti: posto ottimo.', 50: 'Vicino alle case passa poca selvaggina.', 60: 'Tra le rocce passa poca selvaggina.' }[s.cls] || 'Il posto è buono.'}` : ''}</p>`;
  if (s.prey) btn.push(['prendi', 'Prendi la preda e riarma la trappola', true]);
  else if (!on) btn.push(['arma', `Riarma (${T.mins || 5} min${need.length ? `, ${armTxt(T)}` : ''})`, canArm]);
  else btn.push(['safe', 'Disinnesca', true]);
  if (T.shots && on && (s.shots ?? T.shots) < T.shots) { const [i] = need[0], q = T.shots - s.shots; btn.push(['colpi', `Rimetti ${q} ${q === 1 ? 'colpo' : 'colpi'} (${ITEMS[i].n.toLowerCase()})`, (st.inv[i] || 0) >= q]); }
  if (on && !s.esca) for (const e of baitFor(T).filter(i => ITEMS[i] && has(i)).slice(0, 4)) btn.push(['esca:' + e, `Metti un'esca: ${ITEMS[e].n.toLowerCase()} (attira di più)`, true]);
  btn.push(['remove', T.gun ? 'Smonta (riprendi l\'arma e i colpi)' : 'Smonta (recuperi quasi tutto)', true]);
  html += '<div class="list">' + btn.map(([a, d, ok]) => `<div class="it"><div>${esc(d)}</div><div class="row"><button data-a="${a}" ${ok ? '' : 'disabled'}>OK</button></div></div>`).join('') + '</div>';
  openModal(STRUCTS[id].n, html, b => b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => {
    const a = x.dataset.a, mins = Math.max(2, Math.round((T.mins || 5) * (1 - .1 * skl('trappole'))));
    const riarma = () => { // scattando qualcosa si può essere rotto
      if (T.brk && !s.safe && Math.random() < T.brk * (1 - .15 * skl('trappole'))) { const i = has('corda') ? 'corda' : null; if (!i) { log('La corda si è spezzata scattando: te ne serve un\'altra per riarmarla.', '#e0a060'); return false; } add(i, -1); log('La corda si era spezzata: la cambi.', '#e0a060'); }
      for (const [i, n] of need) add(i, -n); trapSet(s, tx, ty); passTime(mins); return true; };
    if (a === 'prendi') { const p = s.prey, big = T.big ? [0, 1, 1, 2, 3, 4][skl('macellazione')] : 0; if (big) p.out.carne += big; for (const [i, n] of Object.entries(p.out)) add(i, n); s.prey = null; train('trappole', 6); if (!T.fish) train('macellazione', T.big ? 5 : 2); gev('catch');
      log(`Prendi ${p.n}: ${outTxt(p.out)}.`, '#8fb36a'); if (!canArm || !riarma()) s.on = false; }
    else if (a === 'arma') { if (riarma()) log(`${STRUCTS[id].n}: di nuovo armata.`, '#8fb36a'); }
    else if (a === 'safe') { s.on = false; s.safe = true; if (T.shots) { const [i] = need[0]; add(i, s.shots ?? T.shots); s.shots = 0; } else for (const [i, n] of need) add(i, n); passTime(2); log('La disinneschi con calma.'); }
    else if (a === 'colpi') { const [i] = need[0]; add(i, -(T.shots - s.shots)); s.shots = T.shots; passTime(2); }
    else if (a.startsWith('esca:')) { const e = a.slice(5); add(e, -1); s.esca = e; passTime(1); log(`Sistemi l'esca: ${ITEMS[e].n.toLowerCase()}.`); }
    else if (a === 'remove') {
      const R = RECIPES.find(r => r.struct === id), loaded = i => T.shots ? on ? s.shots ?? T.shots : 0 : on ? T.arm[i] : 0;
      for (const [i, n] of Object.entries(R.in)) { const q = T.arm?.[i] ? loaded(i) : ITEMS[i].cat === 'risorsa' ? Math.ceil(n * .6) : n; if (q) add(i, q); }
      if (s.prey) for (const [i, n] of Object.entries(s.prey.out)) add(i, n); if (s.esca) add(s.esca, 1);
      setTile(tx, ty, null, 0); delete st.structs[k]; passTime(5); closeModal(); return log('Trappola smontata.'); }
    if (st.structs[k] && !st.siege) trapPanel(tx, ty, id); else closeModal();
  }));
}
// ================= TIRO A DISTANZA: IL MIRINO SULLA MAPPA =================
// Con un'arma da tiro in mano prendi la mira (Spazio): il gioco continua a scorrere, il mirino segue il mouse e si aggancia a chi vedi.
let aim = null; // { lock: bersaglio scelto con Tab, n: bersaglio nel mirino, x, y: dove miri, steady: 0..1, cd, z: zoom, seen }
let shots = [], camOff = [0, 0], lensC = null;
function aimW() { // l'arma da tiro in mano, o niente
  const id = wielded(); if (id === 'tomahawk') return { id, n: ITEMS[id].n, dmg: 34, reach: REACH.tomahawk + (skl('tiro') >= 3 ? 2 : 0), acc: manoAcc(id), ammo: id, left: st.inv[id] || 0 };
  const w = wInfo(id); return w.ranged ? w : null;
}
// di notte si vede solo ciò che è illuminato: dalla tua luce, da un fuoco, dai fari di un posto di blocco
function litAt(x, y) {
  if (dayLight() >= .5) return true;
  const d = Math.hypot(x - st.x, y - st.y);
  if (lightOn()) { const weak = !hasLight(), lamp = has('lampada') && !has('torcia'), da = Math.abs(((Math.atan2(y - st.y, x - st.x) - st.dir + 9.425) % 6.283) - 3.1416); if (d < (weak ? 7 : 16) && (lamp || da < (weak ? .75 : .42))) return true; }
  for (const c of isPocket(st.x) ? [] : cpList(260)) if (cpActive(c) && Math.hypot(c.x - x, c.y - y) < 11) return true;
  if (quadroHere()) return true;
  for (const [k, v] of Object.entries(st.structs)) { if (!(v.until > st.t || v.lit) || !STRUCTS[v.id].light) continue; const [a, b] = k.split(',').map(Number); if (Math.hypot(a + .5 - x, b + .5 - y) < STRUCTS[v.id].light * .8) return true; }
  return false;
}
function seeRange(x, y) {
  const w = wx(), k = isPocket(st.x) ? 1 : Math.max(.12, 1 - .85 * w.fog - .4 * w.precip), dl = dayLight();
  return litAt(x, y) ? 110 * k : nvgOn() ? Math.min(110, 60 + 50 * dl) * k : Math.min(110 * k, 6 + 60 * dl); // al crepuscolo si vede ancora qualcosa
}
function canSee(n) {
  if (hiddenFrom(n)) return false;
  const nb = buildingAt(Math.floor(n.x), Math.floor(n.y), st.mods); if (nb && !(env || computeEnv()).b) return false;
  return Math.hypot(n.x - st.x, n.y - st.y) <= seeRange(n.x, n.y) && lineOfSight(st.x, st.y, n.x, n.y, st.mods);
}
// mai i tuoi animali, mai i bambini
const targetable = n => n.hp > 0 && n.state !== 'friend' && !n.follow && !n.tied && !n.tame && !n.hname && !n.person?.child;
const isFoe = n => n.state === 'chase' || n.hostile || n.type === 'agente' && !n.sbandato || n.type === 'bandito' && !n.pass || !!CB_SPEC[n.type] && NPC_DEF[n.type].animal && !n.ov?.flee;
function aimSeen() { return npcs.filter(n => targetable(n) && canSee(n)).map(n => ({ n, d: Math.hypot(n.x - st.x, n.y - st.y), foe: isFoe(n) })).sort((a, b) => a.d - b.d); }
function startAim(n) {
  if (aim || combat || modalOpen || view !== 'local' || st.hp <= 0) return false;
  if (bino) endBino();
  if (st.drive) { log('Da qui non puoi mirare: scendi dal mezzo (E).'); return false; }
  if (waterHere()) { log('In acqua non puoi mirare.'); return false; }
  const w = aimW();
  if (!w?.left) {
    const alt = WEAPONS.find(([id, , , a]) => a && has(id) && has(a));
    if (!alt) { log(w ? `${w.n}: non hai ${ITEMS[w.ammo].n.toLowerCase()}.` : 'Per mirare ti serve un\'arma da tiro con le sue munizioni.'); return false; }
    st.wield = alt[0]; log(`Impugni: ${ITEMS[alt[0]].n.toLowerCase()}.`);
  }
  path = null; action = null; place = null; st.running = false;
  aim = { lock: null, n: null, x: st.x + Math.cos(st.dir) * 5, y: st.y + Math.sin(st.dir) * 5, steady: 0, cd: 0, z: 1, scan: 0, seen: aimSeen(), from: hoverMouse && [...hoverMouse] };
  aim.lock = n || (hoverNpc && aim.seen.some(m => m.n === hoverNpc) ? hoverNpc : aim.seen.find(m => m.foe && m.d <= aimW().reach)?.n) || null;
  cv.style.cursor = 'none'; updateAbar(); return true;
}
function endAim() {
  const y = aim?.tally; aim = null; updateAbar();
  if (y) log(`Allenamento: ${y.hits} a segno su ${y.shots}${y.rings ? `, ${y.pts} punti su ${y.rings * 10} al bersaglio di paglia` : ''}.${y.lost ? ` ${y.lost === 1 ? 'Un colpo è andato rotto o perso' : `${y.lost} colpi sono andati rotti o persi`}.` : ''}${tiriDaPrendere().length ? ' Va\' a riprendere quello che hai tirato: è segnato in giallo, ti basta passarci accanto.' : ''}`, '#8fb36a');
}
// ---------- allenarsi al tiro: alberi, tronchi, balle di fieno, bersagli di paglia ----------
// quanto spesso una freccia o un dardo resta intero piantandosi lì
const FIXED = new Map([[O.TREE, .92], [O.DEADTREE, .9], [O.STUMP, .9], [O.HAY, .98], [O.STRUCT + STRUCT_IDS.indexOf('bersaglio'), .98]]);
const isPaglia = o => o === O.STRUCT + STRUCT_IDS.indexOf('bersaglio');
const FLY_STOP = new Set([O.WALL, O.WINDOW, O.DOOR, O.DOOR_LOCKED, O.SBARRATA, O.USCITA, O.TREE, O.HEDGE, O.CAR, O.HAY]);
// il bersaglio fisso sotto il mirino, se lo vedi (la sua casella copre la vista: si guarda fino al bordo)
function fixedAt(x, y, near) {
  let best = null, bd = near;
  for (let ty = Math.floor(y - near); ty <= Math.floor(y + near); ty++) for (let tx = Math.floor(x - near); tx <= Math.floor(x + near); tx++) {
    const q = Math.hypot(tx + .5 - x, ty + .5 - y); if (q >= bd) continue;
    const o = tileAt(tx, ty, st.mods).o; if (!FIXED.has(o)) continue;
    const cx = tx + .5, cy = ty + .5, d = Math.hypot(cx - st.x, cy - st.y); if (d < 1.5 || d > seeRange(cx, cy)) continue;
    const e = (d - .75) / d; if (!lineOfSight(st.x, st.y, st.x + (cx - st.x) * e, st.y + (cy - st.y) * e, st.mods)) continue;
    const b = buildingAt(tx, ty, st.mods); if (b && !(env || computeEnv()).b) continue;
    best = { k: tx + ',' + ty, tx, ty, x: cx, y: cy, o }; bd = q;
  }
  return best;
}
const pagliaVicina = r => Object.entries(st.structs).some(([k, v]) => { if (v.id !== 'bersaglio') return false; const [x, y] = k.split(',').map(Number); return Math.hypot(x + .5 - st.x, y + .5 - st.y) <= r; });
const fixedName = o => o >= O.STRUCT ? STRUCTS[STRUCT_IDS[o - O.STRUCT]].n : OBJ_NAME[o];
// quello che hai tirato a un bersaglio e non hai ancora ripreso: st.tiri[casella] = { a, in: piantati, terra: { mucchio: { cosa: quanti } } }
function tiriAt(k) {
  const r = st.tiri?.[k]; if (!r) return null; const n = {};
  for (const [id, q] of Object.entries(r.in)) n[id] = (n[id] || 0) + q;
  for (const [b, m] of Object.entries(r.terra)) { const [x, y] = b.split(',').map(Number), here = tileAt(x, y, st.mods).o === O.BAG ? st.cont[b] || {} : {};
    for (const id of Object.keys(m)) { m[id] = Math.min(m[id], here[id] || 0); if (m[id]) n[id] = (n[id] || 0) + m[id]; else delete m[id]; } // qualcuno l'hai già raccolto a mano
    if (!Object.keys(m).length) delete r.terra[b]; }
  if (!Object.keys(n).length) { delete st.tiri[k]; return null; }
  return n;
}
// una freccia, un dardo o un tomahawk che finisce a terra: resta lì, nella casella raggiungibile più vicina, finché non lo riprendi.
// whole: quanto spesso resta intero. Ritorna 'giu', 'rotto' o 'perso' (in acqua)
const INTERO = { corpo: .85, terra: .95 };
function posaTiro(x, y, id, whole, a = Math.random() * 6.283) {
  if (id !== 'tomahawk' && Math.random() >= whole) return 'rotto';
  const b = buildingAt(Math.floor(x), Math.floor(y), st.mods), k = dropSpot(x, y, (tx, ty) => walkable(tx, ty) && buildingAt(tx, ty, st.mods) === b); if (!k) return 'perso';
  const r = (st.tiri ||= {})[k] ||= { a, in: {}, terra: {}, giu: 1 }; r.in[id] = (r.in[id] || 0) + 1; return 'giu';
}
const tiroRotto = (id, come) => come === 'giu' ? '' : `${id === 'dardi' ? 'Il dardo' : id === 'frecce' ? 'La freccia' : 'Il tomahawk'} ${come === 'rotto' ? 'si spezza' : `è ${id === 'frecce' ? 'finita' : 'finito'} in acqua`}.`;
// il tiro contro qualcuno: se lo prendi cade ai suoi piedi (anche se poi scappa), se sbagli vola oltre. end: dove si ferma
function tiroSu(n, id, hit, end = hit ? n : oltre(n)) { return tiroRotto(id, posaTiro(end.x, end.y, id, hit ? INTERO.corpo : INTERO.terra, Math.atan2(st.y - end.y, st.x - end.x))); }
const oltre = n => flyPast(n, Math.max(2, Math.hypot(n.x - st.x, n.y - st.y)));
const tiroGiu = (k, r) => !!r.giu || !FIXED.has(tileAt(...k.split(',').map(Number), st.mods).o); // a terra (o il tronco dov'era piantato non c'è più)
const nTiri = (id, q) => q === 1 ? { frecce: '1 freccia', dardi: '1 dardo' }[id] || '1 tomahawk' : `${q} ${{ frecce: 'frecce', dardi: 'dardi' }[id] || 'tomahawk'}`;
const tiriTxt = n => Object.entries(n).map(([id, q]) => nTiri(id, q)).join(' e ');
const tiriDaPrendere = () => Object.keys(st.tiri || {}).map(k => { const [x, y] = k.split(',').map(Number); return { k, x, y, d: Math.hypot(x + .5 - st.x, y + .5 - st.y) }; }).filter(q => q.d < 120 && tiriAt(q.k)).sort((a, b) => a.d - b.d);
function prendiTiri(k, n) { // via dal terreno o dal bersaglio, e nello zaino
  for (const [b, m] of Object.entries(st.tiri[k].terra)) { const [x, y] = b.split(',').map(Number), c = st.cont[b];
    for (const [id, q] of Object.entries(m)) { c[id] -= q; if (c[id] <= 0) delete c[id]; }
    if (!Object.keys(c).length) { setTile(x, y, null, 0); delete st.cont[b]; } }
  delete st.tiri[k]; for (const [id, q] of Object.entries(n)) add(id, q);
}
function riprendiTiri(k) { // quello che c'è lì, e quello che vedi a terra entro 7 m
  const n = tiriAt(k); if (!n) return false; let piles = Object.keys(st.tiri[k].terra).length;
  prendiTiri(k, n);
  for (const q of tiriDaPrendere()) { if (q.d > 7) break; if (!st.tiri[q.k].giu || !lineOfSight(st.x, st.y, q.x + .5, q.y + .5, st.mods)) continue;
    const m = tiriAt(q.k); prendiTiri(q.k, m); piles++; for (const [id, v] of Object.entries(m)) n[id] = (n[id] || 0) + v; }
  passTime(1 + piles); log(`Riprendi ${tiriTxt(n)}${piles ? ', anche da terra lì attorno' : ''}.`, '#8fb36a'); updateAbar(); return true;
}
// passandoci accanto li raccogli da solo, senza fermarti
let tiriT = 0;
function tiriStep(dt) {
  if ((tiriT -= dt) > 0) return; tiriT = .15;
  if (!st.tiri || st.drive || st.boat || st.su || aim && !moving) return;
  const n = {};
  for (const q of tiriDaPrendere()) { if (q.d > 1.6) break; const m = tiriAt(q.k); prendiTiri(q.k, m); for (const [id, v] of Object.entries(m)) n[id] = (n[id] || 0) + v; }
  if (!Object.keys(n).length) return;
  log(`Raccogli ${tiriTxt(n)}: ora ne hai ${Object.keys(n).map(id => st.inv[id]).join(' e ')}.`, '#8fb36a'); updateAbar();
}
function goTiri(q) { action = { type: 'tile', tx: q.x, ty: q.y }; if (q.d < 1 || adjacentTo(q.x, q.y)) return doAction(); if (!startPath(q.x, q.y, true, false)) { action = null; log('Non riesco ad arrivarci.'); } }
// il colpo sbagliato passa oltre: dove finisce la freccia
function flyPast(f, d) {
  const a = Math.atan2(f.y - st.y, f.x - st.x) + (Math.random() < .5 ? -1 : 1) * (.75 + Math.random() * .7) / d, far = d + 1 + Math.random() * 4;
  let x = st.x, y = st.y;
  for (let i = .5; i <= far; i += .25) { const nx = st.x + Math.cos(a) * i, ny = st.y + Math.sin(a) * i; if (FLY_STOP.has(tileAt(Math.floor(nx), Math.floor(ny), st.mods).o)) break; x = nx; y = ny; }
  return { x, y };
}
function shootFixed(w, f) {
  const d = Math.hypot(f.x - st.x, f.y - st.y); if (d > w.reach) return log(`Troppo lontano: ${w.n.toLowerCase()} arriva a ${fmtM(w.reach)}.`);
  const p = shotChance(w, d), hit = Math.random() < p, thrown = w.id === 'tomahawk', quiet = QUIET.has(w.id) || thrown, now = performance.now(), fam = FAMILY_OF[w.id];
  add(w.ammo, -1); st.hidden = false; aim.cd = aimCd(w.id); aim.steady *= .4;
  if (quiet) st.stam = Math.max(0, (st.stam ?? maxStam()) - 2); // tendere l'arco e caricare la balestra stanca
  const day = Math.floor(st.t / 1440); if (st.tiriOggi?.day !== day) st.tiriOggi = { day, n: {} };
  const xp = practiceXp(hit, d, w.reach, st.tiriOggi.n[fam] || 0); st.tiriOggi.n[fam] = (st.tiriOggi.n[fam] || 0) + 1;
  if (st.tiriOggi.n[fam] === 30) log('Hai già tirato parecchio per oggi: braccia e occhi sono stanchi, da qui in avanti impari meno. Domani rende di più.', '#e8d27a');
  trainMano(w.id, xp); train('tiro', xp * .4, manoLvl(w.id) > 0);
  const y = aim.tally ||= { shots: 0, hits: 0, pts: 0, rings: 0, lost: 0, last: '' }; y.shots++; if (hit) y.hits++;
  const a = Math.atan2(st.y - f.y, st.x - f.x), end = hit ? { x: f.x + Math.cos(a) * .3, y: f.y + Math.sin(a) * .3 } : flyPast(f, d), ms = quiet ? 60 + d * 9 : 40 + d * .8;
  y.last = hit ? 'a segno' : 'mancato';
  if (isPaglia(f.o)) { const q = hit ? ringPoints(p) : 0; y.rings++; y.pts += q; if (hit) y.last = q === 10 ? 'centro! 10 punti' : `${q} punti`; }
  shots.push({ x0: st.x + Math.cos(st.dir) * .9, y0: st.y + Math.sin(st.dir) * .9, x1: end.x, y1: end.y, t: now, ms, len: quiet ? .12 : .5, quiet, hit, fixed: true });
  if (!quiet) flashT = now; else if (thrown) swingT = now;
  sfxShot(w.id, hushed(w.id), {}, { left: st.inv[w.ammo] || 0 });
  if (quiet && hit) sfxImpact(w.id, isPaglia(f.o) || f.o === O.HAY ? 'paglia' : 'legno', dove(f.x, f.y, ms / 1000));
  if (!quiet) noise(shotNoise(w.id), 'Lo sparo');
  if (quiet) { // frecce, dardi e tomahawk restano lì: piantati nel bersaglio o a terra poco oltre
    const come = hit ? thrown || Math.random() < FIXED.get(f.o) ? 'in' : 'rotto' : posaTiro(end.x, end.y, w.ammo, INTERO.terra, a);
    if (come === 'rotto') { y.lost++; y.last += `, ${w.ammo === 'dardi' ? 'dardo spezzato' : 'freccia spezzata'}`; }
    else if (hit) { const r = (st.tiri ||= {})[f.k] ||= { a, in: {}, terra: {} }; r.in[w.ammo] = (r.in[w.ammo] || 0) + 1; r.a = a; }
    else if (come === 'perso') { y.lost++; y.last += ', finito in acqua'; }
  }
  aim.scan = 0; updateAbar();
}
function drawTiri(c, ox, oy, s, inB) {
  for (const [k, r] of Object.entries(st.tiri || {})) { const n = Object.values(r.in).reduce((a, q) => a + q, 0); if (!n) continue;
    const [x, y] = k.split(',').map(Number), X = (x + .5) * s - ox, Y = (y + .5) * s - oy; if (X < -60 || Y < -60 || X > c.canvas.width + 60 || Y > c.canvas.height + 60) continue;
    const b = buildingAt(x, y, st.mods); if (b && b !== inB) continue;
    (tiroGiu(k, r) ? drawFallen : drawStuck)(c, X, Y, s, r.a, n); }
}
// sopra il buio e le chiome: un cerchio giallo su ogni freccia da riprendere, e ai bordi dello schermo da che parte è la più vicina
function segnaTiri(s, rox, roy, now, inB) {
  let primo = true;
  for (const q of tiriDaPrendere()) { if (q.d > 80) break;
    const r = st.tiri[q.k], b = buildingAt(q.x, q.y, st.mods); if (b && b !== inB) continue;
    const n = Object.values(tiriAt(q.k)).reduce((a, v) => a + v, 0), x = (q.x + .5) * s - rox, y = (q.y + .5) * s - roy, fuori = x < 20 || y < 20 || x > W - 20 || y > H - 20;
    if (!fuori) drawTiroMark(ctx, x, y, s, { n, a: r.a, giu: tiroGiu(q.k, r), now, mira: !!aim });
    else if (primo && !aim) drawTiroEdge(ctx, x, y, W, H, `${tiriTxt(tiriAt(q.k))} · ${Math.round(q.d)} m`);
    primo = false; }
}
function aimNext(k) {
  const w = aimW(), L = aim.seen.filter(m => m.d <= w.reach); if (!L.length) return;
  const i = L.findIndex(m => m.n === aim.n); aim.lock = L[(i < 0 ? 0 : i + k + L.length) % L.length].n; aim.from = hoverMouse && [...hoverMouse];
}
function aimTick(dt) {
  if (!aim) return;
  const w = aimW(); if (!w || st.drive || waterHere()) return endAim();
  aim.cd = Math.max(0, aim.cd - dt);
  if ((aim.scan -= dt) <= 0) { aim.scan = .12; aim.seen = aimSeen(); }
  else aim.seen = aim.seen.filter(m => m.n.hp > 0 && npcs.includes(m.n)).map(m => ({ ...m, d: Math.hypot(m.n.x - st.x, m.n.y - st.y) }));
  if (aim.lock && !aim.seen.some(m => m.n === aim.lock)) aim.lock = null;
  let n = aim.lock; aim.hid = null;
  if (n) { aim.x = n.x; aim.y = n.y; }
  else {
    const p = hoverMouse && screenToTile(...hoverMouse); if (p) { aim.x = p[0]; aim.y = p[1]; }
    const near = Math.max(.8, 18 / (zoom * zoomK)), pick = L => L.map(m => [m, Math.hypot(m.x - aim.x, m.y - aim.y)]).filter(q => q[1] < near).sort((a, b) => a[1] - b[1])[0]?.[0];
    n = pick(aim.seen.map(m => m.n)) || null;
    if (!n) { const h = pick(npcs.filter(m => targetable(m) && !hiddenFrom(m))); if (h && Math.hypot(h.x - st.x, h.y - st.y) < seeRange(h.x, h.y)) aim.hid = h; } // c'è, ma qualcosa lo copre
  }
  // nessun nemico a tiro: puoi allenarti su un albero, un tronco, una balla di fieno, un bersaglio di paglia
  aim.fix = !n && !aim.hid && !aim.seen.some(m => m.foe && m.d <= w.reach) ? fixedAt(aim.x, aim.y, Math.max(.75, 14 / (zoom * zoomK))) : null;
  const on = n || aim.fix?.k || null;
  if (on !== aim.on) { aim.steady *= .35; aim.on = on; } aim.n = n;
  st.dir = Math.atan2(aim.y - st.y, aim.x - st.x);
  const t = (AIM[w.id].steady + (scopeM(w.id) ? .6 : 0)) * (1 - MANO.steady * manoLvl(w.id)) * (miaCasa()?.up.parapetto ? .75 : 1);
  aim.steady = moving ? Math.max(0, aim.steady - dt * 1.6) : Math.min(st.horse ? .7 : 1, aim.steady + dt / t * (st.sneak ? 1.25 : 1));
}
function hitChance(n, w) {
  const run = n.moving ? n.speedNow || 0 : 0;
  return shotChance(w, Math.hypot(n.x - st.x, n.y - st.y), cbSpec(n).dodge * (n.state === 'chase' || n.state === 'flee' ? 1 : .3), run);
}
function shotChance(w, d, dodge = 0, speed = 0) {
  return aimChance(w.id, { d, reach: w.reach, acc: w.acc || 0, skill: skl('tiro'), dodge, speed, steady: aim ? aim.steady : 1, wind: isPocket(st.x) ? 0 : wx().wind, bow: QUIET.has(w.id) || w.id === 'tomahawk', horse: !!st.horse, tired: st.stam < 20 });
}
function aimShoot() {
  const w = aimW(); if (!aim || !w || aim.cd > 0) return;
  if (!w.left) { if (!QUIET.has(w.id) && w.id !== 'tomahawk') sfxTool('vuoto'); aim.cd = .4; } // il cane batte a vuoto
  if (!w.left) return log(`${w.n}: non hai più ${ITEMS[w.ammo].n.toLowerCase()}.`);
  const n = aim.n; if (!n && aim.fix) return shootFixed(w, aim.fix);
  if (!n) return; // niente nel mirino: non sprechi il colpo
  const d = Math.hypot(n.x - st.x, n.y - st.y);
  if (d > w.reach) return log(`Troppo lontano: ${w.n.toLowerCase()} arriva a ${fmtM(w.reach)}.`);
  if (!canSee(n)) return;
  const p = hitChance(n, w), hit = Math.random() < p, quiet = QUIET.has(w.id) || w.id === 'tomahawk', now = performance.now(), D = ndef(n);
  add(w.ammo, -1); train('tiro', 2); trainMano(w.id, 2); st.hidden = false; aim.cd = aimCd(w.id); aim.steady *= .4;
  const off = hit ? 0 : .7 + Math.random() * 1.2, oa = Math.random() * 6.283, end = hit ? { x: n.x, y: n.y } : quiet ? oltre(n) : { x: n.x + Math.cos(oa) * off, y: n.y + Math.sin(oa) * off }, ms = quiet ? 60 + d * 9 : 40 + d * .8;
  shots.push({ x0: st.x + Math.cos(st.dir) * .9, y0: st.y + Math.sin(st.dir) * .9, x1: end.x, y1: end.y, t: now, ms, len: quiet ? .12 : .5, quiet, hit });
  if (!quiet) flashT = now; else swingT = w.id === 'tomahawk' ? now : swingT;
  sfxShot(w.id, hushed(w.id), {}, { left: st.inv[w.ammo] || 0 });
  if (quiet && hit) sfxImpact(w.id, 'corpo', dove(n.x, n.y, ms / 1000));
  if (n.person && !n.hostile && !n.shotAt && n.person.kind !== 'delinquente') st.rep = (st.rep || 0) - 1; // sparare a chi non ti ha fatto niente si sa in giro
  if (!quiet) noise(shotNoise(w.id), 'Lo sparo');
  const rotto = quiet ? tiroSu(n, w.ammo, hit, end) : ''; // frecce, dardi e tomahawk si recuperano
  const pack = npcs.filter(m => m.hp > 0 && (m === n || m.group === n.group) && m.state !== 'friend'); for (const m of pack) m.shotAt = true;
  if (hit) hitNpc(n, Math.round(aimDamage(w.id, w.dmg, d, w.reach) * (.85 + Math.random() * .3) * (1 - cbSpec(n).armor)), `${ITEMS[w.id].n}, a ${Math.round(d)} m`);
  else log(`${ITEMS[w.id].n}: mancato, ${D.n.toLowerCase()} a ${Math.round(d)} m.`);
  if (rotto) log(rotto);
  // come reagisce chi è stato preso di mira: chi ha paura e gli animali lontani scappano, gli altri corrono dove hanno sentito il colpo
  // sotto tiro da lontano, chi non può rispondere non ti corre incontro: scappa
  if (d > 12 && uomo(n)) { const L2 = compagni(n); if (L2.length && pauraDi(n, L2) >= (L2.some(m => m.gun) ? 1.2 : .7)) { for (const m of L2) setVia(m); menteDi(n).piano = 'fuga'; log(L2.length > 1 ? '«Ci sparano addosso!» Si sparpagliano e scappano.' : 'Si butta di lato e scappa a zigzag.', '#8fb36a'); } }
  for (const m of pack) { if (m.hp <= 0 || m.state === 'flee' || ceduto(m)) continue;
    if (st.su && uomo(m)) { setVia(m); continue; } // non può arrivarti addosso: corre via, fuori tiro
    if (shy(m) || !hit && NPC_DEF[m.type].animal && d > 12) { m.state = 'flee'; continue; }
    const j = quiet ? 14 : 2; m.state = 'chase'; m.calm = 0; m.lx = st.x + (Math.random() - .5) * j; m.ly = st.y + (Math.random() - .5) * j; m.lost = -Math.hypot(m.x - st.x, m.y - st.y) / ndef(m).run; } // il tempo di arrivare fin lì
  aim.scan = 0; updateAbar();
}
// chi è armato e si è visto sparare addosso, appena ti ha a tiro risponde: si apre il combattimento a turni
function returnFire() {
  if (combat || modalOpen || view !== 'local' || st.su) return;
  for (const n of npcs) { if (!(n.shotAt || n.spara) || n.state !== 'chase' || !isCombatant(n)) continue; armFoe(n); const gun = cbSpec(n).gun, d = Math.hypot(n.x - st.x, n.y - st.y);
    if (gun && d <= gun[2] && d > 1.6 && !hiddenFrom(n) && lineOfSight(n.x, n.y, st.x, st.y, st.mods)) return startCombat(n, 'enemy'); }
}
// mentre miri la vista si allarga fin dove arriva l'arma e si sposta verso il mirino
function aimZoom(inside) { const w = aimW(), px = (inside || !w ? zoom * 1.6 : Math.max(8, Math.min(zoom, Math.min(W, H) * .6 / w.reach))) * aim.z; return Math.round(px * DPR) / DPR / zoom; } // pixel interi per casella: niente righe fra una e l'altra
const AIM_BOX = () => [130, W - 130, 130, H - 250]; // dove sta comodo il mirino: [sinistra, destra, alto, basso]
function aimCam(dt) {
  if (bino) { camOff = [bino.x - st.x, bino.y - st.y + (H / 2 - lenses(W, H).cy) / (zoom * zoomK)]; return; }
  let tx = 0, ty = 0; const px = zoom * zoomK, mx = W * .38 / px, my = H * .36 / px;
  if (aim?.lock) { // tu e il bersaglio tutti e due sullo schermo, lontano dai pannelli in basso
    const [l, r, t, b] = AIM_BOX(); tx = (aim.x - st.x) * .5; ty = (aim.y - st.y) * .5;
    tx = Math.max(aim.x - st.x - (r - W / 2) / px, Math.min(aim.x - st.x + (W / 2 - l) / px, tx)); ty = Math.max(aim.y - st.y - (b - H / 2) / px, Math.min(aim.y - st.y + (H / 2 - t) / px, ty)); }
  else if (aim && hoverMouse) { tx = (hoverMouse[0] / W * 2 - 1) * mx * .9; ty = (hoverMouse[1] / H * 2 - 1) * my * .9; }
  else if (pesca) { tx = (pesca.x - st.x) * .5; ty = (pesca.y - st.y) * .5 + 50 / px; } // tu e il galleggiante tutti e due sopra il pannello
  tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
  const k = Math.min(1, dt * (pesca ? 2.5 : 5)); camOff[0] += (tx - camOff[0]) * k; camOff[1] += (ty - camOff[1]) * k;
  if (!aim && Math.hypot(...camOff) < .02) camOff = [0, 0];
}
function renderAim(e, s, rox, roy, snow, dark) {
  const now = performance.now(), toS = (x, y) => [x * s - rox, y * s - roy];
  shots = shots.filter(f => now - f.t < f.ms + 450); drawShots(ctx, shots, toS, now);
  const cur = aim && !modalOpen ? 'none' : ''; if (cv.style.cursor !== cur) cv.style.cursor = cur;
  if (!aim) return;
  const w = aimW(); if (!w) return;
  const n = aim.n, f = aim.fix, tg = n || f, d = tg ? Math.hypot(tg.x - st.x, tg.y - st.y) : 0, ok = !!tg && d <= w.reach && w.left > 0, me = toS(st.x, st.y), at = toS(aim.x, aim.y);
  if (aim.lock) { const [l, r, t, b] = AIM_BOX(); at[0] = Math.max(l, Math.min(r, at[0])); at[1] = Math.max(t, Math.min(b, at[1])); } // bersaglio agganciato oltre il bordo: il mirino resta visibile
  // con l'ottica: una lente tonda che ingrandisce ciò che hai nel mirino
  const R = scopeM(w.id) ? Math.min(92, Math.hypot(at[0] - me[0], at[1] - me[1]) - s * 1.2) : 0; let lens = null;
  if (R > 45) {
    const px = Math.round(Math.max(34, s * 1.6)), k = px / zoom, S = Math.ceil(R * 2 * DPR), sw = (1 - aim.steady) * .35;
    lens = lensC ||= document.createElement('canvas'); if (lens.width !== S) lens.width = lens.height = S;
    const x = lens.getContext('2d'), cx = (n ? n.x : aim.x) + Math.sin(now / 420) * sw, cy = (n ? n.y : aim.y) + Math.cos(now / 610) * sw;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S, S); x.setTransform(DPR * k, 0, 0, DPR * k, 0, 0);
    const v = drawLocal(x, R * 2 / k, R * 2 / k, st, st.mods, { cam: [cx, cy], snap: DPR * k, inBuilding: e.b, zoom: k, snow, vehicles: isPocket(st.x) ? [] : [...vlive.values()].filter(v => Math.hypot(v.x - cx, v.y - cy) < 15).map(vehView), driving: true });
    for (const cp of isPocket(st.x) ? [] : cpList(140)) { if (cpMil(cp)) { drawPresidio(x, cp, v.ox, v.oy, v.s, now, milActive(cp)); continue; } const off = cpCarOff(cp); drawCheckpoint(x, cp, v.ox, v.oy, v.s, now, cpActive(cp) || (off != null && off > 0), off); }
    drawBodies(x, v.ox, v.oy, v.s, e.b); drawTiri(x, v.ox, v.oy, v.s, e.b); drawNpcs(x, v.ox, v.oy, v.s, st, st.mods, e.b); drawPresi(x, v.ox, v.oy, v.s, e.b); drawAlberi(x, v, R * 2 / k, R * 2 / k, snow);
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = `rgba(6,8,14,${dark * (litAt(aim.x, aim.y) && dayLight() < .5 ? .25 : 1)})`; x.fillRect(0, 0, S, S);
  }
  const marks = aim.seen.map(m => { const [x, y] = toS(m.n.x, m.n.y); return { x, y, d: m.d, foe: m.foe, far: m.d > w.reach, sel: m.n === n }; });
  const line1 = n ? d > w.reach ? `${ndef(n).n} · ${Math.round(d)} m · fuori portata` : `${ndef(n).n} · ${Math.round(d)} m · ${Math.round(hitChance(n, w) * 100)}%` : aim.hid ? `${ndef(aim.hid).n} · al riparo` : f ? `${fixedName(f.o)} · ${Math.round(d)} m · ${d > w.reach ? 'fuori portata' : Math.round(shotChance(w, d) * 100) + '%'}` : `${Math.round(Math.hypot(aim.x - st.x, aim.y - st.y))} m`;
  const y = f && aim.tally;
  drawAim(ctx, { W, H, me, at, s, reach: w.reach, marks, ok, steady: aim.steady, reload: aim.cd / aimCd(w.id), line1, line2: w.left && f ? `${y ? `${y.last} · ${y.hits} su ${y.shots}` : d < 4 ? 'allenamento: allontanati per imparare' : 'allenamento'} · ${w.left} ${w.left === 1 ? 'colpo' : 'colpi'}` : w.left ? `${w.n}${scopeM(w.id) ? ' con ottica' : ''} · ${w.left} ${w.left === 1 ? 'colpo' : 'colpi'}` : `${w.n} · scarica`, lens, R });
}
// ================= IL BINOCOLO =================
// Lo alzi (Maiusc+B) e lo sguardo va lontano: vedi chi c'è davvero, se niente lo copre, e più lo tieni inquadrato più cose capisci.
// Quello che riconosci resta segnato (st.visti) sulla carta; i pericoli anche ai bordi dello schermo, dove li hai visti l'ultima volta.
let bino = null; // { a, d: dove guardi (angolo, metri), x, y, z: zoom, hz: orizzonte, T: chi si può vedere, foc, draw, homes, cps, read, go, from, t0 }
const binoClear = () => { const w = wx(); return Math.max(.12, 1 - .85 * w.fog - .4 * w.precip); };
const binoLit = (x, y) => dayLight() >= .5 || cpList(BINO.range + 60).some(c => cpActive(c) && Math.hypot(c.x - x, c.y - y) < 11) || litAt(x, y);
const binoRange = (x, y) => x === undefined || binoLit(x, y) ? BINO.range * binoClear() : (BINO.dark + 240 * dayLight()) * binoClear(); // di notte raccoglie un po' più luce dei tuoi occhi, non di più
const binoZoom = () => Math.max(1, Math.round(BINO.px * bino.z * DPR)) / DPR / zoom;
const TALL = { condominio: 14, chiesa: 14, ospedale: 14, municipio: 10, scuola: 10, capannone: 8, box: 3 };
const HIGH = { [O.TREE]: 9, [O.HEDGE]: 1.9, [O.CAR]: 1.5, [O.HAY]: 1.5, [O.BUSH]: 1.2, [O.TENDONE]: 3, [O.SACCHI]: 1.2, [O.WALL]: 2.5 };
const binoEye = () => BINO.eye + (st.horse ? BINO.horse : 0) + (st.su ? BINO.albero : 0);
function binoHorizon() {
  const NO = [0, null], TREE = [HIGH[O.TREE], 'albero'];
  return horizon(st.x, st.y, binoEye(), (x, y) => {
    if (st.su && Math.hypot(x + .5 - st.x, y + .5 - st.y) < 4) return NO; // fra i rami del tuo albero ti sporgi
    const { o, lot } = tileAt(x, y, st.mods), b = lot.blds.length ? buildingAt(x, y, st.mods) : null;
    return b && !b.noRoof ? [TALL[b.kind] || 7, b] : o === O.TREE ? TREE : HIGH[o] ? [HIGH[o], null] : NO;
  }, (x, y) => elevAt(x * TILE, y * TILE));
}
function startBino() {
  if (pesca) endPesca();
  if (bino || combat || modalOpen || perf || view !== 'local' || st.hp <= 0) return;
  if (!has('binocolo')) { const p = nearWith('binocolo'); if (p) { const [n, , hand] = takeToMe(p, 'binocolo', 1); if (!n) return roomPanel(p, 'binocolo', closeModal); if (hand) log(hand); } } // è sul cavallo, o a terra qui accanto
  if (!has('binocolo')) return log('Non hai un binocolo. Lo tenevano cacciatori ed escursionisti: armerie, negozi sportivi, baite, rifugi.');
  if (isPocket(st.x) || computeEnv().b) return log('Da qui dentro non vedi abbastanza: il binocolo serve all\'aperto.');
  if (st.drive) return log('Mentre guidi non puoi: scendi dal mezzo (E).');
  if (waterHere()) return log('In acqua non puoi usare il binocolo.');
  if (!st.su && npcs.some(n => n.hp > 0 && n.state === 'chase' && Math.hypot(n.x - st.x, n.y - st.y) < 25)) return log('Non adesso: ti stanno addosso.', '#d04a3a');
  if (aim) endAim(); path = null; action = null; place = null; st.running = false; keys = {};
  farPopulate(gx(), gy());
  bino = { a: st.dir, d: 50, z: 1, hz: null, T: [], foc: null, draw: [], homes: [], cps: [], read: {}, ps: new Map(), go: null, from: hoverMouse && [...hoverMouse], scan: 0, t0: performance.now() }; document.body.classList.add('bino');
  binoLook(st.x + Math.cos(st.dir) * 50, st.y + Math.sin(st.dir) * 50);
  if (saidOnce('binoTip')) log(dayLight() >= .5 ? 'Porti il binocolo agli occhi. Tieni al centro quello che vuoi riconoscere. Da un\'altura vedi oltre case e siepi.' : 'Al buio il binocolo serve a poco: vedi solo ciò che è illuminato, come i posti di blocco e le finestre con una candela.', '#a79f90');
}
function endBino() { document.body.classList.remove('bino'); if (!bino) return; bino = null; camOff = [0, 0]; keys = {}; zoomK = 1; }
function binoLook(x, y) {
  const B = bino, dx = x - st.x, dy = y - st.y; B.a = Math.hypot(dx, dy) > .1 ? Math.atan2(dy, dx) : B.a; B.d = Math.max(BINO.near, Math.min(BINO.range, Math.hypot(dx, dy)));
  B.x = st.x + Math.cos(B.a) * B.d; B.y = st.y + Math.sin(B.a) * B.d; st.dir = B.a;
}
function binoMag(k) { bino.z = Math.max(BINO.zmin, Math.min(BINO.zmax, bino.z * (k > 0 ? 1.15 : 1 / 1.15))); }
// chi è lontano non è ancora un personaggio vero: qui le figure da disegnare, che si muovono col loro gruppo
function binoFigures(id, make) { const P = bino.ps; if (!P.has(id)) P.set(id, make()); return P.get(id); }
function farFigures(g) {
  const F = binoFigures('f' + g.id, () => Array.from({ length: g.n }, (_, i) => { const r = i ? 1.2 + hash(g.id, i, 5) * 1.6 : 0, a = hash(g.id, i, 6) * 6.283, d = { ...NPC_DEF[g.type], ...(g.ps ? PKIND[g.ps[0].kind] : g.extra.ov) };
    return { id: 1e6 + g.id * 10 + i, type: g.type, dx: Math.cos(a) * r, dy: Math.sin(a) * r, x: g.x + Math.cos(a) * r, y: g.y + Math.sin(a) * r, hp: d.hp, max: d.hp, dir: g.dir, state: 'wander', moving: false, coat: hash(g.id, i, 7), tier: g.extra.tier, aggr: g.extra.aggr, lost: g.extra.lost, person: g.ps?.[i], ov: g.ps ? { n: g.ps[0].fem ? 'Sconosciuta' : 'Sconosciuto' } : g.extra.ov }; }));
  return F;
}
function cpFigures(cp) { // gli agenti di un posto di blocco lontano, dove si metteranno quelli veri
  return binoFigures('c' + cp.id, () => { const C = CORPS[cp.corps], k = 2 + (hash(Math.round(cp.x), Math.round(cp.y), 517) < .45 ? 1 : 0), ux = Math.cos(cp.ang), uy = Math.sin(cp.ang), side = cp.wd / 2 + .8;
    return Array.from({ length: k }, (_, i) => { const a = (i - 1) * 2.4, b = i % 2 ? side : -side * .3; return { id: 2e6 + i, type: 'agente', corps: cp.corps, x: cp.x + ux * a - uy * b, y: cp.y + uy * a + ux * b, hp: 80, max: 80, dir: cp.ang + (i % 2 ? 1.57 : -1.57), state: 'wander', moving: false, coat: 0, ov: { n: C.n, p: C.p } }; }); });
}
const binoSees = (x, y, h) => Math.hypot(x - st.x, y - st.y) <= binoRange(x, y) && bino.hz.sees(x, y, h);
const tallOf = n => NPC_DEF[n.type].animal ? Math.max(.5, .9 * (NPC_DEF[n.type].size || 1)) : 1.6;
function binoScan() { // chi c'è là fuori, e chi si vede da qui
  const B = bino, T = [], G2 = new Map(), add2 = (id, m, F, more) => { const see = F.filter(n => binoSees(n.x, n.y, tallOf(n))); T.push({ id, ...m, F, see, ...more }); };
  for (const n of npcs) { if (n.hp <= 0 || n.cp || n.state === 'friend' || n.follow || n.tied || n.tame || n.hname || n.bldKey || n.chiuso || isPocket(n.x) || buildingAt(Math.floor(n.x), Math.floor(n.y), st.mods)) continue; (G2.get(n.group) || G2.set(n.group, []).get(n.group)).push(n); }
  for (const [g, F] of G2) add2('n' + g, scoutMark('n' + g, F[0].type, F.length, F[0], F[0].x, F[0].y), F);
  for (const g of st.far?.list || []) if (Math.hypot(g.x - st.x, g.y - st.y) < BINO.range + 20) add2('f' + g.id, scoutMark('f' + g.id, g.type, g.n, g.ps ? { ov: { n: '' } } : g.extra, g.x, g.y), farFigures(g), { far: g });
  B.cps = cpList(BINO.range + 60).filter(cpActive);
  for (const cp of cpList(BINO.range + 60)) if (milActive(cp)) add2('c' + cp.id, { c: 'people', n: 'Presidio dei militari', x: cp.x, y: cp.y }, npcs.filter(n => n.cp === cp.id && n.hp > 0).length ? npcs.filter(n => n.cp === cp.id && n.hp > 0) : milFigures(cp), { cp, mil: 1 });
  for (const cp of B.cps) { const real = npcs.filter(n => n.cp === cp.id && n.hp > 0); add2('c' + cp.id, { c: 'danger', n: `Posto di blocco ${CORPS[cp.corps].post}`, x: cp.x, y: cp.y }, real.length ? real : cpFigures(cp), { cp }); }
  // gli edifici nell'inquadratura
  const R = lenses(W, H).R / (BINO.px * B.z) * 1.6, seen = new Set(); B.homes = [];
  for (let ly = Math.floor((B.y - R) / L); ly <= Math.floor((B.y + R) / L); ly++) for (let lx = Math.floor((B.x - R) / L); lx <= Math.floor((B.x + R) / L); lx++) for (const b of getLot(lx, ly, st.mods).blds) {
    const k = b.x0 + ',' + b.y0; if (seen.has(k) || !b.door) continue; seen.add(k);
    const [x, y] = [(b.x0 + b.x1 + 1) / 2, (b.y0 + b.y1 + 1) / 2], up = TALL[b.kind] || 7, vis = [[x, y], [b.x0 + .5, y], [b.x1 + .5, y], [x, b.y0 + .5], [x, b.y1 + .5]].some(([a, q]) => B.hz.at(a, q, true) === 1) || B.hz.sees(x, y, up);
    if (!vis) continue;
    const rec = homeRec(b), who = rec ? alive(rec) : [], lamp = who.some(p => p.kind !== 'delinquente');
    if (lamp) { homeWin(rec, b); if (rec.win) B.homes.push(rec); }
    if (Math.hypot(x - st.x, y - st.y) > (lamp ? BINO.range * binoClear() : binoRange(x, y))) continue;
    T.push({ id: 'b' + k, c: 'place', k: b.kind, n: b.n || BTYPES[b.kind]?.n || 'Edificio', x, y, b, who, lamp, r: Math.min(b.x1 - b.x0, b.y1 - b.y0) / 2 + 1, see: [1] });
  }
  B.T = T; B.draw = T.flatMap(t => t.F ? t.see : []).concat(npcs.filter(n => n.hp > 0 && (n.state === 'friend' || n.follow || n.tied || n.tame || n.hname) && B.hz.sees(n.x, n.y, 1)));
}
function binoTick(dt, mx, my) {
  const B = bino;
  const foe = !st.su && npcs.find(n => n.hp > 0 && (n.state === 'chase' && Math.hypot(n.x - st.x, n.y - st.y) < 45 || isFoe(n) && !n.cp && Math.hypot(n.x - st.x, n.y - st.y) < 14) && !hiddenFrom(n) && lineOfSight(st.x, st.y, n.x, n.y, st.mods));
  if (foe) { const d = Math.hypot(foe.x - st.x, foe.y - st.y); endBino(); return log(`Abbassi il binocolo di colpo: ${ndef(foe).n.toLowerCase()} a ${Math.round(d)} m, verso ${dirOf(foe.x - st.x, foe.y - st.y)}!`, '#d04a3a'); }
  if (!has('binocolo')) return endBino();
  // dove guardi: più il mouse è lontano dal centro, più in fretta si sposta lo sguardo
  const g = lenses(W, H); let vx = mx, vy = my;
  if (mx || my) B.go = null;
  else if (hoverMouse) {
    if (B.from && Math.hypot(hoverMouse[0] - B.from[0], hoverMouse[1] - B.from[1]) > 8) { B.from = null; B.go = null; }
    if (!B.from) { const dx = hoverMouse[0] - g.cx, dy = hoverMouse[1] - g.cy, r = Math.hypot(dx, dy) / g.R, q = Math.pow(Math.max(0, Math.min(1, (r - .22) / .78)), 1.6); if (q) { vx = dx / (r * g.R) * q; vy = dy / (r * g.R) * q; } }
  }
  if (B.go) { // Tab: lo sguardo scivola fino a lui e lo segue
    const t = B.T.find(t => t.id === B.go); if (!t) B.go = null; else { const p = t.cp || t.see[0], a = Math.atan2(p.y - st.y, p.x - st.x), k = Math.min(1, dt * 4), da = Math.atan2(Math.sin(a - B.a), Math.cos(a - B.a)), d = B.d + (Math.hypot(p.x - st.x, p.y - st.y) - B.d) * k; binoLook(st.x + Math.cos(B.a + da * k) * d, st.y + Math.sin(B.a + da * k) * d); }
  } else { const v = BINO.pan / B.z * dt; binoLook(B.x + vx * v, B.y + vy * v); }
  const eye = binoEye(), md = tilesSeen({ x: gx(), y: gy() });
  if (!B.hz || B.md !== md || B.hz.eye !== eye || Math.hypot(B.hz.x - st.x, B.hz.y - st.y) > .5) { B.hz = binoHorizon(); B.md = md; }
  for (const [id, F] of B.ps) { const gr = id[0] === 'f' && st.far?.list.find(q => 'f' + q.id === id); if (!gr) continue; // le figure lontane camminano dietro al loro gruppo
    for (const n of F) { const ex = gr.x + n.dx - n.x, ey = gr.y + n.dy - n.y, r = Math.hypot(ex, ey); n.moving = r > .15; if (n.moving) { const q = Math.min(r, dt * Math.max(1, r)); n.x += ex / r * q; n.y += ey / r * q; const da = Math.atan2(ey, ex) - n.dir; n.dir += Math.atan2(Math.sin(da), Math.cos(da)) * Math.min(1, dt * 4); } } }
  if ((B.scan -= dt) <= 0) { B.scan = .2; binoScan(); }
  // riconoscere: chi è nelle lenti si mette a fuoco; il più vicino al centro prima e meglio
  const s = BINO.px * B.z, near = t => { const p = t.b ? t : t.see[0]; return p ? Math.hypot(p.x - B.x, p.y - B.y) - (t.b ? t.r * .4 : 0) : 1e9; };
  const inV = B.T.filter(t => t.see.length && (t.b ? near(t) < t.r + 2 : inLens(g, g.cx + (t.see[0].x - B.x) * s, g.cy + (t.see[0].y - B.y) * s, .94)));
  B.foc = inV.filter(t => !t.b && near(t) < g.R * .6 / s).sort((a, b) => near(a) - near(b))[0] || inV.filter(t => t.b).sort((a, b) => near(a) - near(b))[0] || null;
  for (const t of inV) { if (t.b && t !== B.foc) continue; const r0 = B.read[t.id] || 0, r1 = B.read[t.id] = r0 + dt * (t === B.foc ? 1 : .5); if (r1 >= BINO.read[0]) binoMark(t, r0 < BINO.read[0]); if (r0 < BINO.read[1] && r1 >= BINO.read[1]) binoStudy(t); }
}
// riconosciuto: un segno sulla carta e nel registro
function binoMark(t, first) {
  if (t.b && DULL.has(t.k)) return; // le case si segnano solo se hai capito che c'è qualcuno
  const V = st.visti ||= [], p = t.b ? t : t.cp || t.see[0], old = V.find(o => o.id === t.id), fresh = !old || st.t - old.t > 30, m = { id: t.id, c: t.c, k: t.k, n: t.n, x: p.x, y: p.y, t: st.t };
  if (old) Object.assign(old, m); else V.push(m);
  if (t.b) armiScopri(t.k, p.x, p.y);
  if (first && fresh) { log(`Col binocolo: ${t.n[0].toLowerCase() + t.n.slice(1)}, ${scoutWhere(p)}.`, t.c === 'danger' ? '#e07a5a' : '#e8d27a'); visitiPrune(); }
}
function visitiPrune() { const V = st.visti; st.visti = [...V.filter(m => m.c !== 'place' && st.t - m.t < BINO.life), ...V.filter(m => m.c === 'place').slice(-60)]; }
// i dettagli, dopo qualche secondo che lo tieni inquadrato
function binoStudy(t) {
  if (t.far?.type === 'bandito' && !t.far.guns) { t.F.forEach(armFoe); t.far.guns = t.F.map(n => n.gun); } else if (t.far?.guns) t.F.forEach((n, i) => { n.gun = t.far.guns[i]; }); else if (t.c === 'danger' && !t.far && t.F) t.F.forEach(armFoe);
  if (!t.b) return;
  const b = t.b, dk = b.door[0] + ',' + b.door[1];
  if (doorSeen(b) && tileAt(b.door[0], b.door[1], st.mods).o === O.DOOR_LOCKED) (st.knownLocked ||= {})[dk] = 1;
  if (t.who.length) { const V = st.visti ||= [], id = 'h' + homeKey(b), m = { id, home: 1, c: t.lamp ? 'people' : 'danger', n: t.lamp ? 'Casa abitata' : 'Qualcuno nascosto', x: t.x, y: t.y, t: st.t }, old = V.find(o => o.id === id); if (old) Object.assign(old, m); else V.push(m); }
}
const doorFront = b => { const f = b.front || b.door; return [f[0] + .5, f[1] + .5]; }, doorSeen = b => binoSees(...doorFront(b), 1.6);
function binoInfo(t) {
  const r = bino.read[t.id] || 0, where = scoutWhere(t.see[0]?.x ? t.see[0] : t), l = [where], col = t.c === 'place' ? '#e8e2d6' : MARK[t.c][1];
  if (r < BINO.read[0]) return null;
  if (r < BINO.read[1]) return { t: t.n, l: [where, 'Tienilo inquadrato per capire di più…'], col };
  const n = t.F?.[0], many = t.F?.length > 1;
  if (t.mil) l.push('Soldati, un camion e gente in fila: danno soccorso, non fermano nessuno.'); else if (t.cp) l.push(`${t.F.length} agenti armati, l'auto di traverso sulla strada.`, `Di giorno ti notano a circa 20 m, di notte solo da vicino se tieni la luce spenta.`);
  else if (n?.type === 'bandito') { const k = t.F.filter(q => q.gun).length; l.push(k ? `${k === 1 ? 'Uno ha' : `${k} hanno`} un'arma da fuoco${n.tier === 3 ? ', e portano giubbotti' : ''}.` : 'Niente armi da fuoco: coltelli e bastoni.', n.tier === 1 ? 'Magri, malmessi: davanti a uno armato scappano.' : 'Si muovono insieme, cercano roba. Meglio girare al largo.'); if (bandaDi(n)) { l.push(`Al braccio, il colore di una banda: ${bandaDi(n).n}.`); bandaNota(bandaDi(n)); } }
  else if (n?.type === 'civile') l.push(n.person ? `${whoIs(n.person)}. ${n.person.clues?.[0] || ''}` : 'Cammina svelto, guardandosi intorno.');
  else if (n?.type === 'cane') l.push(n.lost ? 'Ha il collare: smarrito, spaventato. Non attacca.' : (n.aggr ?? .2) > .5 ? 'Pelo dritto, fianchi scavati: ha fame ed è aggressivo.' : 'Annusa in giro, diffidente. Tieni le distanze.');
  else if (n?.type === 'branco') l.push('Un branco inselvatichito: non hanno paura dell\'uomo.');
  else if (n?.type === 'lupo') l.push(many ? 'Un branco: di notte cacciano, e corrono più di te.' : 'È solo. Di giorno di solito evita l\'uomo; col cibo giusto si può avvicinare.');
  else if (n?.type === 'orso') l.push('Cerca da mangiare. Non ti caccia, ma se lo sorprendi da vicino carica.');
  else if (DA_LONTANO[n?.type]) l.push(DA_LONTANO[n.type]);
  else if (n) l.push(n.type === 'cavallo' ? 'Senza padrone. Con fieno o mele puoi avvicinarlo.' : `${many ? 'Pascolano' : 'Pascola'} senza nessuno a badarci.`);
  if (n && t.F.some(q => q.state === 'chase')) l.push('Ti hanno visto!');
  if (t.b) {
    const b = t.b, o = tileAt(b.door[0], b.door[1], st.mods).o;
    l.push(!bino.hz.sees(...doorFront(b), 1.6) ? `L'ingresso è sull'altro lato (${{ top: 'nord', bottom: 'sud', left: 'ovest', right: 'est' }[b.facing] || 'da qui non si vede'}): da qui non lo vedi bene.` : !doorSeen(b) ? 'Troppo buio per distinguere la porta.' : o === O.DOOR_LOCKED ? 'Porta chiusa a chiave: c\'è il lucchetto.' : o === O.DOOR_BROKEN ? 'La porta è sfondata: ci è già passato qualcuno.' : o === O.DOOR_OPEN ? 'La porta è aperta.' : 'La porta non sembra chiusa a chiave.');
    if (b.kind !== 'casa_tua') l.push(t.lamp ? dayLight() < .5 ? 'Una candela dietro la finestra: ci vive qualcuno.' : 'Un filo di fumo dal camino: ci vive qualcuno.' : t.who.length ? 'Una tapparella si è mossa: chi c\'è non vuole farsi vedere.' : 'Nessun movimento alle finestre.');
  }
  return { t: t.n, l, col };
}
function binoNext(k) { // il prossimo che si muove, fra quelli che da qui si vedono
  const B = bino, V = B.T.filter(t => !t.b && t.see.length).sort((a, b) => Math.atan2(a.y - st.y, a.x - st.x) - Math.atan2(b.y - st.y, b.x - st.x));
  if (!V.length) return log('Da qui non vedi muoversi nessuno.', '#a79f90');
  const i = V.findIndex(t => t.id === (B.go || B.foc?.id)); B.go = V[(i < 0 ? 0 : i + k + V.length) % V.length].id; B.from = hoverMouse && [...hoverMouse];
}
function binoGoal() {
  const t = bino.foc, ok = t && (bino.read[t.id] || 0) >= BINO.read[0], p = ok ? t.see[0]?.x ? t.see[0] : t : bino;
  st.route = []; st.goal = { x: p.x, y: p.y, n: ok ? t.n : 'Punto visto col binocolo' }; save(); log(`Obiettivo: ${st.goal.n}, ${scoutWhere(p)}. Segui la freccia.`, '#e8d27a');
}
function renderBino(s, rox, roy, cps) {
  if (!bino) { // i pericoli visti da poco: una punta sul bordo, dove li hai visti l'ultima volta
    if (aim || isPocket(st.x) || !st.visti?.length) return;
    const put = [];
    for (const m of st.visti) { if (m.c !== 'danger' || m.home || st.t - m.t > 20 || cps.some(c => 'c' + c.id === m.id)) continue; const dx = m.x - st.x, dy = m.y - st.y, d = Math.hypot(dx, dy); if (d < 25 || d > 600) continue;
      const a = Math.atan2(dy, dx), R = Math.min(W, H) * .4, x = W / 2 + Math.cos(a) * Math.min(R, d * s), y = H / 2 + Math.sin(a) * Math.min(R, d * s), ago = Math.round(st.t - m.t), t = `${m.n} · ${Math.round(d / 10) * 10} m${ago ? ` · ${ago} min fa` : ''}`;
      ctx.save(); ctx.globalAlpha = 1 - .6 * (st.t - m.t) / 20; ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = MARK.danger[1]; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-7, -8); ctx.lineTo(-7, 8); ctx.closePath(); ctx.fill(); ctx.restore();
      if (put.some(q => Math.hypot(q[0] - x, q[1] - y) < 30)) continue; put.push([x, y]);
      ctx.font = '600 12px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(t, x, y + 22); ctx.fillStyle = '#ffb3a3'; ctx.fillText(t, x, y + 22); }
    return;
  }
  const B = bino; if (cv.style.cursor !== 'none' && !modalOpen) cv.style.cursor = 'none';
  if (B.hz) drawHidden(ctx, B.hz, W, H, s, rox, roy, 7);
  if (dayLight() >= .5) for (const rec of B.homes) { const b = rec.b, x = (b.x0 + b.x1 + 1) / 2 * s - rox, y = (b.y0 + b.y1 + 1) / 2 * s - roy; // il fumo dei camini
    for (let i = 0; i < 6; i++) { const q = (performance.now() / 4200 + i / 6) % 1; ctx.fillStyle = `rgba(205,205,200,${.34 * (1 - q)})`; ctx.beginPath(); ctx.arc(x + q * s * 2.6 + Math.sin(q * 7 + i) * s * .2, y - q * s * 2, s * (.2 + q * .8), 0, 6.283); ctx.fill(); } }
  const g = lenses(W, H), veil = 1 - binoClear(); if (veil > .05) { ctx.fillStyle = dayLight() > .5 ? `rgba(196,200,204,${Math.min(.92, veil * Math.min(1.2, B.d / (BINO.range * binoClear())))})` : `rgba(40,44,48,${veil * .8})`; ctx.fillRect(0, 0, W, H); } // nebbia e pioggia
  const marks = [], hints = [], dots = [];
  for (const t of B.T) { if (!t.see.length) continue; const p = t.b ? t : t.cp || t.see[0], x = p.x * s - rox, y = p.y * s - roy, r = B.read[t.id] || 0, known = r >= BINO.read[0], col = t.b ? '#d8d2c4' : known ? MARK[t.c][1] : '#efe7d6';
    if (t.b) { if (t === B.foc) marks.push({ x, y, r: t.r * s, col, p: Math.min(1, r / BINO.read[1]), sel: true }); continue; }
    dots.push({ a: Math.atan2(p.y - st.y, p.x - st.x), d: Math.hypot(p.x - st.x, p.y - st.y), col });
    if (inLens(g, x, y)) marks.push({ x, y, r: Math.max(12, s * (t.cp ? 3.5 : t.see.length > 1 ? 1.8 : 1)), col, n: known ? t.n : '?', p: Math.min(1, r / BINO.read[1]), sel: t === B.foc });
    else if (Math.abs(Math.atan2(Math.sin(Math.atan2(p.y - st.y, p.x - st.x) - B.a), Math.cos(Math.atan2(p.y - st.y, p.x - st.x) - B.a))) < .7) hints.push({ a: Math.atan2(y - g.cy, x - g.cx), col }); }
  drawBino(ctx, { W, H, k: Math.min(1, (performance.now() - B.t0) / 260), marks, hints, dots, info: B.foc && binoInfo(B.foc), dist: Math.round(B.d), dir: dirOf(B.x - st.x, B.y - st.y), mag: Math.round(8 * B.z), ang: B.a, range: BINO.range });
}
// ================= COMBATTIMENTO A TURNI =================
// Quando un nemico ti arriva addosso (o lo attacchi tu) il tempo si ferma: si combatte a turni nel pannello dedicato.
let combat = null;
// i predoni cambiano coi giorni: sbandati disperati, poi bande, poi gruppi organizzati e armati
const banditTier = d => d < 3 ? 0 : d < CROLLO ? 1 : 2; // il terzo livello, i razziatori organizzati, sta nei territori delle bande (tierAt)
const BANDIT_TIER = {
  1: { size: [1, 2], gun: .04, ov: { n: 'Sbandato', p: 'sbandati', hp: 42, run: 4.9, sight: 10, flee: .5, dmg: [3, 9], cb: { hit: .5, dodge: .05, armor: 0 } } },
  2: { size: [2, 3], gun: .25, ov: { n: 'Predone', p: 'predoni', hp: 60, flee: .3 } },
  3: { size: [3, 5], gun: .55, rifle: .25, ov: { n: 'Razziatore', p: 'razziatori', hp: 78, run: 5.9, sight: 15, flee: .15, dmg: [8, 16], cb: { hit: .68, dodge: .14, armor: .2 } } },
};
const ndef = n => { const d = n.ov ? { ...NPC_DEF[n.type], ...n.ov } : NPC_DEF[n.type]; return n.zoppo ? { ...d, run: d.run * ZOPPO } : d; };
const CB_SPEC = { // statistiche di combattimento di persone e animali
  agente: { reach: 1.5, dmg: [8, 14], hit: .6, dodge: .06, armor: .3, gun: [12, 22, 14, .55] },
  bandito: { reach: 1.5, dmg: [6, 14], hit: .62, dodge: .1, armor: .05 },
  civile: { reach: 1.5, dmg: [4, 9], hit: .5, dodge: .08, armor: 0 },
  cane: { reach: 1.4, hit: .66, dodge: .16, armor: 0 }, branco: { reach: 1.4, hit: .68, dodge: .16, armor: 0 },
  lupo: { reach: 1.5, hit: .72, dodge: .2, armor: 0 }, orso: { reach: 1.9, hit: .76, dodge: .03, armor: .3 },
};
const cbSpec = n => { const b = CB_SPEC[n.type] || { reach: 1.4, hit: .5, dodge: .1, armor: 0 }; return { ...b, ...(n.ov?.cb || {}), dmg: n.ov?.dmg || ndef(n).dmg || b.dmg || [4, 8], gun: n.gun || b.gun, ...(n.held > 0 ? { dodge: 0 } : {}) }; };
const isCombatant = n => n && n.hp > 0 && n.lost !== true && !n.person?.child && n.state !== 'friend' && !ndef(n).dom && (CB_SPEC[n.type] || !ndef(n).animal);
// armi: la mischia usa l'arma in mano, a distanza servono munizioni
const meleeOf = id => WEAPONS.find(([w, , , a]) => w === id && !a);
const rangedOf = id => WEAPONS.find(([w, , , a]) => w === id && a && w !== 'tomahawk');
function wielded() { if (st.wield && st.wield !== 'pugni' && !has(st.wield)) st.wield = null; if (!st.wield) { const b = WEAPONS.find(([w, , , a]) => has(w) && (!a || (has(a) && w !== 'tomahawk'))); st.wield = b ? b[0] : 'pugni'; } return st.wield; }
function myWeapons() { const out = ['pugni']; for (const [w] of WEAPONS) if (has(w) && !out.includes(w)) out.push(w); return out; }
function wInfo(id) {
  const r = rangedOf(id), m = meleeOf(id);
  if (r) return { id, n: ITEMS[id].n, ranged: true, dmg: r[1], reach: r[2] + scopeM(id), acc: (scoped(id) ? .1 : 0) + manoAcc(id), mods: [scoped(id) && 'ottica', hushed(id) && 'moderatore'].filter(Boolean), ammo: r[3], left: st.inv[r[3]] || 0, melee: m ? m[1] : 10 };
  if (m) return { id, n: ITEMS[id].n, ranged: false, dmg: m[1], reach: m[2] };
  return { id: 'pugni', n: 'Pugni', ranged: false, dmg: 6, reach: 1.4 };
}
// ---------- il compagno (cane, lupo o orso) nel combattimento ----------
// Tre ordini, che non costano il turno: difendimi, attacca un bersaglio, stai indietro. Chi viene attaccato da lui
// spesso se la prende con lui invece che con te. Può essere ferito e morire; sotto un quarto della salute si tira indietro.
const PET_CB = { // hit: probabilità che morda a segno, block: che si metta in mezzo quando ti difende
  cane: { hit: .6, dmg: [6, 12], block: .3, verb: 'morde', what: 'i denti' },
  lupo: { hit: .8, dmg: [10, 19], block: .55, verb: 'azzanna', what: 'i denti' },
  orso: { hit: .85, dmg: [18, 32], block: .65, verb: 'colpisce', what: 'una zampata' },
};
const PET_ORDER = { guard: 'ti difende', attack: 'attacca', stay: 'sta indietro' };
const petSpec = () => { const n = combat.pet.n, b = PET_CB[n.type] || PET_CB.cane, L = petLvl(), F = petForza(), k = (1 + .15 * L) * (1 + F); return { ...b, hit: Math.min(.98, b.hit + .03 * L + .1 * F), block: Math.min(.9, b.block + .05 * L + .1 * F), dmg: b.dmg.map(v => Math.round(v * k)), run: ndef(n).run * .7 }; };
const petObey = () => Math.min(1, .7 + .06 * petLvl()); // senza addestramento non sempre attacca a comando
const petUp = () => combat?.pet && combat.pet.n.hp > 0 ? combat.pet : null;
const petFar = f => Math.abs(f.cd - (combat.pet.on && !combat.pet.on.gone ? combat.pet.on.cd : combat.pet.at));
function petOrder(o) {
  const P = petUp(); if (!P || combat.busy || (P.hurt && o !== 'stay')) return;
  if (o === 'attack') { const t = combat.target; if (!t || t.gone || (P.order === 'attack' && P.target === t)) return; P.target = t; cbLog(`«${P.name}, attacca!» Gli indichi ${ndef(t).n.toLowerCase()}.`, '#8fc7e8'); }
  else { if (P.order === o) return; P.target = P.on = null; P.at = 1; cbLog(o === 'guard' ? `Richiami ${P.name} al tuo fianco: ti difende.` : `«${P.name}, indietro!» Si allontana dallo scontro.`, '#8fc7e8'); }
  P.order = o; renderCombat();
}
function petTurn() {
  const P = petUp(); if (!P || P.order === 'stay' || st.hp <= 0) return;
  const S = petSpec(), near = l => l.sort((a, b) => a.cd - b.cd)[0]; let t = null;
  if (P.on?.gone) { P.at = P.on.cd; P.on = null; }
  if (P.order === 'attack') {
    if (!P.target || P.target.gone) P.target = near(live().filter(f => f.type !== 'agente' || combat.provoked));
    t = P.target; if (!t) return;
    if (P.on !== t && Math.random() > petObey()) return cbLog(`${P.name} ringhia ma resta vicino a te: non ha capito l'ordine.`);
    if (t.type === 'agente') combat.provoked = true;
    const d = petFar(t);
    if (d > S.run + 1.5) { P.at = (P.on ? P.on.cd : P.at) + Math.sign(t.cd - P.at) * S.run; P.on = null; return cbLog(`${P.name} corre verso ${ndef(t).n.toLowerCase()}.`, '#8fc7e8'); }
    P.on = t; P.at = t.cd;
  } else { // in guardia: morde chi ti arriva vicino. Contro gli agenti ringhia soltanto, finché non si combatte davvero
    t = near(live().filter(f => f.cd <= 3 && (f.type !== 'agente' || combat.provoked))); if (!t) return;
  }
  P.n.swingT = performance.now();
  if (Math.random() < S.hit) cbDamage(t, S.dmg[0] + Math.random() * (S.dmg[1] - S.dmg[0]), S.what, `${P.name} ${S.verb}`);
  else cbLog(`${P.name} si avventa su ${ndef(t).n.toLowerCase()}, ma non lo prende.`);
}
function petHit(f, dmg, msg) {
  const P = combat.pet, n = P.n, a = CB_SPEC[n.type]?.armor || 0; dmg = Math.max(1, Math.round(dmg * (1 - a) * DF().dmg));
  n.hp = Math.max(0, n.hp - dmg); if (st.dog) st.dog.hp = n.hp; combat.fx.pet = { t: performance.now(), dmg };
  cbLog(`${msg} −${dmg}`, '#e8a03a');
  if (n.hp <= 0) { cbLog(`${P.name} è morto difendendoti.`, '#d04a3a'); log(`${P.name} è morto difendendoti.`, '#d04a3a'); if (st.dog) addio(st, st.dog.name, `${st.dog.name} è morto per difendere me.`, luogo()); st.dog = null; P.on = P.target = null; }
  else if (n.hp < n.max * .25 && !P.hurt) { P.hurt = true; P.order = 'stay'; P.on = P.target = null; P.at = 1; cbLog(`${P.name} guaisce e si trascina indietro: è troppo ferito per combattere.`, '#d04a3a'); }
}
// il nemico se la prende col compagno che lo sta attaccando: true se il suo turno finisce lì
function foeOnPet(f, D, sp) {
  const P = petUp(); if (!P || P.on !== f || Math.random() > .75) return false;
  const g = sp.gun && Math.random() < .5 ? sp.gun : null, d = g || sp.dmg; f.swingT = performance.now(); if (g) noise(45, 'Uno sparo');
  const preso = Math.random() < Math.max(.05, (g ? g[3] : sp.hit) - petDodge(P.n)); foeSfx(f, g, preso);
  if (preso) { if (f.type === 'orso') f.hits = (f.hits || 0) + 1; petHit(f, d[0] + Math.random() * (d[1] - d[0]), g ? `${D.n} spara a ${P.name}!` : `${D.n} colpisce ${P.name}!`); }
  else cbLog(g ? `${D.n} spara a ${P.name} e lo manca.` : `${D.n} si difende da ${P.name}, che schiva.`);
  return true;
}
const fearDistMul = () => 1;
function meleeChance(f) { return Math.max(.05, Math.min(.95, .72 + .04 * skl('mischia') - cbSpec(f).dodge - (st.stam < 20 ? .15 : 0) - (f.burn ? -.08 : 0))); }
function rangedChance(f, reach, firearm, acc = 0) { return Math.max(.05, Math.min(.95, .78 + acc + .04 * skl('tiro') - cbSpec(f).dodge - Math.max(0, f.cd / reach - .5) * .4 - (firearm && f.cd < 1.6 ? .15 : 0))); }
function foeChance(f) { const sp = cbSpec(f); return Math.max(.05, Math.min(.95, sp.hit * (combat?.defend ? .55 : 1) * (st.hidden ? .8 : 1) * (combat?.smoke ? .5 : 1))); }
function fleeChance() {
  const live = combat.foes.filter(f => f.hp > 0 && !(f.held > 0)); if (!live.length) return .98; // chi è in trappola non ti insegue
  const fast = Math.max(0, ...live.map(f => ndef(f).run));
  const my = st.horse ? 11.5 : RUN * Math.sqrt(loadSlow());
  let p = .45 + (my - fast) * .12;
  if (combat.lati && live.length > 1) p -= .15; if (live.some(f => f.cd <= 1.6)) p -= .25; if (live.every(f => f.cd > 6)) p += .2; if (st.stam < 20) p -= .2; if (combat.smoke) p += .4;
  return Math.max(.05, Math.min(.92, p));
}
// chi ha un'arma da fuoco si decide la prima volta che serve
function armFoe(n) {
  if (n.type === 'bandito' && n.gun === undefined) { const T = BANDIT_TIER[n.tier || 2]; n.gun = Math.random() < T.gun ? (Math.random() < (T.rifle || 0) ? [14, 26, 14, .55] : [10, 18, 10, .5]) : null; }
  if (n.type === 'civile' && n.gun === undefined) n.gun = n.person?.gun ? (n.person.kind === 'diffidente' || n.person.kind === 'militare' ? [14, 26, 14, .55] : [10, 18, 10, .5]) : null;
}
function startCombat(trigger, who) {
  if (combat || view !== 'local' || st.hp <= 0) return;
  if (st.su) return who === 'player' ? suMira(trigger) : undefined;
  endPesca(true); path = null; action = null; keys = {}; st.hidden = false; aim = null; endBino();
  const grp = npcs.filter(n => isCombatant(n) && (n === trigger || n.group === trigger.group && !ceduto(n) && isPocket(n.x) === isPocket(st.x) || (n.state === 'chase' && Math.hypot(n.x - st.x, n.y - st.y) < 14)));
  if (who === 'player' && trigger.banda) bandaOffesa(trigger.banda);
  if (trigger.state === 'resa') { st.rep = (st.rep || 0) - 1; log('Si era arreso. La voce girerà.', '#d04a3a'); }
  const lati = grp.filter(n => n.fianco && Math.hypot(n.x - st.x, n.y - st.y) < 7).length;
  for (const n of grp) { n.cd = Math.max(1, Math.round(Math.hypot(n.x - st.x, n.y - st.y) * 2) / 2); n.burn = 0; n.blind = 0; armFoe(n); n.state = 'chase'; }
  const pn = npcs.find(m => m.state === 'friend' && m.hp > 0 && !m.tied && Math.hypot(m.x - st.x, m.y - st.y) < 12); // legato non può difenderti
  const hurt = pn && pn.hp < pn.max * .25, pet = pn ? { n: pn, name: st.dog?.name || 'Il cane', order: hurt ? 'stay' : 'guard', hurt, target: null, on: null, at: 1 } : null;
  combat = { foes: grp, target: trigger, round: 1, log: [], defend: false, busy: false, pet, provoked: who === 'player' || grp.some(n => n.shotAt), fx: {}, lati: who !== 'player' && lati > 0, prove: 0 };
  const D = ndef(trigger);
  cbLog(who === 'player' ? `Affronti ${D.n.toLowerCase()}${grp.length > 1 ? ` e altri ${grp.length - 1}` : ''}. Hai l'iniziativa.` : `${D.n} ${trigger.cd > 4 ? `è a ${fmtM(trigger.cd)} e ti punta l'arma` : 'ti è addosso'}!${grp.length > 1 ? ` Sono ${grp.length}.` : ''}`, who === 'player' ? '#e8d27a' : '#d04a3a');
  if (combat.lati) cbLog('Ti hanno preso ai lati: scappare sarà più difficile.', '#d04a3a');
  if (pet) cbLog(hurt ? `${pet.name} è con te, ma è troppo ferito per combattere.` : `${pet.name} si mette davanti a te e ringhia.`, '#8fc7e8');
  sting('danger'); musicUpdate({ danger: 1 });
  show('combat', true);
  if (who !== 'player') { combat.busy = true; renderCombat(); setTimeout(() => { enemyTurn(true); }, 650); }
  else renderCombat();
}
function cbLog(msg, col) { combat.log.push([msg, col]); if (combat.log.length > 60) combat.log.shift(); }
const live = () => combat.foes.filter(f => f.hp > 0 && !f.gone);
function cbDamage(f, dmg, what, kind) {
  const sp = cbSpec(f); dmg = Math.round(dmg * (1 - sp.armor));
  combat.fx[f.id] = { t: performance.now(), dmg };
  const before = f.hp; hitNpc(f, dmg, what, kind);
  if (f.hp <= 0) { f.gone = 'dead'; cbLog(`${ndef(f).n}: ${ndef(f).animal ? 'morto' : 'a terra'} (−${Math.round(before)}).`, '#8fb36a'); }
  else cbLog(`${kind || 'Colpisci'} ${ndef(f).n.toLowerCase()} con ${what}: −${dmg}.`, '#e8d27a');
}
function cbAct(a, arg) {
  if (!combat || combat.busy) return;
  const t = combat.target && combat.target.hp > 0 && !combat.target.gone ? combat.target : live()[0];
  if (!t && !['equip', 'heal', 'flee'].includes(a)) return;
  combat.defend = false;
  const w = wInfo(wielded());
  if (a === 'equip') { st.wield = arg; cbLog(`Impugni: ${wInfo(arg).n}.`); }
  else if (a === 'melee') {
    const mw = w.ranged ? { n: 'il calcio dell\'arma', dmg: w.melee || 10, reach: 1.5 } : w;
    if (t.cd > mw.reach) return;
    train('mischia', 2); swingT = performance.now(); combat.provoked = true;
    const preso = Math.random() < meleeChance(t); sfxMelee(w.ranged ? 'calcio' : w.id, preso, dove(t.x, t.y));
    if (preso) { const crit = Math.random() < .12 + .02 * skl('mischia'); cbDamage(t, mw.dmg * (.85 + Math.random() * .3) * (1 + .1 * skl('mischia')) * (crit ? 1.6 : 1), (w.ranged ? mw.n : w.id === 'pugni' ? 'i pugni' : ITEMS[w.id].n.toLowerCase()), crit ? 'Colpo pieno! Colpisci' : 'Colpisci'); }
    else cbLog(`${ndef(t).n} schiva il colpo.`);
  } else if (a === 'shoot') {
    if (!w.ranged || !w.left || t.cd > w.reach) return;
    add(w.ammo, -1); train('tiro', 2); trainMano(w.id, 2); flashT = QUIET.has(w.id) ? 0 : performance.now(); combat.provoked = true;
    if (!QUIET.has(w.id)) noise(shotNoise(w.id), 'Lo sparo');
    const preso = Math.random() < rangedChance(t, w.reach, !QUIET.has(w.id), w.acc); sfxShot(w.id, hushed(w.id), {}, { left: st.inv[w.ammo] || 0 });
    if (preso && QUIET.has(w.id)) sfxImpact(w.id, 'corpo', dove(t.x, t.y, .06 + t.cd * .009));
    const rotto = QUIET.has(w.id) ? tiroSu(t, w.ammo, preso) : ''; // prima del danno: il corpo e la sua roba vengono dopo
    if (preso) cbDamage(t, w.dmg * (.85 + Math.random() * .3), ITEMS[w.id].n.toLowerCase(), QUIET.has(w.id) ? 'Centri' : 'Colpisci');
    else cbLog(`${ITEMS[w.id].n}: mancato.`);
    if (rotto) cbLog(rotto);
  } else if (a === 'tomahawk') {
    const reach = 7 + (skl('tiro') >= 3 ? 2 : 0); if (!has('tomahawk') || t.cd > reach || t.cd < 2) return;
    add('tomahawk', -1); train('tiro', 2); trainMano('tomahawk', 2); combat.provoked = true;
    const preso = Math.random() < rangedChance(t, reach, false, manoAcc('tomahawk')); sfxShot('tomahawk'); if (preso) sfxImpact('tomahawk', 'corpo', dove(t.x, t.y, .13 + t.cd * .009)); tiroSu(t, 'tomahawk', preso);
    if (preso) cbDamage(t, 34 * (.85 + Math.random() * .3), 'il tomahawk', 'Il tomahawk colpisce'); else cbLog('Il tomahawk vola oltre e si pianta a terra.');
  } else if (BOMB[a]) {
    const reach = BOMB[a].range, area = a === 'molotov' ? 2.5 : BOMB[a].area, minD = BOMB[a].min;
    if (!has(a) || t.cd > reach || t.cd < minD) return;
    add(a, -1); train('tiro', 2); combat.provoked = true; flashT = performance.now(); bombFx = { x: t.x, y: t.y, t: performance.now(), k: a, area }; sfxBomb(a, dove(t.x, t.y));
    noise(a === 'molotov' ? 40 : 150, a === 'molotov' ? 'Il fuoco e le urla' : 'L\'esplosione');
    const miss = Math.random() > rangedChance(t, reach, false) + .15;
    cbLog(a === 'molotov' ? (miss ? 'La bottiglia si frantuma un po\' più in là: le fiamme lambiscono appena.' : 'La bottiglia esplode in una vampata!') : (miss ? `${a === 'carica' ? 'La carica' : 'La bomba'} rotola lontano prima di esplodere.` : 'Un boato. Schegge e terra ovunque!'), '#e8d27a');
    for (const f of live()) { const dd = Math.abs(f.cd - t.cd) + (f === t ? 0 : 1); if (dd > area) continue;
      const k = (miss ? .4 : 1) * (1 - dd / area * .5); cbDamage(f, (a === 'molotov' ? 30 : BOMB[a].dmg) * k * (1 + (a === 'carica' && skl('chimica') >= 5 ? .3 : 0)), a === 'molotov' ? 'il fuoco' : 'l\'esplosione', 'Investi');
      if (f.hp > 0 && a === 'molotov') f.burn = skl('chimica') >= 1 ? 5 : 3; if (f.hp > 0 && ndef(f).animal) { f.gone = 'fled'; f.state = 'flee'; f.calm = 60; cbLog(`${ndef(f).n} fugge terrorizzato dal fuoco.`, '#8fb36a'); } }
  } else if (a === 'fumogeno') {
    if (!has('fumogeno')) return;
    add('fumogeno', -1); sfxTool('fumogeno'); combat.smoke = 4; smoke = { x: st.x, y: st.y, t: performance.now() }; cbLog('Il fumogeno sibila e la scena sparisce nel grigio. È il momento di sparire anche tu.', '#8fb36a');
  } else if (a === 'spray') {
    if (!has('spray') || t.cd > 3) return;
    add('spray', -1); sfxTool('spray'); combat.provoked = true;
    if (Math.random() < .85) { t.blind = 2; cbLog(`Lo spray prende ${ndef(t).n.toLowerCase()} in pieno: per due turni non ci vede.`, '#8fb36a'); } else cbLog('Lo spruzzo si perde nel vento.');
  } else if (a === 'defend') { combat.defend = true; cbLog('Ti metti in guardia: pronto a parare e a rispondere.'); }
  else if (a === 'closer') { t.cd = Math.max(1, t.cd - 3); for (const f of live()) if (f !== t) f.cd = Math.max(1, f.cd - 1.5); cbLog(`Ti avvicini: ${ndef(t).n.toLowerCase()} a ${fmtM(t.cd)}.`); }
  else if (a === 'back') { for (const f of live()) f.cd += 3; st.stam = Math.max(0, st.stam - 6); cbLog('Arretri, cercando spazio.'); }
  else if (a === 'heal') {
    const k = ['kit_medico', 'bende', 'antidolorifici'].find(x => has(x)); if (!k) return;
    add(k, -1); st.hp = Math.min(100, st.hp + ITEMS[k].heal * (1 + .1 * skl('soccorso'))); if (k !== 'antidolorifici') st.bleed = 0; train('soccorso', 2);
    cbLog(`Usi ${ITEMS[k].n.toLowerCase()}: +${Math.round(ITEMS[k].heal)} salute${k !== 'antidolorifici' ? ', emorragia fermata' : ''}.`, '#8fb36a');
  } else if (a === 'meat') {
    const k = ['carne', 'carne_cotta', 'carne_essiccata'].find(x => has(x)); if (!k) return; add(k, -1);
    const pack = live().filter(f => ndef(f).animal && f.type !== 'orso');
    if (Math.random() < (pack.some(f => f.type === 'lupo') ? .5 : .75)) { for (const f of pack) { f.gone = 'left'; f.state = 'leave'; f.calm = 300; } cbLog('Lanci la carne lontano: si azzuffano per mangiarla e ti lasciano perdere.', '#8fb36a'); }
    else cbLog('Lanci la carne, ma non la degnano di uno sguardo.');
  } else if (a === 'pay') {
    const food = Object.keys(st.inv).filter(k => ['cibo', 'acqua'].includes(ITEMS[k]?.cat)); let n = 0;
    for (const k of food) { const q = Math.ceil(st.inv[k] / 2); add(k, -q); n += q; }
    if (Math.random() < .85 && n) { for (const f of live()) if (uomo(f)) { f.gone = 'left'; setVia(f, 1); } cbLog(`Consegni metà delle provviste (${n} pezzi). Se ne vanno ridendo.`, '#e8d27a'); }
    else cbLog(n ? 'Prendono le provviste... e restano. Non basta.' : 'Non hai niente da dargli.', '#d04a3a');
  } else if (a === 'surrender') { const s = live().find(f => f.type === 'agente'); endCombat('captured'); return capture(s); }
  else if (a === 'intima') {
    const L2 = live().filter(uomo), ok = Math.random() < intimaP(); combat.prove++;
    if (ok) { cbLog('«Giù le armi! Adesso!» Si guardano. È finita.', '#8fb36a'); L2.sort((x, y) => x.cd - y.cd).forEach((f, i) => cede(f, i === 0 || Math.random() < .4)); }
    else cbLog('«Giù le armi!» Non si muovono.', '#d04a3a');
  }
  else if (a === 'flee') {
    if (Math.random() < fleeChance()) { st.stam = Math.max(0, st.stam - 25); return endCombat('fled'); }
    cbLog('Provi a scappare, ma ti tagliano la strada!', '#d04a3a');
  }
  combat.busy = true; renderCombat();
  if (!live().length) return setTimeout(() => endCombat('won'), 500);
  setTimeout(() => enemyTurn(false), 550);
}
const intimaP = () => { const L2 = live().filter(uomo); return L2.length ? intimazione(pauraDi(L2[0], L2), combat.prove) : 0; };
function cede(f, resa) { // uno di loro molla: si arrende o scappa
  if (resa) { f.gone = 'resa'; setResa(f); cbLog(`${ndef(f).n} lascia cadere l'arma e alza le mani: «Basta! Mi arrendo!»`, '#8fb36a'); }
  else { f.gone = 'fled'; setVia(f); cbLog(`${ndef(f).n} si guarda intorno, capisce che si mette male e scappa.`, '#8fb36a'); }
}
// i nemici agiscono tutti insieme: i loro colpi si sentono uno dopo l'altro
let foeT = 0;
const foeSfx = (f, gun, hit) => { if (!gun && ndef(f).animal) return; const d = dove(f.x, f.y, foeT); foeT += .28 + Math.random() * .1; if (gun) sfxShot(fuocoDi(f), false, d); else sfxMelee(f.type === 'agente' ? 'manganello' : 'pugni', hit, d); };
const fmtM = d => `${String(Math.round(d * 2) / 2).replace('.', ',')} m`;
function enemyTurn(opening) {
  if (!combat) return; foeT = 0;
  if (!opening) petTurn(); // il compagno agisce subito dopo di te
  for (const f of live()) {
    const D = ndef(f), sp = cbSpec(f);
    if (f.held > 0 && (f.held -= 5) <= 0) { f.held = 0; cbLog(`${D.n} si libera dalla trappola!`, '#d04a3a'); }
    if (f.burn) { f.burn--; cbDamage(f, 8, 'le fiamme', 'Brucia:'); if (f.hp <= 0) continue; if (Math.random() < .5) { cbLog(`${D.n} si rotola a terra per spegnere le fiamme.`, '#ffb070'); continue; } }
    if (f.blind) { f.blind--; cbLog(`${D.n} tossisce e barcolla, accecato dallo spray.`, '#8fb36a'); continue; }
    if (!opening && uomo(f)) { const L2 = live().filter(uomo); if (Math.random() < cedimento(pauraDi(f, L2), f.hp / f.max)) { cede(f, f.held > 0 || f.cd < 3 && Math.random() < .5 || isPocket(f.x) && !viaRoute(f)); continue; } }
    if (D.flee && f.hp < f.max * D.flee && !(f.held > 0)) { f.gone = 'fled'; uomo(f) ? setVia(f) : f.state = 'flee'; cbLog(`${D.n} è ferito e scappa.`, '#8fb36a'); continue; }
    if (f.type === 'orso' && (f.hits || 0) >= 1 + (f.id % 2)) { f.gone = 'left'; f.state = 'leave'; cbLog('L\'orso sbuffa, si gira e se ne va: non era te che cercava.', '#e8d27a'); continue; }
    if (foeOnPet(f, D, sp)) continue;
    if (f.held > 0 && f.cd > sp.reach && !(sp.gun && f.cd <= sp.gun[2] && (f.type !== 'agente' || combat.provoked))) { cbLog(`${D.n} si dibatte nella trappola: non può raggiungerti.`, '#8fb36a'); continue; }
    // carabinieri e polizia: vogliono fermarti, sparano solo se li hai attaccati
    if (f.type === 'agente' && !combat.provoked) {
      if (f.cd > sp.reach) { f.cd = Math.max(1, f.cd - D.run * .7); cbLog(`${ndef(f).n} avanza: «Fermo! Mani in vista!» (${fmtM(f.cd)})`, '#e8d27a'); continue; }
      if (Math.random() < (combat.defend ? .3 : .5)) { cbLog(`${ndef(f).n}: ti blocca il braccio dietro la schiena.`, '#d04a3a'); renderCombat(); setTimeout(() => { endCombat('captured'); capture(f); }, 700); return; }
      cbLog(`${ndef(f).n}: prova ad afferrarti, ma ti divincoli.`); continue;
    }
    if (f.cd > sp.reach) {
      if (sp.gun && f.cd <= sp.gun[2] && (f.type === 'agente' || Math.random() < .6)) { // spara
        noise(45, 'Uno sparo'); foeSfx(f, true);
        if (Math.random() < sp.gun[3] * (combat.defend ? .7 : 1) * (combat.smoke ? .5 : 1)) { const dmg = (sp.gun[0] + Math.random() * (sp.gun[1] - sp.gun[0])) * (1 - armor()) * DF().dmg; st.hp = Math.max(0, st.hp - dmg); combat.fx.me = { t: performance.now(), dmg: Math.round(dmg) }; cbLog(`${D.n} spara: ti prende! −${Math.round(dmg)}`, '#d04a3a'); if (Math.random() < .35) { st.bleed = (st.bleed || 0) + 1; cbLog('Sanguini.', '#d04a3a'); } }
        else cbLog(`${D.n} spara e ti manca di poco.`);
        continue;
      }
      if (sp.gun && uomo(f) && f.cd <= sp.gun[2] && f.cd > 3) { cbLog(`${D.n} resta al riparo e ti tiene sotto tiro.`, '#e8d27a'); continue; } // chi ha un'arma da fuoco non ti corre incontro
      if (f.held > 0) { cbLog(`${D.n} si dibatte nella trappola: non può raggiungerti.`, '#8fb36a'); continue; }
      const step = D.run * .7; f.cd = Math.max(1, f.cd - step);
      if (D.animal && f.cd <= sp.reach && Math.random() < .5) cbLog(`${D.n} ti si avventa contro!`, '#d04a3a');
      else { cbLog(`${D.n} si avvicina (${fmtM(f.cd)}).`); continue; }
    }
    // attacco
    f.swingT = performance.now();
    const preso = Math.random() < foeChance(f); foeSfx(f, false, preso);
    if (preso) {
      const P = petUp();
      if (P?.order === 'guard' && Math.random() < petSpec().block) { if (f.type === 'orso') f.hits = (f.hits || 0) + 1; petHit(f, sp.dmg[0] + Math.random() * (sp.dmg[1] - sp.dmg[0]), `${P.name} si mette in mezzo e prende il colpo al posto tuo!`); continue; }
      let dmg = (sp.dmg[0] + Math.random() * (sp.dmg[1] - sp.dmg[0])) * (1 - armor() * (D.animal ? .6 : 1)) * (combat.defend ? .5 : 1) * DF().dmg;
      st.hp = Math.max(0, st.hp - dmg); combat.fx.me = { t: performance.now(), dmg: Math.round(dmg) }; if (f.type === 'orso') f.hits = (f.hits || 0) + 1;
      cbLog({ cane: 'Il cane ti azzanna il braccio!', branco: 'Un morso alla gamba!', lupo: 'Il lupo ti azzanna e strattona!', orso: 'Una zampata ti scaraventa a terra!', agente: 'L\'agente ti colpisce col manganello!', bandito: `${D.n} ti colpisce!`, civile: 'Ti colpisce!' }[f.type] + ` −${Math.round(dmg)}`, '#d04a3a');
      if (D.animal && Math.random() < (f.type === 'orso' ? .6 : .15)) { st.bleed = (st.bleed || 0) + 1; cbLog('Sanguini: ti servono bende.', '#d04a3a'); }
      if (f.type === 'bandito' && Math.random() < .2) { const pool = Object.keys(st.inv).filter(k => !['biglietto', 'telefono'].includes(k)); if (pool.length) { const it = pool[Math.random() * pool.length | 0], q = Math.max(1, Math.ceil(st.inv[it] / 2)); add(it, -q); cbLog(`Ti strappa di mano: ${ITEMS[it].n}${q > 1 ? ' ×' + q : ''}.`, '#d04a3a'); } }
      if (st.hp <= 0) st.cause = { cane: 'un cane affamato', branco: 'un branco di cani inselvatichiti', lupo: 'i lupi', orso: 'un orso', agente: 'una pattuglia', bandito: 'una banda di predoni', civile: 'qualcuno che non voleva visite' }[f.type];
    } else if (combat.defend && meleeOf(wielded()) && Math.random() < .35 + .05 * skl('mischia')) { cbLog(`Pari e rispondi!`, '#8fb36a'); sfxMelee(wielded(), true, dove(f.x, f.y, foeT)); foeT += .3; cbDamage(f, wInfo(wielded()).dmg * .7, ITEMS[wielded()]?.n.toLowerCase() || 'i pugni', 'Contrattacchi:'); }
    else cbLog(`${D.n} ti manca.`);
    if (st.hp <= 0) break;
  }
  if (st.hp <= 0) { endCombat('dead'); return die(); }
  combat.defend = false; if (combat.smoke) combat.smoke--; combat.round++; combat.busy = false;
  if (!live().length) return setTimeout(() => endCombat('won'), 400);
  if (!combat.target || combat.target.hp <= 0 || combat.target.gone) combat.target = live()[0];
  renderCombat();
}
function endCombat(how) {
  if (!combat) return;
  const c = combat; combat = null; show('combat', false); musicUpdate({ danger: 0 });
  if (c.pet?.n.hp > 0 && st.dog) { st.dog.hp = c.pet.n.hp; if (c.pet.n.hp < c.pet.n.max * .5 && how !== 'dead') log(`${c.pet.name} è ferito: clic destro su di lui per curarlo.`, '#e8a03a'); }
  // scappare o arrendersi subito non è uno scontro
  if (c.pet && (how === 'won' || c.round > 1 && (how === 'fled' || how === 'captured' && c.provoked))) { c.pet.n.lotta = c.foes[0].group; petCresce(c.pet.n); }
  for (const f of c.foes) { delete f.cd; if (f.gone === 'fled') uomo(f) ? setVia(f) : f.state = 'flee'; if (uomo(f) && !f.gone) { const M = menteDi(f); M.piano = 'attacca'; M.sig = ''; } }
  if (how === 'won') { log(c.foes.some(f => f.gone === 'dead') ? 'Lo scontro è finito. Respiri, ti tremano le mani.' : c.foes.some(f => f.gone === 'resa') ? 'Si sono arresi. Clic destro su chi ha le mani alzate per decidere cosa farne.' : 'Se ne sono andati. Lo scontro è finito.', '#8fb36a'); train('resistenza', 2);
    const q = tiriDaPrendere()[0]; if (q && q.d < 40) log('Quello che hai tirato è a terra, segnato in giallo: passaci accanto e lo riprendi.', '#8fb36a'); }
  if (how === 'fled') {
    const n = c.foes.filter(f => f.hp > 0).sort((a, b) => Math.hypot(a.x - st.x, a.y - st.y) - Math.hypot(b.x - st.x, b.y - st.y))[0];
    const a = n ? Math.atan2(st.y - n.y, st.x - n.x) : st.dir;
    for (let d = 9; d > 2; d--) { const x = st.x + Math.cos(a) * d, y = st.y + Math.sin(a) * d; if (!collide(x, y)) { st.x = x; st.y = y; break; } }
    for (const f of c.foes) if (f.hp > 0) { f.lost = 3; f.cd2 = 0; f.lx = st.x; f.ly = st.y; }
    log('Scappi a perdifiato senza voltarti.', '#e8d27a');
  }
  save();
}
function renderCombat() {
  if (!combat) return;
  const w = wInfo(wielded()), t = combat.target, L = live(), busy = combat.busy;
  const bar = (v, m, col) => `<span class="cbar"><i style="width:${Math.max(0, Math.min(100, v / m * 100))}%;background:${col}"></i></span>`;
  const pct = p => Math.round(p * 100) + '%';
  const ammoOk = w.ranged && w.left > 0, tomR = 7 + (skl('tiro') >= 3 ? 2 : 0);
  const mw = w.ranged ? { reach: 1.5, dmg: w.melee || 10 } : w;
  const soldier = L.some(f => f.type === 'agente'), bandit = L.some(uomo), beast = L.some(f => ndef(f).animal && f.type !== 'orso');
  const meat = ['carne', 'carne_cotta', 'carne_essiccata'].some(x => has(x)), med = ['kit_medico', 'bende', 'antidolorifici'].find(x => has(x));
  const A = [
    ['melee', `Attacca ${w.ranged ? 'col calcio' : 'in mischia'}`, t && t.cd <= mw.reach ? `${pct(meleeChance(t))} · ${Math.round(mw.dmg * .85 * (1 + .1 * skl('mischia')))}–${Math.round(mw.dmg * 1.15 * (1 + .1 * skl('mischia')))} danni` : `serve stare a ${fmtM(mw.reach)}`, t && t.cd <= mw.reach],
    ['shoot', w.ranged ? (QUIET.has(w.id) ? 'Scocca' : 'Spara') : 'Spara', w.ranged ? (ammoOk ? (t && t.cd <= w.reach ? `${pct(rangedChance(t, w.reach, !QUIET.has(w.id), w.acc))} · ${w.dmg} danni · ${w.left} colpi` : `portata ${fmtM(w.reach)}`) : 'niente munizioni') : 'impugna un\'arma a distanza', w.ranged && ammoOk && t && t.cd <= w.reach],
    ['tomahawk', 'Lancia un tomahawk', has('tomahawk') ? (t && t.cd >= 2 && t.cd <= tomR ? `${pct(rangedChance(t, tomR, false, manoAcc('tomahawk')))} · 34 danni · ne hai ${st.inv.tomahawk}` : 'da 2 a ' + tomR + ' m') : 'non ne hai', has('tomahawk') && t && t.cd >= 2 && t.cd <= tomR],
    ['molotov', 'Lancia una molotov', has('molotov') ? (t && t.cd >= 2.5 && t.cd <= 8 ? `fuoco ad area · ${st.inv.molotov}` : 'da 2,5 a 8 m') : 'non ne hai', has('molotov') && t && t.cd >= 2.5 && t.cd <= 8],
    ['carica', 'Lancia una carica', has('carica') ? (t && t.cd >= 4 && t.cd <= 6 ? `esplosione · ${st.inv.carica}` : 'da 4 a 6 m') : 'non ne hai', has('carica') && t && t.cd >= 4 && t.cd <= 6],
    ['defend', 'Difenditi', 'dimezzi i danni, puoi contrattaccare', true],
    ['closer', 'Avvicinati', '3 m verso il bersaglio', t && t.cd > 1],
    ['back', 'Arretra', '3 m indietro, costa fiato', true],
    ['heal', 'Curati', med ? ITEMS[med].n : 'niente bende né kit', !!med],
    ['flee', 'Fuggi', `${pct(fleeChance())} di riuscita`, true],
  ];
  if (has('granata')) A.push(['granata', 'Lancia una bomba a mano', t && t.cd >= 5 && t.cd <= 12 ? `esplosione · ne hai ${st.inv.granata}` : 'da 5 a 12 m', t && t.cd >= 5 && t.cd <= 12]);
  if (has('fumogeno')) A.push(['fumogeno', 'Lancia un fumogeno', `fuga più facile per 3 turni, ti colpiscono meno · ne hai ${st.inv.fumogeno}`, true]);
  if (has('spray')) A.push(['spray', 'Usa lo spray al peperoncino', t && t.cd <= 3 ? `85% · acceca per due turni · ne hai ${st.inv.spray}` : 'fino a 3 m', t && t.cd <= 3]);
  if (soldier) A.push(['surrender', 'Arrenditi', 'ti arrestano: perdi armi e metà delle provviste', true]);
  if (bandit) A.push(['intima', 'Intima la resa', `${pct(intimaP())} · dipende da armi, compagno e quanti sono`, true]);
  if (bandit) A.push(['pay', 'Consegna le provviste', 'metà del cibo e dell\'acqua, se ne vanno', true]);
  if (beast) A.push(['meat', 'Getta della carne', meat ? 'per distrarre cani e lupi' : 'non hai carne', meat]);
  const now = performance.now(), hitFx = id => combat.fx[id] && now - combat.fx[id].t < 900 ? `<b class="cdmg">−${combat.fx[id].dmg}</b>` : '';
  const shake = id => combat.fx[id] && now - combat.fx[id].t < 450 ? ' hit' : '';
  const foeCard = f => {
    const D = ndef(f), sp = cbSpec(f), sel = f === t, tags = [];
    if (f.burn && !f.gone) tags.push('<em class="t-fire">in fiamme</em>'); if (f.blind && !f.gone) tags.push('<em>accecato</em>'); if (f.gone === 'fled') tags.push('<em>fuggito</em>'); if (f.gone === 'resa') tags.push('<em>si è arreso</em>'); if (f.gone === 'left') tags.push('<em>se ne va</em>'); if (f.gone === 'dead') tags.push('<em class="t-dead">' + (D.animal ? 'morto' : 'a terra') + '</em>');
    if (sp.gun && f.type !== 'agente') tags.push('<em class="t-gun">armato di pistola</em>'); if (f.type === 'agente') tags.push(combat.provoked ? '<em class="t-gun">spara</em>' : '<em>vuole arrestarti</em>');
    if (f.held > 0) tags.push('<em>in trappola</em>'); if (bandaDi(f)) tags.push(`<em>${esc(bandaDi(f).n)}</em>`);
    if (!f.gone && (uomo(f) ? cedimento(pauraDi(f, L.filter(uomo)), f.hp / f.max) > .25 : D.flee && f.hp < f.max * (D.flee + .15))) tags.push('<em>esita</em>');
    return `<button class="cfoe${sel ? ' sel' : ''}${f.gone ? ' out' : ''}${shake(f.id)}" data-foe="${f.id}" ${f.gone ? 'disabled' : ''}>
      <canvas class="cport" data-port="${f.id}" width="120" height="120"></canvas>${hitFx(f.id)}
      <h4>${D.n}</h4>${bar(f.hp, f.max, '#c9524a')}<div class="cnum">${Math.max(0, Math.round(f.hp))} / ${f.max}</div>
      <dl><dt>Distanza</dt><dd>${fmtM(f.cd)}</dd><dt>Portata</dt><dd>${fmtM(sp.reach)}${sp.gun ? ' · fuoco ' + sp.gun[2] + ' m' : ''}</dd>
      <dt>Danno</dt><dd>${sp.dmg[0]}–${sp.dmg[1]}${sp.gun ? ' · arma ' + sp.gun[0] + '–' + sp.gun[1] : ''}</dd><dt>Ti colpisce</dt><dd>${pct(foeChance(f))}</dd>
      <dt>Lo colpisci</dt><dd>${pct(w.ranged && ammoOk ? rangedChance(f, w.reach, !QUIET.has(w.id), w.acc) : meleeChance(f))}</dd><dt>Corsa</dt><dd>${(D.run * .7).toFixed(1).replace('.', ',')} m/turno</dd>
      <dt>Corazza</dt><dd>${pct(sp.armor)}</dd><dt>Schiva</dt><dd>${pct(sp.dodge)}</dd></dl><div class="ctags">${tags.join('')}</div></button>`;
  };
  const petCard = () => {
    const P = combat.pet; if (!P) return '';
    const n = P.n, S = petSpec(), C = CB_SPEC[n.type] || {}, dead = n.hp <= 0, tn = t && !t.gone ? ndef(t).n.toLowerCase() : '', on = P.on && !P.on.gone, same = P.order === 'attack' && P.target === t;
    const B = [['guard', 'A', 'Difendimi', `${pct(S.block)} di prendere il colpo per te`, !P.hurt], ['attack', 'S', `Attacca${tn ? ' ' + tn : ''}`, same ? 'è il suo bersaglio' : `${pct(petObey())} che obbedisca · lo tiene impegnato`, !P.hurt && tn], ['stay', 'D', 'Stai indietro', 'non combatte e non rischia', true]];
    const what = dead ? 'morto' : P.hurt ? 'troppo ferito per combattere' : P.order === 'attack' && P.target && !P.target.gone ? `${on ? 'addosso a' : 'attacca'}: ${ndef(P.target).n.toLowerCase()}` : PET_ORDER[P.order];
    return `<section class="cpet${dead ? ' out' : ''}${shake('pet')}"><div class="cpid"><canvas class="cport" data-port="pet" width="120" height="120"></canvas>${hitFx('pet')}</div>
      <div class="cpinfo"><h4>${esc(P.name)} <small>${NPC_DEF[n.type].n.split(' ')[0]} al tuo fianco</small></h4>${bar(n.hp, n.max, '#8fb36a')}<div class="cnum">${Math.max(0, Math.round(n.hp))} / ${n.max}</div>
      <dl><dt>Danno</dt><dd>${S.dmg[0]}–${S.dmg[1]}</dd><dt>Colpisce</dt><dd>${pct(S.hit)}</dd><dt>Corazza</dt><dd>${pct(C.armor || 0)}</dd><dt>Schiva</dt><dd>${pct(petDodge(n))}</dd><dt>Corsa</dt><dd>${S.run.toFixed(1).replace('.', ',')} m/turno</dd><dt>Addestramento</dt><dd>${petLvl()}/5</dd>${st.dog ? `<dt>Forza</dt><dd>${forzaTxt(st.dog)}</dd><dt>Scontri</dt><dd>${st.dog.scontri || 0}</dd>` : ''}</dl><div class="ctags"><em class="${dead || P.hurt ? 't-dead' : 't-pet'}">${what}</em></div></div>
      <div class="cpord"><p class="k">Ordini (non costano il turno)</p>${B.map(([o, key, l, d, ok]) => `<button class="cord${P.order === o && (o !== 'attack' || same) ? ' on' : ''}" data-ord="${o}" ${!ok || busy || dead ? 'disabled' : ''}><kbd>${key}</kbd>${l}<small>${d}</small></button>`).join('')}</div></section>`;
  };
  const weapons = myWeapons().map(id => { const i = wInfo(id); return `<button class="cw${id === w.id ? ' on' : ''}" data-w="${id}" ${busy ? 'disabled' : ''}>${i.n}<small>${i.dmg} danni · ${fmtM(i.reach)}${i.ranged ? ' · ' + i.left + ' colpi' : ''}</small></button>`; }).join('');
  $('combat').innerHTML = `<div class="cbox"><header><h3>Combattimento</h3><span class="k">Turno ${combat.round} · ${dayLight() < .5 ? 'notte' : 'giorno'} · ${busy ? 'tocca a loro…' : 'tocca a te'}</span></header>
    <div class="cgrid"><section class="cme${shake('me')}"><canvas class="cport" data-port="me" width="120" height="120"></canvas>${hitFx('me')}<h4>Tu</h4>
      <div class="crow">Salute ${bar(st.hp, 100, '#8fb36a')}<b>${Math.round(st.hp)}</b></div><div class="crow">Fiato ${bar(st.stam ?? 100, maxStam(), '#6fa3c9')}<b>${Math.round(st.stam ?? 100)}</b></div>
      <dl><dt>Arma in mano</dt><dd>${w.n}</dd><dt>Danno</dt><dd>${w.dmg}${w.ranged ? ' (mischia ' + mw.dmg + ')' : ''}</dd><dt>Portata</dt><dd>${fmtM(w.reach)}</dd>${w.ranged ? `<dt>Munizioni</dt><dd>${w.left}</dd>` : ''}
      <dt>Corazza</dt><dd>${pct(armor())}</dd><dt>Mischia</dt><dd>liv. ${Math.max(0, skl('mischia'))}</dd><dt>Tiro</dt><dd>liv. ${Math.max(0, skl('tiro'))}</dd><dt>Carico</dt><dd>${weight().toFixed(1).replace('.', ',')} kg</dd>
      ${st.bleed ? '<dt>Emorragia</dt><dd class="bad">sì</dd>' : ''}</dl>
      <p class="k">Cambia arma (costa il turno)</p><div class="cws">${weapons}</div></section>
      <div class="cmid">${petCard()}<section class="cfoes">${combat.foes.map(foeCard).join('')}</section></div>
      <section class="clog">${combat.log.slice(-14).map(([m, c]) => `<p${c ? ` style="color:${c}"` : ''}>${esc(m)}</p>`).join('')}</section></div>
    <div class="cacts">${A.map(([k, l, d, ok], i) => `<button class="cact" data-a="${k}" ${!ok || busy ? 'disabled' : ''}>${i < 10 ? `<kbd>${(i + 1) % 10}</kbd>` : ''}${l}<small>${d}</small></button>`).join('')}</div></div>`;
  const box = $('combat');
  box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => cbAct(b.dataset.a));
  box.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { if (b.dataset.w !== wielded()) cbAct('equip', b.dataset.w); });
  box.querySelectorAll('[data-foe]').forEach(b => b.onclick = () => { combat.target = combat.foes.find(f => String(f.id) === b.dataset.foe); renderCombat(); });
  box.querySelectorAll('[data-port]').forEach(cv => { const c = cv.getContext('2d'); c.clearRect(0, 0, 120, 120); const id = cv.dataset.port;
    if (id === 'me') { const bw = bestWeapon(true); drawCharacter(c, 60, 62, 64, Math.PI / 2, playerLook(lookInv(), w.id === 'pugni' ? null : w.id, false), { swing: now - swingT < 250 ? 1 : 0 }); }
    else { const f = id === 'pet' ? combat.pet.n : combat.foes.find(x => String(x.id) === id); if (f) drawNpcPortrait(c, f, 60, 62, f.type === 'orso' ? 36 : ndef(f).animal ? 52 : 64, f.swingT && now - f.swingT < 300 ? 1 : 0); } });
  box.querySelectorAll('[data-ord]').forEach(b => b.onclick = () => petOrder(b.dataset.ord));
  box.querySelector('.clog').scrollTop = 1e9;
  if (Object.values(combat.fx).some(x => now - x.t < 950)) { clearTimeout(renderCombat.tm); renderCombat.tm = setTimeout(renderCombat, 480); }
}
function combatKey(k) {
  if (!combat || combat.busy) return;
  const btns = [...$('combat').querySelectorAll('.cact')], i = k === '0' ? 9 : +k - 1;
  if (/^[0-9]$/.test(k) && btns[i] && !btns[i].disabled) btns[i].click();
  if (k === 'a' || k === 's' || k === 'd') petOrder({ a: 'guard', s: 'attack', d: 'stay' }[k]);
  if (k === 'tab' || k === 'arrowright' || k === 'arrowleft') { const L = live(); if (L.length) { const j = (L.indexOf(combat.target) + (k === 'arrowleft' ? L.length - 1 : 1)) % L.length; combat.target = L[j]; renderCombat(); } }
}

function capture(n) {
  st.captures = (st.captures || 0) + 1;
  aim = null; endBino(); clearNpcs(); cpById.forEach(c => { c.spawned = false; }); keys = {}; path = null; action = null;
  if (st.horse) { const c = st.cargoHorse && !st.cargoHorse.tied ? st.cargoHorse : null; log(`Ti hanno preso anche ${st.horse.name}${c ? ` e ${c.name}, con tutto il carico` : ''}.`, '#d04a3a'); for (const h of [st.horse, c]) if (h) addio(st, h.name, `Mi hanno preso ${h.name}.`, luogo()); st.horse = null; if (c) st.cargoHorse = null; }
  if (st.captures >= 3) { st.cause = 'il centro di raccolta: alla terza volta che ti hanno fermato ti hanno messo su un pullman diretto lontano, e di te non si è saputo più niente'; st.hp = 0; return die(); }
  const lost = [];
  for (const k of Object.keys(st.inv)) {
    const it = ITEMS[k];
    if (it.cat === 'difesa') { lost.push(it.n); delete st.inv[k]; }
    else if (['cibo', 'acqua', 'medicina'].includes(it.cat) && st.inv[k] > 1) { const q = Math.floor(st.inv[k] / 2); add(k, -q); lost.push(`${q} ${it.n.toLowerCase()}`); }
  }
  const pathEnv = () => ({ b: null, heat: 12, destr: 0, rate: radBaseAt(...km()) * decay(hoursSinceBlast()) * 0.3 });
  passTime(14 * 60, 0.4, pathEnv);
  const a = Math.random() * 6.283;
  const [sx, sy] = findSpot(Math.round(gx() + Math.cos(a) * 300), Math.round(gy() + Math.sin(a) * 300));
  st.x = sx + 0.5; st.y = sy + 0.5; st.graceUntil = st.t + 180;
  save();
  if (st.hp <= 0) return die();
  openModal('Fermato', `<p>Ti spingono contro la fiancata dell'auto di servizio e ti ammanettano. Un furgone, la palestra del paese trasformata in centro di identificazione, piena di gente seduta per terra, il generatore che ronza.</p>
    <p>Ti interrogano per ore. Nome, indirizzo, dove stavi andando. Ti prendono ${esc(lost.length ? lost.join(', ') : 'quel poco che avevi')}.</p>
    <p>Prima dell'alba un appuntato con la barba di tre giorni ti apre la porta della caserma. A bassa voce: <em>«Le famiglie le portano ai centri di raccolta, su verso le valli. Io non ti ho detto niente. E non farti fermare ancora: alla terza volta ti mettono sul pullman per il centro di raccolta, e da lì non esci.»</em></p>
    <p class="need">Fermi: ${st.captures} di 3.</p>`);
  log('Sei libero, ma lontano da dove ti hanno preso.', '#e8d27a');
}

// ================= MOUSE: percorso e azioni =================
let path = null, pathRun = false, action = null, dest = null, hoverTile = null, hoverNpc = null, lastView = null, repathT = 0, walkPhase = 0, swingT = 0, flashT = 0;
// A* su caselle, 8 direzioni senza tagliare gli angoli. goalAdj: basta arrivare accanto al bersaglio
function findPath(sx, sy, gx, gy, goalAdj, thru, free) { // free: dove passa, se a camminare non sei tu; thru: un tipo di ostacolo che chi cerca la strada conta di sfondare
  const LIM = 90, W2 = LIM * 2 + 1, bx = Math.round((sx + gx) / 2) - LIM, by = Math.round((sy + gy) / 2) - LIM;
  if (Math.abs(gx - sx) > LIM * 1.8 || Math.abs(gy - sy) > LIM * 1.8) return null;
  const id = (x, y) => (y - by) * W2 + (x - bx), inB = (x, y) => x >= bx && y >= by && x < bx + W2 && y < by + W2;
  const g = new Float64Array(W2 * W2).fill(Infinity), from = new Int32Array(W2 * W2).fill(-1), closed = new Uint8Array(W2 * W2);
  const wcache = new Map(), ok = (x, y) => { const k = id(x, y); let v = wcache.get(k); if (v === undefined) { v = free ? free(x, y) : passable(x, y) || tileAt(x, y, st.mods).o === O.DOOR || (!!thru && tileAt(x, y, st.mods).o === thru); wcache.set(k, v); } return v; };
  const isGoal = (x, y) => goalAdj ? (Math.abs(x - gx) + Math.abs(y - gy) === 1 || (Math.abs(x - gx) === 1 && Math.abs(y - gy) === 1 && !ok(gx, gy))) : x === gx && y === gy;
  const hfn = (x, y) => { const dx = Math.abs(x - gx), dy = Math.abs(y - gy); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  const heap = []; const push = (f, k) => { heap.push([f, k]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (; ;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const s0 = id(sx, sy), pk = puddleK(), wetCost = st.boat ? 0 : st.horse ? 2 : 5; g[s0] = 0; push(hfn(sx, sy), s0);
  const traps = !thru && Object.entries(st.structs).some(([, v]) => TRAPS[v.id]); // le tue trappole le conosci: ci giri attorno. Chi ti insegue no
  let n = 0;
  while (heap.length && n < W2 * W2) {
    const [, k] = pop(); if (closed[k]) continue; closed[k] = 1; n++;
    const x = k % W2 + bx, y = (k / W2 | 0) + by;
    if (isGoal(x, y) || (!goalAdj && x === gx && y === gy)) { const out = []; let c = k; while (c !== s0) { out.push([c % W2 + bx, (c / W2 | 0) + by]); c = from[c]; } return out.reverse(); }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (!inB(nx, ny) || !ok(nx, ny)) continue;
      if (dx && dy && (!ok(x + dx, y) || !ok(x, y + dy))) continue;
      const nk = id(nx, ny); if (closed[nk]) continue; const ng = g[k] + (dx && dy ? 1.414 : 1) + (pk && puddleAt(nx, ny, pk) ? 8 : 0) + (tileAt(nx, ny, st.mods).g === G.WATER ? wetCost : 0) + (traps && trapOn(nx, ny) ? 25 : 0); // gira attorno alle pozzanghere radioattive e, se c'è un ponte vicino, non entra in acqua
      if (ng < g[nk]) { g[nk] = ng; from[nk] = k; push(ng + hfn(nx, ny), nk); }
    }
  }
  return null;
}
function screenToTile(mx, my) { if (!lastView) return null; return [(mx / lastView.k + lastView.ox) / lastView.s, (my / lastView.k + lastView.oy) / lastView.s]; }
function npcAtPoint(wx, wy) { return npcs.filter(n => n.hp > 0 && Math.hypot(n.x - wx, n.y - wy) < 0.9).sort((a, b) => Math.hypot(a.x - wx, a.y - wy) - Math.hypot(b.x - wx, b.y - wy))[0] || null; }
function tileLabel(tx, ty) {
  const t = tileAt(tx, ty, st.mods), k = tx + ',' + ty;
  { const n = tiriAt(k); if (n) return `${tiroGiu(k, st.tiri[k]) ? 'A terra' : fixedName(t.o) || 'Bersaglio'}: riprendi ${tiriTxt(n)}`; }
  if (t.o === O.CAR) return carAt(tx, ty, st.mods)?.type === 'militare' ? 'Camion militare' : 'Auto abbandonata';
  { const n = bargeName(tx, ty) || isolaName(tx, ty); if (n) return n[0].toUpperCase() + n.slice(1); if (st.below && t.o === O.USCITA) return 'Scala per il ponte'; }
  { const b = boatAt(tx + .5, ty + .5); if (isBarge(b)) return bargeN(b); if (b) return boatN(b) + (b.lock ? ' (incatenata)' : ''); }
  { const vh = vehAtTile(tx, ty); if (vh) return vehName(vh) + (vh.ecu === 0 ? ' (morta)' : ''); }
  if (t.o === O.BAG) return 'Roba a terra';
  if (t.o === O.USCITA) return 'Uscita';
  if (t.o === O.SBARRATA) return `Porta barricata (tiene al ${barrPct(barrAt(tx, ty))}%)`;
  { const b = outerAt(tx, ty); if (b) { const d = tileAt(b.door[0], b.door[1], st.mods).o; return `${b.n}: ${st.knownLocked?.[b.door[0] + ',' + b.door[1]] && d === O.DOOR_LOCKED ? 'porta chiusa a chiave' : 'entra'}`; } }
  if (isDoor(t.o)) return t.o === O.DOOR_OPEN ? 'Porta aperta' : t.o === O.DOOR_BROKEN ? 'Porta sfondata' : st.knownLocked?.[k] ? 'Porta chiusa a chiave' : 'Porta chiusa';
  if (t.o >= O.STRUCT) { const id = STRUCT_IDS[t.o - O.STRUCT]; return STRUCTS[id].n + (TRAPS[id] ? ` (${trapTxt(structAt(tx, ty), id)})` : ''); }
  if (CONTAINER_LOOT[t.o]) { const name = containerInfo(t.o, placeKind(tx, ty))[1]; return name + (st.cont[k] && !Object.keys(st.cont[k]).length ? ' (vuoto)' : ''); }
  if ([O.TREE, O.DEADTREE, O.BUSH, O.RUBBLE, O.ROCK, O.BED, O.PUMP, O.WC, O.HAY, O.STOVE, O.TROUGH, O.TENDONE, O.SACCHI].includes(t.o)) return t.o === O.TREE && grande(tx, ty) ? alberoN(tx, ty) : OBJ_NAME[t.o];
  { const q = !isPocket(tx) && chiomaA(tx + .5, ty + .5); if (q) return alberoN(...q); }
  if (t.g === G.WATER) return 'Acqua (contaminata)';
  if ((has('pala') || has('zappa')) && !t.o && [G.GRASS, G.FIELD, G.DIRT].includes(t.g)) return 'Terreno (scava)';
  return null;
}
function startPath(tx, ty, adj, run) {
  if (run && st.sneak) { st.sneak = false; st.hidden = false; }
  const p = findPath(Math.floor(st.x), Math.floor(st.y), tx, ty, adj);
  if (!p) { path = null; return false; }
  path = p; pathRun = run; return true;
}
function faceTile(tx, ty) { st.dir = Math.atan2(ty + 0.5 - st.y, tx + 0.5 - st.x); }
// oltre una staccionata, una balla di fieno o un tavolo ci arrivi allungando il braccio: niente giri lunghi
const LOW = new Set([O.TROUGH, O.FENCE, O.HAY, O.SACCHI, O.TABLE, O.COUNTER, O.BANCALE, O.PEW, O.SOFA, O.BED, O.ALTAR, O.STOVE, O.CASSA, O.CAFFE, O.LAVELLO, O.TV, O.PIANTA, O.CARRELLO]);
function reachOver(tx, ty) {
  const px = Math.floor(st.x), py = Math.floor(st.y), dx = tx - px, dy = ty - py;
  if (Math.max(Math.abs(dx), Math.abs(dy)) !== 2 || Math.min(Math.abs(dx), Math.abs(dy)) > 1) return false;
  const to = tileAt(tx, ty, st.mods).o; if (to === O.WALL || to === O.WINDOW || isDoor(to)) return false;
  const mids = [[px + Math.sign(dx), py + Math.sign(dy)]]; if (Math.abs(dx) === 1) mids.push([tx, py + Math.sign(dy)]); if (Math.abs(dy) === 1) mids.push([px + Math.sign(dx), ty]);
  return mids.some(([x, y]) => LOW.has(tileAt(x, y, st.mods).o));
}
function adjacentTo(tx, ty) { const px = Math.floor(st.x), py = Math.floor(st.y); return Math.max(Math.abs(px - tx), Math.abs(py - ty)) <= 1 && !(px === tx && py === ty); }
function bestWeapon(withAmmoOnly) {
  { const w = wielded(); if (w !== 'pugni') { const e = WEAPONS.find(x => x[0] === w && (!x[3] || x[3] === 'tomahawk' || has(x[3]) || !withAmmoOnly)); if (e) return [e[0], e[3]]; } }
  for (const [w, , , ammo] of WEAPONS) if (has(w) && (!ammo || has(ammo) || !withAmmoOnly)) return [w, ammo];
  return null;
}
function onLeftClick(mx, my, run) {
  const p = screenToTile(mx, my); if (!p) return;
  if (st.drive) { const v = driving(); if (!v?.on) return log(VEH[v?.type]?.trailer ? 'Qui dentro non si guida. E per uscire.' : 'Il motore è spento: avvialo dal pannello del mezzo (clic destro).'); st.driveTo = p; dest = { x: Math.floor(p[0]), y: Math.floor(p[1]), t: performance.now() }; return; }
  let tx = Math.floor(p[0]), ty = Math.floor(p[1]);
  action = null;
  if (st.su) { dest = { x: tx, y: ty, t: performance.now() }; if (suOk(tx, ty)) startPath(tx, ty, false, false); else log('Sei sull\'albero: per scendere premi E.'); return; }
  if (place?.r.struct === 'casetta') { const q = grandeVicino(p[0], p[1], CHIOMA); if (q) [tx, ty] = q; }
  if (st.boat && !place) { dest = { x: tx, y: ty, t: performance.now() }; return boatTo(tx, ty, run); }
  if (place) { action = { type: 'place', tx, ty }; if (adjacentTo(tx, ty)) return doAction(); if (!startPath(tx, ty, true, run)) log('Non riesco ad arrivarci.'); return; }
  dest = { x: tx, y: ty, t: performance.now() };
  if (goToDoor(tx, ty, run)) return;
  const adj = !passable(tx, ty);
  if (!startPath(tx, ty, adj, run)) log('Non riesco ad arrivarci.');
}
function onRightClick(mx, my, run) {
  const p = screenToTile(mx, my); if (!p) return;
  if (st.drive) { const v = driving(); const o = [...vlive.values()].find(o => o !== v && vehHas(o, p[0], p[1], .3)); return vehPanel(o && VEH[o.type].trailer && hitchNear(v, o) ? o : v); }
  const n = npcAtPoint(p[0], p[1]);
  if (st.su) return n && !sopra(miaCasa(), p[0], p[1]) ? n.state === 'friend' ? dogPanel(n) : n.type === 'civile' && !n.hostile ? log('Da quassù non riuscite a parlarvi: scendi.') : suMira(n) : casettaPanel(miaCasa().x, miaCasa().y);
  if (n) {
    if (n.state === 'resa') return resaPanel(n);
    if (n.held > 0 && !n.person?.child && vicinoPreso(n)) return presoPanel(n);
    if (n.state === 'tratta' && lineOfSight(st.x, st.y, n.x, n.y, st.mods)) return trattaPanel(n);
    if (n.state === 'friend') return dogPanel(n);
    if (n.lead || n.type === 'cavallo' && st.parkedHorse && n.hname === st.parkedHorse.name) return horsePanel(n);
    if ((n.type === 'cane' || n.type === 'civile' || NPC_DEF[n.type].dom && !NPC_DEF[n.type].wild || tameable(n)) && n.state !== 'chase') { action = { type: 'feed', n }; path = null; repathT = 0; return; }
    action = { type: 'npc', n }; path = null; repathT = 0; return;
  }
  { const b = boatAt(p[0], p[1]); if (b && (b.id === st.boat || !st.boat || isBarge(b))) return b.id === st.boat ? boatPanel(b) : goToBoat(b, run); }
  if (st.boat) { const tx = Math.floor(p[0]), ty = Math.floor(p[1]); // dalla barca: quello che è a portata di mano lo prendi, per il resto approdi e ci vai
    dest = { x: tx, y: ty, t: performance.now() };
    if (adjacentTo(tx, ty) && tileLabel(tx, ty)) { faceTile(tx, ty); return interact([tx, ty]); }
    return boatTo(tx, ty, run, () => { const l = tileLabel(tx, ty); if (l) { action = { type: 'tile', tx, ty }; if (!startPath(tx, ty, true, run)) action = null; } else startPath(tx, ty, !passable(tx, ty), run); }); }
  { const x = Math.floor(p[0]), y = Math.floor(p[1]), k = x + ',' + y; if (tiriAt(k)) return goTiri({ k, x, y, d: Math.hypot(x + .5 - st.x, y + .5 - st.y) }); } // anche sotto un corpo
  const bd = bodyAt(p[0], p[1]);
  if (bd) { if (Math.hypot(bd.x - st.x, bd.y - st.y) < 1.8) return bodyPanel(bd); action = { type: 'body', b: bd }; if (!startPath(Math.floor(bd.x), Math.floor(bd.y), true, run)) { action = null; log('Non riesco ad arrivarci.'); } return; }
  let tx = Math.floor(p[0]), ty = Math.floor(p[1]);
  if (goToDoor(tx, ty, run)) return;
  { const q = !isPocket(tx) && chiomaA(p[0], p[1]); if (q && tileLabel(tx, ty) === alberoN(...q)) [tx, ty] = q; } // clic sulla chioma o sulla piattaforma: vale il tronco
  if (!tileLabel(tx, ty)) { if (tx === Math.floor(st.x) && ty === Math.floor(st.y)) return; return log('Non c\'è niente da fare lì.'); }
  dest = { x: tx, y: ty, t: performance.now() };
  action = { type: 'tile', tx, ty };
  if (adjacentTo(tx, ty) || reachOver(tx, ty) || (tx === Math.floor(st.x) && ty === Math.floor(st.y)) || (tileAt(tx, ty, st.mods).g === G.WATER && nearWater())) return doAction();
  if (!startPath(tx, ty, true, run)) { action = null; log('Non riesco ad arrivarci.'); }
}
function doAction() {
  const a = action; if (!a) return;
  if (a.type === 'boat') { action = null; path = null; return boatPanel(a.b); }
  if (a.type === 'sbarca') { action = null; path = null; const sp = landing(a.tx + .5, a.ty + .5); if (!sp || !leaveBoat(sp)) return; if (a.then) return a.then(); if (!goToDoor(a.tx, a.ty, a.run)) startPath(a.tx, a.ty, !passable(a.tx, a.ty), a.run); return; }
  if (a.type === 'body') { action = null; path = null; return bodyPanel(a.b); }
  if (a.type === 'door') { action = null; path = null; faceTile(...a.d); return interact(a.d); }
  if (a.type === 'tile' || a.type === 'place') {
    action = null; path = null; faceTile(a.tx, a.ty);
    if (a.type === 'place') return placeStruct(a.tx, a.ty);
    return interact([a.tx, a.ty]);
  }
}
// segue il percorso e le azioni in corso; ritorna true se si sta muovendo
function followPath(dt) {
  if (action && action.type === 'feed') {
    const n = action.n;
    if (n.hp <= 0 || !npcs.includes(n) || n.state === 'chase') { action = n.state === 'chase' ? { type: 'npc', n } : null; return false; }
    if (Math.hypot(n.x - st.x, n.y - st.y) < (n.type === 'civile' ? 6 : TAME[n.type] ? 7 : n.type === 'mucca' || n.type === 'cavallo' ? 3 : 2.6) && (n.type !== 'civile' || lineOfSight(st.x, st.y, n.x, n.y, st.mods))) { path = null; action = null; st.dir = Math.atan2(n.y - st.y, n.x - st.x); n.type === 'civile' ? (n.person.child ? log(`${whoIs(n.person)} si nasconde dietro un adulto e non ti parla.`) : personPanel(n.person, n, n.bldKey ? st.people?.[n.bldKey] : null)) : n.type === 'cane' ? dogPanel(n) : TAME[n.type] ? tamePanel(n) : animalPanel(n); return false; }
    repathT -= dt;
    if (repathT <= 0) { repathT = 0.5; if (!startPath(Math.floor(n.x), Math.floor(n.y), true, false)) { action = null; return false; } }
  }
  if (action && action.type === 'npc') {
    const n = action.n;
    if (n.hp <= 0 || !npcs.includes(n)) { action = null; path = null; return false; }
    const d = Math.hypot(n.x - st.x, n.y - st.y), w = bestWeapon(true);
    const range = w && w[1] ? WEAPONS.find(x => x[0] === w[0])[2] + scopeM(w[0]) : 1.4;
    if (d > FIGHT_M && d <= range && canSee(n)) { action = null; path = null; startAim(n); return false; } // a tiro: prendi la mira
    if (d <= Math.min(range, FIGHT_M) && lineOfSight(st.x, st.y, n.x, n.y, st.mods)) { path = null; st.dir = Math.atan2(n.y - st.y, n.x - st.x); attack(n); return false; }
    repathT -= dt;
    if (repathT <= 0) { repathT = 0.4; if (!startPath(Math.floor(n.x), Math.floor(n.y), true, true)) { action = null; return false; } }
  }
  if (!path || !path.length) {
    if (action && action.type !== 'npc') doAction();
    return false;
  }
  const [nx, ny] = path[0], tx = nx + 0.5, ty = ny + 0.5;
  const nt = tileAt(nx, ny, st.mods).o;
  if (nt === O.DOOR) setTile(nx, ny, null, O.DOOR_OPEN); // apre le porte lungo il percorso
  else if (nt === O.DOOR_LOCKED) { path = null; st.knownLocked = st.knownLocked || {}; st.knownLocked[nx + ',' + ny] = 1; log('Questa porta è chiusa a chiave. Clic destro per scassinarla o sfondarla.'); return false; }
  const dx = tx - st.x, dy = ty - st.y, d = Math.hypot(dx, dy);
  const g = tileAt(Math.floor(st.x), Math.floor(st.y), st.mods).g;
  const sp = playerSpeed(g, pathRun || keys.shift);
  if (d < 0.08 || d <= sp * dt) { st.x = tx; st.y = ty; path.shift(); walkPhase += d / 1.3; if (!path.length && action && action.type !== 'npc') doAction(); return true; }
  st.dir = Math.atan2(dy, dx);
  const mx = st.x + dx / d * sp * dt, my = st.y + dy / d * sp * dt;
  if (!collide(mx, my)) { st.x = mx; st.y = my; } else if (!collide(mx, st.y)) st.x = mx; else if (!collide(st.x, my)) st.y = my; else { path = null; return false; }
  walkPhase += sp * dt / 1.3;
  return true;
}

// ================= IL RIFUGIO SULL'ALBERO =================
// st.casette["x,y" del tronco] = { x, y, lv: misura, up: migliorie, box: baule, until: la stufa, last: l'acqua raccolta }.
// st.su: la chiave di quello in cui sei. Lassù cammini solo sulla piattaforma, e chi sta a terra non ti può toccare.
const casettaA = (x, y) => st.casette?.[x + ',' + y];
const miaCasa = () => st.su ? st.casette?.[st.su] || null : null;
const suOk = (tx, ty) => { const h = miaCasa(); return !!h && sopra(h, tx + .5, ty + .5) && !(tx === h.x && ty === h.y); };
const alberoN = (x, y) => casettaA(x, y) ? 'Rifugio sull\'albero' : 'Grande albero';
function grandeVicino(x, y, r) { // il tronco di albero grande più vicino, entro r metri
  let best = null, bd = r; if (isPocket(x)) return null;
  for (let b = Math.floor(y - r); b <= y + r; b++) for (let a = Math.floor(x - r); a <= x + r; a++) { const d = Math.hypot(a + .5 - x, b + .5 - y); if (d < bd && alberoGrande(a, b, st.mods)) { bd = d; best = [a, b]; } }
  return best;
}
function chiomaA(x, y) { for (const h of Object.values(st.casette || {})) if (sopra(h, x, y)) return [h.x, h.y]; return grandeVicino(x, y, 1.6); }
const ISOLA_RUMORI = ['Un tonfo nell\'acqua, vicino alla riva: un tronco portato dalla corrente. Poi di nuovo silenzio.', 'Voci sulla sponda di Pescarenico. Una torcia passa sull\'acqua, non arriva fin qui, si spegne.', 'Un airone si alza dal canneto con un grido roco.'];
const SU_RUMORI = ['Qualcosa fruga tra le foglie, proprio sotto l\'albero. Trattieni il fiato finché non se ne va.', 'Una raffica fa scricchiolare i rami e tutta la piattaforma.', 'Passi, là sotto. Una torcia passa sul tronco, non sale, prosegue.', 'Un allocco si è posato a un metro da te e grida nel buio.'];
function sali(h) {
  if (st.drive || st.boat) return;
  if (st.packAt) return log('Prima riprendi lo zaino.');
  if (Math.hypot(h.x + .5 - st.x, h.y + .5 - st.y) > 3.4) return log('Avvicinati al tronco.');
  if (npcs.some(n => n.hp > 0 && n.state === 'chase' && !(n.held > 0) && !NPC_DEF[n.type].dom && Math.hypot(n.x - st.x, n.y - st.y) < 2.5)) return log('Ti è troppo addosso: ti tirerebbe giù dalla scala. Prima staccalo.', '#d04a3a');
  if (st.horse) { toggleHorse(); if (st.horse) return; }
  if (aim) endAim(); closeModal(); st.drag = null; place = null;
  st.su = h.x + ',' + h.y; st.x = h.x + .5; st.y = h.y + 1.5; suCambio();
  const inseguito = npcs.some(n => n.hp > 0 && n.state === 'chase' && Math.hypot(n.x - st.x, n.y - st.y) < 40);
  log(`Sali, tiri su la scala e chiudi la botola.${inseguito ? ' Chi ti insegue resta a terra.' : ' Da qui non ti raggiunge nessuno.'}${dogNpc() && !st.dog.tied ? ` ${st.dog.name} ti aspetta ai piedi dell'albero.` : ''}`, '#8fb36a');
  if (saidOnce('suHow')) log('Dall\'alto vedi oltre siepi, auto e chiome. Spazio per mirare, clic destro per il rifugio, E per scendere.', '#e8d27a');
}
function suCambio() { // dopo essere saliti o scesi: tutto quello che dipende da dove sei va rifatto
  const h = miaCasa(); endBino(); setAlto(h ? [h.x + .5, h.y + .5] : null); path = null; action = null; st.hidden = false; st.sneak = false; st.running = false; waterC.k = ''; waterWas = 0; odC.x = 1e9; stepX = null; env = null;
}
function scendi(zitto) {
  const h = miaCasa(); st.su = null; if (aim) endAim(); closeModal();
  if (h) { let best = null, bd = 1e9; for (let y = h.y - 6; y <= h.y + 6; y++) for (let x = h.x - 6; x <= h.x + 6; x++) { const d = Math.hypot(x - h.x, y - h.y - .1); if (d < bd && freeOut(x, y)) { bd = d; best = [x + .5, y + .5]; } }
    [st.x, st.y] = best || findSpot(h.x, h.y, false).map(v => v + .5); }
  suCambio(); if (!zitto) log('Cali la scala e scendi. Prima di allontanarti la spingi su fra i rami.');
}
function suStep() { // ti hanno portato altrove, o il rifugio non c'è più
  const h = miaCasa(); if (st.su && (!h || !sopra(h, st.x, st.y, .5))) { st.su = null; suCambio(); } else setAlto(h ? [h.x + .5, h.y + .5] : null);
}
function suMira(n) { // da lassù niente corpo a corpo: si tira
  if (aim) return; const w = aimW(); if (!w?.left) return log('Da quassù non lo raggiungi: ti serve un\'arma da tiro con le sue munizioni.');
  const m = n || aimSeen().find(m => m.foe && m.d <= w.reach)?.n; return m ? startAim(m) : log('Nessuno a tiro.');
}
function suDormi(e) {
  const h = e.su; if (npcs.some(n => n.hp > 0 && n.state === 'chase' && distTo(n.x, n.y) < 25)) return log('Con qualcuno che gira sotto l\'albero non chiudi occhio. Aspetta che se ne vada.', '#d0643a');
  if (rainK() > 0 || stormOff() && st.t >= RAIN0 - 25 && st.t < RAIN1) return log('Sta per piovere, o piove: la pioggia è radioattiva e qui non basta. Dormi in un edificio.', '#d04a3a');
  const k = sleepKit(), l = h.up.letto; sleep(l ? .95 : k.q * (h.up.tetto ? 1 : .92), l ? 'ti stendi nel letto, fra i rami' : `ti sistemi ${k.how.replace('sulla nuda terra', 'sulle assi')}, fra i rami`);
}
function suActions(e) {
  const h = e.su, A = [], foe = npcs.find(n => n.hp > 0 && n.state === 'chase' && Math.hypot(n.x - st.x, n.y - st.y) < 14), w = aimW(), m = w?.left ? aimSeen().find(m => m.foe && m.d <= w.reach) : null;
  if (foe) A.push(['warn', `${ndef(foe).n} sotto l'albero`, 'Non può salire: aspetta che se ne vada', '', null, true]);
  if (m || aim) A.push(['target', aim ? 'Abbassa l\'arma' : `Prendi la mira: ${ndef(m.n).n.toLowerCase()} a ${Math.round(m.d)} m`, `${w.n}: arriva a ${fmtM(w.reach)}, ${w.left} colpi`, 'Spazio', ' ']);
  if (st.bleed && (has('bende') || onMount('bende'))) A.push(['heal', 'Fascia la ferita', 'Stai sanguinando', 'Bende', () => { const p = !has('bende') && nearWith('bende'); p ? useNear(p, 'bende') : useItem('bende'); }, true]);
  A.push(['tree', 'Il rifugio: migliora e amplia', `${misura(h).w} × ${misura(h).h} m · ${Object.keys(h.up).length} migliorie su ${Object.keys(MIGLIORIE).length}`, 'Clic dx', () => casettaPanel(h.x, h.y)]);
  if (has('binocolo')) A.push(['bino', bino ? 'Abbassa il binocolo' : 'Osserva con il binocolo', 'Da quassù vedi oltre alberi e siepi', '⇧B', () => bino ? endBino() : startBino()]);
  A.push(['door', 'Scendi', foe ? 'C\'è qualcuno ad aspettarti' : 'Cali la scala', 'E', 'e']);
  if (h.up.baule) A.push(['box', 'Apri il baule', `${fmtN(sumKg(h.box))} kg`, '', () => baule(h)]);
  if (e.nearFire) A.push(['hammer', 'Cucina e scaldati alla stufa', 'Ricette disponibili qui', 'C', 'c']);
  if (!foe && !moving) A.push(['sleep', st.energy < 45 ? 'Dormi qui' : 'Aspetta qui, o dormi', 'Al sicuro, fra i rami', '', st.energy < 45 ? sleepHere : openWait]);
  if (!moving && !perf && myInstr().length) A.push(['music', `Suona ${PLAY[playSel().ins].art}`, 'Fai passare il tempo con la musica', 'Virgola', ',']);
  return A.sort((p, q) => (q[5] ? 1 : 0) - (p[5] ? 1 : 0)).slice(0, 6);
}
const baule = h => openContainer('al' + h.x + ',' + h.y, 'Rifugio sull\'albero: baule', h.box, true);
// i materiali: quelli che hai addosso, nel baule, e nei mucchi e nelle casse ai piedi dell'albero (tante assi in uno zaino non ci stanno)
function scorte(x, y) {
  const S = [], h = casettaA(x, y);
  for (let b = y - 4; b <= y + 4; b++) for (let a = x - 4; a <= x + 4; a++) { const k = a + ',' + b; if (k !== st.packAt && st.cont[k] && (tileAt(a, b, st.mods).o === O.BAG || structAt(a, b)?.id === 'cassa')) S.push([st.cont[k], k]); }
  if (h) S.push([h.box, 'al' + x + ',' + y]); S.push([st.inv, null]); return S;
}
const quanti = (S, k) => S.reduce((a, [o]) => a + (o[k] || 0), 0);
const bastano = (S, need) => Object.entries(need).every(([k, n]) => quanti(S, k) >= n);
function spendi(S, need) {
  for (const [k, n] of Object.entries(need)) { let left = n;
    for (const [o, id] of S) { const q = Math.min(left, o[k] || 0); if (!q) continue; left -= q; if (!id) { add(k, -q); continue; } boxTake(o, k, q); depoNote(id, '', k, -q);
      if (!Object.keys(o).length && /^-?\d/.test(id)) { const [a, b] = id.split(',').map(Number); if (tileAt(a, b, st.mods).o === O.BAG) { setTile(a, b, null, 0); delete st.cont[id]; } } } }
}
const casaMins = m => Math.round(m * (1 - [0, .15, .15, .25, .4, .4][skl('ripari')]));
function sitoNo(x, y, lv) { // perché lì una piattaforma di quella misura non ci sta
  const M = MISURE[lv], a = (M.w - 1) / 2, b = (M.h - 1) / 2;
  for (let j = -b; j <= b; j++) for (let i = -a; i <= a; i++) if (buildingAt(x + i, y + j, st.mods)) return 'Troppo vicino a un edificio: dal tetto ci salirebbero.';
  if (Object.values(st.casette || {}).some(h => (h.x !== x || h.y !== y) && Math.abs(h.x - x) < 6 && Math.abs(h.y - y) < 6)) return 'Troppo vicino all\'altro tuo rifugio.';
  return '';
}
function casettaPanel(x, y) {
  const h = casettaA(x, y), on = !!h && st.su === x + ',' + y, S = scorte(x, y), k = x + ',' + y, mart = has('martello');
  const need = r => [...Object.entries(r).map(([i, n]) => `<span class="${quanti(S, i) >= n ? 'ok' : 'no'}">${ITEMS[i].n} ${quanti(S, i)}/${n}</span>`), `<span class="${mart ? 'ok' : 'no'}">attrezzo: ${ITEMS.martello.n}</span>`].join(' · ');
  const row = (id, l, d, ok, btn, pri) => `<div class="it"><div>${l}<small>${d}</small></div><div class="row"><button data-al="${id}" ${ok ? '' : 'disabled'}${pri && ok ? ' class="pri"' : ''}>${btn}</button></div></div>`;
  const cost = (id, n, M, btn, no = '') => `<div class="it"><div>${n} (${fmtH(casaMins(M.mins) / 60)})<small>${M.d}</small><div class="need">${need(M.in)}${no ? ` · <span class="no">${no}</span>` : ''}</div></div><div class="row"><button data-al="${id}" ${!no && mart && bastano(S, M.in) ? 'class="pri"' : 'disabled'}>${btn}</button></div></div>`;
  let html;
  if (!h) {
    const pk = st.picked[k] || 0;
    html = `<p>Un albero enorme: il tronco non lo abbracci, i rami bassi sono spessi come travi. Regge una piattaforma. Con la scala tirata su, lassù non ti raggiungono né uomini né animali.</p><div class="list">${cost('base', 'Costruisci il rifugio', MISURE[1], 'Costruisci', sitoNo(x, y, 1))}`
      + row('rami', 'Raccogli rami', pk >= 2 ? 'I rami bassi li hai già presi.' : '6 min', pk < 2, 'Raccogli') + (hasAxe() ? row('taglia', 'Abbatti l\'albero', 'Molta legna, ma poi qui non potrai più costruire.', true, 'Abbatti') : '') + '</div>';
  } else {
    const M = misura(h), nx = MISURE[h.lv + 1], fired = h.until > st.t, fire = has('acciarino') || has('accendino') || has('fiammiferi'), full = st.t - (h.last ?? h.t) >= 360;
    html = `<p class="k">Piattaforma: <strong>${M.w} × ${M.h} m</strong> · ricaduta che arriva fin qui: <strong>${Math.round(schermo(h) * 100)}%</strong>${h.up.stufa ? ` · stufa: <strong>${fired ? `accesa, ancora ${fmtH((h.until - st.t) / 60)}` : 'spenta'}</strong>` : ''}</p><div class="list">`;
    html += on ? row('giu', 'Scendi', 'Cali la scala (E)', true, 'Scendi') + row('dormi', 'Dormi', h.up.letto ? 'Nel letto, fra i rami.' : 'Sulle assi: con un letto riposi meglio.', true, 'Dormi') : row('su', 'Sali', 'Tiri su la scala: non ti raggiunge nessuno.', true, 'Sali', true);
    if (on && h.up.baule) html += row('baule', 'Apri il baule', `${fmtN(sumKg(h.box))} kg`, true, 'Apri');
    if (on && h.up.stufa) html += (fired ? '' : row('accendi', 'Accendi la stufa', `2 rami e qualcosa per accendere (rami: ${st.inv.ramo || 0})`, has('ramo', 2) && fire, 'Accendi')) + row('ramo', 'Aggiungi un ramo', '+1 ora', fired && has('ramo'), 'Aggiungi') + row('legno', 'Aggiungi un ciocco', '+3 ore', fired && has('legno'), 'Aggiungi');
    if (on && h.up.gronda) html += row('acqua', 'Riempi una bottiglia', full ? has('bottiglia') ? 'Il secchio è pieno.' : 'Ti serve una bottiglia vuota.' : 'Il secchio si sta riempiendo.', full && has('bottiglia'), 'Riempi');
    html += '</div><h4>Ampliare e migliorare</h4><div class="list">' + (nx ? cost('amplia', nx.n, nx, 'Amplia', sitoNo(x, y, h.lv + 1)) : '');
    for (const [id, U] of Object.entries(MIGLIORIE)) if (!h.up[id]) html += cost('up:' + id, U.n, U, 'Costruisci', U.dopo && !h.up[U.dopo] ? `prima: ${MIGLIORIE[U.dopo].n.toLowerCase()}` : U.lv > h.lv ? 'prima: ampliamento' : '');
    html += `</div>${Object.keys(h.up).length ? `<p class="need">Già fatto: ${Object.keys(h.up).map(i => MIGLIORIE[i].n.toLowerCase()).join(', ')}.</p>` : ''}`;
    if (!on) html += `<div class="list">${row('smonta', 'Smonta tutto', Object.keys(h.box).length ? 'Prima svuota il baule.' : 'Recuperi metà dei materiali, a terra.', !Object.keys(h.box).length, 'Smonta')}</div>`;
  }
  html += '<p class="need">Vale anche il materiale lasciato a terra o in una cassa entro 4 metri dal tronco' + (h ? ', e quello nel baule' : '') + '.</p>';
  openModal(h ? 'Rifugio sull\'albero' : 'Grande albero', html, b => b.querySelectorAll('[data-al]').forEach(e => e.onclick = () => casettaAct(x, y, e.dataset.al)));
}
function casettaAct(x, y, a) {
  const k = x + ',' + y, h = casettaA(x, y), again = () => casettaPanel(x, y);
  if (a === 'rami' || a === 'taglia') { closeModal(); return interact([x, y], a === 'rami' ? { branches: true } : { chop: true }); }
  if (a === 'su') return sali(h); if (a === 'giu') return scendi();
  if (a === 'dormi') { closeModal(); return sleepHere(); } if (a === 'baule') return baule(h);
  if (a === 'accendi') { add('ramo', -2); if (!has('acciarino') && !has('accendino')) add('fiammiferi', -1); h.until = st.t + 120 * fireK(); train('fuoco', 3); env = null; log('La stufetta tira bene: in pochi minuti fra i rami fa caldo.', '#8fb36a'); return again(); }
  if (a === 'ramo' || a === 'legno') { add(a, -1); h.until = Math.max(h.until || 0, st.t) + (a === 'ramo' ? 60 : 180) * fireK(); train('fuoco', 1); env = null; return again(); }
  if (a === 'acqua') { const prima = (h.last ?? h.t) < RAIN1 && st.t > RAIN0, id = prima ? 'acqua_radioattiva' : day() > 4 ? 'acqua_filtrata' : 'acqua_sporca'; h.last = st.t; train('acqua', 2); add('bottiglia', -1); add(id, 1); log(prima ? 'Nel secchio c\'è la pioggia della prima notte: radioattiva. Va filtrata due volte.' : day() > 4 ? 'Acqua piovana, ormai abbastanza pulita: falla bollire.' : 'Acqua piovana: nei primi giorni porta giù la ricaduta. Va filtrata e bollita.', prima ? '#e0a060' : undefined); return again(); }
  if (a === 'smonta') {
    const back = {}, put = r => { for (const [i, n] of Object.entries(r)) back[i] = (back[i] || 0) + n; };
    for (let i = 1; i <= h.lv; i++) put(MISURE[i].in); for (const i of Object.keys(h.up)) put(MIGLIORIE[i].in);
    delete st.casette[k]; if (st.depo) delete st.depo['al' + k]; for (const [i, n] of Object.entries(back)) if (n > 1) dropAt(st.x, st.y, i, Math.floor(n / 2));
    closeModal(); passTime(60); return log('Smonti il rifugio pezzo per pezzo. Metà del materiale è ancora buono: è a terra, qui accanto.');
  }
  // costruire: la base, un ampliamento o una miglioria
  const up = a.startsWith('up:') && a.slice(3), lv = a === 'base' ? 1 : a === 'amplia' ? h.lv + 1 : 0, M = up ? MIGLIORIE[up] : MISURE[lv], S = scorte(x, y);
  if (!M || !has('martello') || !bastano(S, M.in) || lv && sitoNo(x, y, lv) || up && (h.up[up] || M.dopo && !h.up[M.dopo] || M.lv > h.lv)) return;
  if (foesOnYou()) return log('Con qualcuno addosso non puoi metterti a piantare chiodi.', '#d0643a');
  spendi(S, M.in); closeModal(); path = null; sfxHammer(6);
  if (a === 'base') { setTile(x, y, null, O.TREE); (st.casette ||= {})[k] = { x, y, lv: 1, up: {}, box: {}, t: st.t }; }
  else if (up) { h.up[up] = 1; if (up === 'gronda') h.last = st.t; } else h.lv = lv;
  env = null; st.stats.built++; gev('b_casetta'); train('ripari', lv ? 8 : 5); passTime(casaMins(M.mins)); save();
  log(a === 'base' ? 'Inchiodi i pioli al tronco, poi le travi, poi il tavolato. La piattaforma tiene. Clic destro sull\'albero per salire.' : up ? `Rifugio sull'albero: ${M.n.toLowerCase()}, fatto.` : `Il rifugio adesso misura ${M.w} metri per ${M.h}.`, '#8fb36a');
  if (st.hp > 0) again();
}
// le chiome dei grandi alberi e i rifugi, sopra a chi ci passa sotto: diventano trasparenti se copri tu, o qualcun altro
function drawAlberi(c, r, w, h, snow) {
  if (isPocket(st.x)) return;
  const m = 4, x0 = Math.floor(r.ox / r.s) - m, y0 = Math.floor(r.oy / r.s) - m, x1 = Math.ceil((r.ox + w) / r.s) + m, y1 = Math.ceil((r.oy + h) / r.s) + m, case_ = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!alberoGrande(x, y, st.mods)) continue;
    const near = q => Math.hypot(q.x - x - .5, q.y - y - .5) < CHIOMA + .2, me = !st.su && near(st), under = me || npcs.some(n => n.hp > 0 && near(n)), X = (x + .5) * r.s - r.ox, Y = (y + .5) * r.s - r.oy, k = casettaA(x, y);
    drawChioma(c, X, Y, r.s, x, y, under ? .4 : 1, snow > .2 || innevato(getLot(Math.floor(x / L), Math.floor(y / L), st.mods))); if (k) case_.push([k, X, Y, me]); }
  for (const [k, X, Y, me] of case_) { c.save(); if (me) c.globalAlpha = .6; drawCasetta(c, X, Y, r.s, k, { dentro: st.su === k.x + ',' + k.y, acceso: k.until > st.t, snow }); c.restore(); }
}

// ================= CICLO DI GIOCO =================
// vista più ampia di default (24 px per metro); la scelta del giocatore resta fra una partita e l'altra
const ZMIN = 10, ZMAX = 60;
let zoom = Math.max(ZMIN, Math.min(ZMAX, +localStorage.getItem(SAVE + '.zoom') || 24)), zoomK = 1;
function setZoom(z) { z = Math.max(ZMIN, Math.min(ZMAX, Math.round(z))); if (z === zoom) return false; zoom = z; localStorage.setItem(SAVE + '.zoom', z); buildSprites(zoom); return true; }
// ---------- la mappa reale a pezzi da 2 km: si scaricano in anticipo quelli intorno a te ----------
// Finché il pezzo sotto i tuoi piedi non è arrivato il gioco aspetta (si vede un avviso): così cammini sempre sul
// territorio vero. Senza rete, dopo un po' si rinuncia e resta la mappa satellitare.
let stablePicked = false, homePicked = false;
const pezzoJson = r => { if (r.ok) return r.json(); if (r.status === 429) freno.colpito(r); return Promise.reject(r.status); }; // il 429 non è un pezzo che manca: si richiede più tardi
const osmPend = new Map(), osmFail = new Map(); let osmAcc = 9, osmWaitT = 0, osmWaiting = false;
function osmFetch(tx, ty) {
  const k = tx + ',' + ty; if (tileLoaded(tx, ty) || osmPend.has(k) || (osmFail.get(k) || 0) > performance.now() || osmPend.size >= 3 || !freno.libero()) return;
  osmPend.set(k, performance.now());
  fetch(`osm/${tx}_${ty}.json` + (WORLD ? `?o=${START.lat},${START.lon}` : '')).then(pezzoJson).then(t => {
    if (!addTile(t)) return;
    armiPezzo(k);
    const T = OSM_TILE; dropLots(tx * T - L, ty * T - L, (tx + 1) * T + L, (ty + 1) * T + L); env = null; waterC.k = ''; unstickPlayer(); zone?.arrivo?.();
  }).catch(e => e !== 429 && osmFail.set(k, performance.now() + 300000)).finally(() => osmPend.delete(k));
}
// La carta a grandi linee (strade, acque, campi, senza edifici) per disegnare le zone lontane: quadri da 8 km, due alla volta
const CARTA_Q = 8000, cartaQ = new Map(), cartaPend = new Set(), cartaFail = new Map();
const cartaGiu = k => (cartaFail.get(k) || 0) > performance.now();
function cartaFetch(k) {
  if (cartaQ.has(k) || cartaPend.has(k) || cartaGiu(k) || cartaPend.size >= 2 || !freno.libero()) return;
  cartaPend.add(k); const [qx, qy] = k.split(',');
  fetch(`osm/carta_${qx}_${qy}.json` + (WORLD ? `?o=${START.lat},${START.lon}` : '')).then(pezzoJson).then(q => {
    const box = o => { const p = o[0] === 'area' ? o[1] : o[2]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
    for (const r of [...q.roads, ...q.water]) r.box = box(r); for (const a of q.areas) a.box = box(['area', a[1]]);
    cartaQ.set(k, q); cartaFail.delete(k);
  }).catch(e => e !== 429 && cartaFail.set(k, performance.now() + 60000)).finally(() => { cartaPend.delete(k); zone?.arrivo?.(); });
}
const cartaQuadri = (x0, y0, x1, y1) => { const Q = CARTA_Q, out = [], mx = (x0 + x1) / 2, my = (y0 + y1) / 2; for (let qy = Math.floor(y0 / Q); qy * Q < y1; qy++) for (let qx = Math.floor(x0 / Q); qx * Q < x1; qx++) out.push([qx + ',' + qy, Math.hypot((qx + .5) * Q - mx, (qy + .5) * Q - my)]); return out.sort((a, b) => a[1] - b[1]).map(q => q[0]); };
function osmTiles(x, y, R) { const T = OSM_TILE, out = [];
  for (let ty = Math.floor((y - R) / T); ty <= Math.floor((y + R) / T); ty++) for (let tx = Math.floor((x - R) / T); tx <= Math.floor((x + R) / T); tx++) out.push([tx, ty, Math.hypot((tx + .5) * T - x, (ty + .5) * T - y)]);
  return out.sort((a, b) => a[2] - b[2]); }
function osmTick(dt) {
  if (WORLD && !homePicked) { // la casa: l'abitazione reale più vicina al punto scelto, quando i pezzi lì attorno sono arrivati
    const [hx, hy] = homeTile(), need = osmTiles(hx, hy, 120);
    if (need.every(([tx, ty]) => tileLoaded(tx, ty) || osmFail.has(tx + ',' + ty))) { homePicked = true; const h = realPickHome(hx + .5, hy + .5);
      if (h) { dropLots(h.x0 - 80, h.y0 - 80, h.x1 + 80, h.y1 + 80); if (!st.homeFix) { st.homeAt = [(h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2]; st.homeFix = 1; } } }
    else need.forEach(([tx, ty]) => osmFetch(tx, ty));
  }
  if (WORLD && !stablePicked && st.homeAt && homePicked) { // il maneggio vicino a casa: servono tutti i pezzi entro 1 km
    const [hx, hy] = st.homeFix ? st.homeAt : homeTile(), need = osmTiles(hx, hy, 1000);
    if (need.every(([tx, ty]) => tileLoaded(tx, ty) || osmFail.has(tx + ',' + ty))) { stablePicked = true; const b = realPickStable(hx, hy); if (b) dropLots(b.x0 - 80, b.y0 - 80, b.x1 + 80, b.y1 + 80); }
    else need.forEach(([tx, ty]) => osmFetch(tx, ty));
  }
  const lx = Math.floor(gx() / L), ly = Math.floor(gy() / L), here = realCovers(lx, ly);
  const mine = osmTiles(gx(), gy(), 40).filter(([tx, ty]) => !tileLoaded(tx, ty)), pending = mine.some(([tx, ty]) => !osmFail.has(tx + ',' + ty));
  // dopo due minuti e mezzo si rinuncia ad aspettare: se il pezzo arriva più tardi si aggiunge lo stesso
  if (!here && pending && osmWaitT >= 150) { mine.forEach(([tx, ty]) => osmFail.set(tx + ',' + ty, performance.now() + 300000)); osmWaiting = false; }
  else osmWaiting = !here && pending;
  osmWaitT = osmWaiting ? osmWaitT + dt : 0; if (osmWaiting) endBino();
  if ((osmAcc += dt) < (osmWaiting ? 0.3 : 1.5)) return; osmAcc = 0;
  for (const [tx, ty] of osmTiles(gx(), gy(), st.drive ? 4200 : st.horse ? 3200 : 2400)) osmFetch(tx, ty);
  if (!osmPend.size && hasDetailMap()) cartaQuadri(gx() - 6000, gy() - 6000, gx() + 6000, gy() + 6000).forEach(cartaFetch); // la carta attorno a te si prepara mentre giochi
}
// dopo che il terreno è cambiato sotto i piedi (un pezzo di mappa appena arrivato): mai dentro un muro
function unstickPlayer() {
  if (isPocket(st.x)) { if (!buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods)) goOut(); return; }
  if (outerAt(Math.floor(st.x), Math.floor(st.y))) return; // era in casa: doorStep lo porta dentro
  if (!collide(st.x, st.y)) return;
  if (st.horse) { const sp = horseSpot(st.x, st.y, 20); if (sp) { [st.x, st.y] = sp; path = null; } return; }
  for (let r = 0.5; r <= 20; r += 0.5) { const n = Math.ceil(r * 8); for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = st.x + Math.cos(a) * r, y = st.y + Math.sin(a) * r; if (!collide(x, y)) { st.x = x; st.y = y; path = null; return; } } }
}
// quando esci dal raggio dell'impulso (o ci rientri) te ne accorgi: lampioni, un'insegna, un'auto che passa
let empT = 0;
function empTick(dt) {
  if ((empT -= dt) > 0) return; empT = 2;
  const inside = empHere();
  if (st.empIn === undefined) { st.empIn = inside; return; }
  if (inside === st.empIn) return;
  st.empIn = inside;
  if (!inside) log(saidOnce('empOut') ? 'Qualcosa è cambiato: la spia rossa di un allarme lampeggia su una facciata, un\'auto in un cortile ha ancora le luci di cortesia accese. Sei uscito dal raggio dell\'impulso, a 40 km dalle esplosioni. Da qui in avanti l\'elettronica che trovi può funzionare.' : 'Sei fuori dal raggio dell\'impulso: l\'elettronica che trovi qui può funzionare.', '#8fb36a');
  else log('Rientri nel raggio dell\'impulso: qui ogni chip è bruciato.', '#a79f90');
}
function frame(now) {
  const dt = Math.min(0.1, (now - lastT) / 1000 || 0); lastT = now;
  if (view === 'local' && st) osmTick(dt);
  if (view === 'local' && st) { empTick(dt); guideTick(); }
  if (view === 'local' && !osmWaiting) stepLocal(dt);
  if (perf && !(osmWaiting && view === 'local')) perfTick(dt);
  if (pesca && !(osmWaiting && view === 'local')) pescaTick(dt);
  if (ster) sterTick(dt);
  render(dt);
  requestAnimationFrame(frame);
}
function stepLocal(dt) {
  if (modalOpen || combat) return;
  if (isPocket(st.x) && !st.below && !inAssalto()) stallaRifai(buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods)?.out);
  suStep();
  if ((vScanT -= dt) <= 0) { vScanT = 1.5; vehScan(); }
  if ((bScanT -= dt) <= 0) { bScanT = 2; boatScan(); }
  if (st.drive) { moving = driveStep(dt); stamStep(dt, false); }
  else { footsteps(); if ((vNoiseT -= dt) <= 0) { vNoiseT = 3; let on = null; for (const v of vlive.values()) if (v.on && Math.hypot(v.x - gx(), v.y - gy()) < 40) { on = v; break; } if (!myBoat()?.on) { const G2 = on ? null : genHeard(); sfxEngine(on ? on.type : G2 ? 'generatore' : null, G2 ? .3 : 0, G2 ? G2.vol : 1); } if (on) vehNoise(on); } }
  let mx = 0, my = 0;
  for (const k of keyHold) if (!keys[k]) keyHold.delete(k);
  const kd = k => keys[k] && !keyHold.has(k);
  if (kd('a') || kd('arrowleft')) mx--; if (kd('d') || kd('arrowright')) mx++;
  if (kd('w') || kd('arrowup')) my--; if (kd('s') || kd('arrowdown')) my++;
  if (bino) { binoTick(dt, mx, my); if (bino) mx = my = 0; } // i tasti spostano lo sguardo, non te
  const kb = !st.drive && !!(mx || my);
  if (kb) { path = null; action = null; }
  if (!st.drive) moving = kb;
  if (!kb && !st.drive) moving = followPath(dt);
  if (kb) {
    const len = Math.hypot(mx, my); mx /= len; my /= len;
    st.dir = Math.atan2(my, mx);
    const g = tileAt(Math.floor(st.x), Math.floor(st.y), st.mods).g;
    const sp = playerSpeed(g, keys.shift && !aim) * (aim ? .5 : 1), nsub = Math.max(1, Math.ceil(sp * dt / 0.35)); // a galoppo, a piccoli passi: mai attraverso un muro
    let bx0 = false, by0 = false;
    for (let i = 0; i < nsub; i++) { const nx = st.x + mx * sp * dt / nsub, ny = st.y + my * sp * dt / nsub; bx0 = collide(nx, st.y); by0 = collide(st.x, ny); if (!bx0) st.x = nx; if (!by0) st.y = ny; if (bx0 && by0) break; }
    if (bx0 || by0) { const [fx2, fy2] = frontTile(); if (tileAt(fx2, fy2, st.mods).o === O.DOOR) setTile(fx2, fy2, null, O.DOOR_OPEN); }
    walkPhase += sp * dt / 1.3;
  }
  doorStep(dt);
  aimTick(dt); tiriStep(dt);
  if (moving && st.hidden) { st.hidden = false; log('Esci dal nascondiglio.'); }
  if (!st.drive) { if (!st.boat && !st.su) stepPuddle();
  stamStep(dt, moving); }
  if (moving && !st.horse && !st.su && !myBoat()?.on) { trainAcc.walk += playerSpeedPreview() * WALK * dt * (st.running ? 2 : 1) * (weight() > comfortKg() ? 1.5 : 1); if (trainAcc.walk > 80) { trainAcc.walk = 0; train('resistenza', 1); } }
  if (st.horse && moving) { trainAcc.ride += dt * (st.running ? 2 : st.horse.going === 'trotto' ? 1.5 : 1); if (trainAcc.ride > 30) { trainAcc.ride = 0; train('equitazione', 1); if (Math.random() < .5) train('allevamento', 1); } }
  if ((st.sneak || st.hidden) && npcs.some(n => n.hp > 0 && !NPC_DEF[n.type].dom && n.state !== 'friend' && Math.hypot(n.x - st.x, n.y - st.y) < 25)) { trainAcc.sneak += dt; if (trainAcc.sneak > 10) { trainAcc.sneak = 0; train('furtivita', 1); } }
  riderInside = !!(st.horse && buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods));
  if (st.horse && !isPocket(st.x) && collide(st.x, st.y)) { if ((stuckT += dt) > 0.4) { const sp = horseSpot(st.x, st.y, 6); if (sp) { [st.x, st.y] = sp; path = null; } stuckT = 0; } } else stuckT = 0; // a cavallo incastrato in un muro: ti sposta sul primo punto libero
  if ((musicAcc += dt) > 0.25) { musicAcc = 0;
    let dz = 0; for (const n of npcs) { if (n.hp <= 0 || NPC_DEF[n.type].dom || n.state === 'friend') continue; const d = Math.hypot(n.x - st.x, n.y - st.y); if (d > 40) continue; dz = Math.max(dz, n.state === 'chase' ? 1 - d / 80 : n.state === 'wary' ? .5 - d / 120 : d < 15 && !NPC_DEF[n.type].animal ? .25 : 0); }
    const e = env || computeEnv();
    musicUpdate({ danger: Math.max(dz, st.hp < 25 ? .4 : 0), night: 1 - dayLight(), inside: !!e.b, fire: e.nearFire, alt: slopeHere().z, hp: st.hp });
    const w = wx(); sfxUpdate({ night: 1 - dayLight(), cls: e.lot.cls, inside: !!(e.b || e.veh), rain: Math.max(rainK(), w.phase === 'pioggia' ? w.precip : w.phase === 'nevischio' ? w.precip * .5 : 0), wind: w.wind, day: day() }); }
  stormTick(dt);
  droneStep(dt); farStep(dt); sasqStep(dt); urloStep(dt);
  npcStep(dt);
  if (view === 'local' && !combat) trapStep(dt);
  boatStep(dt); bargeStep(dt);
  if (view !== 'local') return;
  returnFire();
  // da fermo l'orologio non corre subito a un minuto al secondo: le brevi pause (guardarsi intorno, decidere la strada,
  // cliccare su un oggetto) scorrono come il tempo reale del cammino; solo se resti fermo più a lungo il tempo accelera
  idleT = moving || aim || bino || pesca ? 0 : idleT + dt; // anche mentre prendi la mira
  const idleK = idleT < 4 ? MOVE_CLOCK / 60 : Math.min(1, MOVE_CLOCK / 60 + (idleT - 4) / 8);
  minuteAcc += perf ? 0 : pesca ? dt * (['attesa', 'tocca'].includes(pesca.fase) ? PESCA_CLOCK : MOVE_CLOCK / 60) : moving ? dt * MOVE_CLOCK / 60 : dt * idleK; // mentre suoni il tempo lo fa passare perfTick
  while (minuteAcc >= 1) { minuteAcc -= 1; env = computeEnv(); simMinute(); env = null; if (st.hp <= 0) return die(); }
  const [kx, ky] = km(), [sq, sr] = pixToHex(kx, ky, SUB), [bq, br] = pixToHex(kx, ky, BIG);
  exploreHere(sq, sr); st.visited[key(bq, br)] = 1;
  if (st.home && !st.stableTold && !modalOpen && !st.horse && day() <= 3) {
    const b = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods), got = HOME_GEAR.filter(([id]) => st.inv[id] > 0).length;
    if (got >= HOME_GEAR.length || (!b || b.kind !== 'casa_tua') && got >= HOME_GEAR.length * 0.6) stablePanel();
  }
  if (st.home && !st.goalsTold && st.t > RAIN1 + 30 && !modalOpen && view === 'local') { const b = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods); if (!b || b.kind !== 'casa_tua') { st.goalsTold = true; openGoals(true); } }
  if (day() >= 2 && st.pressDay !== day() && st.t % 1440 > 7 * 60 && view === 'local') { st.pressDay = day(); const P = CRONACA[day()] || (day() === CROLLO ? '' : PRESS[Math.min(day() - 2, PRESS.length - 1)]); if (P) log(P, '#e8d27a'); if (day() === BANDE_FINE) { sting('danger'); diaryAdd('cronaca', P, 'il quindicesimo giorno'); } }
  if (crollo() && !st.crolloTold && !perf && !pesca && !modalOpen && !combat && view === 'local' && !npcs.some(n => n.state === 'chase')) crolloPanel();
  if ((st.centro || st.fam >= 4) && !st.bunker1 && !modalOpen && view === 'local') { const [bx, by] = bunkerZone(); if (Math.hypot(bx - gx(), by - gy()) < 800) bunkerVisit(); }
  centroSite(dt); bargeSite(dt); isolaStep(dt); rifStep(dt); staffStep(dt); diarioStep(dt);
  if (st.centroLot && !modalOpen && view === 'local' && Math.hypot(st.centroAt[0] - gx(), st.centroAt[1] - gy()) < 60) {
    if (!st.centroSeen && !isPocket(st.x) && Math.hypot(st.centroAt[0] - gx(), st.centroAt[1] - gy()) < 32) centroArrive();
    else if (!st.centro && isPocket(st.x) && buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods)?.kind === 'centro') centroVisit();
  }
  if (st.goal && Math.hypot(st.goal.x - gx(), st.goal.y - gy()) < 25) {
    if (st.goal.wp !== undefined && st.route?.length) { const i = st.goal.wp; st.route.splice(0, i + 1); if (st.route.length) { routeGoal(0); log(`Tappa raggiunta. Prossima: ${fmtDist(Math.hypot(st.goal.x - gx(), st.goal.y - gy()))} verso ${dirOf(st.goal.x - gx(), st.goal.y - gy())}, ${st.route.length === 1 ? 'l\'ultima' : 'ne mancano ' + st.route.length}.`, '#e8d27a'); } else { log('Sei arrivato alla fine della rotta.', '#e8d27a'); st.goal = null; } }
    else { log(`Sei arrivato all'obiettivo: ${st.goal.n}.`, '#e8d27a'); st.goal = null; } }
  if (!st.home && st.homeAt) { const b = buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods); if (b && b.kind === 'casa_tua') {
    st.home = true; add('biglietto', 1); save(); sting('home');
    openModal('Casa', `<p>La porta è aperta. Le luci spente, i cassetti svuotati in fretta. Nessuno risponde.</p><p>Sul tavolo della cucina, sotto il sale, un foglio scritto a matita:</p><p style="border-left:3px solid var(--rust);padding-left:12px;font-style:italic">${esc('«' + heroName() + ', ' + ITEMS.biglietto.d.slice(1, 2).toLowerCase() + ITEMS.biglietto.d.slice(2))}</p><p>Tiri fuori il telefono per abitudine: è nero, morto come tutto il resto. Non sai dove li abbiano portati e non c'è nessuno a cui chiederlo. Per ora sei solo.</p><div class="row"><button class="pri" id="hNext">Avanti</button></div>`, b => { b.querySelector('#hNext').onclick = homeGearPanel; });
    log('Obiettivo: sopravvivere. E prima o poi ritrovare la tua famiglia: nessuno può dirti dove sono, dovrai scoprirlo da solo.', '#e8d27a');
  } }
}
let hudTick = 0;
// da dove arriva il nitrito: cerchi sulla porta della stalla, o una freccia sul bordo dello schermo se è fuori vista. Sopra il buio, così serve anche di notte
function nitritoSegno(s, rox, roy, now) {
  const k = (now - nitritoDa.t) / NITRITO_MS; if (k >= 1) { nitritoDa = null; return; }
  const x = nitritoDa.x * s - rox, y = nitritoDa.y * s - roy;
  if (x > 30 && y > 30 && x < W - 30 && y < H - 30) return drawNitrito(ctx, x, y, s, k);
  const a = Math.atan2(y - H / 2, x - W / 2), R2 = Math.min(W, H) * .4, ex = Math.max(70, Math.min(W - 70, W / 2 + Math.cos(a) * R2 * 1.3)), ey = Math.max(50, Math.min(H - 50, H / 2 + Math.sin(a) * R2)), t = `Nitrito · ${fmtDist(Math.ceil(Math.hypot(nitritoDa.x - gx(), nitritoDa.y - gy()) / 10) * 10)}`;
  ctx.save(); ctx.globalAlpha = Math.min(1, (1 - k) * 3); ctx.translate(ex, ey);
  ctx.save(); ctx.rotate(a); ctx.fillStyle = '#f0d68a'; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -11); ctx.lineTo(-3, 0); ctx.lineTo(-8, 11); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  ctx.font = '600 13px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(t, 0, 30); ctx.fillStyle = '#f0d68a'; ctx.fillText(t, 0, 30);
  ctx.restore();
}
function render(dt) {
  ctx.clearRect(0, 0, W, H);
  if (view === 'local' || (view !== 'sub' && view !== 'main' && st)) {
    if (!st) return;
    const e = computeEnv();
    const [fx, fy] = frontTile();
    let ghost = null;
    if (place) { const t = tileAt(fx, fy, st.mods); ghost = { id: place.r.struct, x: fx, y: fy, ok: place.r.struct === 'casetta' ? alberoGrande(fx, fy, st.mods) : !t.o && !groundBlocks(t.g) && !(TRAPS[place.r.struct] && trapNo(place.r.struct, fx, fy)) }; }
    const bw = perf || pesca ? null : bestWeapon(false), now = performance.now();
    const look = playerLook(lookInv(), bw ? bw[0] : null, lightOn()); if (perf || pesca) look.torch = false;
    const mount = st.horse ? (c2, x, y, s) => drawMount(c2, x, y, s * 1.3, st.dir, st.horse.coat, moving, walkPhase * 0.6) : null;
    const anim = { crouch: st.sneak, hidden: st.hidden, walk: walkPhase, moving: moving && !st.boat, swing: now - swingT < 250 ? 1 - (now - swingT) / 250 : 0, flash: now - flashT < 90, play: perf?.ins || pesca && 'canna', beat: perf ? perf.el * perf.bpm / 60 : 0 };
    // dentro gli edifici la visuale si avvicina
    if (doorFx) { zoomK = e.b && !e.b.noRoof ? 1.6 : 1; doorFx = false; }
    const dv = driving(), zt = dv ? Math.max(.5, 1 - Math.abs(dv.spd || 0) / KMH / 110) : bino ? binoZoom() : aim ? aimZoom(!!(e.b && !e.b.noRoof)) : e.b && !e.b.noRoof ? 1.6 : 1; zoomK += (zt - zoomK) * (bino ? 1 : Math.min(1, dt * (dv ? 1.5 : 4))); if (Math.abs(zt - zoomK) < .004) zoomK = zt; // in auto la vista si allarga con la velocità
    ctx.setTransform(DPR * zoomK, 0, 0, DPR * zoomK, 0, 0);
    const sdC = snowDepth(), snowA = !isPocket(st.x) && sdC >= 2 && (!e.b || e.b.poly) ? Math.min(.72, .12 + sdC / 40) : 0;
    aimCam(dt);
    segnaFatti(st.isola);
    const r = drawLocal(ctx, W / zoomK, H / zoomK, st, st.mods, { ground: drawPower, sotto: drawSasq, cam: [st.x + camOff[0], st.y + camOff[1]], snap: aim || bino ? DPR * zoomK : 1, inBuilding: e.b, zoom: zoomK, snow: snowA, vehicles: isPocket(st.x) ? [] : [...vlive.values()].filter(v => Math.abs(v.x - st.x - camOff[0]) < 160 / zoomK && Math.abs(v.y - st.y - camOff[1]) < 110 / zoomK).map(vehView), driving: dv || !!st.su, boats: boatsInView(zoomK), crew: st.boat && myBoat() && !pesca ? (c2, x, y, s) => drawCrew(c2, myBoat(), x, y, s, strokeP, moving, boatOars(myBoat())) : null, water: waterHere(), moving, look, anim, mount, hover: hoverTile && !place && !aim && !bino && !pesca ? hoverTile : null, path: view === 'local' ? path : null, dest, target: view === 'local' && !path && !aim && !bino && !pesca && describeTarget() ? [fx, fy] : null, ghost: place && hoverTile ? { id: place.r.struct, x: hoverTile[0], y: hoverTile[1], ok: (() => { const t = tileAt(hoverTile[0], hoverTile[1], st.mods); if (place.r.struct === 'casetta') return !!grandeVicino(hoverTile[0] + .5, hoverTile[1] + .5, CHIOMA); return !t.o && !groundBlocks(t.g); })() } : ghost });
    lastView = { ...r, k: zoomK };
    const cps = view === 'local' ? bino ? bino.cps : cpView(W, H, r.s, r.ox, r.oy) : [], nowT = performance.now();
    for (const cp of isPocket(st.x) ? [] : cpList(bino ? BINO.range + 60 : aim ? 140 : 80)) { // durante il temporale gli agenti salgono in macchina e se ne vanno
      if (cpMil(cp)) { drawPresidio(ctx, cp, r.ox, r.oy, r.s, nowT, milActive(cp)); continue; }
      const off = cpCarOff(cp);
      drawCheckpoint(ctx, cp, r.ox, r.oy, r.s, nowT, cpActive(cp) || (off != null && off > 0), off); }
    if (!isPocket(st.x)) { drawVernice(ctx, r, W / zoomK, H / zoomK, snowA); drawTetti(ctx, r, W / zoomK, H / zoomK, nowT); }
    const pk = puddleK();
    if (pk > 0) { // pozzanghere radioattive: scure, con un riflesso oleoso
      const x0 = Math.floor(r.ox / r.s) - 1, y0 = Math.floor(r.oy / r.s) - 1, x1 = x0 + Math.ceil(W / zoomK / r.s) + 3, y1 = y0 + Math.ceil(H / zoomK / r.s) + 3;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (puddleAt(x, y, pk)) drawPuddle(ctx, (x + .5) * r.s - r.ox, (y + .5) * r.s - r.oy, r.s, hash(x, y, 77), pk);
    }
    drawBodies(ctx, r.ox, r.oy, r.s, e.b); drawTiri(ctx, r.ox, r.oy, r.s, e.b);
    if (!isPocket(st.x)) drawLead(ctx, r);
    drawNpcs(ctx, r.ox, r.oy, r.s, st, st.mods, e.b, bino?.draw); drawPresi(ctx, r.ox, r.oy, r.s, e.b, bino?.draw); drawSwimmers(ctx, r);
    if (!isPocket(st.x) && distIsola(st.x + camOff[0], st.y + camOff[1]) < 170) drawIsola(ctx, r, st.isola, isolaB(), (x, y, d) => Math.hypot(st.x - x, st.y - y) < d, snowA);
    drawAlberi(ctx, r, W / zoomK, H / zoomK, snowA);
    if (st.su) drawCharacter(ctx, st.x * r.s - r.ox, st.y * r.s - r.oy, r.s, st.dir, look, anim);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // luce, buio, cenere
    const dayL = dayLight();
    const dark = Math.max(0.05, 0.9 - dayL * 0.76 + nightDepth() * 0.06 + (e.b ? 0.04 : 0) - boltA() * (e.b ? 0.3 : 0.85)), darkMax = nvgOn() ? .3 : 0.96;
    const lights = [], casaOn = quadroHere();
    const s = r.s * zoomK, rox = r.ox * zoomK, roy = r.oy * zoomK;
    if (lightOn()) { // la torcia: un fascio a cono che si ferma contro i muri; al chiuso la luce rimbalza sulle pareti
      const weak = !hasLight(), lamp = has('lampada') && !has('torcia');
      const pxp = (st.x * s - rox), pyp = (st.y * s - roy), range = weak ? 7 : 16, half = lamp ? Math.PI : weak ? 0.75 : 0.42;
      const toS = ([x, y]) => [x * s - rox, y * s - roy];
      const B = e.b?.poly ? e.b : null, beam = lightRays(st.x, st.y, st.dir, half, range, lamp ? 96 : 72, B);
      lights.push({ x: pxp, y: pyp, r: range * s, poly: beam.map(toS), k: 1, tint: true, soft: s * .35 });
      // luce riflessa: al chiuso le pareti rimandano indietro la luce e tutta la stanza si vede, fioca;
      // dove il fascio colpisce il muro c'è una chiazza più chiara che illumina intorno
      const around = lightRays(st.x, st.y, 0, Math.PI, e.b ? 12 : 4, 96, B).map(toS);
      lights.push({ x: pxp, y: pyp, r: s * (e.b ? 11 : 3.5), poly: around, k: e.b ? .5 : .3, soft: s * .6 });
      if (e.b && !lamp) { const mid = beam.slice(1 + Math.floor((beam.length - 1) * .35), 1 + Math.ceil((beam.length - 1) * .65)), hx = mid.reduce((a, p) => a + p[0], 0) / mid.length, hy = mid.reduce((a, p) => a + p[1], 0) / mid.length;
        const hd = Math.hypot(hx - st.x, hy - st.y), hs = toS([st.x + (hx - st.x) * .9, st.y + (hy - st.y) * .9]);
        lights.push({ x: hs[0], y: hs[1], r: s * Math.min(6, 2 + hd * .35), poly: around, k: .45, soft: s * .6 }); }
    }
    if (vehLights()) { // i fari: due coni lunghi davanti al mezzo
      const v = driving(), fx2 = v.x + Math.cos(v.ang) * VEH[v.type].l / 2, fy2 = v.y + Math.sin(v.ang) * VEH[v.type].l / 2;
      lights.push({ x: fx2 * s - rox, y: fy2 * s - roy, r: 50 * s, poly: lightRays(fx2, fy2, v.ang, .45, 50, 64, null).map(([x, y]) => [x * s - rox, y * s - roy]), k: 1, tint: true, soft: s * .5 }); }
    const meX = st.x * s - rox, meY = st.y * s - roy; // dove sei sullo schermo: di solito al centro, mentre miri spostato
    lights.push({ x: meX, y: meY, r: s * 2.2 });
    if (e.b?.pocket && dayL > .15) { // di giorno la luce entra dalle finestre e dalla porta
      const n = e.b; for (let y = n.y0; y <= n.y1; y++) for (let x = n.x0; x <= n.x1; x++) { const o = tileAt(x, y, st.mods).o; if (o !== O.WINDOW && o !== O.USCITA) continue;
        const ix = x === n.x0 ? 1.6 : x === n.x1 ? -1.6 : 0, iy = y === n.y0 ? 1.6 : y === n.y1 ? -1.6 : 0; lights.push({ x: (x + .5 + ix) * s - rox, y: (y + .5 + iy) * s - roy, r: s * (3 + 3.5 * dayL), k: .38 * dayL }); } }
    if (e.b?.kind === 'barcone' && bargeBelow()?.luci) for (const rm of e.b.rooms) { const w = rm.x1 - rm.x0 + 1, n = Math.max(1, Math.round(w / 9)); // le lampade di bordo
      for (let i = 0; i < n; i++) lights.push({ x: (rm.x0 + w * (i + .5) / n) * s - rox, y: ((rm.y0 + rm.y1 + 1) / 2) * s - roy, r: s * 6.5, k: .85, warm: true }); }
    if (st.barges && !isPocket(st.x)) for (const b of barges()) if (b.luci && Math.abs(b.x - st.x) < 90 && Math.abs(b.y - st.y) < 70) for (const k of [-7.2, -3.6, .6, 4.2]) lights.push({ x: (b.x + Math.cos(b.ang) * k) * s - rox, y: (b.y + Math.sin(b.ang) * k) * s - roy, r: s * 4.2, k: .7, warm: true });
    // candele alle finestre delle case abitate (i delinquenti no: stanno al buio)
    if (!isPocket(st.x)) for (const rec of bino ? bino.homes : nearHomes) { if (!rec.win || !alive(rec).some(p => p.kind !== 'delinquente')) continue; const fl = .92 + Math.sin(performance.now() / 130 + rec.win[0]) * .05 + Math.sin(performance.now() / 47 + rec.win[1]) * .03;
      lights.push({ x: (rec.win[0] + .5) * s - rox, y: (rec.win[1] + .5) * s - roy, r: s * 3.2 * fl, k: .6, warm: true }); }
    const tx = Math.floor(st.x), ty = Math.floor(st.y), rad = Math.ceil(Math.max(W, H) / s / 2) + 2 + Math.ceil(Math.hypot(...camOff));
    for (const [k2, sv] of Object.entries(st.structs)) {
      if (!(sv.until > st.t || sv.lit) || !STRUCTS[sv.id].light) continue;
      const [sx, sy] = k2.split(',').map(Number);
      if (Math.abs(sx - tx) > rad || Math.abs(sy - ty) > rad) continue;
      if (sv.id === 'camino') { // la fiamma illumina la stanza dal davanti della bocca, e si ferma contro i muri
        const [a, c] = N4DIR[focolareDir(sx, sy)], cx = sx + .5 - a * .55, cy = sy + .5 - c * .55, now = performance.now(), fl = .95 + Math.sin(now / 90) * .02 + Math.sin(now / 230 + sx) * .03, r = STRUCTS.camino.light;
        lights.push({ x: cx * s - rox, y: cy * s - roy, r: s * r * fl, poly: lightRays(cx, cy, 0, Math.PI, r, 72, e.b?.poly ? e.b : null).map(([x, y]) => [x * s - rox, y * s - roy]), soft: s * .5, warm: true, glow: .34 }); continue; }
      lights.push({ x: (sx + .5) * s - rox, y: (sy + .5) * s - roy, r: s * STRUCTS[sv.id].light * (sv.lit ? 1 : 0.95 + Math.sin(performance.now() / 90) * 0.04), warm: true });
    }
    for (const h of Object.values(st.casette || {})) if (h.until > st.t && !isPocket(st.x) && Math.abs(h.x - tx) < rad && Math.abs(h.y - ty) < rad) lights.push({ x: (h.x + .5) * s - rox, y: (h.y + .5) * s - roy, r: s * (h.up.pareti && !st.su ? 3 : 4.5), k: .8, warm: true }); // la stufetta sull'albero
    if (!isPocket(st.x)) for (const q of Object.values(st.quadri || {})) if (q.lit && q.door) lights.push({ x: q.door[0] * s - rox, y: q.door[1] * s - roy, r: s * 4.5, k: .75, warm: true }); // le finestre accese di casa, viste da fuori
    if (!isPocket(st.x)) luciFuochi(lights, s, rox, roy);
    for (const cp of cps) lights.push({ x: cp.x * s - rox, y: cp.y * s - roy, r: s * 11 }); // fari e lampeggianti illuminano la strada
    // velo di polvere nucleare
    ctx.fillStyle = `rgba(70,55,40,${0.12 + Math.min(.18, e.outside / 60)})`; ctx.fillRect(0, 0, W, H);
    drawDarkness(ctx, W, H, Math.max(0, Math.min(casaOn ? .16 : darkMax, dark)), lights);
    if (casaOn && dayL < .8) { ctx.fillStyle = `rgba(255,190,96,${.1 * (1 - dayL)})`; ctx.fillRect(0, 0, W, H); // la luce calda delle lampadine: solo dentro, fuori dai muri resta buio
      ctx.fillStyle = `rgba(6,7,11,${.92 * (1 - dayL)})`; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(e.b.x0 * s - rox, e.b.y0 * s - roy, e.b.w * s, e.b.h * s); ctx.fill('evenodd'); }
    if (!e.b && !dv && !bino) for (const b of doorsNear(9)) { // le porte vicine: un segno che si vede anche al buio
      const [dx, dy, dw = 1] = b.door, hz = b.facing === 'top' || b.facing === 'bottom', [ox2, oy2] = [b.front[0] - dx, b.front[1] - dy], cx = dx + (hz ? dw : 1) / 2 + ox2 * .95, cy = dy + (hz ? 1 : dw) / 2 + oy2 * .95;
      const d = Math.hypot(cx - st.x, cy - st.y), k = Math.max(0, Math.min(1, (9 - d) / 3)) * (.55 + .25 * Math.sin(nowT / 420)), lk = st.knownLocked?.[dx + ',' + dy] && tileAt(dx, dy, st.mods).o === O.DOOR_LOCKED;
      ctx.save(); ctx.translate(cx * s - rox, cy * s - roy); ctx.rotate(Math.atan2(-oy2, -ox2)); ctx.globalAlpha = k; ctx.strokeStyle = lk ? '#e07a5a' : '#f0d68a'; ctx.lineWidth = Math.max(2, s * .11); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); for (const q of [0, .28]) { ctx.moveTo((q - .3) * s, -s * .22); ctx.lineTo((q - .1) * s, 0); ctx.lineTo((q - .3) * s, s * .22); } ctx.stroke(); ctx.restore(); }
    if (st.tiri && !bino) segnaTiri(s, rox, roy, nowT, e.b);
    if (nitritoDa && !isPocket(st.x) && !bino) nitritoSegno(s, rox, roy, nowT);
    for (const cp of isPocket(st.x) ? [] : cpList(260)) { const off = cpCarOff(cp); if (!off) continue; const m = { ...cp, x: cp.x + Math.cos(cp.ang) * off, y: cp.y + Math.sin(cp.ang) * off }; drawFlashGlow(ctx, m, rox, roy, s, nowT, Math.max(0, Math.min(darkMax, dark))); } // l'auto che se ne va a sirene spiegate
    if (!e.b) drawIncendi(ctx, s, rox, roy, nowT, Math.max(0, Math.min(darkMax, dark)));
    for (const cp of cps) { // lampeggianti: sopra il buio, e un segnale al bordo dello schermo quando sono lontani
      const x = cp.x * s - rox, y = cp.y * s - roy, d = Math.hypot(cp.x - st.x, cp.y - st.y);
      if (x > -200 && y > -200 && x < W + 200 && y < H + 200) drawFlashGlow(ctx, cp, rox, roy, s, nowT, Math.max(0, Math.min(darkMax, dark)));
      if (!bino && (x < 20 || y < 20 || x > W - 20 || y > H - 20)) {
        const a = Math.atan2(y - H / 2, x - W / 2), R2 = Math.min(W, H) * 0.44, ex = Math.max(24, Math.min(W - 24, W / 2 + Math.cos(a) * R2 * 1.3)), ey = Math.max(24, Math.min(H - 24, H / 2 + Math.sin(a) * R2));
        const [fa, fb] = flashPhase(nowT, cp.id), dk = Math.max(0, Math.min(darkMax, dark)), near = Math.max(0, 1 - d / 460);
        if (fa || fb) { // il riflesso blu dei lampeggianti sul bordo dello schermo, più forte di notte e da vicino
          const gx = W / 2 + Math.cos(a) * Math.max(W, H) * .62, gy = H / 2 + Math.sin(a) * Math.max(W, H) * .62, rr = Math.max(W, H) * (.35 + near * .3);
          const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, rr); gr.addColorStop(0, `rgba(70,120,255,${(.15 + dk * .45) * (.4 + near * .6)})`); gr.addColorStop(1, 'rgba(40,80,220,0)');
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore();
        }
        ctx.fillStyle = fa || fb ? 'rgba(150,195,255,1)' : 'rgba(40,80,200,.8)'; ctx.beginPath(); ctx.arc(ex, ey, fa || fb ? 8 : 6, 0, 6.283); ctx.fill();
        ctx.font = '600 13px "IBM Plex Sans", sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.8)';
        const t = `Lampeggianti · ${Math.round(d / 10) * 10} m`, tw = ctx.measureText(t).width, tx = Math.max(8 + tw / 2, Math.min(W - 8 - tw / 2, ex)); ctx.textAlign = 'center';
        ctx.strokeText(t, tx, ey + 22); ctx.fillStyle = '#b4d0ff'; ctx.fillText(t, tx, ey + 22);
      }
    }
    drawWhistle(ctx, { s, ox: rox, oy: roy });
    if (nvgOn()) { const k = Math.max(.25, 1 - dayL); // il visore: tutto verde, con i bordi scuri
      ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(60,200,80,${.85 * k})`; ctx.fillRect(0, 0, W, H); ctx.restore();
      const gr = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .32, W / 2, H / 2, Math.max(W, H) * .62); gr.addColorStop(0, 'rgba(0,12,2,0)'); gr.addColorStop(1, 'rgba(0,12,2,.85)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
    if (smoke && !isPocket(st.x)) { const a = (performance.now() - smoke.t) / 1000; if (a > SMOKE_S) smoke = null; else {
      const f = Math.min(1, a / 2, (SMOKE_S - a) / 5); for (let i = 0; i < 16; i++) { const an = i * 2.4 + a * .05, d = Math.sqrt(i / 16) * SMOKE_R * .8 * Math.min(1, a / 2), x = (smoke.x + Math.cos(an) * d) * s - rox, y = (smoke.y + Math.sin(an) * d) * s - roy, r = s * 2.6;
        const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(176,178,174,${.42 * f})`); gr.addColorStop(1, 'rgba(176,178,174,0)'); ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); } } }
    if (pesca && view === 'local') renderPesca(s, rox, roy, Math.max(0, Math.min(darkMax, dark)));
    if (perf) drawPerf(ctx, meX, meY, s, perf.el);
    if (ster) { const giu = sterGiu(), sx = meX + (giu ? s * .75 : 0), sy = meY + (giu ? s * .1 : 0); if (giu) drawStereo(ctx, sx, sy, s, CASSETTE[ster.mc].col, ster.el * 2); if (ster.pronto) drawPerf(ctx, sx, sy + (giu ? s * .5 : 0), s, ster.el); }
    if (bombFx && performance.now() - bombFx.t < 1400) { // vampata della molotov o dell'esplosione
      const k = (performance.now() - bombFx.t) / 1400, bx = bombFx.x * s - rox, by = bombFx.y * s - roy, r = bombFx.area * s * (0.4 + k * 0.9);
      const gr = ctx.createRadialGradient(bx, by, 0, bx, by, r); gr.addColorStop(0, `rgba(255,240,200,${(1 - k) * .95})`); gr.addColorStop(.4, `rgba(255,${bombFx.k === 'molotov' ? 120 : 170},40,${(1 - k) * .8})`); gr.addColorStop(1, 'rgba(80,30,10,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(bx, by, r, 0, 6.283); ctx.fill();
      if (bombFx.k !== 'molotov') { ctx.strokeStyle = `rgba(255,230,200,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx, by, r * 1.6, 0, 6.283); ctx.stroke(); }
    }
    if (st.drone && !bino) { // il drone: lui, la sua ripresa in piccolo, e un cerchio attorno a chi ha già visto, anche al buio e dietro i muri
      if (!isPocket(st.x)) drawDrone(ctx, st.drone, rox, roy, s, nowT);
      const ids = new Set(st.scout.live.map(m => m.id)); ctx.lineWidth = 2; ctx.font = '600 11px "IBM Plex Sans",sans-serif'; ctx.textAlign = 'center';
      for (const n of npcs) { if (n.hp <= 0 || !ids.has(n.cp ? 'c' + n.cp : 'n' + n.group) || Math.hypot(n.x - st.x, n.y - st.y) > 200) continue;
        let x = n.x * s - rox, y = n.y * s - roy; const off = x < 0 || y < 0 || x > W || y > H; x = Math.max(16, Math.min(W - 16, x)); y = Math.max(16, Math.min(H - 16, y));
        ctx.strokeStyle = ctx.fillStyle = MARK[scoutMark('', n.type, 1, n, 0, 0).c][1]; ctx.beginPath(); ctx.arc(x, y, off ? 7 : 12 + Math.sin(nowT / 200) * 2, 0, 6.283); ctx.stroke();
        if (!off) ctx.fillText(ndef(n).n.toLowerCase(), x, y - 18); }
    }
    if (dayL < 1 && day() <= 2 && !e.b) { // a sud, il bagliore degli incendi di Milano
      const gr = ctx.createLinearGradient(0, H, 0, H * 0.3); gr.addColorStop(0, `rgba(190,70,25,${0.2 * (1 - dayL)})`); gr.addColorStop(1, 'rgba(190,70,25,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    }
    const rk = rainK(), w = wx();
    if (!e.b && day() <= 3 && !rk && !(w.precip > .05)) drawAsh(ctx, W, H, dt, 1 - (day() - 1) * 0.35);
    if (rk) drawRain(ctx, W, H, dt, rk * (e.b ? 0.35 : 1), .3);
    else if (w.precip > 0.02) { const k = w.precip * (e.b ? 0.35 : 1);
      if (w.phase !== 'neve') drawRain(ctx, W, H, dt, k * (w.phase === 'nevischio' ? .6 : 1), w.wind);
      if (w.phase !== 'pioggia') drawSnow(ctx, W, H, dt, k * (w.phase === 'nevischio' ? .6 : 1), w.wind); }
    if (!e.b && w.fog > 0 && !bino) drawFog(ctx, W, H, w.fog, s, 1 - dayL, meX, meY);
    drawBolts(ctx, W, H, !!e.b);
    { const k = 1 - (performance.now() - doorT) / 320; if (k > 0) { ctx.fillStyle = `rgba(8,8,10,${k})`; ctx.fillRect(0, 0, W, H); } } // il passaggio dalla porta
    if (osmWaiting) { const t1 = 'Carico la mappa reale di questa zona…', t2 = osmWaitT > 20 ? 'La prima volta in una zona nuova ci vuole un po\': scarico case, strade, sentieri e fiumi veri.' : 'Case, strade, sentieri e fiumi veri.';
      ctx.font = '600 16px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'center'; const w = Math.max(ctx.measureText(t1).width, (ctx.font = '13px "IBM Plex Sans", sans-serif', ctx.measureText(t2).width)) + 40;
      ctx.fillStyle = 'rgba(15,16,18,.88)'; ctx.fillRect(W / 2 - w / 2, H / 2 - 110, w, 58); ctx.fillStyle = '#efe7d6'; ctx.font = '600 16px "IBM Plex Sans", sans-serif'; ctx.fillText(t1, W / 2, H / 2 - 84); ctx.fillStyle = '#a9a294'; ctx.font = '13px "IBM Plex Sans", sans-serif'; ctx.fillText(t2, W / 2, H / 2 - 64); }
    // la freccia: all'inizio verso casa, poi solo verso un obiettivo scelto sulla mappa (serve una carta)
    const goal = st.homeAt && !st.home ? [st.homeAt, 'Casa'] : st.goal ? [[st.goal.x, st.goal.y], st.goal.n] : null;
    if (view === 'local' && goal && !aim && !bino) {
      const dx = goal[0][0] - gx(), dy = goal[0][1] - gy(), a = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
      const R = Math.min(W, H) * 0.36, ax = meX + Math.cos(a) * Math.min(R, d * s), ay = meY + Math.sin(a) * Math.min(R, d * s);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(a); ctx.fillStyle = '#e8d27a'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-4, 0); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.font = '600 13px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)'; const gl = `${goal[1]} ${d >= 1000 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(d) + ' m'}`; ctx.strokeText(gl, ax, ay + 24); ctx.fillStyle = '#e8d27a'; ctx.fillText(gl, ax, ay + 24);
    }
    if (view === 'local' && st.drone && !aim && !bino) drawRadar(ctx);
    if (view === 'local') renderBino(s, rox, roy, cps);
    if (view === 'local') renderAim(e, s, rox, roy, snowA, Math.max(0, Math.min(darkMax, dark)));
    if (view === 'local' && hoverMouse && !modalOpen && !aim && !bino && !pesca) {
      const lab = hoverNpc ? (hoverNpc.state === 'friend' ? `${st.dog?.name || 'Il tuo cane'} · clic destro` : (hoverNpc.type === 'cane' || NPC_DEF[hoverNpc.type].dom && !NPC_DEF[hoverNpc.type].wild) && hoverNpc.state !== 'chase' ? `${NPC_DEF[hoverNpc.type].n} · clic destro: avvicinati` : `${ndef(hoverNpc).n} · corre ${(NPC_DEF[hoverNpc.type].run / WALK).toFixed(1)}× il tuo passo · clic destro: attacca`) : hoverTile ? (place ? 'Clic sinistro: costruisci qui' : (tileLabel(hoverTile[0], hoverTile[1]) ? tileLabel(hoverTile[0], hoverTile[1]) + ' · clic destro' : null)) : null;
      if (lab) { ctx.font = '600 13px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'left'; const w = ctx.measureText(lab).width; ctx.fillStyle = 'rgba(15,16,18,.85)'; ctx.fillRect(hoverMouse[0] + 14, hoverMouse[1] + 10, w + 14, 24); ctx.fillStyle = hoverNpc ? '#e07a5a' : '#efe7d6'; ctx.fillText(lab, hoverMouse[0] + 21, hoverMouse[1] + 27); }
    }
    if (view === 'local') {
      if ((hudTick += dt) > 0.25) { hudTick = 0; updateHud(); }
      const hint = perf || pesca ? null : bino ? 'Mouse o WASD: guarda · Rotellina: zoom · Tab: il prossimo · Clic: obiettivo · Clic destro: abbassa' : aim ? 'Clic sinistro o F: spara · Tab: altro bersaglio · Rotellina: zoom · Clic destro o Spazio: abbassa l\'arma' : place ? `Clic sinistro: piazza ${STRUCTS[place.r.struct].n} · Esc: annulla` : path ? null : describeTarget();
      $('hint').hidden = !hint; if (hint) $('hint').textContent = hint;
    }
  }
  if (view === 'sub') drawSub(ctx, W - sideW(), H, { kx: gx() * TILE, ky: gy() * TILE, know: subKnow, names: namesAt, huts: knowHuts() && RIFUGI, bande: bandeNote(), giorno: st.t / 1440, fuochi: fuochiMappa(curBig), ...meteMappa }, curBig, { showRad, decay: decay(hoursSinceBlast()) });
  if (view === 'main') drawMain(ctx, W - sideW(), H, { kx: gx() * TILE, ky: gy() * TILE, visited: st.visited, know: bigKnow, names: namesAt, huts: knowHuts() && RIFUGI, bande: bandeNote(), giorno: st.t / 1440, fuochi: fuochiCitta(), goal: meteMappa.goal }, { showRad, decay: decay(hoursSinceBlast()) });
  if ((view === 'sub' || view === 'main') && (hudTick += dt) > 0.5) { hudTick = 0; if (view === 'sub') subAspetta(); $('clock').textContent = `Giorno ${day()} · ${fmtTime()}`; }
}
const sideW = () => $('side').hidden ? 0 : $('side').offsetWidth + 28;

// ================= INPUT =================
addEventListener('pointerdown', () => initMusic());
sfxLog(m => log(m, '#a79f90'));
addEventListener('keydown', e => {
  initMusic();
  const k = e.key.toLowerCase();
  if (view === 'intro' && (k === 'enter' || k === ' ')) { e.preventDefault(); return nextIntro(); }
  if (k === 'escape') { if (perf) return endPerf(); if (pesca && !modalOpen) return endPesca(); if (modalOpen) return closeModal(); if (place) { place = null; return log('Costruzione annullata.'); } if (bino && view === 'local') return endBino(); if (aim && view === 'local') return endAim(); if (view === 'sub' || view === 'main') return backToLocal(); if (view === 'local' && !combat) return openPause(); }
  if (k === 'p' && !combat && ['local', 'sub', 'main'].includes(view)) { if (modalOpen && $('mtitle').textContent === 'In pausa') return closeModal(); if (!modalOpen) return openPause(); }
  if (view === 'sub' && k === 'm') return backToLocal();
  if (view !== 'local') return;
  if (perf && !'ny+-='.includes(k) && !['shift', 'tab', 'control', 'alt', 'meta'].includes(k)) { endPerf(); if (k === ' ' || k === ',') return e.preventDefault(); } // qualunque altra azione: smetti di suonare
  if (pesca && !modalOpen && !combat) { // Spazio ferra e tira; zoom, luce, musica e pannello non disturbano; qualunque altra azione: smetti
    if (k === ' ') { e.preventDefault(); if (!e.repeat) premiPesca(); return; }
    if (!'nyt+-='.includes(k) && !['shift', 'tab', 'control', 'alt', 'meta'].includes(k)) endPesca(); }
  if (combat) { e.preventDefault(); return combatKey(k); }
  if (modalOpen) { if ('icmrhkoubl'.includes(k)) closeModal(); else return; }
  if (k === 'b' && e.shiftKey) { if (!e.repeat) bino ? endBino() : startBino(); return; }
  if (bino) { // mentre osservi: i tasti di movimento spostano lo sguardo, gli altri ti fanno abbassare il binocolo
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { e.preventDefault(); keys[k] = true; return; }
    if (k === 'tab') { e.preventDefault(); return binoNext(e.shiftKey ? -1 : 1); }
    if (['+', '=', '-'].includes(k)) return binoMag(k === '-' ? -1 : 1);
    if (['shift', 'control', 'alt', 'meta', 'n', 'y'].includes(k)) { if (k.length > 1) return; } else endBino();
  }
  if (k === ' ') { e.preventDefault(); if (!e.repeat) aim ? endAim() : startAim(); return; }
  if (aim) { if (k === 'f') { if (!e.repeat) aimShoot(); return; } if (k === 'tab') { e.preventDefault(); return aimNext(e.shiftKey ? -1 : 1); } }
  keys[k] = true; keys.shift = e.shiftKey;
  if (k === 'e') { if (st.drive) exitVeh(); else if (e.shiftKey && !place && !st.su && !isPocket(st.x) && (st.boat || nearWater()) && !doorHere()) openPesca(); else interact(); }
  if (k === 'q') drinkSource();
  if (k === 'f') { st.hidden = false; attack(); }
  if (k === 'z') toggleSneak();
  if (k === 'k') openSkills();
  if (k === 'g') forage();
  if (k === 'v') toggleHorse();
  if (k === '.') whistle();
  if (k === ',') openPlay();
  if (k === 'n' && e.shiftKey) return sterKey();
  if (k === 'n') log(toggleMusic() ? 'Musica accesa.' : 'Musica spenta.');
  if (k === 'y') log(toggleSfx() ? 'Effetti sonori accesi.' : 'Effetti sonori spenti.');
  if (k === 'tab') { e.preventDefault(); togglePanel(); }
  if (k === 'x') tryHide();
  if (k === 't' && e.shiftKey) return toggleNvg();
  if (k === 't') { if (!hasLight()) return log('Non hai niente per fare luce: una torcia, una lampada o una torcia improvvisata (ramo, stoffa e benzina).'); gev('light'); st.lightOff = !st.lightOff; if (!st.lightOff) st.nvg = false; log(st.lightOff ? 'Luce spenta: più difficile vederti, e vedere.' : 'Luce accesa.'); }
  if (k === 'i') openInventory();
  if (k === 'o') openAllInventory();
  if (k === 'u') openEquip();
  if (k === 'b') openWeapons();
  if (k === 'c') openCraft();
  if (k === 'j') openDiary();
  if (k === 'm') { keys = {}; if (hasDetailMap()) openZoneMap(); else openSubMap(); }
  if (k === 'l') openGoals();
  if (k === 'r') e.shiftKey ? openMil() : openRadio();
  if (k === 'h' || k === '?') { if (st.diff === 'semplice') openGuide(); else openHelp(); }
  if (k === 'guida') openGuide();
  if (k === '+' || k === '=') setZoom(zoom + 4);
  if (k === '-') setZoom(zoom - 4);
  if (k.startsWith('arrow') || k === ' ') e.preventDefault();
});
addEventListener('keyup', e => { if (e.key === ' ' && pesca) pesca.giu = false; keys[e.key.toLowerCase()] = false; keys.shift = e.shiftKey; });
addEventListener('blur', () => { keys = {}; if (pesca) pesca.giu = false; });


let drag = null;
cv.addEventListener('mousedown', e => { if (view === 'main') drag = { x: e.clientX, y: e.clientY, cx: mainView.cx, cy: mainView.cy, moved: false }; });
addEventListener('mouseup', e => {
  if (pesca && e.button === 0) pesca.giu = false;
  if (view === 'main' && drag && !drag.moved) { mainView.sel = mainPick(W - sideW(), H, cvX(e), e.clientY); updateMainSide(); }
  drag = null;
});
cv.addEventListener('mousemove', e => {
  if (view === 'main') {
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; mainView.cx = drag.cx - dx / mainView.sc; mainView.cy = drag.cy - dy / mainView.sc; }
    mainView.hover = mainPick(W - sideW(), H, cvX(e), e.clientY);
  }
  if (view === 'sub') subView.hover = subPick(W - sideW(), H, curBig, cvX(e), e.clientY);
});
cv.addEventListener('wheel', e => {
  const f = e.deltaY < 0 ? 1.15 : 1 / 1.15;
  if (view === 'main') { e.preventDefault(); mainView.sc = Math.max(0.8, Math.min(30, mainView.sc * f)); }
  else if (view === 'sub') { e.preventDefault(); subZoomAt(W - sideW(), H, curBig, cvX(e), e.clientY, f); }
  else if (view === 'local' && !modalOpen && !combat) { e.preventDefault(); if (bino) return binoMag(e.deltaY < 0 ? 1 : -1); if (aim) { aim.z = Math.max(.6, Math.min(3, aim.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12))); return; } setZoom(e.deltaY < 0 ? Math.max(zoom + 1, zoom * 1.12) : Math.min(zoom - 1, zoom / 1.12)); }
}, { passive: false });
cv.addEventListener('click', e => {
  if (view === 'sub') { const h = subPick(W - sideW(), H, curBig, cvX(e), e.clientY); if (h) { subView.sel = h; updateSubSide(); } }
});
let hoverMouse = null;
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('mousedown', e => {
  if (view !== 'local' || modalOpen) return;
  if (perf) endPerf();
  if (pesca) { if (e.button === 0) premiPesca(); if (e.button === 2) rilancia(cvX(e), e.clientY); return; }
  if (bino) { if (e.button === 0) binoGoal(); if (e.button === 2) endBino(); return; }
  if (aim) { if (e.button === 0) aimShoot(); if (e.button === 2) endAim(); return; }
  if (e.button === 0 && onRadar(cvX(e), e.clientY)) return openScout();
  if (e.button === 0) onLeftClick(cvX(e), e.clientY, e.shiftKey || e.detail >= 2); // doppio clic: corre
  if (e.button === 2) onRightClick(cvX(e), e.clientY, e.shiftKey);
});
cv.addEventListener('mousemove', e => {
  if (view !== 'local') { hoverMouse = null; return; }
  if (aim?.lock) { const [ax, ay] = aim.from ||= [cvX(e), e.clientY]; if (Math.hypot(cvX(e) - ax, e.clientY - ay) > 8) aim.lock = null; } // muovi il mouse: torni a mirare a mano
  hoverMouse = [cvX(e), e.clientY];
  const p = screenToTile(cvX(e), e.clientY);
  hoverNpc = p ? npcAtPoint(p[0], p[1]) : null;
  hoverTile = p ? [Math.floor(p[0]), Math.floor(p[1])] : null;
});
cv.addEventListener('mouseleave', () => { hoverMouse = null; hoverTile = null; hoverNpc = null; });

// ================= SCHERMATE =================
let introI = 0, typeTimer = null, stopScene = null;
// il nome del personaggio, scelto prima dell'antefatto
let pendingName = 'Il sopravvissuto', pendingDiff = 'normale';
const NAMES = ['Luca', 'Marta', 'Andrea', 'Giulia', 'Davide', 'Elena', 'Matteo', 'Chiara', 'Stefano', 'Sara', 'Paolo', 'Anna', 'Fabio', 'Laura', 'Marco', 'Silvia'];
const heroName = () => (st && st.name) || pendingName;
function askName() {
  try { const d = localStorage.getItem(SAVE + '.diff'); if (DIFF[d]) pendingDiff = d; } catch { }
  openModal('Chi sei?', `<p class="need">Scegli il nome del tuo personaggio.</p>
    <form id="nameForm" class="nameform"><input id="nameIn" maxlength="24" autocomplete="off" spellcheck="false" placeholder="Il tuo nome" aria-label="Nome del personaggio" value="${esc(localStorage.getItem(SAVE + '.name') || '')}">
    <button class="pri" type="submit">Inizia</button></form>
    <h4 class="dh">Difficoltà</h4><div class="diffs" role="radiogroup" aria-label="Difficoltà">${Object.entries(DIFF).map(([k, v]) => `<button type="button" role="radio" class="diff${k === pendingDiff ? ' on' : ''}" aria-checked="${k === pendingDiff}" data-d="${k}"><b>${v.n}</b><small>${v.d}</small></button>`).join('')}</div>
    <h4 class="dh">Dove vivi</h4><div class="diffs" role="radiogroup" aria-label="Casa del personaggio">
      <button type="button" role="radio" class="diff${WORLD ? '' : ' on'}" aria-checked="${!WORLD}" data-w="0"><b>Casatenovo</b><small>La storia originale: casa in Brianza, il maneggio a due passi.</small></button>
      <button type="button" role="radio" class="diff${WORLD ? ' on' : ''}" aria-checked="${!!WORLD}" data-w="1"><b>Un'altra casa</b><small>Un altro personaggio, ovunque nel Nord Italia: la storia è la stessa, le mappe ripartono da lì.</small></button></div>
    <div id="wBox" ${WORLD ? '' : 'hidden'} style="margin-top:8px">
      <label class="need" for="wHome">Casa (latitudine, longitudine)</label>
      <div class="nameform" style="margin:4px 0 8px"><input id="wHome" placeholder="45.4642, 9.1900" autocomplete="off" value="${WORLD ? `${WORLD.home.lat}, ${WORLD.home.lon}` : ''}"><button type="button" id="wGps">La mia posizione</button></div>
      <label class="need" for="wStart">Dove si ferma l'auto il giorno 0 (facoltativo: altrimenti a circa 1 km da casa)</label>
      <div class="nameform" style="margin:4px 0 6px"><input id="wStart" placeholder="45.4590, 9.1980" autocomplete="off" value="${WORLD?.start ? `${WORLD.start.lat}, ${WORLD.start.lon}` : ''}"></div>
      <p class="need" id="wMsg">Su Google Maps: clic destro sul punto e copia le coordinate. Solo nel Nord Italia, fra Alpi e Appennino. Al primo avvio il gioco scarica le mappe di quella zona.</p></div>`, b => {
      let wSel = !!WORLD;
      b.querySelectorAll('#wHome, #wStart').forEach(x => x.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); b.querySelector('#nameForm').requestSubmit(); } });
      b.querySelectorAll('[data-w]').forEach(x => x.onclick = () => { wSel = x.dataset.w === '1'; b.querySelectorAll('[data-w]').forEach(y => { y.classList.toggle('on', y === x); y.setAttribute('aria-checked', y === x); }); b.querySelector('#wBox').hidden = !wSel; });
      b.querySelector('#wGps').onclick = () => { const m = b.querySelector('#wMsg'); if (!navigator.geolocation) { m.textContent = 'Il browser non dà la posizione: scrivila a mano.'; return; }
        m.textContent = 'Chiedo la posizione al browser…'; navigator.geolocation.getCurrentPosition(p => { b.querySelector('#wHome').value = `${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}`; m.textContent = 'Posizione presa.'; }, () => { m.textContent = 'Posizione non disponibile: scrivila a mano.'; }, { timeout: 10000 }); };
      b.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { pendingDiff = x.dataset.d; b.querySelectorAll('[data-d]').forEach(y => { y.classList.toggle('on', y === x); y.setAttribute('aria-checked', y === x); }); b.querySelector('#nameIn').focus(); });
      const inp = b.querySelector('#nameIn'); setTimeout(() => inp.focus(), 30);
      b.querySelector('#nameForm').onsubmit = e => {
        e.preventDefault(); const v = inp.value.trim().replace(/\s+/g, ' ');
        if (!v) { inp.focus(); inp.classList.add('bad'); return; }
        let w = null;
        if (wSel) { const m = b.querySelector('#wMsg'), home = parseLL(b.querySelector('#wHome').value), sv = b.querySelector('#wStart').value.trim(), start = sv ? parseLL(sv) : null;
          const bad = t => { m.textContent = t; m.style.color = '#e07a5f'; };
          if (!home) return bad('Scrivi le coordinate di casa: latitudine, longitudine (per esempio 45.4642, 9.1900).');
          if (!inNorth(home)) return bad('Casa è fuori dalla mappa: il gioco copre il Nord Italia, fra le Alpi e l\'Appennino.');
          if (sv && !start) return bad('Non capisco le coordinate di partenza: latitudine, longitudine.');
          if (start && Math.hypot((start.lat - home.lat) * 111, (start.lon - home.lon) * 78) > 5) return bad('La partenza deve essere entro 5 km da casa: la storia comincia a piedi, a meno di un\'ora di cammino.');
          w = { home, start: start || undefined, place: townNear(home) }; }
        pendingName = v; try { localStorage.setItem(SAVE + '.name', v); localStorage.setItem(SAVE + '.diff', pendingDiff); } catch { }
        if (!sameWorld(w, WORLD)) return switchWorld(w, { new: { name: v, diff: pendingDiff } });
        closeModal(); startIntro();
      };
    });
}
// coordinate scritte a mano o copiate da Google Maps: "45.4642, 9.19" (anche con il punto e virgola o gli spazi)
function parseLL(t) { const m = String(t).trim().match(/^(-?\d+(?:[.,]\d+)?)\s*[,; ]\s*(-?\d+(?:[.,]\d+)?)$/); if (!m) return null;
  const lat = +(+m[1].replace(',', '.')).toFixed(6), lon = +(+m[2].replace(',', '.')).toFixed(6); return isFinite(lat) && isFinite(lon) ? { lat, lon } : null; }
const inNorth = p => p.lat > 43.7 && p.lat < 46.9 && p.lon > 6.7 && p.lon < 13.8;
const townNear = p => TOWNS.map(([n, la, lo]) => [n, Math.hypot((la - p.lat) * 111, (lo - p.lon) * 78)]).sort((a, b) => a[1] - b[1])[0]?.[0] || 'Casa';
// un altro mondo: le mappe ripartono dalla casa del personaggio, quindi il gioco si ricarica e poi prosegue da solo
const PENDING = SAVE + '.pending';
function switchWorld(w, then) {
  try { if (w) localStorage.setItem(WORLD_KEY, JSON.stringify(w)); else localStorage.removeItem(WORLD_KEY); sessionStorage.setItem(PENDING, JSON.stringify(then)); }
  catch { return log('Spazio del browser esaurito: non riesco a cambiare personaggio.', '#d04a3a'); }
  closeModal(); $('load').hidden = false; $('loadtxt').textContent = w ? `Preparo le mappe attorno a ${w.place}…` : 'Preparo le mappe di Casatenovo…';
  setTimeout(() => location.reload(), 50);
}
function startIntro() {
  view = 'intro'; show('title', false); show('intro', true); introI = 0; showIntro();
}
function showIntro() {
  const s = introText(introI); $('idate').textContent = s.date; $('itext').textContent = '';
  if (stopScene) stopScene();
  stopScene = playScene($('icv'), s.scene); initMusic(); introScene(s.scene);
  const p = $('ipanel'); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop');
  $('idots').innerHTML = LORE.map((_, i) => `<i class="${i === introI ? 'on' : i < introI ? 'done' : ''}"></i>`).join('');
  let n = 0; clearInterval(typeTimer);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { $('itext').textContent = s.text; return; }
  typeTimer = setInterval(() => { n += 2; $('itext').textContent = s.text.slice(0, n); if (n >= s.text.length) clearInterval(typeTimer); }, 22);
}
function introText(i) { const s = LORE[i]; return { ...s, text: s.text.replaceAll('{nome}', pendingName) }; }
function nextIntro() {
  const s = introText(introI);
  if ($('itext').textContent.length < s.text.length) { clearInterval(typeTimer); $('itext').textContent = s.text; return; }
  introI++; if (introI >= LORE.length) return beginGame(true); showIntro();
}
$('iNext').onclick = nextIntro; $('iSkip').onclick = () => beginGame(true);

function beginGame(fresh) {
  clearInterval(typeTimer); if (stopScene) { stopScene(); stopScene = null; } introScene(null); show('intro', false); show('title', false);
  if (fresh) {
    const old = load(); backup = { kept: old && JSON.stringify(old), own: false }; // la partita di prima: torna se esci senza salvare questa
    st = newState(); st.name = pendingName; st.diff = pendingDiff; setSite(null); pezziCaricati().forEach(armiPezzo); clearLots(); clearNpcs(); resetCheckpoints(); cpById.clear(); sasq = null;
    // giorno 0: sei in auto sulla strada, a circa un chilometro da casa
    const hl = homeLot(), lot = getLot(hl[0], hl[1], st.mods), b = lot.blds.find(x => x.kind === 'casa_tua') || lot.blds[0];
    st.homeAt = b ? [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2] : [15, 15];
    if (WORLD) { const [hx, hy] = homeTile(), h = realHomeB(); st.homeAt = h ? [(h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2] : [hx + .5, hy + .5]; st.homeFix = h ? 1 : 0; }
    st.world = WORLD || null;
    // dove è finita la tua roba: te lo ricordi, ma la casa è sottosopra
    st.homeStash = {};
    for (const [id, n, places] of HOME_GEAR) { const pl = places[Math.random() * places.length | 0]; (st.homeStash[pl] = st.homeStash[pl] || {})[id] = n; }
    // l'auto si ferma sulla provinciale, poco meno di un chilometro a sud-est di casa (coordinate GPS)
    const [sx, sy] = toKm(START_GPS.lon, START_GPS.lat);
    let spot = findSpot(Math.floor(sx / TILE), Math.floor(sy / TILE));
    st.x = spot[0] + 0.5; st.y = spot[1] + 0.5; st.visited['0,0'] = 1;
  }
  if (tuaArmonica()) setTimeout(() => log('In fondo a una tasca ritrovi la tua armonica a bocca. Quando devi aspettare, suonala: virgola (,).', '#e8d27a'), 2200);
  isolaMolo(); ensureEq(); buildSprites(zoom); document.querySelector('#panel .ptitle').textContent = heroName();
  view = 'local'; hudVisible(true); updateHud();
  const card = $('daycard'); $('daytxt').textContent = `Giorno ${day()}`; $('daysub').textContent = fresh ? `${heroName()} · 19 dicembre 2026, ore 16:15` : `Bentornato, ${heroName()}`;
  card.style.opacity = 1; show('daycard', true);
  setTimeout(() => { card.style.opacity = 0; setTimeout(() => show('daycard', false), 1300); }, 1600);
  if (fresh) {
    setTimeout(function apri() { if (perf) return setTimeout(apri, 1000); if (!modalOpen && st.t < BLAST_MIN + 30) openModal('Devi tornare a casa', `<p>Giri la chiave. Niente. Il cruscotto resta spento, il motore non dà nemmeno un colpo. L'auto non ripartirà più.</p>
      <p>Stamattina a casa c'erano tutti. Adesso non sai niente: se stanno bene, se sono riusciti a chiudersi dentro, se qualcuno li ha portati via. Il telefono è morto e non c'è nessuno a cui chiedere.</p>
      <p>Casa è a meno di un chilometro, oltre i campi. È l'unico posto dove puoi scoprire cosa è successo alla tua famiglia. Devi arrivarci il prima possibile: fra mezz'ora sarà buio, e poi comincerà a cadere la cenere. L'auto resta qui: da adesso sei a piedi.</p>
      <p class="need">Segui l'indicatore giallo. Clic per camminare, doppio clic per correre. Tieniti lontano dai lampeggianti dei posti di blocco.</p>`); }, 3300);
    setTimeout(() => log('L\'auto è morta. Casa è a meno di un chilometro: segui l\'indicatore. Doppio clic per correre.', '#e8d27a'), 2200);
    setTimeout(() => log('Fra mezz\'ora inizierà la ricaduta. Devi essere al chiuso.', '#d0643a'), 6000);
    setTimeout(() => log('Premi H per l\'aiuto. Con M allarghi la vista alla mappa dell\'esagono e poi al Nord Italia.'), 10000);
    setTimeout(() => log('In tasca hai la tua armonica a bocca. Quando devi aspettare, suonala: virgola (,).'), 16000);
  }
  save(); if (!fresh) keepPoint();
}
function slotsHtml(mode) {
  const fmtAt = t => new Date(t).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const auto = load();
  let h = '<div class="slots">';
  if (mode === 'load' && auto) h += `<div class="slot"><div><b>Salvataggio automatico</b><small>Giorno ${Math.floor(auto.t / 1440)} · ore ${String(Math.floor(auto.t % 1440 / 60)).padStart(2, '0')}:${String(Math.floor(auto.t % 60)).padStart(2, '0')} · salute ${Math.round(auto.hp)}</small></div><button data-load="0">Carica</button></div>`;
  for (let i = 1; i <= SLOTS; i++) {
    const r = slotInfo(i);
    h += `<div class="slot${r ? '' : ' empty'}"><div><b>Slot ${i}${r && r.name ? ' · ' + esc(r.name) : ''}${r && r.diff ? ' · ' + esc(r.diff) : ''}</b><small>${r ? `Giorno ${r.day} · ore ${r.time} · salute ${r.hp}${r.where ? ' · ' + esc(r.where) : ''}<br>salvato il ${fmtAt(r.at)}` : 'vuoto'}</small></div>
      ${mode === 'save' ? `<button data-save="${i}" class="${r ? '' : 'pri'}">${r ? 'Sovrascrivi' : 'Salva qui'}</button>` : `<button data-load="${i}" ${r ? '' : 'disabled'}>Carica</button>`}${r ? `<button data-del="${i}" title="Elimina lo slot ${i}" aria-label="Elimina lo slot ${i}">✕</button>` : ''}</div>`;
  }
  return h + '</div>';
}
function bindSlots(b, mode, again) {
  b.querySelectorAll('[data-save]').forEach(x => x.onclick = () => { const i = +x.dataset.save; if (slotInfo(i) && x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Confermi?'; x.classList.add('pri'); return; } if (saveSlot(i)) again(); });
  b.querySelectorAll('[data-load]').forEach(x => x.onclick = () => { const i = +x.dataset.load, r = i ? slotInfo(i)?.st : load(); if (r) loadGame(r); });
  b.querySelectorAll('[data-del]').forEach(x => x.onclick = () => { if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Elimina?'; return; } try { localStorage.removeItem(slotKey(+x.dataset.del)); } catch { } again(); });
}
function loadGame(data) {
  if (!sameWorld(data.world || null, WORLD)) return switchWorld(data.world || null, { load: true, data });
  closeModal(); document.getElementById('death')?.remove();
  if (combat) { combat = null; show('combat', false); }
  if (pesca) { pesca = null; show('pesca', false); }
  sterStop(); isolaZitto(); clearLots(); clearNpcs(); resetCheckpoints(); cpById.clear(); keys = {}; path = null; action = null; aim = null; endBino(); place = null; env = null; waterC.k = ''; waterWas = 0; setAlto(null); odC.x = 1e9; sasq = null;
  st = JSON.parse(JSON.stringify(data)); setSite(st.centroLot); pezziCaricati().forEach(armiPezzo);
  beginGame(false);
  if (isPocket(st.x) && isFocolare(STRUCT_IDS[tileAt(Math.floor(st.x), Math.floor(st.y), st.mods).o - O.STRUCT])) { // salvataggi di prima dei camini: eri proprio lì
    const x = Math.floor(st.x), y = Math.floor(st.y), q = N4DIR.map(([a, c]) => [x + a, y + c]).find(([a, c]) => passable(a, c)); if (q) { st.x = q[0] + .5; st.y = q[1] + .5; } }
  log(`Partita caricata: giorno ${day()}, ore ${fmtTime()}.`, '#8fb36a');
}
function openLoadMenu(back) {
  const again = () => openModal('Carica partita', slotsHtml('load') + (back ? '<div class="row"><button id="pBack">Indietro</button></div>' : ''), b => { bindSlots(b, 'load', again); if (back) b.querySelector('#pBack').onclick = back; });
  again();
}
function openPause() {
  if (view !== 'local' && view !== 'sub' && view !== 'main') return;
  if (combat) return;
  const menu = () => openModal('In pausa', `<p class="need">Il tempo è fermo. ${esc(heroName())} · difficoltà ${DF().n.toLowerCase()} · giorno ${day()}, ore ${fmtTime()}. La partita si salva anche da sola ogni ora di gioco.</p>
    <div class="pmenu"><button class="pri" id="pRes">Riprendi <kbd>P</kbd></button><button id="pSave">Salva partita</button><button id="pLoad">Carica partita</button><button id="pAudio">Volume</button><button id="pHelp">Aiuto</button><button id="pQuit">Salva ed esci al menu</button><button id="pDrop">Esci senza salvare</button></div>`, b => {
      b.querySelector('#pRes').onclick = closeModal;
      b.querySelector('#pSave').onclick = saveMenu;
      b.querySelector('#pLoad').onclick = () => openLoadMenu(menu);
      b.querySelector('#pAudio').onclick = () => openAudio(menu);
      b.querySelector('#pHelp').onclick = () => { closeModal(); pressKey('h'); };
      b.querySelector('#pQuit').onclick = () => quitToTitle();
      b.querySelector('#pDrop').onclick = dropMenu;
    });
  const dropMenu = () => {
    const k = backup.kept && JSON.parse(backup.kept), lost = k && backup.own ? st.t - k.t : 0;
    const txt = !backup.own ? `Questa partita non l'hai mai salvata: se esci adesso la perdi tutta.${k ? ` Con «Continua» ritrovi quella di prima${k.name ? `, di ${esc(k.name)}` : ''}: giorno ${day(k)}, ore ${fmtTime(k)}.` : ''}`
      : `Con «Continua» riprenderai da giorno ${day(k)}, ore ${fmtTime(k)}. ${lost >= 1 ? `Perdi quello che hai fatto da allora: ${fmtH(lost / 60)} di gioco.` : 'Da allora non è passato quasi niente.'}`;
    openModal('Esci senza salvare', `<p>${txt}</p><p class="need">${backup.own ? 'Anche il salvataggio automatico torna a quel punto. ' : ''}I tuoi slot restano come sono.</p>
      <div class="row"><button id="pBack" class="pri">Indietro</button><button id="pDropOk">Esci senza salvare</button></div>`, b => {
      b.querySelector('#pBack').onclick = menu;
      b.querySelector('#pDropOk').onclick = () => quitToTitle(true);
    });
  };
  const saveMenu = () => openModal('Salva partita', slotsHtml('save') + '<div class="row"><button id="pBack">Indietro</button></div>', b => { bindSlots(b, 'save', saveMenu); b.querySelector('#pBack').onclick = menu; });
  menu();
}
// volume della musica e degli effetti: vale per tutte le partite, il browser se lo ricorda
function openAudio(back) {
  if (perf) endPerf();
  const rows = [
    { id: 'vMus', n: 'Musica', d: 'La colonna sonora', off: 'spenta', on: musicOn, vol: musicVol, set: setMusicVol },
    { id: 'vSfx', n: 'Effetti sonori', d: 'Armi, passi, porte, animali, pioggia, motori, gli strumenti che suoni e lo stereo', off: 'spenti', on: sfxOn, vol: sfxVol, set: setSfxVol, test: () => sfxDoor(false) },
  ];
  openModal('Volume', `<div class="vols">${rows.map(r => `<div class="vol"><label for="${r.id}"><b>${r.n}</b><small>${r.d}</small></label><output for="${r.id}"></output><input type="range" id="${r.id}" min="0" max="100" step="5"></div>`).join('')}</div>
    <div class="row"><button id="pBack">${back ? 'Indietro' : 'Chiudi'}</button></div>`, b => {
    for (const r of rows) {
      const i = b.querySelector('#' + r.id), o = i.previousElementSibling; let keep = r.vol();
      const paint = () => { const t = +i.value ? `${i.value}%` : r.off; o.textContent = t; i.setAttribute('aria-valuetext', t); i.style.setProperty('--v', i.value + '%'); };
      i.value = r.on() ? Math.round(r.vol() * 100) : 0; paint();
      i.oninput = () => { r.set(i.value / 100, keep); paint(); };
      i.onchange = () => { if (+i.value) keep = r.vol(); r.test?.(); }; // quando lasci il cursore, un colpo di porta per sentire quanto è forte
    }
    b.querySelector('#pBack').onclick = back || closeModal;
  });
}
function quitToTitle(drop = false) {
  endBino();
  if (!drop) save();
  closeModal(); if (view === 'sub' || view === 'main') backToLocal();
  view = 'title'; sfxEngine(null); hudVisible(false); show('side', false); clearNpcs(); musicUpdate({ danger: 0 });
  if (drop) try { if (backup.kept) localStorage.setItem(SAVE, backup.kept); else localStorage.removeItem(SAVE); } catch { }
  $('bCont').hidden = !load(); $('bLoad').hidden = !anySaves(); show('title', true);
}
function die() {
  sting('death'); musicUpdate({ danger: 0 });
  view = 'dead'; sfxEngine(null); aim = null; endBino(); hudVisible(false); show('side', false); closeModal();
  try { localStorage.removeItem(SAVE); } catch { }
  const d = document.createElement('section'); d.id = 'death'; d.className = 'screen';
  d.innerHTML = `<div><h2>${st.captures >= 3 ? 'Portato via' : 'Sei morto'}</h2><p class="k">${esc(heroName())}</p><p>Giorno ${day()}, ore ${fmtTime()}. ${st.captures >= 3 ? 'Ti ha portato via ' : 'Ti ha ucciso '}${esc(st.cause || 'la terra desolata')}.</p><p class="k">Dose assorbita: ${Math.round(st.dose)} mSv · oggetti raccolti: ${st.stats.looted} · strutture costruite: ${st.stats.built}</p><div class="row" style="justify-content:center"><button class="pri" id="again">Ricomincia</button>${[1, 2, 3].some(i => slotInfo(i)) ? '<button id="dLoad">Carica un salvataggio</button>' : ''}</div></div>`;
  document.body.append(d);
  $('again').onclick = () => { d.remove(); askName(); };
  if ($('dLoad')) $('dLoad').onclick = () => openLoadMenu();
}

// accesso per i test dalla console
window.dbg = { pesca: { get stato() { return pesca; }, open: () => openPesca(), start: (x, y) => startPesca(x, y), ore: n => pescaOre(n), premi: () => premiPesca(), dove: k => dovePescare(k), cond: (x, y, e) => condizioni(x, y, e), no: () => pescaNo(), tick: dt => pescaTick(dt), end: () => endPesca() }, diario: t => openDiary(t), diarioStep: () => { raccT = 0; diarioStep(0); }, boats: () => [...blive.values()], boatScan: () => boatScan(), boatPanel: b => boatPanel(b), boatAct: (b, a) => boatAct(b, a), boatTo: (x, y) => boatTo(x, y, false), myBoat: () => myBoat(), leaveBoat: () => leaveBoat(), bTouch: b => bTouch(b), placeAt: (r, x, y) => { place = { r }; placeStruct(x, y); }, openCraft: () => openCraft(), cargoNpc: () => cargoNpc(), npcs, step: (dt, n = 1) => { for (let i = 0; i < n && view === 'local' && !modalOpen && !combat; i++) stepLocal(dt); }, path: (x, y) => startPath(x, y, false, false) && path.slice(), walkable: (x, y) => walkable(x, y), water: () => waterHere(), innerOf: b => innerOf(b, st.mods), goIn: b => goIn(b), goOut: () => goOut(), goToDoor: (x, y) => goToDoor(x, y, false), geoPos: () => [gx(), gy()], save: () => save(), load: d => loadGame(d), subSel: (dx, dy) => { const [kx, ky] = km(); subView.sel = curBig.list.slice().sort((a, b) => Math.hypot(a.cx - kx - dx, a.cy - ky - dy) - Math.hypot(b.cx - kx - dx, b.cy - ky - dy))[0]; updateSubSide(); }, stable: () => stablePanel(), home: () => homeGearPanel(), puddleAt: (x, y) => puddleAt(x, y), drink: () => drinkSource(), nearWater: () => nearWater(), cps: r => cpList(r || 3000), vis: n => visibility(n), lightOn: () => lightOn(), music: musicDebug, sting, back: () => backToLocal(), add: (k, n) => add(k, n), subKnow, bigKnow, spawn: (t, dx, dy, n, ex) => spawnGroup(t, st.x + dx, st.y + dy, n, Math.random, ex), dogPanel: n => dogPanel(n), animalPanel: n => animalPanel(n), lockedAnimals: b => lockedAnimals(b), dayLight: () => dayLight(), attack: () => attack(), lotKind, getLot: (x, y) => getLot(x, y, st.mods), tileAt: (x, y) => tileAt(x, y, st.mods), buildingAt: (x, y) => buildingAt(x, y, st.mods), get st() { return st; }, set: f => { f(st); env = null; }, train: (k, n, f) => train(k, n, f), sk: k => sk(k), forage: () => forage(), openSkills: () => openSkills(), throwBomb: k => throwBomb(k), openSubMap: () => openSubMap(), openMainMap: () => openMainMap(), interact: tgt => interact(tgt), use: k => useItem(k), weight, volume, comfortKg, capacity, attack2: n => attack(n), get combat() { return combat; }, sunElev, DF: () => DF(), passTime: (n, sl) => passTime(n, sl), saveSlot: i => saveSlot(i), slotInfo, openPause: () => openPause(), trySpawn: () => trySpawn(), sfx: () => sfxDebug(), sfxPlay: (k, p, d) => sfxPlay(k, p, d), bodies: r => bodiesNear(r || 60), bodyPanel: b => bodyPanel(b), hiddenFrom: n => hiddenFrom(n), people: () => st.people, peopleStep: () => peopleStep(), personPanel: n => personPanel(n.person, n, n.bldKey ? st.people?.[n.bldKey] : null), diary: () => openDiary(), homeRec: b => homeRec(b), knock: (b, x, y) => knockPanel(homeRec(b), x, y, () => {}), makePerson, cbAct: (a, x) => cbAct(a, x), petOrder: o => petOrder(o), goals: f => openGoals(f), goalsList, zone: () => openZoneMap(), horsePanel: n => horsePanel(n), whistle: () => { whistleT = -1e9; whistle(); }, dogNpc: () => dogNpc(), cargo: n => cargoPanel(n), myDog: n => myDogPanel(n), petsTick: () => petsTick(), horseNpc: () => horseNpc(), dogNpc: () => dogNpc(), mount: n => mountHorse(n), toggleHorse: () => toggleHorse(), homeList: () => openHomeList(), bunkerVisit: () => bunkerVisit(), centroAt: () => centroAt(), bunker: () => bunkerZone(), ctx: () => contextActions().map(a => a[1]), packDown: () => packDown(), packUp: () => packUp(), packPanel: () => packPanel(), openInv: () => openInventory(), dropAt: (x, y, id, n) => dropAt(x, y, id, n), cpStep: () => cpStep(), blds: k => realBldsOf(k), cpActive: c => cpActive(c), view: () => view, wait: () => openWait(), doWait: m => doWait(m), doSleep: (q, m) => doSleep(q, m), sleepRisk: () => sleepRisk(), sleepHere: () => sleepHere(), grazeAt: (x, y) => grazeAt(x, y), setTile: (x, y, o) => setTile(x, y, null, o), freeAnimal: n => freeAnimal(n), exitRoute: n => exitRoute(n), osm: () => ({ waiting: osmWaiting, t: osmWaitT, pend: [...osmPend.keys()], fail: [...osmFail.keys()] }), realCovers: (x, y) => realCovers(Math.floor(x / L), Math.floor(y / L)), horseSpot: (x, y) => horseSpot(x, y), collide: (x, y) => collide(x, y), bolts: () => bolts, thunder: (d, p) => sfxThunder(d, p), routeLeg: (ax, ay, bx, by) => legInfo(ax, ay, bx, by), empHere: (x, y) => empHere(x, y), lootFor: (k, t, kd) => lootFor(k, t, kd), carPanel: c => carPanel(c), empTick: () => { empT = 0; empTick(1); }, wx: (t, z) => wx(t ?? st.t, z ?? hereZ()), wxAt: (t, z) => wxAt(wxSeed(), t, z), wxSit: t => wxSit(wxSeed(), t ?? st.t), snowDepth: z => snowDepth(z), forecast: () => forecastText(), radio: () => openRadio(), icy: () => icy(), vlist: () => [...vlive.values()], vscan: () => vehScan(), vehPanel: v => vehPanel(v), vehAct: (v, a) => vehAct(v, a), driving: () => driving(), spawnVeh: (type, old, x, y, ang = 0) => { const v = makeVeh("t" + Math.random().toString(36).slice(2, 7), type, x, y, ang, { old, emp: empHere(x, y) }); v.keys = "in"; v.batt = 1; v.starter = 1; v.flat = 0; v.fuel = 30; vTouch(v); vehOccUpdate(); return v; }, vehGround: (v, x, y, a) => vehGround(v, x, y, a), roadFor: (x, y, a) => roadFor(x, y, a, roadsFor(VEH.fuoristrada), 12), keys: k => { keys = k || {}; }, openC: (k, n, it) => openContainer(k, n, it, true), allInv: () => openAllInventory(), tame: n => tamePanel(n), myPet: n => myDogPanel(n), guide: id => openGuide(id), guideTick: () => guideTick(true), guideFocus: () => guideFocus()?.id };
Object.assign(window.dbg, { sasq: () => sasq, sasqOra: () => { (st.sasq ||= { n: 0, fra: 0 }).fra = 0; sasqT = 0; }, urlo: () => { (st.sasq ||= { n: 0, fra: attesa(0) }).fraUrlo = 0; } });
Object.assign(window.dbg, { openRifugi: () => openRifugi(), rifValuta: () => rifValuta(), rifugi: RIFUGI, rifStep: dt => rifStep(dt) });
Object.assign(window.dbg, { horsePanel: n => horsePanel(n), stalle: { rifai: b => stallaRifai(b), info: b => stallaInfo(b), vicine: r => stalleVicine(r), chi: b => penRoster(b), step: () => nitritiStep() } });
Object.assign(window.dbg, { casettaPanel: (x, y) => casettaPanel(x, y), casettaAct: (x, y, a) => casettaAct(x, y, a), sali: h => sali(h), scendi: () => scendi(), grandeVicino: (x, y, r) => grandeVicino(x, y, r), attack: () => attack(), env: () => computeEnv() });
Object.assign(window.dbg, { barges: () => barges(), bargeSite: () => { bargeT = 0; bargeSite(1); }, bargeAct: (b, a) => bargeAct(b, a), bargePanel: b => bargePanel(b), bargeUse: o => bargeUse(o), bargeOn: () => bargeOn(), bargeTrip: (b, i, q) => { rottePanel(b); return bargeTrip(b, rotteC.L[i], q); }, rotteC: () => rotteC, bargeShore: b => bargeShore(b), campo: { lascia: () => lasciaAnimali(), riprendi: () => riprendiAnimali(), panel: () => campoPanel(), lasciati: () => lasciati(), ore: () => lasciati().map(campoOre) }, deckOf: b => deckOf(b), issabile: b => issabile(b), zoneOpen: () => openZoneMap(), computeEnv: () => computeEnv() });
Object.assign(window.dbg, { isola: { S: () => isolaS(), casa: () => isolaB(), inn: () => innerOf(isolaB(), st.mods), centro, OPERE, panel: () => isolaPanel(), act: a => isolaAct(a), use: o => isolaUse(o), net: () => isolaNet(), suona: m => isolaSuona(m), gram: () => gram, qui: () => isolaQui() } });
Object.assign(window.dbg, { centroSite: () => { centroT = 0; centroSite(1); }, centroVisit: () => centroVisit(), popSmoke: () => popSmoke(), toggleNvg: () => toggleNvg(), throwCheck: () => BOMB, armor: () => armor(), containerK: (x, y) => placeKind(x, y) });
Object.assign(window.dbg, { power: { nets: () => nets(), here: () => netHere(), open: k => openPower(k), act: (n, a, k) => powerAct(n, a, k, n.nodes.find(q => q.k === k)), quadro: () => quadroHere(), env: () => computeEnv(), raid: () => raidRate(computeEnv()) } });
Object.assign(window.dbg, { openStereo: k => openStereo(k), sterPlay: (k, l) => sterPlay(k, l), sterStop: w => sterStop(w), ster: () => ster });
Object.assign(window.dbg, { armi: () => ({ scelte: st.armi, viste: st.armiViste, vere: ['armeria', 'carabinieri'].flatMap(k => realBldsOf(k)) }), scopri: () => { spawnT = 0; }, mil: { staff: () => { staffT = 0; staffStep(1); return st.staff; }, open: r => openMil(r), listen: () => listenMil(), sig: () => milSig(), onda: r => milOnda(r)?.id, no: () => milNo(), goals: () => goalsList(), loot: (k, t, b) => lootFor(k, t, b), diary: () => openDiary(), near: k => nearestBld(k) } });
Object.assign(window.dbg, { capt: { ctx: () => captaCtx(), capta: () => capta(), ora: () => captaOra(), cerca: () => captaCerca(), st: () => captaSt(), scegli: scegliVoce, open: e => openRadio(e) } });
Object.assign(window.dbg, { tiri: { aim: n => startAim(n), get stato() { return aim; }, shoot: () => aimShoot(), end: () => endAim(), lista: () => tiriDaPrendere(), spend: (k, s) => trapSpend(k, s), startCombat: n => startCombat(n, 'player'), endCombat: h => endCombat(h) }, openSoli: () => openSoli(), soli: () => soli, soliNo: () => soliNo(), calm: () => calm() });
Object.assign(window.dbg, { openPlay: k => openPlay(k), startPerf: (i, m, n) => startPerf(i, m, n), perf: () => perf, openWait: () => openWait(), doWait: n => doWait(n) });
Object.assign(window.dbg, { roba: { volume: () => volume(), volCap: () => volCap(), hand: () => st.hand, inv: () => openInventory(), all: () => openAllInventory(), box: (k, n, o) => openContainer(k, n, o, true), places: () => movePlaces(), mezzi: () => [...vlive.values()] } });
Object.assign(window.dbg, { startBino: () => startBino(), endBino: () => endBino(), bino: () => bino, binoNext: k => binoNext(k), binoLook: (x, y) => { binoLook(x, y); bino.go = null; } });
Object.assign(window.dbg, { soc: { st: () => st, vern: () => { const v = [...vern.values()].find(v => v); return v && [v.x, v.y]; }, crollo: () => crollo(), bande: r => bandeTutte(r), bandaQui: () => bandaQui(), bandaStep: () => bandaStep(), crolloStep: () => crolloStep(), cpStep: () => cpStep(), cpList: r => cpList(r), milActive: c => milActive(c), milPanel: n => milPanel(n), cpVicino: () => cpVicino(), cpFruga: c => cpFruga(c), fuochi: () => fuochiQui(), fuochiStep: () => fuochiStep(), fuochiMappa: b => fuochiMappa(b), fuochiCitta: () => fuochiCitta(), bandExtra: (...a) => bandExtra(...a), spawnGroup: (...a) => spawnGroup(...a), personPanel: n => personPanel(n.person, n), tellNews: p => tellNews(p), bandaPersa: n => bandaPersa(n), openDiary: () => openDiary(), raggio, prob: probIncendio, casaDi: q => casaDi(q), fuocoNo: b => fuocoNo(b), computeEnv: () => computeEnv(), tierQui: () => tierQui() }, openScout: () => openScout(), droneStep: dt => droneStep(dt), farStep: dt => farStep(dt) });
Object.assign(window.dbg, { barr: (x, y, m) => barricade(x, y, m), barrPanel: (x, y) => barrPanel(x, y), barrAt: (x, y) => barrAt(x, y), raid: (n, sl) => raidStart(buildingAt(Math.floor(st.x), Math.floor(st.y), st.mods), sl, n), raidRate: () => raidRate(computeEnv()), siege: () => st.siege, sleepUi: () => sleep(.6), siegeTick: dt => siegeTick(dt), unbarr: (r, br) => unbarr(r, br), fighting: () => !!combat, ctxActs: () => contextActions() });
Object.assign(window.dbg, { mind: { tuVisto, pauraDi, menteDi, decidi, applica, trattaFine, resaPanel, viaRoute, gridaPorta, setVia, setResa } });
Object.assign(window.dbg, { startAim: n => startAim(n), endAim: () => endAim(), aimShoot: () => aimShoot(), aimNext: k => aimNext(k), aimNow: () => aim, aimW: () => aimW(), canSee: n => canSee(n), hitChance: n => hitChance(n, aimW()), alertNear: r => alertNear(r), toScreen: (x, y) => [(x * lastView.s - lastView.ox) * lastView.k, (y * lastView.s - lastView.oy) * lastView.k], trapStep: dt => trapStep(dt), trapHours: () => trapHours(), trapPanel: (x, y) => structPanel(x, y, structAt(x, y).id), trapRaid: (b, n, t) => trapRaid(b, n, t), raidStart: b => raidStart(b, false), presoPanel: n => presoPanel(n), recipe: (id, x, y) => { place = { r: RECIPES.find(r => r.struct === id) }; placeStruct(x, y); } });

// ================= AVVIO =================
(async () => {
  requestAnimationFrame(frame);
  try {
    avvio.passo('chiedo la mappa al server');
    startTitleFx($('tcv'), () => { const h = $('ttl'); h.classList.remove('flash'); void h.offsetWidth; h.classList.add('flash'); });
    await loadMap((bytes, cached, what) => {
      const mb = bytes / 1048576;
      avvio.passo(what === 'focus' ? 'il server prepara la mappa attorno a casa, la prima volta può volerci un paio di minuti' : 'carico la mappa');
      $('loadtxt').textContent = what === 'focus' ? `Preparo la mappa di dettaglio attorno a casa (${START.n}): la prima volta ci vuole qualche decina di secondi…` : cached ? `Mappa reale dalla cache: ${mb.toFixed(1)} MB` : `Scarico la mappa reale: ${mb.toFixed(1)} MB`;
      $('loadbar').firstElementChild.style.width = Math.min(100, mb / 1.4 * 100) + '%';
    });
    buildMainBitmap();
    await loadReal(); clearLots();
    $('loadbar').firstElementChild.style.width = '100%';
    $('loadtxt').textContent = `Mappa pronta (${landName(50)}, boschi, fiumi e laghi dal satellite).`;
    avvio.pronto(); $('load').hidden = true; show('tbtn', true);
    const saved = load();
    $('bCont').hidden = !saved; $('bLoad').hidden = !anySaves();
    $('bLoad').onclick = () => openLoadMenu(); $('bVol').onclick = () => openAudio();
    $('bNew').onclick = askName;
    $('bCont').onclick = () => { const s = load(); if (s) loadGame(s); };
    let pend = null; try { pend = JSON.parse(sessionStorage.getItem(PENDING) || 'null'); sessionStorage.removeItem(PENDING); } catch { }
    if (pend?.new) { pendingName = pend.new.name; pendingDiff = pend.new.diff; startIntro(); }
    else if (pend?.load && pend.data) loadGame(pend.data);
  } catch (err) {
    if (err.file) avvio.riprova({ file: err.file, perche: err.message }); else avvio.errore(err.message);
    console.error(err);
  }
})();
