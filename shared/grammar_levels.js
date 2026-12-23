/* ==========================================================================
   Grammar by level, A1 to C1: the summary shown on the roadmap page.

   Levels follow the Common European Framework (CEFR). Each point names the
   chapters that teach it ("ch"); the page links them once they are built.

   Each level:  level, name {en,hu}, can {en,hu} (what you can do),
                groups: [{ title {en,hu}, items: [{ en, hu, ex, ch }] }]
   "ex" is a short French example.
   ========================================================================== */
window.GRAMMAR_LEVELS = [
{level:'A1',name:{en:'Beginner',hu:'Kezdő'},
 can:{en:'Introduce yourself, ask and answer simple questions, talk about here and now.',hu:'Bemutatkozni, egyszerű kérdéseket feltenni és megválaszolni, az itt és mostról beszélni.'},
 groups:[
 {title:{en:'Verbs and tenses',hu:'Igék és igeidők'},items:[
  {en:'être and avoir in the present',hu:'être és avoir jelen időben',ex:'Je suis prof. J’ai trente ans.',ch:[1]},
  {en:'Regular -er verbs in the present',hu:'Szabályos -er igék jelen időben',ex:'Nous parlons français.',ch:[2]},
  {en:'-ir and -re verbs: finir, attendre',hu:'-ir és -re igék: finir, attendre',ex:'Ils finissent à six heures.',ch:[7]},
  {en:'aller, venir, faire, prendre',hu:'aller, venir, faire, prendre',ex:'Je vais au marché.',ch:[4]},
  {en:'vouloir, pouvoir, devoir; il faut',hu:'vouloir, pouvoir, devoir; il faut',ex:'Tu peux venir ? Il faut du sel.',ch:[6]},
  {en:'Reflexive verbs',hu:'Visszaható igék',ex:'Je me lève à sept heures.',ch:[7]},
  {en:'The near future: aller + infinitive',hu:'Közeli jövő: aller + főnévi igenév',ex:'Il va pleuvoir.',ch:[8]},
  {en:'First steps in the past: j’ai mangé, j’ai fait',hu:'Első lépések a múltban: j’ai mangé, j’ai fait',ex:'Hier, j’ai vu un film.',ch:[9,10]},
  {en:'The imperative for instructions',hu:'Felszólító mód utasításokhoz',ex:'Tournez à gauche.',ch:[4]}]},
 {title:{en:'Nouns, articles and adjectives',hu:'Főnevek, névelők, melléknevek'},items:[
  {en:'Masculine and feminine; un, une, le, la',hu:'Hím- és nőnem; un, une, le, la',ex:'un chat, une maison',ch:[1]},
  {en:'The plural: des, les',hu:'Többes szám: des, les',ex:'les fleurs',ch:[1]},
  {en:'Adjectives: agreement and position, colours',hu:'Melléknevek: egyeztetés, helyük, színek',ex:'une petite veste bleue',ch:[3]},
  {en:'ce, cet, cette, ces; quel',hu:'ce, cet, cette, ces; quel',ex:'Quelle veste ? Cette veste.',ch:[3]},
  {en:'Possessives: mon, ma, mes, notre, leur',hu:'Birtokosok: mon, ma, mes, notre, leur',ex:'ma sœur et leurs enfants',ch:[5]},
  {en:'du, de la, des; quantities with de',hu:'du, de la, des; mennyiség de-vel',ex:'du pain, un kilo de tomates',ch:[6]},
  {en:'à and de joining with le, les: au, aux, du, des',hu:'à és de összeolvadása: au, aux, du, des',ex:'Je vais au musée.',ch:[4]},
  {en:'Numbers, time and dates',hu:'Számok, idő, dátumok',ex:'le samedi 14 juin, à huit heures et demie',ch:[2,4,5]}]},
 {title:{en:'Pronouns',hu:'Névmások'},items:[
  {en:'Subject pronouns: je, tu, il, elle, on, nous …',hu:'Személyes névmások: je, tu, il, elle, on, nous …',ex:'On va au lac ?',ch:[1,8]},
  {en:'Stressed pronouns: moi, toi, lui, eux',hu:'Hangsúlyos névmások: moi, toi, lui, eux',ex:'Tu viens avec moi ?',ch:[9]}]},
 {title:{en:'Sentences and everyday phrases',hu:'Mondatok és mindennapi fordulatok'},items:[
  {en:'Negation: ne … pas, ne … jamais',hu:'Tagadás: ne … pas, ne … jamais',ex:'Je ne bois jamais de café.',ch:[2,7]},
  {en:'Questions: est-ce que, quand, où, comment, pourquoi',hu:'Kérdések: est-ce que, quand, où, comment, pourquoi',ex:'Pourquoi est-ce que tu ris ?',ch:[2,7]},
  {en:'c’est and il y a',hu:'c’est és il y a',ex:'Il y a un chat. C’est Caramel.',ch:[1]},
  {en:'Where: devant, entre, à côté de; en France, au Portugal',hu:'Hol: devant, entre, à côté de; en France, au Portugal',ex:'La station est en face du jardin.',ch:[4,8]},
  {en:'Order and frequency: d’abord, ensuite; souvent, parfois',hu:'Sorrend és gyakoriság: d’abord, ensuite; souvent, parfois',ex:'D’abord, je me lave.',ch:[7]},
  {en:'Weather, likes, invitations, j’ai mal à',hu:'Időjárás, tetszés, meghívás, j’ai mal à',ex:'Il fait beau. Tu veux venir ?',ch:[2,8,9]}]}]},

{level:'A2',name:{en:'Elementary',hu:'Alapfok'},
 can:{en:'Tell what happened, describe the past, make plans, deal with everyday services, write a short email.',hu:'Elmesélni, mi történt, leírni a múltat, terveket szőni, hétköznapi ügyeket intézni, rövid e-mailt írni.'},
 groups:[
 {title:{en:'Verbs and tenses',hu:'Igék és igeidők'},items:[
  {en:'Passé composé with avoir; irregular participles',hu:'Passé composé avoir-ral; rendhagyó igenevek',ex:'J’ai perdu mon portefeuille.',ch:[11]},
  {en:'Passé composé with être, agreement; reflexive verbs in the past',hu:'Passé composé être-vel, egyeztetés; visszaható igék múltja',ex:'Elle est partie. Je me suis levé.',ch:[12]},
  {en:'The imparfait, and imparfait or passé composé',hu:'Az imparfait, és imparfait vagy passé composé',ex:'Il pleuvait quand je suis arrivé.',ch:[13]},
  {en:'The simple future',hu:'Egyszerű jövő idő',ex:'Nous ferons une fête.',ch:[14]},
  {en:'The conditional for polite requests, wishes and advice',hu:'Feltételes mód: udvarias kérés, vágy, tanács',ex:'Pourriez-vous m’aider ?',ch:[17]},
  {en:'si + present + future',hu:'si + jelen + jövő',ex:'S’il pleut, nous resterons ici.',ch:[18]},
  {en:'venir de, être en train de',hu:'venir de, être en train de',ex:'Je viens d’arriver.',ch:[19]},
  {en:'The imperative with pronouns',hu:'Felszólító mód névmásokkal',ex:'Donne-le-moi !',ch:[15]}]},
 {title:{en:'Pronouns',hu:'Névmások'},items:[
  {en:'Direct object pronouns: le, la, les',hu:'Tárgyas névmások: le, la, les',ex:'Je la vois.',ch:[14]},
  {en:'Indirect object pronouns: lui, leur',hu:'Részes névmások: lui, leur',ex:'Je lui téléphone.',ch:[15]},
  {en:'y and en',hu:'y és en',ex:'J’y vais. J’en ai deux.',ch:[15]},
  {en:'Relative pronouns: qui, que, où',hu:'Vonatkozó névmások: qui, que, où',ex:'la ville où j’habite',ch:[17]}]},
 {title:{en:'Describing and comparing',hu:'Leírás és összehasonlítás'},items:[
  {en:'Comparisons: plus, moins, aussi … que',hu:'Összehasonlítás: plus, moins, aussi … que',ex:'Paris est plus grand que Lyon.',ch:[16]},
  {en:'The superlative; meilleur and mieux',hu:'Felsőfok; meilleur és mieux',ex:'C’est le meilleur café.',ch:[16]},
  {en:'Adverbs in -ment',hu:'-ment végű határozószók',ex:'Il parle lentement.',ch:[16]}]},
 {title:{en:'Sentences and linking',hu:'Mondatok és kapcsolás'},items:[
  {en:'Negation: ne … rien, personne, plus, jamais',hu:'Tagadás: ne … rien, personne, plus, jamais',ex:'Je n’ai rien vu.',ch:[11]},
  {en:'Time: depuis, il y a, pendant',hu:'Idő: depuis, il y a, pendant',ex:'J’habite ici depuis deux ans.',ch:[12,19]},
  {en:'Opinions: je pense que, à mon avis',hu:'Vélemény: je pense que, à mon avis',ex:'À mon avis, c’est trop cher.',ch:[18]},
  {en:'Linking: parce que, donc, alors, pourtant',hu:'Kötőszavak: parce que, donc, alors, pourtant',ex:'Il pleut, donc je reste.',ch:[18]},
  {en:'Writing an email',hu:'E-mail írása',ex:'Bonjour Paul, … Bises, Emma',ch:[19]}]}]},

{level:'B1',name:{en:'Intermediate',hu:'Középhaladó'},
 can:{en:'Handle most travel situations, tell experiences and plans, explain an opinion and give reasons.',hu:'A legtöbb utazási helyzetet megoldani, élményeket és terveket elmesélni, véleményt kifejteni és megindokolni.'},
 groups:[
 {title:{en:'Verbs and tenses',hu:'Igék és igeidők'},items:[
  {en:'The plus-que-parfait: what had happened before',hu:'Plus-que-parfait: ami korábban történt',ex:'Il était déjà parti.',ch:[21]},
  {en:'The present subjunctive after il faut que, je veux que',hu:'Kötőmód jelen ideje: il faut que, je veux que után',ex:'Il faut que tu viennes.',ch:[23]},
  {en:'The past conditional: j’aurais voulu',hu:'Múlt idejű feltételes mód: j’aurais voulu',ex:'J’aurais aimé le voir.',ch:[29]},
  {en:'si + imparfait + conditional',hu:'si + imparfait + feltételes mód',ex:'Si j’avais le temps, je voyagerais.',ch:[22]},
  {en:'The gérondif: en + -ant',hu:'Gérondif: en + -ant',ex:'Il chante en cuisinant.',ch:[24]},
  {en:'The passive voice',hu:'Szenvedő szerkezet',ex:'Le musée a été construit en 1900.',ch:[27]}]},
 {title:{en:'Pronouns',hu:'Névmások'},items:[
  {en:'Two pronouns together: je le lui donne',hu:'Két névmás együtt: je le lui donne',ex:'Je te l’envoie demain.',ch:[24]},
  {en:'dont; ce qui, ce que',hu:'dont; ce qui, ce que',ex:'le livre dont je parle',ch:[27]},
  {en:'Possessive and demonstrative pronouns: le mien, celui-ci',hu:'Birtokos és mutató névmások: le mien, celui-ci',ex:'Ce n’est pas ton sac, c’est le mien.',ch:[26]}]},
 {title:{en:'Reporting and linking',hu:'Függő beszéd és kapcsolás'},items:[
  {en:'Reported speech in the present: il dit que …',hu:'Függő beszéd jelen időben: il dit que …',ex:'Elle dit qu’elle est fatiguée.',ch:[25]},
  {en:'Cause and result: comme, grâce à, donc, c’est pourquoi',hu:'Ok és okozat: comme, grâce à, donc, c’est pourquoi',ex:'Comme il pleut, je reste.',ch:[28]},
  {en:'Contrast: mais, pourtant, par contre, alors que',hu:'Ellentét: mais, pourtant, par contre, alors que',ex:'Il est riche, pourtant il n’est pas heureux.',ch:[29]},
  {en:'Purpose: pour, pour que, afin de',hu:'Cél: pour, pour que, afin de',ex:'Je travaille pour voyager.',ch:[28]}]}]},

{level:'B2',name:{en:'Upper intermediate',hu:'Középfok'},
 can:{en:'Follow and join a detailed discussion, argue a point of view, write a clear structured text.',hu:'Részletes vitát követni és abban részt venni, álláspontot érvekkel alátámasztani, világosan szerkesztett szöveget írni.'},
 groups:[
 {title:{en:'Verbs and moods',hu:'Igék és módok'},items:[
  {en:'The subjunctive after feelings, doubt and conjunctions (bien que, avant que)',hu:'Kötőmód érzelem, kétely és kötőszavak után (bien que, avant que)',ex:'Bien qu’il soit tard, je reste.',ch:[31,32,34]},
  {en:'The past subjunctive',hu:'Kötőmód múlt ideje',ex:'Je suis content que tu sois venu.',ch:[33]},
  {en:'si + plus-que-parfait + past conditional',hu:'si + plus-que-parfait + múlt idejű feltételes mód',ex:'Si j’avais su, je serais venu.',ch:[33]},
  {en:'The future perfect: quand j’aurai fini',hu:'Befejezett jövő: quand j’aurai fini',ex:'Je t’appellerai quand j’aurai fini.',ch:[32]},
  {en:'Participle clauses: ayant fini, étant arrivé',hu:'Igeneves szerkezetek: ayant fini, étant arrivé',ex:'Ayant fini, il est sorti.',ch:[35]}]},
 {title:{en:'Reporting and nuance',hu:'Függő beszéd és árnyalás'},items:[
  {en:'Reported speech in the past: il a dit qu’il viendrait',hu:'Függő beszéd múltban: il a dit qu’il viendrait',ex:'Elle a dit qu’elle avait faim.',ch:[36]},
  {en:'Relative pronouns: lequel, auquel, duquel',hu:'Vonatkozó névmások: lequel, auquel, duquel',ex:'la raison pour laquelle je pars',ch:[37]},
  {en:'Concession: bien que, même si, quand même',hu:'Megengedés: bien que, même si, quand même',ex:'Même s’il pleut, on sortira.',ch:[34]},
  {en:'Expressing hypothesis: au cas où, à condition que',hu:'Feltevés: au cas où, à condition que',ex:'Prends un parapluie au cas où.',ch:[32,34]},
  {en:'Nominalisation in formal writing',hu:'Főnevesítés formális írásban',ex:'la hausse des prix (← les prix augmentent)',ch:[38]},
  {en:'The subjunctive in relative clauses and after a superlative',hu:'Kötőmód vonatkozó mondatban és felsőfok után',ex:'la meilleure offre que nous ayons reçue',ch:[39]},
  {en:'Building an argument: d’une part, certes … mais, en outre',hu:'Érvelés felépítése: d’une part, certes … mais, en outre',ex:'Certes, c’est cher, mais c’est solide.',ch:[38]},
  {en:'Verbs with à or de for work: postuler à, se charger de',hu:'Munkához kellő igék à vagy de vonzattal: postuler à, se charger de',ex:'Je me charge de prévenir le client.',ch:[31,32,33,34,35,36,37,38,39]}]}]},

{level:'C1',name:{en:'Advanced',hu:'Felsőfok'},
 can:{en:'Express yourself fluently and precisely, adapt your style, understand implicit meaning.',hu:'Folyékonyan és pontosan fogalmazni, a stílust a helyzethez igazítani, a rejtett jelentést is érteni.'},
 groups:[
 {title:{en:'Literary and formal tenses',hu:'Irodalmi és formális igeidők'},items:[
  {en:'The passé simple (to read, rarely to write)',hu:'Passé simple (olvasáshoz, írásban ritkán)',ex:'Il entra et s’assit.',ch:[41]},
  {en:'The imperfect subjunctive (to recognise)',hu:'Kötőmód imperfektje (felismeréshez)',ex:'Il fallait qu’il vînt.',ch:[48]},
  {en:'The conditional of reported fact in news',hu:'Feltételes mód a sajtóban (nem megerősített hír)',ex:'Le ministre aurait démissionné.',ch:[42]}]},
 {title:{en:'Style and precision',hu:'Stílus és pontosság'},items:[
  {en:'Inversion in formal questions and after peut-être, aussi',hu:'Inverzió formális kérdésben és a peut-être, aussi után',ex:'Peut-être viendra-t-il.',ch:[48]},
  {en:'Emphasis: c’est … qui, ce que … c’est',hu:'Kiemelés: c’est … qui, ce que … c’est',ex:'Ce qui me plaît, c’est sa franchise.',ch:[44]},
  {en:'Fine linking: néanmoins, en revanche, quoique, d’autant plus que',hu:'Árnyalt kapcsolás: néanmoins, en revanche, quoique, d’autant plus que',ex:'Il est fatigué, d’autant plus qu’il a mal dormi.',ch:[43,46]},
  {en:'Agreement of the past participle with avoir',hu:'A múlt idejű igenév egyeztetése avoir mellett',ex:'Les lettres qu’il a écrites',ch:[47]},
  {en:'Registers: familiar, standard, formal',hu:'Nyelvi regiszterek: bizalmas, köznyelvi, választékos',ex:'T’as vu ? / As-tu vu ?',ch:[45]},
  {en:'Idioms and rephrasing',hu:'Szólások és átfogalmazás',ex:'Le projet est tombé à l’eau.',ch:[49]},
  {en:'Verb and noun that belong together: mettre en œuvre, faire valoir',hu:'Összetartozó ige és főnév: mettre en œuvre, faire valoir',ex:'Nous avons tiré les leçons de cet échec.',ch:[41,42,43,44,45,46,47,48,49]}]}]}
];
