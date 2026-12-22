/* ==========================================================================
   Chapter 1, level A1: La nouvelle voisine (The new neighbour)
   Grammar: subject pronouns, être, avoir, un/une/le/la/l', plural, c'est, il y a

   This file is the chapter's content only. The page that shows it is
   ch01.html; the engine that runs it is ../shared/workbook.js.
   Format of every part: see README.md, "Chapter file format".
   ========================================================================== */
Workbook.chapter({
id:'ch01',n:1,level:'A1',
title:"La nouvelle voisine",
titles:{en:'The new neighbour',hu:'Az új szomszéd'},
blurb:{en:'Emma moves into a flat in Lyon. Every morning, a warm croissant is waiting in front of her door.',hu:'Emma beköltözik egy lyoni lakásba. Minden reggel egy meleg croissant várja az ajtaja előtt.'},
names:['Emma','Hugo','Lila','Caramel','Rosa','Lyon','Marseille'],   // keep their capital letter in "Build"

/* ---------- Story: two A4 pages ----------
   [French|English|Hungarian] = a phrase translated as one unit.
   Every other word is translated in "dict" below. */
pages:[
["Bonjour ! [Je m'appelle|My name is|A nevem] Emma. [J'ai vingt-six ans|I am twenty-six years old|Huszonhat éves vagyok]. Je suis anglaise, mais maintenant, j'habite en France, à Lyon. [Aujourd'hui|Today|Ma], [c'est|it is|ez] un grand jour : j'ai un nouvel appartement !",
"L'appartement est au numéro 7, rue des Lilas. C'est un vieil immeuble avec une porte bleue et des fenêtres blanches. [Il y a|There are|Van, vannak] quatre étages, mais [il n'y a pas d'|there is no|nincs]ascenseur. Mon appartement est [au troisième étage|on the third floor|a harmadik emeleten].",
"L'appartement est petit, mais il est joli. [Il y a|There is|Van] une cuisine, une chambre, une [salle de bains|bathroom|fürdőszoba] et un salon avec un balcon. Sur le balcon, [il y a|there is|van] une plante et une vieille chaise. Le soleil est là. Je suis contente.",
"Le premier soir, [il y a|there are|vannak] des cartons partout. Je suis fatiguée, mais je suis heureuse. Par la fenêtre, je regarde les toits de Lyon.",
"Dans l'immeuble, [il y a|there are|vannak] des voisins. [Au rez-de-chaussée|On the ground floor|A földszinten], [il y a|there is|van] une boulangerie. Le boulanger [s'appelle|is called|a neve] [Monsieur Petit|Mr Petit|Petit úr]. Il est grand et il a une moustache. [Au premier étage|On the first floor|Az első emeleten], [il y a|there is|van] une famille avec deux enfants, Hugo et Lila. [Au deuxième étage|On the second floor|A második emeleten], [il y a|there is|ott lakik] [Madame Rosa|Mrs Rosa|Rosa asszony]. Elle [a quatre-vingts ans|is eighty years old|nyolcvanéves] et elle a un perroquet.",
"Le premier matin, j'ouvre la porte. Surprise ! Devant la porte, [il y a|there is|van] un croissant. Un croissant chaud, dans un petit sac [en papier|made of paper|papír-]. [Il n'y a pas de|There is no|Nincs] message.",
"Je mange le croissant sur le balcon, avec un thé. Il est délicieux ! [En bas|Down below|Lent], dans la rue, [il y a|there are|vannak] des gens, des vélos et un petit chien. Le matin, Lyon est très belle.",
"« C'est pour moi ? [Qui est-ce|Who is it|Ki az] ? » Je regarde dans l'escalier. [Il n'y a personne|There is nobody|Nincs ott senki].",
"Le deuxième matin, [c'est la même chose|it's the same thing|ugyanez történik] : un croissant devant la porte. Le troisième matin aussi. J'ai une question : qui est mon ami secret ?"],
["Je suis curieuse. Je descends [au rez-de-chaussée|to the ground floor|a földszintre]. « Bonjour, [Monsieur Petit|Mr Petit|Petit úr] ! Les croissants devant ma porte, c'est vous ?",
"— Moi ? Non, [ce n'est pas|it is not|nem] moi, dit le boulanger. Mais j'ai un problème. Chaque matin, [j'ai un croissant de moins|I have one croissant fewer|eggyel kevesebb croissant-om van] ! »",
"Je monte [au premier étage|to the first floor|az első emeletre]. Les enfants sont dans l'escalier avec un ballon. « Hugo, Lila, vous avez un secret ?",
"— Non ! dit Lila. Nous avons un chien, pas un secret ! » Hugo rit. Ils sont adorables, mais [ce n'est pas eux|it isn't them|nem ők azok].",
"[Au deuxième étage|On the second floor|A második emeleten], la porte de [Madame Rosa|Mrs Rosa|Rosa asszony] est ouverte. Dans le salon, [il y a|there is|van] une cage avec un perroquet vert. « Croissant ! Croissant ! » crie le perroquet. [Madame Rosa|Mrs Rosa|Rosa asszony] est petite, elle a les cheveux blancs et des lunettes rouges. [C'est bizarre|That's strange|Ez furcsa]…",
"« Entrez, entrez ! dit [Madame Rosa|Mrs Rosa|Rosa asszony]. Vous êtes la nouvelle voisine ? Vous avez l'appartement de [Madame Blanche|Mrs Blanche|Blanche asszony] !",
"— Oui. Et [Madame Blanche|Mrs Blanche|Blanche asszony], elle est où ?",
"— Elle est à Marseille, chez sa fille. Mais son chat est toujours ici. [Il s'appelle|His name is|A neve] Caramel. Il est orange, il a les yeux verts et… il est très intelligent ! »",
"Le soir, je suis sur le balcon avec un thé. [Tout à coup|Suddenly|Hirtelen], j'ai une idée. Le lendemain, [à six heures du matin|at six in the morning|reggel hatkor], je suis derrière la porte. J'attends.",
"Et voilà ! Un chat orange monte l'escalier. Il a un croissant dans la bouche. C'est Caramel ! Il pose le croissant devant ma porte. Puis [il me regarde|he looks at me|rám néz] avec ses grands yeux verts. « Miaou ! »",
"« Caramel ! Tu es le voleur de croissants ! » Le chat est très fier. Pour lui, l'appartement est toujours sa maison, et le croissant, c'est un cadeau.",
"Maintenant, chaque matin, j'ai un croissant… et je paie [Monsieur Petit|Mr Petit|Petit úr]. Caramel a une nouvelle amie, et moi, j'ai un nouveau colocataire. Il est orange, il a quatre pattes, il dort sur mon lit et il adore les croissants."]],

/* ---------- Word translations: "french":["English","Hungarian"] ---------- */
dict:{
"petite":["small (feminine)", "kicsi (nőnem)"], "cheveux":["hair", "haj"], "blancs":["white", "fehér"], "lunettes":["glasses", "szemüveg"],
"rouges":["red", "piros"], 
"mange":["eat", "eszem"], "délicieux":["delicious", "finom"], "gens":["people", "emberek"], "vélos":["bikes", "biciklik"], "belle":["beautiful", "szép"],
"7":["seven", "hét"], "a":["has", "van neki (avoir)"], "adorables":["adorable, lovely", "imádnivalóak"], "adore":["loves", "imádja"],
"ai":["have", "van nekem (avoir)"], "ami":["friend", "barát"], "amie":["friend (a woman)", "barátnő"], "anglaise":["English (a woman)", "angol (nő)"],
"appartement":["flat", "lakás"], "ascenseur":["lift", "lift"], "attends":["wait", "várok"], "au":["at the, on the", "-nál, -on (à + le)"],
"aussi":["too, also", "is"], "avec":["with", "-val, -vel"], "avez":["have (you, polite or plural)", "van (Önnek, nektek)"], "avons":["have (we)", "van (nekünk)"],
"balcon":["balcony", "erkély"], "ballon":["ball", "labda"], "blanches":["white", "fehér"], "bleue":["blue", "kék"],
"bonjour":["hello, good morning", "jó napot, jó reggelt"], "bouche":["mouth", "száj"], "boulanger":["baker", "pék"], "boulangerie":["bakery", "pékség"],
"c'":["it, this (ce)", "ez (ce)"], "cadeau":["present", "ajándék"], "cage":["cage", "kalitka"], "caramel":["Caramel (the cat's name)", "Caramel (a macska neve)"],
"cartons":["boxes", "dobozok"], "chaise":["chair", "szék"], "chambre":["bedroom", "hálószoba"], "chaque":["each, every", "minden (egyes)"],
"chat":["cat", "macska"], "chaud":["warm", "meleg"], "chez":["at the home of", "-nál (otthon)"], "chien":["dog", "kutya"],
"colocataire":["flatmate", "lakótárs"], "contente":["happy, pleased (a woman)", "elégedett, boldog (nő)"], "crie":["shouts", "kiabál"], "croissant":["croissant", "croissant (kifli)"],
"croissants":["croissants", "croissant-ok"], "cuisine":["kitchen", "konyha"], "curieuse":["curious (a woman)", "kíváncsi (nő)"], "dans":["in", "-ban, -ben"],
"de":["of, from", "-ból, -nak a …-ja"], "derrière":["behind", "mögött"], "des":["some (plural of un, une)", "(néhány), többes számú névelő"], "descends":["go down", "lemegyek"],
"deux":["two", "kettő"], "deuxième":["second", "második"], "devant":["in front of", "előtt"], "dit":["says", "mondja"],
"dort":["sleeps", "alszik"], "elle":["she, it", "ő (nő), az"], "emma":["Emma", "Emma"], "en":["in (a country)", "-ban (országnév előtt)"],
"enfants":["children", "gyerekek"], "entrez":["come in (polite)", "jöjjön be"], "es":["are (you, friend)", "vagy (te)"], "escalier":["stairs", "lépcső"],
"est":["is", "van (être)"], "et":["and", "és"], "famille":["family", "család"], "fatiguée":["tired (a woman)", "fáradt (nő)"],
"fenêtre":["window", "ablak"], "fenêtres":["windows", "ablakok"], "fier":["proud", "büszke"], "fille":["daughter", "lánya"],
"france":["France", "Franciaország"], "grand":["big, tall", "nagy, magas"], "grands":["big", "nagy"], "habite":["live", "lakom"],
"heureuse":["happy (a woman)", "boldog (nő)"], "hugo":["Hugo", "Hugo"], "ici":["here", "itt"], "idée":["idea", "ötlet"],
"il":["he, it", "ő (férfi), az"], "ils":["they", "ők"], "immeuble":["block of flats", "bérház, társasház"], "intelligent":["clever", "okos"],
"j'":["I (je)", "én (je)"], "je":["I", "én"], "joli":["pretty", "csinos, szép"], "jour":["day", "nap"],
"l'":["the", "a, az"], "la":["the (feminine)", "a, az (nőnem)"], "le":["the (masculine)", "a, az (hímnem)"], "lendemain":["next day", "másnap"],
"les":["the (plural)", "a, az (többes)"], "lila":["Lila", "Lila"], "lilas":["lilacs (the street's name)", "orgonák (az utca neve)"], "lit":["bed", "ágy"],
"lui":["him", "ő, neki"], "lyon":["Lyon (a city in France)", "Lyon (francia város)"], "là":["there", "ott"], "ma":["my (feminine)", "az én …-m (nőnem)"],
"maintenant":["now", "most"], "mais":["but", "de"], "maison":["home, house", "otthon, ház"], "marseille":["Marseille (a city in France)", "Marseille (francia város)"],
"matin":["morning", "reggel"], "message":["message", "üzenet"], "miaou":["miaow", "miaú"], "moi":["me", "én"],
"mon":["my (masculine)", "az én …-m (hímnem)"], "monte":["go up, goes up", "felmegy"], "moustache":["moustache", "bajusz"], "non":["no", "nem"],
"nous":["we", "mi"], "nouveau":["new", "új"], "nouvel":["new (before a vowel)", "új (magánhangzó előtt)"], "nouvelle":["new (feminine)", "új (nőnem)"],
"numéro":["number", "szám"], "orange":["orange", "narancssárga"], "oui":["yes", "igen"], "ouverte":["open", "nyitva"],
"ouvre":["open", "kinyitom"], "où":["where", "hol"], "paie":["pay", "fizetek"], "par":["through", "-n át"],
"partout":["everywhere", "mindenhol"], "pas":["not", "nem"], "pattes":["paws, legs", "mancsok, lábak"], "perroquet":["parrot", "papagáj"],
"petit":["small", "kicsi"], "plante":["plant", "növény"], "porte":["door", "ajtó"], "pose":["puts down", "letesz"],
"pour":["for", "-nak, számára"], "premier":["first", "első"], "problème":["problem", "gond, probléma"], "puis":["then", "aztán"],
"quatre":["four", "négy"], "question":["question", "kérdés"], "qui":["who", "ki"], "regarde":["look at", "nézem"],
"rit":["laughs", "nevet"], "rue":["street", "utca"], "sa":["his, her (feminine)", "az ő …-ja (nőnem)"], "sac":["bag", "zacskó"],
"salon":["living room", "nappali"], "secret":["secret", "titok, titkos"], "ses":["his, her (plural)", "az ő …-i"], "soir":["evening", "este"],
"soleil":["sun", "nap (az égen)"], "son":["his, her (masculine)", "az ő …-ja (hímnem)"], "sont":["are", "vannak"], "suis":["am", "vagyok"],
"sur":["on", "-on, -en, rajta"], "surprise":["surprise", "meglepetés"], "thé":["tea", "tea"], "toits":["roofs", "háztetők"],
"toujours":["still, always", "még mindig, mindig"], "troisième":["third", "harmadik"], "très":["very", "nagyon"], "tu":["you (friend)", "te"],
"un":["a (masculine)", "egy (hímnem)"], "une":["a (feminine)", "egy (nőnem)"], "vert":["green", "zöld"], "verts":["green", "zöld"],
"vieil":["old (before a vowel)", "régi, öreg (magánhangzó előtt)"], "vieille":["old (feminine)", "régi, öreg (nőnem)"], "voilà":["there it is", "íme"], "voisine":["neighbour (a woman)", "szomszédasszony"],
"voisins":["neighbours", "szomszédok"], "voleur":["thief", "tolvaj"], "vous":["you (polite or plural)", "Ön, ti"], "yeux":["eyes", "szemek, szem"],
"à":["in, at, to", "-ban, -nál, -ba"], "étages":["floors", "emeletek"], "êtes":["are (you, polite or plural)", "van (Ön), vagytok"]},

/* ---------- The 40 words to learn (underlined in the story) ----------
   forms: other forms of the word that appear in the story
   ok:    other answers accepted in the word test
   note:  shown under the word
   quiet: taught, but not underlined (for words on almost every line) */
vocab:[
{name:{en:'In the building',hu:'A házban'},words:[
 {fr:"l'immeuble",en:'the block of flats',hu:'bérház, társasház',note:{en:'masculine: un immeuble',hu:'hímnemű: un immeuble'}},
 {fr:"l'appartement",en:'the flat',hu:'lakás',note:{en:'masculine: un appartement',hu:'hímnemű: un appartement'}},
 {fr:"l'étage",en:'the floor (storey)',hu:'emelet',forms:['étages'],note:{en:'masculine: un étage',hu:'hímnemű: un étage'}},
 {fr:"l'escalier",en:'the stairs',hu:'lépcső',note:{en:'masculine: un escalier',hu:'hímnemű: un escalier'}},
 {fr:'la porte',en:'the door',hu:'ajtó'},
 {fr:'la fenêtre',en:'the window',hu:'ablak',forms:['fenêtres']},
 {fr:'le balcon',en:'the balcony',hu:'erkély'},
 {fr:'la cuisine',en:'the kitchen',hu:'konyha'}]},
{name:{en:'People and animals',hu:'Emberek és állatok'},words:[
 {fr:'le voisin',en:'the neighbour',hu:'szomszéd',forms:['voisins','voisine'],ok:['la voisine'],note:{en:'a woman: la voisine',hu:'nő: la voisine'}},
 {fr:'le boulanger',en:'the baker',hu:'pék'},
 {fr:'la famille',en:'the family',hu:'család'},
 {fr:"l'enfant",en:'the child',hu:'gyerek',forms:['enfants'],note:{en:'un enfant (a boy), une enfant (a girl)',hu:'un enfant (fiú), une enfant (lány)'}},
 {fr:'la fille',en:'the daughter, the girl',hu:'lánya, lány'},
 {fr:"l'ami",en:'the friend',hu:'barát',forms:['amie'],ok:["l'amie"],note:{en:'a woman: l’amie',hu:'nő: l’amie'}},
 {fr:'le chat',en:'the cat',hu:'macska'},
 {fr:'le chien',en:'the dog',hu:'kutya'}]},
{name:{en:'Things',hu:'Tárgyak'},words:[
 {fr:'le croissant',en:'the croissant',hu:'croissant (kifli)',forms:['croissants']},
 {fr:'le sac',en:'the bag',hu:'zacskó, táska'},
 {fr:'le message',en:'the message',hu:'üzenet'},
 {fr:'le cadeau',en:'the present',hu:'ajándék'},
 {fr:'la plante',en:'the plant',hu:'növény'},
 {fr:'la chaise',en:'the chair',hu:'szék'},
 {fr:'le thé',en:'the tea',hu:'tea'},
 {fr:'le lit',en:'the bed',hu:'ágy'}]},
{name:{en:'Key verbs and phrases',hu:'Fontos igék és kifejezések'},words:[
 {fr:'être',en:'to be',hu:'lenni',quiet:true,forms:['suis','es','est','sommes','êtes','sont']},
 {fr:'avoir',en:'to have',hu:'birtokolni (van neki)',quiet:true,forms:['ai','as','a','avons','avez','ont']},
 {fr:'il y a',en:'there is, there are',hu:'van, vannak',forms:['il y a']},
 {fr:"c'est",en:'it is, this is',hu:'ez (…)',forms:["c'est"]},
 {fr:"s'appeler",en:'to be called',hu:'hívják valahogy',forms:["je m'appelle","s'appelle","il s'appelle"]},
 {fr:'habiter',en:'to live (somewhere)',hu:'lakni',forms:['habite']},
 {fr:'regarder',en:'to look at',hu:'nézni',forms:['regarde']},
 {fr:'monter',en:'to go up',hu:'felmenni',forms:['monte']}]},
{name:{en:'Describing',hu:'Milyen?'},words:[
 {fr:'petit',en:'small',hu:'kicsi',ok:['petite']},
 {fr:'grand',en:'big, tall',hu:'nagy, magas',forms:['grands'],ok:['grande']},
 {fr:'joli',en:'pretty',hu:'csinos, szép',ok:['jolie']},
 {fr:'vieux',en:'old',hu:'öreg, régi',forms:['vieil','vieille'],ok:['vieille'],note:{en:'vieil before a vowel, vieille for feminine words',hu:'magánhangzó előtt vieil, nőnemben vieille'}},
 {fr:'nouveau',en:'new',hu:'új',forms:['nouvel','nouvelle'],ok:['nouvelle'],note:{en:'nouvel before a vowel, nouvelle for feminine words',hu:'magánhangzó előtt nouvel, nőnemben nouvelle'}},
 {fr:'content',en:'happy, pleased',hu:'elégedett, boldog',forms:['contente'],ok:['contente']},
 {fr:'curieux',en:'curious',hu:'kíváncsi',forms:['curieuse'],ok:['curieuse'],note:{en:'feminine: curieuse',hu:'nőnemben: curieuse'}},
 {fr:'fier',en:'proud',hu:'büszke',ok:['fière']}]}],

/* ---------- Grammar: rule, table, examples, short exercise ----------
   targets: forms of the rule that the story uses (checked by tools/check.js)
   In tables, *word* is shown in red. */
grammar:[
{title:{en:'Who? Subject pronouns and être (to be)',hu:'Ki? Személyes névmások és az être (lenni)'},
 targets:['suis','es','est','êtes','sont'],
 text:{en:'French always needs a subject before the verb. Il is he, or it for a masculine thing; elle is she, or it for a feminine thing. In everyday speech, on means we. Vous is the polite you, and also you for more than one person.',
       hu:'A franciában az ige előtt mindig kell alany. Az il jelentése ő (férfi) vagy az (hímnemű dolog), az elle ő (nő) vagy az (nőnemű dolog). A beszélt nyelvben az on jelentése „mi”. A vous a magázó „Ön”, és több embernek szólva „ti” is.'},
 table:[[{en:'who',hu:'ki'},'être',{en:'meaning',hu:'jelentés'}],
  ['je','*suis*',{en:'I am',hu:'(én) vagyok'}],['tu','*es*',{en:'you are (a friend)',hu:'(te) vagy'}],['il, elle, on','*est*',{en:'he, she, it is; on: we are',hu:'(ő) …; on: (mi) vagyunk'}],
  ['nous','*sommes*',{en:'we are',hu:'(mi) vagyunk'}],['vous','*êtes*',{en:'you are (polite or plural)',hu:'(Ön) …, (ti) vagytok'}],['ils, elles','*sont*',{en:'they are',hu:'(ők) …'}]],
 examples:[{fr:'Je suis anglaise.',en:'I am English. (a woman)',hu:'Angol vagyok. (nő)'},{fr:'Le chat est orange.',en:'The cat is orange.',hu:'A macska narancssárga.'},{fr:'Nous sommes voisins.',en:'We are neighbours.',hu:'Szomszédok vagyunk.'},{fr:'Vous êtes la nouvelle voisine ?',en:'Are you the new neighbour?',hu:'Ön az új szomszédasszony?'}],
 drill:[
  {en:'I am tired.',hu:'Fáradt vagyok.',fr:'Je ___ fatigué.',a:'suis'},
  {en:'You are very kind. (a friend)',hu:'Nagyon kedves vagy.',fr:'Tu ___ très gentil.',a:'es'},
  {en:'We are in the kitchen.',hu:'A konyhában vagyunk.',fr:'Nous ___ dans la cuisine.',a:'sommes'},
  {en:'The children are on the balcony.',hu:'A gyerekek az erkélyen vannak.',fr:'Les enfants ___ sur le balcon.',a:'sont'},
  {en:'Are you the new neighbour? (polite)',hu:'Ön az új szomszéd?',fr:'Vous ___ le nouveau voisin ?',a:'êtes'}]},
{title:{en:'avoir (to have), and how old you are',hu:'avoir (birtokolni) és az életkor'},
 targets:['ai','a','avons','avez'],
 text:{en:'Avoir means to have. French also uses it where English says to be: for your age (j’ai vingt ans, I am twenty), for hunger and for cold (j’ai faim, j’ai froid). Before a vowel, je becomes j’: j’ai.',
       hu:'Az avoir jelentése: van valakinek valamije. A franciában ezzel mondjuk az életkort is (j’ai vingt ans, húszéves vagyok), az éhséget és a fázást is (j’ai faim, j’ai froid). Magánhangzó előtt a je j’ lesz: j’ai.'},
 table:[[{en:'who',hu:'ki'},'avoir',{en:'meaning',hu:'jelentés'}],
  ["j'",'*ai*',{en:'I have',hu:'nekem van'}],['tu','*as*',{en:'you have (a friend)',hu:'neked van'}],['il, elle, on','*a*',{en:'he, she, it has; on: we have',hu:'neki van; on: nekünk van'}],
  ['nous','*avons*',{en:'we have',hu:'nekünk van'}],['vous','*avez*',{en:'you have (polite or plural)',hu:'Önnek van, nektek van'}],['ils, elles','*ont*',{en:'they have',hu:'nekik van'}]],
 examples:[{fr:"J'ai un nouvel appartement.",en:'I have a new flat.',hu:'Új lakásom van.'},{fr:'Elle a quatre-vingts ans.',en:'She is eighty.',hu:'Nyolcvanéves.'},{fr:'Nous avons un chien.',en:'We have a dog.',hu:'Van egy kutyánk.'},{fr:'Caramel a les yeux verts.',en:'Caramel has green eyes.',hu:'Caramelnek zöld a szeme.'}],
 drill:[
  {en:'I am twenty years old.',hu:'Húszéves vagyok.',fr:"J'___ vingt ans.",a:'ai'},
  {en:'Do you have a balcony? (a friend)',hu:'Van erkélyed?',fr:'Tu ___ un balcon ?',a:'as'},
  {en:'They have a big family.',hu:'Nagy családjuk van.',fr:'Ils ___ une grande famille.',a:'ont'},
  {en:'We have a secret.',hu:'Van egy titkunk.',fr:'Nous ___ un secret.',a:'avons'},
  {en:'My neighbour is eighty years old. (a woman)',hu:'A szomszédasszonyom nyolcvanéves.',fr:'Ma voisine ___ quatre-vingts ans.',a:'a'}]},
{title:{en:'Masculine or feminine: un, une, le, la, l’',hu:'Hímnem vagy nőnem: un, une, le, la, l’'},
 targets:['un','une','le','la',"l'escalier"],
 text:{en:'Every French noun is masculine or feminine, so learn each word with its article. Un and une mean a; le and la mean the. Before a vowel or a silent h, both le and la become l’, so then the article does not show the gender: learn un appartement, une église.',
       hu:'Minden francia főnév hímnemű vagy nőnemű, ezért a szavakat mindig névelővel együtt tanuld. Az un és az une jelentése „egy”, a le és a la jelentése „a, az”. Magánhangzó vagy néma h előtt a le és a la is l’ lesz, így abból nem látszik a nem: tanuld így: un appartement, une église.'},
 table:[['',{en:'masculine',hu:'hímnem'},{en:'feminine',hu:'nőnem'}],
  [{en:'a, an',hu:'egy'},'*un* balcon','*une* chaise'],[{en:'the',hu:'a, az'},'*le* balcon','*la* chaise'],[{en:'the, before a vowel',hu:'a, az – magánhangzó előtt'},"*l'*escalier","*l'*amie"]],
 examples:[{fr:'un croissant, le croissant',en:'a croissant, the croissant',hu:'egy croissant, a croissant'},{fr:'une porte, la porte',en:'a door, the door',hu:'egy ajtó, az ajtó'},{fr:"un immeuble, l'immeuble",en:'a building, the building',hu:'egy bérház, a bérház'}],
 drill:[
  {en:'a chair',hu:'egy szék',fr:'___ chaise',a:'une'},
  {en:'the balcony',hu:'az erkély',fr:'___ balcon',a:'le'},
  {en:'the stairs',hu:'a lépcső',fr:'___escalier',a:"l'",tip:{en:'Before a vowel: l’ with no space.',hu:'Magánhangzó előtt: l’, szóköz nélkül.'}},
  {en:'a bag',hu:'egy zacskó',fr:'___ sac',a:'un'},
  {en:'the kitchen',hu:'a konyha',fr:'___ cuisine',a:'la'}]},
{title:{en:'More than one: des, les, -s; and c’est, il y a',hu:'Több dolog: des, les, -s; valamint c’est és il y a'},
 targets:['des','les','il y a',"c'est",'croissants'],
 text:{en:'In the plural, un and une become des, and le, la, l’ become les. Most nouns add an -s, which you write but do not say. Il y a means there is or there are, and it never changes. C’est means it is or this is, and points at something: c’est un cadeau.',
       hu:'Többes számban az un és az une helyett des, a le, la, l’ helyett les áll. A legtöbb főnév -s-t kap, amit leírunk, de nem ejtünk ki. Az il y a jelentése „van, vannak”, és sosem változik. A c’est jelentése „ez (egy)”, és rámutat valamire: c’est un cadeau.'},
 table:[[{en:'one',hu:'egy'},{en:'more than one',hu:'több'}],['un enfant','*des* enfant*s*'],['une fenêtre','*des* fenêtre*s*'],['le croissant','*les* croissant*s*'],["l'étage",'*les* étage*s*']],
 examples:[{fr:'Il y a quatre étages.',en:'There are four floors.',hu:'Négy emelet van.'},{fr:"Il y a un chat dans l'escalier.",en:'There is a cat on the stairs.',hu:'Egy macska van a lépcsőn.'},{fr:"C'est un cadeau pour moi ?",en:'Is this a present for me?',hu:'Ez egy ajándék nekem?'}],
 drill:[
  {en:'There are two chairs.',hu:'Két szék van.',fr:'Il y a deux ___.',a:'chaises'},
  {en:'the children',hu:'a gyerekek',fr:'___ enfants',a:'les'},
  {en:'some croissants',hu:'(néhány) croissant',fr:'___ croissants',a:'des'},
  {en:'It is a present.',hu:'Ez egy ajándék.',fr:'___ un cadeau.',a:"C'est"},
  {en:'There is a plant on the balcony.',hu:'Van egy növény az erkélyen.',fr:'___ une plante sur le balcon.',a:'Il y a'}]}],

/* ---------- Games ---------- */
// Sort into boxes: items are [word, number of the right box]
sort:[
 {title:{en:'le, la or l’?',hu:'le, la vagy l’?'},buckets:['le','la',"l'"],
  items:[['balcon',0],['chaise',1],['appartement',2],['lit',0],['cuisine',1],['escalier',2],['sac',0],['plante',1],['immeuble',2],['chat',0],['fenêtre',1],['étage',2]]},
 {title:{en:'être or avoir?',hu:'être vagy avoir?'},buckets:[{en:'être (to be)',hu:'être (lenni)'},{en:'avoir (to have)',hu:'avoir (birtokolni)'}],
  items:[['Je … anglaise.',0],["J'… vingt-six ans.",1],['Le chat … orange.',0],['Nous … un chien.',1],['Elle … contente.',0],["J'… faim.",1],['Vous … la voisine ?',0],['Ils … un secret.',1],['Il … très fier.',0],['Tu … un balcon ?',1]]}],
// Dialogue: lines in the order they are said (the game shuffles them)
dialogues:[
 {title:{en:'On the stairs',hu:'A lépcsőn'},lines:[
  {who:'Rosa',fr:'Bonjour ! Vous êtes la nouvelle voisine ?',en:'Hello! Are you the new neighbour?',hu:'Jó napot! Ön az új szomszéd?'},
  {who:'Emma',fr:"Oui, je m'appelle Emma. Et vous ?",en:'Yes, my name is Emma. And you?',hu:'Igen, Emma vagyok. És Ön?'},
  {who:'Rosa',fr:"Je suis Madame Rosa. J'habite au deuxième étage.",en:'I am Mrs Rosa. I live on the second floor.',hu:'Rosa asszony vagyok. A második emeleten lakom.'},
  {who:'Emma',fr:'Enchantée ! Vous avez un chat ?',en:'Nice to meet you! Do you have a cat?',hu:'Örvendek! Önnek van macskája?'},
  {who:'Rosa',fr:"Non, j'ai un perroquet. Il s'appelle Coco.",en:'No, I have a parrot. His name is Coco.',hu:'Nem, nekem papagájom van. Cocónak hívják.'},
  {who:'Emma',fr:"Un perroquet ? C'est super !",en:'A parrot? That’s great!',hu:'Papagáj? Ez szuper!'}]}],
// Spot the mistake: the sentence, its one wrong word, the fixed sentence, its meaning and why
spot:[
 {fr:'Je suis vingt-six ans.',bad:'suis',fix:"J'ai vingt-six ans.",en:'I am twenty-six.',hu:'Huszonhat éves vagyok.',why:{en:'Age uses avoir',hu:'Az életkorhoz avoir kell'}},
 {fr:'Elle a contente.',bad:'a',fix:'Elle est contente.',en:'She is happy.',hu:'Ő elégedett.',why:{en:'Describing someone uses être',hu:'Tulajdonsághoz être kell'}},
 {fr:'Il y a un chaise sur le balcon.',bad:'un',fix:'Il y a une chaise sur le balcon.',en:'There is a chair on the balcony.',hu:'Van egy szék az erkélyen.',why:{en:'Chaise is feminine',hu:'A chaise nőnemű'}},
 {fr:"Les enfants est dans l'escalier.",bad:'est',fix:"Les enfants sont dans l'escalier.",en:'The children are on the stairs.',hu:'A gyerekek a lépcsőn vannak.',why:{en:'More than one: sont',hu:'Többes szám: sont'}},
 {fr:'Le appartement est petit.',bad:'Le',fix:"L'appartement est petit.",en:'The flat is small.',hu:'A lakás kicsi.',why:{en:'Before a vowel, le becomes l’',hu:'Magánhangzó előtt a le l’ lesz'}},
 {fr:"J'ai deux chat.",bad:'chat',fix:"J'ai deux chats.",en:'I have two cats.',hu:'Két macskám van.',why:{en:'More than one: add -s',hu:'Többes szám: -s a vége'}},
 {fr:'Caramel a orange.',bad:'a',fix:'Caramel est orange.',en:'Caramel is orange.',hu:'Caramel narancssárga.',why:{en:'A colour describes him: être',hu:'A szín tulajdonság: être'}},
 {fr:'Nous sommes un chien.',bad:'sommes',fix:'Nous avons un chien.',en:'We have a dog.',hu:'Van egy kutyánk.',why:{en:'Having something: avoir',hu:'Birtoklás: avoir'}}],
// True or false about the story
truefalse:[
 {fr:'Emma a vingt-six ans.',ok:true,en:'Emma is twenty-six.',hu:'Emma huszonhat éves.'},
 {fr:"L'appartement est au deuxième étage.",ok:false,en:'The flat is on the second floor.',hu:'A lakás a második emeleten van.',why:{en:'It is on the third floor',hu:'A harmadik emeleten van'}},
 {fr:"Il y a un ascenseur dans l'immeuble.",ok:false,en:'There is a lift in the building.',hu:'Van lift a házban.',why:{en:'There is no lift',hu:'Nincs lift'}},
 {fr:'Monsieur Petit est boulanger.',ok:true,en:'Mr Petit is a baker.',hu:'Petit úr pék.'},
 {fr:'Hugo et Lila ont un chat.',ok:false,en:'Hugo and Lila have a cat.',hu:'Hugónak és Lilának van egy macskája.',why:{en:'They have a dog',hu:'Kutyájuk van'}},
 {fr:'Le perroquet de Madame Rosa est vert.',ok:true,en:'Mrs Rosa’s parrot is green.',hu:'Rosa asszony papagája zöld.'},
 {fr:'Caramel est le chat de Madame Blanche.',ok:true,en:'Caramel is Mrs Blanche’s cat.',hu:'Caramel Blanche asszony macskája.'},
 {fr:'Le boulanger apporte les croissants.',ok:false,en:'The baker brings the croissants.',hu:'A pék hozza a croissant-okat.',why:{en:'Caramel brings them',hu:'Caramel hozza őket'}}],

/* ---------- Gaps ----------
   a: the answer for the ___; ok: other accepted answers; tip: shown when right */
pairs:[
 {en:'to be hungry',hu:'éhesnek lenni',fr:'___ faim',a:'avoir',tip:{en:'French says “to have hunger”.',hu:'Franciául az éhséget „birtokoljuk”.'}},
 {en:'to be twenty years old',hu:'húszévesnek lenni',fr:'___ vingt ans',a:'avoir'},
 {en:'to be cold (a person)',hu:'fázni',fr:'___ froid',a:'avoir'},
 {en:'to have an idea',hu:'ötlete van',fr:'___ une idée',a:'avoir'},
 {en:'to be English',hu:'angolnak lenni',fr:'___ anglais',a:'être'},
 {en:'to be at home',hu:'otthon lenni',fr:'___ à la maison',a:'être'},
 {en:'to be proud',hu:'büszkének lenni',fr:'___ fier',a:'être'},
 {en:'to live in Lyon',hu:'Lyonban lakni',fr:'___ à Lyon',a:'habiter'},
 {en:'to look at the cat',hu:'nézni a macskát',fr:'___ le chat',a:'regarder',tip:{en:'No word for “at”: regarder le chat.',hu:'Nincs külön szó a „-t” helyett: regarder le chat.'}},
 {en:'to go up the stairs',hu:'felmenni a lépcsőn',fr:"___ l'escalier",a:'monter'}],
gaps:[
 {en:'My brother is twenty years old.',hu:'A bátyám húszéves.',fr:'Mon frère ___ vingt ans.',a:'a'},
 {en:'You are very kind. (polite)',hu:'Ön nagyon kedves.',fr:'Vous ___ très gentil.',a:'êtes'},
 {en:'There is a cat on the balcony.',hu:'Egy macska van az erkélyen.',fr:'___ un chat sur le balcon.',a:'Il y a'},
 {en:'Is it a present for me?',hu:'Ez nekem ajándék?',fr:"C'est un ___ pour moi ?",a:'cadeau'},
 {en:'I have a new flat.',hu:'Új lakásom van.',fr:"J'ai un ___ appartement.",a:'nouvel',tip:{en:'Before a vowel, nouveau becomes nouvel.',hu:'Magánhangzó előtt a nouveau nouvel lesz.'}},
 {en:'It is an old building.',hu:'Ez egy régi bérház.',fr:"C'est un ___ immeuble.",a:'vieil',tip:{en:'Before a vowel, vieux becomes vieil.',hu:'Magánhangzó előtt a vieux vieil lesz.'}},
 {en:'She has a dog and two cats.',hu:'Van egy kutyája és két macskája.',fr:'Elle a un chien et deux ___.',a:'chats'},
 {en:'My neighbour is curious. (a woman)',hu:'A szomszédasszonyom kíváncsi.',fr:'Ma voisine est ___.',a:'curieuse',tip:{en:'Feminine: curieux becomes curieuse.',hu:'Nőnemben a curieux curieuse lesz.'}},
 {en:'The stairs are on the left.',hu:'A lépcső balra van.',fr:"L'___ est à gauche.",a:'escalier'},
 {en:'We live on the third floor.',hu:'A harmadik emeleten lakunk.',fr:'Nous habitons au troisième ___.',a:'étage'},
 {en:'The children have a ball.',hu:'A gyerekeknek van egy labdájuk.',fr:'Les enfants ___ un ballon.',a:'ont'},
 {en:'Is the window open?',hu:'Nyitva van az ablak?',fr:'La ___ est ouverte ?',a:'fenêtre'}],

/* ---------- Build the sentence (one natural word order) ---------- */
build:[
 {en:'The family lives on the first floor.',hu:'A család az első emeleten lakik.',fr:'La famille habite au premier étage.'},
 {en:'My flat is on the third floor.',hu:'A lakásom a harmadik emeleten van.',fr:'Mon appartement est au troisième étage.'},
 {en:'We have a small kitchen.',hu:'Kicsi a konyhánk.',fr:'Nous avons une petite cuisine.'},
 {en:'The neighbours are very nice.',hu:'A szomszédok nagyon kedvesek.',fr:'Les voisins sont très gentils.'},
 {en:'My sister is twenty years old.',hu:'A húgom húszéves.',fr:'Ma sœur a vingt ans.'},
 {en:'It is a croissant for Emma.',hu:'Ez egy croissant Emmának.',fr:"C'est un croissant pour Emma."},
 {en:'The cat has green eyes.',hu:'A macskának zöld a szeme.',fr:'Le chat a les yeux verts.'},
 {en:'I am happy in Lyon. (a woman)',hu:'Boldog vagyok Lyonban. (nő)',fr:'Je suis contente à Lyon.',ok:['À Lyon je suis contente']},
 {en:'There is nobody on the stairs.',hu:'Nincs senki a lépcsőn.',fr:"Il n'y a personne dans l'escalier."},
 {en:'Are you the new neighbour? (polite, to a woman)',hu:'Ön az új szomszédasszony?',fr:'Vous êtes la nouvelle voisine ?'}],

/* ---------- Translate: typed or spoken ----------
   ok: other correct translations; [a/b] means either, (a) means optional */
translate:[
 {en:'I am proud.',hu:'Büszke vagyok.',fr:'Je suis fier.',ok:['Je suis fière']},
 {en:'We have a balcony.',hu:'Van egy erkélyünk.',fr:'Nous avons un balcon.',ok:['On a un balcon']},
 {en:'There is a croissant in front of the door.',hu:'Van egy croissant az ajtó előtt.',fr:'Il y a un croissant devant la porte.'},
 {en:'The kitchen is small but pretty.',hu:'A konyha kicsi, de csinos.',fr:'La cuisine est petite, mais elle est jolie.',ok:['La cuisine est petite(,) mais jolie','La cuisine est petite(,) mais elle est jolie'],tip:{en:'Cuisine is feminine: petite, jolie.',hu:'A cuisine nőnemű: petite, jolie.'}},
 {en:'I am twenty-six years old.',hu:'Huszonhat éves vagyok.',fr:"J'ai vingt-six ans.",ok:["J'ai 26 ans"],tip:{en:'Age uses avoir: j’ai … ans.',hu:'Az életkorhoz avoir kell: j’ai … ans.'}},
 {en:'The children are nice.',hu:'A gyerekek kedvesek.',fr:'Les enfants sont gentils.',ok:['Les enfants sont [sympas/sympathiques/adorables]']},
 {en:'Who is it?',hu:'Ki az?',fr:'Qui est-ce ?',ok:["C'est qui","Qui c'est"]},
 {en:'The bakery is on the ground floor.',hu:'A pékség a földszinten van.',fr:'La boulangerie est au rez-de-chaussée.'},
 {en:'My neighbour has a parrot. (a woman)',hu:'A szomszédasszonyomnak van egy papagája.',fr:'Ma voisine a un perroquet.'},
 {en:'You are very curious! (to a friend)',hu:'Nagyon kíváncsi vagy!',fr:'Tu es très curieux !',ok:['Tu es très curieuse']},
 {en:'The cat is orange and it has green eyes.',hu:'A macska narancssárga, és zöld a szeme.',fr:'Le chat est orange et il a les yeux verts.',ok:['Le chat est orange(,) et il a [les/des] yeux verts']},
 {en:'There are two chairs in the kitchen.',hu:'Két szék van a konyhában.',fr:'Il y a deux chaises dans la cuisine.'}],
fromStory:[
 {en:'My name is Emma.',hu:'A nevem Emma.',fr:"Je m'appelle Emma."},
 {en:'There are four floors.',hu:'Négy emelet van.',fr:'Il y a quatre étages.'},
 {en:'The flat is small, but it is pretty.',hu:'A lakás kicsi, de csinos.',fr:"L'appartement est petit, mais il est joli.",ok:["L'appartement est petit(,) mais joli"]},
 {en:'She is eighty years old and she has a parrot.',hu:'Nyolcvanéves, és van egy papagája. (nő)',fr:'Elle a quatre-vingts ans et elle a un perroquet.',ok:['Elle a 80 ans et elle a un perroquet']},
 {en:'Who is my secret friend?',hu:'Ki a titkos barátom?',fr:'Qui est mon ami secret ?'},
 {en:'You are the croissant thief! (to the cat)',hu:'Te vagy a croissant-tolvaj! (a macskának)',fr:'Tu es le voleur de croissants !'}],

/* ---------- Write: six words to use, and an example answer ---------- */
write:[
 {task:{en:'Describe your flat or house: which floor it is on, which rooms it has, what is in the kitchen or by the window.',hu:'Írd le a lakásodat vagy a házadat: melyik emeleten van, milyen szobák vannak, mi van a konyhában vagy az ablaknál.'},
  words:["l'appartement","l'étage",'la cuisine','la fenêtre','il y a','petit'],
  model:"J'habite à Bordeaux. Mon appartement est au deuxième étage. Il est petit, mais il est joli. Il y a une cuisine, une chambre et un salon. Dans la cuisine, il y a une table et deux chaises. Devant la fenêtre, il y a une grande plante. Je suis content dans mon appartement."},
 {task:{en:'Introduce yourself to a new neighbour: your name, where you live, your family or your pets, how you feel.',hu:'Mutatkozz be egy új szomszédnak: a neved, hol laksz, a családod vagy a háziállataid, és hogy érzed magad.'},
  words:["s'appeler",'habiter','la famille','le chat','le voisin','content'],
  model:"Bonjour ! Je m'appelle Paul et j'ai trente ans. J'habite au premier étage avec ma famille. Nous avons deux enfants, un garçon et une fille, et un chat. Le chat s'appelle Biscuit : il est gris et très curieux. Vous êtes le nouveau voisin ? Bienvenue dans l'immeuble ! Nous sommes contents."},
 {task:{en:'You are Caramel the cat. Write a short message to Emma: who you are and why you bring the croissants.',hu:'Te vagy Caramel, a macska. Írj egy rövid üzenetet Emmának: ki vagy, és miért hozod a croissant-okat.'},
  words:['le croissant','le cadeau','la porte',"l'escalier",'fier','nouveau'],
  model:"Bonjour Emma ! Je m'appelle Caramel. Je suis un chat orange, j'ai quatre ans et je suis très fier. Chaque matin, je monte l'escalier avec un croissant. Le croissant est devant la porte : c'est un cadeau pour toi. Pourquoi ? Pour moi, l'appartement est toujours ma maison. Et maintenant, tu es ma nouvelle amie ! Miaou !"}]
});
