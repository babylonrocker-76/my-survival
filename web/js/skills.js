// Abilità: si imparano (o si sbloccano con i manuali) e si allenano facendo le attività.
// Ogni abilità ha 5 livelli; superato un livello si sbloccano le abilità collegate.
export const LEVELS = [0, 10, 30, 70, 130, 220]; // xp per raggiungere il livello 0..5 (oltre 220 = livello 5)
export const LEVEL_NAMES = ['Principiante', 'Apprendista', 'Pratico', 'Esperto', 'Veterano', 'Maestro'];

export const BRANCHES = [
  ['sopravvivenza', 'Sopravvivenza', '#d0643a'],
  ['cibo', 'Cibo e animali', '#c99b4a'],
  ['tecnica', 'Tecnica', '#5fa3c9'],
  ['corpo', 'Corpo e combattimento', '#8fb36a'],
];
// id: { n, b: ramo, tier, req: [[id, livello]], d, train: come si allena, fx: [effetti per livello] }
export const SKILLS = {
  legna: { n: 'Taglialegna', b: 'sopravvivenza', tier: 0, d: 'Abbattere alberi e fare legna senza sprecare fiato.', train: 'Abbatti alberi, raccogli rami e legna secca.',
    fx: ['Base', '-10% tempo per abbattere', '+1 ciocco per albero', '-25% tempo', '+2 ciocchi per albero', 'Ogni albero dà anche rami extra'] },
  fuoco: { n: 'Fuoco', b: 'sopravvivenza', tier: 0, d: 'Accendere, alimentare e far durare un fuoco.', train: 'Accendi fuochi e alimentali.',
    fx: ['Base', 'Il fuoco dura il 15% in più', 'Ti basta un ramo in meno', 'Fuoco ad archetto: niente fiammiferi', 'Il fuoco dura il 45% in più', 'Fuoco dura il doppio'] },
  acqua: { n: 'Acqua pulita', b: 'sopravvivenza', tier: 1, req: [['fuoco', 1]], d: 'Bollire, filtrare, riconoscere l\'acqua meno contaminata.', train: 'Bolli e filtra acqua, raccogli la pioggia.',
    fx: ['Base', '-12% radiazioni dall\'acqua sporca', 'Filtro a carbone più efficace', '-36% radiazioni dall\'acqua sporca', 'Bollire richiede meno tempo', '-60% radiazioni dall\'acqua sporca'] },
  ripari: { n: 'Ripari', b: 'sopravvivenza', tier: 1, req: [['legna', 2]], d: 'Costruire giacigli, muri, barricate e rifugi.', train: 'Costruisci strutture.',
    fx: ['Muri di legno', 'Costruisci il 15% più in fretta', 'Rifugio schermato', 'Smontando recuperi tutto', 'Costruisci il 40% più in fretta', 'Ripari perfetti: il rifugio scherma di più'] },
  musica: { n: 'Musica', b: 'sopravvivenza', tier: 0, d: 'Suonare per far passare le ore, e per non pensarci. Chi ti ascolta si fida un po\' di più.', train: 'Suona la chitarra o l\'armonica mentre aspetti (virgola).',
    fx: ['Due melodie per strumento', 'Una melodia nuova per strumento', 'Un\'altra melodia per strumento', 'L\'ultima melodia, la più difficile', 'Suonando non ti stanchi quasi più', 'Chi ti ascolta si fida il doppio'] },
  cucina: { n: 'Cucina da campo', b: 'cibo', tier: 0, d: 'Cucinare quello che trovi senza buttare niente.', train: 'Cucina sul fuoco o sul fornello.',
    fx: ['Base', 'Il cibo nutre il 6% in più', 'Il cibo nutre il 12% in più', 'Il cibo cotto ha il 30% di radiazioni in meno', 'Il cibo nutre il 24% in più', 'Il cibo nutre il 30% in più'] },
  allevamento: { n: 'Animali', b: 'cibo', tier: 0, d: 'Nutrire, mungere, guadagnarsi la fiducia degli animali, cavalcare.', train: 'Nutri gli animali, mungi, raccogli uova, cavalca, addestra il tuo cane o il tuo lupo.',
    fx: ['Base', 'Più uova nel pollaio', 'Gli animali si fidano al primo pasto; puoi addomesticare un lupo solitario', 'Il galoppo stanca meno il cavallo', 'Latte doppio; puoi avvicinare un orso', 'Gli animali domestici ti seguono'] },
  equitazione: { n: 'Equitazione', b: 'cibo', tier: 1, req: [['allevamento', 1]], d: 'Stare in sella: assecondare il cavallo, risparmiargli il fiato, farlo correre di più.', train: 'Cavalca: al trotto e al galoppo impari più in fretta.',
    fx: ['Base', 'Trotto e galoppo +4%, il cavallo si stanca il 10% in meno', '+8%, -20%: al trotto non si stanca quasi più', '+12%, -30%: recupera il fiato più in fretta', '+16%, -40%', '+20%, -50%: tu e il cavallo siete una cosa sola'] },
  raccolta: { n: 'Piante e funghi', b: 'cibo', tier: 0, d: 'Riconoscere erbe commestibili e medicinali, bacche, frutti, castagne e funghi.', train: 'Cerca cibo ed erbe nella natura (G).',
    fx: ['Erbe e bacche comuni', 'Riconosci le erbe medicinali', 'Raccolto più ricco', 'Riconosci i funghi velenosi', 'Raccolto ancora più ricco', 'Trovi cibo quasi ovunque'] },
  coltivazione: { n: 'Orto e coltivazione', b: 'cibo', tier: 1, req: [['raccolta', 1]], d: 'Seminare, curare e raccogliere ortaggi anche dopo la cenere.', train: 'Costruisci orti e raccogli.',
    fx: ['Orto', 'L\'orto cresce più in fretta', '+1 verdura per raccolto', 'Recuperi sempre i semi', '+2 verdura', 'Raccolto ogni giorno e mezzo'] },
  trappole: { n: 'Trappole', b: 'cibo', tier: 1, req: [['legna', 1]], d: 'Costruire e nascondere trappole per la selvaggina, per gli animali grossi e per gli uomini.', train: 'Costruisci trappole, controllale, falle scattare.',
    fx: ['Lacci, pietre a caduta, punte e fili', '+15% catture; fosse, reti, tagliole, arco e balestra a filo', '+30% catture; pistole, fucili e bombe a filo', '+45%, a volte due prede; carica a filo', '+60%: trattengono di più, si vedono di meno', '+75%: quasi nessuno le vede in tempo'] },
  macellazione: { n: 'Macellazione', b: 'cibo', tier: 1, req: [['cucina', 1]], d: 'Ricavare tutto da un animale abbattuto.', train: 'Abbatti animali e ricava la carne.',
    fx: ['Base', '+1 carne', '+1 carne e la pelle', '+2 carne', '+3 carne', '+4 carne'] },
  conservazione: { n: 'Conservazione', b: 'cibo', tier: 2, req: [['cucina', 2], ['macellazione', 1]], d: 'Salare ed essiccare: cibo che dura mesi.', train: 'Prepara carne salata ed essiccata.',
    fx: ['Carne salata', 'Carne essiccata (senza sale)', 'Una porzione in più ogni 2', 'Il cibo conservato non perde valore', 'Una porzione in più', 'Scorte per l\'inverno'] },
  bricolage: { n: 'Bricolage', b: 'tecnica', tier: 0, d: 'Usare gli attrezzi e riparare quello che si rompe.', train: 'Crea oggetti con gli attrezzi e al banco da lavoro.',
    fx: ['Base', 'Stufa a legna', 'Lavori al banco il 20% più in fretta', 'Smontando recuperi di più', 'Lavori il 40% più in fretta', 'Maestro artigiano'] },
  scasso: { n: 'Scasso', b: 'tecnica', tier: 0, d: 'Aprire serrature e porte senza fare rumore.', train: 'Scassina, forza e sfonda porte chiuse.',
    fx: ['Base', '+6% di riuscita, 1 min in meno', '+12% di riuscita', '+18% e meno rumore', '+24% di riuscita', '+30%: quasi ogni porta cede'] },
  meccanica: { n: 'Meccanica', b: 'tecnica', tier: 1, req: [['bricolage', 2]], d: 'Smontare auto e motori, recuperare pezzi e carburante.', train: 'Smonta auto, recupera benzina e pezzi.',
    fx: ['Base', 'Più benzina dai serbatoi', 'Più pezzi dalle auto', 'Smonti in metà tempo', 'Batterie sempre recuperabili', 'Ogni rottame vale'] },
  elettricita: { n: 'Collegamenti elettrici', b: 'tecnica', tier: 2, req: [['meccanica', 1], ['bricolage', 2]], d: 'Cavi, batterie, inverter: riportare la corrente.', train: 'Costruisci e usa impianti elettrici, ricarica batterie.',
    fx: ['Impianto solare', 'Generatore', 'Colleghi il quadro di una casa con metà dei cavi', 'I generatori consumano il 30% in meno', 'Ricariche più veloci', 'Prolunghe da 30 metri invece di 15'] },
  chimica: { n: 'Chimica improvvisata', b: 'tecnica', tier: 2, req: [['bricolage', 2]], d: 'Trasformare quello che trovi: carburanti, prodotti agricoli e chimici. Rischioso.', train: 'Prepara molotov, composti e cariche.',
    fx: ['Molotov', 'Le molotov bruciano più a lungo', 'Composto instabile', 'Carica esplosiva', 'Meno incidenti', 'Cariche più potenti'] },
  resistenza: { n: 'Resistenza', b: 'corpo', tier: 0, d: 'Camminare a lungo e portare carichi pesanti.', train: 'Cammina e corri, soprattutto carico.',
    fx: ['Base', '+6 fiato, +1 kg comodo', '+12 fiato, +2 kg', '+18 fiato, +3 kg', '+24 fiato, +4 kg', '+30 fiato, +5 kg'] },
  furtivita: { n: 'Furtività', b: 'corpo', tier: 0, d: 'Muoversi senza farsi vedere né sentire.', train: 'Muoviti furtivo o resta nascosto con qualcuno nei paraggi.',
    fx: ['Base', 'Ti vedono il 7% meno', 'Ti vedono il 14% meno', 'Ti vedono il 21% meno', 'Ti vedono il 28% meno', 'Un\'ombra: il 35% meno'] },
  mischia: { n: 'Corpo a corpo', b: 'corpo', tier: 0, d: 'Usare lame, mazze e asce per difendersi.', train: 'Colpisci con armi da mischia.',
    fx: ['Base', '+10% danni', '+20% danni', '+30% danni', '+40% danni', '+50% danni'] },
  tiro: { n: 'Tiro', b: 'corpo', tier: 1, req: [['mischia', 1]], d: 'Armi da fuoco, arco, balestra e lancio.', train: 'Spara, scocca, lancia: contro un nemico, o contro un albero o un bersaglio per allenarti.',
    fx: ['Base', '+4% di centrare', '+8% di centrare', '+12% e tomahawk più lontano', '+16% di centrare', '+20% di centrare'] },
  soccorso: { n: 'Primo soccorso', b: 'corpo', tier: 1, req: [['resistenza', 1]], d: 'Fermare un\'emorragia, curare ferite e infezioni.', train: 'Usa bende e medicine.',
    fx: ['Base', 'Le cure rendono il 15% in più', 'Le cure rendono il 30% in più', 'Kit medico improvvisato', 'Le cure rendono il 60% in più', 'Le cure rendono il 75% in più'] },
};
export const MANUALS = {
  manuale_bushcraft: ['legna', 'fuoco', 'acqua', 'ripari'], manuale_caccia: ['trappole', 'macellazione', 'conservazione'],
  manuale_meccanica: ['bricolage', 'meccanica', 'chimica'], manuale_elettrico: ['elettricita'], manuale_soccorso: ['soccorso'], manuale_scasso: ['scasso'], manuale_botanica: ['raccolta', 'coltivazione'],
};

export function levelOf(xp) { let l = 0; for (let i = 1; i < LEVELS.length; i++) if (xp >= LEVELS[i]) l = i; return l; }
